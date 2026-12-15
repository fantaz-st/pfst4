import { NEWS_ARCHIVE_URI, isRecentPost } from "@/lib/posts";
import { ButtonThumbs } from "@/components/ui/ButtonAccessories";
import HomeNewsRows from "./HomeNewsRows";
import styles from "./HomeNews.module.css";

export default function HomeNews({ copy, language, posts, featuredSlug, archiveThumbs = [] }) {
  return (
    <section className={styles.other} aria-labelledby="home-other-title">
      <div className={`${styles.wrap} ${styles.otherGrid}`}>
        <div className={styles.otherAside}>
          <h2 id="home-other-title" className={styles.otherTitle}>
            {copy.otherTitle}
          </h2>
          <p className={styles.sectionLead}>{copy.otherLead}</p>
        </div>
        <HomeNewsRows
          posts={posts.map((post) => ({ ...post, isNew: isRecentPost(post.date) }))}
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
            archiveHref: NEWS_ARCHIVE_URI[language],
          }}
          // Rendered here (Server Component) and handed to the client list.
          archiveAccessory={archiveThumbs.length >= 2 ? <ButtonThumbs images={archiveThumbs} /> : null}
        />
      </div>
    </section>
  );
}
