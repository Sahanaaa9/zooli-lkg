/* English · Letter A
   meet A → trace it → write it into words */
import { INK } from '../stage.js';
import { trace, popOut } from '../moves.js';
import { write as chalk, writeWord, sketch, colour, takeChalk, CHALK } from '../board.js';
import { practise } from '../practise.js';
import { LINES, PRAISE } from '../lines.js';

const lines = {
  ...LINES,
  open: ['Tap the chalk!', 'Hello, hello! Are you ready? Tap the chalk, and watch the magic!'],
  hi: 'Wow! This is the letter A!', tickle: ['Tickle the A!', 'Hee hee! Tickle the A! Tap, tap, tap!'],
  apple: 'Apple!', ant: 'Ant!', arrow: 'Arrow!',
  tr: ['Write the A', "Let's write the letter A! Start at the green dot."],
  x_ant: ['Write the missing A', 'Oh no! The word ant has lost its first letter! Write the A!'], x_apple: ['Write the missing A', 'Ooh! Apple needs its A! Write it!'], x_arrow: ['Write the missing A', 'One more! Arrow needs its A too!']
};
const A_THINGS = { apple: 'apple', ant: 'ant', k_arrow: 'arrow' };

/* on the board: a quick look at A, written while its name is said */
async function lesson(s) {
  await takeChalk(s);
  const A = await chalk(s, { d: ['M50 2L16 98', 'M50 2L84 98', 'M29 64H71'], box: [0, -8, 100, 116], line: 13, w: 66, at: [50, 54, 50, 48], colour: [CHALK.red, CHALK.orange, CHALK.blue], ms: 420, button: true, label: 'A' });
  s.sfx.magic(); s.sparkle(A, { n: 40 }); s.act(A, 'cheer', 800); await s.say('hi');
  s.help(() => A); s.ask('tickle'); let n = 0; await new Promise(go => A.onclick = () => { n++; s.act(A, ['jump', 'spin', 'cheer'][n % 3]); s.sfx.boing(); s.sparkle(A, { n: 14 }); if (n === 3) go(); }); s.help(null); await s.wait(500); await s.clear();
}

/* trace A, and the three A words hop out of it */
async function write(s) {
  const d = ['M50 0L16 100', 'M50 0L84 100', 'M29 62L71 62'], o = { d, box: '-22 -14 144 132', w: 13, size: 72, at: [50, 57, 50, 52], ink: [INK.red, INK.orange, INK.blue] };
  s.ask('tr'); const t = await trace(s, o); s.act(t, 'cheer', 800); s.ui.caption(''); const w = Object.keys(A_THINGS); await popOut(s, w, i => s.say(A_THINGS[w[i]])); await s.right(t); await s.clear();
}

/* every way a small child may write it: a pointed, round or flat top, the bar high or low, and the small a */
export const ALONE = { d: ['M50 2L14 98', 'M50 2L86 98', 'M28 64H72'], colour: INK.yellow, easy: true, quest: true,
  also: [['M16 98V40C16 -10 84 -10 84 40V98', 'M18 60H82'], ['M36 4L14 98', 'M36 4H64L86 98', 'M26 60H74'], ['M50 2L14 98', 'M50 2L86 98', 'M18 84H82'], ['M50 2L14 98', 'M50 2L86 98', 'M36 40H64'], ['M76 44C64 24 18 26 18 65C18 102 66 104 76 76', 'M78 32V98'], ['M24 26C30 0 78 2 78 36V98', 'M78 52C50 46 22 52 22 76C22 102 66 102 78 78']],
  not: [['M12 4H88V96H12Z'], ['M50 2L10 98H90Z'], ['M50 2A45 48 0 1 0 50.100 2'], ['M15 2V98', 'M85 2V98', 'M15 50H85'], ['M20 2V98', 'M20 2C86 0 86 50 20 50C96 50 96 98 20 98']] };
/* words with a hole in them: write the missing A */
async function missing(s) {
  for (const [k, rest] of [['ant', 'nt'], ['apple', 'pple'], ['k_arrow', 'rrow']]) {
    const w = A_THINGS[k], pic = await sketch(s, k, { at: [12, 46, 50, 26], w: 27, ms: 700 }); await writeWord(s, rest, { at: rest.length > 2 ? [68, 68, 75, 65] : [65, 67, 69, 65], h: rest.length > 2 ? 15 : 21, ms: 700 });
    s.ask('x_' + w); const e = await practise(s, { ...ALONE, at: [38, 60, 28, 60], size: 46 });
    colour(s, pic); s.act(pic, 'cheer', 800); s.right(e, true); await s.say(w); await s.wait(300); await s.clear();
  }
  await s.praise();
}

export default {
  id: 'letter-a', title: 'Letter A', subject: 'English', lang: 'en', packs: ['letter-a', 'shared'],
  lines, praise: PRAISE, sticker: 'kite',
  steps: [lesson, write, missing]
};
