/**
 * Offline keyword classifier. Used when:
 *   1. there's no network / the LLM fails or is slow (full fallback), and
 *   2. always, as an escalation safety net: if it spots an emergency
 *      keyword, we escalate even if the LLM didn't (safety rule 2).
 * Runs in the browser and on the server. No dependencies.
 */

import type { Lang } from "@/content/types";
import type { EpilepsyIntent } from "./intents";

const PIDGIN_MARKERS =
  /\b(dey|wetin|una|abeg|comot|sef|oya|na|im|wahala|sharp sharp|e don|i don|make i|make we|no gree|no wan|e no|e fit|i fit|you fit|abi|shey|sabi|wey|pikin|dis|dat|jor|biko)\b/;

export function detectLang(text: string): Lang {
  return PIDGIN_MARKERS.test(normalise(text)) ? "pcm" : "en";
}

export function normalise(text: string): string {
  return text
    .toLowerCase()
    .normalize("NFD")
    .replace(/[̀-ͯ]/g, "") // strip Yoruba tone marks
    .replace(/[’']/g, "'")
    .replace(/[^a-z0-9' ]+/g, " ")
    .replace(/\s+/g, " ")
    .trim();
}

type Rule = { intent: EpilepsyIntent; test: (t: string) => boolean };

const re = (r: RegExp) => (t: string) => r.test(t);

/** Any number ≥ 5 followed by "min", or explicit long-time phrases. */
function isLong(t: string): boolean {
  const m = t.match(/\b(\d+|five|six|seven|eight|nine|ten|fifteen|twenty)\s*(min|mins|minute|minutes)\b/);
  if (m) {
    const words: Record<string, number> = { five: 5, six: 6, seven: 7, eight: 8, nine: 9, ten: 10, fifteen: 15, twenty: 20 };
    const n = words[m[1]] ?? parseInt(m[1], 10);
    if (n >= 5) return true;
  }
  return /long time|too long|won'?t stop|wont stop|not stopping|isn'?t stopping|keeps? shaking|still shaking|still dey shake|don tey|e no gree stop|no gree stop|no wan stop|e no stop|no dey stop|never stop/.test(t);
}

const NEGATED_STOP = /(won'?t|wont|not|no gree|no wan|e no|never|didn'?t|isn'?t|no dey) ?(\w+ )?stop/;

const RULES: Rule[] = [
  { intent: "not_breathing", test: re(/not breath|no (dey )?breath|isn'?t breath|can'?t breathe|stop(ped)? breath|no breathe|turn(ing|ed)? (blue|purple)|(lips?|mouth|face) (is |are |don |dey )?(turn )?(blue|purple)|chok|breath(ing)? (is |dey )?(strange|weird|funny)|no air/) },
  { intent: "in_water", test: re(/(in|inside|for|into) (the )?(water|pool|river|bath|bathtub|gutter|lagoon|sea|stream)|drown|swim/) },
  { intent: "seizure_long", test: isLong },
  { intent: "seizure_repeat", test: re(/\bagain\b|another (one|seizure|fit|attack)|second (one|time|seizure)|back to back|one after (the )?other|start(ed|ing)? (shaking )?again|e don start again/) },
  { intent: "injured", test: re(/blood|bleed|wound|\bcut\b|hit (his |her |their |im )?head|knack (im )?head|broke|broken|burn|injur|(is|he's|she's|they're|e don|don|got|get) hurt|swell/) },
  { intent: "not_waking", test: re(/(no|not|won'?t|wont|isn'?t|e no|never) (dey |wan |gree )?(wake|respond|answer|open (his|her|their|im) eye)|unconscious|unresponsive|passed out|no dey respond|no response/) },
  { intent: "vomiting", test: re(/vomit|throw(ing)? up|puk/) },
  { intent: "q_mouth", test: re(/spoon|tongue|(put|insert|enter|stuff|force|open|give).{0,25}\bmouth\b|(finger|stick|cloth|wood|object|something|anything).{0,20}\bmouth\b|\bbite\b/) },
  { intent: "q_restrain", test: re(/hold (him|her|them|am|im)? ?down|hold (am|him|her|them)\b|restrain|\btie\b|press (him|her|am|im|them)|(stop|control) (the |im |his |her |their )?(shak|mov|jerk)|pin (him|her|them|am) /) },
  { intent: "q_remedy", test: re(/pour|splash|onion|shoe|slipper|smell|palm oil|anointing|holy water|oil|pray|flog|slap|beat (am|him|her)/) },
  { intent: "q_move", test: re(/carry|lift|move (him|her|them|am|im)|drag|take (him|her|them|am) (to|go|away)|carry am/) },
  { intent: "q_food_drink", test: re(/(give|offer|pour).{0,20}(water|drink|food|medicine|drug|tablet|something to eat)|\bdrink\b|\beat\b|\bfeed\b|medicine|tablet|panadol|\bdrug/) },
  { intent: "seizure_stopped", test: (t) => !NEGATED_STOP.test(t) && !isLong(t) && /stopped|don stop|has stop|it stop|e stop|calm(ed)? down|no (dey )?shake again|not shaking|stopped shaking|(is|dey|lying) still|sleeping|asleep|dey sleep|e don rest|is it over|e don finish|e don calm|confused|doesn'?t know where|dey confuse|waking up|e don wake|opened (his|her|their) eyes/.test(t) },
  { intent: "seizure_happening", test: re(/shak|jerk|convuls|fitting|having (a )?fit|\bfits\b|seiz|giri|stiff|foam|eyes? (dey |are |is )?roll|\bfell\b|fall down|collaps|trembl|twitch|do anyhow|spasm|epilep|kpai|thrash|gbon|warapa|giri/) },
  { intent: "call_emergency", test: re(/ambulance|\b112\b|\b767\b|emergency|hospital|doctor|nurse|police/) },
  { intent: "call_contact", test: re(/family|sister|brother|mum|mom|mother|father|\bdad\b|wife|husband|relative|contact|people for house|call (his|her|their|im) |tell (his|her|their|im) |inform/) },
  { intent: "who_is_this", test: re(/who (is|be) (this|he|she|dis|am|the)|what('?s| is) (his|her|their) name|wetin dey do am|what('?s| is) wrong|condition|which sickness|is (he|she|they) (sick|ill)|any (sickness|illness)/) },
  { intent: "location", test: re(/(we (are|dey)|i (am|dey)|we're|i'm) (at|for|near|inside|by|opposite|beside|in front)|\bnear\b|opposite|junction|bus ?stop|\bstreet\b|\bestate\b|beside|\bmall\b|market/) },
  { intent: "q_what_to_do", test: re(/what (do|should|can|will) i do|wetin (i|make i|i go|we) (go )?do|\bhelp\b|what now|what next|\babeg\b|how (do|can) i help/) },
  { intent: "ack", test: re(/^(ok|okay|done|alright|i don do|e don do|i have done|i've done|i did|yes|yeah|oya|thank|i don put|i don turn)/) },
];

export const ESCALATING_INTENTS: ReadonlySet<EpilepsyIntent> = new Set([
  "not_breathing",
  "in_water",
  "seizure_long",
  "seizure_repeat",
  "injured",
  "not_waking",
  "call_emergency",
]);

export interface KeywordResult {
  intents: EpilepsyIntent[];
  lang: Lang;
  confidence: number;
}

export function classifyKeyword(text: string, contactNames: string[] = []): KeywordResult {
  const t = normalise(text);
  const lang = detectLang(text);
  const matched = new Set<EpilepsyIntent>();
  for (const r of RULES) if (r.test(t)) matched.add(r.intent);

  for (const name of contactNames) {
    if (name && new RegExp(`\\b${normalise(name)}\\b`).test(t)) matched.add("call_contact");
  }

  // Overlaps: the more specific state wins.
  if (matched.has("seizure_stopped")) matched.delete("seizure_happening");
  if (matched.has("not_waking")) matched.delete("seizure_stopped");
  if (matched.has("seizure_long") || matched.has("seizure_repeat")) matched.delete("seizure_happening");
  if (matched.size > 1) matched.delete("ack");
  if (matched.size > 1) matched.delete("q_what_to_do");

  if (matched.size === 0) return { intents: ["unclear"], lang, confidence: 0.2 };
  return { intents: [...matched], lang, confidence: 0.7 };
}
