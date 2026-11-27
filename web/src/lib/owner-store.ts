"use client";

/**
 * Owner-side settings for the demo (stored on this device only).
 * The presenter sets the contact's real phone number here, with consent.
 */

import { DEMO_PROFILES, type Profile } from "./profiles";

const KEY = "gbami.owner.v1";

export interface OwnerSettings {
  profileId: string;
  /** contactId -> E.164 number entered by presenter */
  contactPhones: Record<string, string>;
  /** contactId -> consent ticked for demo calls */
  contactConsent: Record<string, boolean>;
  /** Field key -> visible-when-locked override */
  visibility: Record<string, boolean>;
}

const DEFAULTS: OwnerSettings = { profileId: "tunde", contactPhones: {}, contactConsent: {}, visibility: {} };

export function loadSettings(): OwnerSettings {
  try {
    return { ...DEFAULTS, ...JSON.parse(localStorage.getItem(KEY) || "{}") };
  } catch {
    return DEFAULTS;
  }
}

export function saveSettings(s: OwnerSettings) {
  try {
    localStorage.setItem(KEY, JSON.stringify(s));
  } catch {
    /* ignore */
  }
}

export const VISIBILITY_FIELDS = [
  "firstName", "age", "conditionIds", "languages", "noteToHelper", "usualPattern", "bloodGroup", "homeArea",
] as const satisfies readonly (keyof Profile)[];

/** Base profile + this device's settings applied. */
export function resolveProfile(s: OwnerSettings): Profile {
  const base = DEMO_PROFILES.find((p) => p.id === s.profileId) ?? DEMO_PROFILES[0];
  const p: Profile = structuredClone(base);
  for (const f of VISIBILITY_FIELDS) {
    if (f in s.visibility) p[f].visibleWhenLocked = s.visibility[f];
  }
  p.contacts = p.contacts.map((c) => ({
    ...c,
    phone: s.contactPhones[c.id] ?? c.phone,
  }));
  return p;
}
