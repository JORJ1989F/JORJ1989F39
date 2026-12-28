/* What joins Seamrippers 1B to the other nine games: the way back to the title, the pause menu, controllers,
   and instructions that fit what is in your hands. The game itself is in index.html.
   Produced by Jack Orville Rose Jr */
(() => {
  'use strict';
  const $ = i => document.getElementById(i), kit = document.querySelector('script[data-game]'), touch = matchMedia('(pointer:coarse)').matches;
  let pad = false, lastHow = '';   // pad: a controller was used last
  const hand = () => pad ? 1 : touch ? 2 : 0;   // keyboard, controller, fingers
  const HINT = {
    skate: ['Arrows steer, Space to ollie, then J flip, K grab, L grind', 'Stick steers, A to ollie, then X flip, B grab, Y grind', 'Left and Right steer. Ollie first, then Flip, Grab or Grind'],
    demo: ['Every move. Press any trick key to take over', 'Every move. Press A to take over', 'Every move. Tap Play to take over']
  };
  const WORD = [null, { Space: 'A', J: 'X', K: 'B', L: 'Y' }, { Space: 'Ollie', J: 'Flip', K: 'Grab', L: 'Grind' }];
  const me = window.SEAM1B = {
    hint: (mode, other) => mode === 'meet' ? pad ? 'A wave, B dance, X smile, Y wiggle nose' : other ? 'Drag to look all the way round' : 'Drag to turn her around' : HINT[mode][hand()],
    how(t) { lastHow = t; const w = WORD[hand()]; return w ? t === 'Space' ? (pad ? 'Press ' : 'Tap ') + w.Space : t.replace(/\b(Space|J|K|L)\b/g, k => w[k]).replace('Hold the down arrow', pad ? 'Hold the stick down' : 'Hold Just stand there') : t; },
    // the needle sews round the hoop while the game gets ready, then the hoop opens on it, as it does for games 1 to 8
    async step(k, t) { if (!window.Hoop) return; Hoop.progress(k, t); await new Promise(r => setTimeout(r, 0)); },
    open(ready) { if (window.Hoop && !Hoop.off) Hoop.cut('g1b', () => { }, ready); }
  };
  const say = () => { const B = window.BEV; if (!B) return; $('hint').textContent = me.hint(B.mode, B.CAST); if (lastHow) $('how').textContent = me.how(lastHow); };

  // the rider you have now, as a picture on the button that changes it
  const face = () => { try { $('face').style.backgroundPosition = $('grid').children[window.BEV.CI].firstChild.style.backgroundPosition; } catch (e) { /* the cast is still loading */ } };
  new MutationObserver(face).observe($('who'), { childList: true, characterData: true, subtree: true }); setTimeout(face, 0); addEventListener('load', () => setTimeout(face, 1500));

  // back to the ten hoops: the page that opened this one, or the title if nothing did
  $('games').onclick = () => { let to = ''; try { to = sessionStorage.getItem('seam-back') || ''; } catch (e) { } location.href = to || '../seamrippers-beta/index.html' + (/[?&]library/.test(location.search) ? location.search : ''); };

  // Esc and Start open the pause menu, except while the cast is up: there they close it
  const dlg = $('pick'); new MutationObserver(() => { if (!dlg.open) { kit.dataset.esc = '1'; return; } delete kit.dataset.esc; const e = window.BEV && $('grid').children[BEV.CI]; if (e && (pad || touch)) e.focus({ preventScroll: true }); /* and no keyboard slides up on a phone */ }).observe(dlg, { attributes: true, attributeFilter: ['open'] });

  /* Controllers. The pause menu's kit turns the stick and A, B, X and Y into the keys this game knows. The rest is here:
     LB and RB change animal, LT and RT go through Demo, Play and Meet, and View opens the cast. */
  let was = [], again = 0, deaf = 0; const TAB = ['demo', 'skate', 'meet'], FEEL = ['wave', 'dance', 'smile', 'wiggle'];
  addEventListener('keydown', e => { if (e.__gk) { if (performance.now() < deaf) e.stopImmediatePropagation(); } else if (pad) { pad = false; say(); } }, true);
  addEventListener('pointerdown', () => { if (pad) { pad = false; say(); } }, true);
  const loop = t => {
    requestAnimationFrame(loop); const B = window.BEV, p = B && navigator.getGamepads && [...navigator.getGamepads()].find(Boolean); if (!p) return;
    const now = p.buttons.map(b => b.pressed || b.value > .5), hit = i => now[i] && !was[i], ax = i => Math.abs(p.axes[i] || 0) > .5 ? Math.sign(p.axes[i]) : 0, x = (now[15] ? 1 : 0) - (now[14] ? 1 : 0) || ax(0), y = (now[13] ? 1 : 0) - (now[12] ? 1 : 0) || ax(1);
    if (!pad && (x || y || now.some(Boolean))) { pad = true; say(); }
    if (dlg.open) {
      const l = [...$('grid').children].filter(e => !e.hidden), at = l.indexOf(document.activeElement), on = l.findIndex(e => e.getAttribute('aria-current') === 'true'), wide = l.length ? l.filter(e => e.offsetTop === l[0].offsetTop).length : 1;
      if (x || y) { if (t > again) { again = t + (again ? 95 : 330); const e = l[at < 0 ? Math.max(0, on) : Math.max(0, Math.min(l.length - 1, at + x + y * wide))]; if (e) { e.focus({ preventScroll: true }); e.scrollIntoView({ block: 'nearest' }); } } } else again = 0;
      if (hit(0)) { deaf = performance.now() + 400; (l[at] || l[on])?.click(); } else if (hit(3)) { deaf = performance.now() + 400; $('rand').click(); } else if (hit(1) || hit(8) || hit(9)) { deaf = performance.now() + 400; dlg.close(); }
    } else {
      if (hit(4)) $('prev').click(); if (hit(5)) $('next').click(); if (hit(8)) $('castb').click();
      const d = (hit(7) ? 1 : 0) - (hit(6) ? 1 : 0); if (d) $(TAB[(TAB.indexOf(B.mode) + d + 3) % 3]).click();
      if (B.mode === 'meet') for (let i = 0; i < 4; i++) if (hit(i)) document.querySelector(`[data-e=${FEEL[i]}]`).click();
    }
    was = now;
  };
  requestAnimationFrame(loop);
})();
