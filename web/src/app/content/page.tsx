import type { Metadata } from "next";
import Link from "next/link";
import { epilepsy } from "@/content/epilepsy";
import { LANGS, LANG_LABEL, type Text } from "@/content/types";
import { EPILEPSY_INTENTS, EPILEPSY_INTENT_IDS } from "@/lib/agent/intents";

export const metadata: Metadata = { title: "Gbàmí · content review" };

function Row({ t }: { t: Text }) {
  return (
    <tr className="border-t border-[var(--line)] align-top">
      {LANGS.map((l) => <td key={l} className="p-2">{t[l]}</td>)}
    </tr>
  );
}

function Table({ title, rows }: { title: string; rows: Text[] }) {
  return (
    <section className="mt-8">
      <h2 className="text-xl font-bold">{title}</h2>
      <table className="mt-2 w-full text-left text-base">
        <thead><tr>{LANGS.map((l) => <th key={l} className="w-1/2 p-2 text-sm text-[var(--muted)]">{LANG_LABEL[l]}</th>)}</tr></thead>
        <tbody>{rows.map((r, i) => <Row key={i} t={r} />)}</tbody>
      </table>
    </section>
  );
}

/** Read-only view of every word Gbàmí can say, for first-aiders and Pidgin reviewers. */
export default function ContentReview() {
  const c = epilepsy;
  return (
    <main className="mx-auto max-w-4xl bg-[var(--paper)] px-5 py-8 text-[var(--ink)] sm:my-8 sm:rounded-3xl">
      <Link href="/" className="text-sm underline">← Demo home</Link>
      <h1 className="mt-3 text-3xl font-bold">First-aid content: {c.name.en}</h1>
      <p className="mt-2 rounded-xl bg-[var(--warn-bg)] p-3">
        Review status: <b>{c.review.status}</b>{c.review.reviewedBy ? ` by ${c.review.reviewedBy}` : ""}. {c.review.notes}
        <br />
        To change wording, edit <code>web/src/content/epilepsy.ts</code> (instructions at the top of the file).
      </p>
      <p className="mt-3 text-sm text-[var(--muted)]">Sources: {c.sources.join("; ")}</p>

      <Table title="Summary" rows={[c.summary]} />
      <Table title="Do" rows={c.do} />
      <Table title="Don't" rows={c.dont} />
      <Table title="Call 112 if" rows={c.callEmergencyIf} />
      <Table title="Symptoms" rows={c.symptoms} />

      <h2 className="mt-12 text-2xl font-bold">Agent responses</h2>
      <p className="text-[var(--muted)]">The AI only chooses which of these to say. It never writes its own guidance.</p>
      {EPILEPSY_INTENT_IDS.map((id) => {
        const r = c.responses[id];
        return (
          <section key={id} className="mt-6 rounded-2xl border-2 border-[var(--line)] bg-white p-4">
            <div className="flex flex-wrap items-center gap-2">
              <code className="font-bold">{id}</code>
              {r.escalate && <span className="rounded-full bg-[var(--alarm)] px-2 py-0.5 text-xs font-bold text-white">ESCALATES → 112</span>}
              {r.actions?.map((a) => <span key={a} className="rounded-full bg-[var(--chip)] px-2 py-0.5 text-xs font-bold">{a}</span>)}
            </div>
            <p className="mt-1 text-sm text-[var(--muted)]">When: {EPILEPSY_INTENTS[id]}</p>
            <table className="mt-2 w-full text-left">
              <tbody>
                <Row t={r.say} />
                {r.steps?.map((s, i) => <Row key={i} t={s} />)}
              </tbody>
            </table>
          </section>
        );
      })}
    </main>
  );
}
