import { ids } from "./ids";

export const projectNotes = [
	{
		id: ids.notes.material,
		projectId: ids.projects.residential,
		title: "Material",
		body: "Timber, pale upholstery, and a textured rug bring contrasting surfaces into the same view.",
		sortOrder: 1,
	},
	{
		id: ids.notes.light,
		projectId: ids.projects.residential,
		title: "Light",
		body: "Pendant lights and integrated cabinet lighting introduce a warm glow around the kitchen.",
		sortOrder: 2,
	},
	{
		id: ids.notes.street,
		projectId: ids.projects.cafe,
		title: "Street",
		body: "Outdoor tables and seating occupy the edge between the café frontage and the street.",
		sortOrder: 1,
	},
	{
		id: ids.notes.atmosphere,
		projectId: ids.projects.cafe,
		title: "Atmosphere",
		body: "The paired views reveal the change from a sunlit façade to an illuminated interior at dusk.",
		sortOrder: 2,
	},
] as const;
