/* Entry point. The class, subject and chapter are already chosen before this page opens:
     index.html                    → counting (or whatever lesson is unfinished)
     index.html?lesson=letter-a    → that lesson
     index.html?lesson=letter-a&step=3   → straight to its third activity (for testing)
     index.html?lesson=letter-a&fresh    → from the beginning, ignoring saved progress
   Inside the main app, call openClassroom(host, { lesson, onComplete }) instead. */
import { Player } from './player.js';
import { LESSONS, ORDER } from './lessons/index.js';
import { read } from './progress.js';

let player;
export function openClassroom(host, { lesson = ORDER[0], step = null, fresh = false, onProgress, onComplete, chain = true, woken = false } = {}) {
  player?.close();
  const L = LESSONS[lesson] || LESSONS[ORDER[0]], at = ORDER.indexOf(L.id);
  player = new Player(host, L, {
    all: LESSONS, onProgress, onComplete,
    nextLesson: chain ? ORDER[at + 1] || ORDER[0] : null,
    openLesson: (id, i = null) => openClassroom(host, { lesson: id, step: i, fresh: true, onProgress, onComplete, chain, woken: true })
  });
  player.woken = woken; host.player = player;
  if (Number.isInteger(step) && L.steps[step]) player.jump(step); else player.start(fresh);
  return player;
}

const host = document.getElementById('classroom');
if (host) {
  const q = new URLSearchParams(location.search), unfinished = ORDER.find(id => { const p = read(id); return p.step > 0 && p.step < p.steps; })
    /* when the first six are all finished, the next new lesson is waiting */
    || (ORDER.slice(0, 6).every(id => read(id).done) && ORDER.find(id => !read(id).done));
  const step = parseInt(q.get('step'), 10);
  openClassroom(host, { lesson: q.get('lesson') || unfinished || ORDER[0], step: step > 0 ? step - 1 : null, fresh: q.has('fresh') });
}
