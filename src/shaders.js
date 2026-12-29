// GLSL ES 3.0 shaders for the visualizer.
// Fullscreen triangle (no vertex buffer needed — positions come from gl_VertexID).

export const VERT = `#version 300 es
void main() {
  vec2 pos;
  if (gl_VertexID == 0)      pos = vec2(-1.0, -1.0);
  else if (gl_VertexID == 1) pos = vec2(3.0, -1.0);
  else                       pos = vec2(-1.0, 3.0);
  gl_Position = vec4(pos, 0.0, 1.0);
}
`;

export const FRAG = `#version 300 es
precision highp float;

uniform vec2      u_resolution;
uniform float     u_time;
uniform sampler2D u_spectrum;  // 1024x1 R8, bass -> treble
uniform float     u_bass;      // 0..1 smoothed band energies
uniform float     u_mid;
uniform float     u_treble;
uniform float     u_level;     // 0..1 overall RMS
uniform float     u_beatStrength;  // strength of the last beat (0..1)
uniform float     u_beatAge;       // seconds since last beat
uniform int       u_palette;
uniform float     u_dropEnv;       // drop impact envelope (0..1, decays fast)
uniform float     u_buildTension;  // build-up tension (0..1, charges slowly)
uniform float     u_calm;          // breakdown calm (0..1, high = quiet section)
uniform float     u_section;       // 0=groove, 1=build, 2=drop, 3=breakdown

out vec4 outColor;

const float PI  = 3.14159265359;
const float TAU = 6.28318530718;

float hash(vec2 p) {
  vec3 p3 = fract(vec3(p.xyx) * 0.1031);
  p3 += dot(p3, p3.yzx + 33.33);
  return fract((p3.x + p3.y) * p3.z);
}

float noise(vec2 p) {
  vec2 i = floor(p);
  vec2 f = fract(p);
  f = f * f * (3.0 - 2.0 * f);
  float a = hash(i);
  float b = hash(i + vec2(1.0, 0.0));
  float c = hash(i + vec2(0.0, 1.0));
  float d = hash(i + vec2(1.0, 1.0));
  return mix(mix(a, b, f.x), mix(c, d, f.x), f.y);
}

float fbm(vec2 p) {
  float v = 0.0;
  float a = 0.5;
  mat2 rot = mat2(0.8, 0.6, -0.6, 0.8);
  for (int i = 0; i < 5; i++) {
    v += a * noise(p);
    p = rot * p * 2.02;
    a *= 0.5;
  }
  return v;
}

vec3 palette(float t) {
  vec3 a = vec3(0.5);
  vec3 b = vec3(0.5);
  vec3 c = vec3(1.0);
  vec3 d = vec3(0.00, 0.33, 0.67);
  if (u_palette == 1)      { c = vec3(1.0, 1.0, 1.0); d = vec3(0.00, 0.10, 0.20); }
  else if (u_palette == 2) { c = vec3(1.0, 0.7, 0.4); d = vec3(0.00, 0.15, 0.20); }
  else if (u_palette == 3) { c = vec3(1.0, 1.0, 0.5); d = vec3(0.80, 0.90, 0.30); }
  return a + b * cos(TAU * (c * t + d));
}

// Per-effect beat envelope: last beat's strength decaying at its own rate.
float beatEnv(float rate) {
  return u_beatStrength * exp(-u_beatAge * rate);
}

void main() {
  vec2 uv = (gl_FragCoord.xy * 2.0 - u_resolution) / min(u_resolution.x, u_resolution.y);

  // beat zoom punch + build tension contraction
  float punch = beatEnv(9.0);
  float buildZoom = 1.0 - 0.08 * u_buildTension;  // subtle zoom-in during build
  vec2 p = uv * (1.0 - 0.10 * punch) * buildZoom;

  float r   = length(p);
  float ang = atan(p.x, p.y);   // 0 at top, +-PI at bottom
  float a01 = abs(ang) / PI;    // 0 top -> 1 bottom, mirrored

  // ---------- background plasma ----------
  vec2 q = p * 2.2;
  float rot = u_time * 0.04;
  float cs = cos(rot), sn = sin(rot);
  q = mat2(cs, -sn, sn, cs) * q;
  vec2 warp = vec2(
    fbm(q + vec2(0.0, u_time * 0.10)),
    fbm(q + vec2(5.2, 1.3) - vec2(u_time * 0.08, 0.0))
  );
  float n = fbm(q + 1.2 * warp + u_treble * 0.5);

  vec3 col = palette(n * 1.4 + u_time * 0.015) * (0.05 + 0.20 * u_level + 0.10 * u_mid);
  col *= 0.15 + 0.85 * (1.0 - smoothstep(0.2, 2.0, r));

  // ---------- radial spectrum bars (ring layout) ----------
  float segs   = 48.0;
  float segIdx = min(floor(a01 * segs), segs - 1.0);
  float segF   = fract(a01 * segs);
  float binNorm = 1.0 - (segIdx + 0.5) / segs;   // log-freq texture: bass bottom, treble top
  float spec = texture(u_spectrum, vec2(binNorm, 0.5)).r;

  float kick = beatEnv(7.0);
  float inner  = 0.30;
  float barLen = inner + 0.04 + 0.52 * spec + 0.045 * kick;
  float d = r - barLen;
  float radial = (1.0 - smoothstep(-0.012, 0.03, d)) * smoothstep(inner - 0.03, inner + 0.02, r);
  float dc = abs(segF - 0.5) * 2.0;
  float lateral = 1.0 - smoothstep(0.60, 0.88, dc);
  float bars = radial * lateral;

  vec3 barCol = palette(0.15 + spec * 0.7 + u_time * 0.02);
  col += bars * barCol * (0.5 + 0.9 * spec + 0.8 * kick);

  // glow trailing the bars
  col += 0.12 * spec * exp(-max(d, 0.0) * 4.0) * lateral * smoothstep(inner - 0.05, inner + 0.05, r) * palette(0.5 + spec);

  // thin ring at the bar base
  float ringLine = exp(-abs(r - inner) * 80.0);
  col += ringLine * palette(0.55 + u_time * 0.03) * (0.20 + 0.40 * u_level + 0.50 * beatEnv(10.0));

  // ---------- center core ----------
  float coreBeat = beatEnv(8.0);
  float core = exp(-r * (13.0 - 5.5 * u_bass - 3.5 * coreBeat));
  col += core * (0.08 + 0.38 * u_bass + 0.25 * coreBeat) * (palette(0.6 + u_time * 0.05) * 0.6 + vec3(0.22));

  // ---------- beat shockwave (fast bright + slow wide) ----------
  float w1 = exp(-abs(r - u_beatAge * 2.4) * 30.0) * exp(-u_beatAge * 4.0);
  float w2 = exp(-abs(r - u_beatAge * 1.3) * 14.0) * exp(-u_beatAge * 2.2);
  col += (w1 * 0.55 + w2 * 0.30) * u_beatStrength * vec3(0.65, 0.80, 1.0);

  // ---------- drop impact shockwave ----------
  float dropWave = exp(-r * 3.0) * u_dropEnv;
  col += dropWave * vec3(1.0, 0.95, 0.9) * 0.8;

  // ---------- post ----------
  col *= 1.0 + 0.30 * beatEnv(13.0);                            // beat flash
  col *= 1.0 + 0.60 * u_dropEnv;                                // drop flash
  col *= 1.0 - 0.40 * u_calm;                                   // breakdown dim
  col *= 1.0 - 0.50 * smoothstep(0.50, 1.60, r);               // vignette
  col += (hash(gl_FragCoord.xy + fract(u_time) * 100.0) - 0.5) * 0.025;  // grain
  col = col / (1.0 + 0.55 * col);                              // soft tonemap
  col = pow(max(col, vec3(0.0)), vec3(0.85));

  outColor = vec4(col, 1.0);
}
`;