/* The needle: the cursor of every menu. A thread runs down the margin of the sheet in running stitches, as far as whatever you are on, and the
   needle at its end points to it. Move to something else and it sews on, or unpicks its way back. It draws only while it is moving, takes no
   presses, and holds still for anyone who asked for less motion. Produced by Jack Orville Rose Jr */
(() => {
  'use strict';
  const ui = document.getElementById('ui'), box = document.getElementById('box'), NS = 'http://www.w3.org/2000/svg', calm = matchMedia('(prefers-reduced-motion:reduce)');
  const svg = document.createElementNS(NS, 'svg'); svg.id = 'ndl'; svg.setAttribute('aria-hidden', 'true'); svg.innerHTML = '<path class="sewn"/><path class="loop"/><path class="steel"/>'; box.append(svg);
  const [sewn, loop, steel] = svg.children; let sheet = null, at = null, y = 0, from = 0, to = 0, t0 = 0, run = 0;
  const place = () => {
    const b = box.getBoundingClientRect(), s = sheet.getBoundingClientRect(), r = at.getBoundingClientRect(), l = s.left - b.left;
    return { x: l, top: s.top - b.top, tip: l + Math.max(24, parseFloat(getComputedStyle(sheet).paddingLeft) - 13), y: Math.min(s.bottom - b.top - 12, Math.max(s.top - b.top + 26, r.top - b.top + Math.min(r.height / 2, 34))) };
  };
  const draw = p => {
    const m = p.x + 11, e = p.x + 7, q = y, end = Math.max(p.top, q - 17);
    sewn.setAttribute('d', `M${m} ${p.top}V${end}`); loop.setAttribute('d', `M${m} ${end}C${m} ${q - 6} ${p.x + 1} ${q - 7} ${p.x + 2} ${q - 1}S${p.x + 6} ${q + 3} ${e + 3} ${q}`);
    steel.setAttribute('d', `M${e} ${q - 2.3}Q${e - 3} ${q} ${e} ${q + 2.3}L${p.tip - 9} ${q + 1.7}L${p.tip} ${q}L${p.tip - 9} ${q - 1.7}Z`);
  };
  const step = now => { if (!sheet || !at?.isConnected) { run = 0; return; } const k = Math.min(1, (now - t0) / 130), p = place(); to = p.y; y = from + (to - from) * (1 - (1 - k) ** 3); draw(p); run = k < 1 ? requestAnimationFrame(step) : 0; };
  const off = () => { sheet = at = null; svg.classList.remove('on'); if (run) cancelAnimationFrame(run); run = 0; };
  const go = el => {
    const s = el.closest('.home,.solo,.panel,.mid'); if (!s) return off(); const fresh = !sheet; sheet = s; at = el; svg.classList.add('on'); const p = place();
    if (fresh || calm.matches) { y = to = p.y; draw(p); return; } if (Math.abs(p.y - y) < .5) { y = p.y; draw(p); return; } from = y; t0 = performance.now(); if (!run) run = requestAnimationFrame(step);
  };
  ui.addEventListener('focusin', e => go(e.target)); ui.addEventListener('scroll', () => { if (at?.isConnected && !run) { const p = place(); y = p.y; draw(p); } }, true);
  addEventListener('resize', () => requestAnimationFrame(() => { if (at?.isConnected) { const p = place(); y = p.y; draw(p); } }));
  new MutationObserver(() => { if (at && !at.isConnected) { const a = document.activeElement; if (a && ui.contains(a) && a !== at) go(a); else if (!ui.firstChild || !ui.querySelector('.home,.solo,.panel,.mid')) off(); } }).observe(ui, { childList: true });
})();
