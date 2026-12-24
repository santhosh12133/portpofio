/* Hero scene: the portrait drawn a second time out of this site's own source code.
   One WebGL2 canvas over the hero does three jobs:
   - the code head that looks down and lifts on arrival,
   - the liquid trail that wets the wall and uncovers the code under the photo, then dries,
   - the scroll dive, where the code spreads from the face and the page goes in between the characters.
   Without WebGL2 (or with reduced motion) nothing here runs and the plain photo stays. */
(() => {
  'use strict';
  const PW = 1080, PH = 1152, CW = 9, CH = 16.8;      // portrait size and character cell the assets were built with
  const FACE = [545, 262], HINGE = 470;               // dive target, and the height the head bends at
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
        d += (vn(g * 16.0 + t) - 0.5) * r * 0.5;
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
  const MESHV = `#version 300 es
    in vec3 a; uniform vec2 res; uniform vec4 box; uniform vec3 zoom; uniform float pitch, back; out vec2 px;
    void main() {
      px = a.xy;
      float z = a.z * mix(1.0, -0.92, back), w = 1.0 - smoothstep(415.0, 515.0, a.y), th = pitch * w;
      float y = ${HINGE}.0 + (a.y - ${HINGE}.0) * cos(th) + z * sin(th), z2 = z * cos(th) - (a.y - ${HINGE}.0) * sin(th);
      y += 34.0 * sin(th);
      float k = 1.0 + (z2 - z) / 2600.0;                               // identical to the flat photo once the head is up
      vec2 q = vec2(${FACE[0]}.0 + (a.x - ${FACE[0]}.0) * k, y);
      vec2 s = box.xy + q / vec2(${PW}.0, ${PH}.0) * box.zw, f = box.xy + vec2(${FACE[0]}.0, ${FACE[1]}.0) / vec2(${PW}.0, ${PH}.0) * box.zw;
      s = zoom.xy + (s - f) * zoom.z;
      gl_Position = vec4(s.x / res.x * 2.0 - 1.0, 1.0 - s.y / res.y * 2.0, -z2 / 1600.0, 1.0);
    }`;
  const MESHF = `${HEAD} in vec2 px; uniform sampler2D wet, code, map, atlas; uniform vec2 res, grid; uniform float real, back, hole, burst, dark, t; ${NOISE} ${WET}
    void main() {
      vec2 g = px / vec2(${CW}.0, ${CH}), uv = px / vec2(${PW}.0, ${PH}.0);
      ivec2 c = ivec2(int(g.x), int(g.y * 2.0)); c = clamp(c, ivec2(0), ivec2(grid) - 1);
      vec4 m = texelFetch(map, c, 0), n = texelFetch(map, c + ivec2(0, int(grid.y)), 0);
      float solid = step(0.45, n.r);
      float L = back > 0.5 ? 0.05 + 0.12 * vn(g * vec2(0.5, 1.2)) : m.r, id = floor(m.b * 255.0 + 0.5), k = floor(n.g * 255.0 / 60.0 + 0.5);
      vec2 cell = vec2(mod(id, 16.0), floor(id / 16.0));
      float ink = textureGrad(atlas, (cell + fract(g)) / vec2(16.0, 8.0), dFdx(g) / vec2(16.0, 8.0), dFdy(g) / vec2(16.0, 8.0)).r;
      vec3 tint = k > 2.5 ? vec3(1.0, 0.36, 0.31) : k > 1.5 ? vec3(1.0, 0.84, 0.75) : k > 0.5 ? vec3(0.75) : vec3(1.0);
      float base = 0.04 + 0.52 * pow(L, 1.1), tone = clamp(0.16 + 1.15 * pow(L, 0.75), 0.0, 1.0);
      vec3 col = vec3(mix(base, 0.055, dark)) + tint * ink * mix(tone * 0.8, 0.075 + 0.04 * tone, dark);
      vec4 pic = texture(code, uv);
      vec4 c4 = mix(vec4(col, solid), pic, real);
      float d = distance(px, vec2(${FACE[0]}.0, ${FACE[1]}.0)) / ${PW}.0 + (vn(px / 70.0 + t * 0.6) - 0.5) * 0.13 + (vn(px / 22.0) - 0.5) * 0.03;
      float cover = max(wetAt(gl_FragCoord.xy / res), 1.0 - smoothstep(-0.012, 0.0, d - burst + 0.09)); // the ragged edge reaches 0.08 below zero, so 0 means none
      if (hole >= 0.0) cover = max(cover, smoothstep(-0.012, 0.0, d - hole + 0.09));
      float al = c4.a * cover; if (al < 0.01) discard;
      o = vec4(c4.rgb * al, al);
    }`;

  window.heroScene = async (canvas, person, { codeSrc, mapSrc, onStep = () => {} }) => {
    const gl = canvas.getContext('webgl2', { alpha: true, premultipliedAlpha: true, antialias: true, depth: true });
    if (!gl) throw new Error('no webgl2');
    const image = (src) => new Promise((ok, no) => { const i = new Image(); i.onload = () => ok(i); i.onerror = no; i.src = src; });
    const [code, map] = await Promise.all([image(codeSrc).then((i) => (onStep('code'), i)), image(mapSrc)]);
    await Promise.race([document.fonts.load('500 40px "JetBrains Mono"'), new Promise((r) => setTimeout(r, 1500))]).catch(() => {});

    const program = (v, f) => {
      const p = gl.createProgram();
      [[gl.VERTEX_SHADER, v], [gl.FRAGMENT_SHADER, f]].forEach(([k, src]) => { const s = gl.createShader(k); gl.shaderSource(s, src); gl.compileShader(s); gl.attachShader(p, s); });
      gl.bindAttribLocation(p, 0, 'a'); gl.linkProgram(p);
      if (!gl.getProgramParameter(p, gl.LINK_STATUS)) throw new Error(gl.getProgramInfoLog(p) || 'shader');
      const u = {}; for (let i = 0, n = gl.getProgramParameter(p, gl.ACTIVE_UNIFORMS); i < n; i++) { const a = gl.getActiveUniform(p, i); u[a.name] = gl.getUniformLocation(p, a.name); }
      return { p, u };
    };
    const sim = program(VERT, SIM), wall = program(VERT, WALL), mesh = program(MESHV, MESHF);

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
    const tCode = texture(code, { mip: true }), tMap = texture(map, { filter: gl.NEAREST }), tAtlas = texture(sheet, { mip: true });

    // Mesh: one vertex per cell corner, pushed out by the depth stored in the map
    const cols = map.naturalWidth, rows = map.naturalHeight / 2;
    const rd = document.createElement('canvas'); rd.width = cols; rd.height = rows * 2;
    const r2 = rd.getContext('2d', { willReadFrequently: true }); r2.drawImage(map, 0, 0);
    const D = r2.getImageData(0, 0, cols, rows).data, dep = (c, r) => D[(Math.min(rows - 1, Math.max(0, r)) * cols + Math.min(cols - 1, Math.max(0, c))) * 4 + 1];
    const V = new Float32Array((cols + 1) * (rows + 1) * 3), I = [], headI = [];
    for (let r = 0, k = 0; r <= rows; r++) for (let c = 0; c <= cols; c++) { V[k++] = c * CW; V[k++] = r * CH / 2; V[k++] = (dep(c - 1, r - 1) + dep(c, r - 1) + dep(c - 1, r) + dep(c, r)) / 4; }
    for (let r = 0; r < rows; r++) for (let c = 0; c < cols; c++) {
      const i = r * (cols + 1) + c, q = [i, i + 1, i + cols + 1, i + 1, i + cols + 2, i + cols + 1]; I.push(...q);
      if (r * CH / 2 < 400) headI.push(...q);
    }
    const buffer = (type, data) => { const b = gl.createBuffer(); gl.bindBuffer(type, b); gl.bufferData(type, data, gl.STATIC_DRAW); return b; };
    const bQuad = buffer(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3])), bMesh = buffer(gl.ARRAY_BUFFER, V);
    const iAll = buffer(gl.ELEMENT_ARRAY_BUFFER, new Uint16Array(I)), iHead = buffer(gl.ELEMENT_ARRAY_BUFFER, new Uint16Array(headI));
    gl.enableVertexAttribArray(0);

    let W = 0, H = 0, sw = 0, sh = 0, ratio = 1, wet = null, back = null;
    const target = () => { const t = texture(null); gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, sw, sh, 0, gl.RGBA, gl.UNSIGNED_BYTE, null); const f = gl.createFramebuffer(); gl.bindFramebuffer(gl.FRAMEBUFFER, f); gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.COLOR_ATTACHMENT0, gl.TEXTURE_2D, t, 0); gl.clearColor(0, 0, 0, 1); gl.clear(gl.COLOR_BUFFER_BIT); return { t, f }; };
    const fit = () => {
      ratio = Math.min(devicePixelRatio || 1, 1.75);
      const w = Math.round(canvas.clientWidth * ratio), h = Math.round(canvas.clientHeight * ratio);
      if (!w || !h || (w === W && h === H)) return;
      canvas.width = W = w; canvas.height = H = h;
      [wet, back].forEach((x) => { if (x) { gl.deleteTexture(x.t); gl.deleteFramebuffer(x.f); } });
      const k = Math.min(0.5, 420 / Math.min(w, h)); sw = Math.max(2, Math.round(w * k)); sh = Math.max(2, Math.round(h * k));
      wet = target(); back = target();
    };

    // What the page animates: pitch (radians, head down), hole (photo opening in the code, off below 0), burst (code spreading), zoom, dark
    const S = { pitch: 0, hole: -1, burst: 0, zoom: 1, dark: 0, real: 1, drift: 0 };
    const units = (u, list) => list.forEach(([n, t], i) => { gl.activeTexture(gl.TEXTURE0 + i); gl.bindTexture(gl.TEXTURE_2D, t); if (u[n]) gl.uniform1i(u[n], i); });
    const brush = { x: 0, y: 0, tx: 0, ty: 0, on: false, until: 0 };
    let raf = 0, last = 0, bank = 0, wetUntil = 0, busyUntil = 0;

    const step = (t) => {
      let r = 0; const x0 = brush.x, y0 = brush.y;
      if (brush.on) {
        brush.x += (brush.tx - brush.x) * 0.3; brush.y += (brush.ty - brush.y) * 0.3; // the liquid lags behind the pointer
        const v = Math.hypot(brush.x - x0, brush.y - y0) / canvas.clientHeight;
        if (v > 0.0006) r = person.clientHeight * (0.085 + Math.min(0.07, v * 1.4)); // faster strokes splash wider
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
      const dt = Math.min(60, now - (last || now - 16)); last = now;
      gl.disable(gl.BLEND); gl.disable(gl.DEPTH_TEST);
      gl.bindBuffer(gl.ARRAY_BUFFER, bQuad); gl.vertexAttribPointer(0, 2, gl.FLOAT, false, 0, 0);
      const soaking = brush.on || now < wetUntil;
      if (soaking) for (bank += dt; bank >= 16.6; bank -= 16.6) step(now); else bank = 0;

      const c = canvas.getBoundingClientRect(), p = person.getBoundingClientRect();
      const box = [(p.left - c.left) * ratio, (p.top - c.top) * ratio, p.width * ratio, p.height * ratio];
      gl.bindFramebuffer(gl.FRAMEBUFFER, null); gl.viewport(0, 0, W, H); gl.clearColor(0, 0, 0, 0); gl.clear(gl.COLOR_BUFFER_BIT | gl.DEPTH_BUFFER_BIT);
      gl.enable(gl.BLEND); gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA);
      if (soaking && S.zoom < 1.02) {
        gl.useProgram(wall.p); units(wall.u, [['wet', wet.t], ['code', tCode]]); gl.uniform2f(wall.u.res, W, H); gl.uniform4f(wall.u.box, ...box); gl.drawArrays(gl.TRIANGLES, 0, 3);
      }
      if (soaking || S.burst > 0 || S.hole >= 0) {
        const u = mesh.u, fx = box[0] + FACE[0] / PW * box[2], fy = box[1] + FACE[1] / PH * box[3], m = 1 - 1 / S.zoom;
        gl.useProgram(mesh.p); units(u, [['wet', wet.t], ['code', tCode], ['map', tMap], ['atlas', tAtlas]]);
        gl.uniform2f(u.res, W, H); gl.uniform4f(u.box, ...box); gl.uniform3f(u.zoom, fx + (W / 2 - fx) * m, fy + (H / 2 - fy) * m - S.drift * H, S.zoom);
        gl.uniform2f(u.grid, cols, rows); gl.uniform1f(u.pitch, S.pitch); gl.uniform1f(u.real, S.real); gl.uniform1f(u.hole, S.hole); gl.uniform1f(u.burst, S.burst); gl.uniform1f(u.dark, S.dark); gl.uniform1f(u.t, now / 1000);
        gl.enable(gl.DEPTH_TEST); gl.bindBuffer(gl.ARRAY_BUFFER, bMesh); gl.vertexAttribPointer(0, 3, gl.FLOAT, false, 0, 0);
        const draw = (b, ib, n) => { gl.uniform1f(u.back, b); gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, ib); gl.drawElements(gl.TRIANGLES, n, gl.UNSIGNED_SHORT, 0); };
        draw(0, iAll, I.length);
        if (S.pitch > 0.01) draw(1, iHead, headI.length);
      }
      if (soaking || now < busyUntil) raf = requestAnimationFrame(frame); else last = 0; // sleeps until something moves
    };
    const wake = (ms = 120) => { busyUntil = Math.max(busyUntil, performance.now() + ms); if (!raf) raf = requestAnimationFrame(frame); };
    // x and y in CSS pixels from the canvas corner
    const stroke = (x, y) => {
      const now = performance.now();
      if (!brush.on) { brush.x = x; brush.y = y; brush.on = true; }
      brush.tx = x; brush.ty = y; brush.until = now + 90; wake();
    };
    new ResizeObserver(() => wake()).observe(canvas);
    canvas.addEventListener('webglcontextlost', () => { canvas.style.display = 'none'; person.classList.remove('is-code'); });
    // Draw everything once behind the loader, so the graphics driver has compiled it before it has to move
    S.hole = 0; S.real = 0; S.pitch = 0.98; frame(performance.now()); gl.finish(); S.hole = -1; S.real = 1; S.pitch = 0; wake();
    return { S, wake, stroke, lift: () => { brush.on = false; } };
  };
})();
