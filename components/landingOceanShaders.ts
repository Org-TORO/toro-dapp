const waveTerms = [
  { amplitude: 0.033, x: 0.74, z: 0.56, speed: -0.86 },
  { amplitude: 0.016, x: -1.52, z: 1.08, speed: -1.25 },
  { amplitude: 0.008, x: 2.8, z: 2.1, speed: 1.7 },
];
const swell = { amplitude: 0.24, x: 0.09, z: -0.43, speed: -0.63, offset: 0.82, power: 8 };
const waveCeiling = waveTerms.reduce((height, wave) => height + wave.amplitude, swell.amplitude) + 0.025;
export const waterlineDistance = 1.3;
export const breachWaveSpeed = 5.6;
export const breachWaveDuration = 5;
const breachWaveHeight = 1.06;

type BreachWave = { x: number; y: number; z: number };

export function breachTravelDistance(x: number, z: number, impact: BreachWave) {
  const dx = x - impact.x;
  const dz = z - impact.y;
  const radius = Math.hypot(dx, dz);
  const radialX = dx / Math.max(1, radius);
  const radialZ = dz / Math.max(1, radius);
  return radius
    + Math.min(radius * 0.23, 0.8) * (radialX * (1 - 4 * radialZ ** 2) + radialZ * 0.44);
}

function breachHeight(x: number, z: number, impact?: BreachWave) {
  if (!impact || impact.z < 0 || impact.z >= breachWaveDuration) return 0;
  const front = breachTravelDistance(x, z, impact) - impact.z * breachWaveSpeed;
  if (Math.abs(front) > 8) return 0;
  const strength = Math.min(impact.z * 5, 1) * (1 - impact.z / breachWaveDuration) ** 2;
  const width = front >= 0 ? 0.93 : 2.06;
  return breachWaveHeight * strength * (Math.exp(-(front ** 2) / width)
    - 0.48 * Math.exp(-((front + 1.9) ** 2) / 1.92)
    + 0.39 * Math.exp(-((front + 3.5) ** 2) / 1.46)
    + 0.17 * Math.exp(-((front + 5.0) ** 2) / 0.78));
}

// The atlas stores the painted shafts left to right, three per row.
export const paintedShaftCycles = [
  { duration: 6.8, offset: 0.08 },
  { duration: 8.6, offset: 0.51 },
  { duration: 7.4, offset: 0.91 },
  { duration: 9.3, offset: 0.37 },
  { duration: 6.2, offset: 0.78 },
  { duration: 8.1, offset: 0.18 },
  { duration: 7.9, offset: 0.62 },
];

export function passingSwell(x: number, z: number, time: number) {
  const phase = x * swell.x + z * swell.z + time * swell.speed + swell.offset;
  return Math.max(0, Math.cos(phase)) ** swell.power;
}

export function waveHeight(x: number, z: number, time: number, impact?: BreachWave) {
  return waveTerms.reduce((height, wave) => height
    + wave.amplitude * Math.sin(x * wave.x + z * wave.z + time * wave.speed),
  swell.amplitude * passingSwell(x, z, time)) + breachHeight(x, z, impact);
}

const waveHeightGLSL = `
  uniform vec3 breachImpact;

  vec4 breachProfile(vec2 p) {
    if (breachImpact.z < 0.0 || breachImpact.z >= ${breachWaveDuration.toFixed(1)}) return vec4(0.0);
    vec2 delta = p - breachImpact.xy;
    float radius = length(delta);
    vec2 radial = delta / max(1.0, radius);
    float front = radius - breachImpact.z * ${breachWaveSpeed}
      + min(radius * 0.23, 0.8) * (radial.x * (1.0 - 4.0 * radial.y * radial.y) + radial.y * 0.44);
    if (abs(front) > 8.0) return vec4(0.0);
    float remaining = 1.0 - breachImpact.z / ${breachWaveDuration.toFixed(1)};
    float strength = min(breachImpact.z * 5.0, 1.0) * remaining * remaining;
    float width = front >= 0.0 ? 0.93 : 2.06;
    float crest = exp(-front * front / width);
    float trough = front + 1.9;
    float wake = front + 3.5;
    float tail = front + 5.0;
    float low = -0.48 * exp(-trough * trough / 1.92);
    float swell = 0.39 * exp(-wake * wake / 1.46);
    float ripple = 0.17 * exp(-tail * tail / 0.78);
    float slope = -2.0 * (front * crest / width + trough * low / 1.92 + wake * swell / 1.46 + tail * ripple / 0.78);
    float breaker = exp(-front * front * 3.6);
    float wash = crest * 0.35 + swell * 1.2 + ripple + exp(-trough * trough / 4.2) * 0.28;
    return strength * vec4(${breachWaveHeight} * (crest + low + swell + ripple), ${breachWaveHeight} * slope, breaker, wash);
  }

  float swellPhase(vec2 p, float t) {
    return dot(p, vec2(${swell.x}, ${swell.z})) + t * (${swell.speed}) + ${swell.offset};
  }

  float passingSwell(vec2 p, float t) {
    return pow(max(0.0, cos(swellPhase(p, t))), ${swell.power.toFixed(1)});
  }

  float waveHeight(vec2 p, float t) {
    return breachProfile(p).x + ${swell.amplitude} * passingSwell(p, t)
      + ${waveTerms.map(({ amplitude, x, z, speed }) =>
      `${amplitude} * sin(dot(p, vec2(${x}, ${z})) + t * (${speed}))`).join("\n      + ")};
  }
`;

const waterlineGLSL = `
  float surfaceExposure(vec3 eye, float t) {
    return smoothstep(-0.18, 0.10, eye.y - waveHeight(eye.xz, t));
  }

  float lensDistance(float exposure) {
    // Bring the split toward the camera as it passes under the waves.
    return mix(0.10, ${waterlineDistance}, exposure);
  }
`;

const waveSlopeGLSL = `
  vec2 waveSlope(vec2 p, float t) {
    float phase = swellPhase(p, t);
    float swellSlope = -${swell.amplitude} * ${swell.power.toFixed(1)} * sin(phase)
      * pow(max(0.0, cos(phase)), ${(swell.power - 1).toFixed(1)});
    vec2 radial = p - breachImpact.xy;
    return radial / max(0.001, length(radial)) * breachProfile(p).y + vec2(${swell.x}, ${swell.z}) * swellSlope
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
  uniform sampler2D waterAmbient;
  uniform sampler2D shaftMasks;
  uniform float shaftLevels[${paintedShaftCycles.length}];
  uniform vec2 lens;
  uniform float skyClearance;
  uniform float nightPhase;

  float nightAmount() {
    return smoothstep(0.24, 0.82, nightPhase);
  }

  vec2 sunPosition() {
    return vec2(lens.x * mix(0.46, 0.78, nightPhase),
      mix(min(0.245, skyClearance - 0.036), -0.16, nightPhase)
        + 0.052 * sin(nightPhase * 3.14159));
  }

  vec2 moonPosition() {
    float rise = smoothstep(0.31, 1.0, nightPhase);
    return vec2(lens.x * mix(0.36, 0.64, rise), mix(-0.13, min(0.26, skyClearance - 0.036), rise));
  }

  vec3 keyLightDirection() {
    vec3 daylight = vec3(0.40, mix(0.84, 0.18, nightPhase), -0.38);
    return normalize(mix(daylight, vec3(moonPosition(), -1.0), nightAmount()));
  }

  vec3 waterPaintPoint(vec3 eye, vec3 ray) {
    return eye + ray * (22.0 / max(0.35, -ray.z));
  }

  vec2 waterPaintUV(vec3 eye, vec3 point, vec3 topRay, float exposure, float t) {
    // Keep the painting planar. Waves clip the light at the surface without distorting its UVs.
    topRay = normalize(topRay);
    float nearDistance = lensDistance(exposure);
    vec3 nearTop = eye + topRay * nearDistance;
    float topClearance = nearTop.y - waveHeight(nearTop.xz, t);
    vec3 farTop = waterPaintPoint(eye, topRay);
    float projectedWaterline = farTop.y - topClearance * length(farTop - eye) / nearDistance;
    // Bridge the waterline crossing, then leave the painted roots at a fixed height on the far plane.
    float underwaterRoot = mix(max(0.04, farTop.y), 8.8, smoothstep(0.35, 2.4, -eye.y));
    float surfaceVisible = smoothstep(0.0, 0.08, topClearance) * smoothstep(0.0, 0.15, exposure);
    float root = mix(underwaterRoot, projectedWaterline, surfaceVisible);
    float center = mix(0.65, 0.53, smoothstep(0.25, 0.80, lens.x));
    float width = min(center - 0.04, 0.96 - center);
    float scale = min(0.033, width / (23.8 * lens.x));
    return vec2(center + (point.x - eye.x) * scale, 0.82 + (point.y - root) * scale * 1.06);
  }

  float artworkCoverage(vec2 uv) {
    vec2 distanceToEdge = min(uv, 1.0 - uv);
    return smoothstep(0.015, 0.075, min(distanceToEdge.x, distanceToEdge.y));
  }

  float sunlightAtDepth(vec2 uv) {
    return smoothstep(0.025, 0.21, uv.y);
  }

  float shaftRootCoverage(vec2 uv) {
    float sides = smoothstep(0.015, 0.11, min(uv.x, 1.0 - uv.x));
    return sides * (1.0 - smoothstep(0.84, 0.875, uv.y));
  }

  float shaftMask(vec2 uv, vec2 tile) {
    // Inset by half a texel so the neighboring atlas tile never bleeds in.
    uv = clamp(uv, vec2(0.000625, 0.00125), vec2(0.999375, 0.99875));
    return texture2D(shaftMasks, (uv + tile) / 3.0).a;
  }

  float paintedShaftVisibility(vec2 uv) {
    float coverage = 0.0;
    float obscured = 0.0;
    ${paintedShaftCycles.map((_, index) => `
    float beam${index} = shaftMask(uv, vec2(${(index % 3).toFixed(1)}, ${(2 - Math.floor(index / 3)).toFixed(1)}));
    coverage += beam${index};
    obscured += beam${index} * (1.0 - shaftLevels[${index}]);`).join("")}
    return 1.0 - obscured / max(coverage, 0.001);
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
  uniform float time;
  uniform vec3 whaleGlowCenter;
  uniform vec3 whaleGlowAxis;
  uniform float whaleGlowPower;
  varying vec2 clipPosition;
  ${waveHeightGLSL}
  ${waterlineGLSL}
  ${waveSlopeGLSL}
  ${brushGLSL}
  ${paintedLightGLSL}

  vec3 driftingCloud(vec3 background, vec2 angle, vec2 track, vec2 size,
    vec2 cropCenter, vec2 cropSize, float speed, float opacity) {
    // Wrap the cloud beyond the camera's field of view.
    float center = mod(track.x + time * speed + 2.1, 4.2) - 2.1;
    vec2 shape = (angle - vec2(center, track.y)) / size;
    float coverage = 1.0 - smoothstep(0.40, 1.0, length(shape));
    if (coverage <= 0.0) return background;
    vec3 paint = texture2D(skyPaint, cropCenter + shape * cropSize).rgb;
    float cloud = smoothstep(-0.04, 0.09, paint.r - paint.b)
      * smoothstep(0.58, 0.90, paint.r);
    return mix(background, paint, cloud * coverage * opacity);
  }

  vec3 sky(vec3 ray) {
    vec3 mint = vec3(0.81, 0.95, 0.87);
    float x = atan(ray.x, -ray.z);
    float y = atan(ray.y, length(ray.xz));
    vec2 uv = vec2(0.58 + x * 0.51, 0.31 + y * 1.42);
    vec3 clouds = texture2D(skyPaint, clamp(uv, 0.015, 0.985)).rgb;
    float clearing = 1.0 - smoothstep(-0.9, 0.5, clipPosition.x);
    clouds = mix(clouds, mint, clearing * 0.38 + (1.0 - smoothstep(-0.15, 0.17, y)) * 0.14);
    clouds = driftingCloud(clouds, vec2(x, y), vec2(0.24, 0.28), vec2(0.36, 0.11),
      vec2(0.17, 0.86), vec2(0.16, 0.083), 0.034, 0.62);
    return driftingCloud(clouds, vec2(x, y), vec2(-0.31, 0.20), vec2(0.42, 0.12),
      vec2(0.56, 0.75), vec2(0.19, 0.10), 0.061, 0.87);
  }

  vec3 celestialLight(vec3 ray) {
    vec2 angle = ray.xy / max(0.1, -ray.z);
    float dusk = sin(nightPhase * 3.14159);
    vec2 toSun = angle - sunPosition();
    float sunRadius = length(toSun);
    float sunVisible = smoothstep(-0.045, 0.10, sunPosition().y);
    float sunDisc = 1.0 - smoothstep(0.022, 0.026, sunRadius);
    float sunHalo = exp(-sunRadius * 11.0) * (0.21 + 0.34 * dusk);
    vec3 amber = mix(vec3(0.90, 0.52, 0.17), vec3(1.0, 0.38, 0.095), dusk);
    vec3 light = sunVisible * (amber * sunHalo + vec3(1.0, 0.86, 0.61) * sunDisc * 0.54);

    if (nightPhase > 0.32) {
      vec2 starGrid = angle * 105.0;
      vec2 cell = floor(starGrid);
      float seed = pigmentAt(cell);
      vec2 center = vec2(pigmentAt(cell + 13.0), pigmentAt(cell - 29.0)) * 0.59 + 0.205;
      float star = (1.0 - smoothstep(0.035, 0.16, length(fract(starGrid) - center)))
        * step(0.942, seed) * smoothstep(0.001, 0.23, angle.y);
      light += vec3(0.63, 0.81, 1.0) * star * nightAmount() * (0.44 + 0.11 * sin(time * 1.2 + seed * 437.0));
      vec2 disk = (angle - moonPosition()) / 0.035;
      float radius = length(disk);
      float moon = 1.0 - smoothstep(0.945, 1.025, radius);
      float maria = smoothstep(0.38, 0.72, dryBrush(disk * 3.1 + 17.0));
      vec3 moonColor = mix(vec3(0.88, 0.96, 1.0), vec3(0.57, 0.70, 0.86), maria * 0.64);
      light += (moon * moonColor + vec3(0.27, 0.50, 0.78) * exp(-radius * 0.8) * 0.38)
        * smoothstep(0.34, 0.74, nightPhase);
    }
    return light;
  }

  float whaleGlowDistanceSquared(vec3 offset) {
    vec3 radial = offset - whaleGlowAxis * clamp(dot(offset, whaleGlowAxis), -3.6, 3.6);
    return dot(radial, radial);
  }

  float whaleHalo(vec3 eye, vec3 ray, float surfaceHit, bool submerged) {
    // Find the closest approach to the whale's body along the visible ray.
    vec3 offset = eye - whaleGlowCenter;
    float alignment = dot(ray, whaleGlowAxis);
    float bodyPoint = clamp((dot(offset, whaleGlowAxis) - dot(offset, ray) * alignment)
      / max(0.01, 1.0 - alignment * alignment), -3.6, 3.6);
    float alongRay = dot(whaleGlowAxis * bodyPoint - offset, ray);
    if (alongRay < 0.0) return 0.0;
    if (surfaceHit > 0.0) alongRay = min(alongRay, surfaceHit);
    float radiusSquared = whaleGlowDistanceSquared(offset + ray * alongRay);
    float spread = submerged ? 7.6 : 4.2;
    float core = exp(-radiusSquared * 0.50);
    float haze = exp(-radiusSquared / spread) * (1.0 - smoothstep(spread, spread * 2.3, radiusSquared));
    return (core * 0.42 + haze * 0.58) * (1.0 - smoothstep(15.0, 33.0, alongRay));
  }

  void main() {
    vec3 eye = viewToWorld[3].xyz;
    vec3 ray = normalize(mat3(viewToWorld) * vec3(clipPosition * lens, -1.0));
    float exposure = surfaceExposure(eye, time);
    float distanceOnRay = lensDistance(exposure);
    vec3 p = eye + ray * distanceOnRay;
    float nearSurface = p.y - waveHeight(p.xz, time);
    bool submerged = exposure == 0.0 || nearSurface < 0.0;
    float hit = -1.0;

    // Walk the ray through the same wave field that lifts the fishing boat.
    // A denser interval around the lens preserves close crests at the waterline.
    for (int i = 0; i < 34; ++i) {
      if (exposure == 0.0) break;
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
      float waveLimit = ${waveCeiling.toFixed(3)} + (breachImpact.z >= 0.0 ? ${breachWaveHeight} : 0.0);
      if (abs(nextPoint.y) > waveLimit && nextPoint.y * ray.y > 0.0) break;
    }

    vec3 color;
    float moonPath = 0.0;
    float evening = nightAmount();
    float whalePower = evening * whaleGlowPower;
    float whaleReflection = 0.0;
    if (submerged) {
      float depth = smoothstep(0.0, 21.0, -eye.y);
      vec3 farWater = waterPaintPoint(eye, ray);
      vec3 topRay = mat3(viewToWorld) * vec3(0.0, lens.y, -1.0);
      vec2 shallowUV = waterPaintUV(eye, farWater, topRay, exposure, time);
      float rootCoverage = shaftRootCoverage(shallowUV);
      vec3 paintedWater = mix(vec3(0.045, 0.43, 0.47), vec3(0.19, 0.64, 0.57),
        smoothstep(0.12, 0.96, shallowUV.x));
      if (rootCoverage > 0.0) {
        // Fill the water above the painted roots with diffuse light, without folding the texture.
        vec2 paintSample = clamp(shallowUV, 0.015, 0.985);
        vec3 paint = texture2D(waterPaint, paintSample).rgb;
        if (paintSample.y > 0.33) {
          vec3 ambientWater = texture2D(waterAmbient, paintSample).rgb;
          paint = mix(ambientWater, paint, paintedShaftVisibility(paintSample) * (1.0 - nightAmount() * 0.91));
        }
        paintedWater = mix(paintedWater, paint, rootCoverage);
      }
      vec2 depthUV = vec2(0.52 + farWater.x * 0.024, 0.93 + farWater.y * 0.021);
      vec3 darkPaint = texture2D(depthPaint, clamp(depthUV, 0.015, 0.985)).rgb;
      vec3 deep = mix(vec3(0.023, 0.054, 0.102), darkPaint, 0.25 * artworkCoverage(depthUV));
      float lightCoverage = sunlightAtDepth(shallowUV);
      float sunlight = lightCoverage * (1.0 - depth * 0.97);
      color = mix(deep, paintedWater, sunlight * mix(0.36, 0.84, smoothstep(-0.68, 0.18, ray.y)));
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
      vec2 breakWater = breachProfile(surface.xz).zw;
      if (breakWater.y > 0.001) {
        vec2 drift = surface.xz + vec2(time * 0.28, -time * 0.31);
        float tear = dryBrush(drift * vec2(2.3, 3.7));
        float lace = dryBrush(drift * 9.6 + tear);
        float bubbles = smoothstep(0.45, 0.72, tear * 0.55 + lace * 0.45);
        float breakFoam = breakWater.x * (0.74 + 0.55 * tear)
          + breakWater.y * (0.18 + bubbles * 0.79);
        foam = max(foam, min(0.96, breakFoam) * nearby);
      }
      if (whalePower > 0.0) {
        float footprint = whaleGlowDistanceSquared(surface - whaleGlowCenter);
        whaleReflection = exp(-footprint * 0.23) * (0.25 + 0.45 * bristles + 0.65 * foam) * nearby;
      }
      vec3 sun = keyLightDirection();
      float illumination = facing * 0.36 + dot(rippleNormal, sun) * 0.59;
      float tone = clamp(illumination + (wash - 0.5) * 0.17 + h * 0.52, 0.0, 1.0);
      vec3 wave = mix(vec3(0.018, 0.26, 0.34), vec3(0.49, 0.91, 0.83), tone);
      wave += (bristles - 0.5) * vec3(0.06, 0.08, 0.06);
      wave = mix(wave, vec3(0.27, 0.79, 0.73), crestBand * (1.0 - crestEdge) * 0.43 * nearby);
      if (submerged) {
        float window = exposure * (1.0 - smoothstep(1.3, 12.0, hit)) * smoothstep(0.12, 0.82, facing);
        if (window > 0.015) {
          color = mix(color, sky(normalize(ray + rippleNormal * 0.14)) * vec3(0.47, 0.87, 0.83), window);
        }
        vec3 litCrest = mix(vec3(0.10, 0.59, 0.63), vec3(0.74, 0.94, 0.80), foam);
        color = mix(color, litCrest, exposure * crestBand * 0.65 * (1.0 - smoothstep(2.0, 15.0, hit)));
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
        float path = 1.0 - smoothstep(0.015, 0.34, abs(ray.x - normalize(vec3(moonPosition(), -1.0)).x));
        float silver = pow(max(0.0, dot(rippleNormal, halfDirection)), 48.0);
        moonPath = (silver * path * (0.19 + wash * 0.67) + foam * 0.24) * nightAmount();
        moonPath += min(1.0, breakWater.x + breakWater.y) * foam * nightAmount() * 0.53;
        color = wave;
      }
    }

    // Meniscus at the lens is tied to the local wave, including where it
    // rolls past the camera before the rays reach a more distant crest.
    float waterline = 1.0 - smoothstep(0.016, 0.061, abs(nearSurface));
    float flecks = 0.38 + 0.62 * smoothstep(-0.45, 0.8, sin(p.x * 18.0 + p.z * 4.0 - time * 5.0));
    color = mix(color, vec3(0.87, 0.97, 0.85), exposure * waterline * flecks * 0.40);
    float dusk = sin(nightPhase * 3.14159);
    if (submerged) {
      color = mix(color, color * vec3(0.20, 0.39, 0.64) + vec3(0.012, 0.020, 0.051), evening);
    } else {
      float horizon = exp(-abs(ray.y) * 6.0);
      color = mix(color, color * vec3(1.0, 0.65, 0.57), dusk * 0.49);
      vec3 navy = color * vec3(0.075, 0.132, 0.236)
        + mix(vec3(0.027, 0.049, 0.115), vec3(0.10, 0.17, 0.26), horizon * 0.77);
      color = mix(color, navy, evening);
      color += vec3(1.0, 0.38, 0.12) * horizon * dusk * (hit > 0.0 ? 0.10 : 0.20);
      if (hit < 0.0) color += celestialLight(ray);
      color += vec3(0.25, 0.68, 0.91) * moonPath;
    }
    if (whalePower > 0.0) {
      vec3 haloColor = submerged ? vec3(0.035, 0.44, 0.60) : vec3(0.055, 0.31, 0.53);
      color += whalePower * (haloColor * whaleHalo(eye, ray, hit, submerged)
        + vec3(0.08, 0.72, 0.88) * whaleReflection);
    }
    gl_FragColor = vec4(color, 1.0);
  }
`;

export const paintedVertex = `
  #include <color_pars_vertex>
  #if defined(CAST_NET) || defined(FLAG_CLOTH)
    uniform float time;
  #endif
  #ifdef HUMPBACK
    uniform vec2 whaleStroke;
    float whaleFlex(vec3 p) {
      float x = p.x;
      float tail = clamp((-x - 0.72) / 4.5, 0.0, 1.0);
      float span = smoothstep(1.03, 3.26, abs(p.z)) * smoothstep(-2.8, -2.0, x);
      float flipper = sin(whaleStroke.x * 0.55 + p.z * 0.38) * span * (0.28 + whaleStroke.y * 0.48);
      return sin(whaleStroke.x - tail * 1.65) * tail * tail * whaleStroke.y + flipper;
    }
  #endif
  varying vec3 localPoint;
  varying vec3 worldPoint;
  varying vec3 viewNormal;
  #ifdef FLAG_CLOTH
    vec3 flagShape(vec3 p) {
      float span = p.x / 0.92;
      float gust = 0.5 + 0.28 * sin(time * 1.32) + 0.22 * sin(time * 0.51 + 1.3);
      float fold = 10.6 * span - time * 6.4 + p.y * 3.2 + 0.8 * sin(time * 1.37);
      float lift = 5.1 * span - time * 3.6 - p.y * 2.4;
      float slack = 1.0 - gust;
      // The hoist stays on the mast while folds travel toward the loose edge.
      p.z += span * (0.045 + 0.10 * gust) * sin(fold)
        + span * span * (0.014 + 0.020 * gust) * sin(fold * 2.3 + time * 1.6);
      p.y += span * (0.028 + 0.051 * gust) * sin(lift) - 0.13 * span * span * slack;
      p.x += p.y * 0.08 - span * span * (0.02 + 0.08 * slack + 0.025 * sin(fold));
      return p;
    }
  #endif
  void main() {
    #include <color_vertex>
    localPoint = position;
    vec3 p = position;
    vec3 surfaceNormal = normal;
    #ifdef HUMPBACK
      p.y += whaleFlex(position);
      float xSlope = (whaleFlex(position + vec3(0.01, 0.0, 0.0)) - whaleFlex(position - vec3(0.01, 0.0, 0.0))) * 50.0;
      float zSlope = (whaleFlex(position + vec3(0.0, 0.0, 0.01)) - whaleFlex(position - vec3(0.0, 0.0, 0.01))) * 50.0;
      surfaceNormal.xz -= vec2(xSlope, zSlope) * surfaceNormal.y;
    #endif
    #ifdef FLAG_CLOTH
      p = flagShape(position);
      vec3 along = flagShape(position + vec3(0.003, 0.0, 0.0)) - p;
      vec3 across = flagShape(position + vec3(0.0, 0.003, 0.0)) - p;
      surfaceNormal = normalize(cross(along, across));
    #endif
    #ifdef CAST_NET
      float rim = smoothstep(0.05, 0.62, -p.y);
      float drift = sin(p.x * 5.0 + p.z * 3.2 + time * 3.8);
      float submerged = smoothstep(-0.08, 0.90, -modelMatrix[3].y);
      p.xz += rim * submerged * vec2(drift * 0.045, sin(time * 2.7 + p.y * 8.0) * 0.039);
      p.y += rim * submerged * sin(p.z * 8.0 - p.x * 5.0 - time * 4.6) * 0.038;
    #endif
    worldPoint = (modelMatrix * vec4(p, 1.0)).xyz;
    viewNormal = normalize(normalMatrix * surfaceNormal);
    gl_Position = projectionMatrix * viewMatrix * vec4(worldPoint, 1.0);
  }
`;

export const netBubbleVertex = `
  uniform float time;
  uniform float renderHeight;
  attribute vec2 bubbleStyle;
  varying float opacity;
  ${waveHeightGLSL}
  ${waterlineGLSL}
  void main() {
    vec3 p = (modelMatrix * vec4(position, 1.0)).xyz;
    vec4 eyePoint = viewMatrix * vec4(p, 1.0);
    gl_Position = projectionMatrix * eyePoint;
    gl_PointSize = clamp(bubbleStyle.x * renderHeight * projectionMatrix[1][1] / max(1.0, -eyePoint.z), 1.25, 15.0);
    float depth = waveHeight(p.xz, time) - p.y;
    float exposure = surfaceExposure(cameraPosition, time);
    vec3 throughLens = cameraPosition + normalize(p - cameraPosition) * lensDistance(exposure);
    float belowLens = exposure == 0.0 ? 1.0 : smoothstep(-0.02, 0.025, waveHeight(throughLens.xz, time) - throughLens.y);
    opacity = bubbleStyle.y * belowLens * smoothstep(0.005, 0.09, depth);
  }
`;

export const netBubbleFragment = `
  varying float opacity;
  void main() {
    vec2 uv = gl_PointCoord - 0.5;
    float r = length(uv);
    float rim = smoothstep(0.25, 0.39, r) * (1.0 - smoothstep(0.40, 0.49, r));
    float glint = 1.0 - smoothstep(0.04, 0.17, length(uv - vec2(-0.16, -0.23)));
    vec3 color = mix(vec3(0.39, 0.77, 0.73), vec3(0.90, 1.0, 0.94), glint);
    gl_FragColor = vec4(color, (rim * 0.65 + glint * 0.42) * opacity);
  }
`;

export const whalePlanktonVertex = `
  uniform float time;
  uniform float nightPhase;
  uniform float renderHeight;
  varying float opacity;
  varying float tint;
  ${waveHeightGLSL}
  ${waterlineGLSL}
  void main() {
    float life = fract(position.x + time * (0.28 + position.z * 0.18));
    float angle = position.y * 6.283185 + life * 3.5;
    float wake = position.z > 0.34 ? -life * 13.0 + 3.1 : -life * 6.5 - 3.4;
    float radius = 0.85 + position.z * 1.3 + life * 1.4;
    vec3 local = vec3(wake, sin(angle) * radius * 0.65, cos(angle) * radius);
    vec3 p = (modelMatrix * vec4(local, 1.0)).xyz;
    vec4 eye = viewMatrix * vec4(p, 1.0);
    gl_Position = projectionMatrix * eye;
    gl_PointSize = clamp((0.022 + position.z * 0.051) * renderHeight / max(0.4, -eye.z), 1.4, 21.0);
    float exposure = surfaceExposure(cameraPosition, time);
    vec3 throughLens = cameraPosition + normalize(p - cameraPosition) * lensDistance(exposure);
    float lensClearance = throughLens.y - waveHeight(throughLens.xz, time);
    float clearance = p.y - waveHeight(p.xz, time);
    float below = 1.0 - smoothstep(-0.04, 0.04, lensClearance);
    float emerged = smoothstep(-0.06, 0.08, clearance);
    float underwater = mix(below, 1.0, 1.0 - exposure) * (1.0 - emerged);
    // Above the surface, only the fresh droplets close to the whale stay lit.
    float airborne = exposure * (1.0 - below) * emerged * (1.0 - smoothstep(0.15, 0.46, life)) * 0.55;
    opacity = smoothstep(0.24, 0.82, nightPhase) * (underwater + airborne)
      * smoothstep(0.0, 0.15, life) * (1.0 - smoothstep(0.32, 1.0, life))
      * (1.0 - smoothstep(16.0, 30.0, -eye.z));
    tint = position.z;
  }
`;

export const whalePlanktonFragment = `
  varying float opacity;
  varying float tint;
  void main() {
    float r = length(gl_PointCoord - 0.5);
    float halo = exp(-r * r * 19.0) * (1.0 - smoothstep(0.3, 0.5, r));
    float core = 1.0 - smoothstep(0.02, 0.21, r);
    vec3 color = mix(vec3(0.06, 0.46, 1.0), vec3(0.58, 1.0, 0.96), core * tint);
    gl_FragColor = vec4(color, opacity * (halo * 0.52 + core * 0.72));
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
  ${waterlineGLSL}
  ${brushGLSL}
  ${paintedLightGLSL}

  void main() {
    float hullClearance = worldPoint.y - waveHeight(worldPoint.xz, time);
    vec3 ray = normalize(worldPoint - cameraPosition);
    float exposure = surfaceExposure(cameraPosition, time);
    vec3 throughLens = cameraPosition + ray * lensDistance(exposure);
    float lensClearance = throughLens.y - waveHeight(throughLens.xz, time);
    #ifdef ABOVE_WATER
      if (exposure == 0.0 || lensClearance < 0.0 || hullClearance < -0.025) discard;
    #else
      if (hullClearance < -0.025 && exposure > 0.0 && lensClearance >= 0.0) discard;
      #ifdef CROSSES_WATERLINE
        if (hullClearance >= -0.025 && (exposure == 0.0 || lensClearance < 0.0)) discard;
      #endif
    #endif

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
    vec3 fromSun = normalize(mat3(viewMatrix) * keyLightDirection());
    float sun = dot(normal, fromSun);
    float light = smoothstep(-0.18, 0.48, sun + (wash - 0.5) * 0.42);
    float grain = (plankTone - 0.5) * 0.62 + (bristles - 0.5) * 0.30;
    vec4 diffuseColor = vec4(pigment, 1.0);
    #include <color_fragment>
    #ifdef FLAG_CLOTH
      // Print the star in the cloth's rest coordinates so it bends with every fold.
      vec2 mark = localPoint.xy - vec2(0.46, 0.0);
      float sector = 1.25663706;
      float angle = atan(mark.x, mark.y + 0.000001);
      angle = abs(mod(angle + sector * 0.5, sector) - sector * 0.5);
      vec2 tip = vec2(0.0, 0.176);
      vec2 inset = vec2(0.040, 0.056);
      vec2 edge = inset - tip;
      float starDistance = dot(length(mark) * vec2(sin(angle), cos(angle)) - tip,
        normalize(vec2(-edge.y, edge.x)));
      float antialias = max(fwidth(starDistance), 0.001);
      float star = 1.0 - smoothstep(-antialias, antialias, starDistance);
      float hemDistance = min(min(localPoint.x, 0.92 - localPoint.x), 0.28 - abs(localPoint.y));
      float hem = smoothstep(0.001, 0.006, hemDistance) * (1.0 - smoothstep(0.010, 0.018, hemDistance));
      diffuseColor.rgb = mix(diffuseColor.rgb, vec3(1.0, 0.77, 0.12), star) * (1.0 + hem * 0.13);
      grain = (bristles - 0.5) * 0.17;
    #endif
    vec3 shadow = diffuseColor.rgb * vec3(0.61, 0.69, 0.81);
    vec3 lit = diffuseColor.rgb * vec3(1.23, 1.13, 1.02) + vec3(0.05, 0.024, 0.008) * wash;
    vec3 color = mix(shadow, lit, light) * (1.0 + grain * detail);
    float wet = 1.0 - smoothstep(-0.06, 0.075, hullClearance);
    float waterDistance = distance(cameraPosition, worldPoint);
    float haze = clamp(waterDistance * 0.027 + max(-worldPoint.y, 0.0) * 0.019, 0.0, 0.79);
    #ifdef HUMPBACK
      // Keep marks in the original skin coordinates as fins and flukes bend.
      vec2 skin = vec2(localPoint.x, atan(localPoint.z, localPoint.y + 0.001));
      float fade = 1.0 - smoothstep(16.0, 29.0, waterDistance);
      float pigmentCloud = dryBrush(skin * vec2(2.8, 4.7));
      float freckles = dryBrush(skin * vec2(11.5, 17.8) + pigmentCloud * 0.8);
      float scars = smoothstep(0.69, 0.85, pigmentCloud * 0.65 + freckles * 0.35);
      float ageMarks = smoothstep(1.1, 3.3, localPoint.x)
        + smoothstep(1.44, 2.9, abs(localPoint.z)) * 0.72;
      color = color * (0.93 + 0.16 * pigmentCloud) + vec3(0.12, 0.19, 0.20) * scars * ageMarks * fade;
      vec3 viewDirection = normalize(mat3(viewMatrix) * -ray);
      float sheen = pow(max(0.0, dot(normal, normalize(viewDirection + fromSun))), 23.0);
      float rim = pow(1.0 - max(0.0, dot(viewDirection, normal)), 3.0) * max(0.0, sun);
      color += vec3(0.24, 0.35, 0.38) * (sheen * mix(0.75, 0.48, wet) + rim * 0.38) * (0.70 + freckles * 0.3);
      haze *= 0.76;
    #endif
    color = mix(color, mix(color * vec3(0.37, 0.70, 0.78), vec3(0.008, 0.035, 0.057), haze), wet);
    #ifdef HUMPBACK
      float distanceHaze = smoothstep(4.0, 23.0, waterDistance) * wet;
      vec3 oceanHaze = mix(vec3(0.034, 0.192, 0.212), vec3(0.013, 0.028, 0.055),
        smoothstep(4.0, 29.0, -cameraPosition.y));
      color = mix(color, oceanHaze, distanceHaze * 0.53);
      float fill = 0.25 + 0.48 * light + 0.27 * max(0.0, dot(normal, viewDirection));
      vec3 reflectedLight = mix(vec3(0.16, 0.23, 0.27), vec3(0.06, 0.23, 0.29), wet);
      color += reflectedLight * fill * fade * (0.68 + 0.32 * pigmentCloud);
    #endif
    color = mix(color, vec3(0.008, 0.03, 0.049),
      smoothstep(0.15, 4.2, -cameraPosition.y) * (1.0 - wet) * 0.83);
    if (wet > 0.001 && worldPoint.y > -15.0) {
      vec3 paintPoint = waterPaintPoint(cameraPosition, ray);
      vec3 topRay = transpose(mat3(viewMatrix)) * vec3(0.0, lens.y, -1.0);
      vec2 paintUV = waterPaintUV(cameraPosition, paintPoint, topRay, exposure, time);
      vec2 paintSample = clamp(paintUV, 0.015, 0.985);
      vec3 paintedLight = texture2D(waterPaint, paintSample).rgb;
      vec3 ambientLight = texture2D(waterAmbient, paintSample).rgb;
      vec3 shaft = max(vec3(0.0), paintedLight - ambientLight);
      float shaftLight = paintedShaftVisibility(paintSample) * sunlightAtDepth(paintUV) * shaftRootCoverage(paintUV)
        * wet * (1.0 - smoothstep(1.0, 15.0, -worldPoint.y));
      vec3 toEye = normalize(mat3(viewMatrix) * -ray);
      vec3 halfLight = normalize(fromSun + toEye);
      float litSide = smoothstep(-0.12, 0.78, dot(normal, fromSun));
      float glint = pow(max(0.0, dot(normal, halfLight)), 44.0) * (0.64 + bristles * 0.36);
      color += shaft * (litSide * 0.19 + glint * 0.64) * shaftLight * (1.0 - nightAmount() * 0.93);
    }
    float night = nightAmount();
    color *= mix(vec3(1.0), vec3(0.095, 0.18, 0.35), night);
    color += vec3(0.019, 0.040, 0.087) * night * light * (1.0 - haze * 0.52);
    #ifdef HUMPBACK
      if (night > 0.0) {
        // Luminous plankton follows the skin and concentrates along the flukes and belly.
        vec2 stream = skin + vec2(0.0, 0.32 * sin(skin.x * 2.8));
        float currents = dryBrush(stream * vec2(1.4, 3.8));
        float pulse = 0.72 + 0.28 * sin(time * 2.1 - skin.x * 2.4 + currents * 5.0);
        vec2 grid = vec2(skin.x, skin.y) * vec2(19.0, 25.0);
        vec2 cell = floor(grid);
        float seed = pigmentAt(cell);
        vec2 fleck = fract(grid) - 0.5;
        float spark = exp(-dot(fleck, fleck) * 21.0) * smoothstep(0.63, 0.90, seed);
        float silhouette = pow(1.0 - abs(dot(normal, viewDirection)), 3.0);
        float flow = smoothstep(0.35, 0.82, currents) * (0.35 + silhouette * 0.65);
        float scatter = mix(1.18, 1.34, wet) * (0.36 + 0.64 * fade);
        color += night * scatter * (vec3(0.018, 0.14, 0.22) * fill
          + pulse * (vec3(0.055, 0.62, 0.88) * (flow + silhouette * 0.62)
          + vec3(0.38, 0.91, 1.0) * spark * (0.39 + currents)));
      }
    #endif
    gl_FragColor = vec4(color, 1.0);
    #include <colorspace_fragment>
  }
`;
