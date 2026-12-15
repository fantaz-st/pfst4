"use client";

import { useState } from "react";
import Image from "next/image";
import Link from "next/link";
import ArrowCircle from "@/components/ui/ArrowCircle";
import styles from "./StudiesAccordion.module.css";

const COPY = {
  hr: { open: "Prikaži studij" },
  en: { open: "Show programme" },
};

/**
 * Study programmes as a photo accordion (after workvanstudio.com's project
 * list): one programme open — wide photo, glass card with title, description
 * and link — the others collapsed into narrow strips with their name.
 * Desktop: strips side by side, a collapsed one opens on hover or click;
 * phones: strips stacked, tap to open. At 720px and below a collapsed strip
 * shows the programme's abbreviation (abbr); the trigger's aria-label keeps
 * the full name, and the open card always shows it.
 */
export default function StudiesAccordion({ programs, language = "hr" }) {
  const [active, setActive] = useState(0);
  const copy = COPY[language] ?? COPY.hr;

  return (
    <div className={styles.accordion}>
      {programs.map((program, index) => {
        const open = index === active;
        const label = program.short ?? program.title;
        return (
          <div
            key={program.href}
            className={styles.panel}
            data-open={open || undefined}
            onPointerEnter={(event) => event.pointerType === "mouse" && setActive(index)}
          >
            <Image src={program.src} alt="" fill sizes="(max-width: 900px) 100vw, 70vw" className={styles.photo} />
            <span className={styles.shade} aria-hidden="true" />

            {/* Collapsed: the strip itself opens the programme. */}
            <button
              type="button"
              className={styles.trigger}
              aria-expanded={open}
              aria-controls={`study-panel-${index}`}
              aria-label={`${copy.open}: ${program.title}`}
              tabIndex={open ? -1 : 0}
              onClick={() => setActive(index)}
            >
              <span className={styles.label} aria-hidden="true">
                <span className={program.abbr ? styles.labelFull : undefined}>{label}</span>
                {program.abbr && <span className={styles.labelAbbr}>{program.abbr}</span>}
              </span>
            </button>

            <Link id={`study-panel-${index}`} href={program.href} className={styles.card} tabIndex={open ? 0 : -1} aria-hidden={!open}>
              <span className={styles.cardText}>
                <span className={styles.cardTitle}>{program.title}</span>
                <span className={styles.cardDescription}>{program.description}</span>
              </span>
              <ArrowCircle tone="white" size="l" className={styles.cardArrow} />
            </Link>
          </div>
        );
      })}
    </div>
  );
}
