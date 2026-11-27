/**
 * Demo call safety (rule 7): consent is checked in the route; this file
 * rate-limits. In-memory, so limits reset when a serverless instance
 * restarts. Twilio trial accounts can also only reach verified numbers,
 * which is the hard backstop. TODO before any public launch: move to a
 * shared store (Supabase / Upstash).
 */

import "server-only";

type Bucket = number[]; // timestamps (ms)
const buckets = new Map<string, Bucket>();

function hit(key: string, limit: number, windowMs: number): boolean {
  const now = Date.now();
  const b = (buckets.get(key) ?? []).filter((t) => now - t < windowMs);
  if (b.length >= limit) {
    buckets.set(key, b);
    return false;
  }
  b.push(now);
  buckets.set(key, b);
  return true;
}

const MIN = 60_000;
const HOUR = 60 * MIN;
const DAY = 24 * HOUR;

export function checkCallLimits(phone: string, ip: string): { ok: true } | { ok: false; reason: string } {
  const perDay = Number(process.env.DEMO_MAX_CALLS_PER_DAY || 40);
  // Order matters: check the cheapest-to-trip limits first so a refused call
  // doesn't consume the other buckets more than needed.
  if (!hit(`num-min:${phone}`, 1, 2 * MIN)) return { ok: false, reason: "This number was called less than 2 minutes ago." };
  if (!hit(`num-day:${phone}`, 6, DAY)) return { ok: false, reason: "This number has had the maximum demo calls today." };
  if (!hit(`ip-hour:${ip}`, 8, HOUR)) return { ok: false, reason: "Too many demo calls from this device. Try again later." };
  if (!hit("global-day", perDay, DAY)) return { ok: false, reason: "The demo's daily call limit has been reached." };
  return { ok: true };
}
