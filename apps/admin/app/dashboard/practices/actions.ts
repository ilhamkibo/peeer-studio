"use server";
import { revalidatePath } from "next/cache";
import { adminApiRequest, getApiErrorMessage } from "@/lib/api";
import { requireAdminSession } from "@/lib/auth";

export async function savePracticeAction(formData: FormData) {
  await requireAdminSession();
  const id = field(formData, "id");
  const payload = { slug: field(formData, "slug"), title: field(formData, "title"), shortTitle: field(formData, "shortTitle"), number: field(formData, "number"), sortOrder: Number(field(formData, "sortOrder")), headline: field(formData, "headline"), introduction: field(formData, "introduction"), seoTitle: nullable(formData, "seoTitle"), seoDescription: nullable(formData, "seoDescription") };
  try { await adminApiRequest({ url: id ? `/api/admin/practices/${id}` : "/api/admin/practices", method: id ? "PATCH" : "POST", data: payload }); }
  catch (error) { throw new Error(getApiErrorMessage(error, "Could not save practice.")); }
  revalidatePath("/dashboard"); revalidatePath("/dashboard/practices");
}
export async function deletePracticeAction(formData: FormData) {
  await requireAdminSession();
  try { await adminApiRequest({ url: `/api/admin/practices/${field(formData, "id")}`, method: "DELETE" }); }
  catch (error) { throw new Error(getApiErrorMessage(error, "Could not delete practice.")); }
  revalidatePath("/dashboard"); revalidatePath("/dashboard/practices");
}
function field(data: FormData, name: string) { return String(data.get(name) ?? "").trim(); }
function nullable(data: FormData, name: string) { return field(data, name) || null; }
