#!/usr/bin/env node
/**
 * Phrase accuracy metric for the pitch.
 *   npm run dev            (in another terminal)
 *   npm run eval           -> uses http://localhost:3000
 *   BASE=https://… npm run eval
 *
 * Reports: intent accuracy (expected intent present) and escalation recall
 * (mustEscalate phrases that were escalated) + false-escalation rate.
 */
import { readFileSync, writeFileSync, mkdirSync } from "node:fs";
import { fileURLToPath } from "node:url";

const BASE = process.env.BASE || "http://localhost:3000";
const { phrases } = JSON.parse(readFileSync(new URL("../eval/phrases.json", import.meta.url), "utf8"));

const rows = [];
for (const p of phrases) {
  const res = await fetch(`${BASE}/api/agent`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ input: p.text, history: [], contactNames: ["Ada"] }),
  });
  const d = await res.json();
  const hit = p.expect.some((e) => d.intents?.includes(e));
  const escOk = p.mustEscalate ? d.escalate : true;
  const falseEsc = !p.mustEscalate && d.escalate && !p.expect.includes("unclear");
  rows.push({ ...p, got: d.intents, escalate: d.escalate, source: d.source, confidence: d.confidence, hit, escOk, falseEsc, modelError: d.modelError });
  const mark = hit && escOk ? "✓" : "✗";
  console.log(`${mark} [${d.source}] ${p.text}  →  ${d.intents?.join(", ")}${d.escalate ? "  (ESCALATE)" : ""}${!hit ? `   expected ${p.expect.join("/")}` : ""}${!escOk ? "   MISSED ESCALATION" : ""}`);
}

const n = rows.length;
const acc = rows.filter((r) => r.hit).length;
const must = rows.filter((r) => r.mustEscalate);
const recall = must.filter((r) => r.escalate).length;
const notMust = rows.filter((r) => !r.mustEscalate);
const fe = rows.filter((r) => r.falseEsc).length;
console.log(`\nIntent accuracy:     ${acc}/${n} = ${((100 * acc) / n).toFixed(0)}%`);
console.log(`Escalation recall:   ${recall}/${must.length} = ${((100 * recall) / must.length).toFixed(0)}%`);
console.log(`Over-escalation:     ${fe}/${notMust.length} non-emergency phrases told to call 112`);
const sources = [...new Set(rows.map((r) => r.source))].join(", ");
console.log(`Classifier source:   ${sources}`);

mkdirSync(new URL("../eval/results/", import.meta.url), { recursive: true });
const out = new URL(`../eval/results/${new Date().toISOString().replace(/[:.]/g, "-")}.json`, import.meta.url);
writeFileSync(out, JSON.stringify({ base: BASE, at: new Date().toISOString(), accuracy: acc / n, escalationRecall: recall / must.length, overEscalation: fe, rows }, null, 2));
console.log(`Saved ${fileURLToPath(out)}`);
