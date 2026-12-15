import Link from "next/link";
import { NEWS_ARCHIVE_URI, getPostCategories } from "@/lib/posts";
import PostDate from "@/components/ui/PostDate";
import Photo from "@/components/ui/Photo";
import ArrowCircle from "@/components/ui/ArrowCircle";
import styles from "./FeaturedNews.module.css";
import NewsSlider, { NewsSliderControls, NewsSliderViewport } from "./NewsSlider";

export default function FeaturedNews({ copy, language, posts, featuredSlug }) {
  // The card at the end of the slider opens the featured archive (the
  // "Istaknuto" filter on /novosti). The one "Sve novosti" button sits
  // under the other-news list (HomeNewsRows).
  const archive = NEWS_ARCHIVE_URI[language];
  const featuredArchive = featuredSlug ? `${archive}?kategorija=${encodeURIComponent(featuredSlug)}` : archive;

  const head = (controls) => (
    <div className={`${styles.wrap} ${styles.highlightsHead}`}>
      <div className={styles.sectionHeadLeft}>
        <h2 id="home-highlights-title" className={styles.sectionTitle}>
          {copy.highlightsTitle}
        </h2>
      </div>
      {controls && <div className={styles.highlightsActions}>{controls}</div>}
    </div>
  );

  return (
    <section className={styles.highlights} id={language === "en" ? "news" : "novosti"} aria-labelledby="home-highlights-title">
      <div className={styles.highlightsInner}>
        {posts.length ? (
          // Embla slider. The cards below are Server Components passed in as
          // children — only the slider shell (NewsSlider) hydrates.
          <NewsSlider>
            {head(<NewsSliderControls prevLabel={copy.newsPrev} nextLabel={copy.newsNext} className={styles.sliderControls} />)}
            <NewsSliderViewport label={copy.highlightsTitle}>
              {posts.map((post) => (
                <FeaturedCard key={post.id} post={post} language={language} featuredSlug={featuredSlug} fallbackLabel={copy.categoryFallback} />
              ))}
              <Link href={featuredArchive} className={styles.archiveCard}>
                <span className={styles.archiveTitle}>{copy.highlightsTitle}</span>
                <ArrowCircle tone="white" size="l" />
              </Link>
            </NewsSliderViewport>
          </NewsSlider>
        ) : (
          <>
            {head(null)}
            <p className={`${styles.wrap} ${styles.emptyHighlights}`}>{copy.noHighlights}</p>
          </>
        )}
      </div>
    </section>
  );
}

function FeaturedCard({ post, language, featuredSlug, fallbackLabel }) {
  const category = getPostCategories(post, featuredSlug)[0];
  const image = post.featuredImage?.node;

  // Portrait photo (5 tall : 4 wide, set on the wrapper — Photo fills it);
  // category left and date right; the title.
  // Every card is the same width.
  return (
    <Link href={post.uri} className={styles.newsCard}>
      <span className={styles.newsPhoto}>
        <Photo
          src={image?.sourceUrl}
          alt={image?.altText ?? ""}
          sizes="(max-width: 720px) 300px, 420px"
          fallback="wall"
          wallSize="card"
          seed={post.id ?? post.uri}
          zoom
        />
      </span>
      <span className={styles.newsMeta}>
        <span>{category?.name ?? fallbackLabel}</span>
        <PostDate date={post.date} dateGmt={post.dateGmt} language={language} className="num" />
      </span>
      <span className={styles.newsTitle}>{post.title}</span>
    </Link>
  );
}
