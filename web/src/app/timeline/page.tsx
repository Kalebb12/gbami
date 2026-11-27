import type { Metadata } from "next";
import { TimelineClient as Timeline } from "@/components/client-only";

export const metadata: Metadata = { title: "Gbàmí · incident timeline" };

export default function TimelinePage() {
  return <Timeline />;
}
