"use client";

import { useEffect, useRef } from "react";
import { useT } from "@/src/lib/i18n";
import styles from "./OceanWait.module.css";

/* Deep water over the window until the 3D ocean has drawn its first frame, so
   the page is never seen half made. A float bobs on its line meanwhile; then the
   water drains away and the scene is there. If the page's script never starts,
   the water leaves by itself (see the CSS). */
export default function OceanWait({ over }: { over: boolean }) {
  const { t } = useT();
  const water = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const el = water.current;
    if (!el) return;
    el.dataset.live = "";
    if (over) return;
    // Nobody should lose their place scrolling a page they cannot see.
    const hold = (event: Event) => {
      event.preventDefault();
      event.stopPropagation();
    };
    el.addEventListener("wheel", hold, { passive: false });
    el.addEventListener("touchmove", hold, { passive: false });
    return () => {
      el.removeEventListener("wheel", hold);
      el.removeEventListener("touchmove", hold);
    };
  }, [over]);

  return (
    <>
      <noscript><style>{`.${styles.water}{display:none}`}</style></noscript>
      <div ref={water} className={styles.water} data-over={over || undefined}>
        <div className={styles.float} aria-hidden="true">
          <svg viewBox="0 0 320 90" fill="none">
            <path className={styles.line} d="M-80 45q20-12 40 0t40 0 40 0 40 0 40 0 40 0 40 0 40 0 40 0 40 0 40 0 40 0" />
            <g className={styles.buoy}>
              <circle cx="160" cy="43" r="17" fill="#f6f3ea" />
              <path d="M143 43a17 17 0 0 1 34 0Z" fill="#e2563d" />
              <path d="M160 26v-9" />
            </g>
          </svg>
        </div>
        <p role="status">{over ? "" : t.landing.controls.loadingOcean}</p>
      </div>
    </>
  );
}
