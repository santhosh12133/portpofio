/* Hero scene: the portrait drawn a second time out of this site's own source code.
   One WebGL2 canvas over the hero does three jobs:
   - the code head that looks down and lifts on arrival,
   - the liquid trail that wets the wall and uncovers the code under the photo, then dries,
   - the scroll dive, where the code spreads from the face, the page goes in through the eye,
     and the characters inside gather into words.
   Without WebGL2 (or with reduced motion) nothing here runs and the plain photo stays. */
(() => {
  'use strict';
  const PW = 1080, PH = 1152, CW = 9, CH = 16.8;      // portrait size and character cell the assets were built with
  const FACE = [541, 272], EYE = [607, 273];          // where the code spreads from, and where the dive goes in
  const VERT = '#version 300 es\nin vec2 a; void main() { gl_Position = vec4(a, 0.0, 1.0); }';
  const NOISE = `
    float h2(vec2 p) { p = fract(p * vec2(123.34, 456.21)); p += dot(p, p + 45.32); return fract(p.x * p.y); }
    float vn(vec2 p) { vec2 i = floor(p), f = fract(p); f = f * f * (3.0 - 2.0 * f);
      return mix(mix(h2(i), h2(i + vec2(1, 0)), f.x), mix(h2(i + vec2(0, 1)), h2(i + vec2(1, 1)), f.x), f.y); }`;
  const HEAD = '#version 300 es\nprecision highp float; out vec4 o;';

  // Wetness: keeps drying (unevenly, so edges break up), drifts a little, and takes one brush stroke per step
  const SIM = `${HEAD} uniform sampler2D prev; uniform vec2 res; uniform vec4 seg; uniform float r, t; ${NOISE}
    void main() {
      vec2 q = gl_FragCoord.xy, g = q / res.y;
      vec2 flow = vec2(vn(g * 5.0 + t * 0.35) - 0.5, vn(g * 5.0 + 31.7 - t * 0.35) - 0.5);
      float w = texture(prev, (q + flow * res.y * 0.0042) / res).r;
      w -= 0.0088 * (0.35 + 1.5 * vn(g * 7.0 + 9.0));
      if (r > 0.0) {
        vec2 pa = q - seg.xy, ba = seg.zw - seg.xy;
        float d = length(pa - ba * clamp(dot(pa, ba) / max(dot(ba, ba), 0.001), 0.0, 1.0));
        d += (vn(g * 11.0 + t) - 0.5) * r * 0.34;
        w = max(w, 1.0 - smoothstep(r * 0.35, r * 1.25, d));
      }
      o = vec4(max(w, 0.0), 0.0, 0.0, 1.0);
    }`;
  const WET = 'float wetAt(vec2 uv) { return smoothstep(0.34, 0.40, texture(wet, uv).r); }';
  // The damp mark on the wall, kept off the portrait itself
  const WALL = `${HEAD} uniform sampler2D wet, code; uniform vec2 res; uniform vec4 box; ${WET}
    void main() {
      vec2 uv = gl_FragCoord.xy / res, p = (vec2(gl_FragCoord.x, res.y - gl_FragCoord.y) - box.xy) / box.zw;
      float w = texture(wet, uv).r, body = p.x > 0.0 && p.x < 1.0 && p.y > 0.0 && p.y < 1.0 ? texture(code, p).a : 0.0;
      float a = wetAt(uv) * (0.075 + 0.05 * (1.0 - smoothstep(0.38, 0.62, w))) * (1.0 - body); // darker where it is drying
      o = vec4(vec3(0.10, 0.07, 0.05) * a, a);
    }`;
  // The head as a surface. Front and back of the skull share one grid; each corner knows its depth and how far it follows the head.
  const HEADV = `#version 300 es
    in vec4 a; uniform vec2 res; uniform vec4 box; uniform vec3 zoom; uniform float pitch, back; out vec2 px; out vec3 p0, p1;
    vec3 pose(vec3 p, float th) {
      vec2 c = vec2(505.0, 25.0);                                       // pivot: base of the skull
      vec3 q = vec3(p.x, c.x + (p.y - c.x) * cos(th) + (p.z - c.y) * sin(th), c.y + (p.z - c.y) * cos(th) - (p.y - c.x) * sin(th));
      float r = th * 0.055; vec2 e = q.xy - vec2(541.0, c.x);           // nobody nods perfectly straight
      q.xy = vec2(541.0, c.x) + vec2(e.x * cos(r) - e.y * sin(r), e.x * sin(r) + e.y * cos(r));
      return q;
    }
    void main() {
      px = a.xy; p0 = vec3(a.xy, back > 0.5 ? 60.0 - floor(a.w) : a.z);
      float w = back > 0.5 ? 1.0 : fract(a.w);
      p1 = pose(p0, pitch * w);
      p1.y += pitch * 9.0 * (1.0 - smoothstep(560.0, 1100.0, a.y));     // the chest rises a little as the head comes up
      p1.xy = vec2(541.0, 505.0) + (p1.xy - vec2(541.0, 505.0)) * (1.0 + (p1.z - p0.z) / 2600.0);
      vec2 s = box.xy + p1.xy / vec2(${PW}.0, ${PH}.0) * box.zw, f = box.xy + vec2(${EYE[0]}.0, ${EYE[1]}.0) / vec2(${PW}.0, ${PH}.0) * box.zw;
      s = zoom.xy + (s - f) * zoom.z;
      gl_Position = vec4(s.x / res.x * 2.0 - 1.0, 1.0 - s.y / res.y * 2.0, -p1.z / 1600.0, 1.0);
    }`;
  const HEADF = `${HEAD} in vec2 px; in vec3 p0, p1; uniform sampler2D photo; uniform float pitch, back; ${NOISE}
    float lit(vec3 n) { return 0.62 + max(0.0, dot(n, normalize(vec3(0.12, -0.62, 0.78)))); }
    void main() {
      vec4 c = texture(photo, px / vec2(${PW}.0, ${PH}.0));
      float grow = (back > 0.5 ? 20.0 : 9.0 * smoothstep(0.02, 0.2, pitch)) * (1.0 - smoothstep(60.0, 120.0, px.y)); // front and back overlap along the crown
      float al = smoothstep(0.35, 0.65, texture(photo, (px + vec2(0.0, grow)) / vec2(1080.0, 1152.0)).a), k = smoothstep(0.05, 0.34, pitch), L = c.r;
      vec2 e = px - vec2(541.0, 150.0);
      float strand = vn(vec2(atan(e.x, 60.0 - e.y * 0.2) * 26.0, length(e) * 0.022)) * 0.6 + vn(vec2(px.x * 0.16, px.y * 0.03)) * 0.4;
      float hair = 0.045 + 0.17 * strand * strand;
      if (back > 0.5) L = hair;
      else {
        L = mix(L, hair, k * (1.0 - smoothstep(34.0, 92.0, px.y)));     // studio rim light belongs to the upright photo only
        for (int i = 0; i < 2; i++) {                                   // lids stay down until the head is nearly up
          vec2 q = (px - (i == 0 ? vec2(474.0, 268.0) : vec2(609.0, 269.0))) / vec2(37.0, 14.5);
          float lid = 1.0 - smoothstep(0.72, 1.0, length(q)), lash = exp(-pow((q.y - 0.62 + 0.25 * q.x * q.x) / 0.22, 2.0));
          L = mix(L, mix(i == 0 ? 0.36 : 0.56, 0.07, lash), lid * smoothstep(0.10, 0.26, pitch));
        }
      }
      vec3 n1 = cross(dFdx(p1), dFdy(p1)), n0 = cross(dFdx(p0), dFdy(p0)); // edge-on slivers have no direction: guard against dividing by zero
      n1 *= (n1.z < 0.0 ? -1.0 : 1.0) / max(length(n1), 1e-6); n0 *= (n0.z < 0.0 ? -1.0 : 1.0) / max(length(n0), 1e-6);
      float s = back > 0.5 ? lit(n1) * 0.95 : clamp(lit(n1) / lit(n0), 0.5, 1.45);
      L = clamp(L * mix(1.0, s, k), 0.0, 1.0);
      if (al < (back > 0.5 ? 0.9 : 0.02)) discard; // a faint back edge would hide the front layer it tucks under
      o = vec4(L * al, 0.0, 0.0, al);
    }`;
  // Everything the visitor sees of the code: the live picture above turned into characters, or the finished code portrait
  const CODEF = `${HEAD} uniform sampler2D wet, code, live, map, atlas; uniform vec2 res, grid; uniform vec4 box; uniform vec3 zoom;
    uniform float real, hole, burst, dark, tun, drift, t; ${NOISE} ${WET}
    const vec2 P = vec2(${PW}.0, ${PH}.0), C = vec2(${CW}.0, ${CH});
    vec2 screen(vec2 px) { vec2 f = box.xy + vec2(${EYE[0]}.0, ${EYE[1]}.0) / P * box.zw, s = zoom.xy + (box.xy + px / P * box.zw - f) * zoom.z; return vec2(s.x, res.y - s.y) / res; }
    float glyph(vec2 cell, vec2 at, vec2 gx, vec2 gy, out float kind) {
      ivec2 c = ivec2(mod(cell, vec2(grid.x, grid.y * 0.5))) * ivec2(1, 2);
      float id = floor(texelFetch(map, c, 0).b * 255.0 + 0.5); kind = floor(texelFetch(map, c + ivec2(0, int(grid.y)), 0).g * 4.25 + 0.5);
      return textureGrad(atlas, (vec2(mod(id, 16.0), floor(id / 16.0)) + at) / vec2(16.0, 8.0), gx / vec2(16.0, 8.0), gy / vec2(16.0, 8.0)).r;
    }
    vec3 tint(float k) { return k > 2.5 ? vec3(1.0, 0.36, 0.31) : k > 1.5 ? vec3(1.0, 0.84, 0.75) : k > 0.5 ? vec3(0.75) : vec3(1.0); }
    vec3 write(vec2 px, float lv) {
      vec2 cs = C / exp2(lv), g = px / cs, cell = floor(g), u = screen((cell + 0.5) * cs), w = cs / P * box.zw * zoom.z / res * 0.25;
      vec4 q = texture(live, u + vec2(w.x, w.y)) + texture(live, u + vec2(-w.x, w.y)) + texture(live, u + vec2(w.x, -w.y)) + texture(live, u - w);
      float L = clamp(q.r / max(q.a, 0.05), 0.0, 1.0), k, ink = glyph(cell, fract(g), dFdx(g), dFdy(g), k);
      return tint(k) * ink * clamp(0.16 + 1.15 * pow(L, 0.75), 0.0, 1.0) * 0.8;
    }
    void main() {
      vec2 q = vec2(gl_FragCoord.x, res.y - gl_FragCoord.y), uv = gl_FragCoord.xy / res;
      vec2 f = box.xy + vec2(${EYE[0]}.0, ${EYE[1]}.0) / P * box.zw, px = ((q - zoom.xy) / zoom.z + f - box.xy) / box.zw * P;
      vec4 pic = vec4(0.0), asc = vec4(0.0);
      if (real > 0.0 && px.x > 0.0 && px.y > 0.0 && px.x < P.x && px.y < P.y) pic = texture(code, px / P);
      if (real < 1.0 && dark < 1.0) {
        // characters keep a readable size on the way in: they split into finer ones instead of growing into slabs
        float cell = C.x / P.x * box.z * zoom.z, lv = max(0.0, log2(cell / 13.0)), i = floor(lv), m = smoothstep(0.25, 0.75, lv - i);
        vec4 l = texture(live, uv); float L = l.r / max(l.a, 0.05);
        vec3 ink = write(px, i); if (m > 0.0) ink = mix(ink, write(px, i + 1.0), m);
        asc = vec4(vec3(0.04 + 0.50 * pow(L, 1.1)) + ink, l.a);
      }
      vec4 c = mix(asc, pic, real); c.a = clamp(c.a, 0.0, 1.0);
      vec2 cell = floor(px / C); float d = distance(px, vec2(${FACE[0]}.0, ${FACE[1]}.0)) / P.x, r = h2(cell) * 0.16; // each character switches on its own
      float cover = max(wetAt(uv), burst > 0.0 ? smoothstep(0.0, 0.05, burst * 1.0 - d - r) : 0.0);
      if (hole >= 0.0) cover = max(cover, 1.0 - smoothstep(0.0, 0.05, hole - d - r));
      vec4 res4 = vec4(c.rgb, 1.0) * c.a * cover;
      if (dark > 0.0) res4 = mix(res4, vec4(vec3(0.055), 1.0), dark);
      if (tun > 0.0) { // inside: lines of code streaming past out of the dark
        vec2 v = (q - res * 0.5) / res.y; vec3 add = vec3(0.0);
        for (int i = 0; i < 5; i++) {
          float z = fract(float(i) / 5.0 + drift), s = 0.012 * exp(z * 3.3); vec2 g = v / (s * vec2(1.0, C.y / C.x)) + vec2(37.0 * float(i) + 20.0, 11.0 * float(i) + 30.0), ce = floor(g);
          float on = step(0.60, h2(vec2(floor(ce.x / 17.0 + h2(vec2(ce.y, float(i))) * 9.0), ce.y + float(i) * 7.0))), k;
          float ink = glyph(ce, fract(g), dFdx(v / (s * vec2(1.0, C.y / C.x))), dFdy(v / (s * vec2(1.0, C.y / C.x))), k);
          add += tint(k) * ink * on * smoothstep(0.0, 0.3, z) * (1.0 - smoothstep(0.72, 1.0, z)) * smoothstep(0.14, 0.75, length(v * vec2(0.8, 1.25))) * 0.40;
        }
        res4.rgb += add * tun;
      }
      if (res4.a < 0.004) discard;
      o = res4;
    }`;

  // Inside: one flock of characters that gathers into a word, breaks up and gathers into the next.
  // w runs 0 (still flying out of the dark) to 3 (third word); every character leaves and lands in its own time.
  const FLOCKV = `#version 300 es
    layout(location = 0) in vec3 a0; layout(location = 1) in vec3 a1; layout(location = 2) in vec3 a2; layout(location = 3) in vec4 rnd; layout(location = 4) in vec4 ids;
    uniform vec2 res; uniform vec4 mouse; uniform float w, t, size, solid; out float id, al, kind, phase; ${NOISE}
    void main() {
      float n = clamp(w, 0.0, 2.999), i = floor(n), f = clamp((n - i) * 1.55 - rnd.x * 0.55, 0.0, 1.0); f = f * f * (3.0 - 2.0 * f);
      if (w >= 3.0) { i = 2.0; f = 1.0; }
      vec3 to = i < 1.0 ? a0 : i < 2.0 ? a1 : a2, from = i < 1.0 ? vec3(0.0) : i < 2.0 ? a0 : a1;
      float air = sin(3.14159 * f), z = 1.0;
      vec2 p;
      if (i < 1.0) { // out of the dark, past the viewer, and into place
        float an = rnd.y * 6.2832; vec2 far = vec2(cos(an), sin(an)) * (0.35 + rnd.z * 1.5) * res.y;
        p = mix(far * smoothstep(0.0, 0.25, n + rnd.w * 0.15), to.xy, f); z = mix(1.0 + rnd.z * 3.2, 1.0, f); al = mix(smoothstep(0.0, 0.3, n) * 0.75, to.z, f);
      } else {
        vec2 curl = vec2(vn(from.xy / res.y * 3.0 + rnd.zw * 1.5) - 0.5, vn(to.xy / res.y * 3.0 + rnd.yx * 1.5 + 9.0) - 0.5);
        p = mix(from.xy, to.xy, f) + air * (curl * 0.85 + (rnd.zw - 0.5) * 0.22) * res.y; z = 1.0 + air * rnd.z * 2.4;
        al = clamp(mix(from.z, to.z, f) + air * 0.4, 0.0, 1.0);
      }
      p += vec2(sin(t * 0.9 + rnd.y * 40.0), cos(t * 0.8 + rnd.z * 40.0)) * size * 0.05;
      vec2 d = p - mouse.xy; float r = 0.17 * res.y, k = mouse.z * exp(-dot(d, d) / (r * r));   // the pointer parts them
      p += normalize(d + 0.001) * k * r * (0.55 + rnd.w * 0.7); z += k * rnd.z * 1.2;
      phase = i + f; id = phase < 0.5 ? ids.x : phase < 1.5 ? ids.y : ids.z; kind = ids.w; al *= 1.0 - solid * (1.0 - k);
      gl_Position = vec4(p.x / res.x * 2.0, -p.y / res.y * 2.0, 0.0, 1.0); gl_PointSize = size * 1.75 * z;
    }`;
  const FLOCKF = `${HEAD} in float id, al, kind, phase; uniform sampler2D atlas;
    void main() {
      vec2 c = vec2((gl_PointCoord.x - 0.5) * 2.0 + 0.5, gl_PointCoord.y); if (c.x < 0.0 || c.x > 1.0) discard;
      float ink = texture(atlas, (vec2(mod(id, 16.0), floor(id / 16.0)) + c) / vec2(16.0, 8.0)).r * al; if (ink < 0.02) discard;
      vec3 plain = vec3(0.95, 0.937, 0.918), code = kind > 2.5 ? vec3(1.0, 0.36, 0.31) : kind > 1.5 ? vec3(1.0, 0.80, 0.66) : kind > 0.5 ? vec3(0.62) : plain, live = vec3(0.898, 0.224, 0.184);
      vec3 col = mix(mix(plain, code, smoothstep(0.5, 1.4, phase)), live, smoothstep(2.3, 3.0, phase));
      o = vec4(col * ink, ink);
    }`;
  const INKF = `${HEAD} uniform sampler2D word; uniform vec2 res; uniform vec4 mouse; uniform float solid;
    void main() { vec2 q = vec2(gl_FragCoord.x, res.y - gl_FragCoord.y), d = q - res * 0.5 - mouse.xy; float r = 0.17 * res.y;
      float a = texture(word, q / res).r * solid * (1.0 - min(1.0, mouse.z * exp(-dot(d, d) / (r * r)) * 1.6)); if (a < 0.004) discard; o = vec4(vec3(0.898, 0.224, 0.184) * a, a); }`;

  window.heroScene = async (canvas, person, { codeSrc, mapSrc, meshSrc, words = [], onStep = () => {} }) => {
    const gl = canvas.getContext('webgl2', { alpha: true, premultipliedAlpha: true, antialias: false, depth: false, powerPreference: 'high-performance' }); // the head has its own surface; smoothing this one too would only cost time
    if (!gl) throw new Error('no webgl2');
    const program = (v, f) => {
      const p = gl.createProgram();
      [[gl.VERTEX_SHADER, v], [gl.FRAGMENT_SHADER, f]].forEach(([k, src]) => { const s = gl.createShader(k); gl.shaderSource(s, src); gl.compileShader(s); gl.attachShader(p, s); });
      gl.bindAttribLocation(p, 0, 'a'); gl.linkProgram(p); return p;
    };
    // All six are handed over first and compile side by side; only then do we ask for results
    const ready = (p) => {
      if (!gl.getProgramParameter(p, gl.LINK_STATUS)) throw new Error(gl.getProgramInfoLog(p) || 'shader');
      const u = {}; for (let i = 0, n = gl.getProgramParameter(p, gl.ACTIVE_UNIFORMS); i < n; i++) { const a = gl.getActiveUniform(p, i); u[a.name] = gl.getUniformLocation(p, a.name); }
      return { p, u };
    };
    const jobs = [[VERT, SIM], [VERT, WALL], [HEADV, HEADF], [VERT, CODEF], [FLOCKV, FLOCKF], [VERT, INKF]].map(([v, f]) => program(v, f)), side = gl.getExtension('KHR_parallel_shader_compile');
    const image = (src) => new Promise((ok, no) => { const i = new Image(); i.onload = () => ok(i); i.onerror = no; i.src = src; });
    const photo = person.querySelector('img');
    const [code, map, relief] = await Promise.all([image(codeSrc).then((i) => (onStep('code'), i)), image(mapSrc), image(meshSrc), photo.decode()]);
    await Promise.race([document.fonts.load('500 40px "JetBrains Mono"'), new Promise((r) => setTimeout(r, 1500))]).catch(() => {});

    if (side) for (const t0 = performance.now(); jobs.some((p) => !gl.getProgramParameter(p, side.COMPLETION_STATUS_KHR)) && performance.now() - t0 < 2500;) await new Promise((ok) => setTimeout(ok, 16));
    const [sim, wall, head, look, flock, inkw] = jobs.map(ready);

    const texture = (src, { filter = gl.LINEAR, mip = false } = {}) => {
      const t = gl.createTexture(); gl.bindTexture(gl.TEXTURE_2D, t);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, mip ? gl.LINEAR_MIPMAP_LINEAR : filter); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, filter);
      if (src) gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, src);
      if (mip) gl.generateMipmap(gl.TEXTURE_2D);
      return t;
    };
    // Character sheet, drawn once with the site's own mono font so the letters stay sharp at any zoom
    const sheet = document.createElement('canvas'); sheet.width = sheet.height = 1024;
    const c2 = sheet.getContext('2d'); c2.fillStyle = '#000'; c2.fillRect(0, 0, 1024, 1024); c2.fillStyle = '#fff'; c2.textAlign = 'center'; c2.textBaseline = 'alphabetic'; c2.font = '500 100px "JetBrains Mono", monospace';
    for (let i = 0; i < 95; i++) { c2.save(); c2.translate((i % 16) * 64 + 32, Math.floor(i / 16) * 128 + 92); c2.scale(1, 1.02); c2.fillText(String.fromCharCode(32 + i), 0, 0); c2.restore(); }
    const tCode = texture(code, { mip: true }), tMap = texture(map, { filter: gl.NEAREST }), tAtlas = texture(sheet, { mip: true }), tPhoto = texture(photo, { mip: true });

    // Mesh: one corner every 6 portrait pixels. The fourth number packs the back-of-skull depth and, after the point, how much it follows the head.
    const cols = map.naturalWidth, rows = map.naturalHeight / 2, mw = relief.naturalWidth, mh = relief.naturalHeight, STEP = PW / (mw - 1);
    const rd = document.createElement('canvas'); rd.width = mw; rd.height = mh;
    const r2 = rd.getContext('2d', { willReadFrequently: true }); r2.drawImage(relief, 0, 0);
    const D = r2.getImageData(0, 0, mw, mh).data, V = new Float32Array(mw * mh * 4), body = [], skull = [];
    for (let i = 0; i < mw * mh; i++) V.set([(i % mw) * STEP, Math.floor(i / mw) * STEP, D[i * 4], D[i * 4 + 2] + Math.min(0.999, D[i * 4 + 1] / 255)], i * 4);
    for (let r = 0; r < mh - 1; r++) for (let c = 0; c < mw - 1; c++) {
      const i = r * mw + c; (r * STEP < 440 || D[i * 4 + 1] > 6 ? skull : body).push(i, i + 1, i + mw, i + 1, i + mw + 1, i + mw);
    }
    const I = [...body, ...skull]; // shoulders first, so the soft edge of the head blends over them
    const buffer = (type, data) => { const b = gl.createBuffer(); gl.bindBuffer(type, b); gl.bufferData(type, data, gl.STATIC_DRAW); return b; };
    const bQuad = buffer(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3])), bMesh = buffer(gl.ARRAY_BUFFER, V);
    buffer(gl.ELEMENT_ARRAY_BUFFER, new Uint16Array(I));
    gl.enableVertexAttribArray(0);

    // Words: set in the site's own heavy type, then cut into character cells. Three layouts, one flock.
    let gang = null;
    const cast = () => {
      const tall = H > W, cell = (tall ? 4.1 : Math.max(5.2, Math.min(8.4, canvas.clientWidth / 190))) * ratio, line = cell * 1.5, face = getComputedStyle(document.documentElement).getPropertyValue('--display').trim();
      const cv = document.createElement('canvas'); cv.width = W; cv.height = H; const x = cv.getContext('2d', { willReadFrequently: true });
      try { x.fontStretch = 'semi-expanded'; } catch { /* older browsers */ }
      // one size for all of them, set by the widest; on a phone each word fills the width instead
      x.font = `900 200px ${face}`; try { x.letterSpacing = '-8px'; } catch { /* older browsers */ }
      const k = Math.min(W * 0.9 / Math.max(...words.map((q) => x.measureText(q).width)), H * 0.62 / 146);
      const wide = words.map((q) => x.measureText(q).width);
      const L = words.map((word, i) => {
        const fs = 200 * (tall ? W * 0.93 / wide[i] : k);
        x.fillStyle = '#000'; x.fillRect(0, 0, W, H); x.fillStyle = '#fff'; x.textAlign = 'center'; x.textBaseline = 'alphabetic';
        x.font = `900 ${fs}px ${face}`; try { x.letterSpacing = `${-0.04 * fs}px`; } catch { /* older browsers */ }
        x.fillText(word, W / 2 - 0.02 * fs, H / 2 + fs * 0.365);
        const d = x.getImageData(0, 0, W, H).data, at = [];
        for (let py = (H % line) / 2 + line / 2; py < H; py += line) for (let px = (W % cell) / 2 + cell / 2; px < W; px += cell) if (d[(Math.floor(py) * W + Math.floor(px)) * 4] > 120) at.push([px - W / 2, py - H / 2, 1, Math.round(px / cell), Math.round(py / line)]);
        return at;
      });
      const inkTex = texture(cv), n = Math.max(...L.map((l) => l.length)), data = new Float32Array(n * 17), rows2 = map.naturalHeight / 2, M = mapPixels();
      // neighbours stay roughly together: sort each word left to right with a little disorder, and give spare characters a silent double
      L.forEach((l, i) => { const m = l.length; for (let k = m; k < n; k++) { const c = l[Math.floor(Math.random() * m)]; l.push([c[0], c[1], 0, c[3], c[4]]); } l.sort((a, b) => a[0] - b[0] + (Math.sin(a[1] * 12.9 + i) - Math.sin(b[1] * 12.9 + i)) * W * 0.05); });
      const glyphAt = (c) => { const o = ((c[4] * 2 % rows2) * map.naturalWidth + ((c[3] + c[4] * 31) % map.naturalWidth)) * 4, u = o + rows2 * map.naturalWidth * 4; return M[o + 2] ? [M[o + 2], Math.round(M[u + 1] / 60)] : [27 + (c[3] * 7 + c[4]) % 60, 0]; };
      for (let k = 0; k < n; k++) { const g = L.map((l) => glyphAt(l[k])); L.forEach((l, i) => data.set(l[k].slice(0, 3), k * 17 + i * 3)); data.set([Math.random(), Math.random(), Math.random(), Math.random(), g[0][0], g[1][0], g[2][0], g[1][1]], k * 17 + 9); }
      const vao = gl.createVertexArray(), b = gl.createBuffer(); gl.bindVertexArray(vao); gl.bindBuffer(gl.ARRAY_BUFFER, b); gl.bufferData(gl.ARRAY_BUFFER, data, gl.STATIC_DRAW);
      [[3, 0], [3, 3], [3, 6], [4, 9], [4, 13]].forEach(([len, off], i) => { gl.enableVertexAttribArray(i); gl.vertexAttribPointer(i, len, gl.FLOAT, false, 68, off * 4); }); gl.bindVertexArray(null);
      gang = { vao, b, n, inkTex, size: line, w: W, h: H };
    };
    const mapPixels = () => { const c = document.createElement('canvas'); c.width = map.naturalWidth; c.height = map.naturalHeight; const x = c.getContext('2d', { willReadFrequently: true }); x.drawImage(map, 0, 0); return x.getImageData(0, 0, c.width, c.height).data; };

    const phone = matchMedia('(max-width: 960px)').matches; let ease = 1; // drops when a device cannot keep up
    let W = 0, H = 0, sw = 0, sh = 0, ratio = 1, wet = null, back = null, live = null;
    const target = () => { const t = texture(null); gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, sw, sh, 0, gl.RGBA, gl.UNSIGNED_BYTE, null); const f = gl.createFramebuffer(); gl.bindFramebuffer(gl.FRAMEBUFFER, f); gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.COLOR_ATTACHMENT0, gl.TEXTURE_2D, t, 0); gl.clearColor(0, 0, 0, 1); gl.clear(gl.COLOR_BUFFER_BIT); return { t, f }; };
    const fit = () => {
      ratio = Math.min(devicePixelRatio || 1, phone ? 1.5 : 1.75) * ease;
      const w = Math.round(canvas.clientWidth * ratio), h = Math.round(canvas.clientHeight * ratio);
      if (!w || !h || (w === W && h === H)) return;
      canvas.width = W = w; canvas.height = H = h;
      [wet, back].forEach((x) => { if (x) { gl.deleteTexture(x.t); gl.deleteFramebuffer(x.f); } });
      const k = Math.min(0.5, 420 / Math.min(w, h)); sw = Math.max(2, Math.round(w * k)); sh = Math.max(2, Math.round(h * k));
      wet = target(); back = target();
      if (live) { gl.deleteTexture(live.t); gl.deleteFramebuffer(live.f); gl.deleteRenderbuffer(live.d); live = null; }
    };

    const stage = () => { // full-size picture of the moving head, read back by the character pass
      if (live) return live;
      const t = texture(null); gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, W, H, 0, gl.RGBA, gl.UNSIGNED_BYTE, null);
      const f = gl.createFramebuffer(), d = gl.createRenderbuffer(); gl.bindFramebuffer(gl.FRAMEBUFFER, f); gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.COLOR_ATTACHMENT0, gl.TEXTURE_2D, t, 0);
      gl.bindRenderbuffer(gl.RENDERBUFFER, d); gl.renderbufferStorage(gl.RENDERBUFFER, gl.DEPTH_COMPONENT16, W, H); gl.framebufferRenderbuffer(gl.FRAMEBUFFER, gl.DEPTH_ATTACHMENT, gl.RENDERBUFFER, d);
      return (live = { t, f, d });
    };

    // What the page animates: pitch (radians, head down), hole (photo opening in the code, off below 0), burst (code spreading), zoom, dark
    const S = { pitch: 0, hole: -1, burst: 0, dive: 0, dark: 0, real: 1, tun: 0, drift: 0, words: 0, solid: 0 }; // dive is a power of e, so its speed looks even
    const units = (u, list) => list.forEach(([n, t], i) => { gl.activeTexture(gl.TEXTURE0 + i); gl.bindTexture(gl.TEXTURE_2D, t); if (u[n]) gl.uniform1i(u[n], i); });
    const brush = { x: 0, y: 0, tx: 0, ty: 0, on: false, until: 0 };
    const poke = { x: 0, y: 0, tx: 0, ty: 0, k: 0, on: 0 };
    let spent = 0, frames = 0; // how the opening ran on this device
    let raf = 0, last = 0, bank = 0, wetUntil = 0, busyUntil = 0;

    const step = (t) => {
      let r = 0; const x0 = brush.x, y0 = brush.y;
      if (brush.on) {
        brush.x += (brush.tx - brush.x) * 0.3; brush.y += (brush.ty - brush.y) * 0.3; // the liquid lags behind the pointer
        const v = Math.hypot(brush.x - x0, brush.y - y0) / canvas.clientHeight;
        if (v > 0.0006) r = person.clientHeight * (0.10 + Math.min(0.08, v * 1.5)); // faster strokes splash wider
        if (t > brush.until && v < 0.0006) brush.on = false;
      }
      gl.bindFramebuffer(gl.FRAMEBUFFER, back.f); gl.viewport(0, 0, sw, sh); gl.useProgram(sim.p);
      const k = sw / canvas.clientWidth; units(sim.u, [['prev', wet.t]]);
      gl.uniform2f(sim.u.res, sw, sh); gl.uniform4f(sim.u.seg, x0 * k, sh - y0 * k, brush.x * k, sh - brush.y * k); gl.uniform1f(sim.u.r, r * k); gl.uniform1f(sim.u.t, t / 1000);
      gl.drawArrays(gl.TRIANGLES, 0, 3);
      [wet, back] = [back, wet];
      if (r) wetUntil = t + 2300;
    };
    const frame = (now) => {
      raf = 0; fit(); if (!wet) return;
      const dt = Math.min(60, now - (last || now - 16)); if (last && S.real < 1) { spent += dt; frames++; } last = now;
      gl.disable(gl.BLEND); gl.disable(gl.DEPTH_TEST);
      gl.bindBuffer(gl.ARRAY_BUFFER, bQuad); gl.vertexAttribPointer(0, 2, gl.FLOAT, false, 0, 0);
      const soaking = brush.on || now < wetUntil;
      if (soaking) for (bank += dt; bank >= 16.6; bank -= 16.6) step(now); else bank = 0;

      const c = canvas.getBoundingClientRect(), p = person.getBoundingClientRect();
      const box = [(p.left - c.left) * ratio, (p.top - c.top) * ratio, p.width * ratio, p.height * ratio];
      gl.bindFramebuffer(gl.FRAMEBUFFER, null); gl.viewport(0, 0, W, H); gl.clearColor(0, 0, 0, 0); gl.clear(gl.COLOR_BUFFER_BIT);
      gl.enable(gl.BLEND); gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA);
      if (soaking && S.dive === 0) {
        gl.useProgram(wall.p); units(wall.u, [['wet', wet.t], ['code', tCode]]); gl.uniform2f(wall.u.res, W, H); gl.uniform4f(wall.u.box, ...box); gl.drawArrays(gl.TRIANGLES, 0, 3);
      }
      if (soaking || S.burst > 0 || S.hole >= 0) {
        const z = Math.exp(S.dive), m = 1 - 1 / z, fx = box[0] + EYE[0] / PW * box[2], fy = box[1] + EYE[1] / PH * box[3], eye = [fx + (W / 2 - fx) * m, fy + (H / 2 - fy) * m, z];
        if (S.real < 1 && S.dark < 1) {
          const u = head.u, st = stage(); gl.bindFramebuffer(gl.FRAMEBUFFER, st.f); gl.clear(gl.COLOR_BUFFER_BIT | gl.DEPTH_BUFFER_BIT);
          gl.useProgram(head.p); units(u, [['photo', tPhoto]]); gl.uniform2f(u.res, W, H); gl.uniform4f(u.box, ...box); gl.uniform3f(u.zoom, ...eye); gl.uniform1f(u.pitch, S.pitch);
          gl.enable(gl.DEPTH_TEST); gl.bindBuffer(gl.ARRAY_BUFFER, bMesh); gl.vertexAttribPointer(0, 4, gl.FLOAT, false, 0, 0);
          gl.uniform1f(u.back, 0); gl.drawElements(gl.TRIANGLES, body.length, gl.UNSIGNED_SHORT, 0);
          if (S.pitch > 0.01) { gl.uniform1f(u.back, 1); gl.drawElements(gl.TRIANGLES, skull.length, gl.UNSIGNED_SHORT, body.length * 2); }
          gl.uniform1f(u.back, 0); gl.drawElements(gl.TRIANGLES, skull.length, gl.UNSIGNED_SHORT, body.length * 2);
          gl.disable(gl.DEPTH_TEST); gl.bindBuffer(gl.ARRAY_BUFFER, bQuad); gl.vertexAttribPointer(0, 2, gl.FLOAT, false, 0, 0); gl.bindFramebuffer(gl.FRAMEBUFFER, null);
        }
        const u = look.u; gl.useProgram(look.p); units(u, [['wet', wet.t], ['code', tCode], ['live', live ? live.t : tMap], ['map', tMap], ['atlas', tAtlas]]);
        gl.uniform2f(u.res, W, H); gl.uniform4f(u.box, ...box); gl.uniform3f(u.zoom, ...eye); gl.uniform2f(u.grid, cols, rows);
        ['real', 'hole', 'burst', 'dark', 'tun', 'drift'].forEach((k) => gl.uniform1f(u[k], S[k])); if (u.t) gl.uniform1f(u.t, now / 1000);
        gl.drawArrays(gl.TRIANGLES, 0, 3);
      }
      const inside = S.words > 0 && words.length === 3 && c.bottom > 0 && c.top < innerHeight;
      if (inside) {
        if (!gang || gang.w !== W || gang.h !== H) { if (gang) { gl.deleteBuffer(gang.b); gl.deleteTexture(gang.inkTex); gl.deleteVertexArray(gang.vao); } cast(); }
        if (now > poke.on) poke.k += (0 - poke.k) * 0.06; else poke.k += (1 - poke.k) * 0.14;
        poke.x += (poke.tx - poke.x) * 0.2; poke.y += (poke.ty - poke.y) * 0.2;
        const m = [poke.x * ratio - W / 2, poke.y * ratio - H / 2, poke.k, 0];
        if (S.solid > 0) { gl.bindBuffer(gl.ARRAY_BUFFER, bQuad); gl.vertexAttribPointer(0, 2, gl.FLOAT, false, 0, 0); gl.useProgram(inkw.p); units(inkw.u, [['word', gang.inkTex]]); gl.uniform2f(inkw.u.res, W, H); gl.uniform4f(inkw.u.mouse, ...m); gl.uniform1f(inkw.u.solid, S.solid); gl.drawArrays(gl.TRIANGLES, 0, 3); }
        const u = flock.u; gl.useProgram(flock.p); units(u, [['atlas', tAtlas]]); gl.uniform2f(u.res, W, H); gl.uniform4f(u.mouse, ...m); gl.uniform1f(u.w, S.words); gl.uniform1f(u.t, now / 1000); gl.uniform1f(u.size, gang.size); gl.uniform1f(u.solid, S.solid);
        gl.bindVertexArray(gang.vao); gl.drawArrays(gl.POINTS, 0, gang.n); gl.bindVertexArray(null);
      }
      if (soaking || inside || now < busyUntil) raf = requestAnimationFrame(frame); else last = 0; // sleeps until something moves
    };
    const wake = (ms = 120) => { busyUntil = Math.max(busyUntil, performance.now() + ms); if (!raf) raf = requestAnimationFrame(frame); };
    // x and y in CSS pixels from the canvas corner
    const stroke = (x, y) => {
      const now = performance.now();
      if (!brush.on) { brush.x = x; brush.y = y; brush.on = true; }
      brush.tx = x; brush.ty = y; brush.until = now + 90; wake();
    };
    const part = (x, y) => { if (poke.k < 0.02) { poke.x = x; poke.y = y; } poke.tx = x; poke.ty = y; poke.on = performance.now() + 420; };
    new ResizeObserver(() => wake()).observe(canvas);
    canvas.addEventListener('webglcontextlost', () => { canvas.style.display = 'none'; person.classList.remove('is-code'); });
    // Draw everything once behind the loader, so the graphics driver has compiled it before it has to move
    S.hole = 0; S.real = 0; S.pitch = 0.7; S.tun = 0.01; frame(performance.now()); gl.flush(); S.hole = -1; S.real = 1; S.pitch = 0; S.tun = 0; wake(); spent = frames = 0;
    // Once the page is open and quiet: pick a sharpness this device can hold, and cut the three words the dive will need
    const settle = () => { if (S.dive > 0 || S.burst > 0) return; if (frames > 12 && spent / frames > 26) ease = 0.72; if (words.length === 3) { S.words = 0.001; frame(performance.now()); S.words = 0; } wake(); };
    return { S, wake, stroke, part, ready: settle, lift: () => { brush.on = false; } };
  };
})();
