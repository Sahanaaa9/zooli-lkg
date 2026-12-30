/* Runs one lesson from its opening to its ending: the classroom blackboard, activities, progress dots, voice buttons, celebration. */
import { Stage, node, deal } from './stage.js';
import { wake, hush, sfx, loadPack } from './audio.js';
import { mountFx, confetti, burstAt, calm } from './fx.js';
import { read, write, settings } from './progress.js';
import { playButton } from './art.js';
import { grownUps } from './grownups.js';
import { toggles } from './toggles.js';

const ICON = {
  hear: '<svg viewBox="0 0 24 24"><path d="M3 9v6h4l6 5V4L7 9zm12.500-1.500v9a5 5 0 0 0 0-9zm0-4.500v2.500a7 7 0 0 1 0 13V21a9.500 9.500 0 0 0 0-18z"/></svg>',
  house: '<svg viewBox="0 0 24 24"><path d="M12 2.500 1.500 12H5v9h5.500v-6h3v6H19v-9h3.500z"/></svg>',
  again: '<svg viewBox="0 0 24 24"><path d="M12 4a8 8 0 1 1-7.700 5.800l2.900.8A5 5 0 1 0 12 7v3.500L6 5.800 12 1z"/></svg>'
};

export class Player {
  /** opts: all (every lesson, for the stickers), onProgress(p), onComplete(p), nextLesson (id or null), openLesson(id) */
  constructor(host, lesson, opts = {}) {
    Object.assign(this, { host, lesson, opts, at: 0, open: true });
    host.innerHTML = ''; host.className = `lesson ${lesson.id}${lesson.way ? ` way way-${lesson.way}` : ''}`; host.lang = lesson.lang || 'en';
    this.board = node('div', 'board', lesson.scene || '');
    /* the wooden frame and the wall lie over the board, so nothing drawn can spill out of it */
    this.frame = node('div', 'frame', '<div class="ledge"><i></i><i></i><i></i><i></i><b></b></div>');
    this.dots = node('div', 'dots'); this.dots.setAttribute('role', 'progressbar'); this.dots.setAttribute('aria-label', 'Lesson progress');
    this.cap = node('p', 'cap'); this.cap.setAttribute('aria-live', 'polite');
    this.hear = this.button('hear', 'Hear it again', () => { sfx.tap(); this.stage?.asked && this.stage.repeat(); });
    const [voice, tune] = toggles(() => this.showHear()); this.hear.hidden = true;
    this.play = node('div', 'play');
    host.append(this.board, this.play, this.frame, this.cap, this.dots, this.hear, voice, tune); mountFx(host);
    if (opts.home) { const h = this.button('house', 'All the ways to learn', () => { wake(); sfx.tap(); opts.home(); }); host.append(h); }
    this.dots.append(...lesson.steps.map(() => node('i')));
    grownUps(this);
    const first = () => wake();
    host.onpointerdown = first; host.onkeydown = first;
    for (const p of lesson.packs) loadPack(p);
  }
  button(icon, label, tap) { const b = node('button', 'ui ' + icon, ICON[icon]); b.setAttribute('aria-label', label); b.onclick = tap; return b; }
  caption(t) { this.cap.textContent = t || ''; this.cap.classList.toggle('on', !!t); this.showHear(); }
  showHear() { this.hear.hidden = !this.cap.textContent || !settings.voice; }
  showDots() {
    const n = this.lesson.steps.length;
    [...this.dots.children].forEach((d, i) => d.className = i < this.at ? 'done' : i === this.at ? 'now' : '');
    this.dots.setAttribute('aria-valuemax', n); this.dots.setAttribute('aria-valuenow', this.at);
  }

  /** Opens the lesson. An unfinished lesson carries on where the child stopped. */
  start(fresh) {
    const p = read(this.lesson.id), n = this.lesson.steps.length;
    this.at = fresh || p.step >= n ? 0 : p.step;
    if (this.at === 0) write(this.lesson.id, { step: 0, steps: n, tries: 0 });
    this.run();
  }
  jump(i) { this.at = i; this.run(); }
  async run() {
    const me = this.runId = {};
    while (this.open && me === this.runId && this.at < this.lesson.steps.length) {
      this.stage?.end(); this.stage?.el.remove(); this.caption(''); this.showDots();
      const s = this.stage = new Stage(this.play, this.lesson, this);
      /* the page opens on the play button; that tap also wakes the sound */
      if (!this.woken) await this.playFirst(s);
      this.woken = true;
      const done = this.lesson.steps[this.at](s);
      if (this.at === 0 && s.asked === 'open' && this.lesson.lines.open) s.say('open');      // the hello
      await done;
      if (me !== this.runId) return;
      s.help(null);
      const p = read(this.lesson.id);
      this.at++;
      write(this.lesson.id, { step: this.at, steps: this.lesson.steps.length, tries: p.tries + s.tries });
      this.opts.onProgress?.(read(this.lesson.id));
      this.star(this.at - 1); this.caption('');
      if (this.lesson.lines.next1 && this.at % 2 && this.at < this.lesson.steps.length) await s.say(deal(['next1', 'next2', 'next3', 'next4']));      /* not every time */
      if (me !== this.runId) return;
      await s.clear();
    }
    if (this.open && me === this.runId) this.finish();
  }
  playFirst(s) {
    return new Promise(go => {
      const b = s.put(playButton(), { at: [50, 53], w: 44, cls: 'playbtn beat', label: 'Play', tap: async () => { b.onclick = null; sfx.pop(); s.sparkle(b); s.leave(b); await s.wait(350); go(); } });
      s.help(() => b);
    });
  }
  /* a star flies up into the dot of the finished activity */
  star(i) {
    const d = this.dots.children[i]; this.showDots(); if (!d) return;
    d.classList.add('new'); sfx.magic(); burstAt(d, { n: 14, power: .6 });
  }
  async finish() {
    this.stage?.end(); this.stage?.el.remove();
    const p = read(this.lesson.id);
    const saved = write(this.lesson.id, { step: this.lesson.steps.length, done: true, times: p.times + 1 });
    this.opts.onComplete?.(saved);
    const s = this.stage = new Stage(this.play, this.lesson, this), L = this.lesson;
    sfx.win(); confetti(); setTimeout(() => s.alive && confetti(70), 1500);
    /* a place for the sticker of each lesson of this group (the first six, or the seven after them). The ones still to win are a chalk question mark */
    const every = Object.values(this.opts.all || { [L.id]: L }), all = every.filter(l => l.group === L.group);
    const spots = all.length > 6 ? [[9, 36, 14, 60], [22, 57, 38, 60], [9, 79, 62, 60], [91, 36, 86, 60], [78, 57, 26, 75], [91, 79, 50, 75], [27, 28, 74, 75]] : all.length < 4 ? [[13, 42, 20, 64], [13, 76, 50, 66], [87, 59, 80, 64]] : all.length < 5 ? [[14, 44, 20, 62], [14, 76, 20, 78], [86, 44, 80, 62], [86, 76, 80, 78]] : [[10, 42, 20, 60], [25, 60, 50, 60], [10, 77, 80, 60], [90, 42, 20, 75], [75, 60, 50, 75], [90, 77, 80, 75]];
    const places = all.slice(0, 7).map((l, i) => {
      const won = read(l.id).done && (l !== L || p.done), e = s.put(won ? l.sticker : '<b class="glyph pale" style="--c:#fffdf2">?</b>', { at: spots[i], w: 19, delay: 300 + i * 110, idle: won ? 'bob' : '', cls: won ? '' : 'slot', label: won ? 'Sticker' : 'A surprise', tap: () => { won ? sfx.count(i) : sfx.boing(); s.act(e, won ? 'jump' : 'no', 700); won && s.sparkle(e, { n: 12 }); } });
      return e;
    });
    const star = s.put('star', { at: [50, 45, 50, 37], w: 42, idle: 'sway', label: 'Star', tap: () => { sfx.win(); confetti(50); s.act(star, 'spin', 900); } });
    const kn = L.lang === 'kn'; s.asked = kn ? 'K_yay1' : 'fin'; await s.ask(s.asked); await s.wait(200);
    const mine = places[all.indexOf(L)];
    if (mine && !p.done) {                                   /* the first time a lesson is finished there is a sticker to unwrap */
      s.leave(star); const box = s.put('gift', { at: [50, 48, 50, 38], w: 40, z: 8, cls: 'beat', button: true, label: 'Surprise' }); s.help(() => box);
      if (kn) this.caption('ಮುಟ್ಟು!'); else s.ask('gift');
      await new Promise(go => box.onclick = () => { box.onclick = null; go(); }); s.help(null); this.caption('');
      sfx.pop(); s.act(box, 'jump', 700); await s.wait(420); sfx.win(); confetti(80); s.sparkle(box, { n: 60, power: 1.6 }); s.leave(box);
      const e = s.put(L.sticker, { at: [50, 48, 50, 38], w: 44, z: 9, idle: 'bob', label: 'Sticker', tap: () => { s.act(e, 'jump'); sfx.boing(); s.sparkle(e, { n: 12 }); } }); await s.say(kn ? 'K_yes2' : 'got'); await s.wait(300);
      s.leave(mine); e.style.setProperty('--w', 22); await s.glide(e, spots[all.indexOf(L)], 800); sfx.magic(); s.sparkle(e);
      s.put('star', { at: [50, 45, 50, 37], w: 36, idle: 'sway' });
    }
    const next = this.opts.nextLesson, go = (icon, label, at, f) => s.put(icon === 'next' ? playButton() : ICON[icon], { at, w: icon === 'next' ? 20 : 17, cls: icon === 'next' ? 'playbtn beat' : 'round blue', label, tap: () => { sfx.tap(); f(); } });
    go('again', 'Play this lesson again', next ? [41, 86, 36, 91] : [50, 86, 50, 91], () => { this.woken = true; this.start(true); });
    if (next) go('next', 'Next lesson', [59, 85, 64, 91], () => this.opts.openLesson(next));
  }
  close() { this.open = false; this.runId = null; this.stage?.end(); hush(); this.host.innerHTML = ''; }
}
