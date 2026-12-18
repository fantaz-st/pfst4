import { wpFetch } from "@/lib/wp/wp";
import { NEWS_POSTS, NODE_BY_URI, PAGE_MODIFIED } from "@/lib/wp/queries";
import { toLanguageCodeEnum } from "@/lib/i18n/language";
import { parseConsultations } from "@/features/consultations/consultations";

// Live details for the homepage quick-links list (QuickLinks → QuickList).
// All come from WordPress and refresh with it; any can be null.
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

/**
 * @returns {Promise<{ consultationsByDay: number[] | null, latestTender: string | null, modified: Record<string, string> }>}
 *   consultationsByDay: slots per weekday, Monday first (the client picks today)
 *   modified: WordPress last-modified date by page href (no trailing slash)
 */
export async function getQuickStats(language) {
  if (language !== "hr") return { consultationsByDay: null, latestTender: null, modified: {} };

  const [page, tenders, exams] = await Promise.all([
    wpFetch(NODE_BY_URI, { uri: CONSULTATIONS_URI }, { tags: ["wp"] }),
    wpFetch(
      NEWS_POSTS,
      { first: 1, after: null, where: { language: toLanguageCodeEnum(language), categoryName: TENDERS_CATEGORY } },
      { tags: ["wp"] },
    ),
    wpFetch(PAGE_MODIFIED, { uri: EXAMS_URI }, { tags: ["wp"] }),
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
    // Only dates WordPress actually has; a missing one hides its line.
    modified: Object.fromEntries(
      [
        [CONSULTATIONS_URI, page?.nodeByUri?.modified],
        [EXAMS_URI, exams?.nodeByUri?.modified],
      ]
        .filter(([, date]) => date)
        .map(([uri, date]) => [uri.replace(/\/$/, ""), date]),
    ),
  };
}
