/* Three things to play with for the letter A: feed the hungry boy, walk the ant home, shoot arrows at the A.
   Nothing here plays by itself. Every movement answers the child's finger. */
import { glyph, INK, shuffle } from './stage.js';
import { draggable } from './moves.js';
import { burst, calm } from './fx.js';

const img = (n, x, y, w, h = w) => `<image href="assets/img/${n}.webp" x="${x}" y="${y}" width="${w}" height="${h}"/>`;

/* ── the boy opens his mouth when food comes near, and has opinions about shoes ── */
const boy = `<svg viewBox="0 0 145 200" style="overflow:visible"><g class="face">${img('boy', 0, 0, 145, 210)}<g class="mouth"><ellipse cx="72.500" cy="136" rx="21" ry="19" fill="#7c1f24" stroke="#4e1216" stroke-width="2"/><path d="M57 125Q72 119 88 125L86 130Q72 126 59 130z" fill="#fff"/><ellipse cx="72.500" cy="148" rx="12" ry="6.500" fill="#f2818a"/></g><g class="cheeks" fill="#e98a6a" opacity=".55"><circle cx="38" cy="126" r="11"/><circle cx="107" cy="126" r="11"/></g></g></svg>`;
export async function feed(s) {
  s.backdrop('picnic');
  const b = s.put(boy, { at: [32, 56, 50, 45], w: 60, h: 83, cls: 'eater', from: 'bottom' }), mouth = b.querySelector('.mouth');
  if (s.el.clientWidth < s.el.clientHeight) s.put('<svg viewBox="0 0 100 80" preserveAspectRatio="none"><path d="M0 6H100V80H0z" fill="#ff6b5e"/><path d="M10 6V80M30 6V80M50 6V80M70 6V80M90 6V80M0 24H100M0 46H100M0 68H100" stroke="#fff" stroke-width="6" opacity=".7"/><path d="M0 6H100" stroke="#fff" stroke-width="5"/></svg>', { at: [50, 82], w: 108, h: 86, z: 1, from: 'bottom', cls: 'table' });
  const spots = [[64, 34, 14, 73], [85, 34, 50, 73], [64, 60, 86, 73], [85, 60, 28, 89], [75, 84, 72, 89]], what = shuffle(['apple', 'apple', 'shoes', 'apple', 'ball']);
  const food = what.map((k, i) => ({ k, el: s.put(k, { at: spots[i], w: 23, z: 5, idle: 'bob', delay: 200 + i * 90, button: true, label: k }) }));
  let eaten = 0, queue = Promise.resolve(), over; const all = new Promise(r => over = r);
  s.help(() => { const f = food.find(f => f.k === 'apple' && !f.el.dataset.done); return f && [f.el, mouth]; });
  for (const f of food) draggable(s, f.el, () => [mouth], () => {
    if (f.k !== 'apple') { b.classList.add('yuck'); setTimeout(() => b.classList.remove('yuck'), 900); s.wrong(b); s.sfx.boing(); s.say('no_' + f.k); return false; }
    const n = ++eaten, r = mouth.getBoundingClientRect(); s.leave(f.el, 120); b.classList.add('chewing');
    [0, 240, 480].forEach(t => setTimeout(() => { if (!s.alive) return; s.sfx.munch(); burst(r.left + r.width / 2, r.top + r.height / 2, { n: 9, power: .6, colours: ['#fff3cf', '#f2564a'] }); }, t)); setTimeout(() => b.classList.remove('chewing'), 1000);
    if (n < 3) { s.clap(b); s.say('eat' + n); } else { s.help(null); food.forEach(o => o.k !== 'apple' && s.leave(o.el)); setTimeout(() => s.alive && s.cheer(), 700); queue = s.say('eat3').then(over); }
    return true;
  });
  s.ask('feed'); await all; void queue; s.act(b, 'jump'); await s.wait(500); s.el.querySelectorAll('.it').forEach(e => s.leave(e)); await s.wait(350);
}

/* ── the ant runs to the finger, and carries home whatever it finds ── */
const ant = '<svg viewBox="0 0 200 190" style="overflow:visible"><clipPath id="aTop"><path d="M0 0H200V112H0z"/></clipPath><clipPath id="aLeg"><path d="M0 112H200V190H0z"/></clipPath><g class="antbody"><g clip-path="url(#aTop)"><image href="assets/img/ant.webp" width="200" height="190"/></g><g class="antlegs"><g clip-path="url(#aLeg)"><image href="assets/img/ant.webp" width="200" height="190"/></g></g><g class="load"></g></g></svg>';
const hill = '<svg viewBox="0 0 200 130"><path d="M4 128Q30 96 58 50Q72 14 102 14Q132 14 144 50Q170 98 196 128z" fill="#c98a4b" stroke="#7a4a1e" stroke-width="5" stroke-linejoin="round"/><path d="M76 128V96Q76 68 100 68Q124 68 124 96V128z" fill="#54301a"/><g fill="#e2ab6e"><circle cx="58" cy="88" r="5"/><circle cx="144" cy="80" r="6"/><circle cx="96" cy="38" r="5"/><circle cx="154" cy="112" r="4"/><circle cx="40" cy="116" r="4"/></g></svg>';
export async function walkHome(s) {
  s.backdrop('garden');
  const box = s.el, home = s.put(hill, { at: [84, 78, 74, 85], w: 44, h: 29, button: true, label: 'ant hill' });
  const at = shuffle([[18, 32, 22, 26], [50, 30, 76, 24], [82, 34, 50, 42], [34, 60, 18, 56], [56, 78, 80, 60]]), foods = ['apple', 'leaf', 'banana', 'cheese', 'carrot'];
  const crumbs = foods.map((k, i) => s.put(k, { at: at[i], w: 15, idle: 'bob', delay: i * 80, button: true, label: k }));
  const e = s.put(ant, { at: [12, 82, 24, 82], w: 27, h: 25.6, z: 7, cls: 'walker', from: 'left' }), load = e.querySelector('.load');
  let p = null, to = null, got = 0, done, last = performance.now(), feet = 0; const all = new Promise(r => done = r);
  const middle = o => { const r = o.getBoundingClientRect(), q = box.getBoundingClientRect(); return [r.left + r.width / 2 - q.left, r.top + r.height / 2 - q.top]; };
  const aim = ev => { const q = box.getBoundingClientRect(); to = [ev.clientX - q.left, ev.clientY - q.top]; };
  const area = s.root, down = ev => { if (ev.target.closest('.ui')) return; aim(ev); }, move = ev => { if (ev.buttons || ev.pointerType === 'touch') aim(ev); };
  area.addEventListener('pointerdown', down); area.addEventListener('pointermove', move); area.style.touchAction = 'none';
  for (const c of [...crumbs, home]) c.onclick = () => { to = middle(c); };                       /* also for a keyboard */
  s.help(() => got < 5 ? crumbs.find(c => !c.dataset.on) : home);
  const step = now => {
    if (!s.alive || !e.isConnected) return; const dt = Math.min(50, now - last) / 1000; last = now; const W = box.clientWidth, H = box.clientHeight; p ||= middle(e);
    if (to) {
      const dx = to[0] - p[0], dy = to[1] - p[1], d = Math.hypot(dx, dy), v = Math.max(W, H) * .62 * dt;
      if (d < 6) { to = null; e.classList.remove('walking'); }
      else { const k = Math.min(1, v / d); p = [p[0] + dx * k, p[1] + dy * k]; e.classList.add('walking'); if (Math.abs(dx) > 4) e.classList.toggle('right', dx > 0); if (now - feet > 130) { feet = now; s.sfx.step(); } }
      s.place(e, [p[0] / W * 100, p[1] / H * 100]);
    }
    const near = Math.min(W, H) * .13;
    for (const c of crumbs) if (!c.dataset.on) { const m = middle(c); if (Math.hypot(m[0] - p[0], m[1] - p[1]) < near) {
      c.dataset.on = 1; const n = got++; s.leave(c, 150); s.sfx.count(n); s.sparkle(c, { n: 12 }); s.clap(e);
      load.insertAdjacentHTML('beforeend', `<g style="animation-delay:${-n * .13}s">${img(foods[crumbs.indexOf(c)], 92 - n % 2 * 10, 26 - n * 40, 58)}</g>`);
      if (got === 5) { home.classList.add('glow'); s.ask('home'); } else if (got === 1) s.say('load'); } }
    if (got === 5) { const m = middle(home); if (Math.hypot(m[0] - p[0], m[1] - p[1]) < near * 1.7) return done(); }
    requestAnimationFrame(step);
  };
  requestAnimationFrame(step); s.ask('walk'); await all;
  area.removeEventListener('pointerdown', down); area.removeEventListener('pointermove', move); area.style.touchAction = ''; s.help(null); home.classList.remove('glow'); s.leave(e, 300); s.sfx.magic(); s.cheer();
  /* the whole family comes out to say thank you */
  const said = s.say('party'), kids = Array.from({ length: 5 }, (_, i) => s.put(ant.replace(/aTop/g, 'aTop' + i).replace(/aLeg/g, 'aLeg' + i), { at: [16 + i * 17, 44 + i % 2 * 8, 14 + i * 18, 46 + i % 2 * 9], w: 20, h: 19, delay: i * 140, cls: 'walker walking', button: true, label: 'baby ant' }));
  kids.forEach(k => k.onclick = () => { s.act(k, 'jump'); s.sfx.boing(); }); await said; await s.wait(900); s.el.querySelectorAll('.it').forEach(e => s.leave(e)); await s.wait(350);
}

/* ── pull back, point, let go. Boards with letters swing past ── */
const bow = `<svg viewBox="-60 -60 120 120" style="overflow:visible"><g class="aim"><path d="M-46 14Q-34 -30 0 -34Q34 -30 46 14" fill="none" stroke="#7a4a1e" stroke-width="9" stroke-linecap="round"/><path d="M-46 14Q-34 -30 0 -34Q34 -30 46 14" fill="none" stroke="#d99a54" stroke-width="4" stroke-linecap="round"/><path class="string s0" d="M-46 14L0 16L46 14"/><path class="string s1" d="M-46 14L0 44L46 14"/><g class="nocked"><g transform="translate(0 -14) rotate(-46)">${img('k_arrow', -40, -38, 80, 76)}</g></g></g></svg>`;
const board = (l, c) => `<svg viewBox="0 0 100 100"><circle cx="50" cy="50" r="48" fill="${c}"/><circle cx="50" cy="50" r="39" fill="#fff"/><circle cx="50" cy="50" r="31" fill="${c}"/><circle cx="50" cy="50" r="24" fill="#fffdf2"/></svg>${glyph(l, '#33435c')}`;
export async function archery(s) {
  s.backdrop('range');
  const B = s.put(bow, { at: [50, 84, 50, 84], w: 36, z: 8, cls: 'archer', from: 'bottom' }), aimer = B.querySelector('.aim'), area = s.root;
  let boards = [], angle = 0, pulled = false, flying = false, sayAt = 0;
  const from = () => { const r = B.getBoundingClientRect(); return [r.left + r.width / 2, r.top + r.height / 2]; };
  const point = ev => { const [x, y] = from(); angle = Math.max(-1.35, Math.min(1.35, Math.atan2(ev.clientX - x, y - ev.clientY))); aimer.style.transform = `rotate(${angle}rad)`; };
  const down = ev => { if (flying || ev.target.closest('.ui') || !boards.length) return; pulled = true; B.classList.add('pulled'); s.sfx.scratch(); const [x, y] = from(); if (Math.hypot(ev.clientX - x, ev.clientY - y) > 70) point(ev); };
  const move = ev => { if (!pulled) return; const [x, y] = from(); if (ev.clientY > y + 12) { angle = Math.max(-1.35, Math.min(1.35, Math.atan2(x - ev.clientX, ev.clientY - y))); aimer.style.transform = `rotate(${angle}rad)`; } else if (Math.hypot(ev.clientX - x, ev.clientY - y) > 40) point(ev); };
  const up = () => { if (pulled) { pulled = false; B.classList.remove('pulled'); fire(); } };
  area.addEventListener('pointerdown', down); addEventListener('pointermove', move); addEventListener('pointerup', up); addEventListener('pointercancel', up); area.style.touchAction = 'none';
  let hit = null;
  function fire() {
    flying = true; B.classList.add('empty'); s.sfx.whoosh(); const q = s.el.getBoundingClientRect(), [x0, y0] = from(), a = s.put(`<svg viewBox="-50 -50 100 100" style="overflow:visible"><g transform="rotate(${angle * 180 / Math.PI - 46})">${img('k_arrow', -44, -42, 88, 84)}</g></svg>`, { at: [(x0 - q.left) / q.width * 100, (y0 - q.top) / q.height * 100], w: 30, from: 'none', z: 7, cls: 'shot' });
    let x = x0, y = y0, last = performance.now(); const speed = Math.max(q.width, q.height) * 1.5, tip = B.clientWidth * .3, sx = Math.sin(angle), sy = -Math.cos(angle);
    const end = () => { flying = false; B.classList.remove('empty'); };
    const go = now => {
      if (!s.alive) return; const n = 4, dt = Math.min(40, now - last) / 1000 / n; last = now;
      for (let i = 0; i < n; i++) {
        x += sx * speed * dt; y += sy * speed * dt; const tx = x + sx * tip, ty = y + sy * tip;
        const t = boards.find(o => !o.dataset.on && Math.hypot(...(r => [r.left + r.width / 2 - tx, r.top + r.height / 2 - ty])(o.firstElementChild.firstElementChild.getBoundingClientRect())) < o.clientWidth * .56);
        if (t) { land(t, a, tx, ty); return end(); }
      }
      s.place(a, [(x - q.left) / q.width * 100, (y - q.top) / q.height * 100]);
      if (x < q.left - 80 || x > q.right + 80 || y < q.top - 80) { a.remove(); return end(); }
      requestAnimationFrame(go);
    }; requestAnimationFrame(go);
  }
  function land(t, a, x, y) {
    if (t.dataset.l !== 'A') { s.leave(a, 250); s.wrong(t); s.sfx.boing(); if (performance.now() - sayAt > 1200) { sayAt = performance.now(); s.say('is' + t.dataset.l); } return; }
    a.remove(); t.dataset.on = 1; s.sfx.drop(); burst(x, y, { n: 34, power: 1.2 }); t.classList.add('struck'); s.sfx.good(); hit?.(t);
  }
  s.help(() => !flying && boards.find(t => t.dataset.l === 'A' && !t.dataset.on));
  const cs = [INK.red, INK.blue, INK.green, INK.purple, INK.orange];
  for (const [w, letters] of ['MA', 'AVA', 'HAOA'].entries()) {
    const n = letters.length, ls = shuffle([...letters]), wide = s.el.clientWidth > s.el.clientHeight; let left = ls.filter(l => l === 'A').length;
    const put = ls.map((l, i) => { const x = wide ? 50 + (i - (n - 1) / 2) * (n > 3 ? 22 : 27) : n > 3 ? 28 + i % 2 * 44 : 50 + (i - (n - 1) / 2) * 32, e = s.put(board(l, cs[(i + w) % 5]), { at: [x, 34 + i % 2 * 5, x, wide ? 34 : 26 + (n > 3 ? (i >> 1) * 22 : i % 2 * 16)], w: wide ? 31 : n > 3 ? 28 : 27, button: true, label: l, cls: 'target', from: 'top', delay: i * 120 }); e.dataset.l = l; e.style.setProperty('--sway', (calm ? 0 : (w + 1) * (wide ? 2.4 : 3.2)) + 'vw'); e.style.setProperty('--beat', 3.4 - w * .5 + 's'); return e; });
    if (!w) s.ask('shoot'); else s.say('more' + w); await s.wait(500); boards = put;
    await new Promise(done => hit = t => { left--; if (left) { s.clap(t); s.say('hitA'); } else { s.cheer(); done(); } });
    boards = []; await s.say(w < 2 ? 'hitA' : 'bull'); put.forEach(e => s.leave(e)); await s.wait(300);
  }
  area.removeEventListener('pointerdown', down); removeEventListener('pointermove', move); removeEventListener('pointerup', up); removeEventListener('pointercancel', up); area.style.touchAction = ''; s.help(null); s.el.querySelectorAll('.it').forEach(e => s.leave(e)); await s.wait(350);
}
