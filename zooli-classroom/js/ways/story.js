/* Stories the child takes part in. Every activity is one page of a picture book; the child makes things happen on it.
   Pieces: page (wraps an activity in a book page), gather (guide someone around to collect things), and book, where a page keeps a choice for the later pages. haul, roam and mark come from common.js. */
import { scene, roam, gap, upright, calm } from './common.js';
import { sfx } from '../audio.js';

export const book = {};      /* what the child chose, for the later pages */
/** o.place: a painted place, or o.draw: drawn scenery. act(s) is what happens on the page */
export const page = (o, act) => async s => {
  if (o.draw) { s.ui.host.classList.add('outdoors'); s.el.classList.add('world'); s.put(o.draw, { cls: 'whole place', from: 'none' }); } else scene(s, o.place, { at: o.at });
  s.put('<i class="paper"></i>', { cls: 'whole', z: 11, from: 'none' });
  await act(s); s.ui.caption(''); if (o.last) return;
  await s.wait(700); sfx.flip(); sfx.whoosh();      /* the page turns by itself */
  const leaf = document.createElement('i'); leaf.className = 'leaf3'; s.el.append(leaf); await s.wait(calm ? 60 : 620);
};
/** The hero follows the finger and collects things. each(n, thing) after every one */
export async function gather(s, hero, things, each) {
  let n = 0, busy = false, done; const all = new Promise(r => done = r), list = things.map(e => ({ e }));
  const check = async () => { if (busy) return; const t = list.find(k => !k.on && gap(hero, k.e) < .52); if (!t) return; busy = true; t.on = true; n++; s.leave(t.e); sfx.count(n - 1); s.sparkle(hero, { n: 10, kind: 'dot', colours: ['#8fd8ff', '#fff'] }); await each(n, t.e); busy = false; if (n === list.length) done(); else check(); };      /* it may have come to rest on the next one meanwhile */
  roam(s, hero, check, things);
  s.help(() => { const t = list.find(k => !k.on); return t && [hero, t.e]; }); await all; s.help(null);
}
export { upright };
