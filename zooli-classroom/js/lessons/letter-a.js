/* English · Letter A
   the board teaches A and its words → snapshots → find it → hear it: yes or no → trace it → write it alone → write it into words */
import { glyph, INK, shuffle } from '../stage.js';
import { choose, trace } from '../moves.js';
import { write as chalk, writeWord, sketch, drawn, colour, takeChalk, CHALK } from '../board.js';
import { practise } from '../practise.js';
import { snapshots } from '../snapshots.js';
import { LINES, PRAISE } from '../lines.js';

const word = w => `<b class="word"><span><i>${w[0].toUpperCase()}</i>${w.slice(1)}</span></b>`;
const FIRST = { ball: 'B', cat: 'C', dog: 'D', sun: 'S', bus: 'B' };
const lines = {
  ...LINES,
  open: ['Tap the chalk!', 'Hello! Tap the chalk, and it will write a letter.'],
  look: 'The chalk has a secret letter. Watch closely. Can you guess it?',
  s1: 'Down one side. Is it a slide?', s2: 'Down the other side. Is it a mountain?', s3: 'And a little line across. Now what is it?',
  col: ['Tap each picture', 'Now tap each picture, and give it colour!'],
  hi: ['', 'It is the letter A!'],
  hi2: ['', 'Apple, ant and arrow all begin with A.'],
  apple: 'A is for apple.', ant: 'A is for ant.', arrow: 'A is for arrow.',
  photos: ['Tap a photo!', 'Oh, look! Three photos! What is happening in each one? Tap one, and see!'],
  s_apple: 'Crunch, crunch! A boy is eating an apple.', s_ant: 'March, march! An ant is walking home with a leaf.', s_arrow: 'Whoosh! The arrow hits the target!', s_end: 'Apple! Ant! Arrow!',
  tr: ['Take the ant to the apple', 'The ant wants the apple! Collect the stars on the way. Put your finger on the green dot, and take the ant along the line.'],
  tr2: ['Write A again!', 'You wrote the letter A! Write it one more time.'],
  me1: ['Write A', 'Now write it all by yourself! Write the letter A.'], me2: ['Write A again!', 'Write another A.'], me3: ['One more A!', 'One more! Write your very best A.'],
  x_ant: ['Write the missing A', 'Oh! The word ant has lost its first letter. Write the A!'], x_apple: ['Write the missing A', 'Apple needs its A. Write it!'], x_arrow: ['Write the missing A', 'And arrow needs its A too.'],
  find: ['Find every A', 'So many letters on the board! Can you find every letter A?'],
  all4: 'You found them all!',
  ...Object.fromEntries('MHVBO'.split('').map(l => ['is' + l, `That is the letter ${l}. Look for A.`])),
  ...Object.fromEntries(['apple', 'ball', 'ant', 'cat', 'arrow'].map(w => ['q_' + w, [`Does ${w} begin with A?`, `${w[0].toUpperCase() + w.slice(1)}! Does ${w} begin with A?`]])),
  y_apple: 'Yes! Apple begins with A.', y_ant: 'Yes! Ant begins with A.', y_arrow: 'Yes! Arrow begins with A.',
  y_ball: 'Right! Ball begins with B.', y_cat: 'Right! Cat begins with C.',
  ...Object.fromEntries(Object.entries(FIRST).map(([w, l]) => ['b_' + w, `${w[0].toUpperCase() + w.slice(1)} begins with ${l}.`]))
};
const A_THINGS = { apple: 'apple', ant: 'ant', k_arrow: 'arrow' };

/* on the board: how A is written, and three words that begin with it */
async function lesson(s) {
  await takeChalk(s); await s.say('look');
  const A = await chalk(s, { d: ['M50 2L16 98', 'M50 2L84 98', 'M29 64H71'], box: [0, -8, 100, 116], line: 13, w: 62, at: [50, 52, 50, 46], colour: [CHALK.red, CHALK.orange, CHALK.blue], ms: 1100, before: i => s.say('s' + (i + 1)), button: true, label: 'A', tap: () => { s.act(A, 'jump'); s.say('hi'); } });
  s.sfx.magic(); s.sparkle(A, { n: 30 }); s.act(A, 'cheer', 800); await s.say('hi'); await s.wait(200);
  A.style.setProperty('--w', 40); A.style.setProperty('--h', 46.4); await s.glide(A, [17, 52, 50, 27], 700);
  const pics = [];
  for (const [i, k] of Object.keys(A_THINGS).entries()) {
    const w = A_THINGS[k], X = 45 + i * 22, P = [20, 50, 80][i], said = s.say(w), e = await sketch(s, k, { at: [X, 44, P, 56], w: 27, ms: 800, button: true, label: w }); pics.push([e, w]);
    await writeWord(s, w, { at: [X, 72, P, 70], h: 10.500, first: CHALK.yellow, ms: 900 }); await said; await s.wait(150);
  }
  let left = 3, done; const all = new Promise(r => done = r); s.help(() => pics.find(([e]) => !e.dataset.on)?.[0]);
  for (const [e, w] of pics) e.onclick = async () => { s.act(e, 'jump'); if (!e.dataset.on) { e.dataset.on = 1; left--; colour(s, e); s.sfx.magic(); } const last = !left, h = s.say(w); if (last) { s.help(null); await h; done(); } };
  s.ask('col'); await all; s.act(A, 'cheer', 800); await s.say('hi2'); await s.wait(400);
}

/* snapshots: the same three words, out in the world */
const snaps = s => snapshots(s, [
  { id: 'apple', word: '<i>a</i>pple', say: 's_apple', sound: [['munch', 850], ['munch', 2550]] },
  { id: 'ant', word: '<i>a</i>nt', say: 's_ant', sound: Array.from({ length: 12 }, (_, i) => ['step', i * 250]) },
  { id: 'arrow', word: '<i>a</i>rrow', say: 's_arrow', sound: [['whoosh', 350], ['drop', 830]] }], { outro: 's_end' });

/* the ant walks along the letter */
async function write(s) {
  const d = ['M50 0L16 100', 'M50 0L84 100', 'M29 62L71 62'], o = { d, box: '-22 -14 144 132', w: 13, size: 72, at: [50, 57, 50, 52], ink: [INK.red, INK.orange, INK.blue] };
  const apple = s.put('apple', { at: [86, 72, 82, 82], w: 22, idle: 'bob' });
  s.ask('tr'); let t = await trace(s, { ...o, carry: 'ant' });
  s.act(t, 'cheer', 800); s.right(apple, true); await s.ask('tr2'); s.leave(t);
  t = await trace(s, { ...o, faint: true }); s.act(t, 'cheer', 800); await s.right(t);
}

/* the child writes A alone, three times */
const ALONE = { d: ['M50 2L14 98', 'M50 2L86 98', 'M28 64H72'], colour: INK.yellow };
async function alone(s) {
  for (let i = 1; i <= 3; i++) {
    s.ask('me' + i); const e = await practise(s, { ...ALONE, colour: [INK.red, INK.blue, INK.green][i - 1] });
    s.right(e, true); await s.say(i === 1 ? 'hi' : 'yes' + (i + 1)); await s.clear();
  }
}

/* a board full of letters */
async function find(s) {
  /* three loose rows; the space below them stays free for the A's that are found */
  const spots = shuffle([[14, 33, 18, 26], [48, 30, 50, 30], [84, 34, 82, 26], [30, 48, 20, 45], [66, 47, 52, 49], [94, 56, 84, 45], [12, 64, 18, 64], [48, 66, 50, 68], [80, 68, 82, 64]]);
  const cs = Object.values(INK); let left = 4, over; const all = new Promise(r => over = r);
  const ls = [...'AAAAMHVBO'].map((l, i) => { const e = s.put(glyph(l, cs[i % cs.length]), { at: spots[i], w: 22, idle: 'float', delay: i * 70, button: true, label: l }); e.dataset.l = l; return e; });
  s.help(() => ls.find(e => e.dataset.l === 'A' && !e.dataset.on));
  for (const e of ls) e.onclick = async () => {
    if (e.dataset.on) return;
    if (e.dataset.l !== 'A') { s.wrong(e); return s.say('is' + e.dataset.l); }
    e.dataset.on = 1; const k = 4 - --left; s.sfx.count(k - 1); s.sparkle(e); if (left) s.clap(e); else s.cheer(); s.act(e, 'spin', 600); await s.wait(250);
    e.querySelector('.in').className = 'in'; e.style.setProperty('--w', 17); await s.glide(e, [30 + k * 8, 89, 12.5 + k * 15, 87], 500);
    if (!left && !s.fin) { s.fin = 1; s.help(null); over(); }
  };
  s.ask('find'); await all; ls.filter(e => e.dataset.on).forEach((e, i) => setTimeout(() => s.act(e, 'jump'), i * 110)); s.sfx.good(); await s.say('all4');
}

/* words with a hole in them: write the missing A */
async function missing(s) {
  for (const [k, rest] of [['ant', 'nt'], ['apple', 'pple'], ['k_arrow', 'rrow']]) {
    const w = A_THINGS[k], pic = await sketch(s, k, { at: [12, 46, 50, 26], w: 27, ms: 700 }); await writeWord(s, rest, { at: rest.length > 2 ? [68, 68, 75, 65] : [65, 67, 69, 65], h: rest.length > 2 ? 15 : 21, ms: 700 });
    s.ask('x_' + w); const e = await practise(s, { ...ALONE, at: [38, 60, 28, 60], size: 46 });
    colour(s, pic); s.act(pic, 'cheer', 800); s.right(e, true); await s.say(w); await s.wait(300); await s.clear();
  }
  await s.praise();
}

/* blow the cloud away, then listen: does it begin with A? */
async function yesNo(s) {
  for (const k of ['apple', 'ball', 'k_arrow', 'cat']) {
    const w = A_THINGS[k] || k, isA = w[0] === 'a';
    const p = drawn(s, k, { at: [50, 50, 50, 42], w: 42, idle: 'bob', button: true, label: w, tap: () => { s.act(p, 'jump'); s.say('q_' + w); } });
    const yes = s.put('<svg viewBox="0 0 24 24"><path d="m9.500 19-7-7 2.800-2.800 4.200 4.200L18.700 4.200l2.800 2.800z"/></svg>', { at: [32, 82, 28, 76], w: 25, cls: 'round', button: true, label: 'Yes', delay: 500 });
    const no = s.put('<svg viewBox="0 0 24 24"><path d="M5.500 3 12 9.500 18.500 3 21 5.500 14.500 12l6.500 6.500-2.500 2.500-6.500-6.500L5.500 21 3 18.500 9.500 12 3 5.500z"/></svg>', { at: [68, 82, 72, 76], w: 25, cls: 'round no', button: true, label: 'No', delay: 620 });
    s.ask('q_' + w);
    await choose(s, [{ el: yes, ok: isA }, { el: no, ok: !isA }], { onRight: async () => { colour(s, p); s.act(p, 'cheer', 800); const t = s.put(word(w), { at: [50, 82, 50, 60], w: 60, h: 17, z: 4 }); s.leave(yes, 200); s.leave(no, 200); await s.say('y_' + w); await s.wait(350); s.leave(t); }, onWrong: () => s.say(lines['b_' + w] ? 'b_' + w : w) });
    await s.clear();
  }
}

export default {
  id: 'letter-a', title: 'Letter A', subject: 'English', lang: 'en', packs: ['letter-a', 'shared'],
  lines, praise: PRAISE, sticker: 'kite',
  steps: [lesson, snaps, find, yesNo, write, alone, missing]
};
