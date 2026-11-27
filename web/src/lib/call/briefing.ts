/**
 * The voice briefing + SMS sent to the emergency contact. Fixed templates
 * filled with structured facts. No AI-written text (safety rule 1).
 */

export const SITUATIONS = ["seizure_happening", "seizure_stopped", "emergency", "unknown"] as const;
export type Situation = (typeof SITUATIONS)[number];

export interface BriefingFacts {
  contactName: string;
  ownerName: string; // "your family member" if owner hid their name
  situation: Situation;
  /** Minutes since the seizure timer started, if running. */
  minutes?: number;
  /** Human-readable reason, picked from a fixed list. */
  escalationReason?: EscalationReason;
  place?: string; // reverse-geocoded address
  landmark?: string; // what the bystander said
  mapsUrl?: string;
}

export const ESCALATION_REASONS = {
  not_breathing: "they may not be breathing normally",
  in_water: "the seizure happened in water",
  seizure_long: "the seizure has lasted more than 5 minutes",
  seizure_repeat: "another seizure started",
  injured: "they are injured",
  not_waking: "they are not waking up",
  call_emergency: "the bystander asked for an ambulance",
  unclear: "the situation is unclear",
} as const;
export type EscalationReason = keyof typeof ESCALATION_REASONS;

function situationSentence(f: BriefingFacts): string {
  const mins =
    f.minutes !== undefined && f.minutes >= 1
      ? ` It started about ${Math.round(f.minutes)} minute${Math.round(f.minutes) === 1 ? "" : "s"} ago.`
      : "";
  switch (f.situation) {
    case "seizure_happening":
      return `${f.ownerName} is having a seizure right now.${mins}`;
    case "seizure_stopped":
      return `${f.ownerName} had a seizure. The shaking has stopped and they are recovering.${mins}`;
    case "emergency":
      return `${f.ownerName} had a seizure and needs urgent help.${mins}`;
    default:
      return `${f.ownerName} may be having a medical emergency.`;
  }
}

function whereSentence(f: BriefingFacts): string {
  const parts: string[] = [];
  if (f.landmark) parts.push(`The person helping says they are at: ${f.landmark}.`);
  if (f.place) parts.push(`The phone's location is near ${f.place}.`);
  if (!parts.length && f.mapsUrl) return "Their exact location is in the text message we are sending you.";
  if (!parts.length) return "We could not get the location yet.";
  return parts.join(" ");
}

export function voiceBriefing(f: BriefingFacts): string {
  const esc = f.escalationReason
    ? ` The bystander has been told to call 1 1 2, because ${ESCALATION_REASONS[f.escalationReason]}.`
    : "";
  return [
    `Hello ${f.contactName}. This is Gbami, the emergency app on ${f.ownerName}'s phone.`,
    `${situationSentence(f)}${esc}`,
    `A stranger is with ${f.ownerName} now, and Gbami is guiding them through first aid.`,
    whereSentence(f),
    `We have sent you a text message with a map link. Please call ${f.ownerName}'s phone or go to them now.`,
  ].join(" ");
}

export function smsBody(f: BriefingFacts): string {
  const esc = f.escalationReason ? ` Bystander told to call 112: ${ESCALATION_REASONS[f.escalationReason]}.` : "";
  const lines = [
    `GBAMI ALERT: ${situationSentence(f)}${esc}`,
    f.landmark ? `Bystander says: ${f.landmark}` : "",
    f.place ? `Near: ${f.place}` : "",
    f.mapsUrl ? `Map: ${f.mapsUrl}` : "Location not available yet.",
    "(Gbami demo. Fictional profile.)",
  ];
  return lines.filter(Boolean).join("\n");
}
