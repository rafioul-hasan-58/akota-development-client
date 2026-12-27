"use client";

import { useRef, useState, type FormEvent } from "react";
import { Pencil, Save, UserRound } from "lucide-react";
import { useAuth, type ProfileUpdates } from "@/components/AuthProvider";

const FIELDS = [
  { name: "name", label: "Full name", type: "text", autoComplete: "name", maxLength: 100 },
  { name: "email", label: "Email address", type: "email", autoComplete: "email", maxLength: 254 },
  { name: "phone", label: "Phone number", type: "tel", autoComplete: "tel", maxLength: 40 },
  { name: "nominee", label: "Nominee", type: "text", autoComplete: "off", maxLength: 150 },
] as const;

export function ProfileEditor() {
  const { user, updateProfile } = useAuth();
  const [editing, setEditing] = useState(false);
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");
  const triggerRef = useRef<HTMLButtonElement>(null);

  function closeEditor() {
    setEditing(false);
    setError("");
    triggerRef.current?.focus();
  }

  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const data = new FormData(event.currentTarget);
    const updates: ProfileUpdates = {
      name: String(data.get("name") ?? "").trim(),
      email: String(data.get("email") ?? "").trim(),
      phone: String(data.get("phone") ?? "").trim(),
      nominee: String(data.get("nominee") ?? "").trim(),
    };
    if (Object.values(updates).some((value) => !value)) {
      setError("Please complete all fields before saving.");
      return;
    }
    if (!updateProfile(updates)) {
      setError("Your changes could not be saved. Check that browser storage is enabled and try again.");
      return;
    }
    setMessage("Profile updated in this browser's demo session.");
    closeEditor();
  }

  if (!user) return null;

  return (
    <div className="mt-5 w-full text-left">
      <button ref={triggerRef} type="button" aria-expanded={editing} aria-controls="profile-update-form" onClick={() => {
        if (editing) { closeEditor(); return; }
        setMessage("");
        setError("");
        setEditing(true);
      }} className="inline-flex h-11 w-full items-center justify-center gap-2 rounded-2xl bg-gradient-to-r from-sky-500 to-[#0a4db8] text-sm font-semibold text-white shadow-md shadow-sky-200 hover:brightness-105">
        <Pencil className="h-4 w-4" />{editing ? "Close editor" : "Update Profile"}
      </button>
      {message && <p role="status" className="mt-3 rounded-xl bg-emerald-50 p-3 text-xs leading-relaxed text-emerald-700">{message}</p>}
      {editing && <form id="profile-update-form" onSubmit={handleSubmit} className="mt-4 space-y-4 rounded-2xl border border-sky-100 bg-sky-50/40 p-4">
        <div className="flex items-start gap-3 border-b border-sky-100 pb-4">
          <span className="rounded-xl bg-sky-100 p-2 text-sky-700"><UserRound className="h-5 w-5" /></span>
          <div><h2 className="text-sm font-bold text-[#07286d]">Personal information</h2><p className="mt-1 text-xs leading-relaxed text-slate-500">Update your contact and nominee details.</p></div>
        </div>
        {FIELDS.map((field, index) => <div key={field.name}>
          <label htmlFor={`profile-${field.name}`} className="mb-1.5 block text-xs font-semibold text-slate-600">{field.label} <span aria-hidden="true" className="text-rose-500">*</span></label>
          <input id={`profile-${field.name}`} name={field.name} type={field.type} autoComplete={field.autoComplete} autoFocus={index === 0} defaultValue={user[field.name]} required maxLength={field.maxLength} className="h-11 w-full min-w-0 rounded-xl border border-sky-200 bg-white px-3 text-sm text-[#07286d] focus:border-sky-500 focus:outline-none focus:ring-4 focus:ring-sky-100" />
        </div>)}
        <p className="text-[11px] leading-relaxed text-slate-500">Changes are saved to this browser&apos;s demo session and reset after logging out. Membership and share details are managed by Akota.</p>
        {error && <p role="alert" className="rounded-xl bg-rose-50 p-3 text-xs text-rose-700">{error}</p>}
        <div className="grid grid-cols-2 gap-2">
          <button type="button" onClick={closeEditor} className="h-11 rounded-xl border border-sky-200 bg-white text-sm font-semibold text-slate-600">Cancel</button>
          <button type="submit" className="inline-flex h-11 items-center justify-center gap-2 rounded-xl bg-sky-700 text-sm font-semibold text-white hover:bg-sky-800"><Save className="h-4 w-4" />Save changes</button>
        </div>
      </form>}
    </div>
  );
}
