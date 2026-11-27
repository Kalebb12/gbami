/**
 * Demo profiles. ALL FICTIONAL (safety rule 6): no real medical data.
 *
 * Each shareable field has a `visibleWhenLocked` flag the owner controls
 * (safety rule 5). Only fields with visibleWhenLocked === true are ever
 * passed to the locked-mode screens. See `lockedView()`.
 */

import type { Lang } from "@/content/types";

export interface Field<T> {
  value: T;
  visibleWhenLocked: boolean;
}

export interface Contact {
  id: string;
  name: string;
  relation: string;
  /** E.164, e.g. +2348012345678. Demo numbers are entered by the presenter. */
  phone: string;
  /** Owner approved this contact for calls from the locked screen. */
  approvedForLockedCalls: boolean;
}

export interface Profile {
  id: string;
  firstName: Field<string>;
  age: Field<number>;
  conditionIds: Field<string[]>;
  languages: Field<Lang[]>;
  /** Owner's own words to a bystander. Not medical instructions. */
  noteToHelper: Field<string>;
  /** e.g. "Seizures usually last about 2 minutes" */
  usualPattern: Field<string>;
  bloodGroup: Field<string>;
  homeArea: Field<string>;
  contacts: Contact[];
}

export const DEMO_PROFILES: Profile[] = [
  {
    id: "tunde",
    firstName: { value: "Tunde", visibleWhenLocked: true },
    age: { value: 24, visibleWhenLocked: true },
    conditionIds: { value: ["epilepsy"], visibleWhenLocked: true },
    languages: { value: ["pcm", "en"], visibleWhenLocked: true },
    noteToHelper: {
      value: "Thank you for stopping. I have epilepsy. Please stay with me until I wake up properly.",
      visibleWhenLocked: true,
    },
    usualPattern: {
      value: "My seizures usually last about 2 minutes. I'm confused for 10–15 minutes after.",
      visibleWhenLocked: true,
    },
    bloodGroup: { value: "O+", visibleWhenLocked: false },
    homeArea: { value: "Yaba, Lagos", visibleWhenLocked: false },
    contacts: [
      {
        id: "ada",
        name: "Ada",
        relation: "Sister",
        phone: "",
        approvedForLockedCalls: true,
      },
    ],
  },
];

/** The ONLY profile shape the locked screens receive. Hidden fields are absent, not just hidden. */
export interface LockedView {
  firstName?: string;
  age?: number;
  conditionIds: string[];
  languages?: Lang[];
  noteToHelper?: string;
  usualPattern?: string;
  bloodGroup?: string;
  homeArea?: string;
  contacts: Pick<Contact, "id" | "name" | "relation" | "phone">[];
}

function pick<T>(f: Field<T>): T | undefined {
  return f.visibleWhenLocked ? f.value : undefined;
}

export function lockedView(p: Profile): LockedView {
  return {
    firstName: pick(p.firstName),
    age: pick(p.age),
    // Conditions must be visible for guidance to work; if hidden, the card
    // falls back to generic "call 112" only.
    conditionIds: pick(p.conditionIds) ?? [],
    languages: pick(p.languages),
    noteToHelper: pick(p.noteToHelper),
    usualPattern: pick(p.usualPattern),
    bloodGroup: pick(p.bloodGroup),
    homeArea: pick(p.homeArea),
    contacts: p.contacts
      .filter((c) => c.approvedForLockedCalls)
      .map(({ id, name, relation, phone }) => ({ id, name, relation, phone })),
  };
}

export const EMERGENCY_NUMBERS = [
  { number: "112", label: { en: "Emergency", pcm: "Emergency" } },
  { number: "767", label: { en: "Lagos Emergency", pcm: "Lagos Emergency" } },
] as const;
