/* Colours · Red, blue and yellow, and what happens when they mix
   the board teaches three colours → paint the night sky with fireworks → guess, mix and stir */
import { shuffle, INK } from '../stage.js';
import { draggable } from '../moves.js';
import { bowl, thing } from '../art.js';
import { write, sketch, colour, chalkStick } from '../board.js';
import { fireworks } from '../play-fireworks.js';
import { LINES, PRAISE } from '../lines.js';

const POT = { red: 'pot_r', blue: 'pot_b', yellow: 'pot_y', green: 'pot_g' };
const lines = {
  ...LINES,
  open: ['Tap a chalk!', 'Hello, hello! Are you ready for colours? Wow, three bright chalks! Tap one!'],
  l_red: 'Red! Like a yummy apple!', l_blue: 'Blue! Like a bouncy ball!', l_yellow: 'Yellow! Like the big, bright sun!',
  red: 'Red!', blue: 'Blue!', yellow: 'Yellow!',
  hi: 'Wow! What a colourful blackboard!',
  m1: ['Pour blue and yellow', "Ooh! It's time for magic! Pour the blue and the yellow into the bowl!"], m2: ['Pour red and yellow', 'More magic! Now pour the red and the yellow!'], m3: ['Pour red and blue', 'Last one! Pour the red and the blue! Something magic is coming!'],
  g1: ['Guess the colour!', 'Hmm! What colour will they make? Take a guess!'], find: "Ooh! Let's find out!", right: 'Yes! You guessed it!', wow: 'Wow! Surprise!',
  stir: ['Stir, stir, stir!', 'Now stir it with your finger! Round and round and round!'],
  green: 'Wow! Green! Blue and yellow make green!', orange: 'Wow! Orange! Red and yellow make orange!', purple: 'Wow! Purple! Red and blue make purple!',
  fw1: ['Draw with light!', 'Wow, look at the night sky! Pick a colour, and draw with light!'], fw2: ['Magic drawing!', 'Ooh! Now the sky is magic! Draw one little line, and watch what happens!'], fw3: ['Draw anything!', 'Now draw anything you like! A star, a flower, or a funny face!'], fw4: ['Draw one more!', 'Ooh! What will you draw this time?'],
  fire: 'Are you ready? Press the big rocket!', up: 'Three! Two! One! Whoosh!', wow1: 'Wow! Look! You painted the whole sky!', wow2: 'Ooh! Look at that! A giant flower of light!', wow3: 'Boom! Hooray! That was amazing!',
  show: 'And now, the big moment! Your very own firework show!', showend: 'Hooray! What a show! Everybody loves it!', again_: ['', 'That was so much fun! Do you want to make one more?'],
  n_red: 'Red!', n_orange: 'Orange!', n_yellow: 'Yellow!', n_green: 'Green!', n_blue: 'Blue!', n_purple: 'Purple!', n_pink: 'Pink!'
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

export default {
  id: 'colours', title: 'Colours', subject: 'Colours and shapes', lang: 'en', packs: ['colours', 'shared'],
  lines, praise: PRAISE, sticker: 'parrot',
  steps: [lesson, fireworks, mix]
};
