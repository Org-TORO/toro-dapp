"use client";

import { useT } from "@/src/lib/i18n";
import styles from "../explorer.module.css";

export default function PassportSkeleton({ id }: { id?: string }) {
  const { t } = useT();
  const { skeletonBlock } = styles;

  return (
    <div className={styles.shell}>
      <p className="sr-only" role="status">
        {id && <>{id}. </>}
        {t.trace.search.detailLoading}
      </p>
      <div aria-hidden="true">
        <section className={styles.passportCover}>
          <div className={`${styles.wrap} ${styles.passportHero}`}>
            <div className="grid min-w-0 gap-3">
              <span className={`${skeletonBlock} h-[clamp(2.4rem,5vw,4.75rem)] w-4/5`} />
              <span className={`${skeletonBlock} h-5 w-3/5`} />
              <span className={`${skeletonBlock} h-4 w-2/5`} />
            </div>
            <span className={`${styles.passportArt} ${skeletonBlock}`} />
            <div className={styles.passportCode}>
              <div className="grid min-w-0 flex-1 gap-2">
                <span className={`${skeletonBlock} h-4 w-3/4`} />
                {id ? (
                  <span className="font-mono-data truncate text-base sm:text-lg">{id}</span>
                ) : (
                  <span className={`${skeletonBlock} h-6 w-full`} />
                )}
                <span className={`${skeletonBlock} my-2 h-4 w-2/3`} />
              </div>
              <span className={`${styles.passportQr} ${skeletonBlock}`} />
            </div>
          </div>
        </section>

        <div className={`${styles.wrap} ${styles.detailBody} pb-14`}>
          <div className={styles.passportFacts}>
            {Array.from({ length: 4 }, (_, index) => (
              <div className="grid gap-2" key={index}>
                <span className={`${skeletonBlock} h-4 w-1/2`} />
                <span className={`${skeletonBlock} h-5 w-3/4`} />
              </div>
            ))}
          </div>

          <section className={styles.routeOverview}>
            <span className={`${skeletonBlock} h-9 w-36 sm:h-10`} />
            <ol className={styles.routeStops}>
              {Array.from({ length: 5 }, (_, index) => (
                <li key={index}>
                  <div className={styles.skeletonStop}>
                    <span className={`${styles.routePoint} ${skeletonBlock}`} />
                    <div className="grid gap-1">
                      <span className={`${skeletonBlock} h-4 w-20 max-w-full`} />
                      <span className={`${skeletonBlock} h-3 w-16 max-w-full`} />
                    </div>
                  </div>
                </li>
              ))}
            </ol>
          </section>

          <div className="mt-5 grid items-start gap-8 lg:mt-8 lg:grid-cols-[minmax(0,1fr)_minmax(17rem,0.52fr)] lg:gap-10">
            <section>
              <span className={`${skeletonBlock} h-7 w-40`} />
              <ol className={styles.journey}>
                {Array.from({ length: 5 }, (_, index) => (
                  <li key={index} className={styles.journeyEntry}>
                    <span className={`${skeletonBlock} mt-1 h-4 w-5`} />
                    <div className="grid gap-4">
                      <span className={`${skeletonBlock} h-6 w-28`} />
                      <span className={`${skeletonBlock} h-4 w-2/3`} />
                    </div>
                  </li>
                ))}
              </ol>
            </section>
            <div className={`${styles.evidence} grid gap-4`}>
              <span className={`${skeletonBlock} h-7 w-32`} />
              <span className={`${skeletonBlock} h-4 w-4/5`} />
              <span className={`${skeletonBlock} h-4 w-2/3`} />
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
