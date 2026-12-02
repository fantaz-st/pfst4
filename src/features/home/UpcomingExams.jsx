"use client";

import { useSyncExternalStore } from "react";
import { zagrebToday } from "@/features/exams/exams";

const noop = () => () => {};
const MONTHS = ["SIJ", "VELJ", "OŽU", "TRA", "SVI", "LIP", "SRP", "KOL", "RUJ", "LIS", "STU", "PRO"];
const SHOWN = 2;

// "2027-02-01", "2027-02-12" → "1. – 12. 2." (same month) or "28. 6. – 9. 7."
function range(from, to) {
  const [, fromMonth, fromDay] = from.split("-").map(Number);
  const [, toMonth, toDay] = to.split("-").map(Number);
  return fromMonth === toMonth ? `${fromDay}. – ${toDay}. ${toMonth}.` : `${fromDay}. ${fromMonth}. – ${toDay}. ${toMonth}.`;
}

/**
 * The next exam termini on the homepage "Ispitni rokovi" card (terms from
 * quickStats), worked out in the browser so a cached homepage never lists
 * one that has ended. Renders nothing until hydrated, and nothing when the
 * table is missing or every termin has passed.
 */
export default function UpcomingExams({ terms, label, classNames }) {
  // null during hydration (server and first client render agree), then today.
  const today = useSyncExternalStore(noop, zagrebToday, () => null);
  if (!terms || !today) return null;
  const upcoming = terms.filter((term) => term.to >= today).slice(0, SHOWN);
  if (upcoming.length === 0) return null;

  return (
    <>
      <span className={classNames.label}>{label}</span>
      <span className={classNames.list}>
        {upcoming.map((term) => (
          <span key={`${term.from}-${term.term}`} className={classNames.term}>
            <span className={classNames.month}>{MONTHS[Number(term.from.slice(5, 7)) - 1]}</span>
            <span className={classNames.text}>
              {term.period}
              <span className={classNames.detail}>
                {term.term}. termin · <span className="num">{range(term.from, term.to)}</span>
              </span>
            </span>
          </span>
        ))}
      </span>
    </>
  );
}
