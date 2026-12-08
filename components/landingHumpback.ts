import * as THREE from "three";
import { mergeGeometries } from "three/addons/utils/BufferGeometryUtils.js";

type Section = [x: number, centerY: number, height: number, width: number];

// The blunt rostrum, deep shoulder, small dorsal hump, and narrow tail stock
// give the humpback its profile even when it passes through dark water.
const sections: Section[] = [
  [-5.12, -0.13, 0.12, 0.19], [-4.55, -0.12, 0.18, 0.26],
  [-3.71, -0.08, 0.31, 0.35], [-2.92, 0.01, 0.54, 0.54],
  [-2.07, 0.04, 0.79, 0.79], [-1.1, 0.02, 1.04, 1.00],
  [-0.11, -0.02, 1.18, 1.13], [0.94, -0.03, 1.12, 1.11],
  [1.87, 0.02, 0.89, 0.91], [2.56, 0.12, 0.64, 0.71],
  [3.17, 0.09, 0.40, 0.49], [3.57, 0.03, 0.22, 0.32],
  [3.77, 0.02, 0.02, 0.03],
];
const back = new THREE.Color("#405e78");
const flank = new THREE.Color("#6a899e");
const belly = new THREE.Color("#bed5d4");
const pleat = new THREE.Color("#718f9d");

function sampleSection(x: number) {
  const index = sections.findIndex((section, i) => i > 0 && x <= section[0] + 0.000001) - 1;
  const a = sections[Math.max(index - 1, 0)];
  const b = sections[index];
  const c = sections[index + 1];
  const d = sections[Math.min(index + 2, sections.length - 1)];
  const t = (x - b[0]) / (c[0] - b[0]);
  const interpolate = (axis: 1 | 2 | 3) => {
    const v = b[axis];
    const delta = c[axis] - v;
    const m1 = (c[axis] - a[axis]) / (c[0] - a[0]) * (c[0] - b[0]);
    const m2 = (d[axis] - v) / (d[0] - b[0]) * (c[0] - b[0]);
    return v + t * (m1 + t * (3 * delta - 2 * m1 - m2 + t * (m1 + m2 - 2 * delta)));
  };
  return [interpolate(1), interpolate(2), interpolate(3)];
}

function skinPoint(x: number, angle: number, lift = 0) {
  const [center, height, width] = sampleSection(x);
  const underside = Math.cos(angle);
  const throat = THREE.MathUtils.smoothstep(x, -0.65, 1.9)
    * (1 - THREE.MathUtils.smoothstep(x, 2.8, 3.55));
  const folds = Math.cos(angle * 32) * 0.026 * throat * THREE.MathUtils.smoothstep(-underside, 0.46, 0.95);
  return new THREE.Vector3(x, center + (height + lift + folds) * underside,
    (width + lift + folds) * Math.sin(angle));
}

function loft(
  lengthSegments: number,
  ringSegments: number,
  vertex: (u: number, angle: number) => { point: THREE.Vector3; color: THREE.Color },
  reverse = false,
) {
  const positions: number[] = [];
  const colors: number[] = [];
  const indices: number[] = [];
  for (let i = 0; i <= lengthSegments; i++) {
    for (let j = 0; j < ringSegments; j++) {
      const { point, color } = vertex(i / lengthSegments, j / ringSegments * Math.PI * 2);
      positions.push(point.x, point.y, point.z);
      colors.push(color.r, color.g, color.b);
      if (i === lengthSegments) continue;
      const a = i * ringSegments + j;
      const b = i * ringSegments + (j + 1) % ringSegments;
      const c = a + ringSegments;
      const d = b + ringSegments;
      indices.push(...(reverse ? [a, c, b, b, c, d] : [a, b, c, b, d, c]));
    }
  }
  const geometry = new THREE.BufferGeometry();
  geometry.setAttribute("position", new THREE.Float32BufferAttribute(positions, 3));
  geometry.setAttribute("color", new THREE.Float32BufferAttribute(colors, 3));
  geometry.setIndex(indices);
  geometry.computeVertexNormals();
  return geometry;
}

function tinted(geometry: THREE.BufferGeometry, color: string) {
  const shade = new THREE.Color(color);
  const rgb = new Float32Array(geometry.getAttribute("position").count * 3);
  for (let i = 0; i < rgb.length; i += 3) shade.toArray(rgb, i);
  geometry.setAttribute("color", new THREE.BufferAttribute(rgb, 3));
  geometry.deleteAttribute("uv");
  return geometry;
}

export function makeHumpback(material: THREE.Material) {
  const parts = [loft(100, 120, (u, angle) => {
    const x = THREE.MathUtils.lerp(sections[0][0], sections[sections.length - 1][0], u);
    const side = Math.cos(angle);
    const speckle = Math.sin(x * 10.4 + angle * 13) * Math.sin(x * 6.3 - angle * 17.3);
    const edge = -side + 0.057 * Math.sin(x * 6 + angle * 5) + speckle * 0.06;
    const color = back.clone().lerp(flank, 1 - THREE.MathUtils.smoothstep(side, -0.23, 0.85))
      .lerp(belly, THREE.MathUtils.smoothstep(edge, 0.29, 0.66));
    const grooves = Math.max(0, -Math.cos(angle * 32)) * THREE.MathUtils.smoothstep(edge, 0.56, 0.95)
      * THREE.MathUtils.smoothstep(x, -0.6, 0.65) * (1 - THREE.MathUtils.smoothstep(x, 2.66, 3.51));
    color.lerp(pleat, grooves * 0.72).multiplyScalar(1 + speckle * 0.055);
    return { point: skinPoint(x, angle), color };
  })];

  for (const side of [-1, 1]) {
    parts.push(loft(28, 20, (u, angle) => {
      const thickness = Math.sin(Math.PI * u) ** 0.65;
      const chord = (0.39 + thickness * 0.28) * (1 - u ** 2) + 0.01;
      const scallop = 1 + Math.sin(u * 43) * 0.071 * thickness * Math.max(0, Math.cos(angle));
      const color = back.clone().lerp(belly,
        THREE.MathUtils.smoothstep(-Math.sin(angle) + u * 0.3, -0.55, 0.36));
      return { point: new THREE.Vector3(1.07 - u * 2.14 + Math.cos(angle) * chord * scallop,
        -0.54 - u * 1.07 + Math.sin(angle) * (0.114 * (1 - u) + 0.008),
        side * (0.78 + u * 2.48)), color };
    }, side < 0));

    parts.push(loft(28, 22, (u, angle) => {
      const chord = (0.55 + 0.35 * Math.sin(Math.PI * u)) * (1 - u ** 3) + 0.015;
      const color = back.clone().lerp(belly,
        THREE.MathUtils.smoothstep(-Math.sin(angle) + Math.sin(u * 31) * 0.17, 0.25, 0.86));
      return { point: new THREE.Vector3(-5.0 - 0.96 * u ** 2 + Math.cos(angle) * chord,
        -0.14 + 0.18 * u ** 2 + Math.sin(angle) * (0.11 * (1 - u) + 0.007),
        side * u * 2.22), color };
    }, side < 0));

    const mouth = Array.from({ length: 17 }, (_, i) => {
      const u = i / 16;
      return skinPoint(1.76 + u * 1.94, side * (1.94 - 0.37 * u + 0.11 * Math.sin(u * Math.PI)), 0.014);
    });
    parts.push(tinted(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(mouth), 24, 0.021, 6, false), "#283f51"));
    const eye = skinPoint(1.86, side * 1.37);
    parts.push(tinted(new THREE.SphereGeometry(1, 14, 10)
      .scale(0.105, 0.079, 0.046).translate(eye.x, eye.y, eye.z), "#283b4c"));
    parts.push(tinted(new THREE.SphereGeometry(1, 12, 8)
      .scale(0.067, 0.052, 0.025).translate(eye.x + 0.011, eye.y, eye.z + side * 0.036), "#0d1c29"));
    parts.push(tinted(new THREE.SphereGeometry(0.016, 8, 6)
      .translate(eye.x + 0.032, eye.y + 0.023, eye.z + side * 0.057), "#d8e8df"));

    for (let i = 0; i < 5; i++) {
      const knob = skinPoint(2.28 + i * 0.255, side * (0.74 - i * 0.093), 0.009);
      parts.push(tinted(new THREE.SphereGeometry(1, 10, 7)
        .scale(0.114 - i * 0.009, 0.043, 0.071 - i * 0.005).translate(knob.x, knob.y, knob.z), "#627f94"));
    }
  }

  parts.push(loft(16, 14, (u, angle) => {
    const taper = (1 - u) ** 0.76 + 0.012;
    return { point: new THREE.Vector3(-2.2 - 0.49 * u + Math.cos(angle) * 0.71 * taper,
      0.66 + u * 0.56, Math.sin(angle) * 0.17 * taper), color: back };
  }, true));
  const geometry = mergeGeometries(parts);
  const clearanceBounds = parts.map((part) => {
    part.computeBoundingBox();
    const bounds = part.boundingBox!;
    // Include the maximum vertical displacement from the swimming shader.
    const tail = THREE.MathUtils.clamp((-bounds.min.x - 0.72) / 4.5, 0, 1);
    const span = THREE.MathUtils.smoothstep(Math.max(-bounds.min.z, bounds.max.z), 1.03, 3.26)
      * THREE.MathUtils.smoothstep(bounds.max.x, -2.8, -2.0);
    const stroke = tail ** 2 * 0.82 + span * 0.68;
    bounds.min.y -= stroke;
    bounds.max.y += stroke;
    part.dispose();
    return bounds;
  });
  return { whale: new THREE.Mesh(geometry, material), clearanceBounds };
}
