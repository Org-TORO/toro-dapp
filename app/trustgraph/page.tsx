"use client";

import dynamic from "next/dynamic";
import { useEffect, useRef, useState } from "react";
import { Pause, Play } from "lucide-react";
import { useT } from "@/src/lib/i18n";
import styles from "../ocean-pages.module.css";

const skeletonNodes = [
  { left: "12%", top: "28%" }, { left: "25%", top: "64%" },
  { left: "39%", top: "36%" }, { left: "53%", top: "74%" },
  { left: "67%", top: "25%" }, { left: "82%", top: "54%" },
  { left: "31%", top: "18%" }, { left: "72%", top: "82%" },
];

function SimulatorSkeleton() {
  return (
    <div className={styles.simulatorSkeleton} aria-hidden="true">
      <div className={styles.simulatorSkeletonToolbar}>
        <span className={styles.simulatorSkeletonLine} />
        <span className={styles.simulatorSkeletonLine} />
      </div>
      <div className={styles.simulatorSkeletonPlot}>
        {skeletonNodes.map((node, index) => (
          <span key={index} className={styles.simulatorSkeletonNode} style={node} />
        ))}
      </div>
      <div className={styles.simulatorSkeletonPanel}>
        <span className={styles.simulatorSkeletonLine} />
        <span className={styles.simulatorSkeletonLine} />
        <span className={styles.simulatorSkeletonLine} />
      </div>
    </div>
  );
}

const LazyTrustGraphSimulator = dynamic(() => import("@/components/TrustGraphSimulator"), {
  ssr: false,
  loading: SimulatorSkeleton,
});

function DeferredTrustGraphSimulator({ motionPaused }: { motionPaused: boolean }) {
  const [shouldLoad, setShouldLoad] = useState(false);
  const hostRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const host = hostRef.current;
    if (!host) return;
    if (typeof IntersectionObserver === "undefined") {
      setShouldLoad(true);
      return;
    }

    const observer = new IntersectionObserver(([entry]) => {
      if (!entry.isIntersecting) return;
      setShouldLoad(true);
      observer.disconnect();
    }, { rootMargin: "240px 0px" });
    observer.observe(host);
    return () => observer.disconnect();
  }, []);

  return (
    <div ref={hostRef}>
      {shouldLoad ? <LazyTrustGraphSimulator motionPaused={motionPaused} /> : <SimulatorSkeleton />}
    </div>
  );
}

const Math = ({ children }: { children: React.ReactNode }) => (
  <span className="font-serif italic font-semibold text-ocean">{children}</span>
);

export default function TrustGraphPage() {
  const { t } = useT();
  const g = t.graph;
  const [motionPaused, setMotionPaused] = useState(false);
  return (
    <div className="bg-deep">
      <section className={styles.graphHero} aria-labelledby="graph-title" data-motion-paused={motionPaused}>
        <div className={styles.graphWater} aria-hidden="true" />
        <div className={styles.graphShoal} aria-hidden="true"><span /><span /><span /></div>
        <div className={styles.wrap}>
          <header className={styles.graphHeader}>
            <div>
              <p className={styles.eyebrow}>{t.nav.reviewGraph}</p>
              <h1 id="graph-title" className={`font-display ${styles.title}`}>
                TrustGraph <span>Protocol 2.0</span>
              </h1>
            </div>
            <button
              className={styles.motionToggle}
              type="button"
              aria-label={motionPaused ? g.hero.motion.play : g.hero.motion.pause}
              title={motionPaused ? g.hero.motion.play : g.hero.motion.pause}
              onClick={() => setMotionPaused((paused) => !paused)}
            >
              {motionPaused ? <Play size={15} aria-hidden="true" /> : <Pause size={15} aria-hidden="true" />}
            </button>
          </header>
          <DeferredTrustGraphSimulator motionPaused={motionPaused} />
        </div>
      </section>

      <article id="whitepaper" className={`${styles.wrap} ${styles.paper}`}>
        <p className={styles.paperNotice}>{g.hero.notice}</p>
        <section>
          <h2 className="font-display">{g.s1.title}</h2>
          <p className={`${styles.paperLead} mb-4 leading-relaxed`}>
            {g.s1.p1a}
            <strong className="text-white">
              {g.s1.gigo}
            </strong>{" "}
            {g.s1.p1b}
            <strong className="text-white">{g.s1.zeroTrust}</strong>
            {g.s1.p1c}
          </p>
          <div className={styles.paperQuote}>
            {g.s1.q1}
            <em>{g.s1.evidenceLayer}</em>{g.s1.q2}
            <strong className="text-white">{g.s1.graphEngine}</strong>
            {g.s1.q3}
            <strong className="text-white">{g.s1.riskEngine}</strong>
            {g.s1.q4}
          </div>
        </section>

        <section className={styles.paperArchitecture}>
          <h2 className="font-display">{g.s2.title}</h2>
          <p className="mb-6 leading-relaxed">
            {g.s2.intro}
          </p>

          <div className={styles.paperLayer}>
            <h3>{g.s2.l1.heading}</h3>
            <p className="mb-2 leading-relaxed">
              {g.s2.l1.intro}
            </p>
            <ul className="list-disc pl-5 space-y-1 leading-relaxed">
              <li>
                <strong className="text-white">{g.s2.l1.poaLabel}</strong>
                {g.s2.l1.poa}
              </li>
              <li>
                <strong className="text-white">{g.s2.l1.ruleLabel}</strong>
                {g.s2.l1.rule}
              </li>
              <li>
                <strong className="text-white">{g.s2.l1.dagLabel}</strong>
                {g.s2.l1.dag}
              </li>
            </ul>
          </div>

          <div className={styles.paperLayer}>
            <h3>{g.s2.l2.heading}</h3>
            <p className="mb-2 leading-relaxed">
              {g.s2.l2.intro}
            </p>
            <ul className="list-disc pl-5 space-y-2 leading-relaxed">
              <li>
                <span className="text-amber-400 font-semibold">
                  {g.s2.l2.collusionLabel}
                </span>
                {g.s2.l2.collusion}
              </li>
              <li>
                <span className="text-amber-400 font-semibold">
                  {g.s2.l2.pairLabel}
                </span>
                {g.s2.l2.pair}
              </li>
              <li>
                <span className="text-amber-400 font-semibold">
                  {g.s2.l2.linkLabel}
                </span>
                {g.s2.l2.link}
              </li>
            </ul>
          </div>

          <div className={styles.paperLayer}>
            <h3>{g.s2.l3.heading}</h3>
            <p className="mb-2 leading-relaxed">
              {g.s2.l3.intro}
            </p>
            <ul className="list-disc pl-5 space-y-2 leading-relaxed">
              <li>
                <strong className="text-white">{g.s2.l3.weightsLabel}</strong>
                {g.s2.l3.weights}
              </li>
              <li>
                <strong className="text-white">
                  {g.s2.l3.riskLabel}<Math>R<sub>i</sub></Math>{g.s2.l3.riskSuffix}
                </strong>{" "}
                {g.s2.l3.riskDesc}
              </li>
              <li>
                <strong className="text-white">
                  {g.s2.l3.trustLabel}<Math>T<sub>i</sub></Math>{g.s2.l3.trustSuffix}
                </strong>{" "}
                {g.s2.l3.trustDesc}
              </li>
              <li>
                <strong className="text-white">{g.s2.l3.killLabel}</strong>{" "}
                {g.s2.l3.killDesc1}
                <Math>R<sub>i</sub> = MAX</Math>
                {g.s2.l3.killDesc2}
              </li>
            </ul>
          </div>

          <div className={styles.paperLayer}>
            <h3>{g.s2.l4.heading}</h3>
            <p className="mb-3 leading-relaxed">
              {g.s2.l4.intro}
            </p>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
              <div className="min-w-0">
                <div className="font-bold text-emerald-400 mb-1 text-sm">
                  {g.s2.l4.greenTitle}
                </div>
                <div className="text-sm leading-relaxed">
                  {g.s2.l4.greenD1}<Math>R<sub>i</sub></Math>{g.s2.l4.greenD2}
                  <Math>T<sub>i</sub></Math>{g.s2.l4.greenD3}
                </div>
              </div>
              <div className="min-w-0">
                <div className="font-bold text-amber-400 mb-1 text-sm">
                  {g.s2.l4.yellowTitle}
                </div>
                <div className="text-sm leading-relaxed">
                  {g.s2.l4.yellowD1}<Math>R<sub>i</sub></Math>{g.s2.l4.yellowD2}
                </div>
              </div>
              <div className="min-w-0">
                <div className="font-bold text-red-400 mb-1 text-sm">
                  {g.s2.l4.redTitle}
                </div>
                <div className="text-sm leading-relaxed">
                  {g.s2.l4.redD1}<Math>T<sub>i</sub></Math>{g.s2.l4.redD2}
                </div>
              </div>
            </div>
          </div>

          <div className={styles.paperLayer}>
            <h3>{g.s2.l5.heading}</h3>
            <ul className="list-disc pl-5 space-y-1 leading-relaxed">
              <li>
                {g.s2.l5.li1}
              </li>
              <li>
                <strong className="text-white">{g.s2.l5.oracleLabel}</strong>
                {g.s2.l5.li2}
              </li>
            </ul>
          </div>
        </section>

        <section>
          <h2 className="font-display">{g.s3.title}</h2>
          <p className="mb-3 leading-relaxed">
            {g.s3.intro}
          </p>
          <div className={styles.paperPoints}>
            <div className="leading-relaxed">
              <strong className="text-white">{g.s3.rewardsLabel}</strong>
              {g.s3.rewards1}
              <Math>T<sub>i</sub></Math>
              {g.s3.rewards2}
            </div>
            <div className="leading-relaxed">
              <strong className="text-white">{g.s3.slashLabel}</strong>
              {g.s3.slash}
            </div>
          </div>
        </section>

        <section>
          <h2 className="font-display">{g.s4.title}</h2>
          <p className="mb-4 leading-relaxed">
            {g.s4.intro}
          </p>

          <div className={styles.paperModels}>
            <div className={`${styles.paperModel} min-w-0`}>
              <h3>{g.s4.b2b.title}</h3>
              <ul className="list-disc pl-5 text-sm space-y-2 leading-relaxed">
                <li>
                  {g.s4.b2b.li1}
                </li>
                <li>
                  {g.s4.b2b.li2a}
                  <em>
                    {g.s4.b2b.quote}
                  </em>
                </li>
              </ul>
            </div>

            <div className={`${styles.paperModel} min-w-0`}>
              <h3>{g.s4.defi.title}</h3>
              <ul className="list-disc pl-5 text-sm space-y-2 leading-relaxed">
                <li>
                  {g.s4.defi.li1}
                </li>
                <li>
                  {g.s4.defi.li2a}<Math>T<sub>i</sub></Math>{g.s4.defi.li2b}
                </li>
                <li>
                  {g.s4.defi.li3}
                </li>
              </ul>
            </div>
          </div>
        </section>
      </article>
    </div>
  );
}
