"use client";

import { useState } from "react";
import Image from "next/image";
import Link from "next/link";
import ArrowCircle from "@/components/ui/ArrowCircle";
import Icon from "@/components/ui/Icon";
import styles from "./StudiesAccordion.module.css";

const COPY = {
  hr: { prev: "Prethodni studij", next: "Sljedeći studij", open: "Prikaži studij" },
  en: { prev: "Previous programme", next: "Next programme", open: "Show programme" },
};

const pad = (value) => String(value).padStart(2, "0");

/**
 * Study programmes as a photo accordion (after workvanstudio.com's project
 * list): one programme open — wide photo, number chip, glass card with title,
 * description and link — the others collapsed into narrow strips with their
 * number and name. Desktop: strips side by side, a collapsed one opens on
 * hover or click; phones: strips stacked, tap to open. Prev / next buttons
 * and an "01 / 04" counter step through them.
 */
export default function StudiesAccordion({ programs, language = "hr" }) {
  const [active, setActive] = useState(0);
  const copy = COPY[language] ?? COPY.hr;
  const count = programs.length;
  const step = (delta) => setActive((current) => (current + delta + count) % count);

  return (
    <div className={styles.root}>
      <div className={styles.controls}>
        <button type="button" className={styles.navButton} aria-label={copy.prev} onClick={() => step(-1)}>
          <Icon name="arrow" size={16} className={styles.back} />
        </button>
        <span className={`${styles.counter} num`} aria-live="polite">
          {pad(active + 1)} / {pad(count)}
        </span>
        <button type="button" className={styles.navButton} aria-label={copy.next} onClick={() => step(1)}>
          <Icon name="arrow" size={16} />
        </button>
      </div>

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
                  <span className={`${styles.labelNumber} num`}>{pad(index + 1)}</span>
                  {label}
                </span>
              </button>

              <span className={`${styles.chip} num`} aria-hidden="true">
                {pad(index + 1)}
              </span>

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
    </div>
  );
}
