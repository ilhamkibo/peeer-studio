import Link from "next/link";
import { formatDate, getMedia, getPractices, getProjects } from "@/lib/cms";

export default async function DashboardPage() {
  const [projects, practices, media] = await Promise.all([getProjects(), getPractices(), getMedia()]);
  const published = projects.filter((project) => project.status === "PUBLISHED").length;
  const notes = projects.reduce((total, project) => total + project.notes.length, 0);
  return <main className="dashboard-content">
    <div className="page-heading"><div><p className="section-kicker">OVERVIEW / LIVE DATA</p><h1>Content overview.</h1><p>Everything shaping the public portfolio, in one place.</p></div><Link className="primary-button" href="/dashboard/projects/new">New project</Link></div>
    <section className="metrics" aria-label="Content summary">
      <article><span>Projects</span><strong>{String(projects.length).padStart(2, "0")}</strong><small>{published} published / {projects.length - published} draft</small></article>
      <article><span>Practices</span><strong>{String(practices.length).padStart(2, "0")}</strong><small>Portfolio categories</small></article>
      <article><span>Media</span><strong>{String(media.length).padStart(2, "0")}</strong><small>Images with alternative text</small></article>
      <article><span>Notes</span><strong>{String(notes).padStart(2, "0")}</strong><small>Editorial details</small></article>
    </section>
    <section className="panel"><div className="panel-heading"><div><p className="section-kicker">RECENT CONTENT</p><h2>Projects</h2></div><Link href="/dashboard/projects" className="text-link">View all -&gt;</Link></div>
      <div className="content-list">{projects.slice(0, 8).map((project) => <Link key={project.id} href={`/dashboard/projects/${project.slug}`} className="content-row"><div><strong>{project.title}</strong><span>{project.slug}</span></div><span className={`status ${project.status.toLowerCase()}`}>{project.status.toLowerCase()}</span><time>{formatDate(project.updatedAt)}</time><span aria-hidden="true">-&gt;</span></Link>)}</div>
    </section>
    <section className="readiness"><div><p className="section-kicker">CMS STATUS</p><h2>Database connected.</h2></div><p>Projects, practices, media, settings, login, and rotating sessions are served by the NestJS API.</p></section>
  </main>;
}
