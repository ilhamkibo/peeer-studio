import { ProjectStatus } from "../../src/generated/prisma/client";
import { ids } from "./ids";

export const projects = [
	{
		id: ids.projects.residential,
		practiceId: ids.practices.interior,
		slug: "residential-interior",
		title: "Residential interior",
		description:
			"A view through a warm residential interior, connecting a seating area with an open kitchen. Cream upholstery, timber cabinetry, and pendant lighting define the scene.",
		status: ProjectStatus.PUBLISHED,
		sortOrder: 1,
		featuredOrder: 1,
		navigationOrder: 1,
		publishedAt: new Date("2026-11-02T00:00:00.000Z"),
	},
	{
		id: ids.projects.cafe,
		practiceId: ids.practices.commercial,
		slug: "cafe-exterior",
		title: "Café exterior",
		description:
			"Two views of a café façade, captured in daylight and at dusk. A pitched roof, broad horizontal frontage, and outdoor seating frame its relationship with the street.",
		status: ProjectStatus.PUBLISHED,
		sortOrder: 1,
		featuredOrder: 2,
		navigationOrder: 2,
		publishedAt: new Date("2026-11-01T00:00:00.000Z"),
	},
] as const;
