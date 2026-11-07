import "dotenv/config";
import { PrismaPg } from "@prisma/adapter-pg";
import { Pool } from "pg";
import { PrismaClient } from "../src/generated/prisma/client";
import { homePage } from "./data/home-page";
import { seedAdminUser } from "./data/admin-user";
import { mediaAssets } from "./data/media-assets";
import { practices } from "./data/practices";
import { projectImages } from "./data/project-images";
import { projectNotes } from "./data/project-notes";
import { projects } from "./data/projects";
import { siteSettings } from "./data/site-settings";

const connectionString = process.env.DATABASE_URL;

if (!connectionString) {
	throw new Error("DATABASE_URL is required to seed the database.");
}

const pool = new Pool({ connectionString });
const adapter = new PrismaPg(pool);
const prisma = new PrismaClient({ adapter });

async function seedCollection<
	T extends { id: string },
	Delegate extends {
		upsert(args: {
			where: { id: string };
			update: Omit<T, "id">;
			create: T;
		}): Promise<unknown>;
	},
>(delegate: Delegate, records: readonly T[]) {
	for (const record of records) {
		const { id, ...data } = record;
		await delegate.upsert({
			where: { id },
			update: data as Omit<T, "id">,
			create: record,
		});
	}
}

async function seedSingleton<
	T extends { id: string },
	Delegate extends {
		upsert(args: {
			where: { id: string };
			update: Omit<T, "id">;
			create: T;
		}): Promise<unknown>;
	},
>(delegate: Delegate, record: T) {
	const { id, ...data } = record;
	await delegate.upsert({
		where: { id },
		update: data as Omit<T, "id">,
		create: record,
	});
}

async function main() {
	const adminSeeded = await seedAdminUser(prisma);
	await seedCollection(prisma.practice, practices);
	await seedCollection(prisma.mediaAsset, mediaAssets);
	await seedCollection(prisma.project, projects);
	await seedCollection(prisma.projectImage, projectImages);
	await seedCollection(prisma.projectNote, projectNotes);
	await seedSingleton(prisma.siteSettings, siteSettings);
	await seedSingleton(prisma.homePage, homePage);

	console.log(
		`Seeded ${practices.length} practices, ${projects.length} projects, ${mediaAssets.length} media assets, homepage/site settings${adminSeeded ? ", and an admin user" : ""}.`,
	);
}

main()
	.then(async () => {
		await prisma.$disconnect();
		await pool.end();
	})
	.catch(async (error: unknown) => {
		console.error(error);
		await prisma.$disconnect();
		await pool.end();
		process.exit(1);
	});
