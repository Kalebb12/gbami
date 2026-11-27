"use client";

/**
 * Incident timeline. Every agent decision and action is logged here, so the
 * family timeline and the accuracy metric come for free.
 * Prototype: stored in localStorage on the device. TODO: sync to Supabase
 * so family can see it from their own phone.
 */

import type { Decision } from "./agent/respond";

export type IncidentEvent =
  | { t: number; type: "help_opened" }
  | { t: number; type: "mode"; mode: "info" | "agent" }
  | { t: number; type: "lang"; lang: string }
  | { t: number; type: "timer_started"; via: "agent" | "button" }
  | { t: number; type: "timer_alert"; minutes: number }
  | { t: number; type: "bystander"; text: string; via: "voice" | "text" | "chip" }
  | { t: number; type: "decision"; decision: Decision }
  | { t: number; type: "gbami"; text: string }
  | { t: number; type: "emergency_dial"; number: string }
  | { t: number; type: "contact_dial"; name: string }
  | { t: number; type: "location"; lat: number; lng: number; accuracy: number }
  | { t: number; type: "location_failed"; reason: string }
  | { t: number; type: "briefing_call"; name: string; simulated: boolean; ok: boolean; detail: string; briefing?: string; sms?: string }
  | { t: number; type: "call_status"; status: string }
  | { t: number; type: "ended" };

type NoT<E> = E extends unknown ? Omit<E, "t"> : never;
export type NewEvent = NoT<IncidentEvent>;

export interface Incident {
  id: string;
  profileId: string;
  startedAt: number;
  events: IncidentEvent[];
}

const KEY = "gbami.incidents.v1";

function readAll(): Incident[] {
  try {
    return JSON.parse(localStorage.getItem(KEY) || "[]");
  } catch {
    return [];
  }
}

function writeAll(list: Incident[]) {
  try {
    localStorage.setItem(KEY, JSON.stringify(list.slice(0, 20)));
  } catch {
    /* storage full or blocked: timeline is best-effort, help must still work */
  }
}

export function startIncident(profileId: string): Incident {
  const inc: Incident = {
    id: `inc_${Date.now().toString(36)}`,
    profileId,
    startedAt: Date.now(),
    events: [{ t: Date.now(), type: "help_opened" }],
  };
  writeAll([inc, ...readAll()]);
  return inc;
}

export function logEvent(incidentId: string, e: NewEvent) {
  const list = readAll();
  const inc = list.find((i) => i.id === incidentId);
  if (!inc) return;
  inc.events.push({ ...e, t: Date.now() } as IncidentEvent);
  writeAll(list);
}

export function listIncidents(): Incident[] {
  return readAll();
}

export function clearIncidents() {
  writeAll([]);
}
