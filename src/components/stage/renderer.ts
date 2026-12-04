import type { PointSet } from "@/lib/points-format";
import { mulberry32 } from "@/lib/random";
import { MAX_DPR } from "./capabilities";
import type { LayerState } from "./layer-state";
import { layerRect, scatterPositions, subsample, type LayerLayout } from "./layout";
import { FRAGMENT_SHADER, VERTEX_SHADER } from "./shaders";

const FLOATS_PER_POINT = 6; // target xy, scatter xy, radius, delay
const UNIFORMS = [
  "u_progress", "u_rect", "u_offset", "u_scale", "u_viewport", "u_dpr", "u_pointScale", "u_color", "u_opacity",
] as const;
type UniformName = (typeof UNIFORMS)[number];

interface GpuLayer {
  vao: WebGLVertexArrayObject;
  buffer: WebGLBuffer;
  count: number;
  layout: LayerLayout;
  state: LayerState;
}

/** Stable small hash so a layer's subsample and scatter are the same on every load. */
const seedOf = (id: string) => [...id].reduce((h, c) => (Math.imul(h, 31) + c.charCodeAt(0)) >>> 0, 7);

/** Draws stipple layers as GL points. It only draws; scroll timelines decide each layer's state. */
export class StageRenderer {
  private readonly gl: WebGL2RenderingContext;
  private readonly program: WebGLProgram;
  private readonly loc = {} as Record<UniformName, WebGLUniformLocation | null>;
  private readonly attrib: { target: number; scatter: number; radius: number; delay: number };
  private readonly layers = new Map<string, GpuLayer>();
  private readonly lostListeners: (() => void)[] = [];
  private vp = { width: 1, height: 1, dpr: 1 };
  pointsDrawn = 0;

  constructor(
    private readonly canvas: HTMLCanvasElement,
    private readonly opts: { color: [number, number, number]; pointScale: number },
  ) {
    const gl = canvas.getContext("webgl2", { alpha: true, premultipliedAlpha: true, antialias: false });
    if (!gl) throw new Error("WebGL2 unavailable");
    this.gl = gl;
    this.program = this.link(VERTEX_SHADER, FRAGMENT_SHADER);
    for (const u of UNIFORMS) this.loc[u] = gl.getUniformLocation(this.program, u);
    this.attrib = {
      target: gl.getAttribLocation(this.program, "a_target"),
      scatter: gl.getAttribLocation(this.program, "a_scatter"),
      radius: gl.getAttribLocation(this.program, "a_radius"),
      delay: gl.getAttribLocation(this.program, "a_delay"),
    };
    gl.enable(gl.BLEND);
    gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA);
    canvas.addEventListener("webglcontextlost", (e) => {
      e.preventDefault();
      this.lostListeners.forEach((cb) => cb());
    });
  }

  addLayer(id: string, points: PointSet, layout: LayerLayout, budget: number): void {
    if (this.layers.has(id)) this.removeLayer(id);
    const { gl } = this;
    const seed = seedOf(id);
    const set = subsample(points, budget, seed);
    const scatter = scatterPositions(set.count, seed + 1);
    const delay = mulberry32(seed + 2);
    const data = new Float32Array(set.count * FLOATS_PER_POINT);
    for (let i = 0; i < set.count; i++) {
      const o = i * FLOATS_PER_POINT;
      data[o] = set.data[i * 3];
      data[o + 1] = set.data[i * 3 + 1];
      data[o + 2] = scatter[i * 2];
      data[o + 3] = scatter[i * 2 + 1];
      data[o + 4] = set.data[i * 3 + 2];
      data[o + 5] = delay();
    }
    const vao = gl.createVertexArray()!;
    const buffer = gl.createBuffer()!;
    gl.bindVertexArray(vao);
    gl.bindBuffer(gl.ARRAY_BUFFER, buffer);
    gl.bufferData(gl.ARRAY_BUFFER, data, gl.STATIC_DRAW);
    const stride = FLOATS_PER_POINT * 4;
    const attr = (loc: number, size: number, offset: number) => {
      if (loc < 0) return;
      gl.enableVertexAttribArray(loc);
      gl.vertexAttribPointer(loc, size, gl.FLOAT, false, stride, offset * 4);
    };
    attr(this.attrib.target, 2, 0);
    attr(this.attrib.scatter, 2, 2);
    attr(this.attrib.radius, 1, 4);
    attr(this.attrib.delay, 1, 5);
    gl.bindVertexArray(null);
    this.layers.set(id, {
      vao,
      buffer,
      count: set.count,
      layout: { ...layout, aspect: set.aspect },
      state: { progress: 0, offsetY: 0, scale: 1, opacity: 1 },
    });
  }

  hasLayer(id: string): boolean {
    return this.layers.has(id);
  }

  removeLayer(id: string): void {
    const layer = this.layers.get(id);
    if (!layer) return;
    this.gl.deleteBuffer(layer.buffer);
    this.gl.deleteVertexArray(layer.vao);
    this.layers.delete(id);
  }

  setLayerState(id: string, s: Partial<LayerState>): void {
    const layer = this.layers.get(id);
    if (layer) Object.assign(layer.state, s);
  }

  resize(cssWidth: number, cssHeight: number, dpr: number): void {
    const d = Math.min(Math.max(dpr, 1), MAX_DPR);
    this.vp = { width: Math.max(1, cssWidth), height: Math.max(1, cssHeight), dpr: d };
    this.canvas.width = Math.round(this.vp.width * d);
    this.canvas.height = Math.round(this.vp.height * d);
    this.gl.viewport(0, 0, this.canvas.width, this.canvas.height);
  }

  render(): void {
    const { gl, loc, vp } = this;
    gl.clearColor(0, 0, 0, 0);
    gl.clear(gl.COLOR_BUFFER_BIT);
    gl.useProgram(this.program);
    gl.uniform2f(loc.u_viewport, vp.width, vp.height);
    gl.uniform1f(loc.u_dpr, vp.dpr);
    gl.uniform1f(loc.u_pointScale, this.opts.pointScale);
    gl.uniform3f(loc.u_color, ...this.opts.color);
    let drawn = 0;
    for (const layer of this.layers.values()) {
      const s = layer.state;
      if (s.opacity <= 0 || s.progress <= 0 || layer.count === 0) continue;
      const r = layerRect(layer.layout, vp);
      gl.uniform4f(loc.u_rect, r.x, r.y, r.w, r.h);
      gl.uniform1f(loc.u_progress, s.progress);
      gl.uniform2f(loc.u_offset, 0, s.offsetY);
      gl.uniform1f(loc.u_scale, s.scale);
      gl.uniform1f(loc.u_opacity, s.opacity);
      gl.bindVertexArray(layer.vao);
      gl.drawArrays(gl.POINTS, 0, layer.count);
      drawn += layer.count;
    }
    gl.bindVertexArray(null);
    this.pointsDrawn = drawn;
  }

  onContextLost(cb: () => void): void {
    this.lostListeners.push(cb);
  }

  destroy(): void {
    for (const id of [...this.layers.keys()]) this.removeLayer(id);
    this.gl.deleteProgram(this.program);
  }

  private link(vsSource: string, fsSource: string): WebGLProgram {
    const { gl } = this;
    const compile = (type: number, src: string) => {
      const sh = gl.createShader(type)!;
      gl.shaderSource(sh, src);
      gl.compileShader(sh);
      if (!gl.getShaderParameter(sh, gl.COMPILE_STATUS)) throw new Error(`shader: ${gl.getShaderInfoLog(sh)}`);
      return sh;
    };
    const program = gl.createProgram()!;
    const vs = compile(gl.VERTEX_SHADER, vsSource);
    const fs = compile(gl.FRAGMENT_SHADER, fsSource);
    gl.attachShader(program, vs);
    gl.attachShader(program, fs);
    gl.linkProgram(program);
    if (!gl.getProgramParameter(program, gl.LINK_STATUS)) throw new Error(`program: ${gl.getProgramInfoLog(program)}`);
    gl.deleteShader(vs);
    gl.deleteShader(fs);
    return program;
  }
}
