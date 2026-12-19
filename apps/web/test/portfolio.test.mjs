import assert from "node:assert/strict";
import { spawn } from "node:child_process";
import { once } from "node:events";
import { createServer } from "node:http";
import { createRequire } from "node:module";
import { test } from "node:test";

const require = createRequire(import.meta.url);

test("renders published CMS content and hides it after unpublishing", { timeout: 30000 }, async (t) => {
  const practice = {
    slug: "studio-practice",
    title: "CMS Studio Practice",
    shortTitle: "Studio",
    number: "01",
    headline: "New from the CMS",
    introduction: "A practice from the test API.",
  };
  const project = {
    slug: "live-project",
    title: "Published Project From CMS",
    description: "Project description from the API.",
    featuredOrder: 1,
    isIndexable: true,
    status: "PUBLISHED",
    practice: { slug: practice.slug },
    images: [{
      id: "cover",
      caption: "CMS project caption.",
      media: {
        url: "https://ik.imagekit.io/peeer-test/cover.jpg",
        altText: "CMS project cover",
        width: 1200,
        height: 800,
      },
    }],
    notes: [{ id: "note", title: "Material", body: "CMS project note." }],
  };

  const api = createServer((request, response) => {
    const data = new Map([
      ["/api/practices", [practice]],
      ["/api/projects", [project]],
    ]).get(request.url);
    response.writeHead(data ? 200 : 404, { "content-type": "application/json" });
    response.end(JSON.stringify({ data }));
  });
  t.after(() => {
    api.closeAllConnections();
    if (api.listening) return new Promise((resolve) => api.close(resolve));
  });
  api.listen(0, "127.0.0.1");
  await once(api, "listening");

  const next = spawn(process.execPath, [
    require.resolve("next/dist/bin/next"), "start", "-p", "0", "-H", "127.0.0.1",
  ], {
    cwd: new URL("../", import.meta.url),
    env: { ...process.env, API_URL: `http://127.0.0.1:${api.address().port}` },
    stdio: ["ignore", "pipe", "pipe"],
  });
  t.after(async () => {
    if (next.exitCode !== null || next.signalCode !== null) return;
    const exited = once(next, "exit");
    next.kill();
    await exited;
  });

  const origin = await new Promise((resolve, reject) => {
    let output = "";
    next.stderr.on("data", (chunk) => { output += chunk; });
    next.stdout.on("data", (chunk) => {
      output += chunk;
      const url = output.match(/http:\/\/127\.0\.0\.1:\d+/)?.[0];
      if (url && output.includes("Ready")) resolve(url);
    });
    next.once("error", reject);
    next.once("exit", () => reject(new Error(output)));
  });

  async function page(path) {
    const response = await fetch(origin + path, {
      headers: { "user-agent": "Twitterbot" },
      signal: AbortSignal.timeout(5000),
    });
    return { response, html: await response.text() };
  }

  const home = await page("/");
  assert.equal(home.response.status, 200);
  assert.match(home.html, /href="\/projects\/live-project"/);
  assert.match(home.html, /href="\/practice\/studio-practice"/);
  assert.match((await page("/practice/studio-practice")).html, /Published Project From CMS/);
  const detail = await page("/projects/live-project");
  assert.equal(detail.response.status, 200);
  assert.match(detail.html, /CMS project note/);
  assert.match(detail.html, /src="https:\/\/ik\.imagekit\.io\/peeer-test\/cover\.jpg"/);
  assert.match(detail.html, /CMS project caption/);

  // Also exercise the public web filter if a draft is returned by the API.
  project.status = "DRAFT";
  assert.doesNotMatch((await page("/")).html, /Published Project From CMS/);
  assert.doesNotMatch((await page("/practice/studio-practice")).html, /Published Project From CMS/);
  const unpublished = await page("/projects/live-project");
  assert.match(unpublished.html, /This page could not be found/);
  assert.match(unpublished.html, /name="robots" content="noindex/);
});
