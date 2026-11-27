/**
 * Gemini as a CLASSIFIER only. It returns intent ids + language + confidence.
 * It never produces text that reaches the bystander (safety rule 1).
 * Server-only: uses GEMINI_API_KEY.
 */

import "server-only";
import { EPILEPSY_INTENTS, EPILEPSY_INTENT_IDS } from "./intents";
import type { RawClassification } from "./respond";

const MODEL = process.env.GEMINI_MODEL || "gemini-2.5-flash";
const TIMEOUT_MS = Number(process.env.GEMINI_TIMEOUT_MS || 6000);

const SYSTEM = `You are the understanding component of Gbàmí, an emergency app on the phone of a person with epilepsy.
A stranger (bystander) is with the person during a possible emergency in Lagos, Nigeria. They type or speak in English, Nigerian Pidgin, Yoruba or a mix, often with typos or speech-recognition errors.

Your ONLY job: classify the bystander's latest message into intent ids from this list. You never write advice.

${EPILEPSY_INTENT_IDS.map((id) => `- ${id}: ${EPILEPSY_INTENTS[id]}`).join("\n")}

Rules:
- Return every intent that applies, most urgent first, max 3. A message can both describe a state and ask a question ("e dey shake, make I put spoon for im mouth?" -> q_mouth, seizure_happening).
- Use the conversation so far to resolve short replies ("yes", "e don stop", "still") against what Gbàmí last asked.
- Any sign of danger (breathing problems, blue lips, injury, water, long or repeated seizure, won't wake) MUST be included, even if mentioned in passing.
- If you are unsure, use "unclear" and a low confidence. Never guess.
- lang: "pcm" if the message is mostly Nigerian Pidgin, "en" for English. For Yoruba use "en" (the app answers Yoruba in English for now) and set yoruba=true.
- landmark: if the bystander says where they are (street, bus stop, building, landmark), copy it verbatim, else "".
- confidence: 0..1, how sure you are the intents are right.`;

const SCHEMA = {
  type: "OBJECT",
  properties: {
    intents: { type: "ARRAY", items: { type: "STRING", enum: EPILEPSY_INTENT_IDS } },
    lang: { type: "STRING", enum: ["en", "pcm"] },
    yoruba: { type: "BOOLEAN" },
    confidence: { type: "NUMBER" },
    landmark: { type: "STRING" },
  },
  required: ["intents", "lang", "confidence", "landmark"],
};

export interface Turn {
  role: "bystander" | "gbami";
  text: string;
}

export function geminiConfigured(): boolean {
  return Boolean(process.env.GEMINI_API_KEY);
}

export async function classifyWithGemini(input: string, history: Turn[]): Promise<RawClassification> {
  const key = process.env.GEMINI_API_KEY;
  if (!key) throw new Error("GEMINI_API_KEY not set");

  const convo = history
    .slice(-6)
    .map((t) => `${t.role === "gbami" ? "Gbàmí" : "Bystander"}: ${t.text}`)
    .join("\n");
  const user = `${convo ? `Conversation so far:\n${convo}\n\n` : ""}Latest bystander message:\n"""${input.slice(0, 500)}"""`;

  const body: Record<string, unknown> = {
    systemInstruction: { parts: [{ text: SYSTEM }] },
    contents: [{ role: "user", parts: [{ text: user }] }],
    generationConfig: {
      temperature: 0,
      responseMimeType: "application/json",
      responseSchema: SCHEMA,
      ...(MODEL.startsWith("gemini-2.5-flash") ? { thinkingConfig: { thinkingBudget: 0 } } : {}),
    },
  };

  const ctrl = new AbortController();
  const timer = setTimeout(() => ctrl.abort(), TIMEOUT_MS);
  try {
    const res = await fetch(
      `https://generativelanguage.googleapis.com/v1beta/models/${MODEL}:generateContent`,
      {
        method: "POST",
        headers: { "Content-Type": "application/json", "x-goog-api-key": key },
        body: JSON.stringify(body),
        signal: ctrl.signal,
      },
    );
    if (!res.ok) throw new Error(`Gemini ${res.status}: ${(await res.text()).slice(0, 200)}`);
    const json = await res.json();
    const text: string | undefined = json?.candidates?.[0]?.content?.parts?.[0]?.text;
    if (!text) throw new Error("Gemini returned no content");
    const parsed = JSON.parse(text);
    if (!Array.isArray(parsed.intents)) throw new Error("Gemini output missing intents");
    return parsed as RawClassification;
  } finally {
    clearTimeout(timer);
  }
}
