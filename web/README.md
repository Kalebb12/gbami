# Gbàmí web demo

Next.js 16 app: simulated locked phone → Help → info card → agent → briefing call → incident timeline.

```bash
npm install
cp .env.example .env.local   # optional: add Groq / Twilio keys
npm run dev                  # http://localhost:3000
```

Without keys everything still works: the agent uses the offline keyword matcher, and calls are clearly marked **SIMULATED**.

## Where things live

| What | Where |
|---|---|
| **First-aid content (the only medical text)** | `src/content/epilepsy.ts`. Reviewers can read it all at `/content` |
| Button and label wording | `src/content/ui.ts` |
| Agent intents (what can be recognised) | `src/lib/agent/intents.ts` |
| LLM classifier via Groq (outputs intent ids only) | `src/lib/agent/llm.ts` |
| Offline keyword classifier and escalation safety net | `src/lib/agent/keyword.ts` |
| Safety rules (confidence, escalation, reply building) | `src/lib/agent/respond.ts` |
| Call briefing + SMS templates | `src/lib/call/briefing.ts` |
| Call consent / allowlist / rate limits | `src/app/api/call/route.ts`, `src/lib/call/ratelimit.ts` |
| Demo profiles (fictional) and lock-screen visibility | `src/lib/profiles.ts` |
| Incident timeline (localStorage for now) | `src/lib/incident.ts`, `/timeline` |

## How the agent stays safe

1. The LLM (Groq, OpenAI-compatible API) receives the bystander's words and returns **only** intent ids, language and confidence (JSON schema enforced).
2. `finaliseDecision` adds any emergency the keyword matcher spotted (the model can only add caution, never remove it), and escalates if confidence is below 0.55.
3. The reply is assembled **only** from `src/content/epilepsy.ts`.
4. If the LLM is slow, down or the phone is offline, the keyword matcher decides instead.
5. The 5-minute seizure rule is a plain timer, not AI.

## Accuracy metric

```bash
npm run dev           # terminal 1
npm run eval          # terminal 2 (BASE=https://your-deploy npm run eval for prod)
```

Edit `eval/phrases.json`. The current phrases are team-written seeds. **Replace them with 30–40 real phrases collected from other people** before quoting a number.

## Upcoming (not built yet)

**Calls and texts through the phone itself** (no Twilio, works without mobile data):
- *Web demo:* "Text Ada" opens the phone's Messages app with the situation and a map link already filled in, so the bystander just taps Send. "Call Ada" already uses the phone's dialer (`tel:`).
- *Android app:* call and text Ada directly over the cellular network from the lock-screen Help screen. Gbàmí can read the briefing aloud on speakerphone so Ada hears it. Check Google Play's policy on call/SMS permissions for emergency apps before publishing. A sideloaded demo APK is fine.
- *Twilio briefing call* (automated voice to Ada) stays an optional extra for the pitch "phone rings" moment.

**Real lock-screen Help:**
- *Android:* a native app with a screen that shows over the lock screen without unlocking, opened from a permanent lock-screen notification or a lock-screen shortcut. Reuses these web screens. The OS returns to the lock screen on Home/Back, so the rest of the phone stays locked.
- *iPhone:* third-party lock-screen apps aren't allowed. Use Medical ID plus a QR/NFC sticker on the case that opens the web version on the bystander's phone.

**Later:** timeline sync to Supabase (family sees it on their own phone), shared rate-limit store, Yoruba voice, more conditions.
