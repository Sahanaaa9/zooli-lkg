/* The things a child can do with a finger: choose, drag, trace, rub. Lessons combine these in their own way. */
import { node, onBoard } from './stage.js';
import { sfx } from './audio.js';
import { burst } from './fx.js';

/** Tap one of several. options: [{ el, ok }]. onWrong(option) may explain; onRight(option) may answer. */
export function choose(s, options, { onWrong, onRight, again = true } = {}) {
  return new Promise(done => {
    let miss = 0, over = false;
    const good = options.find(o => o.ok);
    s.help(() => !over && good.el);
    for (const o of options) o.el.onclick = async () => {
      if (over || !s.alive) return;
      if (o.ok) {
        over = true; s.help(null);
        options.forEach(p => { p.el.onclick = null; if (p !== o) p.el.classList.add('dim'); });
        await Promise.all([s.right(o.el, !!onRight), onRight && onRight(o)]);
        return done(miss);
      }
      s.wrong(o.el);
      if (++miss > 1) good.el.classList.add('glow');      /* after two misses the answer glows */
      let heard = true;
      if (onWrong) heard = await onWrong(o); else if (s.lesson.lines.again) heard = await s.say('again'); else heard = await s.say('K_try');
      if (heard && !over && again && s.asked) s.repeat();
    };
  });
}

/** Lets one thing be dragged. targets(): possible places. drop(target): true keeps it there.
    A plain tap works too: with one target it flies there, with several the child then taps the place. */
let picked = null;
export function draggable(s, el, targets, drop) {
  let from = null, over = null, moved = false;
  const find = (x, y) => {
    const r = el.getBoundingClientRect(), cx = r.left + r.width / 2, cy = r.top + r.height / 2;
    let best = null, near = 1e9;
    for (const t of targets()) {
      const b = t.getBoundingClientRect(), pad = 26, inside = (u, v) => u > b.left - pad && u < b.right + pad && v > b.top - pad && v < b.bottom + pad;
      if (!inside(x, y) && !inside(cx, cy)) continue;
      const d = Math.hypot(x - b.left - b.width / 2, y - b.top - b.height / 2);
      if (d < near) { near = d; best = t; }
    }
    return best;
  };
  const light = t => { if (over !== t) { over?.classList.remove('over'); t?.classList.add('over'); over = t; } };
  const home = () => { el.style.transition = 'transform .35s cubic-bezier(.3,1.4,.5,1)'; el.style.setProperty('--dx', '0px'); el.style.setProperty('--dy', '0px'); setTimeout(() => el.style.transition = '', 360); };
  const settle = () => { el.style.setProperty('--dx', '0px'); el.style.setProperty('--dy', '0px'); };
  const tryDrop = t => {
    if (drop(t)) { el.dataset.done = 1; settle(); unpick(); return true; }
    unpick(); home(); return false;
  };
  const unpick = () => { if (picked?.el === el) { el.classList.remove('picked'); picked = null; } };
  el.classList.add('drag');
  el.onpointerdown = e => {
    if (el.dataset.done || !s.alive || from) return;
    from = [e.clientX, e.clientY]; moved = false; el.style.transition = '';
    try { el.setPointerCapture(e.pointerId); } catch { /* old browsers */ }
    el.classList.add('held'); sfx.tap();
  };
  el.onpointermove = e => {
    if (!from) return;
    const dx = e.clientX - from[0], dy = e.clientY - from[1];
    if (Math.hypot(dx, dy) > 10) moved = true;
    el.style.setProperty('--dx', dx + 'px'); el.style.setProperty('--dy', dy + 'px');
    light(find(e.clientX, e.clientY));
  };
  const up = e => {
    if (!from) return;
    from = null; el.classList.remove('held');
    const t = over; light(null);
    if (!moved) { home(); return; }
    el.dataset.dragged = 1; setTimeout(() => delete el.dataset.dragged, 60);
    if (t && e.type !== 'pointercancel') tryDrop(t); else home();
  };
  el.onpointerup = up; el.onpointercancel = up;
  el.addEventListener('dropon', e => { if (picked?.el === el && s.alive) tryDrop(e.detail); });      /* the child tapped the thing, then its place */
  /* tap, or Enter on a keyboard */
  el.addEventListener('click', () => {
    if (el.dataset.done || el.dataset.dragged || !s.alive) return;
    const ts = targets();
    if (ts.length === 1) return tryDrop(ts[0]);
    if (picked) picked.el.classList.remove('picked');
    picked = { el, tryDrop }; el.classList.add('picked');
  });
}
/** Sort things into places. items: [{ el, to }], places: [el]. Resolves with the number of wrong tries. */
export function dragAll(s, items, places, { onPlace, onWrong, fits, snap = [0, 0], stay = true } = {}) {
  return new Promise(done => {
    let left = items.length, bad = 0;
    const ok = (it, p) => fits ? fits(it, p) : it.to === p;
    for (const p of places) p.addEventListener('click', () => { if (picked && s.alive) picked.tryDrop(p); });
    s.help(() => { const it = items.find(i => !i.el.dataset.done && i.el.isConnected); return it && [it.el, places.find(p => ok(it, p) && !p.dataset.full)]; });
    for (const it of items) draggable(s, it.el, () => places.filter(p => !p.dataset.full), p => {
      if (!ok(it, p)) {
        bad++; s.wrong(p); it.miss = (it.miss || 0) + 1;
        if (it.miss > 1) { const g = places.find(q => ok(it, q) && !q.dataset.full); g?.classList.add('glow'); setTimeout(() => g?.classList.remove('glow'), 2600); }
        if (onWrong) onWrong(it, p); else s.say(s.lesson.lines.again ? 'again' : 'K_try');
        return false;
      }
      sfx.good(); s.sparkle(p, { n: 16 }); if (left > 1) s.clap(p); else s.cheer();
      if (stay) s.glideTo(it.el, p, 260, ...snap);
      const last = !--left; if (last) s.help(null);
      Promise.resolve(onPlace && onPlace(it, p, items.length - left)).then(() => last && done(bad));
      return true;
    });
  });
}

/** Finger tracing over strokes. o: d (svg paths), box ('x y w h'), w (line width), carry (picture moved by the finger),
    ink (colours), tol, faint (weaker guide). Stars lie along the way, and the finger collects them. */
export function trace(s, o) {
  return new Promise(done => {
    const NS = 'http://www.w3.org/2000/svg', svg = document.createElementNS(NS, 'svg'), W = o.w || 10;
    svg.setAttribute('viewBox', o.box); svg.setAttribute('class', 'trace');
    const mk = (t, a) => { const e = document.createElementNS(NS, t); for (const k in a) e.setAttribute(k, a[k]); svg.append(e); return e; };
    const line = { fill: 'none', 'stroke-linecap': 'round', 'stroke-linejoin': 'round' };
    const bed = o.d.map(d => [mk('path', { d, ...line, stroke: '#fff', opacity: .16, 'stroke-width': W + 7 })]);
    o.d.forEach((d, i) => bed[i].push(mk('path', { d, ...line, stroke: '#fff', opacity: o.faint ? .04 : .14, 'stroke-width': W }), mk('path', { d, ...line, stroke: '#fffdf2', 'stroke-width': 1.8, 'stroke-dasharray': '1 7', opacity: o.faint ? .45 : .95 })));
    const host = s.put('<i></i>', { at: o.at || [50, 58], w: o.size || 64, h: o.size || 64, cls: 'tracebox', from: 'fade' });
    host.querySelector('.in').append(svg); host.removeAttribute('aria-hidden');
    let i = 0;
    const stroke = () => {
      const ink = mk('path', { d: o.d[i], ...line, stroke: onBoard([].concat(o.ink || '#f04438')[i % [].concat(o.ink || 1).length]), 'stroke-width': W, class: 'chalkline' });
      const len = ink.getTotalLength(), N = Math.max(12, Math.round(len / 2.5)), pts = Array.from({ length: N + 1 }, (_, k) => ink.getPointAtLength(len * k / N));
      ink.setAttribute('stroke-dasharray', `${len} ${len + 60}`); ink.setAttribute('stroke-dashoffset', len);
      const start = pts[0], stop = pts[N], tol = o.tol || W * 1.6;
      const red = mk('circle', { cx: stop.x, cy: stop.y, r: W * .5, fill: '#f04438', stroke: '#fff', 'stroke-width': 1.5 });
      const green = mk('circle', { cx: start.x, cy: start.y, r: W * .72, fill: '#35b34a', stroke: '#fff', 'stroke-width': 2, class: 'pulse' });
      const spark = mk('circle', { r: W * .45, fill: '#fff', stroke: '#ffb300', 'stroke-width': 1.6, opacity: 0 });
      const rider = o.carry && mk('image', { href: `assets/img/${o.carry}.webp`, width: W * 2.6, height: W * 2.6 });
      const gap = 26, stars = Array.from({ length: Math.max(1, Math.min(5, Math.round(len / gap) - 1)) }, (_, j, a) => j).map((j, _, a) => { const at = Math.round(N * (j + 1) / (a.length + 1)), q = W * 1.7, e = mk('image', { href: 'assets/img/star.webp', width: q, height: q, x: pts[at].x - q / 2, y: pts[at].y - q / 2 }); return { at, e }; });
      const collect = () => stars.forEach(t => { if (t.got || at < t.at) return; t.got = true; sfx.count(stars.filter(x => x.got).length + 1); const p = new DOMPoint(pts[t.at].x, pts[t.at].y).matrixTransform(svg.getScreenCTM()); burst(p.x, p.y, { n: 9, power: .55, colours: ['#ffe46b', '#fff'] }); t.e.remove(); });
      const ride = p => rider && (rider.setAttribute('x', p.x - W * 1.3), rider.setAttribute('y', p.y - W * 1.6));
      ride(start); if (rider) green.setAttribute('opacity', .7);
      let at = 0, down = false, k = 0;
      /* a small light runs along the way while the finger rests */
      const guide = setInterval(() => {
        if (!s.alive) return clearInterval(guide);
        if (down) { spark.setAttribute('opacity', 0); k = at; return; }
        k = k >= N ? at : k + 1; spark.setAttribute('opacity', .95); spark.setAttribute('cx', pts[k].x); spark.setAttribute('cy', pts[k].y);
      }, 30);
      const go = e => {
        const m = svg.getScreenCTM().inverse(), q = new DOMPoint(e.clientX, e.clientY).matrixTransform(m);
        let hit = -1;
        for (let n = at; n <= Math.min(N, at + 8); n++) if (Math.hypot(pts[n].x - q.x, pts[n].y - q.y) < tol) hit = n;
        if (hit > at) { at = hit; ink.setAttribute('stroke-dashoffset', len * (1 - at / N)); ride(pts[at]); collect(); if (at % 3 === 0) sfx.step(); }
        if (at >= N - 1) finish();
      };
      const finish = () => {
        clearInterval(guide); ink.setAttribute('stroke-dashoffset', 0); svg.onpointerdown = svg.onpointermove = svg.onpointerup = svg.onpointercancel = null;
        const p = new DOMPoint(stop.x, stop.y).matrixTransform(svg.getScreenCTM()); burst(p.x, p.y, { n: 16, power: .8 }); sfx.good();
        at = N; collect(); [red, green, spark, rider, bed[i][2]].forEach(e => e && e.remove());
        o.onStroke && o.onStroke(i);
        if (++i < o.d.length) stroke(); else setTimeout(() => s.alive && done(host), 350);
      };
      svg.onpointerdown = e => { down = true; try { svg.setPointerCapture(e.pointerId); } catch { /* fine */ } go(e); };
      svg.onpointermove = e => down && go(e);
      svg.onpointerup = svg.onpointercancel = () => { down = false; };
      s.help(null);
    };
    stroke();
  });
}

/** Rub with a finger until the picture is full.
    o: draw(ctx, size) paints the finished look, pale(ctx, size) the look before, brush(ctx, x, y, r) paints a custom dab instead */
export async function rub(s, o) {
  const N = 640, mk = () => { const c = document.createElement('canvas'); c.width = c.height = N; return c; };
  const view = mk(), full = mk(), before = mk(), mask = mk(), v = view.getContext('2d'), m = mask.getContext('2d');
  await o.draw(full.getContext('2d', { willReadFrequently: true }), N); await o.pale(before.getContext('2d'), N);
  if (!s.alive) return new Promise(() => {});
  const px = full.getContext('2d').getImageData(0, 0, N, N).data, dots = [];
  for (let x = 12; x < N; x += 24) for (let y = 12; y < N; y += 24) if (px[(y * N + x) * 4 + 3] > 130) dots.push([x, y, 0]);
  const paint = () => {
    v.clearRect(0, 0, N, N); v.drawImage(before, 0, 0);
    const t = paint.t || (paint.t = mk()), g = t.getContext('2d');
    g.globalCompositeOperation = 'copy'; g.drawImage(mask, 0, 0); g.globalCompositeOperation = 'destination-in'; g.drawImage(full, 0, 0);
    if (!o.brush) { g.globalCompositeOperation = 'source-in'; g.drawImage(full, 0, 0); }
    v.drawImage(t, 0, 0);
  };
  paint();
  const host = s.put('<i></i>', { at: o.at || [50, 57], w: o.size || 56, h: o.size || 56, cls: 'rubbox' });
  view.className = 'rub'; view.setAttribute('role', 'img'); view.setAttribute('aria-label', o.label || ''); host.querySelector('.in').append(view); host.removeAttribute('aria-hidden');
  s.help(() => [host]);
  const R = o.r || N * .085;
  await new Promise(done => {
    let last = null, over = false, sound = 0;
    const dab = e => {
      const r = view.getBoundingClientRect(), x = (e.clientX - r.left) * N / r.width, y = (e.clientY - r.top) * N / r.height, p = last || [x, y];
      const steps = Math.max(1, Math.ceil(Math.hypot(x - p[0], y - p[1]) / (o.brush ? R * 1.3 : 8)));
      if (o.brush && last && Math.hypot(x - p[0], y - p[1]) < R * 1.1) return;
      for (let i = 1; i <= steps; i++) {
        const u = p[0] + (x - p[0]) * i / steps, w = p[1] + (y - p[1]) * i / steps;
        if (o.brush) o.brush(m, u, w, R); else { m.beginPath(); m.arc(u, w, R, 0, 7); m.fill(); }
        for (const d of dots) if (!d[2] && Math.hypot(d[0] - u, d[1] - w) < R * 1.25) d[2] = 1;
      }
      last = [x, y]; paint(); if (++sound % 4 === 0) sfx.step();
      if (!over && dots.filter(d => d[2]).length / dots.length > (o.enough || .72)) { over = true; view.onpointerdown = view.onpointermove = null; done(); }
    };
    view.onpointerdown = e => { last = null; try { view.setPointerCapture(e.pointerId); } catch { /* fine */ } view.dataset.on = 1; dab(e); };
    view.onpointermove = e => view.dataset.on && dab(e);
    view.onpointerup = view.onpointercancel = () => { delete view.dataset.on; last = null; };
  });
  s.help(null);
  if (!o.brush) { m.fillRect(0, 0, N, N); paint(); }      /* fill the last little gaps */
  return host;
}
export const load = src => new Promise((ok, no) => { const i = new Image(); i.onload = () => ok(i); i.onerror = no; i.src = src; });
/** a round tick button */
export const tick = (s, at, w, tap) => s.put('<svg viewBox="0 0 24 24"><path d="m9.500 19-7-7 2.800-2.800 4.200 4.200L18.700 4.200l2.800 2.800z" fill="#fff"/></svg>', { at, w, tap, cls: 'round go', label: 'Done' });
export { node };
