import Link from "next/link";
import Hero from "@/components/layout/Hero";
import Button from "@/components/ui/Button";
import Photo from "@/components/ui/Photo";
import { formatDate } from "@/lib/format";
import styles from "./HomeHeroVideo.module.css";

const HERO_VIDEO = {
  mp4: "/video/home-hero.mp4",
  webm: null, // TODO: "/video/pfst-hero.webm" — VP9, 30–50% smaller
  mobileMp4: null, // optional: "/video/pfst-hero-mobile.mp4"
  mobileWebm: null, // optional: "/video/pfst-hero-mobile.webm"
  poster: null, // TODO: "/video/pfst-hero-poster.webp" — first frame, shown until it plays
};

export default function HomeHeroVideo({ copy, language, latest }) {
  const heroLabel = "home-hero-title";
  const image = latest?.featuredImage?.node;

  return (
    <Hero size="screen" video={{ ...HERO_VIDEO, labels: { pause: copy.heroVideoPause, play: copy.heroVideoPlay } }} photo={{ tag: "TODO: hero video" }} labelledBy={heroLabel}>
      {latest ? (
        <Link href={latest.uri} className={styles.latest} data-hero-fade>
          <span className={styles.latestThumb}>
            <Photo src={image?.sourceUrl} alt="" sizes="64px" fallback="wall" seed={latest.id} />
          </span>
          <span className={styles.latestText}>
            <time dateTime={latest.date} className={`num ${styles.latestDate}`}>
              {formatDate(latest.date, language)}
            </time>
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
            <Button href="#studiji" variant="white">
              {copy.exploreStudies}
            </Button>
            <Button href={language === "en" ? "/en/studies" : "/nastava/upisi"} variant="glass">
              {copy.admissions}
            </Button>
          </div>
        </div>
      </div>
    </Hero>
  );
}
