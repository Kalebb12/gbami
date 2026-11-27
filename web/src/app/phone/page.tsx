import type { Metadata } from "next";
import Link from "next/link";
import { PhoneClient as Phone } from "@/components/client-only";

export const metadata: Metadata = { title: "Gbàmí · locked phone" };

export default function PhonePage() {
  return (
    <div className="flex h-[100dvh] w-full items-center justify-center gap-10 sm:p-6">
      {/* On a real phone this fills the screen; on desktop it sits in a device frame. */}
      <div className="h-[100dvh] w-full sm:h-[min(860px,calc(100dvh-48px))] sm:w-[400px] sm:overflow-hidden sm:rounded-[48px] sm:border-[10px] sm:border-black sm:shadow-[0_30px_80px_rgba(0,0,0,0.6)]">
        <Phone />
      </div>
      <aside className="hidden max-w-[280px] text-[15px] leading-relaxed text-white/80 lg:block">
        <p className="text-lg font-bold text-white">Simulated locked phone</p>
        <p className="mt-2">You are the bystander. Tap the red Help button.</p>
        <p className="mt-2">For the full experience, open this page on a phone.</p>
        <p className="mt-4 text-white/60">Owner? Unlock with PIN <b>2468</b> to set up the profile and AdaThe owner PIN is <b>2468</b>. Without it, nothing else on the phone can be reached.apos;s number. Without it, nothing else on the phone can be reached.</p>
        <div className="mt-6 flex flex-col gap-2 underline">
          <Link href="/">About Gbàmí</Link>
          <Link href="/timeline">Incident timeline (family view)</Link>
          <Link href="/content">First-aid content (review)</Link>
        </div>
      </aside>
    </div>
  );
}
