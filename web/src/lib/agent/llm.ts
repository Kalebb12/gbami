/**
 * The LLM as a CLASSIFIER only (via Groq). It returns intent ids + language
 * + confidence. It never produces text that reaches the bystander
 * (safety rule 1). Server-only: uses GROQ_API_KEY.
 *
 * Groq's API is OpenAI-compatible, so switching provider later means
 * changing LLM_BASE_URL / model / key, not code.
 */

import "server-only";
import { EPILEPSY_INTENTS, EPILEPSY_INTENT_IDS } from "./intents";
import type { RawClassification, Turn } from "./respond";

const BASE_URL = process.env.LLM_BASE_URL || "https://api.groq.com/openai/v1";
const MODEL = process.env.GROQ_MODEL || "openai/gpt-oss-20b";
const TIMEOUT_MS = Number(process.env.LLM_TIMEOUT_MS || 6000);

const SYSTEM = `You are the understanding component of Gbàmí, an emergency app on the phone of a person with epilepsy.
A stranger (bystander) is with the person during a possible emergency in Lagos, Nigeria. They type or speak in English, Nigerian Pidgin, Yoruba or a mix, often with typos or speech-recognition errors.

Your ONLY job: classify the bystander's latest message into intent ids from this list. You never write advice.

${EPILEPSY_INTENT_IDS.map((id) => `- ${id}: ${EPILEPSY_INTENTS[id]}`).join("\n")}

Rules:
- Return every intent that applies, most urgent first, max 3. A message can both describe a state and ask a question ("e dey shake, make I put spoon for im mouth?" -> q_mouth, seizure_happening).
- Use the conversation so far to resolve short replies ("yes", "e don stop", "still") against what Gbàmí last asked.
- Any sign of danger (breathing problems, blue lips, injury, water, long or repeated seizure, won't wake) MUST be included, even if mentioned in passing.
- If you are unsure, use "unclear" and a low confidence. Never guess.
- lang: "pcm" if the message is mostly Nigerian Pidgin, "en" for English. For Yoruba use "en" (the app answers Yoruba in English for now).
- landmark: if the bystander says where they are (street, bus stop, building, landmark), copy it verbatim, else "".
- confidence: 0..1, how sure you are the intents are right.

Respond with ONLY a JSON object: {"intents": [...], "lang": "en"|"pcm", "confidence": number, "landmark": string}`;

const SCHEMA = {
  type: "object",
  properties: {
    intents: { type: "array", items: { type: "string", enum: EPILEPSY_INTENT_IDS } },
    lang: { type: "string", enum: ["en", "pcm"] },
    confidence: { type: "number" },
    landmark: { type: "string" },
  },
  required: ["intents", "lang", "confidence", "landmark"],
  additionalProperties: false,
};

export function llmConfigured(): boolean {
  return Boolean(process.env.GROQ_API_KEY);
}

export function llmLabel(): string {
  return `Groq · ${MODEL}`;
}

async function call(messages: { role: string; content: string }[], mode: "schema" | "json", signal: AbortSignal) {
  const body: Record<string, unknown> = {
    model: MODEL,
    messages,
    temperature: 0,
    max_completion_tokens: 300,
    response_format:
      mode === "schema"
        ? { type: "json_schema", json_schema: { name: "classification", schema: SCHEMA } }
        : { type: "json_object" },
  };
  // Reasoning models: keep thinking short for speed.
  if (MODEL.startsWith("openai/gpt-oss")) body.reasoning_effort = "low";

  return fetch(`${BASE_URL}/chat/completions`, {
    method: "POST",
    headers: { "Content-Type": "application/json", Authorization: `Bearer ${process.env.GROQ_API_KEY}` },
    body: JSON.stringify(body),
    signal,
  });
}

export async function classifyWithLLM(input: string, history: Turn[]): Promise<RawClassification> {
  if (!llmConfigured()) throw new Error("GROQ_API_KEY not set");

  const convo = history
    .slice(-6)
    .map((t) => `${t.role === "gbami" ? "Gbàmí" : "Bystander"}: ${t.text}`)
    .join("\n");
  const user = `${convo ? `Conversation so far:\n${convo}\n\n` : ""}Latest bystander message:\n"""${input.slice(0, 500)}"""`;
  const messages = [
    { role: "system", content: SYSTEM },
    { role: "user", content: user },
  ];

  const ctrl = new AbortController();
  const timer = setTimeout(() => ctrl.abort(), TIMEOUT_MS);
  try {
    let res = await call(messages, "schema", ctrl.signal);
    // Not every model supports json_schema; fall back to plain JSON mode once.
    if (res.status === 400) res = await call(messages, "json", ctrl.signal);
    if (!res.ok) throw new Error(`Groq ${res.status}: ${(await res.text()).slice(0, 200)}`);
    const json = await res.json();
    const text: string | undefined = json?.choices?.[0]?.message?.content;
    if (!text) throw new Error("Groq returned no content");
    const parsed = JSON.parse(text);
    if (!Array.isArray(parsed.intents)) throw new Error("LLM output missing intents");
    // Output is validated again in finaliseDecision: unknown intents are dropped.
    return parsed as RawClassification;
  } finally {
    clearTimeout(timer);
  }
}
