"use server";

import { revalidatePath } from "next/cache";
import { adminApiRequest, getApiErrorMessage } from "@/lib/api";
import { requireAdminSession } from "@/lib/auth";

export type SettingsActionState = { error?: string; success?: string };

export async function updateSettingsAction(
  _previousState: SettingsActionState,
  formData: FormData,
): Promise<SettingsActionState> {
  await requireAdminSession();

  const foundedYear = Number(formData.get("foundedYear"));
  const payload = {
    studioName: field(formData, "studioName"),
    tagline: field(formData, "tagline"),
    city: field(formData, "city"),
    country: field(formData, "country"),
    foundedYear,
    contactName: field(formData, "contactName"),
    phoneDisplay: field(formData, "phoneDisplay"),
    phoneHref: field(formData, "phoneHref"),
    instagramUrl: field(formData, "instagramUrl"),
    instagramHandle: field(formData, "instagramHandle"),
    defaultSeoTitle: field(formData, "defaultSeoTitle"),
    defaultSeoDescription: field(formData, "defaultSeoDescription"),
  };

  try {
    await adminApiRequest({
      url: "/api/admin/site-settings",
      method: "PATCH",
      data: payload,
    });
  } catch (error) {
    return { error: getApiErrorMessage(error, "Could not update site settings.") };
  }

  revalidatePath("/dashboard/settings");
  return { success: "Site settings saved." };
}

export async function uploadLogoAction(
  _previousState: SettingsActionState,
  formData: FormData,
): Promise<SettingsActionState> {
  await requireAdminSession();

  const file = formData.get("file");
  const altText = field(formData, "altText");
  if (!(file instanceof File) || file.size === 0) return { error: "Choose an image first." };
  if (file.size > 10 * 1024 * 1024) return { error: "Image size must not exceed 10 MB." };
  if (!altText) return { error: "Alternative text is required." };

  const upload = new FormData();
  upload.set("file", file);
  upload.set("altText", altText);
  upload.set("category", "site");

  try {
    const uploadResponse = await adminApiRequest<{ id: string }>({
      url: "/api/admin/media",
      method: "POST",
      data: upload,
    });
    await adminApiRequest({
      url: "/api/admin/site-settings",
      method: "PATCH",
      data: { logoId: uploadResponse.data.id },
    });
  } catch (error) {
    return { error: getApiErrorMessage(error, "Could not upload and activate the logo.") };
  }

  revalidatePath("/dashboard/settings");
  return { success: "Logo uploaded and activated." };
}

export async function removeLogoAction(): Promise<void> {
  await requireAdminSession();
  try {
    await adminApiRequest({
      url: "/api/admin/site-settings",
      method: "PATCH",
      data: { logoId: null },
    });
  } catch (error) {
    throw new Error(getApiErrorMessage(error, "Could not remove the logo."));
  }
  revalidatePath("/dashboard/settings");
}

function field(formData: FormData, name: string) {
  return String(formData.get(name) ?? "").trim();
}
