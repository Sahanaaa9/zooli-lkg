/* Entry point. The class, subject and chapter are already chosen before this page opens:
     index.html                    → the picture menu, with every way of learning
     index.html?lesson=letter-a    → that lesson
     index.html?lesson=letter-a&step=3   → straight to its third activity (for testing)
     index.html?lesson=letter-a&fresh    → from the beginning, ignoring saved progress
   Inside the main app, call openClassroom(host, { lesson, onComplete }) instead. */
import { Player } from './player.js';
import { LESSONS, ORDER } from './lessons/index.js';
import { openHome } from './home.js';

let player;
export function openClassroom(host, { lesson = ORDER[0], step = null, fresh = false, onProgress, onComplete, chain = true, woken = false, home = null } = {}) {
  player?.close();
  const L = LESSONS[lesson] || LESSONS[ORDER[0]], at = ORDER.indexOf(L.id);
  player = new Player(host, L, {
    home, all: LESSONS, onProgress, onComplete,
    nextLesson: chain ? ORDER[at + 1] || ORDER[0] : null,
    openLesson: (id, i = null) => openClassroom(host, { lesson: id, step: i, fresh: true, onProgress, onComplete, chain, home, woken: true })
  });
  player.woken = woken; host.player = player;
  if (Number.isInteger(step) && L.steps[step]) player.jump(step); else player.start(fresh);
  return player;
}

const host = document.getElementById('classroom');
if (host) {
  const q = new URLSearchParams(location.search), step = parseInt(q.get('step'), 10);
  /* the picture menu; an unfinished lesson carries on where the child stopped */
  const home = awake => { player?.close(); player = null; openHome(host, id => openClassroom(host, { lesson: id, home: () => home(true), woken: true }), awake); };
  if (q.has('lesson')) openClassroom(host, { lesson: q.get('lesson'), step: step > 0 ? step - 1 : null, fresh: q.has('fresh'), home: () => home(true) }); else home(false);
}
