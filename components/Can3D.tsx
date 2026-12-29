"use client";

import { Component, useEffect, useLayoutEffect, useMemo, useRef, useState, type ReactNode } from "react";
import { Canvas, useFrame, useThree } from "@react-three/fiber";
import * as THREE from "three";
import { OrbitControls } from "three/addons/controls/OrbitControls.js";
import { CanIllustration } from "./LandingSkeleton";

const radius = 1.03;
const segments = 96;
const labelHeight = 0.65;

// A continuous steel shell, including the rolled seams and stamped lid.
// Trace the cross-section from the underside to the center of the lid.
const shellProfile = [
  [0, -0.326], [0.72, -0.326], [0.84, -0.330], [0.90, -0.345],
  [0.965, -0.350], [0.985, -0.378], [1.005, -0.391], [1.032, -0.391],
  [1.051, -0.381], [1.060, -0.361], [1.058, -0.340], [1.047, -0.325],
  [radius, -0.318], [radius, 0.318],
  [1.048, 0.325], [1.058, 0.342], [1.060, 0.366], [1.053, 0.383],
  [1.037, 0.394], [1.016, 0.394], [0.997, 0.385], [0.985, 0.369],
  [0.982, 0.345], [0.972, 0.331], [0.955, 0.331], [0.942, 0.343],
  [0.935, 0.361], [0.922, 0.365], [0.912, 0.357], [0.903, 0.346],
  [0.884, 0.342], [0.843, 0.342], [0.822, 0.349], [0.806, 0.360],
  [0.786, 0.365], [0, 0.365],
].map(([r, y]) => new THREE.Vector2(r, y));

async function makeLabel() {
  const art = new Image();
  art.src = "/toro-tuna-art.webp";
  const qr = new Image();
  qr.src = "/toro-01-qr.png";
  await Promise.all([art.decode(), qr.decode()]);

  const canvas = document.createElement("canvas");
  canvas.width = 4096;
  canvas.height = 384;
  const ctx = canvas.getContext("2d")!;
  ctx.scale(2, 2);
  const ink = ctx.createLinearGradient(0, 0, 0, 192);
  ink.addColorStop(0, "#102c37");
  ink.addColorStop(0.48, "#185263");
  ink.addColorStop(1, "#0e2935");
  ctx.fillStyle = ink;
  ctx.fillRect(0, 0, 2048, 192);

  ctx.fillStyle = "#b79053";
  ctx.fillRect(0, 8, 2048, 2);
  ctx.fillRect(0, 182, 2048, 2);
  ctx.fillStyle = "#e4bb76";
  ctx.fillRect(0, 13, 2048, 1);
  ctx.fillRect(0, 178, 2048, 1);

  ctx.imageSmoothingQuality = "high";
  const artWidth = 306;
  const artHeight = artWidth * art.height / art.width;
  ctx.drawImage(art, 489, (192 - artHeight) / 2, artWidth, artHeight);

  ctx.fillStyle = "#ffdda1";
  ctx.font = "bold 78px Georgia, serif";
  ctx.fillText("TORO", 231, 108);
  ctx.fillStyle = "#f4f0db";
  ctx.font = "bold 23px monospace";
  ctx.fillText("YELLOWFIN TUNA", 237, 140);
  ctx.fillStyle = "#edc986";
  ctx.font = "16px monospace";
  ctx.fillText("BÌNH ĐỊNH, VIỆT NAM", 237, 163);

  ctx.imageSmoothingEnabled = false;
  ctx.drawImage(qr, 1441, 32, 128, 128);
  ctx.fillStyle = "#ffdda1";
  ctx.font = "bold 29px monospace";
  ctx.fillText("TORO-01", 1590, 90);
  ctx.fillStyle = "#f4f0db";
  ctx.font = "17px monospace";
  ctx.fillText("SCAN TO TRACE", 1590, 117);
  const label = new THREE.CanvasTexture(canvas);
  label.colorSpace = THREE.SRGBColorSpace;
  label.anisotropy = 8;
  return label;
}

function makeBrushedMetal() {
  const size = 192;
  const pixels = new Uint8Array(size * size * 4);
  for (let y = 0; y < size; y++) {
    for (let x = 0; x < size; x++) {
      const distance = Math.hypot(x - (size - 1) / 2, y - (size - 1) / 2);
      const shade = Math.round(241 + 5 * Math.sin(distance * 2.13) + 3 * Math.sin(distance * 3.71));
      const index = (y * size + x) * 4;
      pixels[index] = pixels[index + 1] = pixels[index + 2] = shade;
      pixels[index + 3] = 255;
    }
  }
  const finish = new THREE.DataTexture(pixels, size, size);
  finish.magFilter = THREE.LinearFilter;
  finish.minFilter = THREE.LinearMipmapLinearFilter;
  finish.generateMipmaps = true;
  finish.needsUpdate = true;
  return finish;
}

const steel = { color: "#aebcc1", metalness: 0.48, roughness: 0.30 };
const darkSteel = { color: "#6c808a", metalness: 0.42, roughness: 0.42 };

const tab = new THREE.Shape();
tab.moveTo(-0.095, -0.13);
tab.bezierCurveTo(-0.153, -0.10, -0.196, 0.016, -0.189, 0.122);
tab.bezierCurveTo(-0.182, 0.226, -0.107, 0.262, 0, 0.262);
tab.bezierCurveTo(0.107, 0.262, 0.182, 0.226, 0.189, 0.122);
tab.bezierCurveTo(0.196, 0.016, 0.153, -0.10, 0.095, -0.13);
tab.quadraticCurveTo(0, -0.169, -0.095, -0.13);
const fingerHole = new THREE.Path();
fingerHole.absellipse(0, 0.125, 0.129, 0.087, 0, Math.PI * 2, true, 0);
tab.holes.push(fingerHole);
const tabBevel = { depth: 0.016, bevelThickness: 0.008, bevelSize: 0.009, bevelSegments: 3, curveSegments: 18 };

type ModelProps = { onReady: () => void };

function CanModel({ onReady }: ModelProps) {
  const group = useRef<THREE.Group>(null);
  const hovered = useRef(false);
  const [label, setLabel] = useState<THREE.CanvasTexture | null>(null);
  const finish = useMemo(makeBrushedMetal, []);
  const presented = useRef(false);

  useEffect(() => () => finish.dispose(), [finish]);
  useEffect(() => {
    let active = true;
    let texture: THREE.Texture | undefined;
    void makeLabel().then((next) => {
      if (!active) {
        next.dispose();
        return;
      }
      texture = next;
      setLabel(next);
    }).catch((error) => console.error("Could not load the TORO can label", error));
    return () => {
      active = false;
      texture?.dispose();
    };
  }, []);

  useFrame((state, delta) => {
    if (!group.current) return;
    if (label && !presented.current) {
      presented.current = true;
      onReady();
    }
    const step = Math.min(delta, 0.05);
    if (!hovered.current) group.current.rotation.y += step * 0.13;
    group.current.position.y = Math.sin(state.clock.elapsedTime * 0.75) * 0.025;
  });

  return (
    <group
      ref={group}
      rotation={[0, -0.10, 0]}
      onPointerOver={() => { hovered.current = true; }}
      onPointerOut={() => { hovered.current = false; }}
    >
      <mesh>
        <latheGeometry args={[shellProfile, segments]} />
        <meshStandardMaterial {...steel} />
      </mesh>
      {label && (
        <mesh rotation={[0, -1.44, 0]}>
          <cylinderGeometry args={[1.035, 1.035, labelHeight, segments, 1, true]} />
          <meshPhysicalMaterial map={label} roughness={0.57} clearcoat={0.34} clearcoatRoughness={0.39} />
        </mesh>
      )}
      <mesh position={[0, 0.366, 0]} rotation={[-Math.PI / 2, 0, 0]}>
        <circleGeometry args={[0.787, segments]} />
        <meshStandardMaterial {...steel} map={finish} bumpMap={finish} bumpScale={0.009} />
      </mesh>
      <mesh position={[0, 0.384, 0.11]} rotation={[-Math.PI / 2, 0, -0.28]} scale={[1.35, 1.45, 1]}>
        <extrudeGeometry args={[tab, tabBevel]} />
        <meshStandardMaterial {...steel} color="#c3cdd0" roughness={0.24} />
      </mesh>
      <mesh position={[-0.018, 0.411, 0.20]} scale={[1, 0.38, 1]}>
        <sphereGeometry args={[0.047, 24, 12]} />
        <meshStandardMaterial {...steel} roughness={0.25} />
      </mesh>
      <mesh position={[-0.018, 0.385, 0.20]}>
        <cylinderGeometry args={[0.052, 0.057, 0.027, 24]} />
        <meshStandardMaterial {...darkSteel} />
      </mesh>
    </group>
  );
}

class CanBoundary extends Component<{ fallback: ReactNode; children: ReactNode }, { failed: boolean }> {
  state = { failed: false };

  static getDerivedStateFromError() {
    return { failed: true };
  }

  render() {
    return this.state.failed ? this.props.fallback : this.props.children;
  }
}

export default function Can3D({ active }: { active: boolean }) {
  const [rendered, setRendered] = useState(false);
  const [lost, setLost] = useState(false);
  if (lost) return <CanIllustration />;

  return (
    <CanBoundary fallback={<CanIllustration />}>
      <div className="relative h-full w-full cursor-grab active:cursor-grabbing">
        <div className="absolute inset-0" hidden={rendered}><CanIllustration /></div>
        <Canvas
          data-reveal={rendered ? "" : undefined}
          orthographic
          dpr={[1, 1.5]}
          camera={{ position: [0, 2.35, 5.6] }}
          gl={{ alpha: true, powerPreference: "low-power", failIfMajorPerformanceCaveat: true }}
          frameloop={active ? "always" : "never"}
          style={{ visibility: rendered ? "visible" : "hidden" }}
          fallback={<CanIllustration />}
        >
          <CanCamera onLost={setLost} />
          <hemisphereLight args={["#deefff", "#8d7b65", 1.85]} />
          <directionalLight position={[-3, 4, 5]} intensity={2.5} color="#f5f8ff" />
          <directionalLight position={[4, 3, -2]} intensity={2.2} color="#ffe0b0" />
          <directionalLight position={[0, 6, -3]} intensity={1.35} color="#d6edff" />
          <CanModel onReady={() => setRendered(true)} />
        </Canvas>
      </div>
    </CanBoundary>
  );
}

function CanCamera({ onLost }: { onLost: (lost: boolean) => void }) {
  const { camera, size, gl } = useThree();
  const controls = useRef<OrbitControls>(null);
  useLayoutEffect(() => {
    if (!(camera instanceof THREE.OrthographicCamera)) return;
    camera.zoom = Math.max(1, Math.min(size.width / 2.33, size.height / 1.78));
    camera.updateProjectionMatrix();
  }, [camera, size.width, size.height]);

  useEffect(() => {
    const orbit = new OrbitControls(camera, gl.domElement);
    orbit.enableZoom = false;
    orbit.enablePan = false;
    orbit.enableDamping = true;
    orbit.rotateSpeed = 0.5;
    orbit.minPolarAngle = Math.PI / 3;
    orbit.maxPolarAngle = Math.PI / 1.5;
    controls.current = orbit;
    const handleLoss = () => onLost(true);
    gl.domElement.addEventListener("webglcontextlost", handleLoss);
    return () => {
      controls.current = null;
      orbit.dispose();
      gl.domElement.removeEventListener("webglcontextlost", handleLoss);
    };
  }, [camera, gl, onLost]);

  useFrame(() => controls.current?.update(), -1);
  return null;
}
