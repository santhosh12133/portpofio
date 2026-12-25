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
  if (G) { gsap.registerPlugin(...[ScrollTrigger, window.SplitText, window.DrawSVGPlugin].filter(Boolean)); ScrollTrigger.config({ autoRefreshEvents: 'resize', ignoreMobileResize: true }); } // measured once behind the loader, not over and over

  /* ---------- Smooth scroll ---------- */
  const nav = $('#nav');
  let lenis = null, navLock = false, lockTimer = 0, lastY = 0;
  if (!reduce && window.Lenis) {
    lenis = new Lenis({ lerp: 0.12 }); // wheel only; link jumps below keep their timed glide and use scroll-padding-top for the nav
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
    if (lenis) { lenis.start(); lenis.scrollTo(target, { duration: 1.1, easing: (t) => Math.min(1, 1.001 - Math.pow(2, -10 * t)), onComplete: () => {
      // Text on the way can change height during the glide; close any gap that leaves
      const off = target.nodeType ? target.getBoundingClientRect().top - parseFloat(getComputedStyle(root).scrollPaddingTop) - parseFloat(getComputedStyle(target).scrollMarginTop) : 0;
      if (Math.abs(off) > 4 && scrollY + innerHeight < root.scrollHeight - 4) lenis.scrollTo(target, { duration: 0.35, onComplete: unlock }); else unlock();
    } }); lockTimer = setTimeout(unlock, 6000); }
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

  /* The name. "Santhosh" drops in as columns the height of the screen, behind the portrait, and shrinks to size from left to right; "Kumar" follows.
     The columns are drawn on a canvas from the letters' own outlines: text stretched this far turns soft on some phones. At rest it is plain text again. */
  const nameEl = $('.name'), OUTLINES = {'S':'M416 -12Q339 -12 272 -1Q205 9 154 35Q103 60 74 105Q45 150 45 217Q45 219 46 223Q46 227 46 231H253Q251 227 251 224Q251 220 251 215Q251 185 269 167Q287 150 321 144Q355 138 398 138Q418 138 437 138Q456 139 474 143Q492 147 505 152Q519 158 527 168Q535 178 535 191Q535 212 515 224Q495 236 461 244Q427 251 385 258Q343 265 297 274Q252 283 209 297Q167 312 133 336Q99 360 79 397Q58 433 58 485Q58 543 85 583Q112 624 159 650Q206 676 268 688Q330 701 399 701Q469 701 529 688Q590 675 635 650Q681 625 706 586Q732 546 732 491V478H529V485Q529 504 515 521Q502 538 475 547Q448 557 407 557Q363 557 334 551Q305 545 291 533Q277 521 277 506Q277 487 297 475Q317 463 351 455Q385 448 427 442Q470 435 515 426Q561 417 603 403Q645 390 679 366Q714 343 733 308Q753 274 753 224Q753 139 710 88Q666 36 589 12Q513 -12 416 -12Z','a':'M241 -12Q199 -12 161 -5Q123 3 94 20Q65 37 49 67Q33 96 33 142Q33 202 62 238Q92 275 145 294Q199 312 275 318Q351 324 444 324V347Q444 372 433 387Q421 403 398 411Q376 418 343 418Q319 418 296 414Q272 410 257 399Q242 389 242 371V365H50Q49 369 49 372Q49 376 49 380Q49 428 84 464Q118 500 185 520Q252 541 349 541Q436 541 501 523Q566 506 602 468Q638 431 638 367V158Q638 141 646 130Q654 119 670 119H714V8Q701 2 672 -5Q643 -11 607 -11Q563 -11 533 -2Q503 6 486 22Q469 38 462 59H455Q431 37 399 22Q367 6 329 -3Q290 -12 241 -12ZM307 109Q327 109 351 114Q374 120 396 130Q417 140 431 156Q444 173 444 194V229Q370 229 321 221Q272 213 248 197Q224 181 224 158Q224 138 236 127Q248 116 267 113Q285 109 307 109Z','n':'M62 0V529H220L233 446H241Q265 478 297 499Q329 521 366 531Q403 541 442 541Q511 541 557 517Q603 493 627 447Q650 400 650 331V0H458V306Q458 327 451 345Q445 362 434 373Q423 385 406 391Q389 398 366 398Q335 398 309 384Q284 370 270 346Q255 322 255 291V0Z','t':'M307 -12Q245 -12 202 3Q159 17 136 51Q113 85 113 142V398H25V529H121L160 685H306V529H434V398H306V190Q306 155 320 137Q334 119 375 119H434V7Q420 2 396 -3Q372 -7 348 -10Q324 -12 307 -12Z','h':'M62 0V726H255V468H262Q285 492 314 508Q343 524 376 532Q409 541 442 541Q511 541 557 517Q603 493 627 447Q650 400 650 331V0H458V306Q458 327 451 345Q445 362 434 373Q423 385 406 391Q389 398 366 398Q335 398 309 384Q284 370 270 346Q255 322 255 291V0Z','o':'M361 -12Q264 -12 191 19Q118 50 78 111Q39 172 39 265Q39 357 78 418Q118 480 191 510Q264 541 361 541Q460 541 533 510Q606 480 646 418Q686 357 686 265Q686 172 646 111Q606 50 533 19Q460 -12 361 -12ZM361 119Q406 119 434 135Q463 151 476 180Q489 209 489 247V280Q489 320 476 349Q463 378 434 394Q406 410 361 410Q317 410 289 394Q261 378 248 349Q235 320 235 280V247Q235 209 248 180Q261 151 289 135Q317 119 361 119Z','s':'M330 -12Q275 -12 222 -2Q170 8 128 28Q86 48 61 79Q36 111 36 155Q36 159 36 162Q36 166 36 170H228Q227 166 226 163Q226 161 226 159Q228 139 241 127Q255 115 279 108Q303 102 331 102Q351 102 376 105Q401 108 419 117Q438 126 438 146Q438 166 414 175Q390 183 350 189Q311 195 265 201Q225 208 187 218Q149 228 118 247Q87 265 69 293Q50 322 50 365Q50 415 72 448Q95 482 136 503Q176 523 228 532Q280 540 337 540Q389 540 437 532Q486 524 525 505Q564 486 587 457Q611 429 611 388Q611 384 611 380Q611 375 610 372H421V381Q421 395 409 406Q396 416 377 421Q357 426 334 426Q325 426 308 425Q292 424 276 420Q260 416 249 409Q238 402 238 388Q238 373 257 365Q275 357 306 353Q337 348 373 342Q415 337 460 329Q505 321 543 304Q580 287 604 256Q627 225 627 172Q627 119 604 83Q580 48 540 27Q499 6 445 -3Q391 -12 330 -12Z'};
  let nameDone = Promise.resolve();
  if (!reduce && nameEl) {
    nameEl.setAttribute('aria-label', nameEl.textContent.trim().replace(/\s+/g, ' '));
    $$('.line > span', nameEl).forEach((el) => { el.setAttribute('aria-hidden', 'true'); el.replaceChildren(...[...el.textContent].map((t) => Object.assign(document.createElement('span'), { className: 'ch', textContent: t }))); });
  }
  const dropName = () => {
    const hero = $('.hero'), big = $$('.name-big .ch', nameEl), sub = $$('.name-sub .ch', nameEl);
    if (reduce || !big.length || !sub[0].animate || !window.Path2D || scrollY > 30 || location.hash) return;
    const cv = document.createElement('canvas'), x = cv.getContext('2d'), W = hero.clientWidth, H = hero.clientHeight, dpr = Math.min(devicePixelRatio || 1, 2), top0 = hero.getBoundingClientRect().top;
    const css = getComputedStyle(big[0]), fs = parseFloat(css.fontSize) / 1000, ink = css.color; // the outlines are drawn on a 1000-unit em
    cv.className = 'columns'; cv.setAttribute('aria-hidden', 'true'); cv.width = Math.round(W * dpr); cv.height = Math.round(H * dpr); hero.append(cv);
    // Browsers round where a line of text sits, so its baseline is measured, not worked out
    const foot = document.createElement('i'); foot.style.cssText = 'display:inline-block;width:0;height:0'; big[0].append(foot); const line = foot.getBoundingClientRect().bottom - big[0].getBoundingClientRect().top; foot.remove();
    const L = big.map((c) => { const b = c.getBoundingClientRect(); return { path: new Path2D(OUTLINES[c.textContent]), x: b.left, y: b.top - top0, h: b.height, base: line, k: H / b.height * 1.08 }; });
    const EACH = 58, DROP = 600, SHRINK = 820, END = EACH * (L.length - 1) + DROP + SHRINK, soft = (t) => 1 - Math.pow(1 - t, 3.4), firm = (t) => (t < 0.5 ? 8 * t ** 4 : 1 - 8 * (1 - t) ** 4), mix = (a, b, t) => a + (b - a) * t, unit = (t) => Math.min(1, Math.max(0, t));
    nameEl.classList.add('dropping');
    const late = sub.map((c, i) => c.animate([{ clipPath: 'inset(-8% -6% 104% -6%)', transform: 'translateY(-55%)' }, { clipPath: 'inset(-8% -6% -14% -6%)', transform: 'none' }], { duration: 620, delay: END - 520 + i * 55, easing: 'cubic-bezier(.16, 1, .3, 1)', fill: 'backwards' }));
    nameDone = new Promise((ok) => {
      let t0 = 0, over = false;
      const end = () => { if (over) return; over = true; nameEl.classList.remove('dropping'); cv.remove(); ['resize', 'scroll'].forEach((e) => removeEventListener(e, stop)); ok(); };
      const stop = (e) => { if (e.type === 'resize' ? hero.clientWidth === W : scrollY < 30) return; late.forEach((a) => a.finish()); end(); };
      ['resize', 'scroll'].forEach((e) => addEventListener(e, stop, { passive: true }));
      const frame = (now) => {
        if (over) return; t0 ||= now; const t = now - t0; if (t >= END) return end();
        x.setTransform(dpr, 0, 0, dpr, 0, 0); x.clearRect(0, 0, W, H); x.fillStyle = ink;
        L.forEach((l, i) => { const u = t - i * EACH; if (u <= 0) return; const a = soft(unit(u / DROP)), b = firm(unit((u - DROP * 0.92) / SHRINK));
          const s = mix(l.k, 1, b), y = mix(mix(-H * 1.2, -H * 0.03, a), l.y, b); // top edge and height of the letter's box
          x.setTransform(dpr * fs, 0, 0, -dpr * fs * s, dpr * l.x, dpr * (y + l.base * s)); x.fill(l.path); });
        requestAnimationFrame(frame);
      };
      requestAnimationFrame(frame); setTimeout(end, END + 2500); // never left waiting in a sleeping tab
    });
  };

  let live = false, measured = false; const onLive = []; // text further down is only prepared once the page is open
  let heading = false; // the visitor has already started scrolling
  ['wheel', 'touchmove'].forEach((t) => addEventListener(t, () => { heading = true; }, { passive: true, once: true }));
  const enter = () => {
    if (body.classList.contains('entered')) return;
    body.classList.add('entered');
    body.classList.remove('is-loading');
    lenis?.start(); if (G && !measured) ScrollTrigger.refresh();
    // Opened on a section link: land on that section now that every height is final
    const goal = !heading && location.hash.length > 1 && document.getElementById(location.hash.slice(1));
    if (goal) lenis ? lenis.scrollTo(goal, { immediate: true, force: true }) : goal.scrollIntoView({ behavior: 'instant' });
    dropName();
    setTimeout(() => body.classList.add('settled'), 2300);
    setTimeout(() => { live = true; onLive.splice(0).forEach((f) => f()); }, 0);
  };
  const finish = () => {
    if (finished) return;
    finished = true;
    body.classList.remove('is-loading'); if (G) { ScrollTrigger.refresh(); measured = true; } // all measuring happens before anything moves
    if (!scene || !G || scrollY > 80 || location.hash) { body.classList.add('loaded'); person?.classList.remove('is-code'); setTimeout(enter, reduce ? 0 : 200); return; }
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
      .add(enter, 1.2).timeScale(1.2);
    addEventListener('scroll', () => { if (intro.isActive() && scrollY > 30) intro.progress(1); }, { passive: true });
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
    within(document.fonts?.ready, 2000).then(mark('type'));
    within(photo?.decode?.(), 2000).then(mark('photo'));
    const wantScene = G && window.heroScene && sceneEl;
    const building = wantScene ? heroScene(sceneEl, person, { codeSrc: compact.matches ? sceneEl.dataset.codeSmall : sceneEl.dataset.code, mapSrc: sceneEl.dataset.map, meshSrc: sceneEl.dataset.mesh, words: sceneEl.dataset.words.split(' '), onStep: mark('code') }).then((s) => {
      if (!finished) { scene = s; heroRun.classList.add('dive'); setupHero(); onLive.push(() => setTimeout(s.ready, 2700)); return; }
      // Ready only after the page opened: join in while the reader is still at the top, where the extra scroll length moves nothing they can see
      const join = () => { if (scrollY > 4 || navLock || location.hash) return; scene = s; heroRun.classList.add('dive'); setupHero(); ScrollTrigger.refresh(); setTimeout(s.ready, 900); };
      live ? nameDone.then(join) : onLive.push(() => nameDone.then(join));
    }) : null;
    within(building, 2000).then(() => { at.add('code'); at.add('scene'); });
    within(document.readyState === 'complete' ? null : new Promise((r) => addEventListener('load', r, { once: true })), 2000).then(mark('page'));
    let quick = false; try { quick = !!sessionStorage.getItem('seen'); sessionStorage.setItem('seen', '1'); } catch { /* private mode */ }
    const t0 = performance.now(), dur = quick ? 350 : 800; // never longer than the page itself needs
    let shown = 0, over = false;
    const tick = (t) => {
      if (over) return;
      const pace = Math.min(1, (t - t0) / dur), goal = Math.min(at.size * 20 + (at.size < 5 ? 14 : 0), 100 * (1 - Math.pow(1 - pace, 1.7)));
      shown += (goal - shown) * 0.34; if (goal >= 99.9 && shown > 98.6) shown = 100;
      const n = Math.floor(shown); showCount(n); keys.forEach((k, i) => k.classList.toggle('on', n >= (i + 1) * 19));
      if (n < 100) return requestAnimationFrame(tick);
      over = true; setTimeout(() => showCount(100), 60);
      setTimeout(() => keys.forEach((k) => k.classList.remove('on')), 150); // lights out...
      setTimeout(finish, 260);                                             // ...and go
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
    const dark = darks.some((d) => { if (d.matches('.fly-run:not(.full)')) return false; const r = d.getBoundingClientRect(); return r.top <= 76 && r.bottom > 76; }); // judged just below the bar, where a jump lands
    if (id !== here) {
      here = id;
      navLinks.forEach((a) => { const on = !!id && a.hash === `#${id}`; a.classList.toggle('active', on); on ? a.setAttribute('aria-current', 'location') : a.removeAttribute('aria-current'); });
      underline();
    }
    if (!compact.matches && i >= 0 && i < stops.length - 1) mark.style.setProperty('--read', Math.min(1, Math.max(0, (line - tops[i]) / (tops[i + 1] - tops[i]))).toFixed(4));
    nav.classList.toggle('dark', dark);
  };
  const underline = () => {
    const a = $('a.active', bar5);
    bar5.classList.toggle('at', !!a);
    if (a) { mark.style.setProperty('--x', `${a.offsetLeft}px`); mark.style.setProperty('--w', a.offsetWidth); }
  };
  addEventListener('resize', underline); document.fonts?.ready.then(underline);
  let onAsk = null;
  const onScroll = () => {
    const y = scrollY;
    const h = root.scrollHeight - innerHeight, run = heroRun.offsetHeight, dive = run - innerHeight > 200 ? run - innerHeight : 0; // scroll length of the hero dive
    place();
    nav.classList.toggle('scrolled', y > (dive ? run - 76 : 30));
    nav.classList.toggle('inside', dive > 0 && y > dive * 0.57 / DIVE && y <= run - 76);
    // Auto-hide only on desktop, never during a link jump, never while the menu is open.
    // A few stray pixels at the end of a jump are not a change of direction.
    if (navLock) lastY = y;
    else if (Math.abs(y - lastY) > 6) { nav.classList.toggle('hidden', !compact.matches && y > lastY && y > 600 && !body.classList.contains('menu-open')); lastY = y; }
    onAsk?.(y);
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
    let on = 0;
    const loop = () => {
      cx += (tx - cx) * 0.06; cy += (ty - cy) * 0.06;
      art.style.setProperty('--mx', cx.toFixed(4)); art.style.setProperty('--my', cy.toFixed(4));
      on = Math.abs(tx - cx) + Math.abs(ty - cy) > 0.002 && scrollY < innerHeight * 2 ? requestAnimationFrame(loop) : 0;
    };
    addEventListener('mousemove', () => { if (!on && scrollY < innerHeight * 2) on = requestAnimationFrame(loop); }, { passive: true });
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
  { const figs = $$('.fig'), draw = () => figs.forEach((el) => { try { window.hairline[el.dataset.fig](el, { intensity: 0.7 }); el.setAttribute('aria-hidden', 'true'); } catch (err) { el.textContent = ''; } });
    root.classList.add('figs'); // their space is kept from the start, so nothing shifts when they arrive
    const io = new IntersectionObserver((es) => { if (!es.some((e) => e.isIntersecting)) return; io.disconnect();
      const s = document.createElement('script'); s.src = 'hairline.js?v=1.0.31'; s.onload = draw; s.onerror = () => { root.classList.remove('figs'); if (G) ScrollTrigger.refresh(); }; document.head.append(s); }, { rootMargin: '200% 0px' });
    onLive.push(() => $$('.case').forEach((c) => io.observe(c))); if (live) onLive.splice(0).forEach((f) => f()); }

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

  /* ---------- Certifications: four panels, one open ----------
     Each panel holds a share of the space (w, together always 1). Everything else, the turn and size of the name
     and how far the details are out, follows from that share, so scroll, click and resize all go through one paint. */
  const certRun = $('.cert-run'), certStage = $('.cert-stage');
  const doors = (() => {
    const box = $('.doors'), els = $$('.door', box), N = els.length, names = els.map((d) => $('.door-name', d)), infos = els.map((d) => $('.door-info', d));
    const s = { w: els.map((_, i) => (i ? 0 : 1)), peek: els.map(() => 0) }, clamp = (v) => Math.min(1, Math.max(0, v)), ease = (t) => t * t * (3 - 2 * t), mix = (a, b, t) => a + (b - a) * t;
    let now = -1, g = null;
    root.classList.add('doors-on');
    const paint = () => {
      if (!g) return; const { L, strip, tail, flat, H, pad } = g, open = L - strip * N - tail; let at = 0;
      const hint = s.peek.reduce((a, v, i) => a + (i === now ? 0 : v), 0) * 16, ends = els.map((_, i) => { at += strip + (i === N - 1 ? tail : 0) + s.w[i] * (open - hint) + (i === now ? 0 : s.peek[i] * 16); return i === N - 1 ? L : Math.round(at); });
      box.style[flat ? 'gridTemplateRows' : 'gridTemplateColumns'] = ends.map((e, i) => `${e - (i ? ends[i - 1] : 0)}px`).join(' ');
      els.forEach((d, i) => {
        const t = ease(clamp((s.w[i] - 0.26) / 0.7)), into = ease(clamp((s.w[i] - 0.72) / 0.28)), f = g.f[i], k0 = g.shut / f, k = k0 * Math.pow(1 / k0, t * t), turn = ease(clamp(t / 0.8)); // turns first, grows last, so it stays inside its panel; sizes grow evenly when multiplied, not added
        const x = (flat ? pad : mix((strip - g.shut * 0.7) / 2, g.x[i], t)) - (flat ? 1 : t) * f * k * 0.04, y = flat ? mix((strip - g.shut * 0.7) / 2, g.top, t) : mix(H - g.foot, g.top, t);
        names[i].style.transform = `translate(${x.toFixed(2)}px,${y.toFixed(2)}px) rotate(${flat ? 0 : (-90 * (1 - turn)).toFixed(2)}deg) scale(${k.toFixed(4)})`;
        names[i].style.willChange = t > 0 && t < 1 ? 'transform' : 'auto'; // sharp again as soon as it rests
        infos[i].style.setProperty('--in', into.toFixed(3)); infos[i].style.visibility = into > 0.01 ? '' : 'hidden';
      });
      const top = s.w.indexOf(Math.max(...s.w));
      if (top !== now) { now = top; els.forEach((d, i) => { d.classList.toggle('now', i === now); $('button', d).setAttribute('aria-expanded', String(i === now)); }); }
    };
    const size = () => {
      const W = box.clientWidth, flat = W < 700 || innerWidth < innerHeight; if (!W) return;
      const held = root.classList.contains('doors-held'), STRIP = (H) => Math.round(Math.min(76, Math.max(56, H * 0.1)));
      box.style.height = '';
      const pad = parseFloat(getComputedStyle($('.cert-stage > .sec-head')).marginLeft), long = Math.max(...names.map((n) => { n.style.fontSize = '100px'; return n.offsetWidth / 100; }));
      root.classList.toggle('doors-flat', flat);
      infos.forEach((n) => { n.style.width = `${W - pad * 2}px`; });
      // on its own, a phone's list is as tall as what it holds
      if (flat && !held) box.style.height = `${Math.round(56 * (N - 1) + 72 + 26 + Math.min(150, (W - pad * 2) / 3.4) + 46 + Math.max(...infos.map((n) => n.offsetHeight)))}px`;
      const H = box.clientHeight, L = flat ? H : W; if (!H) return;
      const strip = flat ? (held ? STRIP(H) : 56) : Math.round(Math.min(178, Math.max(96, W * 0.108))), tail = flat ? 72 : 0; // the last one on a phone leaves room for the assistant button
      const open = L - strip * (N - 1) - tail, x = els.map((_, i) => (i ? Math.max(40, pad * 0.75) : pad)), end = flat ? pad : Math.max(36, pad * 0.75);
      g = { L, strip, tail, flat, H, pad, x, open, shut: flat ? strip * 0.56 : Math.min(strip * 0.45, (H - 72 - 26) / long), foot: 72, top: flat ? 26 : Math.max(30, H * 0.085) };
      infos.forEach((n, i) => { n.style.left = `${flat ? pad : x[i]}px`; n.style.width = `${(flat ? W - pad : open - x[i]) - end}px`; n.style.bottom = `${flat ? 24 + (i === N - 1 ? tail - 24 : 0) : Math.max(26, H * 0.075)}px`; });
      // each name is as large as its panel allows, in width or in height
      g.f = names.map((n, i) => { n.style.fontSize = '100px'; const one = n.offsetWidth / 100, wide = (flat ? W - pad * 2 : open - x[i] - end) / one, tall = ((flat ? open : H) - infos[i].offsetHeight - (flat ? 24 : H * 0.075) - g.top - 22) / 0.76; const f = Math.max(g.shut, Math.min(wide, tall, flat ? open * 0.5 : H * 0.62)); n.style.fontSize = `${f.toFixed(1)}px`; return f; });
      paint();
    };
    els.forEach((d, i) => { const btn = document.createElement('button'), info = infos[i]; info.id = `cert-${names[i].textContent.trim().toLowerCase()}`; btn.type = 'button'; btn.textContent = names[i].textContent; btn.setAttribute('aria-controls', info.id); names[i].replaceChildren(btn); });
    // Click or press Enter on a closed panel: the page scrolls to it where the section is held, otherwise it simply opens
    const show = (i) => {
      if (root.classList.contains('doors-held')) { scrollToTarget(certRun.getBoundingClientRect().top + scrollY + (certRun.offsetHeight - innerHeight) * REST[i]); return; }
      const w = els.map((_, k) => (k === i ? 1 : 0)); if (G) gsap.to(s.w, { ...w, duration: 0.9, ease: 'power3.inOut', overwrite: true, onUpdate: paint }); else { s.w = w; paint(); }
    };
    els.forEach((d, i) => d.addEventListener('click', () => { if (i !== now) show(i); }));
    if (fine && G) els.forEach((d, i) => ['pointerenter', 'pointerleave'].forEach((t, on) => d.addEventListener(t, () => gsap.to(s.peek, { [i]: on ? 0 : 1, duration: 0.45, ease: 'power3.out', onUpdate: paint }))));
    // Scroll: each panel rests open for a while, then hands over to the next
    const HOLD = [0.55, 0.8, 0.8, 0.95], ALL = HOLD.reduce((a, b) => a + b) + N - 1, FROM = HOLD.map((_, i) => HOLD.slice(0, i).reduce((a, b) => a + b, 0) + i), REST = FROM.map((f, i) => (f + HOLD[i] * (i === N - 1 ? 0.6 : 0.5)) / ALL);
    const read = (p, landed) => { const u = p * ALL; let f = N - 1; for (let i = 0; i < N - 1; i++) { if (u < FROM[i] + HOLD[i]) { f = i; break; } if (u < FROM[i + 1]) { f = i + ease(u - FROM[i] - HOLD[i]); break; } }
      els.forEach((_, i) => { s.w[i] = mix(1 / N, Math.max(0, 1 - Math.abs(f - i)), landed); }); paint(); };
    size(); let seen = 0; new ResizeObserver(() => { if (seen !== box.clientWidth * 1e4 + innerHeight) { seen = box.clientWidth * 1e4 + innerHeight; size(); } }).observe(box); document.fonts?.ready.then(size); document.fonts?.addEventListener?.('loadingdone', size);
    return { read, roomy: () => (size(), !!g && Math.min(...g.f) >= (g.flat ? 40 : 90) && g.open - (g.flat ? 0 : 420) > (g.flat ? 230 : 0) && certStage.scrollHeight <= certStage.clientHeight + 1) };
  })();
  const holdDoors = () => { root.classList.add('doors-held'); root.classList.toggle('doors-held', doors.roomy()); doors.roomy(); };
  if (G) { holdDoors(); document.fonts?.ready.then(() => { const was = root.classList.contains('doors-held'); holdDoors(); if (was !== root.classList.contains('doors-held')) ScrollTrigger.refresh(); }); }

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
    el.style.whiteSpace = 'nowrap'; const strips = $$('.strip', el);
    gsap.fromTo(strips, { yPercent: 0 }, { yPercent: (i, s) => -5 * (10 + Number(s.parentElement.style.getPropertyValue('--d'))), duration: (i) => 1 + i * 0.22, ease: 'power3.inOut' });
    gsap.delayedCall(1.1 + strips.length * 0.22, () => { el.textContent = raw; el.style.whiteSpace = ''; });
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
  const rnd = (a, b) => a + Math.random() * (b - a);
  /* Moving parts are handed to the browser's own animation engine: it runs them on the graphics chip, so they stay smooth while the page is busy.
     go(targets, start, options) plays each target from `start` to its normal state. The easings are GSAP's, sampled into CSS. */
  const EASES = {}, CURVES = !!window.CSS?.supports?.('animation-timing-function', 'linear(0, 1)');
  const easing = (name) => (EASES[name] ??= name === 'none' ? 'linear' : !CURVES ? 'cubic-bezier(.16, 1, .3, 1)' : `linear(${Array.from({ length: 41 }, (_, i) => +gsap.parseEase(name)(i / 40).toFixed(4)).join()})`);
  const REST = { transform: 'none', opacity: 1, filter: 'blur(0)' };
  const go = (targets, start, { d = 0.8, each = 0, amount, from = 'start', ease = 'power3.out', delay = 0, origin, to = {} } = {}) => {
    const spread = gsap.utils.distribute(amount != null ? { amount, from } : { each, from });
    return targets.map((t, i, all) => {
      const a = typeof start === 'function' ? start(i, all.length) : start, b = Object.fromEntries(Object.keys(a).map((k) => [k, to[k] ?? REST[k]]));
      if (origin) t.style.transformOrigin = origin;
      return t.animate([a, b], { duration: d * 1000, delay: (delay + spread(i, t, all)) * 1000, easing: easing(ease), fill: 'backwards' });
    });
  };
  const TEXT = {
    // words come up from behind a line
    rise: { type: 'words', mask: 'words', play: (s, d) => go(s.words, { transform: 'translateY(135%)' }, { d: 0.95, each: 0.06, ease: 'power4.out', delay: d }) },
    // a tangle of letters is put in order
    untangle: { type: 'words,chars', play: (s, d) => go(s.chars, () => ({ transform: `translate(${rnd(-60, 60)}px, ${rnd(-46, 46)}px) rotate(${rnd(-80, 80)}deg)`, opacity: 0 }), { d: 1.1, amount: 0.3, from: 'random', ease: 'expo.out', delay: d }) },
    // driven in from the left, leaning into it, braking upright
    ship: { type: 'words', play: (s, d) => go(s.words, { transform: 'translateX(-160px) skewX(24deg)', opacity: 0 }, { d: 1, each: 0.09, ease: 'power4.out', delay: d }) },
    // a press passes over each line and leaves the ink behind
    print: { type: 'lines', run: (tl, s) => s.lines.forEach((l, i) => { l.classList.add('press'); tl.fromTo(l, { '--ink': 0 }, { '--ink': 1, duration: 0.95, ease: 'power2.inOut' }, i * 0.22); }) },
    // stamped on, one word after the other
    stamp: { type: 'words', play: (s, d, el) => [...go(s.words, () => ({ transform: `scale(1.9) rotate(${rnd(-5, 5)}deg)`, opacity: 0 }), { d: 0.42, each: 0.15, ease: 'power4.in', delay: d }), el.animate([{ transform: 'none' }, { transform: 'translateY(3px)' }, { transform: 'none' }], { duration: 100, delay: (d + 0.27 + s.words.length * 0.15) * 1000 })] },
    // blocks grow from the ground; the last word is switched on
    build: { type: 'words,chars', play: (s, d, el) => {
      const last = $$('em .tc', el), rest = s.chars.filter((c) => !last.includes(c));
      return [...go(rest, { transform: 'scaleY(0)' }, { d: 0.7, each: 0.028, ease: 'expo.out', origin: '50% 82%', delay: d }),
        ...last.map((c) => c.animate([0.12, 1, 0.12, 0.12, 1, 0.3, 1].map((opacity) => ({ opacity, easing: 'steps(1, end)' })), { duration: 500, delay: (d + 0.42 + rest.length * 0.028) * 1000, fill: 'backwards' }))];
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
    request: { type: 'words,chars', play: (s, d) => go(s.chars, { transform: 'translateX(90px)', opacity: 0 }, { d: 0.7, each: 0.028, ease: 'expo.out', delay: d }) },
    // dropped in from above, one row on the last
    stack: { type: 'words,chars', mask: 'words', play: (s, d) => go(s.chars, { transform: 'translateY(-140%)' }, { d: 0.6, each: 0.05, ease: 'bounce.out', delay: d }) },
    // checks pass one by one: red until they do
    pass: { type: 'words,chars', run: (tl, s) => tl.fromTo(s.chars, { opacity: 0.16 }, { opacity: 1, duration: 0.05, stagger: 0.035, ease: 'none' }).fromTo(s.chars, { color: '#c21a1a' }, { color: 'inherit', duration: 0.5, stagger: 0.035, ease: 'none', clearProps: 'color' }, 0.12) },
    // pulled into focus
    focus: { type: 'words,chars', play: (s, d) => go(s.chars, fine ? { filter: 'blur(14px)', opacity: 0 } : { transform: 'scale(1.3)', opacity: 0 }, { d: 0.9, amount: 0.35, from: 'edges', ease: 'power2.out', delay: d }) }, // blur is slow on phones
    // letters rise like bars on a chart
    bars: { type: 'words,chars', play: (s, d) => go(s.chars, () => ({ transform: `scaleY(${rnd(0.05, 0.5)})`, opacity: 0 }), { d: 0.8, each: 0.03, ease: 'back.out(2.2)', origin: '50% 80%', delay: d }) },
    // spread apart, then closed tight
    lock: { type: 'lines', run: (tl, s, el) => tl.from(s.lines, { letterSpacing: parseFloat(getComputedStyle(el).fontSize) * 0.34 + 'px', opacity: 0, duration: 1, ease: 'expo.inOut' }) },
    // turned over like a card
    flip: { type: 'words,chars', play: (s, d) => go(s.chars, { transform: 'perspective(500px) rotateX(-95deg)', opacity: 0 }, { d: 0.8, each: 0.045, ease: 'back.out(1.5)', origin: '50% 100%', delay: d }) },
    // read from left to right by a scanner
    scan: { type: 'lines', run: (tl, s) => s.lines.forEach((l, i) => { l.classList.add('scan'); tl.fromTo(l, { '--ink': 0 }, { '--ink': 1, duration: 1.05, ease: 'sine.inOut' }, i * 0.2); }) },
    // unsteady, then settled
    doubt: { type: 'words', play: (s, d) => [...go(s.words, { opacity: 0 }, { d: 0.3, each: 0.07, ease: 'none', delay: d }), ...go(s.words, (i) => ({ transform: `translateY(${i % 2 ? 9 : -7}px) rotate(${i % 2 ? 7 : -6}deg)` }), { d: 1.2, each: 0.07, ease: 'elastic.out(1, .45)', delay: d })] },
    // one word leads to the next
    reason: { type: 'words', play: (s, d) => go(s.words, { opacity: 0.12, transform: 'translateX(-14px)' }, { d: 0.45, each: 0.13, ease: 'power2.out', delay: d }) },
    // pushed apart from the middle
    part: { type: 'words,chars', play: (s, d) => go(s.chars, (i, n) => ({ transform: `translateX(${((n - 1) / 2 - i) * 13}px)`, opacity: 0 }), { d: 0.85, ease: 'expo.out', delay: d }) },
    // lines slide in from alternate sides
    weave: { type: 'lines', mask: 'lines', play: (s, d) => go(s.lines, (i) => ({ transform: `translateX(${i % 2 ? 104 : -104}%)` }), { d: 1.05, each: 0.08, ease: 'power4.out', delay: d }) },
    // paragraphs: line by line, quietly
    lines: { type: 'lines', mask: 'lines', play: (s, d) => go(s.lines, { transform: 'translateY(105%)' }, { d: 0.8, each: 0.08, delay: d }) },
    drift: { type: 'words', play: (s, d) => go(s.words, { opacity: 0, transform: 'translateY(8px)' }, { d: 0.5, each: 0.022, ease: 'power2.out', delay: d }) },
    ink: { type: 'words', play: (s, d) => go(s.words, fine ? { opacity: 0, filter: 'blur(5px)' } : { opacity: 0 }, { d: 0.55, each: 0.02, ease: 'none', delay: d }) },
  };
  if (G) {
    /* One quiet watcher instead of a scroll trigger per element: fn runs once, when el comes past the given line of the screen.
       skip is true when the page is flying past on a menu jump: the finished state is enough then. */
    const eyes = {}, jobs = new WeakMap();
    const when = (el, fn, at = 88, right = 90) => {
      const key = `${at},${right}`, io = eyes[key] ??= new IntersectionObserver((es) => es.forEach((e) => {
        if (!e.isIntersecting) return;
        io.unobserve(e.target); const all = jobs.get(e.target), mine = all.filter((x) => x.key === key); jobs.set(e.target, all.filter((x) => x.key !== key));
        const skip = navLock && Math.abs(lenis?.velocity || 0) > 70; mine.forEach((x) => x.fn(skip));
      }), { rootMargin: `0px -${100 - right}% -${100 - at}% 0px` });
      jobs.set(el, [...(jobs.get(el) || []), { key, fn }]);
      live ? io.observe(el) : onLive.push(() => io.observe(el));
    };
    const reveal = (el, tl, at) => { tl.pause(); when(el, (skip) => (skip ? tl.progress(1) : tl.play()), at); return tl; };
    // The same for things that simply arrive: out of sight until their moment, then handed to the browser
    const appear = (el, targets, start, opts, at) => { const all = [targets].flat(); all.forEach((t) => { t.style.opacity = 0; }); when(el, (skip) => { all.forEach((t) => { t.style.opacity = ''; }); if (!skip) go(all, start, opts); }, at); };

    /* Text is cut into words and letters shortly before it is needed, a few milliseconds per frame, and put back together afterwards */
    const queue = []; let pumping = false;
    const pump = () => { const t = performance.now(); while (queue.length && performance.now() - t < 4) queue.shift()(); pumping = queue.length > 0; if (pumping) requestAnimationFrame(pump); };
    const early = new Map(), nearIO = new IntersectionObserver((es) => es.forEach((e) => { if (!e.isIntersecting || (navLock && Math.abs(lenis?.velocity || 0) > 70)) return; nearIO.unobserve(e.target); queue.push(...early.get(e.target)); early.delete(e.target); if (!pumping) { pumping = true; requestAnimationFrame(pump); } }), { rootMargin: '55% 0px' });
    const spoken = new WeakSet();
    say = (el, style, { at = 88, scope = el } = {}, delay = 0) => {
      if (!el || !window.SplitText || spoken.has(el)) return; spoken.add(el);
      const { type, mask, run, play } = TEXT[style], solo = /chars/.test(type); let split = null, tl = null, going = false, over = false;
      const done = () => { if (over) return; over = true; el.classList.remove('typing-on'); split.revert(); };
      const start = (self) => { el.style.opacity = ''; const all = play(self, delay, el); Promise.all(all.map((a) => a.finished)).then(done, () => {}); };
      const build = () => {
        if (split || over) return;
        el.style.opacity = 0; // unseen until its moment
        split = SplitText.create(el, {
          type, mask, wordsClass: 'tw', charsClass: 'tc', linesClass: 'tn', aria: solo && /^H\d$/.test(el.tagName) ? 'auto' : 'none', autoSplit: /lines/.test(type),
          onSplit: (self) => { if (play) { if (going) start(self); return; } const inner = gsap.timeline(); tl = gsap.timeline({ paused: !going, onStart: () => { el.style.opacity = ''; }, onComplete: done }); run(inner, self, el); tl.add(inner, delay); return tl; },
        });
      };
      early.set(scope, [...(early.get(scope) || []), build]); live ? nearIO.observe(scope) : onLive.push(() => nearIO.observe(scope));
      when(el, (skip) => { if (skip) { if (split) { el.style.opacity = ''; done(); } over = true; return; } const had = !!split; going = true; if (!had) { build(); el.style.opacity = ''; } else if (play) start(split); else { el.style.opacity = ''; tl.play(); } }, at);
    };
    const SAY = {
      '#exp-title': 'ship', '#research-title': 'print', '#cert-title': 'stamp', '#contact-title': 'flicker',
      '.tk-title': 'widen', '.tk-lang h4': 'type', '.tk-ai h4': 'signal', '.tk-back h4': 'request', '.tk-front h4': 'part', '.tk-db h4': 'stack', '.tk-ops h4': 'pass',
      '.principles li:nth-child(1) h3': 'focus', '.principles li:nth-child(2) h3': 'bars', '.principles li:nth-child(3) h3': 'lock',
      '.proj-card:nth-child(1) .pc-name': 'flip', '.proj-card:nth-child(2) .pc-name': 'scan',
      '.tl-item:nth-child(1) h4': 'request', '.tl-item:nth-child(2) h4': 'type', 
      '.paper:nth-child(1) h3': 'weave', '.paper:nth-child(2) h3': 'focus',
      '.big-sub': 'lines', '.tk-sub, .tk-desc': 'drift', '.pc-line': 'ink', '.tl-sum, .edu article > p': 'drift', '.paper-main > p:not(.paper-authors)': 'lines', '.paper-authors': 'ink', '.principles p': 'lines',
    };
    Object.entries(SAY).forEach(([q, style]) => $$(q).forEach((el) => say(el, style, { at: el.matches('.big-title, .contact-title') ? 85 : 88 }, el.matches('p, .pc-line') ? 0.18 : 0.08)));

    /* Section labels come out from behind the start of their line, and the line draws away from them */
    $$('.sec-head').forEach((h) => { const t = $('.sec-title', h), l = $('.sec-line', h);
      appear(h, t, { transform: 'translateX(26px)', clipPath: 'inset(0 0 0 100%)' }, { d: 0.7, to: { clipPath: 'inset(0)' } }); appear(h, l, { transform: 'scaleX(0)' }, { d: 1.2, ease: 'expo.inOut', delay: 0.1, origin: '0 50%' }); });
    /* Dates tick across; big years and degree tags open like the headings */
    $$('.tl-top time, .edu-top time').forEach((t) => appear(t, t, { clipPath: 'inset(0 100% 0 0)' }, { d: 0.8, ease: 'steps(9)', to: { clipPath: 'inset(0)' } }));
    $$('.paper-year').forEach((t) => reveal(t, gsap.from(t, { fontStretch: '62%', opacity: 0, duration: 1.1, ease: 'expo.out', clearProps: 'fontStretch,opacity' })));
    /* Degrees: the capitals of the full title travel up and become its short name */
    $$('.edu article').forEach((a) => {
      const tag = $('.edu-tag', a), h4 = $('h4', a), name = tag.textContent.trim(), node = h4.firstChild;
      tag.replaceChildren(...[...name].map((ch) => Object.assign(document.createElement('span'), { textContent: ch })));
      gsap.set(tag.children, { opacity: 0 });
      when(a, () => {
        let from = 0; const range = document.createRange(), size = parseFloat(getComputedStyle(h4).fontSize) / parseFloat(getComputedStyle(tag).fontSize);
        const tl = gsap.timeline({ onComplete: () => { tag.textContent = name; } });
        [...tag.children].forEach((ch, i) => {
          const at = node.data.indexOf(name[i], from); from = at + 1; range.setStart(node, at); range.setEnd(node, at + 1);
          const f = range.getBoundingClientRect(), t = ch.getBoundingClientRect();
          tl.fromTo(ch, { x: f.left + f.width / 2 - t.left - t.width / 2, y: f.top + f.height / 2 - t.top - t.height / 2, scale: size, opacity: 1, color: '#0e0e0e' }, { x: 0, y: 0, scale: 1, color: getComputedStyle(tag).color, duration: 1, ease: 'expo.inOut' }, 0.25 + i * 0.12);
        });
      }, 70);
    });
    /* Footer: the full name folds up into the initials that sign the page */
    { const mark = $('.foot-brand .logo'), full = document.createElement('span'); full.className = 'fold'; full.setAttribute('aria-hidden', 'true');
      full.append(...[...'Santhosh Kumar'].map((ch) => Object.assign(document.createElement('span'), { textContent: ch, className: ch === ' ' ? 'gap' : '' })));
      const L = [...full.children], K = L[9], rest = L.filter((x) => x !== L[0] && x !== K);
      mark.append(full); mark.classList.add('folding');
      when($('.footer'), () => gsap.timeline({ onComplete: () => { full.remove(); mark.classList.remove('folding'); } })
        .from(L, { yPercent: 110, opacity: 0, duration: 0.6, stagger: 0.025, ease: 'power3.out' })
        .to(rest, { opacity: 0, duration: 0.35, stagger: { each: 0.03, from: 'end' }, ease: 'power2.in' }, '+=0.45')
        .to(K, { x: () => L[0].offsetLeft + L[0].offsetWidth - K.offsetLeft, duration: 0.9, ease: 'expo.inOut' }, '<0.15')
        .fromTo(mark, { '--dot': 0 }, { '--dot': 1, duration: 0.4, ease: 'back.out(4)' }, '-=0.12'), 70);
    }
    /* Tags run in after one another */
    $$('.tags, .chips').forEach((u) => appear(u, [...u.children], { transform: 'translateX(-18px)', opacity: 0 }, { d: 0.5, each: 0.05 }, 92));
    $$('.pc-stats b, .research-stats dt').forEach((el) => when(el, (skip) => skip || countUp(el), 92));
    /* Footer: columns fill from the top */
    $$('.foot-col').forEach((c, i) => appear(c, [...c.children], { transform: 'translateY(18px)', opacity: 0 }, { d: 0.55, each: 0.05, delay: i * 0.08 }, 92));

    /* Company names wipe in like a signature */
    $$('.company').forEach((el) => appear(el, el, { clipPath: 'inset(-10% 100% -20% 0%)' }, { d: 0.9, delay: 0.35, ease: 'power2.inOut', to: { clipPath: 'inset(-10% -5% -20% 0%)' } }));

    /* Contact intro lights up with the scroll, echoing the About statement */
    if (window.SplitText) $$('.contact-lead').forEach((el) => SplitText.create(el, {
      type: 'words', aria: 'none', autoSplit: true,
      onSplit: (self) => gsap.fromTo(self.words, { opacity: 0.18 }, { opacity: 1, stagger: 0.1, ease: 'none', scrollTrigger: { trigger: el, start: 'top 95%', end: 'top 68%', scrub: 0.4 } }),
    }));

    const mm = gsap.matchMedia();

    /* Generic reveals */
    gsap.utils.toArray('.tk-search, .col-k, .contact-info, .case-bar').forEach((el) => {
      appear(el, el, { transform: 'translateY(36px)', opacity: 0 }, { d: 1 });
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
      reveal(li, gsap.fromTo(li, { '--rule': 0 }, { '--rule': 1, duration: 1.1, ease: 'power3.inOut' }));
      const svg = $('.pr-ic', li);
      if (!window.DrawSVGPlugin) return;
      const tl = gsap.timeline({ paused: true });
      PR[svg.dataset.pr](tl, gsap.utils.selector(svg));
      const play = () => { if (!tl.isActive()) tl.restart(); };
      new IntersectionObserver((es) => { if (live && es.some((e) => e.isIntersecting)) play(); }, { rootMargin: '-12% 0px -22% 0px' }).observe(li);
      if (fine) li.addEventListener('mouseenter', play);
    });

    /* Toolkit chips pop in per tile */
    $$('.tk-tile').forEach((tile) => {
      appear(tile, $$('.tk-list li', tile), { transform: 'translateY(16px) scale(.92)', opacity: 0 }, { d: 0.5, each: 0.04, ease: 'back.out(1.8)' }, 80);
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
    /* Certifications: four equal panels as the section arrives; the first opens as it lands, then the scroll opens the rest */
    { const at = { in: 0, p: 0 }, go = () => { if (root.classList.contains('doors-held')) doors.read(at.p, at.in); };
      ScrollTrigger.addEventListener('refreshInit', holdDoors); ScrollTrigger.addEventListener('refresh', go);
      gsap.to(at, { in: 1, ease: 'sine.inOut', onUpdate: go, scrollTrigger: { trigger: certRun, start: 'top 55%', end: 'top 4%', scrub: 0.4 } });
      gsap.to(at, { p: 1, ease: 'none', onUpdate: go, scrollTrigger: { trigger: certRun, start: 'top top', end: 'bottom bottom', scrub: 0.4 } });
    }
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
      const fit = (e) => { if (e?.type === 'resize' && W === cv.clientWidth && Hh === cv.clientHeight) return; W = cv.clientWidth; Hh = cv.clientHeight; const dpr = Math.min(devicePixelRatio || 1, 1.5); cv.width = Math.round(W * dpr); cv.height = Math.round(Hh * dpr); px = Math.min(W * 0.15, Hh * 0.34); aim(); draw(); };
      const draw = () => { if (!W || !eye) return; const dpr = cv.width / W, p = s.p, full = Math.max(W, Hh) / 2 / (eye.r * px) * 1.15, k = Math.pow(full, Math.pow(p, 1.35)), m = Math.min(1, p * 1.5), e = m * m * (3 - 2 * m);
        x.setTransform(dpr, 0, 0, dpr, 0, 0); x.fillStyle = p >= 0.999 ? INK : PAPER; x.fillRect(0, 0, W, Hh); if (run.classList.contains('full') !== p > 0.9) { run.classList.toggle('full', p > 0.9); place(); } if (p >= 0.999) return;
        const ex = eye.x * px, ey = eye.y * px, cx = W / 2 + ex * (1 - e), cy = Hh / 2 + px * 0.35 + ey * (1 - e) - px * 0.35 * e; // where the eye point is on screen
        x.translate(cx, cy); x.scale(k, k); x.translate(-ex, -ey); x.fillStyle = INK; font(x, px); x.fillText(WORD, 0, 0); };
      document.fonts?.load(`850 40px Archivo`, WORD).then(fit, fit); fit(); addEventListener('resize', fit);
      gsap.to(s, { p: 1, ease: 'none', onUpdate: draw, scrollTrigger: { trigger: run, start: 'top top', end: 'bottom bottom', scrub: 0.3 } });
    }
    $$('.paper-metrics [data-num]').forEach((el) => when(el, (skip) => skip || countUp(el), 90));

    /* Case studies: pinned horizontal chapters on desktop, stacked on mobile */
    // Sideways chapters only on wide, landscape screens; tall tablets and phones get stacked cards.
    mm.add({ desk: '(min-width: 961px) and (min-aspect-ratio: 1/1)', mob: '(max-width: 960px), (max-aspect-ratio: 1/1)' }, (ctx) => {
      const { desk } = ctx.conditions;
      if (desk) root.classList.add('pin'); const decks = [];

      const HOW = { civicfix: ['part', 'doubt', 'focus', 'rise'], 'medical-claim-ai': ['widen', 'untangle', 'reason', 'scan'] };
      const told = (p, scope, only) => $$('.case-name, .panel-big, .case-line', p).forEach((el) => {
        if (only && el !== only) return;
        const c = el.closest('.case'), k = $$('.case-name, .panel-big', c).indexOf(el);
        say(el, k < 0 ? 'lines' : HOW[c.id][k], { scope }, 0.05);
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
            told(p, c); // the whole row is prepared as the case comes near
            if (kids.length) appear(p, kids, { transform: 'translateY(30px)', opacity: 0 }, { d: 0.8, each: 0.06 });
          });
          if (svg) { const tl = drawDiagram(svg, { paused: true }); when(svg.closest('.panel'), () => tl.play(), 80, 75); }
          results.forEach((b) => when(b, () => countUp(b), 90, 85));
        } else {
          $$('.case-name, .panel-big, .case-line', c).forEach((el) => told(el.parentElement, el, el));
          // Phones: the cards are a deck. Each one holds still while the next slides over it and it sinks back a little; the browser does the holding, so it stays smooth
          const deck = panels.slice(1), tall = Math.max(...deck.map((p) => p.offsetHeight));
          if (tall < innerHeight - 92) {
            track.classList.add('deck'); decks.push(track);
            deck.slice(0, -1).forEach((p, i) => gsap.to(p, { scale: 0.93, ease: 'none', scrollTrigger: { trigger: deck[i + 1], start: 'top 85%', end: () => `top ${76 + (i + 1) * 6}px`, scrub: true, invalidateOnRefresh: true } }));
          } else deck.forEach((p) => appear(p, p, { transform: 'translateY(40px)', opacity: 0 }, { d: 0.9 }));
          $$('.panel-k, .case-meta > div, .case-links', panels[0]).forEach((el) => appear(el, el, { transform: 'translateY(26px)', opacity: 0 }, { d: 0.8 }));
          if (svg) { const tl = drawDiagram(svg, { paused: true }); when(svg, () => tl.play(), 80); }
          results.forEach((b) => when(b, () => countUp(b), 90));
        }
      });
      return () => { root.classList.remove('pin'); decks.splice(0).forEach((t) => t.classList.remove('deck')); };
    });

    /* Experience rail draws with scroll; education bars fill on enter */
    $$('[data-rail]').forEach((tl) => {
      gsap.fromTo(tl, { '--rail': 0 }, { '--rail': 1, ease: 'none', scrollTrigger: { trigger: tl, start: 'top 75%', end: 'bottom 60%', scrub: 0.6 } });
    });
    $$('.edu-bar').forEach((b) => reveal(b, gsap.fromTo(b, { '--fill': 0 }, { '--fill': 1, duration: 1.4, ease: 'power3.inOut' }), 90));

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
    appear(cf, $$('.topics legend, .topics label', cf), { transform: 'translateY(16px)', opacity: 0 }, { d: 0.6, each: 0.06 });
    $$(':scope > label:not(.hp)', cf).forEach((l) => {
      const field = $('input, textarea', l);
      reveal(l, gsap.timeline()
        .from($('span', l), { y: 14, opacity: 0, duration: 0.6, ease: 'power3.out' }, 0.1)
        .fromTo(field, { '--line-in': 0 }, { '--line-in': 1, duration: 1, ease: 'power3.inOut' }, 0.1)
        .from(field, { opacity: 0, duration: 0.5, clearProps: 'opacity' }, 0.45), 90);
    });
    appear($('#contact-form .form-row'), $('#contact-form .form-row'), { transform: 'translateY(18px)', opacity: 0 }, { d: 0.7 }, 96);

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
    // Behind the loader finish() measures; only something that arrives later needs another look
    addEventListener('load', () => { if (measured) ScrollTrigger.refresh(); }); document.fonts?.ready.then(() => { if (measured) ScrollTrigger.refresh(); });
  } else {
    /* No-GSAP / reduced-motion fallback: everything visible, simple reveals */
    if (!reduce) {
      const els = $$('.sec-head, .big-title, .panel, .job, .edu article, .paper, .contact-grid > *');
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
  const showAsk = (y = scrollY) => {
    askBtn.classList.toggle('show', y > innerHeight * 0.5 || !ask.hidden);
    // tuck away while scrolling down so it never covers what's being read; return on scroll up or pause
    if (ask.hidden && y > askY + 4) askBtn.classList.add('tuck');
    else if (y < askY - 4) askBtn.classList.remove('tuck');
    askY = y;
    clearTimeout(askIdle); askIdle = setTimeout(() => askBtn.classList.remove('tuck'), 1200);
  };
  onAsk = showAsk; showAsk();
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
