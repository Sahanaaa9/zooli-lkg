/* Colours · Red, blue and yellow, and what happens when they mix
   splash → paint with a finger → colour hunt → sort → mix and stir → say the colour */
import { shuffle, INK } from '../stage.js';
import { choose, dragAll, rub, load, draggable } from '../moves.js';
import { bowl, thing } from '../art.js';
import { LINES, PRAISE } from '../lines.js';

const POT = { red: 'pot_r', blue: 'pot_b', yellow: 'pot_y', green: 'pot_g' };
const lines = {
  ...LINES,
  open: ['Tap a paint pot!', 'Hello! Look at all this paint. Tap a pot!'],
  red: 'Red!', blue: 'Blue!', yellow: 'Yellow!',
  hi: 'What a lovely, colourful splash!',
  p_red: ['Rub to paint the apple red', 'Oh no! The apple has lost its colour. Rub with your finger, and paint it red.'],
  p_blue: ['Paint the umbrella blue', 'Now paint the umbrella blue.'],
  p_yellow: ['Paint the banana yellow', 'And now, paint the banana yellow.'],
  d_red: 'A shiny red apple!', d_blue: 'A big blue umbrella!', d_yellow: 'A yummy yellow banana!',
  f_red: ['Find 3 red things', 'Look around! Find three red things.'], f_blue: ['Find 3 blue things', 'Now find three blue things.'], f_yellow: ['Find 3 yellow things', 'Can you find three yellow things?'],
  no_red: 'That one is red.', no_blue: 'That one is blue.', no_yellow: 'That one is yellow.',
  sort: ['Put each one in its own colour', 'Tidy up time! Drop each one into the pot of the same colour.'],
  m1: ['Pour blue and yellow', 'Time for magic! Pour the blue and the yellow into the bowl.'], m2: ['Pour red and yellow', 'Now pour the red and the yellow.'], m3: ['Pour red and blue', 'What will red and blue make?'],
  stir: ['Stir, stir, stir!', 'Now stir it with your finger. Round and round!'],
  green: 'Green! Blue and yellow make green.', orange: 'Orange! Red and yellow make orange.', purple: 'Purple! Red and blue make purple.',
  q1: 'What colour is the parrot?', q2: 'What colour is the sun?', q3: 'What colour is the butterfly?', q4: 'What colour is the ladybird?',
  a_green: 'Yes! The parrot is green.', a_yellow: 'Yes! The sun is yellow.', a_blue: 'Yes! The butterfly is blue.', a_red: 'Yes! The ladybird is red.'
};

/* 1 · every pot makes a splash */
async function splash(s) {
  const at = [[20, 72, 24, 72], [50, 76, 50, 80], [80, 72, 76, 72]], cs = ['red', 'blue', 'yellow'];
  s.ui.caption('Tap a paint pot!'); s.asked = 'open'; let left = 3, done; const all = new Promise(r => done = r);
  const pots = cs.map((c, i) => s.put(POT[c], { at: at[i], w: 34, idle: 'bob', delay: i * 120, button: true, label: c + ' paint', z: 3 }));
  s.help(() => pots.find(p => !p.dataset.on));
  pots.forEach((p, i) => p.onclick = async () => {
    const c = cs[i]; s.sfx.splash(); s.act(p, 'jump'); s.sparkle(p, { n: 40, power: 1.7, kind: 'dot', colours: [INK[c]] });
    const x = 14 + Math.random() * 72, y = 26 + Math.random() * 24, blob = s.put(BLOB(INK[c]), { at: [x, y], w: 22 + Math.random() * 14, z: 1 }); blob.style.pointerEvents = 'none'; setTimeout(() => blob.isConnected && s.leave(blob), 6000);
    const first = !p.dataset.on; p.dataset.on = 1; if (first) left--; const heard = s.say(c); if (first && !left) { s.help(null); await heard; done(); }
  });
  await all; await s.say('hi');
}
const BLOB = c => `<svg viewBox="0 0 100 100"><path d="M50 14C62 10 68 22 78 20C92 18 94 34 86 42C80 50 96 60 88 72C80 84 66 74 60 80C54 92 38 96 34 82C30 72 14 80 10 66C6 54 22 50 18 40C12 26 26 16 36 22C42 24 44 16 50 14z" fill="${c}"/><circle cx="92" cy="12" r="5" fill="${c}"/><circle cx="8" cy="88" r="6" fill="${c}"/><path d="M34 32Q42 26 52 28" stroke="#fff" stroke-width="5" stroke-linecap="round" fill="none" opacity=".6"/></svg>`;

/* 2 · give the colour back, rubbing with a finger */
async function paint(s) {
  for (const [c, k] of [['red', 'apple'], ['blue', 'umbrella'], ['yellow', 'banana2']]) {
    const img = await load(`assets/img/${k}.webp`), fit = (g, N) => { const z = N * .94 / Math.max(img.width, img.height); g.drawImage(img, (N - img.width * z) / 2, (N - img.height * z) / 2, img.width * z, img.height * z); };
    s.put(POT[c], { at: [86, 78, 82, 82], w: 24, idle: 'bob' }); s.ask('p_' + c);
    const h = await rub(s, {
      at: [48, 58, 50, 50], size: 62, label: k, draw: fit,
      pale: (g, N) => { fit(g, N); const d = g.getImageData(0, 0, N, N), p = d.data; for (let i = 0; i < p.length; i += 4) p[i] = p[i + 1] = p[i + 2] = 135 + (p[i] * .3 + p[i + 1] * .59 + p[i + 2] * .11) * .45; g.putImageData(d, 0, 0); }
    });
    s.act(h, 'cheer', 800); s.right(h, true); await s.say('d_' + c); await s.wait(250); await s.clear();
  }
}

/* 3 · colour hunt */
async function hunt(s) {
  const kinds = { red: ['rose', 'redballoon', 'car'], blue: ['bluebird', 'ball', 'bag'], yellow: ['duckling', 'sunflower2', 'cheese'] };
  const spots = shuffle([[12, 44, 17, 32], [31, 38, 50, 30], [50, 46, 83, 32], [69, 38, 18, 50], [88, 44, 50, 48], [15, 76, 82, 50], [38, 74, 18, 70], [62, 74, 50, 67], [85, 76, 82, 69]]), all = [];
  Object.entries(kinds).forEach(([c, ks]) => ks.forEach(k => { const e = s.put(k, { at: spots[all.length], w: 21, delay: all.length * 70, idle: 'bob', button: true, label: k }); all.push({ c, e }); }));
  for (const c of ['red', 'blue', 'yellow']) {
    let n = 0; s.ask('f_' + c); s.help(() => all.find(x => x.c === c && !x.on)?.e);
    await new Promise(done => all.forEach(x => x.e.onclick = async () => {
      if (x.on) return;
      if (x.c !== c) { s.wrong(x.e); if (await s.say('no_' + x.c)) s.say(s.asked); return; }
      x.on = 1; const k = ++n; s.sfx.count(k - 1); s.sparkle(x.e, { colours: [INK[c], '#fff'] }); s.act(x.e, 'spin', 600); const h = s.say('n' + k); x.e.classList.add('found'); s.tag(x.e, k); if (k === 3) { await h; done(); }
    }));
    all.filter(x => x.c === c).forEach((x, i) => { x.e.querySelector('.tag')?.remove(); setTimeout(() => s.act(x.e, 'jump'), i * 100); }); s.sfx.good(); await s.praise(); all.filter(x => x.c === c).forEach(x => s.leave(x.e));
  }
}

/* 4 · tidy up: things slide in one by one */
async function sort(s) {
  const cs = ['red', 'blue', 'yellow'], pots = cs.map((c, i) => s.put(POT[c], { at: [22 + i * 28, 80, 20 + i * 30, 76], w: 30, button: true, label: c + ' pot' }));
  s.ask('sort');
  for (const [k, c] of shuffle([['cap', 'red'], ['shoes', 'blue'], ['star', 'yellow'], ['k_bucket', 'red'], ['butterfly', 'blue'], ['kite', 'yellow']])) {
    const e = s.put(k, { at: [50, 42, 50, 40], w: 28, from: 'top', button: true, label: k }), to = pots[cs.indexOf(c)];
    await dragAll(s, [{ el: e, to }], pots, { snap: [0, -.2], onWrong: () => s.say('no_' + c), onPlace: async () => { await s.wait(240); s.sfx.splash(); s.sparkle(to, { n: 22, kind: 'dot', colours: [INK[c]] }); s.act(to, 'munch', 500); s.leave(e, 260); await s.say(c); } });
  }
  await s.praise();
}

/* 5 · two pots, one bowl, and a finger to stir */
async function mix(s) {
  const SVG = 'http://www.w3.org/2000/svg';
  for (const [i, [a, b, made, gift]] of [['blue', 'yellow', 'green', 'frog'], ['red', 'yellow', 'orange', 'carrot'], ['red', 'blue', 'purple', thing.grapes()]].entries()) {
    const dish = s.put(bowl(), { at: [50, 70, 50, 62], w: 66, h: 43, cls: 'bowl', button: true, label: 'Bowl' }), inn = dish.querySelector('.paint'), sw = dish.querySelector('.swirl'), turn = dish.querySelector('.turn'), got = [];
    const pots = [a, b].map((c, j) => ({ c, e: s.put(POT[c], { at: [j ? 84 : 16, 50, j ? 78 : 22, 34], w: 28, idle: 'bob', button: true, label: c + ' paint' }) }));
    s.ask('m' + (i + 1)); s.help(() => { const p = pots.find(x => !x.e.dataset.done); return p && [p.e, dish]; });
    await new Promise(done => pots.forEach(p => draggable(s, p.e, () => [dish], () => {
      (async () => {
        await s.glideTo(p.e, dish, 300, p.c === a ? -.2 : .2, -.55); p.e.querySelector('.act').animate([{ transform: 'none' }, { transform: `rotate(${p.c === a ? 70 : -70}deg)` }], { duration: 400, fill: 'forwards' }); await s.wait(360);
        s.sfx.splash(); s.sparkle(dish, { n: 20, kind: 'dot', colours: [INK[p.c]], power: .7 }); got.push(p.c);
        inn.setAttribute('fill', INK[got[0]]);
        if (got.length === 2) { sw.setAttribute('opacity', 1); for (let k = 0; k < 8; k++) { const w = document.createElementNS(SVG, 'path'), r = 90, q = k * Math.PI / 4; w.setAttribute('d', `M0 0Q${Math.cos(q - .5) * r * .6} ${Math.sin(q - .5) * r * .6} ${Math.cos(q) * r} ${Math.sin(q) * r}A${r} ${r} 0 0 1 ${Math.cos(q + Math.PI / 4) * r} ${Math.sin(q + Math.PI / 4) * r}Q${Math.cos(q + Math.PI / 4 - .5) * r * .6} ${Math.sin(q + Math.PI / 4 - .5) * r * .6} 0 0z`); w.setAttribute('fill', INK[k % 2 ? a : b]); w.style.transition = 'fill .5s'; turn.append(w); } }
        const h = s.say(p.c); s.leave(p.e, 300); if (got.length === 2) { await h; done(); }
      })(); return true;
    })));
    /* stirring: how far the finger travels is what mixes the paint */
    s.help(() => dish); s.ask('stir'); dish.style.touchAction = 'none';
    await new Promise(done => {
      let last = null, far = 0, step = 0; const U = dish.getBoundingClientRect().width, need = U * 4.5, parts = [...turn.children];
      const add = d => { far += d; turn.setAttribute('transform', `rotate(${far / U * 200})`); const k = Math.min(8, far / need * 8 | 0); while (step < k) { const q = parts[[0, 3, 6, 1, 4, 7, 2, 5][step++]]; q && q.setAttribute('fill', INK[made]); s.sfx.step(); } if (far >= need) { dish.onpointerdown = dish.onpointermove = dish.onpointerup = dish.onclick = null; done(); } };
      dish.onpointerdown = e => { last = [e.clientX, e.clientY]; try { dish.setPointerCapture(e.pointerId); } catch { /* fine */ } };
      dish.onpointermove = e => { if (!last) return; const d = Math.hypot(e.clientX - last[0], e.clientY - last[1]); last = [e.clientX, e.clientY]; s.lastTouch = performance.now(); add(Math.min(d, U * .2)); };
      dish.onpointerup = dish.onpointercancel = () => last = null; dish.onclick = () => add(U * .35);
    });
    s.help(null); s.sfx.magic(); inn.setAttribute('fill', INK[made]); sw.setAttribute('opacity', 0); s.sparkle(dish, { n: 50, power: 1.4, colours: [INK[made], '#fff'] });
    const g = s.put(gift, { at: [50, 40, 50, 36], w: 32, idle: 'bob', z: 5 }); s.act(g, 'cheer', 900); await s.say(made); await s.wait(500); await s.clear();
  }
}

/* 6 · what colour is it? */
async function ask(s) {
  for (const [k, c, q] of [['parrot', 'green', 'q1'], ['sun', 'yellow', 'q2'], ['butterfly', 'blue', 'q3'], ['k_ladybird', 'red', 'q4']]) {
    const p = s.put(k, { at: [50, 47, 50, 40], w: 42, idle: 'bob' }), others = shuffle(Object.keys(POT).filter(x => x !== c)).slice(0, 2);
    const opts = shuffle([c, ...others]).map((x, i) => ({ c: x, ok: x === c, el: s.put(POT[x], { at: [26 + i * 24, 84, 20 + i * 30, 76], w: 25, delay: 400 + i * 120, button: true, label: x }) }));
    s.ask(q); await choose(s, opts, { onRight: async () => { s.act(p, 'cheer', 800); s.sparkle(p, { n: 30, kind: 'dot', colours: [INK[c]] }); await s.say('a_' + c); } }); await s.clear();
  }
}

export default {
  id: 'colours', title: 'Colours', subject: 'Colours and shapes', lang: 'en', bg: { src: 'paint', at: '50% 62%' }, packs: ['colours', 'shared'],
  lines, praise: PRAISE, party: ['pot_r', 'pot_b', 'pot_y', 'frog', 'parrot', 'duckling', 'butterfly', 'rose'],
  steps: [splash, paint, hunt, sort, mix, ask]
};
