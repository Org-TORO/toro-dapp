"use client";

import { useEffect, useRef, useState } from "react";
import { RouteLink as Link } from "../RouteTransition";
import { useT } from "@/src/lib/i18n";
import type { FieldBatchSummary } from "@/src/lib/field-batch";
import BatchLookup from "./BatchLookup";
import styles from "./explorer.module.css";

const BATCH_LIST_FRESH_MS = 20_000;
let cachedBatches: { items: FieldBatchSummary[]; loadedAt: number } | null = null;
let batchesRequest: Promise<FieldBatchSummary[]> | null = null;

function loadFieldBatches() {
  if (!batchesRequest) {
    batchesRequest = fetch("/api/field-batches")
      .then((response) => {
        if (!response.ok) throw new Error(String(response.status));
        return response.json() as Promise<FieldBatchSummary[]>;
      })
      .then((result) => {
        cachedBatches = { items: result, loadedAt: Date.now() };
        return result;
      })
      .finally(() => {
        batchesRequest = null;
      });
  }
  return batchesRequest;
}

export default function ExplorerSearch() {
  const { t } = useT();
  const copy = t.trace.search;
  const [batches, setBatches] = useState<FieldBatchSummary[] | null>(() => cachedBatches?.items ?? null);
  const startedWithSkeleton = useRef(batches === null);
  const [liveFailed, setLiveFailed] = useState(false);
  const [refreshing, setRefreshing] = useState(() => cachedBatches === null);

  useEffect(() => {
    if (cachedBatches && Date.now() - cachedBatches.loadedAt < BATCH_LIST_FRESH_MS) {
      setBatches(cachedBatches.items);
      setLiveFailed(false);
      setRefreshing(false);
      return;
    }

    let active = true;
    setRefreshing(true);
    loadFieldBatches()
      .then((result) => {
        if (!active) return;
        setBatches(result);
        setLiveFailed(false);
      })
      .catch(() => {
        if (!active) return;
        setBatches(cachedBatches?.items ?? []);
        setLiveFailed(true);
      })
      .finally(() => {
        if (active) setRefreshing(false);
      });
    return () => { active = false; };
  }, []);

  return (
    <div className={styles.explorer}>
      <section className={styles.lookup}>
        <div className={styles.wrap}>
          <div className={styles.lookupContent}>
            <h1 className={`font-display ${styles.title}`}>{copy.title}</h1>
            <p>{copy.subtitle}</p>
            <BatchLookup />

            <section
              className={styles.suggestions}
              aria-labelledby="live-batches"
              aria-busy={refreshing}
            >
              <h2 id="live-batches">{copy.liveLabel}</h2>
              {refreshing && <p role="status" className={batches === null ? "sr-only" : undefined}>{copy.liveLoading}</p>}
              {batches === null ? (
                <ul className={styles.suggestionSkeletons} aria-hidden="true">
                  {Array.from({ length: 6 }, (_, index) => (
                    <li key={index}><span className={styles.suggestionSkeleton} /></li>
                  ))}
                </ul>
              ) : batches.length === 0 ? (
                !refreshing && <>
                  <p role="status">{liveFailed ? copy.liveError : copy.liveEmpty}</p>
                  {liveFailed && <a href="/sandbox" className={`${styles.textLink} drift`}>{copy.trySandbox}</a>}
                </>
              ) : (
                <>
                  <ul data-reveal-group={startedWithSkeleton.current ? "" : undefined}>
                    {batches.map(({ batchCode }) => (
                      <li key={batchCode}>
                        <Link href={`/explorer/${encodeURIComponent(batchCode)}`} prefetchOnIntent className="font-mono-data">
                          {batchCode}
                        </Link>
                      </li>
                    ))}
                  </ul>
                  {liveFailed && !refreshing && <p role="status">{copy.liveRefreshError}</p>}
                </>
              )}
            </section>
          </div>
        </div>
      </section>
    </div>
  );
}
