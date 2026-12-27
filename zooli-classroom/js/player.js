/* Runs one lesson from its opening to its ending: scenery, activities, progress dots, voice buttons, celebration. */
import { Stage, node, shuffle } from './stage.js';
import { wake, hush, sfx, setMusic, loadPack } from './audio.js';
import { mountFx, confetti, burstAt, calm } from './fx.js';
import { read, write, settings } from './progress.js';
import { grownUps } from './grownups.js';

const ICON = {
  hear: '<svg viewBox="0 0 24 24"><path d="M3 9v6h4l6 5V4L7 9zm12.500-1.500v9a5 5 0 0 0 0-9zm0-4.500v2.500a7 7 0 0 1 0 13V21a9.500 9.500 0 0 0 0-18z"/></svg>',
  music: '<svg viewBox="0 0 24 24"><path d="M9 4v10.300A4 4 0 1 0 11.500 18V8.500l7-1.700v5.500a4 4 0 1 0 2.500 3.700V1.500z"/><path class="slash" d="M3 3l18 18" stroke-width="3" stroke-linecap="round"/></svg>',
  again: '<svg viewBox="0 0 24 24"><path d="M12 4a8 8 0 1 1-7.700 5.800l2.900.8A5 5 0 1 0 12 7v3.500L6 5.800 12 1z"/></svg>',
  next: '<svg viewBox="0 0 24 24"><path d="M8.500 3 18 12l-9.500 9L6 18.400 12.800 12 6 5.600z"/></svg>'
};

export class Player {
  /** opts: onProgress(p), onComplete(p), nextLesson (id or null), openLesson(id) */
  constructor(host, lesson, opts = {}) {
    Object.assign(this, { host, lesson, opts, at: 0, open: true });
    host.innerHTML = ''; host.className = `lesson ${lesson.id}`; host.lang = lesson.lang || 'en';
    this.sky = node('div', 'sky'); this.sky.style.backgroundImage = `url(assets/bg/${lesson.bg.src}.jpg)`; this.sky.style.backgroundPosition = lesson.bg.at || '50% 40%';
    this.dots = node('div', 'dots'); this.dots.setAttribute('role', 'progressbar'); this.dots.setAttribute('aria-label', 'Lesson progress');
    this.cap = node('p', 'cap'); this.cap.setAttribute('aria-live', 'polite');
    this.hear = this.button('hear', 'Hear it again', () => { sfx.tap(); this.stage?.asked && this.stage.say(this.stage.asked); });
    this.tune = this.button('music', 'Music', () => { settings.music = !settings.music; setMusic(settings.music); this.tune.classList.toggle('off', !settings.music); });
    this.tune.classList.toggle('off', !settings.music); this.hear.hidden = true;
    this.play = node('div', 'play');
    host.append(this.sky, this.play, this.cap, this.dots, this.hear, this.tune); mountFx(host);
    this.dots.append(...lesson.steps.map(() => node('i')));
    grownUps(this);
    const first = () => { wake(); setMusic(settings.music); };
    host.onpointerdown = first; host.onkeydown = first;
    for (const p of lesson.packs) loadPack(p);
  }
  button(icon, label, tap) { const b = node('button', 'ui ' + icon, ICON[icon]); b.setAttribute('aria-label', label); b.onclick = tap; return b; }
  caption(t) { this.cap.textContent = t || ''; this.cap.classList.toggle('on', !!t); this.hear.hidden = !t; }
  showDots() {
    const n = this.lesson.steps.length;
    [...this.dots.children].forEach((d, i) => d.className = i < this.at ? 'done' : i === this.at ? 'now' : '');
    this.dots.setAttribute('aria-valuemax', n); this.dots.setAttribute('aria-valuenow', this.at);
  }
  /* the scenery drifts a little with every activity, like walking on through the same place */
  drift() { if (!calm) this.sky.style.transform = `scale(1.12) translate(${[0, -3, 3, -4, 2, -2, 4][this.at % 7]}%, ${[0, 1.5, -1.5, 0, 2, -2, 0][this.at % 7]}%)`; }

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
      this.stage?.end(); this.stage?.el.remove(); this.caption(''); this.showDots(); this.drift();
      const s = this.stage = new Stage(this.play, this.lesson, this);
      /* when a lesson reopens in the middle, one tap wakes the sound first */
      if (this.at > 0 && !this.woken) await this.carryOn(s);
      this.woken = true;
      await this.lesson.steps[this.at](s);
      if (me !== this.runId) return;
      s.help(null);
      const p = read(this.lesson.id);
      this.at++;
      write(this.lesson.id, { step: this.at, steps: this.lesson.steps.length, tries: p.tries + s.tries });
      this.opts.onProgress?.(read(this.lesson.id));
      this.star(this.at - 1); this.caption('');
      await s.clear();
    }
    if (this.open && me === this.runId) this.finish();
  }
  carryOn(s) {
    return new Promise(go => {
      const b = s.put(ICON.next, { at: [50, 55], w: 30, cls: 'round go beat', label: 'Play', tap: async () => { b.onclick = null; sfx.pop(); s.sparkle(b); s.leave(b); await s.wait(350); go(); } });
      s.help(() => b);
    });
  }
  /* a star flies up into the dot of the finished activity */
  star(i) {
    const d = this.dots.children[i]; this.showDots(); if (!d) return;
    d.classList.add('new'); sfx.magic(); burstAt(d, { n: 14, power: .6 });
  }
  async finish() {
    this.stage?.end(); this.stage?.el.remove(); this.drift();
    const p = read(this.lesson.id);
    const saved = write(this.lesson.id, { step: this.lesson.steps.length, done: true, times: p.times + 1 });
    this.opts.onComplete?.(saved);
    const s = this.stage = new Stage(this.play, this.lesson, this), L = this.lesson;
    sfx.win(); confetti(); setTimeout(() => s.alive && confetti(70), 1500);
    /* everything from the lesson comes back for a party; each one hops and sings when tapped */
    const spots = [[9, 66, 14, 62], [22, 78, 32, 71], [78, 78, 50, 61], [91, 66, 68, 71], [20, 46, 86, 61], [80, 46, 14, 79], [34, 60, 86, 79], [66, 60, 50, 78]];
    shuffle(L.party).slice(0, 8).forEach((x, i) => {
      const e = s.put(x, { at: spots[i], w: 19, delay: 300 + i * 130, idle: 'bob', label: 'Dance', tap: () => { sfx.count(i); s.act(e, i % 2 ? 'spin' : 'jump', 800); s.sparkle(e, { n: 12 }); } });
    });
    const star = s.put('star', { at: [50, 45, 50, 37], w: 42, idle: 'sway', label: 'Star', tap: () => { sfx.win(); confetti(50); s.act(star, 'spin', 900); } });
    s.asked = L.lang === 'kn' ? 'K_yay1' : 'fin'; await s.ask(s.asked); await s.wait(300);
    const next = this.opts.nextLesson, go = (icon, label, at, f) => s.put(ICON[icon], { at, w: 17, cls: 'round ' + (icon === 'next' ? 'go beat' : 'blue'), label, tap: () => { sfx.tap(); f(); } });
    go('again', 'Play this lesson again', next ? [41, 86, 36, 91] : [50, 86, 50, 91], () => { this.woken = true; this.start(true); });
    if (next) go('next', 'Next lesson', [59, 86, 64, 91], () => this.opts.openLesson(next));
  }
  close() { this.open = false; this.runId = null; this.stage?.end(); hush(); this.host.innerHTML = ''; }
}
