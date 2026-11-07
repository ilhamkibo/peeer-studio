import { adminApiRequest, getApiErrorMessage } from "@/lib/api";
import { removeLogoAction } from "./actions";
import { LogoUploadForm, SettingsForm, type SiteSettings } from "./settings-forms";

type SettingsResponse = SiteSettings & {
  logoId: string | null;
  logo: { url: string; altText: string; width: number | null; height: number | null } | null;
  updatedAt: string;
};

export default async function SettingsPage() {
  let settings: SettingsResponse;
  try {
    const response = await adminApiRequest<SettingsResponse>({ url: "/api/site-settings" });
    settings = response.data;
  } catch (error) {
    throw new Error(getApiErrorMessage(error, "Could not load site settings."));
  }

  return (
    <main className="dashboard-content">
      <div className="page-heading">
        <div><p className="section-kicker">GLOBAL CONTENT</p><h1>Site settings.</h1><p>Brand, contact, social, SEO, and logo used across the public website.</p></div>
      </div>
      <section className="settings-layout">
        <div className="editor-panel settings-panel">
          <div className="editor-heading"><p className="section-kicker">BRAND & CONTACT</p><h2>Global details</h2></div>
          <SettingsForm settings={settings} />
        </div>
        <aside className="settings-sidebar">
          <section className="editor-panel settings-panel">
            <div className="editor-heading"><p className="section-kicker">BRAND ASSET</p><h2>Studio logo</h2></div>
            {settings.logo ? (
              <div className="logo-preview">
                {/* biome-ignore lint/performance/noImgElement: external media URL is supplied by the CMS. */}
                <img src={settings.logo.url} alt={settings.logo.altText} />
                <p>{settings.logo.altText}</p>
                <form action={removeLogoAction}><button className="secondary-button" type="submit">Detach current logo</button></form>
              </div>
            ) : <p className="empty-state">No active logo.</p>}
            <LogoUploadForm />
          </section>
          <p className="settings-updated">Last saved {new Date(settings.updatedAt).toLocaleString("en-GB", { dateStyle: "medium", timeStyle: "short" })}</p>
        </aside>
      </section>
    </main>
  );
}
