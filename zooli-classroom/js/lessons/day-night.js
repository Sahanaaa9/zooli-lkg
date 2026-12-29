/* Our world · Day and Night Adventure
   meet the sun and the moon → pull the sun across the sky and bring out the night → who wakes up by day, who by night → what do we do, and when → a little memory game
   There is no blackboard here: every activity is one full-colour landscape whose sky, light and shadows really change (js/world.js). */
import { shuffle } from '../stage.js';
import { choose, dragAll, tick } from '../moves.js';
import { world, arc, curtain, pane, owl, firefly } from '../world.js';
import { LINES, PRAISE } from '../lines.js';

const lines = {
  ...LINES,
  open: ['Tap the sun!', 'Hello, hello! Someone is hiding behind the hill! Tap, and wake them up!'],
  sun1: 'The sun! Good morning, sun!', sun2: 'The sun is big and bright. When the sun shines, it is day!', sun3: ['Tap the sun!', 'Tap the sun again, and wake up the flowers!'], sun4: 'Wow! The flowers love the sun!',
  bye: 'The sun is going down. Bye bye, sun!', moon0: ['Tap the moon!', 'Ooh! Now it is dark. Who is hiding now? Tap!'], moon1: 'The moon! Good evening, moon!', moon2: 'The moon glows softly. When the sky is dark, it is night!',
  stars: ['Tap the stars!', 'The stars are sleeping. Tap them, and light them up!'], star: 'A star!', all: 'Sun in the day! Moon and stars at night!',
  pull: ['Pull the sun!', 'Now you make the night! Pull the sun slowly across the sky.'], set: 'Look at the colours! The sun is going down. This is the sunset!', pullm: ['Pull up the moon!', 'It is getting dark. Pull up the moon, and the stars will come out!'], night: 'Wow! You made the night!',
  pulls: ['Pull up the sun!', 'Now wake up the sun! Pull it up into the sky.'], day: 'Good morning! You made the day!', turns: 'Day, then night, then day again. Every single day!',
  who: ['Who wakes up?', 'Look! Here it is day. And here it is night. Let us find a home for our friends!'],
  a_bird: ['Day or night?', 'A bird! When does it wake up? Bring it to the day, or to the night.'], a_owl: ['Day or night?', 'An owl! When does the owl wake up?'], a_butterfly: ['Day or night?', 'A butterfly! When does it fly?'], a_bat: ['Day or night?', 'A bat! When does the bat wake up?'], a_bee: ['Day or night?', 'A bee! When does the bee go to the flowers?'], a_firefly: ['Day or night?', 'A firefly! It has a little light. When does it glow?'],
  y_bird: 'Yes! The bird wakes up with the sun, and sings!', y_owl: 'Yes! The owl sleeps all day, and wakes up at night!', y_butterfly: 'Yes! Butterflies fly in the warm sunshine!', y_bat: 'Yes! Bats fly at night, and sleep in the day!', y_bee: 'Yes! Bees visit the flowers in the day!', y_firefly: 'Yes! Fireflies glow in the dark night!',
  n_day: 'It is dark here. This friend is sleeping now! Try the sunny side.', n_night: 'It is bright here. This friend is sleeping now! Try the side with the moon.', friends: 'Some friends wake up in the day. Some friends wake up at night!',
  do1: ['Sun or moon?', 'What do we do in the day? And what do we do at night? Give each picture to the sun, or to the moon!'], do2: ['Sun or moon?', 'Here are some more pictures!'],
  y_breakfast: 'We eat breakfast in the morning. Yummy!', y_sleeping: 'We sleep at night. Good night, sleep tight!', y_school: 'We go to school in the day!', y_playing: 'We play outside in the day. Wheee!', y_lamp: 'At night it is dark, so we turn on the lamp!', y_wakeup: 'We wake up in the morning. Good morning!',
  d_day: 'Hmm! We do this when the sun is up. Give it to the sun!', d_night: 'Hmm! We do this when it is dark. Give it to the moon!', did: 'Wow! That is our whole day, and our whole night!',
  look: ['Look carefully!', 'Look at this picture! What can you see? Tap the green tick when you are ready.'], look2: ['Look carefully!', 'Here is another picture! Look at everything. Tap the green tick when you are ready.'], hide: 'Whoosh! The clouds are hiding it!',
  q_sky: ['What was in the sky?', 'What was in the sky? The sun, or the moon?'], q_who: ['Who was there?', 'Who was in the picture? Tap two friends!'], one: 'Yes! And who else?', q_when: ['Day or night?', 'Was it day, or was it night?'],
  peek: "Let's peek!", there: 'Look! You remembered everything!',
  w_sun: 'The sun!', w_moon: 'The moon!', w_butterfly: 'A butterfly!', w_rabbit: 'A rabbit!', w_owl: 'An owl!', w_firefly: 'A firefly!', w_bat: 'A bat!', w_day: 'Yes! It was day!', w_night: 'Yes! It was night!'
};
const LOOK = { bird: 'bluebird', owl, firefly }, look = k => LOOK[k] || k;
const tapped = (s, e) => { s.help(() => e); return new Promise(go => e.onclick = () => { e.onclick = null; s.help(null); s.ui.caption(''); go(); }); };

/* 1 · someone hides behind the hill */
async function meet(s) {
  const w = world(s, { t: .3 }), sun = w.light('sun', { at: [50, 55, 50, 55], w: 40, cls: 'light sun beat' }); s.ui.caption('Tap the sun!'); s.asked = 'open';
  await tapped(s, sun); sun.classList.remove('beat'); s.sfx.grow(); w.to(0, 1600); await s.glide(sun, [50, 28, 50, 27], 1600); s.sparkle(sun, { n: 40, power: 1.4, colours: ['#ffe46b', '#fff', '#ffc12e'] }); s.act(sun, 'spin', 900); await s.say('sun1'); await s.say('sun2');
  /* each touch of the sun wakes one flower */
  const buds = [[34, 80, 28, 82], [50, 86, 50, 90], [66, 80, 72, 82]].map((at, i) => s.put('flower', { at, w: 8, z: 4, delay: i * 120, cls: 'unlit' })); s.ask('sun3'); s.help(() => sun); let n = 0;
  await new Promise(go => sun.onclick = () => { if (n > 2) return; const b = buds[n++]; s.act(sun, 'spin', 700); s.sfx.count(n); s.sparkle(sun, { n: 14, colours: ['#ffe46b', '#fff'] }); setTimeout(() => { b.classList.remove('unlit'); b.style.transition = 'width .7s, height .7s'; b.style.setProperty('--w', 24); s.act(b, 'cheer', 700); s.sparkle(b, { n: 12 }); }, 250); if (n === 3) { sun.onclick = null; go(); } });
  s.help(null); s.ui.caption(''); await s.wait(900); await s.say('sun4');
  /* the sun goes, the moon comes */
  const h = s.say('bye'); w.to(1, 4200); await s.glide(sun, [78, 74, 82, 74], 4200); await h; sun.remove(); s.sfx.crickets();
  const moon = w.light('moon', { at: [50, 56, 50, 56], w: 36, cls: 'light moon beat' }); s.ask('moon0'); await tapped(s, moon); moon.classList.remove('beat'); s.sfx.magic(); await s.glide(moon, [50, 28, 50, 27], 1700); s.sparkle(moon, { n: 30, colours: ['#fff', '#cfdcff', '#ffe46b'] }); await s.say('moon1'); await s.say('moon2');
  const stars = [[20, 26, 18, 17], [33, 14, 24, 40], [68, 13, 78, 40], [81, 27, 82, 17]].map((at, i) => s.put('star', { at, w: 15, z: 1, delay: i * 130, cls: 'unlit', button: true, label: 'star', idle: 'float' })); let lit = 0; s.ask('stars'); s.help(() => stars.find(e => e.classList.contains('unlit')));
  await new Promise(go => stars.forEach(e => e.onclick = async () => { s.act(e, 'spin', 700); if (!e.classList.contains('unlit')) return s.sfx.twinkle(lit); e.classList.remove('unlit'); const k = ++lit; s.sfx.note(k); s.sfx.twinkle(k * 2); s.sparkle(e, { n: 22, colours: ['#ffe46b', '#fff'] }); const said = s.say('star'); if (k === 4) { s.help(null); await said; go(); } }));
  s.ui.caption(''); stars.forEach((e, i) => setTimeout(() => s.act(e, 'cheer', 800), i * 120)); await s.right(moon, true); await s.say('all'); await s.wait(300);
}

/* 2 · the child pulls the sun over the sky, and the whole land changes with it */
async function turn(s) {
  const w = world(s, { t: 0 }), tall = innerHeight > innerWidth;
  const way = s.put(`<svg viewBox="0 0 100 100" preserveAspectRatio="none"><path d="${Array.from({ length: 41 }, (_, i) => `${i ? 'L' : 'M'}${arc(i / 40).join(' ')}`).join('')}" fill="none" stroke="#fff" stroke-width="7" stroke-linecap="round" stroke-dasharray=".1 20" vector-effect="non-scaling-stroke"/></svg>`, { cls: 'whole path', z: 1, from: 'none' }); way.querySelector('.in').style.inset = 0;
  /* moves along the arc with the finger, from p to `end`. Resolves when it gets there */
  const pull = (e, from, end, change) => new Promise(done => {
    let p = from, held = false, over = false; const mark = s.put('<i></i>', { at: [...arc(end), ...arc(end)], w: 8, from: 'none' }); mark.style.pointerEvents = 'none';
    const go = v => { p = v; const a = arc(p); s.place(e, a); change(p); if (!over && p >= end - .03) { over = true; held = false; e.classList.remove('held'); e.onpointerdown = e.onpointermove = e.onpointerup = e.onpointercancel = null; s.help(null); s.ui.caption(''); mark.remove(); done(); } };
    s.place(e, arc(from)); change(from); s.help(() => !held && [e, mark]);
    e.classList.add('drag'); e.onpointerdown = ev => { held = true; try { e.setPointerCapture(ev.pointerId); } catch { /* old browsers */ } e.classList.add('held'); s.sfx.tap(); };
    let tick = 0; e.onpointermove = ev => { if (!held) return; const r = s.el.getBoundingClientRect(), want = Math.max(from, Math.min(end, ((ev.clientX - r.left) / r.width * 100 - 10) / 80)); go(p + Math.max(-.035, Math.min(.035, want - p))); if (performance.now() - tick > 130) { tick = performance.now(); s.sfx.twinkle(p * 14 | 0); } };
    e.onpointerup = e.onpointercancel = () => { held = false; e.classList.remove('held'); };
    /* a tap helps it along too */
    e.addEventListener('keydown', ev => { if (!over && (ev.key === 'Enter' || ev.key === ' ')) go(Math.min(end, p + .12)); });
  });
  const sun = w.light('sun', { w: tall ? 28 : 32, idle: '' }); s.ask('pull'); let told = false;
  await pull(sun, .12, .97, p => { w.set(p < .5 ? 0 : (p - .5) / .47 * .74); if (p > .8 && !told) { told = true; s.ui.caption(''); s.say('set'); } });
  await s.glide(sun, [94, 90, 94, 90], 900); sun.remove(); await s.wait(2600);
  const moon = w.light('moon', { w: tall ? 26 : 30, idle: '' }); s.ask('pullm'); await pull(moon, .1, .5, p => w.set(.74 + (p - .1) / .4 * .26)); s.sfx.magic(); s.sfx.crickets();
  const out = [[18, 30, 18, 20], [32, 14, 30, 46], [68, 13, 72, 46], [84, 30, 84, 20]].map((at, i) => { setTimeout(() => s.alive && s.sfx.note(i), i * 220); return s.put('star', { at, w: 13, z: 1, delay: i * 220, idle: 'float' }); });
  s.right(moon, true); await s.say('night'); await s.wait(1200);
  out.forEach(e => s.leave(e, 700)); s.glide(moon, [96, 90, 96, 90], 2200); await s.wait(2200); moon.remove();
  const sun2 = w.light('sun', { w: tall ? 28 : 32, idle: '' }); s.ask('pulls'); await pull(sun2, .08, .5, p => w.set(1 - (p - .08) / .42)); s.sfx.grow(); s.right(sun2, true); s.leave(way); if (await s.hear('rooster')) await s.say('day');
  await s.say('turns'); await s.wait(300);
}

/* 3 · half the land is day, half is night: every animal goes to its own time */
async function wakes(s) {
  world(s, { split: true }); s.put('sun', { at: [22, 20, 22, 17], w: 24, z: 1, idle: 'float', cls: 'light sun' }); s.put('moon', { at: [78, 20, 78, 17], w: 22, z: 1, idle: 'float', cls: 'light moon' });
  const zone = (x, label) => s.put('<i></i>', { at: [x, 41, x, 37], w: 2, h: 2, z: 4, cls: 'zone', button: true, label, from: 'none' }), day = zone(25, 'Day'), night = zone(75, 'Night'); for (const z of [day, night]) { z.style.width = '46%'; z.style.height = '70%'; }
  const SLOT = { bird: [15, 46, 14, 34], butterfly: [36, 34, 36, 40], bee: [35, 58, 16, 52], owl: [85, 46, 86, 34], bat: [64, 34, 64, 40], firefly: [65, 58, 84, 52] }, all = [];
  await s.say('who');
  for (const k of ['bird', 'owl', 'butterfly', 'bat', 'firefly', 'bee']) {
    const to = ['bird', 'butterfly', 'bee'].includes(k) ? day : night, e = s.put(look(k), { at: [50, 82, 50, 84], w: 28, z: 6, from: 'bottom', idle: 'bob', button: true, label: k }); all.push(e); s.ask('a_' + k);
    await dragAll(s, [{ el: e, to }], [day, night], { stay: false, onWrong: () => s.say(to === day ? 'n_day' : 'n_night'), onPlace: async () => {
      s.ui.caption(''); e.style.setProperty('--w', 19); e.style.zIndex = 5; s.glide(e, SLOT[k], 700); if (k === 'owl') s.sfx.hoot(); if (k === 'firefly' || k === 'bat') s.sfx.crickets(); if (k === 'bird') await s.hear('bird'); else await s.wait(750); s.act(e, 'cheer', 800); await s.say('y_' + k); } });
    e.onclick = () => { s.act(e, 'jump'); s.sfx.boing(); }; e.style.pointerEvents = 'none';
  }
  all.forEach((e, i) => setTimeout(() => s.act(e, i % 2 ? 'spin' : 'jump', 700), i * 130)); await s.say('friends'); await s.praise();
}

/* 4 · pictures of our day: the sun takes some, the moon takes the others, and the sky follows */
async function doing(s) {
  const w = world(s, { t: 0 }), sun = w.light('sun', { at: [24, 24, 25, 20], w: 34, z: 4 }), moon = w.light('moon', { at: [76, 24, 75, 20], w: 32, z: 4 });
  const slots = { sun: [[9, 57, 14, 42], [22, 57, 37, 42], [35, 57, 14, 55], [48, 57, 37, 55]], moon: [[69, 57, 63, 42], [83, 57, 86, 42]] }, used = { sun: 0, moon: 0 }, done = [];
  const PIC = { school: 'school', lamp: 'lamp' };
  for (const [i, set] of [['breakfast', 'sleeping', 'school'], ['playing', 'lamp', 'wakeup']].entries()) {
    const items = set.map((k, j) => ({ k, to: ['sleeping', 'lamp'].includes(k) ? moon : sun, el: s.put(PIC[k] || 'day_' + k, { at: [24 + j * 26, 83, 18 + j * 32, 82], w: 26, z: 6, from: 'bottom', delay: j * 160, button: true, label: k, cls: 'card4' }) }));
    s.ask('do' + (i + 1));
    await dragAll(s, items, [sun, moon], { stay: false, onWrong: it => s.say(it.to === sun ? 'd_day' : 'd_night'), onPlace: async it => {
      const side = it.to === sun ? 'sun' : 'moon', at = slots[side][used[side]++]; done.push(it.el); it.el.style.pointerEvents = 'none'; w.to(side === 'sun' ? 0 : 1, 1500); s.act(it.to, 'cheer', 800); it.el.style.setProperty('--w', 13); it.el.style.zIndex = 5; s.glide(it.el, at, 700).then(() => it.el.classList.add('peg'));
      if (side === 'moon') s.sfx.crickets(); await s.say('y_' + it.k); } });
  }
  s.ui.caption(''); done.forEach((e, i) => setTimeout(() => s.act(e, 'jump'), i * 130)); await s.say('did'); await s.praise();
}

/* 5 · look as long as you like; then clouds roll in. After a miss they open once more for a peek */
async function remember(s) {
  for (const [round, r] of [{ t: 0, sky: 'sun', in: ['butterfly', 'rabbit'], out: ['owl'] }, { t: 1, sky: 'moon', in: ['owl', 'firefly'], out: ['bat', 'butterfly'] }].entries()) {
    const w = world(s, { t: r.t }), light = w.light(r.sky, { at: [50, 23, 50, 20], w: 32 }), AT = { butterfly: [32, 40, 26, 42], rabbit: [58, 76, 56, 80], owl: [84, 46, 78, 47], firefly: [36, 58, 30, 45] };
    const seen = [light, ...r.in.map((k, i) => s.put(look(k), { at: AT[k], w: 25, z: 4, idle: 'bob', delay: 300 + i * 200, button: true, label: k }))]; if (round) for (const at of [[22, 18, 18, 14], [76, 16, 82, 14]]) seen.push(s.put('star', { at, w: 12, z: 1, idle: 'float' }));
    seen.slice(0, 3).forEach((e, i) => e.onclick = () => { s.act(e, 'jump'); s.sparkle(e, { n: 10 }); s.say('w_' + [r.sky, ...r.in][i]); });
    const clouds = curtain(s); if (round) s.sfx.crickets(); s.ask(round ? 'look2' : 'look');
    await new Promise(go => { const t = tick(s, [50, 88, 50, 92], 18, () => { t.onclick = null; s.sfx.pop(); s.leave(t); go(); }); t.style.zIndex = 8; s.help(() => t); }); s.help(null); s.ui.caption(''); seen.forEach(e => e.onclick = null);
    const h = s.say('hide'); await clouds.close(); await h;
    const peek = async () => { const e = [...s.el.querySelectorAll('.answer')]; e.forEach(x => { x.style.opacity = 0; x.style.pointerEvents = 'none'; }); const p = s.say('peek'); await clouds.open(); await p; await s.wait(2200); await clouds.close(); e.forEach(x => { x.style.opacity = ''; x.style.pointerEvents = ''; }); return true; };
    const answer = (what, at, o) => s.put(what, { at, w: 34, z: 25, idle: 'bob', button: true, cls: 'answer', ...o }), away = es => { es.forEach(e => s.leave(e)); s.ui.caption(''); return s.wait(500); };
    /* what was in the sky? */
    s.ask('q_sky'); let es = ['sun', 'moon'].map((k, i) => ({ k, el: answer(k, [30 + i * 40, 55, 28 + i * 44, 50], { label: k, delay: i * 150 }), ok: k === r.sky })); await choose(s, es, { onWrong: peek, onRight: o => s.say('w_' + o.k) }); await away(es.map(e => e.el));
    /* who was there? */
    s.ask('q_who'); const ks = shuffle([...r.in, ...r.out]), at = ks.length > 3 ? [[17, 56, 28, 36], [39, 56, 72, 36], [61, 56, 28, 64], [83, 56, 72, 64]] : [[22, 56, 28, 36], [50, 56, 72, 36], [78, 56, 50, 64]]; let left = r.in.length, busy = false;
    es = ks.map((k, i) => ({ k, el: answer(look(k), at[i], { w: 28, label: k, delay: i * 130 }) })); s.help(() => !busy && es.find(e => !e.on && r.in.includes(e.k)).el);
    await new Promise(go => es.forEach(e => e.el.onclick = async () => {
      if (busy || e.on) return; busy = true;
      if (r.in.includes(e.k)) { e.on = true; left--; if (!left) s.help(null); s.sfx.good(); s.act(e.el, 'cheer', 700); s.sparkle(e.el, { n: 20 }); e.el.classList.add('glow'); await s.say('w_' + e.k); if (!left) { s.cheer(e.el); return go(); } await s.say('one'); }
      else { s.wrong(e.el); await peek(); s.repeat(); }
      busy = false;
    })); await s.wait(700); await away(es.map(e => e.el));
    /* was it day or night? */
    s.ask('q_when'); es = [false, true].map((n, i) => ({ n, el: answer(pane(n), [30 + i * 40, 55, 28 + i * 44, 50], { label: n ? 'night' : 'day', delay: i * 150 }), ok: +n === r.t })); await choose(s, es, { onWrong: peek, onRight: o => s.say(o.n ? 'w_night' : 'w_day') }); await away(es.map(e => e.el));
    await clouds.open(); seen.forEach((e, i) => setTimeout(() => { s.act(e, 'cheer', 800); s.sparkle(e, { n: 12 }); }, i * 150)); await s.say('there'); await s.praise(); if (!round) { [...s.el.children].forEach(e => s.leave(e, 500)); await s.wait(520); }
  }
}

export default {
  id: 'day-night', title: 'Day and Night Adventure', subject: 'Our world', group: 3, lang: 'en', packs: ['day-night', 'shared'],
  lines, praise: PRAISE, sticker: 'moon', soft: true, steps: [meet, turn, wakes, doing, remember]
};
