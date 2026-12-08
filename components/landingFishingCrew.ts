import * as THREE from "three";
import { mergeGeometries } from "three/addons/utils/BufferGeometryUtils.js";
import { fishermanColors, fishermanWalk, ease, fishingCycle, netImpact, netRelease, progress } from "./landingFishingCycle";
import { netBubbleFragment, netBubbleVertex, waveHeight } from "./landingOceanShaders";

type Paint = (color: string) => THREE.Material;
const up = new THREE.Vector3(0, 1, 0);
const lerp = THREE.MathUtils.lerp;

function fisherman(paint: Paint) {
  const root = new THREE.Group();
  root.name = "Vietnamese fisherman";
  const body = new THREE.Group();
  body.position.y = 0.29;
  root.add(body);
  const { shirt, seam, cuff, shorts, hat, hatBand, skin, skinShade, hair } = fishermanColors;
  const sphere = new THREE.SphereGeometry(1, 14, 10);
  const oval = (parent: THREE.Object3D, color: string, x: number, y: number, z: number,
    width: number, height: number, depth: number) => {
    const mesh = new THREE.Mesh(sphere, paint(color));
    mesh.position.set(x, y, z);
    mesh.scale.set(width, height, depth);
    parent.add(mesh);
    return mesh;
  };
  const profile = (parent: THREE.Group, color: string, rings: [number, number][], depth: number) => {
    const geometry = new THREE.LatheGeometry(rings.map(([radius, height]) => new THREE.Vector2(radius, height)), 20);
    geometry.scale(1, 1, depth);
    const mesh = new THREE.Mesh(geometry, paint(color));
    parent.add(mesh);
    return mesh;
  };

  // Shape the shirt from the loose hem through the waist, chest and shoulders.
  profile(body, shirt, [[0, -0.035], [0.082, -0.034], [0.087, -0.017], [0.079, 0.042],
    [0.086, 0.108], [0.108, 0.178], [0.104, 0.217], [0.070, 0.236], [0.033, 0.244], [0, 0.243]], 0.65);
  oval(body, seam, 0.012, 0.135, 0.063, 0.004, 0.097, 0.003).rotation.z = 0.025;
  oval(body, seam, -0.046, 0.150, 0.061, 0.024, 0.025, 0.004).rotation.y = -0.28;
  oval(body, cuff, -0.046, 0.169, 0.063, 0.023, 0.004, 0.004).rotation.y = -0.28;
  oval(body, skinShade, 0, 0.253, 0.012, 0.026, 0.040, 0.024);
  for (const side of [-1, 1]) {
    oval(body, cuff, side * 0.027, 0.220, 0.049, 0.013, 0.028, 0.008).rotation.z = side * 0.55;
  }

  const head = new THREE.Group();
  head.position.set(0, 0.263, 0.012);
  body.add(head);
  profile(head, skin, [[0, -0.009], [0.022, -0.004], [0.035, 0.012], [0.044, 0.037],
    [0.043, 0.063], [0.029, 0.080], [0, 0.084]], 0.87);
  oval(head, hair, 0, 0.056, -0.023, 0.041, 0.033, 0.024);
  oval(head, skin, 0, 0.037, 0.034, 0.012, 0.019, 0.014).rotation.x = -0.24;
  oval(head, skinShade, 0, 0.015, 0.032, 0.015, 0.0026, 0.003);
  for (const side of [-1, 1]) {
    oval(head, skinShade, side * 0.040, 0.035, 0.001, 0.011, 0.014, 0.010);
    oval(head, hair, side * 0.020, 0.048, 0.033, 0.010, 0.003, 0.003).rotation.y = side * 0.40;
  }
  // The sun hat has a sloping crown and a flexible, downturned cloth brim.
  const brim = profile(head, hat, [[0.097, 0.064], [0.099, 0.067], [0.081, 0.078], [0.054, 0.083],
    [0.051, 0.109], [0.047, 0.122], [0.038, 0.131], [0.019, 0.133], [0, 0.130]], 0.9);
  const fabric = brim.geometry.getAttribute("position");
  for (let i = 0; i < fabric.count; i++) {
    const x = fabric.getX(i);
    const z = fabric.getZ(i) / 0.9;
    const edge = Math.hypot(x, z) / 0.099;
    fabric.setY(i, fabric.getY(i) + Math.cos(Math.atan2(z, x) * 3 + 0.7) * edge ** 3 * 0.005);
  }
  brim.geometry.computeVertexNormals();
  profile(head, hatBand, [[0.054, 0.081], [0.054, 0.088], [0.052, 0.091]], 0.9);

  const arms = [-1, 1].map((side) => {
    const shoulder = new THREE.Group();
    shoulder.position.set(side * 0.089, 0.197, 0.004);
    body.add(shoulder);
    profile(shoulder, shirt, [[0.029, -0.106], [0.033, -0.093], [0.037, -0.055],
      [0.041, -0.015], [0.034, 0.013], [0, 0.028]], 0.90);
    profile(shoulder, cuff, [[0.028, -0.113], [0.032, -0.108], [0.032, -0.098], [0.030, -0.096]], 0.92);
    const elbow = new THREE.Group();
    elbow.position.y = -0.112;
    shoulder.add(elbow);
    profile(elbow, skin, [[0.013, -0.101], [0.016, -0.088], [0.021, -0.053], [0.025, -0.019], [0.020, 0.012], [0, 0.017]], 0.88);
    const hand = new THREE.Object3D();
    hand.position.y = -0.104;
    elbow.add(hand);
    oval(hand, skin, 0, -0.011, 0.003, 0.015, 0.024, 0.013);
    oval(hand, skinShade, -side * 0.010, -0.006, 0.010, 0.008, 0.013, 0.008);
    return { shoulder, elbow, hand };
  });
  const legs = [-1, 1].map((side) => {
    const hip = new THREE.Group();
    hip.position.set(side * 0.045, 0.29, 0);
    root.add(hip);
    profile(hip, shorts, [[0.039, -0.148], [0.041, -0.138], [0.045, -0.055],
      [0.048, -0.016], [0.037, 0.023], [0, 0.026]], 0.89);
    const knee = new THREE.Group();
    knee.position.y = -0.142;
    hip.add(knee);
    profile(knee, skin, [[0.015, -0.132], [0.020, -0.108], [0.026, -0.051],
      [0.024, -0.024], [0.027, -0.008], [0.018, 0.016], [0, 0.020]], 0.90);
    const ankle = new THREE.Group();
    ankle.name = side === -1 ? "Left ankle" : "Right ankle";
    ankle.position.y = -0.131;
    knee.add(ankle);
    oval(ankle, skin, 0, 0, 0.024, 0.022, 0.015, 0.047);
    return { hip, knee, ankle };
  });
  return { root, body, head, arms, legs };
}

function castNet(paint: Paint) {
  const tube = (points: THREE.Vector3[], radius: number, closed = false) => {
    const curve = new THREE.CatmullRomCurve3(points, closed);
    return new THREE.TubeGeometry(curve, points.length * (closed ? 2 : 1), radius, 4, closed);
  };
  const point = (spread: number, angle: number) => {
    const rim = spread ** 2;
    const radius = 0.67 * spread * (1 + Math.sin(angle * 6) * 0.036 * rim);
    return new THREE.Vector3(Math.cos(angle) * radius,
      -0.6 * spread ** 0.54 + Math.cos(angle * 6) * 0.019 * rim, Math.sin(angle) * radius);
  };
  const mesh: THREE.BufferGeometry[] = [];
  const sinkers: THREE.BufferGeometry[] = [];
  const rim = tube(Array.from({ length: 56 }, (_, i) => point(1, i * Math.PI / 28)), 0.019, true);
  for (let i = 0; i < 24; i++) {
    const angle = i * Math.PI / 12;
    for (const direction of [-1, 1]) {
      const strand = Array.from({ length: 20 }, (_, step) => {
        const spread = (step + 0.5) / 19.5;
        return point(spread, angle + direction * spread * Math.PI / 2.8);
      });
      mesh.push(tube(strand, i % 3 === 0 ? 0.0065 : 0.0048));
    }
    const weight = point(1, angle);
    sinkers.push(new THREE.SphereGeometry(0.032, 6, 4).scale(1.25, 0.82, 0.93)
      .rotateY(-angle - Math.PI / 2).translate(weight.x, weight.y - 0.014, weight.z));
  }
  const knot = new THREE.SphereGeometry(0.056, 8, 6).scale(0.8, 1.6, 0.8);
  const sections = [mergeGeometries(mesh), mergeGeometries([rim, knot]), mergeGeometries(sinkers)];
  const geometry = mergeGeometries(sections, true);
  [...mesh, ...sinkers, rim, knot, ...sections].forEach((part) => part.dispose());
  return new THREE.Mesh(geometry, [paint("#f4e3bd"), paint("#e0c08d"), paint("#8d7864")]);
}

function makeNetBubbles(uniforms: {
  time: { value: number };
  renderHeight: { value: number };
  breachImpact: { value: THREE.Vector3 };
}) {
  const seeds = Array.from({ length: 68 }, (_, i) => {
    const fraction = (step: number) => (i * step) % 1;
    const angle = i * 2.399963;
    return {
      x: Math.cos(angle), z: Math.sin(angle), delay: fraction(0.381966) ** 1.8 * 0.93,
      life: 0.40 + fraction(0.68233) * 1.42, size: 0.012 + fraction(0.41421) ** 2 * 0.041,
      radius: 0.30 + Math.sqrt(fraction(0.3473)) * 0.66,
      speed: 0.27 + fraction(0.27183) * 0.70, phase: angle + fraction(0.1732),
    };
  });
  const positions = new THREE.BufferAttribute(new Float32Array(seeds.length * 3), 3).setUsage(THREE.DynamicDrawUsage);
  const style = new THREE.BufferAttribute(new Float32Array(seeds.length * 2), 2).setUsage(THREE.DynamicDrawUsage);
  const geometry = new THREE.BufferGeometry();
  geometry.setAttribute("position", positions);
  geometry.setAttribute("bubbleStyle", style);
  const particles = new THREE.Points(geometry, new THREE.ShaderMaterial({
    uniforms, vertexShader: netBubbleVertex, fragmentShader: netBubbleFragment, transparent: true, depthWrite: false,
  }));
  particles.frustumCulled = false;
  particles.visible = false;
  particles.name = "Bubbles released by the net";
  return {
    particles,
    update(sinceImpact: number, impact: THREE.Vector3, boatScale: number, waveTime: number) {
      particles.visible = sinceImpact > 0 && sinceImpact < 2.76;
      if (!particles.visible) return;
      let count = 0;
      for (const bubble of seeds) {
        const age = sinceImpact - bubble.delay;
        if (age <= 0 || age >= bubble.life) continue;
        const sink = ease(bubble.delay);
        const radius = bubble.radius * lerp(0.67 * boatScale, 1.2, sink) + age * 0.14;
        const wobble = Math.sin(age * 8 + bubble.phase) - Math.sin(bubble.phase);
        const x = impact.x + bubble.x * radius + wobble * 0.034 + age * 0.12;
        const z = impact.z + bubble.z * radius + sink * 0.22 + wobble * 0.021;
        const depth = 0.13 + sink * 2.14 + bubble.radius * 0.10;
        const surface = waveHeight(x, z, waveTime, uniforms.breachImpact.value);
        const y = surface - depth + age * (bubble.speed + age * 0.12);
        if (y >= surface) continue;
        positions.setXYZ(count, x, y, z);
        style.setXY(count++, bubble.size * (1 + age * 0.17), ease(progress(age, 0, 0.08))
          * (1 - ease(progress(age, bubble.life * 0.58, bubble.life))));
      }
      geometry.setDrawRange(0, count);
      positions.needsUpdate = true;
      style.needsUpdate = true;
    },
  };
}

function plantFoot({ hip, knee, ankle }: ReturnType<typeof fisherman>["legs"][number],
  target: THREE.Vector3, down: THREE.Vector3, reach: THREE.Vector3, bend: THREE.Vector3,
  shin: THREE.Vector3, ankleTurn: THREE.Quaternion, footRotation: THREE.Euler) {
  const thighLength = -knee.position.y;
  const shinLength = -ankle.position.y;
  reach.subVectors(target, hip.position);
  const length = Math.min(reach.length(), thighLength + shinLength - 0.0001);
  reach.normalize();
  const along = (thighLength ** 2 + length ** 2 - shinLength ** 2) / (2 * length);
  // Project the forward direction off the hip-to-ankle line so knees bend forward.
  bend.set(0, 0, 1).addScaledVector(reach, -reach.z).normalize()
    .multiplyScalar(Math.sqrt(Math.max(0, thighLength ** 2 - along ** 2))).addScaledVector(reach, along);
  shin.copy(reach).multiplyScalar(length).sub(bend);
  hip.quaternion.setFromUnitVectors(down, bend.normalize());
  ankleTurn.copy(hip.quaternion).invert();
  knee.quaternion.setFromUnitVectors(down, shin.normalize().applyQuaternion(ankleTurn));
  ankle.quaternion.copy(hip.quaternion).multiply(knee.quaternion).invert()
    .multiply(ankleTurn.setFromEuler(footRotation));
}

export function makeBoatFisherman(boat: THREE.Group, paint: Paint, paintGear: Paint, paintNet: Paint,
  bubbleUniforms: Parameters<typeof makeNetBubbles>[0]) {
  const { root, body, head, arms, legs } = fisherman(paint);
  const gear = new THREE.Group();
  const net = castNet(paintNet);
  net.name = "Weighted cast net";
  const rope = new THREE.Mesh(new THREE.CylinderGeometry(0.013, 0.013, 1, 6, 12), paintGear("#e3cc9a"));
  const ropePoints = rope.geometry.getAttribute("position") as THREE.BufferAttribute;
  ropePoints.setUsage(THREE.DynamicDrawUsage);
  const straightRope = ropePoints.clone();
  rope.frustumCulled = false;
  const bubbles = makeNetBubbles(bubbleUniforms);
  const ripple = new THREE.Mesh(new THREE.TorusGeometry(1, 0.014, 5, 32), paint("#d1eee1"));
  ripple.rotation.x = -Math.PI / 2;
  boat.add(root);
  gear.add(net, rope, ripple, bubbles.particles);
  const hand = new THREE.Vector3();
  const ropeHand = new THREE.Vector3();
  const splashPoint = new THREE.Vector3();
  const landing = new THREE.Vector3();
  const direction = new THREE.Vector3();
  const sag = new THREE.Vector3();
  const inverseRope = new THREE.Quaternion();
  const release = new THREE.Vector3();
  const down = new THREE.Vector3(0, -1, 0);
  const targets = [new THREE.Vector3(), new THREE.Vector3()];
  const reach = new THREE.Vector3();
  const bend = new THREE.Vector3();
  const shin = new THREE.Vector3();
  const ankleTurn = new THREE.Quaternion();
  const footRotation = new THREE.Euler(0, 0, 0, "YXZ");

  const pose = (cycle: ReturnType<typeof fishingCycle>) => {
    const walk = fishermanWalk(cycle.time);
    root.visible = !walk.inside;
    if (walk.inside) return;

    const { gather, windup, follow, pull, regrip, watchWater, inspect } = cycle;
    const shift = follow * 0.057 + regrip * 0.046 - pull * 0.041 - windup * 0.033;
    root.position.set(lerp(-0.53, 0.85, walk.pelvis) + windup * 0.027 - follow * 0.029,
      0.425 + walk.walking * 0.007 + walk.bob * 0.005 - windup * 0.021 - pull * 0.017 - regrip * 0.012,
      lerp(0.40, 0.72, walk.pelvis) + shift - walk.swing * 0.021);
    root.rotation.y = walk.heading + walk.swing * 0.095 - windup * 0.37 + follow * 0.19;
    body.rotation.set(follow * 0.30 - pull * 0.33 + regrip * 0.31 + gather * 0.12 + inspect * 0.13
      + walk.walking * 0.092 + walk.glanceDown * 0.10,
      windup * -0.44 + follow * 0.42 - regrip * 0.09 + pull * 0.13 - walk.swing * 0.20 - walk.lookAhead * 0.17,
      -walk.swing * 0.067 + windup * 0.12 - follow * 0.085);
    head.rotation.set(watchWater * 0.25 + inspect * 0.40 + gather * 0.27 + pull * 0.11 + walk.glanceDown * 0.22,
      -body.rotation.y * 0.68 - walk.lookAhead * 0.46, inspect * 0.11 + walk.swing * 0.028);
    legs.forEach((leg, side) => {
      const foot = walk.feet[side];
      const sign = side === 0 ? -1 : 1;
      const stance = ease(progress(foot.distance, 0.78, 1));
      const target = targets[side].set(lerp(-0.53, 0.85, foot.distance) + sign * lerp(0.012, 0.074, stance),
        0.475 + foot.lift * 0.030 + Math.sin(foot.pitch) * (foot.pitch > 0 ? 0.056 : -0.021),
        lerp(0.40, 0.72, foot.distance) - sign * lerp(0.045, 0.049, foot.distance));
      const floor = target.y;
      target.x -= root.position.x;
      target.z -= root.position.z;
      target.applyAxisAngle(up, -root.rotation.y);
      const horizontal = Math.hypot(target.x - leg.hip.position.x, target.z - leg.hip.position.z);
      const legLength = -leg.knee.position.y - leg.ankle.position.y - 0.004;
      const clearance = Math.sqrt(Math.max(0, legLength ** 2 - horizontal ** 2));
      const highestHip = floor + clearance - leg.hip.position.y;
      // Ease into the reach limit so the hip doesn't catch as a leg straightens.
      const overlap = Math.max(0, 0.016 - Math.abs(root.position.y - highestHip));
      root.position.y = Math.min(root.position.y, highestHip) - overlap ** 2 / 0.064;
    });
    legs.forEach((leg, side) => {
      const target = targets[side];
      const foot = walk.feet[side];
      target.y -= root.position.y;
      footRotation.set(foot.pitch, foot.heading - root.rotation.y, 0);
      plantFoot(leg, target, down, reach, bend, shin, ankleTurn, footRotation);
    });
    arms.forEach(({ shoulder, elbow }, side) => {
      const sign = side === 0 ? -1 : 1;
      const castingArm = side === 1 ? 1 : 0.58;
      const ropeArm = side === 1 ? 1 : 0.76;
      const armSwing = side === 0 ? walk.swing * 0.42 + walk.walking * 0.14 : -walk.swing * 0.08 - walk.walking * 0.08;
      shoulder.rotation.set(-0.18 + armSwing - gather * 0.43
        + windup * 1.12 * castingArm - follow * 1.55 * castingArm
        - regrip * 0.87 * ropeArm + pull * 0.33 * ropeArm - inspect * 0.70,
      -sign * (gather * 0.39 + regrip * 0.24 + pull * 0.17),
      sign * (0.11 + windup * 0.42 + follow * 0.20 - regrip * 0.13));
      elbow.rotation.x = -0.36 - gather * 0.82 - windup * 0.72 + follow * 0.16
        + regrip * 0.16 - pull * 0.92 * ropeArm - inspect * 0.54 + walk.walking * (side === 0 ? 0.17 : -0.30);
    });
  };

  pose(fishingCycle(netRelease));
  arms[1].hand.getWorldPosition(release);
  boat.worldToLocal(release);

  const update = (animationTime: number, waveTime: number) => {
    const cycle = fishingCycle(animationTime);
    pose(cycle);
    gear.visible = root.visible;
    if (!gear.visible) {
      bubbles.particles.visible = false;
      return cycle;
    }

    arms[1].hand.getWorldPosition(hand);
    arms[0].hand.getWorldPosition(ropeHand);
    ropeHand.lerp(hand, 1 - cycle.regrip * 0.52);
    splashPoint.set(-0.36, 0, 2.08).applyMatrix4(boat.matrixWorld);
    splashPoint.y = waveHeight(splashPoint.x, splashPoint.z, waveTime, bubbleUniforms.breachImpact.value) + 0.032;
    const flight = cycle.cast;
    const haul = cycle.haul;
    const sink = ease(cycle.splash);
    const immersed = sink * (1 - haul);
    const boatScale = boat.scale.x;
    landing.copy(splashPoint);
    landing.x += Math.sin(waveTime * 1.14) * 0.13 * sink;
    landing.y -= sink * (1.90 + Math.sin(waveTime * 1.6) * 0.055);
    landing.z += 0.26 * sink;
    net.position.copy(release).applyMatrix4(boat.matrixWorld);
    if (flight === 0) net.position.copy(hand);
    net.position.lerp(landing, flight).lerp(hand, haul);
    net.position.y += 2.55 * boatScale * flight * (1 - flight);

    const impactKick = Math.sin(Math.PI * progress(cycle.splash, 0, 0.53)) * (1 - haul);
    const spread = ease(progress(flight, 0.11, 0.76)) * (1 - haul) ** 1.7;
    const width = (0.125 + cycle.inspect * 0.20) * boatScale + spread * lerp(0.88 * boatScale, 1.68, sink);
    const wake = cycle.pull * immersed;
    net.scale.set(width * (1 + impactKick * 0.13),
      0.37 * boatScale + immersed * 1.17 + haul * (1 - haul) * 0.50 + wake * 0.14,
      width * (1 - impactKick * 0.08 + wake * 0.07));
    net.rotation.set(Math.sin(flight * Math.PI) * -0.83 + impactKick * 0.23 + immersed * Math.sin(waveTime * 1.16) * 0.12,
      flight * 2.1 + immersed * Math.sin(waveTime * 0.86) * 0.13, cycle.pull * 0.17 - impactKick * 0.09);

    rope.visible = flight > 0 && haul < 1;
    if (rope.visible) {
      direction.subVectors(net.position, ropeHand);
      rope.position.copy(ropeHand).lerp(net.position, 0.5);
      rope.scale.y = direction.length();
      rope.quaternion.setFromUnitVectors(up, direction.normalize());
      const slack = (0.07 + flight * (1 - flight) * 0.95 + impactKick * 0.18) * (1 - cycle.pull * 0.79);
      // Keep both ends attached while the middle of the rope bows under gravity.
      sag.copy(down).applyQuaternion(inverseRope.copy(rope.quaternion).invert()).multiplyScalar(slack);
      for (let index = 0; index < ropePoints.count; index++) {
        const y = straightRope.getY(index);
        const bow = 1 - 4 * y * y;
        ropePoints.setXYZ(index, straightRope.getX(index) + bow * sag.x, y, straightRope.getZ(index) + bow * sag.z);
      }
      ropePoints.needsUpdate = true;
    }
    ripple.visible = cycle.splash > 0 && cycle.splash < 1;
    ripple.position.copy(splashPoint);
    ripple.scale.setScalar(0.30 + cycle.splash * 0.58);
    ripple.scale.z = 1 - cycle.splash;
    bubbles.update(cycle.time - netImpact, splashPoint, boatScale, waveTime);
    return cycle;
  };

  return { gear, splashPoint, update };
}
