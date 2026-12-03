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

export function makeFishingBoat(paint: Paint) {
  const boat = new THREE.Group();
  const stations = [
    { x: -2.8, width: 0.47, rail: 0.52, keel: -0.36 },
    { x: -2.65, width: 0.67, rail: 0.51, keel: -0.49 },
    { x: -2.35, width: 0.88, rail: 0.51, keel: -0.61 },
    { x: -1.65, width: 0.97, rail: 0.49, keel: -0.70 },
    { x: -0.9, width: 1.0, rail: 0.48, keel: -0.73 },
    { x: 0.85, width: 0.85, rail: 0.51, keel: -0.69 },
    { x: 1.56, width: 0.72, rail: 0.56, keel: -0.56 },
    { x: 2.13, width: 0.58, rail: 0.66, keel: -0.38 },
    { x: 2.62, width: 0.29, rail: 0.81, keel: -0.04 },
    { x: 2.94, width: 0.015, rail: 0.97, keel: 0.25 },
  ];
  // Each plank band tapers toward the keel and rises toward the bow.
  const bands = [
    { from: 0, to: 0.11, color: "#eab25f" },
    { from: 0.11, to: 0.25, color: "#cf7543" },
    { from: 0.25, to: 0.52, color: "#368c86" },
    { from: 0.52, to: 0.77, color: "#236a71" },
    { from: 0.77, to: 1, color: "#a05d4f" },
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

  const deck = paintedPolygon([
    ...stations.map(({ x, width }) => new THREE.Vector2(x, width)),
    ...stations.slice().reverse().map(({ x, width }) => new THREE.Vector2(x, -width)),
  ], paint("#cba46b"));
  deck.rotation.x = Math.PI / 2;
  deck.position.y = 0.46;
  boat.add(deck);
  box(boat, paint("#527f77"), [0.07, 0.53, 0.94], [-2.76, 0.24, 0]);
  box(boat, paint("#fcdda3"), [1.69, 0.86, 1.34], [-1.24, 0.92, 0]);
  box(boat, paint("#277d80"), [1.94, 0.12, 1.49], [-1.25, 1.4, 0]);
  box(boat, paint("#70aaa0"), [1.87, 0.045, 1.44], [-1.25, 1.48, 0]);
  const railPaint = paint("#f4c47e");
  const linePaint = paint("#615847");
  const fenderShape = new THREE.TorusGeometry(0.135, 0.043, 7, 15);
  for (const side of [-1, 1]) {
    rigging(boat, stations.map(({ x, width, rail }) => new THREE.Vector3(x, rail, width * side)),
      0.035, railPaint);
    for (const x of [-2.07, -0.83, 0.42]) {
      const z = side * (1 - Math.abs(x + 0.65) * 0.075);
      const fender = new THREE.Mesh(fenderShape, paint("#3c4a43"));
      fender.position.set(x, 0.37, z);
      fender.rotation.z = x * 0.12;
      boat.add(fender);
      rigging(boat, [new THREE.Vector3(x - 0.025, 0.55, z - side * 0.051),
        new THREE.Vector3(x + 0.025, 0.48, z + side * 0.014)], 0.014, linePaint);
    }
  }
  for (let window = 0; window < 3; window++) {
    for (const side of [-1, 1]) {
      box(boat, paint("#315b68"), [0.37, 0.32, 0.025], [-1.74 + window * 0.5, 1.09, side * 0.678]);
      box(boat, paint("#699c9d"), [0.31, 0.045, 0.029], [-1.74 + window * 0.5, 1.21, side * 0.681]);
    }
  }
  box(boat, paint("#315b68"), [0.024, 0.34, 0.89], [-0.386, 1.09, 0]);
  box(boat, paint("#c8a374"), [0.052, 2.49, 0.058], [0.53, 1.69, -0.27]).rotation.z = -0.08;
  box(boat, paint("#7d7672"), [0.052, 1.31, 0.052], [-1.71, 1.57, -0.25]).rotation.z = -0.1;
  box(boat, paint("#ab784c"), [0.65, 0.24, 0.50], [0.70, 0.61, 0.29]);
  box(boat, paint("#cf934d"), [0.42, 0.17, 0.42], [1.39, 0.58, 0.1]);
  rigging(boat, [new THREE.Vector3(0.61, 2.72, -0.26), new THREE.Vector3(1.35, 1.44, -0.19),
    new THREE.Vector3(2.53, 0.81, -0.14)], 0.015, linePaint);
  rigging(boat, [new THREE.Vector3(0.57, 2.61, -0.26), new THREE.Vector3(-0.49, 1.9, -0.27),
    new THREE.Vector3(-1.61, 1.99, -0.25)], 0.014, linePaint);
  const flag = paintedPolygon(
    [[0, 0], [0.36, -0.048], [0.77, 0.019], [0.81, 0.39], [0.39, 0.33], [0, 0.38]]
      .map(([x, y]) => new THREE.Vector2(x, y)), paint("#c9453b"),
  );
  flag.position.set(0.63, 2.49, -0.26);
  boat.add(flag);
  const star = paintedPolygon(Array.from({ length: 10 }, (_, i) => {
    const angle = Math.PI / 2 + i * Math.PI / 5;
    const radius = i % 2 === 0 ? 0.103 : 0.042;
    return new THREE.Vector2(0.38 + Math.cos(angle) * radius, 0.17 + Math.sin(angle) * radius);
  }), paint("#ffdc72"));
  star.position.z = 0.009;
  flag.add(star);
  return { boat, flag };
}

export function makeTuna(paint: Paint, species: "yellowfin" | "bluefin") {
  const fish = new THREE.Group();
  const yellowfin = species === "yellowfin";
  const bulk = yellowfin ? 1 : 1.17;
  // Sections run from the narrow tail wrist through the shoulders to the snout.
  const profile = new THREE.CatmullRomCurve3([
    new THREE.Vector3(-0.87, 0.025, 0.032),
    new THREE.Vector3(-0.68, 0.060, 0.069),
    new THREE.Vector3(-0.38, 0.148, 0.123),
    new THREE.Vector3(-0.04, 0.227, 0.18),
    new THREE.Vector3(0.28, 0.241, 0.193),
    new THREE.Vector3(0.53, 0.198, 0.153),
    new THREE.Vector3(0.71, 0.124, 0.095),
    new THREE.Vector3(0.82, 0.071, 0.057),
    new THREE.Vector3(0.88, 0.028, 0.029),
    new THREE.Vector3(0.89, 0.003, 0.004),
  ]);
  const silver = new THREE.Color("#eff6ed");
  const flank = new THREE.Color(yellowfin ? "#91b4ac" : "#7c9fb4");
  const back = new THREE.Color(yellowfin ? "#244755" : "#132c51");
  const gold = new THREE.Color("#b6ac63");
  const pigment = new THREE.Color();
  const sections = 32;
  const sides = 20;
  const positions: number[] = [];
  const colors: number[] = [];
  const indices: number[] = [];
  const body = new THREE.BufferGeometry();
  for (let section = 0; section <= sections; section++) {
    const { x, y: height, z: width } = profile.getPoint(section / sections);
    for (let side = 0; side < sides; side++) {
      const angle = side * Math.PI * 2 / sides;
      const vertical = Math.cos(angle);
      positions.push(x, vertical * height * bulk, Math.sin(angle) * width * bulk);
      pigment.copy(silver).lerp(flank, THREE.MathUtils.smoothstep(vertical, -0.60, 0.04));
      pigment.lerp(back, THREE.MathUtils.smoothstep(vertical, 0.03, 0.68));
      if (yellowfin) pigment.lerp(gold, Math.max(0, 1 - Math.abs(vertical - 0.02) * 4) * 0.53);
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

  const fin = (coordinates: number[][], color: string) => {
    const geometry = new THREE.ExtrudeGeometry(
      new THREE.Shape(coordinates.map(([x, y]) => new THREE.Vector2(x, y))),
      { depth: 0.012, bevelEnabled: true, bevelSize: 0.006, bevelThickness: 0.004, bevelSegments: 1, steps: 1 },
    );
    geometry.translate(0, 0, -0.006);
    return new THREE.Mesh(geometry, paint(color));
  };
  fish.add(fin([[0.34, 0.21], [0.22, 0.38 * bulk], [0.13, 0.32], [-0.17, 0.15]], "#304a60"));
  const brightFin = yellowfin ? "#e5c44d" : "#727e83";
  const finHeight = yellowfin ? 0.44 : 0.31;
  fish.add(fin([[-0.17, 0.19], [-0.41, finHeight], [-0.34, 0.23], [-0.49, 0.11]], brightFin));
  fish.add(fin([[-0.19, -0.17], [-0.44, -finHeight * 0.89], [-0.38, -0.19], [-0.52, -0.09]], brightFin));
  for (const side of [-1, 1]) {
    const pectoral = fin([[0.26, -0.035], [yellowfin ? -0.38 : -0.19, -0.14],
      [-0.10, -0.16], [0.24, -0.09]], "#688e95");
    pectoral.position.z = side * 0.144 * bulk;
    pectoral.rotation.y = side * -0.27;
    fish.add(pectoral);
  }
  const finlets = [];
  for (let i = 0; i < 5; i++) {
    const x = -0.45 - i * 0.068;
    const height = 0.119 - i * 0.017;
    for (const side of [-1, 1]) {
      const points = [[x, side * height], [x - 0.037, side * (height + 0.055 - i * 0.005)],
        [x - 0.052, side * (height - 0.018)]];
      finlets.push(new THREE.ShapeGeometry(new THREE.Shape(points.map(([u, v]) => new THREE.Vector2(u, v)))));
    }
  }
  const finletGeometry = mergeGeometries(finlets);
  finlets.forEach((geometry) => geometry.dispose());
  fish.add(new THREE.Mesh(finletGeometry, paint(yellowfin ? "#f4d357" : "#c6aa59")));

  const eyeShape = new THREE.SphereGeometry(1, 12, 8);
  for (const side of [-1, 1]) {
    const iris = new THREE.Mesh(eyeShape, paint("#c3cabb"));
    iris.scale.set(0.044, 0.037, 0.018);
    iris.position.set(0.657, 0.066, side * 0.109 * bulk);
    fish.add(iris);
    const eye = new THREE.Mesh(eyeShape, paint("#121b26"));
    eye.scale.set(0.024, 0.027, 0.012);
    eye.position.set(0.663, 0.066, side * (0.109 * bulk + 0.014));
    fish.add(eye);
    const gillCurve = new THREE.CatmullRomCurve3([
      new THREE.Vector3(0.505, 0.16 * bulk, side * 0.101 * bulk),
      new THREE.Vector3(0.465, 0.063 * bulk, side * 0.167 * bulk),
      new THREE.Vector3(0.440, -0.032 * bulk, side * 0.169 * bulk),
      new THREE.Vector3(0.469, -0.133 * bulk, side * 0.132 * bulk),
    ]);
    fish.add(new THREE.Mesh(new THREE.TubeGeometry(gillCurve, 10, 0.007, 5, false), paint("#496674")));
    const jaw = new THREE.CatmullRomCurve3([
      new THREE.Vector3(0.746, -0.034, side * 0.078 * bulk),
      new THREE.Vector3(0.81, -0.028, side * 0.065 * bulk),
      new THREE.Vector3(0.879, -0.010, side * 0.036 * bulk),
    ]);
    fish.add(new THREE.Mesh(new THREE.TubeGeometry(jaw, 7, 0.004, 4, false), paint("#52717c")));
  }
  const tail = new THREE.Group();
  tail.position.x = -0.86;
  tail.add(fin([
    [0.042, 0.036], [-0.14, 0.19], [-0.33, 0.33 * bulk], [-0.247, 0.13],
    [-0.139, 0], [-0.24, -0.128], [-0.32, -0.31 * bulk], [-0.13, -0.171], [0.042, -0.033],
  ], yellowfin ? "#a29d59" : "#415978"));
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
