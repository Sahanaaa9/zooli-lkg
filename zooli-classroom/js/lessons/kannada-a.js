/* Kannada · ಅ
   hear it → dress it in beads → write it → catch it → build ಅರಸ → fill the letter train.
   All lines are recordings made earlier for the main app; only the voice is used, no character appears. */
import { glyph, INK, shuffle } from '../stage.js';
import { dragAll, trace, rub } from '../moves.js';
import { BALLOON } from '../art.js';
import { LINES_KN, PRAISE_KN } from '../lines.js';
import { A_STROKES } from './kannada-strokes.js';

const lines = {
  ...LINES_KN,
  q2900b4f: 'ನಮಸ್ಕಾರ!', q9b59c9d: 'ಈ ಅಕ್ಷರ ನೋಡು!', q4366230: 'ಅ', qb580fa1: 'ಅರಸ', q08ceddd: 'ಅಕ್ಷರದ ಮೇಲೆ ಬಣ್ಣದ ಮಣಿ ಜೋಡಿಸೋಣ!', qebfbafe: 'ನನ್ನ ಜೊತೆ ಬರೆಯೋಣ! ಹಸಿರು ಚುಕ್ಕಿಯಿಂದ ಶುರು!',
  qfe6d9e8: 'ಅ ಎಲ್ಲಿದೆ? ಮುಟ್ಟು!', q32660c0: 'ಅಕ್ಷರ ಜೋಡಿಸಿ ಪದ ಮಾಡೋಣ!', q86e3803: 'ಅಕ್ಷರಗಳನ್ನು ರೈಲಿಗೆ ಹತ್ತಿಸು!', J_13: 'ಚುಕ್ಕು ಬುಕ್ಕು! ಅಕ್ಷರ ರೈಲು ಬಂತು!',
  qfec50c9: 'ರ', q5e997ad: 'ಗ', q98e9dc7: 'ಸ', q770ff7f: 'ದ', qd439d41: 'ಸರ', q59ac547: 'ದಸರ'
};
const SAY = { ಅ: 'q4366230', ರ: 'qfec50c9', ಗ: 'q5e997ad', ಸ: 'q98e9dc7', ದ: 'q770ff7f' };

/* 1 · ring the bell and ಅ comes out */
async function bell(s) {
  const b = s.put('k_bell', { at: [50, 56], w: 44, idle: 'sway', button: true, label: 'ಗಂಟೆ' }); s.help(() => b); b.classList.add('beat');
  await new Promise(go => b.onclick = () => { b.onclick = null; go(); }); s.help(null); b.classList.remove('beat'); s.act(b, 'cheer', 900); s.sfx.win(); await s.say('q2900b4f');
  s.sparkle(b, { n: 60, power: 1.6 }); s.leave(b); const a = s.put(glyph('ಅ', INK.red), { at: [35, 56, 50, 36], w: 62, button: true, label: 'ಅ', tap: () => { s.act(a, 'jump'); s.say(SAY.ಅ); } });
  await s.say('q9b59c9d'); s.act(a, 'grow'); await s.say(SAY.ಅ); await s.wait(250);
  const k = s.put('k_king', { at: [74, 48, 50, 69], w: 40, idle: 'bob', button: true, label: 'ಅರಸ', tap: () => { s.act(k, 'jump'); s.say('qb580fa1'); } }); s.put('<b class="word"><span><i>ಅ</i>ರಸ</span></b>', { at: [74, 82, 50, 90], w: 40, h: 18, delay: 300 });
  await s.say('qb580fa1'); await s.wait(300); s.act(a, 'jump'); await s.say(SAY.ಅ); await s.wait(300);
}
/* 2 */
async function beads(s) {
  await document.fonts.load('800 100px "Baloo Tamma 2"', 'ಅ').catch(() => {}); const C = Object.values(INK), letter = (g, N, fill, edge) => { g.font = `800 ${N * .92}px "Baloo Tamma 2"`; g.textAlign = 'center'; g.textBaseline = 'alphabetic'; const m = g.measureText('ಅ'), y = N / 2 + (m.actualBoundingBoxAscent - m.actualBoundingBoxDescent) / 2; g.lineJoin = 'round'; if (edge) { g.lineWidth = N * .035; g.strokeStyle = edge; g.strokeText('ಅ', N / 2, y); } g.fillStyle = fill; g.fillText('ಅ', N / 2, y); };
  s.ask('q08ceddd');
  const h = await rub(s, { size: 72, at: [50, 57, 50, 50], r: 27, enough: .7, label: 'ಅ', draw: (g, N) => letter(g, N, '#000'), pale: (g, N) => letter(g, N, '#fff3d6', '#c98a3c'), brush: (g, x, y, r) => { const c = C[Math.random() * C.length | 0], q = g.createRadialGradient(x - r * .3, y - r * .35, 1, x, y, r); q.addColorStop(0, '#fff'); q.addColorStop(.3, c); q.addColorStop(1, c); g.fillStyle = q; g.beginPath(); g.arc(x, y, r, 0, 7); g.fill(); g.lineWidth = 2; g.strokeStyle = '#0003'; g.stroke(); } });
  s.act(h, 'cheer', 900); s.right(h, true); await s.say(SAY.ಅ); await s.praise();
}
/* 3 */
async function write(s) {
  s.ask('qebfbafe'); for (const faint of [false, true]) { const t = await trace(s, { d: A_STROKES, box: '-10 -4 118 108', w: 8, tol: 13, size: 74, at: [50, 57, 50, 50], ink: faint ? INK.blue : INK.red, faint }); s.act(t, 'cheer', 800); s.right(t, true); await s.say(SAY.ಅ); if (faint) await s.praise(); s.leave(t); await s.wait(300); }
}
/* 4 · ಅ flies on balloons among other letters */
async function catchIt(s) {
  const spots = shuffle([[13, 46, 20, 34], [31, 64, 50, 42], [50, 44, 80, 34], [69, 64, 20, 60], [87, 46, 80, 60], [50, 82, 50, 72]]); let left = 3, done; const all = new Promise(r => done = r);
  const bs = ['ಅ', 'ಅ', 'ಅ', 'ರ', 'ಸ', 'ದ'].map((l, i) => { const e = s.put(`<img src="assets/img/redballoon.webp" alt="" style="filter:${BALLOON[i % 5]}"><i class="onballoon">${l}</i>`, { at: spots[i], w: 32, idle: 'float', from: 'bottom', ms: 1200, delay: i * 120, button: true, label: l }); e.dataset.l = l; return e; });
  s.help(() => bs.find(b => b.dataset.l === 'ಅ' && b.isConnected && !b.dataset.on));
  bs.forEach(e => e.onclick = async () => { if (e.dataset.on) return; const l = e.dataset.l; if (l !== 'ಅ') { s.wrong(e); if (await s.say(SAY[l])) s.say('qfe6d9e8'); return; } e.dataset.on = 1; left--; const last = !left; s.sfx.pop(); s.sparkle(e, { n: 34, kind: 'dot', power: 1.2 }); s.leave(e, 160); const h = s.say(SAY.ಅ); if (last) { s.help(null); await h; done(); } });
  s.ask('qfe6d9e8'); await all; await s.praise();
}
/* 5 · letters join to make a word, and the picture appears */
async function build(s) {
  for (const [w, k, id] of [[['ಅ', 'ರ', 'ಸ'], 'k_king', 'qb580fa1'], [['ಸ', 'ರ'], 'k_necklace', 'qd439d41'], [['ದ', 'ಸ', 'ರ'], 'k_dasara', 'q59ac547']]) {
    const n = w.length, p = s.put(k, { at: [22, 58, 50, 34], w: 42, idle: 'bob', button: true, label: 'picture', tap: () => { s.act(p, 'jump'); s.say(id); } }), X = i => [46 + (3 - n) * 8 + i * 18, 50, 50 + (i - (n - 1) / 2) * 26, 57];
    const places = w.map((l, i) => { const e = s.put(`<b class="glyph pale" style="--c:#e6c79a">${l}</b>`, { at: X(i), w: 23, cls: 'slot', delay: i * 120, button: true, label: 'place for ' + l }); e.dataset.l = l; return e; });
    let o = w.map((_, i) => i); do o = shuffle(o); while (o.every((v, i) => v === i)); const cs = [INK.red, INK.blue, INK.green];
    const items = o.map((q, i) => ({ l: w[q], el: s.put(glyph(w[q], cs[q]), { at: [46 + (3 - n) * 8 + i * 18, 82, 50 + (i - (n - 1) / 2) * 26, 78], w: 22, delay: 400 + i * 120, button: true, label: w[q] }) }));
    s.ask('q32660c0').then(ok => ok && s.say(id));
    await dragAll(s, items, places, { fits: (it, q) => it.l === q.dataset.l, onPlace: async (it, q) => { q.dataset.full = 1; q.classList.add('full'); q.querySelector('.glyph').remove(); await s.say(SAY[it.l]); }, onWrong: it => s.say(SAY[it.l]) });
    items.forEach((it, i) => setTimeout(() => s.act(it.el, 'jump'), i * 120)); s.right(p, true); await s.say(id); await s.wait(300); await s.clear();
  }
  await s.praise();
}
/* 6 · the letter train */
async function train(s) {
  const L = ['ಅ', 'ರ', 'ಸ', 'ದ', 'ಗ'], X = i => [22 + i * 15.5, 60, i < 3 ? 26 + i * 27 : 26 + (i - 2.5) * 27, i < 3 ? 44 : 60];
  s.put('engine', { at: [8.5, 58, 14, 27], w: 24, from: 'right', ms: 1300, z: 2 }); const cars = L.map((_, i) => s.put('carriage', { at: X(i), w: 23, from: 'right', ms: 1300 })); s.sfx.chuff(); await s.say('J_13');
  const places = L.map((l, i) => { const a = X(i), e = s.put(`<b class="glyph pale" style="--c:#e6c79a">${l}</b>`, { at: [a[0], a[1] - 17, a[2], a[3] - 7.5], w: 15, cls: 'slot', button: true, label: 'place for ' + l }); e.dataset.l = l; return e; }), cs = [INK.red, INK.blue, INK.green, INK.orange, INK.purple];
  let o = L.map((_, i) => i); do o = shuffle(o); while (o.every((v, i) => v === i));
  const items = o.map((q, i) => ({ l: L[q], el: s.put(glyph(L[q], cs[q]), { at: [18 + i * 16, 86, 12 + i * 19, 82], w: 18, delay: i * 100, button: true, label: L[q] }) }));
  s.ask('q86e3803');
  await dragAll(s, items, places, { fits: (it, q) => it.l === q.dataset.l, onPlace: async (it, q) => { q.dataset.full = 1; q.classList.add('full'); q.querySelector('.glyph').remove(); await s.say(SAY[it.l]); }, onWrong: it => s.say(SAY[it.l]) });
  for (const [i, l] of L.entries()) { s.act(cars[i], 'jump'); s.act(items.find(t => t.l === l).el, 'jump'); s.sfx.count(i); await s.wait(260); }
  await s.praise(); s.sfx.chuff(); [...s.el.children].forEach(e => { e.style.transition = 'transform 2.4s cubic-bezier(.6,0,.9,.6)'; e.style.setProperty('--dx', '-130vw'); }); await s.wait(2300);
}

export default {
  id: 'kannada-a', title: 'ಅ', subject: 'Kannada', lang: 'kn', bg: { src: 'village', at: '50% 36%' }, packs: ['kannada-a'],
  lines, praise: PRAISE_KN, party: ['k_king', 'k_dasara', 'k_necklace', 'k_bell', glyph('ಅ', INK.red), glyph('ಅ', INK.blue), 'k_palace', 'kite'],
  steps: [bell, beads, write, catchIt, build, train]
};
