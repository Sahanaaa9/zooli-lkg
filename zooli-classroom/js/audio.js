/* Sound: the narrator, small sound effects and soft music.
   Narration lives in one pack per lesson, assets/voice/<pack>.json = { lineId: base64 mp3 }.
   That is the same format the main Zooli app uses for its voices. */
let AC, out, master, talk, music;      // out: everything; master: sounds; talk: the narrator and the characters
const packs = {}, clips = {};
let playing = null, turn = 0, soundOn = true, voiceOn = true;
const subs = new Set();
/** f(true) when the narrator starts a line, f(false) when it ends */
export const onTalk = f => (subs.add(f), () => subs.delete(f));
const tell = on => subs.forEach(f => f(on));

/** Browsers stay silent until the first tap. Call this from any pointer or key event. */
export function wake() {
  if (AC) { if (AC.state !== 'running') AC.resume(); return; }
  const Ctx = window.AudioContext || window.webkitAudioContext;
  if (!Ctx) return;
  AC = new Ctx();
  out = AC.createGain(); out.connect(AC.destination);
  master = AC.createGain(); master.gain.value = soundOn ? 1 : 0; master.connect(out);
  talk = AC.createGain(); talk.gain.value = voiceOn ? 1 : 0; talk.connect(out);
  music = AC.createGain(); music.gain.value = 0; music.connect(master);
  for (const [url, vol] of [['assets/sound/mus.mp3', .8], ['assets/sound/amb.mp3', .6]])
    fetch(url).then(r => r.arrayBuffer()).then(b => AC.decodeAudioData(b)).then(buf => {
      const s = AC.createBufferSource(), g = AC.createGain();
      g.gain.value = vol; s.buffer = buf; s.loop = true; s.connect(g).connect(music); s.start();
    }).catch(() => {});
  duck(false); ['clap', 'yay', 'hooray', 'small'].forEach(loadClap);
}
document.addEventListener('visibilitychange', () => AC && (document.hidden ? AC.suspend() : AC.resume()));

/* the music drops far below every spoken line, so small ears catch each word */
function duck(on) { if (AC) music.gain.setTargetAtTime(on ? .05 : .32, AC.currentTime, on ? .08 : .7); }
const fade = (g, on) => g && g.gain.setTargetAtTime(on ? 1 : 0, AC.currentTime, .03);
/* a switched-off voice keeps its time, so a lesson runs at the same calm pace */
export function setSounds(on) { if (on !== soundOn) { soundOn = on; fade(master, on); } }
export function setVoice(on) { if (on !== voiceOn) { voiceOn = on; fade(talk, on); } }

export const loadPack = name => packs[name] || (packs[name] = fetch(`assets/voice/${name}.json`, { cache: 'no-cache' })      /* never an older recording with a newer lesson */
  .then(r => { if (!r.ok) throw 0; return r.json(); }).catch(() => { delete packs[name]; return {}; }));

async function clip(id, names) {
  if (clips[id]) return clips[id];
  for (const n of names) {
    const b64 = (await loadPack(n))[id];
    if (!b64) continue;
    const raw = atob(b64), u = new Uint8Array(raw.length);
    for (let i = 0; i < u.length; i++) u[i] = raw.charCodeAt(i);
    try { return clips[id] = await AC.decodeAudioData(u.buffer); } catch { return null; }
  }
  return null;
}

export function hush() {
  turn++;
  if (playing) { try { playing.stop(); } catch { /* already over */ } playing = null; tell(false); }
  duck(false);
}

/** Speaks one line. Resolves true when it was heard to the end, false when something else cut in. */
export async function speak(id, text, names) {
  hush();
  const me = turn, sleep = ms => new Promise(r => setTimeout(r, ms));
  const buf = AC ? await clip(id, names) : null;
  if (me !== turn) return false;
  duck(true);
  let ms = 700 + (text || '').length * 45;      /* no sound available: leave time to read */
  if (buf) {
    playing = AC.createBufferSource(); playing.buffer = buf; playing.connect(talk); playing.start();
    ms = buf.duration * 1000 + 60; tell(true);
  }
  line = { turn: me, from: performance.now(), ms };
  await sleep(ms);
  if (me !== turn) return false;
  hush();
  return true;
}
/** Waits until this share (0 to 1) of the line that has just begun is spoken, or until it is cut off. Keeps pictures and words together. */
let line = null;
export async function spokenUpTo(share) {
  const me = turn; while (me === turn && !(line?.turn === me && performance.now() - line.from >= share * line.ms)) await new Promise(r => setTimeout(r, 30));
}

/** Clapping, under the voice and never waited for: 'clap', 'yay', 'hooray' or 'small'. */
const claps = {}; let clapping = null;
const loadClap = n => claps[n] || (claps[n] = fetch(`assets/sound/cheers/${n}.mp3`).then(r => r.arrayBuffer()).then(b => AC.decodeAudioData(b)).catch(() => { delete claps[n]; return null; }));
function quiet() { if (!clapping) return; const [s, g] = clapping; clapping = null; g.gain.setTargetAtTime(0, AC.currentTime, .06); try { s.stop(AC.currentTime + .3); } catch { /* already over */ } }
export async function applaud(n) {
  if (!AC) return; const b = await loadClap(n); if (!b) return;
  quiet(); const s = AC.createBufferSource(), g = AC.createGain(); g.gain.value = .42; s.buffer = b; s.connect(g).connect(master); s.start(); clapping = [s, g];
}

/** Plays a recording from assets/sound/animals, alone and clear. Resolves true when it was heard to the end. */
const sounds = {};
export async function hear(name) {
  hush(); quiet(); const me = turn;
  const buf = AC ? await (sounds[name] || (sounds[name] = fetch(`assets/sound/animals/${name}.mp3`).then(r => r.arrayBuffer()).then(b => AC.decodeAudioData(b)).catch(() => { delete sounds[name]; return null; }))) : null;
  if (me !== turn) return false;
  duck(true);
  if (buf) { playing = AC.createBufferSource(); playing.buffer = buf; playing.connect(master); playing.start(); tell(true); }
  await new Promise(r => setTimeout(r, buf ? buf.duration * 1000 + 80 : 1200));
  if (me !== turn) return false;
  hush(); return true;
}

function tone(f, at, len, vol = .14, type = 'sine', to) {
  if (!AC) return;
  const o = AC.createOscillator(), g = AC.createGain(), t = AC.currentTime + at;
  o.type = type; o.frequency.setValueAtTime(f, t);
  if (to) o.frequency.exponentialRampToValueAtTime(to, t + len);
  g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(vol, t + .012); g.gain.exponentialRampToValueAtTime(.0005, t + len);
  o.connect(g).connect(master); o.start(t); o.stop(t + len + .05);
}
function noise(at, len, vol, from, to) {
  if (!AC) return;
  const n = AC.sampleRate * len | 0, b = AC.createBuffer(1, n, AC.sampleRate), d = b.getChannelData(0);
  for (let i = 0; i < n; i++) d[i] = Math.random() * 2 - 1;
  const s = AC.createBufferSource(), f = AC.createBiquadFilter(), g = AC.createGain(), t = AC.currentTime + at;
  s.buffer = b; f.type = 'bandpass'; f.Q.value = .8;
  f.frequency.setValueAtTime(from, t); f.frequency.exponentialRampToValueAtTime(to, t + len);
  g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(vol, t + len * .3); g.gain.exponentialRampToValueAtTime(.0005, t + len);
  s.connect(f).connect(g).connect(master); s.start(t);
}
const SCALE = [523, 587, 659, 698, 784, 880, 988, 1047, 1175, 1319];
export const sfx = {
  tap() { tone(620, 0, .12, .09, 'sine', 880); },
  pop() { tone(480, 0, .1, .14, 'sine', 1300); },
  /* each count sounds one step higher than the last */
  count(i) { tone(SCALE[Math.min(i, 9)], 0, .4, .13, 'triangle'); tone(SCALE[Math.min(i, 9)] * 2, .03, .25, .04); },
  good() { [784, 988, 1319].forEach((f, i) => tone(f, i * .08, .5, .12)); },
  soft() { tone(330, 0, .22, .08, 'sine', 262); },
  boing() { tone(260, 0, .22, .13, 'triangle', 620); },
  drop() { tone(700, 0, .16, .1, 'sine', 240); },
  scratch() { noise(0, .09, .045, 2600 + Math.random() * 900, 3600); },
  wipe() { for (let i = 0; i < 6; i++) noise(i * .13, .15, .11, 900, 500); },
  step() { tone(440 + Math.random() * 120, 0, .06, .04); },
  splash() { noise(0, .35, .16, 900, 300); tone(300, 0, .2, .08, 'sine', 700); },
  rain() { noise(0, .9, .09, 3800, 2400); },
  whoosh() { noise(0, .5, .13, 300, 1800); },
  munch() { for (let i = 0; i < 3; i++) noise(i * .17, .1, .2, 1500, 600); },
  magic() { for (let i = 0; i < 14; i++) tone(700 * 1.09 ** i, i * .055, .5, .05); },
  grow() { tone(260, 0, .8, .09, 'triangle', 780); },
  flip() { noise(0, .12, .12, 1200, 2600); tone(520, .02, .1, .05, 'sine', 760); },
  chuff() { for (let i = 0; i < 8; i++) noise(i * .22 - i * i * .008, .14, .17, 700, 380); },
  toot() { [0, .32].forEach((t, i) => [587, 740, 880].forEach(f => tone(f, t, i ? .6 : .22, .06, 'triangle'))); },
  twinkle(i) { tone(SCALE[i % 8] * 2, 0, .18, .035); },
  crickets() { for (let k = 0; k < 4; k++) for (let i = 0; i < 4; i++) tone(4300 + k % 2 * 180, .2 + k * .55 + i * .055, .045, .022); },
  hoot() { tone(392, .05, .28, .16, 'sine', 330); tone(392, .5, .55, .16, 'sine', 300); },
  roar() { if (!AC) return; const t = AC.currentTime, o = AC.createOscillator(), v = AC.createOscillator(), vg = AC.createGain(), g = AC.createGain(), f = AC.createBiquadFilter(); o.type = 'sawtooth'; o.frequency.setValueAtTime(95, t); o.frequency.linearRampToValueAtTime(150, t + .35); o.frequency.linearRampToValueAtTime(70, t + 1.2); v.type = 'square'; v.frequency.value = 27; vg.gain.value = 26; v.connect(vg).connect(o.frequency); f.type = 'lowpass'; f.frequency.setValueAtTime(300, t); f.frequency.linearRampToValueAtTime(1100, t + .35); f.frequency.linearRampToValueAtTime(260, t + 1.2); g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(.3, t + .15); g.gain.exponentialRampToValueAtTime(.001, t + 1.25); o.connect(f).connect(g).connect(master); o.start(t); v.start(t); o.stop(t + 1.3); v.stop(t + 1.3); noise(0, 1.1, .16, 420, 200); },
  trumpet() { [[330, 0, .18, 620], [620, .18, .75, 540]].forEach(([f, at, len, to]) => { tone(f, at, len, .1, 'sawtooth', to); tone(f * 1.5, at, len, .05, 'square', to * 1.5); }); },
  thud() { tone(150, 0, .16, .22, 'sine', 60); noise(0, .07, .05, 300, 120); },
  clap() { noise(0, .07, .3, 1500, 900); noise(.012, .09, .16, 2600, 1300); },
  coin() { tone(1318, 0, .5, .1, 'triangle'); tone(1760, .07, .6, .1, 'triangle'); },
  bell() { [1568, 1245].forEach((f, i) => tone(f, i * .22, .9, .1)); },
  whistle(len) { tone(420, 0, len, .07, 'sine', 1900); noise(0, len, .05, 900, 3200); },
  boom() { tone(120, 0, .7, .34, 'sine', 38); noise(0, .55, .3, 500, 90); for (let i = 0; i < 16; i++) noise(.35 + Math.random() * 1.3, .04, .07, 3500, 5200); },
  note(i) { tone([392, 523, 659, 784][i % 4], 0, .5, .16, 'triangle'); tone([392, 523, 659, 784][i % 4] * 2, .02, .3, .05); },
  win() { [523, 659, 784, 1047, 1319, 1568].forEach((f, i) => tone(f, i * .11, .8, .12)); }
};
