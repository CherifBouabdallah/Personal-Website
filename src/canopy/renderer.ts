import { COLUMNS, ROWS } from "./air";
import { FLOATS_PER_MARK, growBranches } from "./branches";
import type { Light } from "./sun";

/**
 * Two passes. The leaves are drawn as soft marks into a small texture (shadows
 * are blurry, so a third of the resolution is plenty), then one full-screen pass
 * turns that into light and shade. The result is a transparent layer: its color
 * adds light to whatever is below, its alpha darkens it.
 */
const SHADOW_HEIGHT = 420;

const LEAF_VERTEX = `#version 300 es
layout(location = 0) in vec2 a_corner;
layout(location = 1) in vec4 a_place;  // root.xy, offset from root.xy
layout(location = 2) in vec4 a_shape;  // angle, length, width, along
layout(location = 3) in vec4 a_nature; // bough phase, leaf phase, softness, opacity
layout(location = 4) in float a_stem;

uniform float u_aspect;
uniform float u_wind;    // wind clock: runs faster in a gust
uniform float u_gust;
uniform float u_rise;    // 0 -> 1 as the page opens
uniform sampler2D u_air; // how far the cursor has bent things, per place
uniform float u_pixel;

out vec2 v_at;
out vec3 v_size; // half length, half width, softness
out vec2 v_kind; // opacity, stem

mat2 turn(float a) { float c = cos(a), s = sin(a); return mat2(c, s, -s, c); }

void main() {
  float along = a_shape.w;
  float sway = 0.6 * sin(u_wind * 0.7 + a_nature.x) + 0.4 * sin(u_wind * 1.27 + a_nature.x * 2.1 + along);
  float bend = sway * along * (0.035 + 0.07 * u_gust) + (1.0 - u_rise) * along * 0.3;
  vec2 base = a_place.xy + turn(bend) * a_place.zw;

  // Boughs give a little, leaves turn: only the push across a leaf can turn it.
  vec2 air = textureLod(u_air, vec2(base.x / u_aspect, base.y), 0.0).xy;
  base += air * 0.11 * (0.25 + along);
  float flutter = sin(u_wind * 1.9 + a_nature.y) * (0.05 + 0.2 * u_gust);
  float angle = a_shape.x + bend + (1.0 - a_stem) * flutter;
  float across = dot(air, vec2(-sin(angle), cos(angle)));
  angle += across * (a_stem > 0.5 ? 0.25 : 2.2 + 0.5 * sin(a_nature.y));

  float soft = max(a_nature.z, u_pixel * 1.4);
  vec2 half_size = vec2(a_shape.y, a_shape.z) * 0.5;
  v_at = a_corner * (half_size + soft);
  v_size = vec3(half_size, soft);
  v_kind = vec2(a_nature.w, a_stem);

  vec2 p = base + turn(angle) * (v_at + vec2(half_size.x, 0.0));
  gl_Position = vec4(p.x / u_aspect * 2.0 - 1.0, 1.0 - p.y * 2.0, 0.0, 1.0);
}`;

const LEAF_FRAGMENT = `#version 300 es
precision highp float;
in vec2 v_at;
in vec3 v_size;
in vec2 v_kind;
out vec4 color;

void main() {
  float t = clamp(v_at.x / (2.0 * v_size.x) + 0.5, 0.0, 1.0);
  float leaf = pow(max(sin(3.14159 * pow(t, 0.8)), 0.0), 0.8);
  float edge = v_size.y * mix(leaf, 1.0, v_kind.y);
  float soft = v_size.z;
  float across = 1.0 - smoothstep(-soft, soft, abs(v_at.y) - edge);
  float ends = 1.0 - smoothstep(-soft, soft, abs(v_at.x) - v_size.x);
  color = vec4(across * ends * v_kind.x);
}`;

const LIGHT_VERTEX = `#version 300 es
layout(location = 0) in vec2 a_corner;
out vec2 v_uv;
void main() {
  v_uv = vec2(a_corner.x * 0.5 + 0.5, 0.5 - a_corner.y * 0.5);
  gl_Position = vec4(a_corner, 0.0, 1.0);
}`;

const LIGHT_FRAGMENT = `#version 300 es
precision highp float;
in vec2 v_uv; // y down
out vec4 color;

uniform sampler2D u_leaves;
uniform float u_aspect;
uniform float u_time;
uniform float u_rise;
uniform vec3 u_sun;
uniform float u_power;
uniform float u_night;
uniform float u_lean;
uniform vec2 u_paper;    // top and bottom of the cream section, in screen heights
uniform vec3 u_pointer;

const vec3 SHADE = vec3(0.035, 0.085, 0.05);
const vec3 GLOW = vec3(1.0, 0.86, 0.45);

float hash(vec2 p) { return fract(sin(dot(p, vec2(12.9898, 78.233))) * 43758.5453); }

void main() {
  float shade = texture(u_leaves, vec2(v_uv.x, 1.0 - v_uv.y)).r;
  vec2 p = vec2((v_uv.x - 0.5) * u_aspect, v_uv.y);

  // A broad slanted shaft of light with a narrower one beside it.
  float across = p.x + (p.y - 0.3) * u_lean * 0.75;
  float shaft = exp(-pow((across - 0.08) / 0.62, 2.0)) * 0.85 + exp(-pow((across + 0.62 * sign(u_lean)) / 0.13, 2.0)) * 0.3;
  // Strong where the headlines are, quiet where people read.
  float reading = mix(1.0, 0.3, smoothstep(0.36, 0.6, v_uv.y));
  float light = shaft * reading * u_rise * u_power;

  float paper = smoothstep(u_paper.x - 0.002, u_paper.x + 0.002, v_uv.y) * (1.0 - smoothstep(u_paper.y - 0.002, u_paper.y + 0.002, v_uv.y));

  vec3 add = u_sun * light * (1.0 - shade) * mix(0.29, 0.02, paper);
  float dark = shade * u_rise * mix(0.17 + 0.29 * shaft * reading, 0.1 + 0.1 * shaft, paper);

  if (u_night > 0.01) {
    for (int i = 0; i < 9; i++) {
      float n = float(i);
      vec2 at = vec2(
        0.5 * u_aspect * sin(u_time * (0.05 + 0.011 * n) + n * 2.4) * 0.92,
        0.5 + 0.42 * sin(u_time * (0.071 + 0.007 * n) + n * 1.7)
      );
      vec2 to_pointer = vec2(u_pointer.x - 0.5 * u_aspect, u_pointer.y) - at;
      at += to_pointer * 0.35 * u_pointer.z * exp(-dot(to_pointer, to_pointer) * 3.0);
      float d = length(p - at);
      float blink = pow(max(sin(u_time * (0.5 + 0.06 * n) + n * 4.0), 0.0), 2.0);
      add += GLOW * u_night * blink * u_rise * mix(0.4, 1.0, reading) * (0.00004 / (d * d + 0.00004) + 0.1 * exp(-d * d * 900.0)) * mix(1.0, 0.0, paper);
    }
  }

  // One level of noise: these gradients are far too gentle for 8 bits.
  float grain = (hash(gl_FragCoord.xy) - 0.5) / 255.0 * 1.5;
  color = vec4(add + SHADE * dark + grain, clamp(dark + grain, 0.0, 1.0));
}`;

function link(gl: WebGL2RenderingContext, vertex: string, fragment: string) {
  const program = gl.createProgram();
  for (const [type, source] of [[gl.VERTEX_SHADER, vertex], [gl.FRAGMENT_SHADER, fragment]] as const) {
    const shader = gl.createShader(type)!;
    gl.shaderSource(shader, source);
    gl.compileShader(shader);
    if (!gl.getShaderParameter(shader, gl.COMPILE_STATUS) && !gl.isContextLost()) {
      throw new Error(gl.getShaderInfoLog(shader) ?? "shader");
    }
    gl.attachShader(program, shader);
  }
  gl.linkProgram(program);
  const cache = new Map<string, WebGLUniformLocation | null>();
  const uniform = (name: string) => {
    if (!cache.has(name)) cache.set(name, gl.getUniformLocation(program, name));
    return cache.get(name)!;
  };
  return { program, uniform };
}

export interface Frame {
  time: number;
  wind: number;
  gust: number;
  rise: number;
  pointer: { x: number; y: number; energy: number };
  air: Float32Array;
  paper: { top: number; bottom: number };
  light: Light;
}

export interface CanopyRenderer {
  resize: (width: number, height: number, density: number) => void;
  draw: (frame: Frame) => void;
  destroy: () => void;
}

/**
 * Null when the browser can't do it, or would draw it on the CPU and crawl: the
 * page is complete without the canopy.
 */
export function createRenderer(canvas: HTMLCanvasElement): CanopyRenderer | null {
  const gl = canvas.getContext("webgl2", { alpha: true, premultipliedAlpha: true, antialias: false, depth: false, stencil: false, powerPreference: "low-power", failIfMajorPerformanceCaveat: true });
  if (!gl) return null;

  const leaves = link(gl, LEAF_VERTEX, LEAF_FRAGMENT);
  const light = link(gl, LIGHT_VERTEX, LIGHT_FRAGMENT);

  const vao = gl.createVertexArray();
  gl.bindVertexArray(vao);
  gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer());
  gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 1, -1, -1, 1, 1, 1]), gl.STATIC_DRAW);
  gl.enableVertexAttribArray(0);
  gl.vertexAttribPointer(0, 2, gl.FLOAT, false, 0, 0);

  const marks = gl.createBuffer();
  gl.bindBuffer(gl.ARRAY_BUFFER, marks);
  let offset = 0;
  [4, 4, 4, 1].forEach((size, i) => {
    gl.enableVertexAttribArray(i + 1);
    gl.vertexAttribPointer(i + 1, size, gl.FLOAT, false, FLOATS_PER_MARK * 4, offset);
    gl.vertexAttribDivisor(i + 1, 1);
    offset += size * 4;
  });

  const airTexture = gl.createTexture();
  gl.bindTexture(gl.TEXTURE_2D, airTexture);
  for (const [key, value] of [[gl.TEXTURE_MIN_FILTER, gl.LINEAR], [gl.TEXTURE_MAG_FILTER, gl.LINEAR], [gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE], [gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE]]) {
    gl.texParameteri(gl.TEXTURE_2D, key, value);
  }

  const texture = gl.createTexture();
  const target = gl.createFramebuffer();
  let count = 0;
  let aspect = 1;
  let shadowWidth = 1;

  return {
    resize(width, height, density) {
      canvas.width = Math.round(width * density);
      canvas.height = Math.round(height * density);
      aspect = width / height;
      shadowWidth = Math.max(1, Math.round(SHADOW_HEIGHT * aspect));

      gl.bindTexture(gl.TEXTURE_2D, texture);
      gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, shadowWidth, SHADOW_HEIGHT, 0, gl.RGBA, gl.UNSIGNED_BYTE, null);
      for (const [key, value] of [[gl.TEXTURE_MIN_FILTER, gl.LINEAR], [gl.TEXTURE_MAG_FILTER, gl.LINEAR], [gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE], [gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE]]) {
        gl.texParameteri(gl.TEXTURE_2D, key, value);
      }
      gl.bindFramebuffer(gl.FRAMEBUFFER, target);
      gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.COLOR_ATTACHMENT0, gl.TEXTURE_2D, texture, 0);

      const data = growBranches(aspect);
      count = data.length / FLOATS_PER_MARK;
      gl.bindBuffer(gl.ARRAY_BUFFER, marks);
      gl.bufferData(gl.ARRAY_BUFFER, data, gl.STATIC_DRAW);
    },

    draw({ time, wind, gust, rise, pointer, air, paper, light: sun }) {
      gl.bindTexture(gl.TEXTURE_2D, airTexture);
      gl.texImage2D(gl.TEXTURE_2D, 0, gl.RG16F, COLUMNS, ROWS, 0, gl.RG, gl.FLOAT, air);
      gl.bindFramebuffer(gl.FRAMEBUFFER, target);
      gl.viewport(0, 0, shadowWidth, SHADOW_HEIGHT);
      gl.clearColor(0, 0, 0, 0);
      gl.clear(gl.COLOR_BUFFER_BIT);
      gl.useProgram(leaves.program);
      gl.uniform1f(leaves.uniform("u_aspect"), aspect);
      gl.uniform1f(leaves.uniform("u_wind"), wind);
      gl.uniform1f(leaves.uniform("u_gust"), gust);
      gl.uniform1f(leaves.uniform("u_rise"), rise);
      gl.uniform1f(leaves.uniform("u_pixel"), 1 / SHADOW_HEIGHT);
      // Overlapping shadows merge instead of adding up.
      gl.enable(gl.BLEND);
      gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_COLOR);
      gl.drawArraysInstanced(gl.TRIANGLE_STRIP, 0, 4, count);

      gl.bindTexture(gl.TEXTURE_2D, texture);
      gl.disable(gl.BLEND);
      gl.bindFramebuffer(gl.FRAMEBUFFER, null);
      gl.viewport(0, 0, canvas.width, canvas.height);
      gl.useProgram(light.program);
      gl.uniform1f(light.uniform("u_aspect"), aspect);
      gl.uniform1f(light.uniform("u_time"), time);
      gl.uniform1f(light.uniform("u_rise"), rise);
      gl.uniform3f(light.uniform("u_sun"), ...sun.color);
      gl.uniform1f(light.uniform("u_power"), sun.power);
      gl.uniform1f(light.uniform("u_night"), sun.night);
      gl.uniform1f(light.uniform("u_lean"), sun.lean);
      gl.uniform2f(light.uniform("u_paper"), paper.top, paper.bottom);
      gl.uniform3f(light.uniform("u_pointer"), pointer.x, pointer.y, pointer.energy);
      gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4);
    },

    destroy() {
      gl.getExtension("WEBGL_lose_context")?.loseContext();
    },
  };
}
