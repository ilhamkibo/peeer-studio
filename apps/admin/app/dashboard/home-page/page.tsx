import { getHomePage, getMedia } from "@/lib/cms";
import { saveHomePageAction } from "./actions";

type Field = readonly [string, string, "textarea"?];
const sections: ReadonlyArray<readonly [string, readonly Field[]]> = [
	[
		"Hero",
		[
			["heroHeading", "Heading"],
			["heroStatement", "Statement", "textarea"],
			["heroCtaLabel", "CTA label"],
			["heroImageCaption", "Image caption"],
		],
	],
	[
		"Work",
		[
			["workLabel", "Label"],
			["workCategoryLabel", "Category label"],
			["workHeading", "Heading"],
			["workIntroduction", "Introduction", "textarea"],
			["workCtaLabel", "CTA label"],
		],
	],
	[
		"Studio",
		[
			["studioLabel", "Label"],
			["studioHeading", "Heading"],
			["studioIntroduction", "Introduction", "textarea"],
			["studioDescription", "Description", "textarea"],
			["studioCtaLabel", "CTA label"],
			["studioFootnotePrimary", "Primary footnote"],
			["studioFootnoteSecondary", "Secondary footnote"],
		],
	],
	[
		"Practice",
		[
			["practiceLabel", "Label"],
			["practiceHeading", "Heading"],
		],
	],
	[
		"Contact",
		[
			["contactLabel", "Label"],
			["contactHeading", "Heading"],
			["contactIntroduction", "Introduction", "textarea"],
			["contactCtaLabel", "CTA label"],
		],
	],
	[
		"SEO",
		[
			["seoTitle", "SEO title"],
			["seoDescription", "SEO description", "textarea"],
		],
	],
];

export default async function HomePageEditor() {
	const [page, media] = await Promise.all([getHomePage(), getMedia()]);
	return (
		<main className="dashboard-content">
			<div className="page-heading">
				<div>
					<p className="section-kicker">GLOBAL CONTENT</p>
					<h1>Home page.</h1>
					<p>
						Edit every editorial section rendered by the public landing page.
					</p>
				</div>
			</div>
			<form action={saveHomePageAction} className="editor-form">
				<section className="editor-panel">
					<div className="editor-heading">
						<p className="section-kicker">HERO MEDIA</p>
						<h2>Hero image</h2>
					</div>
					<label>
						Image
						<select name="heroImageId" defaultValue={page.heroImageId ?? ""}>
							<option value="">No image</option>
							{media.map((item) => (
								<option key={item.id} value={item.id}>
									{item.altText}
								</option>
							))}
						</select>
					</label>
				</section>
				{sections.map(([title, fields]) => (
					<section className="editor-panel" key={title}>
						<div className="editor-heading">
							<p className="section-kicker">HOME PAGE</p>
							<h2>{title}</h2>
						</div>
						{fields.map(([name, label, type]) => (
							<label key={name} htmlFor={name}>
								{label}
								{type === "textarea" ? (
									<textarea
										id={name}
										name={name}
										rows={4}
										defaultValue={page[name] ?? ""}
										required={!name.startsWith("seo")}
									/>
								) : (
									<input
										id={name}
										name={name}
										defaultValue={page[name] ?? ""}
										required={
											!name.includes("Footnote") &&
											name !== "heroImageCaption" &&
											!name.startsWith("seo")
										}
									/>
								)}
							</label>
						))}
					</section>
				))}
				<div className="form-actions">
					<button className="primary-button" type="submit">
						Save home page
					</button>
				</div>
			</form>
		</main>
	);
}
