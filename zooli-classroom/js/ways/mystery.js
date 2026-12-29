/* Mysteries. The child is the detective: something is hidden, clues open one at a time, and they may guess whenever they like.
   Pieces: lens (search a place with a magnifying glass), trail (follow the footprints), mystery (clue cards and suspects). */
import { shuffle, scene, roam, gap, upright, sweep } from './common.js';
import { draggable } from '../moves.js';
import { picture } from '../stage.js';
import { sfx } from '../audio.js';

const art = a => a[0] === '<' ? a : picture(a);
export const GLASS = '<svg viewBox="0 0 120 120"><path d="M76 76L108 108" stroke="#8a4f1f" stroke-width="16" stroke-linecap="round"/><path d="M80 80L106 106" stroke="#e09a4c" stroke-width="8" stroke-linecap="round"/><circle cx="50" cy="50" r="38" fill="#d8f4ff40" stroke="#ffc12e" stroke-width="9"/><circle cx="50" cy="50" r="42.500" fill="none" stroke="#b9780f" stroke-width="1.500"/><path d="M26 44Q30 28 46 26" stroke="#fff" stroke-width="6" stroke-linecap="round" fill="none"/></svg>';
/* 1 · dark shapes hide in a place. Under the magnifying glass their real colours show. things: [{ art, id, at, w }] */
export const lens = (place, things) => async s => {
  scene(s, place); const deep = things.map(t => s.put(t.art, { at: t.at, w: t.w, z: 2, button: true, label: 'A shadow', cls: 'dark', idle: t.idle, from: 'fade' })), g = s.put(GLASS, { at: [50, 60, 50, 62], w: upright() ? 34 : 38, z: 9, label: 'Magnifying glass' }); g.removeAttribute('aria-hidden');
  let left = things.length, busy = true; s.ui.caption('Move the glass!'); s.asked = 'open';
  const see = async () => {
    for (const [i, e] of deep.entries()) {
      const d = gap(g, e); if (!e.found) e.style.setProperty('--see', Math.max(0, Math.min(1, 1.500 - d * 2.600)).toFixed(2)); if (busy || e.found || d > .3) continue;
      busy = true; e.found = true; e.classList.remove('dark'); e.onclick = null; s.right(e, true); sfx.magic(); await s.say('f_' + things[i].id); await s.say('g_' + things[i].id); busy = false; left--; if (!left) { s.help(null); done(); } else s.ask('more'); see();
    }
  };
  let done; const all = new Promise(r => done = r); roam(s, g, see, deep); s.help(() => { const e = !busy && deep.find(d => !d.found); return e && [g, e]; }); setTimeout(() => { busy = false; }, 1500);
  await all; s.ui.caption(''); await s.say('clever'); await s.praise();
};

/* 2 · clue cards. The magnifying glass opens them; the answer is carried to the hiding place. o: { place, hide (what covers the secret), secret, clues: [{ icon, open(s, card), id }], suspects: [{ art, id, ok }], ask, more } */
export const mystery = o => async s => {
  scene(s, o.place, { at: o.at }); const tall = upright(), box = s.put(o.hide, { at: [50, 40, 50, 33], w: tall ? 50 : 46, z: 4, label: 'A secret' }), n = o.clues.length; await s.wait(500); s.act(box, 'no', 500); sfx.boing(); await s.say(o.intro);
  const cards = o.clues.map((c, i) => ({ c, el: s.put(`<span class="clue"><i>${GLASS}</i><b>${art(c.icon)}</b></span>`, { at: tall ? [50, 50, 20 + i * 30, 61] : [13, 27 + i * 25, 50, 50], w: tall ? 24 : 20, z: 6, delay: i * 180, button: true, label: `Clue ${i + 1}` }) }));
  const line = shuffle(o.suspects).map((q, i, a) => ({ ...q, el: s.put(`<span class="mug">${art(q.art)}</span>`, { at: [50 + (i - (a.length - 1) / 2) * 20 + 3, 82, 50 + (i - (a.length - 1) / 2) * (a.length > 3 ? 23.500 : 30), 87], w: 25, z: 6, delay: 600 + i * 140, button: true, label: q.id }) })), good = line.find(q => q.ok);
  const glass = s.put(GLASS, { at: [84, 40, 50, 74], w: tall ? 26 : 30, z: 9, button: true, label: 'Magnifying glass', delay: 900 }); let busy = false, over; const fin = new Promise(r => over = r); s.ask('clue');
  s.help(() => { const c = cards.find(k => !k.on); return busy ? null : c ? [glass, c.el] : [good.el, box]; });
  const open = async c => { if (busy) return; busy = true; const again = c.on; c.on = true; c.el.classList.add('open'); sfx.flip(); if (!again) s.sparkle(c.el, { n: 10 }); await c.c.open(s, box, c.el); busy = false; if (!again) { s.asked = 'guess'; s.ui.caption(cards.every(k => k.on) ? 'Who is it?' : 'Open a clue, or guess!'); if (o.what) s.ui.caption(cards.every(k => k.on) ? 'What is it?' : 'Open a clue, or guess!'); await s.say(cards.every(k => k.on) ? 'now' : cards.filter(k => k.on).length === 1 ? 'guess' : 'more1'); } };
  roam(s, glass, () => { const c = !busy && cards.find(k => !k.on && gap(glass, k.el) < .55); if (c) open(c); }, cards.map(c => c.el)); for (const c of cards) c.el.addEventListener('click', () => c.on && open(c));
  const guess = async q => {
    busy = true;
    if (q.ok) { s.leave(glass); s.help(null); s.ui.caption(''); line.forEach(k => k !== q && k.el.classList.add('dim')); sfx.good(); s.act(q.el, 'cheer', 700); await s.wait(500); return over(); }
    s.wrong(q.el); await s.say('w_' + q.id); const next = cards.find(k => !k.on); if (next) { s.asked = 'try'; await s.say('try'); s.act(next.el, 'jump'); } else { good.el.classList.add('glow'); await s.say('again'); } busy = false;
  };
  for (const q of line) draggable(s, q.el, () => [box], () => { if (busy) return false; guess(q); if (q.ok) s.glideTo(q.el, box, 300, 0, .1); return !!q.ok; });
  await fin; await s.say('solved'); s.act(box, 'jump', 500); await s.wait(400); sfx.whoosh(); s.leave(box); const e = s.put(o.secret || good.art, { at: [50, 42, 50, 34], w: tall ? 52 : 48, z: 7, idle: 'bob' }); s.right(e, true); o.cry && await o.cry(s, e); await s.say('is_' + good.id); await s.say('about_' + good.id); await s.wait(200);
};

/* 3 · footprints lead to a hiding place. Each tap steps on; then: whose feet are these? o: { place, print, stops, hide, suspects: [{ art, id, print, ok }] } */
export const trail = o => async s => {
  scene(s, o.place, { at: o.at }); const tall = upright(), P = tall ? [[16, 88], [34, 82], [22, 71], [42, 66], [60, 60], [68, 50]] : [[8, 85], [19, 77], [30, 86], [41, 77], [52, 86], [64, 78]], bush = s.put(o.hide, { at: [87, 50, 78, 32], w: tall ? 44 : 40, z: 4, label: 'A bush' }); s.asked = 'track'; s.ui.caption('Follow the footprints!'); const h = s.say('track');
  const ps = P.map(([x, y], i) => { const e = s.put(o.print, { at: [x, y, x, y], w: tall ? 14 : 14, z: 5, delay: i * 130, from: 'fade', button: true, label: 'Footprint', cls: 'print' }); e.style.rotate = (tall ? 40 : 62) + (i % 2 ? 12 : -12) + 'deg'; return e; }); let at = 0; await Promise.race([h, s.wait(2500)]);
  await sweep(s, ps, (e, n) => { at = n; e.classList.add('stepped'); sfx.count(n - 1); sfx.thud(); s.sparkle(e, { n: 10 }); }, { ordered: true }); s.act(bush, 'no', 500); bush.classList.add('rustle'); sfx.rain(); await s.say('whose');
  /* compare the print with everybody's feet */
  ps.forEach(e => s.leave(e)); const big = s.put(`<span class="clue open flat"><b>${o.print}</b></span>`, { at: [18, 45, 28, 33], w: tall ? 32 : 34, z: 5 }), line = shuffle(o.suspects).map((q, i) => ({ ...q, el: s.put(`<span class="mug">${art(q.art)}<i>${q.print}</i></span>`, { at: [26 + i * 24, 83, 20 + i * 30, 76], w: 26, z: 6, h: 32, delay: i * 150, button: true, label: q.id }) })), good = line.find(q => q.ok); s.ask('feet'); let busy = false; s.help(() => !busy && [good.el, big]);
  await new Promise(go => line.forEach(q => { const check = async () => { busy = true; if (q.ok) { s.help(null); s.ui.caption(''); line.forEach(k => k !== q && k.el.classList.add('dim')); sfx.good(); s.act(q.el, 'cheer'); return go(); } s.wrong(q.el); await s.say('p_' + q.id); s.act(big, 'grow'); if (s.tries > 1) good.el.classList.add('glow'); await s.say('match'); busy = false; }; draggable(s, q.el, () => [big], () => { if (busy) return false; check(); return !!q.ok; }); }));
  await s.say('solved'); bush.classList.remove('rustle'); const e = s.put(good.art, { at: [86, 50, 76, 32], w: 22, z: 3 }); e.style.setProperty('--w', 40); s.glide(e, [54, 42, 50, 50], 900); sfx.boing(); await s.wait(900); s.right(e, true); await s.say('is_' + good.id); await s.say('about_' + good.id);
};
