/* What comes next? · Patterns that go again and again
   tap out a pattern and hear it → the hand finds what is next → colours, shapes and things → grow a caterpillar, then make your own → the pattern has holes in the middle */
import { shuffle } from '../stage.js';
import { shape } from '../art.js';
import { head, scene } from '../props.js';
import { demo, fill, row } from '../extras.js';
import { LINES, PRAISE } from '../lines.js';

const B = c => shape('circle', c), IT = { red: B('red'), blue: B('blue'), yellow: B('yellow'), green: B('green'), circle: shape('circle', 'orange'), square: shape('square', 'purple'), triangle: shape('triangle', 'green'), banana: 'banana2' }, look = k => IT[k] || k;
const lines = {
  ...LINES,
  open: ['Tap the balls!', 'Hello, hello! Tap the balls, one after another! Listen to the song!'], red: 'Red', blue: 'blue', yellow: 'yellow', green: 'green', circle: 'circle', square: 'square', triangle: 'triangle', apple: 'apple', banana: 'banana', sun: 'sun', moon: 'moon', star: 'star', cat: 'cat', dog: 'dog', flower: 'flower', leaf: 'leaf',
  what: ['What comes next?', 'What comes next?'], blue_: 'What comes next? Blue!', pat: 'It goes again and again. That is a pattern!',
  show: ['What comes next?', 'Let us say it together!'], turn: ['What comes next?', 'Yay, your turn! Say it with me!'],
  q1: ['What comes next?', 'Ooh, shapes! Say it with me!'], q2: ['What comes next?', 'Mmm, fruits! Say it with me!'], q3: ['What comes next?', 'Wow, now there are three friends!'], q4: ['What comes next?', 'Careful, this one is tricky!'],
  hint: 'Hmm, let us say the pattern together.', why: 'Listen! It goes again and again.',
  worm: ['Grow the caterpillar!', 'Look, a caterpillar! Let us help it grow!'], worm2: ['Red, red, blue!', 'Here is its friend!'], grew: 'Wow! Look how long it is!',
  own: ['Choose two for your own pattern', 'Now make your own pattern! Choose any two pictures!'], own2: ['Woo hoo! And one more!', 'And one more!'], mine: 'Hooray! You made a pattern! It goes again and again!',
  gap: ['Fill the empty place', 'Oh! One is missing in the middle. Which one was here?'], gap2: ['Fill the empty places', 'Now two are missing! Say the pattern, and fill them in.'], end: 'Wow! You can see patterns everywhere now!'
};
const tall = () => innerHeight > innerWidth;
const line = (n, y = 46, py = 42) => row(n, { gap: Math.min(16, 88 / n), y, pgap: 94 / n, py });
const size = n => tall() ? Math.min(20, 80 / n) : Math.min(21, 122 / n);
const cord = (s, y = 46, py = 42) => s.put('<svg viewBox="0 0 100 6" preserveAspectRatio="none"><path d="M0 2Q50 6 100 2" stroke="#fffdf2" stroke-width="1.6" fill="none"/></svg>', { at: [50, y, 50, py], w: tall() ? 88 : 138, h: 5, z: 0, from: 'fade', cls: 'string' });
/* says the pattern while each thing jumps; every kind has its own note */
async function chant(s, es, ks, voice = true) { const kinds = [...new Set(ks)]; for (const [i, k] of ks.entries()) { if (!es[i]) break; s.act(es[i], 'jump', 420); s.sfx.note(kinds.indexOf(k)); if (voice) { if (!await s.say(k)) return false; } else await s.wait(330); } return true; }

/* 1 · tapping plays the pattern like a song */
async function song(s) {
  s.ui.caption('Tap the balls!'); s.asked = 'open'; cord(s, 50, 45); const ks = ['red', 'blue', 'red', 'blue', 'red', 'blue'], at = line(6, 50, 45), es = ks.map((k, i) => s.put(look(k), { at: at[i], w: size(6), idle: 'bob', delay: i * 110, from: 'top', button: true, label: k + ' ball' })); let n = 0, done; const all = new Promise(r => done = r);
  s.help(() => es[n]); es.forEach((e, i) => e.onclick = async () => { if (i !== n) return s.act(e, i < n ? 'jump' : 'no'); n++; s.act(e, 'jump'); s.sfx.note(i % 2); s.sparkle(e, { n: 12 }); s.glide(e, [at[i][0], i % 2 ? 60 : 42, at[i][2], i % 2 ? 52 : 40], 300); const h = s.say(ks[i]); if (n === 6) { s.help(null); await h; done(); } });
  await all; s.ui.caption(''); await s.wait(400); await chant(s, es, ks); await s.say('pat');
}

/* A row with empty places. ks: the whole pattern, holes: which are empty, extra: things that do not belong */
async function puzzle(s, ks, holes, extra, ask, { watch } = {}) {
  cord(s); const n = ks.length, at = line(n), w = size(n), es = ks.map((k, i) => holes.includes(i) ? null : s.put(look(k), { at: at[i], w, delay: i * 90, button: true, label: k, tap: e => { s.act(e, 'jump'); s.sfx.note([...new Set(ks)].indexOf(k)); } }));
  const hs = holes.map(i => ({ i, key: ks[i], el: s.put('<i></i>', { at: at[i], w, delay: i * 90, cls: 'want', button: true, label: 'Empty place' }) })), bits = shuffle([...holes.map(i => ks[i]), ...extra]), low = row(bits.length, { gap: 22, y: 82, pgap: 92 / Math.max(3, bits.length), py: 73 });
  const ps = bits.map((k, i) => ({ key: k, el: s.put(look(k), { at: low[i], w: 22, delay: 500 + i * 110, idle: 'bob', button: true, label: k }) })), fit = p => p.el.style.setProperty('--w', w);
  /* the voice reads exactly what is on the cord, while each thing jumps, and then asks */
  const until = holes[0], between = until < n - 1, end = between ? ask : watch ? 'blue_' : 'what', read = async () => await chant(s, es.slice(0, until), ks) && await s.say(end);
  let said; if (between) said = s.ask(ask); else { s.ui.caption(lines.what[0]); s.asked = ask; s.replay = read; said = s.wait(700).then(() => s.say(ask)).then(v => v && read()); }
  if (watch) { await said; const p = ps.find(q => q.key === hs[0].key); await demo(s, p.el, hs[0].el); fit(p); hs[0].el.dataset.full = 1; es[until] = p.el; s.sfx.good(); s.sparkle(p.el); }
  else {
    await fill(s, ps, hs, { onDrop: (p, h) => { fit(p); es[h.i] = p.el; }, onWrong: async () => { if (await s.say('hint')) { let stop = es.findIndex(e => !e); await chant(s, es.slice(0, stop < 0 ? n : stop), ks); } } });
  }
  ps.forEach(p => es.includes(p.el) || s.leave(p.el)); await s.wait(250); if (!watch) s.right(es[until], true); await chant(s, es, ks); es.forEach(e => s.sparkle(e, { n: 8 })); if (!watch) await s.praise(); await s.clear();
}

/* 2 · the hand first */
async function show(s) { await puzzle(s, ['red', 'blue', 'red', 'blue', 'red', 'blue'], [5], ['yellow'], 'show', { watch: true }); await puzzle(s, ['yellow', 'green', 'yellow', 'green', 'yellow'], [4], ['green'], 'turn'); }

/* 3 · colours, shapes and things; then three in turn, then two and one */
async function next(s) {
  await puzzle(s, ['circle', 'square', 'circle', 'square', 'circle'], [4], ['square'], 'q1'); await puzzle(s, ['apple', 'banana', 'apple', 'banana', 'apple'], [4], ['banana', 'sun'], 'q2');
  await puzzle(s, ['sun', 'moon', 'star', 'sun', 'moon', 'star'], [5], ['sun', 'moon'], 'q3'); await puzzle(s, ['cat', 'cat', 'dog', 'cat', 'cat', 'dog'], [5], ['cat', 'sun'], 'q4');
}

/* 4 · the pattern grows as long as the child feeds it; then a pattern of their own */
async function grow(s) {
  for (const [r, [unit, start, total]] of [[['yellow', 'green'], 2, 7], [['red', 'red', 'blue'], 3, 9]].entries()) {
    const w = tall() ? 17 : 17, at = i => tall() ? [0, 0, ...(i < 4 ? [64 - i * 17, 30 + (i % 2) * 2] : i === 4 ? [9, 40] : [22 + (i - 5) * 17, 47 + (i % 2) * 2])] : [83 - i * 8.300, 47 + Math.sin(i * 1.1) * 5, 0, 0], body = [], ks = [];
    const face = s.put(head(), { at: tall() ? [0, 0, 82, 29] : [91, 44, 0, 0], w: 21, h: 23, z: 9, idle: 'sway' }), add = (k, from) => { const i = body.length, e = s.put(look(k), { at: at(i), w, z: 8 - Math.min(7, i), from }); e.style.pointerEvents = 'none'; body.push(e); ks.push(k); return e; };
    for (let i = 0; i < start; i++) { add(unit[i % unit.length]); s.sfx.note(unit.indexOf(ks[i])); await s.wait(260); }
    const cs = [...new Set(unit)], tubs = cs.map((k, i) => s.put(look(k), { at: [36 + i * 28, 82, 28 + i * 44, 82], w: 27, delay: i * 120, button: true, label: k + ' ball', idle: 'bob' })); let done, busy = false; const all = new Promise(g => done = g), want = () => unit[ks.length % unit.length];
    s.help(() => !busy && tubs[cs.indexOf(want())]);
    tubs.forEach((t, i) => t.onclick = async () => {
      if (busy) return; if (cs[i] !== want()) { s.wrong(t); s.act(face, 'no', 500); if (await s.say('hint')) await chant(s, body, ks); return; }
      busy = true; s.act(t, 'jump', 350); s.sfx.note(i); s.sfx.munch(); s.act(face, 'munch', 500); const e = add(cs[i], 'bottom'); s.sparkle(e, { n: 12 }); if (ks.length < total) s.clap(t); else s.cheer(); s.say(cs[i]); await s.wait(420); busy = false; if (ks.length === total) { s.help(null); done(); }
    });
    s.ask(r ? 'worm2' : 'worm').then(async v => v && await chant(s, [...body], [...ks]) && s.say('what')); await all; body.forEach((e, i) => setTimeout(() => s.act(e, 'jump', 400), i * 80)); s.act(face, 'cheer', 900); await s.say('grew'); await s.praise(); await s.clear();
  }
  const pool = ['star', 'flower', 'sun', 'leaf', 'moon', 'apple'], at = pool.map((_, i) => [[25, 50, 75][i % 3], [42, 76][i / 3 | 0], [20, 50, 80][i % 3], [42, 66][i / 3 | 0]]), es = pool.map((k, i) => s.put(k, { at: at[i], w: 26, idle: 'bob', delay: i * 80, button: true, label: k })), mine = [];
  s.ask('own'); s.help(() => es.find((e, i) => !mine.includes(pool[i])));
  await new Promise(go => es.forEach((e, i) => e.onclick = () => { if (mine.includes(pool[i])) return; mine.push(pool[i]); s.sfx.pop(); s.act(e, 'cheer', 600); s.sparkle(e); e.classList.add('won'); if (mine.length === 2) go(); else s.ask('own2'); })); s.help(null); await s.wait(500); await s.clear();
  s.ui.caption(''); cord(s, 52, 46); const ks = [0, 1, 2, 3, 4, 5].map(i => mine[i % 2]), a = line(6, 52, 46), row6 = []; for (const [i, k] of ks.entries()) { row6.push(s.put(k, { at: a[i], w: size(6), from: 'top', idle: 'sway' })); s.sfx.note(i % 2); await s.wait(300); }
  await chant(s, row6, ks); row6.forEach(e => s.sparkle(e, { n: 16 })); await s.say('mine');
}

/* 5 · holes in the middle: the child has to hold the whole pattern in mind */
async function recall(s) {
  await puzzle(s, ['blue', 'yellow', 'blue', 'yellow', 'blue', 'yellow'], [2], ['yellow', 'red'], 'gap'); await puzzle(s, ['flower', 'leaf', 'leaf', 'flower', 'leaf', 'leaf'], [3], ['leaf', 'apple'], 'gap'); await puzzle(s, ['circle', 'triangle', 'square', 'circle', 'triangle', 'square'], [2, 4], ['circle'], 'gap2'); await s.say('end');
}

export default {
  id: 'pattern', title: 'What comes next?', subject: 'Patterns', lang: 'en', packs: ['pattern', 'shared'],
  lines, praise: PRAISE, sticker: 'rabbit', scene: scene.bunting, steps: [song, show, next, grow, recall]
};
