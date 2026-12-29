/* The picture menu: one big tile for each way of learning, and a shelf with the blackboard lessons behind the first tile. */
import { node, picture } from './stage.js';
import { speak, wake, sfx } from './audio.js';
import { LINES, shown } from './lines.js';
import { read } from './progress.js';
import { LESSONS } from './lessons/index.js';
import { GLASS } from './ways/mystery.js';
import { toggles } from './toggles.js';
import { SIGN } from './ways/common.js';

const board = '<svg viewBox="0 0 120 90"><rect x="4" y="4" width="112" height="76" rx="9" fill="#2f7a60" stroke="#d08a40" stroke-width="7"/><text x="34" y="56" text-anchor="middle" font-family="Baloo 2" font-weight="800" font-size="44" fill="#ff9d90">A</text><text x="84" y="56" text-anchor="middle" font-family="Baloo 2" font-weight="800" font-size="44" fill="#ffe46b">1</text><path d="M20 66q40 8 80 0" stroke="#8fd2ff" stroke-width="4" fill="none" stroke-linecap="round"/></svg>';
/* [lesson, name on the tile, colour, pictures, painted place] */
const TILES = [['zoo', 'Zoo trip', '#ffb53a', ['elephant', 'parrot'], 'jungle'], ['move-count', 'Move', '#ff7fa8', ['a_wavearms'], null], ['detective', 'Detective', '#9c7ae0', ['cat', GLASS], 'treehouse'], ['little-cloud', 'Story', '#4fb8d8', ['k_rainbow'], 'meadow'], ['shopkeeper', 'My shop', '#6cc65a', ['k_fruit', 'grandma'], 'street'], ['day-night', 'Day and night', '#5a6fd0', ['sun', 'moon'], null]];
const art = a => a[0] === '<' ? a : picture(a);

export function openHome(host, open, awake) {
  host.innerHTML = ''; host.className = 'lesson home'; host.lang = 'en'; const wrap = node('div', 'tiles'), title = node('h1', '', shown(LINES.pick)); host.append(node('div', 'homebg'), title, wrap, ...toggles());
  const said = () => speak('pick', shown(LINES.pick), ['shared']); host.onkeydown = null; let woken = awake; host.onpointerdown = () => { wake(); woken = true; }; if (awake) said();
  const tile = (html, name, colour, tap, done, cls = '') => { const b = node('button', 'tile1 ' + cls, `<span class="pic">${html}</span><b>${name}</b>${done ? `<i class="won">${picture('star')}</i>` : ''}`); b.style.setProperty('--c', colour); b.setAttribute('aria-label', name); b.onclick = () => { wake(); sfx.pop(); tap(); }; return b; };
  const main = () => { title.textContent = shown(LINES.pick); wrap.className = 'tiles'; const first = Object.values(LESSONS).filter(l => !TILES.some(t => t[0] === l.id));
    wrap.replaceChildren(tile(board, 'Blackboard', '#3b8d6f', shelf, first.every(l => read(l.id).done), 'chalky'), ...TILES.map(([id, name, c, pics, place]) => { const b = tile((place ? `<img class="cover" src="assets/scene/${place}.webp" alt="">` : '') + pics.map(art).join(''), name, c, () => open(id), read(id).done, 'n' + pics.length + ' t-' + id); return b; })); };
  const shelf = () => { title.textContent = 'Blackboard lessons'; wrap.className = 'tiles many'; const back = node('button', 'tile1 back', `<span class="pic">${SIGN.left}</span><b>Back</b>`); back.onclick = () => { sfx.tap(); main(); };
    wrap.replaceChildren(back, ...Object.values(LESSONS).filter(l => !TILES.some(t => t[0] === l.id)).map(l => tile(art(l.sticker), (l.lang === 'kn' ? 'Kannada ' : '') + l.title, '#3b8d6f', () => open(l.id), read(l.id).done, 'n1 chalky'))); };
  main();
}
