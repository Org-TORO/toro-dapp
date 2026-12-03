"use client";

import { useEffect, useRef, useState, type CSSProperties, type RefObject } from "react";
import dynamic from "next/dynamic";
import styles from "./LandingOcean.module.css";
import { passingSwell } from "./landingOceanShaders";

const OceanScene = dynamic(() => import("./LandingOceanScene"), { ssr: false });

const schools = [
  { top: "66%", size: "clamp(75px, 11vw, 160px)", duration: "34s", delay: "-13s", opacity: 0.30 },
  { top: "32%", size: "clamp(44px, 6vw, 90px)", duration: "49s", delay: "-23s", opacity: 0.20 },
  { top: "83%", size: "clamp(38px, 5vw, 74px)", duration: "54s", delay: "-36s", opacity: 0.16 },
  { top: "114%", size: "clamp(61px, 9vw, 134px)", duration: "39s", delay: "-16s", opacity: 0.28 },
  { top: "143%", size: "clamp(46px, 7vw, 94px)", duration: "45s", delay: "-24s", opacity: 0.23 },
];

const brushColors = ["#fff8d9dd", "#d2fff0c6", "#8bf4d7a1", "#58d6c27a", "#72d6da46"];

const fallbackSwell = (x: number, width: number, time: number) =>
  passingSwell(0, -3 - (x - width * 0.72) * 0.016, time);

const surfaceHeight = (x: number, width: number, time: number) => 34
  + Math.sin(x / 108 - time * 1.05) * 3.4
  + Math.sin(x / 36 + time * 1.1) * 1.2
  - fallbackSwell(x, width, time) * 13;

function paintWaves(
  ctx: CanvasRenderingContext2D,
  width: number,
  height: number,
  time: number,
  stern: number,
  bow: number,
) {
  ctx.clearRect(0, 0, width, height);
  const waterline = (x: number) => surfaceHeight(x, width, time);
  const traceWave = (wave: (x: number) => number) => {
    ctx.beginPath();
    ctx.moveTo(0, wave(0));
    for (let x = 8; x < width; x += 8) ctx.lineTo(x, wave(x));
    ctx.lineTo(width, wave(width));
  };
  const surfaceColor = ctx.createLinearGradient(0, 18, 0, 128);
  surfaceColor.addColorStop(0, "#8be1cb");
  surfaceColor.addColorStop(0.44, "#128e98d0");
  surfaceColor.addColorStop(1, "#167c8c00");

  traceWave(waterline);
  ctx.lineTo(width, height);
  ctx.lineTo(0, height);
  ctx.closePath();
  ctx.fillStyle = surfaceColor;
  ctx.fill();

  ctx.save();
  ctx.clip();
  for (let band = 0; band < 3; band++) {
    const depth = 23 + band * band * 6;
    const swell = (x: number) => waterline(x) * 0.38 + depth
      + Math.sin(x / (91 + band * 24) - time * (1.1 - band * 0.16) + band * 1.9) * (3 + band);
    traceWave(swell);
    ctx.strokeStyle = band % 2 === 0 ? "#b5ffe42d" : "#075a6f30";
    ctx.lineWidth = 4 + band * 2;
    ctx.stroke();
    traceWave((x) => swell(x) - 2 + Math.sin(x / 22 - time * 3.1 + band) * 2);
    ctx.strokeStyle = "#daf9da44";
    ctx.lineWidth = 1.4 + band * 0.38;
    ctx.stroke();
  }
  ctx.restore();

  traceWave(waterline);
  ctx.strokeStyle = "#defbeb8a";
  ctx.lineWidth = 2;
  ctx.stroke();

  for (let x = stern; x < bow; x += 19) {
    const wash = Math.max(0, (fallbackSwell(x, width, time) - 0.40) / 0.60);
    ctx.globalAlpha = wash * (0.62 + Math.sin(x * 0.09) * 0.19);
    ctx.strokeStyle = "#fff9df";
    ctx.lineWidth = 2.5;
    ctx.beginPath();
    ctx.moveTo(x, waterline(x) + 1.5);
    ctx.quadraticCurveTo(x + 7, waterline(x + 7), x + 14, waterline(x + 14) + 2.5);
    ctx.stroke();
  }
  ctx.globalAlpha = 1;

  const strokes = Math.ceil(width / 110) + 2;
  brushColors.forEach((color, row) => {
    ctx.fillStyle = color;
    for (let stroke = 0; stroke < strokes; stroke++) {
      const travel = (stroke * 117 + row * 52 + time * (29 - row * 4)) % (width + 300);
      const x = travel - 150;
      const spread = row * row * height * 0.012;
      const shimmer = Math.sin(time * 2.8 + stroke * 2.1 + row);
      const y = waterline(x) + spread + 3 + shimmer * row * 2;
      const length = 24 + (stroke % 4) * 15 + row * 9;
      const tip = waterline(x + length) + spread + 1;
      ctx.globalAlpha = 0.18 + shimmer * 0.08;
      ctx.beginPath();
      ctx.moveTo(x, y);
      ctx.bezierCurveTo(x + length * 0.25, y - 5, x + length * 0.7, tip + 7, x + length, tip);
      ctx.quadraticCurveTo(x + length * 0.46, y + 8 - row * 0.6, x, y);
      ctx.fill();
    }
  });

  const bubbles = Math.max(19, Math.round(width / 28));
  for (let index = 0; index < bubbles; index++) {
    const life = (time * (0.17 + (index % 4) * 0.025) + index * 0.618) % 1;
    const position = (index * 0.38197 + 0.13) % 1;
    const x = width * (index % 3 === 0 ? position : 0.43 + position * 0.55)
      + Math.sin(life * 7 + index) * 12;
    const y = waterline(x) + 6 + (1 - life) * height * (0.22 + (index % 4) * 0.11);
    const radius = (1.3 + (index % 7) * 0.61) * (0.76 + life * 0.48);
    ctx.globalAlpha = Math.sin(life * Math.PI) * 0.85;
    ctx.strokeStyle = "#b0eee2";
    ctx.lineWidth = 0.85;
    ctx.beginPath();
    ctx.ellipse(x, y, radius, radius * 1.14, life - 0.5, 0, Math.PI * 2);
    ctx.stroke();
    ctx.fillStyle = "#fff9e4";
    ctx.beginPath();
    ctx.arc(x - radius * 0.32, y - radius * 0.5, Math.max(0.7, radius * 0.23), 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.globalAlpha = 1;
}

function SurfaceWaves({ boatRef }: { boatRef: RefObject<HTMLDivElement | null> }) {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const time = useRef(0);

  useEffect(() => {
    const canvas = canvasRef.current;
    const boat = boatRef.current;
    const ctx = canvas?.getContext("2d");
    if (!canvas || !ctx || !boat) return;

    const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)");
    let width = 0;
    let height = 0;
    let frame = 0;
    let visible = true;
    let previousTime = 0;
    let stern = 0;
    let bow = 1;

    const paint = () => {
      const aft = surfaceHeight(stern, width, time.current);
      const fore = surfaceHeight(bow, width, time.current);
      const lift = (fore + aft) * 0.5 - 34;
      const pitch = Math.atan2(fore - aft, bow - stern);
      boat.style.transform = `translateY(${lift}px) rotate(${pitch}rad)`;
      paintWaves(ctx, width, height, time.current, stern, bow);
    };

    const draw = (now: number) => {
      if (previousTime) time.current += Math.min(now - previousTime, 50) / 1000;
      previousTime = now;
      paint();
      frame = requestAnimationFrame(draw);
    };
    const syncMotion = () => {
      cancelAnimationFrame(frame);
      previousTime = 0;
      if (visible && !document.hidden && !reduceMotion.matches) {
        frame = requestAnimationFrame(draw);
      }
    };
    const resize = () => {
      width = canvas.clientWidth;
      height = canvas.clientHeight;
      if (!width || !height) return;
      stern = boat.offsetLeft + boat.clientWidth * 0.19;
      bow = boat.offsetLeft + boat.clientWidth * 0.83;
      const density = Math.min(window.devicePixelRatio || 1, 1.5);
      canvas.width = Math.round(width * density);
      canvas.height = Math.round(height * density);
      ctx.setTransform(density, 0, 0, density, 0, 0);
      paint();
    };

    const sizeObserver = new ResizeObserver(resize);
    const visibilityObserver = new IntersectionObserver(([entry]) => {
      visible = entry.isIntersecting;
      syncMotion();
    });
    sizeObserver.observe(canvas);
    sizeObserver.observe(boat);
    visibilityObserver.observe(canvas);
    reduceMotion.addEventListener("change", syncMotion);
    document.addEventListener("visibilitychange", syncMotion);
    resize();
    syncMotion();

    return () => {
      cancelAnimationFrame(frame);
      sizeObserver.disconnect();
      visibilityObserver.disconnect();
      reduceMotion.removeEventListener("change", syncMotion);
      document.removeEventListener("visibilitychange", syncMotion);
    };
  }, [boatRef]);

  return <canvas className={styles.surfaceWaves} ref={canvasRef} />;
}

function LandingSurface() {
  const boatRef = useRef<HTMLDivElement>(null);
  return (
    <div className={styles.surface}>
      <div className={styles.atmosphere}>
        <div className={styles.sky} />
        <div className={styles.clouds} />
        <div className={styles.sunlight} />
        <div className={styles.gulls}>
          <span />
          <span />
          <span />
        </div>
      </div>
      <div className={styles.shallows}>
        <div className={styles.shallowWater} />
      </div>
      <div className={styles.boat} ref={boatRef} />
      <SurfaceWaves boatRef={boatRef} />
    </div>
  );
}

function PaintedOceanFallback() {
  return (
    <>
      <div className={styles.viewport}>
        <div className={styles.water} />
        <div className={styles.current} />
        <div className={styles.light} />
        {schools.map((school, index) => (
          <div
            key={school.top}
            className={styles.schoolDepth}
            style={{
              top: school.top,
              opacity: school.opacity,
              "--fish-size": school.size,
              "--swim-duration": school.duration,
              "--swim-delay": school.delay,
              "--school-rise": index % 2 === 0 ? "-90svh" : "-70svh",
            } as CSSProperties}
          >
            <div className={styles.school}>
              <div className={styles.formation}>
                {[0, 1, 2].map((fish) => (
                  <span
                    key={fish}
                    className={styles.fish}
                    style={{ backgroundImage: `url(/tuna${(index + fish) % 3 + 1}.png)` }}
                  />
                ))}
              </div>
            </div>
          </div>
        ))}
      </div>
      <LandingSurface />
    </>
  );
}

export default function LandingOcean() {
  const [sceneReady, setSceneReady] = useState(false);
  return (
    <div aria-hidden="true" className={styles.backdrop} data-scene-ready={sceneReady}>
      <OceanScene onReady={setSceneReady} />
      {!sceneReady && <PaintedOceanFallback />}
    </div>
  );
}
