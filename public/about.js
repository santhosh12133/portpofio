/* About page: wind in the grass, chapters that come together as they arrive, and lines that follow the reader */
(() => {
  const root = document.documentElement, still = matchMedia('(prefers-reduced-motion: reduce)').matches, $$ = (q) => [...document.querySelectorAll(q)];
  const clamp = (v) => Math.min(1, Math.max(0, v)), mix = (a, b, t) => a + (b - a) * t;
  const rnd = (s) => () => ((s = Math.imul(s ^ (s >>> 15), 1 | s), s ^= s + Math.imul(s ^ (s >>> 7), 61 | s), (s ^ (s >>> 14)) >>> 0) / 4294967296);

  /* The hill: grass and pampas leaning in the wind, a few leaves on it (the same drawing as the loading screen) */
  $$('.grass').forEach((cv, k) => {
    const x = cv.getContext('2d'), INK = cv.dataset.hill; let W, H, d, blades, plumes, leaves, seen = false, running = false, hill;
    const lay = () => {
      const w = cv.clientWidth, h = cv.clientHeight; if (w === W && Math.abs(h - H) < 90) return; W = w; H = h; d = Math.min(devicePixelRatio || 1, 2); cv.width = Math.round(W * d); cv.height = Math.round(H * d);
      const r = rnd(7 + k * 4), tall = W < 700, z = tall ? 0.8 : 1, low = !!cv.closest('.dusk'), base = low ? H * 0.82 : H * 0.72; hill = (q) => base + Math.pow((q - W * (tall ? 0.5 : 0.62)) / (W * 0.6), 2) * H * 0.13 + Math.sin(q * 0.012 + 1) * 3;
      blades = Array.from({ length: Math.round(Math.min(420, Math.max(130, W / 3.4))) }, () => ({ x: mix(-30, W + 30, r()), h: mix(10, 44, r() ** 2) * z, w: mix(1.2, 3, r()), f: r() * 6, b: mix(-0.2, 0.5, r()) }));
      plumes = Array.from({ length: tall ? 9 : 17 }, () => { const u = 0.5 + (r() < 0.5 ? -1 : 1) * mix(tall ? 0.3 : 0.12, 0.53, r()); return { x: u * W, h: Math.min(mix(70, 175, r()) * z, H * (!tall && u < 0.46 ? 0.3 : 0.62)), f: r() * 6, w: mix(0.8, 1.25, r()) }; });
      leaves = Array.from({ length: tall ? 5 : 9 }, () => ({ u: r(), v: mix(0.02, 0.62, r()), z: mix(3.5, 7.5, r()), s: mix(0.05, 0.12, r()), f: r() * 6 }));
    };
    const draw = (t) => {
      const g = 0.45 + 0.35 * Math.sin(t * 0.0005) * Math.sin(t * 0.00023 + 1); x.setTransform(d, 0, 0, d, 0, 0); x.clearRect(0, 0, W, H); x.fillStyle = x.strokeStyle = INK; x.lineCap = 'round';
      x.beginPath(); x.moveTo(-20, H + 20); for (let i = -20; i <= W + 20; i += 12) x.lineTo(i, hill(i)); x.lineTo(W + 20, H + 20); x.closePath(); x.fill();
      x.beginPath(); blades.forEach((b) => { const y = hill(b.x) + 3, s = -(b.b + 0.35 + g * 0.8 + Math.sin(t * 0.0021 + b.f + b.x * 0.011) * (0.18 + g * 0.22)) * b.h; x.moveTo(b.x - b.w, y); x.quadraticCurveTo(b.x + s * 0.25, y - b.h * 0.7, b.x + s, y - b.h * (1 - g * 0.18)); x.quadraticCurveTo(b.x + s * 0.3 + b.w, y - b.h * 0.6, b.x + b.w, y); }); x.fill();
      plumes.forEach((b) => { const y = hill(b.x) + 4, l = -(0.16 + g * 0.42 + Math.sin(t * 0.0016 + b.f + b.x * 0.008) * (0.05 + g * 0.07)) * b.h, tx = b.x + l, ty = y - b.h; x.lineWidth = 1.4 * b.w; x.beginPath(); x.moveTo(b.x, y); x.quadraticCurveTo(b.x, y - b.h * 0.6, tx, ty); x.stroke();
        x.lineWidth = 1.5; x.beginPath(); for (let i = 0; i < 15; i++) { const q = i / 14, bx = mix(tx, b.x + l * 0.42, q * 0.62), by = mix(ty, y - b.h * 0.72, q), n = b.h * 0.17 * Math.sin((q * 0.82 + 0.16) * Math.PI) * (1 + 0.3 * Math.sin(i * 2.3 + b.f)); x.moveTo(bx, by); x.quadraticCurveTo(bx - n * 0.5, by - n * 0.34, bx - n * (0.75 + g * 0.5), by + n * (0.22 - g * 0.16)); } x.stroke(); });
      x.fillStyle = cv.dataset.leaf || (k ? '#f2efea' : '#a01010'); leaves.forEach((l) => { const u = (((l.u - t * 0.001 * l.s) % 1.2) + 1.2) % 1.2 - 0.1; x.save(); x.translate(u * W, (l.v + Math.sin(t * 0.0012 + l.f) * 0.04) * H); x.rotate(t * 0.0015 + l.f); x.scale(1, 0.35 + 0.6 * Math.abs(Math.sin(t * 0.002 + l.f))); x.beginPath(); x.moveTo(-l.z, 0); x.quadraticCurveTo(0, -l.z * 0.75, l.z, 0); x.quadraticCurveTo(0, l.z * 0.75, -l.z, 0); x.fill(); x.restore(); });
    };
    const loop = (t) => { if (!seen) { running = false; return; } draw(t); requestAnimationFrame(loop); };
    lay(); draw(900); addEventListener('resize', () => { lay(); draw(performance.now()); });
    if (!still) new IntersectionObserver(([e]) => { seen = e.isIntersecting; if (seen && !running) { running = true; requestAnimationFrame(loop); } }).observe(cv);
  });
  if (still || !('IntersectionObserver' in window)) return;
  root.classList.add('js');

  const io = new IntersectionObserver((es) => es.forEach((e) => { if (e.isIntersecting) { e.target.classList.add('in'); io.unobserve(e.target); } }), { threshold: 0.35 });
  $$('.sign, .duel').forEach((el) => io.observe(el));

  /* The statement lights up word by word, the path fills, the moon climbs: all follow the scroll */
  const creed = document.querySelector('.creed p'), words = [];
  const split = (node) => [...node.childNodes].forEach((n) => { if (n.nodeType === 3) { const f = document.createDocumentFragment(); n.textContent.split(/(\s+)/).forEach((w) => { if (!w.trim()) return f.append(w); const s = document.createElement('span'); s.className = 'w'; s.textContent = w; words.push(s); f.append(s); }); n.replaceWith(f); } else split(n); });
  if (creed) split(creed);
  const path = document.querySelector('.steps ol'), moon = document.querySelector('.moon'); let asked = false;
  const at = (el, a, b) => { const r = el.getBoundingClientRect(), h = innerHeight; return clamp((h * a - r.top) / (r.height + h * (a - b))); };
  const read = () => { asked = false; const p = creed ? at(creed, 0.9, 0.74) * (words.length + 3) : 0; words.forEach((w, i) => { const v = clamp((p - i) / 3).toFixed(2); if (w.v !== v) w.style.setProperty('--k', w.v = v); }); path?.style.setProperty('--k', at(path, 0.8, 0.45).toFixed(3)); moon?.style.setProperty('--k', at(moon.parentElement, 0.75, 0.75).toFixed(3)); };
  const ask = () => { if (!asked) { asked = true; requestAnimationFrame(read); } };
  addEventListener('scroll', ask, { passive: true }); addEventListener('resize', ask); read();

  /* Answers open and close smoothly */
  $$('details').forEach((el) => { const body = el.querySelector('div'); el.querySelector('summary').addEventListener('click', (e) => { if (!body.animate || el.busy) return; const open = el.open; if (open) e.preventDefault(); requestAnimationFrame(() => { const h = body.offsetHeight, f = [{ height: 0, opacity: 0 }, { height: `${h}px`, opacity: 1 }]; el.busy = true; body.style.overflow = 'hidden'; const a = body.animate(open ? f.reverse() : f, { duration: 320, easing: 'cubic-bezier(.22, .8, .2, 1)' }); a.onfinish = a.oncancel = () => { el.busy = false; body.style.overflow = ''; if (open) el.open = false; }; }); }); });
})();
