import Hero from "@/components/layout/Hero";
import Breadcrumbs from "@/components/layout/Breadcrumbs";
import SplitReveal from "@/components/motion/SplitReveal";
import styles from "./PageHero.module.css";

/**
 * Without a featured image (WordPress "Featured image" on the page) the
 * hero shows the turning signal-flag wall — a valid permanent state. Pass a
 * `placeholder` label to show the TODO photo placeholder instead.
 *
 * Inner-page hero (design/reference/page.html, opcenito.html): breadcrumbs
 * pill at the top; eyebrow + title (chars reveal) bottom-left, an optional
 * lead bottom-right.
 *
 * News posts (`titleSize="post"`): no pill at the top — the crumbs sit
 * plain right above the title, and `meta` (date · author · reading time)
 * goes under it. The title size steps down for long titles (over 90
 * characters), which the faculty writes often.
 *
 * @param {{
 *   language?: string, title: string, eyebrow?: string, lead?: string,
 *   crumbs?: { label: string, uri: string }[], showCrumbs?: boolean,
 *   crumbCurrent?: string,  // last breadcrumb, if not the title (news posts)
 *   image?: { sourceUrl: string, altText?: string } | null,
 *   placeholder?: string, fallback?: "wall", titleSize?: "page" | "post",
 *   meta?: React.ReactNode,  // posts: line under the title
 *   children?: React.ReactNode,
 * }} props
 */
export default function PageHero({
  language = "hr",
  title,
  eyebrow,
  lead,
  crumbs = [],
  showCrumbs = true,
  crumbCurrent,
  image,
  placeholder,
  fallback = "wall",
  titleSize = "page",
  meta,
  children,
}) {
  const isPost = titleSize === "post";
  const sizeClass = isPost && title.length > 90 ? styles.postLong : styles[titleSize];
  const crumbsNode = <Breadcrumbs items={crumbs} current={crumbCurrent ?? title} language={language} plain={isPost} />;
  const photo = image?.sourceUrl ? { src: image.sourceUrl, alt: image.altText ?? "" } : placeholder ? { tag: placeholder } : { fallback };

  return (
    <Hero photo={photo} labelledBy="page-title">
      {showCrumbs && !isPost ? crumbsNode : <span />}
      <div className={styles.row}>
        <div className={styles.heading}>
          {eyebrow && (
            <span className={styles.eyebrow} data-hero-fade>
              <span className={styles.dot} aria-hidden="true" />
              {eyebrow}
            </span>
          )}
          {showCrumbs && isPost && crumbsNode}
          <SplitReveal as="h1" id="page-title" mode="chars" start="top bottom" className={`${styles.title} ${sizeClass}`}>
            {title}
          </SplitReveal>
          {meta && (
            <p className={styles.meta} data-hero-fade>
              {meta}
            </p>
          )}
        </div>
        {lead && (
          <p className={styles.lead} data-hero-fade>
            {lead}
          </p>
        )}
        {children}
      </div>
    </Hero>
  );
}
