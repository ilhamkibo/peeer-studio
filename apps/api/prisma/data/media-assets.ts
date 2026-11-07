import { ids } from "./ids";

const webPublicUrl = (
	process.env.FRONTEND_URL?.split(",")[0] ?? "http://localhost:3000"
).replace(/\/$/, "");

export const mediaAssets = [
	{
		id: ids.media.logo,
		provider: "local",
		providerFileId: "images/studio-logo.png",
		filePath: "/images/studio-logo.png",
		url: `${webPublicUrl}/images/studio-logo.png`,
		altText: "Peeer Studio",
		mimeType: "image/jpeg",
		width: 150,
		height: 150,
		sizeBytes: 2808,
		originalName: "studio-logo.png",
	},
	{
		id: ids.media.residential,
		provider: "local",
		providerFileId: "images/projects/rayshouse.png",
		filePath: "/images/projects/rayshouse.png",
		url: `${webPublicUrl}/images/projects/rayshouse.png`,
		altText:
			"Residential interior with cream seating, a textured rug, timber finishes, and an open kitchen",
		mimeType: "image/png",
		width: 905,
		height: 902,
		sizeBytes: 776710,
		originalName: "rayshouse.png",
	},
	{
		id: ids.media.cafe,
		provider: "local",
		providerFileId: "images/projects/moodandtonecoffeeshop.png",
		filePath: "/images/projects/moodandtonecoffeeshop.png",
		url: `${webPublicUrl}/images/projects/moodandtonecoffeeshop.png`,
		altText:
			"Café façade shown at dusk and in daylight, with outdoor seating and a pitched roof",
		mimeType: "image/png",
		width: 728,
		height: 906,
		sizeBytes: 828203,
		originalName: "moodandtonecoffeeshop.png",
	},
] as const;
