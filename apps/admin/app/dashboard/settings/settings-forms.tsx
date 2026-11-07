"use client";

import { useActionState } from "react";
import {
  type SettingsActionState,
  updateSettingsAction,
  uploadLogoAction,
} from "./actions";

export type SiteSettings = {
  studioName: string;
  tagline: string;
  city: string;
  country: string;
  foundedYear: number;
  contactName: string;
  phoneDisplay: string;
  phoneHref: string;
  instagramUrl: string;
  instagramHandle: string;
  defaultSeoTitle: string;
  defaultSeoDescription: string;
};

const initialState: SettingsActionState = {};

export function SettingsForm({ settings }: { settings: SiteSettings }) {
  const [state, action, pending] = useActionState(updateSettingsAction, initialState);

  return (
    <form action={action} className="editor-form">
      <div className="field-pair">
        <Field label="Studio name" name="studioName" value={settings.studioName} maxLength={160} />
        <Field label="Tagline" name="tagline" value={settings.tagline} maxLength={240} />
      </div>
      <div className="field-pair">
        <Field label="City" name="city" value={settings.city} maxLength={100} />
        <Field label="Country" name="country" value={settings.country} maxLength={100} />
      </div>
      <div className="field-pair">
        <Field label="Founded year" name="foundedYear" value={String(settings.foundedYear)} type="number" min="1800" max={String(new Date().getFullYear())} />
        <Field label="Contact name" name="contactName" value={settings.contactName} maxLength={160} />
      </div>
      <div className="field-pair">
        <Field label="Phone display" name="phoneDisplay" value={settings.phoneDisplay} maxLength={50} />
        <Field label="Phone link (international format)" name="phoneHref" value={settings.phoneHref} maxLength={50} placeholder="+628123456789" />
      </div>
      <div className="field-pair">
        <Field label="Instagram URL" name="instagramUrl" value={settings.instagramUrl} type="url" />
        <Field label="Instagram handle" name="instagramHandle" value={settings.instagramHandle} maxLength={100} placeholder="@peeer.studio" />
      </div>
      <Field label="Default SEO title" name="defaultSeoTitle" value={settings.defaultSeoTitle} maxLength={70} />
      <label>Default SEO description<textarea name="defaultSeoDescription" defaultValue={settings.defaultSeoDescription} maxLength={320} rows={4} required /></label>
      <ActionMessage state={state} />
      <div className="form-actions"><button className="primary-button" type="submit" disabled={pending}>{pending ? "Saving..." : "Save settings"}</button></div>
    </form>
  );
}

export function LogoUploadForm() {
  const [state, action, pending] = useActionState(uploadLogoAction, initialState);
  return (
    <form action={action} className="editor-form logo-upload-form">
      <label>New logo image<input name="file" type="file" accept="image/jpeg,image/png,image/webp,image/avif" required /></label>
      <label>Alternative text<input name="altText" type="text" maxLength={1000} placeholder="Peeer Studio logo" required /></label>
      <p className="field-help">JPEG, PNG, WebP, or AVIF. Maximum 10 MB. The file is stored in ImageKit.</p>
      <ActionMessage state={state} />
      <div className="form-actions"><button className="primary-button" type="submit" disabled={pending}>{pending ? "Uploading..." : "Upload and use logo"}</button></div>
    </form>
  );
}

function Field({ label, name, value, ...props }: { label: string; name: string; value: string } & React.InputHTMLAttributes<HTMLInputElement>) {
  return <label>{label}<input name={name} defaultValue={value} required {...props} /></label>;
}

function ActionMessage({ state }: { state: SettingsActionState }) {
  if (state.error) return <p className="form-error" role="alert">{state.error}</p>;
  if (state.success) return <p className="form-success" role="status">{state.success}</p>;
  return null;
}
