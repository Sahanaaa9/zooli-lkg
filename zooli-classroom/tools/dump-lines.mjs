/* Prints every spoken English line as JSON, for make-voice.py: { pack: { id: text } } */
/* the lessons expect a browser; reading their text only needs these stand-ins */
globalThis.matchMedia = () => ({ matches: true });
globalThis.document = { addEventListener() {} };
const { LESSONS } = await import('../js/lessons/index.js');
const { LINES, spoken } = await import('../js/lines.js');
const out = { shared: {} };
for (const [k, v] of Object.entries(LINES)) out.shared[k] = spoken(v);
for (const L of Object.values(LESSONS)) if (L.lang === 'en') out[L.id] = Object.fromEntries(Object.entries(L.lines).filter(([k]) => !(k in LINES)).map(([k, v]) => [k, spoken(v)]));
/* tools/voice-script.txt has the last word: it holds the livelier spoken versions, with their feelings */
let pack = ''; const { readFileSync } = await import('node:fs');
for (const row of readFileSync(new URL('./voice-script.txt', import.meta.url), 'utf8').split('\n')) {
  if (row.startsWith('## ')) { pack = row.slice(3).trim(); continue; }
  if (!row.trim() || row[0] === '#') continue;
  const at = row.indexOf('|'), id = row.slice(0, at).trim();
  if (out[pack] && id in out[pack]) out[pack][id] = row.slice(at + 1).trim(); else console.error('not used in the lessons:', pack, id);
}
console.log(JSON.stringify(out));
