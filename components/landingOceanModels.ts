import * as THREE from "three";
import { mergeGeometries, mergeVertices } from "three/addons/utils/BufferGeometryUtils.js";

type Paint = (color: string, vertexColors?: boolean) => THREE.Material;

function box(parent: THREE.Group, material: THREE.Material, size: [number, number, number], at: number[]) {
  const mesh = new THREE.Mesh(new THREE.BoxGeometry(...size), material);
  mesh.position.set(at[0], at[1], at[2]);
  parent.add(mesh);
  return mesh;
}

function paintedPolygon(points: THREE.Vector2[], material: THREE.Material) {
  return new THREE.Mesh(new THREE.ShapeGeometry(new THREE.Shape(points)), material);
}

function rigging(boat: THREE.Group, points: THREE.Vector3[], radius: number, material: THREE.Material) {
  const curve = new THREE.CatmullRomCurve3(points);
  boat.add(new THREE.Mesh(new THREE.TubeGeometry(curve, points.length * 4, radius, 5, false), material));
}

export function makeFishingBoat(paint: Paint, flagPaint: THREE.Material) {
  const boat = new THREE.Group();
  const stations = [
    { x: -2.8, width: 0.52, rail: 0.61, keel: -0.29 },
    { x: -2.65, width: 0.70, rail: 0.58, keel: -0.49 },
    { x: -2.35, width: 0.88, rail: 0.51, keel: -0.61 },
    { x: -1.65, width: 0.97, rail: 0.49, keel: -0.70 },
    { x: -0.9, width: 1.0, rail: 0.48, keel: -0.73 },
    { x: 0.85, width: 0.85, rail: 0.51, keel: -0.69 },
    { x: 1.56, width: 0.72, rail: 0.56, keel: -0.56 },
    { x: 2.13, width: 0.58, rail: 0.69, keel: -0.38 },
    { x: 2.62, width: 0.29, rail: 0.88, keel: -0.04 },
    { x: 2.94, width: 0.015, rail: 1.12, keel: 0.25 },
  ];
  // Each plank band tapers toward the keel and rises toward the bow.
  const bands = [
    { from: 0, to: 0.15, color: "#b53531" },
    { from: 0.15, to: 0.19, color: "#e8b958" },
    { from: 0.19, to: 0.47, color: "#226eaf" },
    { from: 0.47, to: 0.72, color: "#174d88" },
    { from: 0.72, to: 1, color: "#8c302f" },
  ];
  const hull = new THREE.BufferGeometry();
  const positions: number[] = [];
  const vertex = (index: number, depth: number, side: number) => {
    const { x, width, rail, keel } = stations[index];
    return [x - Math.max(x, 0) * depth * 0.18, THREE.MathUtils.lerp(rail, keel, depth),
      side * width * (1 - depth ** 1.7)];
  };
  bands.forEach(({ from, to }, index) => {
    const start = positions.length / 3;
    for (const side of [1, -1]) {
      for (let i = 0; i < stations.length - 1; i++) {
        const a = vertex(i, from, side);
        const b = vertex(i + 1, from, side);
        const c = vertex(i + 1, to, side);
        const d = vertex(i, to, side);
        if (side === 1) positions.push(...a, ...c, ...b, ...a, ...d, ...c);
        else positions.push(...a, ...b, ...c, ...a, ...c, ...d);
      }
    }
    hull.addGroup(start, positions.length / 3 - start, index);
  });
  hull.setAttribute("position", new THREE.Float32BufferAttribute(positions, 3));
  const curvedHull = mergeVertices(hull);
  hull.dispose();
  curvedHull.computeVertexNormals();
  boat.add(new THREE.Mesh(curvedHull, bands.map(({ color }) => paint(color))));

  const deckHeight = 0.46;
  const deckEdge = stations.map(({ rail, keel }, index) => {
    const [x, , z] = vertex(index, (rail - deckHeight) / (rail - keel), 1);
    return new THREE.Vector2(x, z);
  });
  const deck = paintedPolygon([
    ...deckEdge,
    ...deckEdge.slice().reverse().map(({ x, y }) => new THREE.Vector2(x, -y)),
  ], paint("#af916a"));
  deck.rotation.x = Math.PI / 2;
  deck.position.y = deckHeight;
  boat.add(deck);
  const red = paint("#ae342d");
  const turquoise = paint("#2b8d9c");
  const blue = paint("#23629a");
  box(boat, blue, [0.07, 0.55, 0.96], [-2.76, 0.24, 0]);
  box(boat, red, [0.085, 0.13, 1.04], [-2.77, 0.54, 0]);
  const cabinPaint = paint("#eac889");
  box(boat, cabinPaint, [1.08, 0.86, 1.22], [-1.14, 0.92, 0]);
  // Recess the doorway into the forward wall on the viewer's side.
  box(boat, paint("#3d5753"), [0.025, 0.79, 0.34], [-0.60, 0.875, 0.405]);
  box(boat, cabinPaint, [0.22, 0.86, 0.91], [-0.505, 0.92, -0.215]);
  box(boat, cabinPaint, [0.22, 0.86, 0.065], [-0.505, 0.92, 0.593]);
  box(boat, cabinPaint, [0.22, 0.17, 0.325], [-0.505, 1.265, 0.402]);
  box(boat, turquoise, [1.54, 0.105, 1.39], [-1.10, 1.40, 0]);
  box(boat, blue, [1.49, 0.040, 1.35], [-1.10, 1.47, 0]);
  const linePaint = paint("#615847");
  const detail = new THREE.Group();
  const brass = paint("#b48757");
  const timber = paint("#886049");
  const teal = paint("#28687b");
  const glass = paint("#315b68");
  const reflection = paint("#82b7b3");
  const fenderShape = new THREE.TorusGeometry(0.135, 0.043, 7, 15);
  for (const side of [-1, 1]) {
    rigging(boat, stations.map(({ x, width, rail }) => new THREE.Vector3(x, rail, width * side)),
      0.049, red);
    for (const x of [-1.34, 0.23]) {
      const z = side * (1 - Math.abs(x + 0.65) * 0.075);
      const fender = new THREE.Mesh(fenderShape, paint("#3c4a43"));
      fender.position.set(x, 0.37, z);
      fender.rotation.z = x * 0.12;
      boat.add(fender);
      rigging(boat, [new THREE.Vector3(x - 0.025, 0.55, z - side * 0.051),
        new THREE.Vector3(x + 0.025, 0.48, z + side * 0.014)], 0.014, linePaint);
    }
    box(detail, turquoise, [1.09, 0.095, 0.040], [-1.13, 0.62, side * 0.617]);
    // A covered, open aft deck for gear, behind the compact wheelhouse.
    for (const x of [-2.59, -1.75]) {
      const z = side * (x < -2 ? 0.65 : 0.83);
      box(detail, turquoise, [0.055, 0.69, 0.052], [x, 0.83, z]);
    }
    box(detail, blue, [0.95, 0.045, 0.047], [-2.12, 0.68, side * 0.738]).rotation.y = -side * 0.19;
  }
  box(detail, blue, [1.07, 0.062, 1.70], [-2.11, 1.18, 0]);
  box(detail, turquoise, [1.12, 0.042, 1.75], [-2.11, 1.22, 0]);
  box(detail, turquoise, [0.26, 0.24, 0.31], [-2.25, 0.59, 0.18]);
  box(detail, blue, [0.29, 0.04, 0.34], [-2.25, 0.73, 0.18]);
  for (let window = 0; window < 2; window++) {
    for (const side of [-1, 1]) {
      const x = -1.39 + window * 0.46;
      box(detail, turquoise, [0.425, 0.35, 0.032], [x, 1.095, side * 0.620]);
      box(detail, glass, [0.350, 0.266, 0.016], [x, 1.103, side * 0.638]);
      box(detail, reflection, [0.300, 0.034, 0.012], [x, 1.204, side * 0.646]).rotation.z = side * 0.08;
      box(detail, brass, [0.030, 0.284, 0.020], [x + 0.02, 1.100, side * 0.647]);
    }
  }
  box(detail, turquoise, [0.03, 0.39, 0.77], [-0.385, 1.09, -0.19]);
  box(detail, glass, [0.02, 0.31, 0.69], [-0.366, 1.09, -0.19]);
  box(detail, brass, [0.026, 0.33, 0.036], [-0.354, 1.09, -0.19]);
  box(detail, turquoise, [0.075, 1.81, 0.080], [1.85, 1.50, -0.23]);
  box(detail, blue, [0.23, 0.43, 0.29], [1.80, 0.68, -0.23]);
  box(detail, turquoise, [0.27, 0.061, 0.31], [1.80, 0.91, -0.23]);
  box(detail, teal, [0.042, 0.54, 0.042], [-1.38, 1.70, -0.25]).rotation.z = -0.14;
  box(detail, timber, [0.65, 0.24, 0.50], [0.70, 0.61, -0.36]);
  box(detail, brass, [0.69, 0.052, 0.54], [0.70, 0.75, -0.36]);
  for (const x of [0.49, 0.91]) box(detail, teal, [0.045, 0.25, 0.525], [x, 0.64, -0.36]);
  box(detail, blue, [0.39, 0.18, 0.35], [1.37, 0.58, 0.13]);
  box(detail, turquoise, [0.43, 0.050, 0.39], [1.37, 0.69, 0.13]);
  rigging(detail, [1, 0.5, 0].map((depth) => {
    const [x, y] = vertex(stations.length - 1, depth, 1);
    return new THREE.Vector3(x, y, 0);
  }), 0.06, red);
  rigging(detail, [new THREE.Vector3(1.87, 1.77, -0.24), new THREE.Vector3(2.28, 1.12, -0.22),
    new THREE.Vector3(2.73, 0.96, -0.11)], 0.013, linePaint);

  // Bake the fittings by material to keep the extra detail cheap to render.
  const fittings = new Map<THREE.Material, THREE.BufferGeometry[]>();
  for (const child of detail.children as THREE.Mesh<THREE.BufferGeometry, THREE.Material>[]) {
    child.updateMatrix();
    child.geometry.applyMatrix4(child.matrix);
    const batch = fittings.get(child.material) ?? [];
    batch.push(child.geometry);
    fittings.set(child.material, batch);
  }
  for (const [material, batch] of fittings) {
    boat.add(new THREE.Mesh(mergeGeometries(batch), material));
    batch.forEach((geometry) => geometry.dispose());
  }

  const cloth = new THREE.PlaneGeometry(0.92, 0.56, 30, 12);
  cloth.translate(0.46, 0, 0);
  const flag = new THREE.Mesh(cloth, flagPaint);
  flag.position.set(1.85, 2.10, -0.23);
  flag.rotation.y = Math.PI;
  flag.frustumCulled = false;
  boat.add(flag);
  return boat;
}

export function makeTuna(paint: Paint, species: "yellowfin" | "bluefin") {
  const fish = new THREE.Group();
  const yellowfin = species === "yellowfin";
  const bulk = yellowfin ? 1 : 1.16;
  // Sections run from the narrow tail wrist through the shoulders to the snout.
  const profile = new THREE.CatmullRomCurve3([
    new THREE.Vector3(-0.87, 0.020, 0.036),
    new THREE.Vector3(-0.66, 0.068, 0.073),
    new THREE.Vector3(-0.38, 0.171, 0.153),
    new THREE.Vector3(-0.04, 0.273, 0.226),
    new THREE.Vector3(0.26, 0.285, 0.236),
    new THREE.Vector3(0.51, 0.233, 0.185),
    new THREE.Vector3(0.69, 0.141, 0.116),
    new THREE.Vector3(0.81, 0.074, 0.068),
    new THREE.Vector3(0.87, 0.030, 0.034),
    new THREE.Vector3(0.89, 0.003, 0.004),
  ]);
  const silver = new THREE.Color("#eff6ed");
  const flank = new THREE.Color(yellowfin ? "#91b4ac" : "#7c9fb4");
  const back = new THREE.Color(yellowfin ? "#244755" : "#132c51");
  const gold = new THREE.Color("#d7b75b");
  const pigment = new THREE.Color();
  const sections = 40;
  const sides = 20;
  const rings = profile.getPoints(sections);
  const ringAt = (x: number) => {
    const i = rings.findIndex((ring) => ring.x >= x);
    const before = rings[i - 1];
    const after = rings[i];
    return before.clone().lerp(after, (x - before.x) / (after.x - before.x));
  };
  const onFlank = (x: number, y: number, side: number, lift: number) => {
    const ring = ringAt(x);
    const width = ring.z * bulk * Math.sqrt(Math.max(0, 1 - (y / (ring.y * bulk)) ** 2));
    return new THREE.Vector3(x, y, side * (width + lift));
  };
  const positions: number[] = [];
  const colors: number[] = [];
  const indices: number[] = [];
  const body = new THREE.BufferGeometry();
  for (let section = 0; section <= sections; section++) {
    const { x, y: height, z: width } = rings[section];
    for (let side = 0; side < sides; side++) {
      const angle = side * Math.PI * 2 / sides;
      const vertical = Math.cos(angle);
      positions.push(x, vertical * height * bulk, Math.sin(angle) * width * bulk);
      pigment.copy(silver).lerp(flank, THREE.MathUtils.smoothstep(vertical, -0.60, 0.04));
      pigment.lerp(back, THREE.MathUtils.smoothstep(vertical, 0.03, 0.68));
      if (yellowfin) pigment.lerp(gold, Math.max(0, 1 - Math.abs(vertical + 0.08) * 4) * 0.68);
      colors.push(pigment.r, pigment.g, pigment.b);
      if (section === sections) continue;
      const a = section * sides + side;
      const next = section * sides + (side + 1) % sides;
      indices.push(a, next, a + sides, a + sides, next, next + sides);
    }
  }
  body.setAttribute("position", new THREE.Float32BufferAttribute(positions, 3));
  body.setAttribute("color", new THREE.Float32BufferAttribute(colors, 3));
  body.setIndex(indices);
  body.computeVertexNormals();
  fish.add(new THREE.Mesh(body, paint("#ffffff", true)));

  const fin = (outline: THREE.Shape | number[][], color: string) => {
    const shape = outline instanceof THREE.Shape ? outline
      : new THREE.Shape(outline.map(([x, y]) => new THREE.Vector2(x, y)));
    const geometry = new THREE.ExtrudeGeometry(
      shape,
      { depth: 0.012, bevelEnabled: true, bevelSize: 0.006, bevelThickness: 0.004, bevelSegments: 1, steps: 1 },
    );
    geometry.translate(0, 0, -0.006);
    return new THREE.Mesh(geometry, paint(color));
  };
  fish.add(fin([[0.39, 0.22], [0.24, 0.43 * bulk], [0.15, 0.39 * bulk],
    [-0.01, 0.29 * bulk], [-0.23, 0.18]], "#304a60"));
  const brightFin = yellowfin ? "#e5c44d" : "#727e83";
  for (const side of [-1, 1]) {
    const sweep = new THREE.Shape();
    sweep.moveTo(-0.20, side * 0.20);
    sweep.quadraticCurveTo(-0.28, side * 0.38, yellowfin ? -0.53 : -0.40,
      side * (yellowfin ? 0.51 : 0.34));
    sweep.quadraticCurveTo(-0.39, side * 0.29, -0.40, side * 0.13);
    sweep.closePath();
    fish.add(fin(sweep, brightFin));
  }
  for (const side of [-1, 1]) {
    const pectoral = fin([[0, 0], [yellowfin ? -0.63 : -0.46, -0.19],
      [-0.35, -0.17], [-0.04, -0.09]], "#608996");
    pectoral.position.copy(onFlank(0.29, -0.075, side, -0.016));
    pectoral.rotation.y = side * 0.31;
    fish.add(pectoral);
  }
  const finlets = [];
  for (let i = 0; i < 7; i++) {
    const x = -0.42 - i * 0.054;
    const height = ringAt(x).y * bulk;
    const tip = ringAt(x - 0.038).y * bulk + 0.074 - i * 0.006;
    for (const side of [-1, 1]) {
      const points = [[x, side * (height - 0.012)], [x - 0.038, side * tip],
        [x - 0.043, side * (ringAt(x - 0.043).y * bulk - 0.012)]];
      finlets.push(new THREE.ShapeGeometry(new THREE.Shape(points.map(([u, v]) => new THREE.Vector2(u, v)))));
    }
  }
  const finletGeometry = mergeGeometries(finlets);
  finlets.forEach((geometry) => geometry.dispose());
  fish.add(new THREE.Mesh(finletGeometry, paint(yellowfin ? "#f4d357" : "#c6aa59")));

  const eyeShape = new THREE.SphereGeometry(1, 12, 8);
  for (const side of [-1, 1]) {
    const iris = new THREE.Mesh(eyeShape, paint("#c3cabb"));
    iris.scale.set(0.038, 0.035, 0.015);
    iris.position.copy(onFlank(0.663, 0.066, side, 0.002));
    fish.add(iris);
    const eye = new THREE.Mesh(eyeShape, paint("#121b26"));
    eye.scale.set(0.022, 0.024, 0.008);
    eye.position.copy(onFlank(0.670, 0.066, side, 0.014));
    fish.add(eye);
    const gillCurve = new THREE.CatmullRomCurve3([
      onFlank(0.53, 0.17 * bulk, side, 0.003),
      onFlank(0.47, 0.081 * bulk, side, 0.007),
      onFlank(0.44, -0.032 * bulk, side, 0.007),
      onFlank(0.49, -0.164 * bulk, side, 0.003),
    ]);
    fish.add(new THREE.Mesh(new THREE.TubeGeometry(gillCurve, 10, 0.007, 5, false), paint("#496674")));
    const jaw = new THREE.CatmullRomCurve3([
      onFlank(0.744, -0.035, side, 0.002),
      onFlank(0.814, -0.024, side, 0.004),
      onFlank(0.883, -0.007, side, 0.002),
    ]);
    fish.add(new THREE.Mesh(new THREE.TubeGeometry(jaw, 7, 0.004, 4, false), paint("#52717c")));
  }
  const tail = new THREE.Group();
  tail.position.x = -0.86;
  const crescent = new THREE.Shape();
  crescent.moveTo(0.048, 0.027);
  crescent.quadraticCurveTo(-0.08, 0.10, -0.36, 0.41 * bulk);
  crescent.quadraticCurveTo(-0.32, 0.19, -0.18, 0.055);
  crescent.quadraticCurveTo(-0.125, 0, -0.18, -0.052);
  crescent.quadraticCurveTo(-0.31, -0.17, -0.35, -0.38 * bulk);
  crescent.quadraticCurveTo(-0.09, -0.09, 0.048, -0.027);
  crescent.closePath();
  tail.add(fin(crescent, yellowfin ? "#ad9950" : "#415978"));
  for (const side of [-1, 1]) {
    const keel = new THREE.Mesh(eyeShape, paint(yellowfin ? "#6e826e" : "#536f8b"));
    keel.scale.set(0.09, 0.013, 0.034);
    keel.position.set(0.035, 0, side * 0.031);
    tail.add(keel);
  }
  fish.add(tail);
  return { fish, tail };
}

export function makeGull(paint: Paint) {
  const bird = new THREE.Group();
  const wings = [-1, 1].map((side) => {
    const points = [[0, -0.10], [0.29, 0.09], [0.56, 0.14], [0.74, 0.075], [0.43, 0.065], [0.17, -0.09]];
    const wing = paintedPolygon(points.map(([x, y]) => new THREE.Vector2(x * side, y)), paint("#fff4db"));
    bird.add(wing);
    return wing;
  });
  return { bird, wings };
}
