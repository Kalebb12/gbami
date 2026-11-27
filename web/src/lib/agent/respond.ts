/**
 * Turns a classification into what Gbàmí says. Deterministic. Every word
 * comes from the content file, never from the model.
 */

import { epilepsy } from "@/content/epilepsy";
import type { AgentResponse, Lang, ResponseAction } from "@/content/types";
import { EPILEPSY_INTENT_IDS, isIntent, type EpilepsyIntent } from "./intents";
import { ESCALATING_INTENTS, classifyKeyword } from "./keyword";

/** Below this, we treat the input as unclear and escalate (safety rule 2). */
export const MIN_CONFIDENCE = 0.55;
export const MAX_INTENTS = 3;

export type DecisionSource = "llm" | "keyword" | "llm+keyword";

export interface Turn {
  role: "bystander" | "gbami";
  text: string;
}

export interface Decision {
  input: string;
  intents: EpilepsyIntent[];
  lang: Lang;
  confidence: number;
  source: DecisionSource;
  landmark?: string;
  escalate: boolean;
  /** Why we escalated, for the timeline + metric. */
  escalationReason?: string;
  latencyMs?: number;
  modelError?: string;
}

/** Ordering: emergencies, then direct questions, then states, then meta. */
const ORDER: EpilepsyIntent[] = [
  "not_breathing", "in_water", "seizure_long", "seizure_repeat", "injured", "not_waking",
  "q_mouth", "q_restrain", "q_remedy", "q_move", "q_food_drink",
  "vomiting", "seizure_happening", "seizure_stopped",
  "call_emergency", "call_contact", "who_is_this", "location", "q_what_to_do", "ack", "unclear",
];

export function sortIntents(intents: EpilepsyIntent[]): EpilepsyIntent[] {
  return [...new Set(intents)].sort((a, b) => ORDER.indexOf(a) - ORDER.indexOf(b));
}

export interface RawClassification {
  intents: unknown[];
  lang?: unknown;
  confidence?: unknown;
  landmark?: unknown;
}

/**
 * Applies the safety rules to a raw model output, merged with the keyword
 * safety net. The model can only ADD caution here, never remove it.
 */
export function finaliseDecision(
  input: string,
  raw: RawClassification | null,
  opts: { contactNames?: string[]; modelError?: string; latencyMs?: number } = {},
): Decision {
  const kw = classifyKeyword(input, opts.contactNames);

  if (!raw) {
    return withEscalation({
      input,
      intents: sortIntents(kw.intents).slice(0, MAX_INTENTS),
      lang: kw.lang,
      confidence: kw.confidence,
      source: "keyword",
      escalate: false,
      modelError: opts.modelError,
      latencyMs: opts.latencyMs,
    });
  }

  let intents = raw.intents.filter(isIntent);
  // Clear Pidgin markers ("dey", "wetin", "im"…) win over the model, which is
  // occasionally inconsistent on language; otherwise trust the model.
  const lang: Lang = kw.lang === "pcm" ? "pcm" : raw.lang === "pcm" || raw.lang === "en" ? raw.lang : kw.lang;
  let confidence = typeof raw.confidence === "number" ? Math.max(0, Math.min(1, raw.confidence)) : 0;
  let source: DecisionSource = "llm";

  if (intents.length === 0) {
    intents = ["unclear"];
    confidence = 0;
  }

  // Safety net: keyword-detected emergencies are always added.
  const missed = kw.intents.filter((i) => ESCALATING_INTENTS.has(i) && !intents.includes(i));
  if (missed.length) {
    intents = [...missed, ...intents.filter((i) => i !== "unclear" && i !== "ack")];
    source = "llm+keyword";
  }

  const landmark = typeof raw.landmark === "string" && raw.landmark.trim() ? raw.landmark.trim().slice(0, 120) : undefined;

  return withEscalation({
    input,
    intents: sortIntents(intents).slice(0, MAX_INTENTS),
    lang,
    confidence,
    source,
    landmark,
    escalate: false,
    latencyMs: opts.latencyMs,
  });
}

function withEscalation(d: Decision): Decision {
  const escalating = d.intents.find((i) => epilepsy.responses[i].escalate);
  if (escalating) return { ...d, escalate: true, escalationReason: `intent:${escalating}` };
  if (d.confidence < MIN_CONFIDENCE) {
    // Low confidence: answer with "unclear" content as well, which tells them to call 112.
    const intents = d.intents.includes("unclear") ? d.intents : sortIntents([...d.intents, "unclear"]).slice(0, MAX_INTENTS);
    return { ...d, intents, escalate: true, escalationReason: `low_confidence:${d.confidence.toFixed(2)}` };
  }
  return d;
}

export interface Reply {
  /** Lines to show and speak, in order. */
  lines: string[];
  steps: string[];
  actions: ResponseAction[];
  escalate: boolean;
}

export function buildReply(d: Decision): Reply {
  const responses: AgentResponse[] = d.intents.map((i) => epilepsy.responses[i]);
  const lines = responses.map((r) => r.say[d.lang]);
  // Steps from the most important response that has any, to keep it short.
  const withSteps = responses.find((r) => r.steps?.length);
  const steps = withSteps?.steps?.map((s) => s[d.lang]) ?? [];
  const actions = [...new Set(responses.flatMap((r) => r.actions ?? []))];
  if (d.escalate && !actions.includes("call_emergency")) actions.push("call_emergency");
  if (d.escalate && !actions.includes("offer_call_contact")) actions.push("offer_call_contact");
  return { lines, steps, actions, escalate: d.escalate };
}

export { EPILEPSY_INTENT_IDS };
