"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { clearIncidents, listIncidents, type Incident, type IncidentEvent } from "@/lib/incident";

const time = (t: number) => new Date(t).toLocaleTimeString("en-GB", { hour: "2-digit", minute: "2-digit", second: "2-digit" });

function describe(e: IncidentEvent): { title: string; detail?: string; tone: "plain" | "alarm" | "ok" | "ai" } {
  switch (e.type) {
    case "help_opened": return { title: "Bystander tapped Help on the lock screen", tone: "alarm" };
    case "mode": return { title: e.mode === "info" ? "First-aid card shown" : "Bystander started talking to Gbàmí", tone: "plain" };
    case "lang": return { title: `Language set to ${e.lang === "pcm" ? "Pidgin" : "English"}`, tone: "plain" };
    case "timer_started": return { title: "Seizure timer started", detail: e.via === "agent" ? "Started automatically when a seizure was described" : "Started by bystander", tone: "plain" };
    case "timer_alert": return { title: `Seizure passed ${e.minutes} minutes: told to call 112`, tone: "alarm" };
    case "bystander": return { title: `Bystander: “${e.text}”`, detail: e.via === "voice" ? "spoken" : e.via === "chip" ? "quick reply" : "typed", tone: "plain" };
    case "decision": {
      const d = e.decision;
      return {
        title: `Understood as: ${d.intents.join(", ")}`,
        detail: [
          `confidence ${Math.round(d.confidence * 100)}%`,
          `via ${d.source}`,
          d.latencyMs ? `${d.latencyMs} ms` : null,
          d.escalate ? `ESCALATED (${d.escalationReason})` : null,
          d.landmark ? `landmark: ${d.landmark}` : null,
          d.modelError ? `fallback: ${d.modelError}` : null,
        ].filter(Boolean).join(" · "),
        tone: d.escalate ? "alarm" : "ai",
      };
    }
    case "gbami": return { title: `Gbàmí said: “${e.text}”`, tone: "ok" };
    case "emergency_dial": return { title: `Bystander tapped ${e.number}`, tone: "alarm" };
    case "contact_dial": return { title: `Bystander tapped call ${e.name}`, tone: "plain" };
    case "location": return { title: "Location found", detail: `${e.lat.toFixed(5)}, ${e.lng.toFixed(5)} (±${Math.round(e.accuracy)} m)`, tone: "plain" };
    case "location_failed": return { title: "Location unavailable", detail: e.reason, tone: "plain" };
    case "briefing_call": return { title: `${e.ok ? "Gbàmí called" : "Couldn't call"} ${e.name}${e.simulated ? " (SIMULATED)" : ""}`, detail: [e.detail, e.briefing && `Briefing: “${e.briefing}”`, e.sms && `Text: “${e.sms}”`].filter(Boolean).join("\n"), tone: e.ok ? "ok" : "alarm" };
    case "call_status": return { title: `Call to contact: ${e.status}`, tone: "plain" };
    case "ended": return { title: "Help screen closed", tone: "plain" };
  }
}

const DOT: Record<string, string> = { plain: "bg-[#9a968c]", alarm: "bg-[var(--alarm)]", ok: "bg-[var(--ok)]", ai: "bg-[var(--brand)]" };

export default function Timeline() {
  const [incidents, setIncidents] = useState<Incident[] | null>(() => listIncidents());
  const [sel, setSel] = useState(0);

  useEffect(() => {
    const load = () => setIncidents(listIncidents());
    // Live-ish: refresh while the demo runs in another tab.
    const id = setInterval(load, 2000);
    return () => clearInterval(id);
  }, []);

  const inc = incidents?.[sel];

  return (
    <main className="mx-auto min-h-full max-w-2xl px-4 py-8 text-white">
      <div className="flex items-center justify-between">
        <Link href="/" className="text-sm underline text-white/70">← Demo home</Link>
        {incidents && incidents.length > 0 && (
          <button onClick={() => { if (confirm("Delete all demo incidents on this device?")) { clearIncidents(); setIncidents([]); } }} className="text-sm text-white/60 underline">
            Clear demo data
          </button>
        )}
      </div>
      <h1 className="mt-4 text-4xl font-bold">Incident timeline</h1>
      <p className="mt-1 text-white/70">What happened, step by step. Family view.</p>

      {incidents && incidents.length === 0 && (
        <p className="mt-8 rounded-2xl bg-white/5 p-6 text-lg">No incidents yet. <Link href="/phone" className="underline">Open the locked phone</Link> and tap Help.</p>
      )}

      {incidents && incidents.length > 1 && (
        <div className="no-scrollbar mt-6 flex gap-2 overflow-x-auto">
          {incidents.map((i, n) => (
            <button key={i.id} onClick={() => setSel(n)} className={`shrink-0 rounded-full px-4 py-2 text-sm font-bold ${n === sel ? "bg-white text-black" : "bg-white/10"}`}>
              {new Date(i.startedAt).toLocaleString("en-GB", { day: "numeric", month: "short", hour: "2-digit", minute: "2-digit" })}
            </button>
          ))}
        </div>
      )}

      {inc && (
        <ol className="relative mt-6 rounded-3xl bg-[var(--paper)] p-5 text-[var(--ink)]">
          {inc.events.map((e, i) => {
            const d = describe(e);
            return (
              <li key={i} className="relative flex gap-4 pb-5 last:pb-0">
                {i < inc.events.length - 1 && <span className="absolute left-[5px] top-4 h-full w-0.5 bg-[var(--line)]" />}
                <span className={`relative mt-1.5 h-3 w-3 shrink-0 rounded-full ${DOT[d.tone]}`} />
                <div className="min-w-0">
                  <div className="text-xs font-bold tabular-nums text-[var(--muted)]">{time(e.t)}</div>
                  <div className="text-lg font-bold leading-snug">{d.title}</div>
                  {d.detail && <div className="mt-0.5 whitespace-pre-line break-words text-sm text-[var(--muted)]">{d.detail}</div>}
                </div>
              </li>
            );
          })}
        </ol>
      )}
    </main>
  );
}
