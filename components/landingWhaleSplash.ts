import { ease, progress } from "./landingFishingCycle";

const splashDuration = 4.7;

const drops = Array.from({ length: 78 }, (_, i) => ({
  x: (i * 0.618034 + 0.083) % 1,
  y: (i * 0.414214 + 0.21) % 1,
  mass: (i * 0.754878 + 0.18) % 1,
  release: 0.56 + (i * 0.317837 % 1) * 2.15,
  direction: Math.sin(i * 2.6),
}));

const surfaceSpray = Array.from({ length: 140 }, (_, i) => ({
  x: i * 0.618034 % 1,
  lift: (i * 0.381966 % 1) ** 1.8,
  size: i * 0.754878 % 1,
  offset: Math.sin(i * 45.47),
}));

export function makeWhaleSplash(className: string) {
  const canvas = document.createElement("canvas");
  canvas.className = className;
  canvas.hidden = true;
  canvas.setAttribute("aria-hidden", "true");
  const context = canvas.getContext("2d");
  document.body.append(canvas);

  function draw(age: number, width: number, height: number) {
    const active = age >= 0 && age < splashDuration;
    if (canvas.hidden === active) canvas.hidden = !active;
    if (!active || !context || !width || !height) return;
    const density = Math.min(window.devicePixelRatio, 1.25);
    const pixelsWide = Math.round(width * density);
    const pixelsHigh = Math.round(height * density);
    if (canvas.width !== pixelsWide || canvas.height !== pixelsHigh) {
      canvas.width = pixelsWide;
      canvas.height = pixelsHigh;
    }
    context.setTransform(density, 0, 0, density, 0, 0);
    context.clearRect(0, 0, width, height);

    if (age < 1.14) {
      context.globalAlpha = 0.6;
      const crest = (1.15 - 1.45 * ease(progress(age, 0, 0.43))) * height;
      const retreat = ease(progress(age, 0.43, 1.14));
      const edge = crest + retreat * height * 1.45;
      const surge = (x: number) => edge + height * (
        0.11 * Math.sin(x / width * 5.9 - age * 6)
        + 0.038 * Math.sin(x / width * 17 + age * 8)
        + 0.017 * Math.sin(x / width * 42 - age * 11)
        + 0.006 * Math.sin(x / width * 129 - age * 19));
      const gradient = context.createLinearGradient(0, edge - height * 0.12, 0, edge + height * 0.86);
      gradient.addColorStop(0, "rgba(235, 251, 234, 0.93)");
      gradient.addColorStop(0.18, "rgba(148, 221, 205, 0.84)");
      gradient.addColorStop(0.48, "rgba(47, 150, 158, 0.86)");
      gradient.addColorStop(0.75, "rgba(111, 186, 178, 0.72)");
      gradient.addColorStop(1, "rgba(12, 83, 106, 0.86)");
      context.beginPath();
      context.moveTo(0, surge(0));
      for (let i = 1; i <= 90; i++) {
        const x = width * i / 90;
        context.lineTo(x, surge(x));
      }
      context.lineTo(width, height + 1);
      context.lineTo(0, height + 1);
      context.closePath();
      context.fillStyle = gradient;
      context.fill();

      for (let i = 0; i < 56; i++) {
        const x = (i * 0.618034 % 1) * width;
        const span = width * (0.013 + i % 4 * 0.012);
        const depth = (i * 0.754878 % 1) ** 2.3;
        const shell = height * (0.007 + depth * 0.52);
        const midX = x + span * 0.46;
        const y = surge(x) + shell;
        context.beginPath();
        context.moveTo(x, y);
        context.quadraticCurveTo(midX, surge(midX) + shell - height * 0.018, x + span, surge(x + span) + shell);
        context.quadraticCurveTo(midX, surge(midX) + shell - height * 0.010, x, y);
        context.fillStyle = `rgba(232, 250, 228, ${(0.23 + (i % 4) * 0.13) * (1 - depth * 0.65)})`;
        context.fill();
      }

      if (age < 0.76) {
        const spread = Math.sin(Math.PI * progress(age, 0.06, 0.76));
        for (const fleck of surfaceSpray) {
          const x = width * fleck.x + fleck.offset * height * spread * 0.06;
          const y = surge(x) - height * (0.008 + fleck.lift * 0.26) * spread;
          context.beginPath();
          const radius = (0.55 + fleck.size ** 2 * 3.6) * Math.max(0.55, height / 750);
          context.ellipse(x, y, radius, radius * (1.2 + fleck.lift * 2.5), fleck.offset * 0.44, 0, Math.PI * 2);
          context.fillStyle = `rgba(239, 253, 237, ${spread * (0.24 + fleck.size * 0.56)})`;
          context.fill();
        }
      }
    }

    const scale = Math.min(1.25, Math.max(0.75, Math.min(width, height) / 620));
    context.setTransform(1, 0, 0, 1, 0, 0);
    context.fillStyle = "#d8efea";
    for (const drop of drops) {
      const arrival = progress(age, 0.31 + drop.y * 0.36, 0.51 + drop.y * 0.36);
      if (arrival === 0) continue;
      const fall = Math.max(0, age - drop.release);
      const travel = height * (0.048 * fall + (0.044 + drop.mass * 0.11) * fall ** 2);
      const x = width * drop.x + drop.direction * travel * 0.12;
      const y = height * drop.y + travel;
      const dropWidth = Math.max(1, Math.round((1.2 + drop.mass ** 2 * 2.1) * scale * density));
      const dropHeight = Math.round(dropWidth * (1 + Math.min(fall, 0.75)));
      const left = Math.round(x * density - dropWidth / 2);
      const top = Math.round(y * density - dropHeight / 2);
      if (top >= pixelsHigh) continue;
      const fade = 1 - ease(progress(age, 2.25 + drop.mass * 0.85, splashDuration));
      context.globalAlpha = arrival * fade * (0.18 + drop.mass * 0.14);
      context.fillRect(left, top, dropWidth, dropHeight);
    }
    context.globalAlpha = 1;
  }

  return { draw, dispose: () => canvas.remove() };
}
