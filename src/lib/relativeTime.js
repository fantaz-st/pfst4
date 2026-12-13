// Relative post dates: "prije 5 minuta", "prije 2 sata", "jučer",
// "prekjučer" (Intl.RelativeTimeFormat, numeric: "auto" — the CLDR
// wording, so English gets "2 hours ago", "yesterday", "2 days ago").
// Today, yesterday and the day before are calendar days in Zagreb; older
// posts return null and keep their absolute date (lib/format.js).
//
// WordPress `date` is Zagreb local time without an offset, so the moment
// comes from `dateGmt` (UTC, also without a "Z").

const ZONE = "Europe/Zagreb";
const LOCALES = { hr: "hr-HR", en: "en-GB" };
const JUST_NOW = { hr: "upravo sada", en: "just now" };

const MINUTE = 60 * 1000;
const HOUR = 60 * MINUTE;
const DAY = 24 * HOUR;

// "2026-12-06" for the calendar day in Zagreb at `time`.
const zagrebDay = new Intl.DateTimeFormat("en-CA", { timeZone: ZONE, year: "numeric", month: "2-digit", day: "2-digit" });
const dayNumber = (time) => Date.parse(`${zagrebDay.format(time)}T00:00:00Z`) / DAY;

export function postTime(dateGmt) {
  if (!dateGmt) return NaN;
  return Date.parse(/[zZ]|[+-]\d\d:?\d\d$/.test(dateGmt) ? dateGmt : `${dateGmt}Z`);
}

/** @returns {string | null} relative label, or null when the absolute date should show */
export function relativeDate(dateGmt, language = "hr", now = Date.now()) {
  const time = postTime(dateGmt);
  if (Number.isNaN(time) || time > now + MINUTE) return null;

  const days = dayNumber(now) - dayNumber(time);
  const format = new Intl.RelativeTimeFormat(LOCALES[language] ?? LOCALES.hr, { numeric: "auto" });
  if (days === 0) {
    const elapsed = now - time;
    if (elapsed < MINUTE) return JUST_NOW[language] ?? JUST_NOW.hr;
    if (elapsed < HOUR) return format.format(-Math.floor(elapsed / MINUTE), "minute");
    return format.format(-Math.floor(elapsed / HOUR), "hour");
  }
  if (days === 1 || days === 2) return format.format(-days, "day");
  return null;
}
