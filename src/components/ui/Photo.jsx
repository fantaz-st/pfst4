import Image from "next/image";
import PhotoTag from "./PhotoTag";
import FlagPlaceholder from "./FlagPlaceholder";
import FlagWall from "./FlagWall";
import styles from "./Photo.module.css";

const RATIOS = { "4/3": "r4x3", "5/4": "r5x4", "1/1": "r1x1", "16/9": "r16x9" };
const RADII = new Set(["panel", "card", "feature", "block"]);

/**
 * Image wrapper (STYLEGUIDE §7): next/image (AVIF/WebP, `sizes` required)
 * on a --color-deep box that shows while the image loads.
 *
 * Without `src` it renders the design's placeholder — contour texture on
 * --color-deep (tone="dark") or a plava tint (tone="light") — plus a
 * PhotoTag saying which photo belongs there. The tag disappears as soon as
 * a real `src` is set. Placeholders are TODOs: never ship one.
 *
 * fallback="flags" is the exception, for content that may legitimately
 * have no image (news without a featured image): the animated signal-flag
 * field (FlagPlaceholder) in the same tone, no tag. fallback="wall" is the
 * big turning flag wall (FlagWall): hero-sized tiles without a `ratio`
 * (heroes, post covers), card-sized ones with a `ratio` (news cards).
 * `seed` keeps each post's wall the same on every visit.
 *
 * @param {{
 *   src?: string, alt?: string, sizes: string,
 *   ratio?: "4/3" | "5/4" | "1/1" | "16/9",  // omit to fill the parent
 *   radius?: "panel" | "card" | "feature" | "block",
 *   tone?: "dark" | "light",
 *   tag?: string, tagPosition?: "top-left" | "bottom-left" | "right",
 *   hideTagOnMobile?: boolean,
 *   fallback?: "flags" | "wall",  // no src: animated flags instead of the TODO placeholder
 *   seed?: string | number,  // fallback="wall": which arrangement
 *   wallSize?: "hero" | "card",  // fallback="wall": tile size; default card with a ratio, hero without
 *   zoom?: boolean,      // scale 1.06 when an ancestor link is hovered
 *   priority?: boolean,
 *   className?: string,
 * }} props
 */
export default function Photo({ src, alt = "", sizes, ratio, radius, tone = "dark", tag, tagPosition, hideTagOnMobile = false, fallback, seed, wallSize, zoom = false, priority = false, className }) {
  const flags = !src && fallback === "flags";
  const wall = !src && fallback === "wall";
  const classes = [
    styles.photo,
    ratio ? styles[RATIOS[ratio]] : styles.fill,
    RADII.has(radius) ? styles[radius] : null,
    !src && !flags && !wall ? styles[tone === "light" ? "placeholderLight" : "placeholder"] : null,
    zoom ? styles.zoom : null,
    className,
  ]
    .filter(Boolean)
    .join(" ");

  return (
    <span className={classes}>
      {src ? (
        <Image src={src} alt={alt} fill sizes={sizes} priority={priority} className={styles.media} />
      ) : wall ? (
        <FlagWall seed={seed} size={wallSize ?? (ratio ? "card" : "hero")} className={styles.media} />
      ) : flags ? (
        <FlagPlaceholder tone={tone} className={styles.media} />
      ) : (
        <>
          <span className={styles.media} aria-hidden="true" />
          {tag && (
            <PhotoTag position={tagPosition} hideOnMobile={hideTagOnMobile}>
              {tag}
            </PhotoTag>
          )}
        </>
      )}
    </span>
  );
}
