import { ids } from "./ids";

export const projectImages = [
	{
		id: ids.projectImages.residential,
		projectId: ids.projects.residential,
		mediaId: ids.media.residential,
		caption: "Living and kitchen spaces / Interior view",
		sortOrder: 1,
	},
	{
		id: ids.projectImages.cafe,
		projectId: ids.projects.cafe,
		mediaId: ids.media.cafe,
		caption: "Daylight and dusk / Exterior views",
		sortOrder: 1,
	},
] as const;
