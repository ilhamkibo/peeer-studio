import { ids } from "./ids";

export const practices = [
	{
		id: ids.practices.commercial,
		slug: "commercial-architecture",
		title: "Commercial Architecture",
		shortTitle: "Architecture",
		number: "01",
		sortOrder: 1,
		headline: "Spaces for a public life.",
		introduction:
			"Explore the commercial side of Peeer Studio’s architecture practice, from the building to its relationship with the street.",
	},
	{
		id: ids.practices.residential,
		slug: "residential-architecture",
		title: "Residential Architecture",
		shortTitle: "Architecture",
		number: "02",
		sortOrder: 2,
		headline: "Room for everyday life.",
		introduction:
			"A closer look at the residential side of our architecture practice. A place to explore homes, their spaces, and the lives they accommodate.",
	},
	{
		id: ids.practices.interior,
		slug: "interior-design",
		title: "Interior Design",
		shortTitle: "Interior",
		number: "03",
		sortOrder: 3,
		headline: "A perspective from within.",
		introduction:
			"Explore interior spaces through light, material, furniture, and the relationships between them.",
	},
	{
		id: ids.practices.planning,
		slug: "architectural-planning",
		title: "Architectural Planning",
		shortTitle: "Planning",
		number: "04",
		sortOrder: 4,
		headline: "The beginning of a possibility.",
		introduction:
			"The planning side of our practice: a space for the ideas, spatial relationships, and possibilities that come before a building.",
	},
] as const;
