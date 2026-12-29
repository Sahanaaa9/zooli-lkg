/* All lessons in this classroom. To add one: write js/lessons/<name>.js and add it here. */
import counting from './counting.js';
import letterA from './letter-a.js';
import colours from './colours.js';
import shapes from './shapes.js';
import seed from './seed.js';
import kannadaA from './kannada-a.js';
/* the second group: listening, order, puzzles, memory, sorting, reasoning, patterns */
import listen from './listen.js';
import sequence from './sequence.js';
import missing from './missing.js';
import memory from './memory.js';
import sort from './sort.js';
import odd from './odd.js';
import pattern from './pattern.js';
/* an adventure in a landscape instead of on the board */
import dayNight from './day-night.js';

export const LESSONS = Object.fromEntries([counting, letterA, colours, shapes, seed, kannadaA,
  listen, sequence, missing, memory, sort, odd, pattern, dayNight].map(l => [l.id, l]));
export const ORDER = Object.keys(LESSONS);
