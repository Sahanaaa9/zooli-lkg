/* For grown-ups and testing only. Press and hold the progress dots for one second
   to open any lesson or activity directly. Children never need it. */
import { node } from './stage.js';
import { LESSONS } from './lessons/index.js';
import { read } from './progress.js';

export function grownUps(player) {
  let t = 0;
  const d = player.dots;
  d.onpointerdown = () => { t = setTimeout(open, 1000); };
  d.onpointerup = d.onpointerleave = d.onpointercancel = () => clearTimeout(t);
  d.oncontextmenu = e => e.preventDefault();
  function open() {
    const box = node('div', 'grown'), list = node('div', 'glist'), shut = node('button', 'gshut', 'Close');
    box.setAttribute('role', 'dialog'); box.setAttribute('aria-label', 'For grown-ups');
    box.append(node('h2', '', 'For grown-ups'), list, shut);
    for (const L of Object.values(LESSONS)) {
      const p = read(L.id), row = node('div', 'grow');
      row.append(node('span', '', `${L.title}${p.done ? ' ⭐' : ''}`));
      L.steps.forEach((_, i) => { const b = node('button', '', i + 1); b.setAttribute('aria-label', `${L.title}, activity ${i + 1}`); b.onclick = () => { box.remove(); player.woken = true; L.id === player.lesson.id ? player.jump(i) : player.opts.openLesson(L.id, i); }; row.append(b); });
      list.append(row);
    }
    shut.onclick = () => box.remove();
    player.host.append(box); shut.focus();
  }
}
