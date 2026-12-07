import Link from "next/link";
import Button from "@/components/ui/Button";
import CompassRose from "./CompassRose";
import styles from "./AdmissionsCard.module.css";

export default function AdmissionsCard({ href, label, title, lead, cta }) {
  return (
    <Link href={href} className={styles.card} data-home-clip>
      <CompassRose className={styles.compass} />
      <span className={styles.label}>{label}</span>
      <span className={styles.body}>
        <span className={styles.title}>{title}</span>
        <span className={styles.lead}>{lead}</span>
        <Button as="span" variant="white" size="l" arrow>
          {cta}
        </Button>
      </span>
    </Link>
  );
}
