"use client";

/* The chapters under the hero. Each one makes a single claim from TORO-01's
   own record and shows one picture that proves it; the rules are in
   docs/LANDING-REDESIGN.md, "Current design rules". */

import { ArrowUpRight, Play } from "lucide-react";
import { useInView, useReducedMotion } from "framer-motion";
import dynamic from "next/dynamic";
import { useEffect, useRef, useState, type ReactNode } from "react";
import LazySection from "@/components/LazySection";
import { CanIllustration } from "@/components/LandingSkeleton";
import { useT } from "@/src/lib/i18n";
import { solscanAccountUrl, solscanTxUrl } from "@/src/lib/toro";
import type { ProductLot, TraceStage } from "@/src/lib/trace";
import { localizeTraceValue } from "@/src/locales/trace";
import ProcessDemos, { TORO_DEMO_VIDEO_ID } from "./ProcessDemos";
import { RouteLink as Link } from "./RouteTransition";
import styles from "./landing-story.module.css";

const Can3D = dynamic(() => import("@/components/Can3D"), {
  ssr: false,
  loading: () => <CanIllustration />,
});

const detail = (trace: TraceStage | undefined, key: string) => String(trace?.details[key] ?? "–");
const shortSignature = (signature: string) => `${signature.slice(0, 4)}…${signature.slice(-4)}`;

function Figures({ items }: { items: [label: string, value: ReactNode][] }) {
  return (
    <dl data-rise="160" className={styles.figures}>
      {items.map(([label, value]) => (
        <div key={label}><dt>{label}</dt><dd>{value}</dd></div>
      ))}
    </dl>
  );
}

const Hook = () => (
  <svg className={styles.hook} viewBox="0 0 20 28" fill="none" aria-hidden="true">
    <circle cx="13" cy="3" r="2" />
    <path d="M13 5v13a5 5 0 0 1-10 0v-3l3 3" />
  </svg>
);

/* How far the main line hangs above column i, 0 at the floats and 1 mid-span.
   Branch lines sit 2% into each fifth of the width. */
const sagAt = (i: number) => {
  const x = 0.02 + i * 0.2;
  return (4 * x * (1 - x)).toFixed(3);
};

/* The open sea is the picture. */
export function Catch({ source }: { source?: TraceStage }) {
  const { t, locale } = useT();
  const c = t.landing.catchChapter;
  const value = (key: string) => localizeTraceValue(locale, key, detail(source, key));
  return (
    <section id="catch" data-rope-out="~0.72 -0.1, ~0.66 0.5" data-landing-center aria-labelledby="catch-title" className={`${styles.chapter} ${styles.catch}`}>
      <h2 id="catch-title">{c.title(value("Fish Species"), value("Fishing Method").toLowerCase(), detail(source, "Region"))}</h2>
      <div id="about" className={styles.foot}>
        <p data-rise="80" className={styles.lead}>{c.body}</p>
        <Figures items={[
          [c.spec.weight, <>{detail(source, "Catch Weight (kg)")} <small>kg</small></>],
          [c.spec.date, detail(source, "Catch Date")],
          [c.spec.area, value("Catch Area")],
        ]} />
      </div>
    </section>
  );
}

/* The field app, playing on a phone. */
export function Factory({ lot, manufacturing }: { lot: ProductLot | null; manufacturing?: TraceStage }) {
  const { t } = useT();
  const c = t.landing.factoryChapter;
  const [playing, setPlaying] = useState(false);
  return (
    <section id="factory" data-landing-center aria-labelledby="factory-title" className={`${styles.chapter} ${styles.factory}`}>
      <h2 id="factory-title">{c.title}</h2>
      <div data-rise="120" data-rope-in="0.5 0.02" data-rope-out="0.5 0.98" className={styles.phone}>
        {playing ? (
          <iframe
            src={`https://www.youtube-nocookie.com/embed/${TORO_DEMO_VIDEO_ID}?rel=0&playsinline=1&autoplay=1`}
            title={c.videoCaption}
            allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share"
            allowFullScreen
          />
        ) : (
          <button type="button" aria-label={c.videoCaption} onClick={() => setPlaying(true)}>
            <img src={`https://i.ytimg.com/vi/${TORO_DEMO_VIDEO_ID}/maxresdefault.jpg`} alt="" loading="lazy" decoding="async" />
            <span><Play size={22} fill="currentColor" aria-hidden="true" /></span>
          </button>
        )}
      </div>
      <div className={styles.factoryText}>
        <p data-rise="80" className={styles.lead}>{c.body}</p>
        <Figures items={[
          [c.input, <>{detail(manufacturing, "Input Weight (kg)")} <small>kg</small></>],
          [c.output, lot?.totalCans?.toLocaleString("en-US") ?? "–"],
          [c.wastage, <>{detail(manufacturing, "Wastage (kg)")} <small>kg</small></>],
        ]} />
      </div>
    </section>
  );
}

/* TORO-01 was caught by longline, so its five records hang from one: a main line
   between two floats, one branch line and hook per signature. */
export function Proof({ source, inventory, manufacturing, warehouse, distribution }: Record<
  "source" | "inventory" | "manufacturing" | "warehouse" | "distribution", TraceStage | undefined
>) {
  const { t, locale } = useT();
  const c = t.landing.proofChapter;
  const rows = [
    { step: c.steps.catch, trace: source, place: detail(source, "Region"), date: detail(source, "Catch Date") },
    { step: c.steps.cold, trace: inventory, place: localizeTraceValue(locale, "Inventory Location", detail(inventory, "Inventory Location")), date: detail(inventory, "Inventory Received") },
    { step: c.steps.production, trace: manufacturing, place: detail(manufacturing, "Factory Name"), date: detail(manufacturing, "Production Date") },
    { step: c.steps.warehouse, trace: warehouse, place: `${detail(warehouse, "Warehouse Name")}, ${detail(warehouse, "Storage Temp (°C)")}°C`, date: detail(warehouse, "Storage Start") },
    { step: c.steps.shipment, trace: distribution, place: detail(distribution, "Shipment Code"), date: detail(distribution, "Departure Date") },
  ];
  return (
    <section id="proof" data-landing-center aria-labelledby="proof-title" className={`${styles.chapter} ${styles.proof}`}>
      <header id="docs">
        <h2 id="proof-title">{c.title}</h2>
        <p data-rise="80" className={styles.lead}>{c.body}</p>
      </header>
      <div data-rise="160" data-rope-in="1 0" data-rope-out="0 0, ~-0.022 0.8" className={styles.longline}>
        <svg className={styles.mainline} viewBox="0 0 100 100" preserveAspectRatio="none" aria-hidden="true">
          <path d="M0 0Q50 200 100 0" />
        </svg>
        <ol role="list">
          {rows.map(({ step, trace, place, date }, i) => (
            <li key={step} style={{ "--sag": sagAt(i) } as React.CSSProperties}>
              <a href={trace?.txHash ? solscanTxUrl(trace.txHash) : solscanAccountUrl()} target="_blank" rel="noopener noreferrer">
                <Hook />
                <strong>{step}</strong>
                <span>{place}</span>
                <span>{date}</span>
                <code className="font-mono-data">
                  {trace?.txHash ? shortSignature(trace.txHash) : "–"}
                  <ArrowUpRight size={16} aria-hidden="true" />
                </code>
              </a>
            </li>
          ))}
        </ol>
      </div>
    </section>
  );
}

/* The can itself. */
export function YourTurn({ code, animated }: { code: string; animated: boolean }) {
  const { t } = useT();
  const c = t.landing.yourTurn;
  const can = useRef<HTMLDivElement>(null);
  const inView = useInView(can);
  return (
    <section id="your-turn" data-landing-center aria-labelledby="your-turn-title" className={`${styles.chapter} ${styles.turn}`}>
      <h2 id="your-turn-title">{c.title}</h2>
      <div ref={can} data-rope-in="0.5 0.12" data-rope-out="0.5 0.88" className={styles.can}>
        {animated ? (
          <LazySection minHeight={0} rootMargin="160px" className="h-full" fallback={<CanIllustration />}>
            <Can3D active={inView} />
          </LazySection>
        ) : <CanIllustration />}
      </div>
      <div data-rise="120" className={styles.scan}>
        <img src="/toro-01-qr.png" alt={c.qrAlt(code)} width={256} height={256} loading="lazy" decoding="async" />
        <div>
          <p className={styles.lead}>{c.body}</p>
          <div className={styles.actions}>
            <Link href={`/explorer/${code}`} prefetch={false} className={`${styles.button} buoy`}>{c.cta(code)}</Link>
            <a href={solscanAccountUrl()} target="_blank" rel="noopener noreferrer" className={`${styles.link} drift`}>
              <span>{c.solscan}</span><ArrowUpRight size={16} aria-hidden="true" />
            </a>
          </div>
        </div>
      </div>
    </section>
  );
}

const STAGES = ["source", "production", "inbound", "packaging", "outbound"] as const;
const SIGNERS = [
  ["entry", "M4 30C18 4 24 6 20 24S30 40 42 18 52 8 50 24s14 10 24-4 14-8 12 4 16 8 34-2"],
  ["inspection", "M6 14c16-8 26-6 18 8S8 36 20 30 44 8 50 12s-8 22 4 18S74 10 80 16s2 18 14 10 16-6 26-4"],
  ["manager", "M4 34 22 6l6 26L46 8l2 24c14 0 12-18 22-16s-4 18 8 14 18-16 42-14"],
] as const;

/* One record, signed three times, then the next stage's. */
export function Process() {
  const { t } = useT();
  const c = t.landing.process;
  const card = useRef<HTMLDivElement>(null);
  const inView = useInView(card, { amount: 0.4 });
  const still = useReducedMotion();
  const [stage, setStage] = useState(0);
  useEffect(() => {
    if (!inView || still) return;
    const next = setInterval(() => setStage((s) => (s + 1) % STAGES.length), 5200);
    return () => clearInterval(next);
  }, [inView, still]);
  return (
    <section id="process" data-landing-center aria-labelledby="process-title" className={`${styles.chapter} ${styles.process}`}>
      <div ref={card} data-rise="120" data-rope-in="~-0.07 0.1" className={styles.record} aria-hidden="true">
        <div key={stage} data-signing={inView && !still} className={styles.recordPage}>
          <p>{c.stages[STAGES[stage]]}</p>
          <ul role="list">
            {SIGNERS.map(([role, path], i) => (
              <li key={role} style={{ "--turn": i } as React.CSSProperties}>
                <svg viewBox="0 0 124 44" fill="none"><path d={path} pathLength={1} /></svg>
                <span>{c.roles[role]}</span>
              </li>
            ))}
          </ul>
        </div>
        <div data-rope-in="0 0.5" data-rope-out="1 0.5" className={styles.recordProgress}>
          {STAGES.map((id, i) => <i key={id} data-on={i <= stage} />)}
        </div>
      </div>
      <div className={styles.processText}>
        <h2 id="process-title">{c.title}</h2>
        <div data-rise="80">
          <p className={styles.lead}>{c.body}</p>
          <p className={styles.note}>{c.note}</p>
          <ProcessDemos copy={c.demos} />
        </div>
      </div>
    </section>
  );
}

/* Five phases on one calendar, June 2026 to December 2027. A pencilled arrow
   shows where TORO is now; to move it, change CURRENT_PHASE. */
const MONTHS = 19;
const CURRENT_PHASE = 1;
export function Voyage() {
  const { t } = useT();
  const c = t.landing.voyage;
  const chart = useRef<HTMLOListElement>(null);
  const seen = useInView(chart, { once: true, amount: 0.35 });
  return (
    <section id="voyage" data-landing-center aria-labelledby="voyage-title" className={`${styles.chapter} ${styles.voyage}`}>
      <h2 id="voyage-title">{c.title}</h2>
      <ol ref={chart} role="list" data-rise="120" data-drawn={seen} data-rope-in="~0.93 0" className={styles.calendar}>
        {c.phases.map((phase, i) => (
          <li
            key={phase.title}
            data-rope-in={i === c.phases.length - 1 ? "1 0" : undefined}
            data-status={i < CURRENT_PHASE ? "done" : i === CURRENT_PHASE ? "active" : "ahead"}
            aria-current={i === CURRENT_PHASE ? "step" : undefined}
            style={{ "--from": phase.from / MONTHS, "--span": (phase.to - phase.from) / MONTHS } as React.CSSProperties}
          >
            <div>
              <strong>{phase.title}</strong>
              <span>{phase.dates}</span>
            </div>
            {i === CURRENT_PHASE && (
              <p className={styles.here}>
                <svg viewBox="0 0 120 60" fill="none" aria-hidden="true">
                  <path d="M114 46C92 58 66 54 62 38s22-20 26-4S50 58 8 22M11 44 8 22l22 3" pathLength={1} />
                </svg>
                <span>{c.youAreHere}</span>
              </p>
            )}
          </li>
        ))}
      </ol>
    </section>
  );
}

export function Expansion({ map }: { map: ReactNode }) {
  const { t } = useT();
  const c = t.landing.expansion;
  return (
    <section id="expansion" data-landing-center aria-labelledby="expansion-title" className={`${styles.chapter} ${styles.expansion}`}>
      <h2 id="expansion-title">{c.title}</h2>
      <div data-rise="80" className={styles.map} role="img" aria-label={c.mapLabel}>{map}</div>
      <div data-rise="160" className={styles.expansionText}>
        <p className={styles.lead}>{c.body}</p>
        <Link href="/contact" className={`${styles.button} buoy`}>{c.cta}</Link>
      </div>
    </section>
  );
}

const VIDEO_URL = "https://www.facebook.com/share/v/1D1Abp9fiK/";
const VIDEO_EMBED = `https://www.facebook.com/plugins/video.php?href=${encodeURIComponent("https://www.facebook.com/reel/2051468158900000")}&show_text=false`;

/* One large picture; the list chooses what it shows. */
export function Achievements() {
  const { t } = useT();
  const a = t.achievements;
  const [shown, setShown] = useState(-1);
  const dialog = useRef<HTMLDialogElement>(null);
  const item = a.items[shown];
  return (
    <section id="achievements" data-landing-center aria-labelledby="achievements-title" className={`${styles.chapter} ${styles.achievements}`}>
      <h2 id="achievements-title">{a.title}</h2>
      <div data-rise="80" className={styles.stage}>
        {item ? (
          <button type="button" key={item.image} aria-label={`${item.name}: ${a.open}`} onClick={() => dialog.current?.showModal()}>
            <img src={`/achievements/${item.image}.webp`} alt={item.name} />
          </button>
        ) : (
          <iframe
            src={VIDEO_EMBED}
            title={a.video.title}
            loading="lazy"
            allow="autoplay; clipboard-write; encrypted-media; picture-in-picture; web-share"
            allowFullScreen
          />
        )}
      </div>
      <ul role="list" data-rise="160" className={styles.awards}>
        {[a.video.title, ...a.items.map(({ name }) => name)].map((name, i) => (
          <li key={name}>
            <button type="button" aria-pressed={shown === i - 1} onClick={() => setShown(i - 1)}>{name}</button>
          </li>
        ))}
        <li className={styles.awardsLink}>
          <a href={VIDEO_URL} target="_blank" rel="noopener noreferrer" className={`${styles.link} drift`}>
            <span>{a.video.link}</span><ArrowUpRight size={16} aria-hidden="true" />
          </a>
        </li>
      </ul>
      <dialog
        ref={dialog}
        aria-label={item?.name}
        onClick={(e) => { if (e.target === dialog.current) dialog.current?.close(); }}
        onWheel={(e) => e.stopPropagation()}
        className={styles.dialog}
      >
        {item && <img src={`/achievements/${item.image}.webp`} alt={item.name} />}
        <div>
          <p>{item?.name}</p>
          <button type="button" onClick={() => dialog.current?.close()} className={`${styles.link} drift`}>{a.close}</button>
        </div>
      </dialog>
    </section>
  );
}
