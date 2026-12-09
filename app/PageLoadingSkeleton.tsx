import styles from "./page-loading.module.css";

type PageVariant = "landing" | "contact" | "graph" | "explorer";

const graphNodes = [
  { left: "12%", top: "28%" },
  { left: "25%", top: "64%" },
  { left: "39%", top: "36%" },
  { left: "53%", top: "74%" },
  { left: "67%", top: "25%" },
  { left: "82%", top: "54%" },
  { left: "31%", top: "18%" },
  { left: "72%", top: "82%" },
];

export default function PageLoadingSkeleton({ variant }: { variant: PageVariant }) {
  return (
    <div className={`${styles.page} ${styles[variant]}`} aria-busy="true">
      <p className="sr-only" role="status">Loading page</p>
      <div className={styles.wrap} aria-hidden="true">
        {variant === "landing" && (
          <>
            <section className={styles.landingHero}>
              <div className={styles.heroTitleGroup}>
                <span className={`${styles.bar} ${styles.heroTitle}`} />
                <span className={`${styles.bar} ${styles.heroTitle} ${styles.heroTitleShort}`} />
              </div>
              <div className={styles.heroFooter}>
                <div className={styles.copy}>
                  <span className={`${styles.bar} ${styles.line}`} />
                  <span className={`${styles.bar} ${styles.line}`} />
                  <div className={styles.heroMeta}>
                    <span className={styles.metaTag} />
                    <span className={`${styles.bar} ${styles.metaLine}`} />
                  </div>
                </div>
                <span className={styles.action} />
              </div>
            </section>
            <section className={styles.landingChapter}>
              <div className={styles.chapterCopy}>
                <span className={`${styles.bar} ${styles.eyebrow}`} />
                <span className={`${styles.bar} ${styles.chapterTitle}`} />
                <span className={`${styles.bar} ${styles.chapterTitle} ${styles.titleShort}`} />
                <span className={`${styles.bar} ${styles.line}`} />
                <span className={`${styles.bar} ${styles.lineShort}`} />
              </div>
              <div className={styles.manifestPanel}>
                <div className={styles.manifestHeader}>
                  <span className={`${styles.bar} ${styles.sectionTitle}`} />
                  <span className={`${styles.bar} ${styles.metaLine}`} />
                </div>
                <div className={styles.manifestFacts}>
                  {Array.from({ length: 8 }, (_, index) => (
                    <div key={index} className={styles.fact}>
                      <span className={`${styles.bar} ${styles.factLabel}`} />
                      <span className={`${styles.bar} ${styles.factValue}`} />
                    </div>
                  ))}
                </div>
                <span className={`${styles.bar} ${styles.signature}`} />
              </div>
            </section>
            <section className={styles.landingChapter}>
              <div className={styles.chapterCopy}>
                <span className={`${styles.bar} ${styles.eyebrow}`} />
                <span className={`${styles.bar} ${styles.chapterTitle}`} />
                <span className={`${styles.bar} ${styles.line}`} />
                <span className={`${styles.bar} ${styles.lineShort}`} />
                <span className={styles.action} />
              </div>
              <div className={styles.tracePreview}>
                <span className={styles.traceCan} />
                <span className={styles.qrCode} />
              </div>
            </section>
          </>
        )}

        {variant === "contact" && (
          <section className={styles.contactLayout}>
            <div className={styles.copy}>
              <span className={`${styles.bar} ${styles.eyebrow}`} />
              <span className={`${styles.bar} ${styles.title}`} />
              <span className={`${styles.bar} ${styles.titleShort}`} />
              <span className={`${styles.bar} ${styles.line}`} />
              <span className={`${styles.bar} ${styles.lineShort}`} />
              <span className={`${styles.bar} ${styles.email}`} />
            </div>
            <div className={styles.contactForm}>
              <div className={styles.fieldRow}>
                <span className={styles.field} />
                <span className={styles.field} />
              </div>
              <span className={styles.field} />
              <span className={`${styles.field} ${styles.messageField}`} />
              <span className={styles.action} />
            </div>
          </section>
        )}

        {variant === "graph" && (
          <>
            <section className={styles.graphHeader}>
              <div className={styles.copy}>
                <span className={`${styles.bar} ${styles.eyebrow}`} />
                <span className={`${styles.bar} ${styles.title}`} />
              </div>
              <span className={styles.toggle} />
            </section>
            <section className={styles.graphSimulator}>
              <div className={styles.simulatorToolbar}>
                <span className={`${styles.bar} ${styles.toolbarLine}`} />
                <span className={`${styles.bar} ${styles.toolbarAction}`} />
              </div>
              <div className={styles.graphPlot}>
                {graphNodes.map((node, index) => (
                  <span key={index} className={styles.graphNode} style={node} />
                ))}
              </div>
              <div className={styles.graphInspector}>
                <span className={`${styles.bar} ${styles.inspectorHeading}`} />
                <span className={`${styles.bar} ${styles.line}`} />
                <span className={`${styles.bar} ${styles.lineShort}`} />
                <span className={`${styles.bar} ${styles.line}`} />
              </div>
            </section>
            <section className={styles.graphPaper}>
              <span className={`${styles.bar} ${styles.sectionTitle}`} />
              {Array.from({ length: 5 }, (_, index) => (
                <div key={index} className={styles.paperRow}>
                  <span className={`${styles.bar} ${styles.line}`} />
                  <span className={`${styles.bar} ${styles.lineShort}`} />
                </div>
              ))}
            </section>
          </>
        )}

        {variant === "explorer" && (
          <section className={styles.explorer}>
            <div className={styles.explorerHero}>
              <div className={styles.copy}>
                <span className={`${styles.bar} ${styles.title}`} />
                <span className={`${styles.bar} ${styles.line}`} />
              </div>
              <div className={styles.lookupForm}>
                <span className={`${styles.bar} ${styles.fieldLabel}`} />
                <div className={styles.searchBox}>
                  <span className={`${styles.bar} ${styles.searchInput}`} />
                  <span className={styles.action} />
                </div>
              </div>
            </div>
            <div className={styles.batchList}>
              <span className={`${styles.bar} ${styles.sectionTitle}`} />
              <div className={styles.suggestionChips}>
                {Array.from({ length: 5 }, (_, index) => (
                  <span key={index} className={styles.suggestionChip} />
                ))}
              </div>
            </div>
          </section>
        )}
      </div>
    </div>
  );
}
