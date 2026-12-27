/* Kannada · ಅ
   the board teaches it → dress it in beads → trace it → write it alone → build words from it → snapshots of those words.
   All lines are recordings made earlier for the main app; only the voice is used, no character appears. */
import { glyph, INK, shuffle } from '../stage.js';
import { dragAll, trace, rub } from '../moves.js';
import { write as chalk, writeWord, drawn, colour, takeChalk, peek, CHALK } from '../board.js';
import { practise } from '../practise.js';
import { snapshots } from '../snapshots.js';
import { LINES_KN, PRAISE_KN } from '../lines.js';
import { A_STROKES } from './kannada-strokes.js';

const lines = {
  ...LINES_KN,
  q2900b4f: 'ನಮಸ್ಕಾರ!', q9b59c9d: 'ಈ ಅಕ್ಷರ ನೋಡು!', q4366230: 'ಅ', qb580fa1: 'ಅರಸ', q08ceddd: 'ಅಕ್ಷರದ ಮೇಲೆ ಬಣ್ಣದ ಮಣಿ ಜೋಡಿಸೋಣ!', qebfbafe: 'ನನ್ನ ಜೊತೆ ಬರೆಯೋಣ! ಹಸಿರು ಚುಕ್ಕಿಯಿಂದ ಶುರು!',
  q32660c0: 'ಅಕ್ಷರ ಜೋಡಿಸಿ ಪದ ಮಾಡೋಣ!',
  qfec50c9: 'ರ', q98e9dc7: 'ಸ', q770ff7f: 'ದ', qd439d41: 'ಸರ', q59ac547: 'ದಸರ'
};
const SAY = { ಅ: 'q4366230', ರ: 'qfec50c9', ಸ: 'q98e9dc7', ದ: 'q770ff7f' };

/* on the board: ಅ is written, then a word that begins with it */
async function lesson(s) {
  await takeChalk(s, ''); await s.say('q2900b4f');
  const said = s.say('q9b59c9d'), a = await chalk(s, { d: A_STROKES, box: [-6, 4, 110, 92], line: 9, w: 78, at: [50, 52, 50, 44], colour: CHALK.yellow, ms: 4200, button: true, label: 'ಅ', tap: () => { s.act(a, 'jump'); s.say(SAY.ಅ); } }); await said;
  s.sfx.magic(); s.sparkle(a, { n: 30 }); s.act(a, 'cheer', 800); await s.say(SAY.ಅ); await s.wait(500); await s.say(SAY.ಅ); await s.wait(300);
  a.style.setProperty('--w', 58); a.style.setProperty('--h', 48.500); await s.glide(a, [26, 50, 50, 27], 700);
  const k = drawn(s, 'k_king', { at: [73, 42, 50, 57], w: 42, from: 'none', button: true, label: 'ಅರಸ' }); s.ui.caption('ಇಲ್ಲಿ ಯಾರಿದ್ದಾರೆ? ಉಜ್ಜಿ ನೋಡು!'); await peek(s, { at: [73, 42, 50, 57], w: 60, h: 54 }); s.ui.caption(''); await writeWord(s, 'ಅರಸ', { at: [73, 78, 50, 79], h: 14, first: CHALK.yellow, ms: 1200 }); await s.say('qb580fa1');
  s.help(() => k); k.classList.add('beat'); await new Promise(go => k.onclick = () => { k.onclick = null; go(); }); s.help(null); k.classList.remove('beat');
  colour(s, k); s.sfx.magic(); s.act(k, 'cheer', 800); await s.say('qb580fa1'); s.act(a, 'jump'); await s.say(SAY.ಅ); await s.praise();
}
async function write(s) {
  s.ask('qebfbafe'); for (const faint of [false, true]) { const t = await trace(s, { carry: faint ? 'butterfly' : 'bee', d: A_STROKES, box: '-10 -4 118 108', w: 8, tol: 13, size: 74, at: [50, 57, 50, 50], ink: faint ? INK.blue : INK.red, faint }); s.act(t, 'cheer', 800); s.right(t, true); await s.say(SAY.ಅ); if (faint) await s.praise(); s.leave(t); await s.wait(300); }
}
/* the child writes ಅ alone */
async function alone(s) {
  for (const c of [INK.red, INK.green]) { s.asked = SAY.ಅ; s.ui.caption('ಅ ಬರೆ!'); s.say(SAY.ಅ); const e = await practise(s, { d: A_STROKES, not: [['M50 6A44 44 0 1 1 49.900 6']], close: .055, colour: c, ms: 3200 }); s.right(e, true); await s.say(SAY.ಅ); await s.praise(); await s.clear(); }
}
async function beads(s) {
  await document.fonts.load('800 100px "Baloo Tamma 2"', 'ಅ').catch(() => {}); const C = Object.values(INK), letter = (g, N, fill, edge) => { g.font = `800 ${N * .92}px "Baloo Tamma 2"`; g.textAlign = 'center'; g.textBaseline = 'alphabetic'; const m = g.measureText('ಅ'), y = N / 2 + (m.actualBoundingBoxAscent - m.actualBoundingBoxDescent) / 2; g.lineJoin = 'round'; if (edge) { g.lineWidth = N * .035; g.strokeStyle = edge; g.strokeText('ಅ', N / 2, y); } g.fillStyle = fill; g.fillText('ಅ', N / 2, y); };
  s.ask('q08ceddd');
  const h = await rub(s, { size: 72, at: [50, 57, 50, 50], r: 27, enough: .7, label: 'ಅ', draw: (g, N) => letter(g, N, '#000'), pale: (g, N) => letter(g, N, '#4c9379', '#fffdf2'), brush: (g, x, y, r) => { const c = C[Math.random() * C.length | 0], q = g.createRadialGradient(x - r * .3, y - r * .35, 1, x, y, r); q.addColorStop(0, '#fff'); q.addColorStop(.3, c); q.addColorStop(1, c); g.fillStyle = q; g.beginPath(); g.arc(x, y, r, 0, 7); g.fill(); g.lineWidth = 2; g.strokeStyle = '#0003'; g.stroke(); } });
  s.act(h, 'cheer', 900); s.right(h, true); await s.say(SAY.ಅ); await s.praise();
}
/* letters join to make a word, and the picture appears */
async function build(s) {
  for (const [w, k, id] of [[['ಅ', 'ರ', 'ಸ'], 'k_king', 'qb580fa1'], [['ಸ', 'ರ'], 'k_necklace', 'qd439d41'], [['ದ', 'ಸ', 'ರ'], 'k_dasara', 'q59ac547']]) {
    const n = w.length, p = s.put(k, { at: [22, 58, 50, 34], w: 42, idle: 'bob', button: true, label: 'picture', tap: () => { s.act(p, 'jump'); s.say(id); } }), X = i => [46 + (3 - n) * 8 + i * 18, 50, 50 + (i - (n - 1) / 2) * 26, 57];
    const places = w.map((l, i) => { const e = s.put(`<b class="glyph pale" style="--c:#fffdf2">${l}</b>`, { at: X(i), w: 23, cls: 'slot', delay: i * 120, button: true, label: 'place for ' + l }); e.dataset.l = l; return e; });
    let o = w.map((_, i) => i); do o = shuffle(o); while (o.every((v, i) => v === i)); const cs = [INK.red, INK.blue, INK.green];
    const items = o.map((q, i) => ({ l: w[q], el: s.put(glyph(w[q], cs[q]), { at: [46 + (3 - n) * 8 + i * 18, 82, 50 + (i - (n - 1) / 2) * 26, 78], w: 22, delay: 400 + i * 120, button: true, label: w[q] }) }));
    s.ask('q32660c0').then(ok => ok && s.say(id));
    await dragAll(s, items, places, { fits: (it, q) => it.l === q.dataset.l, onPlace: async (it, q) => { q.dataset.full = 1; q.classList.add('full'); q.querySelector('.glyph').remove(); await s.say(SAY[it.l]); }, onWrong: it => s.say(SAY[it.l]) });
    items.forEach((it, i) => setTimeout(() => s.act(it.el, 'jump'), i * 120)); s.right(p, true); await s.say(id); await s.wait(300); await s.clear();
  }
  await s.praise();
}
/* snapshots: the three words just built, out in the world */
const snaps = s => snapshots(s, [{ id: 'king', word: '<i>ಅ</i>ರಸ', say: 'qb580fa1', sound: [['magic', 200]] }, { id: 'necklace', word: 'ಸರ', say: 'qd439d41', sound: [['magic', 300]] }, { id: 'dasara', word: 'ದಸರ', say: 'q59ac547', sound: Array.from({ length: 5 }, (_, i) => ['boing', i * 550]) }], { title: 'ಚಿತ್ರ ಮುಟ್ಟು, ನೋಡು!', outro: 'q4366230' });
export default {
  id: 'kannada-a', title: 'ಅ', subject: 'Kannada', lang: 'kn', packs: ['kannada-a'],
  lines, praise: PRAISE_KN, sticker: 'k_dasara',
  steps: [lesson, beads, write, alone, build, snaps]
};
