/* A visit to the zoo. Reusable engine: the lesson gives the animals, the places and the words; this file gives the gate, the walk from place to place, meeting, hiding, feeding, babies, moving along and the safari ride.
   d = { animals: { name: { place, act } }, … } — see js/lessons/zoo-animals.js. Children pull, stroke, carry and move; a tap on an animal always tells about it again. */
import { animal } from './animals.js';
import { PLACES, GATE, BUSH, TREE, TALL, JEEP, BADGE, HAT } from './zoo-places.js';
import { shuffle, upright, calm, haul, rubOver, sweep, mark } from './common.js';
import { draggable } from '../moves.js';
import { onTalk } from '../audio.js';
import { confetti } from '../fx.js';

/* ── animals on the stage ── */
/* [width, height] of each drawing, as large as it should stand on a wide and on a tall screen */
const SIZE = { lion: [58, 55], elephant: [66, 61], giraffe: [46, 66], monkey: [52, 53], zebra: [56, 56], penguin: [42, 50] }, BABY = { lion: [32, 27], elephant: [36, 30], giraffe: [31, 41] };
export const beast = (s, name, at, o = {}) => { const [w, h] = (o.baby ? BABY : SIZE)[name], k = o.k || 1, up = upright() ? 1.12 : 1, e = s.put(animal(name, o), { at, w: w * k * up, h: h * k * up, z: 5, from: 'fade', button: true, label: (o.baby ? 'baby ' : '') + name, ...o.put, cls: 'zooling ' + (o.cls || '') }); e.kind = name; return e; };
const svg = e => e.querySelector('.beast');
/** switches a movement on for a while: loud, happy, walk, up, reach, swing, hop, waddle */
export const live = (e, how, ms) => { const b = svg(e); if (!b) return; b.classList.add(how); if (ms) setTimeout(() => b.classList.remove(how), ms); };
const still = (e, how) => svg(e)?.classList.remove(how);
/** the animal calls, with its mouth open */
async function call(s, e) { live(e, 'loud'); s.act(e, 'grow', 700); if (e.kind === 'elephant') live(e, 'up'); const v = await s.hear(e.kind); still(e, 'loud'); still(e, 'up'); return v; }
async function walk(s, e, to, ms = 1800) { live(e, 'walk'); await s.glide(e, to, ms); still(e, 'walk'); }
const from = (at, dx) => [at[0] + dx, at[1], at[2] + dx, at[3]];

/* ── places ── */
export function place(s, name, cls = '') {
  s.ui.host.classList.add('outdoors'); const drawn = PLACES[name];
  return s.put(drawn || `<img src="assets/scene/${name}.webp" alt="" draggable="false" style="object-position:${name === 'meadow' ? '82%' : '50%'} 70%">`, { cls: 'whole place ' + cls, z: 0, from: 'none' });
}
/** The guide stands at the side, and bobs while speaking */
export function guide(s) {
  const e = s.put(`<span class="guide"><img src="assets/img/guide.webp" alt="" draggable="false">${HAT}</span>`, { at: [9, 84, 14, 92], w: 23, h: 30, z: 20, from: 'bottom', cls: 'stay guiding', button: true, label: 'Guide', tap: () => s.asked && s.repeat() }), off = onTalk(on => e.isConnected ? e.classList.toggle('talking', on) : off()); return e;
}
/** Walk on: the old place slides away, the new one comes in with everything put on the stage by `fill` */
export async function travel(s, name, fill = () => {}) {
  const W = s.el.clientWidth + 4 * parseFloat(getComputedStyle(s.el).getPropertyValue('--w') || 0) + innerWidth * .06, ms = calm ? 40 : 1500, old = [...s.el.children].filter(e => !e.classList.contains('stay')), ease = { duration: ms, easing: 'cubic-bezier(.5,.05,.4,1)', fill: 'forwards' };
  s.help(null); s.ui.caption(''); s.sfx.whoosh(); old.forEach(e => { e.style.pointerEvents = 'none'; e.classList.add('gone0'); e.animate([{ translate: '0px' }, { translate: -W + 'px' }], ease).onfinish = () => e.remove(); });
  const p = place(s, name), got = fill(p), fresh = [...s.el.children].filter(e => !old.includes(e) && !e.classList.contains('stay'));
  fresh.forEach(e => e.animate([{ translate: W + 'px' }, { translate: '0px' }], { ...ease, fill: 'backwards' })); for (let i = 0; i < 4; i++) setTimeout(() => s.alive && s.sfx.step(), i * 300); await s.wait(ms); return got;
}
/** After something was learned the child may touch the animal and hear it again; if nothing happens, the walk goes on */
async function linger(s, e, id, ms = 2600) {
  let until = performance.now() + ms, busy = false;
  e.onclick = async () => { if (busy) return; busy = true; s.act(e, 'jump', 600); await call(s, e) && await s.say(id); busy = false; until = performance.now() + 1500; };
  while (busy || performance.now() < until) await s.wait(120);
  e.onclick = null;
}

/* ── 1 · the gate opens ── */
export async function arrive(s) {
  const bg = place(s, 'front'), wide = !upright(), gate = s.put(GATE, { at: [50, 58, 50, 52], w: wide ? 94 : 88, h: wide ? 70 : 66, z: 6, from: 'none', cls: 'gatebox' });
  [['butterfly', [58, 14, 60, 12]], ['bluebird', [80, 20, 80, 20]], ['butterfly', [88, 58, 88, 74]]].forEach(([k, at], i) => s.put(k, { at, w: 9, z: 8, idle: 'float', delay: 300 + i * 200, from: i % 2 ? 'left' : 'right' }));
  guide(s); s.sfx.win(); await s.wait(700); await s.say('welcome');
  const pull = s.put('<svg viewBox="0 0 80 80"><circle cx="40" cy="40" r="30" fill="#fff6d0" stroke="#ff8a3c" stroke-width="10"/><path d="M28 26l14 14l-14 14M44 26l14 14l-14 14" fill="none" stroke="#d9541e" stroke-width="7" stroke-linecap="round" stroke-linejoin="round"/></svg>', { at: [50, 72, 50, 64], w: 17, z: 9, cls: 'beat', button: true, label: 'Open the gate' });
  s.ask('open_gate'); let last = 0; await haul(s, pull, [78, 72, 82, 64], p => { gate.style.setProperty('--open', p); if (p - last > .2) { last = p; s.sfx.step(); } });
  s.leave(pull); s.ui.caption(''); s.sfx.magic(); s.sparkle(gate, { n: 60, power: 1.8 }); confetti(60);
  /* through the gate, into the park */
  const park = place(s, 'park', 'far'); park.style.zIndex = 1; [bg, gate].forEach(e => { e.classList.add('through'); setTimeout(() => e.remove(), 1700); }); s.sfx.whoosh(); await s.wait(calm ? 60 : 1500);
  const pals = [['giraffe', [27, 47, 24, 42], .62], ['elephant', [69, 50, 72, 40], .5], ['zebra', [46, 58, 50, 56], .46], ['lion', [86, 72, 80, 66], .56], ['monkey', [32, 78, 40, 78], .46]].map(([k, at, z], i) => { const e = beast(s, k, at, { k: z, put: { delay: i * 220, from: 'pop', z: 4 + i } }); setTimeout(() => s.alive && live(e, 'happy', 1600), 600 + i * 350); e.onclick = () => { s.act(e, 'jump', 600); live(e, 'happy', 900); s.sfx.boing(); }; return e; });
  await s.say('inside'); pals.forEach((e, i) => setTimeout(() => s.act(e, 'jump', 600), i * 110)); await s.say('start');
}

/* ── 2 · five friends ── */
/* what the child does with each animal: always about the part that makes it special */
const DO = {
  async mane(s, e) { await rubOver(s, e, 3, k => { s.act(e, 'munch', 500); s.sparkle(e, { n: 14 }); s.sfx.note(k); live(e, 'happy', 700); }); },
  async trunk(s, e) { const w = s.where(e, -.24, .1), to = s.where(e, -.32, -.42), ring = s.put('<i class="ring"></i>', { at: w, w: 17, z: 9, cls: 'beat', button: true, label: 'trunk' }); live(e, 'held'); await haul(s, ring, to, p => svg(e).style.setProperty('--lift', p)); s.leave(ring); s.sfx.splash(); s.sfx.rain(); for (let i = 0; i < 3; i++) { s.sparkle(ring, { n: 26, power: 1.700, kind: 'dot', colours: ['#8fd8ff', '#fff', '#4fb4f4'] }); await s.wait(260); } still(e, 'held'); svg(e).style.removeProperty('--lift'); },
  async neck(s, e) { const ring = s.put('<i class="ring"></i>', { at: s.where(e, -.2, -.1), w: 17, z: 9, cls: 'beat', button: true, label: 'neck' }); await haul(s, ring, s.where(e, -.2, -.47), p => svg(e).style.setProperty('--reach', p)); s.leave(ring); s.sfx.grow(); s.sfx.munch(); live(e, 'happy', 1200); await s.wait(900); svg(e).style.setProperty('--reach', 0); },
  async branch(s, e) { const [x, y, px, py] = s.where(e), goal = [x < 50 ? 74 : 26, y, px < 50 ? 72 : 28, py]; e.classList.add('beat0'); await haul(s, e, goal, p => { svg(e).style.setProperty('--sw', Math.sin(p * Math.PI * 3)); e.style.setProperty('--dy', -Math.abs(Math.sin(p * Math.PI * 2)) * 12 * s.el.clientHeight / 100 + 'px'); }); e.style.setProperty('--dy', '0px'); svg(e).style.setProperty('--sw', 0); s.sfx.boing(); live(e, 'happy', 1000); },
  async stripes(s, e) { await rubOver(s, e, 3, k => { s.sfx.note(k); s.sfx.scratch(); s.act(e, 'grow', 500); s.sparkle(e, { n: 16, colours: ['#fff', '#38343f'] }); }); }
};
const STAND = () => upright() ? [50, 60, 52, 58] : [54, 57, 52, 58];
export const meet = list => async s => {
  guide(s); s.asked = null;
  for (const [i, { name, zone, does }] of list.entries()) {
    const at = STAND(); if (name === 'giraffe') { at[1] = 58; at[3] = 57; }
    const e = await travel(s, zone, () => name === 'monkey' ? beast(s, name, [30, 60, 32, 58]) : beast(s, name, from(at, 90)));
    if (name === 'monkey') { live(e, 'hop'); await s.wait(1300); still(e, 'hop'); } else await walk(s, e, at, 1900);
    if (!await call(s, e)) await s.wait(200); live(e, 'happy', 2600); await s.ask('m_' + name);
    s.ask('p_' + name); await DO[does](s, e); s.help(null); s.ui.caption(''); s.cheer(e); live(e, 'happy', 2200); await s.say('d_' + name);
    await linger(s, e, 'm_' + name); if (i < list.length - 1) await s.say('come' + (i % 4 + 1));
  }
  await s.say('met');
};

/* ── 3 · who is hiding? ── */
/** something that can be pulled or pushed aside; a tap does it, too */
const part = (s, e, side = 1) => new Promise(go => { let p = null, done = false; const open = () => { if (done) return; done = true; e.onpointerdown = e.onpointermove = e.onclick = null; s.sfx.whoosh(); e.style.pointerEvents = 'none'; e.animate([{ translate: '0px', rotate: '0deg', opacity: 1 }, { translate: `${side * 90}%`, rotate: `${side * 24}deg`, opacity: 0 }], { duration: 650, easing: 'ease-in', fill: 'forwards' }).onfinish = () => e.remove(); go(e); }; e.classList.add('drag'); e.onpointerdown = ev => { p = [ev.clientX, ev.clientY]; try { e.setPointerCapture(ev.pointerId); } catch { /* old browsers */ } s.act(e, 'no', 300); }; e.onpointermove = ev => { if (!p) return; if (Math.hypot(ev.clientX - p[0], ev.clientY - p[1]) > 24) open(); }; e.onclick = open; });
const rustle = (s, e) => { e.classList.add('rustle'); s.sfx.scratch(); setTimeout(() => e.classList.remove('rustle'), 1200); };
async function found(s, e, name) { s.help(null); s.ui.caption(''); e.style.pointerEvents = ''; e.style.zIndex = 9; s.sfx.boing(); s.act(e, 'jump', 800); s.sparkle(e, { n: 40, power: 1.4 }); s.cheer(e); await s.wait(500); await call(s, e); live(e, 'happy', 2600); await s.say('f_' + name); }
const HIDE = {
  /* a roar behind one of three bushes */
  async lion(s) {
    const spots = shuffle([[24, 64, 25, 53], [52, 68, 73, 64], [81, 65, 34, 76]]), e = await travel(s, 'savanna', () => { const l = beast(s, 'lion', [spots[0][0], spots[0][1] - 1, spots[0][2], spots[0][3]], { k: .62, put: { z: 2 } }); l.style.pointerEvents = 'none'; return l; });
    const bushes = spots.map((p, i) => s.put(BUSH(i), { at: p, w: 48, h: 40, z: 6, button: true, label: 'bush', delay: 0, from: 'pop' })); await s.wait(500); rustle(s, bushes[0]); await s.hear('lion');
    s.ask('h_lion'); s.help(() => [bushes[0], mark1(s, bushes[0])]); const shake = setInterval(() => s.alive && bushes[0].isConnected ? rustle(s, bushes[0]) : clearInterval(shake), 4200);
    await new Promise(go => bushes.forEach((b, i) => part(s, b, spots[i][0] < 50 ? -1 : 1).then(async () => { if (!i) return go(); const f = s.put('butterfly', { at: spots[i], w: 15, z: 7, idle: 'float' }); s.sfx.twinkle(3); setTimeout(() => s.alive && s.glide(f, [spots[i][0], -14, spots[i][2], -14], 2600), 900); if (await s.say('not_here') && s.alive && bushes[0].isConnected) s.hear('lion'); }))); clearInterval(shake); return e;
  },
  /* a trunk waves above the leaves */
  async elephant(s) {
    const e = await travel(s, 'river', () => { const l = beast(s, 'elephant', [52, 55, 50, 55], { put: { z: 2 } }); l.style.pointerEvents = 'none'; live(l, 'held'); svg(l).style.setProperty('--lift', 1); return l; });
    const b = [[34, 60, 26, 58, 58, 48], [70, 62, 72, 60, 60, 50]].map(([x, y, px, py, w, h], i) => s.put(BUSH(i + 1), { at: [x, y, px, py], w, h, z: 6, button: true, label: 'bush' })); await s.wait(400); for (let i = 0; i < 2; i++) s.sparkle(e, { n: 20, kind: 'dot', colours: ['#8fd8ff', '#fff'] }); await s.hear('elephant');
    s.ask('h_elephant'); let n = 0; s.help(() => { const q = b.find(x => x.isConnected && x.onclick); return q && [q, mark1(s, q)]; }); await new Promise(go => b.forEach((x, i) => part(s, x, i ? 1 : -1).then(() => { s.sfx.count(n); if (++n === 2) go(); }))); still(e, 'held'); svg(e).style.removeProperty('--lift'); return e;
  },
  /* a head above the trees */
  async giraffe(s) {
    const e = await travel(s, 'meadow', () => { const l = beast(s, 'giraffe', [50, 55, 50, 50], { put: { z: 2 } }); l.style.pointerEvents = 'none'; return l; });
    const t = [[30, 70, 20, 66], [50, 73, 50, 70], [70, 70, 80, 66]].map(at => s.put(TREE, { at, w: 38, h: 50, z: 6, button: true, label: 'tree' })); await s.wait(400); live(e, 'happy', 1200); s.sfx.munch();
    s.ask('h_giraffe'); let n = 0; s.help(() => { const q = t.find(x => x.isConnected && x.onclick); return q && [q, mark1(s, q)]; }); await new Promise(go => t.forEach((x, i) => part(s, x, i > 1 ? 1 : -1).then(() => { s.sfx.count(n); if (++n === 3) go(); }))); return e;
  },
  /* it jumps from branch to branch, until somebody shows it a banana */
  async monkey(s) {
    const hops = [[22, 32, 24, 28], [76, 30, 76, 30], [48, 26, 48, 24]], e = await travel(s, 'jungle', () => { const l = beast(s, 'monkey', hops[0], { k: .52, put: { z: 3 } }); l.style.pointerEvents = 'none'; return l; });
    const leaves = hops.map((h, i) => s.put(BUSH(i), { at: [h[0], h[1] + 9, h[2], h[3] + 7], w: 36, h: 24, z: 6, from: 'top', delay: i * 100 })); leaves.forEach(x => x.style.pointerEvents = 'none');
    let i = 0, calmed = false; const jump = async () => { while (s.alive && !calmed) { await s.wait(2300); if (calmed) break; i = (i + 1) % 3; s.sfx.boing(); live(e, 'hop', 700); await s.glide(e, hops[i], 650); rustle(s, leaves[i]); } }; jump(); await s.hear('monkey');
    const dish = s.put('<i class="ring"></i>', { at: [56, 76, 56, 72], w: 26, z: 4, cls: 'beat' }), food = s.put('banana', { at: [80, 82, 80, 88], w: 20, z: 9, idle: 'bob', button: true, label: 'banana' }); s.ask('h_monkey'); s.help(() => [food, dish]);
    await new Promise(go => draggable(s, food, () => [dish], () => { s.glideTo(food, dish, 250); go(); return true; })); calmed = true; s.help(null); s.ui.caption(''); await s.wait(350); live(e, 'hop', 900); e.style.setProperty('--w', 52); e.style.setProperty('--h', 53); e.style.transition = 'left .8s, top .8s, width .8s, height .8s'; s.place(e, [50, 58, 50, 56]); await s.wait(850); s.leave(food); s.leave(dish); s.sfx.munch(); return e;
  },
  /* stripes behind the tall grass */
  async zebra(s) {
    const e = await travel(s, 'grassland', () => { const l = beast(s, 'zebra', [50, 55, 50, 55], { put: { z: 2 } }); l.style.pointerEvents = 'none'; return l; }), g = [28, 39, 50, 61, 72].map((x, i) => s.put(TALL, { at: [x, 60 + i % 2 * 3, 14 + i * 18, 58 + i % 2 * 3], w: 25, h: 50, z: 6, cls: 'sway1', delay: i * 60, from: 'bottom', button: true, label: 'grass' })); await s.wait(700); await s.hear('zebra');
    s.ask('h_zebra'); await sweep(s, g, (t, k) => { s.sfx.whoosh(); s.sfx.count(k - 1); t.style.pointerEvents = 'none'; t.animate([{ rotate: '0deg', translate: '0 0' }, { rotate: '50deg', translate: '20% 90%', opacity: 0 }], { duration: 600, fill: 'forwards' }).onfinish = () => t.remove(); }); return e;
  }
};
const mark1 = (s, e) => { const r = e.getBoundingClientRect(); return { isConnected: true, getBoundingClientRect: () => ({ left: r.left + r.width * .9, top: r.top + r.height * .2, width: 10, height: 10 }) }; };
export const hide = names => async s => { guide(s); for (const [i, n] of names.entries()) { const e = await HIDE[n](s); await found(s, e, n); if (i < names.length - 1 && i % 2 === 0) await s.say('more' + (i / 2 + 1)); } await s.say('all_found'); };

/* ── 4 · hungry friends ── */
export const feed = rounds => async s => {
  guide(s);
  for (const [i, { name, zone, food, other }] of rounds.entries()) {
    const at = upright() ? [50, 42, 52, 48] : [50, 45, 50, 45], e = await travel(s, zone, () => beast(s, name, at, { k: name === 'giraffe' ? .9 : .88 }));
    if (!i) await s.say('hungry'); s.sfx.soft(); s.act(e, 'no', 500);
    const foods = shuffle([{ ...food, ok: true }, ...other]).map((f, k) => ({ ...f, el: s.put(f.art, { at: [36 + k * 23, 84, 21 + k * 29, 78], w: upright() ? 24 : 20, z: 9, delay: k * 140, idle: 'bob', button: true, label: f.label, cls: 'food' }) })), good = foods.find(f => f.ok); s.ask('e_' + name); s.help(() => [good.el, e]);
    await new Promise(go => foods.forEach(f => draggable(s, f.el, () => [e], () => {
      if (!f.ok) { s.tries++; s.sfx.soft(); live(e, 'nope', 700); s.say(f.why || 'try_food').then(v => v && s.asked && s.repeat()); return false; }
      const r = s.where(e, name === 'monkey' ? 0 : -.18, name === 'giraffe' ? -.2 : name === 'monkey' ? -.08 : .1); s.help(null); s.ui.caption(''); f.el.style.transition = 'left .35s, top .35s, transform .35s'; s.place(f.el, r); go(); return true; })));
    foods.forEach(f => f.ok || s.leave(f.el)); live(e, 'happy'); for (let k = 0; k < 3; k++) { s.sfx.munch(); s.act(e, 'munch', 600); good.el.style.setProperty('--w', 20 - k * 6); s.sparkle(good.el, { n: 8, colours: ['#8fd062', '#ffe071'] }); await s.wait(620); } s.leave(good.el); still(e, 'happy'); s.cheer(e); await call(s, e); live(e, 'happy', 2400); await s.say('y_' + name); s.act(e, 'jump', 600);
  }
};

/* ── 5 · babies and their mothers ── */
export const babies = rounds => async s => {
  guide(s);
  for (const [i, { name, zone, moms }] of rounds.entries()) {
    const wide = !upright(), two = moms.length > 1, order = two ? shuffle(moms) : moms, at = two ? [[37, 42, 27, 48], [81, 42, 74, 50]] : [[70, 44, 58, 48]], k = two ? (wide ? .8 : .66) : .96, got = await travel(s, zone, () => ({ moms: order.map((m, j) => beast(s, m, at[j], { k: m === 'giraffe' ? k * .92 : k, mother: true })), baby: beast(s, name, [118, name === 'giraffe' ? 71 : 78, 120, 76], { baby: true, k: name === 'giraffe' ? .86 : 1.05, put: { z: 9 } }) })), mom = got.moms.find(m => m.kind === name), b = got.baby;
    if (!i) await s.say('babies'); await walk(s, b, two ? [59, name === 'giraffe' ? 71 : 78, 50, 76] : [40, 78, 48, 78], 1900); live(b, 'happy', 1800); s.act(b, 'jump', 600); await s.say('b_' + name); s.ask('w_' + name); s.help(() => [b, mom]);
    b.addEventListener('pointerdown', () => live(b, 'walk')); b.addEventListener('pointerup', () => still(b, 'walk'));
    await new Promise(go => { draggable(s, b, () => got.moms, m => { still(b, 'walk'); if (m !== mom) { s.tries++; s.sfx.soft(); live(m, 'nope', 700); s.say('not_mom'); return false; } go(); return true; }); got.moms.forEach(m => m.addEventListener('click', () => { if (b.classList.contains('picked')) b.dispatchEvent(new CustomEvent('dropon', { detail: m })); else { s.act(m, 'jump', 500); live(m, 'happy', 700); } })); });
    s.help(null); s.ui.caption(''); const w = s.where(mom, -.12, .3); await walk(s, b, w, 700); live(b, 'happy', 3200); live(mom, 'happy', 3200); s.sfx.magic(); s.sparkle(b, { n: 40, colours: ['#ff7f9f', '#ffb3c6', '#fff'] }); s.cheer(mom);
    const heart = s.put('<svg viewBox="0 0 100 92"><path d="M50 88C10 58 2 40 6 24C12 2 40 0 50 22C60 0 88 2 94 24C98 40 90 58 50 88z" fill="#ff5c7a" stroke="#fff" stroke-width="5"/></svg>', { at: s.where(mom, .1, -.5), w: 15, z: 12, idle: 'bob' }); await s.say('h_' + name + '_mom'); s.leave(heart);
  }
};

/* ── 6 · move like an animal. No camera and no button: the animal shows it, everybody does it, and the walk goes on ── */
export const moves = list => async s => {
  guide(s);
  for (const { name, zone, how, beat } of list) {
    const e = await travel(s, zone, () => beast(s, name, name === 'giraffe' ? [54, 58, 53, 56] : STAND())); live(e, 'happy', 1200); await s.say('v_' + name);
    live(e, how); let on = true; (async () => { while (on && s.alive) { s.sfx[beat](2); await s.wait(700); } })(); await s.wait(1600); on = false; s.ask('g_' + name); on = true;
    s.ui.host.classList.add('party'); for (let i = 0; i < 9; i++) { s.sfx[beat](i); s.sfx.note(i % 4); if (i % 3 === 2) s.sparkle(e, { n: 14 }); await s.wait(760); }
    on = false; s.ui.host.classList.remove('party'); s.ui.caption(''); still(e, how); s.cheer(e); live(e, 'happy', 1800); await s.say('n_' + name);
  }
};

/* ── 7 · the safari ride ── */
export const ride = stops => async s => {
  const wide = !upright(); place(s, 'park'); const jeep = s.put(`<span class="riders"><img src="assets/img/girl.webp" alt="" draggable="false"><span class="guide"><img src="assets/img/guide.webp" alt="" draggable="false">${HAT}</span><img src="assets/img/boy.webp" alt="" draggable="false"></span>${JEEP}`, { at: [18, 77, 26, 84], w: wide ? 52 : 46, h: wide ? 38 : 34, z: 15, from: 'left', cls: 'stay jeepbox', button: true, label: 'jeep' });
  await s.say('jeep'); s.ask('drive'); await haul(s, jeep, [32, 77, 44, 84], () => jeep.classList.add('jolt')); s.ui.caption(''); s.sfx.toot();
  for (const [i, { ask, who, zone, also }] of stops.entries()) {
    jeep.classList.add('jolt'); const ks = shuffle([who, also]), spots = wide ? [[52, 40, 0, 0], [82, 42, 0, 0]] : [[0, 0, 27, 47], [0, 0, 73, 58]];
    const es = await travel(s, zone, () => ks.map((k, j) => beast(s, k, spots[j], { k: (k === 'giraffe' ? .74 : .72) * (wide ? 1 : .86) }))); jeep.classList.remove('jolt'); const e = es[ks.indexOf(who)];
    if (who === 'lion') await s.hear('lion'); es.forEach(x => live(x, 'happy', 900)); s.ask(ask); s.help(() => e);
    await new Promise(go => es.forEach(x => x.onclick = async () => { if (x === e) return go(); live(x, 'happy', 900); s.act(x, 'jump', 500); await s.say('i_' + x.kind) && s.asked && s.repeat(); })); s.help(null); s.ui.caption(''); es.forEach(x => x.onclick = null);
    s.cheer(e); s.sparkle(e, { n: 30 }); s.act(e, 'jump', 700); await s.wait(300); if (who !== 'giraffe') await call(s, e); live(e, 'happy', 2200); await s.say('r_' + who); s.sfx.toot();
  }
  /* back at the park: everybody comes to say goodbye */
  jeep.classList.add('jolt'); const all = await travel(s, 'park', () => [['giraffe', [20, 43, 20, 36], .62], ['elephant', [80, 46, 77, 38], .52], ['zebra', [36, 56, 48, 34], .44], ['lion', [68, 66, 78, 60], .5], ['monkey', [90, 72, 20, 62], .42]].map(([k, at, z]) => beast(s, k, at, { k: z }))); jeep.classList.remove('jolt'); s.glide(jeep, [20, 80, 24, 88], 800);
  all.forEach((x, i) => setTimeout(() => { if (!s.alive) return; live(x, 'happy', 6000); s.act(x, 'jump', 700); }, i * 180)); s.sfx.win(); confetti(120); s.clap(); s.say('explorer'); const badge = s.put(BADGE, { at: [51, 45, 50, 46], w: 52, h: 57, z: 18, from: 'pop', delay: 500, idle: 'bob', label: 'Zoo Explorer badge', tap: () => { s.act(badge, 'spin', 900); s.sfx.magic(); s.sparkle(badge, { n: 40 }); confetti(40); } }); await s.upTo(1); await s.wait(2600); await s.say('bye');
};
