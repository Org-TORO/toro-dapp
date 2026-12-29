"use client";

import { RouteLink as Link } from "./RouteTransition";
import { useEffect, useState, useRef, type ReactNode } from "react";
import { easeInOut, motion, useInView, useReducedMotion, useScroll, useTransform } from "framer-motion";
import { ArrowDown, ArrowUpRight, Snowflake, Trophy } from "lucide-react";
import dynamic from "next/dynamic";
import LazySection from "@/components/LazySection";
import LandingOcean, { useLandingOcean } from "@/components/LandingOcean";
import { CanIllustration } from "@/components/LandingSkeleton";
import LandingScroll from "@/components/LandingScroll";
import StampButton from "@/components/StampButton";
import { useT } from "@/src/lib/i18n";
import { localizeTraceValue } from "@/src/locales/trace";
import { SHOW_LANDING_EPILOGUE } from "@/src/lib/landing";
import type { ProductLot, TraceStage } from "@/src/lib/trace";
import { PROGRAM_ID, solscanAccountUrl, solscanTxUrl as explorerUrl } from "@/src/lib/toro";
import ProcessDiagram from "./ProcessDiagram";
import ProcessDemos, { TORO_DEMO_VIDEO_ID } from "./ProcessDemos";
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
      className={`${styles.signatureLink} flex min-h-11 items-center justify-between gap-x-3 gap-y-1 py-1`}
    >
      <span className={`${styles.compact} ${styles.muted}`}>
        {label}
      </span>
      <span className={`${styles.metadata} ${styles.textLink} font-mono-data inline-flex shrink-0 items-center gap-1.5`}>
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
  const { t, locale } = useT();
  const { titleA, titleB, body, sigLabel, manifest, spec } = t.landing.catchChapter;
  const displayValue = (key: string) => localizeTraceValue(locale, key, String(d(source, key)));
  const weight = d(source, "Catch Weight (kg)");
  const fields = [
    { label: spec.species, value: displayValue("Fish Species"), featured: true },
    { label: spec.weight, value: weight === "." ? weight : `${weight} kg`, featured: true },
    { label: spec.method, value: displayValue("Fishing Method") },
    { label: spec.date, value: d(source, "Catch Date") },
    { label: spec.region, value: d(source, "Region") },
    { label: spec.area, value: displayValue("Catch Area") },
    { label: spec.sourceType, value: displayValue("Source Type") },
    { label: spec.foodSafety, value: displayValue("HACCP Certified") },
  ];

  return (
    <section id="catch" aria-labelledby="catch-title" className={styles.chapterSection}>
      <div data-landing-center className={`${styles.chapterContent} ${styles.chapterSplit}`}>
        <div id="about" className={`${styles.chapterStack} scroll-mt-24`}>
          <ChapterHeading id="catch-title" num="01" kicker={t.landing.catchChapter.kicker}
            title={<>{titleA}<br /><em>{titleB}</em></>} />
          <p className={styles.chapterBody}>{body}</p>
        </div>

        <div className={styles.chapterPanel}>
          <div className="flex flex-wrap items-baseline justify-between gap-x-4 gap-y-1 pb-2">
            <h3 className={`${styles.subheading} font-display font-medium`}>{manifest}</h3>
            <p className={`${styles.catchAccent} ${styles.metadata} font-mono-data`}>{batch?.batchId ?? STORY_LOT_CODE}</p>
          </div>
          <dl className={styles.catchFacts}>
            {fields.map(({ label, value, featured }) => (
              <div key={label} className={featured ? styles.catchFeatured : "min-w-0"}>
                <dt className={`${styles.catchAccent} ${styles.metadata} font-medium`}>{label}</dt>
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
  const { t, locale } = useT();
  const contentRef = useRef<HTMLDivElement>(null);
  const inView = useInView(contentRef, { amount: 0.5 });
  const { title, location, input, output, record, spec, body, sigLabel, videoCaption } = t.landing.factoryChapter;
  const inputWeight = d(manufacturing, "Input Weight (kg)");
  const wastage = d(manufacturing, "Wastage (kg)");
  const fields = [
    [spec.factory, d(manufacturing, "Factory Name")],
    [spec.storedAt, localizeTraceValue(locale, "Inventory Location", String(d(inventory, "Inventory Location")))],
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
              <dd className="font-display">{lot?.totalCans?.toLocaleString("en-US") ?? "."}</dd>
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
              <iframe
                src={`https://www.youtube-nocookie.com/embed/${TORO_DEMO_VIDEO_ID}?rel=0&playsinline=1`}
                title={videoCaption}
                loading="eager"
                allow="accelerometer; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share"
                allowFullScreen
                className={styles.factoryPlayer}
              />
            </div>
          </div>
          <figcaption>
            <a
              href={`https://www.youtube.com/watch?v=${TORO_DEMO_VIDEO_ID}`}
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
          <h3 className={`${styles.subheading} font-display`}>{record}</h3>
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
        <div id="docs" className={`${styles.chapterPanel} scroll-mt-24`}>
          <h3 className={`${styles.subheading} mb-2 font-display`}>{receiptTitle}</h3>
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
                  className={`${styles.tracePrimary} ${styles.compact} inline-flex min-h-11 items-center rounded-xl px-4 py-2 font-semibold`}
              >
                {t.landing.yourTurn.cta(STORY_LOT_CODE)}
              </Link>
              <a
                href={PROGRAM_URL}
                target="_blank"
                rel="noopener noreferrer"
                  className={`${styles.textLink} ${styles.compact} inline-flex min-h-11 items-center gap-2`}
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

/* The charted course: a winding sea route through five ports. */
const CHART_WIDTH = 1200;
const CHART_HEIGHT = 400;
const ROUTE =
  "M 60 210 C 140 70, 230 70, 300 185 C 370 300, 430 50, 520 125 C 610 200, 640 340, 760 265 C 880 190, 890 40, 1000 145 C 1065 215, 1100 160, 1140 185";

const PORTS = [
  { x: 60, y: 210 },
  { x: 300, y: 185 },
  { x: 520, y: 125 },
  { x: 760, y: 265 },
  { x: 1000, y: 145 },
];

const PHASE_COLUMNS = [
  PORTS[0].x,
  ...PORTS.map((port, i) => (PORTS[i + 1]?.x ?? CHART_WIDTH) - port.x),
].map((width) => `minmax(0, ${width}fr)`).join(" ");

function Voyage() {
  const { t } = useT();
  const { phases, kicker, titleA, titleEm, youAreHere, statusLabels } = t.landing.voyage;
  const reduceMotion = useReducedMotion();
  const activePort = PORTS[phases.findIndex((phase) => phase.status === "active")];
  const ref = useRef<HTMLElement>(null);
  const chartRef = useRef<HTMLDivElement>(null);
  const routeRef = useRef<SVGPathElement>(null);
  // fraction of the route where the ship stops (active port); measured on mount
  const [activeAt, setActiveAt] = useState(0.2);
  // the chart keeps a fixed 1200:400 aspect, so the CSS offset-path for the
  // ship just needs the route coordinates scaled to the rendered width
  const [chartScale, setChartScale] = useState(1);
  // CSS offset-path: path() has spotty support (notably older iOS Safari):
  // the ship only renders where the browser can actually sail it. Beam,
  // ports and the tag still tell the story everywhere.
  const [canSail, setCanSail] = useState(false);

  useEffect(() => {
    try {
      setCanSail(
        typeof CSS !== "undefined" &&
          CSS.supports("offset-path", 'path("M0 0 L10 10")')
      );
    } catch {
      setCanSail(false);
    }
  }, []);

  useEffect(() => {
    const el = chartRef.current;
    if (!el) return;
    const update = () => setChartScale(el.getBoundingClientRect().width / CHART_WIDTH);
    update();
    const observer = new ResizeObserver(update);
    observer.observe(el);
    return () => observer.disconnect();
  }, []);

  const scaledRoute = ROUTE.replace(/-?\d+(\.\d+)?/g, (m) =>
    `${parseFloat(m) * chartScale}`
  );

  useEffect(() => {
    const el = routeRef.current;
    if (!el || !activePort) return;
    const L = el.getTotalLength();
    let best = 0;
    let bestDist = Infinity;
    for (let i = 0; i <= 400; i++) {
      const f = i / 400;
      const p = el.getPointAtLength(f * L);
      const dd = (p.x - activePort.x) ** 2 + (p.y - activePort.y) ** 2;
      if (dd < bestDist) {
        bestDist = dd;
        best = f;
      }
    }
    setActiveAt(best);
  }, [activePort]);

  const { scrollYProgress } = useScroll({
    target: ref,
    offset: ["start 85%", "center 55%"],
  });
  const traveled = useTransform(scrollYProgress, [0, 1], [0, 1], {
    clamp: true,
  });
  const beamPathLength = useTransform(traveled, (t) => t * activeAt);
  const shipDistance = useTransform(traveled, (t) => `${t * activeAt * 100}%`);

  return (
    <section
      id="voyage"
      aria-labelledby="voyage-title"
      ref={ref}
      className={styles.chapterSection}
    >
      <div data-landing-center className={`${styles.chapterContent} ${styles.voyageContent}`}>
        <ChapterHeading
          id="voyage-title"
          num="06"
          kicker={kicker}
          title={<>{titleA} <em className={styles.goldEmphasis}>{titleEm}</em></>}
        />

        <div className={styles.voyageFrame}>
          <div>
            <div ref={chartRef} className={styles.voyageChart}>
              <svg
                viewBox={`0 0 ${CHART_WIDTH} ${CHART_HEIGHT}`}
                className={styles.voyageMap}
                fill="none"
                aria-hidden
              >
                {/* decorative waves */}
                <path
                  d="M 0 360 C 100 340, 200 380, 300 360 S 500 340, 600 362 S 800 382, 900 360 S 1100 340, 1200 362"
                  stroke="#3e96cc"
                  strokeOpacity="0.08"
                  strokeWidth="2"
                />
                <path
                  d="M 0 385 C 120 370, 220 400, 340 385 S 540 368, 660 387 S 880 402, 1000 385 S 1120 370, 1200 388"
                  stroke="#3e96cc"
                  strokeOpacity="0.05"
                  strokeWidth="2"
                />

                {/* compass rose */}
                <g transform="translate(1130 60)" opacity="0.15">
                  <circle r="26" stroke="#ffffff" strokeWidth="1" strokeDasharray="2 5" />
                  <circle r="2.5" fill="#ffffff" />
                  <path d="M 0 -22 L 4 0 L 0 22 L -4 0 Z" fill="#ffffff" />
                  <text
                    y="-32"
                    textAnchor="middle"
                    fill="#ffffff"
                    fontSize="11"
                    fontFamily="JetBrains Mono, monospace"
                  >
                    N
                  </text>
                </g>

                {PORTS.map(({ x, y }, i) => (
                  <line
                    key={i}
                    className={styles.voyageGuide}
                    x1={x}
                    y1={y}
                    x2={x}
                    y2={CHART_HEIGHT}
                    stroke="var(--landing-highlight)"
                    strokeOpacity={PORTS[i] === activePort ? 0.45 : 0.28}
                    strokeWidth="1"
                    vectorEffect="non-scaling-stroke"
                  />
                ))}

                {/* planned course: dotted chart line */}
                <path
                  ref={routeRef}
                  d={ROUTE}
                  stroke="#ffffff"
                  strokeOpacity="0.14"
                  strokeWidth="2"
                  strokeDasharray="1 9"
                  strokeLinecap="round"
                />

                {/* Traveled course */}
                {activePort && (
                  <motion.path
                    d={ROUTE}
                  stroke="var(--landing-highlight)"
                    strokeWidth="3"
                    strokeLinecap="round"
                    style={{ pathLength: reduceMotion ? activeAt : beamPathLength }}
                  />
                )}

                {/* ports */}
                {PORTS.map((p, i) => {
                  const status = phases[i].status;
                  return (
                    <g key={i} transform={`translate(${p.x} ${p.y})`}>
                      {status === "active" && !reduceMotion && (
                        <motion.circle
                          r="7"
                          fill="none"
                      stroke="var(--landing-highlight)"
                          strokeWidth="1.5"
                          animate={{ r: [7, 16], opacity: [0.7, 0] }}
                          transition={{ duration: 1.8, repeat: Infinity, ease: "easeOut" }}
                        />
                      )}
                      <circle
                        r={status === "active" ? 6 : 5}
                        fill={status === "done" || status === "active" ? "var(--landing-highlight)" : "var(--color-surface)"}
                        stroke={status === "upcoming" || status === "next" ? "rgba(255,255,255,0.25)" : "none"}
                        strokeWidth="1.5"
                      />
                      {status === "done" && (
                        <path
                          d="M -2.5 0 L -0.5 2.5 L 3 -2"
                          stroke="#081222"
                          strokeWidth="1.5"
                          strokeLinecap="round"
                          strokeLinejoin="round"
                        />
                      )}
                      <text
                        aria-hidden="true"
                        className={styles.voyagePortNumber}
                        textAnchor="middle"
                        y="46"
                      fill={status === "done" || status === "active" ? "var(--landing-highlight)" : "var(--landing-text-muted)"}
                      >
                        {phases[i].n}
                      </text>
                    </g>
                  );
                })}
              </svg>

              {/* the ship: sails along the route, rotated with the current bearing */}
              {canSail && activePort && (
                <motion.div
                  aria-hidden
                  className={styles.voyageShip}
                  style={{
                    offsetPath: `path("${scaledRoute}")`,
                    offsetDistance: reduceMotion ? `${activeAt * 100}%` : shipDistance,
                    offsetRotate: "auto",
                  }}
                >
                  <div className={styles.voyageShipMarker}>
                    <span className={styles.voyageShipWake} />
                    <svg width="22" height="22" viewBox="0 0 22 22">
                    <path d="M 19 11 L 3 4 L 7 11 L 3 18 Z" fill="var(--landing-highlight)" />
                    </svg>
                  </div>
                </motion.div>
              )}

              {activePort && (
                <span className={`${styles.voyageCurrent} font-mono-data`}
                  style={{
                    left: `${activePort.x / CHART_WIDTH * 100}%`,
                    top: `${activePort.y / CHART_HEIGHT * 100}%`,
                  }}>
                  {youAreHere}
                </span>
              )}
            </div>

            <ol role="list" className={styles.voyagePhases} style={{ "--phase-columns": PHASE_COLUMNS } as React.CSSProperties}>
              {phases.map((p, i) => (
                <motion.li
                  key={p.n}
                  aria-current={p.status === "active" ? "step" : undefined}
                  data-status={p.status}
                  initial={false}
                  whileInView={reduceMotion ? undefined : { opacity: [0.75, 1] }}
                  viewport={{ once: true, margin: "-60px" }}
                  transition={{ delay: i * 0.1, duration: 0.6 }}
                  className={styles.voyagePhase}
                >
                  <span aria-hidden className={`${styles.voyageNumber} font-display`}>{p.n}</span>
                  <h3 className={styles.voyagePhaseTitle}>{p.title}</h3>
                  <p className={`${styles.voyageDates} font-mono-data`}>{p.dates}</p>
                  <p className={`${styles.voyageStatus} font-mono-data`}>{statusLabels[p.status]}</p>
                </motion.li>
              ))}
            </ol>
          </div>
        </div>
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

/* ═══ ACHIEVEMENTS · awards and recognition ═══ */

const VIDEO_URL = "https://www.facebook.com/share/v/1D1Abp9fiK/";
const VIDEO_EMBED = `https://www.facebook.com/plugins/video.php?href=${encodeURIComponent("https://www.facebook.com/reel/2051468158900000")}&show_text=false`;

function Achievements() {
  const { t } = useT();
  const a = t.achievements;
  const dialog = useRef<HTMLDialogElement>(null);
  const [open, setOpen] = useState<(typeof a.items)[number] | null>(null);
  return (
    <section id="achievements" aria-labelledby="achievements-title" className={styles.chapterSection}>
      <div data-landing-center className={`${styles.chapterContent} ${styles.chapterStack}`}>
        <ChapterHeading id="achievements-title" num="08" kicker={a.kicker}
          title={<>{a.titleA} <em className={styles.goldEmphasis}>{a.titleEm}</em></>} />
        <div className={styles.achievementLead}>
          <p className={styles.chapterBody}>{a.body}</p>
          <figure className={styles.achievementVideo}>
            <div className={styles.achievementFrame}>
              <iframe
                src={VIDEO_EMBED}
                title={a.video.title}
                loading="lazy"
                allow="autoplay; clipboard-write; encrypted-media; picture-in-picture; web-share"
                allowFullScreen
              />
            </div>
            <figcaption className={`${styles.compact} flex items-center justify-between gap-3`}>
              <span><span className={`${styles.catchAccent} ${styles.metadata} font-mono-data`}>{a.video.label}</span> {a.video.title}</span>
              <a href={VIDEO_URL} target="_blank" rel="noopener noreferrer" className={`${styles.textLink} inline-flex min-h-11 items-center gap-1.5`}>
                {a.video.link}<ArrowUpRight className="w-3.5 h-3.5" aria-hidden="true" />
              </a>
            </figcaption>
          </figure>
        </div>
        <ul className={styles.achievementGrid}>
          {a.items.map((item, i) => (
            <li key={item.image}>
              <button
                type="button"
                aria-label={`${item.name} — ${a.open}`}
                onClick={() => { setOpen(item); dialog.current?.showModal(); }}
                className={`${styles.achievementCard}`}
              >
                <img src={`/achievements/${item.image}.webp`} alt="" width={1920} height={1080} loading="lazy" decoding="async" />
                <span className={`${styles.catchAccent} ${styles.metadata} font-mono-data`}>{String(i + 1).padStart(2, "0")}</span>
                <span className={styles.compact}>{item.name}</span>
              </button>
            </li>
          ))}
        </ul>
      </div>
      <dialog
        ref={dialog}
        aria-label={open?.name}
        onClose={() => setOpen(null)}
        onClick={(e) => { if (e.target === dialog.current) dialog.current?.close(); }}
        className={styles.achievementDialog}
      >
        {open && (
          <>
            <img src={`/achievements/${open.image}.webp`} alt={open.name} />
            <div className={styles.achievementDialogBar}>
              <p className={styles.compact}>{open.name}</p>
              <button type="button" onClick={() => dialog.current?.close()} className={`${styles.textLink} ${styles.compact} min-h-11 shrink-0`}>{a.close}</button>
            </div>
          </>
        )}
      </dialog>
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

function ProcessOverview() {
  const { t } = useT();
  const contentRef = useRef<HTMLDivElement>(null);
  const inView = useInView(contentRef, { margin: "0px 0px -12% 0px" });
  const process = t.landing.process;
  return (
    <section id="process" aria-labelledby="process-title" className={styles.chapterSection}>
      <div ref={contentRef} data-landing-center className={`${styles.chapterContent} ${styles.chapterStack} ${styles.processChapter}`}>
        <div>
          <ChapterHeading id="process-title" num="05" title={process.title} />
          <p className={styles.processSubtitle}>{process.kicker}</p>
        </div>
        <ProcessDiagram copy={process} inView={inView} />
        <ProcessDemos copy={process.demos} />
      </div>
    </section>
  );
}

function PartnerStrip() {
  const { t } = useT();
  return (
    <div className={styles.partnerStrip}>
      <p className={`${styles.groupLabel} font-mono-data`}>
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
              <h3 id="epilogue-recognition-title" className={`${styles.subheading} mb-2 font-display`}>
              {t.landing.epilogue.recognitionLabel}
            </h3>
            <div className="space-y-2">
              {t.landing.epilogue.recognition.map((award, i) => {
                const Icon = AWARD_ICONS[i];
                return (
                  <div key={i} className="flex items-start gap-3">
                    <Icon className={`w-4 h-4 mt-1 flex-shrink-0 ${AWARD_COLORS[i]}`} />
                    <div>
                        <p className={`${styles.compact} font-medium`}>{award.title}</p>
                        <p className={`${styles.compact} ${styles.muted} mt-1`}>{award.sub}</p>
                    </div>
                  </div>
                );
              })}
            </div>
          </section>

          {/* Team */}
          <div id="team" className="scroll-mt-24">
            <p className={`${styles.groupLabel} font-mono-data`}>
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
                      className={`${styles.textLink} ${styles.metadata}`}
                    >
                      {member.name}
                    </a>
                  ) : (
                    <span className={`${styles.muted} ${styles.metadata}`}>{member.name}</span>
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
  const animated = !useReducedMotion();
  const canAnimateCan = animated && state.mode === "full";
  const batch = lot?.batches[0];
  const source = stageOf(batch?.trace, 1);
  const inventory = stageOf(batch?.trace, 2);
  const manufacturing = stageOf(batch?.trace, 3);
  const warehouse = stageOf(lot?.lotTraces, 4);
  const distribution = stageOf(lot?.lotTraces, 5);

  return (
    <LandingScroll animated={animated} className={styles.landing}>
      <LandingOcean state={state} onReady={onReady} />
      <Hero source={source} animated={animated} />
      <TheCatch source={source} lot={lot} />
      <TheFactory inventory={inventory} manufacturing={manufacturing} lot={lot} />
      <TheProof {...{ source, inventory, manufacturing, warehouse, distribution }} />
      <YourTurn animated={canAnimateCan} />
      <ProcessOverview />
      <Voyage />
      <Expansion map={expansionMap} />
      <Achievements />
      {SHOW_LANDING_EPILOGUE && <Epilogue />}
    </LandingScroll>
  );
}
