import Image from "next/image";
import Link from "next/link";
import BlockRenderer from "@/components/blocks/BlockRenderer";
import PageHero from "@/components/layout/PageHero";
import Button from "@/components/ui/Button";
import Chip from "@/components/ui/Chip";
import NewsCard from "@/features/news/NewsCard";
import RecordVisit from "@/features/personal/RecordVisit";
import { getGoalIcon, sortByGoalNumber } from "@/features/news/ciljevi";
import { formatDate } from "@/lib/format";
import { getNodeLanguage } from "@/lib/i18n/language";
import { buildNewsWhere, getFeaturedCategorySlug, getPostCategories, getRelatedPosts } from "@/lib/wp/news";
import { NEWS_POSTS } from "@/lib/wp/queries";
import { wpFetch } from "@/lib/wp/wp";
import { NEWS_ARCHIVE_URI } from "@/lib/posts";
import { getNewsCopy } from "@/lib/i18n/newsCopy";
import { renderWpHtml } from "@/lib/html";
import PageTools from "@/features/pages/PageTools";
import SplitReveal from "@/components/motion/SplitReveal";
import styles from "./PostView.module.css";

function getReadingTime(blocks) {
  function collect(items) {
    return (items ?? [])
      .map((block) => {
        const content = block.attributes?.content ?? block.attributes?.summary ?? "";
        const text = typeof content === "string" ? content.replace(/<[^>]*>/g, " ") : "";
        return `${text} ${collect(block.innerBlocks)}`;
      })
      .join(" ");
  }

  const words = collect(blocks).trim().split(/\s+/).filter(Boolean).length;
  return Math.max(1, Math.ceil(words / 200));
}

// Plain text for comparing an excerpt with the post body.
function toPlainText(html = "") {
  return html
    .replace(/<[^>]+>/g, " ")
    .replace(/&[#\w]+;/g, " ")
    .replace(/\[\s*(…|\.\.\.)?\s*\]|…/g, " ")
    .replace(/\s+/g, " ")
    .trim();
}

// The hero shows only an excerpt an editor wrote. WordPress fills `excerpt`
// from the first words of the post when there isn't one, which would just
// repeat the lead paragraph under the title — those are recognised by
// matching the start of the body text and skipped.
function getManualExcerpt(node) {
  const excerpt = toPlainText(node.excerpt);
  if (!excerpt) return null;
  const firstParagraph = (node.blocks ?? []).find((block) => block.name === "core/paragraph" && block.attributes?.content?.trim());
  const body = toPlainText(firstParagraph?.attributes?.content);
  const probe = excerpt.slice(0, 60);
  if (body && body.startsWith(probe)) return null;
  return node.excerpt;
}

// WordPress account names that aren't a person ("admin" and the like):
// those posts show no author.
function getAuthorName(node) {
  const name = node.author?.node?.name?.trim();
  if (!name || /^(admin|administrator|urednik|editor|pfst|webmaster)$/i.test(name) || name.includes("@")) return null;
  return name;
}

export default async function PostView({ node }) {
  const language = getNodeLanguage(node);
  const copy = getNewsCopy(language);
  const archiveUri = NEWS_ARCHIVE_URI[language] ?? NEWS_ARCHIVE_URI.hr;
  const featuredSlug = await getFeaturedCategorySlug(language);
  const categories = getPostCategories(node, featuredSlug);
  const goals = sortByGoalNumber(node.ciljevi?.nodes ?? []);
  let relatedPosts = await getRelatedPosts(node, language);
  if (relatedPosts.length === 0) {
    const data = await wpFetch(
      NEWS_POSTS,
      {
        first: 5,
        after: null,
        where: buildNewsWhere({ language }),
      },
      { tags: ["wp"] },
    );
    relatedPosts = (data?.posts?.nodes ?? []).filter((post) => post.id !== node.id).slice(0, 3);
  }
  const readingTime = getReadingTime(node.blocks);
  const coverImage = node.featuredImage?.node;
  const excerpt = getManualExcerpt(node);
  const author = getAuthorName(node);
  // The first category is already the last breadcrumb; the footer lists
  // them only when there are more.
  const showCategories = categories.length > 1;

  return (
    <>
      <div className={styles.progress} data-post-progress aria-hidden="true" />
      <RecordVisit uri={node.uri} title={node.title} />
      {/* Same hero as inner pages (the featured image, or the flag wall when
          there is none), with the crumbs, title and date bottom-left. */}
      <PageHero
        language={language}
        title={node.title}
        titleSize="post"
        crumbs={categories[0] ? [{ label: copy.archiveTitle, uri: archiveUri }] : []}
        crumbCurrent={categories[0]?.name ?? copy.archiveTitle}
        image={coverImage}
        meta={
          <>
            <time dateTime={node.date} className="num">
              {formatDate(node.date, language)}
            </time>
            {author && ` · ${author}`} · {copy.readingTime(readingTime)}
          </>
        }
      />

      <div className={styles.main}>
        <div className={styles.layout}>
          <div className={styles.tools} data-fade>
            <PageTools title={node.title} language={language} layout="post" label={copy.shareLabel} />
          </div>

          <article className={styles.article} data-post-article>
            {coverImage?.caption && <div className={styles.caption}>{renderWpHtml(coverImage.caption)}</div>}
            {excerpt && (
              <div className={styles.excerpt} data-fade>
                {renderWpHtml(excerpt)}
              </div>
            )}
            <div className={`${styles.prose} prose`}>
              <BlockRenderer blocks={node.blocks} language={language} />
            </div>

            {(showCategories || goals.length > 0) && (
              <footer className={styles.footer}>
                {showCategories && (
                  <div className={styles.footerRow}>
                    <span className={styles.footerLabel}>{copy.categoriesLabel}</span>
                    {categories.map((category) => (
                      <Chip key={category.slug} tone="white" href={`${archiveUri}?kategorija=${encodeURIComponent(category.slug)}`}>
                        {category.name}
                      </Chip>
                    ))}
                  </div>
                )}
                {goals.length > 0 && (
                  <div className={styles.footerRow}>
                    <span className={styles.footerLabel}>{copy.goalsHeading}</span>
                    {goals.map((goal) => {
                      const icon = getGoalIcon(goal.slug, language);
                      return icon ? (
                        <Link key={goal.slug} href={`${archiveUri}?cilj=${encodeURIComponent(goal.slug)}`} className={styles.goal} aria-label={copy.goalLink(goal.name)}>
                          <Image src={icon} alt="" sizes="48px" />
                        </Link>
                      ) : null;
                    })}
                  </div>
                )}
              </footer>
            )}
          </article>
          <div aria-hidden="true" />
        </div>
      </div>

      {relatedPosts.length > 0 && (
        <section className={styles.relatedSection} aria-labelledby="related-heading">
          <div className={styles.relatedHeader}>
            <SplitReveal as="h2" id="related-heading" mode="lines" start="top bottom" className={styles.relatedTitle}>
              {copy.relatedHeading}
            </SplitReveal>
            <Button href={archiveUri} variant="primary" size="m">
              {copy.allNews}
            </Button>
          </div>
          <ul className={styles.related} role="list" data-stagger>
            {relatedPosts.slice(0, 3).map((post) => (
              <li key={post.id}>
                <NewsCard post={post} language={language} featuredSlug={featuredSlug} sizes="(max-width: 720px) 100vw, (max-width: 1080px) 50vw, 33vw" />
              </li>
            ))}
          </ul>
        </section>
      )}
    </>
  );
}
