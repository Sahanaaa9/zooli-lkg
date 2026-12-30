/* All lessons in this classroom. To add one: write js/lessons/<name>.js and add it here. */
import counting from './counting.js';
import letterA from './letter-a.js';
/* colours.js, shapes.js, seed.js, sequence.js, missing.js, odd.js and pattern.js are finished lessons that are taken out for now; to bring one back, import it and add it to the list */
import kannadaA from './kannada-a.js';
/* the second group: listening, memory, sorting */
import listen from './listen.js';
import memory from './memory.js';
import sort from './sort.js';
/* other ways of learning, one demonstration of each; the engines are in js/ways. zoo.js (the first zoo trip), detective.js, little-cloud.js, shopkeeper.js and day-night.js (an adventure in a landscape) are taken out for now; to bring one back, add it here and give it a tile in js/home.js */
import zooAnimals from './zoo-animals.js';
import moveCount from './move-count.js';

export const LESSONS = Object.fromEntries([counting, letterA, kannadaA,
  listen, memory, sort, zooAnimals, moveCount].map(l => [l.id, l]));
export const ORDER = Object.keys(LESSONS);
