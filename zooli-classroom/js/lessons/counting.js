/* Maths · Counting 1 to 5
   the board teaches each number → trace it → count along → count and write alone → give exactly that many */
import { glyph, INK, onBoard } from '../stage.js';
import { draggable, tick, trace } from '../moves.js';
import { tray } from '../art.js';
import { write, sketch, drawn, colour, takeChalk, DIGIT } from '../board.js';
import { practise } from '../practise.js';
import { LINES, PRAISE } from '../lines.js';

const C = [0, INK.red, INK.orange, INK.green, INK.blue, INK.purple], num = n => glyph(n, C[n]);
const WORD = ['', 'one', 'two', 'three', 'four', 'five'];
const THINGS = ['', ['sun', 'sun'], ['bluebird', 'birds'], ['flower', 'flowers'], ['ball', 'balls'], ['star', 'stars']];

const lines = {
  ...LINES,
  open: ['Tap the chalk!', 'Hello! Tap the chalk, and it will write for you.'],
  hi: 'Look at the blackboard! Today we will count to five.',
  ...Object.fromEntries([1, 2, 3, 4, 5].flatMap(n => [[`b${n}`, `This is number ${WORD[n]}.`], [`c${n}`, n === 1 ? ['Tap the sun!', 'Here is one sun. Tap it!'] : [`Count the ${THINGS[n][1]}`, `Now you count the ${THINGS[n][1]}. Tap each one.`]], [`e${n}`, `${WORD[n][0].toUpperCase() + WORD[n].slice(1)} ${THINGS[n][1]}!`], [`w${n}`, [`Write number ${n}`, n === 1 ? 'Your turn to write! Start at the green dot. Write one.' : `Now write ${WORD[n]}.`]]])),
  all: 'One, two, three, four, five! You know them all.',
  come: 'Look! The ducklings are coming to play.',
  five: 'Five! Five little ducklings.',
  you: ['Tap every duckling!', 'Now you count! Tap every duckling.'],
  youdid: 'You counted five ducklings!',
  f2: ['Give the rabbit 2 carrots', 'The rabbit is hungry. Give the rabbit two carrots. Then tap the green tick.'],
  f3: ['Give the monkey 3 bananas', 'Now give the monkey three bananas. Then tap the green tick.'],
  f4: ['Give the panda 4 apples', 'The panda wants four apples. Then tap the green tick.'],
  yum2: 'Yum, yum! Two carrots!', yum3: 'Yum, yum! Three bananas!', yum4: 'Yum, yum! Four apples!',
  more: 'Still hungry! Give some more.', less: "That's too many! Take one back.",
  m1: ['How many ducklings?', 'How many ducklings? Write the number, all by yourself!'], m2: ['How many frogs?', 'How many frogs are there? Write the number!'], m3: ['How many butterflies?', 'How many butterflies? Write the number!'],
  m4: ['How many apples?', 'How many apples? Write the number!'], m5: ['How many ladybirds?', 'How many ladybirds? Write the number!']
};

/* 1 · on the board: the chalk writes a number and draws that many things; the child counts them into colour */
const SPOT = { 1: [[68, 50, 50, 62]], 2: [[58, 50, 28, 62], [82, 50, 72, 62]], 3: [[56, 38, 24, 56], [82, 38, 76, 56], [69, 66, 50, 73]], 4: [[57, 36, 27, 55], [81, 36, 73, 55], [57, 67, 27, 75], [81, 67, 73, 75]], 5: [[52, 36, 18, 55], [70, 36, 50, 55], [88, 36, 82, 55], [60, 67, 33, 74], [79, 67, 67, 74]] };
async function lesson(s) {
  await takeChalk(s); await s.say('hi'); const row = [];
  for (let n = 1; n <= 5; n++) {
    const said = s.say('b' + n), big = await write(s, { d: DIGIT[n], box: [0, -6, 100, 112], line: 13, w: 40, at: [22, 48, 50, 30], colour: onBoard(C[n]), ms: n > 3 ? 650 : 1100 }); await said;
    const pics = []; for (const at of SPOT[n]) { s.sfx.count(pics.length); const e = await sketch(s, THINGS[n][0], { at, w: n > 3 ? 25 : 30, ms: 620, button: true, label: THINGS[n][0] }); pics.push(e); }
    let k = 0, done; const all = new Promise(r => done = r); s.help(() => pics.find(p => !p.dataset.on));
    for (const p of pics) p.onclick = async () => { s.act(p, 'jump'); if (p.dataset.on) return s.sfx.boing(); p.dataset.on = 1; const q = ++k; colour(s, p); s.tag(p, q); s.sfx.count(q - 1); const h = s.say('n' + q); if (q === n) { s.help(null); await h; done(); } };
    s.ask('c' + n); await all; pics.forEach((p, i) => setTimeout(() => s.act(p, 'jump'), i * 90)); await s.say('e' + n); await s.wait(250); s.ui.caption('');
    pics.forEach(p => s.leave(p)); big.style.setProperty('--w', 12.5); big.style.setProperty('--h', 14); s.glide(big, [18 + n * 10.7, 88, 2 + n * 16, 89], 600); row.push(big); await s.wait(650);
  }
  s.say('all'); for (const [i, e] of row.entries()) { s.glide(e, [14 + i * 18, 52, 14 + i * 18, 50], 500); e.style.setProperty('--w', 24); e.style.setProperty('--h', 26.9); } await s.wait(700);
  for (const [i, e] of row.entries()) { s.act(e, 'jump'); s.sfx.count(i); s.sparkle(e, { n: 10 }); await s.wait(420); } await s.wait(700);
}

/* 2 · the child writes each number with a finger */
async function writing(s) {
  for (let n = 1; n <= 5; n++) {
    s.ask('w' + n); const t = await trace(s, { d: DIGIT[n], box: '-14 -12 128 128', w: 13, size: 68, at: [50, 56, 50, 50], ink: C[n] });
    s.act(t, 'cheer', 700); s.right(t, true); await s.say('n' + n); await s.clear();
  }
  await s.praise();
}

/* 3 · ducklings walk in one by one, then the child counts them */
const DUCKS = [[13, 74, 18, 80], [31, 80, 50, 84], [49, 74, 82, 80], [67, 80, 33, 66], [85, 74, 67, 66]];
async function ducklings(s) {
  s.say('come').then(() => 0); await s.wait(1500);
  let big; const ducks = [];
  for (let n = 1; n <= 5; n++) {
    ducks.push(drawn(s, 'duckling', { at: DUCKS[n - 1], w: 25, from: 'left', ms: 1000, idle: 'bob', button: true, label: 'duckling' }));
    await s.wait(950); if (big) s.leave(big, 200);
    big = s.put(num(n), { at: [50, 40, 50, 38], w: 34 }); s.sfx.count(n - 1); s.act(ducks[n - 1], 'jump'); await s.say('n' + n);
  }
  await s.say('five'); await s.wait(250); s.leave(big);
  let n = 0, done; const all = new Promise(r => done = r);
  s.help(() => ducks.find(d => !d.dataset.on));
  for (const d of ducks) d.onclick = async () => {
    s.act(d, 'jump'); if (d.dataset.on) return s.sfx.boing();
    d.dataset.on = 1; const k = ++n; colour(s, d); s.tag(d, k); s.sfx.count(k - 1); s.sparkle(d, { n: 12 });
    const ok = s.say('n' + k); if (k === 5) { s.help(null); await ok; done(); }
  };
  s.ask('you'); await all;
  s.put(num(5), { at: [50, 40, 50, 38], w: 34 }); ducks.forEach((d, i) => setTimeout(() => s.act(d, 'jump'), i * 90));
  await s.right(ducks[2], true); await s.say('youdid');
}

/* 4 · count the pictures and write how many, with nothing to trace */
async function countAndWrite(s) {
  const spots = { 1: [[25, 52, 50, 24]], 2: [[14, 50, 30, 24], [36, 50, 70, 24]], 3: [[14, 40, 20, 22], [36, 40, 50, 27], [25, 70, 80, 22]], 4: [[14, 38, 14, 22], [36, 38, 38, 27], [14, 70, 62, 22], [36, 70, 86, 27]], 5: [[12, 36, 14, 19], [36, 36, 50, 19], [24, 54, 86, 19], [12, 73, 32, 32], [36, 73, 68, 32]] };
  for (const [n, who] of [[2, 'frog'], [1, 'duckling'], [3, 'butterfly'], [5, 'k_ladybird'], [4, 'apple']]) {
    const pals = spots[n].map((at, i) => drawn(s, who, { at, w: n > 3 ? 20 : 24, delay: i * 140, button: true, label: who.replace('k_', '') }));
    let c = 0; pals.forEach(p => p.onclick = () => { if (!p.dataset.on) { p.dataset.on = 1; colour(s, p); s.tag(p, ++c); s.sfx.count(c - 1); s.say('n' + c); } s.act(p, 'jump'); });
    s.ask('m' + n); const e = await practise(s, { d: DIGIT[n], also: n === 1 ? [['M50 4V96']] : n === 4 ? [['M40 6L14 60H88', 'M64 10V96']] : [], not: Object.keys(DIGIT).filter(k => +k !== n).map(k => DIGIT[k]), at: [72, 55, 50, 66], size: 60, colour: C[n] });
    pals.forEach((p, i) => { colour(s, p); setTimeout(() => s.act(p, 'jump'), i * 100); }); s.right(e, true); await s.say('n' + n); await s.praise(); await s.clear();
  }
}

/* 5 · give exactly this many: the child decides when it is enough */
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

export default {
  id: 'counting', title: 'Counting 1 to 5', subject: 'Maths', lang: 'en', packs: ['counting', 'shared'],
  lines, praise: PRAISE, party: ['duckling', 'rabbit', 'monkey', 'panda', 'frog', 'k_ladybird', 'butterfly', 'carrot'],
  steps: [lesson, writing, ducklings, countAndWrite, feed]
};
