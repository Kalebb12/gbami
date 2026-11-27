# Gbàmí web demo

Next.js 16 app: simulated locked phone → Help → info card → agent → briefing call → incident timeline.

```bash
npm install
cp .env.example .env.local   # optional: add Gemini / Twilio keys
npm run dev                  # http://localhost:3000
```

Without keys everything still works: the agent uses the offline keyword matcher, and calls are clearly marked **SIMULATED**.

## Where things live

| What | Where |
|---|---|
| **First-aid content (the only medical text)** | `src/content/epilepsy.ts`. Reviewers can read it all at `/content` |
| Button and label wording | `src/content/ui.ts` |
| Agent intents (what can be recognised) | `src/lib/agent/intents.ts` |
| Gemini classifier (outputs intent ids only) | `src/lib/agent/gemini.ts` |
| Offline keyword classifier and escalation safety net | `src/lib/agent/keyword.ts` |
| Safety rules (confidence, escalation, reply building) | `src/lib/agent/respond.ts` |
| Call briefing + SMS templates | `src/lib/call/briefing.ts` |
| Call consent / allowlist / rate limits | `src/app/api/call/route.ts`, `src/lib/call/ratelimit.ts` |
| Demo profiles (fictional) and lock-screen visibility | `src/lib/profiles.ts` |
| Incident timeline (localStorage for now) | `src/lib/incident.ts`, `/timeline` |

## How the agent stays safe

1. Gemini receives the bystander's words and returns **only** intent ids, language and confidence (JSON schema enforced).
2. `finaliseDecision` adds any emergency the keyword matcher spotted (the model can only add caution, never remove it), and escalates if confidence is below 0.55.
3. The reply is assembled **only** from `src/content/epilepsy.ts`.
4. If Gemini is slow, down or the phone is offline, the keyword matcher decides instead.
5. The 5-minute seizure rule is a plain timer, not AI.

## Accuracy metric

```bash
npm run dev           # terminal 1
npm run eval          # terminal 2 (BASE=https://your-deploy npm run eval for prod)
```

Edit `eval/phrases.json`. The current phrases are team-written seeds. **Replace them with 30–40 real phrases collected from other people** before quoting a number.
