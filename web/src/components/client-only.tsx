"use client";

/**
 * These screens read device-local state (localStorage, speech APIs), so they
 * render in the browser only. This avoids hydration mismatches.
 */

import dynamic from "next/dynamic";

export const PhoneClient = dynamic(() => import("./Phone"), {
  ssr: false,
  loading: () => <div className="lock-bg h-full w-full" />,
});
export const SetupClient = dynamic(() => import("./Setup"), {
  ssr: false,
  loading: () => <div className="mt-10 h-96 rounded-3xl bg-white/5" />,
});
export const TimelineClient = dynamic(() => import("./Timeline"), { ssr: false });
