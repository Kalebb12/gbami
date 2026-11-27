"use client";

/**
 * The simulated locked phone. Everything a bystander can reach lives in
 * this component, and it only ever receives a `LockedView` (opted-in
 * fields), never the full profile (safety rules 4 & 5).
 */

import { useRouter } from "next/navigation";
import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { epilepsy } from "@/content/epilepsy";
import { LANG_LABEL, LANGS, type Lang } from "@/content/types";
import { CHIPS, UI } from "@/content/ui";
import { decide } from "@/lib/agent/client";
import type { Turn } from "@/lib/agent/gemini";
import { buildReply, type Decision, type Reply } from "@/lib/agent/respond";
import { ESCALATION_REASONS, type EscalationReason, type Situation } from "@/lib/call/briefing";
import { logEvent, startIncident, type NewEvent } from "@/lib/incident";
import { loadSettings, resolveProfile } from "@/lib/owner-store";
import { EMERGENCY_NUMBERS, lockedView, type LockedView } from "@/lib/profiles";
import { speak, stopSpeaking, useRecognition } from "@/lib/speech";
import { AlertIcon, CheckIcon, ChevronLeft, CrossIcon, LockIcon, MicIcon, PhoneIcon, SendIcon, SpeakerIcon, XIcon } from "./icons";

type Screen = "lock" | "pin" | "info" | "agent";

interface Msg {
  id: number;
  role: "bystander" | "gbami";
  text?: string;
  reply?: Reply;
  decision?: Decision;
  kind?: "profile" | "call_offer" | "offline";
}

type Contact = LockedView["contacts"][number];

type CallState =
  | { s: "idle" }
  | { s: "calling" }
  | { s: "done"; simulated: boolean; detail: string; status?: string }
  | { s: "failed"; detail: string };

const SEIZURE_ALERT_SECONDS = 5 * 60;

export default function Phone() {
  // Rendered client-only (see PhoneClient), so reading localStorage here is safe.
  const [init] = useState(() => {
    const s = loadSettings();
    const p = resolveProfile(s);
    return {
      view: lockedView(p),
      consent: s.contactConsent,
      lang: (p.languages.visibleWhenLocked && p.languages.value[0]) || ("en" as Lang),
    };
  });
  const { view, consent } = init;
  const [screen, setScreen] = useState<Screen>("lock");
  const [lang, setLang] = useState<Lang>(init.lang);
  const [incidentId, setIncidentId] = useState<string | null>(null);
  const [timerStart, setTimerStart] = useState<number | null>(null);
  const [now, setNow] = useState(() => Date.now());

  useEffect(() => {
    const id = setInterval(() => setNow(Date.now()), 1000);
    return () => clearInterval(id);
  }, []);

  const log = useCallback(
    (e: NewEvent) => {
      if (incidentId) logEvent(incidentId, e);
    },
    [incidentId],
  );

  const openHelp = () => {
    const inc = startIncident("tunde");
    setIncidentId(inc.id);
    logEvent(inc.id, { type: "mode", mode: "info" });
    setScreen("info");
  };

  const closeHelp = () => {
    stopSpeaking();
    if (incidentId) logEvent(incidentId, { type: "ended" });
    setIncidentId(null);
    setTimerStart(null);
    setScreen("lock");
  };

  const startTimer = (via: "agent" | "button") => {
    setTimerStart((t) => {
      if (t) return t;
      log({ type: "timer_started", via });
      return Date.now();
    });
  };

  const changeLang = (l: Lang) => {
    setLang(l);
    log({ type: "lang", lang: l });
  };

  const timerSeconds = timerStart ? Math.floor((now - timerStart) / 1000) : null;

  return (
    <div className="relative h-full w-full overflow-hidden">
      {screen === "lock" || screen === "pin" ? (
        <LockScreen now={now} lang={lang} onHelp={openHelp} pin={screen === "pin"} setPin={(v) => setScreen(v ? "pin" : "lock")} />
      ) : (
        <div className="flex h-full flex-col bg-[var(--paper)] text-[var(--ink)]">
          {screen === "info" ? (
            <InfoCard
              view={view}
              lang={lang}
              setLang={changeLang}
              timerSeconds={timerSeconds}
              onStartTimer={() => startTimer("button")}
              onStopTimer={() => setTimerStart(null)}
              onTalk={() => {
                log({ type: "mode", mode: "agent" });
                // iOS only allows speech after a tap; speaking here unlocks it.
                speak([UI.intro[lang]]);
                setScreen("agent");
              }}
              onClose={closeHelp}
            />
          ) : (
            <Agent
              view={view}
              consent={consent}
              lang={lang}
              setLang={changeLang}
              log={log}
              timerStart={timerStart}
              timerSeconds={timerSeconds}
              startTimer={() => startTimer("agent")}
              stopTimer={() => setTimerStart(null)}
              onBack={() => {
                stopSpeaking();
                log({ type: "mode", mode: "info" });
                setScreen("info");
              }}
            />
          )}
          <EmergencyBar view={view} lang={lang} log={log} />
        </div>
      )}
    </div>
  );
}

/* ───────────────────────── Lock screen ───────────────────────── */

function LockScreen({ now, lang, onHelp, pin, setPin }: { now: number; lang: Lang; onHelp: () => void; pin: boolean; setPin: (v: boolean) => void }) {
  const d = new Date(now);
  const router = useRouter();
  const [digits, setDigits] = useState("");
  const [denied, setDenied] = useState(false);

  const press = (k: string) => {
    if (denied) return;
    if (k === "⌫") return setDigits((x) => x.slice(0, -1));
    const next = (digits + k).slice(0, 4);
    setDigits(next);
    if (next.length < 4) return;
    // Demo owner PIN. Unlocking leaves the bystander flow entirely.
    if (next === "2468") return router.push("/");
    setDenied(true);
    setTimeout(() => {
      setDigits("");
      setDenied(false);
    }, 900);
  };

  return (
    <div className="lock-bg flex h-full flex-col items-center px-6 pb-8 pt-16 text-white">
      <LockIcon className="h-5 w-5 opacity-80" />
      <div className="mt-3 text-7xl font-light tabular-nums tracking-tight">
        {d.toLocaleTimeString("en-GB", { hour: "2-digit", minute: "2-digit" })}
      </div>
      <div className="mt-1 text-lg opacity-85">
        {d.toLocaleDateString("en-GB", { weekday: "long", day: "numeric", month: "long" })}
      </div>

      {pin ? (
        <div className="mt-10 flex w-full max-w-[260px] flex-col items-center">
          <div className="text-base opacity-90">{denied ? "Wrong PIN. Phone stays locked." : "Enter owner PIN"}</div>
          <div className="my-4 flex gap-3">
            {[0, 1, 2, 3].map((i) => (
              <span key={i} className={`h-3.5 w-3.5 rounded-full border-2 border-white ${digits.length > i ? "bg-white" : ""} ${denied ? "border-red-300 bg-red-300" : ""}`} />
            ))}
          </div>
          <div className="grid grid-cols-3 gap-3">
            {["1", "2", "3", "4", "5", "6", "7", "8", "9", "", "0", "⌫"].map((k) =>
              k === "" ? (
                <span key="blank" />
              ) : (
                <button
                  key={k}
                  onClick={() => press(k)}
                  className="h-16 w-16 rounded-full bg-white/15 text-2xl backdrop-blur active:bg-white/35"
                >
                  {k}
                </button>
              ),
            )}
          </div>
          <button onClick={() => setPin(false)} className="mt-4 text-sm underline opacity-80">Cancel</button>
        </div>
      ) : (
        <div className="flex-1" />
      )}

      {!pin && (
        <>
          <button
            onClick={onHelp}
            className="help-pulse flex w-full max-w-[320px] items-center gap-4 rounded-[28px] bg-[var(--alarm)] px-6 py-5 text-left shadow-2xl active:scale-[0.98]"
          >
            <span className="grid h-14 w-14 shrink-0 place-items-center rounded-full bg-white text-[var(--alarm)]">
              <CrossIcon className="h-8 w-8" />
            </span>
            <span>
              <span className="block text-2xl font-bold leading-tight">{UI.lockHelp[lang]}</span>
              <span className="mt-1 block text-sm opacity-90">{UI.lockHelpSub[lang]}</span>
            </span>
          </button>
          <button onClick={() => setPin(true)} className="mt-6 text-sm opacity-75">
            Owner? Tap to unlock
          </button>
        </>
      )}
    </div>
  );
}

/* ───────────────────────── Shared bits ───────────────────────── */

function LangToggle({ lang, setLang }: { lang: Lang; setLang: (l: Lang) => void }) {
  return (
    <div role="radiogroup" aria-label="Language" className="flex rounded-full bg-[var(--chip)] p-1">
      {LANGS.map((l) => (
        <button
          key={l}
          role="radio"
          aria-checked={lang === l}
          onClick={() => setLang(l)}
          className={`rounded-full px-3.5 py-1.5 text-sm font-bold ${lang === l ? "bg-[var(--ink)] text-[var(--paper)]" : "text-[var(--ink)]"}`}
        >
          {LANG_LABEL[l]}
        </button>
      ))}
    </div>
  );
}

function fmt(sec: number) {
  return `${Math.floor(sec / 60)}:${String(sec % 60).padStart(2, "0")}`;
}

function TimerChip({ seconds, lang, onStop }: { seconds: number; lang: Lang; onStop: () => void }) {
  const over = seconds >= SEIZURE_ALERT_SECONDS;
  return (
    <div className={`flex items-center justify-between gap-3 rounded-2xl px-4 py-3 ${over ? "bg-[var(--alarm)] text-white" : "bg-[var(--warn-bg)] text-[var(--ink)]"}`}>
      <div>
        <div className="text-xs font-bold uppercase tracking-wider opacity-80">{UI.timer[lang]}</div>
        <div className="text-3xl font-bold tabular-nums">{fmt(seconds)}</div>
      </div>
      <button onClick={onStop} className={`rounded-xl px-3 py-2 text-sm font-bold ${over ? "bg-white text-[var(--alarm)]" : "bg-[var(--ink)] text-[var(--paper)]"}`}>
        {UI.stopTimer[lang]}
      </button>
    </div>
  );
}

function EmergencyBar({ view, lang, log }: { view: LockedView; lang: Lang; log: (e: NewEvent) => void }) {
  const contact = view.contacts[0];
  return (
    <nav aria-label="Emergency calls" className="grid shrink-0 grid-cols-3 gap-2 border-t-2 border-[var(--line)] bg-[var(--paper)] px-3 pb-[max(12px,env(safe-area-inset-bottom))] pt-3">
      {EMERGENCY_NUMBERS.map((n) => (
        <a
          key={n.number}
          href={`tel:${n.number}`}
          onClick={() => log({ type: "emergency_dial", number: n.number })}
          className="flex flex-col items-center justify-center rounded-2xl bg-[var(--alarm)] py-2.5 text-white active:opacity-80"
        >
          <span className="flex items-center gap-1.5 text-2xl font-black"><PhoneIcon className="h-5 w-5" />{n.number}</span>
          <span className="text-[11px] font-semibold opacity-90">{n.label[lang]}</span>
        </a>
      ))}
      {contact ? (
        <a
          href={contact.phone ? `tel:${contact.phone}` : undefined}
          onClick={() => log({ type: "contact_dial", name: contact.name })}
          className="flex flex-col items-center justify-center rounded-2xl bg-[var(--ink)] py-2.5 text-[var(--paper)] active:opacity-80"
        >
          <span className="flex items-center gap-1.5 text-xl font-bold"><PhoneIcon className="h-5 w-5" />{contact.name}</span>
          <span className="text-[11px] font-semibold opacity-80">{contact.relation}</span>
        </a>
      ) : (
        <span />
      )}
    </nav>
  );
}

function ProfileBlock({ view, lang }: { view: LockedView; lang: Lang }) {
  const conditions = view.conditionIds.includes("epilepsy") ? epilepsy.name[lang] : null;
  return (
    <section className="rounded-3xl bg-[var(--card)] p-5">
      <div className="text-sm font-bold uppercase tracking-wider text-[var(--muted)]">{UI.helpingWho[lang]}</div>
      <div className="mt-1 text-3xl font-black leading-tight">
        {view.firstName ?? "—"}
        {view.age !== undefined && <span className="font-semibold text-[var(--muted)]">, {view.age}</span>}
      </div>
      {conditions && <div className="mt-1 text-2xl font-bold text-[var(--alarm)]">{conditions}</div>}
      {view.noteToHelper && (
        <p className="mt-3 border-l-4 border-[var(--ink)] pl-3 text-lg leading-snug">“{view.noteToHelper}”</p>
      )}
      {view.usualPattern && <p className="mt-2 text-base text-[var(--muted)]">{view.usualPattern}</p>}
      {view.bloodGroup && <p className="mt-2 text-base">Blood group: <b>{view.bloodGroup}</b></p>}
    </section>
  );
}

/* ───────────────────────── Info mode ───────────────────────── */

function InfoCard(props: {
  view: LockedView;
  lang: Lang;
  setLang: (l: Lang) => void;
  timerSeconds: number | null;
  onStartTimer: () => void;
  onStopTimer: () => void;
  onTalk: () => void;
  onClose: () => void;
}) {
  const { view, lang } = props;
  const hasEpilepsy = view.conditionIds.includes("epilepsy");
  const c = epilepsy;

  return (
    <>
      <header className="flex shrink-0 items-center justify-between px-4 pb-2 pt-[max(14px,env(safe-area-inset-top))]">
        <button onClick={props.onClose} className="flex items-center gap-1 text-base font-semibold text-[var(--muted)]">
          <XIcon className="h-5 w-5" /> {UI.close[lang]}
        </button>
        <LangToggle lang={lang} setLang={props.setLang} />
      </header>

      <main className="flex-1 space-y-4 overflow-y-auto px-4 pb-6">
        <ProfileBlock view={view} lang={lang} />

        {hasEpilepsy ? (
          <>
            {props.timerSeconds === null ? (
              <button onClick={props.onStartTimer} className="w-full rounded-2xl border-[3px] border-[var(--ink)] py-3.5 text-lg font-bold">
                ⏱ {UI.startTimer[lang]}
              </button>
            ) : (
              <TimerChip seconds={props.timerSeconds} lang={lang} onStop={props.onStopTimer} />
            )}

            <button onClick={props.onTalk} className="flex w-full items-center gap-4 rounded-3xl bg-[var(--brand)] px-5 py-4 text-left text-white active:scale-[0.99]">
              <span className="grid h-14 w-14 shrink-0 place-items-center rounded-full bg-white/20"><MicIcon className="h-7 w-7" /></span>
              <span>
                <span className="block text-2xl font-bold">{UI.talk[lang]}</span>
                <span className="block text-base opacity-90">{UI.talkSub[lang]}</span>
              </span>
            </button>

            <ListSection tone="do" title={UI.doTitle[lang]} items={c.do.map((x) => x[lang])} />
            <ListSection tone="dont" title={UI.dontTitle[lang]} items={c.dont.map((x) => x[lang])} />
            <ListSection tone="alarm" title={UI.call112If[lang]} items={c.callEmergencyIf.map((x) => x[lang])} />
            <ListSection tone="plain" title={UI.whatYouSee[lang]} items={c.symptoms.map((x) => x[lang])} />
            <p className="px-1 text-sm text-[var(--muted)]">{c.summary[lang]}</p>
          </>
        ) : (
          <div className="rounded-3xl bg-[var(--alarm)] p-5 text-2xl font-bold text-white">{UI.emergencyBanner[lang]}</div>
        )}
      </main>
    </>
  );
}

function ListSection({ tone, title, items }: { tone: "do" | "dont" | "alarm" | "plain"; title: string; items: string[] }) {
  const styles = {
    do: { head: "bg-[var(--ok)] text-white", icon: <CheckIcon className="h-6 w-6 text-[var(--ok)]" /> },
    dont: { head: "bg-[var(--alarm)] text-white", icon: <XIcon className="h-6 w-6 text-[var(--alarm)]" /> },
    alarm: { head: "bg-[var(--ink)] text-[var(--paper)]", icon: <AlertIcon className="h-6 w-6 text-[var(--alarm)]" /> },
    plain: { head: "bg-[var(--chip)] text-[var(--ink)]", icon: <span className="mt-2.5 h-2 w-2 rounded-full bg-[var(--muted)]" /> },
  }[tone];
  return (
    <section className="overflow-hidden rounded-3xl border-2 border-[var(--line)] bg-[var(--card)]">
      <h2 className={`px-5 py-2.5 text-xl font-black uppercase tracking-wide ${styles.head}`}>{title}</h2>
      <ul className="divide-y divide-[var(--line)]">
        {items.map((it) => (
          <li key={it} className="flex gap-3 px-5 py-3 text-xl font-semibold leading-snug">
            <span className="mt-0.5 shrink-0">{styles.icon}</span>
            <span>{it}</span>
          </li>
        ))}
      </ul>
    </section>
  );
}

/* ───────────────────────── Agent mode ───────────────────────── */

function escalationReasonOf(d: Decision): EscalationReason | undefined {
  if (!d.escalate) return undefined;
  const fromIntent = d.intents.find((i) => i in ESCALATION_REASONS && i !== "unclear") as EscalationReason | undefined;
  return fromIntent ?? "unclear";
}

let msgId = 0;

function Agent(props: {
  view: LockedView;
  consent: Record<string, boolean>;
  lang: Lang;
  setLang: (l: Lang) => void;
  log: (e: NewEvent) => void;
  timerStart: number | null;
  timerSeconds: number | null;
  startTimer: () => void;
  stopTimer: () => void;
  onBack: () => void;
}) {
  const { view, lang, log } = props;
  const contact = view.contacts[0];
  const [msgs, setMsgs] = useState<Msg[]>(() => [{ id: ++msgId, role: "gbami", text: UI.intro[lang] }]);
  const [input, setInput] = useState("");
  const [busy, setBusy] = useState(false);
  const [situation, setSituation] = useState<Situation>("unknown");
  const [escalation, setEscalation] = useState<EscalationReason | undefined>();
  const [landmark, setLandmark] = useState("");
  const [call, setCall] = useState<CallState>({ s: "idle" });
  const [location, setLocation] = useState<{ lat: number; lng: number } | null>(null);
  const alerted = useRef(false);
  const scroller = useRef<HTMLDivElement>(null);

  // Ask for location once, when agent mode opens.
  useEffect(() => {
    if (!navigator.geolocation) return;
    navigator.geolocation.getCurrentPosition(
      (p) => {
        setLocation({ lat: p.coords.latitude, lng: p.coords.longitude });
        log({ type: "location", lat: p.coords.latitude, lng: p.coords.longitude, accuracy: p.coords.accuracy });
      },
      (e) => log({ type: "location_failed", reason: e.message || String(e.code) }),
      { enableHighAccuracy: true, timeout: 10000, maximumAge: 60000 },
    );
  }, [log]);

  useEffect(() => {
    scroller.current?.scrollTo({ top: scroller.current.scrollHeight, behavior: "smooth" });
  }, [msgs, call]);

  const push = useCallback((m: Omit<Msg, "id">) => setMsgs((x) => [...x, { ...m, id: ++msgId }]), []);

  const sayReply = useCallback(
    (reply: Reply) => {
      const spoken = [...reply.lines, ...reply.steps];
      speak(spoken);
      log({ type: "gbami", text: spoken.join(" ") });
    },
    [log],
  );

  // 5-minute rule: deterministic escalation, no AI involved.
  useEffect(() => {
    if (props.timerSeconds === null) {
      alerted.current = false;
      return;
    }
    if (props.timerSeconds >= SEIZURE_ALERT_SECONDS && !alerted.current) {
      alerted.current = true;
      log({ type: "timer_alert", minutes: 5 });
      const r = epilepsy.responses.seizure_long;
      const reply: Reply = {
        lines: [UI.minutesWarning[lang], r.say[lang]],
        steps: (r.steps ?? []).map((s) => s[lang]),
        actions: ["call_emergency", "offer_call_contact"],
        escalate: true,
      };
      setSituation("emergency");
      setEscalation("seizure_long");
      push({ role: "gbami", reply });
      sayReply(reply);
    }
  }, [props.timerSeconds, lang, log, push, sayReply]);

  const handle = async (text: string, via: "voice" | "text" | "chip") => {
    const clean = text.trim();
    if (!clean || busy) return;
    setInput("");
    push({ role: "bystander", text: clean });
    log({ type: "bystander", text: clean, via });
    setBusy(true);

    const history: Turn[] = msgs.slice(-6).map((m) => ({
      role: m.role,
      text: m.text ?? [...(m.reply?.lines ?? []), ...(m.reply?.steps ?? [])].join(" "),
    }));
    const d = await decide(clean, history, contact ? [contact.name] : []);
    setBusy(false);
    log({ type: "decision", decision: d });

    // Reply in the language the bystander is using, but don't flip on "ok" / "yes".
    const replyLang = d.lang !== lang && clean.split(/\s+/).length >= 3 ? d.lang : lang;
    if (replyLang !== lang) props.setLang(replyLang);
    const reply = buildReply({ ...d, lang: replyLang });

    if (reply.actions.includes("start_timer")) props.startTimer();
    if (d.intents.includes("seizure_stopped")) {
      props.stopTimer();
      setSituation((s) => (s === "emergency" ? s : "seizure_stopped"));
    } else if (d.intents.includes("seizure_happening") || d.intents.includes("seizure_repeat")) {
      setSituation((s) => (s === "emergency" ? s : "seizure_happening"));
    }
    if (d.intents.includes("seizure_repeat")) {
      props.stopTimer();
      setTimeout(props.startTimer, 0);
    }
    const reason = escalationReasonOf(d);
    if (reason && reason !== "unclear") {
      setSituation("emergency");
      setEscalation(reason);
    } else if (reason === "unclear") {
      setEscalation((e) => e ?? "unclear");
    }
    if (d.landmark) setLandmark(d.landmark);

    const offline = d.source === "keyword" && d.modelError && d.modelError !== "no_api_key";
    if (offline) push({ role: "gbami", kind: "offline" });
    push({ role: "gbami", reply, decision: d });
    if (reply.actions.includes("show_profile")) push({ role: "gbami", kind: "profile" });
    sayReply(reply);
  };

  const rec = useRecognition((t) => handle(t, "voice"));

  const canBrief = Boolean(contact?.phone && props.consent[contact.id]);

  const briefContact = async () => {
    if (!contact) return;
    setCall({ s: "calling" });
    try {
      const res = await fetch("/api/call", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          to: contact.phone,
          consent: true,
          contactName: contact.name,
          ownerName: view.firstName ?? "your family member",
          situation,
          minutes: props.timerSeconds !== null ? props.timerSeconds / 60 : undefined,
          escalationReason: escalation,
          landmark: landmark.trim() || undefined,
          location: location ?? undefined,
        }),
      });
      const j = await res.json();
      if (!res.ok) throw new Error(j.error || `HTTP ${res.status}`);
      const ok = j.simulated || Boolean(j.callSid);
      const detail = j.simulated
        ? "SIMULATED (Twilio not configured): no real call was placed."
        : [j.callSid ? "Call placed" : `Call failed: ${j.callError}`, j.smsSid ? "SMS sent" : `SMS failed: ${j.smsError}`].join(" · ");
      log({ type: "briefing_call", name: contact.name, simulated: j.simulated, ok, detail, briefing: j.briefing, sms: j.sms });
      if (!ok) throw new Error(detail);
      setCall({ s: "done", simulated: j.simulated, detail });
      if (j.callSid) pollStatus(j.callSid);
    } catch (e) {
      const detail = e instanceof Error ? e.message : "Network error";
      log({ type: "briefing_call", name: contact.name, simulated: false, ok: false, detail });
      setCall({ s: "failed", detail });
    }
  };

  const pollStatus = (sid: string) => {
    let last = "";
    let n = 0;
    const tick = async () => {
      n++;
      try {
        const r = await fetch(`/api/call?sid=${sid}`);
        const j = await r.json();
        if (j.status && j.status !== last) {
          last = j.status;
          log({ type: "call_status", status: j.status });
          setCall((c) => (c.s === "done" ? { ...c, status: j.status } : c));
        }
        if (["completed", "failed", "busy", "no-answer", "canceled"].includes(j.status)) return;
      } catch {
        /* keep trying a little */
      }
      if (n < 30) setTimeout(tick, 3000);
    };
    setTimeout(tick, 2000);
  };

  const showCallOffer = useMemo(() => msgs.some((m) => m.reply?.actions.includes("offer_call_contact")), [msgs]);
  const lastEscalated = [...msgs].reverse().find((m) => m.reply)?.reply?.escalate;

  return (
    <>
      <header className="flex shrink-0 items-center justify-between gap-2 px-3 pb-2 pt-[max(14px,env(safe-area-inset-top))]">
        <button onClick={props.onBack} className="flex items-center text-base font-semibold text-[var(--muted)]">
          <ChevronLeft className="h-6 w-6" /> {UI.back[lang]}
        </button>
        <LangToggle lang={lang} setLang={props.setLang} />
      </header>

      {props.timerSeconds !== null && (
        <div className="shrink-0 px-3 pb-2">
          <TimerChip seconds={props.timerSeconds} lang={lang} onStop={props.stopTimer} />
        </div>
      )}

      <div ref={scroller} className="flex-1 space-y-3 overflow-y-auto px-3 pb-4" aria-live="polite">
        {msgs.map((m) => (
          <MessageView key={m.id} m={m} lang={lang} view={view} onReplay={() => m.reply && sayReply(m.reply)} />
        ))}
        {busy && <div className="w-fit rounded-3xl bg-[var(--card)] px-5 py-3 text-xl text-[var(--muted)]">…</div>}

        {lastEscalated && (
          <a href="tel:112" onClick={() => log({ type: "emergency_dial", number: "112" })} className="flex items-center justify-center gap-3 rounded-3xl bg-[var(--alarm)] py-5 text-3xl font-black text-white">
            <PhoneIcon className="h-8 w-8" /> {UI.emergencyBanner[lang]}
          </a>
        )}

        {showCallOffer && contact && (
          <CallOffer contact={contact} lang={lang} canBrief={canBrief} call={call} landmark={landmark} setLandmark={setLandmark} onBrief={briefContact} />
        )}
      </div>

      <div className="shrink-0 border-t-2 border-[var(--line)] bg-[var(--paper)] px-3 pt-2">
        <div className="no-scrollbar -mx-3 flex gap-2 overflow-x-auto px-3 pb-2">
          {CHIPS.map((c) => (
            <button key={c.en} onClick={() => handle(c[lang], "chip")} disabled={busy} className="shrink-0 rounded-full border-2 border-[var(--ink)] px-3.5 py-2 text-base font-semibold disabled:opacity-40">
              {c[lang]}
            </button>
          ))}
        </div>
        <form
          onSubmit={(e) => {
            e.preventDefault();
            handle(input, "text");
          }}
          className="flex items-center gap-2 pb-2"
        >
          {rec.supported && (
            <button
              type="button"
              onClick={rec.listening ? rec.stop : rec.start}
              aria-label={UI.tapToSpeak[lang]}
              className={`grid h-14 w-14 shrink-0 place-items-center rounded-full text-white ${rec.listening ? "listening bg-[var(--alarm)]" : "bg-[var(--brand)]"}`}
            >
              <MicIcon className="h-7 w-7" />
            </button>
          )}
          <input
            value={rec.listening ? rec.interim || UI.listening[lang] : input}
            onChange={(e) => setInput(e.target.value)}
            placeholder={UI.typeHere[lang]}
            enterKeyHint="send"
            className="h-14 min-w-0 flex-1 rounded-2xl border-2 border-[var(--line)] bg-[var(--card)] px-4 text-lg outline-none focus:border-[var(--ink)]"
            style={{ fontSize: 18 }}
          />
          <button type="submit" disabled={busy || !input.trim()} aria-label={UI.send[lang]} className="grid h-14 w-14 shrink-0 place-items-center rounded-2xl bg-[var(--ink)] text-[var(--paper)] disabled:opacity-30">
            <SendIcon className="h-6 w-6" />
          </button>
        </form>
      </div>
    </>
  );
}

function MessageView({ m, lang, view, onReplay }: { m: Msg; lang: Lang; view: LockedView; onReplay: () => void }) {
  if (m.role === "bystander") {
    return <div className="ml-auto w-fit max-w-[85%] rounded-3xl rounded-br-md bg-[var(--ink)] px-4 py-2.5 text-lg text-[var(--paper)]">{m.text}</div>;
  }
  if (m.kind === "offline") {
    return <div className="rounded-2xl bg-[var(--warn-bg)] px-4 py-2 text-base font-semibold">{UI.offline[lang]}</div>;
  }
  if (m.kind === "profile") return <ProfileBlock view={view} lang={lang} />;
  if (!m.reply) {
    return <div className="w-fit max-w-[92%] rounded-3xl rounded-bl-md bg-[var(--card)] px-5 py-3.5 text-2xl font-semibold leading-snug">{m.text}</div>;
  }
  const r = m.reply;
  return (
    <div className={`max-w-[96%] rounded-3xl rounded-bl-md px-5 py-4 ${r.escalate ? "border-[3px] border-[var(--alarm)] bg-[var(--card)]" : "bg-[var(--card)]"}`}>
      {r.lines.map((l, i) => (
        <p key={i} className={`text-2xl font-bold leading-snug ${i > 0 ? "mt-2" : ""}`}>{l}</p>
      ))}
      {r.steps.length > 0 && (
        <ol className="mt-3 space-y-2">
          {r.steps.map((s, i) => (
            <li key={i} className="flex gap-3 text-xl leading-snug">
              <span className="grid h-8 w-8 shrink-0 place-items-center rounded-full bg-[var(--ink)] text-base font-black text-[var(--paper)]">{i + 1}</span>
              <span className="pt-0.5">{s}</span>
            </li>
          ))}
        </ol>
      )}
      <button onClick={onReplay} className="mt-3 flex items-center gap-1.5 text-sm font-semibold text-[var(--muted)]">
        <SpeakerIcon className="h-4 w-4" /> Replay
      </button>
    </div>
  );
}

function CallOffer(props: {
  contact: Contact;
  lang: Lang;
  canBrief: boolean;
  call: CallState;
  landmark: string;
  setLandmark: (s: string) => void;
  onBrief: () => void;
}) {
  const { contact, lang, call } = props;
  return (
    <section className="rounded-3xl border-[3px] border-[var(--ink)] bg-[var(--card)] p-4">
      <div className="text-2xl font-black">{UI.briefCall[lang]} {contact.name} ({contact.relation})</div>
      <p className="mt-1 text-base text-[var(--muted)]">{UI.briefCallSub[lang]}</p>

      {call.s === "idle" && (
        <>
          <label className="mt-3 block text-base font-semibold">
            {UI.whereAreYou[lang]}
            <input
              value={props.landmark}
              onChange={(e) => props.setLandmark(e.target.value.slice(0, 120))}
              placeholder="e.g. Ojuelegba bus stop"
              className="mt-1 h-12 w-full rounded-xl border-2 border-[var(--line)] bg-[var(--paper)] px-3 text-lg"
              style={{ fontSize: 18 }}
            />
          </label>
          {props.canBrief ? (
            <button onClick={props.onBrief} className="mt-3 flex w-full items-center justify-center gap-2 rounded-2xl bg-[var(--brand)] py-4 text-2xl font-black text-white">
              <PhoneIcon className="h-7 w-7" /> {UI.briefCall[lang]} {contact.name}
            </button>
          ) : (
            <p className="mt-3 rounded-xl bg-[var(--warn-bg)] p-3 text-base">
              Demo: the owner hasn&apos;t set {contact.name}&apos;s number or consent on the setup page. Use the {contact.name} button below to call directly.
            </p>
          )}
        </>
      )}
      {call.s === "calling" && <p className="mt-3 text-xl font-bold">{UI.briefCalling[lang]}</p>}
      {call.s === "done" && (
        <div className="mt-3">
          {call.simulated ? (
            <p className="text-xl font-bold">Demo: {contact.name} would be called now.</p>
          ) : (
            <p className="text-xl font-bold text-[var(--ok)]">✓ {contact.name} {UI.briefDone[lang]}</p>
          )}
          {call.status && <p className="mt-1 text-base">Call status: <b>{call.status}</b></p>}
          {call.simulated && <p className="mt-1 rounded-lg bg-[var(--warn-bg)] p-2 text-sm font-semibold">{call.detail}</p>}
        </div>
      )}
      {call.s === "failed" && (
        <div className="mt-3">
          <p className="text-lg font-bold text-[var(--alarm)]">{UI.briefFailed[lang]}</p>
          {contact.phone && (
            <a href={`tel:${contact.phone}`} className="mt-2 flex items-center justify-center gap-2 rounded-2xl bg-[var(--ink)] py-3 text-xl font-bold text-[var(--paper)]">
              <PhoneIcon className="h-6 w-6" /> {UI.call[lang]} {contact.name}
            </a>
          )}
          <p className="mt-2 text-xs text-[var(--muted)]">{call.detail}</p>
        </div>
      )}
    </section>
  );
}
