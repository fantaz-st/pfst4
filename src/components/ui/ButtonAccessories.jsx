import Image from "next/image";
import styles from "./ButtonAccessories.module.css";

/*
 * Smart extras for <Button accessory={…}> (design "Pametni gumbi").
 * Server Components, markup and CSS only: the button's data-button-tone
 * (dark → white extras, light → modra extras) picks the colours, its size
 * the dimensions, and its :hover / :focus-visible drives the motion.
 * Button wraps them in aria-hidden, so anything they say must also go in
 * accessoryLabel.
 *
 * Pairings from the design: primary + ButtonThumbs ("Sve novosti"),
 * secondary + ButtonBadge ("Učitaj još +15", "Svi studiji 4"),
 * soft + ButtonBadge dot ("Natječaji • 3 otvorena"), soft + ButtonFaces
 * ("Konzultacije"), primary + ButtonCodes ("Tečajevi"), white / glass +
 * ButtonBadge ("Upiši se do [ROK]").
 */

/** 2–3 photos ({ src, alt }) that fan out on hover. */
export function ButtonThumbs({ images = [] }) {
  return (
    <span className={styles.thumbs}>
      {images.slice(0, 3).map((image) => (
        <Image key={image.src} src={image.src} alt={image.alt ?? ""} width={46} height={36} sizes="48px" loading="lazy" className={styles.thumb} />
      ))}
    </span>
  );
}

/** A pill ("+15", "do 15. 07. 2027."), optionally with a plava dot; a
 *  single digit ("4") makes a circle. */
export function ButtonBadge({ children, dot = false }) {
  return (
    <span className={styles.badge}>
      {dot && <span className={styles.dot} />}
      {children}
    </span>
  );
}

// Initials from a full name: first letter of the first and the last word,
// skipping titles ("izv. prof. dr. sc.").
function initials(name) {
  const words = String(name)
    .split(/\s+/)
    .filter((word) => word && !word.endsWith("."));
  if (!words.length) return "";
  const first = words[0][0];
  const last = words.length > 1 ? words[words.length - 1][0] : "";
  return `${first}${last}`.toUpperCase();
}

/** Up to `max` initial circles, then "+N" for the rest. */
export function ButtonFaces({ names = [], max = 3 }) {
  const shown = names.slice(0, max);
  const more = names.length - shown.length;
  return (
    <span className={styles.faces}>
      {shown.map((name, index) => (
        <span key={`${name}-${index}`} className={styles.face}>
          {initials(name)}
        </span>
      ))}
      {more > 0 && <span className={`${styles.face} ${styles.faceMore} num`}>{`+${more}`}</span>}
    </span>
  );
}

/** 2–3 course-code chips (D6C, D45, D13A) that lift on hover. */
export function ButtonCodes({ codes = [] }) {
  return (
    <span className={styles.codes}>
      {codes.slice(0, 3).map((code) => (
        <span key={code} className={styles.code}>
          {code}
        </span>
      ))}
    </span>
  );
}
