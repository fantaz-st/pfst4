import { preload } from "react-dom";
import Photo from "@/components/ui/Photo";
import HeroVideo from "./HeroVideo";
import styles from "./Hero.module.css";

/**
 * The rounded hero box every page starts with (STYLEGUIDE §4/§7): inset
 * 12px, r28, photo + the one allowed scrim, white text. `solid` omits the
 * photo and scrim for templates such as the single-post hero. The shared
 * header's nav sits over its top; page motion watches the hero and its media.
 *
 * size: "home" (880px) · "screen" (the viewport below the utility row,
 *   home video hero) · "page" (520px, inner pages)
 * photo: props for <Photo> (src/alt, or `tag` for a placeholder)
 * video: { mp4, webm?, mobileMp4?, mobileWebm?, poster?, labels } — a
 *   muted background loop instead of the photo: same scrim, intro scale
 *   and scroll parallax. The browser takes the first source it can play
 *   (portrait phone files first, WebM before MP4). HeroVideo plays and
 *   pauses it and adds the pause button.
 * solid: render the hero without a photo or scrim
 * fit: height follows the content instead of the fixed size (home hero)
 * Children fill the box below the nav: first child at the top, last at the
 * bottom (components/layout/PageHero).
 */
// Phone files are portrait crops: only for portrait phones.
const PHONE = "(max-width: 720px) and (orientation: portrait)";
const VIDEO_LABELS = { pause: "Zaustavi video", play: "Pokreni video" };

export default function Hero({ size = "page", photo, video, solid = false, fit = false, labelledBy, children }) {
  const hasVideo = Boolean(video?.mp4 || video?.webm);
  // The poster is the hero's first paint (and LCP): fetch it early.
  if (hasVideo && video.poster) preload(video.poster, { as: "image", fetchPriority: "high" });

  return (
    <section className={styles.hero} aria-labelledby={labelledBy}>
      <div
        className={`${styles.box} ${styles[size]}${fit ? ` ${styles.fit}` : ""}`}
        data-hero
        data-home-hero={size === "home" || size === "screen" ? "true" : undefined}
      >
        {!solid && (
          <>
            <div className={styles.media} data-hero-media>
              {hasVideo ? (
                <video className={styles.video} poster={video.poster} muted loop playsInline preload="metadata" aria-hidden="true" data-hero-video>
                  {video.mobileWebm && <source src={video.mobileWebm} type="video/webm" media={PHONE} />}
                  {video.mobileMp4 && <source src={video.mobileMp4} type="video/mp4" media={PHONE} />}
                  {video.webm && <source src={video.webm} type="video/webm" />}
                  {video.mp4 && <source src={video.mp4} type="video/mp4" />}
                </video>
              ) : (
                <Photo sizes="100vw" priority tagPosition="right" {...photo} />
              )}
            </div>
            <div className={styles.scrim} aria-hidden="true" />
          </>
        )}
        <div className={styles.content}>{children}</div>
        {hasVideo && <HeroVideo labels={video.labels ?? VIDEO_LABELS} />}
      </div>
    </section>
  );
}
