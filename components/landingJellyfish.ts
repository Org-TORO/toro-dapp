import * as THREE from "three";
import { mergeGeometries } from "three/addons/utils/BufferGeometryUtils.js";

const bellAngle = 1.77;
const bellPoint = (angle: number, down: number) => {
  const theta = bellAngle * down;
  const edge = down ** 4;
  const scallop = Math.cos(angle * 8);
  const radius = Math.sin(theta) * 0.69 * (1 - 0.10 * edge + 0.021 * edge * scallop);
  return new THREE.Vector3(Math.cos(angle) * radius,
    Math.cos(theta) * 0.55 + 0.027 * edge * scallop, Math.sin(angle) * radius);
};

const jellyVertex = `
  uniform float time;
  uniform float phase;
  varying vec3 surfaceNormal;
  varying vec3 eyeDirection;
  varying vec2 surfaceUV;
  void main() {
    vec3 p = position;
    #ifdef TRAILING_ARMS
      float reach = uv.x * uv.x;
      p.x += sin(time * 1.3 + phase - uv.x * 5.1 + position.z * 4.1) * 0.22 * reach;
      p.z += cos(time * 0.94 + phase - uv.x * 4.4 + position.x * 3.3) * 0.16 * reach;
    #endif
    vec4 viewPoint = modelViewMatrix * vec4(p, 1.0);
    surfaceUV = uv;
    surfaceNormal = normalize(normalMatrix * normal);
    eyeDirection = -viewPoint.xyz;
    gl_Position = projectionMatrix * viewPoint;
  }
`;

const jellyFragment = `
  uniform float nightPhase;
  varying vec3 surfaceNormal;
  varying vec3 eyeDirection;
  varying vec2 surfaceUV;
  void main() {
    vec3 n = normalize(surfaceNormal);
    float facing = abs(dot(n, normalize(eyeDirection)));
    float edgeLight = pow(clamp(1.0 - facing, 0.0, 1.0), 2.2);
    #ifdef TRAILING_ARMS
      float tail = 1.0 - smoothstep(0.60, 1.0, surfaceUV.x);
      vec3 pigment = mix(vec3(0.19, 0.54, 0.60), vec3(0.52, 0.92, 0.94), edgeLight);
      float opacity = tail * (0.34 + edgeLight * 0.25);
    #else
      float rim = 1.0 - smoothstep(0.03, 0.28, surfaceUV.y);
      vec3 pigment = mix(vec3(0.22, 0.56, 0.62), vec3(0.62, 0.96, 0.98), edgeLight * 0.72 + rim * 0.28);
      float opacity = 0.29 + edgeLight * 0.38 + rim * 0.12;
    #endif
    float night = smoothstep(0.24, 0.82, nightPhase);
    float blueFire = 0.24 + 0.73 * edgeLight;
    #ifdef TRAILING_ARMS
      blueFire *= 0.54 + tail * 0.46;
    #else
      blueFire = max(blueFire, rim * 0.86);
    #endif
    pigment = mix(pigment, mix(vec3(0.045, 0.29, 0.48), vec3(0.43, 0.94, 1.0), blueFire), night);
    opacity = min(1.0, opacity + night * blueFire * 0.31);
    gl_FragColor = vec4(pigment, opacity);
    #include <colorspace_fragment>
  }
`;

const glowVertex = `
  varying vec2 glowUV;
  void main() {
    glowUV = uv;
    // Keep the halo facing the camera and scaled with the jellyfish.
    vec4 center = modelViewMatrix * vec4(0.0, 0.0, 0.0, 1.0);
    center.xy += position.xy * vec2(length(modelMatrix[0].xyz), length(modelMatrix[1].xyz));
    gl_Position = projectionMatrix * center;
  }
`;

const glowFragment = `
  uniform float time;
  uniform float phase;
  uniform float nightPhase;
  varying vec2 glowUV;
  void main() {
    vec2 bell = (glowUV - vec2(0.5, 0.66)) * vec2(4.5, 5.8);
    vec2 arms = (glowUV - vec2(0.5, 0.42)) * vec2(7.0, 4.6);
    float glow = 0.24 * exp(-dot(bell, bell)) + 0.065 * exp(-dot(arms, arms));
    vec2 edge = min(glowUV, 1.0 - glowUV);
    glow *= smoothstep(0.0, 0.20, min(edge.x, edge.y));
    glow *= 0.90 + 0.10 * sin(time * 1.45 + phase);
    float night = smoothstep(0.24, 0.82, nightPhase);
    vec3 tint = mix(vec3(0.035, 0.53, 0.64), vec3(0.025, 0.56, 1.0), night);
    gl_FragColor = vec4(tint, glow * (1.0 + night * 1.63));
    #include <colorspace_fragment>
  }
`;

function joinTubes(tubes: THREE.TubeGeometry[]) {
  const geometry = mergeGeometries(tubes);
  tubes.forEach((tube) => tube.dispose());
  return geometry;
}

function taperedArm(points: THREE.Vector3[], radius: number) {
  const curve = new THREE.CatmullRomCurve3(points);
  const segments = 32;
  const sides = 6;
  const tube = new THREE.TubeGeometry(curve, segments, radius, sides, false);
  const position = tube.getAttribute("position");
  const vertex = new THREE.Vector3();
  for (let i = 0; i <= segments; i++) {
    const along = i / segments;
    const center = curve.getPointAt(along);
    const taper = 0.12 + 0.88 * (1 - along ** 1.6);
    for (let j = 0; j <= sides; j++) {
      const index = i * (sides + 1) + j;
      vertex.fromBufferAttribute(position, index).lerp(center, 1 - taper);
      position.setXYZ(index, vertex.x, vertex.y, vertex.z);
    }
  }
  return tube;
}

export function makeJellyfish(time: { value: number }, nightPhase: { value: number }, index: number) {
  const jelly = new THREE.Group();
  const bell = new THREE.Group();
  const arms = new THREE.Group();
  const uniforms = { time, nightPhase, phase: { value: index * 1.37 } };
  const glow = new THREE.Mesh(new THREE.PlaneGeometry(2.9, 3.3), new THREE.ShaderMaterial({
    uniforms, vertexShader: glowVertex, fragmentShader: glowFragment,
    blending: THREE.AdditiveBlending, transparent: true, depthWrite: false,
  }));
  glow.position.set(0, -0.28, -0.18);
  const membrane = new THREE.ShaderMaterial({
    uniforms, vertexShader: jellyVertex, fragmentShader: jellyFragment,
    side: THREE.DoubleSide, transparent: true, depthWrite: false, forceSinglePass: true,
  });
  const shell = new THREE.SphereGeometry(1, 44, 20, 0, Math.PI * 2, 0, bellAngle);
  const position = shell.getAttribute("position");
  const direction = new THREE.Vector3();
  for (let i = 0; i < position.count; i++) {
    direction.fromBufferAttribute(position, i);
    const point = bellPoint(Math.atan2(direction.z, direction.x),
      Math.acos(THREE.MathUtils.clamp(direction.y, -1, 1)) / bellAngle);
    position.setXYZ(i, point.x, point.y, point.z);
  }
  shell.computeVertexNormals();
  bell.add(new THREE.Mesh(shell, membrane));

  const threads = Array.from({ length: 8 }, (_, i) => {
    const angle = i * Math.PI / 4;
    const start = bellPoint(angle, 0.93);
    const length = 0.98 + (i % 4) * 0.19;
    const path = Array.from({ length: 9 }, (_, j) => {
      const down = j / 8;
      const outward = down * (0.06 + (i % 3) * 0.023);
      return new THREE.Vector3(start.x + outward * Math.cos(angle) + down * Math.sin(down * 6 + i) * 0.12,
        start.y - down * length, start.z + outward * Math.sin(angle));
    });
    return taperedArm(path, 0.012 + (i % 3) * 0.002);
  });
  for (let i = 0; i < 2; i++) {
    const angle = i * Math.PI;
    const path = Array.from({ length: 13 }, (_, j) => {
      const down = j / 12;
      const spiral = angle + down * 4.8;
      const radius = 0.11 + down * 0.115 + Math.sin(down * 24) * 0.035;
      return new THREE.Vector3(Math.cos(spiral) * radius, 0.07 - down * (1.12 + i * 0.13),
        Math.sin(spiral) * radius);
    });
    threads.push(taperedArm(path, 0.035));
  }
  const trailingMaterial = new THREE.ShaderMaterial({
    uniforms, defines: { TRAILING_ARMS: 1 }, vertexShader: jellyVertex, fragmentShader: jellyFragment,
    transparent: true, depthWrite: false,
  });
  arms.add(new THREE.Mesh(joinTubes(threads), trailingMaterial));
  jelly.add(glow, bell, arms);
  return { jelly, bell, arms };
}
