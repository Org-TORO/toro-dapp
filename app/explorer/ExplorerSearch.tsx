"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { useT } from "@/src/lib/i18n";
import type { FieldBatchSummary } from "@/src/lib/field-batch";
import BatchLookup from "./BatchLookup";
import styles from "./explorer.module.css";

export default function ExplorerSearch() {
  const { t } = useT();
  const copy = t.trace.search;
  const [batches, setBatches] = useState<FieldBatchSummary[] | null>(null);
  const [liveFailed, setLiveFailed] = useState(false);

  useEffect(() => {
    const controller = new AbortController();
    fetch("/api/field-batches", { signal: controller.signal })
      .then((response) => {
        if (!response.ok) throw new Error(String(response.status));
        return response.json() as Promise<FieldBatchSummary[]>;
      })
      .then(setBatches)
      .catch(() => {
        if (controller.signal.aborted) return;
        setLiveFailed(true);
        setBatches([]);
      });
    return () => controller.abort();
  }, []);

  return (
    <div className={styles.explorer}>
      <section className={styles.lookup}>
        <div className={styles.wrap}>
          <div className={styles.lookupContent}>
            <h1 className={`font-display ${styles.title}`}>{copy.title}</h1>
            <p>{copy.subtitle}</p>
            <BatchLookup />

            <section className={styles.suggestions} aria-labelledby="live-batches">
              <h2 id="live-batches">{copy.liveLabel}</h2>
              {batches === null || batches.length === 0 ? (
                <>
                  <p role="status">
                    {batches === null ? copy.liveLoading : liveFailed ? copy.liveError : copy.liveEmpty}
                  </p>
                  {batches !== null && <a href="/sandbox" className={styles.textLink}>{copy.trySandbox}</a>}
                </>
              ) : (
                <ul>
                  {batches.map(({ batchCode }) => (
                    <li key={batchCode}>
                      <Link href={`/explorer/${encodeURIComponent(batchCode)}`} prefetch={false} className="font-mono-data">
                        {batchCode}
                      </Link>
                    </li>
                  ))}
                </ul>
              )}
            </section>
          </div>
        </div>
      </section>
    </div>
  );
}
