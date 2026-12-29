/* A little landscape that can be any time of day: sky, clouds, stars, hills, a house and a tree.
   One number, t, sets it all: 0 is a bright day, about .7 is sunset, 1 is night. The sun and the moon hang between sky and hills, so they can sink behind them. */
import { calm } from './fx.js';

const clamp = v => Math.max(0, Math.min(1, v)), smooth = v => { v = clamp(v); return v * v * (3 - 2 * v); };
const cloud = (x, y, z, t) => `<g class="drifting" style="animation-duration:${t}s"><g transform="translate(${x} ${y}) scale(${z})"><ellipse rx="74" ry="28"/><circle cx="-26" cy="-20" r="30"/><circle cx="18" cy="-30" r="38"/></g></g>`;
const dots = Array.from({ length: 64 }, (_, i) => `<circle class="${i % 3 ? '' : 'tw'}" style="animation-delay:${-i % 7 * .4}s" cx="${i * 197 % 1000}" cy="${i * 131 % 370 + 10}" r="${[1.8, 2.6, 3.6][i % 3]}"/>`).join('');
const back = `<i class="sky day"></i><i class="sky dusk"></i><i class="sky dark"></i>
  <svg class="dots" viewBox="0 0 1000 600" preserveAspectRatio="xMidYMin slice" fill="#fff">${dots}</svg>
  <svg class="clouds" viewBox="0 0 1000 600" preserveAspectRatio="xMidYMin slice" fill="#fff">${cloud(190, 120, .9, 46)}${cloud(500, 70, .6, 60)}${cloud(800, 150, 1, 52)}</svg>`;
const FAR = 'M0 78Q180 0 390 58T760 34T1000 70V300H0z', NEAR = 'M0 150Q240 74 520 132T1000 112V300H0z';
const tuft = (x, y) => `<path d="M${x} ${y}q-3-16-12-22M${x + 3} ${y}v-28M${x + 6} ${y}q3-16 13-20" stroke="#3f9f3c" stroke-width="5" fill="none" stroke-linecap="round"/>`;
const bloom = (x, y, c) => `<g transform="translate(${x} ${y})">${[0, 72, 144, 216, 288].map(a => `<circle cy="-9" r="7" transform="rotate(${a})" fill="${c}"/>`).join('')}<circle r="5.500" fill="#fff3a8"/></g>`;
const land = `<svg viewBox="0 0 1000 300" preserveAspectRatio="none"><path d="${FAR}" fill="#9be067"/><path d="${NEAR}" fill="#6cc84f"/></svg>
  <svg viewBox="0 0 1000 300" preserveAspectRatio="xMidYMax slice">${[[90, 230], [330, 200], [610, 250], [930, 220], [470, 280]].map(a => tuft(...a)).join('')}${[[180, 260, '#ff8fb5'], [400, 240, '#fff'], [560, 200, '#ffc93f'], [700, 270, '#ff8fb5'], [860, 262, '#fff'], [510, 262, '#d6a2ff']].map(a => bloom(...a)).join('')}</svg>
  <svg class="glowing" viewBox="0 0 1000 300" preserveAspectRatio="none"><path d="${FAR}" fill="#ff7a4f"/></svg><svg class="shade" viewBox="0 0 1000 300" preserveAspectRatio="none"><path d="${FAR}" fill="#152463"/></svg>`;

/** where the sun or the moon is, p (0…1) of its way over the sky: it comes up on the left and sinks on the right */
export const arc = p => [10 + 80 * p, 72 - 53 * Math.sin(Math.PI * p)];

/** o: t, split (the left half is day, the right half is night), house (false leaves the house and the tree out) */
export function world(s, { t = 0, split = false, house = true } = {}) {
  s.ui.host.classList.add('outdoors'); s.el.classList.add('world');
  const whole = (html, z, cls) => s.put(html, { cls: 'whole ' + cls, z, from: 'none' });
  const sky = whole(back, 0, 'skies' + (split ? ' split' : '')), hills = whole(`<div class="land${split ? ' split' : ''}">${land}</div>`, 2, 'hills');
  const homes = house ? [s.put('<img src="assets/img/house.webp" alt="" draggable="false"><i class="lit" style="left:33%;top:37%"></i><i class="lit" style="left:16%;top:70%"></i><i class="lit" style="left:73%;top:66%"></i>', { at: [13, 68, 20, 69], w: 32, h: 26.5, z: 3, cls: 'dims', from: 'none' }), s.put('k_tree', { at: [88, 63, 84, 65], w: 36, h: 32, z: 3, cls: split ? 'dims late' : 'dims', from: 'none' })] : [];
  const w = {
    t, sky, hills, homes, moving: 0,
    set(v) {
      w.t = v = clamp(v); const night = smooth((v - .62) / .38), dusk = smooth(1 - Math.abs(v - .68) / .3);
      s.el.style.setProperty('--night', night.toFixed(3)); s.el.style.setProperty('--dusk', dusk.toFixed(3));
    },
    /** slides to another time of day */
    to(v, ms = 2600) {
      const from = w.t, me = ++w.moving; if (calm) { w.set(v); return s.wait(60); }
      return new Promise(done => { let t0; const f = n => { if (!s.alive || me !== w.moving) return; t0 = t0 || n; const k = Math.min(1, (n - t0) / ms); w.set(from + (v - from) * smooth(k)); s.lastTouch = performance.now(); k < 1 ? requestAnimationFrame(f) : done(); }; requestAnimationFrame(f); });
    },
    /** the sun ('sun') or the moon ('moon'), behind the hills. o: as put() */
    light(name, o) { return s.put(name, { w: 30, z: 1, from: 'none', button: true, label: name, idle: 'float', cls: 'light ' + name, ...o }); }
  };
  w.set(split ? 0 : t); return w;
}

/* two banks of cloud that close over the picture, and open again */
const bank = `<svg viewBox="0 0 600 600" preserveAspectRatio="xMaxYMid slice"><path d="M-900 -40H470V640H-900z" fill="#fff"/>${[[470, 20, 90], [500, 130, 80], [470, 240, 98], [505, 350, 84], [470, 460, 98], [495, 580, 90]].map(([x, y, r]) => `<circle cx="${x}" cy="${y}" r="${r}" fill="#fff"/>`).join('')}${[[180, 90, 70], [330, 200, 86], [120, 320, 90], [350, 430, 76], [200, 540, 80], [20, 180, 80]].map(([x, y, r]) => `<circle cx="${x}" cy="${y}" r="${r}" fill="#e6f2ff"/><circle cx="${x - 5}" cy="${y - 10}" r="${r}" fill="#fff"/>`).join('')}</svg>`;
export function curtain(s) {
  const e = s.put(`<i class="bank l">${bank}</i><i class="bank r">${bank}</i>`, { cls: 'whole banks', z: 20, from: 'none' });
  return { close() { s.sfx.whoosh(); e.classList.add('shut'); return s.wait(calm ? 60 : 1300); }, open() { s.sfx.whoosh(); e.classList.remove('shut'); return s.wait(calm ? 60 : 1300); } };
}

/** a small round window onto the day or the night */
export const pane = night => `<svg viewBox="0 0 120 120"><defs><clipPath id="pn${+night}"><circle cx="60" cy="60" r="52"/></clipPath></defs><g clip-path="url(#pn${+night})"><path d="M0 0H120V120H0z" fill="${night ? '#24338a' : '#7fd0ff'}"/>${night ? '<g fill="#fff"><circle cx="26" cy="34" r="2.500"/><circle cx="46" cy="20" r="2"/><circle cx="40" cy="52" r="2"/><circle cx="98" cy="66" r="2.500"/></g>' : '<g fill="#fff"><ellipse cx="34" cy="40" rx="17" ry="8"/><circle cx="36" cy="34" r="9"/></g>'}<image href="assets/img/${night ? 'moon' : 'sun'}.webp" x="56" y="18" width="42" height="42"/><path d="M0 84Q34 64 66 80T120 76V120H0z" fill="${night ? '#2c6a63' : '#7fd05a'}"/></g><circle cx="60" cy="60" r="53" fill="none" stroke="#fffdf5" stroke-width="8"/></svg>`;

/* two friends of the night, drawn to sit beside the painted animals */
export const owl = `<svg viewBox="0 0 200 220"><defs><radialGradient id="ow1" cx=".4" cy=".3" r=".8"><stop offset="0" stop-color="#c08a56"/><stop offset="1" stop-color="#80502a"/></radialGradient><radialGradient id="ow2" cx=".5" cy=".35" r=".7"><stop offset="0" stop-color="#ffeccb"/><stop offset="1" stop-color="#e3b981"/></radialGradient></defs>
  <g stroke="#4e2f17" stroke-width="4" stroke-linejoin="round" stroke-linecap="round"><path d="M10 196Q100 184 190 196Q196 206 188 210Q100 200 14 211Q4 206 10 196z" fill="#8a5a34"/><path d="M80 178L72 200L100 186L128 200L120 178z" fill="#6f4423"/>
  <path d="M44 58Q32 30 38 8Q58 14 72 30Q100 20 128 30Q142 14 162 8Q168 30 156 58Q178 96 168 136Q156 190 100 192Q44 190 32 136Q22 96 44 58z" fill="url(#ow1)"/><path d="M62 112Q100 96 138 112Q146 176 100 184Q54 176 62 112z" fill="url(#ow2)" stroke-width="3"/>
  <path d="M34 104Q10 138 34 176Q56 160 54 118z" fill="#8d5a30"/><path d="M166 104Q190 138 166 176Q144 160 146 118z" fill="#8d5a30"/></g>
  <g stroke="#c0905a" stroke-width="4" fill="none" stroke-linecap="round"><path d="M76 132q8 8 16 0M108 132q8 8 16 0M92 148q8 8 16 0M76 162q8 8 16 0M108 162q8 8 16 0"/></g>
  <g stroke="#4e2f17" stroke-width="4"><circle cx="70" cy="76" r="30" fill="#ffe9c2"/><circle cx="130" cy="76" r="30" fill="#ffe9c2"/></g><g class="blinks"><circle cx="71" cy="77" r="20" fill="#ffb92e"/><circle cx="129" cy="77" r="20" fill="#ffb92e"/><circle cx="73" cy="77" r="13" fill="#2a1a10"/><circle cx="127" cy="77" r="13" fill="#2a1a10"/><circle cx="78" cy="71" r="5" fill="#fff"/><circle cx="132" cy="71" r="5" fill="#fff"/></g>
  <path d="M90 92Q100 86 110 92Q108 108 100 114Q92 108 90 92z" fill="#ff9d2e" stroke="#4e2f17" stroke-width="4" stroke-linejoin="round"/><g fill="#ff9e8a" opacity=".45"><ellipse cx="48" cy="104" rx="10" ry="6"/><ellipse cx="152" cy="104" rx="10" ry="6"/></g>
  <g fill="#ff9d2e" stroke="#4e2f17" stroke-width="3.500"><path d="M72 184q-6 14 2 18q8 2 8-4q2 6 9 4q8-4 1-18z"/><path d="M108 184q-7 14 1 18q7 2 9-4q0 6 8 4q8-4 2-18z"/></g></svg>`;
export const firefly = `<svg viewBox="0 0 200 200"><defs><radialGradient id="ff1"><stop offset="0" stop-color="#fffbc4"/><stop offset=".4" stop-color="#ffe94d" stop-opacity=".75"/><stop offset="1" stop-color="#ffe94d" stop-opacity="0"/></radialGradient><radialGradient id="ff2" cx=".4" cy=".3" r=".8"><stop offset="0" stop-color="#fffde0"/><stop offset="1" stop-color="#ffd21f"/></radialGradient></defs>
  <circle class="lamp" cx="66" cy="132" r="64" fill="url(#ff1)"/><g stroke="#4a2c1a" stroke-width="4" stroke-linejoin="round" stroke-linecap="round"><path d="M100 78Q62 14 38 34Q26 56 92 92z" fill="#dff3ff" opacity=".92"/><path d="M116 76Q112 6 142 12Q166 28 126 88z" fill="#eef9ff" opacity=".92"/>
  <ellipse cx="72" cy="126" rx="40" ry="28" transform="rotate(-38 72 126)" fill="url(#ff2)"/><path d="M58 104Q78 108 88 132M44 122Q60 128 70 148" fill="none" stroke="#d99a00"/><ellipse cx="110" cy="96" rx="27" ry="24" fill="#8a4b2c"/><circle cx="142" cy="78" r="30" fill="#d9603f"/><path d="M134 50Q128 26 112 24M152 50Q160 28 176 30" fill="none"/><circle cx="111" cy="23" r="5" fill="#4a2c1a"/><circle cx="177" cy="30" r="5" fill="#4a2c1a"/></g>
  <circle cx="136" cy="76" r="9" fill="#2a1a10"/><circle cx="159" cy="76" r="8" fill="#2a1a10"/><circle cx="139" cy="72" r="3.200" fill="#fff"/><circle cx="162" cy="72" r="3" fill="#fff"/><path d="M142 91q7 7 14 0" stroke="#4a2c1a" stroke-width="3.500" fill="none" stroke-linecap="round"/><circle cx="126" cy="89" r="5" fill="#ff9e8a" opacity=".7"/></svg>`;
