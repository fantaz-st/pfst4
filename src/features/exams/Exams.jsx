"use client";

import { useMemo, useState, useSyncExternalStore } from "react";
import Button from "@/components/ui/Button";
import Icon from "@/components/ui/Icon";
import { LEVELS, currentPeriod, searchKey, zagrebToday } from "@/features/exams/exams";
import { KEYS, rememberExams, useStored } from "@/lib/personal";
import styles from "./Exams.module.css";

const COPY = {
  hr: {
    label: "Ispitni rokovi",
    search: "Traži kolegij, nastavnika ili šifru…",
    searchLabel: "Traži kolegij, nastavnika ili šifru",
    searchNote: "Pretraga obuhvaća sve studije i semestre.",
    level: "Razina studija",
    levels: { PD: "Prijediplomski", D: "Diplomski" },
    period: "Ispitni rok",
    semester: "Semestar",
    allSemesters: "Svi semestri",
    semesterShort: (n) => `${n}.`,
    semesterTitle: (n) => `${n}. semestar`,
    programme: "Studij",
    allProgrammes: "Svi studiji",
    other: "Ostalo",
    subject: "Kolegij",
    where: "Vrijeme i dvorana",
    term: (n) => `${n}. termin`,
    elective: "izborni",
    code: "šifra",
    today: "danas",
    count: (n) => `${n} ${n % 10 === 1 && n % 100 !== 11 ? "kolegij" : "kolegija"}`,
    empty: "Nema kolegija za ovaj odabir.",
    clear: "Prikaži sve",
  },
  en: {
    label: "Exam periods",
    search: "Search by course, lecturer or code…",
    searchLabel: "Search by course, lecturer or code",
    searchNote: "Search covers every programme and semester.",
    level: "Level of study",
    levels: { PD: "Undergraduate", D: "Graduate" },
    period: "Exam period",
    semester: "Semester",
    allSemesters: "All semesters",
    semesterShort: (n) => `${n}`,
    semesterTitle: (n) => `Semester ${n}`,
    programme: "Programme",
    allProgrammes: "All programmes",
    other: "Other",
    subject: "Course",
    where: "Time and room",
    term: (n) => `Sitting ${n}`,
    elective: "elective",
    code: "code",
    today: "today",
    count: (n) => `${n} ${n === 1 ? "course" : "courses"}`,
    empty: "No courses match this selection.",
    clear: "Show all",
  },
};

const ALL = "all";
const DEFAULT = { level: "PD", semester: ALL, programme: ALL };
const LEVEL_PARAM = { PD: "prijediplomski", D: "diplomski" };
const noop = () => () => {};

// ?razina=diplomski&semestar=2&studij=PN&rok=ljetni → a selection (only the
// parts that are present), so a filtered view can be shared as a link.
function fromSearch(search) {
  if (!search) return null;
  const params = new URLSearchParams(search);
  const level = Object.keys(LEVEL_PARAM).find((key) => LEVEL_PARAM[key] === params.get("razina"));
  const out = {};
  if (level) out.level = level;
  if (params.has("semestar")) out.semester = Number(params.get("semestar")) || ALL;
  if (params.has("studij")) out.programme = params.get("studij");
  if (params.has("rok")) out.period = params.get("rok");
  return Object.keys(out).length ? out : null;
}

function writeSearch({ level, semester, programme }, period) {
  try {
    const url = new URL(window.location.href);
    const set = (key, value) => (value === undefined ? url.searchParams.delete(key) : url.searchParams.set(key, value));
    set("razina", LEVEL_PARAM[level]);
    set("semestar", semester === ALL ? undefined : semester);
    set("studij", programme === ALL ? undefined : programme);
    set("rok", period ?? undefined);
    window.history.replaceState(window.history.state, "", url);
  } catch {
    // The view still filters; only the link doesn't follow.
  }
}

const dateFormat = new Intl.DateTimeFormat("hr-HR", { day: "2-digit", month: "2-digit", year: "numeric", timeZone: "UTC" });
const shortFormat = new Intl.DateTimeFormat("hr-HR", { day: "2-digit", month: "2-digit", timeZone: "UTC" });
const weekdayFormats = {
  hr: new Intl.DateTimeFormat("hr-HR", { weekday: "short", timeZone: "UTC" }),
  en: new Intl.DateTimeFormat("en-GB", { weekday: "short", timeZone: "UTC" }),
};
const toDate = (iso) => new Date(`${iso}T00:00:00Z`);
const formatDate = (iso) => dateFormat.format(toDate(iso));
const formatShort = (iso) => shortFormat.format(toDate(iso));

function TermDate({ iso, today, language, copy }) {
  if (!iso) return <span className={styles.muted}>—</span>;
  const isToday = iso === today;
  return (
    <span className={styles.date} data-past={(today && iso < today) || undefined} data-today={isToday || undefined}>
      <span className={styles.chip}>{(weekdayFormats[language] ?? weekdayFormats.hr).format(toDate(iso)).replace(".", "")}</span>
      <span className={`${styles.day} num`}>{formatDate(iso)}</span>
      {isToday && <span className={styles.todayTag}>{copy.today}</span>}
    </span>
  );
}

function FilterGroup({ label, options, value, onPick, className = "" }) {
  return (
    <div className={`${styles.options} ${className}`} role="group" aria-label={label}>
      {options.map((option) => (
        <button
          key={option.value}
          type="button"
          className={styles.option}
          aria-pressed={value === option.value}
          onClick={() => onPick(option.value)}
        >
          {option.label}
          {option.hint && <span className="visually-hidden"> {option.hint}</span>}
        </button>
      ))}
    </div>
  );
}

/**
 * Ispitni rokovi, in the Konzultacije look. Level → semester → programme
 * narrow ~300 courses to the few a student sits; the exam period picks
 * which two dates (1. and 2. termin) each course shows, defaulting to the
 * current one. Search covers everything and ignores the filters. The
 * selection is remembered in the browser and mirrored in the URL.
 */
export default function Exams({ periods, subjects, programmes, language = "hr" }) {
  const copy = COPY[language] ?? COPY.hr;
  const [query, setQuery] = useState("");
  const [picked, setPicked] = useState(null);
  const [pickedPeriod, setPickedPeriod] = useState(null);
  const stored = useStored(KEYS.exams, null);
  const search = useSyncExternalStore(noop, () => window.location.search, () => "");
  const fromUrl = useMemo(() => fromSearch(search), [search]);
  // Client clock only, so server and client render the same first frame.
  const today = useSyncExternalStore(noop, zagrebToday, () => null);

  const saved = picked ?? fromUrl ?? stored ?? DEFAULT;
  const level = LEVELS.includes(saved.level) ? saved.level : DEFAULT.level;
  const inLevel = useMemo(() => subjects.filter((subject) => subject.level === level), [subjects, level]);
  const semesters = useMemo(() => [...new Set(inLevel.map((subject) => subject.semester))].sort((a, b) => a - b), [inLevel]);
  const levelProgrammes = useMemo(() => {
    const codes = new Set(inLevel.flatMap((subject) => subject.programmes));
    return programmes.filter((programme) => codes.has(programme.code));
  }, [inLevel, programmes]);
  // A semester or programme the level doesn't have (PTJM under Diplomski)
  // reads as "all".
  const semester = semesters.includes(saved.semester) ? saved.semester : ALL;
  const programme = levelProgrammes.some((item) => item.code === saved.programme) ? saved.programme : ALL;

  const urlPeriod = fromUrl?.period;
  const periodKey = [pickedPeriod, urlPeriod].find((key) => periods.some((item) => item.key === key)) ?? currentPeriod(periods, today);
  const period = periods.find((item) => item.key === periodKey) ?? periods[0];

  const choose = (change) => {
    const next = { level, semester, programme, ...change };
    setQuery("");
    setPicked(next);
    rememberExams(next);
    writeSearch(next, pickedPeriod ?? urlPeriod);
  };
  const choosePeriod = (key) => {
    setPickedPeriod(key);
    writeSearch({ level, semester, programme }, key);
  };

  const term = searchKey(query.trim());
  const searching = term.length > 0;
  const matches = useMemo(() => {
    if (searching) {
      return subjects.filter((subject) =>
        searchKey([subject.name, subject.code, ...subject.lecturers, ...subject.rooms, ...subject.programmes].join(" ")).includes(term),
      );
    }
    return subjects.filter(
      (subject) =>
        (subject.level === level || (subject.level === null && semester === ALL)) &&
        (semester === ALL || subject.semester === semester) &&
        (programme === ALL || subject.programmes.includes(programme)),
    );
  }, [subjects, searching, term, level, semester, programme]);

  const groups = useMemo(() => {
    const map = new Map();
    matches.forEach((subject) => {
      const key = subject.level ? `${subject.level}${subject.semester}` : "other";
      if (!map.has(key)) map.set(key, { key, level: subject.level, semester: subject.semester, subjects: [] });
      map.get(key).subjects.push(subject);
    });
    const order = (group) => (group.level ? LEVELS.indexOf(group.level) * 100 + group.semester : 1000);
    return [...map.values()].sort((a, b) => order(a) - order(b));
  }, [matches]);

  const heading = (group) => {
    if (!group.level) return copy.other;
    const title = copy.semesterTitle(group.semester);
    return searching ? `${copy.levels[group.level]} · ${title}` : title;
  };
  const terms = period?.terms ?? [];

  return (
    <section className={styles.root} aria-label={copy.label}>
      <div className={styles.toolbar}>
        <label className={styles.field}>
          <Icon name="search" size={18} />
          <input
            type="search"
            value={query}
            onChange={(event) => setQuery(event.target.value)}
            placeholder={copy.search}
            aria-label={copy.searchLabel}
          />
        </label>
        <FilterGroup
          label={copy.period}
          value={period?.key}
          onPick={choosePeriod}
          options={periods.map((item) => ({ value: item.key, label: item.label }))}
        />
      </div>

      {/* While searching these don't apply (the count line says so);
          picking one clears the search. */}
      <div className={styles.toolbar}>
        <FilterGroup
          label={copy.level}
          value={level}
          onPick={(value) => choose({ level: value })}
          options={LEVELS.map((value) => ({ value, label: copy.levels[value] }))}
        />
        <FilterGroup
          label={copy.semester}
          value={semester}
          onPick={(value) => choose({ semester: value })}
          options={[
            { value: ALL, label: copy.allSemesters },
            ...semesters.map((value) => ({ value, label: copy.semesterShort(value), hint: copy.semester })),
          ]}
        />
        <FilterGroup
          label={copy.programme}
          value={programme}
          onPick={(value) => choose({ programme: value })}
          options={[
            { value: ALL, label: copy.allProgrammes },
            ...levelProgrammes.map((item) => ({ value: item.code, label: item.code, hint: item.name })),
          ]}
        />
      </div>

      <p className={styles.count} aria-live="polite">
        {copy.count(matches.length)}
        {searching ? ` · ${copy.searchNote}` : ""}
        {period && terms.length > 0 && (
          <span className={styles.range}>
            {period.label}:{" "}
            {terms.map((item, index) => (
              <span key={item.term} className="num">
                {index > 0 && " · "}
                {copy.term(item.term)} {formatShort(item.from)} – {formatDate(item.to)}
              </span>
            ))}
          </span>
        )}
      </p>

      {matches.length === 0 ? (
        <div className={styles.empty}>
          <p>{copy.empty}</p>
          <Button variant="secondary" size="s" onClick={() => choose({ semester: ALL, programme: ALL })}>
            {copy.clear}
          </Button>
        </div>
      ) : (
        <div className={styles.list}>
          <div className={`${styles.cols} ${styles.head}`} aria-hidden="true">
            <span>{copy.subject}</span>
            <span>{copy.where}</span>
            <span className={styles.headTerms}>
              {terms.map((item) => (
                <span key={item.term}>{copy.term(item.term)}</span>
              ))}
            </span>
          </div>
          {groups.map((group) => (
            <div key={group.key} className={styles.group}>
              <h2 className={styles.letter}>{heading(group)}</h2>
              <ul className={styles.panel} role="list">
                {group.subjects.map((subject) => {
                  const dates = subject.dates[period?.key] ?? [];
                  return (
                    <li key={subject.id} className={`${styles.row} ${styles.cols}`}>
                      <span className={styles.what}>
                        <span className={styles.name}>{subject.name}</span>
                        <span className={styles.muted}>
                          {[
                            subject.programmes.join(" · "),
                            subject.elective && copy.elective,
                            subject.code && `${copy.code} ${subject.code}`,
                          ]
                            .filter(Boolean)
                            .join(" · ")}
                        </span>
                        {subject.lecturers.length > 0 && <span className={styles.muted}>{subject.lecturers.join(", ")}</span>}
                      </span>
                      <span className={styles.where}>
                        <span className={`${styles.time} num`}>{subject.time}</span>
                        {subject.rooms.length > 0 && <span className={styles.muted}>{subject.rooms.join(", ")}</span>}
                      </span>
                      <span className={styles.terms}>
                        {terms.map((item) => (
                          <span key={item.term} className={styles.term}>
                            <span className={styles.termLabel}>{copy.term(item.term)}</span>
                            <TermDate
                              iso={dates.find((date) => date.term === item.term)?.date}
                              today={today}
                              language={language}
                              copy={copy}
                            />
                          </span>
                        ))}
                      </span>
                    </li>
                  );
                })}
              </ul>
            </div>
          ))}
        </div>
      )}
    </section>
  );
}
