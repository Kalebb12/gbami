import "server-only";

const SID = process.env.TWILIO_ACCOUNT_SID;
const TOKEN = process.env.TWILIO_AUTH_TOKEN;
const FROM = process.env.TWILIO_FROM_NUMBER;
const SMS_FROM = process.env.TWILIO_SMS_FROM || FROM;
const VOICE = process.env.TWILIO_VOICE || "Polly.Amy";

export function twilioConfigured(): boolean {
  return Boolean(SID && TOKEN && FROM);
}

function auth() {
  return "Basic " + Buffer.from(`${SID}:${TOKEN}`).toString("base64");
}

async function post(path: string, form: Record<string, string>) {
  const res = await fetch(`https://api.twilio.com/2010-04-01/Accounts/${SID}/${path}`, {
    method: "POST",
    headers: { Authorization: auth(), "Content-Type": "application/x-www-form-urlencoded" },
    body: new URLSearchParams(form),
  });
  const json = await res.json().catch(() => ({}));
  if (!res.ok) throw new Error(`Twilio ${res.status}: ${json?.message ?? "unknown error"}`);
  return json as { sid: string; status: string };
}

function xmlEscape(s: string) {
  return s.replace(/[<>&'"]/g, (c) => ({ "<": "&lt;", ">": "&gt;", "&": "&amp;", "'": "&apos;", '"': "&quot;" })[c]!);
}

export async function placeBriefingCall(to: string, briefing: string) {
  const say = `<Say voice="${VOICE}">${xmlEscape(briefing)}</Say>`;
  const twiml = `<Response><Pause length="1"/>${say}<Pause length="1"/><Say voice="${VOICE}">I will repeat.</Say>${say}</Response>`;
  return post("Calls.json", { To: to, From: FROM!, Twiml: twiml });
}

export async function sendSms(to: string, body: string) {
  return post("Messages.json", { To: to, From: SMS_FROM!, Body: body });
}

export async function getCallStatus(sid: string) {
  const res = await fetch(`https://api.twilio.com/2010-04-01/Accounts/${SID}/Calls/${encodeURIComponent(sid)}.json`, {
    headers: { Authorization: auth() },
  });
  if (!res.ok) throw new Error(`Twilio ${res.status}`);
  const j = await res.json();
  return { status: j.status as string, duration: j.duration as string | null };
}
