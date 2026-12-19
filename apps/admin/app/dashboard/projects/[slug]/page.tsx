import Link from "next/link";
import { notFound } from "next/navigation";
import { getMedia, getPractices, getProject, type Project } from "@/lib/cms";
import { deleteProjectAction, saveProjectAction } from "./actions";

type Props = { params: Promise<{ slug: string }> };
export default async function ProjectEditorPage({ params }: Props) {
	const slug = (await params).slug;
	const isNew = slug === "new";
	let project: Project | null = null;
	try {
		if (!isNew) project = await getProject(slug);
	} catch {
		notFound();
	}
	const [practices, media] = await Promise.all([getPractices(), getMedia()]);
	if (!practices.length)
		return (
			<main className="dashboard-content">
				<p>Create a practice before adding a project.</p>
			</main>
		);
	const selected = new Set(project?.images.map((image) => image.mediaId));
	const notes =
		project?.notes.map((note) => `${note.title} | ${note.body}`).join("\n") ??
		"";
	const credits =
		project?.credits
			.map((credit) => `${credit.label} | ${credit.value}`)
			.join("\n") ?? "";
	return (
		<main className="dashboard-content editor-page">
			<div className="editor-topbar">
				<div>
					<Link href="/dashboard/projects" className="back-link">
						&lt;- Projects
					</Link>
					<p>{project?.title ?? "Untitled project"}</p>
				</div>
				<span
					className={`status ${(project?.status ?? "DRAFT").toLowerCase()}`}
				>
					{(project?.status ?? "DRAFT").toLowerCase()}
				</span>
			</div>
			<form action={saveProjectAction} className="editor-layout">
				<input type="hidden" name="id" value={project?.id ?? ""} />
				<div className="editor-main">
					<section className="editor-panel">
						<div className="editor-heading">
							<p className="section-kicker">PROJECT DETAILS</p>
							<h1>{isNew ? "New project" : "Edit project"}</h1>
						</div>
						<div className="editor-form">
							<label>
								Title
								<input
									name="title"
									defaultValue={project?.title ?? ""}
									maxLength={200}
									required
								/>
							</label>
							<div className="field-pair">
								<label>
									Slug
									<input
										name="slug"
										defaultValue={project?.slug ?? ""}
										pattern="[a-z0-9]+(?:-[a-z0-9]+)*"
										maxLength={160}
										required
									/>
								</label>
								<label>
									Practice
									<select
										name="practiceId"
										defaultValue={project?.practiceId ?? practices[0].id}
									>
										{practices.map((practice) => (
											<option key={practice.id} value={practice.id}>
												{practice.title}
											</option>
										))}
									</select>
								</label>
							</div>
							<label>
								Description
								<textarea
									name="description"
									rows={7}
									defaultValue={project?.description ?? ""}
									required
								/>
							</label>
							<div className="field-pair">
								<label>
									Client
									<input name="client" defaultValue={project?.client ?? ""} />
								</label>
								<label>
									Location
									<input
										name="location"
										defaultValue={project?.location ?? ""}
									/>
								</label>
							</div>
							<div className="field-pair">
								<label>
									Year
									<input
										name="projectYear"
										type="number"
										min="1800"
										max="2200"
										defaultValue={project?.projectYear ?? ""}
									/>
								</label>
								<label>
									Area
									<input name="area" defaultValue={project?.area ?? ""} />
								</label>
							</div>
							<div className="field-pair">
								<label>
									Scope
									<input name="scope" defaultValue={project?.scope ?? ""} />
								</label>
								<label>
									Completion status
									<input
										name="completionStatus"
										defaultValue={project?.completionStatus ?? ""}
									/>
								</label>
							</div>
							<label>
								SEO title
								<input
									name="seoTitle"
									maxLength={70}
									defaultValue={project?.seoTitle ?? ""}
								/>
							</label>
							<label>
								SEO description
								<textarea
									name="seoDescription"
									maxLength={320}
									rows={3}
									defaultValue={project?.seoDescription ?? ""}
								/>
							</label>
						</div>
					</section>
					<section className="editor-panel">
						<div className="editor-heading">
							<p className="section-kicker">PROJECT IMAGES</p>
							<h2>Select and order media</h2>
						</div>
						<div className="media-grid">
							{media.map((item, index) => (
								<div className="media-card" key={item.id}>
									{/* biome-ignore lint/performance/noImgElement: CMS previews dynamic remote media. */}
									<img src={item.url} alt="" />
									<label>
										<input
											type="checkbox"
											name="mediaIds"
											value={item.id}
											defaultChecked={selected.has(item.id)}
										/>{" "}
										{item.altText}
									</label>
									<label>
										Order
										<input
											type="number"
											min="0"
											name={`mediaOrder:${item.id}`}
											defaultValue={
												project?.images.find(
													(image) => image.mediaId === item.id,
												)?.sortOrder ?? index
											}
										/>
									</label>
									<label>
										Caption
										<input
											name={`mediaCaption:${item.id}`}
											defaultValue={
												project?.images.find(
													(image) => image.mediaId === item.id,
												)?.caption ?? ""
											}
										/>
									</label>
								</div>
							))}
						</div>
						{!media.length && (
							<p className="empty-state">
								Upload media from the Media page first.
							</p>
						)}
					</section>
					<section className="editor-panel">
						<div className="editor-heading">
							<p className="section-kicker">EDITORIAL</p>
							<h2>Notes and credits</h2>
						</div>
						<div className="editor-form">
							<label>
								Notes <small>one per line: Title | Body</small>
								<textarea name="notes" rows={6} defaultValue={notes} />
							</label>
							<label>
								Credits <small>one per line: Label | Value</small>
								<textarea name="credits" rows={5} defaultValue={credits} />
							</label>
						</div>
					</section>
				</div>
				<aside className="publish-panel">
					<p className="section-kicker">PUBLISHING</p>
					<label>
						Status
						<select name="status" defaultValue={project?.status ?? "DRAFT"}>
							<option value="DRAFT">Draft</option>
							<option value="PUBLISHED">Published</option>
						</select>
					</label>
					<label>
						Sort order
						<input
							name="sortOrder"
							type="number"
							min="0"
							defaultValue={project?.sortOrder ?? 0}
							required
						/>
					</label>
					<label>
						Featured order
						<input
							name="featuredOrder"
							type="number"
							min="0"
							defaultValue={project?.featuredOrder ?? ""}
						/>
					</label>
					<label>
						Navigation order
						<input
							name="navigationOrder"
							type="number"
							min="0"
							defaultValue={project?.navigationOrder ?? ""}
						/>
					</label>
					<label>
						<input
							name="isIndexable"
							type="checkbox"
							defaultChecked={project?.isIndexable ?? false}
						/>{" "}
						Allow search indexing
					</label>
					<button className="primary-button" type="submit">
						Save project
					</button>
				</aside>
			</form>
			{project && (
				<form action={deleteProjectAction}>
					<input type="hidden" name="id" value={project.id} />
					<button className="secondary-button" type="submit">
						Delete project
					</button>
				</form>
			)}
		</main>
	);
}
