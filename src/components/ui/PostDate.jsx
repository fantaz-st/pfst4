"use client";

import { useSyncExternalStore } from "react";
import { formatDate } from "@/lib/format";
import { relativeDate } from "@/lib/relativeTime";

/**
 * A post's date: "prije 2 sata", "jučer", "prekjučer" for the last three
 * calendar days, the absolute date ("09. 11. 2026.") before that.
 *
 * Client component on purpose: pages are cached until WordPress
 * revalidates them, so "prije 2 sata" computed on the server would stay on
 * the page for days. The server (and hydration) render the absolute date;
 * the browser swaps in the relative label and updates it every minute. The
 * absolute date stays in `title`.
 *
 * @param {{ date: string, dateGmt?: string, language?: string, className?: string }} props
 */

// One shared minute clock for every PostDate on the page.
const listeners = new Set();
let timer = null;

function subscribe(callback) {
  listeners.add(callback);
  if (!timer) timer = setInterval(() => listeners.forEach((listener) => listener()), 60 * 1000);
  return () => {
    listeners.delete(callback);
    if (!listeners.size) {
      clearInterval(timer);
      timer = null;
    }
  };
}

const currentMinute = () => Math.floor(Date.now() / 60000);
const serverMinute = () => null;

export default function PostDate({ date, dateGmt, language = "hr", className }) {
  const minute = useSyncExternalStore(subscribe, currentMinute, serverMinute);
  const absolute = formatDate(date, language);
  const relative = minute === null ? null : relativeDate(dateGmt, language);

  return (
    <time dateTime={date} className={className} title={relative ? absolute : undefined}>
      {relative ?? absolute}
    </time>
  );
}
