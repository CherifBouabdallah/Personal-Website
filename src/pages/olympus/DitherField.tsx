import { useMemo } from "react";
import ShaderCanvas from "../../components/ShaderCanvas";

/** Two-tone animated Bayer-dither noise, drawn as dots. */
const FRAGMENT = `
#ifdef GL_FRAGMENT_PRECISION_HIGH
precision highp float;
#else
precision mediump float;
#endif
uniform vec2 u_res;
uniform float u_time;
uniform float u_density;
uniform float u_size;

float hash(vec2 p) { return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453123); }

float noise(vec2 p) {
  vec2 i = floor(p); vec2 f = fract(p);
  vec2 u = f * f * (3.0 - 2.0 * f);
  return mix(mix(hash(i), hash(i + vec2(1.0, 0.0)), u.x),
             mix(hash(i + vec2(0.0, 1.0)), hash(i + vec2(1.0, 1.0)), u.x), u.y);
}

float fbm(vec2 p) {
  float v = 0.0; float a = 0.5;
  for (int i = 0; i < 4; i++) { v += a * noise(p); p *= 2.0; a *= 0.5; }
  return v;
}

float bayer4(vec2 cell) {
  vec2 m = floor(mod(cell, 4.0));
  int idx = int(m.x) + int(m.y) * 4;
  float b = 0.0;
  if (idx == 0) b = 0.0;  else if (idx == 1) b = 8.0;  else if (idx == 2) b = 2.0;  else if (idx == 3) b = 10.0;
  else if (idx == 4) b = 12.0; else if (idx == 5) b = 4.0;  else if (idx == 6) b = 14.0; else if (idx == 7) b = 6.0;
  else if (idx == 8) b = 3.0;  else if (idx == 9) b = 11.0; else if (idx == 10) b = 1.0; else if (idx == 11) b = 9.0;
  else if (idx == 12) b = 15.0; else if (idx == 13) b = 7.0; else if (idx == 14) b = 13.0; else b = 5.0;
  return (b + 0.5) / 16.0;
}

uniform vec3 u_ink;
uniform vec3 u_paper;

void main() {
  float pixel = max(1.0, floor(u_size * u_density + 0.5));
  vec2 cell = floor(gl_FragCoord.xy / pixel);
  vec2 uv = (cell * pixel) / u_res;
  uv.x *= u_res.x / u_res.y;
  float v = fbm(uv * 3.0 + vec2(u_time * 0.06, u_time * 0.03));
  v = smoothstep(0.35, 0.75, v);
  float ink = step(bayer4(cell), v);
  // shrink each cell into a centered dot
  ink *= 1.0 - smoothstep(0.3, 0.38, length(fract(gl_FragCoord.xy / pixel) - 0.5));
  gl_FragColor = vec4(mix(u_paper, u_ink, ink), 1.0);
}
`;

const hexToRgb = (hex: string) => [1, 3, 5].map((i) => parseInt(hex.slice(i, i + 2), 16) / 255);

interface DitherFieldProps {
  animate: boolean;
  /** CSS px per dot. */
  pixelSize: number;
  speed: number;
  ink: string;
  paper: string;
}

export default function DitherField({ animate, pixelSize, speed, ink, paper }: DitherFieldProps) {
  const uniforms = useMemo(
    () => ({ u_size: pixelSize, u_ink: hexToRgb(ink), u_paper: hexToRgb(paper) }),
    [pixelSize, ink, paper],
  );
  return <ShaderCanvas fragment={FRAGMENT} uniforms={uniforms} animate={animate} speed={speed} />;
}
