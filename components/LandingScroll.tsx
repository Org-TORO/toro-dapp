"use client";

import { useEffect, useRef, type ReactNode } from "react";
import { useT } from "@/src/lib/i18n";
import styles from "./LandingScroll.module.css";

const WHEEL_RESPONSE_MS = 50;
const WHEEL_IDLE_MS = 48;
const COAST_DECAY_MS = 135;
const HOOK_RESTORING_FORCE = 88;
const HOOK_WATER_DRAG = 7;
const HOOK_INERTIA = 0.0025;
const NATIVE_SCROLL_QUERY = "(max-width: 47.999rem), (pointer: coarse)";

function chapterStop(
  chapters: NodeListOf<HTMLElement>,
  viewportHeight: number,
  headerHeight: number,
  scroll: number,
  origin: number,
  position: number,
  destination: number,
  direction: number,
  limit: number,
) {
  const visibleHeight = viewportHeight - headerHeight;
  const viewportCenter = headerHeight + visibleHeight / 2;
  let stop = destination;
  let closest = Infinity;

  for (const chapter of chapters) {
    const bounds = chapter.getBoundingClientRect();
    const center = chapter.dataset.landingCenter === "start"
      ? scroll + bounds.top
      : scroll + bounds.top + bounds.height / 2 - viewportCenter;
    const target = Math.max(0, Math.min(limit, center));
    const fits = bounds.height <= visibleHeight || chapter.dataset.landingCenter === "start";
    const reach = fits ? Math.min(180, visibleHeight * 0.22) : Math.min(72, visibleHeight * 0.1);
    const distance = Math.abs(target - destination);

    // Let the next gesture leave a centered chapter. Long chapters only catch near their midpoint.
    if (
      (target - origin) * direction <= 2 ||
      (target - position) * direction < -reach ||
      (target - destination) * direction > reach ||
      (!fits && distance > reach) ||
      distance >= closest
    ) continue;

    stop = target;
    closest = distance;
  }

  return stop;
}

export default function LandingScroll({ children, animated, className }: {
  children: ReactNode;
  animated: boolean;
  className: string;
}) {
  const { t } = useT();
  const progress = useRef<HTMLDivElement>(null);
  const slider = useRef<HTMLInputElement>(null);
  const stage = useRef<HTMLDivElement>(null);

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

  useEffect(() => {
    if (!animated || !stage.current) return;
    const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)");
    const nativeScroll = window.matchMedia(NATIVE_SCROLL_QUERY);
    const root = document.documentElement;
    const chapters = stage.current.querySelectorAll<HTMLElement>("[data-landing-center]");
    const navbar = document.querySelector("nav");
    let frame = 0;
    let position = 0;
    let target = 0;
    let origin = 0;
    let lastScroll = 0;
    let lastTime = 0;
    let lastWheelTime = 0;
    let direction = 0;
    let coasting = false;

    const cancel = () => {
      cancelAnimationFrame(frame);
      frame = 0;
    };

    const step = (time: number) => {
      frame = 0;
      if (window.scrollY !== lastScroll) return;

      const limit = root.scrollHeight - root.clientHeight;
      target = Math.max(0, Math.min(limit, target));
      const coastStart = lastWheelTime + WHEEL_IDLE_MS;
      if (!coasting && time >= coastStart) {
        const activeElapsed = Math.max(0, coastStart - lastTime);
        position += (target - position) * (1 - Math.exp(-activeElapsed / WHEEL_RESPONSE_MS));
        lastTime = coastStart;
        coasting = true;
        // Keep the current speed as the slower decay carries the page farther.
        target = position + (target - position) * (COAST_DECAY_MS / WHEEL_RESPONSE_MS);
        target = Math.max(0, Math.min(limit, target));
        target = chapterStop(
          chapters, root.clientHeight, navbar?.clientHeight ?? 0,
          lastScroll, origin, position, target, direction, limit,
        );
      }

      const elapsed = Math.max(0, time - lastTime);
      lastTime = time;
      const decay = coasting ? COAST_DECAY_MS : WHEEL_RESPONSE_MS;
      position += (target - position) * (1 - Math.exp(-elapsed / decay));
      const settled = Math.abs(target - position) < 0.5;
      window.scrollTo({ top: settled ? target : position, behavior: "instant" });
      lastScroll = window.scrollY;

      if (!settled) frame = requestAnimationFrame(step);
    };

    const onWheel = (event: WheelEvent) => {
      const mode = event.deltaMode;
      const { deltaX, deltaY } = event;
      if (
        reducedMotion.matches || nativeScroll.matches || event.defaultPrevented || !event.cancelable ||
        event.ctrlKey || event.metaKey || event.shiftKey ||
        Math.abs(deltaX) >= Math.abs(deltaY)
      ) return;

      const current = window.scrollY;
      if (frame && current !== lastScroll) cancel();

      const unit = mode === WheelEvent.DOM_DELTA_LINE ? 16 :
        mode === WheelEvent.DOM_DELTA_PAGE ? root.clientHeight : 1;
      const limit = root.scrollHeight - root.clientHeight;
      const nextDirection = Math.sign(deltaY);
      const continuing = frame && !coasting && nextDirection === direction;
      const next = Math.max(0, Math.min(limit, (continuing ? target : current) + deltaY * unit));
      if (!frame && next === current) return;

      event.preventDefault();
      target = next;
      direction = nextDirection;
      coasting = false;
      lastWheelTime = performance.now();
      if (!continuing) {
        origin = position = lastScroll = current;
        lastTime = lastWheelTime;
      }
      if (!frame) frame = requestAnimationFrame(step);
    };

    window.addEventListener("wheel", onWheel, { passive: false });
    window.addEventListener("keydown", cancel);
    window.addEventListener("pointerdown", cancel);
    reducedMotion.addEventListener("change", cancel);
    nativeScroll.addEventListener("change", cancel);

    return () => {
      cancel();
      window.removeEventListener("wheel", onWheel);
      window.removeEventListener("keydown", cancel);
      window.removeEventListener("pointerdown", cancel);
      reducedMotion.removeEventListener("change", cancel);
      nativeScroll.removeEventListener("change", cancel);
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
            window.scrollTo({ top: limit * event.currentTarget.valueAsNumber / 100, behavior: "instant" });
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
      <div ref={stage} className={`landing-scroll relative isolate flex min-h-full flex-col overflow-x-clip ${className}`}>
        {children}
      </div>
    </>
  );
}
