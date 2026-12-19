import type { ApiResponse } from "@peeer/shared";
import type { StaticImageData } from "next/image";
import { connection } from "next/server";
import { cache } from "react";
import residence from "@/public/images/projects/rayshouse.png";
import cafe from "@/public/images/projects/moodandtonecoffeeshop.png";
import { type Practice, type Project, practices, projects } from "./work";

type ApiImage = {
  id: string;
  caption: string | null;
  media: {
    url: string;
    altText: string;
    width: number | null;
    height: number | null;
  };
};

type ApiProject = Omit<
  Project,
  "practiceSlug" | "image" | "alt" | "imageCaption" | "notes"
> & {
  status: "DRAFT" | "PUBLISHED";
  practice: { slug: string };
  images: ApiImage[];
  notes: { id: string; title: string; body: string }[];
};

function toImage({ id, caption, media }: ApiImage) {
  try {
    const url = new URL(media.url);
    const local = bundledImages.get(url.pathname);
    if (url.protocol !== "https:" && !local) return null;

    const image: StaticImageData = local ?? {
      src: url.href,
      width: media.width && media.width > 0 ? media.width : 1200,
      height: media.height && media.height > 0 ? media.height : 900,
    };
    return { id, image, alt: media.altText, caption };
  } catch {
    return null;
  }
}

// Match the exact public paths used by the database seed.
const bundledImages = new Map([
  ["/images/projects/rayshouse.png", residence],
  ["/images/projects/moodandtonecoffeeshop.png", cafe],
]);

async function requestPortfolio<T>(origin: string, resource: string) {
  const url = new URL(`/api/${resource}`, origin);
  const response = await fetch(url, {
    cache: "no-store",
    signal: AbortSignal.timeout(5000),
  });
  if (!response.ok)
    throw new Error(
      `Portfolio API returned ${response.status} for ${resource}`,
    );
  const payload: ApiResponse<T> = await response.json();
  return payload.data;
}

function toProject(project: ApiProject): Project {
  const [cover, ...gallery] = project.images
    .map(toImage)
    .filter((image) => image !== null);
  return {
    slug: project.slug,
    title: project.title,
    practiceSlug: project.practice.slug,
    description: project.description,
    image: cover?.image ?? null,
    alt: cover?.alt ?? "",
    imageCaption: cover?.caption ?? null,
    gallery,
    notes: project.notes.map(({ id, title, body }) => ({
      id,
      title,
      text: body,
    })),
    seoTitle: project.seoTitle,
    seoDescription: project.seoDescription,
    isIndexable: project.isIndexable,
    featuredOrder: project.featuredOrder,
    navigationOrder: project.navigationOrder,
  };
}

export const getPortfolio = cache(async () => {
  const origin = process.env.API_URL?.trim();
  if (!origin) return { practices, projects };

  await connection();
  const [livePractices, liveProjects] = await Promise.all([
    requestPortfolio<Practice[]>(origin, "practices"),
    requestPortfolio<ApiProject[]>(origin, "projects"),
  ]);
  return {
    practices: livePractices,
    projects: liveProjects
      .filter(({ status }) => status === "PUBLISHED")
      .map(toProject),
  };
});

export function getSelectedProjects(items: Project[]) {
  const featured = items.filter((project) => project.featuredOrder != null);
  return (featured.length ? featured.sort(byFeaturedOrder) : items).slice(0, 2);
}

function byFeaturedOrder(a: Project, b: Project) {
  return (a.featuredOrder ?? 0) - (b.featuredOrder ?? 0);
}
