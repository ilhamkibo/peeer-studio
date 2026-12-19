import "server-only";
import { adminApiRequest } from "./api";

export type Practice = {
  id: string; slug: string; title: string; shortTitle: string; number: string;
  sortOrder: number; headline: string; introduction: string; updatedAt: string;
  seoTitle: string | null; seoDescription: string | null;
  projects: { id: string; slug: string; title: string; status?: "DRAFT" | "PUBLISHED" }[];
};
export type Media = {
  id: string; url: string; altText: string; mimeType: string; width: number | null;
  height: number | null; sizeBytes: number | null; originalName: string | null; createdAt: string;
  _count: { projectImages: number; siteLogoFor: number; homeHeroFor: number };
};
export type Project = {
  id: string; practiceId: string; slug: string; title: string; description: string;
  client: string | null; location: string | null; projectYear: number | null; area: string | null;
  scope: string | null; completionStatus: string | null; seoTitle: string | null;
  seoDescription: string | null; isIndexable: boolean; status: "DRAFT" | "PUBLISHED";
  sortOrder: number; featuredOrder: number | null; navigationOrder: number | null;
  publishedAt: string | null; updatedAt: string; practice: Practice;
  images: { id: string; mediaId: string; caption: string | null; sortOrder: number; media: Media }[];
  notes: { id: string; title: string; body: string; sortOrder: number }[];
  credits: { id: string; label: string; value: string; sortOrder: number }[];
};
export type HomePage = Record<string, string | null> & { id: string; heroImageId: string | null; updatedAt: string };
export async function getPractices() { return (await adminApiRequest<Practice[]>({ url: "/api/admin/practices" })).data; }
export async function getProjects() { return (await adminApiRequest<Project[]>({ url: "/api/admin/projects" })).data; }
export async function getProject(slug: string) { return (await adminApiRequest<Project>({ url: `/api/admin/projects/${encodeURIComponent(slug)}` })).data; }
export async function getMedia() { return (await adminApiRequest<Media[]>({ url: "/api/admin/media" })).data; }
export async function getHomePage() { return (await adminApiRequest<HomePage>({ url: "/api/admin/home-page" })).data; }
export function formatDate(value: string | null) { return value ? new Intl.DateTimeFormat("en-GB", { dateStyle: "medium" }).format(new Date(value)) : "-"; }
