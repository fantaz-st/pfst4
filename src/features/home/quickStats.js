import { wpFetch } from "@/lib/wp/wp";
import { NEWS_POSTS, NODE_BY_URI } from "@/lib/wp/queries";
import { toLanguageCodeEnum } from "@/lib/i18n/language";
import { parseConsultations } from "@/features/consultations/consultations";
import { parseExams } from "@/features/exams/exams";

// Live details for the homepage cards (HomeHeroCards) and the mobile
// quick-links list (QuickLinks → QuickList). All come from WordPress and
// refresh with it; any can be null.
const CONSULTATIONS_URI = "/nastava/studiranje/konzultacije/";
const EXAMS_URI = "/nastava/studiranje/ispitni-rokovi/";
const TENDERS_CATEGORY = "natjecaji";

function findTable(blocks = [], className) {
  for (const block of blocks) {
    const classes = String(block.attributes?.className ?? "").split(/\s+/);
    if (block.name === "core/table" && classes.includes(className)) return block;
    const nested = findTable(block.innerBlocks ?? [], className);
    if (nested) return nested;
  }
  return null;
}

// Every termin of the "ispitni-rokovi" table, in date order; the browser
// picks the upcoming ones (UpcomingExams), so a cached homepage never shows
// a period that has passed.
function readExamTerms(page) {
  const table = findTable(page?.nodeByUri?.blocks ?? [], "ispitni-rokovi");
  if (!table) return null;
  // Decorative: a table the parser can't read hides the list instead of
  // taking the homepage down with it.
  try {
    const terms = parseExams(table.attributes).periods.flatMap((period) =>
      period.terms.map((term) => ({ period: period.label, term: term.term, from: term.from, to: term.to })),
    );
    return terms.length ? terms.sort((a, b) => a.from.localeCompare(b.from)) : null;
  } catch (error) {
    console.error("quickStats: could not parse the ispitni-rokovi table", error);
    return null;
  }
}

/**
 * @returns {Promise<{ consultationsByDay: number[] | null, latestTender: string | null, examTerms: object[] | null, examsModified: string | null }>}
 *   consultationsByDay: slots per weekday, Monday first (the client picks today)
 *   examTerms: { period, term, from, to } per termin (the client picks the upcoming ones)
 *   examsModified: when the Ispitni rokovi page last changed
 */
export async function getQuickStats(language) {
  if (language !== "hr") return { consultationsByDay: null, latestTender: null, examTerms: null, examsModified: null };

  const [page, tenders, examsPage] = await Promise.all([
    wpFetch(NODE_BY_URI, { uri: CONSULTATIONS_URI }, { tags: ["wp"] }),
    wpFetch(
      NEWS_POSTS,
      { first: 1, after: null, where: { language: toLanguageCodeEnum(language), categoryName: TENDERS_CATEGORY } },
      { tags: ["wp"] },
    ),
    wpFetch(NODE_BY_URI, { uri: EXAMS_URI }, { tags: ["wp"] }),
  ]);

  const table = findTable(page?.nodeByUri?.blocks ?? [], "konzultacije");
  let consultationsByDay = null;
  if (table) {
    // Decorative count: a table the parser can't read hides it instead of
    // taking the homepage down with it.
    try {
      const byDay = [0, 0, 0, 0, 0];
      parseConsultations(table.attributes).forEach((entry) =>
        entry.slots.forEach((slot) => {
          byDay[slot.day] += 1;
        }),
      );
      consultationsByDay = byDay;
    } catch (error) {
      console.error("quickStats: could not parse the konzultacije table", error);
    }
  }

  return {
    consultationsByDay,
    latestTender: tenders?.posts?.nodes?.[0]?.date ?? null,
    examTerms: readExamTerms(examsPage),
    examsModified: examsPage?.nodeByUri?.modified ?? null,
  };
}
