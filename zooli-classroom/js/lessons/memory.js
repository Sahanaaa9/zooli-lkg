/* Flip and remember · A memory game that grows
   what is a pair? → the hand turns two cards, and remembers → boards of 4, 6 and 8 cards → pairs that belong together → under the cloth, who is gone? */
import { shuffle, picture } from '../stage.js';
import { choose } from '../moves.js';
import { cloth, scene } from '../props.js';
import { grid, row } from '../extras.js';
import { LINES, PRAISE } from '../lines.js';

const lines = {
  ...LINES,
  open: ['Tap the cards!', "Hello, hello! Let's turn over some cards! Tap one!"], tap: ['Tap another one!', 'Tap another card!'], pair: 'Wow, look! Two the same! That is a pair!', find: ['Find the pair', 'Which two are the same? Tap them both.'], yespair: 'Yes! Hooray! Two the same make a pair!',
  show: ['Watch and remember', 'Now the cards are hiding. We turn two at a time.'], notsame: 'A star and a cat. Not the same. We turn them back, and remember where they are.', same: 'A star! And I remember where the other star was. Here! A pair!', turn: ['Find the last pair', 'Yay, your turn! Find the other pair!'],
  b4: ['Find the pairs', 'Four cards, two pairs. Turn two cards. Are they the same?'], b6: ['Find 3 pairs', 'Ooh! Now six cards! Can you find three pairs?'], b8: ['Find 4 pairs', 'Wow! Eight cards! Look, and remember.'],
  peek: 'Not the same. Remember where they are!', peek2: 'Good looking! Now you know those two!', peek3: 'Not yet! Keep them in your mind.', done: 'Hooray! You found all the pairs!',
  go: ['Who goes with what?', 'These cards are friends! The rabbit loves the carrot. Find who goes together.'], rabbit: 'The rabbit eats the carrot!', monkey: 'The monkey eats the banana!', bee: 'The bee visits the flower!', mouse: 'The mouse loves the cheese!',
  look: ['Look and remember', 'Look at these things. Remember them all!'], gone: ['What is gone?', 'Oh no! Something is gone! Which one was here?'], here: 'This one is still here. Look again. What is gone?', never: 'That was not under the cloth. Think again!', mem: 'Wow! What a super memory you have!'
};
const flipCard = (s, face, o) => s.put(`<i class="card"><b class="back"></b><b class="face">${picture(face)}</b></i>`, { button: true, label: 'Card', cls: 'flip ' + (o.up ? 'up' : ''), ...o });
const turn = (s, e, up) => { e.classList.toggle('up', up); s.sfx.flip(); };

/* One board. pairs: [[picture, its partner], …]. Little empty places above fill up as pairs are found. */
async function board(s, pairs, o) {
  const n = pairs.length * 2, at = grid(n, o), trophies = row(pairs.length, { gap: 9, y: 90, pgap: 17, py: 92 }).map((a, i) => s.put('<i></i>', { at: a, w: 11, cls: 'slot', delay: 300 + i * 80 }));
  const cards = shuffle(pairs.flatMap(([a, b], k) => [{ k, pic: a }, { k, pic: b }])).map((c, i) => ({ ...c, el: flipCard(s, c.pic, { at: at[i], w: o.w, from: 'top', delay: i * 80 }) }));
  let open = [], found = 0, busy = false, miss = 0, done; const all = new Promise(r => done = r);
  s.help(() => { if (busy) return; const c = open[0] ? cards.find(x => x.k === open[0].k && x !== open[0]) : cards.find(x => x.seen && !x.won) || cards.find(x => !x.won); return c?.el; });
  cards.forEach(c => c.el.onclick = async () => {
    if (busy || c.won || open.includes(c)) return; turn(s, c.el, true); c.seen = true; open.push(c); if (open.length < 2) return;
    busy = true; const [a, b] = open; open = []; await s.wait(520);
    if (a.k !== b.k) { s.tries++; s.sfx.soft(); await Promise.all([s.say(['peek', 'peek2', 'peek3'][miss++ % 3]), s.wait(1300)]); turn(s, a.el, false); turn(s, b.el, false); busy = false; return; }
    a.won = b.won = true; for (const x of [a, b]) { x.el.classList.add('paired'); s.act(x.el, 'spin', 600); s.sparkle(x.el, { n: 22 }); } s.sfx.good(); s.cheer();
    const t = trophies[found++]; t.classList.add('full'); s.put(a.pic, { at: s.where(t), w: 11 }); s.sparkle(t, { n: 10 });
    await (o.say ? s.say(o.say(a)) : s.praise()); if (found === pairs.length) { s.help(null); done(); } else busy = false;
  });
  s.ask(o.ask); await all; cards.forEach((c, i) => setTimeout(() => s.act(c.el, 'cheer', 700), i * 70)); await s.say('done'); await s.clear();
}
const same = ks => ks.map(k => [k, k]);

/* 1 · what a pair is, with nothing hidden for long */
async function pairs(s) {
  s.ui.caption('Tap the cards!'); s.asked = 'open';
  const at = row(2, { gap: 32, y: 55, pgap: 46, py: 48 }), two = ['apple', 'apple'].map((k, i) => flipCard(s, k, { at: at[i], w: 36, idle: 'bob', delay: i * 150 })); let left = 2, done; const all = new Promise(r => done = r); s.help(() => two.find(e => !e.dataset.on));
  two.forEach(e => e.onclick = () => { if (e.dataset.on) return s.act(e, 'jump'); e.dataset.on = 1; turn(s, e, true); if (--left) s.ask('tap'); else done(); }); await all; s.help(null); await s.wait(450);
  two.forEach(e => { e.classList.add('paired'); s.act(e, 'cheer', 800); s.sparkle(e); }); s.sfx.good(); await s.say('pair'); await s.clear();
  for (const ks of [['ball', 'sun', 'ball'], ['butterfly', 'frog', 'cat', 'frog']]) {
    const a = grid(ks.length, { wide: 4, tall: ks.length === 3 ? 3 : 2, gap: ks.length === 3 ? 28 : 23, y: 55, pgap: ks.length === 3 ? 31 : 44, py: 48, pdy: 30 }), twin = ks.find((k, i) => ks.indexOf(k) !== i), es = ks.map((k, i) => ({ k, el: flipCard(s, k, { at: a[i], w: ks.length === 3 ? 25 : 30, up: true, delay: i * 90 }) })); let got = 0;
    s.ask('find'); s.help(() => es.find(e => e.k === twin && !e.on)?.el);
    await new Promise(go => es.forEach(e => e.el.onclick = () => { if (e.on) return; if (e.k !== twin) { s.wrong(e.el); return s.say('again'); } e.on = true; s.sfx.count(got * 2); e.el.classList.add('paired'); s.act(e.el, 'cheer', 600); s.sparkle(e.el, { n: 14 }); if (got) s.cheer(); else s.clap(e.el); if (++got === 2) go(); })); s.help(null); await s.wait(300); await s.say('yespair'); await s.clear();
  }
}

/* 2 · the hand turns two, turns them back, and remembers */
async function show(s) {
  const at = grid(4, { wide: 4, tall: 2, gap: 23, y: 55, pgap: 44, py: 48, pdy: 30 }), ks = ['star', 'cat', 'cat', 'star'], cs = ks.map((k, i) => ({ k, el: flipCard(s, k, { at: at[i], w: 30, from: 'top', delay: i * 90 }) })), hand = async i => { s.showHand(cs[i].el); await s.wait(850); turn(s, cs[i].el, true); await s.wait(700); };
  await s.ask('show'); await hand(0); await hand(1); await s.say('notsame'); turn(s, cs[0].el, false); turn(s, cs[1].el, false); await s.wait(600);
  await hand(3); const h = s.say('same'); await s.upTo(.3); await hand(0); await h; for (const i of [0, 3]) { cs[i].el.classList.add('paired'); s.act(cs[i].el, 'cheer', 700); s.sparkle(cs[i].el); } s.sfx.good(); await s.wait(700);
  s.ask('turn'); const left = [cs[1], cs[2]]; let n = 0; s.help(() => left.find(c => !c.on)?.el); await new Promise(go => left.forEach(c => c.el.onclick = () => { if (c.on) return; c.on = true; turn(s, c.el, true); if (++n === 2) go(); })); s.help(null); await s.wait(500);
  left.forEach(c => { c.el.classList.add('paired'); s.act(c.el, 'spin', 600); }); await s.right(cs[1].el);
}

/* 3 · more and more cards */
async function boards(s) {
  const pics = shuffle(['sun', 'ball', 'butterfly', 'dog', 'kite', 'umbrella', 'rose', 'duckling', 'moon']);
  await board(s, same(pics.slice(0, 2)), { ask: 'b4', wide: 4, tall: 2, gap: 23, y: 50, w: 30, pgap: 43, py: 48, pdy: 27 });
  await board(s, same(pics.slice(2, 5)), { ask: 'b6', wide: 3, tall: 2, gap: 22, y: 49, dy: 34, w: 26, pgap: 40, py: 50, pdy: 21.500 });
  await board(s, same(pics.slice(5, 9)), { ask: 'b8', wide: 4, tall: 2, gap: 20, y: 49, dy: 34, w: 26, pgap: 36, py: 51, pdy: 17.500 });
}

/* 4 · the pictures are not the same: they belong together */
const PALS = [['rabbit', 'carrot'], ['monkey', 'banana'], ['bee', 'flower'], ['mouse', 'cheese']];
async function friends(s) {
  await board(s, PALS.slice(0, 3), { ask: 'go', say: c => PALS[c.k][0], wide: 3, tall: 2, gap: 22, y: 49, dy: 34, w: 26, pgap: 40, py: 50, pdy: 21.500 });
  await board(s, PALS, { ask: 'b8', say: c => PALS[c.k][0], wide: 4, tall: 2, gap: 20, y: 49, dy: 34, w: 26, pgap: 36, py: 51, pdy: 17.500 });
}

/* 5 · look, cover, and say what is gone */
async function gone(s) {
  const pool = shuffle(['apple', 'cap', 'shoes', 'book', 'car', 'balloon', 'bone', 'cup_b', 'kite', 'mushroom', 'football', 'carrot', 'umbrella', 'star', 'leaf']);
  for (const n of [3, 4, 5]) {
    const ks = pool.splice(0, n), at = row(n, { gap: n > 4 ? 16 : 20, y: 40, pgap: 92 / n, py: 38 }), es = ks.map((k, i) => s.put(k, { at: at[i], w: n > 4 ? 19 : 22, delay: i * 200, from: 'top', button: true, label: k, tap: () => s.act(es[i], 'jump') })); if (innerHeight > innerWidth) es.forEach(e => e.style.setProperty('--w', 84 / n - 1));
    await s.ask('look'); for (const [i, e] of es.entries()) { s.act(e, 'grow'); s.sfx.count(i); await s.wait(430); } await s.wait(500);
    const w = innerHeight > innerWidth ? 88 : 132, sheet = s.put(cloth(), { at: [50, -40, 50, -40], w, h: 40, z: 9, from: 'none' }); s.sfx.whoosh(); await s.glide(sheet, [50, 41, 50, 38], 650);
    const lost = Math.random() * n | 0; es[lost].style.visibility = 'hidden'; await s.wait(600); s.sfx.whoosh(); s.glide(sheet, [50, -40, 50, -40], 650).then(() => sheet.remove()); await s.wait(500);
    const mark = s.put('<b class="glyph" style="--c:#fff">?</b>', { at: at[lost], w: 18 }), low = row(3, { gap: 24, y: 81, pgap: 31, py: 76 });
    /* the choices: the one that is gone, one that is still here, and one that never was */
    const os = shuffle([{ k: ks[lost], ok: true }, { k: ks[(lost + 1) % n], why: 'here' }, { k: pool[0], why: 'never' }]).map((o, i) => ({ ...o, el: s.put(o.k, { at: low[i], w: 25, cls: 'paper', delay: i * 120, button: true, label: o.k }) }));
    s.ask('gone'); await choose(s, os, { onWrong: o => { if (o.why === 'here') s.act(es[(lost + 1) % n], 'jump'); return s.say(o.why); }, onRight: async o => { s.leave(mark); await s.glideTo(o.el, mark, 550); s.act(o.el, 'cheer', 700); } }); await s.praise(); await s.clear();
  }
  await s.say('mem');
}

export default {
  id: 'memory', title: 'Flip and remember', subject: 'Memory', lang: 'en', packs: ['memory', 'shared'],
  lines, praise: PRAISE, sticker: 'balloon', scene: scene.stars, steps: [pairs, show, boards, friends, gone]
};
