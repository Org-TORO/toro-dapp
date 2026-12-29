"use client";

/* The change between pages: a swell passes over the window. Sunlit shallows
   lead, the deep follows, both cut from the landing page's own painted sea, and
   the tuna from the can's label swim through while the next page's name shows.
   The route swaps behind the water, then the swell carries on up and away.
   Going back or forward in the browser plays it too; back runs the other way,
   like the tide going out, and lands where you had scrolled to. Links and
   history are both caught here, so no page has to know. Only transforms and
   opacity move. Reduced motion skips it (the route's own loading bar still shows). */

import { usePathname } from "next/navigation";
import { useEffect, useRef } from "react";
import { useT } from "@/src/lib/i18n";

const WAVE = 150; // height of the crest, px
const RISE_MS = 800;
const HOLD_MS = 260;
const LEAVE_MS = 800;
/** The deep water follows the shallows by this much. */
const FOLLOW_MS = 130;
/** Never leave the page covered, even if the next route fails to load. */
const GIVE_UP_MS = 5000;
const EASE = "cubic-bezier(0.55, 0.05, 0.25, 1)";

/** One 1200px period of a crest (or, flipped, the trailing edge), as a mask tile. */
function edge(phase: number, flipped: boolean) {
  const pts: string[] = [];
  for (let x = 0; x <= 1200; x += 30) {
    const a = (x / 1200) * 2 * Math.PI + phase;
    const y = WAVE * (0.5 + 0.34 * Math.sin(a) + 0.12 * Math.sin(2 * a + 1));
    pts.push(`${x} ${y.toFixed(1)}`);
  }
  const base = flipped ? 0 : WAVE;
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="1200" height="${WAVE}"><path d="M0 ${base}L${pts.join("L")}L1200 ${base}Z"/></svg>`;
  return `url("data:image/svg+xml,${encodeURIComponent(svg)}")`;
}

const swellMask = (phase: number) => [
  `${edge(phase, false)} 0 0 / 1200px ${WAVE}px repeat-x`,
  `linear-gradient(#000 0 0) 0 ${WAVE - 1}px / 100% calc(100% - ${2 * WAVE - 2}px) no-repeat`,
  `${edge(phase, true)} 0 100% / 1200px ${WAVE}px repeat-x`,
].join(", ");

const LAYERS = [
  { image: "/landing-painted-shallows.webp", color: "#178f97", mask: swellMask(0) },
  { image: "/landing-painted-depth.webp", color: "#06314a", mask: swellMask(1.9) },
];

/** Tuna from the can label: height on screen (%), width (rem), head start (ms). */
const SCHOOL = [
  { y: 24, w: 11, d: 120 },
  { y: 62, w: 15, d: 0 },
  { y: 74, w: 8, d: 260 },
];

type Navigate = (href: string) => void;

export default function PageChange({ navigate }: { navigate: Navigate }) {
  const pathname = usePathname();
  const { t } = useT();
  const box = useRef<HTMLDivElement>(null);
  const swell = useRef<HTMLDivElement>(null);
  const back = useRef<HTMLDivElement>(null);
  const label = useRef<HTMLParagraphElement>(null);
  const school = useRef<HTMLDivElement>(null);
  const arrived = useRef<(() => void) | null>(null);
  /** The page on screen, which the address runs ahead of during back and forward. */
  const shown = useRef(pathname);
  const labels = useRef(t.nav);
  labels.current = t.nav;

  useEffect(() => {
    shown.current = pathname;
    arrived.current?.();
  }, [pathname]);

  useEffect(() => {
    let busy = false;
    let covering = false;
    let resent = false;
    const scrolls = new Map<string, number>();
    const still = () => matchMedia("(prefers-reduced-motion: reduce)").matches;
    // Safari and Firefox may lack the Navigation API; there every step counts as back.
    const step = () => (window as { navigation?: { currentEntry?: { index: number } } }).navigation?.currentEntry?.index ?? -1;
    let at = step();

    // The browser would otherwise move the old page to the new page's scroll
    // position before the water covers it. Reloads keep the browser's own.
    const own = () => { if (!still()) history.scrollRestoration = "manual"; };
    const giveBack = () => { history.scrollRestoration = "auto"; };
    own();

    const labelFor = (path: string, hash: string) => {
      const nav = labels.current;
      if (hash === "#about") return nav.about;
      if (hash === "#docs") return nav.docs;
      if (hash === "#team") return nav.team;
      if (path.startsWith("/explorer")) return nav.explorer;
      if (path.startsWith("/trustgraph")) return nav.reviewGraph;
      if (path.startsWith("/contact")) return nav.contact;
      return path === "/" ? nav.home : "TORO";
    };

    async function pass(name: string, swap: () => void, { back: out = false, waits, restore }: { back?: boolean; waits?: () => boolean; restore?: () => void } = {}) {
      const el = box.current;
      const front = swell.current;
      const lead = back.current;
      const n = label.current;
      const fish = school.current ? Array.from(school.current.children) : [];
      if (!el || !front || !lead || !n) return swap();
      busy = covering = true;
      scrolls.set(shown.current, scrollY);
      n.textContent = name;
      el.style.visibility = "visible";
      const H = innerHeight;
      const covered = `translate(-4%, ${-WAVE}px)`;
      const under = `translate(-8%, ${H}px)`;
      const over = `translate(0, ${-(H + 2 * WAVE)}px)`;
      const [from, to] = out ? [over, under] : [under, over];
      const sweep = (frames: string[], ms: number) => Promise.all([
        lead.animate({ transform: frames }, { duration: ms, easing: EASE, fill: "both" }).finished,
        front.animate({ transform: frames }, { duration: ms, delay: FOLLOW_MS, easing: EASE, fill: "both" }).finished,
      ]);
      try {
        n.animate({ transform: [`translateY(${out ? -30 : 30}%)`, "none"], opacity: [0, 1] }, { duration: 420, delay: RISE_MS * 0.55, easing: "cubic-bezier(0.22, 1, 0.36, 1)", fill: "both" });
        fish.forEach((f, i) => f.animate(
          { transform: out ? ["translateX(105vw) scaleX(-1)", "translateX(-20vw) scaleX(-1)"] : ["translateX(-20vw)", "translateX(105vw)"], opacity: [0, 1, 1, 0] },
          { duration: RISE_MS + HOLD_MS + 700, delay: RISE_MS * 0.45 + SCHOOL[i].d, easing: "cubic-bezier(0.3, 0.2, 0.6, 0.9)", fill: "both" },
        ));
        await sweep([from, covered], RISE_MS);
        covering = false;
        const here = new Promise<void>((done) => {
          arrived.current = done;
          setTimeout(done, GIVE_UP_MS);
        });
        const wait = waits?.() ?? true;
        swap();
        if (wait) await here;
        arrived.current = null;
        restore?.();
        await new Promise((ok) => setTimeout(ok, HOLD_MS));
        n.animate({ opacity: [1, 0] }, { duration: 200, fill: "both" });
        await sweep([covered, to], LEAVE_MS);
      } finally {
        arrived.current = null;
        el.getAnimations({ subtree: true }).forEach((x) => x.cancel());
        el.style.visibility = "hidden";
        busy = covering = false;
        at = step();
      }
    }

    function onClick(e: MouseEvent) {
      if (e.defaultPrevented || e.button || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
      if (still()) return;
      const a = e.target instanceof Element ? e.target.closest("a") : null;
      if (!a || a.target || a.hasAttribute("download") || a.origin !== location.origin || a.pathname === location.pathname) return;
      e.preventDefault();
      e.stopPropagation();
      if (busy) return;
      const to = a.pathname + a.search + a.hash;
      void pass(labelFor(a.pathname, a.hash), () => navigate(to));
    }

    // The address has already changed here but the page hasn't: hold the event
    // back from the router until the water covers the page, then send it on.
    function onPop(e: PopStateEvent) {
      if (resent) return;
      if (still()) return giveBack();
      if (busy) {
        // Pressed again mid-way: while covering, the held event picks up the
        // newest address; after that the router simply follows.
        if (covering) e.stopImmediatePropagation();
        return;
      }
      const now = step();
      const out = now < 0 || now < at;
      at = now;
      if (location.pathname === shown.current) return;
      e.stopImmediatePropagation();
      void pass(labelFor(location.pathname, ""), () => {
        resent = true;
        dispatchEvent(new PopStateEvent("popstate", { state: history.state }));
        resent = false;
      }, {
        back: out,
        waits: () => location.pathname !== shown.current,
        restore: () => {
          own();
          scrollTo({ top: scrolls.get(shown.current) ?? 0, behavior: "instant" });
        },
      });
    }

    window.addEventListener("click", onClick, true);
    window.addEventListener("popstate", onPop, true);
    window.addEventListener("pagehide", giveBack);
    window.addEventListener("pageshow", own);
    return () => {
      window.removeEventListener("click", onClick, true);
      window.removeEventListener("popstate", onPop, true);
      window.removeEventListener("pagehide", giveBack);
      window.removeEventListener("pageshow", own);
      giveBack();
    };
  }, [navigate]);

  return (
    <div ref={box} aria-hidden="true" className="invisible fixed inset-0 z-[100] select-none overflow-hidden" style={{ pointerEvents: "none" }}>
      {LAYERS.map(({ image, color, mask }, i) => (
        <div
          key={image}
          ref={i ? swell : back}
          className="absolute left-0 top-0 will-change-transform"
          style={{
            width: "109%",
            height: `calc(100% + ${2 * WAVE}px)`,
            transform: "translateY(110vh)",
            background: `${color} url(${image}) center / cover`,
            mask,
          }}
        />
      ))}
      <div ref={school} className="absolute inset-0">
        {SCHOOL.map(({ y, w }) => (
          <div key={y} className="absolute left-0 opacity-0" style={{ top: `${y}%`, width: `${w}rem` }}>
            {/* The label art faces left; the school swims right. */}
            <img src="/toro-tuna-art.webp" alt="" width={1024} height={482} className="block h-auto w-full -scale-x-100" />
          </div>
        ))}
      </div>
      <div className="absolute inset-0 grid place-items-center px-6 text-center text-white">
        <p ref={label} className="font-display opacity-0" style={{ fontSize: "clamp(3rem, 9vw, 8rem)", lineHeight: 1.05 }} />
      </div>
    </div>
  );
}
