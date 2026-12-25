/* Case studies: pick a photo or a claim and watch how far it gets. The outcomes are written in the page; this only plays them */
(() => {
  const still = matchMedia('(prefers-reduced-motion: reduce)').matches; document.documentElement.classList.add('js');
  document.querySelectorAll('.flow').forEach((flow) => {
    const picks = [...flow.querySelectorAll('.picks button')], steps = [...flow.querySelectorAll('.track li')], token = flow.querySelector('.token'), out = flow.querySelector('.out'), n = steps.length; let run = 0;
    const put = (x) => token.style.setProperty('--x', x), wait = (ms) => new Promise((ok) => setTimeout(ok, ms));
    const play = async (btn) => {
      const me = ++run, stop = +btn.dataset.stop, end = btn.dataset.end, last = Math.min(stop, n);
      picks.forEach((b) => b.setAttribute('aria-pressed', b === btn)); flow.classList.remove('end-ok', 'end-no', 'end-look'); steps.forEach((s) => s.classList.remove('ok', 'no', 'look')); out.classList.remove('on');
      const pace = still ? 0 : 470;
      if (!still) { token.style.transition = 'none'; put(100 / n / 8); void token.offsetWidth; token.style.transition = ''; flow.classList.add('live'); await wait(180); if (me !== run) return; } else flow.classList.add('live');
      for (let i = 0; i < last; i++) { put((i + 0.5) * 100 / n); if (pace) await wait(pace); if (me !== run) return; steps[i].classList.add(i + 1 === stop ? end : 'ok'); }
      if (stop > n) { put(100 - 100 / n / 7); if (pace) await wait(pace); if (me !== run) return; }
      flow.classList.add(`end-${end}`); out.replaceChildren(...[...btn.nextElementSibling.childNodes].map((c) => c.cloneNode(true))); const s = out.querySelector('strong'); s.textContent = s.textContent.replace(/\.$/, ''); out.classList.add('on');
    };
    picks.forEach((b) => { b.setAttribute('aria-pressed', 'false'); b.addEventListener('click', () => play(b)); });
    // the first one plays by itself when the reader gets there
    if ('IntersectionObserver' in window) { const io = new IntersectionObserver(([e]) => { if (e.isIntersecting) { io.disconnect(); if (!run) play(picks[0]); } }, { threshold: 0.6 }); io.observe(flow.querySelector('.track')); } else play(picks[0]);
  });
})();
