/* The stage of one activity: puts things on screen, speaks, waits and gives hints.
   Every activity gets its own Stage. When it ends, `alive` turns false and anything still
   waiting simply never continues, so a skipped activity can never disturb the next one. */
import { speak, spokenUpTo, hear, hush, sfx, onTalk } from './audio.js';
import { burstAt, calm } from './fx.js';
import { shown, spoken, LINES, LINES_KN } from './lines.js';
import { wipe } from './board.js';
import { cheer, clap } from './cheers.js';
import { backdrops } from './backdrops.js';

const never = new Promise(() => {});
/* the quiet after a teaching line, in ms: longer after a longer line */
const grasp = text => Math.min(1000, 300 + (text || '').length * 14);
export const node = (tag, cls, html) => {
  const e = document.createElement(tag);
  if (cls) e.className = cls;
  if (html != null) e.innerHTML = html;
  if (tag === 'button') e.type = 'button';
  return e;
};
export const shuffle = a => a.map(v => [Math.random(), v]).sort((p, q) => p[0] - q[0]).map(p => p[1]);
export const picture = name => `<img src="assets/img/${name}.webp" alt="" draggable="false">`;
export const INK = { red: '#f04438', blue: '#2f8fe8', yellow: '#ffc21a', green: '#4fb340', orange: '#ff8a1f', purple: '#9a5bd8', pink: '#f064a4' };
/* the same colours in chalk, bright enough to read on the green board */
const ON_BOARD = { [INK.red]: '#ff8d7f', [INK.blue]: '#8fd2ff', [INK.yellow]: '#ffe46b', [INK.green]: '#a8ee8a', [INK.orange]: '#ffb964', [INK.purple]: '#d6b1ff', [INK.pink]: '#ffa6d0' };
export const onBoard = c => ON_BOARD[c] || c;
/** a big letter or number in coloured chalk */
export const glyph = (t, colour = INK.red) => `<b class="glyph" style="--c:${onBoard(colour)}">${t}</b>`;


const AGAIN = ['again', 'again2', 'again3', 'again4', 'again5', 'again6'], NUDGE = ['nudge1', 'nudge2', 'nudge3'];
/* Takes the next one from a shuffled pile, so nothing is heard twice until all have been heard. The piles last from lesson to lesson. */
const piles = {};
export const deal = list => { const k = list.join(), last = piles[k]?.last; let p = piles[k]?.left; if (!p?.length) { p = shuffle(list); if (p.at(-1) === last && p.length > 1) p.unshift(p.pop()); } const id = p.pop(); piles[k] = { left: p, last: id }; return id; };

const ACTS = {
  jump: [{ transform: 'none' }, { transform: 'translateY(6%) scale(1.08,.9)', offset: .15 }, { transform: 'translateY(-34%) scale(.95,1.07)', offset: .5 }, { transform: 'translateY(3%) scale(1.07,.93)', offset: .82 }, { transform: 'none' }],
  no: [0, -7, 7, -5, 5, 0].map(d => ({ transform: `translateX(${d}%) rotate(${d / 2}deg)` })),
  cheer: [{ transform: 'none' }, { transform: 'scale(1.24) rotate(-7deg)' }, { transform: 'scale(1.24) rotate(7deg)' }, { transform: 'scale(1.1) rotate(-3deg)' }, { transform: 'none' }],
  spin: [{ transform: 'none' }, { transform: 'scale(1.15) rotate(360deg)' }],
  grow: [{ transform: 'none' }, { transform: 'scale(1.3)' }, { transform: 'none' }],
  munch: [{ transform: 'none' }, { transform: 'scale(1.09,.91)' }, { transform: 'none' }, { transform: 'scale(1.09,.91)' }, { transform: 'none' }, { transform: 'scale(1.06,.95)' }, { transform: 'none' }]
};
const ENTER = {
  pop: [{ transform: 'scale(0)', opacity: 0 }, { transform: 'scale(1.16)', opacity: 1, offset: .65 }, { transform: 'none' }],
  left: [{ transform: 'translateX(-75vw)' }, { transform: 'none' }], right: [{ transform: 'translateX(75vw)' }, { transform: 'none' }],
  top: [{ transform: 'translateY(-90vh)' }, { transform: 'none', offset: .7 }, { transform: 'translateY(-9%)', offset: .84 }, { transform: 'none' }],
  bottom: [{ transform: 'translateY(90vh)' }, { transform: 'none' }], fade: [{ opacity: 0 }, { opacity: 1 }]
};

export class Stage {
  constructor(root, lesson, ui) {
    Object.assign(this, { root, lesson, ui, alive: true, tries: 0, praised: 0, miss: 0, wins: 0, sfx });
    this.el = node('div', 'stage'); root.append(this.el);
    this.lastTouch = performance.now(); this.hints = 0;
    this.touch = () => { this.lastTouch = performance.now(); this.hideHand(); };
    addEventListener('pointerdown', this.touch, true); addEventListener('keydown', this.touch, true);
    this.offTalk = onTalk(() => { this.lastTouch = performance.now(); });
    this.timer = setInterval(() => this.nudge(), 500);
  }
  end() {
    this.alive = false; clearInterval(this.timer);
    this.ui.host.classList.remove('outdoors'); if (this.behind) { const p = this.behind; p.classList.add('gone'); setTimeout(() => p.remove(), 500); } hush(); this.offTalk(); this.hideHand();
    removeEventListener('pointerdown', this.touch, true); removeEventListener('keydown', this.touch, true);
  }

  /* ── time and voice ── */
  wait(ms) { return new Promise(r => setTimeout(r, ms)).then(() => this.alive ? 0 : never); }
  /** Speaks a line. After a teaching line there is a quiet moment to take it in; cheers and numbers carry straight on. */
  say(id) { if (!this.alive) return never; if (id === 'again') id = deal(AGAIN); const line = this.lesson.lines[id];
    return speak(id, shown(line), this.lesson.packs).then(async v => { if (v && !(id in LINES) && !(id in LINES_KN)) await this.wait(grasp(spoken(line))); return this.alive ? v : never; }); }
  /** waits until the voice has come this far (0 to 1) in the line it is speaking */
  upTo(share) { return spokenUpTo(share).then(() => this.alive ? 0 : never); }
  /** plays a real recording, assets/sound/animals/<name>.mp3 */
  hear(name) { if (!this.alive) return never; return hear(name).then(v => this.alive ? v : never); }
  /** What the speaker button and the hints play. An activity about sounds sets `replay` to play its sound instead. */
  repeat() { return this.replay ? this.replay() : this.say(this.asked); }
  /** An instruction: spoken, shown as a few words, and repeated by the speaker button. */
  ask(id) { if (!this.alive) return never; this.asked = id; this.replay = null; this.ui.caption(shown(this.lesson.lines[id])); return this.say(id); }
  /** after a miss the praise is for not giving up */
  praise() {
    const p = this.tries > this.praised && this.lesson.lines.try1 ? ['try1', 'try2', 'try3'] : this.lesson.praise; this.praised = this.tries;
    return this.say(deal(p));
  }
  /** Says a counted number. Quick little fingers do not cut a number short: the next one waits for its turn. */
  count(n) { return this.counting = (this.counting || Promise.resolve()).then(() => this.say('n' + n)).then(async v => { await this.wait(200); return v; }); }

  /* ── things on the stage ── */
  /** what: picture name or html. o: at [x, y, portraitX, portraitY] in %, w (size in stage units), h,
      tap (function), label, cls, from (entrance), delay, idle ('bob' | 'sway' | 'float'), z */
  put(what, o = {}) {
    const e = node(o.tap || o.button ? 'button' : 'div', 'it ' + (o.cls || ''));
    const inner = node('span', 'in ' + (o.idle ? 'i-' + o.idle : ''), what[0] === '<' ? what : picture(what));
    if (o.idle) inner.style.animationDelay = -Math.random() * 3 + 's';
    const wrap = node('span', 'act'); wrap.append(inner); e.append(wrap);
    e.style.setProperty('--w', o.w || 20); if (o.h) e.style.setProperty('--h', o.h);
    if (o.z) e.style.zIndex = o.z;
    if (o.label) e.setAttribute('aria-label', o.label); else if (e.tagName === 'DIV') e.setAttribute('aria-hidden', 'true');
    this.place(e, o.at || [50, 50]);
    if (o.tap) e.addEventListener('click', () => this.alive && o.tap(e));
    this.el.append(e);
    if (o.from !== 'none' && !calm) wrap.animate(ENTER[o.from || 'pop'], { duration: o.ms || (o.from && !['pop', 'fade'].includes(o.from) ? 900 : 480), delay: o.delay || 0, easing: 'cubic-bezier(.25,.8,.35,1)', fill: 'backwards' });
    return e;
  }
  place(e, [x, y, px = x, py = y]) { for (const [k, v] of Object.entries({ x, y, px, py })) e.style.setProperty('--' + k, v); }
  /** glide to a new place */
  async glide(e, at, ms = 700) { e.style.transition = `left ${ms}ms cubic-bezier(.4,.1,.3,1), top ${ms}ms cubic-bezier(.4,.1,.3,1), transform ${ms}ms`; this.place(e, at); await this.wait(calm ? 60 : ms); e.style.transition = ''; }
  /** glide on top of another thing. dx, dy shift it by a share of that thing's size */
  async glideTo(e, to, ms = 500, dx = 0, dy = 0) { this.place(e, this.where(to, dx, dy)); e.style.transition = `left ${ms}ms, top ${ms}ms, transform ${ms}ms`; await this.wait(calm ? 60 : ms); e.style.transition = ''; }
  where(to, dx = 0, dy = 0) {
    const s = getComputedStyle(to), n = k => parseFloat(s.getPropertyValue(k)), r = to.getBoundingClientRect(), b = this.el.getBoundingClientRect();
    const mx = dx * r.width / b.width * 100, my = dy * r.height / b.height * 100;
    return [n('--x') + mx, n('--y') + my, n('--px') + mx, n('--py') + my];
  }
  act(e, name, ms = 600) { if (!calm && e.isConnected) (e.querySelector('.act') || e).animate(ACTS[name], { duration: ms, easing: 'ease-in-out' }); return e; }
  leave(e, ms = 380) { e.classList.add('gone'); e.style.pointerEvents = 'none'; setTimeout(() => e.remove(), ms); }
  sparkle(e, o) { burstAt(e, o); }
  /** a small number tag on a thing that has been counted */
  tag(e, text) { e.querySelector('.tag')?.remove(); e.append(node('i', 'tag', text)); }
/** the duster cleans the board */
  /** a colourful place over the board, until this activity ends */
  backdrop(name) { this.behind = node('div', 'backdrop', backdrops[name]); this.ui.board.append(this.behind); this.ui.host.classList.add('outdoors'); }
  clear() { if (!this.lesson.soft) return wipe(this); [...this.el.children].forEach(e => this.leave(e, 500)); return this.wait(450); }      /* a landscape fades; the board is wiped */

  /* ── answers ── */
  /** a ring of stars around the thing that was done well, and a smaller one for one of several right moves */
  cheer(e) { if (this.alive) cheer(this.root, e); }
  clap(e) { if (this.alive) clap(this.root, e); }
  /** right: chime, sparkles, a cheer, and the thing itself is happy */
  right(e, quiet) { sfx.good(); this.cheer(e); if (e) { burstAt(e); this.act(e, 'cheer', 700); } this.hints = 0; return quiet || (this.tries === this.praised && this.wins++ % 2) ? this.wait(quiet ? 0 : 500) : this.praise(); }
  /** not yet: a soft sound and a little shake, never a red cross */
  wrong(e) { this.tries++; sfx.soft(); if (e) this.act(e, 'no', 420); }

  /* ── help when nothing happens for a while ── */
  /** fn returns the thing to tap, or [thing, where to drag it] */
  help(fn) { this.helper = fn; this.lastTouch = performance.now(); this.hints = 0; }
  nudge() {
    if (!this.alive || !this.helper || performance.now() - this.lastTouch < 6500 + this.hints * 2500) return;
    const h = this.helper(); if (!h) return;
    this.hints++; const [a, b] = [].concat(h);
    if (!a || !a.isConnected) return;
    this.showHand(a, b);
    if (this.hints % 3 === 2 && this.asked) (this.hints % 6 === 5 && this.lesson.lines.nudge1 ? this.say(deal(NUDGE)) : Promise.resolve(true)).then(v => v && this.repeat());      /* now and then a kind word comes first */
    this.lastTouch = performance.now();
  }
  showHand(a, b) {
    this.hideHand();
    const mid = e => { const r = e.getBoundingClientRect(); return [r.left + r.width / 2, r.top + r.height / 2]; }, [x, y] = mid(a), h = this.hand = node('div', 'hand', HAND);
    const b0 = this.root.getBoundingClientRect(); h.style.left = x - b0.left + 'px'; h.style.top = y - b0.top + 'px'; this.root.append(h);
    if (b) { const [u, v] = mid(b); h.animate([{ transform: 'translate(0,0) scale(1.2)', opacity: 0 }, { transform: 'translate(0,0) scale(1)', opacity: 1, offset: .2 }, { transform: `translate(${u - x}px,${v - y}px)`, opacity: 1, offset: .8 }, { transform: `translate(${u - x}px,${v - y}px) scale(1.2)`, opacity: 0 }], { duration: 2000, easing: 'ease-in-out' }).onfinish = () => h.remove(); }
    else h.animate([{ transform: 'scale(1.4)', opacity: 0 }, { transform: 'scale(1)', opacity: 1, offset: .25 }, { transform: 'scale(.82)', offset: .4 }, { transform: 'scale(1)', offset: .55 }, { transform: 'scale(.82)', offset: .7 }, { transform: 'scale(1)', opacity: 1, offset: .85 }, { transform: 'scale(1.3)', opacity: 0 }], { duration: 2000 }).onfinish = () => h.remove();
  }
  hideHand() { this.hand?.remove(); this.hand = null; }
}
const HAND = '<svg viewBox="0 0 64 72"><path d="M24 40V11a6 6 0 0 1 12 0v19l1-3a5 5 0 0 1 9.500 2l.5 2a5 5 0 0 1 9 3v14c0 13-8 21-19 21-9 0-14-4-18-11L9 45c-3-6 4-10 8-6z" fill="#fff" stroke="#6b4a2c" stroke-width="3.500" stroke-linejoin="round"/></svg>';
