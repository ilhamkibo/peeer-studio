"use server";
import { revalidatePath } from "next/cache";
import { adminApiRequest, getApiErrorMessage } from "@/lib/api";
import { requireAdminSession } from "@/lib/auth";

const nullable = new Set(["heroImageId", "heroImageCaption", "studioFootnotePrimary", "studioFootnoteSecondary", "seoTitle", "seoDescription"]);
const fields = ["heroHeading", "heroStatement", "heroCtaLabel", "heroImageId", "heroImageCaption", "workLabel", "workCategoryLabel", "workHeading", "workIntroduction", "workCtaLabel", "studioLabel", "studioHeading", "studioIntroduction", "studioDescription", "studioCtaLabel", "studioFootnotePrimary", "studioFootnoteSecondary", "practiceLabel", "practiceHeading", "contactLabel", "contactHeading", "contactIntroduction", "contactCtaLabel", "seoTitle", "seoDescription"];
export async function saveHomePageAction(formData: FormData) {
  await requireAdminSession();
  const payload = Object.fromEntries(fields.map((name) => { const value = String(formData.get(name) ?? "").trim(); return [name, nullable.has(name) ? value || null : value]; }));
  try { await adminApiRequest({ url: "/api/admin/home-page", method: "PATCH", data: payload }); }
  catch (error) { throw new Error(getApiErrorMessage(error, "Could not save home page.")); }
  revalidatePath("/dashboard/home-page");
}
