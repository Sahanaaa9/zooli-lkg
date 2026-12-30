# Zooli Classroom

The teaching part of Zooli on its own, for ages 3 to 6. The class, subject and chapter are already chosen: it opens on the lesson introduction and ends when the lesson is complete. It opens on a picture menu; the first tile holds the blackboard lessons, the others are different ways of learning. There is no login.

The six blackboard lessons are taught on a blackboard, without a teaching character. A piece of chalk writes and draws while a voice explains; then a few snapshots come alive, the child plays with the idea, traces, writes alone, and tries the idea out on the same board. A duster wipes it clean for the next activity.

This folder is independent. It uses nothing outside itself, and nothing outside it was changed.

## Run it

- **Windows:** double-click `Start Classroom.bat`. Nothing to install.
- **Anywhere with Node:** `npm start`, then open http://localhost:8095

It has to be opened through one of these, not by double-clicking `index.html`, because browsers block modules and sound files on `file://` pages.

| Address | Opens |
|---|---|
| `/` | the picture menu. A lesson that was not finished carries on where the child stopped |
| `/?lesson=letter-a` | one lesson (`counting`, `letter-a`, `kannada-a`, `listen`, `memory`, `sort`, `zoo-animals`, `move-count`) |
| `/?lesson=seed&step=4` | one activity of a lesson |
| `/?lesson=seed&fresh` | a lesson from its beginning |

**For grown-ups:** press and hold the progress dots for one second to jump to any activity.

## The lessons

| Lesson | Activities |
|---|---|
| Numbers 1 and 2 | meet the numbers on the board, feed the animals exactly that many, trace, count and write the number alone. For the demonstration it stops at 2: `UPTO` in `counting.js` |
| Letter A | meet A and tickle it, trace A and see its three words hop out, write the missing A into words |
| Kannada ಅ | board lesson, colour ಅ with beads, trace it, write it alone, build words, snapshots of those words |

Twelve finished lessons are taken out for now: `colours.js`, `shapes.js`, `seed.js`, `sequence.js`, `missing.js`, `odd.js`, `pattern.js`, `zoo.js` (the first zoo trip), `detective.js`, `little-cloud.js`, `shopkeeper.js` and `day-night.js`. To bring one back, import it in `js/lessons/index.js` and add it to the list; for the last five also add a tile in `js/home.js`; then record its voice again.

Then four more, each with its own colour of board. Every one goes: introduction, demonstration by the hand, the child alone, the same idea used another way, recall.

| Lesson | Introduction | Demonstration | On their own | Used another way | Recall |
|---|---|---|---|---|---|
| Listen and guess | who is behind the bushes? | the radio, together | the radio, with 2, 3, then 4 animals | carry sound boxes to their animals | who is in the barn? (new order) |
| Flip and remember | what is a pair? | two cards at a time | 4, 6, then 8 cards | pairs that belong together | what is gone from the row? |
| Sort it out | each basket has a colour | the apple | nine things, three colours | – | – |

**Zoo animals** (`zoo-animals`) is a visit to the zoo with a guide: pull the gate open; meet the lion, elephant, giraffe, monkey and zebra, each with its own sound and one thing that makes it special (stroke the mane, lift the trunk, stretch the neck, swing, feel the stripes); find out who is hiding; feed them; bring the cub and the calves to their mothers; move like them (no camera); ride the safari jeep past everybody again and win the Zoo Explorer badge. `js/ways/safari.js` is the engine, `js/ways/animals.js` draws the animals from moving parts, `js/ways/zoo-places.js` draws the places. To add an animal: draw it in `animals.js`, add its size in `safari.js`, a recording in `assets/sound/animals`, and its lines in the lesson and in `tools/voice-script.txt`.

**Day and Night Adventure** (`day-night`, taken out for now) happens in one landscape whose sky, light and shadows really change: meet the sun and the moon; pull the sun across the sky and bring out the night; who wakes up by day, who by night; what do we do, and when; a memory game with clouds that hide the picture.

### Five other ways of learning (Zoo animals and Move are on the menu; the others are taken out for now)

Each way is an engine in `js/ways/` that knows nothing about one topic, and one lesson that shows it. Each has its own frame, colours and kind of play.

| Way | Engine | Demonstration | What the child does | What it teaches |
|---|---|---|---|---|
| Virtual field trip | `trip.js` | A visit to the zoo | drives there, looks around a wide place, plays with and photographs six animals, goes on three missions, picks a favourite in the album | animals, their sounds, food and homes |
| Movement | `move.js` | Move and count | stands up and copies a dancing child; no camera and no "done" button: the dancer waits a moment and goes on, a blue arrow shows it once more | counting 1 and 2, the sound of B, left, right, up, down |
| Mystery | `mystery.js` | The animal detective | magnifying glass over shadows, clue cards opened one by one with a guess allowed any time, footprints to follow | animals, fruits (colour, shape, taste), letter B |
| Story | `story.js` | The little cloud | warms the sea, guides the cloud, chooses where it rains (the next page remembers) | how rain happens, what plants need |
| Roleplay | `role.js` | Little Shopkeeper | opens a shop, fills the crates, serves three customers who speak, takes their coins | counting, fruits and vegetables, buying and selling |

To use a way for another topic, copy its lesson file and change the data: `zoo.js` lists its places, animals and missions; `detective.js` its clues and suspects; `shopkeeper.js` its goods and customers; `move-count.js` its numbers, letter and words. A story is a list of pages. A line id that ends in `@girl`, `@boy`, `@man`, `@woman` or `@gran` is recorded in that voice.

The five ways and Day and Night ask for few taps: the child carries, pulls, rubs, slides and moves, and pages turn by themselves. The helpers for this (`sweep`, `rubOver`, `haul`, `swipes`, `roam`) are in `js/ways/common.js`.

There are no timers. Each finished lesson wins a surprise sticker; the six blackboard lessons share one page of stickers.

When a child writes alone, the drawing may be big, small or crooked; common ways to write a number are all accepted, and it gets kinder after each miss. A finger may start a little outside the box. If it looks like something else, the chalk shows once more how it goes, and after two misses every honest try is good.

A wrong answer is never marked as a failure: the thing wobbles, the voice gives a helpful hint and the child tries again. If nothing happens for a while, a hand shows what to do.

## What is where

```
index.html, css/        the page and its look
js/main.js              openClassroom(), and the page's address options
js/player.js            runs a lesson: dots, caption, buttons, resume, celebration
js/stage.js             what one activity can do: put, say, ask, right, wrong, help…
js/board.js             the chalk that writes, draws and colours; the duster
js/moves.js             shared interactions: choose, drag, trace, rub
js/practise.js          writing alone, and deciding if it looks right
js/extras.js, props.js  for the later lessons: demonstrations, filling places, cutting pictures; drawn props and scenery
js/snapshots.js         photos that come alive after the teaching; their movement is in css/snapshots.css
js/play-fireworks.js    the firework painter
js/backdrops.js         the night sky behind it; css/create.css holds the look of both
js/cheers.js            a ring of small stars around every right answer
js/home.js              the picture menu
js/ways/, css/ways.css  the five other ways of learning; common.js holds what they share
js/world.js             the landscape that turns from day to night
js/lessons/             one file per lesson; index.js lists them
js/art.js, fx.js        drawn shapes and plants; sparkles and confetti
js/audio.js, lines.js   voice, sounds, music; shared praise
js/toggles.js           the voice and sound switches on every page
js/progress.js          saved progress
assets/                 copies of existing Zooli pictures and sounds, chalk versions of them, and the voices
tools/, tests/          for developers only; the lessons do not need them
```

## Add a lesson

1. Write `js/lessons/<name>.js`. It exports `id`, `title`, `lines` (what is shown and said), `sticker`, `packs` and `steps`, a list of `async (s) => { … }` activities. An activity ends when its function returns. `counting.js` is a good one to copy.
   Optional: `scene` (chalk scenery from `props.js`) and `group` (lessons of one group share a sticker page).
2. Add it to `js/lessons/index.js`. The order there is the order children play.
3. Make its voice (below). A line without a recording still shows its caption.

Positions are `[x, y, portraitX, portraitY]` in percent, so each activity has a layout for wide and for tall screens.

## Put it into the main app later

The simplest way is an iframe to `zooli-classroom/index.html?lesson=counting`.

To run it in the app's own page, include `css/classroom.css` and call:

```js
import { openClassroom } from './zooli-classroom/js/main.js';
const player = openClassroom(hostElement, {
  lesson: 'counting',
  chain: false,                 // no "next lesson" arrow at the end
  onProgress: p => {},          // { step, steps, done, times, tries }
  onComplete: p => {}
});
player.close();
```

Picture and sound paths are relative to the page (`assets/…`), so the page needs `<base href="…/zooli-classroom/">` or the paths need a prefix. The iframe avoids this.

Progress is kept in `localStorage` under `zooli.classroom.v1`, separate from the main app's own save. Each change also sends a `zooli:progress` event on `window`.

## Voices

Everything the voices say is in `tools/voice-script.txt`, one line each, with tags for the feeling (`[curious]`, `[wow]`, `[happy]`, `[kind]`, `[teach]`) or for the character who speaks (`[elephant]`, `[monkey]`, `[cloud]`, `[gran]` …). The lesson files hold the words on the screen. How to speak:

- invite, do not command ("Can you find our little elephant?"), in short sentences and simple words
- be curious, surprised, happy; joke a little; comfort when something goes wrong
- a row of numbers is said slowly, with a stop after each one
- praise comes from a shuffled pile, and not after every single answer

English is made by the computer (Kokoro): one storyteller with several feelings, and a different voice for each character; see the top of `tools/make-voice.py`. Kannada uses the recordings already in Zooli. After changing a line:

```
python3 tools/make-voice.py <folder of the kokoro-multi-lang-v1_0 model> [lesson …]
```

It needs `sherpa-onnx` and `ffmpeg`. Words the model says wrongly are corrected in the `SAY` list in that file.

## Chalk drawings

`python3 tools/make-chalk.py apple cat …` turns pictures from `assets/img` into chalk drawings. It needs `pillow` and `numpy`.

## Test

`python3 tests/play.py --size 390x844 --touch --wrong` plays every lesson in a real browser from beginning to end, and makes mistakes on purpose. It needs Playwright, Chrome and the server running.

## Credits

Clapping: CC0 recordings from the same collection. *Clap_ses2* and, by AlaskaRobotics, *cheering and clapping crowd 1* and *2*.

Animal sounds: real recordings from freesound.org, all released as CC0 (public domain), taken from the ESC-50 collection by K. J. Piczak and trimmed. Dog: *Buddy Bark* by InDaHouse20. Cat: *cat meow* by tuberatanka. Cow: *Cow mooing in south of France* by felix.blume. Frog: *pond frog* by maphill. Bird: *Song thrush* by urupin. Rooster: *Cock-a-doodle-doo* by cocoricosound.

Zoo animal sounds: freesound.org, all CC0, as trimmed by the Safari-Inc. project (github.com/LasseWo/Safari-Inc.). Lion: *Lion roaring* and monkey: *Affen schreit* by Bidone. Zebra: *Zebras - Grant's Zebra Braying* by TheKingOfGeeks360. Elephant: *Elephant Trumpets Growls* by D.jones. Giraffes are almost silent, so theirs is rustling leaves (*Rustling foliage* by DDT197) and chewing (*horse chewing tree bark* by Yuval).

Pictures, music and Kannada recordings: the existing Zooli app. Fonts: Baloo 2 and Baloo Tamma 2, SIL Open Font License (`assets/font/OFL.txt`). Narrator model: Kokoro, Apache 2.0.
