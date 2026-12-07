"use client";

import Link from "next/link";
import { useEffect, useState, useRef, type ReactNode } from "react";
import { easeInOut, motion, useInView, useReducedMotion, useScroll, useTransform } from "framer-motion";
import { ArrowDown, ArrowUpRight, Play, Snowflake, Trophy } from "lucide-react";
import dynamic from "next/dynamic";
import LazySection from "@/components/LazySection";
import LandingOcean, { useLandingOcean } from "@/components/LandingOcean";
import { CanIllustration } from "@/components/LandingSkeleton";
import LandingScroll from "@/components/LandingScroll";
import StampButton from "@/components/StampButton";
import { useT } from "@/src/lib/i18n";
import type { ProductLot, TraceStage } from "@/src/lib/trace";
import { PROGRAM_ID, solscanAccountUrl, solscanTxUrl as explorerUrl } from "@/src/lib/toro";
import ProcessDiagram from "./ProcessDiagram";
import ProcessDemos from "./ProcessDemos";
import styles from "./landing-content.module.css";

const Can3D = dynamic(() => import("@/components/Can3D"), {
  ssr: false,
  loading: () => <CanIllustration />,
});

/* ════════════════════════════════════════════════════════════════════
   ONE CAN, ONE JOURNEY · the landing page tells the true story of
   lot TORO-01 straight from the on-chain index. If the demo data is
   re-seeded and re-indexed, this page updates itself.
   Design brief: docs/LANDING-REDESIGN.md
   ════════════════════════════════════════════════════════════════════ */

const STORY_LOT_CODE = "TORO-01";
const PROGRAM_URL = solscanAccountUrl();

const stageOf = (traces: TraceStage[] | undefined, stage: number) =>
  traces?.find((trace) => trace.stage === stage);

const d = (trace: TraceStage | undefined, key: string) => trace?.details[key] ?? ".";

const shortSig = (sig: string) => `${sig.slice(0, 8)}…${sig.slice(-8)}`;
const shortKey = (key: string) => `${key.slice(0, 6)}…${key.slice(-6)}`;

function ChapterHeading({ id, num, title, kicker }: {
  id: string;
  num: string;
  title: React.ReactNode;
  kicker?: string;
}) {
  return (
    <header className={styles.chapterHeading}>
      <span aria-hidden="true" className={`${styles.chapterNumber} font-display`}>{num}</span>
      {kicker && <p className={`${styles.chapterKicker} font-mono-data`}>{kicker}</p>}
      <h2 id={id} className="font-display">{title}</h2>
    </header>
  );
}

/* ─── On-chain signature line: tx hash + Solscan link ─── */

function Signature({ trace, label }: { trace: TraceStage | undefined; label: string }) {
  if (!trace?.txHash) return null;
  return (
    <a
      href={explorerUrl(trace.txHash)}
      target="_blank"
      rel="noopener noreferrer"
      className="group flex items-baseline justify-between gap-x-3 gap-y-1 py-1.5"
    >
      <span className="text-sm text-white/50 group-hover:text-white/80 transition-colors">
        {label}
      </span>
      <span className="font-mono-data text-xs text-ocean group-hover:text-white transition-colors inline-flex items-center gap-1.5">
        {shortSig(trace.txHash)}
        <ArrowUpRight className="w-3.5 h-3.5" />
      </span>
    </a>
  );
}

/* ═══ CHAPTER 0 · THE CAN ═══ */

function Hero({ source, animated }: { source: TraceStage | undefined; animated: boolean }) {
  const { t } = useT();
  const heroRef = useRef<HTMLElement>(null);
  const reduceMotion = useReducedMotion();
  const inView = useInView(heroRef);
  const { scrollY, scrollYProgress } = useScroll({
    target: heroRef,
    offset: ["end end", "end start"],
  });
  const fadeStart = 0.32;
  const fadeEnd = 0.70;
  const opacity = useTransform(scrollYProgress, [fadeStart, fadeEnd], [1, 0], { ease: easeInOut });
  const copyY = useTransform([scrollY, opacity], ([position, remaining]: number[]) => {
    // Move the entire layout together so the story text never catches up with the title.
    return remaining > 0 ? position * 0.98 - 12 * (1 - remaining) : 0;
  });
  const cueVisibility = useTransform(scrollYProgress, (progress) => progress >= fadeEnd ? "hidden" : "visible");

  return (
    <section ref={heroRef} data-landing-center="start" className="relative min-h-svh">
      <motion.div
        className={styles.heroLayout}
        data-animated={animated}
        data-in-view={inView}
        style={!animated || reduceMotion ? undefined : { opacity, y: copyY }}
      >
        <div>
          <h1 className={`${styles.heroTitle} font-display`}>
            <span>{t.landing.hero.line1}</span>{" "}
            <span>
              <em className={styles.heroEmphasis}>{t.landing.hero.em}</em>{" "}
              {t.landing.hero.line2}
            </span>
          </h1>
        </div>

        <motion.div
          className={styles.heroFooter}
          style={!animated || reduceMotion ? undefined : { visibility: cueVisibility }}
        >
          <div className={styles.heroDetails}>
            <p>{t.landing.hero.body(d(source, "Region").toString())}</p>
            <p className={`${styles.heroLot} font-mono-data`}>
              <span>{t.landing.hero.lotLabel} {STORY_LOT_CODE}</span>
              <span>Solana Devnet</span>
            </p>
          </div>
          <a href="#catch" className={`${styles.heroDive} font-mono-data`}>
            <ArrowDown aria-hidden="true" size={16} />
            {t.landing.hero.scrollCue}
          </a>
        </motion.div>
      </motion.div>
    </section>
  );
}

/* ═══ CHAPTER 1 · THE CATCH ═══ */

function TheCatch({ lot, source }: { lot: ProductLot | null; source: TraceStage | undefined }) {
  const batch = lot?.batches[0];
  const { t } = useT();
  const { titleA, titleB, body, sigLabel, manifest, spec } = t.landing.catchChapter;
  const weight = d(source, "Catch Weight (kg)");
  const fields = [
    { label: spec.species, value: d(source, "Fish Species"), featured: true },
    { label: spec.weight, value: weight === "." ? weight : `${weight} kg`, featured: true },
    { label: spec.method, value: d(source, "Fishing Method") },
    { label: spec.date, value: d(source, "Catch Date") },
    { label: spec.region, value: d(source, "Region") },
    { label: spec.area, value: d(source, "Catch Area") },
    { label: spec.sourceType, value: d(source, "Source Type") },
    { label: spec.foodSafety, value: d(source, "HACCP Certified") },
  ];

  return (
    <section id="catch" aria-labelledby="catch-title" className={styles.chapterSection}>
      <div data-landing-center className={`${styles.chapterContent} ${styles.chapterSplit}`}>
        <div className={styles.chapterStack}>
          <ChapterHeading id="catch-title" num="01" kicker={t.landing.catchChapter.kicker}
            title={<>{titleA}<br /><em>{titleB}</em></>} />
          <p className={styles.chapterBody}>{body}</p>
        </div>

        <div className={styles.chapterPanel}>
          <div className="flex flex-wrap items-baseline justify-between gap-x-4 gap-y-1 pb-2">
            <h3 className="font-display text-lg font-medium">{manifest}</h3>
            <p className={`${styles.catchAccent} font-mono-data text-xs`}>{batch?.batchId ?? STORY_LOT_CODE}</p>
          </div>
          <dl className={styles.catchFacts}>
            {fields.map(({ label, value, featured }) => (
              <div key={label} className={featured ? styles.catchFeatured : "min-w-0"}>
                <dt className={`${styles.catchAccent} text-xs font-medium`}>{label}</dt>
                <dd className={featured ? "font-display" : undefined}>{value}</dd>
              </div>
            ))}
          </dl>
          <div className={styles.catchSignature}>
            <Signature trace={source} label={sigLabel} />
          </div>
        </div>
      </div>
    </section>
  );
}

/* ═══ CHAPTER 2 · THE FACTORY ═══ */

function TheFactory({ lot, inventory, manufacturing }: {
  lot: ProductLot | null;
  inventory: TraceStage | undefined;
  manufacturing: TraceStage | undefined;
}) {
  const { t } = useT();
  const contentRef = useRef<HTMLDivElement>(null);
  const inView = useInView(contentRef, { amount: 0.5 });
  const [videoRequested, setVideoRequested] = useState(false);
  const { title, location, input, output, record, spec, body, sigLabel, videoCaption } = t.landing.factoryChapter;
  const demoVideoId = "qQQoK-IuPGw";
  const inputWeight = d(manufacturing, "Input Weight (kg)");
  const wastage = d(manufacturing, "Wastage (kg)");
  const fields = [
    [spec.factory, d(manufacturing, "Factory Name")],
    [spec.storedAt, d(inventory, "Inventory Location")],
    [spec.received, d(inventory, "Inventory Received")],
    [spec.productionDate, d(manufacturing, "Production Date")],
    [spec.packagingDate, d(manufacturing, "Packaging Date")],
    [spec.wastage, wastage === "…" ? wastage : `${wastage} kg`],
  ];

  return (
    <section id="factory" aria-labelledby="factory-title" className={styles.chapterSection}>
      <div
        ref={contentRef}
        data-landing-center
        data-idle={inView}
        className={`${styles.chapterContent} ${styles.factoryContent}`}
      >
        <div className={styles.factoryIntro}>
          <div className={styles.factoryHeading}>
            <ChapterHeading id="factory-title" num="02" title={title} />
            <p>{location}</p>
          </div>

          <div className={styles.factoryLead}>
            <p className={styles.chapterBody}>{body}</p>
            <dl className={styles.factoryYield}>
              <div>
                <dt>{output}</dt>
                <dd className="font-display text-gold">{lot?.totalCans?.toLocaleString("en-US") ?? "."}</dd>
              </div>
              <div>
                <dt>{input}</dt>
                <dd className="font-display">{inputWeight === "." ? inputWeight : `${inputWeight} kg`}</dd>
              </div>
            </dl>
          </div>
        </div>

        <figure className={styles.factoryMedia}>
          <div className={styles.factoryPhone}>
            <div className={styles.factoryVideo}>
              {videoRequested ? (
                <iframe
                  src={`https://www.youtube-nocookie.com/embed/${demoVideoId}?rel=0&autoplay=1`}
                  title={videoCaption}
                  allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share"
                  allowFullScreen
                  className={styles.factoryPlayer}
                />
              ) : (
                <button type="button" className={styles.factoryPlay} onClick={() => setVideoRequested(true)} aria-label={videoCaption}>
                  <Play size={32} strokeWidth={1.5} aria-hidden="true" />
                </button>
              )}
            </div>
          </div>
          <figcaption>
            <a
              href={`https://www.youtube.com/watch?v=${demoVideoId}`}
              target="_blank"
              rel="noopener noreferrer"
              className={styles.factoryDemoLink}
            >
              {videoCaption}
              <ArrowUpRight size={14} aria-hidden="true" />
            </a>
          </figcaption>
        </figure>

        <div className={styles.factoryRecord}>
          <h3 className="font-display">{record}</h3>
          <dl className={styles.factoryFacts}>
            {fields.map(([label, value]) => (
              <div key={label}>
                <dt>{label}</dt>
                <dd>{value}</dd>
              </div>
            ))}
          </dl>
          <div className={styles.factorySignature}>
            <Signature trace={manufacturing} label={sigLabel} />
          </div>
        </div>
      </div>
    </section>
  );
}

/* ═══ CHAPTER 3 · THE PROOF ═══ */

function TheProof({ source, inventory, manufacturing, warehouse, distribution }: {
  source?: TraceStage;
  inventory?: TraceStage;
  manufacturing?: TraceStage;
  warehouse?: TraceStage;
  distribution?: TraceStage;
}) {
  const { t } = useT();
  const signatures = [
    { trace: source, label: t.landing.proofChapter.sigLabels.catch },
    { trace: inventory, label: t.landing.proofChapter.sigLabels.cold },
    { trace: manufacturing, label: t.landing.proofChapter.sigLabels.production },
    { trace: warehouse, label: t.landing.proofChapter.sigLabels.warehouse },
    { trace: distribution, label: t.landing.proofChapter.sigLabels.shipment },
  ];

  const { kicker, titleA, titleB, body, spec, receiptTitle, meta } = t.landing.proofChapter;
  const temperature = d(warehouse, "Storage Temp (°C)");
  const facts: [string, React.ReactNode][] = [
    [spec.warehouse, d(warehouse, "Warehouse Name")],
    [spec.temp, <span className="inline-flex items-center gap-2"><Snowflake aria-hidden="true" className="size-3.5 text-ocean" />{temperature === "." ? temperature : `${temperature}°C`}</span>],
    [spec.stored, `${d(warehouse, "Storage Start")} → ${d(warehouse, "Storage End")}`],
    [spec.shipment, d(distribution, "Shipment Code")],
    [spec.sailed, `${d(distribution, "Departure Date")} → ${d(distribution, "Arrival Date")}`],
  ];
  const receiptMeta = [
    [meta.recorder, shortKey(source?.recorder ?? "")],
    [meta.program, shortKey(PROGRAM_ID)],
    [meta.cluster, "devnet"],
  ];

  return (
    <section id="proof" aria-labelledby="proof-title" className={styles.chapterSection}>
      <div data-landing-center className={`${styles.chapterContent} ${styles.chapterSplit}`}>
        <div className={styles.chapterStack}>
          <ChapterHeading id="proof-title" num="03" kicker={kicker} title={<>{titleA}<br /><em>{titleB}</em></>} />
          <p className={styles.chapterBody}>
            {body(d(warehouse, "Warehouse Name").toString(), temperature.toString(), d(distribution, "Shipment Code").toString())}
          </p>
          <dl className={styles.proofFacts}>
            {facts.map(([label, value]) => (
              <div key={label}><dt>{label}</dt><dd>{value}</dd></div>
            ))}
          </dl>
        </div>
        <div className={styles.chapterPanel}>
          <h3 className="mb-2 font-display text-xl text-white">{receiptTitle}</h3>
          <div className="divide-y divide-white/10 border-y border-white/10">
            {signatures.map((s) => <Signature key={s.label} trace={s.trace} label={s.label} />)}
          </div>
          <dl className={`${styles.receiptMeta} font-mono-data`}>
            {receiptMeta.map(([label, value]) => (
              <div key={label}><dt>{label}</dt><dd>{value}</dd></div>
            ))}
          </dl>
        </div>
      </div>
    </section>
  );
}

/* ═══ CHAPTER 4 · YOUR TURN ═══ */

function YourTurn({ animated }: { animated: boolean }) {
  const { t } = useT();
  const can = useRef<HTMLDivElement>(null);
  const inView = useInView(can);
  return (
    <section id="your-turn" aria-labelledby="your-turn-title" className={styles.chapterSection}>
      <div data-landing-center className={`${styles.chapterContent} ${styles.chapterSplit}`}>
        <div className={styles.chapterStack}>
          <ChapterHeading id="your-turn-title" num="04" kicker={t.landing.yourTurn.kicker}
            title={<>{t.landing.yourTurn.titleA} <em className={styles.goldEmphasis}>{t.landing.yourTurn.titleEm}</em> {t.landing.yourTurn.titleB}</>} />
          <p className={styles.chapterBody}>{t.landing.yourTurn.body}</p>
          <div className={styles.traceActions}>
            <img
              src="/toro-01-qr.png"
              alt={`Trace ${STORY_LOT_CODE}`}
              width={256}
              height={256}
              loading="lazy"
              decoding="async"
              className={`${styles.traceQr} rounded-xl`}
            />

            <div className="flex flex-col items-start gap-3">
              <Link
                href={`/explorer/${STORY_LOT_CODE}`}
                prefetch={false}
                className="rounded-xl bg-ocean px-4 py-2.5 font-semibold text-white transition-colors hover:bg-ocean/80"
              >
                {t.landing.yourTurn.cta(STORY_LOT_CODE)}
              </Link>
              <a
                href={PROGRAM_URL}
                target="_blank"
                rel="noopener noreferrer"
                className="font-mono-data text-xs text-white/75 hover:text-ocean transition-colors inline-flex items-center gap-1.5"
              >
                {t.landing.yourTurn.solscan}
                <ArrowUpRight className="w-3.5 h-3.5" />
              </a>
            </div>
          </div>
        </div>
        <div ref={can} className={styles.traceCan}>
          {animated ? (
            <LazySection minHeight={0} rootMargin="160px" className="h-full" fallback={<CanIllustration />}>
              <Can3D active={inView} />
            </LazySection>
          ) : <CanIllustration />}
        </div>
      </div>
    </section>
  );
}


/* ═══ THE VOYAGE · roadmap as a nautical chart ═══ */

const VOYAGE_PORTS = [
  { x: 60, y: 210, approach: "" },
  { x: 300, y: 185, approach: "C 140 70, 230 70, 300 185" },
  { x: 520, y: 125, approach: "C 370 300, 430 50, 520 125" },
  { x: 760, y: 265, approach: "C 610 200, 640 340, 760 265" },
  { x: 1000, y: 145, approach: "C 880 190, 890 40, 1000 145" },
];
const VOYAGE_START = "M 60 210";
const VOYAGE_ROUTE = VOYAGE_START + VOYAGE_PORTS.map(({ approach }) => approach).join(" ") +
  " C 1065 215, 1100 160, 1140 185";

function ProcessOverview() {
  const { t } = useT();
  const contentRef = useRef<HTMLDivElement>(null);
  const inView = useInView(contentRef, { margin: "0px 0px -12% 0px" });
  const process = t.landing.process;
  return (
    <section id="process" aria-labelledby="process-title" className={styles.chapterSection}>
      <div ref={contentRef} data-landing-center className={`${styles.chapterContent} ${styles.chapterStack} ${styles.processChapter}`}>
        <ChapterHeading id="process-title" num="05" kicker={process.kicker}
          title={process.title} />
        <ProcessDiagram copy={process} inView={inView} />
        <ProcessDemos copy={process.demos} />
      </div>
    </section>
  );
}

function Voyage() {
  const { t } = useT();
  const { phases, kicker, titleA, titleEm, youAreHere, statusLabels } = t.landing.voyage;
  const chartRef = useRef<HTMLDivElement>(null);
  const routeRef = useRef<SVGPathElement>(null);
  const [routeLength, setRouteLength] = useState(0);
  const inView = useInView(chartRef);
  const reduceMotion = useReducedMotion();
  const activeIndex = phases.findIndex((phase) => phase.status === "active");
  const activePort = VOYAGE_PORTS[activeIndex];
  const traveledRoute = VOYAGE_START + VOYAGE_PORTS
    .slice(0, activeIndex + 1).map(({ approach }) => approach).join(" ");
  const { scrollYProgress } = useScroll({
    target: chartRef,
    offset: ["start 90%", "center 55%"],
  });
  useEffect(() => {
    setRouteLength(routeRef.current?.getTotalLength() ?? 0);
  }, [traveledRoute]);

  const shipTransform = useTransform(scrollYProgress, (progress) => {
    const route = routeRef.current;
    if (!route || !routeLength) return undefined;
    const distance = (reduceMotion ? 1 : progress) * routeLength * 0.92;
    const point = route.getPointAtLength(distance);
    const ahead = route.getPointAtLength(distance + 1);
    const bearing = Math.atan2(ahead.y - point.y, ahead.x - point.x);
    return `translate(${point.x}px, ${point.y}px) rotate(${bearing}rad)`;
  });

  return (
    <section id="voyage" aria-labelledby="voyage-title" className={styles.chapterSection}>
      <div data-landing-center className={`${styles.chapterContent} ${styles.chapterStack}`}>
        <ChapterHeading id="voyage-title" num="06" kicker={kicker}
          title={<>{titleA} <em className={styles.goldEmphasis}>{titleEm}</em></>} />

        <div ref={chartRef} className={styles.voyageChart} data-in-view={inView}>
          <svg viewBox="0 0 1200 400" fill="none" aria-hidden="true">
            <defs>
              <linearGradient id="voyageGradient" x1="0" x2="1">
                <stop offset="0" stopColor="#7bd8ff" />
                <stop offset="1" stopColor="#ffd17c" />
              </linearGradient>
            </defs>

            <g stroke="#78bbbb" strokeWidth="2" opacity="0.2">
              <path d="M 0 360 C 100 340, 200 380, 300 360 S 500 340, 600 362 S 800 382, 900 360 S 1100 340, 1200 362" />
              <path d="M 0 385 C 120 370, 220 400, 340 385 S 540 368, 660 387 S 880 402, 1000 385 S 1120 370, 1200 388" />
            </g>

            <g transform="translate(1130 60)" opacity="0.6" color="#b7e1f2">
              <circle r="26" stroke="currentColor" strokeWidth="1.5" strokeDasharray="2 5" />
              <circle r="2.5" fill="currentColor" />
              <path d="M 0 -22 L 4 0 L 0 22 L -4 0 Z" fill="currentColor" />
              <text y="-32" textAnchor="middle" fill="currentColor" fontSize="15">N</text>
            </g>

            <path d={VOYAGE_ROUTE} className={styles.voyagePlanned} />
            {activeIndex > 0 && (
              <>
                <path ref={routeRef} d={traveledRoute} stroke="url(#voyageGradient)" className={styles.voyageTraveled} />
                <path d={traveledRoute} stroke="url(#voyageGradient)" className={styles.voyageRouteBreath} />
                {routeLength > 0 && (
                  <motion.g style={{ transform: shipTransform }}>
                    <path data-voyage-ship="" d="M 10 0 L -7 -6 L -3 0 L -7 6 Z" fill="#ffe0a4" />
                  </motion.g>
                )}
              </>
            )}

            {VOYAGE_PORTS.map(({ x, y }, i) => {
              const status = phases[i].status;
              return (
                <g key={phases[i].n} transform={`translate(${x} ${y})`} data-status={status}
                  className={styles.voyagePort}>
                  {status === "active" && <circle r="15" className={styles.voyageBeacon} />}
                  <circle r={status === "active" ? 8 : 7} className={styles.voyageDot} />
                  {status === "done" && (
                    <path d="M -3 0 L -1 2.5 L 3.5 -2.5" stroke="#102033"
                      strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" />
                  )}
                </g>
              );
            })}
          </svg>

          {activePort && (
            <span className={`${styles.voyageCurrent} font-mono-data`}
              style={{ left: `${activePort.x / 12}%`, top: `${activePort.y / 4}%` }}>
              {youAreHere}
            </span>
          )}
        </div>

        <ol role="list" className={styles.voyagePhases}>
          {phases.map((phase) => (
            <li key={phase.n} className={styles.voyagePhase} data-status={phase.status}
              aria-current={phase.status === "active" ? "step" : undefined}>
              <span aria-hidden="true" className={`${styles.voyagePhaseNumber} font-display`}>{phase.n}</span>
              <h3 className={styles.voyagePhaseTitle}>{phase.title}</h3>
              <p className={`${styles.voyageDates} font-mono-data`}>{phase.dates}</p>
              <p className={`${styles.voyageStatus} font-mono-data`}>{statusLabels[phase.status]}</p>
            </li>
          ))}
        </ol>
      </div>
    </section>
  );
}

/* ═══ EXPANSION · where the lanes lead next ═══ */

function Expansion({ map }: { map: ReactNode }) {
  const { t } = useT();
  return (
    <section id="expansion" aria-labelledby="expansion-title" className={styles.chapterSection}>
      <div data-landing-center className={`${styles.chapterContent} ${styles.expansionContent}`}>
        <ChapterHeading id="expansion-title" num="07" kicker={t.landing.expansion.kicker}
          title={<>{t.landing.expansion.titleA} <em className={styles.goldEmphasis}>{t.landing.expansion.titleEm}</em></>} />
        <div className={styles.expansionMap} role="img" aria-label={t.landing.expansion.mapLabel}>{map}</div>
        <div className={styles.expansionDetails}>
          <p className={styles.chapterBody}>{t.landing.expansion.body}</p>
          <div><StampButton href="/contact">{t.landing.expansion.cta}</StampButton></div>
        </div>
      </div>
    </section>
  );
}

/* ═══ PARTNERS ═══ */

const partners = [
  { name: "BK START", logo: "/partner/BK START.png" },
  { name: "IEC", logo: "/partner/IEC.png" },
  { name: "NExus", logo: "/partner/NExus.png" },
  { name: "SPT", logo: "/partner/SPT.png" },
  { name: "Superteam", logo: "/partner/superteam-logo-white.svg" },
];

function PartnerStrip() {
  const { t } = useT();
  return (
    <div className={styles.partnerStrip}>
      <p className="font-mono-data text-[11px] tracking-[0.3em] uppercase text-white/65 mb-2">
        {t.landing.epilogue.partnersLabel}
      </p>
      <div className={styles.partnerWindow}>
        <div className={styles.partnerTrack}>
          {[false, true].map((duplicate) => (
            <ul key={String(duplicate)} className={styles.partnerLogos} aria-hidden={duplicate || undefined}>
              {partners.map(({ name, logo }) => (
                <li key={name} className={styles.partnerLogo}>
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img src={logo} alt={duplicate ? "" : name} loading="lazy" decoding="async" draggable={false} />
                </li>
              ))}
            </ul>
          ))}
        </div>
      </div>
    </div>
  );
}

/* ═══ EPILOGUE · recognition, crew ═══ */

const team = [
  { name: "Tron", image: "/team-mascot/Blockchain.png", twitter: "https://x.com/Trx_Tra" },
  { name: "Chow", image: "/team-mascot/BA.png", twitter: "https://x.com/ChowThanks" },
  { name: "Hoang", image: "/team-mascot/Graph.png", twitter: "" },
  { name: "Duy", image: "/team-mascot/Web-app.png", twitter: "https://x.com/DanDuy4" },
];

const AWARD_ICONS = [Trophy, Trophy, Trophy];
const AWARD_COLORS = ["text-gold", "text-gold", "text-gold"];

function Epilogue() {
  const { t } = useT();
  return (
    <section id="epilogue" aria-labelledby="epilogue-title" className={styles.chapterSection}>
      <div data-landing-center className={`${styles.chapterContent} ${styles.chapterStack}`}>
        <ChapterHeading id="epilogue-title" num="08" title={t.landing.epilogue.title} />
        <PartnerStrip />

        <div className={`${styles.chapterSplit} ${styles.epilogueDetails}`}>
          <section className={styles.chapterPanel} aria-labelledby="epilogue-recognition-title">
            <h3 id="epilogue-recognition-title" className="font-mono-data text-[11px] tracking-[0.3em] uppercase text-white/65 mb-2">
              {t.landing.epilogue.recognitionLabel}
            </h3>
            <div className="space-y-2">
              {t.landing.epilogue.recognition.map((award, i) => {
                const Icon = AWARD_ICONS[i];
                return (
                  <div key={i} className="flex items-start gap-3">
                    <Icon className={`w-4 h-4 mt-1 flex-shrink-0 ${AWARD_COLORS[i]}`} />
                    <div>
                      <p className="text-white font-medium text-sm">{award.title}</p>
                      <p className="text-white/65 text-xs mt-0.5">{award.sub}</p>
                    </div>
                  </div>
                );
              })}
            </div>
          </section>

          {/* Team */}
          <div>
            <p className="font-mono-data text-[11px] tracking-[0.3em] uppercase text-white/65 mb-2">
              {t.landing.epilogue.crewLabel}
            </p>
            <div className="grid grid-cols-4 gap-2">
              {team.map((member) => (
                <div key={member.name} className="flex flex-col items-center gap-2">
                  <div className="size-11 sm:size-14 rounded-full border border-white/10 overflow-hidden bg-surface">
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img src={member.image} alt={member.name} loading="lazy" decoding="async"
                      className="w-full h-full object-cover scale-125" />
                  </div>
                  {member.twitter ? (
                    <a
                      href={member.twitter}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="text-white/50 hover:text-white text-xs transition-colors"
                    >
                      {member.name}
                    </a>
                  ) : (
                    <span className="text-white/50 text-xs">{member.name}</span>
                  )}
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}

/* ═══ PAGE ═══ */

export default function LandingPageClient({ lot, expansionMap }: {
  lot: ProductLot | null;
  expansionMap: ReactNode;
}) {
  const { state, onReady } = useLandingOcean();
  const animated = state.mode === "full";
  const batch = lot?.batches[0];
  const source = stageOf(batch?.trace, 1);
  const inventory = stageOf(batch?.trace, 2);
  const manufacturing = stageOf(batch?.trace, 3);
  const warehouse = stageOf(lot?.lotTraces, 4);
  const distribution = stageOf(lot?.lotTraces, 5);

  return (
    <LandingScroll animated={animated}>
      <LandingOcean state={state} onReady={onReady} />
      <Hero source={source} animated={animated} />
      <TheCatch source={source} lot={lot} />
      <TheFactory inventory={inventory} manufacturing={manufacturing} lot={lot} />
      <TheProof {...{ source, inventory, manufacturing, warehouse, distribution }} />
      <YourTurn animated={animated} />
      <ProcessOverview />
      <Voyage />
      <Expansion map={expansionMap} />
      <Epilogue />
    </LandingScroll>
  );
}
