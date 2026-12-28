/* Listen and guess · Who makes that sound? The recordings are real animals (see README, Credits)
   meet the animals behind the bushes → watch once, try once → the radio plays, find the animal → carry sound boxes to their animals → who is in the barn? */
import { shuffle } from '../stage.js';
import { choose, dragAll } from '../moves.js';
import { bush, radio, soundBox, barn, rooster, scene } from '../props.js';
import { demo, grid, row } from '../extras.js';
import { LINES, PRAISE } from '../lines.js';

const ALL = ['dog', 'cow', 'cat', 'frog', 'bird', 'rooster'], PIC = { bird: 'bluebird', rooster: rooster() }, pic = k => PIC[k] || k;
const lines = {
  ...LINES,
  open: ['Tap a bush!', 'Ooh! Someone is hiding! Tap a bush, and listen!'], more: ['Tap another bush!', 'Ooh! Who else is hiding? Tap another bush!'],
  is_dog: 'A dog! The dog says woof!', is_cow: 'A cow! The cow says moo!', is_cat: 'A cat! The cat says meow!', is_frog: 'A frog! The frog says ribbit!', is_bird: 'A bird! The bird sings and tweets!', is_rooster: 'A rooster! He says cock a doodle doo!',
  met: "Hooray! Now you know all six friends! Let's play!",
  show: ['Watch and listen', 'The radio plays a sound. First we listen. Then we find the animal.'], heard: 'I heard moo! That is the cow.', turn: ['Who is it? Tap!', 'Yay, your turn! Who makes this sound?'],
  who: ['Who makes this sound?', 'Ooh, listen! Who makes this sound?'], listen: ['Listen! Who is it?', 'Listen well!'],
  b_dog: 'Yes, the dog!', b_cow: 'Yes, the cow!', b_cat: 'Yes, the cat!', b_frog: 'Yes, the frog!', b_bird: 'Yes, the bird!', b_rooster: 'Yes, the rooster!',
  n_dog: 'That is the dog. The dog sounds like this.', n_cow: 'That is the cow. The cow sounds like this.', n_cat: 'That is the cat. The cat sounds like this.', n_frog: 'That is the frog. The frog sounds like this.', n_bird: 'That is the bird. The bird sounds like this.', n_rooster: 'That is the rooster. The rooster sounds like this.',
  boxes: ['Tap a box. Then give it to its animal!', 'Wow, the sounds are locked in boxes! Tap a box to hear it! Then carry it to its animal!'], notme: 'Not this one. Tap the box and listen again.',
  barn: ['Who is in the barn?', 'Knock knock! Who is in the barn? Listen!'], end: 'Wow! You remembered every sound! What super ears you have!'
};
/* the radio (or barn) plays, and the speaker button plays it again */
const playing = (s, from, k) => { s.replay = () => sound(s, from, k); return s.replay(); };
async function sound(s, from, k) { from?.classList.add('playing'); s.act(from, 'grow', 500); const ok = s.hear(k); ok.then(() => from?.classList.remove('playing')); return ok; }
const friend = (s, k, at, w, o = {}) => s.put(pic(k), { at, w, button: true, label: k, idle: 'bob', ...o });

/* 1 · six bushes, six voices: first the sound, then who it was */
async function meet(s) {
  const at = grid(6, { wide: 3, tall: 2, gap: 31, y: 55, dy: 35, pgap: 46, py: 56, pdy: 26 }); let busy = false, left = 6, done; const all = new Promise(r => done = r);
  s.ui.caption('Tap a bush!'); s.asked = 'open';
  const spots = shuffle(ALL).map((k, i) => {
    const a = at[i], up = [a[0], a[1] - 7, a[2], a[3] - 5], e = friend(s, k, up, 26, { from: 'none', idle: '' }); e.style.visibility = 'hidden';
    const b = s.put(bush(), { at: [a[0], a[1] + 4, a[2], a[3] + 2], w: 36, h: 23, z: 3, delay: i * 90, button: true, label: 'bush' }), it = { k, b, e };
    b.onclick = async () => {
      if (busy || it.on) return busy || s.act(b, 'no'); busy = it.on = true; s.sfx.pop(); b.classList.add('rustle'); s.asked = 'more';
      await s.wait(350); await s.hear(k); await s.wait(150);
      e.style.visibility = ''; e.style.zIndex = 4; s.sfx.boing(); s.act(e, 'jump', 700); s.sparkle(e, { n: 20 }); s.glide(b, [a[0], a[1] + 11, a[2], a[3] + 7], 400);
      await s.say('is_' + k); s.act(e, 'cheer', 700); await s.hear(k);
      e.onclick = () => { if (busy) return; s.act(e, 'jump'); s.hear(k); };
      busy = false; if (--left) s.ask('more'); else { s.help(null); done(); }
    }; return it;
  });
  s.help(() => !busy && spots.find(x => !x.on)?.b); await all; s.ui.caption(''); spots.forEach((x, i) => setTimeout(() => s.act(x.e, 'jump'), i * 100)); await s.say('met');
}

/* 2 · the hand shows how, then one together */
async function show(s) {
  const r = s.put(radio(), { at: [50, 37, 50, 33], w: 38, h: 32, cls: 'radio' }), a = friend(s, 'cow', [30, 76, 28, 70], 32), b = friend(s, 'dog', [70, 76, 72, 70], 32);
  await s.ask('show'); await sound(s, r, 'cow'); await s.wait(300); await demo(s, a); s.right(a, true); await s.say('heard'); await s.wait(300); s.leave(a); s.leave(b); await s.wait(400);
  const two = shuffle(['cat', 'frog']).map((k, i) => ({ k, ok: k === 'cat', el: friend(s, k, [[30, 76, 28, 70], [70, 76, 72, 70]][i], 32) }));
  await s.ask('turn'); playing(s, r, 'cat'); await choose(s, two, { onWrong: o => explain(s, r, o.k), onRight: o => s.say('b_' + o.k) }); await s.praise();
}
const explain = async (s, r, k) => await s.say('n_' + k) && await s.hear(k) && (await s.wait(350), true);

/* 3 · the radio plays, and there are more and more animals to choose from */
async function guess(s) {
  const r = s.put(radio(), { at: [50, 34, 50, 31], w: 34, h: 29, cls: 'radio', button: true, label: 'Radio', tap: () => s.replay?.() }), order = shuffle(ALL).slice(0, 5);
  for (const [i, k] of order.entries()) {
    const n = i < 1 ? 2 : i < 3 ? 3 : 4, ks = shuffle([k, ...shuffle(ALL.filter(x => x !== k)).slice(0, n - 1)]), at = grid(n, { wide: 4, tall: n === 3 ? 3 : 2, gap: n > 3 ? 23 : 28, y: 75, pgap: n === 3 ? 31 : 44, py: 70, pdy: 25 });
    const os = ks.map((x, j) => ({ k: x, ok: x === k, el: friend(s, x, at[j], n === 3 ? 27 : 31, { delay: j * 100 }) }));
    await s.ask('who'); playing(s, r, k);
    await choose(s, os, { onWrong: o => explain(s, r, o.k), onRight: async o => { await s.say('b_' + k); s.act(o.el, 'jump'); await s.hear(k); } });
    if (i % 2) await s.praise(); os.forEach(o => s.leave(o.el)); await s.wait(420);
  }
}

/* 4 · the same idea the other way round: the sound is in the hand, and it goes to its animal */
async function boxes(s) {
  const mix = shuffle(ALL);
  for (const [i, ks] of [mix.slice(0, 3), mix.slice(3)].entries()) {
    const at = row(3, { gap: 30, y: 40, pgap: 32, py: 36 }), low = row(3, { gap: 26, y: 82, pgap: 31, py: 78 }), cs = shuffle(['red', 'blue', 'green']);
    const pals = ks.map((k, j) => ({ k, el: friend(s, k, at[j], 30, { delay: j * 100 }) }));
    const items = shuffle(ks).map((k, j) => ({ k, to: pals.find(p => p.k === k).el, el: s.put(soundBox(cs[j]), { at: low[j], w: 22, delay: 300 + j * 100, button: true, label: 'Sound box' }) }));
    items.forEach(it => it.el.addEventListener('click', () => { if (!it.el.dataset.done) { s.act(it.el, 'grow'); s.hear(it.k); } }));
    if (i) s.ask('boxes'); else await s.ask('boxes');
    await dragAll(s, items, pals.map(p => p.el), { snap: [0, .42], onWrong: async (it) => { if (await s.say('notme')) s.hear(it.k); }, onPlace: async it => { s.sfx.pop(); s.act(it.to, 'cheer', 800); s.leave(it.el, 300); await s.say('b_' + it.k); await s.hear(it.k); } });
    await s.praise(); await s.clear();
  }
}

/* 5 · all six, in a new order, with nothing to look at but closed doors */
async function recall(s) {
  const b = s.put(barn(), { at: [50, 41, 50, 36], w: 42, h: 35, cls: 'barn radio', button: true, label: 'Barn', tap: () => s.replay?.() }), at = grid(6, { wide: 6, tall: 3, gap: 16, y: 83, pgap: 31, py: 72, pdy: 19 });
  const os = ALL.map((k, i) => ({ k, home: at[i], el: friend(s, k, at[i], 22, { delay: i * 80 }) }));
  for (const [i, k] of shuffle(ALL).entries()) {
    os.forEach(o => { o.ok = o.k === k; o.el.classList.remove('dim', 'glow'); });
    await s.ask(i ? 'listen' : 'barn'); playing(s, b, k);
    await choose(s, os, { onWrong: o => explain(s, b, o.k), onRight: async o => {
      b.classList.add('open'); o.el.style.zIndex = 5; const h = s.say('b_' + k); await s.glideTo(o.el, b, 500, 0, .2); await h; s.act(o.el, 'jump'); await s.hear(k); s.glide(o.el, o.home, 450); await s.wait(300); b.classList.remove('open'); s.tag(o.el, '★');
    } });
  }
  os.forEach((o, i) => { o.el.classList.remove('dim'); setTimeout(() => s.act(o.el, 'cheer', 800), i * 120); }); await s.say('end');
}

export default {
  id: 'listen', title: 'Listen and guess', subject: 'Animal sounds', group: 2, lang: 'en', packs: ['listen', 'shared'],
  lines, praise: PRAISE, sticker: 'dog', scene: scene.meadow, steps: [meet, show, guess, boxes, recall]
};
