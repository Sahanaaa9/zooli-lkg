/* What the five ways of learning share: painted places, speech bubbles, a tap to wait for.
   Each way is a reusable engine in this folder (trip, move, mystery, story, role). A lesson in js/lessons gives it a topic: pictures, words and tasks. */
import { shuffle, node } from '../stage.js';
import { calm } from '../fx.js';

export { shuffle, node, calm };
export const upright = () => innerHeight > innerWidth;
/** a painted place that fills the whole stage. at: what to keep in sight on a tall screen, e.g. '30% 50%' */
export function scene(s, name, { at = '50% 60%', cls = '', z = 0 } = {}) {
  s.ui.host.classList.add('outdoors'); s.el.classList.add('world');
  return s.put(`<img src="assets/scene/${name}.webp" alt="" draggable="false" style="object-position:${at}">`, { cls: 'whole place ' + cls, z, from: 'none' });
}
/** Waits for one tap on a thing, with the hint hand on it. */
export const tapped = (s, e) => { s.help(() => e); return new Promise(go => { e.onclick = () => { e.onclick = null; s.help(null); s.ui.caption(''); s.sfx.tap(); go(); }; }); };
/** A speech bubble with pictures in it. pics: [[picture, how many], …]. side: where its little tail points */
export function bubble(s, at, pics, { side = 'left', w = 44, h = 22 } = {}) {
  return s.put(`<span class="says ${side}">${pics.map(([p, n]) => (n > 1 || pics.length > 1 || n === 1 ? `<b>${n}</b>` : '') + `<img src="assets/img/${p}.webp" alt="" draggable="false">`).join('')}</span>`, { at, w, h, z: 9 });
}
/** a big round button with a drawn sign */
export const SIGN = {
  left: '<svg viewBox="0 0 24 24"><path d="M13.500 3 4 12l9.500 9v-5.500H20v-7h-6.500z" fill="#fff"/></svg>', right: '<svg viewBox="0 0 24 24"><path d="M10.500 3 20 12l-9.500 9v-5.500H4v-7h6.500z" fill="#fff"/></svg>',
  up: '<svg viewBox="0 0 24 24"><path d="M3 13.500 12 4l9 9.500h-5.500V20h-7v-6.500z" fill="#fff"/></svg>', down: '<svg viewBox="0 0 24 24"><path d="M3 10.500 12 20l9-9.500h-5.500V4h-7v6.500z" fill="#fff"/></svg>',
  ear: '<svg viewBox="0 0 24 24"><path d="M3 9v6h4l6 5V4L7 9zm12.500-1.500v9a5 5 0 0 0 0-9zm0-4.500v2.500a7 7 0 0 1 0 13V21a9.500 9.500 0 0 0 0-18z" fill="#fff"/></svg>',
  again: '<svg viewBox="0 0 24 24"><path d="M12 4a8 8 0 1 1-7.700 5.800l2.900.8A5 5 0 1 0 12 7v3.500L6 5.800 12 1z" fill="#fff"/></svg>'
};
export const round = (s, sign, o) => s.put(SIGN[sign], { w: 17, z: 12, button: true, ...o, cls: 'round ' + (o.cls || 'blue') });
/** A thing that follows the finger anywhere on the stage. moved([x, y] in stage %) is called on the way. Tapping one of the `spots` sends it there by itself. */
export function roam(s, e, moved, spots = []) {
  let held = false; e.classList.add('drag'); const box = () => s.el.getBoundingClientRect(), put = (x, y) => { x = Math.max(2, Math.min(98, x)); y = Math.max(8, Math.min(94, y)); s.place(e, [x, y, x, y]); moved([x, y]); };
  let off = [0, 0]; e.onpointerdown = ev => { held = true; const r = e.getBoundingClientRect(); off = [r.left + r.width / 2 - ev.clientX, r.top + r.height / 2 - ev.clientY]; try { e.setPointerCapture(ev.pointerId); } catch { /* old browsers */ } e.classList.add('held'); s.sfx.tap(); };
  e.onpointermove = ev => { if (!held) return; const b = box(); put((ev.clientX + off[0] - b.left) / b.width * 100, (ev.clientY + off[1] - b.top) / b.height * 100); };
  e.onpointerup = e.onpointercancel = () => { held = false; e.classList.remove('held'); };
  for (const t of spots) t.addEventListener('click', async () => { if (held) return; const b = box(), r = t.getBoundingClientRect(), x = (r.left + r.width / 2 - b.left) / b.width * 100, y = (r.top + r.height / 2 - b.top) / b.height * 100; await s.glide(e, [x, y, x, y], 600); moved([x, y]); });
}
export const middle = (s, e) => { const b = s.el.getBoundingClientRect(), r = e.getBoundingClientRect(); return [(r.left + r.width / 2 - b.left) / b.width * 100, (r.top + r.height / 2 - b.top) / b.height * 100]; };
/** how far apart two things are, as a share of the first one's width */
export const gap = (a, b) => { const p = a.getBoundingClientRect(), q = b.getBoundingClientRect(); return Math.hypot(p.left + p.width / 2 - q.left - q.width / 2, p.top + p.height / 2 - q.top - q.height / 2) / p.width; };
