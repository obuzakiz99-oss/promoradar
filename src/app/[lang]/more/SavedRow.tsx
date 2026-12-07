"use client";
import { useSaved } from "@/components/SaveButton";

/** "★ Збережені (3)" on /more/ — the counter lives in this browser only, so it is filled in on the client (audit 07.12). */
export function SavedCount() {
  const n = useSaved().length;
  return n > 0 ? <span className="ml-2 grid min-w-6 place-items-center rounded-full bg-amber px-1.5 text-xs font-bold leading-6 text-on-accent">{n}</span> : null;
}
