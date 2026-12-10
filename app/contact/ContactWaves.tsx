import { useEffect, useRef } from "react";

const frameInterval = 1000 / 30;
const waveLayers = [
  { level: 0.59, height: 0.042, speed: 0.70, phase: 2.4, foam: "#a0ddd3", light: "#5bbeb9", deep: "#1a6485" },
  { level: 0.73, height: 0.085, speed: 0.95, phase: 1.0, foam: "#c9eadb", light: "#2caaa7", deep: "#12587d" },
  { level: 0.91, height: 0.118, speed: 1.20, phase: 0.3, foam: "#f9efca", light: "#218e9d", deep: "#0a345a" },
];

const foamStrokes = [
  [0.11, 0.11, 0.16, 0.022],
  [0.27, 0.30, 0.10, 0.012],
  [0.49, 0.18, 0.23, 0.030],
  [0.68, 0.34, 0.14, 0.018],
  [0.83, 0.14, 0.19, 0.025],
];

export default function ContactWaves({ className, paused }: { className: string; paused: boolean }) {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const time = useRef(1.5);

  useEffect(() => {
    const canvas = canvasRef.current;
    const context = canvas?.getContext("2d");
    if (!canvas || !context) return;

    const motion = window.matchMedia("(prefers-reduced-motion: reduce)");
    const paint = new Image();
    let frame = 0;
    let lastFrame = 0;
    let visible = false;

    function draw() {
      if (!canvas || !context) return;
      const { width, height } = canvas;
      context.clearRect(0, 0, width, height);

      const frequency = Math.max(5, Math.min(10.5, 5.6 * width / height));
      for (const layer of waveLayers) {
        const phase = time.current * layer.speed + layer.phase;
        const baseline = height * layer.level;
        const amplitude = height * layer.height;
        const angle = (x: number) => x * frequency - phase;
        const swell = (x: number) => {
          const a = angle(x);
          return baseline - amplitude * (
            Math.cos(a) + .25 * Math.cos(2 * a + .75) + .12 * Math.sin(3.2 * a + phase + x * 4)
          );
        };

        // The horizontal bend pushes the crest ahead of its base as the swell rolls in.
        const edge = (foam: boolean) => {
          const path = new Path2D();
          path.moveTo(-width * .3, height + 1);
          for (let step = -20; step <= 120; step++) {
            const x = step / 100;
            const a = angle(x);
            const lean = (foam ? .76 : .61) * Math.sin(a + .08) / frequency;
            const crest = Math.max(0, Math.cos(a + .3));
            const lip = foam ? amplitude * (.06 + .25 * crest ** 3) : 0;
            path.lineTo((x + lean) * width, swell(x) - lip);
          }
          path.lineTo(width * 1.3, height + 1);
          path.closePath();
          return path;
        };

        context.fillStyle = layer.foam;
        context.fill(edge(true));
        const water = edge(false);
        const color = context.createLinearGradient(0, baseline - amplitude, 0, Math.min(height, baseline + amplitude * 2));
        color.addColorStop(0, layer.light);
        color.addColorStop(1, layer.deep);
        context.fillStyle = color;
        context.fill(water);

        context.save();
        context.clip(water);
        if (paint.complete && paint.naturalWidth) {
          const top = baseline - amplitude * 1.55;
          context.globalAlpha = .32;
          context.drawImage(paint, 0, 0, paint.naturalWidth, paint.naturalHeight * .62,
            -width * .07 + Math.sin(phase * .45) * width * .04, top, width * 1.15, height - top);
          context.globalAlpha = 1;
        }

        for (const [start, depth, length, thickness] of foamStrokes) {
          const x = (start + phase / (frequency * 2) + .25) % 1.25 - .25;
          const left = x * width;
          const span = length * width;
          const y = swell(x + length * .55) + amplitude * (depth + .28);
          const bend = Math.sin(angle(x) + .4) * amplitude * .42;
          const tip = thickness * height * (.35 + .65 * Math.cos(angle(x) * .5) ** 2);
          context.beginPath();
          context.moveTo(left, y);
          context.bezierCurveTo(left + span * .45, y + bend, left + span * .75, y - tip, left + span, y - tip * .9);
          context.bezierCurveTo(left + span * .79, y + tip * .65, left + span * .44, y + tip + bend, left, y);
          context.fillStyle = layer.foam;
          context.globalAlpha = .57;
          context.fill();
        }
        context.restore();
      }
    }

    function tick(now: number) {
      const elapsed = now - lastFrame;
      if (elapsed >= frameInterval) {
        const step = elapsed - elapsed % frameInterval;
        time.current += Math.min(step, 80) / 980;
        lastFrame += step;
        draw();
      }
      frame = requestAnimationFrame(tick);
    }

    function syncAnimation() {
      cancelAnimationFrame(frame);
      if (paused || motion.matches || document.hidden || !visible) return;
      lastFrame = performance.now();
      frame = requestAnimationFrame(tick);
    }

    const resize = new ResizeObserver(([entry]) => {
      const { width, height } = entry.contentRect;
      const scale = Math.min(window.devicePixelRatio, 1.5, 1600 / Math.max(width, height, 1));
      canvas.width = Math.max(1, Math.round(width * scale));
      canvas.height = Math.max(1, Math.round(height * scale));
      draw();
    });
    const intersection = new IntersectionObserver(([entry]) => {
      visible = entry.isIntersecting;
      syncAnimation();
    });
    resize.observe(canvas);
    intersection.observe(canvas);
    paint.addEventListener("load", draw);
    paint.src = "/landing-painted-shallows.webp";
    motion.addEventListener("change", syncAnimation);
    document.addEventListener("visibilitychange", syncAnimation);

    return () => {
      cancelAnimationFrame(frame);
      resize.disconnect();
      intersection.disconnect();
      paint.removeEventListener("load", draw);
      motion.removeEventListener("change", syncAnimation);
      document.removeEventListener("visibilitychange", syncAnimation);
    };
  }, [paused]);

  return <canvas ref={canvasRef} className={className} />;
}
