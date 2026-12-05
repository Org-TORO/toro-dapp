"use client";

import { Component, useEffect, useLayoutEffect, useMemo, useRef, useState, type ReactNode } from "react";
import { Canvas, useFrame, useThree } from "@react-three/fiber";
import * as THREE from "three";
import { OrbitControls } from "three/addons/controls/OrbitControls.js";
import { CanIllustration } from "./LandingSkeleton";

const radius = 1.03;
const segments = 72;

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
  ctx.fillStyle = "#123549";
  ctx.fillRect(0, 0, 2048, 192);
  ctx.fillStyle = "#a88759";
  ctx.fillRect(0, 9, 2048, 2);
  ctx.fillRect(0, 181, 2048, 2);
  const artHeight = Math.min(132, 230 * art.height / art.width);
  const artWidth = art.width / art.height * artHeight;
  for (const offset of [0, 1024]) {
    ctx.imageSmoothingEnabled = true;
    ctx.drawImage(art, offset + 563 - artWidth / 2, (192 - artHeight) / 2, artWidth, artHeight);
    ctx.fillStyle = "#ffe0a6";
    ctx.font = "bold 56px Georgia, serif";
    ctx.fillText("TORO", offset + 195, 98);
    ctx.fillStyle = "#d9e8e7";
    ctx.font = "22px monospace";
    ctx.fillText("YELLOWFIN TUNA", offset + 197, 134);
    ctx.font = "14px monospace";
    ctx.fillText("TORO-01", offset + 808, 164);
    ctx.imageSmoothingEnabled = false;
    ctx.drawImage(qr, offset + 793, 26, 126, 126);
  }
  const label = new THREE.CanvasTexture(canvas);
  label.colorSpace = THREE.SRGBColorSpace;
  label.anisotropy = 8;
  return label;
}

function makeBrushedMetal() {
  const size = 192;
  const grays = new Uint8Array(size * size);
  for (let y = 0; y < size; y++) {
    for (let x = 0; x < size; x++) {
      const distance = Math.hypot(x - (size - 1) / 2, y - (size - 1) / 2);
      grays[y * size + x] = Math.round(128 + 24 * Math.sin(distance * 1.65) + 13 * Math.sin(distance * 3.41));
    }
  }
  const finish = new THREE.DataTexture(grays, size, size, THREE.RedFormat);
  finish.magFilter = THREE.LinearFilter;
  finish.minFilter = THREE.LinearMipmapLinearFilter;
  finish.generateMipmaps = true;
  finish.needsUpdate = true;
  return finish;
}

const steel = { color: "#cbd2cd", metalness: 0.62, roughness: 0.31 };
const darkSteel = { color: "#849294", metalness: 0.60, roughness: 0.38 };
const gold = { color: "#cfa96c", metalness: 0.54, roughness: 0.34 };
const rims = [
  [1.015, 0.035, 0.383, steel],
  [0.932, 0.007, 0.389, darkSteel],
  [0.887, 0.013, 0.388, steel],
  [0.836, 0.006, 0.389, darkSteel],
  [0.789, 0.006, 0.39, steel],
  [0.712, 0.005, 0.39, darkSteel],
  [1.025, 0.030, -0.360, steel],
  [1.035, 0.007, -0.247, gold],
  [1.035, 0.007, 0.247, gold],
] as const;

const tab = new THREE.Shape();
tab.moveTo(-0.085, -0.11);
tab.bezierCurveTo(-0.15, -0.005, -0.18, 0.235, 0, 0.25);
tab.bezierCurveTo(0.18, 0.235, 0.15, -0.005, 0.085, -0.11);
tab.quadraticCurveTo(0, -0.17, -0.085, -0.11);
const fingerHole = new THREE.Path();
fingerHole.absellipse(0, 0.126, 0.095, 0.078, 0, Math.PI * 2, true, 0);
tab.holes.push(fingerHole);
const tabBevel = { depth: 0.024, bevelThickness: 0.013, bevelSize: 0.012, bevelSegments: 3, curveSegments: 18 };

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
        <cylinderGeometry args={[radius, radius, 0.72, segments]} />
        <meshStandardMaterial attach="material-0" color="#0d2b3b" metalness={0.2} roughness={0.46} />
        <meshStandardMaterial attach="material-1" {...steel} />
        <meshStandardMaterial attach="material-2" {...darkSteel} />
      </mesh>
      {label && (
        <mesh rotation={[0, -1.44, 0]}>
          <cylinderGeometry args={[1.034, 1.034, 0.52, segments, 1, true]} />
          <meshPhysicalMaterial map={label} roughness={0.55} clearcoat={0.32} clearcoatRoughness={0.42} />
        </mesh>
      )}
      <mesh position={[0, 0.365, 0]}>
        <cylinderGeometry args={[0.968, 1.015, 0.044, segments]} />
        <meshStandardMaterial attach="material-0" {...steel} />
        <meshStandardMaterial attach="material-1" {...steel} bumpMap={finish} bumpScale={0.013} />
        <meshStandardMaterial attach="material-2" {...darkSteel} />
      </mesh>
      {rims.map(([ringRadius, thickness, y, material]) => (
        <mesh key={`${y}-${ringRadius}`} position={[0, y, 0]} rotation={[-Math.PI / 2, 0, 0]}>
          <torusGeometry args={[ringRadius, thickness, 8, segments]} />
          <meshStandardMaterial {...material} />
        </mesh>
      ))}
      <mesh position={[0, 0.402, -0.10]} rotation={[-Math.PI / 2, 0, -0.28]} scale={[1.35, 1.45, 1]}>
        <extrudeGeometry args={[tab, tabBevel]} />
        <meshStandardMaterial {...steel} />
      </mesh>
      <mesh position={[0, 0.441, -0.10]}>
        <cylinderGeometry args={[0.036, 0.038, 0.018, 20]} />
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
          orthographic
          dpr={[1, 1.5]}
          flat
          camera={{ position: [0, 2.35, 5.6] }}
          gl={{ alpha: true, powerPreference: "low-power", failIfMajorPerformanceCaveat: true }}
          frameloop={active ? "always" : "never"}
          style={{ visibility: rendered ? "visible" : "hidden" }}
          fallback={<CanIllustration />}
        >
          <CanCamera onLost={setLost} />
          <hemisphereLight args={["#d4efff", "#72614c", 2.2]} />
          <directionalLight position={[-3, 4, 5]} intensity={2.8} color="#e7f5ff" />
          <directionalLight position={[4, 2, -2]} intensity={2.5} color="#ffd29d" />
          <directionalLight position={[0, 6, -3]} intensity={1.45} color="#e9f6ff" />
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
