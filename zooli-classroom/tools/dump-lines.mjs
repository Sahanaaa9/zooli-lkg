/* Prints every spoken English line as JSON, for make-voice.py: { pack: { id: text } } */
/* the lessons expect a browser; reading their text only needs these stand-ins */
globalThis.matchMedia = () => ({ matches: true });
globalThis.document = { addEventListener() {} };
const { LESSONS } = await import('../js/lessons/index.js');
const { LINES, spoken } = await import('../js/lines.js');
const out = { shared: {} };
for (const [k, v] of Object.entries(LINES)) out.shared[k] = spoken(v);
for (const L of Object.values(LESSONS)) if (L.lang === 'en') out[L.id] = Object.fromEntries(Object.entries(L.lines).filter(([k]) => !(k in LINES)).map(([k, v]) => [k, spoken(v)]));
console.log(JSON.stringify(out));
