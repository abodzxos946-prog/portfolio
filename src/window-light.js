// ============================================================
// window-light.js — v27 (مقتبسة من هيرو SYILVA ومكيّفة للبورتفوليو):
// شعاع ضوء نافذة WebGL2 خام فوق خلفية الهيرو الداكنة + غبار وحبيبات.
// تهيئة خفيفة: تتوقف خارج الشاشة/عند إخفاء التبويب، وإطار ثابت عند
// reduced-motion، وبديل CSS (.hero-light-fallback) عند غياب WebGL2.
// لون القاعدة هنا هو --ink-900 (#211114) ليندمج مع خلفية القسم المسطّحة،
// والشعاع دافئ (ضوء شمس) لا متدرج بنفسجي/أزرق — قاعدة المالك محفوظة.
// ============================================================

const VERTEX = `#version 300 es
void main() {
  vec2 p = vec2((gl_VertexID << 1) & 2, gl_VertexID & 2);
  gl_Position = vec4(p * 2.0 - 1.0, 0.0, 1.0);
}`;

const FRAGMENT = `#version 300 es
precision highp float;
uniform vec2 uRes;
uniform float uTime;
uniform vec2 uMouse;
uniform float uReveal;
uniform float uCursor;
out vec4 fragColor;

float hash(vec2 p) {
  p = fract(p * vec2(123.34, 456.21));
  p += dot(p, p + 45.32);
  return fract(p.x * p.y);
}
float noise(vec2 p) {
  vec2 i = floor(p); vec2 f = fract(p);
  vec2 u = f * f * (3.0 - 2.0 * f);
  return mix(mix(hash(i), hash(i + vec2(1.0, 0.0)), u.x),
             mix(hash(i + vec2(0.0, 1.0)), hash(i + vec2(1.0, 1.0)), u.x), u.y);
}
float fbm(vec2 p) {
  float v = 0.0; float a = 0.5;
  for (int i = 0; i < 4; i++) { v += a * noise(p); p = p * 2.03 + vec2(1.7, 9.2); a *= 0.5; }
  return v;
}
void main() {
  vec2 frag = gl_FragCoord.xy;
  vec2 uv = frag / uRes;
  float unit = min(uRes.x, uRes.y);
  vec2 p = frag / unit;
  vec2 size = uRes / unit;
  float t = uTime;

  float sway = sin(t * 0.07) * 0.035 + (uMouse.x - 0.5) * 0.08 * uCursor;
  vec2 dir = normalize(vec2(0.62 + sway, -1.0));
  vec2 origin = vec2(size.x * 0.08, size.y + 0.32);
  vec2 d = p - origin;
  float along = dot(d, dir);
  float across = dot(d, vec2(-dir.y, dir.x));
  float width = 0.2 + along * 0.24;
  float open = smoothstep(0.0, 1.0, uReveal);
  float reach = width * mix(0.04, 1.0, open);
  float shape = smoothstep(reach, reach * 0.3, abs(across)) * smoothstep(0.0, 0.35, along) * exp(-along * 0.5) * open;
  float a = across / width;
  shape *= 1.0 - 0.5 * smoothstep(0.07, 0.0, abs(a));
  shape *= 1.0 - 0.35 * smoothstep(0.05, 0.0, abs(along - 0.85));

  float beam = 0.0; float dust = 0.0;
  if (shape > 0.001) {
    float haze = fbm(p * vec2(2.2, 3.0) + vec2(t * 0.03, -t * 0.045));
    float shafts = noise(vec2(across * 13.0, t * 0.12));
    beam = shape * (0.5 + 0.9 * haze) * (0.72 + 0.5 * shafts);
    for (int l = 0; l < 2; l++) {
      float fl = float(l);
      float scale = 22.0 + fl * 16.0;
      vec2 q = p * scale;
      q.y -= t * (0.35 + fl * 0.2);
      q.x += sin(t * 0.25 + fl * 2.0 + q.y * 0.08) * 0.6;
      vec2 id = floor(q);
      vec2 f = fract(q) - 0.5;
      float h = hash(id + fl * 13.1);
      vec2 offset = vec2(hash(id + 3.1), hash(id + 7.7)) - 0.5;
      float r = length(f - offset * 0.7);
      float twinkle = 0.55 + 0.45 * sin(t * (0.8 + h * 2.0) + h * 30.0);
      dust += step(0.86, h) * smoothstep(mix(0.05, 0.12, h), 0.0, r) * twinkle * (1.0 - fl * 0.35);
    }
    dust *= smoothstep(0.02, 0.35, shape);
  }

  vec2 m2 = p - uMouse * size;
  float glow = exp(-dot(m2, m2) * 7.0) * uCursor;
  vec3 col = vec3(0.129, 0.067, 0.078) + vec3(1.0, 0.74, 0.52) * (beam * 0.17 + dust * 0.28 + glow * 0.05);
  col *= mix(0.72, 1.0, smoothstep(1.25, 0.35, length((uv - 0.5) * vec2(1.2, 1.0))));
  col += (hash(frag + fract(t * 7.3) * 91.0) - 0.5) * 0.025;
  fragColor = vec4(col, 1.0);
}`;

function compile(gl, type, source) {
  const shader = gl.createShader(type);
  if (!shader) return null;
  gl.shaderSource(shader, source);
  gl.compileShader(shader);
  if (!gl.getShaderParameter(shader, gl.COMPILE_STATUS)) {
    gl.deleteShader(shader);
    return null;
  }
  return shader;
}

/**
 * @returns {{ setLit: (v: boolean) => void }} سيطرة على فتح الشعاع بعد دخول المشهد.
 */
export function initWindowLight(canvas, { reduced, finePointer }) {
  const noop = { setLit: () => {} };
  if (!canvas || !window.WebGL2RenderingContext) return noop;
  const gl = canvas.getContext('webgl2', { antialias: false, alpha: false, powerPreference: 'low-power' });
  if (!gl) return noop;

  const vertex = compile(gl, gl.VERTEX_SHADER, VERTEX);
  const fragment = compile(gl, gl.FRAGMENT_SHADER, FRAGMENT);
  const program = gl.createProgram();
  if (!vertex || !fragment || !program) return noop;
  gl.attachShader(program, vertex);
  gl.attachShader(program, fragment);
  gl.linkProgram(program);
  if (!gl.getProgramParameter(program, gl.LINK_STATUS)) return noop;
  gl.useProgram(program);
  gl.bindVertexArray(gl.createVertexArray());

  const at = (n) => gl.getUniformLocation(program, n);
  const uRes = at('uRes'); const uTime = at('uTime'); const uMouse = at('uMouse');
  const uReveal = at('uReveal'); const uCursor = at('uCursor');
  gl.uniform1f(uCursor, finePointer && !reduced ? 0.35 : 0);

  let lit = false;
  let visible = true;
  let frame = 0;
  let last = performance.now();
  let time = 0;
  let openedAt = null;
  const target = { x: 0.3, y: 0.7 };
  const mouse = { ...target };
  const rect = { left: 0, top: 0, width: 1, height: 1 };
  let stale = true;

  function resize() {
    const scale = Math.min(window.devicePixelRatio || 1, 1.5) * 0.75;
    const w = Math.max(1, Math.round(canvas.clientWidth * scale));
    const h = Math.max(1, Math.round(canvas.clientHeight * scale));
    if (canvas.width !== w || canvas.height !== h) {
      canvas.width = w; canvas.height = h;
      gl.viewport(0, 0, w, h);
    }
    gl.uniform2f(uRes, w, h);
    stale = true;
  }
  function measure() {
    const b = canvas.getBoundingClientRect();
    rect.left = b.left; rect.top = b.top;
    rect.width = b.width || 1; rect.height = b.height || 1;
    stale = false;
  }
  function draw(now) {
    time += Math.min(now - last, 50) * 0.001;
    last = now;
    mouse.x += (target.x - mouse.x) * 0.04;
    mouse.y += (target.y - mouse.y) * 0.04;
    if (lit && openedAt === null) openedAt = time;
    const opening = openedAt === null ? 0 : (time - openedAt) / 1.8;
    gl.uniform1f(uTime, reduced ? 12 : time);
    gl.uniform1f(uReveal, reduced ? 1 : Math.min(1, opening));
    gl.uniform2f(uMouse, mouse.x, mouse.y);
    gl.drawArrays(gl.TRIANGLES, 0, 3);
  }
  function loop(now) {
    draw(now);
    frame = requestAnimationFrame(loop);
  }
  function sync() {
    const run = lit && !reduced && visible && !document.hidden;
    if (run && !frame) { last = performance.now(); frame = requestAnimationFrame(loop); }
    else if (!run && frame) { cancelAnimationFrame(frame); frame = 0; }
    if (!run) draw(performance.now());
  }
  function onPointer(e) {
    if (!finePointer || reduced) return;
    if (stale) measure();
    target.x = (e.clientX - rect.left) / rect.width;
    target.y = 1 - (e.clientY - rect.top) / rect.height;
  }

  const ro = new ResizeObserver(() => { resize(); measure(); if (!frame) draw(performance.now()); });
  const io = new IntersectionObserver(([entry]) => { visible = entry.isIntersecting; sync(); });
  ro.observe(canvas);
  io.observe(canvas);
  document.addEventListener('visibilitychange', sync);
  window.addEventListener('scroll', () => { stale = true; }, { passive: true });
  window.addEventListener('pointermove', onPointer, { passive: true });
  canvas.addEventListener('webglcontextlost', (e) => { e.preventDefault(); cancelAnimationFrame(frame); frame = 0; });
  canvas.addEventListener('webglcontextrestored', () => { resize(); measure(); draw(performance.now()); sync(); });

  resize(); measure(); draw(performance.now());
  canvas.dataset.ready = 'true';

  return {
    setLit(v) { lit = v; sync(); },
  };
}
