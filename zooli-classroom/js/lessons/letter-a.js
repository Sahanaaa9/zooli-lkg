/* English · Letter A
   meet A → build bridges and a castle with A blocks → make a film → trace it → write it into words */
import { INK } from '../stage.js';
import { trace } from '../moves.js';
import { write as chalk, writeWord, sketch, colour, takeChalk, CHALK } from '../board.js';
import { practise } from '../practise.js';
import { build } from '../play-build.js';
import { story } from '../play-story.js';
import { LINES, PRAISE } from '../lines.js';

const lines = {
  ...LINES,
  open: ['Tap the chalk!', 'Hello, hello! Are you ready? Tap the chalk, and watch the magic!'],
  hi: 'Wow! This is the letter A!', tickle: ['Tickle the A!', 'Hee hee! Tickle the A! Tap, tap, tap!'],
  apple: 'Apple!', ant: 'Ant!', arrow: 'Arrow!',
  b1: ['Build a bridge!', 'Oh no, a river! The ant wants the apple! Can you build a bridge? Yes, you can!'], turn: 'Ooh! Tap a block, and it turns!', go: 'Go, little ant! Go, go, go!', splash: 'Splash! Ha ha! Come on, build a little more!', cross1: 'Hooray! It works! You built a bridge!',
  b2: ['A longer bridge!', 'Wow! This river is so wide! What will you build now?'], cross2: 'You did it! Woo hoo! What a clever builder!',
  b3: ['Build anything!', 'Now build anything you like! A castle! A tower! Or a house for the ant!'], top: 'Wow! Look how high! You built a castle!',
  place: ['Pick a place!', "Yay! Let's make a film! Where does your story happen?"], cast: ['Who is in your story?', 'Ooh! Who is in your story? Drag them in, and move them about!'], cast2: ['Add some more!', 'Ooh! And what happens next? Move them about!'],
  ready: 'Is your story ready? Press the big green button!', once: 'Once upon a time,', pl_garden: 'in a green garden,', pl_sea: 'under the deep blue sea,', pl_space: 'far away in space,', pl_palace: 'in a big, beautiful palace,',
  w_ant: 'An ant!', w_apple: 'An apple!', w_arrow: 'An arrow!', w_A: 'The letter A!', w_girl: 'A girl!', w_monkey: 'A monkey!', w_elephant: 'An elephant!', w_butterfly: 'A butterfly!',
  end: 'The end! Hooray! What a wonderful story!', again_: ['', 'That was so much fun! Do you want to add some more?'],
  tr: ['Take the ant to the apple', 'The ant wants the apple! Collect the stars on the way. Put your finger on the green dot, and take the ant along the line.'],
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

/* the ant walks along the letter */
async function write(s) {
  const d = ['M50 0L16 100', 'M50 0L84 100', 'M29 62L71 62'], o = { d, box: '-22 -14 144 132', w: 13, size: 72, at: [50, 57, 50, 52], ink: [INK.red, INK.orange, INK.blue] };
  const apple = s.put('apple', { at: [86, 72, 82, 82], w: 22, idle: 'bob' });
  s.ask('tr'); const t = await trace(s, { ...o, carry: 'ant' }); s.act(t, 'cheer', 800); await s.right(apple); await s.clear();
}

const ALONE = { d: ['M50 2L14 98', 'M50 2L86 98', 'M28 64H72'], colour: INK.yellow };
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
  steps: [lesson, build, story, write, missing]
};
