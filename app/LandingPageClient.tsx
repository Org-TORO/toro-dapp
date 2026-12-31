"use client";

import { useRef, type ReactNode } from "react";
import { easeInOut, motion, useInView, useReducedMotion, useScroll, useTransform } from "framer-motion";
import { ArrowDown, Trophy } from "lucide-react";
import LandingOcean, { useLandingOcean } from "@/components/LandingOcean";
import LandingScroll from "@/components/LandingScroll";
import StoryRope from "@/components/StoryRope";
import { useSurfacing } from "@/components/useSurfacing";
import { useT } from "@/src/lib/i18n";
import { SHOW_LANDING_EPILOGUE } from "@/src/lib/landing";
import type { ProductLot, TraceStage } from "@/src/lib/trace";
import { Achievements, Catch, Expansion, Factory, Process, Proof, Voyage, YourTurn } from "./LandingChapters";
import styles from "./landing-content.module.css";

/* ════════════════════════════════════════════════════════════════════
   ONE CAN, ONE JOURNEY · the landing page tells the true story of
   lot TORO-01 straight from the on-chain index. If the demo data is
   re-seeded and re-indexed, this page updates itself.
   Design brief: docs/LANDING-REDESIGN.md
   ════════════════════════════════════════════════════════════════════ */

const STORY_LOT_CODE = "TORO-01";
const stageOf = (traces: TraceStage[] | undefined, stage: number) =>
  traces?.find((trace) => trace.stage === stage);

/* ═══ CHAPTER 0 · THE CAN ═══ */

function Hero({ source, animated, shown }: { source: TraceStage | undefined; animated: boolean; shown: boolean }) {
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
        data-in-view={shown && inView}
        style={!animated || reduceMotion ? undefined : { opacity, y: copyY }}
      >
        <div>
          <h1 className={`${styles.heroTitle} font-display`}>
            <span>{t.landing.hero.line1}</span>{" "}
            <span>
              {t.landing.hero.em}{" "}
              {t.landing.hero.line2}
            </span>
          </h1>
        </div>

        <motion.div
          className={styles.heroFooter}
          style={!animated || reduceMotion ? undefined : { visibility: cueVisibility }}
        >
          <div className={styles.heroDetails}>
            <p>{t.landing.hero.body(String(source?.details["Region"] ?? ""))}</p>
            <p className={styles.heroLot}>{t.landing.hero.small(STORY_LOT_CODE)}</p>
          </div>
          <a href="#catch" className={`${styles.heroDive} buoy`}>
            <ArrowDown aria-hidden="true" size={16} />
            {t.landing.hero.scrollCue}
          </a>
        </motion.div>
      </motion.div>
    </section>
  );
}

/* ═══ EPILOGUE · partners, recognition, crew (hidden, see SHOW_LANDING_EPILOGUE) ═══ */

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
        <h2 id="epilogue-title" className="font-display">{t.landing.epilogue.title}</h2>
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
                      className={`${styles.textLink} drift ${styles.metadata}`}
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
  const story = useRef<HTMLDivElement>(null);
  useSurfacing(story);
  const animated = !useReducedMotion();
  const batch = lot?.batches[0];
  const source = stageOf(batch?.trace, 1);
  const inventory = stageOf(batch?.trace, 2);
  const manufacturing = stageOf(batch?.trace, 3);
  const warehouse = stageOf(lot?.lotTraces, 4);
  const distribution = stageOf(lot?.lotTraces, 5);

  return (
    <LandingScroll animated={animated} className={styles.landing}>
      <LandingOcean state={state} onReady={onReady} />
      <Hero source={source} animated={animated} shown={state.mode !== "loading"} />
      <div ref={story} className="relative">
      <StoryRope story={story} />
      <Catch source={source} />
      <Factory lot={lot} manufacturing={manufacturing} />
      <Proof {...{ source, inventory, manufacturing, warehouse, distribution }} />
      <YourTurn code={STORY_LOT_CODE} ocean={state.mode === "full" && !animated ? "fallback" : state.mode} />
      <Process />
      <Voyage />
      <Expansion map={expansionMap} />
      <Achievements />
      {SHOW_LANDING_EPILOGUE && <Epilogue />}
      </div>
    </LandingScroll>
  );
}
