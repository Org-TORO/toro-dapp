"use client";

import { useT } from "@/src/lib/i18n";
import styles from "./contact.module.css";

export default function ContactLoading() {
  const { locale } = useT();

  return (
    <section className={styles.contact} aria-busy="true">
      <p className="sr-only" role="status">{locale === "vi" ? "Đang tải trang liên hệ" : "Loading contact page"}</p>
      <div className={styles.seascape} aria-hidden="true" />
      <div className={`${styles.wrap} ${styles.layout}`} aria-hidden="true">
        <div className={styles.skeletonCopy}>
          <span className={styles.skeletonTitle} />
          <span className={styles.skeletonTitle} />
          <span />
          <span />
          <span />
        </div>
        <div className={styles.panel}>
          <span className={styles.skeletonHeading} />
          <div className={styles.fieldRow}>
            <span className={styles.skeletonField} />
            <span className={styles.skeletonField} />
          </div>
          <span className={styles.skeletonField} />
          <span className={`${styles.skeletonField} ${styles.skeletonMessage}`} />
          <span className={styles.skeletonAction} />
        </div>
      </div>
    </section>
  );
}
