/* A film of the child's own: pick a place, drag anyone in and move them about. Every movement is remembered,
   and then the curtain opens and the film plays, told by the narrator with the child's own cast. */
import { backdrops } from './backdrops.js';
import { burst, burstAt, calm } from './fx.js';

const PLACES = ['garden', 'sea', 'space', 'palace'];
const letterA = `<b class="glyph" style="--c:#f04438">A</b><svg viewBox="0 0 100 100" class="eyes"><g stroke="#7a1a12" stroke-width="2"><circle cx="38" cy="34" r="13" fill="#fff"/><circle cx="62" cy="34" r="13" fill="#fff"/></g><circle cx="41" cy="36" r="6" fill="#222"/><circle cx="59" cy="36" r="6" fill="#222"/><path d="M40 80Q50 90 60 80" stroke="#7a1a12" stroke-width="5" fill="none" stroke-linecap="round"/></svg>`;
/* who can be in the story: size, the trick on a tap, and its sound. faces: which way the picture looks */
const CAST = {
  ant: { w: 26, trick: 'jump', sound: 'boing', faces: -1 }, apple: { w: 21, trick: 'spin', sound: 'pop' }, arrow: { pic: 'k_arrow', w: 26, trick: 'fly', sound: 'whoosh', faces: 1 },
  A: { html: letterA, w: 27, trick: 'cheer', sound: 'good' }, girl: { w: 34, trick: 'jump', sound: 'magic' }, monkey: { w: 31, trick: 'spin', sound: 'boing' }, elephant: { w: 40, trick: 'grow', sound: 'toot' }, butterfly: { w: 25, trick: 'spin', sound: 'magic' }
};
const NAMES = Object.keys(CAST), LONGEST = 45000;

export async function story(s) {
  /* 1 · where */
  const wide = s.el.clientWidth > s.el.clientHeight; s.el.classList.add('cinema');
  const cards = PLACES.map((p, i) => s.put(`<span class="scenecard">${backdrops[p]}</span>`, { at: [[28, 36, 50, 25], [72, 36, 50, 44], [28, 77, 50, 63], [72, 77, 50, 82]][i], w: wide ? 62 : 72, h: wide ? 35 : 37, delay: i * 110, button: true, label: p }));
  s.help(() => cards[0]); s.ask('place');
  const place = await new Promise(go => cards.forEach((c, i) => c.onclick = () => { cards.forEach(o => o.onclick = null); s.sfx.magic(); s.sparkle(c, { n: 30 }); go(PLACES[i]); })); s.help(null);
  cards.forEach(c => s.leave(c)); s.backdrop(place); await s.wait(350);

  /* 2 · who, and what happens */
  const cast = {}, tape = []; let clock = 0, stamp = 0, filming = false, met = {};
  const floor = wide ? 80 : 74, trayAt = i => wide ? [8.5 + i * 11.9, 91] : [14 + i % 4 * 24, i < 4 ? 82 : 93];
  const tray = s.put('<i></i>', { at: wide ? [50, 91] : [50, 88], cls: 'tray', from: 'bottom', w: wide ? 172 : 100, h: wide ? 17 : 46 }); tray.style.width = '101%'; if (!wide) tray.style.height = '25%';
  const icon = n => CAST[n].html || CAST[n].pic || n, seats = {};
  const seat = n => { const e = seats[n] = s.put(icon(n), { at: trayAt(NAMES.indexOf(n)), w: wide ? 15 : 19, z: 13, button: true, label: n, cls: 'actor' }); grab(e, n, true); };
  /** the tape runs only while something happens, so the film has no waiting in it */
  const now = () => { const t = performance.now(); clock += Math.min(260, t - stamp); stamp = t; return clock; };
  const log = o => { if (!filming && clock < LONGEST) tape.push({ t: now(), ...o }); };

  function enter(n, x, y) {
    const c = CAST[n], e = s.put(icon(n), { at: [x, y], w: c.w, z: 5, from: 'none', button: true, label: n + ' in the story', cls: 'actor' }); cast[n] = { e, x, y, side: 1, busy: 0 }; if (!filming) grab(e, n, false); s.sfx.pop(); return cast[n];
  }
  function move(n, x, y) {
    const c = cast[n], dx = x - c.x; if (Math.abs(dx) > .35 && CAST[n].faces) { c.side = Math.sign(dx) * CAST[n].faces; c.e.querySelector('.in').style.scale = `${c.side} 1`; }
    c.x = x; c.y = y; s.place(c.e, [x, y]); c.e.style.zIndex = 5 + Math.round(y / 20); c.e.classList.add('going'); clearTimeout(c.still); c.still = setTimeout(() => c.e.classList.remove('going'), 160); meet(n);
  }
  function trick(n) {
    const c = cast[n], k = CAST[n]; s.sfx[k.sound](); s.sparkle(c.e, { n: 10 });
    if (k.trick === 'fly') { if (!calm) c.e.querySelector('.act').animate([{ transform: 'none' }, { transform: 'translate(-12%, 12%)', offset: .2 }, { transform: 'translate(260%, -240%)', offset: .55, opacity: 1 }, { transform: 'translate(260%, -240%)', offset: .56, opacity: 0 }, { transform: 'translate(-160%, 150%)', offset: .57, opacity: 0 }, { transform: 'translate(-150%, 140%)', offset: .6, opacity: 1 }, { transform: 'none' }], { duration: 1100, easing: 'ease-in-out' }); }
    else s.act(c.e, k.trick, 700);
  }
  /** friends that touch do something together. It happens again in the film by itself. */
  function meet(n) {
    for (const o in cast) if (o !== n) {
      const a = cast[n], b = cast[o], near = Math.hypot((a.x - b.x) * s.el.clientWidth, (a.y - b.y) * s.el.clientHeight) / 100 < (a.e.clientWidth + b.e.clientWidth) * .34, key = [n, o].sort().join();
      if (!near) { met[key] = false; continue; } if (met[key]) continue; met[key] = true;
      const pair = [n, o], mid = b.e.getBoundingClientRect(), x = mid.left + mid.width / 2, y = mid.top + mid.height / 2;
      if (pair.includes('apple') && !pair.includes('arrow') && !pair.includes('A')) { s.sfx.munch(); s.act(cast[n === 'apple' ? o : n].e, 'munch', 700); s.act(cast.apple.e, 'grow', 500); burst(x, y, { n: 16, power: .8, colours: ['#fff3cf', '#f2564a'] }); }
      else if (pair.includes('arrow')) { s.sfx.boing(); s.act(cast[n === 'arrow' ? o : n].e, 'spin', 700); burst(x, y, { n: 18 }); }
      else { s.sfx.count(3 + Math.random() * 4 | 0); s.act(a.e, 'cheer', 700); s.act(b.e, 'jump', 700); burst(x, y, { n: 18, colours: ['#ff7fae', '#fff', '#ffd23f'] }); }
    }
  }
  function grab(e, n, fresh) {
    let on = null, moved = false, out = false; e.classList.add('drag'); e.style.touchAction = 'none';
    const pos = ev => { const q = s.el.getBoundingClientRect(); return [Math.max(4, Math.min(96, (ev.clientX - q.left) / q.width * 100)), Math.max(16, Math.min(floor - (wide ? 13 : 8), (ev.clientY - q.top) / q.height * 100))]; };
    e.onpointerdown = ev => { if (filming || on) return; on = [ev.clientX, ev.clientY]; moved = out = false; stamp = performance.now(); try { e.setPointerCapture(ev.pointerId); } catch { /* old browsers */ } s.sfx.tap(); };
    e.onpointermove = ev => {
      if (!on || filming) return; if (Math.hypot(ev.clientX - on[0], ev.clientY - on[1]) > 8) moved = true; if (!moved) return; const [x, y] = pos(ev);
      if (fresh && !out) { out = true; e.style.opacity = 0; if (!cast[n]) enter(n, x, y); log({ n, x, y, in: true }); }
      move(n, x, y); log({ n, x, y });
    };
    e.onpointerup = e.onpointercancel = () => {
      if (!on) return; on = null; if (fresh) { if (!moved) { s.act(e, 'jump'); s.say('w_' + n); return; } e.remove(); delete seats[n]; s.say('w_' + n); check(); return; }
      if (!moved) { log({ n, act: true }); trick(n); clock += 750; }
    };
  }
  NAMES.forEach(seat); s.ask('cast');

  /* the play button wakes up when there is something to see */
  const play = s.put('<svg viewBox="0 0 24 24"><path d="M6 3.500v17L21 12z" fill="#fff"/></svg>', { at: [92, 30, 84, 22], w: 20, z: 14, cls: 'round go', button: true, label: 'Play my film', from: 'pop' }); play.hidden = true; let told = false;
  const check = () => { if (Object.keys(cast).length < 2) return; play.hidden = false; if (!told) { told = true; setTimeout(() => s.alive && !filming && s.say('ready'), 1300); } else if (Object.keys(cast).length > 2) play.classList.add('beat'); };
  const spots = [[25, 62], [70, 60], [48, 42]].map(([x, y]) => s.put('<i></i>', { at: [x, y], w: 4, from: 'none' })); spots.forEach(e => e.style.pointerEvents = 'none');
  s.help(() => { if (filming) return null; const n = Object.keys(cast).length; return n < 3 ? [seats[['ant', 'apple', 'arrow'].find(k => seats[k])] || Object.values(seats)[0], spots[n]] : play; });

  for (;;) {
    await new Promise(go => play.onclick = () => { play.onclick = null; go(); });
    /* 3 · the film */
    filming = true; s.help(null); s.ui.caption(''); s.hideHand(); play.hidden = true; s.el.classList.add('showing'); const cur = s.put('<b class="l"></b><b class="r"></b><i></i>', { at: [50, 50], cls: 'curtain', from: 'none', z: 40 });
    s.sfx.whoosh(); await s.wait(900); const names = [...new Set(tape.map(t => t.n))]; for (const n in cast) { cast[n].e.remove(); delete cast[n]; } met = {}; cur.classList.add('closed');
    await s.say('once'); await s.say('pl_' + place); cur.classList.add('open'); s.sfx.magic(); await s.wait(700);
    /* the narrator names everybody as they come in */
    let queue = Promise.resolve(); const named = new Set(), t0 = performance.now(), shift = tape[0]?.t || 0; let i = 0;
    await new Promise(done => { const tick = () => {
      if (!s.alive) return; const t = performance.now() - t0 + shift;
      for (; i < tape.length && tape[i].t <= t; i++) { const m = tape[i]; if (!cast[m.n]) { enter(m.n, m.x, m.y); s.act(cast[m.n].e, 'cheer', 600); if (!named.has(m.n) && named.size < 5) { named.add(m.n); queue = queue.then(() => s.say('w_' + m.n)); } } if (m.act) trick(m.n); else move(m.n, m.x, m.y); }
      if (i < tape.length) requestAnimationFrame(tick); else done(); }; tick(); });
    await queue; await s.wait(900); names.forEach((n, k) => setTimeout(() => cast[n] && s.act(cast[n].e, 'jump'), k * 120)); s.cheer(); await s.say('end'); cur.classList.remove('open'); await s.wait(900);
    /* watch again, add more, or go on */
    const btn = (at, cls, d, label) => s.put(`<svg viewBox="0 0 24 24">${d}</svg>`, { at, w: 27, z: 45, cls: 'round ' + cls, button: true, label });
    const more = btn([33, 52, 28, 50], 'more', '<path d="M4 16.500V20h3.500L18 9.500 14.500 6zM15.800 4.700l3.500 3.500 1.300-1.300a1.500 1.500 0 0 0 0-2.100l-1.400-1.400a1.500 1.500 0 0 0-2.100 0z" fill="#fff"/>', 'Add more to my story'), on = btn([67, 52, 72, 50], 'go', '<path d="M4.500 12.500 10 18 20 6.500" fill="none" stroke="#fff" stroke-width="4" stroke-linecap="round" stroke-linejoin="round"/>', 'Finished');
    s.ask('again_'); s.help(() => on); const go = await new Promise(r => { more.onclick = () => r(false); on.onclick = () => r(true); }); s.help(null); s.leave(more, 200); s.leave(on, 200); s.ui.caption('');
    if (go) break;
    for (const n of names) { const c = cast[n]; grab(c.e, n, false); } filming = false; s.el.classList.remove('showing'); cur.classList.add('open'); await s.wait(700); cur.remove(); play.hidden = false; s.help(() => filming ? null : play); s.ask('cast2');
  }
  s.el.querySelectorAll('.it').forEach(e => s.leave(e)); burstAt(s.el, { n: 60, power: 1.6 }); await s.praise();
}
