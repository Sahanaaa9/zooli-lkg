/* Learning through movement. A child on a dance floor shows each movement, then does it again slowly together with the child in front of the screen.
   No camera and almost no buttons: the child moves, the dancer waits a moment and goes on. The blue arrow shows it once more.
   Pieces a lesson can combine: copy (watch, then do it together), jumps (jump and count), claps (clap for a sound), steps (left, right, up, down), animals, dance (sequences that grow, then their own). */
import { shuffle, round, upright, calm, swipes, mark } from './common.js';
import { draggable } from '../moves.js';
import { sfx } from '../audio.js';

const POSE = ['stand', 'clapping', 'wavearms', 'raise', 'stamp', 'dance', 'sit', 'toes', 'walk', 'run', 'bend'];
export function floor(s) {
  s.ui.host.classList.add('outdoors'); s.el.classList.add('world');
  s.put('<i class="sunny"></i><i class="disc"><i></i></i><svg class="flags" viewBox="0 0 1000 90" preserveAspectRatio="none"><path d="M0 8Q250 66 500 22T1000 8" fill="none" stroke="#fff" stroke-width="5"/></svg>' + Array.from({ length: 13 }, (_, i) => `<b class="flag" style="left:${i * 8.3}%;top:${[1.500, 4, 5.500, 5.500, 4, 2.500, 2.500, 3.500, 4.500, 4.500, 3.500, 2, 1][i]}%;background:${['#ff5f7e', '#38b6e8', '#66c94f', '#9b6be0'][i % 4]}"></b>`).join(''), { cls: 'whole place', from: 'none' });
}
/** the child who shows the movements */
export function dancer(s, at = [50, 58, 50, 54], w = upright() ? 62 : 56) {
  const e = s.put(`<span class="poses">${POSE.map(p => `<img src="assets/img/a_${p}.webp" class="p-${p}" alt="" draggable="false">`).join('')}</span>`, { at, w, z: 5, cls: 'dancer', from: 'pop' }), poses = e.querySelector('.poses');
  const beat = ms => s.wait(calm ? Math.min(ms, 200) : ms), move = (frames, ms) => { if (!calm) e.querySelector('.act').animate(frames, { duration: ms, easing: 'ease-in-out' }); };
  const me = { e, pose(p) { poses.dataset.p = p; return me; },
    async jump() { me.pose('bend'); move([{ transform: 'none' }, { transform: 'translateY(5%) scale(1.06,.9)' }], 220); await beat(220); me.pose('wavearms'); sfx.boing(); e.classList.add('up'); move([{ transform: 'none' }, { transform: 'translateY(-22%) scale(.97,1.05)', offset: .45 }, { transform: 'none' }], 620); await beat(620); sfx.thud(); e.classList.remove('up'); me.pose('stand'); move([{ transform: 'scale(1.07,.92)' }, { transform: 'none' }], 200); await beat(300); },
    async clap() { me.pose('clapping'); sfx.clap(); move([{ transform: 'scale(1.05)' }, { transform: 'none' }], 220); await beat(330); me.pose('wavearms'); await beat(260); me.pose('clapping'); sfx.clap(); move([{ transform: 'scale(1.05)' }, { transform: 'none' }], 220); await beat(420); me.pose('stand'); },
    async stamp() { for (let i = 0; i < 2; i++) { me.pose('stamp'); e.classList.toggle('flip', i); await beat(330); me.pose('stand'); sfx.thud(); move([{ transform: 'translateY(2%) scale(1.05,.94)' }, { transform: 'none' }], 200); await beat(230); } e.classList.remove('flip'); },
    async wave() { me.pose('raise'); move([0, -5, 5, -5, 5, 0].map(d => ({ transform: `rotate(${d}deg)` })), 1200); await beat(1250); me.pose('stand'); },
    async turn() { me.pose('dance'); sfx.whoosh(); move([{ transform: 'rotateY(0)' }, { transform: 'rotateY(720deg)' }], 1000); await beat(1050); me.pose('stand'); },
    async toes() { me.pose('wavearms'); await beat(500); me.pose('toes'); sfx.drop(); await beat(1000); me.pose('stand'); },
    async up() { me.pose('wavearms'); sfx.grow(); move([{ transform: 'none' }, { transform: 'translateY(-6%) scale(.96,1.1)' }, { transform: 'none' }], 1100); await beat(1150); me.pose('stand'); },
    async down() { me.pose('sit'); sfx.drop(); move([{ transform: 'translateY(-12%)' }, { transform: 'none' }], 300); await beat(1150); me.pose('stand'); },
    async side(d) { e.classList.toggle('flip', d < 0); me.pose('walk'); sfx.step(); const a = e.at0 || at; await s.glide(e, [a[0] + d * 19, a[1], a[2] + d * 16, a[3]], calm ? 60 : 650); sfx.thud(); me.pose('stand'); e.classList.remove('flip'); await beat(450); await s.glide(e, a, 450); },
    left: () => me.side(-1), right: () => me.side(1),
    async dance() { for (let i = 0; i < 4; i++) { me.pose('dance'); e.classList.toggle('flip', i % 2); sfx.note(i); move([{ transform: 'translateY(-4%)' }, { transform: 'none' }], 300); await beat(400); } e.classList.remove('flip'); me.pose('stand'); } };
  return me.pose('stand');
}
/** a quiet moment; the blue arrow is there for a child who wants it once more */
async function finished(s, again) {
  const n = round(s, 'again', { at: [12, 72, 18, 90], w: 18, label: 'Once more' }); let more = false; n.onclick = () => { more = true; n.onclick = null; sfx.tap(); };
  for (let i = 0; i < 10; i++) { await s.wait(calm ? 30 : 280); if (more) break; } s.leave(n); if (more) { await again(); return finished(s, again); } sfx.good();
}
/* 1 · watch me, then together. moves: [[move, the line to say]] */
export const copy = moves => async s => {
  floor(s); const me = dancer(s); s.ui.caption(''); s.asked = 'open'; await s.wait(400); await s.say('open'); await me.wave();
  for (const [m, line] of moves) { await s.say('watch'); await me[m](); s.ask(line); await s.wait(1500); for (let i = 0; i < 3; i++) await me[m](); await finished(s, () => me[m]()); s.ui.caption(''); s.cheer(me.e); await me.pose('wavearms'); await s.wait(700); me.pose('stand'); }
  await s.praise();
};
/* 2 · the child counts the jumps: each lands on the next number of the path */
export const jumps = counts => async s => {
  floor(s); const me = dancer(s, [50, 52, 50, 50]); await s.ask('jump');
  for (const n of counts) {
    const tiles = Array.from({ length: n }, (_, i) => s.put(`<b class="tile">${i + 1}</b>`, { at: [50 + (i - (n - 1) / 2) * 13, 89, 50 + (i - (n - 1) / 2) * 18, 77], w: upright() ? 14 : 15, z: 6, delay: i * 90, cls: 'pad' })), run = async () => { tiles.forEach(t => t.classList.remove('counted')); for (let i = 0; i < n; i++) { const h = me.jump(); await s.wait(calm ? 50 : 560); tiles[i].classList.add('counted'); s.sparkle(tiles[i], { n: 8 }); await Promise.all([h, s.say('n' + (i + 1))]); await s.wait(350); } };
    await s.say('w' + n); await run(); s.ask('j' + n); await s.wait(1700); await run(); await finished(s, run); s.ui.caption(''); s.cheer(me.e); await s.say('y' + n); tiles.forEach(t => s.leave(t)); await s.wait(350);
  }
  await s.praise();
};
/* 3 · clap when a word begins with the sound. words: [[picture, line id, begins with it?]] */
export const claps = (letter, words) => async s => {
  floor(s); const me = dancer(s, [27, 60, 28, 46], upright() ? 46 : 50), L = s.put(`<b class="tile big">${letter}</b>`, { at: [50, 27, 74, 26], w: 22, z: 4 }); await s.say('sound'); s.act(L, 'cheer'); await me.clap(); await s.say('still');
  for (const [pic, id, ok] of words) {
    const e = s.put(pic, { at: [74, 58, 70, 52], w: 40, z: 5, from: 'top' }); s.ui.caption(`Clap for ${letter}!`); s.asked = 'c_' + id; await s.say('c_' + id); await s.wait(calm ? 100 : 2400);      /* time to clap, or to stand like a statue */
    if (ok) { sfx.good(); s.cheer(e); await me.clap(); me.clap(); } else s.act(me.e, 'grow', 700); await s.say('r_' + id); await s.wait(500); s.leave(e); await s.wait(350);
  }
  s.ui.caption(''); await s.praise();
};
/* 4 · left, right, up, down: the child moves, and slides a finger the same way. First with the arrow shining, then by ear alone */
export const steps = () => async s => {
  floor(s); const me = dancer(s), D = ['left', 'right', 'up', 'down'], AT = { left: [11, 58, 14, 54], right: [89, 58, 86, 54], up: [50, 21, 50, 21], down: [50, 91, 50, 88] }, b = {}, heart = mark(s, [50, 58, 50, 54]); let want = null, got; await s.say('dirs');
  const off = swipes(s, d => { if (!want) return; const w = want; want = null; if (d === w) { sfx.good(); got(); } else { s.wrong(b[d]); s.say('is_' + d).then(v => { want = w; if (v) s.repeat(); }); } }), slide = d => { want = d; s.help(() => want && [heart, b[want]]); return new Promise(r => got = r).then(() => s.help(null)); };
  for (const d of D) { b[d] = round(s, d, { at: AT[d], w: 20, label: d, cls: 'blue beat' }); b[d].style.pointerEvents = 'none'; s.ask('go_' + d); await s.wait(500); await me[d](); await slide(d); b[d].classList.remove('beat'); s.clap(b[d]); await me[d](); }
  await s.say('ears');
  for (const d of shuffle(D)) { s.ask('do_' + d); await slide(d); s.cheer(b[d]); await me[d](); await s.wait(200); }
  off(); await s.praise();
};
/* 5 · move like an animal. list: [{ art, id, act, sound, as }] — as: the dancer's own movement */
export const animals = list => async s => {
  floor(s); const me = dancer(s, [70, 58, 70, 48], upright() ? 46 : 52); await s.say('zoo');
  for (const a of list) { const e = s.put(a.art, { at: [28, 64, 27, 62], w: 38, z: 5, from: 'left' }), go = async () => { for (let i = 0; i < 2; i++) { e.querySelector('.act').animate(HOW[a.act], { duration: 800, easing: 'ease-in-out' }); a.sound && a.sound(); await me[a.as](); } }; await s.say('a_' + a.id); await go(); s.ask('b_' + a.id); await s.wait(1500); await go(); await go(); await finished(s, go); s.ui.caption(''); s.cheer(e); await s.wait(700); s.leave(e); }
  await s.praise();
};
const T = (...v) => v.map(t => ({ transform: t })), HOW = { hop: T('none', 'scale(1.15,.8)', 'translate(6%,-40%) scale(.9,1.12)', 'scale(1.1,.88)', 'none'), stomp: T('none', 'translateY(-8%) rotate(-6deg)', 'translateY(3%)', 'translateY(-8%) rotate(6deg)', 'none'), flap: T('none', 'translateY(-16%) scale(1.14,.9)', 'translateY(-8%) scale(.86,1.08)', 'translateY(-18%) scale(1.14,.9)', 'none') };
/* 6 · a dance that grows, then one of their own. moves: [[move, picture]] */
export const dance = (moves, sizes) => async s => {
  floor(s); const me = dancer(s, [50, 47, 50, 44], upright() ? 58 : 48), b = moves.map(([m, p], i) => ({ m, el: s.put(p, { at: [50 + (i - (moves.length - 1) / 2) * 21, 87, 50 + (i - (moves.length - 1) / 2) * 24, 87], w: upright() ? 20 : 23, z: 8, cls: 'pal', button: true, label: m, delay: i * 120 }) })); await s.say('dance');
  const show = async seq => { for (const x of seq) { x.el.classList.add('glow'); s.say('m_' + x.m); await me[x.m](); x.el.classList.remove('glow'); await s.wait(250); } }; let last = null;
  for (const n of sizes) {
    const seq = []; while (seq.length < n) { const x = shuffle(b)[0]; if (x !== last) seq.push(last = x); } s.ui.caption('Watch!'); await show(seq);
    s.ask('your'); await s.wait(1200); await show(seq); s.right(me.e, true); await s.praise();
  }
  /* their own dance */
  const own = []; s.ask('own'); let busy = false; await new Promise(go => { s.help(() => !busy && [b[own.length % b.length].el, me.e]); b.forEach(x => draggable(s, x.el, () => [me.e], () => { if (busy || own.length > 2) return false; busy = true; own.push(x); s.put(moves.find(m => m[0] === x.m)[1], { at: [11 + (own.length - 1) * 9, 36, own.length < 3 ? 12 : 88, own.length % 2 ? 36 : 48], w: 13, z: 4, cls: 'pal small' }); me[x.m]().then(() => { busy = false; if (own.length === 3) go(); }); return false; })); });
  s.help(null); s.ui.caption(''); await s.say('mine'); for (const x of own) { await me[x.m](); } await me.dance(); s.right(me.e, true); await s.say('star');
};
