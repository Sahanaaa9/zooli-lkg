/* Complete the missing part · Shapes and familiar things
   the wind takes a wing → the hand mends the house → choose the piece that fits, then puzzles of four → draw the missing shape in chalk → look, remember, what is gone? */
import { shuffle, INK } from '../stage.js';
import { trace } from '../moves.js';
import { write, CHALK } from '../board.js';
import { cloth, scene } from '../props.js';
import { cut, canvasThing, spotOn, fill, demo } from '../extras.js';
import { LINES, PRAISE } from '../lines.js';

/* where the pieces are, in percent of each picture */
const PART = {
  butterfly: [[53.500, 36], [58, 24], [70, 8], [101, 6], [101, 48], [92, 98], [76, 98], [58, 85], [53.500, 63]], house: [[0, 47], [28, 9], [62, 13], [62, 5], [80, 5], [80, 18], [101, 45], [98, 50], [57, 54], [33, 22], [5, 51]], flower: { round: [48, 31.500, 34, 32.500] },
  car: { round: [55.500, 70.500, 10.500, 13] }, cat: [[76.500, 60], [73, 42], [97, 38], [99, 70], [92, 86], [79, 91], [79, 76]], elephant: [[69, 16], [84, 6], [101, 28], [101, 40], [80, 60], [71, 52]], umbrella: [[53, 38], [59, 41], [44, 76], [40, 100], [15, 100], [15, 70], [34, 72]],
  rabbit: [[24, 0], [83, 0], [79, 27], [68, 30], [56, 28], [46, 33], [38, 33], [24, 22]], bus: { round: [45.500, 72.500, 10, 12.500] }, mango: [[52, 0], [96, 0], [96, 30], [80, 29], [64, 16], [52, 15]]
};
const lines = {
  ...LINES,
  open: ['Tap the butterfly!', 'Wow! What a pretty butterfly! Tap her to say hello!'], wind: 'Oh no! The wind took her wing!', back: ['Tap the wing!', 'She cannot fly with one wing. Tap the wing to bring it back!'], fly: 'Hooray! Now she is whole again, and she can fly!',
  show: ['What is missing?', 'Look at the house. Something is missing. The roof! Watch, it fits just here.'], turn: ['Find the missing part', 'Yay, your turn! What is missing from the flower? Drag it to its place!'],
  f_flower: 'Hooray! The flower has its petals back!', f_car: 'Vroom! Four good wheels again!', f_cat: 'Meow! There is the tail!', f_elephant: 'Now the elephant can hear you!', f_umbrella: 'Now you can hold the umbrella!', f_rabbit: 'The rabbit has two long ears!', f_bus: 'Beep beep! The bus can go!', f_mango: 'The mango has its leaf!', f_butterfly: 'The butterfly has two wings again!', f_house: 'A roof for the house!',
  q_car: ['Which piece fits the car?', 'The car cannot go! Which piece fits?'], q_cat: ['Which piece fits the cat?', 'Something is missing from the cat. Which piece fits?'], q_umbrella: ['Which piece fits the umbrella?', 'How can we hold this umbrella? Find the missing piece.'],
  no: 'Ooh, almost! Look at the shape of the empty place!',
  puz: ['Put the puzzle together', 'Oh wow! This picture is in four pieces! Put them all together!'], puz2: ['One more puzzle!', 'Woo hoo! Here is one more puzzle!'], whole: 'Hooray! All the pieces fit! What a beautiful picture!',
  d_house: ['Draw the roof', 'This house has no roof! Draw a triangle on top.'], d_wheel: ['Draw the wheel', 'This wagon needs a wheel. Draw a circle.'], d_window: ['Draw the window', 'And this wall needs a window. Draw a square.'], drew_house: 'A triangle roof! Now it is a house.', drew_wheel: 'A round wheel! Now it can roll.', drew_window: 'A square window! Now the light comes in.',
  look: ['Look carefully!', 'Look carefully at the picture! Can you remember it?'], gone: ['What is gone?', 'Oh no! Something is gone! What was there?'], mem: 'Wow! You remembered! What super eyes!'
};
const SIZE = 56;
/* a picture with holes, standing on the board */
async function broken(s, name, at, size = SIZE) {
  const c = await cut(name, [PART[name]]), pic = canvasThing(s, c.base, { at, w: size, z: 2 }); return { name, pic, part: c.parts[0], hole: spotOn(s, pic, c.parts[0].box), size };
}
/* a loose piece, just as big as its place */
const piece = (s, p, at, size, o = {}) => canvasThing(s, p.cv, { at, w: size * p.box[2] / 100, h: size * p.box[3] / 100, button: true, label: 'Piece', idle: 'bob', ...o });
async function mended(s, b, bits) { bits.forEach(e => e && s.leave(e, 200)); b.hole.remove(); s.leave(b.pic, 10); const w = s.put(b.name, { at: s.where(b.pic), w: b.size, from: 'none', z: 4 }); s.act(w, 'cheer', 900); s.sparkle(w, { n: 40, power: 1.3 }); s.sfx.magic(); return w; }

/* 1 · why a missing part matters */
async function wind(s) {
  const at = [42, 55, 50, 45], whole = s.put('butterfly', { at, w: 60, idle: 'bob', button: true, label: 'butterfly', z: 4 });
  s.ui.caption('Tap the butterfly!'); s.asked = 'open'; s.help(() => whole); const ready = broken(s, 'butterfly', at, 60);
  await new Promise(go => whole.onclick = () => { whole.onclick = null; go(); }); s.help(null); s.ui.caption(''); s.sfx.pop(); s.act(whole, 'jump', 600); const b = await ready, wing = piece(s, b.part, s.where(b.hole), 60, { from: 'none', idle: '', z: 5 }); await s.wait(650);
  whole.remove(); s.sfx.whoosh(); const said = s.say('wind'); wing.animate([{ rotate: '0deg' }, { rotate: '200deg' }, { rotate: '375deg' }], { duration: 1300, fill: 'forwards' }); s.glide(wing, [80, 42, 76, 82], 1300); await said; await s.wait(150);
  s.ask('back'); s.help(() => wing); await new Promise(go => wing.onclick = () => { wing.onclick = null; go(); }); s.help(null); wing.getAnimations().forEach(a => a.cancel()); s.sfx.whoosh(); await s.glideTo(wing, b.hole, 700);
  const w = await mended(s, b, [wing]); s.say('fly'); await s.wait(700); for (const p of [[70, 38, 70, 32], [30, 36, 28, 40], [52, 58, 50, 55]]) await s.glide(w, p, 850); await s.wait(500);
}

/* two or three loose pieces, one of which belongs */
async function mend(s, name, others, say, watch) {
  const b = await broken(s, name, [36, 57, 50, 41]), low = others.length > 1 ? [[74, 32, 20, 82], [74, 62, 51, 82], [90, 82, 82, 82]] : [[78, 38, 28, 82], [78, 74, 74, 82]];
  const parts = [{ key: 1, part: b.part }]; for (const o of others) parts.push({ key: 0, part: (await cut(o, [PART[o]])).parts[0] });
  const ps = shuffle(parts).map((p, i) => ({ key: p.key, el: piece(s, p.part, low[i], SIZE, { delay: 300 + i * 130 }) })), good = ps.find(p => p.key); let w; const said = s.ask(say);
  if (watch) { await said; await demo(s, good.el, b.hole); s.sfx.good(); }
  else await fill(s, ps, [{ key: 1, el: b.hole }], { onWrong: () => s.say('no') });
  w = await mended(s, b, [good.el]); ps.forEach(p => p !== good && s.leave(p.el)); await s.glide(w, [50, 57, 50, 50], 400); await s.say('f_' + name); if (!watch) await s.praise(); await s.clear();
}
/* 2 · the hand mends the first one */
async function show(s) { await mend(s, 'house', ['umbrella'], 'show', true); await mend(s, 'flower', ['car'], 'turn'); }

/* 3 · more pieces to choose from, then a picture in four pieces */
async function puzzles(s) {
  await mend(s, 'car', ['cat'], 'q_car'); await mend(s, 'cat', ['umbrella', 'bus'], 'q_cat'); await mend(s, 'umbrella', ['mango', 'elephant'], 'q_umbrella');
  for (const [i, [name, back]] of [['duckling', '#8fd2ff'], ['rabbit', '#a8ee8a']].entries()) {
    const Q = [[0, 0], [50, 0], [0, 50], [50, 50]].map(([x, y]) => [[x, y], [x + 50, y], [x + 50, y + 50], [x, y + 50]]), c = await cut(name, Q, back), size = 56, pic = canvasThing(s, c.base, { at: [27, 57, 50, 40], w: size, z: 1 });
    const holes = c.parts.map((p, k) => ({ key: k, el: spotOn(s, pic, p.box) })), at = shuffle([[62, 36, 24, 74], [85, 36, 72, 74], [62, 77, 24, 90], [85, 77, 72, 90]]);
    const tall = innerHeight > innerWidth, ps = c.parts.map((p, k) => ({ key: k, el: piece(s, p, at[k], size, { idle: '', delay: k * 110 }) })); if (tall) ps.forEach(p => { p.el.style.setProperty('--w', 21); p.el.style.setProperty('--h', 21); });
    const big = p => { p.el.style.setProperty('--w', size / 2); p.el.style.setProperty('--h', size / 2); };
    s.ask(i ? 'puz2' : 'puz'); await fill(s, ps, holes, { onWrong: () => s.say('no'), onDrop: big });
    const w = canvasThing(s, c.full, { at: [27, 57, 50, 40], w: size, z: 7, from: 'none' }); ps.forEach(p => s.leave(p.el, 60)); await s.glide(w, [50, 57, 50, 48], 500); s.right(w, true); s.sparkle(w, { n: 50, power: 1.4 }); await s.say('whole'); await s.praise(); await s.clear();
  }
}

/* 4 · nothing to drag now: the child draws the missing shape */
const DRAW = [
  { id: 'house', base: ['M20 52V96H80V52', 'M42 96V72H58V96'], d: ['M50 8L90 52H10L50 8'], ink: INK.red, fill: '<rect x="20" y="50" width="60" height="46" fill="#ffe2a8" stroke="#8a5426" stroke-width="3"/><path d="M42 96V72H58V96z" fill="#b9793c" stroke="#8a5426" stroke-width="3"/><path d="M50 6L92 54H8z" fill="#e6574a" stroke="#8f2a20" stroke-width="4" stroke-linejoin="round"/>' },
  { id: 'wheel', base: ['M6 26H94L86 62H14z', 'M94 26L104 12', 'M28 62A14 14 0 1 1 27.900 62'], d: ['M72 60A16 16 0 1 1 71.900 60'], ink: INK.blue, fill: '<path d="M6 26H94L86 64H14z" fill="#ffb01f" stroke="#a86a00" stroke-width="4" stroke-linejoin="round"/><path d="M94 26L104 12" stroke="#a86a00" stroke-width="5" stroke-linecap="round"/><g fill="#2a86de" stroke="#1b5b9e" stroke-width="4"><circle cx="28" cy="76" r="15"/><circle cx="72" cy="76" r="15"/></g><g fill="#fff"><circle cx="28" cy="76" r="5"/><circle cx="72" cy="76" r="5"/></g>' },
  { id: 'window', base: ['M6 6H94V94H6z'], d: ['M28 28H72V72H28V28'], ink: INK.yellow, fill: '<rect x="6" y="6" width="88" height="88" rx="4" fill="#ff9d7a" stroke="#a84a2a" stroke-width="4"/><path d="M6 26H94M6 74H94M50 6V26M50 74V94M20 26V74M80 26V74" stroke="#a84a2a" stroke-width="2" opacity=".5"/><rect x="28" y="28" width="44" height="44" fill="#fff3a8" stroke="#fff" stroke-width="6"/><path d="M50 28V72M28 50H72" stroke="#fff" stroke-width="5"/>' }
];
async function drawIt(s) {
  for (const o of DRAW) {
    const at = [50, 57, 50, 50], box = [-14, -14, 132, 132]; await write(s, { d: o.base, box, line: 5, w: 70, at, colour: CHALK.white, ms: 800 });
    s.ask('d_' + o.id); await trace(s, { d: o.d, box: box.join(' '), w: 8, size: 70, at, ink: o.ink }); await s.wait(200);
    s.el.querySelectorAll('.it').forEach(e => s.leave(e, 250)); const w = s.put(`<svg viewBox="${box.join(' ')}">${o.fill}</svg>`, { at, w: 70, z: 5 }); s.right(w, true); s.sparkle(w, { n: 40 }); await s.say('drew_' + o.id); await s.wait(300); await s.clear();
  }
  await s.praise();
}

/* 5 · look, a cloth covers it, and then it is not quite the same */
async function recall(s) {
  for (const [name, a, b] of [['elephant', 'rabbit', 'cat'], ['bus', 'flower', 'butterfly'], ['rabbit', 'elephant', 'mango']]) {
    const at = [36, 57, 50, 41], w = s.put(name, { at, w: SIZE, z: 4 }); await s.ask('look'); await s.wait(900);
    const sheet = s.put(cloth(), { at: [36, -50, 50, -40], w: 76, h: 68, z: 9, from: 'none' }); s.sfx.whoosh(); await s.glide(sheet, at, 600);
    w.remove(); const t = await broken(s, name, at), low = [[76, 30, 20, 82], [76, 60, 51, 82], [91, 82, 82, 82]], parts = [{ key: 1, part: t.part }];
    for (const o of [a, b]) parts.push({ key: 0, part: (await cut(o, [PART[o]])).parts[0] });
    await s.wait(400); s.sfx.whoosh(); s.glide(sheet, [36, -50, 50, -40], 600).then(() => sheet.remove()); await s.wait(500);
    const ps = shuffle(parts).map((p, i) => ({ key: p.key, el: piece(s, p.part, low[i], SIZE, { delay: i * 120 }) })); s.ask('gone');
    await fill(s, ps, [{ key: 1, el: t.hole }], { onWrong: () => s.say('no') }); await mended(s, t, [ps.find(p => p.key).el]); ps.forEach(p => p.key || s.leave(p.el)); await s.say('f_' + name); await s.clear();
  }
  await s.say('mem');
}

export default {
  id: 'missing', title: 'Complete the missing part', subject: 'Shapes and things', group: 2, lang: 'en', packs: ['missing', 'shared'],
  lines, praise: PRAISE, sticker: 'butterfly', scene: scene.studio, steps: [wind, show, puzzles, drawIt, recall]
};
