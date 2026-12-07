"use client";

import { useState } from "react";
import Button from "@/components/ui/Button";
import { getChromeCopy } from "@/lib/i18n/chromeCopy";
import styles from "./PageTools.module.css";

// Print and share (design/reference/page.html). Share uses the system share
// sheet where there is one, otherwise copies the link.
// layout="post" (news posts): a column of two icon buttons beside the
// article on desktop; at 1080px and below one labelled "Podijeli" button
// (`label`) and no print.
export default function PageTools({ title, language = "hr", layout, label }) {
  const copy = getChromeCopy(language);
  const [copied, setCopied] = useState(false);

  async function share() {
    const url = window.location.href;
    if (navigator.share) {
      try {
        await navigator.share({ title, url });
      } catch {
        // dismissed
      }
      return;
    }
    try {
      await navigator.clipboard.writeText(url);
      setCopied(true);
      setTimeout(() => setCopied(false), 2500);
    } catch {
      // clipboard blocked: nothing sensible to fall back to
    }
  }

  return (
    <span className={`${styles.tools} ${layout === "post" ? styles.post : ""}`}>
      <Button variant="secondary" size="s" icon="print" className={styles.print} aria-label={copy.printPage} onClick={() => window.print()} />
      <Button variant="secondary" size="s" icon="share" className={styles.share} aria-label={copy.sharePage} onClick={share}>
        {label && (
          <span className={styles.label} aria-hidden="true">
            {label}
          </span>
        )}
      </Button>
      <span className={styles.status} role="status">
        {copied ? copy.linkCopied : ""}
      </span>
    </span>
  );
}
