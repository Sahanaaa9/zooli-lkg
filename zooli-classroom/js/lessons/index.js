/* All lessons in this classroom. To add one: write js/lessons/<name>.js and add it here. */
import counting from './counting.js';
import letterA from './letter-a.js';
import colours from './colours.js';
import shapes from './shapes.js';
import seed from './seed.js';
import kannadaA from './kannada-a.js';

export const LESSONS = Object.fromEntries([counting, letterA, colours, shapes, seed, kannadaA].map(l => [l.id, l]));
export const ORDER = Object.keys(LESSONS);
