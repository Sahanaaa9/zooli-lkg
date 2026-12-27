/* Building with A blocks: a bridge, a longer bridge, then anything the child can think of.
   The blocks are real: they balance, lean and fall (js/physics.js). Then the ant tries out whatever was built. */
import { World, body, shape, touch } from './physics.js';
import { burst } from './fx.js';

const NS = 'http://www.w3.org/2000/svg', H = 600, GROUND = 480, BED = 570;
const el = (html, cls = '') => { const g = document.createElementNS(NS, 'g'); if (cls) g.setAttribute('class', cls); g.innerHTML = html; return g; };
const img = (n, x, y, w, h = w) => `<image href="assets/img/${n}.webp" x="${x}" y="${y}" width="${w}" height="${h}"/>`;
const box = (w, h) => [[-w / 2, -h / 2], [w / 2, -h / 2], [w / 2, h / 2], [-w / 2, h / 2]];
/* four kinds of block, drawn around the middle of their corners */
const KINDS = {
  A: { pts: [[-20, -45], [20, -45], [50, 45], [-50, 45]], draw: c => `<path d="M-20 -45H20L50 45H22L15 21H-15L-22 45H-50z" fill="${c}" stroke="#0003" stroke-width="3" stroke-linejoin="round"/><path d="M0 -26L-9 3H9z" fill="#fffdf2" stroke="#0003" stroke-width="2.500" stroke-linejoin="round"/><path d="M-15 -39H13" stroke="#fff8" stroke-width="5" stroke-linecap="round"/>` },
  plank: { pts: box(240, 22), draw: () => '<rect x="-120" y="-11" width="240" height="22" rx="5" fill="#e0a45c" stroke="#94612b" stroke-width="3"/><path d="M-106 -3H40M-60 4H104" stroke="#b97c3d" stroke-width="2.500" stroke-linecap="round"/><circle cx="-108" cy="5" r="2.500" fill="#94612b"/><circle cx="108" cy="-4" r="2.500" fill="#94612b"/>' },
  cube: { pts: box(72, 72), draw: c => `<rect x="-36" y="-36" width="72" height="72" rx="8" fill="${c}" stroke="#0003" stroke-width="3"/><rect x="-26" y="-26" width="52" height="52" rx="6" fill="#fffdf2"/><path d="M-16 19L0 -18L16 19M-9 6H9" fill="none" stroke="${c}" stroke-width="8" stroke-linecap="round" stroke-linejoin="round"/>` },
  roof: { pts: [[0, -30], [56, 28], [-56, 28]], draw: c => `<path d="M0 -30L56 28H-56z" fill="${c}" stroke="#0003" stroke-width="3" stroke-linejoin="round"/><path d="M-22 16H22M-8 0H8" stroke="#fff9" stroke-width="5" stroke-linecap="round"/>` }
};
const COLOURS = ['#f4564a', '#35a0f0', '#ffb72b', '#57b944', '#a569dd', '#f272a8'];
const ANT = `<g class="antbody"><g clip-path="url(#aTop)">${img('ant', -44, -76, 88, 84)}</g><g class="antlegs"><g clip-path="url(#aLeg)">${img('ant', -44, -76, 88, 84)}</g></g></g>`;

export async function build(s) {
  s.backdrop('meadow');
  await level(s, { ask: 'b1', gap: .3, plan: [['plank', 0]] });
  await level(s, { ask: 'b2', gap: 370, plan: [['A', 0], ['plank', -122], ['plank', 130]] });
  await level(s, { ask: 'b3', gap: 0, plan: [['cube', -60], ['cube', 60], ['plank', 0], ['A', 0], ['roof', 0]] });
}

async function level(s, { ask, gap, plan }) {
  const W = Math.max(600, H * s.el.clientWidth / s.el.clientHeight), tall = W / s.el.clientWidth * s.el.clientHeight, up = tall - H, low = up > 200 ? 170 : 0;       /* on a phone there is more sky: `up` is how much, and `low` how much more earth */
  if (gap && gap < 1) gap = 170; const L = (W - gap) / 2, R = (W + gap) / 2, mid = W / 2, world = new World(), castle = !gap;
  const holder = s.put(`<svg class="site" viewBox="0 ${low - up} ${W} ${tall}"><defs><clipPath id="aTop"><path d="M-50 -90H50V-27H-50z"/></clipPath><clipPath id="aLeg"><path d="M-50 -27H50V20H-50z"/></clipPath></defs></svg>`, { at: [50, 50], from: 'none', cls: 'fill' }), svg = holder.querySelector('svg');
  holder.style.setProperty('width', '100%'); holder.style.setProperty('height', '100%');
  const layer = (html, cls) => { const g = el(html, cls); svg.append(g); return g; };
  const bank = (a, b) => `<path d="M${a} ${GROUND}H${b}V${H + low + 60}H${a}z" fill="#b9793e"/><path d="M${a} ${GROUND + 6}H${b}" stroke="#6cc64c" stroke-width="22" stroke-linecap="round"/><path d="M${a} ${GROUND + 1}H${b}" stroke="#98e06c" stroke-width="8" stroke-linecap="round"/>`;
  const ground = (a, b, y) => world.add(body([[a, y], [b, y], [b, y + 400], [a, y + 400]], { still: true }));
  if (castle) { ground(-300, W + 300, GROUND); layer(bank(-60, W + 60)); }
  else { ground(-300, L, GROUND); ground(R, W + 300, GROUND); ground(L - 5, R + 5, BED); layer(`<path d="M${L} ${BED}H${R}V${H + low + 60}H${L}z" fill="#d9b36e"/>`); }
  const marks = layer(plan.map(([k, dx], i) => `<circle class="mark" cx="${mid + dx}" cy="${GROUND - 60 - i * 26}" r="4" fill="none"/>`).join('')).querySelectorAll('.mark');
  const blocks = layer(''), walker = layer('', 'ant'), front = layer('');
  if (!castle) front.innerHTML = `<clipPath id="river"><path d="M${L} ${GROUND + 20}H${R}V${H + low + 60}H${L}z"/></clipPath><g clip-path="url(#river)"><g class="flow"><path d="M${L - 80} ${GROUND + 34}${'q20 -12 40 0t40 0'.repeat(Math.ceil((gap + 160) / 80))}V${H + low + 60}H${L - 80}z" fill="#2f9df2" opacity=".66"/></g></g>${bank(-60, L)}${bank(R, W + 60)}`;
  const goal = castle ? null : layer(img('apple', Math.max(R + 10, W - 190), GROUND - 58, 62), 'goal');
  walker.innerHTML = `<g>${ANT}</g>`;

  /* the shelf of blocks: every one can be taken again and again */
  const shelfY = up > 200 ? 100 - up * .62 + low * .6 : 158, order = ['A', 'plank', 'cube', 'roof'], width = Math.min(W * .92, 720), sx = i => mid + (width < 600 ? [-217, -45, 114, 212] : [-271, -62, 133, 264])[i];
  layer(`<rect x="${mid - width / 2}" y="${shelfY - 54}" width="${width}" height="106" rx="26" fill="#fffdf5" /><rect x="${mid - width / 2}" y="${shelfY + 40}" width="${width}" height="12" rx="6" fill="#e0a45c"/>`); let hue = Math.random() * 6 | 0;
  const paint = () => COLOURS[hue++ % 6], shelf = Object.fromEntries(order.map((k, i) => { const g = layer(`<g transform="translate(${sx(i)} ${shelfY - 6}) scale(${width < 600 ? .92 : .96})"><g class="onshelf">${KINDS[k].draw(COLOURS[i])}</g><circle r="54" fill="transparent"/></g>`, 'source'); return [k, g]; }));
  svg.append(front, blocks); if (!castle) { svg.append(front); } svg.append(walker);

  const at = ev => { const p = new DOMPoint(ev.clientX, ev.clientY).matrixTransform(svg.getScreenCTM().inverse()); return [p.x, p.y]; };
  const sketch = b => b.g.setAttribute('transform', `translate(${b.x} ${b.y}) rotate(${b.a * 180 / Math.PI})${b.held ? ' scale(1.06)' : ''}`);
  const things = () => world.all.filter(b => !b.still);
  let held = null, going = false, over, start = [0, 0], moved = false; const finished = new Promise(r => over = r);

  function make(kind, x, y) {
    const k = KINDS[kind], b = body(k.pts, { x, y, kind }); b.g = el(`<g transform="translate(${-b.centre[0]} ${-b.centre[1]})">${k.draw(paint())}</g>`, 'block'); blocks.append(b.g); world.add(b); return b;
  }
  function lift(b, ev) { held = b; b.held = true; b.asleep = false; b.vx = b.vy = b.w = 0; const [x, y] = at(ev); b.off = [b.x - x, b.y - y]; start = [ev.clientX, ev.clientY]; moved = false; world.wake(); blocks.append(b.g); s.sfx.tap(); }
  svg.onpointerdown = ev => {
    if (going || held || !s.alive) return; const src = order.find(k => shelf[k].contains(ev.target)); const [x, y] = at(ev);
    try { svg.setPointerCapture(ev.pointerId); } catch { /* old browsers */ }
    if (src) { if (things().length >= 16) { s.sfx.boing(); return; } const b = make(src, x, y); lift(b, ev); b.off = [0, 0]; b.fresh = true; return; }
    const b = things().reverse().find(b => b.n.every(([nx, ny], i) => (x - b.p[i][0]) * nx + (y - b.p[i][1]) * ny < 12)); if (b) lift(b, ev);
  };
  svg.onpointermove = ev => { if (!held) return; const [x, y] = at(ev); if (Math.hypot(ev.clientX - start[0], ev.clientY - start[1]) > 9) moved = true; held.x = Math.max(20, Math.min(W - 20, x + held.off[0])); held.y = Math.min(GROUND + 40, y + held.off[1]); shape(held); };
  svg.onpointerup = svg.onpointercancel = () => {
    if (!held) return; const b = held; held = null;
    if (b.y < shelfY + 62 && Math.abs(b.x - mid) < width / 2 && (moved || b.fresh)) { world.remove(b); b.g.remove(); s.sfx.drop(); return; }                 /* put back */
    if (!moved && !b.fresh) { b.a = Math.round((b.a + Math.PI / 2) / (Math.PI / 2)) * Math.PI / 2; s.sfx.boing(); } else b.a = Math.round(b.a / (Math.PI / 2)) * Math.PI / 2;
    b.fresh = false; shape(b); for (let i = 0; i < 400 && world.all.some(o => o !== b && touch(o, b)); i++) { b.y -= 3; shape(b); }          /* never inside another block: it settles on top */
    b.held = false; b.vx = b.vy = b.w = 0; world.wake(); s.lastTouch = performance.now();
  };
  let knock = 0; world.onKnock = v => { const now = performance.now(); if (now - knock > 90) { knock = now; s.sfx.drop(); } };

  /* the ant: walks over whatever is there, climbs what it can, and falls in where there is nothing */
  const home = [castle ? 60 : Math.max(46, L - 74), GROUND], ant = { x: home[0], y: home[1], face: 1, walking: false };
  const surface = x => Math.min(world.top(x - 14), world.top(x), world.top(x + 14));
  const drawAnt = () => { walker.setAttribute('transform', `translate(${ant.x} ${ant.y})`); walker.firstChild.setAttribute('transform', `scale(${-ant.face} 1)`); walker.classList.toggle('walking', ant.walking); };
  const crosses = () => { for (let x = L - 30; x <= R + 30; x += 6) if (surface(x) > GROUND + 24) return false; return true; };
  const next = () => {                      /* what helps most now: used by the hand that shows, and by the tests */
    if (going || held || !world.quiet) return null;
    if (castle) return things().length < 3 ? [shelf[plan[things().length][0]], marks[things().length]] : goBtn;
    if (crosses()) return goBtn; const i = plan.findIndex(([k, dx]) => k === 'A' ? surface(mid + dx) > GROUND + 24 : [-70, 0, 70].some(d => Math.abs(mid + dx + d - mid) < gap / 2 && surface(mid + dx + d) > GROUND + 24)); return i < 0 ? goBtn : [shelf[plan[i][0]], marks[i]];
  };
  const goBtn = s.put('<svg viewBox="0 0 24 24"><path d="M6 3.500v17L21 12z" fill="#fff"/></svg>', { at: [92, 89, 80, 91], w: 16, z: 12, cls: 'round go', button: true, label: 'Go, ant!' });
  goBtn.onclick = () => { if (going || held) return; going = true; s.act(goBtn, 'jump'); s.sfx.pop(); svg.classList.add('off'); ant.walking = true; ant.target = castle ? summit() : Math.max(R + 34, W - 165); s.say('go'); };
  const summit = () => { let best = [mid, GROUND]; for (let x = 60; x < W - 60; x += 5) { const y = world.top(x); if (y < best[1] - 2) best = [x, y]; } return best[0]; };
  let feet = 0;
  function walk(dt) {
    const dir = Math.sign(ant.target - ant.x); if (dir) ant.face = dir; const y = surface(ant.x), climb = 330 * dt;
    const ahead = surface(ant.x + dir * 10), stay = Math.abs(ant.target - ant.x) < 2;
    if (!stay && ahead < ant.y - 20) ant.y = Math.max(ahead, ant.y - climb);                       /* up the wall */
    else {
      if (y < ant.y - 1) ant.y = Math.max(y, ant.y - climb); else if (y > ant.y + 1) ant.y = Math.min(y, ant.y + 620 * dt);
      ant.x += dir * Math.min(Math.abs(ant.target - ant.x), 165 * dt);
    }
    if (ant.y > GROUND + 40) return splash();
    if (performance.now() - feet > 140) { feet = performance.now(); s.sfx.step(); }
    if (Math.abs(ant.target - ant.x) < 2 && Math.abs(surface(ant.x) - ant.y) < 3) { ant.walking = false; arrive(); }
  }
  async function splash() {
    ant.walking = false; ant.wet = true; s.sfx.splash(); s.tries++; const r = walker.getBoundingClientRect(); burst(r.left + r.width / 2, r.top + r.height * .7, { n: 40, power: 1.2, colours: ['#fff', '#8fd2ff', '#3fa9f0'] }); walker.classList.add('wet');
    await Promise.all([s.say('splash'), s.wait(1200)]); walker.classList.remove('wet'); ant.wet = false; [ant.x, ant.y] = home; ant.face = 1; going = false; svg.classList.remove('off'); s.lastTouch = performance.now();
  }
  async function arrive() {
    const r = () => walker.getBoundingClientRect();
    if (castle) { layer(`<path d="M0 0V-78" stroke="#7a4a1e" stroke-width="6" stroke-linecap="round"/><path class="flag" d="M2 -76H56L42 -58L56 -40H2z" fill="#f4564a"/><path d="M14 -46L24 -70L34 -46M18 -54H30" stroke="#fff" stroke-width="5" fill="none" stroke-linecap="round" stroke-linejoin="round"/>`).setAttribute('transform', `translate(${ant.x + 34} ${ant.y})`); }
    else { goal.remove(); s.sfx.munch(); setTimeout(() => s.sfx.munch(), 350); }
    burst(r().left + r().width / 2, r().top, { n: 30 }); walker.classList.add('happy'); s.right(null, true); await s.say(castle ? 'top' : ask === 'b1' ? 'cross1' : 'cross2'); await s.wait(500); over();
  }

  let last = performance.now();
  const frame = now => {
    if (!s.alive || !svg.isConnected) return; const dt = Math.min(.05, (now - last) / 1000); last = now; world.run(dt);
    for (const b of things()) { if (b.y > H + 200 || b.x < -200 || b.x > W + 200) { world.remove(b); b.g.remove(); continue; } sketch(b); }
    if (ant.walking && world.quiet) walk(dt); else if (!ant.walking && !ant.wet && !going) { const y = surface(ant.x); ant.y += (y - ant.y) * Math.min(1, dt * 12); }
    if (ant.wet) ant.y = GROUND + 62 + Math.sin(now / 130) * 5;
    drawAnt(); goBtn.classList.toggle('beat', !going && things().length > 0 && (castle ? things().length > 2 : crosses())); requestAnimationFrame(frame);
  };
  requestAnimationFrame(frame); s.help(next); s.ask(ask).then(() => s.wait(2500)).then(() => { if (!going && !castle && ask === 'b1') s.say('turn'); });
  await finished; s.help(null); s.leave(goBtn); s.leave(holder); await s.wait(400);
}
