"use client";

import { useEffect, useMemo, useRef, useState, Suspense } from "react";
import { Canvas, useFrame } from "@react-three/fiber";
import { Environment, OrbitControls } from "@react-three/drei";
import * as THREE from "three";
import QRCode from "qrcode";
import LandingSkeleton, { CanIllustration } from "./LandingSkeleton";

const radius = 1.03;
const segments = 96;

async function makeLabel(traceUrl: string) {
  const art = new Image();
  art.src = "/tuna_on_can.png";
  const qr = document.createElement("canvas");
  await Promise.all([art.decode(), QRCode.toCanvas(qr, traceUrl, { width: 256, margin: 3 })]);

  const canvas = document.createElement("canvas");
  canvas.width = 4096;
  canvas.height = 384;
  const ctx = canvas.getContext("2d")!;
  ctx.scale(2, 2);
  const artHeight = Math.min(120, 206 * art.height / art.width);
  const artWidth = art.width / art.height * artHeight;
  for (const offset of [0, 1024]) {
    ctx.imageSmoothingEnabled = true;
    ctx.drawImage(art, offset + 402 - artWidth / 2, (192 - artHeight) / 2, artWidth, artHeight);
    ctx.fillStyle = "#f1d5a4";
    ctx.font = "bold 43px Georgia, serif";
    ctx.fillText("TORO", offset + 138, 108);
    ctx.imageSmoothingEnabled = false;
    ctx.drawImage(qr, offset + 704, 32, 128, 128);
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

const steel = { color: "#cbd2cd", metalness: 0.57, roughness: 0.38 };
const darkSteel = { color: "#86938d", metalness: 0.53, roughness: 0.43 };
const gold = { color: "#e5b773", metalness: 0.56, roughness: 0.32 };
const rims = [
  [1.015, 0.035, 0.383, steel],
  [0.932, 0.007, 0.389, darkSteel],
  [0.887, 0.013, 0.388, steel],
  [0.836, 0.006, 0.389, darkSteel],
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

type ViewerProps = { traceUrl: string; onHoverChange?: (hovered: boolean) => void };

function CanModel({ traceUrl, onHoverChange }: ViewerProps) {
  const group = useRef<THREE.Group>(null);
  const hovered = useRef(false);
  const [label, setLabel] = useState<THREE.CanvasTexture | null>(null);
  const finish = useMemo(makeBrushedMetal, []);

  useEffect(() => () => finish.dispose(), [finish]);
  useEffect(() => {
    let active = true;
    let texture: THREE.Texture | undefined;
    void makeLabel(traceUrl).then((next) => {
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
  }, [traceUrl]);

  useFrame((state, delta) => {
    if (!group.current) return;
    if (!hovered.current) group.current.rotation.y += Math.min(delta, 0.05) * 0.18;
    group.current.position.y = Math.sin(state.clock.elapsedTime * 0.8) * 0.06;
  });

  const setHover = (value: boolean) => {
    hovered.current = value;
    onHoverChange?.(value);
  };

  return (
    <group
      ref={group}
      rotation={[0, 3.35, 0]}
      onPointerOver={() => setHover(true)}
      onPointerOut={() => setHover(false)}
    >
      <mesh>
        <cylinderGeometry args={[radius, radius, 0.72, segments]} />
        <meshStandardMaterial attach="material-0" color="#0d2b3b" metalness={0.2} roughness={0.46} />
        <meshStandardMaterial attach="material-1" {...steel} />
        <meshStandardMaterial attach="material-2" {...darkSteel} />
      </mesh>
      {label && (
        <mesh rotation={[0, -0.72, 0]}>
          <cylinderGeometry args={[1.034, 1.034, 0.57, segments, 1, true]} />
          <meshStandardMaterial map={label} alphaTest={0.28} roughness={0.48} />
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
          <torusGeometry args={[ringRadius, thickness, 12, segments]} />
          <meshStandardMaterial {...material} />
        </mesh>
      ))}
      <mesh position={[0, 0.402, -0.10]} rotation={[-Math.PI / 2, 0, -0.19]}>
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

export default function Can3D(props: ViewerProps) {
  const [webglOK, setWebglOK] = useState<boolean | null>(null);
  const [rendered, setRendered] = useState(false);

  useEffect(() => {
    const probe = document.createElement("canvas");
    try {
      const gl = probe.getContext("webgl2", { failIfMajorPerformanceCaveat: true });
      setWebglOK(!!gl);
      gl?.getExtension("WEBGL_lose_context")?.loseContext();
    } catch {
      setWebglOK(false);
    }
  }, []);

  if (webglOK === null) return <LandingSkeleton />;
  if (!webglOK) return <CanIllustration />;

  return (
    <div className="relative h-full w-full cursor-grab active:cursor-grabbing">
      {!rendered && <LandingSkeleton className="absolute inset-0 rounded-2xl" />}
      <Canvas flat camera={{ position: [0, 1.9, 5.6], fov: 36 }} style={{ visibility: rendered ? "visible" : "hidden" }}>
        {!rendered && <FirstFrame onFrame={setRendered} />}
        <hemisphereLight args={["#aad8e5", "#71584a", 1.7]} />
        <directionalLight position={[-3, 4, 5]} intensity={1.95} color="#dff2ee" />
        <directionalLight position={[4, 2, -2]} intensity={1.2} color="#ffd19b" />
        <CanModel {...props} />
        <Suspense fallback={null}>
          <Environment files="/city.hdr" environmentIntensity={0.35} />
        </Suspense>
        <OrbitControls
          enableZoom={false}
          enablePan={false}
          rotateSpeed={0.5}
          minPolarAngle={Math.PI / 3}
          maxPolarAngle={Math.PI / 1.5}
        />
      </Canvas>
    </div>
  );
}

function FirstFrame({ onFrame }: { onFrame: (rendered: boolean) => void }) {
  const started = useRef(false);
  useFrame(() => {
    if (started.current) return;
    started.current = true;
    onFrame(true);
  });
  return null;
}
