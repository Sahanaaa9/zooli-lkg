/* Just enough physics for wooden blocks: convex shapes that fall, stack, lean and tumble. y points down. */
const GRAVITY = 1300, SLOP = .4;
const cross = (ax, ay, bx, by) => ax * by - ay * bx;

/** pts: corners in clockwise order on screen, around any origin. still: ground that never moves. */
export function body(pts, { x = 0, y = 0, a = 0, still = false, ...rest } = {}) {
  let area = 0, cx = 0, cy = 0, inertia = 0; const n = pts.length;
  pts.forEach(([px, py], i) => { const [qx, qy] = pts[(i + 1) % n], c = cross(px, py, qx, qy); area += c / 2; cx += (px + qx) * c / 6; cy += (py + qy) * c / 6; });
  cx /= area; cy /= area; const v = pts.map(([px, py]) => [px - cx, py - cy]);
  v.forEach(([px, py], i) => { const [qx, qy] = v[(i + 1) % n]; inertia += cross(px, py, qx, qy) * (px * px + px * qx + qx * qx + py * py + py * qy + qy * qy) / 12; });
  const b = { v, x: still ? cx : x, y: still ? cy : y, a, vx: 0, vy: 0, w: 0, still, im: still ? 0 : 1 / area, ii: still ? 0 : 1 / inertia, calm: 0, asleep: false, held: false, centre: [cx, cy], ...rest };
  shape(b); return b;
}
/** works out where the corners and the sides are now */
export function shape(b) {
  const c = Math.cos(b.a), s = Math.sin(b.a), n = b.v.length; b.p = b.v.map(([x, y]) => [b.x + x * c - y * s, b.y + x * s + y * c]);
  b.n = b.p.map(([x, y], i) => { const [u, w] = b.p[(i + 1) % n], dx = u - x, dy = w - y, l = Math.hypot(dx, dy); return [dy / l, -dx / l]; });
  const xs = b.p.map(p => p[0]), ys = b.p.map(p => p[1]); b.box = [Math.min(...xs), Math.min(...ys), Math.max(...xs), Math.max(...ys)];
}
function apart(A, B) {      /* the side of A that B is furthest outside of */
  let best = -1e9, side = 0;
  A.n.forEach(([nx, ny], i) => { const [px, py] = A.p[i]; let d = 1e9; for (const [x, y] of B.p) d = Math.min(d, (x - px) * nx + (y - py) * ny); if (d > best) { best = d; side = i; } });
  return [best, side];
}
/** touching points of two shapes, or null */
export function touch(A, B) {
  if (A.box[2] < B.box[0] || B.box[2] < A.box[0] || A.box[3] < B.box[1] || B.box[3] < A.box[1]) return null;
  const [da, ia] = apart(A, B); if (da > 0) return null; const [db, ib] = apart(B, A); if (db > 0) return null;
  const flip = db > da + .1, R = flip ? B : A, I = flip ? A : B, i = flip ? ib : ia, [nx, ny] = R.n[i], [ax, ay] = R.p[i], [bx, by] = R.p[(i + 1) % R.p.length];
  let j = 0, low = 1e9; I.n.forEach(([x, y], k) => { const d = x * nx + y * ny; if (d < low) { low = d; j = k; } });
  let seg = [I.p[j], I.p[(j + 1) % I.p.length]]; const l = Math.hypot(bx - ax, by - ay), tx = (bx - ax) / l, ty = (by - ay) / l;
  for (const [ox, oy, sx, sy] of [[ax, ay, -tx, -ty], [bx, by, tx, ty]]) {
    const d = seg.map(([x, y]) => (x - ox) * sx + (y - oy) * sy), out = []; if (d[0] <= 0) out.push(seg[0]); if (d[1] <= 0) out.push(seg[1]);
    if (d[0] * d[1] < 0) { const t = d[0] / (d[0] - d[1]); out.push([seg[0][0] + (seg[1][0] - seg[0][0]) * t, seg[0][1] + (seg[1][1] - seg[0][1]) * t]); }
    if (out.length < 2) return null; seg = out;
  }
  const k = flip ? -1 : 1, pts = seg.map(([x, y]) => ({ x, y, d: (x - ax) * nx + (y - ay) * ny })).filter(p => p.d <= 0);
  return pts.length ? { nx: nx * k, ny: ny * k, pts } : null;
}

export class World {
  constructor() { this.all = []; this.left = 0; this.onKnock = null; }
  add(b) { this.all.push(b); return b; }
  remove(b) { this.all = this.all.filter(o => o !== b); this.wake(); }
  wake() { for (const b of this.all) { b.asleep = false; b.calm = 0; } }
  get quiet() { return this.all.every(b => b.still || b.held || b.asleep); }
  run(seconds) { this.left = Math.min(.05, this.left + seconds); while (this.left >= 1 / 240) { this.left -= 1 / 240; this.step(1 / 240); } }
  step(dt) {
    const live = this.all.filter(b => !b.held), hits = [];
    for (const b of live) if (!b.still && !b.asleep) { b.vy += GRAVITY * dt; b.vx *= .9995; b.w *= .998; }
    for (let i = 0; i < live.length; i++) for (let j = i + 1; j < live.length; j++) {
      const A = live[i], B = live[j]; if ((A.still || A.asleep) && (B.still || B.asleep)) continue;
      const m = touch(A, B); if (!m) continue;
      for (const [P, Q] of [[A, B], [B, A]]) if (P.asleep && !Q.still && Math.hypot(Q.vx, Q.vy) > 28) { P.asleep = false; P.calm = 0; }
      const ia = A.asleep ? 0 : A.im, ib = B.asleep ? 0 : B.im, ja = A.asleep ? 0 : A.ii, jb = B.asleep ? 0 : B.ii;
      for (const c of m.pts) {
        const ax = c.x - A.x, ay = c.y - A.y, bx = c.x - B.x, by = c.y - B.y, ra = cross(ax, ay, m.nx, m.ny), rb = cross(bx, by, m.nx, m.ny), ta = cross(ax, ay, -m.ny, m.nx), tb = cross(bx, by, -m.ny, m.nx);
        hits.push({ A, B, nx: m.nx, ny: m.ny, ax, ay, bx, by, ia, ib, ja, jb, mn: 1 / (ia + ib + ja * ra * ra + jb * rb * rb), mt: 1 / (ia + ib + ja * ta * ta + jb * tb * tb), push: Math.min(90, Math.max(0, -c.d - SLOP) * .12 / dt), pn: 0, pt: 0 });
      }
      const speed = -((B.vx - A.vx) * m.nx + (B.vy - A.vy) * m.ny); if (speed > 130) this.onKnock?.(speed);
    }
    for (let k = 0; k < 10; k++) for (const h of hits) {
      const { A, B, nx, ny } = h, vx = () => B.vx - B.w * h.by - A.vx + A.w * h.ay, vy = () => B.vy + B.w * h.bx - A.vy - A.w * h.ax;
      const give = (px, py) => { A.vx -= px * h.ia; A.vy -= py * h.ia; A.w -= cross(h.ax, h.ay, px, py) * h.ja; B.vx += px * h.ib; B.vy += py * h.ib; B.w += cross(h.bx, h.by, px, py) * h.jb; };
      const was = h.pn; h.pn = Math.max(0, was + (h.push - (vx() * nx + vy() * ny)) * h.mn); give(nx * (h.pn - was), ny * (h.pn - was));
      const wt = h.pt, max = h.pn * .75; h.pt = Math.max(-max, Math.min(max, wt - (vx() * -ny + vy() * nx) * h.mt)); give(-ny * (h.pt - wt), nx * (h.pt - wt));
    }
    const resting = new Set(hits.flatMap(h => [h.A, h.B]));
    for (const b of live) if (!b.still && !b.asleep) {
      b.x += b.vx * dt; b.y += b.vy * dt; b.a += b.w * dt; shape(b);
      if (resting.has(b) && Math.hypot(b.vx, b.vy) < 9 && Math.abs(b.w) < .09) { b.calm += dt; if (b.calm > .35) { b.asleep = true; b.vx = b.vy = b.w = 0; } } else b.calm = 0;
    }
  }
  /** the height of the topmost thing at x, looking down */
  top(x, skip) {
    let best = 1e9;
    for (const b of this.all) if (b !== skip && !b.held && x >= b.box[0] && x <= b.box[2]) b.p.forEach(([px, py], i) => { const [qx, qy] = b.p[(i + 1) % b.p.length]; if ((px <= x && qx >= x) || (qx <= x && px >= x)) best = Math.min(best, px === qx ? Math.min(py, qy) : py + (qy - py) * (x - px) / (qx - px)); });
    return best;
  }
}
