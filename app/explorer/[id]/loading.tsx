import styles from "../explorer.module.css";

export default function TraceDetailLoading() {
  return (
    <div className={styles.shell} aria-busy="true">
      <p className="sr-only" role="status">Loading trace details</p>
      <section className={styles.passportCover} aria-hidden="true">
        <div className={`${styles.wrap} ${styles.detailSkeletonHero}`}>
          <div className={styles.detailSkeletonText}>
            <span className={`${styles.detailSkeletonBar} ${styles.detailSkeletonTitle}`} />
            <span className={`${styles.detailSkeletonBar} ${styles.detailSkeletonWide}`} />
            <span className={`${styles.detailSkeletonBar} ${styles.detailSkeletonShort}`} />
          </div>
          <span className={styles.detailSkeletonArt} />
          <div className={`${styles.passportCode} ${styles.detailSkeletonCode}`}>
            <div className={styles.detailSkeletonText}>
              <span className={`${styles.detailSkeletonBar} ${styles.detailSkeletonMedium}`} />
              <span className={`${styles.detailSkeletonBar} ${styles.detailSkeletonShort}`} />
            </div>
            <span className={styles.detailSkeletonQr} />
          </div>
        </div>
      </section>

      <div className={`${styles.wrap} pb-14`} aria-hidden="true">
        <div className={`${styles.passportFacts} ${styles.detailSkeletonFacts}`}>
          {Array.from({ length: 4 }, (_, index) => (
            <div key={index} className={styles.detailSkeletonText}>
              <span className={`${styles.detailSkeletonBar} ${styles.detailSkeletonMedium}`} />
              <span className={`${styles.detailSkeletonBar} ${styles.detailSkeletonShort}`} />
            </div>
          ))}
        </div>

        <section className={styles.detailSkeletonRoute}>
          <span className={`${styles.detailSkeletonBar} ${styles.detailSkeletonHeading}`} />
          <div className={styles.detailSkeletonStops}>
            {Array.from({ length: 5 }, (_, index) => (
              <div key={index} className={styles.detailSkeletonStop}>
                <span className={styles.detailSkeletonPoint} />
                <span className={`${styles.detailSkeletonBar} ${styles.detailSkeletonMedium}`} />
              </div>
            ))}
          </div>
        </section>

        <div className={styles.detailSkeletonRecords}>
          <div className={styles.detailSkeletonText}>
            <span className={`${styles.detailSkeletonBar} ${styles.detailSkeletonHeading}`} />
            {Array.from({ length: 5 }, (_, index) => (
              <div key={index} className={styles.detailSkeletonEntry}>
                <span className={styles.detailSkeletonPoint} />
                <div className={styles.detailSkeletonText}>
                  <span className={`${styles.detailSkeletonBar} ${styles.detailSkeletonMedium}`} />
                  <span className={`${styles.detailSkeletonBar} ${styles.detailSkeletonWide}`} />
                </div>
              </div>
            ))}
          </div>
          <div className={`${styles.detailSkeletonText} ${styles.detailSkeletonSidebar}`}>
            <span className={`${styles.detailSkeletonBar} ${styles.detailSkeletonHeading}`} />
            {Array.from({ length: 5 }, (_, index) => (
              <span key={index} className={`${styles.detailSkeletonBar} ${styles.detailSkeletonWide}`} />
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
