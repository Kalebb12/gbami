"use client";

import type { Turn } from "./gemini";
import { finaliseDecision, type Decision } from "./respond";

const CLIENT_TIMEOUT_MS = 8000;

/** Ask the server (Gemini). On any failure, decide locally with keywords. Never throws. */
export async function decide(input: string, history: Turn[], contactNames: string[]): Promise<Decision> {
  if (typeof navigator !== "undefined" && !navigator.onLine) {
    return finaliseDecision(input, null, { contactNames, modelError: "offline" });
  }
  const ctrl = new AbortController();
  const timer = setTimeout(() => ctrl.abort(), CLIENT_TIMEOUT_MS);
  const started = Date.now();
  try {
    const res = await fetch("/api/agent", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ input, history, contactNames }),
      signal: ctrl.signal,
    });
    if (!res.ok) throw new Error(`agent ${res.status}`);
    return (await res.json()) as Decision;
  } catch (e) {
    return finaliseDecision(input, null, {
      contactNames,
      modelError: e instanceof Error ? e.message : "network",
      latencyMs: Date.now() - started,
    });
  } finally {
    clearTimeout(timer);
  }
}
