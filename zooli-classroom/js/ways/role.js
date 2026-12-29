/* Roleplay. The child has a job, a place of their own and people who need them. This file runs a shop; another job can reuse people(), counter() and the bubble from common.js.
   d = { place, goods: [{ id, art }], people: [{ art, voice, wants: [[id, how many]], coins }] }
   Lines: open, up, sign, box, k_<id> (its name), full, and for person i: hi<i>@voice, few<i>@voice, many<i>@voice, other<i>@voice, bye<i>@voice; pay, coin, close, home. */
import { shuffle, scene, bubble, tapped, upright, calm } from './common.js';
import { dragAll } from '../moves.js';
import { sfx } from '../audio.js';

const awning = `<svg viewBox="0 0 1000 120" preserveAspectRatio="none">${Array.from({ length: 12 }, (_, i) => `<path d="M${i * 84 - 4} 0H${i * 84 + 80}V84Q${i * 84 + 80} 118 ${i * 84 + 38} 118T${i * 84 - 4} 84z" fill="${i % 2 ? '#fffdf5' : '#ff6b5b'}"/>`).join('')}<path d="M0 0H1000V16H0z" fill="#d9483a"/></svg>`;
const crate = p => `<span class="crate"><i>${`<img src="assets/img/${p}.webp" alt="" draggable="false">`.repeat(5)}</i><svg viewBox="0 0 200 130" preserveAspectRatio="none"><path d="M4 44H196L186 126H14z" fill="#d99a55" stroke="#8a5426" stroke-width="5" stroke-linejoin="round"/><path d="M8 70H192M12 98H188" stroke="#8a5426" stroke-width="4"/><path d="M30 44L34 126M170 44L166 126" stroke="#8a5426" stroke-width="4"/></svg></span>`;
const bagArt = '<svg viewBox="0 0 120 130"><path d="M40 34Q40 6 60 6T80 34" fill="none" stroke="#a9682d" stroke-width="6"/><path d="M14 34H106L98 124H22z" fill="#f2c98d" stroke="#a9682d" stroke-width="4" stroke-linejoin="round"/><path d="M60 62c-14-14-30 4 0 28 30-24 14-42 0-28z" fill="#ff5f6e"/></svg>', till = '<svg viewBox="0 0 160 120"><path d="M24 52L40 12H120L136 52z" fill="#7fc8f8" stroke="#2f6fae" stroke-width="5" stroke-linejoin="round"/><rect x="52" y="20" width="56" height="20" rx="5" fill="#eafff0" stroke="#2f6fae" stroke-width="4"/><path d="M10 52H150V112H10z" fill="#4fa3e6" stroke="#2f6fae" stroke-width="5" stroke-linejoin="round"/><path d="M26 72H134V98H26z" fill="#fff3c9" stroke="#2f6fae" stroke-width="4"/><circle cx="80" cy="85" r="5" fill="#2f6fae"/></svg>';
/** how high someone stands so that the counter hides the lower edge of the picture; w is their size */
const stand = (s, w) => upright() ? 66 - w * Math.min(innerWidth / 90, innerHeight / 140) / s.el.clientHeight * 50 : 47;
/** the shop: a street outside, the striped roof, the counter with its crates */
function counter(s, d, empty) {
  scene(s, d.place, { at: '50% 55%' }); s.put(awning, { cls: 'roof', at: [50, 5, 50, 3], w: upright() ? 90 : 150, h: 17, z: 3, from: 'none' }); s.put('<i class="plank"></i>', { cls: 'whole', z: 4, from: 'none' });
  const n = d.goods.length, tall = upright(), w = {}; d.goods.forEach((g, i) => { w[g.id] = s.put(crate(g.art), { at: tall ? [50, 50, 28 + i % 2 * 44, 77 + (i / 2 | 0) * 14] : [14 + i * 72 / (n - 1), 87, 50, 50], w: tall ? 33 : 28, h: tall ? 20 : 19, z: 7, button: true, label: g.id, cls: 'good' + (empty ? ' empty' : ''), delay: i * 90 }); }); return w;
}
/* 1 · roll up the shutter, turn the sign */
export const opening = d => async s => {
  scene(s, d.place, { at: '50% 55%' }); s.put(awning, { cls: 'roof', at: [50, 5, 50, 3], w: upright() ? 90 : 150, h: 17, z: 3, from: 'none' });
  const sh = s.put('<i class="shutter"><b></b></i>', { cls: 'whole shut2', z: 5, from: 'none' }), knob = s.put('<svg viewBox="0 0 120 60"><path d="M12 14V34Q12 50 30 50H90Q108 50 108 34V14" fill="none" stroke="#c78a1d" stroke-width="14" stroke-linecap="round"/><path d="M12 14V34Q12 50 30 50H90Q108 50 108 34V14" fill="none" stroke="#ffd34d" stroke-width="8" stroke-linecap="round"/></svg>', { at: [50, 76, 50, 76], w: 30, h: 15, z: 9, button: true, label: 'Pull up the shutter', cls: 'beat' }); s.ui.caption('Open your shop!'); s.asked = 'open'; s.help(() => knob); let k = 0, busy = false;
  await new Promise(go => { const lift = async () => { if (busy || k > 2) return; busy = true; k++; sfx.chuff(); sh.style.setProperty('--up', k * 33); const h = s.glide(knob, [50, 76 - k * 22, 50, 76 - k * 22], 500); await h; sfx.count(k); busy = false; if (k === 3) { s.help(null); go(); } }; knob.onclick = lift; let y = null; knob.classList.add('drag'); knob.onpointerdown = e => { y = e.clientY; try { knob.setPointerCapture(e.pointerId); } catch { /* old browsers */ } }; knob.onpointermove = e => { if (y !== null && y - e.clientY > 40) { y = e.clientY; lift(); } }; knob.onpointerup = () => { y = null; }; });
  s.leave(knob); s.leave(sh, 600); s.put('<i class="plank"></i>', { cls: 'whole', z: 4, from: 'bottom' }); s.ui.caption(''); await s.say('up'); const sign = s.put('<span class="sign"><b>CLOSED</b><b>OPEN</b></span>', { at: [50, 46, 50, 42], w: 50, h: 24, z: 6, from: 'top', button: true, label: 'The sign', idle: 'sway' }); s.ask('sign'); await tapped(s, sign); sign.classList.add('turned'); sfx.flip(); sfx.note(2); await s.wait(500); s.right(sign, true); await s.say('ready'); await s.praise();
};
/* 2 · a delivery: every thing goes into its own crate */
export const stock = d => async s => {
  const w = counter(s, d, true), tall = upright(), all = shuffle([...d.goods, ...d.goods]), box = s.put('gift', { at: [50, 48, 50, 45], w: 34, z: 5, from: 'left', button: true, label: 'A box' }); s.ask('box'); await tapped(s, box); sfx.pop(); s.sparkle(box, { n: 30 }); s.leave(box); s.ask('sort');
  const items = all.map((g, i) => ({ g, to: w[g.id], el: s.put(g.art, { at: [16 + i * 68 / (all.length - 1), i % 2 ? 52 : 40, 17 + i % 4 * 22, i < 4 ? 30 : 48], w: tall ? 19 : 18, z: 8, idle: 'bob', delay: i * 80, button: true, label: g.id }) })); const n = {};
  await dragAll(s, items, Object.values(w), { stay: false, onWrong: it => s.say('k_' + it.g.id), onPlace: async it => { n[it.g.id] = (n[it.g.id] || 0) + 1; await s.glideTo(it.el, it.to, 260, 0, -.25); s.leave(it.el, 100); if (n[it.g.id] === 2) it.to.classList.remove('empty'); s.act(it.to, 'munch', 400); await s.say('k_' + it.g.id); } }); s.ui.caption(''); await s.say('full'); await s.praise();
};
/* 3 · customers come, ask, and pay */
export const serve = d => async s => {
  const w = counter(s, d), tall = upright(); let heads = 0; const box = s.put(till, { at: [91, 60, 86, 60], w: tall ? 22 : 25, h: tall ? 17 : 19, z: 5, label: 'The till' });
  for (const [i, p] of d.people.entries()) {
    const v = '@' + p.voice, who = s.put(p.art, { at: [38, 47, 30, stand(s, 42)], w: tall ? 42 : 46, z: 3, from: 'left', ms: 1100 }); sfx.bell(); await s.wait(900); s.act(who, 'jump', 400); const ask = bubble(s, [68, 28, 62, 28], p.wants.map(([k, n]) => [d.goods.find(g => g.id === k).art, n]), { w: p.wants.length > 1 ? 56 : 38 }), bag = s.put(bagArt, { at: [60, 60, 58, 59], w: 21, h: 23, z: 6, button: true, label: 'The bag' }); s.asked = 'hi' + i + v; s.ui.caption(s.lesson.lines[s.asked][0]); s.act(who, 'munch', 1200); await s.say(s.asked); if (!i) await s.say('how');
    const has = {}, want = Object.fromEntries(p.wants), inside = []; let busy = false, sold, off; const short = () => p.wants.find(([k, n]) => (has[k] || 0) < n), back = async e => { await s.wait(200); s.leave(e, 300); }; s.help(() => { if (busy) return null; const m = short(); return m ? w[m[0]] : bag; }); const deal = new Promise(r => sold = r);
    for (const g of d.goods) w[g.id].onclick = async () => {
      if (busy || off) return; busy = true; sfx.pop(); const e = s.put(g.art, { at: s.where(w[g.id], 0, -.3), w: 15, z: 9, from: 'none' }); await s.glideTo(e, bag, 420, 0, -.35);
      if (!want[g.id]) { s.wrong(bag); s.act(who, 'no', 500); await s.say('other' + i + v); await back(e); } else if ((has[g.id] || 0) >= want[g.id]) { s.wrong(bag); s.act(who, 'no', 500); await s.say('many' + i + v); await back(e); }
      else { has[g.id] = (has[g.id] || 0) + 1; e.style.zIndex = 5; e.style.setProperty('--w', 11); const q = inside.length; inside.push(e); s.glideTo(e, bag, 260, -.28 + q % 3 * .28, -.4 - (q / 3 | 0) * .2); sfx.count(has[g.id] - 1); s.act(bag, 'munch', 350); await s.say('n' + has[g.id]); if (!short()) { bag.classList.add('beat'); s.ui.caption('Give the bag!'); s.asked = 'give'; await s.say('give'); } }
      busy = false;
    };
    bag.onclick = async () => { if (busy || off) return; busy = true; if (short()) { s.act(who, 'no', 500); s.wrong(bag); await s.say('few' + i + v); busy = false; return; } off = true; s.help(null); sold(); }; await deal; s.ui.caption(''); bag.classList.remove('beat'); [bag, ...inside].forEach(e => s.glideTo(e, who, 550, .3, .22)); s.leave(ask); s.right(who, true); await s.wait(700);
    /* the money goes into the till, coin by coin */
    const coins = Array.from({ length: p.coins }, (_, k) => s.put('coin', { at: [52 + k * 7.5, 65, 40 + k * 13, 62 - k % 2 * 4], w: tall ? 14 : 13, z: 8, delay: k * 130, button: true, label: 'A coin' })); s.ask(i ? 'coin' : 'pay'); let c = 0; s.help(() => coins.find(e => !e.on));
    await new Promise(go => coins.forEach(e => e.onclick = async () => { if (e.on) return; e.on = true; const k = ++c; sfx.coin(); s.glideTo(e, box, 380).then(() => { s.leave(e, 200); s.act(box, 'jump', 350); }); const h = s.say('n' + k); if (k === p.coins) { s.help(null); await h; go(); } })); s.ui.caption(''); heads += p.coins; await s.say('bye' + i + v); [who, bag, ...inside].forEach(e => { e.style.transition = 'left 1s, opacity 1s'; e.style.setProperty('--x', 130); e.style.setProperty('--px', 150); setTimeout(() => e.remove(), 1000); }); Object.values(w).forEach(e => { e.onclick = null; }); await s.wait(900);
  }
  await s.praise();
};
/* 4 · everyone comes to say thank you; the shopkeeper picks something good to eat */
export const closing = d => async s => {
  const w = counter(s, d), es = d.people.map((p, i) => s.put(p.art, { at: [22 + i * 28, 46, 20 + i * 30, stand(s, 30)], w: upright() ? 30 : 38, z: 3, from: 'left', delay: i * 200 })); await s.say('close'); s.ask('snack'); const list = Object.values(w); s.help(() => list[0]);
  const g = await new Promise(go => d.goods.forEach(x => w[x.id].onclick = () => go(x))); s.help(null); s.ui.caption(''); list.forEach(e => e.onclick = null); const e = s.put(g.art, { at: s.where(w[g.id]), w: 20, z: 9 }); await s.glide(e, [50, 45, 50, 45], 600); e.style.setProperty('--w', 42); await s.say('k_' + g.id); for (let i = 0; i < 3; i++) { sfx.munch(); s.act(e, 'munch', 450); await s.wait(450); } s.right(e, true); await s.say('healthy'); es.forEach((x, i) => setTimeout(() => s.act(x, 'jump'), i * 140)); await s.say('bye9@gran'); await s.praise();
};
export { calm };
