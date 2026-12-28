/* Drawings made in code, for the things that have no painting yet. Same soft outline and light as the paintings. */
let n = 0;
const svg = (box, body) => `<svg viewBox="${box}">${body}</svg>`;
const grad = (a, b) => { const id = 'g' + n++; return [`<defs><linearGradient id="${id}" x1="0" y1="0" x2=".6" y2="1"><stop offset="0" stop-color="${a}"/><stop offset="1" stop-color="${b}"/></linearGradient></defs>`, `url(#${id})`]; };
export const PAINT = {
  red: ['#ff7d6b', '#e6392c', '#a82318'], blue: ['#7cc3fb', '#2a86de', '#1b5b9e'], yellow: ['#ffe26b', '#fdb913', '#c47f00'],
  green: ['#a4e07a', '#4fae3c', '#2f7a26'], orange: ['#ffbe6b', '#fb8420', '#b95508'], purple: ['#c99bf2', '#8f4fd0', '#5f2f94'], brown: ['#d19a62', '#9c6535', '#683f1c'], white: ['#ffffff', '#e9eef6', '#9fb0c6']
};
const PATH = {
  circle: 'M50 5a45 45 0 1 1-.1 0z', square: 'M14 8H86Q92 8 92 14V86Q92 92 86 92H14Q8 92 8 86V14Q8 8 14 8z',
  triangle: 'M50 8Q53 8 55 11L94 82Q97 91 89 91H11Q3 91 6 82L45 11Q47 8 50 8z', rect: 'M10 26H90Q95 26 95 31V69Q95 74 90 74H10Q5 74 5 69V31Q5 26 10 26z'
};
const SHINE = { circle: 'M22 40Q26 22 44 17', square: 'M19 36V24Q19 19 24 19H40', triangle: 'M34 50L46 28', rect: 'M15 46V41Q15 36 20 36H40' };
export function shape(kind, colour = 'red') {
  const [a, b, c] = PAINT[colour], [d, f] = grad(a, b);
  return svg('0 0 100 100', `${d}<path d="${PATH[kind]}" fill="${f}" stroke="${c}" stroke-width="4" stroke-linejoin="round"/><path d="${SHINE[kind]}" fill="none" stroke="#fff" stroke-width="5" stroke-linecap="round" opacity=".65"/>`);
}
export const ghost = kind => svg('0 0 100 100', `<path d="${PATH[kind]}" fill="#fffdf7" fill-opacity=".62" stroke="#b67a35" stroke-width="3.500" stroke-dasharray="8 7" stroke-linejoin="round"/>`);
export const outline = (kind, c = '#ffd21f') => svg('0 0 100 100', `<path d="${PATH[kind]}" fill="none" stroke="#fff" stroke-width="11" stroke-linejoin="round"/><path d="${PATH[kind]}" fill="none" stroke="${c}" stroke-width="6.500" stroke-linejoin="round" pathLength="100" stroke-dasharray="100" stroke-dashoffset="100"><animate attributeName="stroke-dashoffset" from="100" to="0" dur=".8s" fill="freeze"/></path>`);

export const thing = {
  window: () => { const [d, f] = grad('#c9ecff', '#7fc6f5'); return svg('0 0 100 100', `${d}<rect x="6" y="6" width="88" height="88" rx="6" fill="#b9793c" stroke="#74461d" stroke-width="3"/><rect x="16" y="16" width="68" height="68" fill="${f}" stroke="#74461d" stroke-width="2.500"/><path d="M50 16V84M16 50H84" stroke="#b9793c" stroke-width="7"/><path d="M22 40L38 22M58 42L76 22" stroke="#fff" stroke-width="4" stroke-linecap="round" opacity=".8"/>`); },
  tent: () => { const [d, f] = grad('#ffb35c', '#f2683a'); return svg('0 0 100 100', `${d}<path d="M50 9L95 90H5z" fill="${f}" stroke="#a03f16" stroke-width="3.500" stroke-linejoin="round"/><path d="M50 9L66 90H34z" fill="#fff0c9" stroke="#a03f16" stroke-width="2.500" stroke-linejoin="round"/><path d="M50 32L59 90H41z" fill="#8a4a2a"/><path d="M50 9V2l11 4-11 4" fill="#2f8fe8" stroke="#1b5b9e" stroke-width="1.500"/>`); },
  melon: () => svg('0 0 100 100', `<path d="M50 93L6 22Q50 -4 94 22z" fill="#3f9a3c" stroke="#256b27" stroke-width="3" stroke-linejoin="round"/><path d="M50 86L13 27Q50 6 87 27z" fill="#f2ffd9"/><path d="M50 81L18 30Q50 13 82 30z" fill="#fb5a5f"/><g fill="#4a2320"><ellipse cx="38" cy="35" rx="2.600" ry="4"/><ellipse cx="56" cy="32" rx="2.600" ry="4"/><ellipse cx="68" cy="39" rx="2.600" ry="4"/><ellipse cx="47" cy="50" rx="2.600" ry="4"/><ellipse cx="59" cy="52" rx="2.600" ry="4"/><ellipse cx="51" cy="66" rx="2.600" ry="4"/></g>`),
  grapes: () => { let b = ''; for (const [x, y] of [[32, 38], [50, 36], [68, 38], [24, 52], [41, 53], [59, 53], [76, 52], [33, 67], [50, 69], [67, 67], [42, 82], [58, 82], [50, 94]]) b += `<circle cx="${x}" cy="${y}" r="10.500" fill="#8f4fd0" stroke="#5f2f94" stroke-width="2"/><circle cx="${x - 3}" cy="${y - 3.500}" r="2.800" fill="#fff" opacity=".7"/>`; return svg('0 0 100 106', `<path d="M50 32Q48 16 56 6" stroke="#7a5130" stroke-width="5" fill="none" stroke-linecap="round"/><path d="M52 22Q70 2 92 16Q80 34 52 22z" fill="#5cb548" stroke="#2f7a26" stroke-width="2.500"/>${b}`); },
  seed: () => { const [d, f] = grad('#d39a5c', '#8a5426'); return svg('0 0 100 100', `${d}<path d="M50 6C78 30 88 62 68 84C58 96 42 96 32 84C12 62 22 30 50 6z" fill="${f}" stroke="#5c3413" stroke-width="4"/><path d="M36 44Q30 58 36 72" stroke="#fff" stroke-width="5" stroke-linecap="round" fill="none" opacity=".55"/><path d="M52 24Q64 46 58 78" stroke="#5c3413" stroke-width="2.500" fill="none" opacity=".5"/>`); }
};
/** a mixing bowl; `fill` is the paint inside, drawn as slices so stirring shows */
export const bowl = () => svg('0 0 200 130', `<defs><linearGradient id="bw" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#fff"/><stop offset="1" stop-color="#cfe0f2"/></linearGradient></defs><path d="M8 42Q14 122 100 126Q186 122 192 42z" fill="url(#bw)" stroke="#7f9cbb" stroke-width="4"/><ellipse cx="100" cy="42" rx="93" ry="31" fill="#eef5fc" stroke="#7f9cbb" stroke-width="4"/><ellipse class="paint a" cx="100" cy="44" rx="82" ry="24" fill="none"/><g class="swirl" opacity="0" clip-path="url(#bwc)"><clipPath id="bwc"><ellipse cx="100" cy="44" rx="82" ry="24"/></clipPath><g transform="translate(100 44) scale(1 .3)"><g class="turn"></g></g></g><path d="M30 78Q40 104 74 114" stroke="#fff" stroke-width="7" fill="none" stroke-linecap="round" opacity=".9"/>`);

/* ── the plant, in five ages: 0 bare soil, 1 sprout, 2 leaves, 3 bud, 4 flower. The box is 200 × 260 and the soil line is y = 190 ── */
const LEAF = (x, y, s, r, c = '#5cb548') => `<g class="leaf" transform="translate(${x} ${y}) rotate(${r}) scale(${s})"><path d="M0 0C12 -22 42 -26 60 -10C44 10 16 14 0 0z" fill="${c}" stroke="#2f7a26" stroke-width="3" stroke-linejoin="round"/><path d="M6 -2Q30 -10 50 -9" stroke="#2f7a26" stroke-width="2" fill="none" opacity=".6"/></g>`;
const flowerHead = (x, y, s) => { let p = ''; for (let i = 0; i < 10; i++) p += `<ellipse cx="0" cy="-30" rx="12.500" ry="21" transform="rotate(${i * 36})" fill="${i % 2 ? '#ffc71f' : '#ffb000'}" stroke="#d17f00" stroke-width="2"/>`; return `<g class="head" transform="translate(${x} ${y}) scale(${s})">${p}<circle r="18" fill="#8a5226" stroke="#5c3413" stroke-width="2.500"/><g fill="#c08a4a"><circle cx="-6" cy="-5" r="2.600"/><circle cx="5" cy="-7" r="2.600"/><circle cx="0" cy="3" r="2.600"/><circle cx="9" cy="4" r="2.600"/><circle cx="-9" cy="6" r="2.600"/></g></g>`; };
export function plant(age, { roots = false } = {}) {
  const top = [190, 158, 112, 86, 72][age], stem = age ? `<path class="stem" d="M100 194Q${age > 1 ? 94 : 100} ${(190 + top) / 2} 100 ${top}" stroke="#4fae3c" stroke-width="${[0, 7, 9, 10, 11][age]}" fill="none" stroke-linecap="round"/>` : '';
  const rt = roots ? '<g class="roots" stroke="#f0d9b0" stroke-width="6" fill="none" stroke-linecap="round"><path d="M100 192V244"/><path d="M100 202Q80 212 66 232"/><path d="M100 202Q120 212 134 232"/><path d="M100 216Q88 228 84 246"/><path d="M100 216Q112 228 116 246"/></g>' : '';
  const L = [[], [[100, 160, .55, -20], [100, 160, .55, 200]], [[98, 160, .8, -12], [97, 146, .8, 200], [100, 114, .6, -30], [100, 114, .6, 212]], [[98, 165, 1, -8], [96, 146, 1, 196], [98, 116, .75, -20]], [[98, 165, 1.1, -8], [95, 145, 1.1, 196], [98, 118, .8, -18]]][age].map(a => LEAF(...a)).join('');
  const bud = age === 3 ? '<g transform="translate(100 78)"><path d="M0 -26C16 -16 16 8 0 12C-16 8 -16 -16 0 -26z" fill="#ffc71f" stroke="#d17f00" stroke-width="2.500"/><path d="M-15 0Q-10 14 0 14Q10 14 15 0Q6 6 0 -6Q-6 6 -15 0z" fill="#5cb548" stroke="#2f7a26" stroke-width="2.500"/></g>' : '';
  return svg('0 0 200 260', `${rt}${stem}${L}${bud}${age === 4 ? flowerHead(100, 62, 1.05) : ''}`);
}
/** a mound of soil. open: with a hole; cut: a slice through the ground, to see the roots */
export const soil = kind => kind === 'cut'
  ? svg('0 0 300 120', '<path d="M4 22Q70 2 150 8Q230 2 296 22L284 108Q150 124 16 108z" fill="#8a5a34" stroke="#5c3413" stroke-width="4" stroke-linejoin="round"/><path d="M4 22Q70 2 150 8Q230 2 296 22Q230 32 150 28Q70 32 4 22z" fill="#6cc04a" stroke="#3b8a2c" stroke-width="3"/><g fill="#6b4120" opacity=".7"><circle cx="60" cy="62" r="6"/><circle cx="238" cy="56" r="7"/><circle cx="90" cy="92" r="5"/><circle cx="214" cy="92" r="5"/><circle cx="40" cy="88" r="4"/><circle cx="262" cy="86" r="4"/></g>')
  : svg('0 0 300 100', `<path d="M6 78Q36 34 96 28Q150 14 204 28Q264 34 294 78Q220 96 150 94Q80 96 6 78z" fill="#8a5a34" stroke="#5c3413" stroke-width="4"/><path d="M50 58Q90 38 130 36" stroke="#b07a4a" stroke-width="7" stroke-linecap="round" fill="none"/><g fill="#6b4120"><circle cx="70" cy="74" r="5"/><circle cx="230" cy="68" r="6"/><circle cx="196" cy="82" r="4"/></g>${kind === 'open' ? '<ellipse cx="150" cy="50" rx="42" ry="17" fill="#4a2a10" stroke="#3a1f0a" stroke-width="3"/>' : ''}`);
/** a wooden tray to lay food on */
export const tray = () => svg('0 0 330 85', '<rect x="5" y="14" width="320" height="66" rx="26" fill="#9c6535" stroke="#683f1c" stroke-width="4"/><rect x="5" y="7" width="320" height="62" rx="26" fill="#d9a468" stroke="#683f1c" stroke-width="4"/><rect x="22" y="17" width="286" height="42" rx="18" fill="#eec48c"/><path d="M50 28H150M190 28H270M80 48H210M236 48H284" stroke="#d9a468" stroke-width="3" stroke-linecap="round"/>');
/** the play button: a glossy sweet on a rainbow flower that turns slowly, with twinkling stars */
let plays = 0;
export function playButton() {
  const id = 'pb' + ++plays, C = ['#ff5d5d', '#ff9a2e', '#ffd831', '#5fd068', '#43b8ff', '#a77bff'];   // own ids: a hidden button must not take the colours from a visible one
  const petals = Array.from({ length: 12 }, (_, i) => `<circle cx="100" cy="28" r="21" fill="${C[i % 6]}" transform="rotate(${i * 30} 100 100)"/>`).join('');
  const star = (x, y, r, d) => `<path class="tw" style="animation-delay:${d}s" d="M${x} ${y - r}Q${x + r * .16} ${y - r * .16} ${x + r} ${y}Q${x + r * .16} ${y + r * .16} ${x} ${y + r}Q${x - r * .16} ${y + r * .16} ${x - r} ${y}Q${x - r * .16} ${y - r * .16} ${x} ${y - r}z"/>`;
  return svg('0 0 200 200', `<defs><radialGradient id="${id}" cx=".36" cy=".22" r=".9"><stop offset="0" stop-color="#ffd84a"/><stop offset=".48" stop-color="#ff8a3c"/><stop offset="1" stop-color="#f7407f"/></radialGradient></defs>`
    + `<g class="petals">${petals}</g><circle cx="100" cy="100" r="74" fill="#fff"/><circle cx="100" cy="107" r="64" fill="#b8235c"/>`
    + `<g class="face"><circle cx="100" cy="98" r="64" fill="url(#${id})"/><path d="M52 84Q62 48 100 43Q132 42 147 66Q118 55 92 63Q66 70 52 84z" fill="#fff" opacity=".5"/>`
    + `<path d="M85 74v54L130 101z" fill="#a81f52" stroke="#a81f52" stroke-width="17" stroke-linejoin="round" opacity=".35"/><path d="M85 69v54L130 96z" fill="#fff" stroke="#fff" stroke-width="17" stroke-linejoin="round"/></g>`
    + `<g fill="#fff">${star(26, 40, 17, 0)}${star(178, 52, 13, .5)}${star(166, 168, 17, 1)}</g>`);
}
