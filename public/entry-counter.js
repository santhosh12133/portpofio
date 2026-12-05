/* Decorative entry counter; never gates content, scrolling or network requests. */
(() => {
  'use strict';
  if (document.hidden || new URLSearchParams(location.search).has('shot') ||
      matchMedia('(prefers-reduced-motion: reduce)').matches) return;

  const panel = document.getElementById('entry-counter');
  const count = document.getElementById('entry-count');
  if (!panel || !count) return;

  const duration = 650;
  let start;
  let frame;
  let last = 1;
  const hide = () => {
    panel.hidden = true;
    if (frame !== undefined) cancelAnimationFrame(frame);
  };
  count.textContent = '1';
  panel.hidden = false;

  const tick = (now) => {
    if (start === undefined) start = now;
    const progress = Math.min(1, (now - start) / duration);
    const next = Math.min(100, 1 + Math.floor(progress * 99));
    if (next !== last) {
      count.textContent = String(next);
      last = next;
    }
    if (progress < 1) frame = requestAnimationFrame(tick);
    else {
      panel.classList.add('entry-complete');
      setTimeout(hide, 240);
    }
  };
  frame = requestAnimationFrame(tick);
  setTimeout(hide, 1500); // fail-safe for throttled frames
})();
