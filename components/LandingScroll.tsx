"use client";

import { useEffect, useRef, type ReactNode } from "react";
import { useT } from "@/src/lib/i18n";
import styles from "./LandingScroll.module.css";
import { NATIVE_SCROLL_QUERY } from "./useSmoothScroll";

const HOOK_RESTORING_FORCE = 88;
const HOOK_WATER_DRAG = 7;
const HOOK_INERTIA = 0.0025;

export default function LandingScroll({ children, animated, className }: {
  children: ReactNode;
  animated: boolean;
  className: string;
}) {
  const { t } = useT();
  const progress = useRef<HTMLDivElement>(null);
  const slider = useRef<HTMLInputElement>(null);

  useEffect(() => {
    const indicator = progress.current;
    const input = slider.current;
    if (!indicator || !input) return;

    const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)");
    const nativeScroll = window.matchMedia(NATIVE_SCROLL_QUERY);
    let swingFrame = 0;
    let lastSwingTime = 0;
    let previousScroll = window.scrollY;
    let scrollSpeed = 0;
    let angle = 0;
    let angularVelocity = 0;

    const update = () => {
      const root = document.documentElement;
      const limit = root.scrollHeight - root.clientHeight;
      const percent = limit > 0 ? Math.min(100, Math.max(0, window.scrollY / limit * 100)) : 0;
      const rounded = Math.round(percent);
      indicator.style.setProperty("--dive-progress", `${percent}%`);
      input.value = String(rounded);
      input.setAttribute("aria-valuetext", `${rounded}%`);
    };

    const stopSwing = () => {
      cancelAnimationFrame(swingFrame);
      swingFrame = 0;
      previousScroll = window.scrollY;
      scrollSpeed = angle = angularVelocity = 0;
      indicator.style.removeProperty("--hook-angle");
    };

    const swing = (time: number) => {
      swingFrame = 0;
      const elapsed = Math.max(1 / 240, (time - lastSwingTime) / 1000);
      const dt = Math.min(elapsed, 0.032);
      const current = window.scrollY;
      const speed = Math.max(-1800, Math.min(1800, (current - previousScroll) / elapsed));
      previousScroll = current;
      lastSwingTime = time;

      // A change in line speed nudges the hook. Gravity and water drag do the rest.
      const speedChange = (speed - scrollSpeed) * (1 - Math.exp(-dt / 0.045));
      scrollSpeed += speedChange;
      angularVelocity += speedChange * HOOK_INERTIA;
      angularVelocity -= (HOOK_RESTORING_FORCE * Math.sin(angle) + HOOK_WATER_DRAG * angularVelocity) * dt;
      angle += angularVelocity * dt;

      if (Math.abs(scrollSpeed) < 1 && Math.abs(angle) < 0.002 && Math.abs(angularVelocity) < 0.02) {
        stopSwing();
        return;
      }

      indicator.style.setProperty("--hook-angle", `${angle}rad`);
      swingFrame = requestAnimationFrame(swing);
    };

    const onScroll = () => {
      update();
      if (!animated || swingFrame || reducedMotion.matches || nativeScroll.matches || window.scrollY === previousScroll) return;
      lastSwingTime = performance.now();
      swingFrame = requestAnimationFrame(swing);
    };

    const observer = new ResizeObserver(update);
    observer.observe(document.body);
    window.addEventListener("resize", update);
    window.addEventListener("scroll", onScroll, { passive: true });
    reducedMotion.addEventListener("change", stopSwing);
    nativeScroll.addEventListener("change", stopSwing);
    update();

    return () => {
      stopSwing();
      observer.disconnect();
      window.removeEventListener("resize", update);
      window.removeEventListener("scroll", onScroll);
      reducedMotion.removeEventListener("change", stopSwing);
      nativeScroll.removeEventListener("change", stopSwing);
    };
  }, [animated]);

  return (
    <>
      <div ref={progress} className={styles.progress}>
        <input
          ref={slider}
          className={styles.slider}
          type="range"
          min={0}
          max={100}
          defaultValue={0}
          aria-label={t.landing.controls.diveProgress}
          aria-orientation="vertical"
          onChange={(event) => {
            const root = document.documentElement;
            const limit = root.scrollHeight - root.clientHeight;
            // Inherit the page's scroll behavior so reduced motion is respected.
            window.scrollTo({ top: limit * event.currentTarget.valueAsNumber / 100 });
          }}
        />
        <span className={styles.track} aria-hidden="true">
          <span className={styles.line} />
          <svg className={styles.hook} viewBox="0 0 20 28" fill="none">
            <circle cx="10" cy="4" r="2.25" />
            <path d="M10 6.25v13a4 4 0 0 1-8 0v-4l3 3" />
          </svg>
        </span>
      </div>
      <div className={`landing-scroll relative isolate flex min-h-full flex-col overflow-x-clip ${className}`}>
        {children}
      </div>
    </>
  );
}
