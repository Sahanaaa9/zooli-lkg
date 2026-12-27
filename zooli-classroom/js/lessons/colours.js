/* Colours · Red, blue and yellow, and what happens when they mix
   the board teaches three colours → snapshots → paint with a finger → guess, mix and stir → trace with coloured chalk → choose a chalk and draw alone → say the colour */
import { shuffle, INK } from '../stage.js';
import { choose, rub, load, draggable, trace } from '../moves.js';
import { bowl, thing } from '../art.js';
import { write, sketch, colour, chalkStick } from '../board.js';
import { practise } from '../practise.js';
import { snapshots } from '../snapshots.js';
import { LINES, PRAISE } from '../lines.js';

const POT = { red: 'pot_r', blue: 'pot_b', yellow: 'pot_y', green: 'pot_g' };
const lines = {
  ...LINES,
  open: ['Tap a chalk!', 'Hello! We have three colours of chalk. Tap one!'],
  l_red: 'Red, like an apple.', l_blue: 'Blue, like a ball.', l_yellow: 'Yellow, like the sun.',
  red: 'Red!', blue: 'Blue!', yellow: 'Yellow!',
  hi: 'What a colourful blackboard!',
  tr_red: ['Trace the red apple', 'Take the red chalk. Start at the green dot, trace the apple, and catch the stars!'], tr_blue: ['Trace the blue ball', 'Now trace the ball with blue chalk.'], tr_yellow: ['Trace the yellow sun', 'And trace the sun. Do not forget the sunshine!'],
  photos: ['Tap a photo!', 'Look, three photos! What is happening in each one? Tap one, and see!'],
  s_red: 'Up, up, up! A red balloon is flying away!', s_blue: 'Flap, flap! A blue bird is flying in the sky.', s_yellow: 'Good morning! The yellow sun is coming up.', s_end: 'Red! Blue! Yellow!',
  c_blue: ['Which chalk is blue?', "Let's draw a blue ball. Tap the blue chalk!"], c_red: ['Which chalk is red?', "Let's draw a red apple. Tap the red chalk!"], c_yellow: ['Which chalk is yellow?', "Let's draw a yellow sun. Tap the yellow chalk!"],
  dr_blue: ['Draw a ball', 'Now draw a ball, all by yourself. Go round and round!'], dr_red: ['Draw an apple', 'Now draw a round apple.'], dr_yellow: ['Draw the sun', 'Now draw a big, round sun.'],
  p_red: ['Rub to paint the apple red', 'Oh no! The apple has lost its colour. Rub with your finger, and paint it red.'],
  p_blue: ['Paint the umbrella blue', 'Now paint the umbrella blue.'],
  p_yellow: ['Paint the banana yellow', 'And now, paint the banana yellow.'],
  d_red: 'A shiny red apple!', d_blue: 'A big blue umbrella!', d_yellow: 'A yummy yellow banana!',
  m1: ['Pour blue and yellow', 'Time for magic! Pour the blue and the yellow into the bowl.'], m2: ['Pour red and yellow', 'Now pour the red and the yellow.'], m3: ['Pour red and blue', 'Pour the red and the blue. Something magic is coming!'],
  g1: ['Guess the colour!', 'Hmm! What colour will they make? Take a guess!'], find: "Let's find out!", right: 'You guessed it!', wow: 'Surprise!',
  stir: ['Stir, stir, stir!', 'Now stir it with your finger. Round and round!'],
  green: 'Green! Blue and yellow make green.', orange: 'Orange! Red and yellow make orange.', purple: 'Purple! Red and blue make purple.',
  q1: 'What colour is the parrot?', q2: 'What colour is the sun?', q3: 'What colour is the butterfly?', q4: 'What colour is the ladybird?',
  a_green: 'Yes! The parrot is green.', a_yellow: 'Yes! The sun is yellow.', a_blue: 'Yes! The butterfly is blue.', a_red: 'Yes! The ladybird is red.'
};

/* on the board: each chalk rubs its own colour, then draws something of that colour */
async function lesson(s) {
  s.ui.caption('Tap a chalk!'); s.asked = 'open'; let left = 3, busy = false, done; const all = new Promise(r => done = r), cs = ['red', 'blue', 'yellow'], PIC = { red: 'apple', blue: 'ball', yellow: 'sun' }, TRUE = { red: '#f2564a', blue: '#46a6f5', yellow: '#ffd12e' };
  const sticks = cs.map((c, i) => s.put(chalkStick(TRUE[c]), { at: [22 + i * 28, 80, 20 + i * 30, 83], w: 25, idle: 'bob', delay: i * 120, button: true, label: c + ' chalk', z: 3 }));
  s.help(() => !busy && sticks.find(p => !p.dataset.on));
  sticks.forEach((p, i) => p.onclick = async () => {
    const c = cs[i]; s.act(p, 'jump'); if (busy) return; if (p.dataset.on) return s.say(c); busy = true; p.dataset.on = 1; p.style.visibility = 'hidden'; s.sfx.pop();
    const X = 22 + i * 28, P = 20 + i * 30, said = s.say(c);
    await write(s, { d: ['M4 24L34 4L10 48L62 6L14 74L88 10L30 90L96 34L52 96L98 66L78 97'], box: [-10, -10, 120, 120], line: 17, w: 40, at: [X, 43, P, 40], colour: TRUE[c], ms: 1300 }); await said;
    const h = s.say('l_' + c), e = await sketch(s, PIC[c], { at: [X, 43, P, 40], w: 25, ms: 700, z: 4 }); await s.wait(200); colour(s, e); s.act(e, 'cheer', 800); await h;
    p.style.visibility = ''; busy = false; if (!--left) { s.help(null); done(); }
  });
  await all; await s.say('hi'); await s.wait(300);
}

/* snapshots: the three colours, out in the world */
const snaps = s => snapshots(s, [{ id: 'red', word: '<i>red</i>', say: 's_red', sound: [['grow', 300]] }, { id: 'blue', word: '<i style="color:#2f8fe8">blue</i>', say: 's_blue', sound: [['whoosh', 200], ['whoosh', 1500]] }, { id: 'yellow', word: '<i style="color:#dc9a00">yellow</i>', say: 's_yellow', sound: [['magic', 500]] }], { outro: 's_end' });

/* trace a picture with coloured chalk */
const LINE = { red: ['M50 26C38 14 8 18 8 50C8 80 30 96 50 90C70 96 92 80 92 50C92 18 62 14 50 26', 'M50 26Q50 12 60 4'], blue: ['M50 6A44 44 0 1 1 49.900 6'], yellow: ['M50 24A26 26 0 1 1 49.900 24', 'M50 14V2', 'M86 50H98', 'M50 86V98', 'M14 50H2'] };
async function trace3(s) {
  for (const [c, k] of [['red', 'apple'], ['blue', 'ball'], ['yellow', 'sun']]) {
    s.ask('tr_' + c); const t = await trace(s, { carry: { red: 'ant', blue: 'bluebird', yellow: 'bee' }[c], d: LINE[c], box: '-14 -14 128 128', w: 9, size: 68, at: [50, 57, 50, 50], ink: INK[c] });
    const e = s.put(k, { at: [50, 57, 50, 50], w: 52, z: 4 }); s.leave(t, 250); s.sfx.magic(); s.sparkle(e, { n: 30, colours: [INK[c], '#fff'] }); s.cheer(); s.act(e, 'cheer', 800); await s.say('l_' + c); await s.clear();
  }
  await s.praise();
}

/* choose the right chalk, then draw with it alone */
async function alone(s) {
  const cs = ['red', 'blue', 'yellow'], TRUE = { red: '#f2564a', blue: '#46a6f5', yellow: '#ffd12e' };
  for (const [c, k] of [['blue', 'ball'], ['red', 'apple'], ['yellow', 'sun']]) {
    const opts = shuffle(cs).map((x, i) => ({ c: x, ok: x === c, el: s.put(chalkStick(TRUE[x]), { at: [24 + i * 26, 56, 20 + i * 30, 50], w: 28, idle: 'bob', delay: i * 120, button: true, label: x + ' chalk' }) }));
    s.ask('c_' + c); await choose(s, opts, { onWrong: o => s.say(o.c), onRight: () => s.say(c) }); await s.clear();
    s.ask('dr_' + c); const t = await practise(s, { d: LINE.blue, also: [LINE[c], LINE[c].slice(0, 1)], colour: INK[c], ms: 1500 });
    const e = s.put(k, { at: [50, 57, 50, 51], w: 52, z: 4 }); s.leave(t, 250); s.sparkle(e, { n: 24, colours: [INK[c], '#fff'] }); s.right(e, true); await s.say('l_' + c); await s.clear();
  }
  await s.praise();
}

/* give the colour back, rubbing with a finger */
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

/* two pots, one bowl, and a finger to stir */
async function mix(s) {
  const SVG = 'http://www.w3.org/2000/svg';
  for (const [i, [a, b, made, gift]] of [['blue', 'yellow', 'green', 'frog'], ['red', 'yellow', 'orange', 'carrot'], ['red', 'blue', 'purple', thing.grapes()]].entries()) {
    const dish = s.put(bowl(), { at: [50, 70, 50, 62], w: 66, h: 43, cls: 'bowl', button: true, label: 'Bowl' }), inn = dish.querySelector('.paint'), sw = dish.querySelector('.swirl'), turn = dish.querySelector('.turn'), got = [];
    const pots = [a, b].map((c, j) => ({ c, e: s.put(POT[c], { at: [j ? 84 : 16, 50, j ? 78 : 22, 34], w: 28, idle: 'bob', button: true, label: c + ' paint' }) }));
    /* guess first: every guess is welcome */
    const mixed = { green: INK.green, orange: INK.orange, purple: INK.purple }; let guess; s.ask('g1');
    const gs = shuffle(Object.keys(mixed)).map((c, j) => ({ c, el: s.put(chalkStick(mixed[c]), { at: [28 + j * 22, 28, 20 + j * 30, 85], w: 20, delay: 300 + j * 110, idle: 'bob', button: true, label: c + ' chalk' }) })); s.help(() => gs[0].el);
    await new Promise(go => gs.forEach(x => x.el.onclick = () => { if (guess) return; guess = x.c; s.sfx.pop(); s.act(x.el, 'cheer', 700); gs.forEach(y => y !== x && s.leave(y.el)); go(); })); s.help(null); await s.say('find'); s.leave(gs.find(x => x.c === guess).el);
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
    const g = s.put(gift, { at: [50, 40, 50, 36], w: 32, idle: 'bob', z: 5 }); s.act(g, 'cheer', 900); await s.say(guess === made ? 'right' : 'wow'); await s.say(made); await s.wait(500); await s.clear();
  }
}

/* what colour is it? */
async function ask(s) {
  for (const [k, c, q] of [['parrot', 'green', 'q1'], ['sun', 'yellow', 'q2'], ['butterfly', 'blue', 'q3'], ['k_ladybird', 'red', 'q4']]) {
    const p = s.put(k, { at: [50, 47, 50, 40], w: 42, idle: 'bob' }), others = shuffle(Object.keys(POT).filter(x => x !== c)).slice(0, 2);
    const opts = shuffle([c, ...others]).map((x, i) => ({ c: x, ok: x === c, el: s.put(POT[x], { at: [26 + i * 24, 84, 20 + i * 30, 76], w: 25, delay: 400 + i * 120, button: true, label: x }) }));
    s.ask(q); await choose(s, opts, { onRight: async () => { s.act(p, 'cheer', 800); s.sparkle(p, { n: 30, kind: 'dot', colours: [INK[c]] }); await s.say('a_' + c); } }); await s.clear();
  }
}

export default {
  id: 'colours', title: 'Colours', subject: 'Colours and shapes', lang: 'en', packs: ['colours', 'shared'],
  lines, praise: PRAISE, sticker: 'parrot',
  steps: [lesson, snaps, paint, mix, trace3, alone, ask]
};
