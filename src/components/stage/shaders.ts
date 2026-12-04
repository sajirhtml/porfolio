/** Each dot flies from its scatter position to its place in the picture as u_progress goes 0 → 1. */
export const VERTEX_SHADER = `#version 300 es
in vec2 a_target;
in vec2 a_scatter;
in float a_radius;
in float a_delay;

uniform float u_progress;
uniform vec4 u_rect;      // layer rect in CSS px: x, y, w, h (y down)
uniform vec2 u_offset;    // parallax offset in CSS px
uniform float u_scale;    // scale about the viewport centre ("walking through")
uniform vec2 u_viewport;  // CSS px
uniform float u_dpr;
uniform float u_pointScale;

out float v_alpha;

void main() {
  float start = a_delay * 0.6;
  float p = smoothstep(start, start + 0.4, u_progress);
  vec2 local = mix(a_scatter, a_target, p);
  vec2 px = u_rect.xy + local * u_rect.zw;
  vec2 centre = u_viewport * 0.5;
  px = centre + (px - centre) * u_scale + u_offset;
  vec2 clip = (px / u_viewport) * 2.0 - 1.0;
  gl_Position = vec4(clip.x, -clip.y, 0.0, 1.0);
  gl_PointSize = max(1.0, a_radius * u_rect.z * u_scale * u_dpr * 2.0 * u_pointScale);
  v_alpha = smoothstep(0.0, 0.35, p);
}
`;

export const FRAGMENT_SHADER = `#version 300 es
precision mediump float;

in float v_alpha;
uniform vec3 u_color;
uniform float u_opacity;
out vec4 outColor;

void main() {
  vec2 c = gl_PointCoord * 2.0 - 1.0;
  float d = length(c);
  float edge = max(fwidth(d), 0.08);
  float a = (1.0 - smoothstep(1.0 - edge, 1.0, d)) * v_alpha * u_opacity;
  if (a <= 0.003) discard;
  outColor = vec4(u_color * a, a);
}
`;
