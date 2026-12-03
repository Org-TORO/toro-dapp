"use client";

import { useEffect, useRef } from "react";
import * as THREE from "three";
import { makeFishingBoat, makeGull, makeTuna } from "./landingOceanModels";
import { makeJellyfish } from "./landingJellyfish";
import { oceanVertex, oceanFragment, paintedVertex, paintedFragment, waveHeight, waterlineDistance } from "./landingOceanShaders";
import styles from "./LandingOcean.module.css";

const bubbleCount = 38;
const fishPerSchool = 4;
const schoolDepths = [-2.2, -5.4, -9.2, -13.8, -19, -24, -29.5, -34.3];
const jellyLocations = [
  [-1.35, -5.5, 0], [1.9, -10.2, -2.6], [-2.2, -16.7, -2.8],
  [1.7, -22.1, 0.5], [-1.45, -27.7, -1.5], [2.1, -33.2, -3.2],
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

function makeBubbles() {
  const geometry = new THREE.BufferGeometry();
  const positions = new THREE.BufferAttribute(new Float32Array(bubbleCount * 3), 3);
  positions.setUsage(THREE.DynamicDrawUsage);
  geometry.setAttribute("position", positions);
  const material = new THREE.ShaderMaterial({
    transparent: true,
    depthWrite: false,
    vertexShader: `
      varying float opacity;
      void main() {
        vec4 viewPoint = modelViewMatrix * vec4(position, 1.0);
        gl_Position = projectionMatrix * viewPoint;
        gl_PointSize = clamp(42.0 / max(-viewPoint.z, 1.0), 1.5, 8.0);
        opacity = smoothstep(0.01, 0.44, -position.y) * 0.63;
      }
    `,
    fragmentShader: `
      varying float opacity;
      void main() {
        float radius = length(gl_PointCoord - 0.5);
        float ring = smoothstep(0.24, 0.39, radius) * (1.0 - smoothstep(0.41, 0.50, radius));
        gl_FragColor = vec4(0.67, 0.94, 0.85, ring * opacity);
      }
    `,
  });
  const mesh = new THREE.Points(geometry, material);
  mesh.frustumCulled = false;
  return { mesh, positions };
}

export default function LandingOceanScene({
  onReady,
}: {
  onReady: (ready: boolean) => void;
}) {
  const canvasRef = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)");
    let renderer: THREE.WebGLRenderer;
    try {
      renderer = new THREE.WebGLRenderer({ canvas, antialias: false, powerPreference: "low-power" });
    } catch {
      return;
    }

    const scene = new THREE.Scene();
    const camera = new THREE.PerspectiveCamera(51, 1, 0.1, 130);
    const time = { value: 0 };
    const hullPaint = { value: null as THREE.Texture | null };
    const waterPaint = { value: null as THREE.Texture | null };
    const lens = new THREE.Vector2();
    const worldToBoat = new THREE.Matrix4();
    const paints = new Map<string, THREE.ShaderMaterial>();
    const paint = (color: string, vertexColors = false) => {
      const key = vertexColors ? `${color}:vertex` : color;
      const existing = paints.get(key);
      if (existing) return existing;
      const material = new THREE.ShaderMaterial({
        uniforms: { time, hullPaint, waterPaint, pigment: { value: new THREE.Color(color) } },
        vertexShader: paintedVertex,
        fragmentShader: paintedFragment,
        vertexColors,
        side: THREE.DoubleSide,
      });
      paints.set(key, material);
      return material;
    };
    const { boat, flag } = makeFishingBoat(paint);
    const gulls = Array.from({ length: 4 }, () => makeGull(paint));
    const tunaModels = [makeTuna(paint, "yellowfin"), makeTuna(paint, "bluefin")];
    const schools = schoolDepths.map((_, depth) => {
      const model = tunaModels[depth % 2];
      const tailIndex = model.fish.children.indexOf(model.tail);
      return Array.from({ length: fishPerSchool }, () => {
        const fish = model.fish.clone();
        return { fish, tail: fish.children[tailIndex] };
      });
    });
    const jellies = jellyLocations.map((_, index) => makeJellyfish(time, index));
    const bubbles = makeBubbles();
    const marineSnow = makeMarineSnow(time);
    scene.add(boat, bubbles.mesh, marineSnow, ...gulls.map(({ bird }) => bird),
      ...schools.flat().map(({ fish }) => fish), ...jellies.map(({ jelly }) => jelly));

    let assetsReady = false;
    let shaderFailed = false;
    let shown = false;
    let active = true;
    let visible = true;
    let frame = 0;
    let previous = 0;
    let startScroll = 0;
    let diveDistance = 1;
    let underwaterDistance = 1;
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
    const resize = () => {
      const { clientWidth: width, clientHeight: height } = canvas;
      if (width === 0 || height === 0) return;
      renderer.setPixelRatio(Math.min(window.devicePixelRatio, 1.35, Math.sqrt(1_200_000 / (width * height))));
      renderer.setSize(width, height, false);
      camera.aspect = width / height;
      camera.updateProjectionMatrix();
      const halfHeight = Math.tan(THREE.MathUtils.degToRad(camera.fov / 2));
      lens.set(halfHeight * camera.aspect, halfHeight);
      const stage = canvas.parentElement;
      const catchChapter = document.getElementById("catch");
      startScroll = (stage?.getBoundingClientRect().top ?? 0) + window.scrollY;
      diveDistance = Math.max(height * 0.7, (catchChapter?.getBoundingClientRect().top ?? 0) + window.scrollY - startScroll);
      underwaterDistance = Math.max(height, (stage?.clientHeight ?? height) - height - diveDistance);
      schedule();
    };
    const draw = (now: number) => {
      frame = 0;
      if (!assetsReady || shaderFailed || renderer.getContext().isContextLost()) return;
      const still = reduceMotion.matches;
      const animate = !still;
      if (animate && previous) time.value += Math.min(now - previous, 50) / 1000;
      previous = animate ? now : 0;
      const t = time.value;
      const scrollOffset = window.scrollY - startScroll;
      const scroll = THREE.MathUtils.clamp(scrollOffset / diveDistance, 0, 1);
      const depth = THREE.MathUtils.smoothstep(scroll, 0.15, 0.98);
      const underwater = THREE.MathUtils.clamp((scrollOffset - diveDistance) / underwaterDistance, 0, 1);
      const cameraZ = 8 - (still ? 0 : depth * 1.65 + underwater * 0.55);
      const surfaceLift = waveHeight(0, cameraZ - waterlineDistance, t) * 0.65;
      const bob = still ? 0 : Math.sin(t * 0.92) * 0.095;
      const surfaceMotion = (surfaceLift + bob) * (1 - depth);
      camera.position.set(0, 0.39 + surfaceMotion - depth * 6.13 - underwater ** 1.08 * deeperTravel, cameraZ);
      camera.rotation.x = -0.083 + (still ? 0 : depth * 0.038 - underwater * 0.075);
      camera.updateMatrixWorld();

      const wide = THREE.MathUtils.smoothstep(camera.aspect, 0.5, 1.5);
      const boatZ = THREE.MathUtils.lerp(-4.6, -2.4, wide);
      const halfFrame = (camera.position.z - boatZ) * lens.x;
      const boatX = halfFrame * THREE.MathUtils.lerp(0.17, 0.39, wide);
      const boatScale = halfFrame * THREE.MathUtils.lerp(0.67, 0.43, wide) / 2.95;
      const fore = waveHeight(boatX + 1.55 * boatScale, boatZ + 0.36 * boatScale, t);
      const aft = waveHeight(boatX - 1.55 * boatScale, boatZ - 0.36 * boatScale, t);
      const nearSide = waveHeight(boatX, boatZ + 0.68 * boatScale, t);
      const farSide = waveHeight(boatX, boatZ - 0.68 * boatScale, t);
      const support = (fore + aft + nearSide + farSide) * 0.25;
      boat.position.set(boatX, support - 0.10 * boatScale, boatZ);
      boat.scale.setScalar(boatScale);
      boat.rotation.set(
        Math.atan2(farSide - nearSide, 1.36 * boatScale) * 0.58,
        -0.26,
        Math.atan2(fore - aft, 3.1 * boatScale) * 0.8,
      );
      boat.updateMatrixWorld();
      worldToBoat.copy(boat.matrixWorld).invert();
      flag.rotation.y = Math.sin(t * 6.3) * 0.29;
      gulls.forEach(({ bird, wings }, i) => {
        const x = 30 - (t * (1.9 - i * 0.14) + i * 4.4 + 20) % 60;
        bird.position.set(x, 3.2 + i * 0.34 + Math.sin(t * 1.5 + i) * 0.21, -14 - i * 2);
        bird.scale.setScalar(0.61 + i * 0.04);
        const flap = Math.sin(t * 7.4 + i * 0.9) * 0.53;
        wings[0].rotation.z = flap;
        wings[1].rotation.z = -flap;
      });
      schools.forEach((school, level) => {
        const schoolY = schoolDepths[level];
        const direction = level % 2 === 0 ? -1 : 1;
        const distance = Math.abs(camera.position.y - schoolY);
        school.forEach(({ fish, tail }, i) => {
          fish.visible = distance < 9.5;
          if (!fish.visible) return;
          const displacement = direction * (t * (0.84 + (level % 3) * 0.17) - (i - 1.5) * 0.83);
          const x = THREE.MathUtils.euclideanModulo(displacement + level % 4 * 1.15 + 18, 40) - 20;
          fish.position.set(x, schoolY + Math.sin(t * 1.45 + i + level) * 0.19 - i % 3 * 0.24,
            -2.1 - (level % 3) * 2.5 - i * 0.82);
          fish.rotation.y = (direction < 0 ? Math.PI : 0) + Math.sin(t * 3.8 + i * 0.48) * 0.17;
          fish.scale.setScalar(0.57 + i * 0.12);
          tail.rotation.y = Math.sin(t * 8.1 + i * 0.78) * 0.53;
        });
      });
      jellies.forEach(({ jelly, bell, arms }, i) => {
        const [x, y, z] = jellyLocations[i];
        jelly.visible = camera.position.y < -1 && Math.abs(camera.position.y - y) < 7;
        if (!jelly.visible) return;
        const pulse = (1 + Math.sin(t * 1.45 + i * 1.37)) * 0.5;
        const spread = Math.min(1, camera.aspect / 0.72);
        jelly.position.set((x + Math.sin(t * 0.33 + i) * 0.52) * spread, y + Math.sin(t * 0.58 + i) * 0.34, z);
        jelly.scale.setScalar(0.82 + (i % 3) * 0.19);
        jelly.rotation.z = Math.sin(t * 0.53 + i) * 0.12;
        const contraction = 1 - pulse * 0.16;
        bell.scale.set(contraction, 1 + pulse * 0.25, contraction);
        arms.scale.set(contraction, 1 + pulse * 0.10, contraction);
      });
      for (let i = 0; i < bubbleCount; i++) {
        const life = (t * (0.14 + i % 4 * 0.035) + i * 0.618) % 1;
        bubbles.positions.setXYZ(i, ((i * 0.382) % 1 - 0.35) * 12 + Math.sin(life * 6 + i) * 0.18,
          (life - 1) * (1.5 + i % 6 * 0.49), -0.8 - i % 7 * 0.83);
      }
      bubbles.positions.needsUpdate = true;
      renderer.render(scene, camera);
      show(!shaderFailed);
      if (animate && !shaderFailed) schedule();
    };
    function schedule() {
      if (!frame && visible && !document.hidden) frame = requestAnimationFrame(draw);
    }
    function syncVisibility() {
      previous = 0;
      if (!visible || document.hidden) {
        cancelAnimationFrame(frame);
        frame = 0;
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
    if (canvas.parentElement) resizeObserver.observe(canvas.parentElement);
    const hero = document.getElementById("catch")?.previousElementSibling;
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

    const loader = new THREE.TextureLoader();
    const load = (url: string) => loader.loadAsync(url).then((texture) => {
      if (active) textures.push(texture);
      else texture.dispose();
      return texture;
    });
    void Promise.all([
      load("/landing-painted-sky.webp"),
      load("/landing-painted-shallows.webp"),
      load("/landing-painted-boat.webp"),
      load("/landing-painted-depth.webp"),
    ])
      .then(([skyPaint, shallowsPaint, boatPaint, depthPaint]) => {
        if (!active) return;
        hullPaint.value = boatPaint;
        waterPaint.value = shallowsPaint;
        const world = new THREE.Mesh(new THREE.PlaneGeometry(2, 2), new THREE.ShaderMaterial({
          uniforms: { skyPaint: { value: skyPaint }, waterPaint,
            depthPaint: { value: depthPaint },
            viewToWorld: { value: camera.matrixWorld }, worldToBoat: { value: worldToBoat },
            lens: { value: lens }, time },
          vertexShader: oceanVertex,
          fragmentShader: oceanFragment,
          depthWrite: false,
          depthTest: false,
        }));
        world.renderOrder = -1;
        world.frustumCulled = false;
        scene.add(world);
        assetsReady = true;
        schedule();
      })
      .catch(() => show(false));

    return () => {
      active = false;
      cancelAnimationFrame(frame);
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
        if (!(object instanceof THREE.Mesh || object instanceof THREE.Points)) return;
        geometries.add(object.geometry);
        for (const material of [object.material].flat()) materials.add(material);
      });
      geometries.forEach((geometry) => geometry.dispose());
      materials.forEach((material) => material.dispose());
      textures.forEach((texture) => texture.dispose());
      renderer.dispose();
    };
  }, [onReady]);

  return <canvas ref={canvasRef} className={styles.sceneCanvas} />;
}
