import { useEffect, useRef } from "react";
import { openOnGpu } from "../lib/webgl";

const VERTEX = "attribute vec2 a; void main(){ gl_Position = vec4(a, 0.0, 1.0); }";
const FPS = 30;

interface ShaderCanvasProps {
  /** Fragment shader. Gets u_res (px), u_time (s) and u_density (device px per CSS px). */
  fragment: string;
  /** Extra uniforms. Keep the object stable between renders. */
  uniforms?: Record<string, number | number[]>;
  /** Uniforms that change: read before every frame. Arrays are vec3s. */
  live?: () => Record<string, number | number[]>;
  /** False draws exactly one still frame. */
  animate?: boolean;
  speed?: number;
  maxDensity?: number;
  className?: string;
}

/**
 * One full-size fragment shader in raw WebGL. Runs at 30 fps (these are textures,
 * not games) and only while on screen. Without a GPU it's simply transparent.
 */
export default function ShaderCanvas({ fragment, uniforms, live, animate = true, speed = 1, maxDensity = 1.5, className = "block h-full w-full" }: ShaderCanvasProps) {
  const canvasRef = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    const gl = canvas && openOnGpu(canvas, "webgl", {});
    if (!canvas || !gl) return;

    const compile = (type: number, source: string) => {
      const shader = gl.createShader(type)!;
      gl.shaderSource(shader, source);
      gl.compileShader(shader);
      return shader;
    };
    const vs = compile(gl.VERTEX_SHADER, VERTEX);
    const fs = compile(gl.FRAGMENT_SHADER, fragment);
    const program = gl.createProgram();
    gl.attachShader(program, vs);
    gl.attachShader(program, fs);
    gl.linkProgram(program);
    if (!gl.getProgramParameter(program, gl.LINK_STATUS)) {
      console.error("Shader failed:", gl.getShaderInfoLog(fs) || gl.getProgramInfoLog(program));
      return;
    }
    gl.useProgram(program);

    const buffer = gl.createBuffer();
    gl.bindBuffer(gl.ARRAY_BUFFER, buffer);
    gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW);
    const corner = gl.getAttribLocation(program, "a");
    gl.enableVertexAttribArray(corner);
    gl.vertexAttribPointer(corner, 2, gl.FLOAT, false, 0, 0);

    const at = (name: string) => gl.getUniformLocation(program, name);
    const set = (values: Record<string, number | number[]>) => {
      for (const [name, value] of Object.entries(values)) {
        if (typeof value === "number") gl.uniform1f(at(name), value);
        else gl.uniform3fv(at(name), value);
      }
    };
    set(uniforms ?? {});
    const uTime = at("u_time");
    const density = Math.min(window.devicePixelRatio || 1, maxDensity);
    gl.uniform1f(at("u_density"), density);

    const started = performance.now();
    const draw = () => {
      if (live) set(live());
      gl.uniform1f(uTime, ((performance.now() - started) / 1000) * speed);
      gl.drawArrays(gl.TRIANGLES, 0, 3);
    };
    const resize = () => {
      canvas.width = Math.max(1, Math.round(canvas.clientWidth * density));
      canvas.height = Math.max(1, Math.round(canvas.clientHeight * density));
      gl.viewport(0, 0, canvas.width, canvas.height);
      gl.uniform2f(at("u_res"), canvas.width, canvas.height);
      draw();
    };

    let raf = 0;
    let timer = 0;
    let running = false;
    let onScreen = false;
    const loop = () => {
      draw();
      timer = window.setTimeout(() => (raf = requestAnimationFrame(loop)), 1000 / FPS);
    };
    const update = () => {
      const shouldRun = animate && onScreen && !document.hidden;
      if (shouldRun === running) return;
      running = shouldRun;
      if (running) loop();
      else {
        clearTimeout(timer);
        cancelAnimationFrame(raf);
      }
    };

    const resizing = new ResizeObserver(resize);
    resizing.observe(canvas);
    const watching = new IntersectionObserver(([entry]) => {
      onScreen = entry.isIntersecting;
      update();
    });
    watching.observe(canvas);
    document.addEventListener("visibilitychange", update);

    return () => {
      clearTimeout(timer);
      cancelAnimationFrame(raf);
      resizing.disconnect();
      watching.disconnect();
      document.removeEventListener("visibilitychange", update);
      gl.deleteBuffer(buffer);
      gl.deleteProgram(program);
      gl.deleteShader(vs);
      gl.deleteShader(fs);
    };
  }, [fragment, uniforms, live, animate, speed, maxDensity]);

  return <canvas ref={canvasRef} aria-hidden className={className} />;
}
