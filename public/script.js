/* Santhosh Kumar N — portfolio interactions
   Stack: GSAP 3.13 (ScrollTrigger, SplitText, DrawSVG, MotionPath, MorphSVG) + Lenis smooth scroll.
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
  if (G) gsap.registerPlugin(...[ScrollTrigger, window.SplitText, window.DrawSVGPlugin, window.MotionPathPlugin, window.MorphSVGPlugin].filter(Boolean));
  const canMorph = G && window.MorphSVGPlugin, canTravel = G && window.MotionPathPlugin;

  /* ---------- Smooth scroll ---------- */
  const nav = $('#nav');
  let lenis = null, navLock = false, lastY = 0;
  if (!reduce && window.Lenis) {
    lenis = new Lenis({ duration: 1.1, easing: (t) => Math.min(1, 1.001 - Math.pow(2, -10 * t)) });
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
  const scrollToTarget = (target) => {
    // Close the mobile menu first: while it is open, smooth scroll is paused and the jump would be ignored.
    if (body.classList.contains('menu-open')) setMenu(false);
    navLock = true; nav.classList.remove('hidden');
    const unlock = () => { navLock = false; lastY = scrollY; };
    if (lenis) { lenis.start(); lenis.scrollTo(target, { offset: typeof target === 'number' ? 0 : -70, onComplete: unlock }); setTimeout(unlock, 2500); }
    else {
      if (typeof target === 'number') scrollTo({ top: target, behavior: reduce ? 'auto' : 'smooth' });
      else target.scrollIntoView({ behavior: reduce ? 'auto' : 'smooth' });
      setTimeout(unlock, 1500);
    }
  };
  $$('a[href^="#"]').forEach((a) => a.addEventListener('click', (e) => {
    const id = a.getAttribute('href');
    if (id === '#top') { e.preventDefault(); scrollToTarget(0); return; }
    const el = $(id);
    if (el) { e.preventDefault(); scrollToTarget(el); }
  }));

  /* ---------- Preloader ---------- */
  const countEl = $('#count');
  let finished = false;
  const finish = () => {
    if (finished) return;
    finished = true;
    countEl.textContent = 100;
    body.classList.add('loaded');
    setTimeout(() => { body.classList.remove('is-loading'); lenis?.start(); G && ScrollTrigger.refresh(); }, 700);
    setTimeout(() => body.classList.add('settled'), 2200);
  };
  if (reduce) finish();
  else {
    const t0 = performance.now(), dur = 900;
    const tick = (t) => {
      const p = Math.min(1, (t - t0) / dur);
      countEl.textContent = Math.round(100 * (1 - Math.pow(1 - p, 3)));
      p < 1 ? requestAnimationFrame(tick) : setTimeout(finish, 100);
    };
    requestAnimationFrame(tick);
    setTimeout(finish, 2500); // safety net if frames are throttled (background tab)
  }

  /* ---------- Nav + progress ---------- */
  const bar = $('.progress');
  const compact = matchMedia('(max-width: 960px)');
  const onScroll = () => {
    const y = scrollY;
    nav.classList.toggle('scrolled', y > 30);
    // Auto-hide only on desktop, never during a link jump, never while the menu is open.
    if (!navLock) nav.classList.toggle('hidden', !compact.matches && y > lastY && y > 600 && !body.classList.contains('menu-open'));
    lastY = y;
    const h = root.scrollHeight - innerHeight;
    bar.style.transform = `scaleX(${h > 0 ? y / h : 0})`;
  };
  addEventListener('scroll', onScroll, { passive: true });
  onScroll();

  const navLinks = $$('.nav-links a');
  const secObs = new IntersectionObserver((es) => es.forEach((e) => {
    if (!e.isIntersecting) return;
    const id = e.target.closest('.case') ? 'work' : e.target.id;
    navLinks.forEach((l) => l.classList.toggle('active', l.getAttribute('href') === '#' + id));
  }), { rootMargin: '-45% 0px -50% 0px' });
  $$('main > section[id], main > article.case').forEach((s) => secObs.observe(s));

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

  /* ---------- Statement words ---------- */
  const st = $('#statement');
  const hl = new Set(['robust', 'backend', 'systems,', 'clean', 'APIs', 'AI-powered', 'applications.']);
  st.innerHTML = st.textContent.trim().split(/\s+/).map((w) => `<span class="w${hl.has(w) ? ' hl' : ''}">${w}</span>`).join(' ');
  const words = $$('.w', st);

  /* ---------- Count-up for strings like "97.5%", "32/32", "24 h" ---------- */
  const countUp = (el) => {
    const raw = el.dataset.count ?? el.dataset.final ?? el.textContent;
    el.dataset.final = raw;
    const m = String(raw).match(/^([^\d]*)([\d.]+)(.*)$/);
    if (!m || !G) { el.textContent = raw; return; }
    const [, pre, num, post] = m, to = parseFloat(num), dec = (num.split('.')[1] || '').length;
    const o = { v: 0 };
    gsap.to(o, { v: to, duration: 1.6, ease: 'power3.out', onUpdate: () => { el.textContent = pre + o.v.toFixed(dec) + post; } });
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

  /* ---------- Diagram flow: a photo / a claim travels the wires and changes shape where it is judged ---------- */
  const SHAPE = {
    photo: 'M-8 -4.5 Q-8 -6 -6.5 -6 L6.5 -6 Q8 -6 8 -4.5 L8 4.5 Q8 6 6.5 6 L-6.5 6 Q-8 6 -8 4.5Z',
    claim: 'M-5.5 -8 L2 -8 L5.5 -4.5 L5.5 8 L-5.5 8Z',
    tick: 'M-8 .5 L-5.2 -2.3 L-2 .9 L5.2 -6.3 L8 -3.5 L-2 6.5Z',
    cross: 'M-7 -4.6 L-4.6 -7 L0 -2.4 L4.6 -7 L7 -4.6 L2.4 0 L7 4.6 L4.6 7 L0 2.4 L-4.6 7 L-7 4.6 L-2.4 0Z',
    person: 'M-7.5 8 C-7.5 3 -5 .8 -2.2 .2 C-4 -.9 -4.6 -2.6 -4.6 -4 C-4.6 -6.6 -2.6 -8.4 0 -8.4 C2.6 -8.4 4.6 -6.6 4.6 -4 C4.6 -2.6 4 -.9 2.2 .2 C5 .8 7.5 3 7.5 8Z',
  };
  // Nodes are drawn above the tokens: each leg covers only the visible wire between two boxes,
  // and the box a token has just entered lights up while it is inside.
  const FLOWS = {
    photo: {
      start: 'photo',
      a: { legs: [['M164 105 L174 105 C 205 105, 200 170, 224 172 L236 172', 0.9, 'CivicFix API'], ['M301 155 L301 66', 0.65, 'Evidence check'], ['M301 66 L301 111', 0.5]], to: 'tick', exit: [['M301 111 L301 155', 0.45, 'CivicFix API'], ['M366 185 L430 185', 0.55, 'PostgreSQL']] },
      b: { legs: [['M164 105 L174 105 C 205 105, 200 170, 224 172 L236 172', 0.9, 'CivicFix API'], ['M301 155 L301 66', 0.65, 'Evidence check'], ['M301 66 L301 111', 0.5]], to: 'cross', red: true },
    },
    claim: {
      start: 'claim',
      a: { legs: [['M162 60 L213 60', 0.5, 'FastAPI'], ['M347 60 L398 60', 0.5, 'OCR + NLP'], ['M465 80 L465 160', 0.55, 'Hybrid RAG'], ['M398 180 L347 180', 0.5, 'Adjudicator'], ['M213 180 L162 180', 0.5, 'Safety gate'], ['M70 200 L70 239', 0.5]], to: 'tick', exit: [['M70 239 L70 281', 0.45, 'Auto-final']] },
      b: { legs: [['M162 60 L213 60', 0.5, 'FastAPI'], ['M347 60 L398 60', 0.5, 'OCR + NLP'], ['M465 80 L465 160', 0.55, 'Hybrid RAG'], ['M398 180 L347 180', 0.5, 'Adjudicator'], ['M213 180 L162 180', 0.5, 'Safety gate'], ['M116 200 L120 210 C 130 227.5, 157.5 235, 186.5 241.6', 0.6]], to: 'person', exit: [['M186.5 241.6 C 215.5 248.25, 246 254, 262 268 L270 281', 0.55, 'Human review']] },
    },
  };
  const buildFlow = (svg) => {
    const f = FLOWS[svg.dataset.flow];
    if (!f || !canMorph || !canTravel) return null;
    const box = (name) => $$('.node', svg).find((n) => $('text', n).textContent === name)?.querySelector('rect');
    const tl = gsap.timeline({ paused: true, repeat: 2, repeatDelay: 1.4 });
    ['a', 'b'].forEach((k) => {
      const run = f[k], tok = $('.tok-' + k, svg), shape = $('path', tok), label = $('.verdict-' + k, svg);
      shape.setAttribute('d', SHAPE[f.start]);
      const travel = ([path, duration, name]) => {
        tl.to(tok, { motionPath: { path }, duration, ease: 'sine.inOut' }, '>-0.12');
        const rect = name && box(name);
        if (rect) tl.fromTo(rect, { stroke: getComputedStyle(rect).stroke }, { stroke: '#f2efea', duration: 0.2, yoyo: true, repeat: 1, repeatDelay: 0.08, immediateRender: false }, '-=0.12');
      };
      const at = run.legs[0][0].match(/M([\d.]+) ([\d.]+)/);
      tl.set(tok, { x: +at[1], y: +at[2] }).to(tok, { opacity: 1, duration: 0.2 });
      run.legs.forEach(travel);
      tl.to(shape, { morphSVG: SHAPE[run.to], fill: run.red ? '#e5392f' : '#f2efea', scale: 1.35, transformOrigin: '50% 50%', duration: 0.55, ease: 'back.out(1.7)' })
        .to(label, { opacity: 1, duration: 0.3 }, '<0.15')
        .to({}, { duration: 0.9 })
        .to(label, { opacity: 0, duration: 0.25 });
      if (run.exit) { tl.to(shape, { scale: 1, duration: 0.25 }, '<'); run.exit.forEach(travel); tl.to(tok, { opacity: 0, duration: 0.15 }); }
      else tl.to(tok, { opacity: 0, y: '+=14', duration: 0.4, ease: 'power2.in' }, '<');
    });
    return tl;
  };
  // Draw the diagram once, then run its flow only while it is on screen (three passes, then it rests).
  const runDiagram = (svg, drawAt, seenAt) => {
    const draw = drawDiagram(svg, { paused: true }), flow = buildFlow(svg);
    let drawn = false, seen = false;
    const sync = () => { if (!flow || !drawn) return; if (!seen) flow.pause(); else flow.totalProgress() === 1 ? flow.restart() : flow.play(); };
    draw.eventCallback('onComplete', () => { drawn = true; sync(); });
    ScrollTrigger.create({ ...drawAt, once: true, onEnter: () => draw.play() });
    ScrollTrigger.create({ ...seenAt, onToggle: (self) => { seen = self.isActive; sync(); } });
  };

  if (G) {
    /* Split-text headline reveals */
    if (window.SplitText) {
      $$('.split').forEach((el) => {
        SplitText.create(el, {
          type: 'lines', mask: 'lines', linesClass: 'split-line', autoSplit: true,
          onSplit: (self) => gsap.from(self.lines, {
            yPercent: 110, duration: 1.1, stagger: 0.09, ease: 'power4.out',
            scrollTrigger: { trigger: el, start: 'top 85%', once: true },
          }),
        });
      });
    }

    /* Hero scroll-out parallax (desktop) */
    const mm = gsap.matchMedia();
    mm.add('(min-width: 961px)', () => {
      gsap.timeline({ scrollTrigger: { trigger: '.hero', start: 'top top', end: 'bottom top', scrub: true } })
        .to('.hero-text', { yPercent: -16, opacity: 0.15, ease: 'none' }, 0)
        .to('.person', { yPercent: 8, scale: 1.04, transformOrigin: '50% 100%', ease: 'none' }, 0)
        .to('.orbit', { yPercent: 20, rotate: 14, ease: 'none' }, 0)
        .to('.note', { yPercent: -60, opacity: 0, ease: 'none' }, 0);
    });

    /* Generic reveals */
    gsap.utils.toArray('.sec-head, .big-sub, .stats > div, .principles li, .toolkit-head, .proj-card, .col-k, .tl-item, .edu article, .research-stats, .paper, .cert, .contact-grid > *, .case-bar').forEach((el) => {
      gsap.from(el, { y: 36, opacity: 0, duration: 1, ease: 'power3.out', scrollTrigger: { trigger: el, start: 'top 88%', once: true } });
    });

    /* Marquee: steady glide that speeds up and skews with scroll velocity, reverses when scrolling up */
    const track = $('.marquee-track');
    if (track) {
      track.classList.add('gsap');
      const loop = gsap.to(track, { xPercent: -50, duration: 110, ease: 'none', repeat: -1 });
      const skewTo = gsap.quickTo(track, 'skewX', { duration: 0.5, ease: 'power3' });
      let settle;
      ScrollTrigger.create({
        trigger: '.marquee', start: 'top bottom', end: 'bottom top',
        onUpdate: (self) => {
          const v = self.getVelocity();
          gsap.to(loop, { timeScale: (v < 0 ? -1 : 1) * (1 + Math.min(Math.abs(v) / 300, 6)), duration: 0.2, overwrite: true });
          skewTo(gsap.utils.clamp(-6, 6, v / -350));
          clearTimeout(settle);
          settle = setTimeout(() => { gsap.to(loop, { timeScale: v < 0 ? -1 : 1, duration: 0.8, overwrite: true }); skewTo(0); }, 140);
        },
      });
    }

    /* Toolkit index: each rule draws across, then its row settles in */
    $$('.tk-row').forEach((row) => {
      gsap.timeline({ scrollTrigger: { trigger: row, start: 'top 88%', once: true } })
        .fromTo(row, { '--rule': 0 }, { '--rule': 1, duration: 1.1, ease: 'power3.inOut' }, 0)
        .from($$('.tk-n, .tk-area', row), { y: 22, opacity: 0, duration: 0.8, stagger: 0.05, ease: 'power3.out' }, 0.1)
        .from($$('.tk-list li', row), { opacity: 0, duration: 0.5, stagger: 0.03, ease: 'none', clearProps: 'opacity' }, 0.3);
    });

    /* Research figures: the scroll moves the ambulance and the response team along their streets */
    if (canTravel && window.DrawSVGPlugin) $$('.paper-fig').forEach((fig) => {
      const route = $('.route', fig);
      const tl = gsap.timeline({ defaults: { ease: 'none' }, scrollTrigger: { trigger: fig, start: 'top 78%', end: 'center 42%', scrub: 0.6 } });
      if (fig.dataset.fig === 'corridor') {
        const unit = $('.unit', fig), lead = 0.2; // the cleared corridor stays ahead of the vehicle
        gsap.set(unit, { transformOrigin: '50% 50%', motionPath: { path: route, autoRotate: true, start: 0.07, end: 0.07 } });
        tl.fromTo(route, { drawSVG: '0%' }, { drawSVG: '100%', duration: 1 - lead }, 0)
          .to(unit, { motionPath: { path: route, autoRotate: true, start: 0.07, end: 0.9 }, duration: 1 - lead }, lead);
        // share of the route at which each junction is reached
        [0.13, 0.31, 0.47, 0.66, 0.81].forEach((at, i) => tl.from($$('.signals circle', fig)[i], { fill: '#0e0e0e', stroke: '#6b6862', duration: 0.04 }, at * (1 - lead)));
      } else if (canMorph) {
        const pin = $('.issue-pin', fig), pinShape = pin.getAttribute('d'), box = 'M234 24 L278 24 L278 68 L234 68Z';
        tl.set({}, {}, 0)
          .fromTo('.hole', { opacity: 1 }, { opacity: 0, duration: 0.12 }, 0.24)
          .fromTo(pin, { morphSVG: box, fill: 'rgba(229,57,47,0)' }, { morphSVG: pinShape, fill: 'rgba(229,57,47,1)', duration: 0.22, ease: 'power2.inOut' }, 0.2)
          .fromTo(route, { drawSVG: '0%' }, { drawSVG: '100%', duration: 0.25 }, 0.42)
          .fromTo('.team-go', { x: 313.4, y: 187.8 }, { motionPath: { path: route, start: 0, end: 0.9 }, duration: 0.45, ease: 'power1.inOut' }, 0.55);
      }
    });

    /* About statement lights up word by word */
    ScrollTrigger.create({
      trigger: st, start: 'top 80%', end: 'bottom 45%', scrub: true,
      onUpdate: (self) => { const n = Math.round(self.progress * words.length); words.forEach((w, i) => w.classList.toggle('on', i < n)); },
    });
    $$('[data-count]').forEach((el) => ScrollTrigger.create({ trigger: el, start: 'top 90%', once: true, onEnter: () => countUp(el) }));
    $$('.paper-metrics [data-num]').forEach((el) => ScrollTrigger.create({ trigger: el, start: 'top 90%', once: true, onEnter: () => countUp(el) }));

    /* Case studies: pinned horizontal chapters on desktop, stacked on mobile */
    // Sideways chapters only on wide, landscape screens; tall tablets and phones get stacked cards.
    mm.add({ desk: '(min-width: 961px) and (min-aspect-ratio: 1/1)', mob: '(max-width: 960px), (max-aspect-ratio: 1/1)' }, (ctx) => {
      const { desk } = ctx.conditions;
      if (desk) root.classList.add('pin');

      $$('.case').forEach((c) => {
        const pin = $('.case-pin', c), track = $('.track', c), panels = $$('.panel', c);
        const chapters = $$('.chapters li', c), now = $('.cc-now', c), prog = $('.case-progress span', c);
        const results = $$('.results [data-num]', c), svg = $('.diagram', c);

        if (desk) {
          const dist = () => {
            const cs = getComputedStyle(pin);
            const inner = pin.clientWidth - parseFloat(cs.paddingLeft) - parseFloat(cs.paddingRight);
            return Math.max(0, track.scrollWidth - inner);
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
            if (!s) return; // left over from before a resize
            scrollToTarget(Math.round(s.start + stops()[k] * (s.end - s.start)) + 2);
          }));

          panels.forEach((p) => {
            const kids = $$('.panel-k, .panel-big, .panel-text, .build-list li, .panel-cap', p);
            if (kids.length) gsap.from(kids, { y: 30, opacity: 0, duration: 0.8, stagger: 0.06, ease: 'power3.out',
              // Panels already in view when the case arrives reveal on the way in, so they are never blank.
              scrollTrigger: p.getBoundingClientRect().left < innerWidth * 0.85
                ? { trigger: c, start: 'top 60%', once: true }
                : { trigger: p, containerAnimation: tween, start: 'left 85%', once: true } });
          });
          if (svg) { const on = { trigger: svg.closest('.panel'), containerAnimation: tween }; runDiagram(svg, { ...on, start: 'left 75%' }, { ...on, start: 'left 60%', end: 'right 25%' }); }
          results.forEach((b) => ScrollTrigger.create({ trigger: b.closest('.panel'), containerAnimation: tween, start: 'left 70%', once: true, onEnter: () => countUp(b) }));
        } else {
          panels.forEach((p) => gsap.from(p, { y: 40, opacity: 0, duration: 0.9, ease: 'power3.out', scrollTrigger: { trigger: p, start: 'top 88%', once: true } }));
          if (svg) runDiagram(svg, { trigger: svg, start: 'top 80%' }, { trigger: svg, start: 'top 70%', end: 'bottom 20%' });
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

    /* Contact disc drift */
    gsap.to('.contact-disc', { yPercent: 22, rotate: 25, ease: 'none', scrollTrigger: { trigger: '.contact', start: 'top bottom', end: 'bottom top', scrub: true } });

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

    // The pinned case studies add thousands of pixels; measure triggers top to bottom so everything after them lands in the right place.
    ScrollTrigger.addEventListener('refreshInit', () => ScrollTrigger.sort());
    addEventListener('load', () => ScrollTrigger.refresh());
    document.fonts?.ready.then(() => ScrollTrigger.refresh());
  } else {
    /* No-GSAP / reduced-motion fallback: everything visible, simple reveals */
    words.forEach((w) => w.classList.add('on'));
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
        if (repo.commits) add(String(repo.commits), ' commits · ');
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
    { src: 'Projects · CivicFix', go: '#civicfix', tags: 'civicfix civic issue report pothole city municipal android app project platform',
      a: '<b>CivicFix</b> lets citizens report potholes, broken streetlights or drainage issues with one photo. Staff triage reports in a web portal, and each report has a public timeline. It has an Android app, a staff portal and a Node.js API on PostgreSQL, deployed on Oracle Cloud.' },
    { src: 'Projects · CivicFix', go: '#civicfix', tags: 'civicfix evidence verification fake photo gps exif duplicate check validate trust',
      a: 'Every CivicFix photo is checked <b>on the server</b>: captured within <b>24 hours</b>, GPS within <b>200 m</b> of the reporter, camera metadata present, and perceptual-hash duplicate detection — so fake, stale and duplicate photos never reach staff.' },
    { src: 'Projects · CivicFix', go: '#civicfix', tags: 'security auth authentication tokens jwt refresh session login lockout secure',
      a: 'CivicFix uses <b>15-minute access tokens</b>, rotating refresh tokens with reuse detection, “sign out everywhere” and account lockout. Sign-in works with email, phone OTP or Google.' },
    { src: 'Projects · CivicFix', go: '#civicfix', tags: 'testing tests ci cd playwright maestro e2e quality pipeline github actions deploy oracle cloud',
      a: 'CivicFix runs <b>end-to-end tests on every pull request</b> — API integration tests, Playwright for the web portal and Maestro on an Android emulator — via GitHub Actions. It is deployed on <b>Oracle Cloud</b>.' },
    { src: 'Projects · Medical Claim AI', go: '#medical-claim-ai', tags: 'medical claim ai reimbursement insurance bill invoice project health',
      a: '<b>Medical Claim AI</b> turns medical bills into policy-aware reimbursement decisions. It combines OCR, NLP, hybrid RAG over policy documents and a deterministic adjudicator — and sends anything uncertain to a human reviewer.' },
    { src: 'Projects · Medical Claim AI', go: '#medical-claim-ai', tags: 'rag retrieval hybrid embeddings vector bm25 minilm policy search llm generative',
      a: 'He built <b>hybrid RAG</b> over policy PDFs: dense MiniLM embeddings plus BM25, reciprocal-rank fusion, reranking and date filters. An optional PII-redacted LLM cross-check must cite its evidence.' },
    { src: 'Projects · Medical Claim AI', go: '#medical-claim-ai', tags: 'results accuracy metrics numbers performance benchmark impact throughput',
      a: 'Measured with re-runnable scripts on synthetic data: <b>97.5% field accuracy</b> (from 90.3%), <b>32/32 correct policy decisions</b> (original pipeline 1/32), <b>0 wrong</b> among 19 auto-finalised claims, and up to <b>132 claims per minute</b>.' },
    { src: 'Projects · Medical Claim AI', go: '#medical-claim-ai', tags: 'ocr nlp tesseract document extraction safety gate human review human-in-the-loop',
      a: 'Extraction uses <b>multi-pass Tesseract OCR</b> (deskew, despeckle) with rule-based NLP and per-field voting. A <b>safety gate</b> routes low-confidence or high-value claims to an admin review queue with cited evidence.' },
    { src: 'Projects · Live demos', go: '#work', tags: 'live demo deployed url link try website online hosted running production apk download android install login credentials password account demo access sign in',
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
      a: 'Four certifications: <b>Oracle Certified Foundations Associate — Agentic AI</b> (issued Jul 2026, valid until Jul 2028), <b>SAP Certified — Generative AI Developer</b>, <b>Qualcomm — Artificial Intelligence</b>, and <b>Cisco — Networking Basics</b>. The Oracle, SAP and Cisco credentials can be verified with the links on their cards.' },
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
      const jump = document.createElement('button'); jump.type = 'button'; jump.textContent = 'Jump there →';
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
  // Spark becomes a close mark while the assistant is open (the button closes it again).
  const spark = $('.ask-spark path'), sparkShape = spark.getAttribute('d');
  const CLOSE = 'M-7 -5.4 L-5.4 -7 L0 -1.6 L5.4 -7 L7 -5.4 L1.6 0 L7 5.4 L5.4 7 L0 1.6 L-5.4 7 L-7 5.4 L-1.6 0Z';
  const setSpark = (open) => { const d = open ? CLOSE : sparkShape; canMorph ? gsap.to(spark, { morphSVG: d, duration: 0.45, ease: 'power3.inOut', overwrite: true }) : spark.setAttribute('d', d); };
  let greeted = false;
  const openAsk = () => {
    setSpark(true);
    ask.hidden = false; askBtn.setAttribute('aria-expanded', 'true');
    if (!greeted) { greeted = true; botSay('Hi! Ask me anything about Santhosh — his projects, experience, skills, research or how to reach him.'); }
    setTimeout(() => askIn.focus(), 50);
  };
  const closeAsk = () => { setSpark(false); ask.hidden = true; askBtn.setAttribute('aria-expanded', 'false'); };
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
    clearTimeout(askIdle); askIdle = setTimeout(() => { if (!compact.matches) askBtn.classList.remove('tuck'); }, 1200); // small screens have no gutter, so it waits for a scroll up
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

  /* ---------- Toolkit: live search ---------- */
  const tk = $('.toolkit'), tkQ = $('#tk-q'), tkHits = $('.tk-hits');
  if (tk && tkQ) {
    const chips = $$('.tk-list li', tk), rows = $$('.tk-row', tk);
    tkQ.addEventListener('input', () => {
      const q = tkQ.value.trim().toLowerCase();
      tk.classList.toggle('searching', !!q);
      let n = 0;
      // match whole-word prefixes, so "ai" finds "Generative AI" but not "Tailwind"
      const hit = (t) => { t = t.toLowerCase(); return t.startsWith(q) || t.split(/[\s/&.-]+/).some((w) => w && w.startsWith(q)); };
      chips.forEach((li) => { const m = !!q && hit(li.textContent); li.classList.toggle('match', m); if (m) n++; });
      rows.forEach((r) => r.classList.toggle('has-match', !!$('.match', r)));
      tkHits.textContent = q ? (n ? `${n} match${n > 1 ? 'es' : ''}` : 'No match') : '';
    });
    tkQ.addEventListener('keydown', (e) => { if (e.key === 'Escape') { tkQ.value = ''; tkQ.dispatchEvent(new Event('input')); } });
  }

  /* ---------- Experience details (accordion) ---------- */
  $$('.tl-more').forEach((btn) => btn.addEventListener('click', () => {
    const panel = btn.nextElementSibling, open = btn.getAttribute('aria-expanded') !== 'true';
    btn.setAttribute('aria-expanded', String(open));
    btn.firstChild.textContent = open ? 'Hide ' : 'Details ';
    if (open) { panel.hidden = false; if (G) gsap.from(panel, { height: 0, opacity: 0, duration: 0.5, ease: 'power3.out', clearProps: 'height,opacity' }); }
    else if (G) gsap.to(panel, { height: 0, opacity: 0, duration: 0.35, ease: 'power3.in', onComplete: () => { panel.hidden = true; gsap.set(panel, { clearProps: 'height,opacity' }); } });
    else panel.hidden = true;
    G && setTimeout(() => ScrollTrigger.refresh(), 600);
  }));

  /* ---------- Research: copy reference ---------- */
  $$('[data-cite]').forEach((b) => b.addEventListener('click', async () => {
    const label = b.textContent;
    try { await navigator.clipboard.writeText(b.dataset.cite); b.textContent = 'Citation copied ✓'; }
    catch { b.textContent = 'Copy failed'; }
    b.classList.add('done');
    setTimeout(() => { b.textContent = label; b.classList.remove('done'); }, 1800);
  }));

  /* ---------- Certifications: 3D tilt + cursor spotlight ---------- */
  if (fine && !reduce && G) $$('[data-tilt]').forEach((card) => {
    const rx = gsap.quickTo(card, 'rotationX', { duration: 0.6, ease: 'power3' });
    const ry = gsap.quickTo(card, 'rotationY', { duration: 0.6, ease: 'power3' });
    card.addEventListener('pointermove', (e) => {
      const r = card.getBoundingClientRect(), px = (e.clientX - r.left) / r.width, py = (e.clientY - r.top) / r.height;
      card.style.setProperty('--gx', px * 100 + '%'); card.style.setProperty('--gy', py * 100 + '%');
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
    ['CivicFix — case study', 'Project', () => scrollToTarget($('#civicfix'))],
    ['Medical Claim AI — case study', 'Project', () => scrollToTarget($('#medical-claim-ai'))],
    ['Experience & Education', 'Section', () => scrollToTarget($('#experience'))],
    ['Research — IEEE papers', 'Section', () => scrollToTarget($('#research'))],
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
    ['CivicFix — try live demo (login + app)', 'Live', () => openDemo('demo-cf')],
    ['Download CivicFix Android app (.apk)', 'Download', () => { location.href = 'downloads/CivicFix-v1.0.0-build42.apk'; }],
    ['Medical Claim AI — try live demo (logins)', 'Live', () => openDemo('demo-mc')],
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

  /* ---------- Contact form → /api/contact, falls back to mailto ---------- */
  const form = $('#contact-form');
  const status = $('.form-status', form);
  const sendIc = $('.send-ic path', form), arrow = sendIc.getAttribute('d');
  const setSent = (sent) => { const d = sent ? SHAPE.tick : arrow; canMorph ? gsap.to(sendIc, { morphSVG: d, duration: 0.5, ease: sent ? 'back.out(1.7)' : 'power2.inOut', overwrite: true }) : sendIc.setAttribute('d', d); };
  const setStatus = (msg, cls = '') => { status.textContent = msg; status.className = 'form-status ' + cls; };
  const mailtoFallback = (d) => {
    const subject = `[${d.topic || 'other'}] Hello from ${d.name}`;
    const text = `${d.message}\n\n— ${d.name} (${d.email})`;
    location.href = `mailto:santhoshkumarn.ai21@gmail.com?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(text)}`;
  };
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
    if (Object.values(bad).some(Boolean)) { setStatus('Please check the highlighted fields.', 'err'); return; }

    const btn = $('button[type="submit"]', form);
    btn.disabled = true; setStatus('Sending…');
    try {
      const res = await fetch('/api/contact', {
        method: 'POST', headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(d), signal: AbortSignal.timeout?.(10000),
      });
      if (res.ok) { form.reset(); updateCount(); setStatus('Thanks — your message is on its way.', 'ok'); setSent(true); setTimeout(() => setSent(false), 5000); }
      else if (res.status === 400) setStatus('Please check the highlighted fields.', 'err');
      else if (res.status === 429) setStatus('Too many messages — please try again later.', 'err');
      else { setStatus('Opening your email app…'); mailtoFallback(d); }
    } catch {
      setStatus('Opening your email app…'); mailtoFallback(d);
    } finally { btn.disabled = false; }
  });

  $('#year').textContent = new Date().getFullYear();
})();
