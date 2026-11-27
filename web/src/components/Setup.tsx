"use client";

import { useEffect, useState } from "react";
import { epilepsy } from "@/content/epilepsy";
import { loadSettings, resolveProfile, saveSettings, VISIBILITY_FIELDS, type OwnerSettings } from "@/lib/owner-store";
import { DEMO_PROFILES } from "@/lib/profiles";

const FIELD_LABEL: Record<(typeof VISIBILITY_FIELDS)[number], string> = {
  firstName: "First name",
  age: "Age",
  conditionIds: "Condition (needed for first-aid guidance)",
  languages: "Languages",
  noteToHelper: "Note to helper",
  usualPattern: "What my seizures are usually like",
  bloodGroup: "Blood group",
  homeArea: "Home area",
};

interface Status {
  llm: boolean;
  llmLabel: string;
  twilio: boolean;
  allowlistSize: number;
  allowAny: boolean;
}

export default function Setup() {
  // Rendered client-only (see ClientOnly in page.tsx).
  const [s, setS] = useState<OwnerSettings>(() => loadSettings());
  const [status, setStatus] = useState<Status | null>(null);

  useEffect(() => {
    fetch("/api/status").then((r) => r.json()).then(setStatus).catch(() => {});
  }, []);

  const p = resolveProfile(s);
  const update = (next: OwnerSettings) => {
    setS(next);
    saveSettings(next);
  };

  return (
    <section className="mt-10 rounded-3xl bg-[var(--paper)] p-6 text-[var(--ink)]">
      <div className="flex flex-wrap items-baseline justify-between gap-2">
        <h2 className="text-2xl font-bold">Owner setup</h2>
        <span className="text-sm text-[var(--muted)]">Saved on this device only</span>
      </div>

      {status && (
        <div className="mt-3 flex flex-wrap gap-2 text-sm font-bold">
          <Pill ok={status.llm} label={status.llm ? `AI agent: ${status.llmLabel}` : "AI agent: offline keyword mode"} />
          <Pill ok={status.twilio} label={status.twilio ? "Calls: real (Twilio)" : "Calls: simulated"} />
          {status.twilio && <Pill ok={status.allowlistSize > 0 || status.allowAny} label={status.allowAny ? "Any number allowed" : `${status.allowlistSize} approved number(s)`} />}
        </div>
      )}

      <label className="mt-5 block text-base font-bold">
        Demo profile
        <select
          value={s.profileId}
          onChange={(e) => update({ ...s, profileId: e.target.value })}
          className="mt-1 block w-full rounded-xl border-2 border-[var(--line)] bg-white p-3 text-lg"
        >
          {DEMO_PROFILES.map((d) => (
            <option key={d.id} value={d.id}>
              {d.firstName.value}, {d.age.value}, {d.conditionIds.value.map((c) => (c === "epilepsy" ? epilepsy.name.en : c)).join(", ")} (fictional)
            </option>
          ))}
        </select>
      </label>

      <h3 className="mt-6 text-lg font-bold">Visible on the lock screen</h3>
      <p className="text-sm text-[var(--muted)]">Only ticked fields are ever shown to a bystander.</p>
      <div className="mt-2 grid gap-2 sm:grid-cols-2">
        {VISIBILITY_FIELDS.map((f) => {
          const field = p[f];
          return (
            <label key={f} className="flex items-start gap-3 rounded-xl border-2 border-[var(--line)] bg-white p-3">
              <input
                type="checkbox"
                className="mt-1 h-5 w-5 shrink-0 accent-[var(--brand)]"
                checked={field.visibleWhenLocked}
                onChange={(e) => update({ ...s, visibility: { ...s.visibility, [f]: e.target.checked } })}
              />
              <span>
                <span className="block font-bold">{FIELD_LABEL[f]}</span>
                <span className="block text-sm text-[var(--muted)]">{display(field.value)}</span>
              </span>
            </label>
          );
        })}
      </div>

      <h3 className="mt-6 text-lg font-bold">Emergency contacts</h3>
      {p.contacts.map((c) => {
        const phone = s.contactPhones[c.id] ?? "";
        const valid = /^\+[1-9]\d{7,14}$/.test(phone);
        return (
          <div key={c.id} className="mt-2 rounded-xl border-2 border-[var(--line)] bg-white p-4">
            <div className="font-bold">
              {c.name} · {c.relation}
            </div>
            <label className="mt-2 block text-sm font-semibold">
              Phone number (international format)
              <input
                inputMode="tel"
                value={phone}
                placeholder="+2348012345678"
                onChange={(e) =>
                  update({
                    ...s,
                    contactPhones: { ...s.contactPhones, [c.id]: e.target.value.replace(/[^\d+]/g, "") },
                    // Changing the number withdraws consent: it must be re-given for the new number.
                    contactConsent: { ...s.contactConsent, [c.id]: false },
                  })
                }
                className="mt-1 block w-full rounded-lg border-2 border-[var(--line)] p-2.5 text-lg"
                style={{ fontSize: 18 }}
              />
            </label>
            {phone && !valid && <p className="mt-1 text-sm font-semibold text-[var(--alarm)]">Use +234… format.</p>}
            <label className="mt-3 flex items-start gap-3">
              <input
                type="checkbox"
                className="mt-1 h-5 w-5 shrink-0 accent-[var(--brand)]"
                disabled={!valid}
                checked={Boolean(s.contactConsent[c.id]) && valid}
                onChange={(e) => update({ ...s, contactConsent: { ...s.contactConsent, [c.id]: e.target.checked } })}
              />
              <span className="text-sm">
                The person who owns this number agrees to receive automated demo calls and texts from Gbàmí. (Trial
                accounts can only reach numbers verified on the calling account.)
              </span>
            </label>
          </div>
        );
      })}
    </section>
  );
}

const NAMES: Record<string, string> = { pcm: "Pidgin", en: "English", epilepsy: "Epilepsy (seizures)" };
function display(v: unknown): string {
  return Array.isArray(v) ? v.map((x) => NAMES[x] ?? x).join(", ") : String(v);
}

function Pill({ ok, label }: { ok: boolean; label: string }) {
  return (
    <span className={`rounded-full px-3 py-1 ${ok ? "bg-[#d8f0df] text-[var(--ok)]" : "bg-[var(--warn-bg)] text-[#6b4a00]"}`}>{label}</span>
  );
}
