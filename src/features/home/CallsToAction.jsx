import Link from "next/link";
import Photo from "@/components/ui/Photo";
import ArrowCircle from "@/components/ui/ArrowCircle";
import styles from "./CallsToAction.module.css";
import AdmissionsCard from "./AdmissionsCard";
import { ADMISSIONS_URI } from "@/lib/i18n/siteLinks";

export default function CallsToAction({ copy, language }) {
  const admissionsHref = ADMISSIONS_URI[language] ?? ADMISSIONS_URI.hr;
  // The section hub: the bento tile above already opens Trening centar.
  // TODO: the English hub once it exists; /en/seafarer-education is a 404.
  const trainingHref = "/edukacija-pomoraca";

  return (
    <section className={styles.ctaSection} aria-label={copy.ctaSectionLabel}>
      <div className={styles.ctaGrid}>
        <AdmissionsCard href={admissionsHref} title={copy.ctaTitle} lead={copy.ctaLead} cta={copy.allAdmissions} />
        <Link href={trainingHref} className={styles.trainingCard} data-home-clip data-delay={0.15}>
          <Photo
            className={styles.trainingPhoto}
            sizes="(max-width: 1080px) 100vw, 50vw"
            tag={copy.trainingPhoto}
            src="/images/trening centar cta PFST.webp"
            tagPosition="top-left"
          />
          <span className={styles.trainingPanel}>
            <span>
              <span className={styles.trainingTitle}>{copy.trainingHeadline}</span>
              <span className={styles.trainingLead}>{copy.trainingLead}</span>
            </span>
            <ArrowCircle tone="light" size="l" />
          </span>
        </Link>
      </div>
    </section>
  );
}
