import ShaderCanvas from "../../components/ShaderCanvas";
import { useMotionPrefs } from "../../lib/motion";

/** Steam off the bowl: noise carried upward, twisting and thinning as it rises. */
const FRAGMENT = `
precision highp float;
uniform vec2 u_res;
uniform float u_time;

float hash(vec2 p) { return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453); }
float noise(vec2 p) {
  vec2 i = floor(p), f = fract(p);
  f = f * f * (3.0 - 2.0 * f);
  return mix(mix(hash(i), hash(i + vec2(1, 0)), f.x), mix(hash(i + vec2(0, 1)), hash(i + vec2(1, 1)), f.x), f.y);
}
float fbm(vec2 p) {
  float v = 0.0, a = 0.5;
  for (int i = 0; i < 4; i++) { v += a * noise(p); p = p * 2.03 + 7.1; a *= 0.5; }
  return v;
}

void main() {
  vec2 uv = gl_FragCoord.xy / u_res;
  float up = clamp((uv.y - 0.36) / 0.64, 0.0, 1.0);        // 0 at the broth, 1 at the top
  float twist = (fbm(vec2(uv.y * 2.2 - u_time * 0.22, u_time * 0.07)) - 0.47) * up * 0.7;
  float x = uv.x - 0.5 - twist;
  float width = 0.22 + up * 0.22;
  float plume = exp(-x * x / (width * width));
  float body = fbm(vec2(x * 5.0, uv.y * 2.6 - u_time * 0.42) + fbm(vec2(x * 3.0, uv.y * 2.0 - u_time * 0.25)) * 1.4);
  float wisps = smoothstep(0.3, 0.8, body);
  float alpha = wisps * plume * smoothstep(0.0, 0.18, up) * (1.0 - smoothstep(0.4, 1.0, up)) * 0.85;
  gl_FragColor = vec4(vec3(1.0, 0.96, 0.9) * alpha, alpha);
}`;

export default function Steam() {
  const { reduced } = useMotionPrefs();
  return (
    <ShaderCanvas
      fragment={FRAGMENT}
      animate={!reduced}
      maxDensity={1}
      className="pointer-events-none absolute inset-0 h-full w-full"
    />
  );
}
