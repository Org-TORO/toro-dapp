import { useEffect, type RefObject } from "react";

/* Chapters surface as you reach them. Titles arrive refracted, as if seen
   through moving water, and settle clear; [data-rise] blocks float up behind
   them. Runs once per element and only for content still below the fold, so
   nothing is hidden without JavaScript or under reduced motion. */

const SETTLE_MS = 1100;
const RISE_MS = 900;
const EASE = "cubic-bezier(0.16, 1, 0.3, 1)";
const SVG = "http://www.w3.org/2000/svg";
let filters = 0;

function refract(title: HTMLElement) {
  const id = `surfacing-${filters++}`;
  const svg = document.createElementNS(SVG, "svg");
  svg.setAttribute("aria-hidden", "true");
  svg.setAttribute("width", "0");
  svg.setAttribute("height", "0");
  svg.style.position = "absolute";
  svg.innerHTML = `<filter id="${id}" x="-5%" y="-20%" width="110%" height="140%">
    <feTurbulence type="fractalNoise" baseFrequency="0.008 0.045" numOctaves="2" seed="${filters}" result="water"/>
    <feDisplacementMap in="SourceGraphic" in2="water" scale="0" xChannelSelector="R" yChannelSelector="G"/>
  </filter>`;
  document.body.append(svg);
  const map = svg.querySelector("feDisplacementMap")!;
  title.style.filter = `url(#${id})`;
  const start = performance.now();
  let frame = requestAnimationFrame(function settle(now) {
    const t = Math.min(1, Math.max(0, (now - start) / SETTLE_MS));
    map.setAttribute("scale", String(26 * (1 - t) ** 3));
    if (t < 1) frame = requestAnimationFrame(settle);
    else clear();
  });
  function clear() {
    cancelAnimationFrame(frame);
    title.style.filter = "";
    svg.remove();
  }
  return clear;
}

export function useSurfacing(root: RefObject<HTMLElement | null>) {
  useEffect(() => {
    if (!root.current || matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const waiting = Array.from(root.current.querySelectorAll<HTMLElement>("[data-landing-center] h2, [data-rise]"))
      .filter((el) => el.getBoundingClientRect().top > innerHeight);
    const cleanups: (() => void)[] = [];
    const observer = new IntersectionObserver((entries) => {
      for (const { target, isIntersecting } of entries) {
        if (!isIntersecting) continue;
        observer.unobserve(target);
        const el = target as HTMLElement;
        el.style.opacity = "";
        const title = el.tagName === "H2";
        if (title) cleanups.push(refract(el));
        const delay = title ? 0 : Number(el.dataset.rise) || 0;
        const motion = el.animate(
          { opacity: [0, 1], translate: [title ? "0 0.25em" : "0 2rem", "0 0"] },
          { duration: title ? SETTLE_MS : RISE_MS, delay, easing: EASE, fill: "backwards" },
        );
        cleanups.push(() => motion.cancel());
      }
    }, { rootMargin: "0px 0px -8% 0px" });
    waiting.forEach((el) => {
      el.style.opacity = "0";
      observer.observe(el);
    });
    return () => {
      observer.disconnect();
      cleanups.forEach((stop) => stop());
      waiting.forEach((el) => { el.style.opacity = ""; });
    };
  }, [root]);
}
