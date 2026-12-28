const SOFTWARE = /swiftshader|llvmpipe|softpipe|software|basic render/i;

let gpu: boolean | undefined;

/**
 * Whether a real graphics card does the drawing. failIfMajorPerformanceCaveat
 * alone isn't enough: Chrome hands out its software renderer anyway, so ask for
 * its name. Asked once, on a throwaway canvas: a canvas that has had a context
 * and lost it paints an opaque white box over the page.
 */
function hasGpu() {
  if (gpu === undefined) {
    const gl = document.createElement("canvas").getContext("webgl", { failIfMajorPerformanceCaveat: true });
    const info = gl?.getExtension("WEBGL_debug_renderer_info");
    gpu = gl !== null && !SOFTWARE.test(String(gl.getParameter(info ? info.UNMASKED_RENDERER_WEBGL : gl.RENDERER)));
    gl?.getExtension("WEBGL_lose_context")?.loseContext();
  }
  return gpu;
}

/**
 * A WebGL context, or null without a real graphics card: the browser would draw
 * on the CPU and the whole page would crawl. Every canvas here is decoration, so
 * it's better skipped; without a context it stays transparent.
 */
export function openOnGpu<T extends "webgl" | "webgl2">(canvas: HTMLCanvasElement, type: T, options: WebGLContextAttributes) {
  if (!hasGpu()) return null;
  return canvas.getContext(type, {
    antialias: false,
    depth: false,
    stencil: false,
    powerPreference: "low-power",
    ...options,
  }) as (T extends "webgl2" ? WebGL2RenderingContext : WebGLRenderingContext) | null;
}
