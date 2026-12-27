// A wet window at night: soft street lights behind sliding drops, and yokai fire that rises with uSpirit.
precision highp float;
uniform float uTime;
uniform vec2 uRes;
uniform float uSpirit;
varying vec2 vUv;

float hash(float n) { return fract(sin(n * 91.345) * 47453.5453); }
float hash2(vec2 p) { p = fract(p * vec2(123.34, 345.45)); p += dot(p, p + 34.345); return fract(p.x * p.y); }
float noise(vec2 p) {
  vec2 i = floor(p), f = fract(p);
  f = f * f * (3.0 - 2.0 * f);
  return mix(mix(hash2(i), hash2(i + vec2(1, 0)), f.x), mix(hash2(i + vec2(0, 1)), hash2(i + vec2(1, 1)), f.x), f.y);
}

vec3 street(vec2 p, float blur) {
  // Night air: lighter near the horizon, then the river bank.
  vec3 c = mix(vec3(0.0015, 0.006, 0.0085), vec3(0.009, 0.036, 0.04), smoothstep(0.75, -0.15, p.y));
  c *= mix(0.45, 1.0, smoothstep(-0.55, -0.12, p.y));
  for (float i = 0.0; i < 22.0; i++) {
    vec2 at = vec2((hash(i) - 0.5) * 2.5, -0.2 + (hash(i + 20.0) - 0.4) * 0.34);
    float r = mix(0.018, 0.085, hash(i + 40.0)) * mix(0.55, 1.0, blur);
    float d = length(p - at);
    float disc = smoothstep(r, r * mix(0.5, 0.86, blur), d) * (0.6 + 0.4 * smoothstep(r * 0.4, r, d));
    vec3 tint = mix(vec3(1.0, 0.56, 0.2), vec3(0.62, 0.95, 0.86), step(0.68, hash(i + 60.0)));
    c += tint * disc * mix(0.06, 0.4, hash(i + 80.0));
    // The same light, long and broken, on the wet road.
    vec2 q = vec2(p.x - at.x, p.y + 0.55);
    c += tint * 0.045 * exp(-q.x * q.x * 260.0) * smoothstep(0.32, 0.0, abs(q.y)) * (0.4 + noise(vec2(i, p.y * 34.0)));
  }
  // The dead radio tower. Its warning light should be off.
  vec2 t = p - vec2(0.52, -0.08);
  float width = mix(0.055, 0.004, clamp(t.y / 0.62, 0.0, 1.0));
  float leg = smoothstep(0.007, 0.0, abs(abs(t.x) - width)) + 0.5 * smoothstep(0.1, 0.0, abs(fract(t.y * 13.0) - 0.5)) * step(abs(t.x), width);
  c *= 1.0 - 0.8 * leg * step(0.0, t.y) * step(t.y, 0.62);
  c += vec3(1.0, 0.09, 0.05) * exp(-dot(t - vec2(0, 0.63), t - vec2(0, 0.63)) * 900.0) * pow(0.5 + 0.5 * sin(uTime * 1.6), 3.0) * 0.8;
  return c;
}

vec3 onibi(vec2 p) {
  vec3 c = vec3(0);
  for (float i = 0.0; i < 5.0; i++) {
    float t = uTime * (0.16 + 0.05 * i) + i * 11.0;
    vec2 at = vec2(sin(t) * (0.45 + 0.13 * i), -0.12 + 0.3 * sin(t * 0.7 + i));
    vec2 q = p - at;
    q.x += (noise(vec2(q.y * 9.0 - uTime * 2.2, i)) - 0.5) * 0.09 * smoothstep(-0.02, 0.2, q.y);
    float body = exp(-(q.x * q.x * 1700.0 + pow(max(q.y, 0.0), 2.0) * 130.0 + pow(min(q.y, 0.0), 2.0) * 1100.0));
    c += vec3(0.35, 0.95, 0.85) * body + vec3(0.05, 0.42, 0.4) * exp(-dot(q, q) * 60.0) * 0.4;
  }
  return c;
}

// xy: how far a drop bends the view, z: how much of a drop is here.
vec3 drops(vec2 p, float scale, float seed) {
  vec2 cell = vec2(7.0, 2.2) * scale;
  vec2 q = p * cell;
  float column = floor(q.x);
  q.y += uTime * (0.13 + 0.17 * hash(column + seed)) + hash(column * 3.1 + seed) * 9.0;
  vec2 id = vec2(column, floor(q.y));
  vec2 f = fract(q) - 0.5;
  float n = hash2(id + seed);
  float wobble = (n - 0.5) * 0.5 + sin(p.y * 26.0 + n * 6.3) * 0.045;
  float y = -0.3 + 0.12 * sin(uTime * 0.7 + n * 6.3);
  vec2 d = (f - vec2(wobble, y)) / cell;
  float r = 0.011 * (0.55 + n) / sqrt(scale);
  float drop = smoothstep(r, r * 0.35, length(d * vec2(1.0, 0.8)));
  float trail = smoothstep(r * 0.55, 0.0, abs(d.x)) * smoothstep(y, y + 0.08, f.y) * smoothstep(0.5, 0.0, f.y);
  float bead = smoothstep(r * 0.42, 0.0, length(vec2(d.x, (fract(f.y * 7.0) - 0.5) / 7.0 / cell.y))) * trail;
  float on = step(0.42, n);
  return vec3((d * drop * 26.0 + d * bead * 20.0) * on, max(drop, max(bead, trail * 0.28)) * on);
}

void main() {
  vec2 p = (vUv - 0.5) * vec2(uRes.x / uRes.y, 1.0);
  vec3 a = drops(p, 1.0, 1.0) + drops(p * 1.0 + 3.7, 1.9, 7.0);
  vec2 g = p * 62.0;
  vec2 gi = floor(g);
  float still = hash2(gi);
  vec2 gd = fract(g) - 0.5 - (vec2(still, hash2(gi + 9.0)) - 0.5) * 0.5;
  float mist = smoothstep(0.2 * still, 0.05 * still, length(gd)) * step(0.72, still);
  vec2 bend = a.xy + gd * mist * 0.35;
  float wet = clamp(a.z + mist, 0.0, 1.0);
  vec2 view = p - bend;
  vec3 c = street(view, 1.0 - wet * 0.85) + onibi(view) * uSpirit;
  c += wet * vec3(0.004, 0.011, 0.012);
  c *= 1.0 - 0.6 * min(dot(p, p), 1.0);
  c += (hash2(gl_FragCoord.xy + fract(uTime)) - 0.5) * 0.006;
  gl_FragColor = vec4(c, 1.0);
  #include <colorspace_fragment>
}
