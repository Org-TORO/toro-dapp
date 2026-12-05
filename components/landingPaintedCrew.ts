import { fishermanColors, fishermanWalk, ease, fishingCycle, netRelease, progress } from "./landingFishingCycle";

type Point = [number, number];

function paintedPose(cycle: ReturnType<typeof fishingCycle>, width: number, height: number) {
  const walk = fishermanWalk(cycle.time);
  const deckX = width * (0.428 + walk.pelvis * 0.222);
  const deckY = height * (0.718 - walk.pelvis * 0.014);
  const direction = 1 - 2 * ease(progress(cycle.time, 16.68, 17.33));
  const { gather, follow, windup, regrip, pull, inspect } = cycle;
  const lean = follow * 0.17 - windup * 0.12 + regrip * 0.14 - pull * 0.14 + inspect * 0.04;
  const shoulderX = deckX + direction * (lean + walk.walking * 0.039) + walk.swing * 0.027;
  const shoulderY = deckY - 0.73 - walk.bob * 0.017 + gather * 0.04 + pull * 0.065;
  const reach = follow * 0.32 - windup * 0.40 + regrip * 0.36 - pull * 0.17 + inspect * 0.19;
  const hand: Point = [
    shoulderX + direction * (0.18 + reach + walk.walking * 0.10) - walk.swing * 0.04,
    shoulderY + 0.23 - follow * 0.22 - windup * 0.09 - gather * 0.12 - pull * 0.21 - inspect * 0.17
      - walk.walking * 0.12,
  ];
  return { deckX, deckY, direction, shoulderX, shoulderY, hand };
}

export function paintBoatFisherman(ctx: CanvasRenderingContext2D, width: number, height: number,
  waterline: number, time: number) {
  ctx.clearRect(0, 0, width, height);
  const cycle = fishingCycle(time);
  const walk = fishermanWalk(cycle.time);
  if (walk.inside) return;

  const size = width * 0.086;
  ctx.save();
  ctx.scale(size, size);
  ctx.lineCap = "round";
  ctx.lineJoin = "round";
  const line = (color: string, thickness: number, [start, ...rest]: Point[]) => {
    ctx.strokeStyle = color;
    ctx.lineWidth = thickness;
    ctx.beginPath();
    ctx.moveTo(...start);
    for (const [x, y] of rest) ctx.lineTo(x, y);
    ctx.stroke();
  };
  const oval = (color: string, x: number, y: number, rx: number, ry: number) => {
    ctx.fillStyle = color;
    ctx.beginPath();
    ctx.ellipse(x, y, rx, ry, 0, 0, Math.PI * 2);
    ctx.fill();
  };
  const { shirt, seam, cuff, shorts, hat, hatBand, skin, skinShade, hair } = fishermanColors;
  const { deckX, deckY, direction, shoulderX, shoulderY, hand } = paintedPose(cycle, width / size, height / size);
  const elbow: Point = [shoulderX + (hand[0] - shoulderX) * 0.56 - 0.048 * direction * cycle.pull,
    hand[1] + 0.025 + cycle.pull * 0.12 + cycle.gather * 0.10];
  ctx.globalAlpha = ease(Math.min(1, walk.distance * 14));

  walk.feet.forEach(({ distance, lift, heading, pitch }, index) => {
    const side = index === 0 ? -1 : 1;
    const hip = deckX + side * 0.065;
    const foot = width * (0.428 + distance * 0.222) / size + side * 0.063;
    const roll = Math.sin(pitch) * (pitch > 0 ? 0.082 : -0.036);
    const footY = height * (0.718 - distance * 0.014) / size - lift * 0.051 - roll;
    const toeDirection = Math.sin(heading);
    const knee = (hip + foot) * 0.5 + direction * (0.026 + lift * 0.076 + cycle.windup * 0.02);
    const legColor = side === -1 ? skinShade : skin;
    line(legColor, 0.067, [[knee, deckY - 0.235], [foot, footY - 0.04]]);
    ctx.save();
    ctx.translate(foot, footY - 0.031);
    ctx.rotate(pitch * toeDirection);
    oval(legColor, toeDirection * 0.036, 0, 0.035 + Math.abs(toeDirection) * 0.026, 0.034);
    ctx.restore();
    line(side === -1 ? hair : shorts, 0.132, [[hip, deckY - 0.435], [knee, deckY - 0.248]]);
  });
  const backWrist: Point = [
    shoulderX + direction * (-0.15 - cycle.windup * 0.14 + cycle.gather * 0.23 + cycle.regrip * 0.4 + cycle.pull * 0.14)
      + walk.swing * 0.17,
    shoulderY + 0.27 - cycle.gather * 0.18 - cycle.follow * 0.15 - cycle.pull * 0.20,
  ];
  line(seam, 0.102, [[shoulderX - direction * 0.087, shoulderY + 0.021], [backWrist[0], backWrist[1] - 0.102]]);
  line(skinShade, 0.052, [[backWrist[0], backWrist[1] - 0.102], backWrist]);
  ctx.fillStyle = shirt;
  ctx.beginPath();
  ctx.moveTo(deckX - 0.127, deckY - 0.403);
  ctx.quadraticCurveTo(deckX - 0.11, deckY - 0.55, shoulderX - 0.157, shoulderY + 0.026);
  ctx.quadraticCurveTo(shoulderX - 0.10, shoulderY - 0.067, shoulderX + 0.092, shoulderY - 0.063);
  ctx.quadraticCurveTo(shoulderX + 0.157, shoulderY - 0.031, shoulderX + 0.139, shoulderY + 0.088);
  ctx.lineTo(deckX + 0.13, deckY - 0.396);
  ctx.quadraticCurveTo(deckX, deckY - 0.362, deckX - 0.127, deckY - 0.403);
  ctx.fill();
  line(seam, 0.018, [[shoulderX + direction * 0.035, shoulderY + 0.009], [deckX + direction * 0.066, deckY - 0.432]]);
  line(cuff, 0.027, [[shoulderX - 0.042, shoulderY + 0.070], [shoulderX + 0.01, shoulderY + 0.075]]);
  line(shirt, 0.112, [[shoulderX + direction * 0.09, shoulderY + 0.036], elbow]);
  line(cuff, 0.086, [[elbow[0] - direction * 0.014, elbow[1] - 0.024], elbow]);
  line(skin, 0.059, [elbow, hand]);
  oval(skin, hand[0], hand[1], 0.031, 0.032);

  const headX = shoulderX + direction * (0.018 + cycle.inspect * 0.056) - walk.lookAhead * 0.047;
  const headY = shoulderY - 0.120 + cycle.inspect * 0.028 + walk.glanceDown * 0.042 - walk.bob * 0.008;
  oval(skinShade, shoulderX, shoulderY - 0.046, 0.047, 0.061);
  oval(skin, headX, headY, 0.073, 0.084);
  oval(hair, headX - direction * 0.058, headY - 0.014, 0.026, 0.046);
  oval(skin, headX + direction * 0.066, headY + 0.009, 0.021, 0.023);
  line(skinShade, 0.014, [[headX + direction * 0.038, headY + 0.046], [headX + direction * 0.063, headY + 0.046]]);
  oval(hair, headX + direction * 0.041, headY - 0.003, 0.012, 0.007);
  ctx.save();
  ctx.translate(headX, headY - 0.052);
  ctx.rotate(direction * (0.045 + cycle.inspect * 0.18 + walk.glanceDown * 0.12));
  ctx.fillStyle = hat;
  ctx.beginPath();
  ctx.moveTo(-0.096, -0.003);
  ctx.quadraticCurveTo(-0.089, -0.109, -0.054, -0.111);
  ctx.quadraticCurveTo(0.058, -0.130, 0.082, -0.081);
  ctx.lineTo(0.103, -0.003);
  ctx.fill();
  line(hatBand, 0.023, [[-0.088, -0.015], [-0.006, -0.02], [0.091, -0.015]]);
  oval(hatBand, 0.004, 0.009, 0.180, 0.025);
  oval(hat, 0.004, 0.002, 0.176, 0.020);
  ctx.restore();

  const targetX = width * 0.59 / size;
  const targetY = waterline / size + 0.035;
  const flight = cycle.cast;
  const haul = cycle.haul;
  const start = flight > 0 ? paintedPose(fishingCycle(netRelease), width / size, height / size).hand : hand;
  const x = (start[0] + (targetX - start[0]) * flight) * (1 - haul) + hand[0] * haul;
  const y = (start[1] + (targetY - start[1]) * flight) * (1 - haul) + hand[1] * haul
    - 3.35 * flight * (1 - flight) - Math.sin(haul * Math.PI) * 0.31 + ease(cycle.splash) * 0.14 * (1 - haul);
  const spread = 0.12 + ease(progress(flight, 0.11, 0.76)) * (1 - haul) * 0.91 + cycle.inspect * 0.15;
  const drop = 0.30 + Math.sin(haul * Math.PI) * 0.35;
  ctx.save();
  ctx.beginPath();
  ctx.rect(0, 0, width / size, Math.max(0, targetY));
  ctx.clip();
  const ropeHand: Point = [
    hand[0] + (backWrist[0] - hand[0]) * cycle.regrip * 0.52,
    hand[1] + (backWrist[1] - hand[1]) * cycle.regrip * 0.52,
  ];
  line("#dfc795", 0.024, [ropeHand, [x, y]]);
  if (y < targetY) {
    for (const across of [-1, -0.56, 0, 0.56, 1]) {
      line("#e3cc9c", 0.017, [[x, y], [x + across * spread * 0.5, y + drop]]);
    }
    for (const band of [0.45, 0.72, 1]) {
      line("#d4b887", band === 1 ? 0.030 : 0.017,
        [[x - spread * band * 0.5, y + drop * band], [x, y + drop * band + 0.035],
          [x + spread * band * 0.5, y + drop * band]]);
    }
  }
  ctx.restore();
  if (cycle.splash > 0 && cycle.splash < 1) {
    ctx.globalAlpha = (1 - cycle.splash) * 0.72;
    ctx.strokeStyle = "#e2fae5";
    ctx.lineWidth = 0.026;
    ctx.beginPath();
    ctx.ellipse(targetX, targetY - 0.01, 0.27 + cycle.splash * 0.81, 0.035 + cycle.splash * 0.11, 0, 0, Math.PI * 2);
    ctx.stroke();
  }
  ctx.restore();
}
