import { useEffect } from "react";
import { glide, pace } from "@/src/lib/scroll-pace";

export const NATIVE_SCROLL_QUERY = "(max-width: 47.999rem), (pointer: coarse)";

/* Eased scrolling whose speed depends on where you are: slow around a chapter
   in place, quick between two (src/lib/scroll-pace.ts, same engine as TwoPeek).
   The page follows the input freely, so it only tends to rest near a chapter
   and never snaps. Wheel, keys and in-page links share it. Touch stays native.
   Chapters are the landing page's [data-landing-center] blocks; every other
   page is one long stretch. */

/** Wheel input is stretched a little, since most of it is spent near chapters. */
const SPEED = 1.3;
const NOTCH = 100;

export function useSmoothScroll(pathname: string, navigationPending: boolean) {
  useEffect(() => {
    if (navigationPending) return;
    const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)");
    const nativeScroll = window.matchMedia(NATIVE_SCROLL_QUERY);
    if (reducedMotion.matches || nativeScroll.matches) return;

    const root = document.documentElement;
    const landing = pathname === "/" ? document.querySelector(".landing-scroll") : null;
    const limit = () => root.scrollHeight - root.clientHeight;

    /** Where each chapter rests: its middle in the window below the header, or its top. */
    const findStops = () => {
      const max = limit();
      const header = (landing ? document.querySelector("nav") : null)?.clientHeight ?? 0;
      const visible = innerHeight - header;
      const stops = [0, max];
      landing?.querySelectorAll<HTMLElement>("[data-landing-center]").forEach((el) => {
        const r = el.getBoundingClientRect();
        const top = scrollY + r.top;
        const at = el.dataset.landingCenter === "start" ? top : top + r.height / 2 - (header + visible / 2);
        stops.push(Math.round(Math.min(max, Math.max(0, at))));
        // A chapter taller than the window also rests at its end.
        if (r.height > visible + 8) stops.push(Math.round(Math.min(max, Math.max(0, top + r.height - innerHeight))));
      });
      return stops.sort((a, b) => a - b);
    };

    let x = scrollY;
    let v = 0;
    let goal = x;
    let moving = false;
    let last = -1e3;
    let stops: number[] = [];
    let frame = 0;
    let before = 0;

    const go = (to: number) => {
      goal = Math.min(limit(), Math.max(0, to));
      moving = true;
      if (!frame) {
        before = performance.now();
        frame = requestAnimationFrame(tick);
      }
    };
    const tick = (now: number) => {
      frame = 0;
      if (!moving) return;
      ({ x, v } = glide(x, v, goal, Math.min(now - before, 50) / 1000));
      before = now;
      if (Math.abs(x - goal) < 0.4 && Math.abs(v) < 8) {
        x = goal;
        v = 0;
        moving = false;
      }
      scrollTo({ top: x, behavior: "instant" });
      if (moving) frame = requestAnimationFrame(tick);
    };
    const push = (delta: number) => {
      const now = performance.now();
      if (now - last > 400) stops = findStops();
      last = now;
      if (!moving) x = goal = scrollY;
      go(pace(goal, delta, stops, innerHeight));
    };

    const inNestedScroller = (event: Event) => {
      for (const node of event.composedPath()) {
        if (node === document.body || node === root) break;
        if (node instanceof Element && node.scrollHeight > node.clientHeight && /^(auto|scroll)$/.test(getComputedStyle(node).overflowY)) return true;
      }
      return false;
    };

    const onWheel = (e: WheelEvent) => {
      if (e.ctrlKey || e.metaKey || e.shiftKey || e.defaultPrevented || !e.cancelable || Math.abs(e.deltaX) > Math.abs(e.deltaY) || !e.deltaY) return;
      if (inNestedScroller(e)) return;
      e.preventDefault();
      push(SPEED * e.deltaY * (e.deltaMode === 1 ? NOTCH / 3 : e.deltaMode === 2 ? innerHeight : 1));
    };
    const onKey = (e: KeyboardEvent) => {
      if (e.ctrlKey || e.metaKey || e.altKey || e.defaultPrevented) return;
      const el = e.target as HTMLElement;
      if (el.closest("input, textarea, select, [contenteditable], dialog")) return;
      const screen = innerHeight * 0.9;
      const step: Record<string, number> = { ArrowDown: SPEED * NOTCH, ArrowUp: -SPEED * NOTCH, PageDown: screen, PageUp: -screen };
      let delta = step[e.key];
      if (e.key === " " && !el.closest("button, a, summary")) delta = e.shiftKey ? -screen : screen;
      if (!delta) return;
      e.preventDefault();
      push(delta);
    };
    const onClick = (e: MouseEvent) => {
      if (e.button || e.ctrlKey || e.metaKey || e.shiftKey || e.defaultPrevented) return;
      const hash = (e.target as Element).closest?.('a[href^="#"]')?.getAttribute("href");
      const to = hash && hash.length > 1 ? document.getElementById(hash.slice(1)) : null;
      if (!to) return;
      e.preventDefault();
      history.pushState(null, "", hash);
      if (!moving) x = scrollY;
      const margin = parseFloat(getComputedStyle(to).scrollMarginTop) || 0;
      go(to.getBoundingClientRect().top + scrollY - margin);
    };
    // Anything else that moves the page (touch, focus, find in page) wins.
    const onScroll = () => {
      if (Math.abs(scrollY - x) < 3) return;
      x = goal = scrollY;
      v = 0;
      moving = false;
    };

    addEventListener("wheel", onWheel, { passive: false });
    addEventListener("keydown", onKey);
    addEventListener("click", onClick);
    addEventListener("scroll", onScroll, { passive: true });
    return () => {
      cancelAnimationFrame(frame);
      removeEventListener("wheel", onWheel);
      removeEventListener("keydown", onKey);
      removeEventListener("click", onClick);
      removeEventListener("scroll", onScroll);
    };
  }, [pathname, navigationPending]);
}
