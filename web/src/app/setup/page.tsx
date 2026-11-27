import type { Metadata } from "next";
import Link from "next/link";
import { SetupClient as Setup } from "@/components/client-only";

export const metadata: Metadata = { title: "Gbàmí · owner setup" };

/** Owner area. In the demo it's reached by unlocking the phone with the owner PIN. */
export default function SetupPage() {
  return (
    <main className="mx-auto min-h-full max-w-3xl px-4 py-10 text-white">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <Link href="/" className="text-sm text-white/70 underline">Gbàmí home</Link>
        <Link href="/phone" className="rounded-xl bg-white px-4 py-2 font-bold text-black">Lock phone</Link>
      </div>
      <h1 className="mt-6 text-4xl font-bold">Your Gbàmí</h1>
      <p className="mt-2 max-w-xl text-lg text-white/75">
        Choose what a stranger sees when your phone is locked, and who Gbàmí can call for you.
      </p>
      <Setup />
      <p className="mt-6 text-white/70">
        See past emergencies on the <Link href="/timeline" className="underline">incident timeline</Link>.
      </p>
    </main>
  );
}
