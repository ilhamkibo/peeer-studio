import Link from "next/link";
import { formatDate, getProjects } from "@/lib/cms";

export default async function ProjectsPage() {
  const projects = await getProjects();
  return <main className="dashboard-content">
    <div className="page-heading"><div><p className="section-kicker">CONTENT MODEL / PROJECT</p><h1>Projects</h1><p>Draft, review, and publish stories to the public portfolio.</p></div><Link className="primary-button" href="/dashboard/projects/new">New project</Link></div>
    <section className="panel table-panel"><div className="table-header project-grid"><span>Project</span><span>Practice</span><span>Status</span><span>Published</span><span>Updated</span><span /></div>
      {projects.map((project) => <Link href={`/dashboard/projects/${project.slug}`} className="table-row project-grid" key={project.id}><div><strong>{project.title}</strong><small>{project.slug}</small></div><span>{project.practice.title}</span><span><i className={`status ${project.status.toLowerCase()}`}>{project.status.toLowerCase()}</i></span><span>{formatDate(project.publishedAt)}</span><time>{formatDate(project.updatedAt)}</time><span aria-hidden="true">-&gt;</span></Link>)}
      {!projects.length && <p className="empty-state">No projects yet.</p>}
    </section>
  </main>;
}
