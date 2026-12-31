"use client";

import { useEffect, useRef } from "react";
import * as THREE from "three";
import { makeFishingBoat, makeGull, makeTuna } from "./landingOceanModels";
import { makeJellyfish } from "./landingJellyfish";
import { makeBoatFisherman } from "./landingFishingCrew";
import { ease, makeFishingClock, progress } from "./landingFishingCycle";
import { makeHumpback } from "./landingHumpback";
import { makeBreachSpray, makeWhaleMotion, makeWhalePlankton } from "./landingWhaleMotion";
import { makeWhaleSplash } from "./landingWhaleSplash";
import {
  oceanVertex, oceanFragment, paintedVertex, paintedFragment, paintedShaftCycles, waveHeight, waterlineDistance,
} from "./landingOceanShaders";
import styles from "./LandingOcean.module.css";

const tunaSchools = [
  {
    y: -5.9, z: -5.2, direction: 1, startX: -7, speed: 2.16,
    // Stagger each fish by distance behind the leader, height, and depth.
    offsets: [[0, 0, 0], [2.6, -0.36, -1.15], [5.5, 0.2, 0.65]],
  },
  {
    y: -16, z: -6.4, direction: -1, startX: 12, speed: 2.32,
    offsets: [[0, 0, 0], [2.2, 0.48, -1.45], [4.8, -0.34, 0.8], [7.6, 0.08, -0.7]],
  },
];
const fullTurn = 2 * Math.PI;
const jellyLocations = [
  [1.9, -10.2, -2.6], [-1.45, -27.7, -1.5],
];
const deeperTravel = 29;

function makeMarineSnow(time: { value: number }) {
  const positions = new Float32Array(260 * 3);
  for (let i = 0; i < 260; i++) {
    positions[i * 3] = ((i * 0.61803) % 1 - 0.5) * 24;
    positions[i * 3 + 1] = -0.55 - ((i * 0.38197) % 1) * 39;
    positions[i * 3 + 2] = 3.5 - ((i * 0.75488) % 1) * 22;
  }
  const geometry = new THREE.BufferGeometry();
  geometry.setAttribute("position", new THREE.BufferAttribute(positions, 3));
  const material = new THREE.ShaderMaterial({
    uniforms: { time },
    transparent: true,
    depthWrite: false,
    vertexShader: `
      uniform float time;
      varying float speckOpacity;
      void main() {
        vec3 p = position;
        p.x += sin(p.y * 0.74 + time * 0.41) * 0.36;
        p.y += sin(p.x * 0.91 + time * 0.26) * 0.19;
        vec4 viewPoint = modelViewMatrix * vec4(p, 1.0);
        float distanceToEye = -viewPoint.z;
        gl_Position = projectionMatrix * viewPoint;
        gl_PointSize = clamp(13.0 / max(distanceToEye, 0.5), 1.0, 4.2);
        speckOpacity = smoothstep(0.05, 1.3, -cameraPosition.y)
          * smoothstep(0.7, 2.6, distanceToEye)
          * (1.0 - smoothstep(12.0, 28.0, distanceToEye))
          * (0.24 + 0.29 * abs(sin(position.x * 8.1)));
      }
    `,
    fragmentShader: `
      varying float speckOpacity;
      void main() {
        float fleck = 1.0 - smoothstep(0.08, 0.50, length(gl_PointCoord - 0.5));
        gl_FragColor = vec4(0.62, 0.86, 0.80, fleck * speckOpacity);
      }
    `,
  });
  return new THREE.Points(geometry, material);
}

export default function LandingOceanScene({
  onReady,
  night,
}: {
  onReady: (ready: boolean) => void;
  night: boolean;
}) {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const nightTarget = useRef(night);

  useEffect(() => {
    nightTarget.current = night;
  }, [night]);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)");
    let renderer: THREE.WebGLRenderer;
    try {
      renderer = new THREE.WebGLRenderer({
        canvas, antialias: true, powerPreference: "low-power", failIfMajorPerformanceCaveat: true,
      });
    } catch {
      onReady(false);
      return;
    }

    const scene = new THREE.Scene();
    const camera = new THREE.PerspectiveCamera(51, 1, 0.1, 130);
    const time = { value: 0 };
    const nightPhase = { value: nightTarget.current ? 1 : 0 };
    let skyProgress = nightPhase.value;
    const renderHeight = { value: 1 };
    const hullPaint = { value: null as THREE.Texture | null };
    const waterPaint = { value: null as THREE.Texture | null };
    const waterAmbient = { value: null as THREE.Texture | null };
    const breachImpact = { value: new THREE.Vector3(0, 0, -1) };
    const whaleStroke = { value: new THREE.Vector2() };
    const shaftMasks = { value: null as THREE.Texture | null };
    const shaftLevels = { value: new Float32Array(paintedShaftCycles.length) };
    const lens = new THREE.Vector2();
    const skyClearance = { value: 0 };
    const navbar = document.querySelector("body > nav");
    const openingCameraHeight = 0.39;
    // Frame the horizon at 52% of the opening view to match the hero and fallback.
    const openingCameraPitch = Math.atan(0.04 * Math.tan(THREE.MathUtils.degToRad(camera.fov / 2)));
    const openingCameraZ = 8;
    const worldToBoat = new THREE.Matrix4();
    const paints = new Map<string, THREE.ShaderMaterial>();
    const paint = (color: string, vertexColors = false, surface: "below" | "above" | "crossing" | "net" | "flag" | "whale" = "below") => {
      const key = `${color}:${vertexColors}:${surface}`;
      const existing = paints.get(key);
      if (existing) return existing;
      const material = new THREE.ShaderMaterial({
        defines: {
          ...((surface === "above" || surface === "flag") && { ABOVE_WATER: 1 }),
          ...(surface === "flag" && { FLAG_CLOTH: 1 }),
          ...((surface === "crossing" || surface === "net" || surface === "whale") && { CROSSES_WATERLINE: 1 }),
          ...(surface === "net" && { CAST_NET: 1 }),
          ...(surface === "whale" && { HUMPBACK: 1 }),
        },
        uniforms: { time, nightPhase, lens: { value: lens }, skyClearance, hullPaint, waterPaint, waterAmbient, shaftMasks, shaftLevels, breachImpact, whaleStroke,
          pigment: { value: new THREE.Color(color) } },
        vertexShader: paintedVertex,
        fragmentShader: paintedFragment,
        vertexColors,
        side: THREE.DoubleSide,
      });
      paints.set(key, material);
      return material;
    };
    const paintAboveWater = (color: string, vertexColors?: boolean) => paint(color, vertexColors, "above");
    const boat = makeFishingBoat(paintAboveWater, paint("#cf392e", false, "flag"));
    const boatScale = 0.76;
    boat.scale.setScalar(boatScale);
    const fishingClock = makeFishingClock();
    const fisherman = makeBoatFisherman(boat, paintAboveWater, (color) => paint(color, false, "crossing"),
      (color) => paint(color, false, "net"), { time, renderHeight, breachImpact });
    const { whale, clearanceBounds } = makeHumpback(paint("#ffffff", true, "whale"));
    const updateWhale = makeWhaleMotion(whale, whaleStroke.value, breachImpact.value, clearanceBounds);
    const whaleGlowAxis = { value: new THREE.Vector3(1, 0, 0) };
    const whaleGlowPower = { value: 0 };
    const plankton = makeWhalePlankton({ time, nightPhase, renderHeight, breachImpact });
    whale.add(plankton);
    const breachSpray = makeBreachSpray(breachImpact.value, renderHeight, nightPhase);
    const lensSplash = makeWhaleSplash(styles.whaleSplash);
    const gulls = Array.from({ length: 4 }, () => makeGull(paintAboveWater));
    const tunaModel = makeTuna(paint, "yellowfin");
    const tailIndex = tunaModel.fish.children.indexOf(tunaModel.tail);
    const cloneTuna = (scale: number) => {
      const fish = tunaModel.fish.clone();
      fish.scale.setScalar(scale);
      return { fish, tail: fish.children[tailIndex] };
    };
    const schools = tunaSchools.map((school, level) => ({
      ...school,
      members: school.offsets.map((offset, index) => ({
        ...cloneTuna(0.96 + level * 0.06 + (index % 3 - 1) * 0.028),
        offset,
      })),
    }));
    const dodgingTuna = [cloneTuna(0.95), cloneTuna(0.92)];
    const jellies = jellyLocations.map((_, index) => makeJellyfish(time, nightPhase, index));
    const marineSnow = makeMarineSnow(time);
    const ocean = new THREE.Group();
    ocean.add(boat, whale, breachSpray, fisherman.gear, marineSnow, ...gulls.map(({ bird }) => bird),
      ...dodgingTuna.map(({ fish }) => fish),
      ...schools.flatMap(({ members }) => members.map(({ fish }) => fish)), ...jellies.map(({ jelly }) => jelly));
    scene.add(ocean);

    let assetsReady = false;
    let shaderFailed = false;
    let shown: boolean | undefined;
    let active = true;
    let visible = true;
    let frame = 0;
    let previous = 0;
    let width = 0;
    let height = 0;
    let startScroll = 0;
    let catchOffset = 1;
    let underwaterDistance = 1;
    const stage = canvas.parentElement;
    const catchChapter = document.getElementById("catch");
    const textures: THREE.Texture[] = [];
    renderer.debug.onShaderError = (gl, program, vertex, fragment) => {
      shaderFailed = true;
      console.error("TORO ocean shader", gl.getProgramInfoLog(program),
        gl.getShaderInfoLog(vertex), gl.getShaderInfoLog(fragment));
    };

    const show = (next: boolean) => {
      if (shown === next) return;
      shown = next;
      onReady(next);
    };
    let pixelBudget = 2_100_000;
    let sampleFrames = 0;
    let sampleTime = 0;
    let slowWindows = 0;
    const resize = () => {
      width = canvas.clientWidth;
      height = canvas.clientHeight;
      if (width === 0 || height === 0) return;
      renderer.setPixelRatio(Math.min(window.devicePixelRatio, 1.5, Math.sqrt(pixelBudget / (width * height))));
      renderer.setSize(width, height, false);
      renderHeight.value = canvas.height;
      camera.aspect = width / height;
      camera.updateProjectionMatrix();
      const halfHeight = Math.tan(THREE.MathUtils.degToRad(camera.fov / 2));
      lens.set(halfHeight * camera.aspect, halfHeight);
      const clearY = (navbar?.getBoundingClientRect().bottom ?? 0) + 16;
      const clearAngle = Math.atan(halfHeight * (1 - 2 * clearY / height));
      skyClearance.value = Math.tan(clearAngle + openingCameraPitch);
      startScroll = (stage?.getBoundingClientRect().top ?? 0) + window.scrollY;
      catchOffset = catchChapter ? catchChapter.getBoundingClientRect().top + window.scrollY - startScroll : height;
      underwaterDistance = Math.max(height, (stage?.clientHeight ?? height) - height - catchOffset - height * 0.45);
      schedule();
    };
    const draw = (now: number) => {
      frame = 0;
      if (!assetsReady || shaderFailed || renderer.getContext().isContextLost()) return;
      const still = reduceMotion.matches;
      const animate = !still;
      const elapsed = previous ? (now - previous) / 1000 : 0;
      if (shown && animate && elapsed > 0) {
        sampleTime += Math.min(elapsed, 0.15);
        if (++sampleFrames >= 36) {
          const slow = sampleTime / sampleFrames > 0.04;
          sampleFrames = sampleTime = 0;
          slowWindows = slow ? slowWindows + 1 : 0;
          if (slowWindows >= 2) {
            slowWindows = 0;
            if (pixelBudget > 550_000) {
              pixelBudget = 550_000;
              resize();
            }
          }
        }
      }
      if (animate) time.value += Math.min(elapsed, 0.05);
      previous = animate ? now : 0;
      const target = nightTarget.current ? 1 : 0;
      skyProgress = still ? target : skyProgress + THREE.MathUtils.clamp(target - skyProgress, -elapsed / 3.2, elapsed / 3.2);
      nightPhase.value = THREE.MathUtils.smoothstep(skyProgress, 0, 1);
      plankton.visible = nightPhase.value > 0.24;
      const t = time.value;
      paintedShaftCycles.forEach(({ duration, offset }, index) => {
        const cycle = 0.5 + 0.5 * Math.cos((t / duration + offset) * Math.PI * 2);
        shaftLevels.value[index] = still ? 1 : THREE.MathUtils.smoothstep(cycle, 0.13, 0.87);
      });
      const scrollOffset = window.scrollY - startScroll;
      // Tie the dive to the Catch entrance even when the hero exceeds one viewport.
      const catchApproach = (scrollOffset - catchOffset) / height;
      const depth = THREE.MathUtils.smoothstep(catchApproach, -0.36, 0.45);
      const underwater = THREE.MathUtils.clamp((catchApproach - 0.45) * height / underwaterDistance, 0, 1);
      const cameraZ = openingCameraZ - depth * 1.65 - underwater * 0.55;
      const surfaceLift = waveHeight(0, cameraZ - waterlineDistance, t) * 0.65;
      const bob = still ? 0 : Math.sin(t * 0.92) * 0.095;
      const surfaceMotion = (surfaceLift + bob) * (1 - depth);
      // Keep the camera at a good viewing depth in the shallows before it descends again.
      const shallowsLift = still ? 0 : THREE.MathUtils.smoothstep(catchApproach, -0.07, 0.12)
        * (1 - THREE.MathUtils.smoothstep(catchApproach, 0.16, 0.37));
      camera.position.set(0, openingCameraHeight + surfaceMotion - depth * 6.13 - underwater ** 1.08 * deeperTravel
        + shallowsLift * 1.02, cameraZ);
      camera.rotation.x = THREE.MathUtils.lerp(openingCameraPitch, -0.045, depth) - underwater * 0.075;
      const wide = THREE.MathUtils.smoothstep(camera.aspect, 0.5, 1.5);
      // Keep the boat and crew at one world scale. Back the composition off only
      // when a narrow frame or short sky would cut off the bow or flag.
      const hullWidthFraction = THREE.MathUtils.lerp(0.77, 0.56, wide);
      const hullDistance = 2.95 * boatScale / (lens.x * hullWidthFraction);
      const mastDistance = (2.55 * boatScale + 0.19 - openingCameraHeight) / Math.max(0.08, skyClearance.value);
      const boatDistance = Math.max(6.05, hullDistance, mastDistance);
      const boatZ = openingCameraZ - boatDistance;
      const boatX = boatDistance * lens.x * THREE.MathUtils.lerp(0.09, 0.25, wide);
      const surface = catchApproach < -0.29;
      const lensAge = updateWhale(t, surface, animate, camera, lens.x, boatDistance, boatZ);
      whaleGlowPower.value = 0;
      if (whale.visible && plankton.visible) {
        whaleGlowAxis.value.set(1, 0, 0).applyQuaternion(whale.quaternion);
        whaleGlowPower.value = 0.92 + 0.08 * Math.sin(t * 1.7);
      }
      breachSpray.visible = breachImpact.value.z >= 0 && breachImpact.value.z < 1.8;
      const waterHeight = (x: number, z: number) => waveHeight(x, z, t, breachImpact.value);
      const lensZ = cameraZ - waterlineDistance;
      camera.position.y += (waterHeight(0, lensZ) - waveHeight(0, lensZ, t)) * 0.39 * (1 - depth);
      camera.updateMatrixWorld();
      const fore = waterHeight(boatX + 1.55 * boatScale, boatZ + 0.36 * boatScale);
      const aft = waterHeight(boatX - 1.55 * boatScale, boatZ - 0.36 * boatScale);
      const nearSide = waterHeight(boatX, boatZ + 0.68 * boatScale);
      const farSide = waterHeight(boatX, boatZ - 0.68 * boatScale);
      const support = (fore + aft + nearSide + farSide) * 0.25;
      boat.visible = scrollOffset < catchOffset;
      boat.position.set(boatX, support - 0.10 * boatScale, boatZ);
      boat.rotation.set(
        Math.atan2(farSide - nearSide, 1.36 * boatScale) * 0.58,
        -0.26,
        Math.atan2(fore - aft, 3.1 * boatScale) * 0.8,
      );
      boat.updateMatrixWorld();
      worldToBoat.copy(boat.matrixWorld).invert();
      const cast = fisherman.update(still ? 0 : fishingClock(t), t);
      const splash = fisherman.splashPoint;
      dodgingTuna.forEach(({ fish, tail }, index) => {
        const beat = cast.time - index * 1.08;
        fish.visible = beat > 3.4 && beat < 18 && camera.position.y < -0.65 && camera.position.y > -10.5;
        if (!fish.visible) return;

        const turnDuration = 1.32;
        const bend = progress(beat, 8.96, 8.96 + turnDuration);
        const dodge = ease(bend);
        const dodgeSpeed = 6 * bend * (1 - bend) / turnDuration;
        const forwardSpeed = 2.14 + 2.8 * dodgeSpeed;
        fish.position.set(
          splash.x - 0.68 + (beat - 8.96) * 2.14 + dodge * 2.8,
          splash.y - 1.38 - index * 0.23 - dodge * 1.85,
          splash.z - index * 1.12 - dodge * 2.3,
        );
        fish.rotation.set(
          -0.18 * dodgeSpeed,
          Math.atan2(2.3 * dodgeSpeed, forwardSpeed),
          Math.atan2(-1.85 * dodgeSpeed, Math.hypot(forwardSpeed, 2.3 * dodgeSpeed)),
          "YZX",
        );
        tail.rotation.y = Math.sin(fullTurn * (t * 2.6 + dodge * 1.9) + index * 1.6) * (0.23 + dodgeSpeed * 0.12);
      });
      gulls.forEach(({ bird, wings }, i) => {
        bird.visible = boat.visible;
        const x = 30 - (t * (1.9 - i * 0.14) + i * 4.4 + 20) % 60;
        bird.position.set(x, 3.2 + i * 0.34 + Math.sin(t * 1.5 + i) * 0.21, -14 - i * 2);
        bird.scale.setScalar(0.61 + i * 0.04);
        const flap = Math.sin(t * 7.4 + i * 0.9) * 0.53;
        wings[0].rotation.z = flap;
        wings[1].rotation.z = -flap;
      });
      schools.forEach(({ members, y, z, startX, direction, speed }, level) => {
        const inDepth = Math.abs(camera.position.y - y) < 8.2;
        // Wrap the whole school beyond the viewport so it travels as one group.
        const runway = Math.max(39, (openingCameraZ - z + 4) * lens.x + 11);
        const travel = THREE.MathUtils.euclideanModulo(t * speed + startX * direction + runway, runway * 2) - runway;
        members.forEach(({ fish, tail, offset: [behind, heightOffset, depthOffset] }, i) => {
          fish.visible = inDepth;
          if (!fish.visible) return;
          const weave = (t - behind / speed) * 0.63 + level * 1.7;
          const climb = weave * 0.6;
          const forwardSpeed = direction * (speed + Math.cos(weave) * 0.28);
          const sideSpeed = Math.cos(weave) * 0.76;
          fish.position.set(
            direction * (travel - behind + Math.sin(weave) * 0.44),
            y + heightOffset + Math.sin(climb) * 0.42,
            z + depthOffset + Math.sin(weave) * 1.2,
          );
          fish.rotation.set(
            Math.sin(weave) * direction * 0.10,
            Math.atan2(-sideSpeed, forwardSpeed),
            Math.atan2(Math.cos(climb) * 0.16, Math.hypot(forwardSpeed, sideSpeed)),
            "YZX",
          );
          tail.rotation.y = Math.sin(fullTurn * t * (2.4 + level * 0.2 + i * 0.08) + i * 1.28) * 0.24;
        });
      });
      jellies.forEach(({ jelly, bell, arms }, i) => {
        const [side, y, z] = jellyLocations[i];
        jelly.visible = camera.position.y < -1 && Math.abs(camera.position.y - y) < 7;
        if (!jelly.visible) return;
        const pulse = (1 + Math.sin(t * 1.45 + i * 1.37)) * 0.5;
        // Drift in the margins, so the jellyfish frame the chapters and never cross the text.
        const edge = lens.x * (camera.position.z - z);
        jelly.position.set(Math.sign(side) * edge * (0.92 + Math.sin(t * 0.33 + i) * 0.03), y + Math.sin(t * 0.58 + i) * 0.34, z);
        jelly.scale.setScalar((0.82 + (i % 3) * 0.19) * 0.65);
        jelly.rotation.z = Math.sin(t * 0.53 + i) * 0.12;
        const contraction = 1 - pulse * 0.16;
        bell.scale.set(contraction, 1 + pulse * 0.25, contraction);
        arms.scale.set(contraction, 1 + pulse * 0.10, contraction);
      });
      try {
        renderer.render(scene, camera);
        lensSplash.draw(lensAge, width, height);
        show(!shaderFailed && !renderer.getContext().isContextLost());
      } catch {
        show(false);
        return;
      }
      if (animate && !shaderFailed) schedule();
    };
    function schedule() {
      if (!frame && visible && !document.hidden) frame = requestAnimationFrame(draw);
    }
    function syncVisibility() {
      previous = 0;
      sampleFrames = sampleTime = slowWindows = 0;
      if (!visible || document.hidden) {
        cancelAnimationFrame(frame);
        frame = 0;
        lensSplash.draw(-1, width, height);
      } else {
        schedule();
      }
    }
    const onContextLost = (event: Event) => {
      event.preventDefault();
      show(false);
    };
    const resizeObserver = new ResizeObserver(resize);
    resizeObserver.observe(canvas);
    if (navbar) resizeObserver.observe(navbar);
    if (stage) resizeObserver.observe(stage);
    const hero = catchChapter?.previousElementSibling;
    if (hero) resizeObserver.observe(hero);
    const visibilityObserver = new IntersectionObserver(([entry]) => {
      visible = entry.isIntersecting;
      syncVisibility();
    });
    visibilityObserver.observe(canvas);
    window.addEventListener("scroll", schedule, { passive: true });
    document.addEventListener("visibilitychange", syncVisibility);
    reduceMotion.addEventListener("change", schedule);
    canvas.addEventListener("webglcontextlost", onContextLost);
    canvas.addEventListener("webglcontextrestored", schedule);
    resize();

    const requests = new AbortController();
    const loader = new THREE.TextureLoader();
    const load = async (url: string) => {
      const response = await fetch(url, { signal: requests.signal });
      if (!response.ok) throw new Error(`Could not load ${url}`);
      const blob = await response.blob();
      if (!active) return;
      const source = URL.createObjectURL(blob);
      try {
        const texture = await loader.loadAsync(source);
        if (active) textures.push(texture);
        else texture.dispose();
        return texture;
      } finally {
        URL.revokeObjectURL(source);
      }
    };
    void Promise.all([
      load("/landing-painted-sky.webp"),
      load("/landing-painted-shallows.webp"),
      load("/landing-painted-boat.webp"),
      load("/landing-painted-depth.webp"),
      load("/landing-shallows-ambient.webp"),
      load("/landing-shallows-shafts.webp"),
    ])
      .then(async ([skyPaint, shallowsPaint, boatPaint, depthPaint, ambientPaint, masks]) => {
        if (!active || !skyPaint || !shallowsPaint || !boatPaint || !depthPaint || !ambientPaint || !masks) return;
        hullPaint.value = boatPaint;
        waterPaint.value = shallowsPaint;
        waterAmbient.value = ambientPaint;
        masks.generateMipmaps = false;
        masks.minFilter = THREE.LinearFilter;
        shaftMasks.value = masks;
        const world = new THREE.Mesh(new THREE.PlaneGeometry(2, 2), new THREE.ShaderMaterial({
          uniforms: { skyPaint: { value: skyPaint }, waterPaint, waterAmbient, shaftMasks, shaftLevels,
            depthPaint: { value: depthPaint },
            viewToWorld: { value: camera.matrixWorld }, worldToBoat: { value: worldToBoat },
            lens: { value: lens }, skyClearance, time, nightPhase, breachImpact,
            whaleGlowCenter: { value: whale.position }, whaleGlowAxis, whaleGlowPower },
          vertexShader: oceanVertex,
          fragmentShader: oceanFragment,
          depthWrite: false,
          depthTest: false,
        }));
        world.renderOrder = -1;
        world.frustumCulled = false;
        scene.add(world);
        // Built off the main thread where the browser can, so the waiting screen keeps moving.
        await renderer.compileAsync(scene, camera);
        if (!active) return;
        assetsReady = true;
        schedule();
      })
      .catch(() => {
        if (active) show(false);
      });

    return () => {
      active = false;
      requests.abort();
      cancelAnimationFrame(frame);
      lensSplash.dispose();
      resizeObserver.disconnect();
      visibilityObserver.disconnect();
      window.removeEventListener("scroll", schedule);
      document.removeEventListener("visibilitychange", syncVisibility);
      reduceMotion.removeEventListener("change", schedule);
      canvas.removeEventListener("webglcontextlost", onContextLost);
      canvas.removeEventListener("webglcontextrestored", schedule);
      const geometries = new Set<THREE.BufferGeometry>();
      const materials = new Set<THREE.Material>();
      scene.traverse((object) => {
        if (!(object instanceof THREE.Mesh || object instanceof THREE.Points || object instanceof THREE.Line)) return;
        geometries.add(object.geometry);
        for (const material of [object.material].flat()) materials.add(material);
      });
      geometries.forEach((geometry) => geometry.dispose());
      materials.forEach((material) => {
        if (material instanceof THREE.MeshStandardMaterial) material.bumpMap?.dispose();
        material.dispose();
      });
      textures.forEach((texture) => texture.dispose());
      renderer.dispose();
    };
  }, [onReady]);

  return <canvas ref={canvasRef} className={styles.sceneCanvas} />;
}
