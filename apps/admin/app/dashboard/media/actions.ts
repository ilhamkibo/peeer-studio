"use server";
import { revalidatePath } from "next/cache";
import { adminApiRequest, getApiErrorMessage } from "@/lib/api";
import { requireAdminSession } from "@/lib/auth";

export async function uploadMediaAction(formData: FormData) {
  await requireAdminSession();
  const file = formData.get("file");
  if (!(file instanceof File) || !file.size) throw new Error("Choose an image first.");
  if (file.size > 10 * 1024 * 1024) throw new Error("Image size must not exceed 10 MB.");
  const upload = new FormData(); upload.set("file", file); upload.set("altText", field(formData, "altText")); upload.set("category", "projects");
  try { await adminApiRequest({ url: "/api/admin/media", method: "POST", data: upload }); }
  catch (error) { throw new Error(getApiErrorMessage(error, "Could not upload image.")); }
  revalidatePath("/dashboard"); revalidatePath("/dashboard/media");
}
export async function updateMediaAction(formData: FormData) {
  await requireAdminSession();
  try { await adminApiRequest({ url: `/api/admin/media/${field(formData, "id")}`, method: "PATCH", data: { altText: field(formData, "altText") } }); }
  catch (error) { throw new Error(getApiErrorMessage(error, "Could not update image.")); }
  revalidatePath("/dashboard/media");
}
export async function deleteMediaAction(formData: FormData) {
  await requireAdminSession();
  try { await adminApiRequest({ url: `/api/admin/media/${field(formData, "id")}`, method: "DELETE" }); }
  catch (error) { throw new Error(getApiErrorMessage(error, "Could not delete image.")); }
  revalidatePath("/dashboard"); revalidatePath("/dashboard/media");
}
function field(data: FormData, name: string) { return String(data.get(name) ?? "").trim(); }
