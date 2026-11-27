export const fullscreenVert = /* glsl */ `
  varying vec2 vUv;
  void main() {
    vUv = uv;
    gl_Position = vec4(position.xy, 0.0, 1.0);
  }
`;

export const worldVert = /* glsl */ `
  varying vec2 vUv;
  void main() {
    vUv = uv;
    gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
  }
`;

export const heroFrag = /* glsl */ `
  precision highp float;
  varying vec2 vUv;
  uniform vec2 uRes;
  uniform vec2 uMouse;
  uniform float uTime;
  uniform float uGlitch;
  uniform float uReduce;

  float hash(vec2 p) {
    return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453123);
  }

  float noise(vec2 p) {
    vec2 i = floor(p);
    vec2 f = fract(p);
    f = f * f * (3.0 - 2.0 * f);
    return mix(mix(hash(i), hash(i + vec2(1.0, 0.0)), f.x),
               mix(hash(i + vec2(0.0, 1.0)), hash(i + vec2(1.0, 1.0)), f.x), f.y);
  }

  float fbm(vec2 p) {
    float v = 0.0;
    float a = 0.5;
    for (int i = 0; i < 5; i++) {
      v += a * noise(p);
      p *= 2.03;
      a *= 0.5;
    }
    return v;
  }

  void main() {
    vec2 uv = vUv;
    float aspect = uRes.x / max(uRes.y, 1.0);
    vec2 p = (uv - 0.5) * vec2(aspect, 1.0);
    float t = uTime * mix(0.24, 0.03, uReduce);

    float tearRow = floor(uv.y * 84.0);
    float tear = step(0.972 - uGlitch * 0.09, hash(vec2(tearRow, floor(uTime * 7.0))));
    uv.x += tear * (hash(vec2(tearRow, floor(uTime * 11.0))) - 0.5) * (0.05 + uGlitch * 0.12);
    p = (uv - 0.5) * vec2(aspect, 1.0);

    float f = fbm(p * 1.75 + vec2(t, -t * 0.72));
    float f2 = fbm(p * 3.1 - vec2(t * 0.55, t * 0.4) + f * 0.4);

    vec2 mp = (uMouse - 0.5) * vec2(aspect, 1.0);
    float md = length(p - mp);
    float ripple = sin(md * 16.0 - uTime * 2.4) * exp(-md * 3.2);
    float halo = exp(-md * 4.5);

    vec3 col = vec3(0.018, 0.013, 0.03);
    col += vec3(0.4, 0.2, 0.74) * smoothstep(0.18, 0.9, f) * 0.95;
    col += vec3(0.82, 0.24, 0.54) * smoothstep(0.42, 0.96, f2) * 0.34;
    col += vec3(0.62, 0.5, 0.96) * ripple * 0.12;
    col += vec3(0.52, 0.28, 0.84) * halo * 0.3;
    col += vec3(1.0, 0.78, 1.0) * tear * 0.14;

    float rings = abs(sin(length(p) * 9.0 - uTime * 0.55));
    col += vec3(0.2, 0.13, 0.38) * pow(rings, 12.0) * 0.25;

    float grain = hash(uv * uRes + uTime) - 0.5;
    col += grain * 0.02;
    col *= 1.0 - smoothstep(0.35, 1.2, length(p)) * 0.55;
    gl_FragColor = vec4(max(col, 0.0), 1.0);
  }
`;

export const portalFrag = /* glsl */ `
  precision highp float;
  varying vec2 vUv;
  uniform float uTime;
  uniform float uHover;
  uniform float uReduce;

  void main() {
    vec2 p = vUv * 2.0 - 1.0;
    float r = length(p);
    float a = atan(p.y, p.x);
    float t = uTime * mix(0.7, 0.06, uReduce);
    float swirl = sin(a * 6.0 + t * 1.6 - r * 12.0) * 0.5 + 0.5;
    float fine = sin(a * 17.0 - t * 2.2 + r * 24.0) * 0.5 + 0.5;
    float rim = smoothstep(1.0, 0.76, r) - smoothstep(0.78, 0.66, r) * 0.55;
    float core = smoothstep(0.48, 0.0, r);
    vec3 col = mix(vec3(0.16, 0.06, 0.34), vec3(0.74, 0.44, 1.0), swirl);
    col += vec3(0.95, 0.58, 0.82) * fine * 0.18;
    col += vec3(1.0, 0.88, 1.0) * core * 0.75;
    float alpha = clamp(rim * (0.55 + uHover * 0.45) + core * 0.8, 0.0, 1.0);
    alpha *= smoothstep(1.02, 0.92, r);
    gl_FragColor = vec4(col, alpha);
  }
`;

export const lensFrag = /* glsl */ `
  precision highp float;
  varying vec2 vUv;
  uniform sampler2D uTexA;
  uniform sampler2D uTexB;
  uniform float uMix;
  uniform float uModeA;
  uniform float uModeB;
  uniform float uRotA;
  uniform float uRotB;
  uniform float uAspectA;
  uniform float uAspectB;
  uniform vec2 uFocusA;
  uniform vec2 uFocusB;
  uniform float uPlaneAspect;
  uniform float uTime;
  uniform float uHold;
  uniform float uReduce;
  uniform vec2 uMouse;

  vec2 rot(vec2 uv, float a) {
    float c = cos(a);
    float s = sin(a);
    return vec2(c * (uv.x - 0.5) - s * (uv.y - 0.5), s * (uv.x - 0.5) + c * (uv.y - 0.5)) + 0.5;
  }

  vec2 cover(vec2 uv, float imgAspect, float planeAspect, vec2 focus) {
    vec2 s = vec2(1.0);
    if (planeAspect > imgAspect) s.y = imgAspect / planeAspect;
    return clamp((uv - 0.5) * s + focus, vec2(0.0), vec2(1.0));
  }

  float hash(vec2 p) {
    return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453);
  }

  vec3 effect(sampler2D tex, float mode, float rotAmt, float imgAspect, vec2 uv, float t, float hold, vec2 m, vec2 focus) {
    return texture2D(tex, cover(uv, imgAspect, uPlaneAspect, focus)).rgb;
  }

  void main() {
    vec2 uv = vUv;
    float t = uTime * mix(1.0, 0.0, uReduce);
    vec3 a = effect(uTexA, uModeA, uRotA, uAspectA, uv, t, uHold, uMouse, uFocusA);
    float m = smoothstep(0.0, 1.0, uMix);
    if (m > 0.001) {
      vec3 b = effect(uTexB, uModeB, uRotB, uAspectB, uv, t, uHold, uMouse, uFocusB);
      a = mix(a, b, m);
    }
    gl_FragColor = vec4(min(max(a, 0.0), vec3(1.0)), 1.0);
  }
`;

export const glowFrag = /* glsl */ `
  precision highp float;
  varying vec2 vUv;
  uniform vec3 uColor;
  uniform float uTime;
  void main() {
    float d = length(vUv - 0.5) * 2.0;
    float a = pow(max(0.0, 1.0 - d), 2.6);
    float pulse = 0.85 + 0.15 * sin(uTime * 2.0);
    gl_FragColor = vec4(uColor, a * pulse);
  }
`;
