"use client";

import { useEffect, useRef, type RefObject } from "react";
import styles from "@/app/landing-story.module.css";

/* One rope runs through every chapter: from the boat, behind the phone, along
   the longline, under the can, past the signatures and the roadmap, home to Quy
   Nhơn. A picture that joins it names where the rope arrives and leaves, as
   "x y" fractions of its own box: data-rope-in and data-rope-out (which
   defaults to the last arrival). Wide screens only. */

type Point = [x: number, y: number];

const pointsOf = (el: Element, spec: string | null, origin: DOMRect): Point[] => {
  if (!spec) return [];
  const box = el.getBoundingClientRect();
  return spec.split(",").map((pair) => {
    const [x, y] = pair.trim().split(" ").map(Number);
    return [box.left - origin.left + x * box.width, box.top - origin.top + y * box.height];
  });
};

/* Slack rope: it leaves and arrives hanging straight down. */
const slack = ([x0, y0]: Point, [x1, y1]: Point) => {
  const bend = (y1 - y0) / 2;
  return `C${x0} ${y0 + bend} ${x1} ${y1 - bend} ${x1} ${y1}`;
};

export default function StoryRope({ story }: { story: RefObject<HTMLElement | null> }) {
  const path = useRef<SVGPathElement>(null);

  useEffect(() => {
    const root = story.current;
    if (!root || !path.current) return;

    const lay = () => {
      const origin = root.getBoundingClientRect();
      let d = "";
      let from: Point | undefined;
      root.querySelectorAll("[data-rope-in], [data-rope-out]").forEach((el) => {
        const arrive = pointsOf(el, el.getAttribute("data-rope-in"), origin);
        const leave = pointsOf(el, el.getAttribute("data-rope-out"), origin);
        for (const to of arrive) {
          if (from) d += slack(from, to);
          from = to;
        }
        if (!leave.length) return;
        // Between arriving and leaving, the picture itself carries the line.
        d += `M${leave[0].join(" ")}`;
        leave.slice(1).forEach((to, i) => { d += slack(leave[i], to); });
        from = leave[leave.length - 1];
      });
      path.current?.setAttribute("d", d);
    };
    const observer = new ResizeObserver(lay);
    observer.observe(root);
    lay();
    return () => observer.disconnect();
  }, [story]);

  return <svg className={styles.rope} aria-hidden="true"><path ref={path} /></svg>;
}
