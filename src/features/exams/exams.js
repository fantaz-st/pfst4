// Ispitni rokovi: a WordPress table block with the class "ispitni-rokovi"
// → subjects with their exam dates, for the searchable view
// (features/exams/Exams.jsx) and the homepage card.
//
// The table is the office's spreadsheet pasted into the block editor
// ("UKUPNO" sheet): Prezime i ime nastavnika · Šifra · Naziv predmeta ·
// Semestar · Studij · Dan · Predavaonica · Sat · one column per exam
// period and termin ("Zimski rok 1. termin" … "Jesenski rok 2. termin").
// Columns are found by their header text, not their position, so a
// reordered or added column doesn't break the page. The sheet repeats a
// subject once per programme and once per lecturer; those rows are merged.

import { fold, searchKey } from "@/lib/fold";

export { searchKey };

export const LEVELS = ["PD", "D"];

const PERIODS = [
  { key: "zimski", match: /zimsk/, label: { hr: "Zimski rok", en: "Winter exam period" } },
  { key: "ljetni", match: /ljetn/, label: { hr: "Ljetni rok", en: "Summer exam period" } },
  { key: "jesenski", match: /jesensk/, label: { hr: "Jesenski rok", en: "Autumn exam period" } },
];

const COLUMNS = {
  lecturer: /nastavnik|prezime/,
  code: /sifra/,
  subject: /predmet|kolegij/,
  semester: /semestar/,
  programme: /studij/,
  day: /^dan\b/,
  room: /predavaonica|dvorana/,
  time: /^sat\b|vrijeme/,
};

const TIME = /(\d{1,2})[:.](\d{2})\s*[-–—]\s*(\d{1,2})[:.](\d{2})/;
const pad = (value) => String(value).padStart(2, "0");

function toText(html) {
  return String(html ?? "")
    .replace(/<br\s*\/?>/gi, " ")
    .replace(/<[^>]*>/g, " ")
    .replace(/&nbsp;/g, " ")
    .replace(/&amp;/g, "&")
    .replace(/\s+/g, " ")
    .trim();
}

// "4.2.2027." · "04. 02. 2027" · "2027-02-04" · an Excel serial (46422)
// → "2027-02-04"; anything else → null.
export function toIsoDate(text) {
  const value = String(text ?? "").trim();
  let match = value.match(/^(\d{1,2})\.\s*(\d{1,2})\.\s*(\d{4})\.?$/);
  if (match) return valid(+match[3], +match[2], +match[1]);
  match = value.match(/^(\d{4})-(\d{2})-(\d{2})/);
  if (match) return valid(+match[1], +match[2], +match[3]);
  if (/^\d{5}(\.0+)?$/.test(value)) {
    const date = new Date(Date.UTC(1899, 11, 30) + Math.round(Number(value)) * 86_400_000);
    return date.toISOString().slice(0, 10);
  }
  return null;
}

function valid(year, month, day) {
  const date = new Date(Date.UTC(year, month - 1, day));
  if (date.getUTCMonth() !== month - 1 || date.getUTCDate() !== day) return null;
  return date.toISOString().slice(0, 10);
}

function toTime(text) {
  const match = text.match(TIME);
  return match ? `${pad(match[1])}:${match[2]}–${pad(match[3])}:${match[4]}` : text;
}

// "PD3" → undergraduate 3rd semester, "D2(Izb)" → graduate 2nd, elective.
function toSemester(text) {
  const value = fold(text).replace(/\s+/g, "");
  const match = value.match(/^(pd|d)(\d{1,2})/);
  return {
    level: match ? match[1].toUpperCase() : null,
    semester: match ? Number(match[2]) : null,
    elective: /izb/.test(value),
  };
}

// Header cells → { lecturer: 0, code: 1, …, dates: [{ period, term, index }] }
function readHeader(cells) {
  const columns = { dates: [] };
  const termsSeen = {};
  cells.forEach((cell, index) => {
    const text = fold(cell);
    const period = PERIODS.find((item) => item.match.test(text));
    if (period) {
      const number = text.match(/(\d)\s*\.?\s*termin/);
      termsSeen[period.key] = (termsSeen[period.key] ?? 0) + 1;
      columns.dates.push({ period: period.key, term: number ? Number(number[1]) : termsSeen[period.key], index });
      return;
    }
    const key = Object.keys(COLUMNS).find((name) => columns[name] === undefined && COLUMNS[name].test(text));
    if (key) columns[key] = index;
  });
  return columns;
}

const usable = (columns) => columns.subject !== undefined && columns.dates.length > 0;

/**
 * @returns {{ periods: { key, label, terms: { term, from, to }[] }[], subjects: object[] }}
 *   Empty `subjects` when the table can't be read (the block then falls
 *   back to a plain table).
 */
export function parseExams({ headers = [], rows = [] } = {}, language = "hr") {
  const textRows = rows.map((row) => row.map(toText));
  // A table pasted from Excel has no header section: the header is then the
  // first row that names the subject column.
  let columns = readHeader(headers.map(toText));
  let body = textRows;
  if (!usable(columns)) {
    const at = textRows.findIndex((row) => usable(readHeader(row)));
    if (at === -1) return { periods: [], subjects: [] };
    columns = readHeader(textRows[at]);
    body = textRows.slice(at + 1);
  }

  const cell = (row, key) => (columns[key] === undefined ? "" : (row[columns[key]] ?? ""));
  const merged = new Map();

  body.forEach((row) => {
    const name = cell(row, "subject");
    if (!name) return;
    const dates = {};
    columns.dates.forEach(({ period, term, index }) => {
      const iso = toIsoDate(row[index]);
      if (!iso) return;
      dates[period] = dates[period] ?? [];
      dates[period].push({ term, date: iso });
    });
    const { level, semester, elective } = toSemester(cell(row, "semester"));
    const code = cell(row, "code");
    const time = toTime(cell(row, "time"));
    const room = cell(row, "room");
    // Not the room: co-lecturers examining in different rooms stay one row.
    const key = [code || searchKey(name), level, semester, elective, time, JSON.stringify(dates)].join("|");

    const entry = merged.get(key) ?? {
      id: merged.size,
      name,
      code,
      level,
      semester,
      elective,
      day: Number(cell(row, "day")) || null,
      time,
      rooms: [],
      dates,
      programmes: [],
      lecturers: [],
    };
    const programme = cell(row, "programme");
    const lecturer = cell(row, "lecturer");
    if (programme && !entry.programmes.includes(programme)) entry.programmes.push(programme);
    if (lecturer && !entry.lecturers.includes(lecturer)) entry.lecturers.push(lecturer);
    if (room && !entry.rooms.includes(room)) entry.rooms.push(room);
    merged.set(key, entry);
  });

  const subjects = [...merged.values()].sort(
    (a, b) => a.name.localeCompare(b.name, "hr") || a.code.localeCompare(b.code),
  );

  // Each termin runs from its first to its last exam date.
  const periods = PERIODS.map((period) => {
    const terms = [...new Set(columns.dates.filter((item) => item.period === period.key).map((item) => item.term))]
      .sort((a, b) => a - b)
      .map((term) => {
        const days = subjects
          .flatMap((subject) => subject.dates[period.key] ?? [])
          .filter((item) => item.term === term)
          .map((item) => item.date)
          .sort();
        return days.length ? { term, from: days[0], to: days[days.length - 1] } : null;
      })
      .filter(Boolean);
    return { key: period.key, label: period.label[language] ?? period.label.hr, terms };
  }).filter((period) => period.terms.length > 0);

  return { periods, subjects };
}

// The period whose last termin hasn't ended yet (today is "YYYY-MM-DD" in
// Zagreb); after the last one, the last one.
export function currentPeriod(periods, today) {
  if (!today) return periods[0]?.key ?? null;
  const next = periods.find((period) => period.terms.some((term) => term.to >= today));
  return (next ?? periods[periods.length - 1])?.key ?? null;
}

// Today in Zagreb as "YYYY-MM-DD".
export function zagrebToday() {
  return new Intl.DateTimeFormat("en-CA", { timeZone: "Europe/Zagreb" }).format(new Date());
}
