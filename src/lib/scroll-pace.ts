// Ported from the TwoPeek project (lib/scroll/pace.ts).
// Scroll speed that depends on where you are: slow around a section in place,
// quick between two. The reader keeps full control, and a scroll that simply
// runs out tends to end near a section. Nothing pulls the page anywhere.

/** 0 is an even speed. At 0.4 the page moves at 0.6x in place and 1.4x halfway between:
    TORO's chapters are shorter than the window, so a stronger pull would feel like stops. */
const LINGER = 0.4;

/** Even progress between two sections, 0..1, turned into paced progress. */
export const linger = (t: number, amount = LINGER) => t - (amount * Math.sin(2 * Math.PI * t)) / (2 * Math.PI);

/** The inverse of `linger`; it always rises, so halving finds it. */
function even(w: number, amount: number): number {
  let [lo, hi] = [0, 1];
  for (let i = 0; i < 24; i++) {
    const mid = (lo + hi) / 2;
    if (linger(mid, amount) < w) lo = mid;
    else hi = mid;
  }
  return (lo + hi) / 2;
}

/** Where `delta` pixels of input take the page from `y`. `stops` ascend and span the page. */
export function pace(y: number, delta: number, stops: readonly number[], view: number): number {
  const s = stops.filter((v, i) => !i || v > stops[i - 1]);
  const [first, last] = [s[0], s[s.length - 1]];
  let at = Math.min(last, Math.max(first, y));
  let left = delta;
  const dir = Math.sign(delta);
  while (left * dir > 0 && (dir > 0 ? at < last : at > first)) {
    const i = dir > 0 ? s.findIndex((v) => v > at) - 1 : s.findLastIndex((v) => v < at);
    const [from, long] = [s[i], s[i + 1] - s[i]];
    // A long stretch has more to read in the middle, so its pace is more even.
    const amount = LINGER * Math.min(1, (1.3 * view) / long);
    const t = even((at - from) / long, amount);
    const next = t + left / long;
    if (next > 0 && next < 1) return from + long * linger(next, amount);
    at = dir > 0 ? from + long : from;
    left -= (dir > 0 ? 1 - t : -t) * long;
  }
  return at;
}

/** One frame of a critically damped spring: speeds up, slows down, never overshoots from rest. */
export function glide(x: number, v: number, goal: number, dt: number, stiffness = 9.1): { x: number; v: number } {
  const d = x - goal;
  const k = v + stiffness * d;
  const e = Math.exp(-stiffness * dt);
  return { x: goal + (d + k * dt) * e, v: (v - stiffness * k * dt) * e };
}
