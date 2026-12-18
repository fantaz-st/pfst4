import Link from "next/link";
import Hero from "@/components/layout/Hero";
import Button from "@/components/ui/Button";
import { ADMISSIONS_URI } from "@/lib/i18n/siteLinks";
import Photo from "@/components/ui/Photo";
import PostDate from "@/components/ui/PostDate";
import styles from "./HomeHeroVideo.module.css";

/**
 * Home hero, full-screen video version (design: "PFST Home Page Redesign",
 * Main board): the video fills the rounded hero box under the shared
 * header; the latest featured post sits as a glass card top right; the
 * title bottom left, the lead and buttons bottom right.
 *
 * Motion is PageMotion's home hero: the video scales in, the title splits
 * in, the rest fades up; on scroll the box shrinks to 0.93 with rounder
 * corners, the video drifts and the content lifts away.
 *
 * Video files: public/video, or a video host (absolute URLs work too).
 * Until mp4 is set, the hero shows the TODO placeholder. The browser picks
 * the first source it can play: phone files first on ≤720px, WebM (smaller)
 * before MP4. Keep the desktop file under ~4 MB.
 */
// IAMU AGA 26 aftermovie cut (16 s, no sound). Desktop 1920×1080;
// phones get a 720×1280 portrait crop, which is what they would show of
// the wide video anyway, at a third of the size.
// Graded for the white title and lead: the highlights are compressed
// (ffmpeg curves=master='0/0 0.35/0.31 1/0.58', two-pass at the original
// bitrates), so with --scrim-hero on top the text stays ≥4.5:1 on every
// frame. A replacement video needs the same grade, or the text fails
// contrast on bright frames (pale concrete, sky).
const HERO_VIDEO = {
  mp4: "/video/pfst-hero.mp4", // H.264, works everywhere (3.5 MB)
  webm: "/video/pfst-hero.webm", // VP9, tried first (3.2 MB)
  mobileMp4: "/video/pfst-hero-mobile.mp4", // 1.7 MB
  mobileWebm: "/video/pfst-hero-mobile.webm", // 1.2 MB
  poster: "/video/pfst-hero-poster.webp", // first frame (campus aerial), 137 KB
};

export default function HomeHeroVideo({ copy, language, latest }) {
  const heroLabel = "home-hero-title";
  const image = latest?.featuredImage?.node;

  return (
    <Hero
      size="screen"
      video={{ ...HERO_VIDEO, labels: { pause: copy.heroVideoPause, play: copy.heroVideoPlay } }}
      photo={{ tag: "TODO: hero video" }}
      labelledBy={heroLabel}
    >
      {latest ? (
        <Link href={latest.uri} className={styles.latest} data-hero-fade>
          <span className={styles.latestThumb}>
            <Photo src={image?.sourceUrl} alt="" sizes="64px" fallback="wall" seed={latest.id} />
          </span>
          <span className={styles.latestText}>
            <PostDate date={latest.date} dateGmt={latest.dateGmt} language={language} className={`num ${styles.latestDate}`} />
            <span className={styles.latestTitle}>{latest.title}</span>
          </span>
        </Link>
      ) : (
        <span />
      )}

      <div className={styles.bottom} data-home-hero-content>
        <h1 id={heroLabel} className={styles.title} data-split="chars">
          {copy.heroTitle}
        </h1>
        <div className={styles.side}>
          <p className={styles.lead} data-hero-fade>
            {copy.heroLead}
          </p>
          <div className={styles.actions} data-hero-fade>
            <Button href="#studiji" variant="white" size="l" arrow>
              {copy.exploreStudies}
            </Button>
            <Button href={ADMISSIONS_URI[language] ?? ADMISSIONS_URI.hr} variant="glass" size="l">
              {copy.allAdmissions}
            </Button>
          </div>
        </div>
      </div>
    </Hero>
  );
}
