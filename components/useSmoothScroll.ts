import { useEffect } from "react";

const WHEEL_RESPONSE_MS = 50;
const WHEEL_IDLE_MS = 48;
const COAST_DECAY_MS = 135;
export const NATIVE_SCROLL_QUERY = "(max-width: 47.999rem), (pointer: coarse)";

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

export function useSmoothScroll(pathname: string, navigationPending: boolean) {
  useEffect(() => {
    if (navigationPending) return;
    const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)");
    const nativeScroll = window.matchMedia(NATIVE_SCROLL_QUERY);
    const root = document.documentElement;
    const landing = pathname === "/" ? document.querySelector(".landing-scroll") : null;
    const chapters = landing?.querySelectorAll<HTMLElement>("[data-landing-center]");
    const navbar = landing ? document.querySelector("nav") : null;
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
        if (chapters?.length) {
          target = chapterStop(
            chapters, root.clientHeight, navbar?.clientHeight ?? 0,
            lastScroll, origin, position, target, direction, limit,
          );
        }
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

      // Let nested scroll areas handle wheel input, including native scroll chaining.
      for (const node of event.composedPath()) {
        if (node === document.body || node === root) break;
        if (
          node instanceof Element && node.scrollHeight > node.clientHeight &&
          /^(auto|scroll)$/.test(getComputedStyle(node).overflowY)
        ) {
          cancel();
          return;
        }
      }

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
    window.addEventListener("popstate", cancel);
    reducedMotion.addEventListener("change", cancel);
    nativeScroll.addEventListener("change", cancel);

    return () => {
      cancel();
      window.removeEventListener("wheel", onWheel);
      window.removeEventListener("keydown", cancel);
      window.removeEventListener("pointerdown", cancel);
      window.removeEventListener("popstate", cancel);
      reducedMotion.removeEventListener("change", cancel);
      nativeScroll.removeEventListener("change", cancel);
    };
  }, [pathname, navigationPending]);
}
