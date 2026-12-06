import FeaturedGrid from "./FeaturedGrid";
import styles from "./FeaturedNewsGrid.module.css";

/**
 * Homepage featured news, grid version — the alternative to FeaturedNews
 * (the Embla slider); HomePage renders one of the two. Title, then the
 * five columns of "istaknuto" posts across the full width with "load more"
 * (FeaturedGrid). Imageless posts get the flag wall, so unlike the slider
 * it takes every featured post.
 */
export default function FeaturedNewsGrid({ copy, language, posts, pageInfo }) {
  return (
    <section className={styles.section} id={language === "en" ? "news" : "novosti"} aria-labelledby="home-highlights-title">
      <h2 id="home-highlights-title" className={styles.title}>
        {copy.highlightsTitle}
      </h2>

      {posts.length ? <FeaturedGrid posts={posts} pageInfo={pageInfo} language={language} copy={copy.highlightsGrid} /> : <p className={styles.empty}>{copy.noHighlights}</p>}
    </section>
  );
}
