import { getPractices } from "@/lib/cms";
import { deletePracticeAction, savePracticeAction } from "./actions";

export default async function PracticesPage() {
	const practices = await getPractices();
	return (
		<main className="dashboard-content">
			<div className="page-heading">
				<div>
					<p className="section-kicker">CONTENT MODEL / PRACTICE</p>
					<h1>Practices</h1>
					<p>Organize projects around the studio&apos;s fields of work.</p>
				</div>
			</div>
			<section className="panel table-panel">
				<div className="table-header practice-grid">
					<span>No.</span>
					<span>Practice</span>
					<span>Slug</span>
					<span>Projects</span>
					<span>Order</span>
				</div>
				{practices.map((practice) => (
					<article className="table-row practice-grid" key={practice.id}>
						<span className="mono">{practice.number}</span>
						<div>
							<strong>{practice.title}</strong>
							<small>{practice.headline}</small>
						</div>
						<span className="mono">{practice.slug}</span>
						<span>{practice.projects.length}</span>
						<span>{practice.sortOrder}</span>
					</article>
				))}
			</section>
			<section className="editor-panel">
				<div className="editor-heading">
					<p className="section-kicker">NEW PRACTICE</p>
					<h2>Add practice</h2>
				</div>
				<PracticeForm />
			</section>
			{practices.map((practice) => (
				<section className="editor-panel" key={practice.id}>
					<div className="editor-heading">
						<p className="section-kicker">EDIT PRACTICE</p>
						<h2>{practice.title}</h2>
					</div>
					<PracticeForm practice={practice} />
					<form action={deletePracticeAction}>
						<input type="hidden" name="id" value={practice.id} />
						<button
							className="secondary-button"
							type="submit"
							disabled={practice.projects.length > 0}
						>
							Delete practice
						</button>
					</form>
				</section>
			))}
		</main>
	);
}

function PracticeForm({
	practice,
}: {
	practice?: Awaited<ReturnType<typeof getPractices>>[number];
}) {
	return (
		<form action={savePracticeAction} className="editor-form">
			<input type="hidden" name="id" value={practice?.id ?? ""} />
			<div className="field-pair">
				<label>
					Title
					<input
						name="title"
						defaultValue={practice?.title ?? ""}
						maxLength={160}
						required
					/>
				</label>
				<label>
					Short title
					<input
						name="shortTitle"
						defaultValue={practice?.shortTitle ?? ""}
						maxLength={80}
						required
					/>
				</label>
			</div>
			<div className="field-pair">
				<label>
					Number
					<input
						name="number"
						defaultValue={practice?.number ?? ""}
						maxLength={10}
						required
					/>
				</label>
				<label>
					Sort order
					<input
						name="sortOrder"
						type="number"
						min="0"
						defaultValue={practice?.sortOrder ?? 0}
						required
					/>
				</label>
			</div>
			<label>
				Slug
				<input
					name="slug"
					defaultValue={practice?.slug ?? ""}
					pattern="[a-z0-9]+(?:-[a-z0-9]+)*"
					maxLength={120}
					required
				/>
			</label>
			<label>
				Headline
				<input
					name="headline"
					defaultValue={practice?.headline ?? ""}
					maxLength={240}
					required
				/>
			</label>
			<label>
				Introduction
				<textarea
					name="introduction"
					rows={4}
					defaultValue={practice?.introduction ?? ""}
					required
				/>
			</label>
			<div className="field-pair">
				<label>
					SEO title
					<input
						name="seoTitle"
						maxLength={70}
						defaultValue={practice?.seoTitle ?? ""}
					/>
				</label>
				<label>
					SEO description
					<input
						name="seoDescription"
						maxLength={320}
						defaultValue={practice?.seoDescription ?? ""}
					/>
				</label>
			</div>
			<div className="form-actions">
				<button className="primary-button" type="submit">
					Save practice
				</button>
			</div>
		</form>
	);
}
