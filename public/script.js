/* Santhosh Kumar N — portfolio interactions
   Stack: GSAP 3.13 (ScrollTrigger, SplitText, DrawSVG) + Lenis smooth scroll.
   Progressive enhancement: the page is fully usable without any of them. */
(() => {
  'use strict';
  const $ = (s, c = document) => c.querySelector(s);
  const $$ = (s, c = document) => [...c.querySelectorAll(s)];
  const root = document.documentElement;
  const body = document.body;

  // ?shot renders everything statically (screenshots / testing)
  const shot = new URLSearchParams(location.search).has('shot');
  if (shot) root.classList.add('shot');
  const reduce = shot || matchMedia('(prefers-reduced-motion: reduce)').matches;
  const fine = matchMedia('(pointer: fine)').matches;
  const G = !reduce && window.gsap && window.ScrollTrigger;
  if (G) gsap.registerPlugin(...[ScrollTrigger, window.SplitText, window.DrawSVGPlugin].filter(Boolean));

  /* ---------- Smooth scroll ---------- */
  const nav = $('#nav');
  let lenis = null, navLock = false, lockTimer = 0, lastY = 0;
  if (!reduce && window.Lenis) {
    lenis = new Lenis({ lerp: 0.15 }); // wheel only; link jumps below keep their timed glide and use scroll-padding-top for the nav
    if (G) {
      lenis.on('scroll', ScrollTrigger.update);
      gsap.ticker.add((t) => lenis.raf(t * 1000));
      gsap.ticker.lagSmoothing(0);
    } else {
      const raf = (t) => { lenis.raf(t); requestAnimationFrame(raf); };
      requestAnimationFrame(raf);
    }
    lenis.stop();
  }
  // Taking over by hand ends a jump at once
  ['wheel', 'touchmove'].forEach((t) => addEventListener(t, () => { if (navLock) { clearTimeout(lockTimer); navLock = false; lastY = scrollY; } }, { passive: true }));
  const scrollToTarget = (target) => {
    // Close the mobile menu first: while it is open, smooth scroll is paused and the jump would be ignored.
    if (body.classList.contains('menu-open')) setMenu(false);
    clearTimeout(lockTimer); navLock = true; nav.classList.remove('hidden');
    const unlock = () => { clearTimeout(lockTimer); navLock = false; lastY = scrollY; };
    if (lenis) { lenis.start(); lenis.scrollTo(target, { duration: 1.1, easing: (t) => Math.min(1, 1.001 - Math.pow(2, -10 * t)), onComplete: unlock }); lockTimer = setTimeout(unlock, 6000); }
    else {
      if (typeof target === 'number') scrollTo({ top: target, behavior: reduce ? 'auto' : 'smooth' });
      else target.scrollIntoView({ behavior: reduce ? 'auto' : 'smooth' });
      lockTimer = setTimeout(unlock, 1500);
    }
  };
  $$('a[href^="#"]').forEach((a) => a.addEventListener('click', (e) => {
    const id = a.getAttribute('href');
    if (id === '#top') { e.preventDefault(); scrollToTarget(0); return; }
    const el = $(id);
    if (el) { e.preventDefault(); scrollToTarget(el); }
  }));

  /* ---------- Opening: loader, then the hero arrives ---------- */
  const compact = matchMedia('(max-width: 960px)');
  const heroRun = $('.hero-run'), person = $('.person'), sceneEl = $('.scene');
  const DIVE = 1.56; // length of the scroll timeline; the first 0.6 of it is the way in through the eye
  let scene = null, finished = false, intro = null;

  // The name comes up letter by letter; screen readers still get it as one word
  const nameEl = $('.name');
  if (!reduce && nameEl) {
    nameEl.setAttribute('aria-label', nameEl.textContent.trim().replace(/\s+/g, ' '));
    $$('.line > span', nameEl).forEach((el, l) => { el.setAttribute('aria-hidden', 'true'); el.innerHTML = [...el.textContent].map((c, i) => `<span class="ch" style="--i:${i + l * 5}">${c}</span>`).join(''); });
  }

  let heading = false; // the visitor has already started scrolling
  ['wheel', 'touchmove'].forEach((t) => addEventListener(t, () => { heading = true; }, { passive: true, once: true }));
  const enter = () => {
    if (body.classList.contains('entered')) return;
    body.classList.add('entered');
    body.classList.remove('is-loading');
    lenis?.start(); if (G) ScrollTrigger.refresh();
    // Opened on a section link: land on that section now that every height is final
    const goal = !heading && location.hash.length > 1 && document.getElementById(location.hash.slice(1));
    if (goal) lenis ? lenis.scrollTo(goal, { immediate: true, force: true }) : goal.scrollIntoView({ behavior: 'instant' });
    setTimeout(() => body.classList.add('settled'), 1700);
  };
  const finish = () => {
    if (finished) return;
    finished = true;
    if (!scene || !G || scrollY > 80 || location.hash) { body.classList.add('loaded'); person?.classList.remove('is-code'); setTimeout(enter, reduce ? 0 : 350); return; }
    // Head down, in code. It lifts, holds a beat, dries into the photo; only then does the rest of the page come in.
    const { S, wake } = scene;
    Object.assign(S, { pitch: 0.72, hole: 0, real: 0 }); person.classList.add('is-code'); wake(400);
    const done = () => { Object.assign(S, { hole: -1, pitch: 0, real: 1 }); person.classList.remove('is-code'); wake(); enter(); };
    // The lift is quick, like a person's: a slow start, most of the way in a third of a second, a touch past level, then it settles
    intro = gsap.timeline({ onUpdate: () => wake(), onComplete: done })
      .add(() => body.classList.add('loaded'), 0.03)
      .to(S, { pitch: 0.69, duration: 0.3, ease: 'sine.inOut' }, 0.3)
      .to(S, { pitch: -0.035, duration: 0.7, ease: 'power1.inOut' }, 0.58)
      .to(S, { pitch: 0, duration: 0.42, ease: 'sine.inOut' }, 1.28)
      .to(S, { real: 1, duration: 0.22, ease: 'none' }, 1.62)
      .add(() => person.classList.remove('is-code'), 1.72)
      .to(S, { hole: 1.3, duration: 1, ease: 'power1.in' }, 1.74)
      .add(enter, 2.1);
    // Nobody has to wait for it: any scroll, tap or key hurries it along
    ['wheel', 'touchmove', 'pointerdown', 'keydown'].forEach((t) => addEventListener(t, () => intro.timeScale(3.5), { passive: true, once: true }));
    setTimeout(() => { if (!body.classList.contains('entered')) { intro.kill(); done(); } }, 6000); // safety net for throttled tabs
  };

  const keys = $$('.keys kbd'), dials = $$('.odo b');
  const showCount = (n) => {
    const s = String(n).padStart(3, '0');
    dials.forEach((d, i) => {
      const off = (i === 0 && n < 100) || (i === 1 && n < 10);
      d.classList.toggle('off', off);
      if (d.dataset.v === s[i]) { d.classList.remove('roll'); return; }
      if (d.dataset.v !== undefined) d.classList.add('roll');
      d.dataset.v = s[i]; d.firstElementChild.style.transform = `translateY(-${s[i]}em)`;
    });
  };
  if (reduce) finish();
  else {
    const at = new Set(), mark = (k) => () => at.add(k);
    const within = (p, ms) => Promise.race([Promise.resolve(p).catch(() => {}), new Promise((r) => setTimeout(r, ms))]);
    const photo = $('.person img');
    within(document.fonts?.ready, 3000).then(mark('type'));
    within(photo?.decode?.(), 3000).then(mark('photo'));
    const wantScene = G && window.heroScene && sceneEl;
    const building = wantScene ? heroScene(sceneEl, person, { codeSrc: sceneEl.dataset.code, mapSrc: sceneEl.dataset.map, meshSrc: sceneEl.dataset.mesh, words: sceneEl.dataset.words.split(' '), onStep: mark('code') }).then((s) => { scene = s; heroRun.classList.add('dive'); setupHero(); }) : null;
    within(building, 4500).then(() => { at.add('code'); at.add('scene'); });
    within(document.readyState === 'complete' ? null : new Promise((r) => addEventListener('load', r, { once: true })), 4000).then(mark('page'));
    let quick = false; try { quick = !!sessionStorage.getItem('seen'); sessionStorage.setItem('seen', '1'); } catch { /* private mode */ }
    const t0 = performance.now(), dur = quick ? 900 : 1900; // the full count on the first visit, a short one when coming back
    let shown = 0, over = false;
    const tick = (t) => {
      if (over) return;
      const pace = Math.min(1, (t - t0) / dur), goal = Math.min(at.size * 20 + (at.size < 5 ? 14 : 0), 100 * (1 - Math.pow(1 - pace, 1.7)));
      shown += (goal - shown) * 0.22; if (goal >= 99.9 && shown > 98.6) shown = 100;
      const n = Math.floor(shown); showCount(n); keys.forEach((k, i) => k.classList.toggle('on', n >= (i + 1) * 19));
      if (n < 100) return requestAnimationFrame(tick);
      over = true; setTimeout(() => showCount(100), 120);
      setTimeout(() => keys.forEach((k) => k.classList.remove('on')), 330); // lights out...
      setTimeout(finish, 560);                                             // ...and go
    };
    requestAnimationFrame(tick);
    setTimeout(finish, 6500); // safety net if frames are throttled (background tab)
  }

  /* ---------- Nav + progress ---------- */
  const bar = $('.progress');
  // Where the reader is: which section, how far through it, and whether the bar is lying over a dark one
  const navLinks = $$('.nav-links a, .menu nav a, .nav-cta'), bar5 = $('.nav-links'), mark = $('.nav-mark');
  const stops = ['about', 'work', 'experience', 'research', 'certifications', 'contact'].map((id) => document.getElementById(id));
  const darks = $$('.case--dark, .fly-run, .research, .footer');
  let here = null;
  const place = () => {
    const line = innerHeight * 0.4, tops = stops.map((s) => s.getBoundingClientRect().top);
    let i = -1; tops.forEach((t, k) => { if (t <= line) i = k; });
    const id = i < 0 ? '' : stops[i].id;
    if (id !== here) {
      here = id;
      navLinks.forEach((a) => { const on = !!id && a.hash === `#${id}`; a.classList.toggle('active', on); on ? a.setAttribute('aria-current', 'location') : a.removeAttribute('aria-current'); });
      underline();
    }
    if (i >= 0 && i < stops.length - 1) mark.style.setProperty('--read', Math.min(1, Math.max(0, (line - tops[i]) / (tops[i + 1] - tops[i]))).toFixed(4));
    nav.classList.toggle('dark', darks.some((d) => { if (d.matches('.fly-run:not(.full)')) return false; const r = d.getBoundingClientRect(); return r.top <= 76 && r.bottom > 76; })); // judged just below the bar, where a jump lands
  };
  const underline = () => {
    const a = $('a.active', bar5);
    bar5.classList.toggle('at', !!a);
    if (a) { mark.style.setProperty('--x', `${a.offsetLeft}px`); mark.style.setProperty('--w', a.offsetWidth); }
  };
  addEventListener('resize', underline); document.fonts?.ready.then(underline);
  const onScroll = () => {
    const y = scrollY;
    const run = heroRun.offsetHeight, dive = run - innerHeight > 200 ? run - innerHeight : 0; // scroll length of the hero dive
    nav.classList.toggle('scrolled', y > (dive ? run - 76 : 30));
    nav.classList.toggle('inside', dive > 0 && y > dive * 0.57 / DIVE && y <= run - 76);
    place();
    // Auto-hide only on desktop, never during a link jump, never while the menu is open.
    // A few stray pixels at the end of a jump are not a change of direction.
    if (navLock) lastY = y;
    else if (Math.abs(y - lastY) > 6) { nav.classList.toggle('hidden', !compact.matches && y > lastY && y > 600 && !body.classList.contains('menu-open')); lastY = y; }
    const h = root.scrollHeight - innerHeight;
    bar.style.transform = `scaleX(${h > 0 ? y / h : 0})`;
  };
  addEventListener('scroll', onScroll, { passive: true });
  onScroll();

  /* ---------- Mobile menu ---------- */
  const burger = $('.burger'), menu = $('#menu');
  const setMenu = (open) => {
    body.classList.toggle('menu-open', open);
    burger.setAttribute('aria-expanded', String(open));
    burger.setAttribute('aria-label', open ? 'Close menu' : 'Open menu');
    menu.setAttribute('aria-hidden', String(!open));
    if (lenis) open ? lenis.stop() : lenis.start();
    else body.style.overflow = open ? 'hidden' : '';
  };
  burger.addEventListener('click', () => setMenu(!body.classList.contains('menu-open')));
  $$('a', menu).forEach((a) => a.addEventListener('click', () => setMenu(false)));
  addEventListener('keydown', (e) => { if (e.key === 'Escape') setMenu(false); });

  // Links come up in order; words on buttons turn over under the pointer
  $$('nav a', menu).forEach((a, i) => a.style.setProperty('--i', i));
  if (fine && !reduce) $$('a.btn > span, button.btn[data-demo] > span, .nav-cta').forEach((el) => {
    if (el.children.length) return;
    const b = document.createElement('b'); b.textContent = el.textContent.trim();
    if (el.matches('.nav-cta')) { const r = document.createElement('span'); r.className = 'roll'; r.append(b); el.replaceChildren(r); } else { el.classList.add('roll'); el.replaceChildren(b); }
  });

  /* ---------- Hero mouse parallax ---------- */
  const art = $('.hero-art');
  if (fine && !reduce && art && matchMedia('(min-width: 961px)').matches) {
    let tx = 0, ty = 0, cx = 0, cy = 0;
    addEventListener('mousemove', (e) => { tx = e.clientX / innerWidth - 0.5; ty = e.clientY / innerHeight - 0.5; }, { passive: true });
    const loop = () => {
      cx += (tx - cx) * 0.06; cy += (ty - cy) * 0.06;
      art.style.setProperty('--mx', cx.toFixed(4));
      art.style.setProperty('--my', cy.toFixed(4));
      requestAnimationFrame(loop);
    };
    loop();
  }

  /* ---------- Hero scene: liquid trail and the scroll dive (drawing lives in hero.js) ---------- */
  function setupHero() {
    const hero = $('.hero'), { S, wake, stroke, part } = scene;
    let touched = false;
    const free = () => body.classList.contains('entered') && S.burst === 0 && S.dive === 0;
    const at = (e) => {
      if (S.words > 0) { const r = sceneEl.getBoundingClientRect(); part(e.clientX - r.left, e.clientY - r.top); return; }
      if (!free()) return; touched = true; const r = sceneEl.getBoundingClientRect(); stroke(e.clientX - r.left, e.clientY - r.top); };
    hero.addEventListener('pointermove', at, { passive: true });
    hero.addEventListener('touchmove', (e) => at(e.touches[0]), { passive: true });
    // One stroke across the face on arrival, so people know it is there
    const hint = new MutationObserver(() => {
      if (!body.classList.contains('settled')) return;
      hint.disconnect();
      if (touched || scrollY > 40) return;
      const p = person.getBoundingClientRect(), c = sceneEl.getBoundingClientRect(), t0 = performance.now();
      const go = (now) => { const g = (now - t0) / 1100; if (g > 1 || touched || !free()) return; stroke(p.left - c.left + p.width * (-0.05 + 1.0 * g), p.top - c.top + p.height * (0.40 - 0.30 * g + 0.07 * Math.sin(g * 6.3))); requestAnimationFrame(go); };
      requestAnimationFrame(go);
    });
    hint.observe(body, { attributes: true, attributeFilter: ['class'] });

    // The dive needs a full-height screen; phones held sideways just scroll on
    gsap.matchMedia().add('(min-height: 540px)', () => {
    // Scroll: the code spreads from the face, the name lifts away, and the page goes in between the characters
    gsap.timeline({
      scrollTrigger: { trigger: heroRun, start: 0, end: () => Math.max(1, heroRun.offsetHeight - innerHeight), scrub: true, invalidateOnRefresh: true,
        onUpdate: (st) => person.classList.toggle('is-code', st.progress > 0.29 / DIVE) },
      onUpdate: () => wake(),
    })
      // On phones the portrait stands on the black copy band; it steps down as the band clears
      .to('.hero-art', { y: () => (compact.matches ? $('.hero-copy').offsetHeight : 0), duration: 0.12, ease: 'sine.inOut' }, 0.02)
      .to(S, { burst: 1.3, duration: 0.24, ease: 'sine.in' }, 0.02)
      .to('.name', { yPercent: -30, duration: 0.2, ease: 'power1.in' }, 0.05)
      .to('.name', { opacity: 0, duration: 0.13, ease: 'none' }, 0.1)
      .to('.hero-copy > *', { opacity: 0, duration: 0.08, ease: 'none' }, 0.02)
      .to('.hero-copy', { opacity: 0, duration: 0.04, ease: 'none' }, 0.13)
      .to('.orbit', { opacity: 0, scale: 0.86, duration: 0.14, ease: 'none' }, 0.1)
      // in through the eye: even speed all the way, black only once the pupil fills the screen
      .to(S, { real: 0, duration: 0.05, ease: 'none' }, 0.26)
      .to(S, { dive: 4.9, duration: 0.4, ease: 'sine.in' }, 0.25)
      .to(S, { dark: 1, duration: 0.09, ease: 'sine.inOut' }, 0.555)
      .to(S, { tun: 1, duration: 0.12, ease: 'none' }, 0.62)
      .to(S, { drift: 0.5, duration: 0.5, ease: 'power2.out' }, 0.6) // a rush at first, almost still once the words are up
      .to(S, { tun: 0.15, duration: 0.16, ease: 'none' }, 0.76)
      // the same characters gather into IDEA, regroup as CODE, and set solid as LIVE
      .to(S, { words: 1, duration: 0.26, ease: 'none' }, 0.64)
      .to(S, { words: 2, duration: 0.2, ease: 'none' }, 0.98)
      .to(S, { words: 3, duration: 0.2, ease: 'none' }, 1.25)
      .to(S, { solid: 1, duration: 0.08, ease: 'none' }, 1.42)
      .to({}, { duration: 0.06 }, DIVE - 0.06);
    return () => { person.classList.remove('is-code'); wake(); };
    });
  }

  /* ---------- Line figures: they answer the pointer and rest otherwise ---------- */
  if (window.hairline) $$('.fig').forEach((el) => {
    try { window.hairline[el.dataset.fig](el, { intensity: 0.7 }); el.setAttribute('aria-hidden', 'true'); } catch (err) { el.textContent = ''; }
  });

  /* ---------- About statement: held on screen while the scroll reads it out ----------
     Plain words light up in turn. Each key phrase (the <b>s in the page) arrives the way its words mean.
     It is all one timeline tied to the scroll, so it also runs backwards, and the page without script is the finished text. */
  const st = $('#statement'), sayRun = $('.say-run'), say1 = $('.say');
  const readOut = () => {
    const el = (cls, text) => { const s = document.createElement('span'); s.className = cls; if (text != null) s.textContent = text; return s; };
    const plain = st.textContent.replace(/\s+/g, ' ').trim(), beats = [], box = el('st-live'); box.setAttribute('aria-hidden', 'true');
    let last = null;
    [...st.childNodes].forEach((node) => {
      const kind = node.nodeType === 1 ? node.className : '', group = kind ? { kind, words: [], chars: [] } : null;
      if (group) beats.push(group);
      node.textContent.split(/(\s+)/).forEach((tok) => {
        if (!tok) return;
        if (/^\s+$/.test(tok)) { box.append(' '); last = null; return; }
        if (!group && last) { last.append(el('after', tok)); return; } // a comma stays with the word before it
        const w = el(`w ${kind}`, group ? null : tok);
        if (group) { const k = el('k'); [...tok].forEach((ch) => { const s = el('c', ch); k.append(s); group.chars.push(s); }); w.append(k); group.words.push(w); } else beats.push({ words: [w] });
        box.append(w); last = w;
      });
    });
    st.replaceChildren(el('sr-only', plain), box);
    return beats;
  };
  const GLYPHS = '{}<>=/;()[]01+*#&', decode = (chars, v) => chars.forEach((ch, i) => {
    const at = (i / chars.length) * 0.68, k = (v - at) / 0.32;
    ch.classList.toggle('code', k < 1); ch.style.setProperty('--on', k <= 0 ? 0 : 1);
    if (k < 1) ch.dataset.g = GLYPHS[(i * 7 + Math.floor(Math.max(0, k) * 7) * 5) % GLYPHS.length];
  });
  const ACT = {
    // comes up from behind the line, as on the first screen
    'k-name': (tl, g, t) => { tl.fromTo(g.chars, { yPercent: 115 }, { yPercent: 0, duration: 0.8, stagger: 0.04, ease: 'power3.out' }, t); return 1.1; },
    // blocks with weight: each letter drops, lands flat and springs back to height
    'k-solid': (tl, g, t) => { g.chars.forEach((ch, i) => { const s = t + i * 0.07; tl.fromTo(ch, { y: '-1.5em', opacity: 0 }, { y: 0, opacity: 1, duration: 0.42, ease: 'power3.in' }, s).fromTo(ch, { scaleY: 1 }, { scaleY: 0.62, duration: 0.09, ease: 'none', immediateRender: false }, s + 0.42).to(ch, { scaleY: 1, duration: 0.3, ease: 'back.out(3)' }, s + 0.51); }); return g.chars.length * 0.07 + 0.75; },
    // smudged, then wiped clean by a blade passing over
    'k-clean': (tl, g, t) => { tl.fromTo(g.words, { '--wipe': 0 }, { '--wipe': 1, duration: 0.75, stagger: 0.55, ease: 'sine.inOut' }, t).fromTo(g.chars, { filter: 'blur(0.16em)', opacity: 0.3 }, { filter: 'blur(0em)', opacity: 1, duration: 0.22, stagger: 1.1 / g.chars.length, ease: 'none' }, t + 0.08); return 1.4; },
    // code first, words after
    'k-ai': (tl, g, t) => { const s = { v: 0 }; decode(g.chars, 0); tl.to(s, { v: 1, duration: 1.8, ease: 'none', onUpdate: () => decode(g.chars, s.v) }, t); return 1.9; },
    // everything else goes quiet while it is said
    'k-quiet': (tl, g, t, before) => { tl.to(before, { opacity: 0.2, duration: 0.5, ease: 'sine.out' }, t).fromTo(g.chars, { opacity: 0, x: (i) => `${(i - g.chars.length / 2) * 0.05}em` }, { opacity: 1, x: 0, duration: 1, stagger: 0.03, ease: 'sine.out' }, t + 0.15).to(before, { opacity: 1, duration: 0.5, ease: 'sine.in' }, t + 1.5); return 1.95; },
    // leaning like dominoes, set upright one by one
    'k-stand': (tl, g, t) => { tl.fromTo(g.chars, { rotation: 72, opacity: 0, transformOrigin: '0% 82%' }, { rotation: 0, opacity: 1, duration: 0.6, stagger: 0.07, ease: 'back.out(1.6)' }, t); return 1.4; },
    // two uncertain copies agree on one
    'k-true': (tl, g, t) => { tl.fromTo(g.chars[0].parentElement, { '--split': 1, opacity: 0.25 }, { '--split': 0, opacity: 1, duration: 1.1, ease: 'power2.inOut' }, t); return 1.2; },
    // a small jump along the word
    'k-joy': (tl, g, t) => { tl.fromTo(g.chars, { y: '0.9em', rotation: (i) => (i % 2 ? 14 : -14), opacity: 0 }, { y: 0, rotation: 0, opacity: 1, duration: 0.7, stagger: 0.06, ease: 'back.out(3.4)' }, t); return 1.4; },
  };
  const beats = G ? readOut() : null;
  // Held only where the whole statement fits under the menu bar
  const holdSay = () => { root.classList.add('say-held'); root.classList.toggle('say-held', say1.scrollHeight <= say1.clientHeight + 1); };
  if (G) { holdSay(); document.fonts?.ready.then(() => { const was = root.classList.contains('say-held'); holdSay(); if (was !== root.classList.contains('say-held')) ScrollTrigger.refresh(); }); }

  /* ---------- Certifications: one engraved seal that is re-cut for each certificate ----------
     The pattern is guilloche, the woven line work printed on certificates: families of waves between two moving edges.
     Each issuer has its own wave numbers; going from one to the next blends them, so the lines never jump. */
  const sealRun = $('.seal-run'), sealStage = $('.seal-stage'), certEls = $$('.cert');
  const seal = (() => {
    const box = $('.seal'), cv = $('canvas', box), x = cv.getContext('2d'), words = $('textPath', box), ring = $('.seal-words', box);
    // n: waves in the outer band, m: petals on its edge, i: waves in the inner band, d: how deep the petals are
    const CUT = { oracle: { n: 18, m: 12, i: 9, d: 0.075 }, sap: { n: 10, m: 5, i: 15, d: 0.11 }, cisco: { n: 24, m: 8, i: 6, d: 0.05 }, qualcomm: { n: 14, m: 7, i: 21, d: 0.09 } };
    const keys = certEls.map((c) => c.dataset.seal), N = 720, TAU = Math.PI * 2, OUT = 20, IN = 12;
    const wave = {}; Object.values(CUT).flatMap((k) => [k.n, k.m, k.i]).forEach((n) => { if (wave[n]) return; const co = new Float32Array(N + 1), si = new Float32Array(N + 1); for (let t = 0; t <= N; t++) { co[t] = Math.cos(n * t / N * TAU); si[t] = Math.sin(n * t / N * TAU); } wave[n] = [co, si]; });
    const s = { w: keys.map((_, i) => (i ? 0 : 1)), cut: 1, turn: 0, px: 0, py: 0, near: 0 };
    const cosT = wave[1] || (() => { const co = new Float32Array(N + 1), si = new Float32Array(N + 1); for (let t = 0; t <= N; t++) { co[t] = Math.cos(t / N * TAU); si[t] = Math.sin(t / N * TAU); } return [co, si]; })();
    let S = 0, INK = '#0e0e0e', RED = '#a01010', queued = false;
    const band = (count, key, lo, hi, petals, colour, width, from) => {
      x.strokeStyle = colour; x.lineWidth = width; const R = S * 0.418, end = Math.round(N * Math.min(1, Math.max(0, (s.cut - from) / (1 - from)))); if (!end) return;
      const at = Math.atan2(s.py, s.px), rr = Math.hypot(s.px, s.py);
      for (let k = 0; k < count; k++) {
        const ph = k / count * TAU, cp = Math.cos(ph), sp = Math.sin(ph); x.beginPath();
        for (let t = 0; t <= end; t += 2) {
          let v = 0, e = 0;
          for (let q = 0; q < keys.length; q++) { const w = s.w[q]; if (w < 0.002) continue; const u = CUT[keys[q]], W1 = wave[u[key]]; v += w * (W1[0][t] * cp - W1[1][t] * sp); e += w * u.d * wave[u.m][0][t]; }
          let r = lo + (hi - lo) * (0.5 + 0.5 * v) + e * petals;
          if (s.near > 0.01) { let da = Math.abs(t / N * TAU + s.turn - at) % TAU; if (da > Math.PI) da = TAU - da; const g = Math.exp(-(da * da) / 0.07) * s.near; r += (rr - r) * g * 0.34; } // the lines lean towards the pointer
          const X = cosT[0][t] * r * R, Y = cosT[1][t] * r * R; t ? x.lineTo(X, Y) : x.moveTo(X, Y);
        }
        x.stroke();
      }
    };
    const draw = () => {
      queued = false; if (!S) return; const dpr = cv.width / S;
      x.setTransform(dpr, 0, 0, dpr, 0, 0); x.clearRect(0, 0, S, S); x.translate(S / 2, S / 2); x.rotate(s.turn); x.lineJoin = 'round';
      const thin = Math.max(0.55, S / 760);
      band(OUT, 'n', 0.56, 0.93, 1, INK, thin, 0); band(IN, 'i', 0.3, 0.56, 0.45, RED, thin, 0.15);
    };
    const ask = () => { if (!queued) { queued = true; requestAnimationFrame(draw); } };
    const fit = () => { S = cv.clientWidth; const dpr = Math.min(devicePixelRatio || 1, 2); cv.width = cv.height = Math.round(S * dpr); draw(); };
    // The words go round as many times as fit, sized so they close up exactly
    const LONG = TAU * 279, say = (i) => { const c = certEls[i], text = words.parentNode, line = `${$('.cert-what', c).textContent.trim()}, ${$('.cert-date', c).textContent.trim().replace(/^Issued/, 'issued')}`.replace(/ /g, '\u00a0') + '\u00a0'.repeat(6);
      text.style.fontSize = '17px'; words.removeAttribute('textLength'); words.textContent = line; const one = words.getComputedTextLength() || line.length * 8.6, times = Math.max(1, Math.round(LONG / one));
      text.style.fontSize = `${Math.min(22, 17 * LONG / (one * times)).toFixed(2)}px`; words.textContent = line.repeat(times); words.setAttribute('textLength', (LONG - 1).toFixed(0));
      box.classList.toggle('open', !$('.cert-verify', c)); };
    new ResizeObserver(fit).observe(cv); say(0); fit(); document.fonts?.ready.then(() => say(Math.max(0, certEls.findIndex((c) => c.classList.contains('now')))));
    return { s, ask, say, box, ring };
  })();
  const holdSeal = () => { root.classList.add('seal-held'); root.classList.toggle('seal-held', sealStage.scrollHeight <= sealStage.clientHeight + 1 && $('.seal').offsetHeight > 150); };
  let showCert = null;
  if (G) {
    root.classList.add('seal-on'); holdSeal(); document.fonts?.ready.then(() => { const was = root.classList.contains('seal-held'); holdSeal(); if (was !== root.classList.contains('seal-held')) ScrollTrigger.refresh(); });
    let now = -1;
    showCert = (i) => {
      if (i === now) return; const first = now < 0; now = i;
      certEls.forEach((c, k) => { c.classList.toggle('now', k === i); $('button', c)?.setAttribute('aria-expanded', String(k === i)); });
      if (first) return;
      gsap.to(seal.s.w, { ...Object.fromEntries(certEls.map((_, k) => [k, k === i ? 1 : 0])), duration: 1.1, ease: 'power3.inOut', overwrite: true, onUpdate: seal.ask });
      gsap.timeline({ overwrite: true }).to(seal.ring, { opacity: 0, rotation: '+=24', svgOrigin: '300 300', duration: 0.3, ease: 'power2.in', overwrite: true }).add(() => seal.say(now)).to(seal.ring, { opacity: 1, rotation: '+=40', svgOrigin: '300 300', duration: 0.8, ease: 'power3.out' });
      gsap.fromTo($$('.seal-core, .seal-tick', seal.box), { scale: 0.82, transformOrigin: '50% 50%', svgOrigin: '300 300' }, { scale: 1, duration: 0.7, delay: 0.35, ease: 'back.out(2.6)', overwrite: 'auto' }); // pressed again
    };
    // Each name is also a button: it brings its certificate up
    certEls.forEach((c, i) => {
      const h = $('.cert-name', c), more = $('.cert-more', c), btn = document.createElement('button'); more.id = `cert-${c.dataset.seal}`;
      btn.type = 'button'; btn.textContent = h.textContent; btn.setAttribute('aria-controls', more.id); h.replaceChildren(btn);
      btn.addEventListener('click', () => { if (!root.classList.contains('seal-held')) { showCert(i); return; } const top = sealRun.getBoundingClientRect().top + scrollY, len = sealRun.offsetHeight - innerHeight; scrollToTarget(top + len * ((i + 0.5) / certEls.length)); });
    });
    showCert(0);
    if (fine) { const near = (v) => gsap.to(seal.s, { near: v, duration: 0.6, ease: 'power2.out', overwrite: 'auto', onUpdate: seal.ask });
      seal.box.addEventListener('pointermove', (e) => { const r = seal.box.getBoundingClientRect(), k = r.width * 0.418; gsap.to(seal.s, { px: (e.clientX - r.left - r.width / 2) / k, py: (e.clientY - r.top - r.height / 2) / k, duration: 0.35, ease: 'power2.out', overwrite: 'auto', onUpdate: seal.ask }); if (seal.s.near < 1) near(1); });
      seal.box.addEventListener('pointerleave', () => near(0)); }
  }

  /* ---------- Numbers: each digit is a reel that spins to its place, last digit longest ---------- */
  const countUp = (el) => {
    const raw = el.dataset.final ?? el.textContent;
    el.dataset.final = raw;
    if (!G || !/\d/.test(raw)) { el.textContent = raw; return; }
    el.replaceChildren(...[...raw].map((ch) => {
      const cell = document.createElement('bdi');
      if (!/\d/.test(ch)) { cell.textContent = ch; return cell; }
      cell.className = 'reel'; cell.style.setProperty('--d', ch);
      cell.append(Object.assign(document.createElement('bdi'), { textContent: ch }));
      const strip = document.createElement('bdi'); strip.className = 'strip'; strip.setAttribute('aria-hidden', 'true'); strip.textContent = '0123456789'.repeat(2); cell.append(strip);
      return cell;
    }));
    const strips = $$('.strip', el);
    gsap.fromTo(strips, { yPercent: 0 }, { yPercent: (i, s) => -5 * (10 + Number(s.parentElement.style.getPropertyValue('--d'))), duration: (i) => 1 + i * 0.22, ease: 'power3.inOut' });
    gsap.delayedCall(1.1 + strips.length * 0.22, () => { el.textContent = raw; });
  };

  /* ---------- Diagram draw ---------- */
  const drawDiagram = (svg, extra = {}) => {
    const solid = $$('.wire:not(.dash)', svg), dashed = $$('.wire.dash', svg), nodes = $$('.node', svg);
    const tl = gsap.timeline({ paused: !!extra.paused });
    tl.from(nodes, { opacity: 0, scale: 0.85, transformOrigin: '50% 50%', duration: 0.6, stagger: 0.06, ease: 'back.out(1.6)' });
    if (window.DrawSVGPlugin) tl.from(solid, { drawSVG: '0%', duration: 0.7, stagger: 0.07, ease: 'power2.inOut' }, '-=0.3');
    tl.from(dashed, { opacity: 0, duration: 0.5 }, '<');
    return tl;
  };

  /* Text animation. Every heading moves the way its words mean; TEXT holds the styles, SAY says who gets which.
     Each one runs once, takes about a second, and ends on the plain text. */
  let say = () => {};
  // Positions are always measured with moving parts in their final place; otherwise text inside them waits for a spot that is too far down
  const atRest = (fn) => { root.classList.add('measuring'); const r = fn(); root.classList.remove('measuring'); return r; };
  const WIDE = '112.5%', out = 'power4.out', rnd = (a, b) => gsap.utils.random(a, b);
  const TEXT = {
    // words come up from behind a line
    rise: { type: 'words', mask: 'words', run: (tl, s) => tl.from(s.words, { yPercent: 135, duration: 0.95, stagger: 0.06, ease: out }) },
    // a tangle of letters is put in order
    untangle: { type: 'words,chars', run: (tl, s) => tl.from(s.chars, { x: () => rnd(-60, 60), y: () => rnd(-46, 46), rotation: () => rnd(-80, 80), opacity: 0, duration: 1.1, stagger: { amount: 0.3, from: 'random' }, ease: 'expo.out' }) },
    // driven in from the left, leaning into it, braking upright
    ship: { type: 'words', run: (tl, s) => tl.from(s.words, { x: -160, skewX: 24, opacity: 0, duration: 1, stagger: 0.09, ease: out }) },
    // a press passes over each line and leaves the ink behind
    print: { type: 'lines', run: (tl, s) => s.lines.forEach((l, i) => { l.classList.add('press'); tl.fromTo(l, { '--ink': 0 }, { '--ink': 1, duration: 0.95, ease: 'power2.inOut' }, i * 0.22); }) },
    // stamped on, one word after the other
    stamp: { type: 'words', run: (tl, s) => tl.from(s.words, { scale: 1.9, opacity: 0, rotation: () => rnd(-5, 5), duration: 0.42, stagger: 0.15, ease: 'power4.in' }).to(s.elements, { y: 3, duration: 0.05, repeat: 1, yoyo: true, ease: 'none' }) },
    // blocks grow from the ground; the last word is switched on
    build: { type: 'words,chars', run: (tl, s, el) => {
      const last = $$('em .tc', el), rest = s.chars.filter((c) => !last.includes(c));
      tl.from(rest, { scaleY: 0, transformOrigin: '50% 82%', duration: 0.7, stagger: 0.028, ease: 'expo.out' });
      if (last.length) tl.from(last, { opacity: 0.12, duration: 0.5, ease: 'steps(1)', keyframes: { opacity: [0.12, 1, 0.12, 0.12, 1, 0.3, 1] } }, '-=0.25');
    } },
    // each word is struck with a marker that flares and fades; the last one keeps its light
    flicker: { type: 'words', run: (tl, s, el) => {
      const lit = $$('em .tw', el);
      s.words.forEach((w, i) => { const t = i * 0.13, end = lit.includes(w);
        tl.fromTo(w, { '--mark': 0, opacity: 0.1 }, { opacity: 1, duration: 0.04, ease: 'none' }, t).add(() => {}, t)
          .fromTo(w, { '--mark': 0 }, { keyframes: { '--mark': [0, 1, 0.25, 1, 1, end ? 1 : 0.5, 0] }, duration: end ? 1.5 : 0.95, ease: 'none' }, t); });
    } },
    // the letters themselves open from narrow to wide
    widen: { type: 'lines', run: (tl, s) => tl.from(s.lines, { fontStretch: '62%', opacity: 0, duration: 1.15, stagger: 0.1, ease: 'expo.out' }) },
    // typed, with a caret
    type: { type: 'words,chars', run: (tl, s, el) => { el.classList.add('typing-on'); tl.from(s.chars, { opacity: 0, duration: 0.001, stagger: 0.07, ease: 'none', onUpdate() { const n = Math.min(s.chars.length - 1, Math.floor(this.time() / 0.07)); s.chars.forEach((c, i) => c.classList.toggle('caret', i === n)); } }).add(() => { s.chars.forEach((c) => c.classList.remove('caret')); }, '+=0.7'); } },
    // a signal runs through the weight of the letters
    signal: { type: 'words,chars', run: (tl, s) => tl.from(s.chars, { fontWeight: 100, opacity: 0.15, duration: 0.8, stagger: { each: 0.06, from: 'center' }, ease: 'sine.inOut' }) },
    // arrives letter by letter from the right, like a response
    request: { type: 'words,chars', run: (tl, s) => tl.from(s.chars, { x: 90, opacity: 0, duration: 0.7, stagger: 0.028, ease: 'expo.out' }) },
    // dropped in from above, one row on the last
    stack: { type: 'words,chars', mask: 'words', run: (tl, s) => tl.from(s.chars, { yPercent: -140, duration: 0.6, stagger: 0.05, ease: 'bounce.out' }) },
    // checks pass one by one: red until they do
    pass: { type: 'words,chars', run: (tl, s) => tl.fromTo(s.chars, { opacity: 0.16 }, { opacity: 1, duration: 0.05, stagger: 0.035, ease: 'none' }).fromTo(s.chars, { color: '#c21a1a' }, { color: 'inherit', duration: 0.5, stagger: 0.035, ease: 'none', clearProps: 'color' }, 0.12) },
    // pulled into focus
    focus: { type: 'words,chars', run: (tl, s) => tl.from(s.chars, { filter: 'blur(14px)', opacity: 0, duration: 0.9, stagger: { amount: 0.35, from: 'edges' }, ease: 'power2.out', clearProps: 'filter' }) },
    // letters rise like bars on a chart
    bars: { type: 'words,chars', run: (tl, s) => tl.from(s.chars, { scaleY: () => rnd(0.05, 0.5), opacity: 0, transformOrigin: '50% 80%', duration: 0.8, stagger: 0.03, ease: 'back.out(2.2)' }) },
    // spread apart, then closed tight
    lock: { type: 'lines', run: (tl, s, el) => tl.from(s.lines, { letterSpacing: parseFloat(getComputedStyle(el).fontSize) * 0.34 + 'px', opacity: 0, duration: 1, ease: 'expo.inOut' }) },
    // turned over like a card
    flip: { type: 'words,chars', run: (tl, s) => tl.from(s.chars, { rotationX: -95, transformPerspective: 500, transformOrigin: '50% 100%', opacity: 0, duration: 0.8, stagger: 0.045, ease: 'back.out(1.5)' }) },
    // read from left to right by a scanner
    scan: { type: 'lines', run: (tl, s) => s.lines.forEach((l, i) => { l.classList.add('scan'); tl.fromTo(l, { '--ink': 0 }, { '--ink': 1, duration: 1.05, ease: 'sine.inOut' }, i * 0.2); }) },
    // unsteady, then settled
    doubt: { type: 'words', run: (tl, s) => tl.from(s.words, { opacity: 0, duration: 0.3, stagger: 0.07 }).from(s.words, { rotation: (i) => (i % 2 ? 7 : -6), y: (i) => (i % 2 ? 9 : -7), duration: 1.2, stagger: 0.07, ease: 'elastic.out(1, .45)' }, 0) },
    // one word leads to the next
    reason: { type: 'words', run: (tl, s) => tl.from(s.words, { opacity: 0.12, x: -14, duration: 0.45, stagger: 0.13, ease: 'power2.out' }) },
    // pushed apart from the middle
    part: { type: 'words,chars', run: (tl, s) => tl.from(s.chars, { x: (i, t, all) => ((all.length - 1) / 2 - i) * 13, opacity: 0, duration: 0.85, ease: 'expo.out' }) },
    // lines slide in from alternate sides
    weave: { type: 'lines', mask: 'lines', run: (tl, s) => tl.from(s.lines, { xPercent: (i) => (i % 2 ? 104 : -104), duration: 1.05, stagger: 0.08, ease: out }) },
    // paragraphs: line by line, quietly
    lines: { type: 'lines', mask: 'lines', run: (tl, s) => tl.from(s.lines, { yPercent: 105, duration: 0.8, stagger: 0.08, ease: 'power3.out' }) },
    drift: { type: 'words', run: (tl, s) => tl.from(s.words, { opacity: 0, y: 8, duration: 0.5, stagger: 0.022, ease: 'power2.out' }) },
    ink: { type: 'words', run: (tl, s) => tl.from(s.words, { opacity: 0, filter: 'blur(5px)', duration: 0.55, stagger: 0.02, ease: 'none', clearProps: 'filter' }) },
  };
  if (G) {
    say = (el, style, scrollTrigger, delay = 0) => {
      if (!el || !window.SplitText) return;
      const { type, mask, run } = TEXT[style], solo = /chars/.test(type);
      SplitText.create(el, {
        type, mask, wordsClass: 'tw', charsClass: 'tc', linesClass: 'tn', aria: solo && /^H\d$/.test(el.tagName) ? 'auto' : 'none', autoSplit: true,
        onSplit: (self) => atRest(() => {
          const tl = gsap.timeline({ scrollTrigger, delay, onComplete: () => { el.classList.remove('typing-on'); self.revert(); } });
          run(tl, self, el); return tl;
        }),
      });
    };
    const on = (el, at = 88) => ({ trigger: el, start: `top ${at}%`, once: true });
    const SAY = {
      '#exp-title': 'ship', '#research-title': 'print', '#cert-title': 'stamp', '#contact-title': 'flicker',
      '.tk-title': 'widen', '.tk-lang h4': 'type', '.tk-ai h4': 'signal', '.tk-back h4': 'request', '.tk-front h4': 'part', '.tk-db h4': 'stack', '.tk-ops h4': 'pass',
      '.principles li:nth-child(1) h3': 'focus', '.principles li:nth-child(2) h3': 'bars', '.principles li:nth-child(3) h3': 'lock',
      '.proj-card:nth-child(1) .pc-name': 'flip', '.proj-card:nth-child(2) .pc-name': 'scan',
      '.tl-item:nth-child(1) h4': 'request', '.tl-item:nth-child(2) h4': 'type', 
      '.paper:nth-child(1) h3': 'weave', '.paper:nth-child(2) h3': 'focus',
      '.big-sub': 'lines', '.tk-sub, .tk-desc': 'drift', '.pc-line': 'ink', '.tl-sum, .edu article > p': 'drift', '.paper-main > p:not(.paper-authors)': 'lines', '.paper-authors': 'ink', '.principles p': 'lines',
    };
    Object.entries(SAY).forEach(([q, style]) => $$(q).forEach((el) => say(el, style, on(el, el.matches('.big-title, .contact-title') ? 85 : 88), el.matches('p, .pc-line') ? 0.18 : 0.08)));

    /* Section labels come out from behind the start of their line, and the line draws away from them */
    $$('.sec-head').forEach((h) => gsap.timeline({ scrollTrigger: on(h) })
      .from($('.sec-title', h), { clipPath: 'inset(0 0 0 100%)', x: 26, duration: 0.7, ease: 'power3.out', clearProps: 'clipPath,transform' })
      .from($('.sec-line', h), { scaleX: 0, transformOrigin: 'left', duration: 1.2, ease: 'expo.inOut' }, 0.1));
    /* Dates tick across; big years and degree tags open like the headings */
    $$('.tl-top time, .edu-top time').forEach((t) => gsap.from(t, { clipPath: 'inset(0 100% 0 0)', duration: 0.8, ease: 'steps(9)', clearProps: 'clipPath', scrollTrigger: on(t) }));
    $$('.paper-year').forEach((t) => gsap.from(t, { fontStretch: '62%', opacity: 0, duration: 1.1, ease: 'expo.out', clearProps: 'fontStretch,opacity', scrollTrigger: on(t) }));
    /* Degrees: the capitals of the full title travel up and become its short name */
    $$('.edu article').forEach((a) => {
      const tag = $('.edu-tag', a), h4 = $('h4', a), name = tag.textContent.trim(), node = h4.firstChild;
      tag.replaceChildren(...[...name].map((ch) => Object.assign(document.createElement('span'), { textContent: ch })));
      gsap.set(tag.children, { opacity: 0 });
      ScrollTrigger.create({ ...on(a, 70), onEnter: () => {
        let from = 0; const range = document.createRange(), size = parseFloat(getComputedStyle(h4).fontSize) / parseFloat(getComputedStyle(tag).fontSize);
        const tl = gsap.timeline({ onComplete: () => { tag.textContent = name; } });
        [...tag.children].forEach((ch, i) => {
          const at = node.data.indexOf(name[i], from); from = at + 1; range.setStart(node, at); range.setEnd(node, at + 1);
          const f = range.getBoundingClientRect(), t = ch.getBoundingClientRect();
          tl.fromTo(ch, { x: f.left + f.width / 2 - t.left - t.width / 2, y: f.top + f.height / 2 - t.top - t.height / 2, scale: size, opacity: 1, color: '#0e0e0e' }, { x: 0, y: 0, scale: 1, color: getComputedStyle(tag).color, duration: 1, ease: 'expo.inOut' }, 0.25 + i * 0.12);
        });
      } });
    });
    /* Footer: the full name folds up into the initials that sign the page */
    { const mark = $('.foot-brand .logo'), full = document.createElement('span'); full.className = 'fold'; full.setAttribute('aria-hidden', 'true');
      full.append(...[...'Santhosh Kumar'].map((ch) => Object.assign(document.createElement('span'), { textContent: ch, className: ch === ' ' ? 'gap' : '' })));
      const L = [...full.children], K = L[9], rest = L.filter((x) => x !== L[0] && x !== K);
      mark.append(full); mark.classList.add('folding');
      ScrollTrigger.create({ trigger: '.footer', start: 'top 70%', once: true, onEnter: () => gsap.timeline({ onComplete: () => { full.remove(); mark.classList.remove('folding'); } })
        .from(L, { yPercent: 110, opacity: 0, duration: 0.6, stagger: 0.025, ease: 'power3.out' })
        .to(rest, { opacity: 0, duration: 0.35, stagger: { each: 0.03, from: 'end' }, ease: 'power2.in' }, '+=0.45')
        .to(K, { x: () => L[0].offsetLeft + L[0].offsetWidth - K.offsetLeft, duration: 0.9, ease: 'expo.inOut' }, '<0.15')
        .fromTo(mark, { '--dot': 0 }, { '--dot': 1, duration: 0.4, ease: 'back.out(4)' }, '-=0.12') });
    }
    /* Tags run in after one another */
    $$('.tags, .chips').forEach((u) => gsap.from(u.children, { x: -18, opacity: 0, duration: 0.5, stagger: 0.05, ease: 'power3.out', clearProps: 'transform,opacity', scrollTrigger: on(u, 92) }));
    $$('.pc-stats b, .research-stats dt').forEach((el) => ScrollTrigger.create({ ...on(el, 92), onEnter: () => countUp(el) }));
    /* Footer: columns fill from the top */
    $$('.foot-col').forEach((c, i) => gsap.from(c.children, { y: 18, opacity: 0, duration: 0.55, delay: i * 0.08, stagger: 0.05, ease: 'power3.out', clearProps: 'transform,opacity', scrollTrigger: { trigger: '.footer', start: 'top 72%', once: true } }));

    /* Company names wipe in like a signature */
    $$('.company').forEach((el) => gsap.fromTo(el, { clipPath: 'inset(-10% 100% -20% 0%)' }, { clipPath: 'inset(-10% -5% -20% 0%)', duration: 0.9, delay: 0.35, ease: 'power2.inOut', clearProps: 'clipPath', scrollTrigger: { trigger: el, start: 'top 88%', once: true } }));

    /* Contact intro lights up with the scroll, echoing the About statement */
    if (window.SplitText) $$('.contact-lead').forEach((el) => SplitText.create(el, {
      type: 'words', aria: 'none', autoSplit: true,
      onSplit: (self) => gsap.fromTo(self.words, { opacity: 0.18 }, { opacity: 1, stagger: 0.1, ease: 'none', scrollTrigger: { trigger: el, start: 'top 95%', end: 'top 68%', scrub: 0.4 } }),
    }));

    const mm = gsap.matchMedia();

    /* Generic reveals */
    gsap.utils.toArray('.tk-search, .col-k, .contact-info, .case-bar').forEach((el) => {
      gsap.from(el, { y: 36, opacity: 0, duration: 1, ease: 'power3.out', scrollTrigger: { trigger: el, start: 'top 88%', once: true } });
    });

    /* Principles: the row settles in once; its icon replays each time it comes into view, and on hover */
    const PR = {
      // a photo is scanned, then approved
      verify: (tl, q) => tl.from(q('.pr-frame'), { drawSVG: '0%', duration: 0.6, ease: 'power2.inOut' })
        .fromTo(q('.pr-photo'), { drawSVG: '0%', opacity: 1 }, { drawSVG: '100%', duration: 0.45, ease: 'power2.out' }, '-=0.15')
        .fromTo(q('.pr-scan'), { x: -13, opacity: 0 }, { opacity: 1, duration: 0.12 })
        .to(q('.pr-scan'), { x: 13, duration: 0.55, ease: 'sine.inOut', repeat: 1, yoyo: true })
        .to(q('.pr-scan'), { opacity: 0, duration: 0.15 })
        .to(q('.pr-photo'), { opacity: 0, duration: 0.2 }, '<')
        .from(q('.pr-tick'), { drawSVG: '0%', duration: 0.4, ease: 'power3.out' }, '<0.1'),
      // run it, clear it, run it again: same result
      measure: (tl, q) => tl.from(q('.pr-base'), { drawSVG: '0%', duration: 0.45, ease: 'power2.inOut' })
        .fromTo(q('.pr-bar'), { drawSVG: '0%' }, { drawSVG: '100%', duration: 0.55, stagger: 0.09, ease: 'power3.out' })
        .to(q('.pr-bar'), { drawSVG: '0%', duration: 0.3, stagger: 0.04, ease: 'power2.in' }, '+=0.35')
        .to(q('.pr-bar'), { drawSVG: '100%', duration: 0.55, stagger: 0.09, ease: 'power3.out' }, '+=0.1'),
      // the lock closes
      secure: (tl, q) => tl.from(q('.pr-body'), { drawSVG: '0%', duration: 0.6, ease: 'power2.inOut' })
        .from(q('.pr-shackle'), { drawSVG: '50% 50%', duration: 0.45, ease: 'power2.out' }, '-=0.25')
        .fromTo(q('.pr-shackle'), { y: -7 }, { y: 0, duration: 0.28, ease: 'power3.in' }, '+=0.3')
        .to(q('.pr-body, .pr-shackle'), { y: 2, duration: 0.08, yoyo: true, repeat: 1, ease: 'power1.out' })
        .from(q('.pr-key'), { drawSVG: '0%', duration: 0.3, ease: 'power3.out' }),
    };
    $$('.principles li').forEach((li) => {
      gsap.timeline({ scrollTrigger: { trigger: li, start: 'top 88%', once: true } })
        .fromTo(li, { '--rule': 0 }, { '--rule': 1, duration: 1.1, ease: 'power3.inOut' }, 0);
      const svg = $('.pr-ic', li);
      if (!window.DrawSVGPlugin) return;
      const tl = gsap.timeline({ paused: true });
      PR[svg.dataset.pr](tl, gsap.utils.selector(svg));
      const play = () => { if (!tl.isActive()) tl.restart(); };
      ScrollTrigger.create({ trigger: li, start: 'top 78%', end: 'bottom 12%', onEnter: play, onEnterBack: play });
      if (fine) li.addEventListener('mouseenter', play);
    });

    /* Toolkit chips pop in per tile */
    $$('.tk-tile').forEach((tile) => {
      gsap.fromTo($$('.tk-list li', tile), { y: 16, opacity: 0, scale: 0.92 }, { y: 0, opacity: 1, scale: 1, duration: 0.5, stagger: 0.04, ease: 'back.out(1.8)',
        clearProps: 'transform,opacity,translate,scale,rotate', scrollTrigger: { trigger: tile, start: 'top 80%', once: true } });
    });

    /* About statement: see ACT above */
    ScrollTrigger.addEventListener('refreshInit', holdSay);
    const said = gsap.timeline({ scrollTrigger: { trigger: sayRun, start: 'top 58%', end: () => (root.classList.contains('say-held') ? 'bottom bottom' : 'bottom 45%'), scrub: 0.5, invalidateOnRefresh: false } });
    let t = 0; const before = [];
    beats.forEach((g) => {
      if (g.kind) { // a blank to fill in, then the phrase, then its comma
        const len = ACT[g.kind](said, g, t, [...before]), tail = $$('.after', g.words[g.words.length - 1]);
        said.fromTo($$('.k', g.words[0].parentElement).filter((k) => g.words.includes(k.parentElement)), { visibility: 'hidden' }, { visibility: 'visible', duration: 0.01, ease: 'none' }, t)
          .fromTo(g.words, { '--blank': 1 }, { '--blank': 0, duration: Math.min(0.9, len * 0.7), ease: 'none' }, t);
        if (tail.length) said.fromTo(tail, { opacity: 0 }, { opacity: 1, duration: 0.15 }, t + len - 0.2);
        t += len;
      }
      else { said.fromTo(g.words, { opacity: 0.16 }, { opacity: 1, duration: 0.3, ease: 'none' }, t); t += 0.17; }
      before.push(...g.words);
    });
    said.fromTo('.st-more', { opacity: 0.16 }, { opacity: 1, duration: 0.4 }, t).to({}, { duration: 1.1 });
    /* Projects: the title passes through sideways. Its letters fly in from above and below and find their line; the problem is scattered, the production is not */
    { const run = $('.pass-run'), title = $('#work-title'), text = title.textContent.trim().replace(/\s+/g, ' ');
      const line = document.createElement('span'); line.className = 'pass-line'; line.setAttribute('aria-hidden', 'true');
      [...title.childNodes].forEach((n) => { const host = n.nodeType === 1 ? line.appendChild(document.createElement('em')) : line;
        n.textContent.split(/(\s+)/).forEach((tok) => { if (!tok) return; if (/^\s/.test(tok)) { host.append('\u00a0'); return; } [...tok].forEach((ch) => { const s = document.createElement('span'); s.className = 'pl'; s.textContent = ch; host.append(s); }); }); });
      const sr = Object.assign(document.createElement('span'), { className: 'sr-only', textContent: text });
      title.replaceChildren(sr, line); root.classList.add('pass-on');
      const L = $$('.pl', line).map((n, i) => ({ n, calm: !!n.closest('em'), dir: i % 2 ? 1 : -1, amp: 0.55 + ((i * 37) % 23) / 40, spin: ((i * 53) % 90) - 45 }));
      let far = 0;
      const size = () => { L.forEach((l) => { l.x = l.n.offsetLeft + l.n.offsetWidth / 2; }); far = Math.max(0, line.offsetWidth - innerWidth * (innerWidth > 960 ? 0.62 : 0.8)); };
      const draw = (p) => { const W = innerWidth, x = -far * p, pad = run.getBoundingClientRect().left;
        line.style.transform = `translate3d(${x.toFixed(1)}px,0,0)`;
        L.forEach((l) => { const k = Math.min(1, Math.max(0, (W * 1.02 - (pad + l.x + x)) / (W * 0.42))), q = Math.pow(1 - k, 2.2), a = l.calm ? 0.4 : 1;
          l.n.style.transform = q < 0.0005 ? '' : `translate3d(0,${(l.dir * l.amp * a * q * innerHeight * 0.8).toFixed(1)}px,0) rotate(${(l.spin * a * q).toFixed(1)}deg)`; }); };
      size(); const s = { p: 0 };
      ScrollTrigger.addEventListener('refreshInit', size);
      gsap.to(s, { p: 1, ease: 'none', onUpdate: () => draw(s.p), scrollTrigger: { trigger: run, start: 'top top', end: () => `bottom ${innerHeight * 1.2}px`, scrub: 0.4, onRefresh: () => draw(s.p) } });
      draw(0);
    }
    /* Certifications: the seal is cut as the section arrives, then the scroll steps through the four */
    ScrollTrigger.addEventListener('refreshInit', holdSeal);
    gsap.fromTo(seal.s, { cut: 0, turn: -0.9 }, { cut: 1, turn: 0, ease: 'none', onUpdate: seal.ask, scrollTrigger: { trigger: sealRun, start: 'top 85%', end: 'top 12%', scrub: 0.5 } });
    ScrollTrigger.create({ trigger: sealRun, start: 'top top', end: 'bottom bottom', onUpdate: (t) => { if (!root.classList.contains('seal-held')) return; showCert(Math.min(certEls.length - 1, Math.floor(t.progress * certEls.length))); seal.s.turn = t.progress * 0.8; seal.ask(); } });
    /* Into Research: the word comes at you until you pass through its ink, and the ink is the next section */
    { const run = $('.fly-run'), cv = $('.fly'), x = cv.getContext('2d'), WORD = 'Research', s = { p: 0 };
      const css = getComputedStyle(root), PAPER = css.getPropertyValue('--paper').trim(), INK = getComputedStyle($('.research')).backgroundColor, face = css.getPropertyValue('--display').trim();
      const font = (g, px) => { g.font = `850 ${px}px ${face}`; try { g.fontStretch = 'semi-expanded'; } catch { /* older browsers */ } g.textAlign = 'center'; g.textBaseline = 'alphabetic'; };
      let W = 0, Hh = 0, px = 0, eye = null; root.classList.add('fly-on');
      // the roomiest spot inside the letters: the point furthest from any edge
      const aim = () => { const w = 900, hh = 220, b = document.createElement('canvas'); b.width = w; b.height = hh; const g = b.getContext('2d', { willReadFrequently: true }); font(g, 160); g.fillText(WORD, w / 2, 170);
        const d = g.getImageData(0, 0, w, hh).data, D = new Uint16Array(w * hh); let best = 0, at = 0;
        for (let i = w + 1; i < w * hh; i++) if (d[i * 4 + 3] > 200) { D[i] = Math.min(D[i - 1], D[i - w], D[i - w - 1]) + 1; if (D[i] > best) { best = D[i]; at = i; } }
        eye = { x: (at % w - best / 2 - w / 2) / 160, y: (Math.floor(at / w) - best / 2 - 170) / 160, r: best / 2 / 160 }; };
      const fit = () => { W = cv.clientWidth; Hh = cv.clientHeight; const dpr = Math.min(devicePixelRatio || 1, 1.5); cv.width = Math.round(W * dpr); cv.height = Math.round(Hh * dpr); px = Math.min(W * 0.15, Hh * 0.34); aim(); draw(); };
      const draw = () => { if (!W || !eye) return; const dpr = cv.width / W, p = s.p, full = Math.max(W, Hh) / 2 / (eye.r * px) * 1.15, k = Math.pow(full, Math.pow(p, 1.35)), m = Math.min(1, p * 1.5), e = m * m * (3 - 2 * m);
        x.setTransform(dpr, 0, 0, dpr, 0, 0); x.fillStyle = p >= 0.999 ? INK : PAPER; x.fillRect(0, 0, W, Hh); if (run.classList.contains('full') !== p > 0.9) { run.classList.toggle('full', p > 0.9); place(); } if (p >= 0.999) return;
        const ex = eye.x * px, ey = eye.y * px, cx = W / 2 + ex * (1 - e), cy = Hh / 2 + px * 0.35 + ey * (1 - e) - px * 0.35 * e; // where the eye point is on screen
        x.translate(cx, cy); x.scale(k, k); x.translate(-ex, -ey); x.fillStyle = INK; font(x, px); x.fillText(WORD, 0, 0); };
      document.fonts?.load(`850 40px Archivo`, WORD).then(fit, fit); fit(); addEventListener('resize', fit);
      gsap.to(s, { p: 1, ease: 'none', onUpdate: draw, scrollTrigger: { trigger: run, start: 'top top', end: 'bottom bottom', scrub: 0.3 } });
    }
    $$('.paper-metrics [data-num]').forEach((el) => ScrollTrigger.create({ trigger: el, start: 'top 90%', once: true, onEnter: () => countUp(el) }));

    /* Case studies: pinned horizontal chapters on desktop, stacked on mobile */
    // Sideways chapters only on wide, landscape screens; tall tablets and phones get stacked cards.
    mm.add({ desk: '(min-width: 961px) and (min-aspect-ratio: 1/1)', mob: '(max-width: 960px), (max-aspect-ratio: 1/1)' }, (ctx) => {
      const { desk } = ctx.conditions;
      if (desk) root.classList.add('pin');

      const HOW = { civicfix: ['part', 'doubt', 'focus', 'rise'], 'medical-claim-ai': ['widen', 'untangle', 'reason', 'scan'] };
      const told = (p, when, only) => $$('.case-name, .panel-big, .case-line', p).forEach((el) => {
        if (only && el !== only) return;
        const c = el.closest('.case'), k = $$('.case-name, .panel-big', c).indexOf(el);
        say(el, k < 0 ? 'lines' : HOW[c.id][k], when, 0.05);
      });
      $$('.case').forEach((c) => {
        const pin = $('.case-pin', c), track = $('.track', c), panels = $$('.panel', c);
        const chapters = $$('.chapters li', c), now = $('.cc-now', c), prog = $('.case-progress span', c);
        const results = $$('.results [data-num]', c), svg = $('.diagram', c);

        if (desk) {
          const dist = () => {
            const cs = getComputedStyle(pin);
            const inner = pin.clientWidth - parseFloat(cs.paddingLeft) - parseFloat(cs.paddingRight);
            const last = panels[panels.length - 1]; // layout sizes only: panels are shifted while they arrive
            return Math.max(0, last.offsetLeft - panels[0].offsetLeft + last.offsetWidth - inner);
          };
          // Each chapter owns a distinct point on the scroll (0 → first panel, 1 → last panel).
          const stops = () => { const last = panels[panels.length - 1].offsetLeft || 1; return panels.map((p) => p.offsetLeft / last); };
          let active = -1;
          const setActive = (i) => {
            if (i === active) return;
            active = i;
            chapters.forEach((li, k) => li.classList.toggle('is-on', k === i));
            now.textContent = String(i + 1).padStart(2, '0');
          };
          const tween = gsap.to(track, {
            x: () => -dist(), ease: 'none',
            scrollTrigger: {
              trigger: c, pin, start: 'top top', end: () => '+=' + dist(), scrub: 0.8,
              invalidateOnRefresh: true, anticipatePin: 1,
              onUpdate: () => {
                const pr = tween.scrollTrigger.progress;
                gsap.set(prog, { scaleX: pr });
                const st = stops();
                let idx = 0;
                st.forEach((s, k) => { if (s <= pr + 0.02) idx = k; });
                setActive(idx);
              },
            },
          });
          chapters.forEach((li, k) => li.addEventListener('click', () => {
            const s = tween.scrollTrigger;
            scrollToTarget(Math.round(s.start + stops()[k] * (s.end - s.start)) + 2);
          }));

          // Panels lag a little as they enter, then close up, so the row has weight
          panels.slice(1).forEach((p) => { if (p.getBoundingClientRect().left > innerWidth * 0.85) { p.classList.add('mv'); gsap.fromTo(p, { '--p': 0 }, { '--p': 1, ease: 'power1.out', scrollTrigger: { trigger: p, containerAnimation: tween, start: 'left 112%', end: 'left 70%', scrub: true } }); } });
          panels.forEach((p) => {
            const kids = $$('.panel-k, .fig, .panel-text, .build-list li, .panel-cap', p);
            // Panels already in view when the case arrives start on the way in, so they are never blank.
            const when = p.getBoundingClientRect().left < innerWidth * 0.85 ? { trigger: c, start: 'top 60%', once: true } : { trigger: p, containerAnimation: tween, start: 'left 85%', once: true };
            told(p, when.containerAnimation ? { ...when, start: 'left 88%' } : when);
            if (kids.length) gsap.from(kids, { y: 30, opacity: 0, duration: 0.8, stagger: 0.06, ease: 'power3.out', scrollTrigger: when });
          });
          if (svg) { const tl = drawDiagram(svg, { paused: true }); ScrollTrigger.create({ trigger: svg.closest('.panel'), containerAnimation: tween, start: 'left 75%', once: true, onEnter: () => tl.play() }); }
          results.forEach((b) => ScrollTrigger.create({ trigger: b.closest('.panel'), containerAnimation: tween, start: 'left 70%', once: true, onEnter: () => countUp(b) }));
        } else {
          $$('.case-name, .panel-big, .case-line', c).forEach((el) => told(el.parentElement, { trigger: el, start: 'top 88%', once: true }, el));
          panels.forEach((p) => gsap.from(p, { y: 40, opacity: 0, duration: 0.9, ease: 'power3.out', scrollTrigger: { trigger: p, start: 'top 88%', once: true } }));
          if (svg) { const tl = drawDiagram(svg, { paused: true }); ScrollTrigger.create({ trigger: svg, start: 'top 80%', once: true, onEnter: () => tl.play() }); }
          results.forEach((b) => ScrollTrigger.create({ trigger: b, start: 'top 90%', once: true, onEnter: () => countUp(b) }));
        }
      });
      return () => root.classList.remove('pin');
    });

    /* Experience rail draws with scroll; education bars fill on enter */
    $$('[data-rail]').forEach((tl) => {
      gsap.fromTo(tl, { '--rail': 0 }, { '--rail': 1, ease: 'none', scrollTrigger: { trigger: tl, start: 'top 75%', end: 'bottom 60%', scrub: 0.6 } });
    });
    $$('.edu-bar').forEach((b) => gsap.fromTo(b, { '--fill': 0 }, { '--fill': 1, duration: 1.4, ease: 'power3.inOut', scrollTrigger: { trigger: b, start: 'top 90%', once: true } }));

    /* Section scrolling. Every section arrives in its own way, all of it tied to the scroll so it runs backwards too.
       Script only moves --p from 0 to 1; what that means for each element is written in the stylesheet, where the resting state is p = 1. */
    const arrive = (el, trigger, start, end, vars = {}) => {
      el.classList.add('mv');
      gsap.fromTo(el, { '--p': 0 }, { '--p': 1, ease: 'none', scrollTrigger: { trigger, start, end, scrub: 0.45, invalidateOnRefresh: true }, ...vars });
    };
    // The opening's diagonal again: each change of background slides over the last on a slant that levels out as it lands
    $$('.about, .case--dark, .experience, .certifications, .contact, .footer').forEach((sec) => {
      const cut = document.createElement('div'), edge = document.createElement('i'), bg = getComputedStyle(sec).backgroundColor;
      cut.className = 'cut'; cut.setAttribute('aria-hidden', 'true'); edge.style.background = /, 0\)|transparent/.test(bg) ? 'var(--paper)' : bg;
      cut.append(edge); sec.before(cut);
      // flat until the section is really moving, so it never sits on top of something you are reading
      gsap.timeline({ scrollTrigger: { trigger: sec, start: 'top bottom', end: sec.matches('.footer') ? 'bottom bottom' : 'top 14%', scrub: true } })
        .fromTo(edge, { scaleY: 0 }, { scaleY: sec.matches('.footer') ? 0.4 : 1, duration: 0.34, ease: 'sine.out' }).to(edge, { scaleY: 0, duration: 0.66, ease: 'sine.inOut' });
    });
    mm.add({ wide: '(min-width: 961px)', narrow: '(max-width: 960px)' }, (ctx) => {
      const { wide } = ctx.conditions, undo = [];
      // Toolkit: the columns come up at different speeds and line up
      $$('.tk-tile').forEach((t, i) => { t.style.setProperty('--lag', wide ? `${[90, 210, 140, 60, 170, 110][i % 6]}px` : '60px'); arrive(t, wide ? '.tk-grid' : t.parentElement.children[Math.max(0, i - 1)], wide ? 'top 95%' : 'top 80%', wide ? 'top 35%' : 'top 40%'); });
      // Projects: cut open on the diagonal, one after the other
      $$('.proj-card').forEach((c, i) => arrive(c, wide ? '.proj-index' : c, `top ${wide ? 92 - i * 14 : 92}%`, `top ${wide ? 52 - i * 14 : 50}%`));
      // Experience and education: drawn out of the line between them
      $$('.tl-item').forEach((t) => arrive(t, t, 'top 90%', 'top 58%'));
      $$('.edu article').forEach((t) => arrive(t, t, 'top 90%', 'top 58%'));
      // Papers: the first holds still while the second covers it
      const papers = $$('.paper');
      if (wide && papers.every((p) => p.offsetHeight < innerHeight - 90)) {
        $('.papers').classList.add('hold'); undo.push(() => { $('.papers').classList.remove('hold'); papers.forEach((p) => { p.style.clipPath = ''; }); });
        papers.slice(0, -1).forEach((p, i) => { const next = papers[i + 1], cover = () => { const over = p.getBoundingClientRect().bottom - next.getBoundingClientRect().top; p.style.clipPath = over > 1 ? `inset(0 0 ${over}px 0)` : ''; $('.paper-main', p).style.opacity = over > 1 ? Math.max(0.25, 1 - over / p.offsetHeight) : ''; };
          ScrollTrigger.create({ trigger: '.papers', start: 'top bottom', end: 'bottom top', onUpdate: cover, onLeave: cover, onRefresh: cover });
          ScrollTrigger.addEventListener('scrollEnd', cover); undo.push(() => ScrollTrigger.removeEventListener('scrollEnd', cover)); }); // a jump can land before its last update
      }
      // Contact: the red disc grows out of a dot. Footer: uncovered from behind the page
      gsap.fromTo('.contact-disc', { scale: 0.08 }, { scale: 1, ease: 'power1.out', scrollTrigger: { trigger: '.contact', start: 'top 92%', end: 'top 12%', scrub: 0.5 } });
      gsap.fromTo('.footer > *', { y: wide ? -110 : -60 }, { y: 0, ease: 'none', scrollTrigger: { trigger: '.footer', start: 'top bottom', end: 'bottom bottom', scrub: true } });
      return () => undo.forEach((f) => f());
    });

    /* Contact disc drift */
    gsap.to('.contact-disc', { yPercent: 22, rotate: 25, ease: 'none', scrollTrigger: { trigger: '.contact', start: 'top bottom', end: 'bottom top', scrub: true } });

    /* Contact form: topics pop in, then each field's label rises as its line draws across */
    const cf = $('#contact-form');
    gsap.from($$('.topics legend, .topics label', cf), { y: 16, opacity: 0, duration: 0.6, stagger: 0.06, ease: 'power3.out', clearProps: 'transform,opacity', scrollTrigger: { trigger: cf, start: 'top 88%', once: true } });
    $$(':scope > label:not(.hp)', cf).forEach((l) => {
      const field = $('input, textarea', l);
      gsap.timeline({ scrollTrigger: { trigger: l, start: 'top 90%', once: true } })
        .from($('span', l), { y: 14, opacity: 0, duration: 0.6, ease: 'power3.out' }, 0.1)
        .fromTo(field, { '--line-in': 0 }, { '--line-in': 1, duration: 1, ease: 'power3.inOut' }, 0.1)
        .from(field, { opacity: 0, duration: 0.5, clearProps: 'opacity' }, 0.45);
    });
    gsap.from('#contact-form .form-row', { y: 18, opacity: 0, duration: 0.7, ease: 'power3.out', scrollTrigger: { trigger: '#contact-form .form-row', start: 'top 95%', once: true } });

    /* Magnetic buttons */
    if (fine) $$('.btn, .nav-cta, .to-top, .copy').forEach((el) => {
      el.classList.add('magnetic');
      const xTo = gsap.quickTo(el, 'x', { duration: 0.5, ease: 'power3' });
      const yTo = gsap.quickTo(el, 'y', { duration: 0.5, ease: 'power3' });
      el.addEventListener('mousemove', (e) => {
        const r = el.getBoundingClientRect();
        xTo((e.clientX - r.left - r.width / 2) * 0.25);
        yTo((e.clientY - r.top - r.height / 2) * 0.35);
      });
      el.addEventListener('mouseleave', () => { xTo(0); yTo(0); });
    });

    // The pinned case studies add thousands of pixels; measure top to bottom so text below them animates when it is seen, not before.
    // Measuring needs instant scroll jumps; the stylesheet's smooth scrolling made it measure mid-glide after a direct section link
    ScrollTrigger.addEventListener('refreshInit', () => { root.style.scrollBehavior = 'auto'; root.classList.add('measuring'); ScrollTrigger.sort(); });
    ScrollTrigger.addEventListener('refresh', () => { root.style.scrollBehavior = ''; root.classList.remove('measuring'); });
    addEventListener('load', () => ScrollTrigger.refresh());
    document.fonts?.ready.then(() => ScrollTrigger.refresh());
  } else {
    /* No-GSAP / reduced-motion fallback: everything visible, simple reveals */
    if (!reduce) {
      const els = $$('.sec-head, .big-title, .panel, .job, .edu article, .paper, .cert, .contact-grid > *');
      els.forEach((el) => el.classList.add('reveal'));
      const io = new IntersectionObserver((es) => es.forEach((e) => { if (e.isIntersecting) { e.target.classList.add('in'); io.unobserve(e.target); } }), { threshold: 0.1 });
      els.forEach((el) => io.observe(el));
    }
  }

  /* ---------- Live GitHub stats (via /api/github) ---------- */
  const ghRows = $$('.pc-gh[data-repo]');
  if (ghRows.length) {
    const ago = (iso) => {
      const s = (Date.now() - new Date(iso)) / 1000;
      const units = [[31536000, 'year'], [2592000, 'month'], [86400, 'day'], [3600, 'hour'], [60, 'minute']];
      for (const [sec, u] of units) if (s >= sec) { const n = Math.floor(s / sec); return `${n} ${u}${n > 1 ? 's' : ''} ago`; }
      return 'just now';
    };
    fetch('/api/github', { signal: AbortSignal.timeout?.(10000) })
      .then((r) => (r.ok ? r.json() : Promise.reject(r.status)))
      .then(({ repos }) => repos.forEach((repo) => {
        const row = ghRows.find((r) => r.dataset.repo === repo.name);
        if (!row) return;
        const v = $('.gh-v', row);
        v.replaceChildren();
        const add = (bold, rest) => { const b = document.createElement('b'); b.textContent = bold; v.append(b, document.createTextNode(rest)); };
        if (repo.commits) add(String(repo.commits), ' commits, ');
        v.append(document.createTextNode(`last push ${ago(repo.pushedAt)}`));
        row.hidden = false;
        if (G) gsap.from(row, { opacity: 0, y: 8, duration: 0.6, ease: 'power3.out' });
      }))
      .catch(() => { /* stays hidden when offline or served without the Node server */ });
  }

  /* ---------- "Ask about Santhosh": BM25 retrieval over portfolio content ---------- */
  const KB = [
    { src: 'About', go: '#about', tags: 'who is santhosh about introduce summary profile engineer background yourself',
      a: 'Santhosh Kumar N is a <b>software engineer</b> who builds robust backend systems, clean APIs and AI-powered applications. He cares about maintainable code, trustworthy data, and products people enjoy using.' },
    { src: 'Contact', go: '#contact', tags: 'available hire hiring open job role opportunity opportunities recruit work join',
      a: 'Yes — Santhosh is <b>open to software engineering roles</b>, technical conversations and projects with real impact. The fastest way to reach him is email: <b>santhoshkumarn.ai21@gmail.com</b>.' },
    { src: 'Contact', go: '#contact', tags: 'contact email mail reach phone whatsapp linkedin message call number',
      a: 'Email <b>santhoshkumarn.ai21@gmail.com</b>, WhatsApp <b>+91 84959 00723</b>, or connect on LinkedIn and GitHub (links in the Contact section). You can also send a message through the form.' },
    { src: 'Education', go: '#experience', tags: 'education degree college university study studied mca masters nmit qualification graduate',
      a: 'He is completing a <b>Master of Computer Applications (2024–2026)</b> at Nitte Meenakshi Institute of Technology, Bengaluru, after a <b>BCA (2022–2024)</b> at Sri Bhagavan Mahaveer Jain College, KGF.' },
    { src: 'Experience', go: '#experience', tags: 'experience internship intern truyon work job company recent latest backend',
      a: 'Most recently a <b>Software Developer Intern at Truyon Technologies</b> (Jan–Mar 2026): he built highly available backend services, secure REST APIs and relational schemas using Node.js, Express and SQL.' },
    { src: 'Experience', go: '#experience', tags: 'rats technologies first internship junior web developer python sql 2024',
      a: 'In 2024 he was a <b>Junior Web Developer Intern at Rats Technologies</b> (May–Jun), building Python REST services for data pipelines and optimising SQL queries.' },
    { src: 'Experience', go: '#experience', tags: 'how many internships experience total years count',
      a: 'He has completed <b>two industry internships</b>: Truyon Technologies (2026) and Rats Technologies (2024).' },
    { src: 'Projects: CivicFix', go: '#civicfix', tags: 'civicfix civic issue report pothole city municipal android app project platform',
      a: '<b>CivicFix</b> lets citizens report potholes, broken streetlights or drainage issues with one photo. Staff triage reports in a web portal, and each report has a public timeline. It has an Android app, a staff portal and a Node.js API on PostgreSQL, deployed on Oracle Cloud.' },
    { src: 'Projects: CivicFix', go: '#civicfix', tags: 'civicfix evidence verification fake photo gps exif duplicate check validate trust',
      a: 'Every CivicFix photo is checked <b>on the server</b>: captured within <b>24 hours</b>, GPS within <b>200 m</b> of the reporter, camera metadata present, and perceptual-hash duplicate detection — so fake, stale and duplicate photos never reach staff.' },
    { src: 'Projects: CivicFix', go: '#civicfix', tags: 'security auth authentication tokens jwt refresh session login lockout secure',
      a: 'CivicFix uses <b>15-minute access tokens</b>, rotating refresh tokens with reuse detection, “sign out everywhere” and account lockout. Sign-in works with email, phone OTP or Google.' },
    { src: 'Projects: CivicFix', go: '#civicfix', tags: 'testing tests ci cd playwright maestro e2e quality pipeline github actions deploy oracle cloud',
      a: 'CivicFix runs <b>end-to-end tests on every pull request</b> — API integration tests, Playwright for the web portal and Maestro on an Android emulator — via GitHub Actions. It is deployed on <b>Oracle Cloud</b>.' },
    { src: 'Projects: Medical Claim AI', go: '#medical-claim-ai', tags: 'medical claim ai reimbursement insurance bill invoice project health',
      a: '<b>Medical Claim AI</b> turns medical bills into policy-aware reimbursement decisions. It combines OCR, NLP, hybrid RAG over policy documents and a deterministic adjudicator — and sends anything uncertain to a human reviewer.' },
    { src: 'Projects: Medical Claim AI', go: '#medical-claim-ai', tags: 'rag retrieval hybrid embeddings vector bm25 minilm policy search llm generative',
      a: 'He built <b>hybrid RAG</b> over policy PDFs: dense MiniLM embeddings plus BM25, reciprocal-rank fusion, reranking and date filters. An optional PII-redacted LLM cross-check must cite its evidence.' },
    { src: 'Projects: Medical Claim AI', go: '#medical-claim-ai', tags: 'results accuracy metrics numbers performance benchmark impact throughput',
      a: 'Measured with re-runnable scripts on synthetic data: <b>97.5% field accuracy</b> (from 90.3%), <b>32/32 correct policy decisions</b> (original pipeline 1/32), <b>0 wrong</b> among 19 auto-finalised claims, and up to <b>132 claims per minute</b>.' },
    { src: 'Projects: Medical Claim AI', go: '#medical-claim-ai', tags: 'ocr nlp tesseract document extraction safety gate human review human-in-the-loop',
      a: 'Extraction uses <b>multi-pass Tesseract OCR</b> (deskew, despeckle) with rule-based NLP and per-field voting. A <b>safety gate</b> routes low-confidence or high-value claims to an admin review queue with cited evidence.' },
    { src: 'Projects: Live demos', go: '#work', tags: 'live demo deployed url link try website online hosted running production apk download android install login credentials password account demo access sign in',
      a: 'Both projects are live. <b>CivicFix</b>: click <b>“Try live demo”</b> in its case study for the staff-portal login and the Android APK. <b>Medical Claim AI</b>: click <b>“Try live demo”</b> in its case study for the employee app and reviewer portal, with ready-to-copy demo logins (employee@demo.local and admin@demo.local).' },
    { src: 'Projects', go: '#work', tags: 'projects built portfolio work featured best',
      a: 'Two featured projects: <b>CivicFix</b> — verified civic-issue reporting (Android, web, API) — and <b>Medical Claim AI</b> — a policy-grounded claims pipeline with OCR, hybrid RAG and human review.' },
    { src: 'Research', go: '#research', tags: 'research paper papers publication publications ieee published conference xplore doi citation cite coauthor co-author authors',
      a: 'Two IEEE papers (2026), both on IEEE Xplore: <b>DT-MR-FALCON</b> at IEEE ICECCC — digital-twin and mixed-reality emergency corridors for ambulances (with P. Sathish) — and <b>Automated Urban Issue Management Using YOLOv8</b> at IEEE ICISCN (with Channabasava and P. Sathish). Each has a “Read on IEEE Xplore” link and a copy-ready citation.' },
    { src: 'Research', go: '#research', tags: 'yolov8 computer vision urban detection dispatch 92 69 accuracy',
      a: 'His ICISCN 2026 paper (with Channabasava and P. Sathish) uses <b>YOLOv8</b> to detect urban issues and optimises team dispatch, reporting <b>92% detection accuracy</b> and <b>69% faster issue resolution</b>. DOI: 10.1109/ICISCN67954.2026.11566342.' },
    { src: 'Research', go: '#research', tags: 'digital twin mixed reality ambulance emergency corridor falcon navigation',
      a: '<b>DT-MR-FALCON</b> (IEEE ICECCC 2026, co-authored with P. Sathish) uses a digital twin of the road network with mixed reality to plan and clear emergency corridors so ambulances reach patients faster. DOI: 10.1109/ICECCC70334.2026.11633037.' },
    { src: 'Certifications', go: '#certifications', tags: 'certification certifications certified certificate oracle sap qualcomm agentic verify credential credly badge valid cisco networking network',
      a: 'Four certifications: <b>Oracle Agentic AI Certified Foundations Associate</b> (issued Jul 2026, valid until Jul 2028), <b>SAP Certified Generative AI Developer</b> (issued Jun 2026, valid until Jun 2027), <b>Qualcomm — Artificial Intelligence</b>, and <b>Cisco — Networking Basics</b> (issued Oct 2026). The Oracle, SAP and Cisco credentials can be verified with the links in that section.' },
    { src: 'Toolkit', go: '.toolkit', tags: 'ai ml machine learning skills llm genai nlp vision models artificial intelligence',
      a: 'AI & ML: <b>Generative AI, Agentic AI, RAG, LLMs, embeddings, vector search, NLP, OCR, computer vision, YOLOv8</b> and Scikit-learn.' },
    { src: 'Toolkit', go: '.toolkit', tags: 'skills tech stack languages backend tools technologies java python node express fastapi',
      a: 'Languages: <b>Java, Python, JavaScript, TypeScript, SQL</b>. Backend: <b>Node.js, Express, FastAPI, Flask</b>, REST APIs and JWT auth. Databases: PostgreSQL, MySQL, MongoDB, Supabase.' },
    { src: 'Toolkit', go: '.toolkit', tags: 'frontend react next mobile react-native ui tailwind devops docker cloud delivery',
      a: 'Frontend & mobile: <b>React, Next.js, React Native</b>, Tailwind, Vite, MUI. Delivery: <b>Docker, Oracle Cloud, GitHub Actions</b>, CI/CD, Jenkins, Playwright and pytest.' },
    { src: 'GitHub', go: '#contact', tags: 'github code source repository repo open source',
      a: 'His code is on GitHub at <b>github.com/santhosh12133</b> — including the full source of CivicFix and Medical Claim AI.' },
  ];
  const STOP = new Set('a an the is are was were be been do does did of in on at to for with and or what which who whom how why when where can could would should has have had his he him me my i you your about tell show give any some this that it its does'.split(' '));
  // light stemming: drop plural / past suffixes so "builds", "built", "building" all meet "build"
  const stem = (w) => w.length > 4 ? w.replace(/(ings?|ed|es|s)$/, '').replace(/built$/, 'build') : w.replace(/^built$/, 'build');
  const tok = (t) => t.toLowerCase().replace(/<[^>]+>/g, ' ').match(/[a-z0-9.+#-]+/g)?.map((w) => w.replace(/^[.-]+|[.-]+$/g, '')).filter((w) => w && !STOP.has(w)).map(stem) ?? [];
  const docs = KB.map((d) => { const terms = [...tok(d.tags), ...tok(d.tags), ...tok(d.a)]; const tf = new Map(); terms.forEach((w) => tf.set(w, (tf.get(w) || 0) + 1)); return { ...d, tf, len: terms.length }; });
  const avgLen = docs.reduce((s, d) => s + d.len, 0) / docs.length;
  const df = new Map(); docs.forEach((d) => d.tf.forEach((_, w) => df.set(w, (df.get(w) || 0) + 1)));
  const termTf = (d, q) => { let f = d.tf.get(q) || 0; if (!f && q.length > 3) d.tf.forEach((c, w) => { if (w.startsWith(q) || q.startsWith(w) && w.length > 3) f += c * 0.6; }); return f; };
  // idf counts every doc the term actually hits (exact or prefix), so unseen words don't get inflated weight
  const idf = (w) => { const n = docs.filter((d) => termTf(d, w) > 0).length; return Math.log(1 + (docs.length - n + 0.5) / (n + 0.5)); };
  const search = (query) => {
    const qs = [...new Set(tok(query))];
    return docs.map((d) => ({ d, s: qs.reduce((sum, q) => { const f = termTf(d, q); return f ? sum + idf(q) * (f * 2.2) / (f + 1.2 * (0.25 + 0.75 * d.len / avgLen)) : sum; }, 0) }))
      .filter((r) => r.s > 0).sort((a, b) => b.s - a.s);
  };

  const askBtn = $('.ask-btn'), ask = $('#ask'), log = $('.ask-log', ask), sugg = $('.ask-suggest', ask), askForm = $('.ask-form', ask), askIn = $('input', askForm);
  const SUGGEST = ['Is he open to work?', 'What is CivicFix?', 'What did he build with RAG?', 'Medical Claim AI results', 'IEEE papers', 'Certifications', 'How do I contact him?'];
  const bubble = (cls) => { const el = document.createElement('div'); el.className = 'msg ' + cls; log.append(el); log.scrollTop = log.scrollHeight; return el; };
  const botSay = (html, src) => {
    const el = bubble('msg--bot'); el.innerHTML = html; // html comes only from the trusted KB above
    if (src) {
      const f = document.createElement('div'); f.className = 'msg-src';
      const lbl = document.createElement('span'); lbl.textContent = 'Source: ' + src.src;
      const jump = document.createElement('button'); jump.type = 'button'; jump.textContent = 'Jump there';
      jump.addEventListener('click', () => { closeAsk(); const t = $(src.go); if (t) scrollToTarget(t); });
      f.append(lbl, jump); el.append(f);
    }
    log.scrollTop = log.scrollHeight;
  };
  const answer = (q) => {
    const me = bubble('msg--me'); me.textContent = q;
    const t = bubble('msg--bot'); t.innerHTML = '<span class="typing" aria-label="Thinking"><i></i><i></i><i></i></span>';
    setTimeout(() => {
      t.remove();
      const hits = search(q);
      if (!hits.length || hits[0].s < 0.9) {
        botSay('I couldn’t find that in this portfolio. Try asking about his <b>projects</b>, <b>experience</b>, <b>skills</b>, <b>research</b> or <b>how to contact him</b>.');
        return;
      }
      botSay(hits[0].d.a, hits[0].d);
      const second = hits[1];
      if (second && second.s > hits[0].s * 0.8 && second.d.src !== hits[0].d.src) botSay('Related: ' + second.d.a, second.d);
    }, reduce ? 0 : 450 + Math.random() * 300);
  };
  SUGGEST.forEach((s) => { const b = document.createElement('button'); b.type = 'button'; b.textContent = s; b.addEventListener('click', () => answer(s)); sugg.append(b); });
  let greeted = false;
  const openAsk = () => {
    ask.hidden = false; askBtn.setAttribute('aria-expanded', 'true');
    if (!greeted) { greeted = true; botSay('Hi! Ask me anything about Santhosh — his projects, experience, skills, research or how to reach him.'); }
    setTimeout(() => askIn.focus(), 50);
  };
  const closeAsk = () => { ask.hidden = true; askBtn.setAttribute('aria-expanded', 'false'); };
  askBtn.addEventListener('click', () => (ask.hidden ? openAsk() : closeAsk()));
  $('.ask-x', ask).addEventListener('click', () => { closeAsk(); askBtn.focus(); });
  askForm.addEventListener('submit', (e) => { e.preventDefault(); const q = askIn.value.trim(); if (!q) return; askIn.value = ''; answer(q.slice(0, 200)); });
  addEventListener('keydown', (e) => { if (e.key === 'Escape' && !ask.hidden) closeAsk(); });
  log.addEventListener('wheel', (e) => e.stopPropagation(), { passive: true }); // let the log scroll under Lenis
  ask.setAttribute('data-lenis-prevent', '');
  let askY = scrollY, askIdle;
  const showAsk = () => {
    askBtn.classList.toggle('show', scrollY > innerHeight * 0.5 || !ask.hidden);
    // tuck away while scrolling down so it never covers what's being read; return on scroll up or pause
    if (ask.hidden && scrollY > askY + 4) askBtn.classList.add('tuck');
    else if (scrollY < askY - 4) askBtn.classList.remove('tuck');
    askY = scrollY;
    clearTimeout(askIdle); askIdle = setTimeout(() => askBtn.classList.remove('tuck'), 1200);
  };
  addEventListener('scroll', showAsk, { passive: true }); showAsk();
  window.__openAsk = openAsk;

  /* ---------- Demo access dialogs ---------- */
  const openDemo = (id) => { const dlg = document.getElementById(id); if (!dlg || dlg.open) return; dlg.showModal(); lenis?.stop(); };
  $$('[data-demo]').forEach((b) => b.addEventListener('click', () => openDemo(b.dataset.demo)));
  $$('.demo-dlg').forEach((dlg) => {
    dlg.addEventListener('close', () => lenis?.start());
    dlg.addEventListener('click', (e) => { if (e.target === dlg) dlg.close(); }); // click on the backdrop closes
    $('.demo-x', dlg).addEventListener('click', () => dlg.close());
    $$('.demo-copy', dlg).forEach((b) => b.addEventListener('click', async () => {
      try { await navigator.clipboard.writeText(b.dataset.copy); b.textContent = 'Copied'; } catch { b.textContent = 'Select'; }
      b.classList.add('done'); setTimeout(() => { b.textContent = 'Copy'; b.classList.remove('done'); }, 1500);
    }));
  });
  window.__openDemo = openDemo;

  /* ---------- Toolkit: live search + cursor glow ---------- */
  const tk = $('.toolkit'), tkQ = $('#tk-q'), tkHits = $('.tk-hits');
  if (tk && tkQ) {
    const chips = $$('.tk-list li', tk), tiles = $$('.tk-tile', tk);
    tkQ.addEventListener('input', () => {
      const q = tkQ.value.trim().toLowerCase();
      tk.classList.toggle('searching', !!q);
      let n = 0;
      // match whole-word prefixes, so "ai" finds "Generative AI" but not "Tailwind"
      const hit = (t) => { t = t.toLowerCase(); return t.startsWith(q) || t.split(/[\s/&.-]+/).some((w) => w && w.startsWith(q)); };
      chips.forEach((li) => { const m = !!q && hit(li.textContent); li.classList.toggle('match', m); if (m) n++; });
      tiles.forEach((t) => t.classList.toggle('has-match', !!$('.match', t)));
      tkHits.textContent = q ? (n ? `${n} match${n > 1 ? 'es' : ''}` : 'No match') : '';
    });
    tkQ.addEventListener('keydown', (e) => { if (e.key === 'Escape') { tkQ.value = ''; tkQ.dispatchEvent(new Event('input')); } });
  }

  /* ---------- Experience details (accordion) ---------- */
  $$('.tl-more').forEach((btn) => btn.addEventListener('click', () => {
    const panel = btn.nextElementSibling, open = btn.getAttribute('aria-expanded') !== 'true';
    btn.setAttribute('aria-expanded', String(open));
        if (!G || reduce) { panel.hidden = !open; return; }
    if (open) gsap.fromTo($$('li', panel), { x: -16, opacity: 0 }, { x: 0, opacity: 1, duration: 0.5, delay: 0.1, stagger: 0.07, ease: 'power3.out', overwrite: true, clearProps: 'transform,opacity' });
    // Interruptible: a second click turns it round from wherever it is, instead of jumping.
    if (panel.hidden) { panel.hidden = false; gsap.set(panel, { height: 0, opacity: 0 }); }
    gsap.to(panel, { height: open ? 'auto' : 0, opacity: open ? 1 : 0, duration: open ? 0.5 : 0.35, ease: 'power3.out', overwrite: true, onComplete: () => {
      if (!open) panel.hidden = true;
      gsap.set(panel, { clearProps: 'height,opacity' });
      ScrollTrigger.refresh();
    } });
  }));

  /* ---------- Research: copy reference ---------- */
  $$('[data-cite]').forEach((b) => b.addEventListener('click', async () => {
    const label = b.textContent;
    try { await navigator.clipboard.writeText(b.dataset.cite); b.textContent = 'Citation copied ✓'; }
    catch { b.textContent = 'Copy failed'; }
    b.classList.add('done');
    setTimeout(() => { b.textContent = label; b.classList.remove('done'); }, 1800);
  }));

  /* ---------- Certifications: 3D tilt ---------- */
  if (fine && !reduce && G) $$('[data-tilt]').forEach((card) => {
    const rx = gsap.quickTo(card, 'rotationX', { duration: 0.6, ease: 'power3' });
    const ry = gsap.quickTo(card, 'rotationY', { duration: 0.6, ease: 'power3' });
    card.addEventListener('pointermove', (e) => {
      const r = card.getBoundingClientRect(), px = (e.clientX - r.left) / r.width, py = (e.clientY - r.top) / r.height;
      ry((px - 0.5) * 12); rx((0.5 - py) * 10);
    });
    card.addEventListener('pointerleave', () => { rx(0); ry(0); });
  });

  /* ---------- Contact: message counter + vCard download ---------- */
  const msg = $('textarea[name="message"]'), counter = $('.counter');
  const updateCount = () => { const n = msg.value.length; counter.textContent = `${n} / 2000`; counter.classList.toggle('warn', n > 1800); };
  msg.addEventListener('input', updateCount); updateCount();
  $('#vcard').addEventListener('click', () => {
    const v = ['BEGIN:VCARD', 'VERSION:3.0', 'N:N;Santhosh Kumar;;;', 'FN:Santhosh Kumar N', 'EMAIL;TYPE=INTERNET:santhoshkumarn.ai21@gmail.com',
      'TEL;TYPE=CELL:+918495900723', 'URL:https://github.com/santhosh12133', 'X-SOCIALPROFILE;TYPE=linkedin:https://www.linkedin.com/in/santhosh-kumar-n-4b4b84310', 'END:VCARD'].join('\r\n');
    const url = URL.createObjectURL(new Blob([v], { type: 'text/vcard' }));
    const a = Object.assign(document.createElement('a'), { href: url, download: 'Santhosh-Kumar-N.vcf' });
    document.body.append(a); a.click(); a.remove(); setTimeout(() => URL.revokeObjectURL(url), 1000);
  });

  /* ---------- Command palette (Ctrl/⌘ + K) ---------- */
  const pal = $('#palette'), palIn = $('#palette-input'), palList = $('#palette-list');
  const copyEmail = () => navigator.clipboard?.writeText('santhoshkumarn.ai21@gmail.com');
  const items = [
    ['About', 'Section', () => scrollToTarget($('#about'))],
    ['Projects', 'Section', () => scrollToTarget($('#work'))],
    ['CivicFix case study', 'Project', () => scrollToTarget($('#civicfix'))],
    ['Medical Claim AI case study', 'Project', () => scrollToTarget($('#medical-claim-ai'))],
    ['Experience & Education', 'Section', () => scrollToTarget($('#experience'))],
    ['Research: IEEE papers', 'Section', () => scrollToTarget($('#research'))],
    ['Certifications', 'Section', () => scrollToTarget($('#certifications'))],
    ['Contact', 'Section', () => scrollToTarget($('#contact'))],
    ['Ask about Santhosh', 'Assistant', () => window.__openAsk?.()],
    ['Copy email address', 'Action', copyEmail],
    ['CivicFix source code', 'GitHub', () => open('https://github.com/santhosh12133/CivicGuardAI', '_blank', 'noopener')],
    ['Medical Claim AI source code', 'GitHub', () => open('https://github.com/santhosh12133/medical-claim-ai', '_blank', 'noopener')],
    ['Verify Oracle Agentic AI certification', 'Credential', () => open('https://catalog-education.oracle.com/ords/certview/sharebadge?id=1E171C418397C1A284F3C08368D860A30119C2182A046C0D9ADA84CE7E909682', '_blank', 'noopener')],
    ['Verify SAP Generative AI certification', 'Credential', () => open('https://www.credly.com/badges/9893da68-5331-400e-aa02-aa98dc1107dc', '_blank', 'noopener')],
    ['Verify Cisco Networking Basics badge', 'Credential', () => open('https://www.credly.com/badges/a2420ed4-16a5-4639-9759-48b2f9a8675a', '_blank', 'noopener')],
    ['DT-MR-FALCON on IEEE Xplore', 'Paper', () => open('https://ieeexplore.ieee.org/document/11633037', '_blank', 'noopener')],
    ['YOLOv8 urban issues paper on IEEE Xplore', 'Paper', () => open('https://ieeexplore.ieee.org/document/11566342', '_blank', 'noopener')],
    ['CivicFix live demo (login and app)', 'Live', () => openDemo('demo-cf')],
    ['Download CivicFix Android app (.apk)', 'Download', () => { location.href = 'downloads/CivicFix-v1.0.0-build42.apk'; }],
    ['Medical Claim AI live demo (logins)', 'Live', () => openDemo('demo-mc')],
    ['GitHub profile', 'Link', () => open('https://github.com/santhosh12133', '_blank', 'noopener')],
    ['LinkedIn profile', 'Link', () => open('https://www.linkedin.com/in/santhosh-kumar-n-4b4b84310', '_blank', 'noopener')],
  ];
  let shown = [], sel = 0, lastFocus = null;
  const render = () => {
    const q = palIn.value.trim().toLowerCase();
    shown = items.filter(([t, k]) => !q || (t + ' ' + k).toLowerCase().includes(q));
    sel = Math.min(sel, Math.max(0, shown.length - 1));
    palList.replaceChildren(...(shown.length ? shown.map(([t, k], i) => {
      const li = document.createElement('li');
      li.setAttribute('role', 'option'); li.setAttribute('aria-selected', String(i === sel));
      li.append(Object.assign(document.createElement('span'), { textContent: t }), Object.assign(document.createElement('small'), { textContent: k }));
      li.addEventListener('mousemove', () => { if (sel !== i) { sel = i; render(); } });
      li.addEventListener('click', () => run(i));
      return li;
    }) : [Object.assign(document.createElement('li'), { className: 'empty', textContent: 'No results' })]));
    palList.querySelector('[aria-selected="true"]')?.scrollIntoView({ block: 'nearest' });
  };
  const openPal = () => { lastFocus = document.activeElement; pal.hidden = false; palIn.value = ''; sel = 0; render(); palIn.focus(); lenis?.stop(); };
  const closePal = () => { pal.hidden = true; lenis?.start(); lastFocus?.focus?.(); };
  const run = (i) => { const it = shown[i]; if (!it) return; closePal(); it[2](); };
  palIn.addEventListener('input', () => { sel = 0; render(); });
  palIn.addEventListener('keydown', (e) => {
    if (e.key === 'ArrowDown') { e.preventDefault(); sel = (sel + 1) % Math.max(1, shown.length); render(); }
    else if (e.key === 'ArrowUp') { e.preventDefault(); sel = (sel - 1 + shown.length) % Math.max(1, shown.length); render(); }
    else if (e.key === 'Enter') { e.preventDefault(); run(sel); }
    else if (e.key === 'Tab') e.preventDefault();
  });
  pal.addEventListener('click', (e) => { if (e.target === pal) closePal(); });
  addEventListener('keydown', (e) => {
    if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'k') { e.preventDefault(); pal.hidden ? openPal() : closePal(); }
    else if (e.key === 'Escape' && !pal.hidden) closePal();
  });
  $$('[data-palette]').forEach((b) => b.addEventListener('click', openPal));

  /* ---------- Footer clock (IST) ---------- */
  const clock = $('.clock');
  const fmt = new Intl.DateTimeFormat('en-GB', { hour: '2-digit', minute: '2-digit', timeZone: 'Asia/Kolkata' });
  const tickClock = () => { clock.textContent = fmt.format(new Date()); };
  tickClock(); setInterval(tickClock, 20000);

  /* ---------- Copy email ---------- */
  $$('.copy').forEach((b) => b.addEventListener('click', async () => {
    try { await navigator.clipboard.writeText(b.dataset.copy); b.textContent = 'Copied ✓'; }
    catch { b.textContent = b.dataset.copy; }
    b.classList.add('done');
    setTimeout(() => { b.textContent = 'Copy'; b.classList.remove('done'); }, 1800);
  }));

  /* ---------- Contact form → Web3Forms (emails Santhosh), falls back to mailto ---------- */
  const FORM_KEY = 'c0980307-da9e-4da7-bff7-df23d08544ee'; // public by design: it only identifies this form
  const TOPIC = { role: 'A role', project: 'A project', collaboration: 'Collaboration', other: 'Something else' };
  const form = $('#contact-form');
  const status = $('.form-status', form);
  const setStatus = (msg, cls = '') => { status.textContent = msg; status.className = 'form-status ' + cls; if (G && msg) gsap.fromTo(status, { x: -10, opacity: 0 }, { x: 0, opacity: 1, duration: 0.5, ease: 'power3.out', overwrite: true }); };

  /* The chosen topic is one black pill that slides to the next choice */
  const topics = $('.topics', form);
  if (G) {
    const pill = Object.assign(document.createElement('i'), { className: 'topic-pill' });
    pill.setAttribute('aria-hidden', 'true');
    topics.append(pill); topics.classList.add('slides');
    const slide = (duration) => {
      const l = $('input:checked', topics)?.parentElement;
      if (!l) return;
      // browsers start absolute children below the legend, so measure where the pill's own zero really is
      const box = topics.getBoundingClientRect(), me = pill.getBoundingClientRect();
      const x0 = me.left - box.left - gsap.getProperty(pill, 'x'), y0 = me.top - box.top - gsap.getProperty(pill, 'y');
      gsap.to(pill, { x: l.offsetLeft - x0, y: l.offsetTop - y0, width: l.offsetWidth, height: l.offsetHeight, duration, ease: 'power3.inOut', overwrite: true });
    };
    slide(0);
    topics.addEventListener('change', () => slide(0.45));
    form.addEventListener('reset', () => setTimeout(() => slide(0.45)));
    new ResizeObserver(() => slide(0)).observe(topics); // also covers fonts loading and wrapping on phones
    document.fonts?.ready.then(() => slide(0));
  }

  /* Send icon: the arrow flies through while sending, then a tick draws once the message has really gone */
  const icArrow = $('.send-ic i', form), icTick = $('.send-ic svg', form), icPath = $('path', icTick);
  let flight = null;
  const setSend = (state) => {
    flight?.kill(); flight = null;
    if (!G) { icArrow.style.opacity = state === 'sent' ? 0 : 1; icTick.style.opacity = state === 'sent' ? 1 : 0; }
    else if (state === 'sending') {
      gsap.set(icTick, { opacity: 0 });
      flight = gsap.timeline({ repeat: -1 }).fromTo(icArrow, { xPercent: 0, opacity: 1 }, { xPercent: 150, duration: 0.35, ease: 'power2.in' }).fromTo(icArrow, { xPercent: -150 }, { xPercent: 0, duration: 0.45, ease: 'power2.out', immediateRender: false });
    } else if (state === 'sent') {
      gsap.to(icArrow, { xPercent: 150, opacity: 0, duration: 0.3, ease: 'power2.in' });
      gsap.set(icTick, { opacity: 1 });
      if (window.DrawSVGPlugin) gsap.fromTo(icPath, { drawSVG: '0%' }, { drawSVG: '100%', duration: 0.5, delay: 0.25, ease: 'power3.out' });
    } else {
      gsap.to(icTick, { opacity: 0, duration: 0.25 });
      gsap.fromTo(icArrow, { xPercent: gsap.getProperty(icArrow, 'opacity') < 1 ? -150 : 0 }, { xPercent: 0, opacity: 1, duration: 0.45, ease: 'power3.out' });
    }
  };
  const mailtoFallback = (d) => {
    const subject = `[${d.topic || 'other'}] Hello from ${d.name}`;
    const text = `${d.message}\n\n— ${d.name} (${d.email})`;
    location.href = `mailto:santhoshkumarn.ai21@gmail.com?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(text)}`;
  };
  /* After a message has gone: form → envelope → confirmation */
  const sentBox = $('.sent', form), sentTitle = $('.sent-title', sentBox), parts = [...form.children].filter((el) => el !== sentBox);
  const showSent = (name, email) => {
    $('.sent-note', sentBox).textContent = `Thanks, ${name.trim().split(/\s+/)[0]}. Your message is on its way. My reply will come to ${email}.`;
    parts.forEach((el) => { el.inert = true; });
    const settle = () => { form.reset(); updateCount(); setStatus(''); sentTitle.focus({ preventScroll: true }); };
    if (!G) { parts.forEach((el) => { el.style.visibility = 'hidden'; }); sentBox.hidden = false; settle(); return; }
    const q = gsap.utils.selector(sentBox), up = { duration: 0.5, ease: 'power3.in' };
    gsap.timeline({ delay: 0.75 })
      // fields lift away, top one last, as if the page were being folded up
      .to(parts, { y: -26, opacity: 0, stagger: { each: 0.05, from: 'end' }, ...up })
      .add(() => { sentBox.hidden = false; if (form.getBoundingClientRect().top < 100) scrollToTarget(form); })
      .set(q('.env-flap'), { scaleY: 0, transformOrigin: '50% 0%' }).set(q('.env-open'), { scaleY: 1, transformOrigin: '50% 100%' })
      .set(q('.env-seal'), { scale: 0, transformOrigin: '50% 50%' }).set(q('.sent-text'), { opacity: 0 })
      .fromTo(q('.env'), { opacity: 0, x: 0, y: 26, rotation: 0, scale: 1 }, { opacity: 1, y: 0, duration: 0.45, ease: 'power3.out' })
      .fromTo(q('.env-letter'), { y: -74, opacity: 0 }, { y: -58, opacity: 1, duration: 0.3, ease: 'power2.out' }, '<0.1')
      .to(q('.env-letter'), { y: 0, duration: 0.5, ease: 'power2.inOut' }, '+=0.1')
      .to(q('.env-open'), { scaleY: 0, duration: 0.18, ease: 'power2.in' }, '+=0.02')
      .to(q('.env-flap'), { scaleY: 1, duration: 0.24, ease: 'power2.out' })
      .to(q('.env-seal'), { scale: 1, duration: 0.4, ease: 'back.out(2.4)' }, '-=0.02')
      // a small step back, then away
      .to(q('.env'), { x: -10, y: 8, rotation: -5, duration: 0.28, ease: 'power2.out' }, '+=0.15')
      .to(q('.env'), { x: () => Math.min(form.offsetWidth * 0.8, 460), y: -230, rotation: 14, scale: 0.45, duration: 0.7, ease: 'power2.in' })
      .to(q('.env'), { opacity: 0, duration: 0.2 }, '-=0.2')
      .set(q('.sent-text'), { opacity: 1 }, '-=0.25')
      .add(settle, '<')
      .add(() => say(sentTitle, 'stamp', null), '<')
      .from(q('.sent-note, .sent-again'), { y: 18, opacity: 0, duration: 0.7, stagger: 0.12, ease: 'power3.out', clearProps: 'transform,opacity' }, '<0.25');
  };
  $('.sent-again', sentBox).addEventListener('click', () => {
    setSend('idle');
    const back = () => { sentBox.hidden = true; parts.forEach((el) => { el.inert = false; el.style.visibility = ''; }); form.elements.name.focus({ preventScroll: true }); };
    if (!G) { back(); return; }
    gsap.timeline()
      .to($('.sent-text', sentBox), { opacity: 0, y: -14, duration: 0.3, ease: 'power2.in' })
      .add(back).set($('.sent-text', sentBox), { clearProps: 'transform' })
      .fromTo(parts, { y: 22, opacity: 0 }, { y: 0, opacity: 1, duration: 0.6, stagger: 0.06, ease: 'power3.out', clearProps: 'transform,opacity' });
  });

  form.addEventListener('submit', async (e) => {
    e.preventDefault();
    const d = Object.fromEntries(new FormData(form).entries());
    d.name = (d.name || '').trim(); d.email = (d.email || '').trim(); d.message = (d.message || '').trim();
    const bad = {
      name: d.name.length < 1 || d.name.length > 80,
      email: !/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(d.email) || d.email.length > 120,
      message: d.message.length < 10 || d.message.length > 2000,
    };
    Object.entries(bad).forEach(([k, v]) => form.elements[k].classList.toggle('invalid', v));
    if (Object.values(bad).some(Boolean)) {
      const wrong = Object.keys(bad).filter((k) => bad[k]).map((k) => form.elements[k]);
      if (G) gsap.fromTo(wrong, { x: 0 }, { keyframes: { x: [0, -7, 6, -4, 2, 0] }, duration: 0.45, ease: 'none', clearProps: 'transform' });
      wrong[0].focus({ preventScroll: true });
      setStatus('Please check the highlighted fields.', 'err'); return;
    }

    const btn = $('button[type="submit"]', form);
    let done = false;
    btn.disabled = true; setStatus('Sending…'); setSend('sending');
    try {
      const sent = () => { done = true; setSend('sent'); setStatus('Thanks — your message is on its way.', 'ok'); showSent(d.name, d.email); };
      if (d.company) { sent(); return; } // only bots fill the hidden field: say thanks, send nothing
      const topic = TOPIC[d.topic] || TOPIC.other;
      const res = await fetch('https://api.web3forms.com/submit', {
        method: 'POST', headers: { 'Content-Type': 'application/json', Accept: 'application/json' },
        body: JSON.stringify({
          access_key: FORM_KEY, from_name: 'Portfolio contact form', subject: `${topic}: message from ${d.name.replace(/\s+/g, ' ')}`,
          name: d.name, email: d.email, replyto: d.email, topic, message: d.message,
        }),
        signal: AbortSignal.timeout?.(15000),
      });
      if (res.ok) sent();
      else if (res.status === 429) setStatus('Too many messages — please try again later.', 'err');
      else { setStatus('Opening your email app…'); mailtoFallback(d); }
    } catch {
      setStatus('Opening your email app…'); mailtoFallback(d);
    } finally { btn.disabled = false; if (!done) setSend('idle'); }
  });

  $('#year').textContent = new Date().getFullYear();
})();
