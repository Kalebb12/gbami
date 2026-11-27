import Link from "next/link";
import { SetupClient as Setup } from "@/components/client-only";

export default function Home() {
  return (
    <main className="mx-auto min-h-full max-w-3xl px-4 py-10 text-white sm:py-14">
      <p className="text-sm font-bold uppercase tracking-[0.2em] text-white/60">Prototype · AI in Nigeria × Flutterwave 2026</p>
      <h1 className="mt-3 text-5xl font-bold tracking-tight sm:text-6xl">Gbàmí</h1>
      <p className="mt-2 text-2xl text-white/85">We help the stranger help you.</p>
      <p className="mt-5 max-w-xl text-lg leading-relaxed text-white/75">
        In a seizure, the person who needs help can&apos;t speak. The stranger standing over them can. Gbàmí lives on the
        lock screen, shows them what to do, talks them through it in English or Pidgin, and calls the family with the location.
      </p>

      <Link
        href="/phone"
        className="mt-8 inline-flex items-center gap-3 rounded-2xl bg-[#c8102e] px-7 py-4 text-xl font-bold text-white shadow-lg active:scale-[0.98]"
      >
        Open the locked phone →
      </Link>

      <ol className="mt-10 grid gap-3 text-base text-white/80 sm:grid-cols-2">
        {[
          "Set up Tunde's profile below (Ada's number + consent).",
          "Open the locked phone. You're now the bystander.",
          "Tap Help. The first-aid card shows instantly, even offline.",
          "Talk to Gbàmí: “He dey shake for ground.”",
          "Ask: “Make I put spoon for im mouth?”",
          "Let Gbàmí call Ada. Her phone rings with a briefing and a location text.",
          "Open the incident timeline to see every step and decision.",
          "Try to unlock without the PIN. Nothing else on the phone is reachable.",
        ].map((s, i) => (
          <li key={i} className="flex gap-3 rounded-2xl bg-white/5 p-4">
            <span className="font-bold text-white">{i + 1}</span>
            <span>{s}</span>
          </li>
        ))}
      </ol>

      <Setup />

      <section className="mt-10 rounded-3xl bg-white/5 p-6 text-white/80">
        <h2 className="text-2xl font-bold text-white">Safety by design</h2>
        <ul className="mt-3 list-disc space-y-2 pl-5 text-base">
          <li>The AI never writes medical advice. It only works out what the bystander means, then Gbàmí answers with fixed first-aid content based on Red Cross / St John guidance.</li>
          <li>When unsure, Gbàmí escalates: call 112, and it offers to call the family.</li>
          <li>112 and 767 are one tap away on every screen.</li>
          <li>While locked, only the fields the owner opted in are shown. No messages, contacts, money or settings.</li>
          <li>All demo profiles are fictional. Demo calls need consent, an approved number and are rate-limited.</li>
        </ul>
        <div className="mt-5 flex flex-wrap gap-4 text-base underline">
          <Link href="/timeline">Incident timeline</Link>
          <Link href="/content">Review first-aid content</Link>
        </div>
      </section>
    </main>
  );
}
