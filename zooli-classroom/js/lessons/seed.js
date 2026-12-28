/* My world · A seed grows
   the board draws how a seed grows → plant it → what does it need? → rain and sun make it grow → its parts → trace the plant → draw its parts alone → tell the story in order */
import { shuffle, INK } from '../stage.js';
import { choose, dragAll, trace } from '../moves.js';
import { thing, plant, soil } from '../art.js';
import { write, takeChalk, peek, CHALK } from '../board.js';
import { practise } from '../practise.js';
import { LINES, PRAISE } from '../lines.js';

const lines = {
  ...LINES,
  open: ['Tap the chalk!', 'Hello, hello! Are you ready for a story? Tap the chalk, and watch the magic!'],
  dust: ['Rub the soil!', 'Ooh! Something is hiding in the soil! What could it be? Rub, rub, rub!'],
  hi: "Wow! A tiny seed! What will it turn into? Let's watch!",
  t1: 'First, the roots grow! Down, down, down!', t2: 'Then the stem grows! Up, up, up!', t3: 'Then come the leaves.', t4: 'And then, wow! A flower!',
  paint: ['Tap the flower!', 'Tap the flower, and give it colour!'], ours: "Yay! Now let's grow our own plant!",
  dig: ['Put the seed in the soil', 'Put the seed in the hole.'],
  cover: ['Tap the soil 3 times', 'Now cover it with soil. Tap, tap, tap!'],
  night: 'Good night, little seed!',
  need: ['What does a seed need?', 'The seed is thirsty and cold. What does it need to grow? Find two things.'],
  rain: 'Yes! Splish, splash! A seed needs water!', sun: 'Yes! A seed needs sunshine.',
  no_shoes: 'Shoes? Seeds have no feet!', no_cheese: 'Cheese? Seeds do not eat cheese!', no_cap: 'A cap? Seeds have no head!',
  g1: ['Tap the cloud!', 'Tap the cloud, and make it rain!'], g2: ['Tap the sun!', 'Now tap the sun, and make it shine!'], g3: ['More rain, please!', 'Ooh, it is thirsty again! Make it rain!'], g4: ['More sunshine!', 'One more time! Tap the sun!'],
  a1: 'Pop! A little sprout!', a2: 'Wow! It is growing leaves!', a3: 'Ooh, look! A bud! A flower is hiding inside!', a4: 'Wow! It is a flower!',
  parts: ['Tap each part', 'Look, the plant is glowing! Tap a glowing part!'],
  t_roots: 'Roots! They drink water from the soil.', t_stem: 'The stem! It holds the plant up.', t_leaf: 'A leaf! Leaves love the sunshine.', t_flower: 'The flower! Bees love to visit it.',
  w_roots: 'Where are the roots?', w_stem: 'Where is the stem?', w_leaf: 'Where is a leaf?', w_flower: 'Where is the flower?',
  trp: ['Trace the plant', 'Now you draw the plant! Start with the roots, and go up to the flower.'], drew: 'Wow! You drew a whole plant!',
  al_stem: ['Draw a stem', 'Now draw all by yourself! Draw a tall stem, straight up.'], al_leaf: ['Draw a leaf', 'Now draw a leaf.'], al_flower: ['Draw a round flower', 'And now, draw a big, round flower.'], mine: 'Wow, look! Your drawing is growing!',
  order: ['What came first?', 'Now you tell the story! What came first? Put the pictures in order!'],
  o1: 'First, a seed.', o2: 'Then, a sprout.', o3: 'Then, leaves.', o4: 'And then, a flower!'
};
const rainOn = (s, x, y, n = 16) => { s.sfx.rain(); for (let i = 0; i < n; i++) { const d = s.put('<svg viewBox="0 0 20 30"><path d="M10 2C15 12 18 16 18 21A8 8 0 0 1 2 21C2 16 5 12 10 2z" fill="#4fb2f7" stroke="#2376be" stroke-width="1.500"/></svg>', { at: [x[0] + (Math.random() - .5) * 14, y[0], x[1] + (Math.random() - .5) * 26, y[1]], w: 3.4, from: 'none', z: 2 }); d.animate([{ translate: '0 0', opacity: 1 }, { translate: `0 ${innerHeight * .4}px`, opacity: .9 }], { duration: 620 + Math.random() * 260, delay: i * 45, easing: 'ease-in', fill: 'both' }).onfinish = () => d.remove(); } };

/* 1 · on the board: the chalk draws how a seed grows, one part at a time */
async function lesson(s) {
  await takeChalk(s);
  const find = s.put(thing.seed(), { at: [50, 58, 50, 50], w: 30, from: 'none', idle: 'sway' }); s.ask('dust'); await peek(s, { at: [50, 58, 50, 50], w: 84, h: 56, dust: '#8a5a34' }); s.ui.caption(''); s.act(find, 'cheer', 800); await s.wait(700); s.leave(find);
  const o = { box: [0, 0, 200, 200], w: 74, at: [50, 57, 50, 50] }; s.say('hi');
  const soilLine = await write(s, { ...o, d: ['M8 128Q56 118 100 128T192 126'], line: 6, colour: CHALK.orange, ms: 900 }), seed = await write(s, { ...o, d: ['M100 134C113 146 114 160 100 166C86 160 87 146 100 134'], line: 5, colour: CHALK.orange, ms: 700 }); await s.wait(1300);
  const part = (d, colour, line, ms, id) => write(s, { ...o, d, colour, line, ms, before: i => i ? 0 : s.say(id) });
  const roots = await part(['M100 166V194', 'M96 164Q82 174 74 190', 'M104 164Q118 174 126 190'], CHALK.white, 4.500, 700, 't1');
  const stem = await part(['M100 134Q94 96 100 62'], CHALK.green, 6, 1500, 't2');
  const leaves = await part(['M98 108C84 88 62 88 52 98C64 114 84 116 98 108', 'M98 92C112 72 134 72 146 82C134 98 112 100 98 92'], CHALK.green, 5, 950, 't3');
  const petals = Array.from({ length: 7 }, (_, i) => { const a = i / 7 * 6.283, p = (r, t) => `${(100 + Math.cos(a + t) * r).toFixed(1)} ${(40 + Math.sin(a + t) * r).toFixed(1)}`; return `M${p(11, -.4)}C${p(36, -.5)} ${p(36, .5)} ${p(11, .4)}`; });
  const flower = await part(['M100 29A11 11 0 1 1 99.900 29', ...petals], [CHALK.orange, ...petals.map(() => CHALK.yellow)], 5, 300, 't4');
  const hot = s.put('<i></i>', { at: [50, 47, 50, 45], w: 44, h: 50, button: true, label: 'Flower', from: 'none', z: 5 }); s.help(() => hot); s.ask('paint');
  await new Promise(go => hot.onclick = () => { hot.onclick = null; go(); }); s.help(null); s.sfx.magic();
  const real = s.put(plant(4, { roots: true }), { at: [50, 56, 50, 49], w: 57, h: 74, z: 4 }); [seed, roots, stem, leaves, flower, hot].forEach(e => s.leave(e)); void soilLine; s.sparkle(real, { n: 40, power: 1.3 }); await s.wait(500); s.act(real, 'cheer', 800);
  await s.praise(); await s.say('ours');
}
/* 2 */
async function planting(s) {
  const g = s.put(soil('open'), { at: [50, 80, 50, 72], w: 90, h: 30, button: true, label: 'Soil' }), e = s.put(thing.seed(), { at: [18, 46, 24, 38], w: 20, idle: 'bob', button: true, label: 'Seed', delay: 300 });
  s.ask('dig'); await dragAll(s, [{ el: e, to: g }], [g], { stay: false, onPlace: async () => { await s.glideTo(e, g, 420, 0, -.14); e.style.setProperty('--w', 9); s.sfx.drop(); await s.wait(300); s.leave(e, 260); } });
  g.classList.remove('over'); let n = 0; s.help(() => g); s.ask('cover');
  await new Promise(done => g.onclick = async () => {
    if (n >= 3) return; const k = ++n; s.sfx.count(k - 1); s.act(g, 'munch', 400); s.sparkle(g, { n: 18, kind: 'dot', colours: ['#8a5a34', '#b07a4a', '#6b4120'], power: .8 }); if (k === 1) g.querySelector('.in').innerHTML = soil('shut'); const h = s.say('n' + k); if (k === 3) { g.onclick = null; await h; done(); }
  });
  s.help(null); s.put('moon', { at: [80, 36, 78, 30], w: 22, idle: 'sway' }); s.sfx.magic(); await s.say('night'); await s.wait(500);
}
/* 3 */
async function needs(s) {
  const g = s.put(soil('shut'), { at: [50, 86, 50, 86], w: 80, h: 26 }); let left = 2;
  const spots = shuffle([[14, 50, 24, 34], [32, 58, 74, 34], [50, 48, 24, 53], [68, 58, 74, 53], [86, 50, 50, 68]]);
  const es = ['rain', 'sun', 'shoes', 'cheese', 'cap'].map((k, i) => ({ k, el: s.put(k, { at: spots[i], w: 25, idle: 'bob', delay: i * 110, button: true, label: k }) }));
  s.help(() => es.find(x => ['rain', 'sun'].includes(x.k) && !x.on)?.el); s.ask('need');
  await new Promise(done => es.forEach(x => x.el.onclick = async () => {
    if (x.on) return; if (!['rain', 'sun'].includes(x.k)) { s.wrong(x.el); if (await s.say('no_' + x.k)) s.say('need'); return; }
    x.on = 1; left--; const last = !left; s.right(x.el, true); s.glide(x.el, x.k === 'sun' ? [84, 30, 82, 24] : [16, 30, 18, 24], 700); if (x.k === 'rain') setTimeout(() => s.alive && rainOn(s, [18, 24], [36, 30], 12), 600);
    const h = s.say(x.k); if (last) { s.help(null); es.forEach(y => y.on || s.leave(y.el)); await h; s.act(g, 'munch', 500); done(); }
  }));
  await s.wait(300);
}
/* 4 · each turn of rain or sun brings the next age of the plant */
async function growing(s) {
  s.put(soil('shut'), { at: [50, 88, 50, 84], w: 84, h: 27 });
  const at = [50, 88, 50, 84], cloud = s.put('rain', { at: [18, 42, 22, 28], w: 32, idle: 'float', button: true, label: 'Cloud', delay: 200 }), sun = s.put('sun', { at: [83, 42, 78, 28], w: 32, idle: 'sway', button: true, label: 'Sun', delay: 300 }); let p = null;
  for (const [i, who] of [cloud, sun, cloud, sun].entries()) {
    const age = i + 1; cloud.classList.toggle('beat', who === cloud); sun.classList.toggle('beat', who === sun); s.help(() => who); s.ask('g' + age);
    await new Promise(go => { cloud.onclick = sun.onclick = null; const other = who === cloud ? sun : cloud; other.onclick = () => { s.act(other, 'no', 400); s.say('g' + age); }; who.onclick = () => { cloud.onclick = sun.onclick = null; go(); }; });
    s.help(null); who.classList.remove('beat'); s.act(who, 'cheer', 900);
    if (who === cloud) { await s.glide(cloud, [38, 32, 36, 24], 500); rainOn(s, [46, 44], [38, 30], 22); await s.wait(900); s.glide(cloud, [18, 42, 22, 28], 700); }
    else { const ray = s.put('<svg viewBox="0 0 100 100"><path d="M98 2L20 96L64 98z" fill="#ffe26b" opacity=".55"/></svg>', { at: [67, 58, 64, 46], w: 56, z: 1, from: 'fade' }); s.sfx.magic(); await s.wait(900); s.leave(ray); }
    s.sfx.grow(); const q = s.put(plant(age), { at, w: 40, h: 52, from: 'none', z: 3 }); q.style.marginTop = 'calc(var(--u) * -18)'; q.querySelector('.act').style.transformOrigin = '50% 73%'; q.querySelector('.act').animate([{ transform: p ? 'scale(.86)' : 'scale(0)' }, { transform: 'scale(1.07)', offset: .75 }, { transform: 'none' }], { duration: 900, easing: 'ease-out' }); p?.remove(); p = q;
    s.sparkle(p, { n: 20 + age * 8, power: .8 + age * .15 }); await s.say('a' + age);
  }
  s.right(p, true); const bee = s.put('bee', { at: [66, 48, 72, 44], w: 15, idle: 'float', from: 'right' }); void bee; await s.praise(); await s.wait(500);
}
/* 5 · the parts, first to discover, then to find */
async function parts(s) {
  const at = [50, 83, 50, 73]; s.put(soil('cut'), { at, w: 104, h: 36 });
  const p = s.put(plant(4, { roots: true }), { at, w: 50, h: 65, z: 3 }); p.style.marginTop = 'calc(var(--u) * -25)'; p.style.pointerEvents = 'none';
  /* one generous touch area for each part; a ring of light shows it */
  const Z = { flower: [0, -17, 28, 28], leaf: [0, 6, 37, 14], stem: [0, -3, 11, 12], roots: [0, 22, 24, 18] }, spots = {};
  for (const [k, [x, y, w, h]] of Object.entries(Z)) { const e = spots[k] = s.put('<i></i>', { at, w, h, cls: 'spot', z: k === 'stem' ? 7 : 5, button: true, label: k, delay: 500 }); e.style.marginLeft = `calc(var(--u) * ${x})`; e.style.marginTop = `calc(var(--u) * ${y - 25})`; }
  const keys = shuffle(Object.keys(Z)); let seen = 0; s.help(() => Object.values(spots).find(e => !e.dataset.on)); s.ask('parts');
  await new Promise(done => keys.forEach(k => spots[k].onclick = async () => { const e = spots[k], first = !e.dataset.on; e.dataset.on = 1; s.sfx.pop(); s.sparkle(e, { n: 18 }); s.act(e, 'grow', 500); if (first) seen++; const last = first && seen === 4, whole = await s.say('t_' + k); if (seen === 4 && (last || whole) && !s.known) { s.known = 1; done(); } }));
  Object.values(spots).forEach(e => { e.classList.add('quiet'); });
  for (const k of keys) { s.ask('w_' + k); await choose(s, Object.keys(Z).map(q => ({ q, el: spots[q], ok: q === k })), { onWrong: o => s.say('t_' + o.q) }); Object.values(spots).forEach(e => e.classList.remove('dim', 'glow')); }
}
/* 6 · trace the whole plant, from the roots up */
async function drawPlant(s) {
  s.ask('trp'); const t = await trace(s, { d: ['M50 66V94', 'M48 68Q38 74 32 88', 'M52 68Q62 74 68 88', 'M50 64Q46 48 50 30', 'M48 54C38 40 22 42 16 48C26 60 40 60 48 54', 'M52 48C62 36 78 38 84 44C74 56 60 54 52 48', 'M50 4A12 12 0 1 1 49.900 4'], box: '-14 -10 128 116', w: 7, size: 74, at: [50, 56, 50, 50], tol: 10, ink: [INK.orange, INK.orange, INK.orange, INK.green, INK.green, INK.green, INK.yellow] });
  const e = s.put(plant(4, { roots: true }), { at: [50, 55, 50, 49], w: 58, h: 75, z: 4 }); s.leave(t, 250); s.sfx.magic(); s.sparkle(e, { n: 40 }); s.act(e, 'cheer', 800); await s.say('drew'); await s.praise(); await s.clear();
}
/* 7 · a stem, a leaf and a flower, with nothing to trace */
async function alone(s) {
  const D = { stem: [['M50 96V4']], leaf: [['M6 50C26 16 74 16 94 50C74 84 26 84 6 50'], ['M14 86C10 40 40 14 86 14C90 60 60 86 14 86'], ['M86 86C90 40 60 14 14 14C10 60 40 86 86 86'], ['M50 6C84 26 84 74 50 94C16 74 16 26 50 6']], flower: [['M50 6A44 44 0 1 1 49.900 6']] };
  for (const [k, c] of [['stem', INK.green], ['leaf', INK.green], ['flower', INK.yellow]]) {
    s.ask('al_' + k); const t = await practise(s, { d: D[k][0], also: D[k].slice(1), colour: c, ms: 1200 }); s.right(t, true); await s.praise(); await s.clear();
  }
  const p = s.put(plant(1), { at: [50, 54, 50, 49], w: 58, h: 75 }); await s.say('mine');
  for (const age of [2, 3, 4]) { p.querySelector('.in').innerHTML = plant(age); s.sfx.grow(); s.act(p, 'grow', 500); s.sparkle(p, { n: 14 }); await s.wait(650); }
  s.act(p, 'cheer', 800); await s.wait(700); await s.clear();
}
/* 8 */
async function story(s) {
  const near = { 1: '40 96 120 104', 2: '25 74 150 126', 4: '15 0 170 200' }, pic = a => a ? plant(a).replace('0 0 200 260', near[a]) : thing.seed(), ages = [0, 1, 2, 4], X = [[14, 42, 26, 32], [38, 42, 74, 32], [62, 42, 26, 52], [86, 42, 74, 52]];
  const places = ages.map((_, i) => s.put(`<b class="glyph" style="--c:#fffdf2">${i + 1}</b>`, { at: X[i], w: 27, h: 30, cls: 'slot step', delay: i * 100, button: true, label: 'place ' + (i + 1) }));
  let o = [0, 1, 2, 3]; do o = shuffle(o); while (o.every((v, i) => v === i));
  const items = o.map((k, i) => ({ k, to: places[k], el: s.put(pic(ages[k]), { at: [14 + i * 24, 80, 14 + i * 24, 80], w: [16, 20, 24, 27][k], h: [16, 18, 21, 31][k], delay: 400 + i * 100, button: true, label: ['seed', 'sprout', 'leaves', 'flower'][k] }) }));
  s.ask('order');
  await dragAll(s, items, places, { onPlace: async (it, p) => { p.dataset.full = 1; p.classList.add('full'); p.querySelector('.glyph').remove(); await s.say('o' + (it.k + 1)); } });
  items.sort((a, b) => a.k - b.k); for (const it of items) { s.act(it.el, 'jump'); s.sfx.count(it.k * 2); await s.wait(300); } await s.praise();
}
export default {
  id: 'seed', title: 'A seed grows', subject: 'My world', lang: 'en', packs: ['seed', 'shared'],
  lines, praise: PRAISE, sticker: 'bee',
  steps: [lesson, planting, needs, growing, parts, drawPlant, alone, story]
};
