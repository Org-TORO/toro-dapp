"use client";

import React, { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { ArrowRight, Loader2 } from "lucide-react";
import { useT } from "@/src/lib/i18n";
import ocean from "@/app/ocean-pages.module.css";
import styles from "./TrustGraphSimulator.module.css";

const SCAN_STEP_MS = 1000;

type Scenario = "NORMAL" | "COLLUSION" | "ANOMALY";
const scenarios: Scenario[] = ["NORMAL", "COLLUSION", "ANOMALY"];

type NodeId = number;
type Link = { from: NodeId; to: NodeId; flag?: "COLLUSION" | "ANOMALY" };

const sourceNodes = Array.from({ length: 24 }, (_, index) => index + 1);
const stationNodes = Array.from({ length: 16 }, (_, index) => index + 25);

const links: Link[] = [
  ...sourceNodes.flatMap((from, index) => {
    const stationStart = 25 + Math.floor(index / 6) * 4;
    const offsets = index < 16 ? [0, 1, 3] : [0, 1];
    return offsets.map((offset) => ({ from, to: stationStart + (index + offset) % 4 }));
  }),
  { from: 7, to: 34, flag: "COLLUSION" },
  { from: 8, to: 34, flag: "COLLUSION" },
  { from: 13, to: 30, flag: "COLLUSION" },
  { from: 14, to: 30, flag: "COLLUSION" },
  { from: 2, to: 40, flag: "ANOMALY" },
];

function nodeLabel(id: NodeId, sim: ReturnType<typeof useT>["t"]["graph"]["sim"]) {
  return `${id <= sourceNodes.length ? sim.sourceNode : sim.stationNode} ${String(id).padStart(2, "0")}`;
}

const nodeIds = [...sourceNodes, ...stationNodes];

function createPositions() {
  // Start from a repeatable scatter and spread out close neighbors before drawing.
  let seed = 4307;
  const random = () => {
    seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0;
    return seed / 4294967296;
  };
  const positions: { x: number; y: number }[] = [];

  for (const id of nodeIds) {
    let point = { x: 0, y: 0 };
    let bestDistance = -1;
    for (let attempt = 0; attempt < 18; attempt += 1) {
      const candidate = { x: .07 + random() * .86, y: .09 + random() * .82 };
      const distance = positions.reduce((nearest, other) =>
        Math.min(nearest, Math.hypot((candidate.x - other.x) * 1.25, candidate.y - other.y)),
      Infinity);
      if (distance > bestDistance) {
        bestDistance = distance;
        point = candidate;
      }
    }
    positions.push(point);
  }
  return positions;
}

const positions = createPositions();

function GraphMarker({ kind }: { kind: "vessel" | "station" }) {
  return (
    <span className={styles.marker} data-marker={kind} aria-hidden="true" />
  );
}

function NetworkChart({ activeLinks, stage, scanStartedAt, selectedNode, focusScenario, onSelect, paused }: {
  activeLinks: Link[];
  stage: number;
  scanStartedAt: number | null;
  selectedNode: NodeId | null;
  focusScenario: Scenario | null;
  onSelect: (id: NodeId | null) => void;
  paused: boolean;
}) {
  const { t } = useT();
  const sim = t.graph.sim;
  const chartRef = useRef<HTMLDivElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const phaseRef = useRef(0);
  const focusedLinks = focusScenario ? activeLinks.filter(({ flag }) => flag === focusScenario) : [];
  const hasFocusTargets = focusedLinks.length > 0;
  const focusedNodes = new Set(focusedLinks.flatMap(({ from, to }) => [from, to]));

  useEffect(() => {
    const chart = chartRef.current;
    const canvas = canvasRef.current;
    const ctx = canvas?.getContext("2d");
    if (!chart || !canvas || !ctx) return;

    const palette = getComputedStyle(chart);
    const linkInk = {
      collusion: palette.getPropertyValue("--route-collusion").trim(),
      anomaly: palette.getPropertyValue("--route-anomaly").trim(),
      selected: palette.getPropertyValue("--route-selected").trim(),
      normal: palette.getPropertyValue("--route-ink").trim(),
    };
    const motion = window.matchMedia("(prefers-reduced-motion: reduce)");
    const scanning = scanStartedAt !== null;
    const isSelected = ({ from, to }: Link) => selectedNode === from || selectedNode === to;
    const priority = (link: Link) => isSelected(link) ? 2 : link.flag ? 1 : 0;
    const orderedLinks = [...activeLinks].sort((a, b) => priority(a) - priority(b));
    const marker = chart.querySelector<HTMLElement>("[data-node] > span");
    let width = 0;
    let height = 0;
    let markerRadius = 0;
    let visible = false;
    let frame = 0;
    let lastFrame = 0;
    const focusAnimationUntil = !paused && !motion.matches && (hasFocusTargets || selectedNode !== null)
      ? performance.now() + 700
      : 0;

    const draw = (time = performance.now()) => {
      ctx.clearRect(0, 0, width, height);
      const animateScan = scanning && !paused && !motion.matches;
      const animateFocus = time < focusAnimationUntil;
      const scanProgress = animateScan
        ? Math.max(0, Math.min(1, (time - scanStartedAt) / SCAN_STEP_MS - stage))
        : 1;
      const points = positions.map((point) => ({ x: point.x * width, y: point.y * height }));

      for (const [index, link] of orderedLinks.entries()) {
        const from = points[link.from - 1];
        const to = points[link.to - 1];
        const selected = isSelected(link);
        const focusedLink = hasFocusTargets && link.flag === focusScenario;
        const ink = link.flag === "COLLUSION" ? linkInk.collusion
          : link.flag ? linkInk.anomaly : selected ? linkInk.selected : linkInk.normal;
        const dx = to.x - from.x;
        const dy = to.y - from.y;
        const length = Math.hypot(dx, dy);
        if (length <= 12) continue;
        const sourceGap = Math.min((markerRadius + 2) / length, .32);
        const targetGap = Math.min((markerRadius + 2) / length, .36);
        const tipX = to.x - dx * targetGap;
        const tipY = to.y - dy * targetGap;

        ctx.strokeStyle = ink;
        ctx.globalAlpha = focusedLink
          ? animateFocus ? .84 + Math.sin(time / 180) * .14 : .98
          : selected ? .98
            : hasFocusTargets ? .18
              : link.flag ? .98
                : selectedNode || (scanning && stage >= 2) ? .23 : scanning ? (stage === 1 ? .45 : .35) : .62;
        ctx.lineWidth = focusedLink ? 2.5 : selected ? 2 : link.flag ? 1.65 : 1.1;
        ctx.setLineDash(link.flag ? [4, 4] : []);
        ctx.beginPath();
        ctx.moveTo(from.x + dx * sourceGap, from.y + dy * sourceGap);
        ctx.lineTo(tipX, tipY);
        ctx.stroke();

        const arrowSize = Math.min(focusedLink || selected || link.flag ? 8 : 5.5, length * (1 - sourceGap - targetGap));
        const ux = dx / length;
        const uy = dy / length;
        ctx.setLineDash([]);
        if (!scanning && !selected && !link.flag && !selectedNode && !hasFocusTargets && stage === 0) {
          ctx.globalAlpha = .86;
          ctx.lineWidth = 1.25;
        }
        ctx.beginPath();
        ctx.moveTo(tipX - arrowSize * (ux + .55 * uy), tipY - arrowSize * (uy - .55 * ux));
        ctx.lineTo(tipX, tipY);
        ctx.lineTo(tipX - arrowSize * (ux - .55 * uy), tipY - arrowSize * (uy + .55 * ux));
        ctx.stroke();

        const showMessage = animateFocus && !scanning && (selected || (hasFocusTargets
          ? focusedLink
          : !selectedNode && (link.flag || (stage === 0 && index % 9 === 0))));
        if (showMessage && !paused && !motion.matches) {
          const phase = (phaseRef.current * .8 + link.from * .137 + link.to * .043) % 1;
          const progress = sourceGap + phase * (1 - sourceGap - targetGap);
          ctx.globalAlpha = Math.sin(phase * Math.PI);
          ctx.fillStyle = ink;
          ctx.beginPath();
          ctx.arc(from.x + dx * progress, from.y + dy * progress, selected ? 2.75 : 2, 0, 2 * Math.PI);
          ctx.fill();
        }

        if (!animateScan || (stage === 1 && link.flag) ||
          (stage === 2 && (!link.flag || (focusScenario && link.flag !== focusScenario))) ||
          stage === 0) continue;

        // Stagger ordinary handoffs by vessel position so the pulses stay readable.
        const delay = stage === 1 ? positions[link.from - 1].x * .5 + (link.to % 3) * .04 : 0;
        const travel = (scanProgress - delay) / (stage === 1 ? .42 : .78);
        if (travel <= 0 || travel >= 1) continue;

        const span = 1 - sourceGap - targetGap;
        const head = sourceGap + travel * span;
        const tail = Math.max(sourceGap, head - 22 / length);
        ctx.strokeStyle = stage === 2 ? ink : linkInk.selected;
        ctx.globalAlpha = Math.min(1, travel * 6, (1 - travel) * 7);
        ctx.lineWidth = stage === 2 ? 3 : 2;
        ctx.beginPath();
        ctx.moveTo(from.x + dx * tail, from.y + dy * tail);
        ctx.lineTo(from.x + dx * head, from.y + dy * head);
        ctx.stroke();
      }

      if (animateScan && stage === 0) {
        const sweep = scanProgress * 1.3 - .15;
        ctx.strokeStyle = linkInk.selected;
        ctx.lineWidth = 1.5;
        for (const [index, point] of points.entries()) {
          const strength = 1 - Math.abs(sweep - positions[index].x) / .14;
          if (strength <= 0) continue;
          ctx.globalAlpha = strength * .9;
          ctx.beginPath();
          ctx.arc(point.x, point.y, markerRadius + 3, 0, 2 * Math.PI);
          ctx.stroke();
        }
      }
    };

    const tick = (time: number) => {
      if (!scanning && time >= focusAnimationUntil) {
        lastFrame = 0;
        draw(time);
        frame = 0;
        return;
      }
      frame = requestAnimationFrame(tick);
      if (lastFrame && time - lastFrame < 33) return;
      phaseRef.current += lastFrame ? Math.min(time - lastFrame, 50) / 2400 : 0;
      lastFrame = time;
      draw(time);
    };

    const syncMotion = () => {
      cancelAnimationFrame(frame);
      lastFrame = 0;
      draw();
      if (visible && !document.hidden && !paused && !motion.matches &&
        (scanning || performance.now() < focusAnimationUntil)) {
        frame = requestAnimationFrame(tick);
      }
    };

    const resize = () => {
      width = canvas.clientWidth;
      height = canvas.clientHeight;
      markerRadius = Math.hypot(marker?.offsetWidth ?? 26, marker?.offsetHeight ?? 20) / 2;
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      canvas.width = width * dpr;
      canvas.height = height * dpr;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      ctx.lineCap = "round";
      ctx.lineJoin = "round";
      draw();
    };

    resize();
    const sizeObserver = new ResizeObserver(resize);
    sizeObserver.observe(chart);
    const viewObserver = new IntersectionObserver(([entry]) => {
      visible = entry.isIntersecting;
      syncMotion();
    });
    viewObserver.observe(chart);
    motion.addEventListener("change", syncMotion);
    document.addEventListener("visibilitychange", syncMotion);

    return () => {
      cancelAnimationFrame(frame);
      sizeObserver.disconnect();
      viewObserver.disconnect();
      motion.removeEventListener("change", syncMotion);
      document.removeEventListener("visibilitychange", syncMotion);
    };
  }, [activeLinks, focusScenario, hasFocusTargets, paused, scanStartedAt, selectedNode, stage]);

  const flags = new Map<NodeId, Link["flag"]>();
  const neighbors = new Set<NodeId>();
  for (const { from, to, flag } of activeLinks) {
    if (flag) {
      flags.set(from, flag);
      flags.set(to, flag);
    }
    if (from === selectedNode) neighbors.add(to);
    if (to === selectedNode) neighbors.add(from);
  }

  return (
    <div className={styles.chart} ref={chartRef}>
      <canvas ref={canvasRef} className={styles.routes} aria-hidden="true" />
      {nodeIds.map((id, index) => (
        <button
          key={id}
          type="button"
          data-node={id}
          data-source={id <= sourceNodes.length}
          data-flagged={flags.has(id)}
          data-tone={flags.get(id)}
          data-connected={neighbors.has(id)}
          data-focus-match={hasFocusTargets ? focusedNodes.has(id) : undefined}
          data-focus-muted={hasFocusTargets ? !focusedNodes.has(id) : undefined}
          data-animation-paused={paused}
          aria-label={nodeLabel(id, sim)}
          aria-pressed={selectedNode === id}
          className={styles.node}
          style={{ left: `${positions[index].x * 100}%`, top: `${positions[index].y * 100}%` }}
          onClick={() => onSelect(selectedNode === id ? null : id)}
        >
          <GraphMarker kind={id <= sourceNodes.length ? "vessel" : "station"} />
          <span className={styles.nodeId} aria-hidden="true">{String(id).padStart(2, "0")}</span>
        </button>
      ))}
    </div>
  );
}

export default function TrustGraphSimulator({ motionPaused = false }: { motionPaused?: boolean }) {
  const { t } = useT();
  const sim = t.graph.sim;
  const [selectedNode, setSelectedNode] = useState<NodeId | null>(null);
  const [status, setStatus] = useState<Scenario>("NORMAL");
  const [scanStage, setScanStage] = useState(0);
  const [scanStartedAt, setScanStartedAt] = useState<number | null>(null);
  const [focusScenario, setFocusScenario] = useState<Scenario | null>(null);
  const isScanning = scanStartedAt !== null;
  const scanTimeoutsRef = useRef<NodeJS.Timeout[]>([]);
  const handleRunAlgorithm = useCallback(() => {
    if (isScanning) return;
    setSelectedNode(null);
    setScanStartedAt(performance.now());
    setScanStage(0);
    scanTimeoutsRef.current.forEach((t) => clearTimeout(t));
    scanTimeoutsRef.current = [];
    scanTimeoutsRef.current.push(setTimeout(() => setScanStage(1), SCAN_STEP_MS));
    scanTimeoutsRef.current.push(setTimeout(() => setScanStage(2), SCAN_STEP_MS * 2));
    scanTimeoutsRef.current.push(setTimeout(() => {
      setScanStage(3);
      setFocusScenario(status === "NORMAL" ? null : status);
      setScanStartedAt(null);
    }, SCAN_STEP_MS * 3));
  }, [isScanning, status]);

  useEffect(() => {
    return () => {
      scanTimeoutsRef.current.forEach((t) => clearTimeout(t));
    };
  }, []);

  const statusConfig = {
    NORMAL: { label: sim.btnNormal, ...sim.status.normal, risk: "12%" },
    COLLUSION: { label: sim.btnCollusion, ...sim.status.collusion, risk: "78%" },
    ANOMALY: { label: sim.btnAnomaly, ...sim.status.anomaly, risk: "97%" },
  };
  const activeStatus = statusConfig[status];
  const analysisComplete = scanStage === 3;
  const stageNote = [sim.noteInit, sim.note1, sim.note2][scanStage];
  const score = isScanning ? "12%" : activeStatus.risk;
  const activeLinks = useMemo(() => links.filter(({ flag }) =>
    !flag || flag === status || (isScanning && scanStage >= 2)
  ), [isScanning, status, scanStage]);
  const connectedIds = new Set(activeLinks.flatMap(({ from, to }) => {
    if (from === selectedNode) return [to];
    if (to === selectedNode) return [from];
    return [];
  }));
  const directions = [
    { label: sim.receivesFrom, ids: activeLinks.filter(({ to }) => to === selectedNode).map(({ from }) => from) },
    { label: sim.sendsTo, ids: activeLinks.filter(({ from }) => from === selectedNode).map(({ to }) => to) },
  ];

  return (
    <section className={styles.simulator} aria-labelledby="simulator-title" data-reveal-group>
      <header className={styles.toolbar}>
        <h2 id="simulator-title">{sim.subtitle}</h2>
        <div className={styles.scenarios} role="group" aria-label={sim.controlsSubtitle}>
          {scenarios.map((scenario) => (
            <button
              key={scenario}
              type="button"
              className={styles.scenario}
              aria-pressed={status === scenario}
              disabled={isScanning}
              onClick={() => {
                setStatus(scenario);
                setScanStage(0);
                setFocusScenario(scenario === "NORMAL" ? null : scenario);
                setSelectedNode(null);
              }}
            >
              {statusConfig[scenario].label}
            </button>
          ))}
        </div>
      </header>
      <div className={styles.plot}>
        <NetworkChart activeLinks={activeLinks} stage={scanStage} scanStartedAt={scanStartedAt} selectedNode={selectedNode} focusScenario={focusScenario} onSelect={setSelectedNode} paused={motionPaused} />
        <ul className={styles.legend} aria-label={sim.legendTitle}>
          <li className={styles.sourceKey}><GraphMarker kind="vessel" />{sim.sources}</li>
          <li className={styles.stationKey}><GraphMarker kind="station" />{sim.stations}</li>
          <li className={styles.directionKey}>{sim.recordedLink}</li>
          <li>{sim.flaggedLink}</li>
        </ul>
      </div>

      <div className={styles.controls}>
        <div className={styles.readout} data-tone={status.toLowerCase()}>
          <div role="status">
            <h3>{isScanning ? sim.running : activeStatus.title}</h3>
            <p>{isScanning ? stageNote : activeStatus.description}</p>
          </div>
          <dl className={styles.risk}>
            <dt>{sim.riskLabel}</dt>
            <dd>{score}</dd>
          </dl>
          <div className={styles.riskTrack} aria-hidden="true">
            <span style={{ transform: `scaleX(${parseInt(score, 10) / 100})` }} />
          </div>
        </div>

        {analysisComplete ? (
          <button
            type="button"
            className={`${ocean.textLink} drift ${styles.reset}`}
            onClick={() => {
              setScanStage(0);
              setStatus("NORMAL");
              setFocusScenario(null);
              setSelectedNode(null);
            }}
          >
            {sim.back}
          </button>
        ) : (
          <button type="button" className={ocean.action} onClick={handleRunAlgorithm} disabled={isScanning}>
            {isScanning ? sim.running : sim.run}
            {isScanning
              ? <Loader2 size={16} className={motionPaused ? undefined : "motion-safe:animate-spin"} aria-hidden="true" />
              : <ArrowRight size={16} aria-hidden="true" />}
          </button>
        )}

        {isScanning && <progress className={styles.progress} max={3} value={scanStage} aria-label={sim.running} />}

        <div className={styles.inspector} role="status">
          {selectedNode ? (
            <>
              <h3>{nodeLabel(selectedNode, sim)}</h3>
              <p>{sim.connections} {connectedIds.size}</p>
              {directions.filter(({ ids }) => ids.length > 0).map(({ label, ids }) => (
                <div key={label} className={styles.directionGroup}>
                  <p>{label}</p>
                  <ul>
                    {ids.map((id) => (
                      <li key={id}>
                        <button type="button" onClick={() => setSelectedNode(id)}>{nodeLabel(id, sim)}</button>
                      </li>
                    ))}
                  </ul>
                </div>
              ))}
            </>
          ) : (
            <p>{sim.inspectHint}</p>
          )}
        </div>
      </div>
    </section>
  );
}
