/**
 * EPILEPSY / SEIZURE FIRST-AID CONTENT
 * ====================================
 *
 * This file is the ONLY source of medical guidance Gbàmí gives about
 * seizures. The AI never writes its own: it only picks one of the
 * `responses` below.
 *
 * How to edit (no coding needed):
 *   - Change only the text between the quotes "like this".
 *   - `en` = English, `pcm` = Nigerian Pidgin.
 *   - Keep sentences short. A stressed stranger reads and hears these.
 *   - Write "them / their" in English and "am / im" in Pidgin, never he/she.
 *   - `escalate: true` means Gbàmí tells the bystander to call 112 and offers
 *     to call the family. Only turn it OFF after a first-aider agrees.
 *   - When a first-aider has checked everything, update `review` below.
 *
 * Based on tonic-clonic seizure first aid from the British Red Cross,
 * St John Ambulance and Epilepsy Society. Local myths (spoon, water, onion,
 * shoe) are handled because bystanders in Nigeria often reach for them.
 */

import type { ConditionContent } from "./types";
import type { EpilepsyIntent } from "@/lib/agent/intents";

export const epilepsy: ConditionContent<EpilepsyIntent> = {
  id: "epilepsy",

  review: {
    status: "draft",
    notes:
      "Written by the team from Red Cross / St John guidance. Needs sign-off by a qualified first-aider. Pidgin needs review by fluent speakers.",
  },

  sources: [
    "British Red Cross: First aid for seizures (epilepsy)",
    "St John Ambulance: Seizures in adults",
    "Epilepsy Society: Seizure first aid",
  ],

  name: { en: "Epilepsy (seizures)", pcm: "Epilepsy (giri-giri / seizure)" },

  summary: {
    en: "They may have a seizure: shaking they can't control. Most seizures stop on their own in 1–3 minutes. Keep them safe until it stops.",
    pcm: "Dem fit get seizure: body go dey shake and dem no fit control am. Most seizure dey stop by imsef for 1–3 minutes. Keep am safe till e stop.",
  },

  symptoms: [
    { en: "Suddenly falls and goes stiff", pcm: "E go fall down sharp sharp, body go stiff" },
    { en: "Arms and legs jerk or shake", pcm: "Hand and leg go dey shake or jerk" },
    { en: "May cry out, drool or foam at the mouth", pcm: "E fit shout, saliva or foam fit comot for mouth" },
    { en: "Noisy breathing, lips may look blue", pcm: "Breathing fit dey make noise, lip fit turn blue" },
    { en: "May wet themselves", pcm: "E fit urinate for body" },
    { en: "Afterwards: confused, sleepy, slow to answer", pcm: "After: e go dey confused, sleepy, e no go answer quick" },
  ],

  do: [
    { en: "Stay calm and stay with them", pcm: "Calm down, stay with am" },
    { en: "Note the time it started", pcm: "Check the time wey e start" },
    { en: "Move hard or sharp things away", pcm: "Comot hard or sharp things from near am" },
    { en: "Put something soft under their head", pcm: "Put something soft under im head" },
    { en: "Loosen anything tight around the neck", pcm: "Loose anything wey tight for im neck" },
    { en: "When the shaking stops, turn them on their side", pcm: "When the shaking stop, turn am lie for im side" },
    { en: "Talk calmly and stay until they're fully awake", pcm: "Talk to am softly, stay till e wake well" },
  ],

  dont: [
    { en: "Never put anything in their mouth. No spoon, no finger", pcm: "No put anything for im mouth at all. No spoon, no finger" },
    { en: "Don't hold them down or stop the movement", pcm: "No hold am down, no try stop the shaking" },
    { en: "Don't pour water on them or make them smell anything", pcm: "No pour water for am, no give am anything to smell" },
    { en: "Don't give food, drink or medicine until fully awake", pcm: "No give am food, water or medicine until e wake well" },
    { en: "Don't move them unless they're in danger", pcm: "No move am unless e dey for danger" },
  ],

  callEmergencyIf: [
    { en: "Shaking lasts more than 5 minutes", pcm: "Shaking pass 5 minutes" },
    { en: "Another seizure starts", pcm: "Another seizure start again" },
    { en: "Not breathing normally after it stops", pcm: "E no dey breathe well after e stop" },
    { en: "Doesn't wake up after the shaking stops", pcm: "E no wake after the shaking stop" },
    { en: "They are injured, or it happened in water", pcm: "E wound, or e happen for water" },
  ],

  responses: {
    seizure_happening: {
      say: {
        en: "This looks like a seizure. Stay with them. Most seizures stop by themselves in a few minutes. I'm timing it.",
        pcm: "E be like seizure. Stay with am. Most seizure dey stop by imsef for few minutes. I don start time.",
      },
      steps: [
        { en: "Move hard or sharp things away from them.", pcm: "Comot hard or sharp things from near am." },
        { en: "Put something soft under their head.", pcm: "Put something soft under im head." },
        { en: "Don't hold them down. Don't put anything in their mouth.", pcm: "No hold am down. No put anything for im mouth." },
        { en: "When the shaking stops, turn them on their side.", pcm: "When the shaking stop, turn am lie for im side." },
      ],
      escalate: false,
      actions: ["start_timer"],
    },

    seizure_stopped: {
      say: {
        en: "Good. The shaking has stopped. Now turn them gently onto their side.",
        pcm: "Good. The shaking don stop. Now turn am softly lie for im side.",
      },
      steps: [
        { en: "Check they are breathing normally.", pcm: "Check say e dey breathe well." },
        { en: "Stay with them. They may be confused or sleepy. That is normal.", pcm: "Stay with am. E fit dey confused or sleepy. Na normal." },
        { en: "Talk calmly. Tell them where they are and that they're safe.", pcm: "Talk to am softly. Tell am where e dey and say e safe." },
        { en: "No food or drink until they're fully awake.", pcm: "No food or water until e wake well." },
      ],
      escalate: false,
    },

    not_waking: {
      say: {
        en: "Keep them on their side and check they're breathing. If they don't wake up, call 112 now.",
        pcm: "Make e still lie for im side, check say e dey breathe. If e no wake, call 112 now now.",
      },
      steps: [
        { en: "If they are not breathing normally, call 112 straight away. The operator will guide you.", pcm: "If e no dey breathe well, call 112 sharp sharp. Dem go tell you wetin to do." },
        { en: "Stay with them until help comes.", pcm: "Stay with am till help come." },
      ],
      escalate: true,
      actions: ["call_emergency", "offer_call_contact"],
    },

    not_breathing: {
      say: {
        en: "Call 112 now. Tell them the person is not breathing normally after a seizure.",
        pcm: "Call 112 now now. Tell dem say the person no dey breathe well after seizure.",
      },
      steps: [
        { en: "Put the phone on speaker. The operator will tell you what to do.", pcm: "Put the phone for speaker. Dem go tell you wetin to do." },
        { en: "If the shaking has stopped, keep them on their side.", pcm: "If the shaking don stop, make e lie for im side." },
      ],
      escalate: true,
      actions: ["call_emergency", "offer_call_contact"],
    },

    seizure_long: {
      say: {
        en: "A seizure over 5 minutes is an emergency. Call 112 now.",
        pcm: "Seizure wey pass 5 minutes na emergency. Call 112 now now.",
      },
      steps: [
        { en: "Keep them safe from hard objects. Don't hold them down.", pcm: "Keep am far from hard things. No hold am down." },
        { en: "Nothing in their mouth.", pcm: "No put anything for im mouth." },
        { en: "Stay with them until help arrives.", pcm: "Stay with am till help reach." },
      ],
      escalate: true,
      actions: ["call_emergency", "offer_call_contact"],
    },

    seizure_repeat: {
      say: {
        en: "Another seizure is an emergency. Call 112 now.",
        pcm: "Another seizure wey start again na emergency. Call 112 now now.",
      },
      steps: [
        { en: "Keep them safe from hard objects. Don't hold them down.", pcm: "Keep am far from hard things. No hold am down." },
        { en: "Nothing in their mouth.", pcm: "No put anything for im mouth." },
        { en: "When it stops, turn them on their side.", pcm: "When e stop, turn am lie for im side." },
      ],
      escalate: true,
      actions: ["call_emergency", "offer_call_contact", "start_timer"],
    },

    injured: {
      say: {
        en: "Because they are hurt, call 112 now.",
        pcm: "As e don wound, call 112 now now.",
      },
      steps: [
        { en: "While the shaking continues, don't hold them. Keep them away from hard things.", pcm: "As e still dey shake, no hold am. Keep am far from hard things." },
        { en: "Once it stops, turn them on their side and stay with them.", pcm: "Once e stop, turn am lie for im side and stay with am." },
      ],
      escalate: true,
      actions: ["call_emergency", "offer_call_contact"],
    },

    in_water: {
      say: {
        en: "Call 112 now. A seizure in water is an emergency, even if they seem fine after.",
        pcm: "Call 112 now now. Seizure for water na emergency, even if e be like say e don okay.",
      },
      steps: [
        { en: "Keep their head above the water. Get them out safely once the shaking stops.", pcm: "Make im head dey above the water. Bring am comot safely once the shaking stop." },
        { en: "Then turn them on their side.", pcm: "Then turn am lie for im side." },
      ],
      escalate: true,
      actions: ["call_emergency", "offer_call_contact"],
    },

    vomiting: {
      say: {
        en: "Turn them onto their side so the vomit can come out of their mouth.",
        pcm: "Turn am lie for im side make the vomit fit comot for im mouth.",
      },
      steps: [
        { en: "Don't put your fingers in their mouth.", pcm: "No put your finger for im mouth." },
        { en: "If they are not breathing normally, call 112 now.", pcm: "If e no dey breathe well, call 112 now now." },
      ],
      escalate: false,
    },

    q_mouth: {
      say: {
        en: "No. Never put anything in their mouth. Not a spoon, not your finger. They will not swallow their tongue.",
        pcm: "No. No put anything for im mouth at all. No spoon, no finger. E no go swallow im tongue.",
      },
      steps: [
        { en: "Putting things in their mouth can break teeth or block breathing.", pcm: "If you put something for im mouth, e fit break teeth or block im breath." },
        { en: "Just put something soft under their head.", pcm: "Just put something soft under im head." },
      ],
      escalate: false,
    },

    q_restrain: {
      say: {
        en: "No. Don't hold them down. Let the shaking happen. Holding them can cause injury.",
        pcm: "No. No hold am down. Leave the shaking make e happen. If you hold am, e fit wound.",
      },
      steps: [
        { en: "Move hard things away and cushion their head instead.", pcm: "Instead, comot hard things and put something soft under im head." },
      ],
      escalate: false,
    },

    q_remedy: {
      say: {
        en: "No. Don't pour water on them or make them smell anything. It does not stop a seizure and can hurt them.",
        pcm: "No. No pour water for am, no give am onion or shoe to smell. E no dey stop seizure, e fit even harm am.",
      },
      steps: [
        { en: "Most seizures stop by themselves. Keep them safe and wait with them.", pcm: "Most seizure dey stop by imsef. Keep am safe, wait with am." },
      ],
      escalate: false,
    },

    q_move: {
      say: {
        en: "Don't move them, unless they are in danger like a road, fire, water or stairs.",
        pcm: "No move am, unless e dey for danger like road, fire, water or staircase.",
      },
      steps: [
        { en: "If you must move them, gently drag them by the shoulders to safety.", pcm: "If you must move am, drag am softly by im shoulder go safe place." },
        { en: "Otherwise move hard things away from them instead.", pcm: "If not, just comot hard things from near am." },
      ],
      escalate: false,
    },

    q_food_drink: {
      say: {
        en: "No. Don't give food, water or medicine by mouth until they're fully awake. They could choke.",
        pcm: "No. No give am food, water or medicine until e wake well well. E fit choke.",
      },
      escalate: false,
    },

    q_what_to_do: {
      say: {
        en: "I'm here to help. Is their body shaking right now, or has it stopped?",
        pcm: "I dey here to help. Im body dey shake now, or e don stop?",
      },
      steps: [
        { en: "If shaking: cushion their head, move hard things away, nothing in their mouth.", pcm: "If e dey shake: put something soft under im head, comot hard things, no put anything for im mouth." },
        { en: "If it stopped: turn them on their side and check their breathing.", pcm: "If e don stop: turn am lie for im side, check im breathing." },
      ],
      escalate: false,
    },

    ack: {
      say: {
        en: "Well done. Stay with them. Tell me if anything changes.",
        pcm: "Well done. Stay with am. Tell me if anything change.",
      },
      escalate: false,
    },

    call_contact: {
      say: {
        en: "I can call their emergency contact and tell them what's happening and where you are.",
        pcm: "I fit call im family person, tell dem wetin dey happen and where una dey.",
      },
      escalate: false,
      actions: ["offer_call_contact"],
    },

    call_emergency: {
      say: {
        en: "Tap 112 to call emergency services. Put the phone on speaker so you can keep helping.",
        pcm: "Press 112 to call emergency. Put am for speaker make you fit dey help am.",
      },
      escalate: true,
      actions: ["call_emergency", "offer_call_contact"],
    },

    who_is_this: {
      say: {
        en: "Here is what they chose to share.",
        pcm: "See wetin dem choose make people see.",
      },
      escalate: false,
      actions: ["show_profile"],
    },

    location: {
      say: {
        en: "Thank you. I'll include that when I call their family.",
        pcm: "Thank you. I go tell im family dis one when I call dem.",
      },
      escalate: false,
    },

    unclear: {
      say: {
        en: "I'm not sure I understood. If you're worried, call 112 now. Is their body shaking, or has it stopped?",
        pcm: "I no too understand. If you dey fear, call 112 now. Im body dey shake, or e don stop?",
      },
      escalate: true,
      actions: ["call_emergency", "offer_call_contact"],
    },
  },
};
