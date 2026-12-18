import Link from "next/link";
import Photo from "@/components/ui/Photo";
import Button from "@/components/ui/Button";
import ArrowCircle from "@/components/ui/ArrowCircle";
import styles from "./StudyProgrammes.module.css";

// TODO: add `en` once the English studies page exists (falls back to hr).
const ALL_STUDIES_URI = { hr: "/nastava/studiji" };

// A title this long gets the smaller title size, as in the design.
const LONG_TITLE = 32;

const pad = (n) => String(n).padStart(2, "0");

/**
 * Study programmes as sticky stacking cards (STYLEGUIDE §6 Study card, §8
 * Stacking cards). Each card is sticky 20px below the one before (--i);
 * PageMotion scales and dims a card while the next one slides over it.
 * Server Component: the stack is CSS, the motion lives in PageMotion.
 */
export default function StudyProgrammes({ copy, language }) {
  const programs = copy.studyPrograms;
  const last = programs.length - 1;

  return (
    <section className={styles.studies} id={language === "en" ? "studies" : "studiji"} aria-labelledby="home-studies-title">
      <div className={styles.studiesBox}>
        <div className={styles.wrap}>
          <div className={`${styles.sectionHead} ${styles.studiesHead}`}>
            <h2 id="home-studies-title" className={styles.sectionTitle}>
              {copy.studyTitle}
            </h2>
            <div className={styles.headAside}>
              <p className={styles.sectionLead}>{copy.studyLead}</p>
              <Button href={ALL_STUDIES_URI[language] ?? ALL_STUDIES_URI.hr} variant="white" arrow>
                {copy.allStudies}
              </Button>
            </div>
          </div>

          <ol className={styles.stack} role="list">
            {programs.map((program, index) => (
              <li key={program.href} className={styles.stackItem} style={{ "--i": index }} data-home-study-card>
                <Link href={program.href} className={`${styles.studyCard} ${index === last ? styles.studyCardLast : ""}`}>
                  <span className={styles.studyText}>
                    <span className={styles.studyTop}>
                      <span className={`${styles.studyNumber} num`}>
                        {pad(index + 1)} / {pad(programs.length)}
                      </span>
                      <ArrowCircle tone={index === last ? "white" : "primary"} size="l" />
                    </span>
                    <span className={styles.studyBody}>
                      <h3 className={`${styles.studyTitle} ${program.title.length > LONG_TITLE ? styles.studyTitleLong : ""}`}>
                        {program.title}
                      </h3>
                      <span className={styles.studyDescription}>{program.description}</span>
                    </span>
                  </span>
                  <span className={styles.studyMedia}>
                    <Photo src={program.src} sizes="(max-width: 1080px) 100vw, 55vw" />
                  </span>
                  {index < last && <span className={styles.studyDim} data-home-study-dim aria-hidden="true" />}
                </Link>
              </li>
            ))}
          </ol>
        </div>
      </div>
    </section>
  );
}
