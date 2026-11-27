import { z } from "zod";
import { classifyWithGemini, geminiConfigured } from "@/lib/agent/gemini";
import { finaliseDecision } from "@/lib/agent/respond";

const Body = z.object({
  input: z.string().min(1).max(500),
  history: z
    .array(z.object({ role: z.enum(["bystander", "gbami"]), text: z.string().max(1000) }))
    .max(20)
    .default([]),
  contactNames: z.array(z.string().max(40)).max(5).default([]),
});

export async function POST(req: Request) {
  const parsed = Body.safeParse(await req.json().catch(() => null));
  if (!parsed.success) return Response.json({ error: "bad request" }, { status: 400 });
  const { input, history, contactNames } = parsed.data;

  const started = Date.now();
  if (!geminiConfigured()) {
    return Response.json(finaliseDecision(input, null, { contactNames, modelError: "no_api_key" }));
  }
  try {
    const raw = await classifyWithGemini(input, history);
    return Response.json(finaliseDecision(input, raw, { contactNames, latencyMs: Date.now() - started }));
  } catch (e) {
    const modelError = e instanceof Error ? e.message : String(e);
    console.error("[agent] gemini failed, using keyword fallback:", modelError);
    return Response.json(
      finaliseDecision(input, null, { contactNames, modelError, latencyMs: Date.now() - started }),
    );
  }
}
