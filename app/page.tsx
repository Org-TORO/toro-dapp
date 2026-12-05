"use client";

import { useRouter } from "next/navigation";
import { useState, useEffect, useRef } from "react";
import { easeInOut, motion, useInView, useReducedMotion, useScroll, useTransform } from "framer-motion";
import { ArrowDown, ArrowUpRight, Snowflake, Trophy } from "lucide-react";
import dynamic from "next/dynamic";
import LazySection from "@/components/LazySection";
import LandingOcean, { OceanLoadingScreen, useLandingOcean } from "@/components/LandingOcean";
import LandingSkeleton, { CanIllustration } from "@/components/LandingSkeleton";
import LandingScroll from "@/components/LandingScroll";
import styles from "./landing-content.module.css";

const Can3D = dynamic(() => import("@/components/Can3D"), {
  ssr: false,
  loading: () => <LandingSkeleton />,
});
const mapSkeleton = <LandingSkeleton className="aspect-[1000/520] w-full rounded-2xl" />;
const ExpansionMap = dynamic(() => import("@/components/ExpansionMap"), {
  ssr: false,
  loading: () => mapSkeleton,
});
import StampButton from "@/components/StampButton";
import { useT } from "@/src/lib/i18n";
import traceIndex from "@/src/data/traceIndex.json";
import { explorerUrl } from "@/src/lib/trace";
import { PROGRAM_ID, solscanAccountUrl } from "@/src/lib/toro";

/* ════════════════════════════════════════════════════════════════════
   ONE CAN, ONE JOURNEY · the landing page tells the true story of
   lot TORO-01 straight from the on-chain index. If the demo data is
   re-seeded and re-indexed, this page updates itself.
   Design brief: docs/LANDING-REDESIGN.md
   ════════════════════════════════════════════════════════════════════ */

const STORY_LOT_CODE = "TORO-01";
const TRACE_URL = "https://toro-dapp.vercel.app/explorer/TORO-01";
const PROGRAM_URL = solscanAccountUrl();

const index = traceIndex as unknown as {
  lots: Record<string, any>;
};

const lot = index.lots[STORY_LOT_CODE];
const batch = lot?.batches?.[0];

const stageOf = (traces: any[] | undefined, stage: number) =>
  traces?.find((t) => t.stage === stage);

const source = stageOf(batch?.trace, 1);
const inventory = stageOf(batch?.trace, 2);
const manufacturing = stageOf(batch?.trace, 3);
const warehouse = stageOf(lot?.lotTraces, 4);
const distribution = stageOf(lot?.lotTraces, 5);

const d = (trace: any, key: string) =>
  (trace?.details?.[key] as string | number | undefined) ?? "…";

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

function Signature({ trace, label }: { trace: any; label: string }) {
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

function Hero({ loading }: { loading: boolean }) {
  const { t } = useT();
  const heroRef = useRef<HTMLElement>(null);
  const reduceMotion = useReducedMotion();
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
        data-loading={loading}
        style={reduceMotion ? undefined : { opacity, y: copyY }}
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
          style={reduceMotion ? undefined : { visibility: cueVisibility }}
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

function TheCatch() {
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

function TheFactory() {
  const { t } = useT();
  const contentRef = useRef<HTMLDivElement>(null);
  const inView = useInView(contentRef, { amount: 0.5 });
  const [videoLoaded, setVideoLoaded] = useState(false);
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
              {!videoLoaded && <LandingSkeleton className="h-full w-full" />}
              <LazySection minHeight={0} rootMargin="300px" className="absolute inset-0">
                <iframe
                  src={`https://www.youtube-nocookie.com/embed/${demoVideoId}?rel=0`}
                  title={videoCaption}
                  onLoad={() => setVideoLoaded(true)}
                  allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share"
                  allowFullScreen
                  className={`${styles.factoryPlayer} ${videoLoaded ? "" : "opacity-0"}`}
                />
              </LazySection>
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

function TheProof() {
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

const qrSkeleton = <LandingSkeleton className={styles.traceQr} />;

function TraceQr() {
  const [qr, setQr] = useState<string | null>(null);

  useEffect(() => {
    let active = true;
    void import("qrcode")
      .then(({ default: QRCode }) => QRCode.toDataURL(TRACE_URL, {
        width: 220,
        margin: 1,
        color: { dark: "#0a1628", light: "#ffffff" },
      }))
      .then((url) => { if (active) setQr(url); })
      .catch(() => { if (active) setQr(""); });
    return () => { active = false; };
  }, []);

  if (qr === null) return qrSkeleton;
  if (!qr) return null;

  return (
    <motion.div
      initial={{ opacity: 0, scale: 0.9 }}
      whileInView={{ opacity: 1, scale: 1 }}
      viewport={{ once: true }}
      transition={{ duration: 0.6 }}
      className={`${styles.traceQr} rounded-2xl bg-white p-2`}
    >
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img src={qr} alt={`Trace ${STORY_LOT_CODE}`} className="size-full" />
    </motion.div>
  );
}

function YourTurn({ onTraceClick, oceanMode }: {
  onTraceClick: () => void;
  oceanMode: "loading" | "lite" | "full";
}) {
  const { t } = useT();
  return (
    <section id="your-turn" aria-labelledby="your-turn-title" className={styles.chapterSection}>
      <div data-landing-center className={`${styles.chapterContent} ${styles.chapterSplit}`}>
        <div className={styles.chapterStack}>
          <ChapterHeading id="your-turn-title" num="04" kicker={t.landing.yourTurn.kicker}
            title={<>{t.landing.yourTurn.titleA} <em className={styles.goldEmphasis}>{t.landing.yourTurn.titleEm}</em> {t.landing.yourTurn.titleB}</>} />
          <p className={styles.chapterBody}>{t.landing.yourTurn.body}</p>
          <div className={styles.traceActions}>
            <LazySection minHeight={0} fallback={qrSkeleton}>
              <TraceQr />
            </LazySection>

            <div className="flex flex-col items-start gap-3">
              <button
                onClick={onTraceClick}
                className="rounded-xl bg-ocean px-4 py-2.5 font-semibold text-white transition-colors hover:bg-ocean/80"
              >
                {t.landing.yourTurn.cta(STORY_LOT_CODE)}
              </button>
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
        <LazySection minHeight={0} className={styles.traceCan} fallback={<LandingSkeleton />}>
          {oceanMode === "loading" && <LandingSkeleton />}
          {oceanMode === "lite" && <CanIllustration />}
          {oceanMode === "full" && <Can3D traceUrl={TRACE_URL} />}
        </LazySection>
      </div>
    </section>
  );
}


/* ═══ THE VOYAGE · roadmap as a nautical chart ═══ */

/* The charted course: a winding sea route through five ports.
   Port coordinates must match the phase nodes in the cards below. */
const ROUTE =
  "M 60 210 C 140 70, 230 70, 300 185 C 370 300, 430 50, 520 125 C 610 200, 640 340, 760 265 C 880 190, 890 40, 1000 145 C 1065 215, 1100 160, 1140 185";

const PORTS = [
  { x: 60, y: 210 },
  { x: 300, y: 185 }, // active phase · "you are here"
  { x: 520, y: 125 },
  { x: 760, y: 265 },
  { x: 1000, y: 145 },
];

function Voyage() {
  const { t } = useT();
  const phases = t.landing.voyage.phases;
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
    const update = () => setChartScale(el.clientWidth / 1200);
    update();
    window.addEventListener("resize", update);
    return () => window.removeEventListener("resize", update);
  }, []);

  const scaledRoute = ROUTE.replace(/-?\d+(\.\d+)?/g, (m) =>
    `${parseFloat(m) * chartScale}`
  );

  useEffect(() => {
    const el = routeRef.current;
    if (!el) return;
    const L = el.getTotalLength();
    const target = PORTS[1];
    let best = 0;
    let bestDist = Infinity;
    for (let i = 0; i <= 400; i++) {
      const f = i / 400;
      const p = el.getPointAtLength(f * L);
      const dd = (p.x - target.x) ** 2 + (p.y - target.y) ** 2;
      if (dd < bestDist) {
        bestDist = dd;
        best = f;
      }
    }
    setActiveAt(best);
  }, []);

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
      ref={ref}
      id="voyage"
      aria-labelledby="voyage-title"
      className={styles.chapterSection}
    >
      {/* water ambience */}
      <div aria-hidden className="absolute inset-0 pointer-events-none">
        <div className="absolute top-0 left-1/2 -translate-x-1/2 w-[50rem] h-64 bg-ocean/[0.06] rounded-full blur-[120px]" />
      </div>

      <div data-landing-center className={`${styles.chapterContent} ${styles.chapterStack}`}>
        <ChapterHeading id="voyage-title" num="05" kicker={t.landing.voyage.kicker}
          title={<>{t.landing.voyage.titleA} <em className={styles.goldEmphasis}>{t.landing.voyage.titleEm}</em></>} />

        {/* The chart */}
        <div ref={chartRef} className={styles.voyageChart}>
          <svg
            viewBox="0 0 1200 400"
            className="absolute inset-0 w-full h-full"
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

            {/* traveled course: glowing ocean→gold beam */}
            <motion.path
              d={ROUTE}
              stroke="url(#voyageGradient)"
              strokeWidth="3"
              strokeLinecap="round"
              style={{ pathLength: beamPathLength }}
            />
            <defs>
              <linearGradient id="voyageGradient" x1="0" y1="0" x2="1200" y2="0" gradientUnits="userSpaceOnUse">
                <stop offset="0" stopColor="#3e96cc" />
                <stop offset="1" stopColor="#ffc354" />
              </linearGradient>
            </defs>

            {/* ports */}
            {PORTS.map((p, i) => {
              const status = phases[i].status;
              return (
                <g key={i} transform={`translate(${p.x} ${p.y})`}>
                  {status === "active" && (
                    <motion.circle
                      r="7"
                      fill="none"
                      stroke="#3e96cc"
                      strokeWidth="1.5"
                      animate={{ r: [7, 16], opacity: [0.7, 0] }}
                      transition={{ duration: 1.8, repeat: Infinity, ease: "easeOut" }}
                    />
                  )}
                  <circle
                    r={status === "active" ? 6 : 5}
                    fill={status === "done" ? "#ffc354" : status === "active" ? "#3e96cc" : "#0f1e36"}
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
                </g>
              );
            })}
          </svg>

          {/* the ship: sails along the route, rotated with the current bearing */}
          {canSail && (
          <motion.div
            className="absolute top-0 left-0 w-full h-full pointer-events-none"
            style={
              {
                offsetPath: `path("${scaledRoute}")`,
                offsetDistance: shipDistance,
                offsetRotate: "auto",
              } as unknown as React.CSSProperties
            }
          >
            <div className="relative -translate-x-1/2 -translate-y-1/2">
              <span className="absolute inline-flex w-6 h-6 -left-3 -top-3 rounded-full bg-gold/40 animate-ping" />
              <svg width="22" height="22" viewBox="0 0 22 22" className="relative drop-shadow-[0_0_10px_rgba(255,195,84,0.8)]">
                {/* little ship pointing +x, rides the route tangent */}
                <path d="M 19 11 L 3 4 L 7 11 L 3 18 Z" fill="#ffc354" />
              </svg>
            </div>
          </motion.div>
          )}

          {/* YOU ARE HERE tag at the active port (port 2 = 25% across, 185/400 down) */}
          <motion.div
            initial={{ opacity: 0, y: 6 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ delay: 1.1, duration: 0.5 }}
            className="absolute"
            style={{ left: "25%", top: "46.25%", transform: "translate(-50%, -100%)" }}
          >
            <span className="font-mono-data text-[10px] tracking-[0.25em] uppercase text-ocean bg-ocean/10 border border-ocean/25 rounded-full px-3 py-1 whitespace-nowrap">
              {t.landing.voyage.youAreHere}
            </span>
          </motion.div>
        </div>

        <div className={styles.voyagePhases}>
          {phases.map((p, i) => (
            <motion.div
              key={p.n}
              initial={{ opacity: 0, y: 24 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, margin: "-60px" }}
              transition={{ delay: i * 0.1, duration: 0.6 }}
              className="relative min-w-0 border-t border-white/15 pt-2"
            >
              <span
                aria-hidden
                className={`font-display italic text-4xl leading-none absolute top-1 right-0 select-none ${
                  p.status === "active"
                    ? "text-ocean/30"
                    : p.status === "done"
                      ? "text-gold/20"
                      : "text-white/[0.06]"
                }`}
              >
                {p.n}
              </span>
              <div className="relative">
                <p
                  className={`font-semibold text-sm mb-1 ${
                    p.status === "active" ? "text-white" : p.status === "done" ? "text-white/85" : "text-white/40"
                  }`}
                >
                  {p.title}
                </p>
                <p className="font-mono-data text-[11px] text-white/65 mb-1">{p.dates}</p>
                <p
                  className={`font-mono-data text-[11px] tracking-[0.2em] uppercase ${
                    p.status === "done"
                      ? "text-gold"
                      : p.status === "active"
                        ? "text-ocean"
                        : p.status === "next"
                          ? "text-white/40"
                          : "text-white/20"
                  }`}
                >
                  {p.status === "done" && t.landing.voyage.statusLabels.done}
                  {p.status === "active" && t.landing.voyage.statusLabels.active}
                  {p.status === "next" && t.landing.voyage.statusLabels.next}
                  {p.status === "upcoming" && t.landing.voyage.statusLabels.upcoming}
                </p>
              </div>
            </motion.div>
          ))}
        </div>
      </div>
    </section>
  );
}

/* ═══ EXPANSION · where the lanes lead next ═══ */

function Expansion() {
  const { t } = useT();
  return (
    <section id="expansion" aria-labelledby="expansion-title" className={styles.chapterSection}>
      <div data-landing-center className={`${styles.chapterContent} ${styles.chapterSplit}`}>
        <div className={styles.chapterStack}>
          <ChapterHeading id="expansion-title" num="06" kicker={t.landing.expansion.kicker}
            title={<>{t.landing.expansion.titleA} <em className={styles.goldEmphasis}>{t.landing.expansion.titleEm}</em></>} />
          <p className={styles.chapterBody}>{t.landing.expansion.body}</p>
          <div><StampButton href="/contact">{t.landing.expansion.cta}</StampButton></div>
        </div>
        <LazySection minHeight={0} className={styles.expansionMap} fallback={mapSkeleton}>
          <ExpansionMap />
        </LazySection>
      </div>
    </section>
  );
}

/* ═══ PARTNERS · full-bleed marquee with edge fades ═══ */

const partners = [
  "/partner/BK START.png",
  "/partner/IEC.png",
  "/partner/NExus.png",
  "/partner/SPT.png",
  "/partner/superteam-logo-white.svg",
];

function PartnerStrip() {
  const { t } = useT();
  return (
    <div className={styles.partnerStrip}>
      <p className="font-mono-data text-[11px] tracking-[0.3em] uppercase text-white/65 mb-2">
        {t.landing.epilogue.partnersLabel}
      </p>
      <div
        className={styles.partnerWindow}
      >
        <div className={`${styles.partnerTrack} motion-safe:animate-scroll`} style={{ animationDuration: "40s" }}>
          {[0, 1].map((copy) => (
            <div key={copy} className={styles.partnerSet} aria-hidden={copy === 1}>
              {partners.map((logo, i) => (
                <div key={`${copy}-${i}`} className={styles.partnerLogo}>
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img
                    src={logo}
                    alt=""
                    loading="lazy"
                    decoding="async"
                    draggable={false}
                    className="h-full max-w-full object-contain opacity-65 hover:opacity-100 transition-opacity duration-300"
                  />
                </div>
              ))}
            </div>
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
        <ChapterHeading id="epilogue-title" num="07" title={t.landing.epilogue.title} />
        <PartnerStrip />

        <div className={`${styles.chapterSplit} ${styles.chapterPanel}`}>
          {/* Recognition */}
          <div>
            <p className="font-mono-data text-[11px] tracking-[0.3em] uppercase text-white/65 mb-2">
              {t.landing.epilogue.recognitionLabel}
            </p>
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
          </div>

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

export default function LandingPage() {
  const router = useRouter();
  const { state, onReady } = useLandingOcean();

  const handleTraceClick = () => {
    router.push(`/explorer/${STORY_LOT_CODE}`);
  };

  return (
    <>
      {state.mode === "loading" && <OceanLoadingScreen />}
      <LandingScroll>
        <LandingOcean state={state} onReady={onReady} />
        <Hero loading={state.mode === "loading"} />
        <TheCatch />
        <TheFactory />
        <TheProof />
        <YourTurn onTraceClick={handleTraceClick} oceanMode={state.mode} />
        <Voyage />
        <Expansion />
        <Epilogue />
      </LandingScroll>
    </>
  );
}
