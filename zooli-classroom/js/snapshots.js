/* Snapshots: after the board has taught something, a few photos land on it. The child taps one, it grows, and the thing in it happens:
   a boy eats the apple, the ant walks home, the arrow hits the target. Each photo keeps moving afterwards.
   A scene is one 240 x 180 drawing; everything that moves is a class in css/snapshots.css, and waits until the photo is tapped. */
import { shuffle } from './stage.js';
import { calm } from './fx.js';

const pic = (n, x, y, w, h = w, cls = '') => `<image class="${cls}" href="assets/img/${n}.webp" x="${x}" y="${y}" width="${w}" height="${h}"/>`;
const times = (n, f) => Array.from({ length: n }, (_, i) => f(i)).join('');
const g = (cls, inside, delay = 0) => `<g class="${cls}"${delay ? ` style="animation-delay:${delay}s"` : ''}>${inside}</g>`;
const at = (x, y, inside) => `<g transform="translate(${x} ${y})">${inside}</g>`;
const SKY = '<path d="M0 0H240V180H0z" fill="#bfe8ff"/>', cloud = (x, y, k = 1) => `<g transform="translate(${x} ${y}) scale(${k})" fill="#fff"><ellipse rx="24" ry="11"/><circle cx="-8" cy="-9" r="12"/><circle cx="10" cy="-7" r="10"/></g>`;
const HILL = '<path d="M0 138Q60 118 130 134T240 128V180H0z" fill="#86d065"/><path d="M0 156Q90 140 240 158V180H0z" fill="#6cbf4d"/>';
const SUN = '<circle cx="206" cy="32" r="17" fill="#ffd23f"/>';
const DAY = SKY + SUN + cloud(52, 34) + cloud(140, 26, .7) + HILL;
const wheel = (x, y) => at(x, y, `<circle r="22" fill="#3b4058"/>${g('spin', `<circle r="13" fill="#ffe7a8"/><path d="M-13 0H13M0 -13V13" stroke="#e0762c" stroke-width="5"/>`)}<circle r="4" fill="#e0762c"/>`);

const SCENES = {
  /* A */
  apple: '<path d="M0 0H240V180H0z" fill="#ffe3a6"/><circle cx="120" cy="86" r="84" fill="#fff0c9"/>' + g('chew', pic('boy', 52, 2, 136, 192)) +
    g('bite', `<path d="M44 78Q34 42 8 20" stroke="#4a5a86" stroke-width="34" stroke-linecap="round" fill="none"/><mask id="bitten"><path d="M-60 -60H60V60H-60z" fill="#fff"/><g fill="#000"><path class="b1" d="M-32 -26a12 12 0 0 1 14 12a12 12 0 0 1 -4 18a12 12 0 0 1 -14 10z"/><path class="b2" d="M-32 -32a14 14 0 0 1 24 10a13 13 0 0 1 2 20a14 14 0 0 1 -12 20a12 12 0 0 1 -18 0z"/></g></mask><g mask="url(#bitten)">${pic('apple', -27, -30, 54, 56)}</g><path d="M22 4Q34 8 28 20Q24 32 6 30Q-6 28 -6 22Q-4 17 6 19Q0 15 3 11Q8 8 16 13Q14 5 22 4z" fill="#c98256" stroke="#8a4f2e" stroke-width="1.500"/>`) + g('crumbs', '<circle cx="98" cy="142" r="3.500"/><circle cx="110" cy="150" r="2.500"/><circle cx="88" cy="150" r="2.500"/>'),
  ant: SKY + SUN + `<path d="M0 128H240V180H0z" fill="#86d065"/>` + g('scroll', times(6, i => at(i * 60 - 60, 0, `<path d="M8 130Q10 118 4 110M12 130Q14 116 20 112" stroke="#4fa63a" stroke-width="4" fill="none" stroke-linecap="round"/><g transform="translate(40 130)"><path d="M0 0V-16" stroke="#4fa63a" stroke-width="3"/><circle cy="-18" r="6" fill="#ff8fb3"/><circle cy="-18" r="2.500" fill="#ffe46b"/></g><ellipse cx="26" cy="164" rx="9" ry="4" fill="#5fae45"/>`))) +
    g('trot', pic('leaf', 108, 32, 62, 56) + `<clipPath id="antTop"><path d="M0 0H240V116H0z"/></clipPath><clipPath id="antLegs"><path d="M0 116H240V180H0z"/></clipPath><g clip-path="url(#antTop)">${pic('ant', 52, 38, 132, 126)}</g><g class="legs"><g clip-path="url(#antLegs)">${pic('ant', 52, 38, 132, 126)}</g></g>`),
  arrow: SKY + cloud(46, 30) + cloud(120, 22, .7) + HILL + g('wobble', '<path d="M186 96L166 164M192 96L214 164" stroke="#8a5a2c" stroke-width="7" stroke-linecap="round"/><g stroke="#fff" stroke-width="1"><ellipse cx="190" cy="84" rx="31" ry="50" fill="#f04438"/><ellipse cx="188" cy="84" rx="24" ry="38" fill="#fff"/><ellipse cx="187" cy="84" rx="17" ry="27" fill="#2f8fe8"/><ellipse cx="186" cy="84" rx="10" ry="16" fill="#ffd23f"/></g>') +
    g('fly', at(124, 84, `<g transform="rotate(44)">${pic('k_arrow', -48, -46, 96, 92)}</g>`)) + g('bang', times(8, i => `<path transform="translate(186 84) rotate(${i * 45})" d="M0 -26V-44" stroke="#ffe14d" stroke-width="7" stroke-linecap="round"/>`)),
  /* colours */
  red: SKY + cloud(50, 40) + cloud(196, 60, .8) + HILL + g('up', pic('redballoon', 130, 10, 62, 104)) + g('hop', pic('girl', 18, 66, 108, 145)),
  blue: SKY + SUN + g('clouds', cloud(40, 40) + cloud(150, 58, .8) + cloud(280, 40) + cloud(390, 58, .8)) + HILL + g('glide', g('flap', pic('bluebird', 76, 42, 88, 84))),
  yellow: SKY + g('dawn', '<path d="M0 0H240V180H0z" fill="#54609e"/>') + g('sunup', at(120, 74, g('spinslow', times(12, i => `<path transform="rotate(${i * 30})" d="M-6 -42L0 -60L6 -42z" fill="#ffc21a"/>`)) + '<circle r="38" fill="#ffd93f"/><g fill="#8a5a12"><circle cx="-12" cy="-5" r="4"/><circle cx="12" cy="-5" r="4"/></g><path d="M-13 8Q0 21 13 8" stroke="#8a5a12" stroke-width="4" fill="none" stroke-linecap="round"/>')) + HILL,
  /* shapes */
  circle: SKY + SUN + g('clouds', cloud(40, 34) + cloud(150, 26, .7) + cloud(280, 34) + cloud(390, 26, .7)) + '<path d="M0 120H240V150H0z" fill="#86d065"/><path d="M0 146H240V180H0z" fill="#7d879c"/>' + g('road', times(8, i => `<path d="M${i * 60} 166h30" stroke="#fff" stroke-width="5"/>`)) +
    g('bump', '<path d="M34 126V62Q34 50 46 50H148V126z" fill="#f05c4e" stroke="#a5362b" stroke-width="4"/><path d="M148 72H184L206 98V126H148z" fill="#ffb52e" stroke="#b5761a" stroke-width="4" stroke-linejoin="round"/><path d="M160 82H180L194 99H160z" fill="#d8f3ff"/><path d="M50 66h82M50 80h82" stroke="#ffc7bf" stroke-width="5" stroke-linecap="round"/>') + wheel(72, 132) + wheel(172, 132),
  square: '<path d="M0 0H240V180H0z" fill="#ffd9ea"/><path d="M0 140H240V180H0z" fill="#f3a9cb"/>' + `<clipPath id="inBox"><path d="M0 0H240V168H0z"/></clipPath><g clip-path="url(#inBox)">${g('jack', pic('rabbit', 80, 40, 80, 92))}</g>` + '<path d="M74 84H166V172H74z" fill="#3fa0f0" stroke="#1c63a8" stroke-width="5" stroke-linejoin="round"/><path d="M112 84h16v88h-16z" fill="#ffd93f"/>' + g('lid', '<path d="M68 70H172V88H68z" fill="#6bbcff" stroke="#1c63a8" stroke-width="5" stroke-linejoin="round"/><path d="M112 70h16v18h-16z" fill="#ffd93f"/><path d="M120 70Q98 44 92 60Q92 70 120 70Q148 70 148 60Q142 44 120 70z" fill="#ffd93f" stroke="#c98d14" stroke-width="3"/>') + g('stars', pic('star', 26, 34, 34) + pic('star', 184, 26, 38) + pic('star', 194, 88, 26)),
  triangle: SKY + SUN + cloud(48, 34) + g('waves', `<path d="M-60 122${times(12, () => 'q15 -12 30 0')}V180H-60z" fill="#6cc3ee"/>`) + g('rock', '<path d="M118 22V130" stroke="#8a5a2c" stroke-width="7" stroke-linecap="round"/><path d="M126 22L188 112H126z" fill="#ffc93f" stroke="#c98d14" stroke-width="4" stroke-linejoin="round"/><path d="M58 122H184Q176 156 150 156H92Q66 156 58 122z" fill="#f05c4e" stroke="#a5362b" stroke-width="4" stroke-linejoin="round"/>') + g('waves front', `<path d="M-60 148${times(12, () => 'q15 -14 30 0')}V180H-60z" fill="#3fa7dd"/>`),
  /* numbers */
  n1: '', 
  n2: SKY + SUN + g('clouds', cloud(40, 34) + cloud(150, 54, .8) + cloud(280, 34) + cloud(390, 54, .8)) + HILL + times(2, i => g('glide', g('flap', pic('bluebird', 26 + i * 100, 66 - i * 34, 82, 78), -i * .15), -i * .8)),
  n3: DAY + times(3, i => at(44 + i * 76, 166, `<g class="bloom" style="animation-delay:${i * .45}s">${pic('flower', -34, -98 - i % 2 * 12, 68, 100)}</g>`)),
  n4: '<path d="M0 0H240V180H0z" fill="#ffe3a6"/><path d="M0 136H240V180H0z" fill="#eeb56c"/>' + times(4, i => `<ellipse cx="${33 + i * 58}" cy="160" rx="20" ry="5" fill="#0002"/>` + g('bounce', pic('ball', 8 + i * 58, 108, 50, 50), -i * .22)),
  n5: '<path d="M0 0H240V180H0z" fill="#3b4b8f"/><path d="M0 142Q70 118 130 140T240 134V180H0z" fill="#3e8a63"/>' + [[10, 16], [54, 68], [98, 14], [142, 68], [184, 16]].map(([x, y], i) => g('twinkle', pic('star', x, y, 46), -i * .35)).join(''),
  /* ಅ: king, necklace, Dasara */
  king: '<path d="M0 0H240V180H0z" fill="#ffcf8f"/>' + g('spinslow mid', times(12, i => `<path transform="translate(120 90) rotate(${i * 30})" d="M-16 -180L0 0L16 -180z" fill="#ffe2b3"/>`)) + g('nod', pic('k_king', 48, 6, 144, 178)) + g('petals', times(9, i => `<ellipse cx="${14 + i * 27}" cy="${-14 - i * 37 % 110}" rx="6" ry="4" fill="${['#ff7a59', '#ffb52e', '#f064a4'][i % 3]}" transform="rotate(${i * 40} ${14 + i * 27} ${-14 - i * 37 % 110})"/>`)),
  necklace: '<path d="M0 0H240V180H0z" fill="#8a3f86"/><circle cx="120" cy="90" r="78" fill="#a455a0"/>' + g('swing', pic('k_necklace', 50, 14, 140, 150)) + g('stars', pic('star', 30, 24, 30) + pic('star', 182, 40, 34) + pic('star', 104, 58, 30)),
  dasara: SKY + SUN + '<path d="M0 138H240V180H0z" fill="#e8bf83"/>' + g('scroll', times(6, i => at(i * 60 - 60, 0, `<path d="M0 8Q30 34 60 8" stroke="#3f9a3a" stroke-width="3" fill="none"/>${[['12', 17, '#ff8a1f'], ['30', 22, '#ffd23f'], ['48', 17, '#ff8a1f']].map(([x, y, c]) => `<circle cx="${x}" cy="${y}" r="6" fill="${c}"/>`).join('')}<path d="M30 138V120" stroke="#8a5a2c" stroke-width="4"/><circle cx="30" cy="115" r="5" fill="#ffc21a"/>`))) + g('stroll', pic('k_dasara', 44, 18, 152, 152))
};
SCENES.n1 = SCENES.yellow;

/* photos: [{ id, say, word?, sound? }]. intro, outro: lines before and after */
export async function snapshots(s, photos, { intro = 'photos', outro, title } = {}) {
  const many = photos.length > 3, small = (many ? 38 : 46) - (s.el.clientWidth > s.el.clientHeight ? 0 : 4);
  const spots = many ? [[23, 34, 27, 27], [50, 34, 73, 27], [77, 34, 27, 52], [36, 75, 73, 52], [64, 75, 50, 78]] : [[20, 50, 27, 32], [50, 50, 73, 32], [80, 50, 50, 64]];
  const at = photos.map((_, i) => spots[i]), tilt = shuffle([-5, 3, -2, 5, -4]);
  const cards = photos.map((p, i) => {
    const e = s.put(`<span class="photo" style="--tilt:${tilt[i]}deg"><svg viewBox="0 0 240 180">${SCENES[p.id]}</svg><b class="lens"><svg viewBox="0 0 100 80"><path d="M10 18H30L37 6H63L70 18H90Q97 18 97 26V68Q97 76 90 76H10Q3 76 3 68V26Q3 18 10 18z" fill="#fffdf2"/><circle cx="50" cy="46" r="21" fill="#4aa3e8"/><circle cx="43" cy="39" r="6" fill="#fff"/></svg></b><em>${p.word || ''}</em></span>`, { at: at[i], w: small, h: small * .87, cls: 'snap', from: 'top', delay: i * 160, button: true, label: p.label || p.id, z: 3 });
    return e;
  });
  let left = photos.length, busy = false, done; const all = new Promise(r => done = r);
  const zoom = (e, to) => { const g = s.glide(e, to, 450); e.style.transition += ', width .45s, height .45s'; return g; };
  const show = async i => {
    if (busy) return; busy = true; const e = cards[i], p = photos[i], first = !e.dataset.on; s.help(null); e.dataset.on = 1;
    s.sfx.flip(); e.classList.remove('beat'); e.classList.add('big'); e.style.zIndex = 9; e.style.setProperty('--w', 86); e.style.setProperty('--h', 86 * .87); cards.forEach(c => c !== e && c.classList.add('back'));
    await zoom(e, [50, 54, 50, 50]); e.classList.add('shot', 'going'); s.sparkle(e, { n: 16 });
    const began = performance.now(); (p.sound || []).forEach(([name, ms, n]) => setTimeout(() => s.alive && e.classList.contains('big') && s.sfx[name](n), ms));
    s.ui.caption(''); await s.say(p.say); await s.wait(Math.max(300, 3300 - (performance.now() - began)));
    e.classList.remove('big'); e.style.setProperty('--w', small); e.style.setProperty('--h', small * .87); cards.forEach(c => c.classList.remove('back')); await zoom(e, at[i]); e.style.zIndex = 3;
    busy = false; if (first && !--left) return done();
    if (left) s.help(next);
  };
  const next = () => !busy && cards.find(c => !c.dataset.on);
  cards.forEach((e, i) => { e.onclick = () => show(i); }); s.help(next);
  if (title) s.ui.caption(title); else s.ask(intro); await all;
  if (outro) { cards.forEach((e, i) => setTimeout(() => s.act(e, 'jump'), i * 140)); await s.say(outro); }
  await s.wait(calm ? 300 : 700); await s.clear();
}
