# Gbàmí

**We help the stranger help you.**

*Gbàmí* is Yoruba for "save me".

Gbàmí is an emergency companion for people with special needs. In an emergency the owner often can't speak for themselves, so the person who needs guidance is the **stranger standing over them**. Gbàmí lives on the phone's lock screen, so any bystander can help without unlocking it.

It starts with **epilepsy**, in **English and Nigerian Pidgin**.

Prototype for the **AI in Nigeria × Flutterwave AI Startup Challenge, Lagos 2026**.

---

## The demo

Tunde is 24, has epilepsy and speaks Pidgin. His sister Ada is his emergency contact. He has just collapsed and his phone is locked. You're the stranger.

1. Open the locked phone and tap the red **Help** button.
2. **Info mode** opens instantly: who Tunde is, what a seizure looks like, what to do and what never to do. 112, 767 and Ada are always one tap away.
3. Tap **Talk to Gbàmí** and say or type *"He dey shake for ground."* Gbàmí starts a seizure timer and reads out the steps in Pidgin.
4. Ask *"Make I put spoon for im mouth?"* and Gbàmí answers *"No. No put anything for im mouth at all."*
5. Gbàmí offers to **call Ada** with a spoken briefing and a text with the location. This is simulated for now and clearly labelled.
6. Open the **incident timeline** to see every step and every decision the agent made.
7. Try to unlock the phone. Without the owner PIN, nothing else on the phone can be reached.

| Page | What it is |
|---|---|
| `/` | About Gbàmí |
| `/phone` | The simulated locked phone (the demo) |
| `/setup` | Owner setup: what's visible when locked, Ada's number. Reach it by unlocking the phone with PIN **2468** |
| `/timeline` | Incident timeline (family view) |
| `/content` | Every word of first-aid guidance Gbàmí can say, for reviewers |

All profiles are fictional.

---

## How it works

```
Bystander speaks or types
        │
        ▼
LLM via Groq ──── understands only. Returns situation ids such as
        │         "seizure_happening" or "q_mouth", plus language and confidence.
        │         It never writes advice.
        ▼
Safety rules ──── keyword check adds any emergency the model missed;
        │         low confidence → "call 112"
        ▼
Fixed first-aid content (human-written, Red Cross / St John based)
        │
        ▼
Shown in large type + read aloud + logged to the timeline
```

- **Offline first.** The first-aid card needs no network. If the AI is slow, down or the phone is offline, a built-in keyword matcher answers instead.
- **The 5-minute rule is a timer, not AI.** If a seizure passes 5 minutes, Gbàmí tells the bystander to call 112.
- **Voice** uses the phone's own speech engines. Recognition uses Nigerian English (en-NG).

## Safety rules

1. **The AI never invents medical instructions.** All guidance comes from one human-written file, [`web/src/content/epilepsy.ts`](web/src/content/epilepsy.ts). The AI only chooses which part to say.
2. **When unsure, escalate.** If the AI isn't confident or the input is unclear, Gbàmí says call 112 and offers to call the family.
3. **Emergency numbers are always one tap away**, on every screen.
4. **Locked mode exposes almost nothing.** Only the owner's opted-in details, the agent and approved calls. No messages, contacts, money or settings.
5. **The owner controls what's shown.** Hidden fields are never sent to the lock screen.
6. **No real medical data.** Demo profiles are fictional.
7. **Demo calls need consent**, an approved-number list and rate limits.

> **Content status: draft.** The first-aid wording needs sign-off from a qualified first-aider, and the Pidgin needs review by fluent speakers. Review it at `/content`. Instructions for editing are at the top of `epilepsy.ts`, and no coding is needed.

---

## Run it locally

Requires Node.js 20+.

```bash
cd web
npm install
cp .env.example .env.local    # then add your GROQ_API_KEY (optional)
npm run dev                   # http://localhost:3000
```

Without any keys everything still works: the agent uses the offline keyword matcher, and calls are marked **SIMULATED**.

| Variable | Needed? | What it does |
|---|---|---|
| `GROQ_API_KEY` | Recommended | Turns on the AI that understands varied phrasing |
| `GROQ_MODEL` | Optional | Defaults to `openai/gpt-oss-20b` |
| `TWILIO_*` | Later | Real briefing calls and texts to the emergency contact |
| `DEMO_ALLOWED_NUMBERS` | With Twilio | The only numbers real calls may go to |

To test on a phone on the same Wi-Fi, open `http://<your-laptop-ip>:3000/phone`. The microphone and location need https, so they only work once deployed.

## Deploy (Vercel)

```bash
vercel login
cd web
vercel link                              # create/link the project
vercel env add GROQ_API_KEY production   # paste the key when asked
vercel --prod                            # gives you the public https link
```

- https is automatic, so the mic and location work on phones, including iPhone Safari.
- The offline service worker only runs in the deployed (production) build.
- Re-deploy after any change with `vercel --prod`. The link stays the same.

## Measuring accuracy

```bash
cd web
npm run dev        # terminal 1
npm run eval       # terminal 2  (or: BASE=https://your-link npm run eval)
```

The eval reports how often the agent picks the right guidance, how often it escalates when it must, and how often it escalates when it shouldn't.

The current phrases in [`web/eval/phrases.json`](web/eval/phrases.json) were written by the team, so the score is not yet meaningful. **Collect 30–40 real ways people describe a seizure in English, Pidgin and Yoruba, from people outside the team,** then quote that number.

---

## Project layout

```
web/                          Next.js app (the web demo)
  src/content/epilepsy.ts     ← all first-aid guidance (edit here)
  src/content/ui.ts           button and label wording
  src/lib/agent/              intents, Groq classifier, keyword fallback, safety rules
  src/lib/call/               briefing + SMS templates, Twilio, rate limits
  src/components/Phone.tsx    lock screen, info card, agent
  eval/phrases.json           test phrases for the accuracy metric
CLAUDE.md                     product brief and rules
```

More developer detail is in [`web/README.md`](web/README.md).

## Upcoming

- **Rate limit on the agent endpoint** before the public link is shared.
- **Calls and texts through the phone itself:** one tap to call Ada, plus a ready-to-send text with the location. No Twilio needed, and it works without mobile data.
- **Android app** with a real Help screen on the lock screen, opened from a lock-screen notification.
- **iPhone:** Medical ID plus a QR/NFC sticker on the case that opens the web version.
- **Twilio briefing call** for the "Ada's phone rings" moment.
- **Timeline sync** (Supabase), so the family sees it on their own phone.
- **Yoruba voice, and more conditions:** asthma, low blood sugar, autism meltdowns, dementia and wandering, deaf and non-verbal communication.
