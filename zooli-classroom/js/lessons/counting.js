/* Maths · Counting 1 to 5
   meet the numbers → count along → give exactly that many → how many? → numbers in order → know the numeral */
import { glyph, INK, shuffle } from '../stage.js';
import { choose, dragAll, draggable, tick } from '../moves.js';
import { tray, BALLOON } from '../art.js';
import { LINES, PRAISE } from '../lines.js';

const C = [0, INK.red, INK.orange, INK.green, INK.blue, INK.purple], num = n => glyph(n, C[n]);
const WORD = ['', 'one', 'two', 'three', 'four', 'five'];

const lines = {
  ...LINES,
  open: ['Tap the present!', "Hello! There is a present for you. Tap it!"],
  hi: 'Surprise! Numbers! Today we will count to five.',
  come: 'Look! The ducklings are coming to play.',
  five: 'Five! Five little ducklings.',
  you: ['Tap every duckling!', 'Now you count! Tap every duckling.'],
  youdid: 'You counted five ducklings!',
  f2: ['Give the rabbit 2 carrots', 'The rabbit is hungry. Give the rabbit two carrots. Then tap the green tick.'],
  f3: ['Give the monkey 3 bananas', 'Now give the monkey three bananas. Then tap the green tick.'],
  f4: ['Give the panda 4 apples', 'The panda wants four apples. Then tap the green tick.'],
  yum2: 'Yum, yum! Two carrots!', yum3: 'Yum, yum! Three bananas!', yum4: 'Yum, yum! Four apples!',
  more: 'Still hungry! Give some more.', less: "That's too many! Take one back.",
  h3: ['How many frogs?', 'How many frogs can you see? Tap the number.'],
  h5: ['How many ladybirds?', 'How many ladybirds can you see? Tap the number.'],
  h4: ['How many butterflies?', 'How many butterflies can you see? Tap the number.'],
  help: "Let's count them together.",
  t: ['Put the numbers on the train', 'The train has lost some numbers! Put them back in order.'],
  toot: 'One, two, three, four, five! Off we go!',
  ...Object.fromEntries([1, 2, 3, 4, 5].flatMap(n => [[`p${n}`, [`Pop number ${n}!`, `Pop number ${WORD[n]}!`]], [`is${n}`, `That is ${WORD[n]}.`]]))
};

/* 1 · a present full of numbers */
async function present(s) {
  const box = s.put('gift', { at: [50, 58], w: 46, idle: 'sway', label: 'Present', button: true });
  s.ui.caption('Tap the present!'); s.asked = 'open'; s.help(() => box);
  await new Promise(go => box.onclick = () => { box.onclick = null; go(); });
  s.help(null); s.ui.caption(''); s.sfx.pop(); s.act(box, 'jump', 700); await s.wait(420);
  s.sfx.magic(); s.sparkle(box, { n: 60, power: 1.6 }); s.leave(box);
  const spots = [[14, 62, 20, 42], [32, 46, 50, 34], [50, 62, 80, 42], [68, 46, 32, 62], [86, 62, 68, 62]];
  const ns = [1, 2, 3, 4, 5].map((n, i) => { const e = s.put(num(n), { at: [50, 58], w: 27, button: true, label: WORD[n], tap: () => { s.act(e, 'jump'); s.say('n' + n); } }); s.glide(e, spots[i], 700); return e; });
  await s.say('hi');
  for (let n = 1; n <= 5; n++) { s.sfx.count(n - 1); s.act(ns[n - 1], 'jump', 700); s.sparkle(ns[n - 1], { n: 10 }); await s.say('n' + n); }
  await s.wait(300);
}

/* 2 · ducklings walk in one by one, then the child counts them */
const DUCKS = [[13, 74, 18, 80], [31, 80, 50, 84], [49, 74, 82, 80], [67, 80, 33, 66], [85, 74, 67, 66]];
async function ducklings(s) {
  s.say('come').then(() => 0); await s.wait(1500);
  let big; const ducks = [];
  for (let n = 1; n <= 5; n++) {
    ducks.push(s.put('duckling', { at: DUCKS[n - 1], w: 25, from: 'left', ms: 1000, idle: 'bob', button: true, label: 'duckling' }));
    await s.wait(950); if (big) s.leave(big, 200);
    big = s.put(num(n), { at: [50, 40, 50, 38], w: 34 }); s.sfx.count(n - 1); s.act(ducks[n - 1], 'jump'); await s.say('n' + n);
  }
  await s.say('five'); await s.wait(250); s.leave(big);
  let n = 0, done; const all = new Promise(r => done = r);
  s.help(() => ducks.find(d => !d.dataset.on));
  for (const d of ducks) d.onclick = async () => {
    s.act(d, 'jump'); if (d.dataset.on) return s.sfx.boing();
    d.dataset.on = 1; const k = ++n; s.tag(d, k); s.sfx.count(k - 1); s.sparkle(d, { n: 12 });
    const ok = s.say('n' + k); if (k === 5) { s.help(null); await ok; done(); }
  };
  s.ask('you'); await all;
  s.put(num(5), { at: [50, 40, 50, 38], w: 34 }); ducks.forEach((d, i) => setTimeout(() => s.act(d, 'jump'), i * 90));
  await s.right(ducks[2], true); await s.say('youdid');
}

/* 3 · give exactly this many: the child decides when it is enough */
async function feed(s) {
  for (const [who, food, want] of [['rabbit', 'carrot', 2], ['monkey', 'banana', 3], ['panda', 'apple', 4]]) {
    const pal = s.put(who, { at: [22, 60, 28, 46], w: 46, idle: 'bob', from: 'left' });
    const sign = s.put(num(want), { at: [44, 38, 70, 34], w: 24, delay: 500 });
    const mat = s.put(tray(), { at: [30, 88, 40, 72], w: 66, h: 17, delay: 300, z: 1 });
    const inBowl = [], pile = [];
    const slot = i => [30 + (i - 2) * 7, 88, 40 + (i - 2) * 13, 71.5];
    const at = i => [62 + (i % 3) * 12.5, 44 + (i / 3 | 0) * 23, 22 + (i % 3) * 28, 84 + (i / 3 | 0) * 9 - (i % 3 === 1 ? 1 : 0)];
    let ok, over = false; const fed = new Promise(r => ok = r);
    const recount = () => { inBowl.forEach((f, i) => { s.place(f, slot(i)); s.tag(f, i + 1); }); go.classList.toggle('dim', !inBowl.length); };
    const give = f => {
      if (inBowl.length >= 5) return false;
      inBowl.push(f); f.style.transition = 'left .35s, top .35s, transform .35s'; setTimeout(recount); f.style.setProperty('--w', 11);
      s.sfx.count(inBowl.length - 1); s.say('n' + inBowl.length); return true;
    };
    for (let i = 0; i < 6; i++) {
      const f = s.put(food, { at: at(i), w: 16, delay: 500 + i * 80, button: true, label: food }); pile.push(f);
      draggable(s, f, () => [pal, mat], () => give(f));
      /* a tap gives it, and a tap on one already given takes it back */
      f.addEventListener('click', e => {
        if (over || f.dataset.dragged) return;
        if (inBowl.includes(f)) { inBowl.splice(inBowl.indexOf(f), 1); delete f.dataset.done; f.querySelector('.tag')?.remove(); f.style.setProperty('--w', 16); s.place(f, at(i)); s.sfx.drop(); recount(); }
        else if (!f.dataset.done && give(f)) f.dataset.done = 1;
        f.classList.remove('picked'); e.stopImmediatePropagation();
      }, true);
    }
    const go = tick(s, [89, 86, 88, 72], 17, async () => {
      if (over || !inBowl.length) return;
      if (inBowl.length === want) { over = true; return ok(); }
      s.wrong(pal); await s.say(inBowl.length < want ? 'more' : 'less');
    });
    go.classList.add('dim');
    s.help(() => inBowl.length === want ? go : inBowl.length < want ? [pile.find(f => !inBowl.includes(f)), pal] : inBowl[inBowl.length - 1]);
    s.ask('f' + want); await fed; s.help(null); go.onclick = null;
    s.act(sign, 'grow'); s.sfx.good();
    for (const f of inBowl) { s.glideTo(f, pal, 380); await s.wait(300); s.sfx.munch(); s.act(pal, 'munch', 500); s.leave(f, 200); await s.wait(260); }
    s.right(pal, true); await s.say('yum' + want); await s.clear();
  }
}

/* 4 · how many? Tapping the animals helps to count them */
async function howMany(s) {
  const spots = [[16, 46, 20, 38], [36, 58, 50, 46], [55, 44, 80, 37], [74, 58, 28, 56], [88, 42, 74, 56]];
  for (const [who, n, others] of [['frog', 3, [2, 5]], ['k_ladybird', 5, [4, 3]], ['butterfly', 4, [1, 3]]]) {
    const pals = spots.slice(0, n).map((p, i) => s.put(who, { at: p, w: 21, delay: i * 140, idle: who === 'butterfly' ? 'float' : 'bob', button: true, label: who.replace('k_', '') }));
    let c = 0; pals.forEach(p => p.onclick = () => { if (!p.dataset.on) { p.dataset.on = 1; s.tag(p, ++c); s.sfx.count(c - 1); s.say('n' + c); } s.act(p, 'jump'); });
    const opts = [n, ...others].sort().map((k, i) => ({ k, ok: k === n, el: s.put(num(k), { at: [28 + i * 22, 86, 20 + i * 30, 80], w: 24, delay: 700 + i * 120, button: true, label: WORD[k], cls: 'ans' }) }));
    s.ask('h' + n);
    await choose(s, opts, {
      onWrong: async () => {
        await s.say('help'); pals.forEach(p => { p.dataset.on = 1; p.querySelector('.tag')?.remove(); });
        for (let i = 0; i < n; i++) { s.tag(pals[i], i + 1); s.act(pals[i], 'jump'); s.sfx.count(i); await s.say('n' + (i + 1)); }
        return true;
      },
      onRight: async () => { pals.forEach((p, i) => setTimeout(() => s.act(p, 'jump'), i * 100)); await s.say('n' + n); await s.praise(); }
    });
    await s.clear();
  }
}

/* 5 · the number train */
async function train(s) {
  const X = i => [22 + i * 15.5, 60, i < 3 ? 26 + i * 27 : 26 + (i - 2.5) * 27, i < 3 ? 44 : 60];
  const loco = s.put('engine', { at: [8.5, 58, 14, 27], w: 24, from: 'right', ms: 1300, z: 2 });
  const cars = [1, 2, 3, 4, 5].map((n, i) => s.put('carriage', { at: X(i), w: 23, from: 'right', ms: 1300 }));
  s.sfx.chuff(); await s.wait(1100);
  const lost = [2, 4, 5], places = [], items = [];
  cars.forEach((c, i) => {
    const n = i + 1, at = X(i), up = [at[0], at[1] - 17, at[2], at[3] - 7.5];
    if (lost.includes(n)) { const p = s.put('<i></i>', { at: up, w: 15, cls: 'slot', button: true, label: 'empty place ' + n }); p.dataset.n = n; places.push(p); }
    else s.put(num(n), { at: up, w: 17 });
  });
  shuffle(lost).forEach((n, i) => { const e = s.put(num(n), { at: [30 + i * 20, 86, 24 + i * 26, 82], w: 21, button: true, label: WORD[n], delay: 200 + i * 120 }); items.push({ el: e, n, to: places.find(p => +p.dataset.n === n) }); });
  s.ask('t');
  await dragAll(s, items, places, { onPlace: async (it, p) => { p.classList.add('full'); p.dataset.full = 1; it.el.style.setProperty('--w', 17); await s.say('n' + it.n); }, onWrong: it => s.say('is' + it.n).then(ok => ok && s.say('again')) });
  await s.praise(); s.say('toot');
  for (let i = 0; i < 5; i++) { s.act(cars[i], 'jump'); s.sfx.count(i); await s.wait(420); }
  await s.wait(500); s.sfx.chuff();
  [...s.el.children].forEach(e => { e.style.transition = 'transform 2.4s cubic-bezier(.6,0,.9,.6)'; e.style.setProperty('--dx', '-130vw'); });
  void loco; await s.wait(2300);
}

/* 6 · pop the right balloon */
async function balloons(s) {
  const spots = shuffle([[14, 50, 20, 38], [32, 66, 52, 48], [50, 48, 80, 38], [68, 66, 26, 68], [86, 50, 74, 68]]);
  const bs = [1, 2, 3, 4, 5].map((n, i) => { const e = s.put(`<img src="assets/img/redballoon.webp" alt="" style="filter:${BALLOON[i]}"><i class="onballoon">${n}</i>`, { at: spots[i], w: 32, idle: 'float', from: 'bottom', ms: 1200, delay: i * 120, button: true, label: WORD[n] }); return { n, el: e }; });
  await s.wait(700);
  for (const n of [3, 1, 5, 4]) {
    const left = bs.filter(b => !b.gone); s.ask('p' + n);
    await choose(s, left.map(b => ({ ...b, ok: b.n === n })), { onWrong: o => s.say('is' + o.n), onRight: async o => { bs.find(b => b.n === n).gone = 1; s.sfx.pop(); s.sparkle(o.el, { n: 34, power: 1.2, kind: 'dot' }); s.leave(o.el, 180); await s.praise(); } });
    bs.forEach(b => b.el.classList.remove('dim', 'glow'));
  }
}

export default {
  id: 'counting', title: 'Counting 1 to 5', subject: 'Maths', lang: 'en', bg: { src: 'meadow', at: '50% 38%' }, packs: ['counting', 'shared'],
  lines, praise: PRAISE, party: ['duckling', 'rabbit', 'monkey', 'panda', 'frog', 'k_ladybird', 'butterfly', 'carrot'],
  steps: [present, ducklings, feed, howMany, train, balloons]
};
