/* One canvas for all sparkles, petals, paint drops and confetti. */
let cv, g, bits = [], raf = 0;
export const calm = matchMedia('(prefers-reduced-motion: reduce)').matches;
const MIX = ['#ffc12e', '#ff6b57', '#5cc04a', '#3fa7f5', '#ffffff', '#f064a4'];

export function mountFx(host) {
  cv = document.createElement('canvas'); cv.className = 'fx'; cv.setAttribute('aria-hidden', 'true');
  host.append(cv); g = cv.getContext('2d');
  const fit = () => {
    const d = Math.min(devicePixelRatio || 1, 2);
    cv.width = innerWidth * d; cv.height = innerHeight * d; g.setTransform(d, 0, 0, d, 0, 0);
  };
  fit(); addEventListener('resize', fit);
}
function frame() {
  g.clearRect(0, 0, innerWidth, innerHeight);
  bits = bits.filter(p => p.life > 0 && p.y < innerHeight + 60);
  for (const p of bits) {
    p.x += p.vx; p.y += p.vy; p.vy += p.fall; p.vx *= .985; p.life -= p.fade; p.turn += p.spin;
    g.save(); g.translate(p.x, p.y); g.rotate(p.turn); g.globalAlpha = Math.max(0, Math.min(1, p.life * 2)); g.fillStyle = p.c;
    g.beginPath();
    if (p.k === 'star') for (let i = 0; i < 10; i++) { const r = i % 2 ? p.r * .46 : p.r, a = i * .628; g.lineTo(Math.cos(a) * r, Math.sin(a) * r); }
    else if (p.k === 'dot') g.arc(0, 0, p.r, 0, 7);
    else g.ellipse(0, 0, p.r, p.r * .5, 0, 0, 7);
    g.fill(); g.restore();
  }
  raf = bits.length ? requestAnimationFrame(frame) : 0;
}
function add(p) { bits.push({ vx: 0, vy: 0, r: 7, c: '#fff', life: 1, fade: .018, fall: .2, turn: Math.random() * 6, spin: .12, k: 'star', ...p }); if (!raf) raf = requestAnimationFrame(frame); }

/** o: n, power, colours, kind ('star' | 'dot' | 'petal') */
export function burst(x, y, o = {}) {
  if (calm) return;
  const cs = o.colours || MIX, n = o.n || 24, pow = o.power || 1;
  for (let i = 0; i < n; i++) {
    const a = Math.random() * 6.283, v = (2 + Math.random() * 7) * pow;
    add({ x, y, vx: Math.cos(a) * v, vy: Math.sin(a) * v - 3 * pow, r: 4 + Math.random() * 7, c: cs[i % cs.length], fade: .012 + Math.random() * .014, k: o.kind || 'star' });
  }
}
export function burstAt(el, o) { const r = el.getBoundingClientRect(); burst(r.left + r.width / 2, r.top + r.height / 2, o); }
export function confetti(n = 110) {
  if (calm) return;
  for (let i = 0; i < n; i++) add({ x: Math.random() * innerWidth, y: -20 - Math.random() * innerHeight * .5, vx: (Math.random() - .5) * 2, vy: 2 + Math.random() * 2.5, r: 6 + Math.random() * 7, c: MIX[i % 6], fade: .0035, fall: .015, spin: .08, k: i % 3 ? 'petal' : 'star' });
}
