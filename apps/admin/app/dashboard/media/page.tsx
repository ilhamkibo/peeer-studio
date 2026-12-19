import { formatDate, getMedia } from "@/lib/cms";
import { deleteMediaAction, updateMediaAction, uploadMediaAction } from "./actions";

export default async function MediaPage() {
  const media = await getMedia();
  return <main className="dashboard-content">
    <div className="page-heading"><div><p className="section-kicker">CONTENT MODEL / MEDIA</p><h1>Media library</h1><p>Upload images and maintain accessible alternative text.</p></div></div>
    <section className="editor-panel"><div className="editor-heading"><p className="section-kicker">UPLOAD</p><h2>New image</h2></div><form action={uploadMediaAction} className="editor-form"><label>Image<input name="file" type="file" accept="image/jpeg,image/png,image/webp,image/avif" required /></label><label>Alternative text<input name="altText" maxLength={1000} required /></label><div className="form-actions"><button className="primary-button" type="submit">Upload image</button></div></form></section>
    <section className="media-grid">{media.map((item) => { const usage = item._count.projectImages + item._count.siteLogoFor + item._count.homeHeroFor; return <article className="media-card" key={item.id}><div className="media-placeholder">{/* biome-ignore lint/performance/noImgElement: remote ImageKit content is dynamic. */}<img src={item.url} alt={item.altText} /></div><div className="media-meta"><p className="section-kicker">{item.originalName ?? item.mimeType}</p><small>{item.width ?? "?"} × {item.height ?? "?"} · {formatDate(item.createdAt)} · used {usage}×</small><form action={updateMediaAction} className="editor-form"><input type="hidden" name="id" value={item.id} /><label>Alternative text<textarea name="altText" rows={3} defaultValue={item.altText} maxLength={1000} required /></label><button className="secondary-button" type="submit">Save metadata</button></form><form action={deleteMediaAction}><input type="hidden" name="id" value={item.id} /><button className="text-button" type="submit" disabled={usage > 0}>Delete</button></form></div></article>; })}</section>
    {!media.length && <p className="empty-state">No media uploaded yet.</p>}
  </main>;
}
