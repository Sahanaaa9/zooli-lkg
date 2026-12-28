/* The firework painter: draw on the night sky with light, press the rocket, and the drawing itself goes off as a firework.
   Drawing twice brings the magic mirror, where one small line becomes a whole flower. At the end every drawing is in the show. */
import { calm } from './fx.js';
import { applaud } from './audio.js';

const LIGHTS = { red: '#ff4b4b', orange: '#ff9a2e', yellow: '#ffe14a', green: '#58e06a', blue: '#4ab4ff', purple: '#b57bff', pink: '#ff7fc4' }, NAMES = Object.keys(LIGHTS);
const orb = c => `<svg viewBox="0 0 100 100"><radialGradient id="orb${c}"><stop stop-color="#fff"/><stop offset=".45" stop-color="${LIGHTS[c]}"/><stop offset="1" stop-color="${LIGHTS[c]}" stop-opacity="0"/></radialGradient><circle cx="50" cy="50" r="50" fill="url(#orb${c})"/><circle cx="50" cy="50" r="30" fill="${LIGHTS[c]}"/><circle cx="41" cy="40" r="9" fill="#fff" opacity=".8"/></svg>`;
const rocket = '<svg viewBox="0 0 100 160"><path d="M50 118L46 158M50 118L56 156" stroke="#d9a35c" stroke-width="5" stroke-linecap="round"/><path d="M28 48H72V118H28z" fill="#ff5f57" stroke="#a52b2b" stroke-width="4"/><path d="M28 66H72V80H28zM28 94H72V108H28z" fill="#ffe14a"/><path d="M50 4L80 50H20z" fill="#4ab4ff" stroke="#1f6ba8" stroke-width="4" stroke-linejoin="round"/></svg>';
const mirror = '<svg viewBox="-50 -50 100 100">' + [0, 60, 120, 180, 240, 300].map((a, i) => `<ellipse cy="-25" rx="11" ry="20" transform="rotate(${a})" fill="${Object.values(LIGHTS)[i]}"/>`).join('') + '<circle r="10" fill="#fff"/></svg>';
/* a soft dot of light for each colour, drawn once and stamped many times */
const dots = {}; const dot = c => dots[c] || (dots[c] = (() => { const v = document.createElement('canvas'); v.width = v.height = 48; const g = v.getContext('2d'), q = g.createRadialGradient(24, 24, 0, 24, 24, 24); q.addColorStop(0, '#fff'); q.addColorStop(.14, c); q.addColorStop(.42, c); q.addColorStop(.55, c + '55'); q.addColorStop(1, c + '00'); g.fillStyle = q; g.fillRect(0, 0, 48, 48); return v; })());

export async function fireworks(s) {
  s.backdrop('night'); const wide = s.el.clientWidth > s.el.clientHeight;
  const holder = s.put('<canvas class="sky"></canvas>', { at: [50, 50], from: 'none', cls: 'fill night' }), sky = holder.querySelector('canvas'), g = sky.getContext('2d'); holder.style.width = holder.style.height = '100%';
  const W = s.el.clientWidth, H = s.el.clientHeight, D = Math.min(devicePixelRatio || 1, 2); sky.width = W * D; sky.height = H * D; g.scale(D, D);
  const ink = document.createElement('canvas'); ink.width = sky.width; ink.height = sky.height; const k = ink.getContext('2d'); k.scale(D, D); k.lineCap = k.lineJoin = 'round';
  const LOW = H * (wide ? .72 : .7), fat = Math.min(W, H) * .012 + 2, cx = W / 2, cy = LOW * .55;

  /* the crowd looks up, and jumps at every bang */
  const crowd = ['girl', 'elephant', 'boy', 'monkey', 'rabbit'].map((n, i) => s.put(n, { at: wide ? [30 + i * 10, 78] : [14 + i * 18, 77], w: wide ? 15 : 17, z: 2, from: 'bottom', delay: i * 90, cls: 'crowd' })), jump = () => crowd.forEach((e, i) => setTimeout(() => s.act(e, i % 2 ? 'jump' : 'cheer', 700), i * 70));

  let colour = 'yellow', strokes = [], line = null, length = 0, mirrored = false, open = false; const album = [], bangs = [];
  const wraps = NAMES.map((c, i) => { const e = s.put(orb(c), { at: wide ? [20 + i * 10, 92] : [i < 4 ? 14 + i * 24 : 26 + (i - 4) * 24, i < 4 ? 87 : 96], w: wide ? 15 : 19, z: 9, delay: i * 70, button: true, label: c, cls: 'orb' }); e.onclick = () => { colour = c; wraps.forEach(o => o.classList.toggle('on', o === e)); s.sfx.count(i); s.act(e, 'jump'); s.say('n_' + c); }; return e; });
  wraps[2].classList.add('on');
  const launch = s.put(rocket, { at: [92, 74, 89, 73], w: wide ? 19 : 20, h: wide ? 30 : 31, z: 10, button: true, label: 'Launch', cls: 'launch' }); launch.hidden = true;
  const flower = s.put(mirror, { at: [8, 78, 11, 73], w: wide ? 17 : 19, z: 10, button: true, label: 'Magic mirror', cls: 'mirror' }); flower.hidden = true;
  flower.onclick = () => { mirrored = !mirrored; flower.classList.toggle('on', mirrored); s.sfx.magic(); s.act(flower, 'spin'); };

  /* ── drawing ── */
  const turns = p => { if (!p.m) return [[p.x, p.y]]; const dx = p.x - cx, dy = p.y - cy, out = []; for (let i = 0; i < 6; i++) { const c = Math.cos(i * Math.PI / 3), z = Math.sin(i * Math.PI / 3); out.push([cx + dx * c - dy * z, cy + dx * z + dy * c], [cx - dx * c - dy * z, cy - dx * z + dy * c]); } return out; };
  const seg = (a, b, c) => { const A = turns(a), B = turns(b); for (const [w, col, al] of [[4.6, LIGHTS[c], .1], [2.2, LIGHTS[c], 1], [.5, '#fff', .75]]) { k.globalAlpha = al; k.strokeStyle = col; k.lineWidth = fat * w; k.beginPath(); A.forEach(([x, y], i) => { k.moveTo(x, y); k.lineTo(...B[i]); }); k.stroke(); } };
  const at = ev => { const r = sky.getBoundingClientRect(); return { x: ev.clientX - r.left, y: Math.min(LOW, ev.clientY - r.top), m: mirrored }; };
  let tick = 0, sparks = [];
  sky.onpointerdown = ev => { if (!open || line) return; try { sky.setPointerCapture(ev.pointerId); } catch { /* old browsers */ } const p = at(ev); line = { c: colour, pts: [p] }; strokes.push(line); seg(p, { ...p, x: p.x + .5 }, colour); length += 12; };
  sky.onpointermove = ev => {
    if (!line || !open) return; const p = at(ev), q = line.pts[line.pts.length - 1], d = Math.hypot(p.x - q.x, p.y - q.y); if (d < 3) return;
    line.pts.push(p); length += d; seg(q, p, line.c); for (const [x, y] of turns(p)) if (!calm && Math.random() < (mirrored ? .3 : .9)) sparks.push({ x, y, vx: (Math.random() - .5) * 90, vy: (Math.random() - .7) * 90, t: .5, c: line.c });
    if (performance.now() - tick > 90) { tick = performance.now(); s.sfx.twinkle(length / 40 | 0); } ready();
  };
  sky.onpointerup = sky.onpointercancel = () => { line = null; ready(); };
  const ready = () => { if (length > Math.min(W, H) * .5 && launch.hidden && open) { launch.hidden = false; s.act(launch, 'grow'); launch.classList.add('beat'); if (!album.length) s.say('fire'); } };

  /* ── the bang: points along the drawing fly out from its middle, hang there twinkling, then rain down ── */
  function points(lines) {
    const all = []; for (const l of lines) l.pts.forEach((p, i) => { const q = l.pts[i + 1] || p, d = Math.hypot(q.x - p.x, q.y - p.y), n = Math.max(1, d / 7 | 0); for (let j = 0; j < n; j++) for (const [x, y] of turns({ x: p.x + (q.x - p.x) * j / n, y: p.y + (q.y - p.y) * j / n, m: p.m })) all.push({ x, y, c: l.c }); });
    const most = 750, step = Math.max(1, all.length / most); return Array.from({ length: Math.min(all.length, most) }, (_, i) => all[i * step | 0]);
  }
  const middle = ps => ps.reduce((m, p) => [m[0] + p.x / ps.length, m[1] + p.y / ps.length], [0, 0]);
  /** size 1 is as drawn; at: where its middle goes */
  function bang(ps, { size = 1.06, to } = {}) {
    const [mx, my] = middle(ps), [tx, ty] = to || [mx, my]; s.sfx.boom(); jump(); s.root.classList.add('flash'); setTimeout(() => s.root.classList.remove('flash'), 260);
    bangs.push({ t: 0, x: tx, y: ty, ps: ps.map(p => ({ dx: (p.x - mx) * size, dy: (p.y - my) * size, c: p.c, f: Math.random() * 6, g: .6 + Math.random() * .8 })), halo: Array.from({ length: 46 }, (_, i) => ({ a: i * .1366 * 1.0, v: .75 + Math.random() * .5, c: ps[Math.random() * ps.length | 0].c })) });
  }
  const rise = (x, y, ms) => new Promise(done => { s.sfx.whistle(ms / 1000); bangs.push({ up: true, t: 0, T: ms / 1000, x, y, done }); });

  let last = performance.now();
  const frame = now => {
    if (!s.alive || !sky.isConnected) return; const dt = Math.min(.05, (now - last) / 1000); last = now; g.globalCompositeOperation = 'source-over'; g.globalAlpha = 1; g.clearRect(0, 0, W, H);
    if (strokes.length) { g.globalAlpha = open ? .92 + Math.sin(now / 90) * .08 : 1; g.drawImage(ink, 0, 0, W, H); }
    const stamp = (x, y, r, c, a) => { if (a <= 0) return; g.globalAlpha = Math.min(1, a); g.drawImage(dot(LIGHTS[c]), x - r, y - r, r * 2, r * 2); };
    sparks = sparks.filter(p => (p.t -= dt) > 0); for (const p of sparks) { p.x += p.vx * dt; p.y += p.vy * dt; p.vy += 160 * dt; stamp(p.x, p.y, fat * 1.5, p.c, p.t * 2); }
    for (const b of bangs) {
      b.t += dt;
      if (b.up) { const u = Math.min(1, b.t / b.T), y = H * .9 + (b.y - H * .9) * (1 - (1 - u) ** 2), x = b.x + Math.sin(u * 14) * 5; stamp(x, y, fat * 4, 'yellow', 1); sparks.push({ x, y: y + 8, vx: (Math.random() - .5) * 60, vy: 60 + Math.random() * 80, t: .5, c: ['yellow', 'orange', 'pink'][Math.random() * 3 | 0] }); if (u === 1) { b.over = true; b.done(); } continue; }
      const out = 1 - Math.pow(1 - Math.min(1, b.t / .75), 3), fall = Math.max(0, b.t - 2.3), fade = 1 - fall / 1.5, R = Math.min(W, H) * .5;
      if (b.t < 1.3) for (const h of b.halo) { const r = R * h.v * (1 - Math.pow(1 - b.t / 1.3, 3)); stamp(b.x + Math.cos(h.a) * r, b.y + Math.sin(h.a) * r + b.t * b.t * 30, fat * 1.6, h.c, 1.1 - b.t / 1.2); }
      for (const p of b.ps) stamp(b.x + p.dx * out, b.y + p.dy * out + fall * fall * 70 * p.g, fat * (b.t < .8 ? 2.2 : 1.9 + Math.sin(now / 80 + p.f) * .7), p.c, fade * (.75 + Math.sin(now / 60 + p.f * 3) * .3));
      if (fall > 1.5) b.over = true;
    }
    for (let i = bangs.length; i--;) if (bangs[i].over) bangs.splice(i, 1); g.globalAlpha = 1; requestAnimationFrame(frame);
  }; requestAnimationFrame(frame);

  /* two small marks show the hand where a line could go */
  const marks = [[34, 30], [62, 52]].map(([x, y]) => { const e = s.put('<i></i>', { at: [x, y], w: 4, from: 'none' }); e.style.pointerEvents = 'none'; return e; });
  s.help(() => !open ? null : launch.hidden ? marks : launch);

  async function round(n) {
    strokes = []; line = null; length = 0; k.save(); k.setTransform(1, 0, 0, 1, 0, 0); k.clearRect(0, 0, ink.width, ink.height); k.restore();
    if (n === 2) { flower.hidden = false; mirrored = true; flower.classList.add('on'); s.act(flower, 'spin'); } open = true; s.ask('fw' + n);
    await new Promise(go => launch.onclick = () => { launch.onclick = null; go(); });
    open = false; line = null; launch.classList.remove('beat'); launch.hidden = true; s.ui.caption(''); const ps = points(strokes); album.push(ps); const [x, y] = middle(ps);
    /* the drawing slips into the rocket, three, two, one … */
    const slip = performance.now(); const gone = new Promise(done => { const sm = () => { const u = (performance.now() - slip) / 450; if (u >= 1) return done(); sparks.push(...Array.from({ length: 10 }, () => { const p = ps[Math.random() * ps.length | 0]; return { x: p.x + (W * .9 - p.x) * u, y: p.y + (H * .75 - p.y) * u, vx: 0, vy: 0, t: .35, c: p.c }; })); requestAnimationFrame(sm); }; sm(); });
    strokes = []; s.sfx.magic(); await gone; await s.say('up'); await rise(x, y, 850); bang(ps); applaud('yay'); await s.wait(1100); await s.say('wow' + (n > 3 ? 3 : n)); await s.wait(1500);
  }
  for (const n of [1, 2, 3]) await round(n);

  for (;;) {
    /* the show: every drawing, one after another, then all of them together */
    flower.hidden = true; s.help(null); wraps.forEach(e => e.classList.add('away')); await s.say('show'); const spot = i => wide ? [[.25, .32], [.75, .32], [.5, .3]][i % 3] : [[.32, .2], [.68, .34], [.45, .5]][i % 3], fit = ps => { const xs = ps.map(p => p.x), ys = ps.map(p => p.y); return Math.min(W * (wide ? .3 : .52) / (Math.max(...xs) - Math.min(...xs) + 1), H * (wide ? .46 : .26) / (Math.max(...ys) - Math.min(...ys) + 1), 1.1); };
    const send = async (ps, i) => { const [x, y] = spot(i), to = [x * W, y * H]; await rise(...to, 600); bang(ps, { to, size: fit(ps) }); };
    for (const [i, ps] of album.entries()) { await send(ps, i); await s.wait(750); } await s.wait(900);
    await Promise.all(album.slice(-3).map((ps, i) => s.wait(i * 160).then(() => send(ps, i)))); s.sfx.win(); applaud('hooray'); await s.wait(1200); await s.say('showend'); await s.wait(1200);
    const btn = (at, cls, d, label) => s.put(`<svg viewBox="0 0 24 24">${d}</svg>`, { at, w: 27, z: 45, cls: 'round ' + cls, button: true, label });
    const more = btn([33, 45, 28, 45], 'more', '<path d="M4 16.500V20h3.500L18 9.500 14.500 6zM15.800 4.700l3.500 3.500 1.300-1.300a1.500 1.500 0 0 0 0-2.100l-1.400-1.400a1.500 1.500 0 0 0-2.100 0z" fill="#fff"/>', 'Paint another firework'), on = btn([67, 45, 72, 45], 'go', '<path d="M4.500 12.500 10 18 20 6.500" fill="none" stroke="#fff" stroke-width="4" stroke-linecap="round" stroke-linejoin="round"/>', 'Finished');
    s.ask('again_'); s.help(() => on); const go = await new Promise(r => { more.onclick = () => r(false); on.onclick = () => r(true); }); s.help(null); s.leave(more, 200); s.leave(on, 200); s.ui.caption(''); if (go) break;
    wraps.forEach(e => e.classList.remove('away')); flower.hidden = false; s.help(() => !open ? null : launch.hidden ? marks : launch); await round(4);
  }
  s.el.querySelectorAll('.it').forEach(e => s.leave(e)); await s.praise();
}
