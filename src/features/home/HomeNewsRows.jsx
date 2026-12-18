"use client";

import Link from "next/link";
import { useMemo, useState, useSyncExternalStore } from "react";
import Photo from "@/components/ui/Photo";
import Button from "@/components/ui/Button";
import { formatDate } from "@/lib/format";
import PostDate from "@/components/ui/PostDate";
import { excerptText, getPostCategories } from "@/lib/posts";
import styles from "./HomeNewsRows.module.css";

// Lead card + rows shown before "show more".
const INITIAL_COUNT = 7;

const MONTHS = {
  hr: ["SIJ", "VELJ", "OŽU", "TRA", "SVI", "LIP", "SRP", "KOL", "RUJ", "LIS", "STU", "PRO"],
  en: ["JAN", "FEB", "MAR", "APR", "MAY", "JUN", "JUL", "AUG", "SEP", "OCT", "NOV", "DEC"],
};

// Read straight from the ISO string ("2025-10-28T…"), so the server's
// timezone can never shift the day.
function dateTile(iso, language) {
  return {
    day: String(Number(iso.slice(8, 10))),
    month: (MONTHS[language] ?? MONTHS.hr)[Number(iso.slice(5, 7)) - 1],
    year: Number(iso.slice(0, 4)),
  };
}

const noop = () => () => {};
const zagrebYear = () => Number(new Intl.DateTimeFormat("en", { timeZone: "Europe/Zagreb", year: "numeric" }).format(new Date()));

/**
 * "Ostale novosti": category filters, the newest post as a navy lead card,
 * then rows with a date tile, title, one-line excerpt and category. On
 * hover-capable screens the other rows fade back. Scroll reveals live in
 * PageMotion (data-news-lead, data-news-rows); a filter change replays a
 * short CSS entrance instead.
 */
export default function HomeNewsRows({ aside = null, posts, featuredSlug, language, labels, archiveAccessory = null }) {
  const [filter, setFilter] = useState("all");
  const [expanded, setExpanded] = useState(false);
  const [changed, setChanged] = useState(false);
  // Worked out in the browser, so a cached page never goes stale at New
  // Year: null while hydrating (no year lines), then this year in Zagreb.
  const thisYear = useSyncExternalStore(noop, zagrebYear, () => null);

  // Fixed tabs when HomePage names them (hr); otherwise the first three
  // categories the posts carry (en, whose categories are translated).
  const categories = useMemo(() => {
    if (labels.tabs?.length) return labels.tabs;
    const seen = new Set();
    return posts
      .flatMap((post) => getPostCategories(post, featuredSlug))
      .filter((category) => {
        if (seen.has(category.slug)) return false;
        seen.add(category.slug);
        return true;
      })
      .slice(0, 3);
  }, [posts, featuredSlug, labels.tabs]);

  // Featured posts never reach this list (HomePage drops them), so there is
  // no "Istaknuto" tab.
  const filtered = posts.filter((post) => {
    if (filter === "all") return true;
    return getPostCategories(post, featuredSlug).some((category) => category.slug === filter);
  });
  const visible = expanded ? filtered : filtered.slice(0, INITIAL_COUNT);
  const [lead, ...rows] = visible;
  const leadImage = lead?.featuredImage?.node?.sourceUrl ? lead.featuredImage.node : null;
  const hasMore = filtered.length > INITIAL_COUNT;
  const tabs = [{ value: "all", label: labels.all }, ...categories.map(({ slug, name }) => ({ value: slug, label: name }))];
  const categoryOf = (post) => getPostCategories(post, featuredSlug)[0]?.name ?? labels.categoryFallback;
  // The list only holds the latest posts; a filtered view hands off to the
  // archive with the same filter (?kategorija=), so nothing is out of reach.
  const activeTab = filter === "all" ? null : tabs.find((tab) => tab.value === filter);
  const archiveHref = activeTab ? `${labels.archiveHref}?kategorija=${encodeURIComponent(activeTab.value)}` : labels.archiveHref;
  const archiveLabel = activeTab ? `${labels.allInCategory} ${activeTab.label}` : labels.allNews;

  function chooseFilter(value) {
    setFilter(value);
    setExpanded(false);
    setChanged(true);
  }


  const enter = changed ? styles.enter : "";

  return (
    <div className={styles.grid}>
      {/* Sticky aside: the section heading (from HomeNews), then the filters. */}
      <div className={styles.aside}>
        {aside}
        <div className={styles.tabs} role="group" aria-label={labels.filterLabel}>
          {tabs.map((tab) => (
            <button
              className={`${styles.tab} ${filter === tab.value ? styles.active : ""}`}
              type="button"
              key={tab.value}
              aria-pressed={filter === tab.value}
              onClick={() => chooseFilter(tab.value)}
            >
              {tab.label}
            </button>
          ))}
        </div>
      </div>

      <div className={styles.content}>
        {!lead && <p className={styles.empty}>{labels.empty}</p>}

        {lead && (
          <Link
            href={lead.uri}
            className={`${styles.lead} ${enter}`}
            data-news-lead
            key={`lead-${filter}`}
          >
            <span className={styles.leadText}>
              <span className={styles.leadMeta}>
                <span className={styles.leadCategory}>{categoryOf(lead)}</span>
                {lead.isNew && <span className={styles.new}>{labels.new}</span>}
                <PostDate date={lead.date} dateGmt={lead.dateGmt} language={language} className="num" />
              </span>
              <h3 className={styles.leadTitle}>{lead.title}</h3>
              {excerptText(lead.excerpt) && <span className={styles.leadExcerpt}>{excerptText(lead.excerpt)}</span>}
            </span>
            {/* The featured image; without one, the turning flag wall (card-sized tiles). */}
            <span className={styles.leadMedia} data-news-lead-media>
              <Photo
                src={leadImage?.sourceUrl}
                alt={leadImage?.altText ?? ""}
                sizes="(max-width: 720px) 100vw, 340px"
                fallback="wall"
                wallSize="card"
                seed={lead.id ?? lead.uri}
                zoom
              />
            </span>
          </Link>
        )}

        {rows.length > 0 && (
          <div className={styles.listWrap}>
            <ul className={`${styles.panel} ${enter}`} role="list" data-news-rows key={`rows-${filter}`}>
              {rows.map((post, index) => {
                const tile = dateTile(post.date, language);
                const excerpt = excerptText(post.excerpt);
                return (
                  <li key={post.id} style={{ "--i": index }}>
                    <Link href={post.uri} className={styles.row}>
                      <time dateTime={post.date} className={styles.tile} aria-label={formatDate(post.date, language)}>
                        <span className={styles.tileDay} data-news-day>
                          {tile.day}
                        </span>
                        <span className={styles.tileMonth}>{tile.month}</span>
                        {/* Only an older post carries its year, so last year's news never reads as current. */}
                        {thisYear && tile.year !== thisYear && <span className={styles.tileYear}>{tile.year}</span>}
                      </time>
                      <span className={styles.main}>
                        <h3 className={styles.title}>{post.title}</h3>
                        {excerpt && <span className={styles.excerpt}>{excerpt}</span>}
                      </span>
                      <span className={styles.category}>{categoryOf(post)}</span>
                    </Link>
                  </li>
                );
              })}
            </ul>
          </div>
        )}

        <div className={styles.more}>
          {hasMore && (
            <Button variant="secondary" onClick={() => setExpanded((value) => !value)} aria-expanded={expanded}>
              {expanded ? labels.fewer : labels.showMore}
            </Button>
          )}
          {/* The page's one "Sve novosti" button. */}
          <Button href={archiveHref} arrow={!archiveAccessory || Boolean(activeTab)} accessory={activeTab ? null : archiveAccessory}>
            {archiveLabel}
          </Button>
        </div>
      </div>
    </div>
  );
}
