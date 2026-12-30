/* The box everything happens in. Unless "Full page" is chosen in Options, the whole game (title, menus, loading and play) sits
   in the middle of the page on half of it. The picture inside is still drawn with the pixels it had when the box was a third of the page (Box.draw),
   so the bigger box costs nothing. (Plush Bedlam takes a quarter: data-part.) A phone is too small to press buttons that
   size, so there the menus keep the full screen and only the skating shrinks. Loaded first, so nothing jumps.
   Produced by Jack Orville Rose Jr */
(() => {
  'use strict';
  const KEY = 'seam-view', PART = +(document.currentScript?.dataset.part || 2), K = Math.sqrt(1 / PART), root = document.documentElement; let third = true, playing = false;
  try { third = localStorage.getItem(KEY) !== 'full'; } catch (e) { }
  const B = window.Box = {
    on: false, k: K, draw: Math.sqrt(1 / 3) / K, /* picture height to box height, against a box of a third */ w: innerWidth, h: innerHeight,
    get third() { return third && !document.fullscreenElement; }, get phone() { return Math.min(innerWidth, innerHeight) < 520; },
    fit() { B.on = third && (playing || !B.phone) && !document.fullscreenElement; const k = B.on ? K : 1; B.w = Math.round(innerWidth * k); B.h = Math.round(innerHeight * k); root.classList.toggle('bx3', B.on); return B.on; },
    set(v) { third = !!v; try { localStorage.setItem(KEY, third ? 'third' : 'full'); } catch (e) { } B.fit(); dispatchEvent(new Event('resize')); },
    play(v) { v = !!v; if (v !== playing) { playing = v; const o = B.on; if (B.fit() !== o) dispatchEvent(new Event('resize')); } return B.on; }
  };
  addEventListener('resize', B.fit); B.fit(); document.addEventListener('fullscreenchange', () => { B.fit(); dispatchEvent(new Event('resize')); });   // full screen is the whole screen
  // a page the browser keeps for its Back button would keep its hold on the graphics chip too, beside the next game's. Let go when leaving, and start fresh on the way back
  addEventListener('pagehide', e => { if (!e.persisted) return; B.left = true; const g = document.getElementById('c')?.getContext('webgl2'); g?.getExtension('WEBGL_lose_context')?.loseContext(); });
  addEventListener('pageshow', e => { if (e.persisted && B.left) location.reload(); });
})();
