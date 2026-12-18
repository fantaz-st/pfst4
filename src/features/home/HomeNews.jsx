import { NEWS_ARCHIVE_URI, isRecentPost } from "@/lib/posts";
import { ButtonThumbs } from "@/components/ui/ButtonAccessories";
import HomeNewsRows from "./HomeNewsRows";
import styles from "./HomeNews.module.css";

export default function HomeNews({ copy, language, posts, featuredSlug, archiveThumbs = [] }) {
  return (
    <section className={styles.other} aria-labelledby="home-other-title">
      <div className={styles.wrap}>
        <HomeNewsRows
          // Heading and lead (server-rendered) open the sticky aside; the
          // filter tabs follow them there.
          aside={
            <>
              <h2 id="home-other-title" className={styles.otherTitle}>
                {copy.otherTitle}
              </h2>
              <p className={styles.sectionLead}>{copy.otherLead}</p>
            </>
          }
          posts={posts.map((post) => ({
            ...post,
            isNew: isRecentPost(post.date),
          }))}
          featuredSlug={featuredSlug}
          language={language}
          labels={{
            all: copy.all,
            filterLabel: copy.newsFilters,
            empty: copy.emptyNews,
            showMore: copy.showMore,
            fewer: copy.fewer,
            categoryFallback: copy.categoryFallback,
            new: copy.newLabel,
            allNews: copy.allNews,
            allInCategory: copy.allInCategory,
            archiveHref: NEWS_ARCHIVE_URI[language],
            // Fixed filter tabs; without them the list derives its own.
            tabs: copy.newsTabs,
          }}
          // Rendered here (Server Component) and handed to the client list.
          archiveAccessory={archiveThumbs.length >= 2 ? <ButtonThumbs images={archiveThumbs} /> : null}
        />
      </div>
    </section>
  );
}
