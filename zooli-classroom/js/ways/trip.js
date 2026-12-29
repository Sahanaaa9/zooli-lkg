/* Virtual field trips. The child rides there, looks around a wide place, photographs what they find, goes on small discovery tasks and brings an album home.
   d = { vehicle, road, friends, zones: [scene…], width, spots: [{ id, art, zone, at, w, more, play }], tasks: [{ ask, find, hear }], sounds: { id: async s => … } }
   Lines the lesson must have: open, board, go, there, look, next, n_<id> (its name), m_<id> (about it), p_<id> (what to do with it), d_<id> (after doing it), found_all, album, home, plus one ask line for each task. */
import { scene, round, upright, calm, haul, mark, rubOver } from './common.js';
import { draggable, dragAll } from '../moves.js';
import { sfx } from '../audio.js';

const cam = '<svg viewBox="0 0 48 40"><path d="M15 8l4-5h10l4 5h9q4 0 4 4v21q0 4-4 4H6q-4 0-4-4V12q0-4 4-4z" fill="#3f6fd8" stroke="#fff" stroke-width="2"/><circle cx="24" cy="22" r="10" fill="#fff"/><circle cx="24" cy="22" r="7" fill="#7fd0ff"/><circle cx="21" cy="19" r="2.200" fill="#fff"/><circle cx="39" cy="14" r="2" fill="#ffd34d"/></svg>';
const photo = p => `<span class="photo" style="background-image:url(assets/scene/${p.scene}.webp)">${p.art[0] === '<' ? p.art : `<img src="assets/img/${p.art}.webp" alt="" draggable="false">`}</span>`;

/* 1 · friends climb in, the child drives */
async function ride(s, d) {
  const road = s.put(`<span class="roll">${`<img src="assets/scene/${d.road}.webp" alt="" draggable="false">`.repeat(2)}</span><span class="track"></span>`, { cls: 'whole place ride', from: 'none', z: 0 }); s.ui.host.classList.add('outdoors'); s.el.classList.add('world');
  const bus = s.put(d.vehicle, { at: [58, 66, 54, 71], w: upright() ? 58 : 68, z: 4, from: 'right', button: true, label: 'The bus' });
  const pals = d.friends.map((f, i) => s.put(f, { at: [10 + i * 11.500, 74 + i % 2 * 6, 18 + i * 32, 89], w: 22, z: 5, idle: 'bob', delay: 500 + i * 160, button: true, label: f })); s.ui.caption('Into the bus!'); s.asked = 'open';
  await dragAll(s, pals.map(el => ({ el, to: bus })), [bus], { stay: false, onPlace: async (it, p, n) => { const e = it.el, i = n - 1; sfx.boing(); e.style.setProperty('--w', upright() ? 8.5 : 10); await s.glide(e, s.where(bus, -.31 + i * .2, -.1), 450); e.classList.add('rider'); s.act(bus, 'munch', 400); } });
  await s.say('board'); await s.glide(bus, [27, 66, 32, 71], 10); pals.forEach((e, i) => s.place(e, s.where(bus, -.31 + i * .2, -.1))); s.ask('go');
  /* the child pulls the bus, and the road rolls by under it */
  const all = [bus, ...pals]; sfx.toot(); all.forEach(e => e.classList.add('jolt')); const roll = road.querySelector('.roll'), track = road.querySelector('.track'); let puff = 0;
  await haul(s, bus, [72, 66, 68, 71], p => { pals.forEach((e, i) => s.place(e, s.where(bus, -.31 + i * .2, -.1))); roll.style.transform = `translateX(${-50 * p}%)`; track.style.backgroundPosition = `calc(var(--u) * ${-160 * p}) 50%, 0 0`; if (performance.now() - puff > 220) { puff = performance.now(); sfx.step(); } }); s.ui.caption('');
  const gate = s.put(d.gate, { at: [50, 40, 50, 38], w: upright() ? 78 : 88, h: upright() ? 52 : 58, z: 2, from: 'right' }); await s.wait(900); all.forEach(e => e.classList.remove('jolt')); sfx.toot(); s.right(gate, true); await s.say('there'); await s.wait(300);
}

/* The wide place itself: it slides under a finger or with the arrows, and everything in it can be tapped */
function pano(s, d, onTap) {
  s.ui.host.classList.add('outdoors'); s.el.classList.add('world');
  const n = d.zones.length, wide = upright() ? 150 : 104, box = s.put(`<span class="pano" style="width:${n * wide}%">${d.zones.map((z, i) => `<img src="assets/scene/${z}.webp" alt="" draggable="false" style="left:${i * 100 / n}%;width:${100 / n + 4}%${i ? '' : ';-webkit-mask:none;mask:none'}">`).join('')}</span>`, { cls: 'whole place wide', from: 'none' }), land = box.querySelector('.pano'), min = 100 - n * wide;
  let x = 0, from = null, moved = 0; const p = { box, land, spots: {}, get x() { return x; } }, set = (v, ms = 0) => { x = Math.max(min, Math.min(0, v)); land.style.transition = ms ? `transform ${ms}ms cubic-bezier(.4,.1,.3,1)` : ''; land.style.transform = `translateX(${x / (n * wide) * 100}%)`; sides[0].classList.toggle('off', x > -2); sides[1].classList.toggle('off', x < min + 2); };
  const go = dir => { sfx.whoosh(); set(x - dir * 62, 700); s.lastTouch = performance.now(); }, sides = [round(s, 'left', { at: [2.500, 52, 8, 78], w: 15, label: 'Look left' }), round(s, 'right', { at: [97.500, 52, 92, 78], w: 15, label: 'Look right' })]; sides[0].onclick = () => go(-1); sides[1].onclick = () => go(1);
  land.onpointerdown = e => { from = [e.clientX, x]; moved = 0; }; const move = e => { if (!from) return; const dx = e.clientX - from[0]; moved = Math.max(moved, Math.abs(dx)); if (moved > 12) set(from[1] + dx / box.getBoundingClientRect().width * 100); }, up = () => from = null;
  addEventListener('pointermove', move); addEventListener('pointerup', up); addEventListener('pointercancel', up); const end = s.offTalk; s.offTalk = () => { end(); removeEventListener('pointermove', move); removeEventListener('pointerup', up); removeEventListener('pointercancel', up); };
  for (const q of d.spots) { const e = s.put(q.art, { at: [(q.zone + q.at[0] / 100) * 100 / n, q.at[1], (q.zone + (q.at[2] ?? q.at[0]) / 100) * 100 / n, q.at[3] ?? q.at[1]], w: q.w * (upright() ? .82 : 1), z: 2, idle: q.idle || 'bob', from: 'none', button: true, label: q.id }); land.append(e); p.spots[q.id] = e; e.onclick = () => { if (moved < 12) onTap(q, e); }; }
  /* what the hand should show: the thing, or how to slide the land towards it */
  const ml = mark(s, [22, 56, 22, 42]), mr = mark(s, [80, 56, 80, 42]);
  p.lead = e => { const r = e.getBoundingClientRect(), b = box.getBoundingClientRect(), c = (r.left + r.width / 2 - b.left) / b.width; return c < .1 ? [ml, mr] : c > .9 ? [mr, ml] : e; };
  p.show = e => { const r = e.getBoundingClientRect(), b = box.getBoundingClientRect(); set(x + 50 - (r.left + r.width / 2 - b.left) / b.width * 100, 900); return s.wait(calm ? 60 : 900); };
  p.set = set; p.visit = onTap; set(0); return p;
}

/* 2 · look around, meet everyone, take their photo */
async function explore(s, d) {
  let busy = true, left = d.spots.length, done; const all = new Promise(r => done = r), shots = {}, hint = () => { const q = !busy && d.spots.find(t => !shots[t.id]); return q && p.lead(p.spots[q.id]); };
  const strip = d.spots.map((q, i) => { const e = s.put('<i></i>', { at: [50 + (i - (d.spots.length - 1) / 2) * 8, 93, 50 + (i - (d.spots.length - 1) / 2) * 15, 95], w: upright() ? 11.500 : 10, z: 10, cls: 'frame1', delay: i * 80 }); return e; }); let at = 0;
  const p = pano(s, d, async (q, e) => {
    if (busy) return; busy = true; s.sfx.pop(); s.act(e, 'jump', 450); e.style.visibility = 'hidden';
    /* it comes close */
    const veil = s.put('<i class="rays"></i>', { cls: 'whole near', z: 14, from: 'fade' }), big = s.put(q.art, { at: [50, 47, 50, 45], w: upright() ? 60 : 50, z: 16, idle: q.idle || 'bob', button: true, label: q.id }); s.ui.caption(q.name); const heard = d.sounds[q.id];
    await s.wait(350); await s.say('n_' + q.id); if (heard) { s.act(big, 'cheer', 800); await heard(s, big); } await s.say('m_' + q.id);
    /* the child does something with it */
    if (q.play) { s.ask('p_' + q.id); await q.play(s, big); s.ui.caption(''); s.right(big, true); await s.say('d_' + q.id); }
    /* click! the photo takes itself */
    if (!shots[q.id]) {
      shots[q.id] = 1; const c = s.put(cam, { at: [50, 82, 50, 74], w: 24, z: 17 }); await s.wait(500); s.act(c, 'jump', 350); await s.wait(350); s.leave(c); const f = s.put('<i class="blink"></i>', { cls: 'whole', z: 30, from: 'none' }); sfx.flip(); setTimeout(() => f.remove(), 450);
      const ph = s.put(photo({ art: q.art, scene: d.zones[q.zone] }), { at: [50, 46, 50, 44], w: 36, z: 18 }), slot = strip[at++]; await s.wait(700); ph.style.setProperty('--w', upright() ? 11.500 : 10); s.leave(big); s.leave(veil); await s.glide(ph, s.where(slot), 650); sfx.count(at - 1); s.leave(slot); left--;
    } else { s.leave(big); s.leave(veil); }
    e.style.visibility = ''; e.classList.add('seen'); busy = false; s.asked = 'next'; s.ui.caption(left ? 'Who else is here?' : ''); s.help(left ? hint : null); if (!left) done(); else if (at === 1) s.say('next');
  });
  if (!calm) { p.set(-400, 1); await s.wait(80); p.set(0, 3600); } await s.ask('look'); busy = false; s.help(hint);
  await all; s.help(null); await s.say('found_all'); await s.praise();
}

/* 3 · discovery tasks: go and find the one who… */
async function quest(s, d) {
  let now = null, over; const p = pano(s, d, async (q, e) => {
    if (!now) return s.act(e, 'jump');
    if (q.id === now.find) { const t = now; now = null; s.help(null); s.ui.caption(''); s.right(e, true); await s.say('n_' + q.id); d.sounds[q.id] && await d.sounds[q.id](s, e); await s.say(t.yes); over(); }
    else { const t = now; now = null; s.wrong(e); await s.say('n_' + q.id); await s.say('seek'); now = t; now.miss = (now.miss || 0) + 1; if (now.miss > 1) { await p.show(p.spots[now.find]); p.spots[now.find].classList.add('glow'); } s.repeat(); }
  });
  for (const t of d.tasks) {
    const card = t.show ? s.put(`<span class="want">${t.show}</span>`, { at: [12, 87, 50, 90], w: 24, h: 17, z: 9, button: !!t.food, label: 'Food' }) : t.hear ? round(s, 'ear', { at: [10, 86, 50, 91], w: 19, cls: 'blue beat', label: 'Listen again' }) : null; const fin = new Promise(r => over = r);
    if (t.hear) { const play = () => d.sounds[t.hear](s, card); s.ask(t.ask).then(async v => { if (v && now === t) await play(); }); card.onclick = play; now = t; const rep = async () => { if (await s.say(t.ask)) await play(); return true; }; s.replay = rep; } else { s.ask(t.ask); now = t; }
    /* food is carried to the animal */
    if (t.food) { const es = Object.values(p.spots); draggable(s, card, () => es, e => { if (now !== t) return false; const q = d.spots.find(k => p.spots[k.id] === e), ok = q.id === t.find; p.visit(q, e); return ok; }); }
    s.help(() => { if (!now) return null; const h = p.lead(p.spots[now.find]); return t.food && !Array.isArray(h) ? [card, h] : h; }); await fin; p.spots[t.find].classList.remove('glow'); card && s.leave(card); await s.wait(300);
  }
  await s.praise();
}

/* 4 · the album: every photo can be tapped, and one gets the child's heart */
async function album(s, d) {
  scene(s, d.road); s.put('<i class="book"></i>', { at: [50, 53, 50, 50], w: upright() ? 84 : 124, h: upright() ? 100 : 70, z: 1, from: 'bottom' });
  const n = d.spots.length, ph = d.spots.map((q, i) => { const e = s.put(photo({ art: q.art, scene: d.zones[q.zone] }), { at: [20 + i % 3 * 30, 37 + (i / 3 | 0) * 32, 30 + i % 2 * 40, 27 + (i / 2 | 0) * 23], w: upright() ? 32 : 30, z: 3, delay: 500 + i * 180, button: true, label: q.id }); e.style.rotate = [-3, 2, -1, 3, -2, 1][i % 6] + 'deg'; return e; });
  const heart = s.put('<svg viewBox="0 0 40 36"><path d="M20 34C4 23 2 14 4 9 7 1 16 1 20 9 24 1 33 1 36 9 38 14 36 23 20 34z" fill="#ff4f7b" stroke="#fff" stroke-width="3"/></svg>', { at: upright() ? [50, 50, 50, 94] : [50, 54], w: 17, z: 8, cls: 'beat', button: true, label: 'A heart', delay: 1600 }); s.ask('album'); s.help(() => [heart, ph[0]]);
  const e = await new Promise(go => draggable(s, heart, () => ph, t => { go(t); return true; })), q = d.spots[ph.indexOf(e)]; heart.classList.remove('beat'); s.help(null); s.ui.caption(''); s.glideTo(heart, e, 250, .34, -.34); s.right(e, true); await s.say('n_' + q.id); d.sounds[q.id] && await d.sounds[q.id](s, e);
  await s.say('home'); ph.forEach((e, i) => setTimeout(() => s.act(e, 'jump'), i * 110)); await s.praise();
}
export const trip = d => [ride, explore, quest, album].map(f => s => f(s, d));

/* ── things a child can do with what they find ── */
/** rub it: it does its trick after every rub */
export const doRub = (n, trick) => (s, e) => rubOver(s, e, n, k => trick(s, e, k));
/** the child does it with their own voice, then the animal answers */
export const together = (trick, ms = 2600) => async (s, e) => { await s.wait(calm ? 200 : ms); await trick(s, e); await s.wait(700); };
/** give it something: tap or drag the food to it. Three bites */
export const feed = food => async (s, e) => {
  const f = s.put(food, { at: [22, 70, 20, 70], w: 25, z: 17, idle: 'bob', button: true, label: food });
  await dragAll(s, [{ el: f, to: e }], [e], { stay: false, onPlace: async () => { f.style.setProperty('--w', 12); await s.glide(f, s.where(e, 0, .12), 300); for (let i = 0; i < 3; i++) { sfx.munch(); s.act(e, 'munch', 450); await s.wait(480); } s.leave(f); } });
};
