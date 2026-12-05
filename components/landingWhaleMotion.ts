import * as THREE from "three";
import { ease, progress } from "./landingFishingCycle";
import {
  breachTravelDistance, breachWaveDuration, breachWaveSpeed, waterlineDistance,
  whalePlanktonVertex, whalePlanktonFragment,
} from "./landingOceanShaders";

const launchTime = 2.9;
const impactTime = 5.85;
const breachEnd = 9.2;
const lengthScale = 1.22;
const breachPath = [
  { time: 0, x: -6.6, y: -6.0, pitch: 0.15, vx: 1.0, vy: 0.55, turn: 0.04 },
  { time: launchTime, x: -2.6, y: 0.62, pitch: 1.02, vx: 0.94, vy: 2.22, turn: -0.16 },
  { time: impactTime, x: 0, y: 0.47, pitch: -0.16, vx: 0.84, vy: -2.10, turn: -0.26 },
  { time: breachEnd, x: 3.5, y: -5.98, pitch: -0.62, vx: 1.1, vy: -0.78, turn: 0.12 },
];

function glide(from: number, to: number, initialSpeed: number, finalSpeed: number, u: number, duration: number) {
  const blend = ease(u);
  return THREE.MathUtils.lerp(from, to, blend)
    + duration * u * (1 - u) * ((1 - u) * initialSpeed - u * finalSpeed);
}

export function makeWhaleMotion(whale: THREE.Mesh, stroke: THREE.Vector2, impact: THREE.Vector3,
  clearanceBounds: readonly THREE.Box3[]) {
  let breachAt = -Infinity;
  let breachIn = 7.5;
  let passIn = 0.25;
  let passAt = -Infinity;
  let direction = 1;
  let passCount = 0;
  let close = false;
  let swimY = -5;
  let elapsed = 0;
  let wetLensAt = -Infinity;
  let canWetLens = false;
  const cameraBack = new THREE.Vector3();
  const localBack = new THREE.Vector3();
  const inverseRotation = new THREE.Quaternion();
  whale.rotation.order = "YXZ";

  function keepAheadOfLens(camera: THREE.PerspectiveCamera) {
    cameraBack.set(0, 0, 1).applyQuaternion(camera.quaternion);
    inverseRotation.copy(whale.quaternion).invert();
    localBack.copy(cameraBack).applyQuaternion(inverseRotation).multiply(whale.scale);
    const { x, y, z } = localBack;
    let nearestExtent = 0;
    for (const { min, max } of clearanceBounds) {
      const extent = x * (x >= 0 ? max.x : min.x) + y * (y >= 0 ? max.y : min.y) + z * (z >= 0 ? max.z : min.z);
      nearestExtent = Math.max(nearestExtent, extent);
    }
    const depth = cameraBack.dot(camera.position) - cameraBack.dot(whale.position);
    const clearance = nearestExtent + camera.near + 0.16 - depth;
    if (clearance > 0) whale.position.addScaledVector(cameraBack, -clearance);
  }

  return (time: number, surface: boolean, animate: boolean, camera: THREE.PerspectiveCamera,
    halfWidth: number, boatDistance: number, boatZ: number) => {
    const dt = time - elapsed;
    elapsed = time;
    whale.visible = false;
    impact.z = -1;
    if (!animate) return -1;

    if (surface) {
      breachIn -= dt;
      if (breachIn <= 0) {
        breachAt = time;
        breachIn = 27 + Math.random() * 12;
        impact.x = -(boatDistance + 1.1) * halfWidth * 0.35;
        impact.y = boatZ - 1.1;
        canWetLens = true;
        passAt = -Infinity;
      }
    }

    const breach = time - breachAt;
    const splash = breach - impactTime;
    if (splash >= 0 && splash < breachWaveDuration) {
      impact.z = splash;
      const lensDistance = breachTravelDistance(0, camera.position.z - waterlineDistance, impact);
      if (canWetLens && splash * breachWaveSpeed >= lensDistance - 0.6) {
        canWetLens = false;
        if (surface) wetLensAt = time;
      }
    }

    if (breach < breachEnd) {
      const launch = progress(breach, 0, launchTime);
      const air = progress(breach, launchTime, impactTime);
      const dive = progress(breach, impactTime, breachEnd);
      // Match speed and pitch rate at each keyframe so the whale keeps its
      // momentum out of the water, through the descent, and into the dive.
      const next = breachPath.findIndex((key) => breach < key.time);
      const from = breachPath[next - 1];
      const to = breachPath[next];
      const u = progress(breach, from.time, to.time);
      const duration = to.time - from.time;
      const height = glide(from.y, to.y, from.vy, to.vy, u, duration);
      const travel = glide(from.x, to.x, from.vx, to.vx, u, duration);
      const pitch = glide(from.pitch, to.pitch, from.turn, to.turn, u, duration);
      whale.visible = true;
      whale.position.set(impact.x + travel, height, impact.y - 1.6 + ease(launch) * 0.97 + ease(air) * 0.63 - ease(dive));
      whale.rotation.set(0.1 + ease(air) * 0.56 - ease(dive) * 0.48,
        0.12 - ease(air) * 0.30 + ease(dive) * 0.68, pitch);
      whale.scale.set(0.78 * lengthScale, 0.78, 0.78);
      stroke.set(breach * 1.72, 0.77 - 0.61 * ease(launch) + 0.15 * ease(air) + 0.45 * ease(dive));
      return time - wetLensAt;
    }

    if (camera.position.y < -1.75) {
      passIn -= dt;
      if (passIn <= 0) {
        passAt = time;
        close = passCount % 3 === 1;
        direction = passCount % 2 === 0 ? 1 : -1;
        passCount++;
        swimY = camera.position.y;
        passIn = close ? 21 + Math.random() * 6 : 12.9 + Math.random() * 3;
      }
      const pass = time - passAt;
      const duration = close ? 11.2 : 12.6;
      if (pass < duration) {
        const u = pass / duration;
        const arch = Math.sin(Math.PI * u);
        const distance = close ? 1.42 + 5.5 * (1 - arch) : 15.5 - arch * 1.8;
        const runway = close ? Math.max(8.3, halfWidth * 8.6 + 5.6) : halfWidth * 18 + 6.5;
        // Smoothly follow broad changes in depth while the pass stays in world space.
        swimY = THREE.MathUtils.damp(swimY, camera.position.y, 0.62, dt);
        whale.visible = true;
        whale.position.set(direction * (2 * u - 1) * runway,
          Math.min(-2.75, swimY - 0.12 + Math.sin(pass * 0.63) * 0.27),
          camera.position.z - distance);
        const yaw = Math.atan2(-5.5 * Math.PI * Math.cos(Math.PI * u), 2 * runway) * (close ? 1 : 0.12);
        // Bank the near flipper down and away from the lens as the shoulder passes.
        const bank = close ? direction * arch ** 3 * 0.62 : 0;
        whale.rotation.set(Math.sin(pass * 0.47) * 0.15 + bank,
          (direction === 1 ? 0 : Math.PI) + yaw * direction,
          Math.sin(pass * 0.52) * 0.065);
        whale.scale.set(0.86 * lengthScale, 0.86, 0.86);
        if (close) keepAheadOfLens(camera);
        stroke.set(pass * (close ? 1.35 : 1.18), close ? 0.67 : 0.82);
      }
    } else {
      passAt = -Infinity;
      passIn = Math.min(passIn, 2.2);
    }
    return time - wetLensAt;
  };
}

export function makeWhalePlankton(uniforms: {
  time: { value: number };
  nightPhase: { value: number };
  renderHeight: { value: number };
  breachImpact: { value: THREE.Vector3 };
}) {
  const seeds = new Float32Array(216 * 3);
  for (let i = 0; i < seeds.length / 3; i++) {
    seeds.set([i * 0.61803 % 1, i * 0.38197 % 1, i * 0.75488 % 1], i * 3);
  }
  const geometry = new THREE.BufferGeometry();
  geometry.setAttribute("position", new THREE.BufferAttribute(seeds, 3));
  const material = new THREE.ShaderMaterial({
    uniforms,
    vertexShader: whalePlanktonVertex,
    fragmentShader: whalePlanktonFragment,
    transparent: true,
    depthWrite: false,
    blending: THREE.AdditiveBlending,
  });
  const wake = new THREE.Points(geometry, material);
  wake.frustumCulled = false;
  return wake;
}

export function makeBreachSpray(impact: THREE.Vector3, renderHeight: { value: number }, nightPhase: { value: number }) {
  const particles = new Float32Array(264 * 3);
  const shapes = new Float32Array(particles.length / 3);
  for (let i = 0; i < particles.length / 3; i++) {
    particles.set([i * 0.61803 % 1, i * 0.38197 % 1, i * 0.75488 % 1], i * 3);
    shapes[i] = i % 5 === 0 ? 1 : 0;
  }
  const geometry = new THREE.BufferGeometry();
  geometry.setAttribute("position", new THREE.BufferAttribute(particles, 3));
  geometry.setAttribute("mist", new THREE.BufferAttribute(shapes, 1));
  const material = new THREE.ShaderMaterial({
    uniforms: { breachImpact: { value: impact }, renderHeight, nightPhase },
    transparent: true,
    depthWrite: false,
    vertexShader: `
      uniform vec3 breachImpact;
      uniform float renderHeight;
      attribute float mist;
      varying float opacity;
      varying float stretch;
      varying float brightness;
      varying float haze;
      varying vec2 slant;
      void main() {
        float age = max(0.0, breachImpact.z - position.z * 0.36);
        float angle = position.x * 6.283185;
        vec2 outward = vec2(cos(angle), sin(angle));
        float speed = 1.0 + position.y * 5.1;
        float crown = pow(abs(cos(angle + 0.4)), 3.0);
        float launch = 2.24 + (1.0 - position.y) * 3.45 + position.z * 1.13 + crown * 1.42;
        vec2 offset = outward * (0.36 + position.z * 1.4 + age * speed)
          + vec2(0.25, -0.39) * age * age;
        float y = age * (launch - age * mix(4.85, 3.8, mist));
        vec3 p = vec3(breachImpact.x + offset.x, 0.08 + y, breachImpact.y + offset.y);
        vec4 viewPoint = viewMatrix * vec4(p, 1.0);
        gl_Position = projectionMatrix * viewPoint;
        float size = mix(0.037 + position.z * 0.11, 0.29 + age * 0.61, mist);
        gl_PointSize = clamp(size * renderHeight / max(1.0, -viewPoint.z), 1.0, 94.0);
        opacity = smoothstep(0.0, 0.13, age) * smoothstep(-0.02, 0.16, y)
          * (1.0 - smoothstep(0.45, 1.8, age)) * smoothstep(-0.2, 0.28, cameraPosition.y);
        slant = normalize(vec2(outward.x * speed, 0.05 + launch - age * 8.3));
        stretch = mix(1.5 + position.y * 1.85, 1.03, mist);
        brightness = position.z;
        haze = mist;
      }
    `,
    fragmentShader: `
      uniform float nightPhase;
      varying float opacity;
      varying float stretch;
      varying float brightness;
      varying float haze;
      varying vec2 slant;
      void main() {
        vec2 cell = gl_PointCoord - 0.5;
        vec2 along = vec2(slant.x, -slant.y);
        vec2 across = vec2(-along.y, along.x);
        float shape = length(vec2(dot(cell, across) * stretch, dot(cell, along)));
        float spray = (1.0 - smoothstep(mix(0.14, 0.0, haze), 0.50, shape)) * opacity * mix(0.94, 0.12, haze);
        float glint = 1.0 - smoothstep(0.02, 0.21, length(cell + vec2(0.04, 0.12)));
        vec3 color = mix(vec3(0.48, 0.81, 0.76), vec3(0.97, 0.99, 0.89), max(glint, brightness));
        vec3 moonlit = mix(vec3(0.14, 0.28, 0.40), vec3(0.52, 0.71, 0.84), max(glint, brightness));
        color = mix(color, moonlit, nightPhase);
        gl_FragColor = vec4(color, spray);
      }
    `,
  });
  const spray = new THREE.Points(geometry, material);
  spray.frustumCulled = false;
  return spray;
}
