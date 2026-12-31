"use client";

import { useEffect, useId, useRef, type RefObject } from "react";
import styles from "@/app/landing-story.module.css";

/* One rope runs through every chapter: from the boat, behind the phone, along
   the longline, under the can, past the signatures and the roadmap, home to Quy
   Nhơn. A picture that joins it names where the rope arrives and leaves, as
   "x y" fractions of its own box: data-rope-in and data-rope-out (which
   defaults to the last arrival). The current carries the rope left and right;
   it is held only where it is tied, and "~" marks a point it just passes
   through. Wide screens only, and still under reduced motion. */

type Point = { x: number; y: number; tied: boolean };
/** A sampled point of the rope; give is 0 where it is tied and 1 in open water. */
type Sample = { x: number; y: number; give: number };

const STEP = 14; // px between samples
const SWAY = 24; // px to either side in open water
const REACH = 320; // px of rope from a knot to full sway

const pointsOf = (el: Element, spec: string | null, origin: DOMRect): Point[] => {
  if (!spec) return [];
  const box = el.getBoundingClientRect();
  return spec.split(",").map((pair) => {
    const tied = !pair.includes("~");
    const [x, y] = pair.replace("~", "").trim().split(" ").map(Number);
    return { x: box.left - origin.left + x * box.width, y: box.top - origin.top + y * box.height, tied };
  });
};

/** Samples a length of slack rope: it leaves and arrives at each point hanging straight down. */
function sample(points: Point[]): Sample[] {
  const line = [{ x: points[0].x, y: points[0].y, at: 0 }];
  const knots = points[0].tied ? [0] : [];
  let at = 0;
  points.slice(1).forEach((to, i) => {
    const from = points[i];
    const steps = Math.max(2, Math.ceil(Math.hypot(to.x - from.x, to.y - from.y) / STEP));
    for (let n = 1; n <= steps; n++) {
      const t = n / steps;
      const ease = t * t * (3 - 2 * t);
      // The cubic with both handles halfway down, written out.
      const x = from.x + (to.x - from.x) * ease;
      const y = from.y + (to.y - from.y) * (1.5 * t * (1 - t) + t * t * t);
      const last = line[line.length - 1];
      at += Math.hypot(x - last.x, y - last.y);
      line.push({ x, y, at });
    }
    if (to.tied) knots.push(at);
  });
  return line.map(({ x, y, at: here }) => {
    const free = Math.min(1, ...knots.map((knot) => Math.abs(here - knot) / REACH));
    return { x, y, give: free * free * (3 - 2 * free) };
  });
}

/** Two slow swells travelling down the rope, so its parts move out of step. */
const current = (y: number, seconds: number) =>
  0.7 * Math.sin(seconds * 1.15 - y * 0.0065) + 0.3 * Math.sin(seconds * 0.7 - y * 0.013 + 1.3);

const draw = (lengths: Sample[][], seconds: number, top: number, bottom: number) => {
  let d = "";
  for (const length of lengths) {
    let pen = "M";
    for (const { x, y, give } of length) {
      if (y < top || y > bottom) {
        pen = "M";
        continue;
      }
      d += `${pen}${(x + SWAY * give * current(y, seconds)).toFixed(1)} ${y.toFixed(1)}`;
      pen = "L";
    }
  }
  return d;
};

export default function StoryRope({ story }: { story: RefObject<HTMLElement | null> }) {
  const path = useRef<SVGPathElement>(null);
  const fade = useId();

  useEffect(() => {
    const root = story.current;
    if (!root || !path.current) return;
    const wide = matchMedia("(min-width: 64rem)");
    const still = matchMedia("(prefers-reduced-motion: reduce)");
    let lengths: Sample[][] = [];
    let frame = 0;

    const lay = () => {
      const origin = root.getBoundingClientRect();
      const runs: Point[][] = [[]];
      root.querySelectorAll("[data-rope-in], [data-rope-out]").forEach((el) => {
        runs[runs.length - 1].push(...pointsOf(el, el.getAttribute("data-rope-in"), origin));
        const leave = pointsOf(el, el.getAttribute("data-rope-out"), origin);
        // Between arriving and leaving, the picture itself carries the line.
        if (leave.length) runs.push(leave);
      });
      lengths = runs.filter((run) => run.length > 1).map(sample);
      if (!frame) path.current?.setAttribute("d", draw(lengths, 0, -Infinity, Infinity));
    };

    const sway = (now: number) => {
      // Only what is in or near the window is drawn.
      const { top, bottom } = root.getBoundingClientRect();
      if (top < innerHeight && bottom > 0) {
        path.current?.setAttribute("d", draw(lengths, now / 1000, -top - innerHeight, -top + innerHeight * 2));
      }
      frame = requestAnimationFrame(sway);
    };
    const start = () => {
      cancelAnimationFrame(frame);
      frame = wide.matches && !still.matches ? requestAnimationFrame(sway) : 0;
      lay();
    };

    const observer = new ResizeObserver(lay);
    observer.observe(root);
    wide.addEventListener("change", start);
    still.addEventListener("change", start);
    start();
    return () => {
      cancelAnimationFrame(frame);
      observer.disconnect();
      wide.removeEventListener("change", start);
      still.removeEventListener("change", start);
    };
  }, [story]);

  return (
    <svg className={styles.rope} aria-hidden="true">
      <linearGradient id={fade} gradientUnits="userSpaceOnUse" x1="0" y1="0" x2="0" y2="160">
        <stop stopColor="#cbe8e8" stopOpacity="0" />
        <stop offset="1" stopColor="#cbe8e8" />
      </linearGradient>
      <path ref={path} stroke={`url(#${fade})`} />
    </svg>
  );
}
