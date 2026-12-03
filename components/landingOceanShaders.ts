const waveTerms = [
  { amplitude: 0.033, x: 0.74, z: 0.56, speed: -0.86 },
  { amplitude: 0.016, x: -1.52, z: 1.08, speed: -1.25 },
  { amplitude: 0.008, x: 2.8, z: 2.1, speed: 1.7 },
];
const swell = { amplitude: 0.24, x: 0.09, z: -0.43, speed: -0.63, offset: 0.82, power: 8 };
const waveCeiling = waveTerms.reduce((height, wave) => height + wave.amplitude, swell.amplitude) + 0.025;
export const waterlineDistance = 1.3;

export function passingSwell(x: number, z: number, time: number) {
  const phase = x * swell.x + z * swell.z + time * swell.speed + swell.offset;
  return Math.max(0, Math.cos(phase)) ** swell.power;
}

export function waveHeight(x: number, z: number, time: number) {
  return waveTerms.reduce((height, wave) => height
    + wave.amplitude * Math.sin(x * wave.x + z * wave.z + time * wave.speed),
  swell.amplitude * passingSwell(x, z, time));
}

const waveHeightGLSL = `
  float swellPhase(vec2 p, float t) {
    return dot(p, vec2(${swell.x}, ${swell.z})) + t * (${swell.speed}) + ${swell.offset};
  }

  float passingSwell(vec2 p, float t) {
    return pow(max(0.0, cos(swellPhase(p, t))), ${swell.power.toFixed(1)});
  }

  float waveHeight(vec2 p, float t) {
    return ${swell.amplitude} * passingSwell(p, t)
      + ${waveTerms.map(({ amplitude, x, z, speed }) =>
      `${amplitude} * sin(dot(p, vec2(${x}, ${z})) + t * (${speed}))`).join("\n      + ")};
  }
`;

const waveSlopeGLSL = `
  vec2 waveSlope(vec2 p, float t) {
    float phase = swellPhase(p, t);
    float swellSlope = -${swell.amplitude} * ${swell.power.toFixed(1)} * sin(phase)
      * pow(max(0.0, cos(phase)), ${(swell.power - 1).toFixed(1)});
    return vec2(${swell.x}, ${swell.z}) * swellSlope
      + ${waveTerms.map(({ amplitude, x, z, speed }) =>
      `${amplitude} * vec2(${x}, ${z}) * cos(dot(p, vec2(${x}, ${z})) + t * (${speed}))`).join("\n      + ")};
  }
`;

const brushGLSL = `
  float pigmentAt(vec2 cell) {
    vec3 p = fract(vec3(cell.xyx) * 0.1031);
    p += dot(p, p.yzx + 33.33);
    return fract((p.x + p.y) * p.z);
  }

  // Sample elongated, overlapping pigment patches in the surface's own space.
  float dryBrush(vec2 point) {
    vec2 cell = floor(point);
    vec2 blend = smoothstep(vec2(0.08), vec2(0.92), fract(point));
    return mix(
      mix(pigmentAt(cell), pigmentAt(cell + vec2(1.0, 0.0)), blend.x),
      mix(pigmentAt(cell + vec2(0.0, 1.0)), pigmentAt(cell + vec2(1.0, 1.0)), blend.x),
      blend.y
    );
  }
`;

const paintedLightGLSL = `
  vec3 directionToSun() {
    return normalize(vec3(0.40, 0.84, -0.38));
  }

  float skyDrift(float t) {
    return -sin(t * 0.2) * 0.08;
  }

  vec3 waterPaintPoint(vec3 eye, vec3 ray) {
    return eye + ray * (22.0 / max(0.35, -ray.z));
  }

  vec2 waterPaintUV(vec3 point, vec3 ray, float t) {
    return vec2(0.58 + point.x * 0.033 + sin(t * 0.38 + ray.y * 3.0) * 0.024,
      0.74 + point.y * 0.035);
  }

  float artworkCoverage(vec2 uv) {
    vec2 distanceToEdge = min(uv, 1.0 - uv);
    return smoothstep(0.015, 0.075, min(distanceToEdge.x, distanceToEdge.y));
  }
`;

export const oceanVertex = `
  varying vec2 clipPosition;
  void main() {
    clipPosition = position.xy;
    gl_Position = vec4(position.xy, 0.9999, 1.0);
  }
`;

export const oceanFragment = `
  uniform sampler2D skyPaint;
  uniform sampler2D waterPaint;
  uniform sampler2D depthPaint;
  uniform mat4 viewToWorld;
  uniform mat4 worldToBoat;
  uniform vec2 lens;
  uniform float time;
  varying vec2 clipPosition;
  ${waveHeightGLSL}
  ${waveSlopeGLSL}
  ${brushGLSL}
  ${paintedLightGLSL}

  vec3 sky(vec3 ray) {
    vec3 mint = vec3(0.81, 0.95, 0.87);
    float x = atan(ray.x, -ray.z);
    float y = atan(ray.y, length(ray.xz));
    vec2 uv = vec2(0.58 + x * 0.51 + skyDrift(time), 0.31 + y * 1.42);
    vec3 clouds = texture2D(skyPaint, clamp(uv, 0.015, 0.985)).rgb;
    vec3 highClouds = texture2D(skyPaint, clamp(uv + vec2(sin(time * 0.36) * 0.11, 0.25), 0.015, 0.985)).rgb;
    clouds = mix(clouds, highClouds, 0.13 * smoothstep(0.12, 0.48, y));
    float clearing = 1.0 - smoothstep(-0.9, 0.5, clipPosition.x);
    return mix(clouds, mint, clearing * 0.38 + (1.0 - smoothstep(-0.15, 0.17, y)) * 0.14);
  }

  void main() {
    vec3 eye = viewToWorld[3].xyz;
    vec3 ray = normalize(mat3(viewToWorld) * vec3(clipPosition * lens, -1.0));
    float distanceOnRay = ${waterlineDistance};
    vec3 p = eye + ray * distanceOnRay;
    float nearSurface = p.y - waveHeight(p.xz, time);
    bool submerged = nearSurface < 0.0;
    float hit = -1.0;

    // Walk the ray through the same wave field that lifts the fishing boat.
    // A denser interval around the lens preserves close crests at the waterline.
    for (int i = 0; i < 34; ++i) {
      float stepSize = distanceOnRay * 0.25 + 0.18;
      if (distanceOnRay < 15.0) stepSize = min(stepSize, 0.75);
      float nextDistance = distanceOnRay + stepSize;
      vec3 nextPoint = eye + ray * nextDistance;
      float nextSide = nextPoint.y - waveHeight(nextPoint.xz, time);
      if ((nextSide < 0.0) != submerged) {
        float entry = distanceOnRay;
        float exitDistance = nextDistance;
        for (int refinement = 0; refinement < 4; ++refinement) {
          float mid = (entry + exitDistance) * 0.5;
          vec3 midpoint = eye + ray * mid;
          bool midSubmerged = midpoint.y < waveHeight(midpoint.xz, time);
          if (midSubmerged == submerged) entry = mid;
          else exitDistance = mid;
        }
        hit = (entry + exitDistance) * 0.5;
        break;
      }
      distanceOnRay = nextDistance;
      if (abs(nextPoint.y) > ${waveCeiling.toFixed(3)} && nextPoint.y * ray.y > 0.0) break;
    }

    vec3 color;
    if (submerged) {
      float depth = smoothstep(0.0, 21.0, -eye.y);
      vec3 farWater = waterPaintPoint(eye, ray);
      vec2 shallowUV = waterPaintUV(farWater, ray, time);
      vec3 paintedWater = texture2D(waterPaint, clamp(shallowUV, 0.015, 0.985)).rgb;
      vec2 depthUV = vec2(0.52 + farWater.x * 0.024, 0.93 + farWater.y * 0.021);
      vec3 darkPaint = texture2D(depthPaint, clamp(depthUV, 0.015, 0.985)).rgb;
      vec3 deep = mix(vec3(0.023, 0.054, 0.102), darkPaint, 0.25 * artworkCoverage(depthUV));
      vec3 shallow = vec3(0.05, 0.55, 0.59);
      color = mix(deep, mix(shallow, paintedWater, 0.87 * artworkCoverage(shallowUV)), (1.0 - depth * 0.97)
        * smoothstep(-0.68, 0.37, ray.y));
      if (ray.y < -0.025 && eye.y < -21.0) {
        float floorDistance = (-41.0 - eye.y) / ray.y;
        vec2 floorPoint = (eye + ray * floorDistance).xz;
        float sediment = dryBrush(floorPoint * vec2(0.11, 0.46));
        float relief = dryBrush(floorPoint * vec2(0.38, 1.4));
        vec3 seabed = mix(vec3(0.031, 0.065, 0.11), vec3(0.083, 0.15, 0.19),
          smoothstep(0.25, 0.85, sediment * 0.78 + relief * 0.22));
        color = mix(color, seabed, (1.0 - smoothstep(8.0, 46.0, floorDistance)) * 0.94);
      }
    } else {
      color = sky(ray);
    }

    if (hit > 0.0) {
      vec3 surface = eye + ray * hit;
      float h = waveHeight(surface.xz, time);
      vec2 slope = waveSlope(surface.xz, time);
      float nearby = 1.0 - smoothstep(9.0, 28.0, hit);
      // Wind ripples travel over the swell and taper out toward the horizon.
      vec2 rippleA = vec2(5.6, 8.1);
      vec2 rippleB = vec2(-8.2, 4.3);
      float phaseA = dot(surface.xz, rippleA) - time * 2.1 + h * 2.6;
      float phaseB = dot(surface.xz, rippleB) - time * 1.5;
      vec2 rippleSlope = 0.003 * rippleA * cos(phaseA) + 0.002 * rippleB * cos(phaseB);
      vec3 normal = normalize(vec3(-slope.x, 1.0, -slope.y));
      vec3 rippleNormal = normalize(vec3(-slope.x - rippleSlope.x * nearby, 1.0,
        -slope.y - rippleSlope.y * nearby));
      float facing = abs(dot(ray, normal));
      float reflection = pow(clamp(1.0 - abs(dot(ray, rippleNormal)), 0.0, 1.0), 4.0);
      vec2 strokeSpace = vec2(surface.x * 0.65 + surface.z * 0.98, surface.z - surface.x * 0.47);
      strokeSpace.y += h * 1.2 - time * 0.16;
      float wash = dryBrush(strokeSpace * vec2(1.15, 6.3));
      float bristles = mix(0.5, dryBrush(strokeSpace * vec2(4.0, 27.0)), nearby);
      float swellStrength = passingSwell(surface.xz, time);
      float crestBand = smoothstep(0.18, 0.84, swellStrength);
      float crestEdge = smoothstep(0.79, 0.99, swellStrength);
      float foam = crestEdge * (0.20 + 0.28 * wash) * nearby;
      vec3 hullSpace = (worldToBoat * vec4(surface, 1.0)).xyz;
      float hullEdge = length(vec2(hullSpace.x / 2.68, hullSpace.z / 0.88));
      float hullFoam = smoothstep(0.86, 1.01, hullEdge) * (1.0 - smoothstep(1.03, 1.35, hullEdge));
      float churn = dryBrush(vec2(hullSpace.x * 2.8 - time * 0.8, hullSpace.z * 7.0));
      float washAtHull = smoothstep(0.16, 0.74, swellStrength);
      foam = max(foam, hullFoam * washAtHull * (0.56 + 0.44 * churn));
      vec3 sun = directionToSun();
      float illumination = facing * 0.36 + dot(rippleNormal, sun) * 0.59;
      float tone = clamp(illumination + (wash - 0.5) * 0.17 + h * 0.52, 0.0, 1.0);
      vec3 wave = mix(vec3(0.018, 0.26, 0.34), vec3(0.49, 0.91, 0.83), tone);
      wave += (bristles - 0.5) * vec3(0.06, 0.08, 0.06);
      wave = mix(wave, vec3(0.27, 0.79, 0.73), crestBand * (1.0 - crestEdge) * 0.43 * nearby);
      if (submerged) {
        float window = (1.0 - smoothstep(1.3, 12.0, hit)) * smoothstep(0.12, 0.82, facing);
        if (window > 0.015) {
          color = mix(color, sky(normalize(ray + rippleNormal * 0.14)) * vec3(0.47, 0.87, 0.83), window);
        }
        vec3 litCrest = mix(vec3(0.10, 0.59, 0.63), vec3(0.74, 0.94, 0.80), foam);
        color = mix(color, litCrest, crestBand * 0.65 * (1.0 - smoothstep(2.0, 15.0, hit)));
      } else {
        wave *= mix(0.65, 1.0, smoothstep(0.55, 1.34, hullEdge));
        vec3 reflected = reflect(ray, rippleNormal);
        vec2 reflectedUV = vec2(0.53 + reflected.x * 0.62, 0.3 + max(reflected.y, 0.0) * 0.61);
        vec3 paintedReflection = texture2D(skyPaint, clamp(reflectedUV, 0.015, 0.985)).rgb;
        vec3 seaReflection = mix(paintedReflection * vec3(0.66, 0.91, 0.90), color,
          smoothstep(10.0, 36.0, hit));
        wave = mix(wave, seaReflection, reflection * 0.67);
        vec3 halfDirection = normalize(sun - ray);
        float sunlightStroke = pow(max(0.0, dot(rippleNormal, halfDirection)), 32.0);
        sunlightStroke *= nearby * (0.23 + bristles * 0.77);
        wave = mix(wave, vec3(1.0, 0.96, 0.77), sunlightStroke * 0.56);
        wave = mix(wave, vec3(1.0, 0.98, 0.85), foam);
        color = wave;
      }
    }

    // Meniscus at the lens is tied to the local wave, including where it
    // rolls past the camera before the rays reach a more distant crest.
    float waterline = 1.0 - smoothstep(0.016, 0.061, abs(nearSurface));
    float flecks = 0.38 + 0.62 * smoothstep(-0.45, 0.8, sin(p.x * 18.0 + p.z * 4.0 - time * 5.0));
    color = mix(color, vec3(0.87, 0.97, 0.85), waterline * flecks * 0.40);
    gl_FragColor = vec4(color, 1.0);
  }
`;

export const paintedVertex = `
  #include <color_pars_vertex>
  varying vec3 localPoint;
  varying vec3 worldPoint;
  varying vec3 viewNormal;
  void main() {
    #include <color_vertex>
    localPoint = position;
    worldPoint = (modelMatrix * vec4(position, 1.0)).xyz;
    viewNormal = normalize(normalMatrix * normal);
    gl_Position = projectionMatrix * viewMatrix * vec4(worldPoint, 1.0);
  }
`;

export const paintedFragment = `
  #include <color_pars_fragment>
  uniform vec3 pigment;
  uniform sampler2D hullPaint;
  uniform sampler2D waterPaint;
  uniform float time;
  varying vec3 localPoint;
  varying vec3 worldPoint;
  varying vec3 viewNormal;
  ${waveHeightGLSL}
  ${brushGLSL}
  ${paintedLightGLSL}

  void main() {
    float hullClearance = worldPoint.y - waveHeight(worldPoint.xz, time);
    vec3 ray = normalize(worldPoint - cameraPosition);
    vec3 throughLens = cameraPosition + ray * ${waterlineDistance};
    float lensClearance = throughLens.y - waveHeight(throughLens.xz, time);
    // The local water height clips the hull without letting a distant crest
    // paint over the entire cabin and rigging.
    if (hullClearance < -0.025 && lensClearance >= 0.0) discard;

    vec2 strokes = vec2(localPoint.x + localPoint.z * 0.53, localPoint.y + localPoint.z * 0.18);
    // Crop a painted plank from the original boat illustration for the brush grain.
    vec2 sampleUV = vec2(0.40, 0.16) + vec2(0.38, 0.06) *
      (1.0 - abs(fract(strokes * vec2(0.55, 2.1)) * 2.0 - 1.0));
    vec3 paintedPlank = texture2D(hullPaint, sampleUV).rgb;
    float plankTone = dot(paintedPlank, vec3(0.24, 0.62, 0.14));
    float wash = dryBrush(strokes * vec2(4.2, 19.0));
    float bristles = dryBrush(strokes * vec2(13.0, 73.0));
    float detail = 1.0 - smoothstep(0.04, 0.22, length(fwidth(strokes)));
    vec3 normal = normalize(viewNormal) * (gl_FrontFacing ? 1.0 : -1.0);
    vec3 fromSun = normalize(mat3(viewMatrix) * directionToSun());
    float sun = dot(normal, fromSun);
    float light = smoothstep(-0.18, 0.48, sun + (wash - 0.5) * 0.42);
    float grain = (plankTone - 0.5) * 0.62 + (bristles - 0.5) * 0.30;
    vec4 diffuseColor = vec4(pigment, 1.0);
    #include <color_fragment>
    vec3 shadow = diffuseColor.rgb * vec3(0.61, 0.69, 0.81);
    vec3 lit = diffuseColor.rgb * vec3(1.23, 1.13, 1.02) + vec3(0.05, 0.024, 0.008) * wash;
    vec3 color = mix(shadow, lit, light) * (1.0 + grain * detail);
    float wet = 1.0 - smoothstep(-0.06, 0.075, hullClearance);
    float waterDistance = distance(cameraPosition, worldPoint);
    float haze = clamp(waterDistance * 0.027 + max(-worldPoint.y, 0.0) * 0.019, 0.0, 0.79);
    color = mix(color, mix(color * vec3(0.37, 0.70, 0.78), vec3(0.008, 0.035, 0.057), haze), wet);
    color = mix(color, vec3(0.008, 0.03, 0.049),
      smoothstep(0.15, 4.2, -cameraPosition.y) * (1.0 - wet) * 0.83);
    if (wet > 0.001 && worldPoint.y > -15.0) {
      vec2 paintedUV = waterPaintUV(waterPaintPoint(cameraPosition, ray), ray, time);
      vec3 paintedLight = texture2D(waterPaint, clamp(paintedUV, 0.015, 0.985)).rgb;
      float luminance = dot(paintedLight, vec3(0.2126, 0.7152, 0.0722));
      float shaftLight = smoothstep(0.62, 0.89, luminance) * wet * artworkCoverage(paintedUV)
        * (1.0 - smoothstep(1.0, 15.0, -worldPoint.y));
      vec3 toEye = normalize(mat3(viewMatrix) * -ray);
      vec3 halfLight = normalize(fromSun + toEye);
      float litSide = smoothstep(-0.12, 0.78, dot(normal, fromSun));
      float glint = pow(max(0.0, dot(normal, halfLight)), 44.0) * (0.64 + bristles * 0.36);
      color += paintedLight * (litSide * 0.14 + glint * 0.48) * shaftLight;
    }
    gl_FragColor = vec4(color, 1.0);
    #include <colorspace_fragment>
  }
`;
