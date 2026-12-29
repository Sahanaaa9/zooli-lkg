/* Stories the child takes part in. Every activity is one page of a picture book; the child makes things happen on it, and turns the page.
   Pieces: page (wraps an activity in a book page), gather (guide someone around to collect things), pick (a choice the story remembers), makes (tap to make it happen). */
import { scene, roam, gap, upright, tapped, calm, SIGN } from './common.js';
import { sfx } from '../audio.js';

export const book = {};      /* what the child chose, for the later pages */
/** o.place: a painted place, or o.draw: drawn scenery. act(s) is what happens on the page */
export const page = (o, act) => async s => {
  if (o.draw) { s.ui.host.classList.add('outdoors'); s.el.classList.add('world'); s.put(o.draw, { cls: 'whole place', from: 'none' }); } else scene(s, o.place, { at: o.at });
  s.put('<i class="paper"></i>', { cls: 'whole', z: 11, from: 'none' });
  await act(s); s.ui.caption(''); if (o.last) return;
  const t = s.put(SIGN.right, { at: [92, 85, 84, 91], w: 20, z: 14, cls: 'round blue beat', button: true, label: 'Turn the page' }); s.ask('page'); await tapped(s, t); s.leave(t); sfx.flip(); sfx.whoosh();
  const leaf = document.createElement('i'); leaf.className = 'leaf3'; s.el.append(leaf); await s.wait(calm ? 60 : 620);
};
/** The hero follows the finger and collects things. each(n, thing) after every one */
export async function gather(s, hero, things, each) {
  let n = 0, busy = false, done; const all = new Promise(r => done = r), list = things.map(e => ({ e }));
  const check = async () => { if (busy) return; const t = list.find(k => !k.on && gap(hero, k.e) < .52); if (!t) return; busy = true; t.on = true; n++; s.leave(t.e); sfx.count(n - 1); s.sparkle(hero, { n: 10, kind: 'dot', colours: ['#8fd8ff', '#fff'] }); await each(n, t.e); busy = false; if (n === list.length) done(); else check(); };      /* it may have come to rest on the next one meanwhile */
  roam(s, hero, check, things);
  s.help(() => { const t = list.find(k => !k.on); return t && [hero, t.e]; }); await all; s.help(null);
}
/** Two or more things to choose between; every choice is right. options: [{ el, id }] */
export async function pick(s, key, options) {
  s.help(() => options[0].el); const o = await new Promise(go => options.forEach(k => k.el.onclick = () => go(k))); s.help(null); s.ui.caption(''); options.forEach(k => { k.el.onclick = null; if (k !== o) k.el.classList.add('dim'); }); book[key] = o.id; sfx.good(); s.act(o.el, 'cheer', 700); s.sparkle(o.el); return o;
}
/** Tap something n times; each tap makes the next bit happen. One tap at a time */
export function makes(s, e, n, each) {
  let k = 0, busy = false; s.help(() => !busy && e); return new Promise(go => e.onclick = async () => { if (busy || k >= n) return; busy = true; k++; await each(k); busy = false; if (k === n) { e.onclick = null; s.help(null); go(); } });
}
export { upright };
