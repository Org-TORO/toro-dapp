export const fishermanColors = {
  shirt: "#729eae",
  seam: "#527d8c",
  cuff: "#9abbc1",
  shorts: "#293c42",
  hat: "#90916d",
  hatBand: "#626951",
  skin: "#ad7656",
  skinShade: "#784e3d",
  hair: "#383630",
};

export function progress(time: number, start: number, end: number) {
  return Math.max(0, Math.min(1, (time - start) / (end - start)));
}

export function ease(value: number) {
  return value * value * (3 - 2 * value);
}

export const netRelease = 7.54;
export const netImpact = 8.65;

const move = (time: number, start: number, end: number) => ease(progress(time, start, end));

export function makeFishingClock(random = Math.random) {
  let start = 0;
  const interval = () => 21.5 + random() * 7;
  let next = interval();
  return (elapsed: number) => {
    while (elapsed >= next) {
      start = next;
      next += interval();
    }
    return elapsed - start;
  };
}

export function fishingCycle(elapsed: number) {
  const time = elapsed % 29;
  const firstPull = move(time, 10.94, 11.59);
  const secondPull = move(time, 11.98, 12.59);
  const lastPull = move(time, 12.89, 14.10);
  return {
    time,
    gather: move(time, 5.92, 6.60) * (1 - move(time, 6.79, 7.13)),
    windup: move(time, 6.62, 7.18) * (1 - move(time, 7.20, netRelease)),
    cast: progress(time, netRelease, netImpact),
    follow: move(time, 7.20, 7.78) * (1 - move(time, 7.97, 8.81)),
    haul: firstPull * 0.25 + secondPull * 0.32 + lastPull * 0.43,
    pull: firstPull * (1 - move(time, 11.55, 11.96)) * 0.76
      + secondPull * (1 - move(time, 12.57, 12.91)) * 0.90
      + lastPull * (1 - move(time, 14.08, 14.62)),
    regrip: move(time, 10.53, 10.94) * (1 - firstPull)
      + move(time, 11.53, 11.95) * (1 - secondPull)
      + move(time, 12.55, 12.87) * (1 - lastPull),
    inspect: move(time, 14.03, 14.61) * (1 - move(time, 15.35, 16.30)),
    watchWater: move(time, 8.24, 9.06) * (1 - move(time, 13.87, 14.70)),
    splash: progress(time, netImpact, netImpact + 1),
  };
}

type Footfall = [liftOff: number, landing: number, distance: number, heading: number];

const toRail: Footfall[] = [
  [2.72, 3.13, 0.15, 1.34], [3.08, 3.56, 0.32, 1.32],
  [3.51, 3.96, 0.48, 1.29], [3.91, 4.39, 0.65, 1.22],
  [4.34, 4.79, 0.81, 1.03], [4.75, 5.27, 1, 0.16],
  [5.24, 5.70, 1, -0.26],
];

const toCabin: Footfall[] = [
  [16.83, 17.23, 0.94, -1.26], [17.17, 17.63, 0.79, -1.81],
  [17.58, 18.04, 0.62, -1.81], [17.99, 18.42, 0.44, -1.80],
  [18.38, 18.81, 0.26, -1.79], [18.76, 19.23, 0.08, -1.80],
  [19.18, 19.68, 0, -1.80], [19.62, 19.87, 0, -1.80],
];

function footPose(time: number, side: number, steps: Footfall[], returning: boolean) {
  let distance = returning ? 1 : 0;
  let heading = returning ? (side === 0 ? -0.26 : 0.16) : 1.34;
  let lift = 0;
  let pitch = 0;
  for (let step = side; step < steps.length; step += 2) {
    const [liftOff, landing, target, targetHeading] = steps[step];
    if (time <= liftOff - 0.11) break;
    const phase = progress(time, liftOff, landing);
    const swing = ease(phase);
    const stride = Math.min(1, Math.abs(target - distance) * 8);
    distance += (target - distance) * swing;
    heading += (targetHeading - heading) * swing;
    lift = Math.sin(Math.PI * phase ** 0.88) ** 1.35 * (0.70 + stride * 0.30);
    pitch = 0.36 * move(time, liftOff - 0.11, liftOff) * (1 - move(phase, 0, 0.48))
      - 0.24 * move(phase, 0.58, 0.96) * (1 - move(time, landing, landing + 0.10));
    if (phase < 1) break;
  }
  return { distance, heading, lift, pitch };
}

function walkingDistance(value: number) {
  // Accelerate out of the doorway, cruise across the deck, then ease onto the last foot.
  const edge = 0.19;
  const front = Math.min(value, 1 - value);
  const distance = (front < edge ? front * front / (2 * edge) : front - edge * 0.5) / (1 - edge);
  return value < 0.5 ? distance : 1 - distance;
}

export function fishermanWalk(time: number) {
  const returning = time >= 16.68;
  const steps = returning ? toCabin : toRail;
  const walk = returning ? progress(time, 17.06, 19.76) : progress(time, 2.70, 5.64);
  const distance = returning ? 1 - walkingDistance(walk) : walkingDistance(walk);
  const feet = [footPose(time, 0, steps, returning), footPose(time, 1, steps, returning)];
  let phase = 0;
  let previous = steps[0][0];
  for (const [, landing] of steps) {
    phase += progress(time, previous, landing);
    previous = landing;
    if (time < landing) break;
  }
  const envelope = move(walk, 0, 0.17) * (1 - move(walk, 0.81, 1));
  const swing = Math.sin(Math.PI * (phase - 0.45)) * envelope;
  const bob = Math.cos(2 * Math.PI * (phase - 0.42)) * envelope;
  const turn = move(time, 4.67, 5.73);
  const turnBack = move(time, 16.78, 17.51);
  const heading = 1.34 - 1.58 * turn - 1.56 * turnBack;
  const lookAhead = move(time, 4.31, 5.23) * (1 - move(time, 5.24, 5.77))
    + move(time, 16.56, 17.02) * (1 - move(time, 17.03, 17.52));
  return {
    distance,
    pelvis: distance * 0.72 + (feet[0].distance + feet[1].distance) * 0.14,
    inside: time <= 2.6 || time >= 19.89,
    heading,
    lookAhead,
    glanceDown: move(time, 2.6, 2.92) * (1 - move(time, 3.07, 3.65))
      + move(time, 18.67, 19.09) * (1 - move(time, 19.31, 19.89)),
    walking: envelope,
    swing,
    bob,
    feet,
  };
}
