import { useCallback, useEffect, useRef } from "react";
import ShaderCanvas from "../../components/ShaderCanvas";
import { useMotionPrefs } from "../../lib/motion";

const TRAIL = 18;
/** Seconds before wiped glass fogs over again. */
const FOG_BACK_S = 3.2;

/**
 * Mist over the whole opening: it rolls, thins out as the page opens, and the
 * cursor wipes it like a hand on a window. The last TRAIL places the cursor
 * passed are kept as (x, y, how clear it still is).
 */
const FRAGMENT = `
precision highp float;
uniform vec2 u_res;
uniform float u_time;
uniform vec3 u_trail[${TRAIL}];

float hash(vec2 p) { return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453); }
float noise(vec2 p) {
  vec2 i = floor(p), f = fract(p);
  f = f * f * (3.0 - 2.0 * f);
  return mix(mix(hash(i), hash(i + vec2(1, 0)), f.x), mix(hash(i + vec2(0, 1)), hash(i + vec2(1, 1)), f.x), f.y);
}
float fbm(vec2 p) {
  float v = 0.0, a = 0.5;
  for (int i = 0; i < 5; i++) { v += a * noise(p); p = p * 2.03 + 7.1; a *= 0.5; }
  return v;
}

void main() {
  vec2 uv = gl_FragCoord.xy / u_res;
  float aspect = u_res.x / u_res.y;
  vec2 p = vec2(uv.x * aspect, uv.y);

  vec2 curl = vec2(fbm(p * 1.4 + vec2(0.0, -u_time * 0.10)), fbm(p * 1.4 + vec2(5.2, -u_time * 0.08)));
  float mist = fbm(p * vec2(1.7, 1.2) + curl * 1.6 + vec2(u_time * 0.03, -u_time * 0.13));
  mist = smoothstep(0.32, 0.86, mist);

  // Pools at the bottom, hangs at the edges.
  float hang = 0.36 + 0.5 * pow(1.0 - uv.y, 2.0) + 0.22 * smoothstep(0.25, 0.75, abs(uv.x - 0.5) * 1.4);
  float opening = 1.0 - smoothstep(0.0, 3.4, u_time);
  float alpha = mist * hang + opening * (0.55 + 0.4 * mist);

  float clear = 0.0;
  for (int i = 0; i < ${TRAIL}; i++) {
    vec2 d = p - vec2(u_trail[i].x * aspect, u_trail[i].y);
    clear = max(clear, u_trail[i].z * exp(-dot(d, d) / 0.014));
  }
  // Fog gathers a little where the hand pushed it.
  alpha *= 1.0 - 0.96 * smoothstep(0.08, 0.75, clear);
  alpha = clamp(alpha, 0.0, 0.92);
  gl_FragColor = vec4(vec3(0.80, 0.75, 0.69) * alpha, alpha);
}`;

export default function Mist() {
  const { reduced } = useMotionPrefs();
  const hostRef = useRef<HTMLDivElement>(null);
  const trail = useRef<{ x: number; y: number; at: number }[]>([]);

  useEffect(() => {
    const host = hostRef.current;
    if (!host || reduced) return;
    const wipe = (e: PointerEvent) => {
      const { left, top, width, height } = host.getBoundingClientRect();
      const x = (e.clientX - left) / width;
      const y = 1 - (e.clientY - top) / height;
      if (x < 0 || x > 1 || y < 0 || y > 1) return;
      const last = trail.current.at(-1);
      // Same place: keep it clear. Further on: leave the old one to fog over.
      if (last && Math.hypot((x - last.x) * (width / height), y - last.y) < 0.045) last.at = performance.now();
      else trail.current = [...trail.current.slice(1 - TRAIL), { x, y, at: performance.now() }];
    };
    window.addEventListener("pointermove", wipe, { passive: true });
    return () => window.removeEventListener("pointermove", wipe);
  }, [reduced]);

  const live = useCallback(() => {
    const now = performance.now();
    const values = new Array<number>(TRAIL * 3).fill(0);
    trail.current.forEach(({ x, y, at }, i) => {
      const left = Math.max(0, 1 - (now - at) / 1000 / FOG_BACK_S);
      values.splice(i * 3, 3, x, y, left * left * (3 - 2 * left));
    });
    return { u_trail: values };
  }, []);

  return (
    <div ref={hostRef} aria-hidden className="pointer-events-none absolute inset-0">
      {/* Half resolution: it's fog. The still version skips the fogged-up opening. */}
      {!reduced && <ShaderCanvas fragment={FRAGMENT} live={live} maxDensity={0.5} />}
    </div>
  );
}
