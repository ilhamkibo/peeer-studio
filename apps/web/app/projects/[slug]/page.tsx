import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { notFound } from "next/navigation";
import { Suspense } from "react";
import { SiteFooter, SiteHeader } from "../../components/site-chrome";
import { ProjectImage } from "../../components/portfolio";
import { getPortfolio } from "../../lib/portfolio-data";
import { projects as bundledProjects } from "../../lib/work";

type Props = { params: Promise<{ slug: string }> };

export function generateStaticParams() {
  return bundledProjects.map(({ slug }) => ({ slug }));
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { slug } = await params;
  const { projects } = await getPortfolio();
  const project = projects.find((item) => item.slug === slug);
  if (!project) notFound();
  const title = project.seoTitle || `${project.title} — Peeer Studio`;
  const description = project.seoDescription || project.description;
  return {
    title,
    description,
    robots: { index: project.isIndexable ?? false, follow: true },
    openGraph: { title, description },
  };
}

export default function ProjectPage(props: Props) {
  return (
    <Suspense fallback={null}>
      <ProjectContent {...props} />
    </Suspense>
  );
}

async function ProjectContent({ params }: Props) {
  const { slug } = await params;
  const { projects, practices } = await getPortfolio();
  const project = projects.find((item) => item.slug === slug);
  if (!project) notFound();
  const practice = practices.find((item) => item.slug === project.practiceSlug);
  if (!practice) notFound();
  const ordered = projects
    .filter((item) => item.navigationOrder != null)
    .sort((a, b) => (a.navigationOrder ?? 0) - (b.navigationOrder ?? 0));
  const navigation =
    ordered.length > 1 && ordered.includes(project) ? ordered : projects;
  const next =
    navigation.length > 1
      ? navigation[(navigation.indexOf(project) + 1) % navigation.length]
      : null;
  return (
    <>
      <SiteHeader projectCount={projects.length} />
      <main id="main" className="inner-page">
        <section
          className="project-detail-hero page-gutter"
          aria-labelledby="project-title"
        >
          <Link className="back-link" href={`/practice/${practice.slug}`}>
            ← {practice.title}
          </Link>
          <div className="section-top">
            <span className="section-label">Project preview</span>
            <span className="micro">PEEER STUDIO</span>
          </div>
          <h1 id="project-title">{project.title}</h1>
          <p className="project-introduction">{project.description}</p>
          {project.image && (
            <figure className="project-detail-image">
              <Image
                src={project.image}
                alt={project.alt}
                unoptimized={project.image.src.startsWith("https:")}
                sizes="(max-width: 700px) 90vw, 74vw"
                preload
              />
              {project.imageCaption && (
                <figcaption>{project.imageCaption}</figcaption>
              )}
            </figure>
          )}
        </section>
        {(project.notes.length > 0 || project.image) && (
          <section
            className="project-story page-gutter"
            aria-labelledby="story-title"
          >
            <div>
              <p className="section-label">A closer look</p>
              <h2 id="story-title">
                Space, seen
                <br />
                in detail.
              </h2>
              {!project.isIndexable && (
                <p className="project-preview-note">
                  An image-led preview. The full project story and details will
                  follow.
                </p>
              )}
            </div>
            <div className="project-notes">
              {project.notes.map((note, index) => (
                <div key={note.id ?? note.title}>
                  <span className="micro">
                    0{index + 1} / {note.title.toUpperCase()}
                  </span>
                  <p>{note.text}</p>
                </div>
              ))}
              {project.image && (
                <ProjectImage
                  image={project.image}
                  alt={project.alt}
                  label={project.title}
                />
              )}
              {project.gallery?.map(({ id, image, alt }, index) => (
                <ProjectImage
                  key={id}
                  image={image}
                  alt={alt}
                  label={`${project.title}, image ${index + 2}`}
                />
              ))}
            </div>
          </section>
        )}
        {next && (
          <section
            className="next-project page-gutter"
            aria-labelledby="next-project-title"
          >
            <p className="micro">NEXT PERSPECTIVE</p>
            <Link href={`/projects/${next.slug}`}>
              <h2 id="next-project-title">{next.title}</h2>
              <span aria-hidden="true">↗</span>
            </Link>
          </section>
        )}
        <section className="inner-contact page-gutter">
          <p>A possibility for your space.</p>
          <Link className="text-link" href="/#contact">
            Start a conversation <span aria-hidden="true">↗</span>
          </Link>
        </section>
      </main>
      <SiteFooter />
    </>
  );
}
