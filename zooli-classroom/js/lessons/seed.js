/* My world · A seed grows
   meet the seed → plant it → what does it need? → rain and sun make it grow → its parts → tell the story in order → a garden of your own */
import { shuffle } from '../stage.js';
import { choose, dragAll } from '../moves.js';
import { thing, plant, soil, smallFlower } from '../art.js';
import { LINES, PRAISE } from '../lines.js';

const lines = {
  ...LINES,
  open: ['Tap the seed!', 'Hello! Look, a tiny seed! Tap it to wake it up.'],
  hi: 'Something is sleeping inside this seed. Shall we help it grow?',
  dig: ['Put the seed in the soil', 'Put the seed in the hole.'],
  cover: ['Tap the soil 3 times', 'Now cover it with soil. Tap, tap, tap!'],
  night: 'Good night, little seed!',
  need: ['What does a seed need?', 'The seed is thirsty and cold. What does it need to grow? Find two things.'],
  rain: 'Yes! A seed needs water.', sun: 'Yes! A seed needs sunshine.',
  no_shoes: 'Shoes? Seeds have no feet!', no_cheese: 'Cheese? Seeds do not eat cheese!', no_cap: 'A cap? Seeds have no head!',
  g1: ['Tap the cloud!', 'Tap the cloud, and make it rain!'], g2: ['Tap the sun!', 'Now tap the sun, and make it shine!'], g3: ['More rain, please!', 'It is thirsty again. Make it rain!'], g4: ['More sunshine!', 'One more time! Tap the sun!'],
  a1: 'Pop! A little sprout!', a2: 'It is growing leaves!', a3: 'Look! A bud. A flower is hiding inside.', a4: 'Wow! It is a flower!',
  parts: ['Tap each part', 'Every plant has parts. Tap a glowing part.'],
  t_roots: 'Roots! They drink water from the soil.', t_stem: 'The stem! It holds the plant up.', t_leaf: 'A leaf! Leaves love the sunshine.', t_flower: 'The flower! Bees love to visit it.',
  w_roots: 'Where are the roots?', w_stem: 'Where is the stem?', w_leaf: 'Where is a leaf?', w_flower: 'Where is the flower?',
  order: ['What came first?', 'Tell the story! What came first? Put the pictures in order.'],
  o1: 'First, a seed.', o2: 'Then, a sprout.', o3: 'Then, leaves.', o4: 'And then, a flower!',
  gard: ['Tap the grass!', 'Now make your own garden! Tap the grass, and flowers will grow.'],
  bees: 'What a beautiful garden! The bees and butterflies love it.'
};
const rainOn = (s, x, y, n = 16) => { s.sfx.rain(); for (let i = 0; i < n; i++) { const d = s.put('<svg viewBox="0 0 20 30"><path d="M10 2C15 12 18 16 18 21A8 8 0 0 1 2 21C2 16 5 12 10 2z" fill="#4fb2f7" stroke="#2376be" stroke-width="1.500"/></svg>', { at: [x[0] + (Math.random() - .5) * 14, y[0], x[1] + (Math.random() - .5) * 26, y[1]], w: 3.4, from: 'none', z: 2 }); d.animate([{ translate: '0 0', opacity: 1 }, { translate: `0 ${innerHeight * .4}px`, opacity: .9 }], { duration: 620 + Math.random() * 260, delay: i * 45, easing: 'ease-in', fill: 'both' }).onfinish = () => d.remove(); } };

/* 1 */
async function wakeUp(s) {
  const e = s.put(thing.seed(), { at: [50, 56], w: 44, idle: 'sway', button: true, label: 'Seed' }); s.ui.caption('Tap the seed!'); s.asked = 'open'; s.help(() => e);
  await new Promise(go => e.onclick = () => { e.onclick = null; go(); }); s.help(null); s.ui.caption('');
  s.sfx.boing(); s.act(e, 'jump', 800); s.sparkle(e, { n: 40, power: 1.4 }); await s.say('hi');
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
  const at = [50, 86, 50, 73]; s.put(soil('cut'), { at, w: 104, h: 41 });
  const p = s.put(plant(4, { roots: true }), { at, w: 54, h: 70, z: 3 }); p.style.marginTop = 'calc(var(--u) * -29)'; p.style.pointerEvents = 'none';
  /* one generous touch area for each part; a ring of light shows it */
  const Z = { flower: [0, -18, 30, 30], leaf: [0, 7, 40, 15], stem: [0, -3, 11, 13], roots: [0, 24, 26, 20] }, spots = {};
  for (const [k, [x, y, w, h]] of Object.entries(Z)) { const e = spots[k] = s.put('<i></i>', { at, w, h, cls: 'spot', z: k === 'stem' ? 7 : 5, button: true, label: k, delay: 500 }); e.style.marginLeft = `calc(var(--u) * ${x})`; e.style.marginTop = `calc(var(--u) * ${y - 29})`; }
  const keys = shuffle(Object.keys(Z)); let seen = 0; s.help(() => Object.values(spots).find(e => !e.dataset.on)); s.ask('parts');
  await new Promise(done => keys.forEach(k => spots[k].onclick = async () => { const e = spots[k], first = !e.dataset.on; e.dataset.on = 1; s.sfx.pop(); s.sparkle(e, { n: 18 }); s.act(e, 'grow', 500); if (first) seen++; const last = first && seen === 4, whole = await s.say('t_' + k); if (seen === 4 && (last || whole) && !s.known) { s.known = 1; done(); } }));
  Object.values(spots).forEach(e => { e.classList.add('quiet'); });
  for (const k of keys) { s.ask('w_' + k); await choose(s, Object.keys(Z).map(q => ({ q, el: spots[q], ok: q === k })), { onWrong: o => s.say('t_' + o.q) }); Object.values(spots).forEach(e => e.classList.remove('dim', 'glow')); }
}
/* 6 */
async function story(s) {
  const near = { 1: '40 96 120 104', 2: '25 74 150 126', 4: '15 0 170 200' }, pic = a => a ? plant(a).replace('0 0 200 260', near[a]) : thing.seed(), ages = [0, 1, 2, 4], X = [[14, 42, 26, 32], [38, 42, 74, 32], [62, 42, 26, 52], [86, 42, 74, 52]];
  const places = ages.map((_, i) => s.put(`<b class="glyph" style="--c:#d9ab6c">${i + 1}</b>`, { at: X[i], w: 27, h: 30, cls: 'slot step', delay: i * 100, button: true, label: 'place ' + (i + 1) }));
  let o = [0, 1, 2, 3]; do o = shuffle(o); while (o.every((v, i) => v === i));
  const items = o.map((k, i) => ({ k, to: places[k], el: s.put(pic(ages[k]), { at: [14 + i * 24, 80, 14 + i * 24, 80], w: [16, 20, 24, 27][k], h: [16, 18, 21, 31][k], delay: 400 + i * 100, button: true, label: ['seed', 'sprout', 'leaves', 'flower'][k] }) }));
  s.ask('order');
  await dragAll(s, items, places, { onPlace: async (it, p) => { p.dataset.full = 1; p.classList.add('full'); p.querySelector('.glyph').remove(); await s.say('o' + (it.k + 1)); } });
  items.sort((a, b) => a.k - b.k); for (const it of items) { s.act(it.el, 'jump'); s.sfx.count(it.k * 2); await s.wait(300); } await s.praise();
}
/* 7 · free play to end with */
async function garden(s) {
  const area = s.put('<i></i>', { at: [50, 68, 50, 62], w: 10, cls: 'meadow', from: 'none', button: true, label: 'Grass' }); let n = 0, done; const all = new Promise(r => done = r), cs = shuffle(['red', 'yellow', 'purple', 'orange', 'blue']);
  s.ask('gard'); s.help(() => area);
  area.onclick = e => {
    const r = s.el.getBoundingClientRect(); let x = (e.clientX - r.left) / r.width * 100, y = (e.clientY - r.top) / r.height * 100; if (!e.clientX) { x = 10 + Math.random() * 80; y = 55 + Math.random() * 35; }
    if (n >= 30) return; const k = n++; s.sfx.count(k % 10); const w = 11 + (y - 40) * .16, f = s.put(smallFlower(cs[k % 5]), { at: [x, y], w, h: w * 1.5, from: 'none', idle: 'sway', z: y | 0 }); f.style.pointerEvents = 'none'; f.style.marginTop = `calc(var(--u) * ${-w * .7})`; const a = f.querySelector('.act'); a.style.transformOrigin = '50% 100%'; a.animate([{ transform: 'scale(0)' }, { transform: 'scale(1.18)', offset: .7 }, { transform: 'none' }], { duration: 650, easing: 'ease-out' }); s.sparkle(f, { n: 8, power: .6 });
    if (n === 4) s.put('butterfly', { at: [22, 42, 24, 34], w: 17, idle: 'float', from: 'left', z: 200 }); if (n === 6) s.put('bee', { at: [76, 44, 76, 38], w: 16, idle: 'float', from: 'right', z: 200 });
    if (n === 8) done();
  };
  await all; s.help(null); await s.wait(1200); s.sfx.win(); await s.say('bees'); await s.wait(1500);
}

export default {
  id: 'seed', title: 'A seed grows', subject: 'My world', lang: 'en', bg: { src: 'farm', at: '45% 34%' }, packs: ['seed', 'shared'],
  lines, praise: PRAISE, party: [plant(4), smallFlower('red'), smallFlower('purple'), smallFlower('orange'), 'bee', 'butterfly', 'sun', thing.seed()],
  steps: [wakeUp, planting, needs, growing, parts, story, garden]
};
