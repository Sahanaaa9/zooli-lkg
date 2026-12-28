/* Maths · Counting 1 to 5
   the board teaches each number → snapshots → hatch and count the ducklings → give exactly that many → trace it → count and write alone */
import { glyph, INK, onBoard } from '../stage.js';
import { draggable, tick, trace } from '../moves.js';
import { tray } from '../art.js';
import { write, sketch, drawn, colour, takeChalk, peek, DIGIT } from '../board.js';
import { practise } from '../practise.js';
import { snapshots } from '../snapshots.js';
import { LINES, PRAISE } from '../lines.js';

const C = [0, INK.red, INK.orange, INK.green, INK.blue, INK.purple], num = n => glyph(n, C[n]);
const WORD = ['', 'one', 'two', 'three', 'four', 'five'];
const THINGS = ['', ['sun', 'sun'], ['bluebird', 'birds'], ['flower', 'flowers'], ['ball', 'balls'], ['star', 'stars']];

/* who rides along each number, and why */
const RIDE = { 1: ['bee', 'This bee loves stars! Start at the green dot, and fly the bee along number one.'], 2: ['duckling', 'The duckling swims along number two. Catch every star!'], 3: ['butterfly', 'Round and round again! Fly the butterfly along number three.'], 4: ['car', 'Vroom! Drive the car along number four.'], 5: ['football', 'Roll the ball along number five. Get all the stars!'] };
const lines = {
  ...LINES,
  open: ['Tap the chalk!', 'Hello, hello! Are you ready to count? Tap the chalk, and watch the magic!'],
  dust: ['Rub to find out!', 'Ooh, look! Something is hiding! Rub, rub, rub, and find out!'],
  hi: "Wow! Numbers! They were hiding! Let's see what they can do!",
  ...Object.fromEntries([1, 2, 3, 4, 5].flatMap(n => [[`b${n}`, `This is number ${WORD[n]}.`], [`c${n}`, n === 1 ? ['Tap the sun!', 'Here is one sun. Tap it!'] : [`Count the ${THINGS[n][1]}`, `Now you count the ${THINGS[n][1]}. Tap each one.`]], [`e${n}`, `${WORD[n][0].toUpperCase() + WORD[n].slice(1)} ${THINGS[n][1]}!`], [`w${n}`, [`Write number ${n}`, RIDE[n][1]]]])),
  all: 'One, two, three, four, five! Wow! You know them all!',
  photos: ['Tap a photo!', 'Wow, look, five photos! What is happening? Tap one, and see!'],
  s1: 'One sun is coming up! Good morning!', s2: 'Two birds are flying in the sky.', s3: 'Three flowers are opening. One, two, three!', s4: 'Four balls are jumping. Up and down!', s5: 'Five stars are shining at night.',
  eggs: ['Tap an egg!', 'Ooh, look! Five eggs! Who could be inside? Tap an egg, and see!'],
  five: 'Quack, quack! Wow! Five little ducklings!',
  f2: ['Give the rabbit 2 carrots', 'The rabbit is so hungry! Give the rabbit two carrots! Then tap the green tick!'],
  f3: ['Give the monkey 3 bananas', 'Ooh, a hungry monkey! Give the monkey three bananas! Then tap the green tick!'],
  f4: ['Give the panda 4 apples', 'Look, a hungry panda! Give the panda four apples! Then tap the green tick!'],
  yum2: 'Yum, yum! Two carrots!', yum3: 'Yum, yum! Three bananas!', yum4: 'Yum, yum! Four apples!',
  more: 'Still hungry! More, more, more!', less: "Ha ha! That's too many! Take one back!",
  m1: ['How many ducklings?', 'How many ducklings? Write the number, all by yourself!'], m2: ['How many frogs?', 'Ribbit, ribbit! How many frogs? Write the number!'], m3: ['How many butterflies?', 'Ooh, butterflies! How many? Write the number!'],
  m4: ['How many apples?', 'Yummy apples! How many? Write the number!'], m5: ['How many ladybirds?', 'Look, ladybirds! How many? Write the number!']
};

/* on the board: the chalk writes a number and draws that many things; the child counts them into colour */
const SPOT = { 1: [[68, 50, 50, 62]], 2: [[58, 50, 28, 62], [82, 50, 72, 62]], 3: [[56, 38, 24, 56], [82, 38, 76, 56], [69, 66, 50, 73]], 4: [[57, 36, 27, 55], [81, 36, 73, 55], [57, 67, 27, 75], [81, 67, 73, 75]], 5: [[52, 36, 18, 55], [70, 36, 50, 55], [88, 36, 82, 55], [60, 67, 33, 74], [79, 67, 67, 74]] };
async function lesson(s) {
  await takeChalk(s);
  const hidden = [1, 2, 3, 4, 5].map((n, i) => s.put(num(n), { at: [[32, 42], [50, 38], [68, 44], [41, 68], [60, 69]][i].concat([[26, 40], [50, 37], [74, 41], [36, 56], [64, 57]][i]), w: 21, from: 'none', idle: 'bob' }));
  s.ask('dust'); await peek(s, { at: [50, 54, 50, 47], w: 84, h: 62 }); s.ui.caption(''); hidden.forEach((e, i) => setTimeout(() => { s.act(e, 'jump'); s.sfx.count(i); }, i * 160)); await s.say('hi'); await s.clear();
  const row = [];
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

/* snapshots: one sun comes up, two birds fly, three flowers open... */
const snaps = s => snapshots(s, [1, 2, 3, 4, 5].map(n => ({ id: 'n' + n, word: `<i style="color:${C[n]}">${n}</i>`, label: `photo ${n}`, say: 's' + n, sound: [0, [['magic', 500]], [['whoosh', 200], ['whoosh', 1400]], [['pop', 250], ['pop', 700], ['pop', 1150]], [['boing', 100], ['boing', 900], ['boing', 1800]], Array.from({ length: 5 }, (_, i) => ['count', 200 + i * 350, i])][n] })));

/* the child writes each number with a finger */
async function writing(s) {
  for (let n = 1; n <= 5; n++) {
    s.ask('w' + n); const t = await trace(s, { carry: RIDE[n][0], d: DIGIT[n], box: '-14 -12 128 128', w: 13, size: 68, at: [50, 56, 50, 50], ink: C[n] });
    s.act(t, 'cheer', 700); s.right(t, true); await s.say('n' + n); await s.clear();
  }
  await s.praise();
}

/* five eggs: each tap counts one, and shows who was inside */
const DUCKS = [[13, 64, 18, 66], [31, 72, 50, 72], [49, 64, 82, 66], [67, 72, 33, 48], [85, 64, 67, 48]];
const EGG = '<svg viewBox="0 0 100 120"><path d="M50 6C78 6 92 48 92 74A42 40 0 0 1 8 74C8 48 22 6 50 6z" fill="#fff6dc" stroke="#d9b277" stroke-width="4"/><g fill="#ffc9a0"><circle cx="34" cy="50" r="7"/><circle cx="64" cy="38" r="5"/><circle cx="68" cy="78" r="8"/><circle cx="36" cy="88" r="5"/></g><path class="crack" d="M8 66L26 56L40 72L54 54L68 72L80 58L92 68" fill="none" stroke="#8a5426" stroke-width="4" stroke-linejoin="round" opacity="0"/></svg>';
async function ducklings(s) {
  const eggs = DUCKS.map((at, i) => s.put(EGG, { at, w: 21, h: 25, from: 'top', delay: i * 160, idle: 'sway', button: true, label: 'egg' })); let n = 0, done; const all = new Promise(r => done = r), ducks = [];
  s.help(() => eggs.find(e => !e.dataset.on));
  eggs.forEach((e, i) => e.onclick = async () => {
    if (e.dataset.on) return; e.dataset.on = 1; const k = ++n; s.sfx.tap(); e.querySelector('.crack').setAttribute('opacity', 1); s.act(e, 'no', 420); await s.wait(430);
    s.sfx.pop(); s.sparkle(e, { n: 20, colours: ['#fff6dc', '#ffe46b', '#fff'] }); s.leave(e, 200);
    const d = s.put('duckling', { at: DUCKS[i], w: 25, idle: 'bob', button: true, label: 'duckling', tap: () => { s.act(d, 'jump'); s.sfx.boing(); } }); ducks.push(d); s.tag(d, k); s.sfx.count(k - 1);
    const h = s.say('n' + k); if (k === 5) { s.help(null); await h; done(); }
  });
  s.ask('eggs'); await all; s.put(num(5), { at: [50, 36, 50, 26], w: 32 }); ducks.forEach((d, i) => setTimeout(() => s.act(d, 'jump'), i * 90));
  await s.say('five'); await s.praise();
}

/* a 3 is open on the left, a 5 is open on the right */
const EMPTY = { 3: [[0, .22, .32, .42]], 5: [[.68, .17, 1, .31]] };
/* count the pictures and write how many, with nothing to trace */
async function countAndWrite(s) {
  const spots = { 1: [[25, 52, 50, 24]], 2: [[14, 50, 30, 24], [36, 50, 70, 24]], 3: [[14, 40, 20, 22], [36, 40, 50, 27], [25, 70, 80, 22]], 4: [[14, 38, 14, 22], [36, 38, 38, 27], [14, 70, 62, 22], [36, 70, 86, 27]], 5: [[12, 36, 14, 19], [36, 36, 50, 19], [24, 54, 86, 19], [12, 73, 32, 32], [36, 73, 68, 32]] };
  for (const [n, who] of [[2, 'frog'], [1, 'duckling'], [3, 'butterfly'], [5, 'k_ladybird'], [4, 'apple']]) {
    const pals = spots[n].map((at, i) => drawn(s, who, { at, w: n > 3 ? 20 : 24, delay: i * 140, button: true, label: who.replace('k_', '') }));
    let c = 0; pals.forEach(p => p.onclick = () => { if (!p.dataset.on) { p.dataset.on = 1; colour(s, p); s.tag(p, ++c); s.sfx.count(c - 1); s.say('n' + c); } s.act(p, 'jump'); });
    s.ask('m' + n); const e = await practise(s, { d: DIGIT[n], also: n === 1 ? [['M50 4V96']] : n === 4 ? [['M40 6L14 60H88', 'M64 10V96']] : [], not: Object.keys(DIGIT).filter(k => +k !== n).map(k => DIGIT[k]), empty: EMPTY[n], at: [72, 55, 50, 66], size: 60, colour: C[n] });
    pals.forEach((p, i) => { colour(s, p); setTimeout(() => s.act(p, 'jump'), i * 100); }); s.right(e, true); await s.say('n' + n); await s.praise(); await s.clear();
  }
}

/* give exactly this many: the child decides when it is enough */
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
  lines, praise: PRAISE, sticker: 'panda',
  steps: [lesson, snaps, ducklings, feed, writing, countAndWrite]
};
