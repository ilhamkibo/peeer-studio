"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { adminApiRequest, getApiErrorMessage } from "@/lib/api";
import { requireAdminSession } from "@/lib/auth";

export async function saveProjectAction(formData: FormData) {
	await requireAdminSession();
	const id = text(formData, "id");
	const slug = text(formData, "slug");
	const mediaIds = formData.getAll("mediaIds").map(String);
	const payload = {
		practiceId: text(formData, "practiceId"),
		slug,
		title: text(formData, "title"),
		description: text(formData, "description"),
		client: nullable(formData, "client"),
		location: nullable(formData, "location"),
		projectYear: nullableNumber(formData, "projectYear"),
		area: nullable(formData, "area"),
		scope: nullable(formData, "scope"),
		completionStatus: nullable(formData, "completionStatus"),
		seoTitle: nullable(formData, "seoTitle"),
		seoDescription: nullable(formData, "seoDescription"),
		isIndexable: formData.get("isIndexable") === "on",
		status: text(formData, "status"),
		sortOrder: Number(text(formData, "sortOrder")),
		featuredOrder: nullableNumber(formData, "featuredOrder"),
		navigationOrder: nullableNumber(formData, "navigationOrder"),
		images: mediaIds
			.map((mediaId, index) => ({
				mediaId,
				sortOrder: Number(formData.get(`mediaOrder:${mediaId}`) ?? index),
				caption:
					String(formData.get(`mediaCaption:${mediaId}`) ?? "").trim() || null,
			}))
			.sort((a, b) => a.sortOrder - b.sortOrder)
			.map((image, sortOrder) => ({ ...image, sortOrder })),
		notes: parseRows(text(formData, "notes"), "title", "body"),
		credits: parseRows(text(formData, "credits"), "label", "value"),
	};
	try {
		await adminApiRequest({
			url: id ? `/api/admin/projects/${id}` : "/api/admin/projects",
			method: id ? "PATCH" : "POST",
			data: payload,
		});
	} catch (error) {
		throw new Error(getApiErrorMessage(error, "Could not save project."));
	}
	revalidatePath("/dashboard");
	revalidatePath("/dashboard/projects");
	redirect(`/dashboard/projects/${slug}`);
}

export async function deleteProjectAction(formData: FormData) {
	await requireAdminSession();
	const id = text(formData, "id");
	try {
		await adminApiRequest({
			url: `/api/admin/projects/${id}`,
			method: "DELETE",
		});
	} catch (error) {
		throw new Error(getApiErrorMessage(error, "Could not delete project."));
	}
	revalidatePath("/dashboard");
	revalidatePath("/dashboard/projects");
	redirect("/dashboard/projects");
}

function text(data: FormData, name: string) {
	return String(data.get(name) ?? "").trim();
}
function nullable(data: FormData, name: string) {
	return text(data, name) || null;
}
function nullableNumber(data: FormData, name: string) {
	const value = text(data, name);
	return value ? Number(value) : null;
}
function parseRows(value: string, first: string, second: string) {
	return value
		.split("\n")
		.map((row) => row.trim())
		.filter(Boolean)
		.map((row, sortOrder) => {
			const [left, ...right] = row.split("|");
			return {
				[first]: left.trim(),
				[second]: right.join("|").trim(),
				sortOrder,
			};
		});
}
