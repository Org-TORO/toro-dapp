"use client";

import { useState } from "react";
import { RouteLink as Link } from "../../RouteTransition";
import {
  ArrowDown, ArrowUpRight, Check, CircleCheck, Copy, Shield, TestTube,
} from "lucide-react";
import { FIELD_PROGRAM_ID, PROGRAM_ID, solscanAccountUrl, solscanTxUrl as explorerUrl } from "@/src/lib/toro";
import type { ProductLot, TraceStage } from "@/src/lib/trace";
import { useT } from "@/src/lib/i18n";
import type { Locale } from "@/src/lib/i18n";
import { localizeTraceValue } from "@/src/locales/trace";
import BatchLookup from "../BatchLookup";
import styles from "../explorer.module.css";

function readDetail(traces: TraceStage[], stage: number, key: string): string {
  const t = traces.find((x) => x.stage === stage);
  const v = t?.details?.[key];
  return typeof v === "string" || typeof v === "number" ? String(v) : "…";
}

function fmtDate(ts: number, locale: Locale): string {
  if (!ts) return "…";
  const d = new Date(ts * 1000);
  return d.toLocaleDateString(locale === "vi" ? "vi-VN" : "en-US", { timeZone: "Asia/Ho_Chi_Minh" });
}

function fmtDateTime(ts: number, locale: Locale): string {
  return new Date(ts * 1000).toLocaleString(locale === "vi" ? "vi-VN" : "en-US", {
    timeZone: "Asia/Ho_Chi_Minh",
    dateStyle: "medium",
    timeStyle: "short",
  });
}

// The sandbox reserves on-chain organization IDs at and above this offset.
const SANDBOX_ORG_OFFSET = BigInt(1_000_000_000);

const shortSig = (s: string, a = 6, b = 6) =>
  s.length > a + b + 1 ? `${s.slice(0, a)}…${s.slice(-b)}` : s;
const shortKey = (s: string) => shortSig(s, 6, 6);
const withUnit = (v: string, unit: string) => (v === "…" ? v : v + unit);

export default function TraceDetailClient({ id, product, qrUrl, lookupFailed, checking, onRetry }: {
  id: string;
  product: ProductLot | null;
  qrUrl: string;
  lookupFailed?: boolean;
  checking?: boolean;
  onRetry?: () => void;
}) {
  const { t, locale } = useT();
  const td = t.trace.detail;
  const getDetail = (traces: TraceStage[], stage: number, key: string) =>
    localizeTraceValue(locale, key, readDetail(traces, stage, key));
  const [copied, setCopied] = useState(false);
  const [activeBatchIdx, setActiveBatchIdx] = useState(0);

  async function copyLink() {
    try {
      await navigator.clipboard.writeText(window.location.href);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch {
      // clipboard unavailable
    }
  }

  if (lookupFailed) {
    return (
      <div className={styles.shell}>
        <section className={`${styles.wrap} ${styles.detailBody} pb-10 pt-24 sm:pt-28 lg:pt-32`} data-reveal>
          <h1 className={`font-display ${styles.title}`}>{t.trace.search.lookupUnavailable}</h1>
          <p className="mt-4 text-slate-300">{t.trace.search.lookupRetry}</p>
          <BatchLookup initialCode={id} onRetry={onRetry} />
          {checking && <p className="mt-3 text-sm text-slate-300" role="status">{t.trace.search.lookupLoading}</p>}
        </section>
      </div>
    );
  }

  if (!product) {
    const uv = td.unverified;
    return (
      <div className={styles.shell}>
        <div className={`${styles.wrap} ${styles.detailBody} grid gap-8 pb-10 pt-24 sm:pb-14 sm:pt-28 lg:grid-cols-[minmax(0,1fr)_minmax(0,0.72fr)] lg:gap-16 lg:pb-20 lg:pt-32`} data-reveal-group>
          <section className="min-w-0">
            <h1 className={`font-display ${styles.title}`}>{uv.title}</h1>
            <p className="mt-4 max-w-prose text-base leading-relaxed text-slate-300 wrap-anywhere">{uv.body(id)}</p>
            <dl className="mt-7 space-y-4 border-y border-white/15 py-5">
              <div>
                <dt className="text-sm text-slate-300">{uv.scannedCode}</dt>
                <dd className="mt-1 font-mono-data text-lg wrap-anywhere">{id}</dd>
              </div>
              <div>
                <dt className="text-sm text-slate-300">{uv.statusLabel}</dt>
                <dd className="mt-1 font-medium text-red-300">{uv.noRecord}</dd>
              </div>
            </dl>
            <BatchLookup initialCode={id} onRetry={onRetry} />
            {checking && <p className="mt-3 text-sm text-slate-300" role="status">{t.trace.search.lookupLoading}</p>}
          </section>
          <section className={`${styles.evidence} self-start`}>
            <h2 className="font-display text-2xl">{uv.cautionTitle}</h2>
            <ol className="mt-4 list-decimal space-y-3 pl-5 text-sm leading-relaxed text-slate-200 marker:text-gold">
              {uv.steps.map((step) => <li key={step} className="pl-1">{step}</li>)}
            </ol>
            <p className="mt-5 text-sm leading-relaxed text-slate-300">{uv.disclaimer}</p>
            <Link href="/explorer" className="mt-3 inline-flex min-h-11 items-center gap-2 text-sm font-semibold text-gold hover:underline">
              {uv.backToExplorer}
              <ArrowUpRight size={15} aria-hidden="true" />
            </Link>
          </section>
        </div>
      </div>
    );
  }

  const fieldBatch = product.fieldBatch;
  const tf = td.field;
  const orgId = fieldBatch?.orgId ? BigInt(fieldBatch.orgId) : null;
  const organization = orgId !== null && orgId >= SANDBOX_ORG_OFFSET
    ? tf.sandboxOrg(String(orgId - SANDBOX_ORG_OFFSET))
    : fieldBatch?.orgId ?? ".";

  const batch = product.batches[Math.min(activeBatchIdx, product.batches.length - 1)];
  const batchTrace = batch?.trace || [];
  const lotTrace = product.lotTraces || [];

  const custody = td.custodyLabels.map((label, i) => ({
    label,
    trace: (i < 3 ? batchTrace : lotTrace).find((x) => x.stage === i + 1),
  }));
  const recorder = custody.map((c) => c.trace?.recorder).find(Boolean);

  const kpi = [
    {
      title: fieldBatch ? td.labels.catchDate : td.labels.packagingDate,
      value: fieldBatch ? getDetail(batchTrace, 1, "Catch Date") : fmtDate(product.packagingDate, locale),
    },
    {
      title: td.kpi.productType,
      value: fieldBatch ? (fieldBatch.batchType === "frozen" ? tf.productFrozen : tf.productFresh) : td.kpi.cannedTuna,
    },
    { title: td.kpi.species, value: getDetail(batchTrace, 1, "Fish Species") },
    { title: td.kpi.region, value: getDetail(batchTrace, 1, "Region") },
  ];

  const certs = [
    { key: "HACCP Certified", label: td.certLabels[0], icon: CircleCheck },
    { key: "FDA Approved", label: td.certLabels[1], icon: Shield },
    { key: "Lab Test Passed", label: td.certLabels[2], icon: TestTube },
  ].filter((c) => (batchTrace[0]?.details?.[c.key] as string)?.includes("✓"));

  const species = kpi[2].value;
  const title = species === "."
    ? (fieldBatch ? t.trace.search.rawCatch : td.kpi.cannedTuna)
    : species;

  return (
    <div className={styles.shell}>
      <section className={styles.passportCover}>
        <div className={`${styles.wrap} ${styles.passportHero}`} data-reveal-group>
          <div className="min-w-0">
            <h1 className={`font-display ${styles.title}`}>{title}</h1>
            <p className={styles.passportType}>{(fieldBatch ? tf.heroTitle : td.heroTitle).join(" ")}</p>
            <p className={styles.passportStatus}>
              <Check size={16} className="shrink-0" aria-hidden="true" />
              {fieldBatch ? tf.verified : td.verified}
            </p>
          </div>

          <img
            src={!fieldBatch && product.lotCode === "TORO-01" ? "/toro-01-can.webp" : "/toro-tuna-art.webp"}
            className={styles.passportArt}
            alt=""
          />

          <div className={styles.passportCode}>
            <div className="min-w-0 flex-1">
              <p className="text-sm text-slate-300">{td.traceCode}</p>
              <p className="mt-1 font-mono-data text-base wrap-anywhere sm:text-lg">{product.lotCode}</p>
              <button
                type="button"
                onClick={copyLink}
                className="mt-1 inline-flex min-h-11 items-center gap-2 text-sm font-semibold text-gold hover:underline"
              >
                {copied ? <CircleCheck size={15} aria-hidden="true" /> : <Copy size={15} aria-hidden="true" />}
                <span aria-live="polite">{copied ? td.copiedLink : td.copyLink}</span>
              </button>
            </div>
            {qrUrl && (
              <img src={qrUrl} alt={`QR: ${product.lotCode}`} width={96} height={96} className={styles.passportQr} />
            )}
          </div>
        </div>
      </section>

      <div className={`${styles.wrap} ${styles.detailBody} pb-14`}>
        <dl className={styles.passportFacts} data-reveal-group>
          {kpi.map((item) => (
            <div key={item.title} className="min-w-0">
              <dt>{item.title}</dt>
              <dd>
                {item.value === "." ? td.notRecorded : item.value}
              </dd>
            </div>
          ))}
        </dl>
        <section className={styles.routeOverview} aria-labelledby="trace-journey">
            <div className={styles.routeHeading} data-reveal>
            <h2 id="trace-journey" className="font-display text-3xl sm:text-4xl">{td.journeyTitle}</h2>
            <a href={fieldBatch ? "#trace-cosign" : "#trace-custody"} className={`${styles.textLink} drift`}>
              {fieldBatch ? tf.cosignSubtitle : td.custodyTitle}<ArrowDown size={14} className="ml-1.5" aria-hidden="true" />
            </a>
          </div>
          {product.batches.length > 1 && (
            <div className="mt-3">
              <div className="flex flex-wrap gap-2">
                {product.batches.map((b, i) => (
                  <button
                    key={b.batchId}
                    type="button"
                    aria-pressed={i === activeBatchIdx}
                    onClick={() => setActiveBatchIdx(i)}
                    className={`min-h-11 max-w-full wrap-anywhere rounded-sm border px-3.5 py-1.5 text-sm font-semibold ${
                      i === activeBatchIdx
                        ? "border-gold bg-gold text-deep"
                        : "border-white/20 text-slate-200 hover:border-sky-300"
                    }`}
                  >
                    {b.batchId}
                  </button>
                ))}
              </div>
              <p className="mt-2 text-sm text-slate-300">
                {td.batchHint(product.batches.length)}
              </p>
            </div>
          )}
          <ol className={styles.routeStops} role="list" data-reveal-group>
            {td.stages.map((stage, index) => {
              const trace = custody[index].trace;
              return (
                <li key={stage.title} data-recorded={Boolean(trace)}>
                  <a href={`#trace-stage-${index + 1}`}>
                    <span className={styles.routePoint} aria-hidden="true">
                      {trace && <Check size={13} strokeWidth={2.5} />}
                    </span>
                    <span>
                      <strong>{stage.title}</strong>
                      <small>
                        {trace ? td.recorded : td.notRecorded}
                        {trace?.timestamp ? ` ${fmtDate(trace.timestamp, locale)}` : ""}
                      </small>
                    </span>
                  </a>
                </li>
              );
            })}
          </ol>
        </section>

        <div className="mt-5 grid items-start gap-8 lg:mt-8 lg:grid-cols-[minmax(0,1fr)_minmax(17rem,0.52fr)] lg:gap-10">
          <section className="min-w-0" aria-labelledby="trace-stage-records">
              <h2 id="trace-stage-records" className="font-display text-2xl" data-reveal>{td.stageRecords}</h2>
            <ol className={styles.journey} role="list" data-reveal-group>
              {td.stages.map((stage, index) => {
                const stageNumber = index + 1;
                const trace = custody[index].trace;
                return (
                  <li key={stageNumber} id={`trace-stage-${stageNumber}`} className={styles.journeyEntry}>
                    <span className={`font-mono-data ${styles.journeyIndex}`} data-recorded={Boolean(trace)} aria-hidden="true">
                      {String(stageNumber).padStart(2, "0")}
                    </span>
                    <div className="min-w-0 pt-1">
                      <h3 className="font-display text-xl leading-tight sm:text-2xl">
                        {stage.title}
                        {locale === "en" && stage.title !== stage.en && <span className="ml-2 font-sans text-xs text-slate-300 sm:text-sm">({stage.en})</span>}
                      </h3>
                      <dl className="mt-4 grid grid-cols-1 gap-x-4 gap-y-3 min-[390px]:grid-cols-2 md:grid-cols-3">
                        {stageNumber === 1 && (
                          <>
                            <Detail label={td.labels.sourceType} value={getDetail(batchTrace, 1, "Source Type")} t={td} />
                            <Detail label={td.labels.fishSpecies} value={getDetail(batchTrace, 1, "Fish Species")} t={td} />
                            <Detail label={td.labels.catchDate} value={getDetail(batchTrace, 1, "Catch Date")} t={td} />
                            <Detail label={td.labels.fishingMethod} value={getDetail(batchTrace, 1, "Fishing Method")} t={td} />
                            <Detail label={td.labels.catchArea} value={getDetail(batchTrace, 1, "Catch Area")} t={td} />
                            <Detail label={td.labels.catchWeight} value={withUnit(getDetail(batchTrace, 1, "Catch Weight (kg)"), " kg")} t={td} />
                            {fieldBatch && <Detail label={tf.grade} value={getDetail(batchTrace, 1, "Grade")} t={td} />}
                          </>
                        )}
                        {stageNumber === 2 && (
                          <>
                            <Detail label={td.labels.receivedDate} value={getDetail(batchTrace, 2, "Inventory Received")} t={td} />
                            <Detail label={td.labels.storageLocation} value={getDetail(batchTrace, 2, "Inventory Location")} t={td} />
                          </>
                        )}
                        {stageNumber === 3 && (
                          <>
                            <Detail label={td.labels.factory} value={getDetail(batchTrace, 3, "Factory Name")} t={td} />
                            <Detail label={td.labels.batchCode} value={batch?.batchId || "…"} t={td} />
                            <Detail label={td.labels.productionDate} value={getDetail(batchTrace, 3, "Production Date")} t={td} />
                            <Detail label={td.labels.packagingDate} value={getDetail(lotTrace, 3, "Packaging Date")} t={td} />
                            <Detail label={td.labels.inputWeight} value={withUnit(getDetail(batchTrace, 3, "Input Weight (kg)"), " kg")} t={td} />
                            <Detail label={td.labels.outputCans} value={getDetail(batchTrace, 3, "Output Cans")} t={td} />
                          </>
                        )}
                        {stageNumber === 4 && (
                          <>
                            <Detail label={td.labels.coldStorage} value={getDetail(lotTrace, 4, "Warehouse Name")} t={td} />
                            <Detail label={td.labels.storageStart} value={getDetail(lotTrace, 4, "Storage Start")} t={td} />
                            <Detail label={td.labels.storageEnd} value={getDetail(lotTrace, 4, "Storage End")} t={td} />
                            <Detail label={td.labels.temperature} value={withUnit(getDetail(lotTrace, 4, "Storage Temp (°C)"), "°C")} t={td} />
                          </>
                        )}
                        {stageNumber === 5 && (
                          <>
                            <Detail label={td.labels.shipmentCode} value={getDetail(lotTrace, 5, "Shipment Code")} t={td} />
                            <Detail label={td.labels.departure} value={getDetail(lotTrace, 5, "Departure Date")} t={td} />
                            <Detail label={td.labels.arrival} value={getDetail(lotTrace, 5, "Arrival Date")} t={td} />
                          </>
                        )}
                      </dl>

                      {stageNumber === 3 && certs.length > 0 && (
                        <div className="mt-5 border-t border-white/12 pt-4">
                          <p className="mb-2 text-sm font-semibold text-white">{td.certsTitle}</p>
                          <div className="flex flex-wrap gap-2">
                            {certs.map((c) => (
                              <div key={c.key} className="flex items-center gap-2 pr-4 text-sm">
                                <c.icon size={16} className="text-emerald-300" aria-hidden="true" />
                                <span>{c.label}</span>
                                <small className="text-xs text-slate-300">{td.certified}</small>
                              </div>
                            ))}
                          </div>
                        </div>
                      )}

                      {trace?.txHash && (
                        <a
                          href={explorerUrl(trace.txHash)}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="mt-2 inline-flex min-h-11 items-center gap-2 text-sm font-medium text-sky-300 hover:underline"
                        >
                          <ArrowUpRight size={12} aria-hidden="true" />
                          {td.viewTx}
                        </a>
                      )}
                    </div>
                  </li>
                );
              })}
            </ol>
          </section>

          <aside className={fieldBatch ? "min-w-0 space-y-6" : "min-w-0 lg:sticky lg:top-6"} data-reveal-group>
            {fieldBatch && (
              <section className={styles.evidence} aria-labelledby="trace-cosign">
                <h2 id="trace-cosign" className="font-display text-2xl leading-tight">{tf.cosignSubtitle}</h2>
                <p className="mt-2 text-sm leading-relaxed text-slate-300">{tf.cosignBody}</p>
                <ul className="mt-4 border-t border-white/10">
                  {[
                    { label: tf.mainStaff, address: fieldBatch.mainStaff },
                    { label: tf.secondStaff, address: fieldBatch.secondStaff },
                  ].map(({ label, address }) => (
                    <li key={label} className="border-b border-white/12">
                      <a
                        href={solscanAccountUrl(address)}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="group flex min-h-11 flex-wrap items-center justify-between gap-x-3 gap-y-1 py-2 text-sm"
                      >
                        <span className="text-slate-200">{label}</span>
                        <span className="inline-flex items-center gap-1.5 font-mono-data text-xs text-sky-300 group-hover:underline">
                          {shortKey(address)}
                          <ArrowUpRight size={11} aria-hidden="true" />
                        </span>
                      </a>
                    </li>
                  ))}
                </ul>
                <dl className="mt-4 grid grid-cols-2 gap-3">
                  <Detail label={tf.committedAt} value={fmtDateTime(fieldBatch.committedAt, locale)} t={td} />
                  <Detail label={tf.organization} value={organization} t={td} />
                  <div className="col-span-2">
                    <dt className="text-xs text-slate-300">{tf.dataHash}</dt>
                    <dd className="mt-1 font-mono-data text-xs wrap-anywhere">{fieldBatch.dataHash}</dd>
                  </div>
                </dl>
                <a
                  href={solscanAccountUrl(fieldBatch.batchAccount)}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="mt-2 inline-flex min-h-11 flex-wrap items-center gap-x-2 text-sm text-sky-300 hover:underline"
                >
                  {tf.batchAccount}
                  <span className="font-mono-data text-xs">{shortKey(fieldBatch.batchAccount)}</span>
                  <ArrowUpRight size={12} aria-hidden="true" />
                </a>
              </section>
            )}
            <section className={styles.evidence} aria-labelledby="trace-custody">
              <h2 id="trace-custody" className="mb-4 font-display text-2xl leading-tight">{td.custodyTitle}</h2>
              <div className="border-t border-white/10">
                {custody.map((c) =>
                  c.trace?.txHash ? (
                    <a
                      key={c.label}
                      href={explorerUrl(c.trace.txHash)}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="group flex min-h-11 flex-wrap items-center justify-between gap-x-3 gap-y-1 border-b border-white/12 py-2"
                    >
                      <span className="text-sm text-slate-200 transition-colors group-hover:text-white">
                        {c.label}
                      </span>
                      <span className="inline-flex items-center gap-1.5 font-mono-data text-xs text-sky-300 group-hover:underline">
                        {shortSig(c.trace.txHash)}
                        <ArrowUpRight size={11} aria-hidden="true" />
                      </span>
                    </a>
                  ) : (
                    <div
                      key={c.label}
                      className="flex min-h-11 flex-wrap items-center justify-between gap-x-3 gap-y-1 border-b border-white/12 py-2"
                    >
                      <span className="text-sm text-slate-200">{c.label}</span>
                      <span className="text-xs text-slate-300">{td.notRecorded}</span>
                    </div>
                  )
                )}
              </div>
              <div className="mt-5 space-y-1.5 font-mono-data text-xs text-slate-300 wrap-anywhere">
                <p>{td.recorderLabel}: {recorder ? shortKey(recorder) : "…"}</p>
                <p>{td.programLabel}: {shortKey(fieldBatch ? FIELD_PROGRAM_ID : PROGRAM_ID)}</p>
                <p>{td.networkLabel}: {td.networkValue}</p>
                {fieldBatch && <p className="pt-2">{tf.sandboxNote}</p>}
              </div>
            </section>
          </aside>
        </div>
      </div>
    </div>
  );
}

function Detail({ label, value, t }: { label: string; value: string; t: { notRecorded: string } }) {
  return (
    <div className="min-w-0">
      <dt className="text-xs leading-relaxed text-slate-300">{label}</dt>
      <dd className="mt-0.5 text-sm leading-relaxed text-white wrap-anywhere">
        {value === "…" ? (
          <span className="text-slate-300">
            {t.notRecorded}
          </span>
        ) : value}
      </dd>
    </div>
  );
}
