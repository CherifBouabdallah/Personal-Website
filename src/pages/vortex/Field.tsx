import { useEffect, useRef } from "react";
import { useMotionPrefs } from "../../lib/motion";
import { openOnGpu } from "../../lib/webgl";

export const MAX_PARTICLES = 40_000;
const DELAYS = 12;

/**
 * A whirlpool of light seen from an angle. No simulation: each particle's place
 * is a formula of time (it spirals in along r, faster near the drain, and starts
 * over), so the CPU does nothing and any count costs the same code. The outer
 * water learns late that the center moved, which is what bends the whole thing
 * when the cursor drags it around.
 */
const VERTEX = `#version 300 es
layout(location = 0) in vec4 a_seed;
layout(location = 1) in float a_tail; // 0 at the head of the streak, 1 at its tail
uniform float u_aspect;
uniform float u_flow;
uniform float u_spin;
uniform float u_scale;
uniform vec2 u_center[${DELAYS}]; // where the drain was, newest first
out float v_light;
out float v_heat;

void main() {
  float late = a_tail * (0.010 + 0.012 * a_seed.y);
  float life = fract(a_seed.x + u_flow * (0.35 + 0.65 * a_seed.y)) - late;
  life = clamp(life, 0.0, 1.0);
  float r = mix(1.5, 0.035, pow(life, 0.62)) * (0.9 + 0.2 * a_seed.w);
  float angle = a_seed.z * 6.2832 - 2.9 * log(r) + u_spin * (0.5 + 0.12 / (r + 0.12)) - a_tail * 0.035 / (r + 0.1);

  vec3 p = vec3(cos(angle) * r, -0.085 / (r + 0.09) + (a_seed.w - 0.5) * 0.05, sin(angle) * r);
  float depth = 1.0 / (1.75 + p.z * 0.55);
  vec2 at = vec2(p.x, p.z * 0.46 + p.y * 0.8) * depth * 1.5 * u_scale;
  at.y = -at.y * -1.0;

  float when = clamp(r / 1.5, 0.0, 1.0) * float(${DELAYS - 1});
  int i = int(when);
  vec2 center = mix(u_center[i], u_center[min(i + 1, ${DELAYS - 1})], fract(when));

  gl_Position = vec4((at.x + center.x) / u_aspect, at.y + center.y, 0.0, 1.0);
  v_heat = smoothstep(0.75, 0.1, r);
  v_light = smoothstep(0.0, 0.12, life) * (1.0 - smoothstep(0.9, 1.0, life)) * (0.35 + 0.65 * depth * 1.75) * (1.0 - a_tail * 0.9) * (0.35 + 0.65 * a_seed.w);
}`;

const FRAGMENT = `#version 300 es
precision mediump float;
in float v_light;
in float v_heat;
uniform vec3 u_cool;
uniform vec3 u_hot;
uniform float u_strength;
out vec4 color;
void main() { color = vec4(mix(u_cool, u_hot, v_heat) * v_light * u_strength, 1.0); }`;

type Rgb = [number, number, number];

export interface FieldLook {
  background: Rgb;
  cool: Rgb;
  hot: Rgb;
}

interface FieldProps {
  look: FieldLook;
  count?: number;
  speed?: number;
  /** Resting place of the drain: x and y from -1 to 1, y up. */
  at?: [number, number];
  scale?: number;
}

function start(canvas: HTMLCanvasElement) {
  const gl = openOnGpu(canvas, "webgl2", { alpha: false });
  if (!gl) return null;
  const program = gl.createProgram();
  for (const [type, source] of [[gl.VERTEX_SHADER, VERTEX], [gl.FRAGMENT_SHADER, FRAGMENT]] as const) {
    const shader = gl.createShader(type)!;
    gl.shaderSource(shader, source);
    gl.compileShader(shader);
    gl.attachShader(program, shader);
  }
  gl.linkProgram(program);
  if (!gl.getProgramParameter(program, gl.LINK_STATUS)) {
    console.error("Field shader failed:", gl.getProgramInfoLog(program));
    return null;
  }
  gl.useProgram(program);

  const data = new Float32Array(MAX_PARTICLES * 2 * 5);
  for (let i = 0; i < MAX_PARTICLES; i++) {
    const seed = [Math.random(), Math.random(), Math.random(), Math.random()];
    data.set([...seed, 0, ...seed, 1], i * 10);
  }
  gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer());
  gl.bufferData(gl.ARRAY_BUFFER, data, gl.STATIC_DRAW);
  gl.enableVertexAttribArray(0);
  gl.vertexAttribPointer(0, 4, gl.FLOAT, false, 20, 0);
  gl.enableVertexAttribArray(1);
  gl.vertexAttribPointer(1, 1, gl.FLOAT, false, 20, 16);
  gl.enable(gl.BLEND);
  gl.blendFunc(gl.ONE, gl.ONE);

  const names = ["u_aspect", "u_flow", "u_spin", "u_scale", "u_center", "u_cool", "u_hot", "u_strength"] as const;
  const at = Object.fromEntries(names.map((name) => [name, gl.getUniformLocation(program, name)])) as Record<(typeof names)[number], WebGLUniformLocation | null>;
  return { gl, at };
}

export default function Field({ look, count = 16_000, speed = 1, at = [0, 0], scale = 1 }: FieldProps) {
  const hostRef = useRef<HTMLDivElement>(null);
  const { reduced } = useMotionPrefs();
  // Read by the loop, so changing them doesn't restart it.
  const settings = useRef({ look, count, speed, at, scale });
  settings.current = { look, count, speed, at, scale };

  useEffect(() => {
    const host = hostRef.current!;
    // A lost context can't come back on the same canvas: each mount gets its own.
    const canvas = host.appendChild(document.createElement("canvas"));
    canvas.className = "absolute inset-0 h-full w-full";
    const field = start(canvas);
    if (!field) return () => canvas.remove();
    const { gl, at: uniform } = field;

    let raf = 0;
    let last = 0;
    let flow = 3;
    let spin = 0;
    let pace = settings.current.speed;
    let onScreen = false;
    const pointer = { x: 0, y: 0, inside: false };
    const center = { x: settings.current.at[0], y: settings.current.at[1] };
    const history: number[] = Array.from({ length: 48 }, () => [center.x, center.y]).flat();
    const color = { background: [...look.background], cool: [...look.cool], hot: [...look.hot] };
    const trail = new Float32Array(DELAYS * 2);

    const draw = (dt: number) => {
      const { look, count, speed, at, scale } = settings.current;
      const aspect = canvas.width / canvas.height;
      const ease = 1 - Math.exp(-dt * 2.4);
      pace += (speed - pace) * ease;
      flow += dt * 0.085 * pace;
      spin += dt * 1.15 * pace;

      const restX = at[0] * aspect;
      const goalX = pointer.inside ? restX + (pointer.x * aspect - restX) * 0.45 : restX;
      const goalY = pointer.inside ? at[1] + (pointer.y - at[1]) * 0.45 : at[1];
      center.x += (goalX - center.x) * ease;
      center.y += (goalY - center.y) * ease;
      history.unshift(center.x, center.y);
      history.length = 96;
      for (let i = 0; i < DELAYS; i++) {
        trail[i * 2] = history[i * 8];
        trail[i * 2 + 1] = history[i * 8 + 1];
      }
      // Wallpapers melt into each other.
      for (const key of ["background", "cool", "hot"] as const) {
        look[key].forEach((value, i) => (color[key][i] += (value - color[key][i]) * (dt ? ease : 1)));
      }

      gl.viewport(0, 0, canvas.width, canvas.height);
      gl.clearColor(color.background[0], color.background[1], color.background[2], 1);
      gl.clear(gl.COLOR_BUFFER_BIT);
      gl.uniform1f(uniform.u_aspect, aspect);
      gl.uniform1f(uniform.u_flow, flow);
      gl.uniform1f(uniform.u_spin, spin);
      gl.uniform1f(uniform.u_scale, scale);
      gl.uniform2fv(uniform.u_center, trail);
      gl.uniform3fv(uniform.u_cool, color.cool);
      gl.uniform3fv(uniform.u_hot, color.hot);
      // More particles, each a little dimmer: the picture keeps its brightness.
      gl.uniform1f(uniform.u_strength, Math.min(1, 0.55 * Math.sqrt(16_000 / count)));
      gl.drawArrays(gl.LINES, 0, Math.min(count, MAX_PARTICLES) * 2);
    };

    const tick = (now: number) => {
      raf = requestAnimationFrame(tick);
      const dt = Math.min((now - last) / 1000, 0.05);
      last = now;
      if (dt > 0) draw(dt);
    };
    const update = () => {
      const run = onScreen && !document.hidden && !reduced;
      if (run && !raf) {
        last = performance.now();
        raf = requestAnimationFrame(tick);
      } else if (!run && raf) {
        cancelAnimationFrame(raf);
        raf = 0;
      }
    };
    const onPointerMove = (e: PointerEvent) => {
      const { left, top, width, height } = host.getBoundingClientRect();
      pointer.x = ((e.clientX - left) / width) * 2 - 1;
      pointer.y = 1 - ((e.clientY - top) / height) * 2;
      pointer.inside = Math.abs(pointer.x) < 1 && Math.abs(pointer.y) < 1;
    };

    const resizing = new ResizeObserver(() => {
      const density = Math.min(window.devicePixelRatio || 1, 1.5);
      canvas.width = Math.max(1, Math.round(host.clientWidth * density));
      canvas.height = Math.max(1, Math.round(host.clientHeight * density));
      draw(0);
    });
    resizing.observe(host);
    const watching = new IntersectionObserver(([entry]) => {
      onScreen = entry.isIntersecting;
      update();
    });
    watching.observe(host);
    window.addEventListener("pointermove", onPointerMove, { passive: true });
    document.addEventListener("visibilitychange", update);

    return () => {
      cancelAnimationFrame(raf);
      resizing.disconnect();
      watching.disconnect();
      window.removeEventListener("pointermove", onPointerMove);
      document.removeEventListener("visibilitychange", update);
      gl.getExtension("WEBGL_lose_context")?.loseContext();
      canvas.remove();
    };
    // `look` only sets the first colors; later ones arrive through settings.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [reduced]);

  return <div ref={hostRef} aria-hidden className="absolute inset-0 overflow-hidden" style={{ background: `rgb(${look.background.map((v) => v * 255).join(" ")})` }} />;
}
