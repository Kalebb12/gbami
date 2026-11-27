import { llmConfigured, llmLabel } from "@/lib/agent/llm";
import { twilioConfigured } from "@/lib/call/twilio";

import { connection } from "next/server";

/** Lets the setup page show the presenter what's live vs simulated. No secrets returned. */
export async function GET() {
  await connection(); // read env at request time, not build time
  const allowlist = (process.env.DEMO_ALLOWED_NUMBERS || "").split(",").filter(Boolean).length;
  return Response.json({
    llm: llmConfigured(),
    llmLabel: llmLabel(),
    twilio: twilioConfigured(),
    allowlistSize: allowlist,
    allowAny: process.env.DEMO_ALLOW_ANY_NUMBER === "true",
  });
}
