/**
 * Shapes for first-aid content. Developers only: reviewers edit the
 * condition files (e.g. epilepsy.ts), not this one.
 */

/** Supported bystander languages. "pcm" = Nigerian Pidgin. Yoruba ("yo") comes later. */
export const LANGS = ["en", "pcm"] as const;
export type Lang = (typeof LANGS)[number];

export const LANG_LABEL: Record<Lang, string> = {
  en: "English",
  pcm: "Pidgin",
};

/** One sentence in every supported language. */
export type Text = Record<Lang, string>;

/** What the app does alongside a response. Always deterministic code, never the AI. */
export type ResponseAction =
  | "start_timer" // start the seizure timer if it isn't running
  | "offer_call_contact" // show a big "Call <contact>" confirm button
  | "call_emergency" // show the 112 / 767 buttons prominently
  | "show_profile"; // show the owner's info card

export interface AgentResponse {
  /** First thing said out loud. Short. */
  say: Text;
  /** Optional numbered steps shown and read after `say`. */
  steps?: Text[];
  /** True → bystander is told to call 112 and offered the contact call. */
  escalate: boolean;
  actions?: ResponseAction[];
}

export interface ConditionContent<I extends string = string> {
  id: string;
  /** Reviewers update this after checking the content. */
  review: {
    status: "draft" | "reviewed";
    reviewedBy?: string;
    date?: string;
    notes?: string;
  };
  sources: string[];
  name: Text;
  summary: Text;
  symptoms: Text[];
  do: Text[];
  dont: Text[];
  callEmergencyIf: Text[];
  /** One fixed response per agent intent. The agent can only ever say these. */
  responses: Record<I, AgentResponse>;
}
