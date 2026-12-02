import StudiesAccordion from "./StudiesAccordion";
import styles from "./StudyProgrammes.module.css";

export default function StudyProgrammes({ copy, language }) {
  return (
    <section className={styles.studies} id="studiji" aria-labelledby="home-studies-title">
      <div className={styles.studiesBox}>
        <div className={styles.wrap}>
          <div className={`${styles.sectionHead} ${styles.studiesHead}`}>
            <div className={styles.sectionHeadLeft}>
              {/* <span className={`${styles.eyebrow} ${styles.eyebrowDark}`}>
                <span />
                {copy.studyEyebrow}
              </span> */}
              <h2 id="home-studies-title" className={styles.sectionTitle}>
                {copy.studyTitle}
              </h2>
            </div>
            <p className={styles.sectionLead}>{copy.studyLead}</p>
          </div>

          <StudiesAccordion programs={copy.studyPrograms} language={language} />
        </div>
      </div>
    </section>
  );
}
