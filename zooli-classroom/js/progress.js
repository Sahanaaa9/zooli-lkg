/* Lesson progress for this standalone classroom. Nothing else in the folder touches localStorage.
   Shape: { sound: true, voice: true, lessons: { counting: { step: 2, steps: 6, done: false, times: 0, tries: 3 } } }
   step  = activities finished in the current run (the lesson reopens there)
   tries = answers that needed another go in the current run
   Every change is also announced on window as a 'zooli:progress' event, for the main app to listen to. */
const KEY = 'zooli.classroom.v1';
let data = { sound: true, voice: true, lessons: {} };
try {
  const d = JSON.parse(localStorage.getItem(KEY));
  if (d && typeof d === 'object') data = { sound: (d.sound ?? d.music) !== false, voice: d.voice !== false, lessons: d.lessons && typeof d.lessons === 'object' ? d.lessons : {} };
} catch { /* private window or damaged save: start fresh */ }
const store = () => { try { localStorage.setItem(KEY, JSON.stringify(data)); } catch { /* not remembered, still playable */ } };
const num = v => Number.isInteger(v) && v > 0 ? v : 0;

export const settings = { get sound() { return data.sound; }, set sound(v) { data.sound = v; store(); }, get voice() { return data.voice; }, set voice(v) { data.voice = v; store(); } };
export function read(id) { const p = data.lessons[id] || {}; return { step: num(p.step), steps: num(p.steps), done: !!p.done, times: num(p.times), tries: num(p.tries) }; }
export function write(id, change) {
  const p = data.lessons[id] = { ...read(id), ...change };
  store();
  window.dispatchEvent(new CustomEvent('zooli:progress', { detail: { lesson: id, ...p } }));
  return p;
}
