/**
 * Everything the agent can recognise. The classifier (LLM via Groq, or the offline
 * keyword matcher) may only output these ids. Each id maps to fixed,
 * human-written content, so the AI never writes medical instructions.
 */

export const EPILEPSY_INTENTS = {
  seizure_happening:
    "Bystander describes an active seizure: shaking, jerking, convulsing, fitting, stiff body, fell down, foaming at mouth, eyes rolling, 'e dey shake', 'na giri-giri', 'e dey do anyhow'.",
  seizure_stopped:
    "The shaking/jerking has stopped; person is now still, sleeping, drowsy, confused or slowly waking up.",
  not_waking:
    "After the shaking stopped, the person will not wake up, is not responding, or has been unconscious for a long time.",
  not_breathing:
    "Person is not breathing, breathing very strangely, choking, turning blue/purple, or the bystander can't tell if they breathe.",
  seizure_long:
    "The seizure has lasted a long time (about 5 minutes or more), or bystander says it won't stop / 'e don tey'.",
  seizure_repeat:
    "A second seizure started, or seizures keep coming one after another without the person waking in between.",
  injured:
    "Person is hurt: bleeding, hit their head, cut, fell from height, broken bone, burn.",
  in_water:
    "The seizure happened in water (pool, bath, river, gutter with water) or the person may have inhaled water.",
  vomiting: "Person is vomiting or has vomit/fluid in their mouth.",
  q_mouth:
    "Asks about putting something in the person's mouth: spoon, finger, stick, cloth, holding the tongue, fear of swallowing tongue.",
  q_restrain:
    "Asks about holding the person down, stopping the movement, tying them, pressing their arms or legs.",
  q_remedy:
    "Asks about or proposes a traditional/folk remedy: pouring or splashing water, onion, shoe or anything to smell, palm oil, anointing oil, prayer instead of help, flogging, burning.",
  q_move:
    "Asks whether to carry, lift or move the person somewhere else.",
  q_food_drink:
    "Asks about giving water, drink, food or medicine by mouth.",
  q_what_to_do:
    "General request for help or next step without describing anything specific: 'what do I do', 'help me', 'wetin I go do'.",
  ack: "Acknowledgement or status update with no new problem: 'ok', 'done', 'I've done it', 'e don do'.",
  call_contact:
    "Asks Gbàmí to call or inform the person's family / emergency contact.",
  call_emergency:
    "Asks to call an ambulance, emergency services, 112, 767, hospital.",
  who_is_this:
    "Asks who the person is, their name, their condition, or whether they have a known illness.",
  location:
    "Bystander tells Gbàmí where they are or describes a nearby landmark.",
  unclear:
    "Cannot tell what is happening, unrelated to the emergency, or too vague to act on.",
} as const;

export type EpilepsyIntent = keyof typeof EPILEPSY_INTENTS;
export const EPILEPSY_INTENT_IDS = Object.keys(EPILEPSY_INTENTS) as EpilepsyIntent[];

export function isIntent(x: unknown): x is EpilepsyIntent {
  return typeof x === "string" && x in EPILEPSY_INTENTS;
}
