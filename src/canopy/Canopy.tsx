import { useEffect, useRef } from "react";
import { useMotionPrefs } from "../lib/motion";
import { createAir } from "./air";
import { createRenderer } from "./renderer";
import { lightAt } from "./sun";
import { siteTime } from "./time";

const RISE_S = 2.8;
/** Slower than this for a while and the device gets fewer pixels, then a still picture. */
const SLOW_FRAME_MS = 26;
const DENSITIES = [1, 0.6];

const damp = (value: number, target: number, rate: number, dt: number) =>
  target + (value - target) * Math.exp(-rate * dt);

/**
 * Sunlight through leaves, over the whole page. It stays put while the page
 * slides underneath, like paper under a tree. Anything below z-10 is lit and
 * shaded by it; text people read sits above, at z-20.
 */
export default function Canopy() {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const { reduced } = useMotionPrefs();

  useEffect(() => {
    // StrictMode and hot reload mount twice, and a lost context can't come back
    // on the same canvas: each mount gets its own.
    const host = canvasRef.current!;
    const canvas = host.cloneNode() as HTMLCanvasElement;
    host.after(canvas);
    const renderer = createRenderer(canvas);
    if (!renderer) return () => canvas.remove();

    const root = document.getElementById("root")!;
    let raf = 0;
    let last = 0;
    let time = 0;
    let wind = 40;
    let gust = 0.6;
    let rise = reduced ? 1 : 0;
    let scrollY = window.scrollY;
    let density = 0;
    let slowness = 0;
    let light = lightAt(siteTime());
    const air = createAir();
    const pointer = { x: -1, y: -1, targetX: -1, targetY: -1, energy: 0 };

    const paper = () => {
      const rect = document.getElementById("portfolio")?.getBoundingClientRect();
      const height = canvas.clientHeight || 1;
      return rect ? { top: rect.top / height, bottom: rect.bottom / height } : { top: -9, bottom: -9 };
    };
    const draw = () => renderer.draw({ time, wind, gust, rise, pointer, air: air.bend, paper: paper(), light });

    const resize = () => {
      renderer.resize(canvas.clientWidth, canvas.clientHeight, DENSITIES[density]);
      draw();
    };

    const tick = (now: number) => {
      raf = requestAnimationFrame(tick);
      const elapsed = now - last;
      last = now;
      // A project preview covers the page (and makes it inert): leave it the graphics card.
      if (elapsed <= 0 || root.inert) return;
      const dt = Math.min(elapsed / 1000, 0.05);

      time += dt;
      rise = Math.min(1, rise + dt / RISE_S);
      const scrolled = Math.abs(window.scrollY - scrollY) / (dt * 1000);
      scrollY = window.scrollY;
      gust = damp(gust, Math.min(1, scrolled * 0.35), scrolled > gust ? 2.2 : 0.9, dt);
      wind += dt * (0.8 + gust * 2.4);
      const { x, y } = pointer;
      pointer.x = damp(x, pointer.targetX, 9, dt);
      pointer.y = damp(y, pointer.targetY, 9, dt);
      const vx = (pointer.x - x) / dt;
      const vy = (pointer.y - y) / dt;
      air.step(dt, canvas.clientWidth / canvas.clientHeight, pointer.x, pointer.y, vx, vy);
      // How much the fireflies notice the cursor.
      pointer.energy = damp(pointer.energy, Math.min(1, Math.hypot(vx, vy) * 2), 1.2, dt);
      renderer.draw({ time, wind, gust, rise: 1 - Math.pow(1 - rise, 3), pointer, air: air.bend, paper: paper(), light });

      // A dropped frame is nothing; three seconds of them means a slow device.
      slowness = elapsed > 250 ? slowness : damp(slowness, elapsed > SLOW_FRAME_MS ? 1 : 0, 0.5, dt);
      if (time > 4 && slowness > 0.8) {
        slowness = 0;
        if (density < DENSITIES.length - 1) {
          density += 1;
          resize();
        } else if (rise === 1) {
          stop();
        }
      }
    };

    const start = () => {
      if (raf || reduced || document.hidden) return;
      last = performance.now();
      raf = requestAnimationFrame(tick);
    };
    const stop = () => {
      cancelAnimationFrame(raf);
      raf = 0;
    };

    const onPointerMove = (e: PointerEvent) => {
      if (e.pointerType === "touch") return;
      const x = e.clientX / canvas.clientHeight;
      const y = e.clientY / canvas.clientHeight;
      if (pointer.targetX < 0) Object.assign(pointer, { x, y });
      pointer.targetX = x;
      pointer.targetY = y;
    };
    const onVisibility = () => (document.hidden ? stop() : start());
    // Without the loop, the still picture must follow the paper's edge itself.
    const onScroll = () => !raf && draw();

    const observer = new ResizeObserver(resize);
    observer.observe(canvas);
    const clock = setInterval(() => {
      light = lightAt(siteTime());
      if (!raf) draw();
    }, 60_000);
    window.addEventListener("pointermove", onPointerMove, { passive: true });
    window.addEventListener("scroll", onScroll, { passive: true });
    document.addEventListener("visibilitychange", onVisibility);
    resize();
    start();

    return () => {
      stop();
      clearInterval(clock);
      observer.disconnect();
      window.removeEventListener("pointermove", onPointerMove);
      window.removeEventListener("scroll", onScroll);
      document.removeEventListener("visibilitychange", onVisibility);
      renderer.destroy();
      canvas.remove();
    };
  }, [reduced]);

  // lvh: on phones the browser's bars slide away without resizing the light.
  return (
    <div aria-hidden className="pointer-events-none fixed inset-x-0 top-0 z-10 h-lvh">
      <canvas ref={canvasRef} className="absolute inset-0 h-full w-full" />
    </div>
  );
}
