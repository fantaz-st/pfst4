import { getTimetableData } from "@/lib/sceduly";
import { parseExams } from "./exams";
import Exams from "./Exams";

// Programme code → name ("PN" → "Pomorska nautika") from the Sceduly data
// Raspored already caches for the day, undergraduate names first. Without
// it the filters show the codes alone.
async function getProgrammeNames() {
  const data = await getTimetableData();
  const names = {};
  [...(data?.programs ?? [])]
    .sort((a, b) => Number(a.graduate) - Number(b.graduate))
    .forEach((program) => {
      if (program.code && !names[program.code]) names[program.code] = program.name;
    });
  return names;
}

/**
 * The "ispitni-rokovi" table block (blocks/Table.jsx hands it over): the
 * exam schedule as a list filtered by level, semester and programme.
 * A table it can't read renders as `fallback` (the plain table).
 */
export default async function ExamsBlock({ block, language = "hr", fallback = null }) {
  const { periods, subjects } = parseExams(block.attributes, language);
  if (subjects.length === 0) return fallback;
  const names = await getProgrammeNames();
  const codes = [...new Set(subjects.flatMap((subject) => subject.programmes))].sort();

  return (
    <Exams
      language={language}
      periods={periods}
      subjects={subjects}
      programmes={codes.map((code) => ({ code, name: names[code] ?? "" }))}
    />
  );
}
