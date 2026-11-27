# CLAUDE.md — Gbàmí

> **Gbàmí** (Yoruba: "save me") — *We help the stranger help you.*

## What we're building

Gbàmí is an emergency companion for people with special needs (e.g. epilepsy, asthma, diabetes, autism, dementia, deaf or non-verbal users). In an emergency the owner often can't speak for themselves — the person who needs help is the **stranger standing over them**. Gbàmí lives on the phone's lock screen so any bystander can help without unlocking it.

Built for the **AI in Nigeria × Flutterwave AI Startup Challenge, Lagos 2026**. Application with a working demo link is due **Monday 30 November 2026**.

**Stage: prototype.** Optimise for a reliable, convincing end-to-end demo, not completeness. One condition done perfectly beats five done badly.

You (Claude) decide the implementation: architecture, libraries, file structure and code. This file sets the product, the rules and the priorities.

---

## The two modes

### 1. Info mode (works instantly, no AI needed)
What a bystander sees first after tapping **Help** on the lock screen:
- Who the owner is (only what they chose to show)
- Their condition(s), in plain words
- **Symptoms** to recognise ("what this looks like")
- **Do** and **Don't** lists (e.g. epilepsy: turn them on their side / never put anything in their mouth)
- When to call emergency services
- **Emergency contacts** with one-tap call, plus 112 / 767 (Lagos emergency lines) always visible

Info mode must work **offline**, load instantly, and be readable at a glance by a stressed stranger. Large text, high contrast, minimal scrolling.

### 2. Agent mode (further assistance)
For when the bystander needs more than the card:
- The bystander talks or types to Gbàmí in **English, Nigerian Pidgin or Yoruba**
- Gbàmí understands what's happening ("he dey shake for ground", "make I put spoon for im mouth?") and guides them step by step, out loud
- Gbàmí can **call the emergency contact for the bystander** and brief them by voice: who, what's happening, where (location plus nearby landmark)
- Gbàmí recognises when the situation needs emergency services and says so clearly
- Everything that happens is logged as an incident timeline the family can see afterwards

Agent mode builds on info mode — it never replaces it. If the agent is unavailable (no network, error), the bystander still has the full info card.

---

## Non-negotiable safety rules

If a change would break one of these, stop and flag it.

1. **The AI never invents medical instructions.** All first-aid guidance comes from fixed, human-written content per condition, based on recognised first-aid guidance (Red Cross / St John). The agent's job is to understand the bystander, choose the right piece of that content, answer questions from it, and keep the person calm. It may phrase reassurance and conversation freely, but not medical steps.
2. **When unsure, escalate.** Low confidence, unclear input or anything matching a "call emergency services" condition → tell the bystander to call 112 and offer to call the contact.
3. **Emergency numbers are always one tap away**, in both modes.
4. **Locked mode exposes almost nothing.** While locked, Gbàmí may only show the owner's opted-in info, run the agent, and call approved contacts and emergency numbers. No access to messages, contacts list, money, settings, or the rest of the app.
5. **The owner controls disclosure.** Only fields the owner explicitly marked as visible when locked are ever shown.
6. **No real medical data** in the repo or demo. Demo profiles are fictional.
7. **Demo calling safety:** any call to a phone number entered in the demo needs consent and rate limiting.

---

## Prototype scope

**Must work for the demo:**
- A **public web demo** judges can open in a browser: a simulated locked phone → Help → info mode → agent mode → a real call to a phone number → incident timeline. This is the required demo link.
- **One condition done perfectly: epilepsy / seizures**, in English and Pidgin.
- Agent mode understanding varied, real-world bystander phrasing.
- Voice briefing call + text with location to the emergency contact.

**Nice to have:**
- Android app with the real lock-screen Help entry (Android first; iOS doesn't allow third-party lock-screen apps — iOS users get the web version).
- Yoruba voice.
- More conditions: asthma, hypoglycaemia, autism meltdown, dementia / wandering, deaf & non-verbal communication help.
- Offline voice playback of guidance.

**Out of scope for now:**
- Payments / Flutterwave (not required by the challenge; maybe later an "emergency fund" button).
- Fine-tuning models.
- Full accounts and auth — a demo profile picker is enough.

---

## Constraints

- Dev laptop has **8 GB RAM**: avoid anything that needs an Android emulator or heavy local services. Prefer hosted services and cloud builds.
- Team's phones include iPhones — the web demo must work well in iPhone Safari.
- Lagos network is unreliable: keep the demo fast, cache what you can, and make failures graceful.
- Calling services on trial plans may only reach verified numbers — account for this in the demo.
- Prefer the team's familiar stack where it fits (Python/FastAPI, Next.js, Supabase, Expo, Gemini, Whisper), but choose what's best.

---

## What success looks like (the pitch)

The live demo:
1. Pick demo profile "Tunde, 24, epilepsy, speaks Pidgin/English, emergency contact: sister Ada".
2. A "bystander" (a judge) picks up the **locked** phone and taps Help.
3. Info mode shows instantly: epilepsy, symptoms, do / don't, call Ada, call 112.
4. They switch to agent mode: "He dey shake for ground." Gbàmí guides them in Pidgin.
5. "Make I put spoon for im mouth?" → "No. Never put anything in im mouth."
6. Ada's phone rings in the room and plays the briefing; a location text arrives.
7. The incident timeline shows what happened.
8. Show the safety limits: nothing else on the phone is reachable while locked.

**One number for the pitch:** collect 30–40 real ways people describe a seizure in English, Pidgin and Yoruba, and measure how often the agent picks the right guidance and how reliably it escalates when it should. Collect phrases from real people, not just the team.

Always keep a pre-recorded fallback video of the full flow.

---

## Working style

- Build the riskiest parts first (the Android lock-screen entry, the real phone call), so problems surface early.
- Keep all first-aid content in one clearly separated place, easy for a non-developer to review and edit.
- Log every agent decision so the timeline and accuracy metric come for free.
- Simple, typed, readable prototype code. Small commits.
- When a decision trades safety for convenience, choose safety and note it.

---

## Timeline

| Day | Goal |
|---|---|
| Fri 27 Nov | Epilepsy content (English + Pidgin), info mode, agent mode core |
| Sat 28 Nov | Emergency call + location text, public web demo live |
| Sun 29 Nov | Android lock-screen build, phrase testing + metric, demo video |
| Mon 30 Nov | Polish, submit application early in the day |
