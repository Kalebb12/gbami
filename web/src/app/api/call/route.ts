import { z } from "zod";
import { ESCALATION_REASONS, SITUATIONS, smsBody, voiceBriefing } from "@/lib/call/briefing";
import { reverseGeocode } from "@/lib/call/geocode";
import { checkCallLimits } from "@/lib/call/ratelimit";
import { getCallStatus, placeBriefingCall, sendSms, twilioConfigured } from "@/lib/call/twilio";

const E164 = /^\+[1-9]\d{7,14}$/;

const Body = z.object({
  to: z.string().regex(E164, "Use international format, e.g. +2348012345678"),
  /** Set when the owner/presenter entered the number and ticked the consent box. */
  consent: z.literal(true),
  contactName: z.string().min(1).max(40),
  ownerName: z.string().min(1).max(40),
  situation: z.enum(SITUATIONS),
  minutes: z.number().min(0).max(240).optional(),
  escalationReason: z.enum(Object.keys(ESCALATION_REASONS) as [keyof typeof ESCALATION_REASONS]).optional(),
  landmark: z.string().max(120).optional(),
  location: z.object({ lat: z.number().min(-90).max(90), lng: z.number().min(-180).max(180) }).optional(),
});

function allowed(to: string): boolean {
  const list = (process.env.DEMO_ALLOWED_NUMBERS || "").split(",").map((s) => s.trim()).filter(Boolean);
  // Safety over convenience: with real calling on, an empty list means NO numbers,
  // unless someone deliberately opts out of the allowlist.
  if (process.env.DEMO_ALLOW_ANY_NUMBER === "true") return true;
  if (!twilioConfigured()) return true; // simulated mode, nothing is dialled
  return list.includes(to);
}

export async function POST(req: Request) {
  const parsed = Body.safeParse(await req.json().catch(() => null));
  if (!parsed.success) {
    return Response.json({ error: parsed.error.issues[0]?.message ?? "bad request" }, { status: 400 });
  }
  const b = parsed.data;

  if (!allowed(b.to)) {
    return Response.json({ error: "This number isn't on the demo's approved list." }, { status: 403 });
  }

  const ip = req.headers.get("x-forwarded-for")?.split(",")[0]?.trim() || "unknown";
  const limit = checkCallLimits(b.to, ip);
  if (!limit.ok) return Response.json({ error: limit.reason }, { status: 429 });

  const place = b.location ? await reverseGeocode(b.location.lat, b.location.lng) : undefined;
  const mapsUrl = b.location ? `https://maps.google.com/?q=${b.location.lat.toFixed(5)},${b.location.lng.toFixed(5)}` : undefined;
  const facts = {
    contactName: b.contactName,
    ownerName: b.ownerName,
    situation: b.situation,
    minutes: b.minutes,
    escalationReason: b.escalationReason,
    landmark: b.landmark?.replace(/[<>]/g, ""),
    place,
    mapsUrl,
  };
  const briefing = voiceBriefing(facts);
  const sms = smsBody(facts);

  if (!twilioConfigured()) {
    // Clearly marked as simulated in the UI. Never pretend a call happened.
    return Response.json({ simulated: true, briefing, sms, place, mapsUrl });
  }

  // Call and SMS run independently: one failing must not block the other.
  const [call, text] = await Promise.allSettled([placeBriefingCall(b.to, briefing), sendSms(b.to, sms)]);
  return Response.json({
    simulated: false,
    briefing,
    sms,
    place,
    mapsUrl,
    callSid: call.status === "fulfilled" ? call.value.sid : undefined,
    callError: call.status === "rejected" ? String(call.reason?.message ?? call.reason) : undefined,
    smsSid: text.status === "fulfilled" ? text.value.sid : undefined,
    smsError: text.status === "rejected" ? String(text.reason?.message ?? text.reason) : undefined,
  });
}

export async function GET(req: Request) {
  const sid = new URL(req.url).searchParams.get("sid");
  if (!sid || !/^CA[0-9a-f]{32}$/.test(sid) || !twilioConfigured()) {
    return Response.json({ error: "bad sid" }, { status: 400 });
  }
  try {
    return Response.json(await getCallStatus(sid));
  } catch (e) {
    return Response.json({ error: String(e) }, { status: 502 });
  }
}
