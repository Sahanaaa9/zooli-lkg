# Zooli Classroom

The teaching part of Zooli on its own, for ages 3 to 6. The class, subject and chapter are already chosen: it opens on the lesson introduction and ends when the lesson is complete. There is no login, home page or menu, and no teaching character.

Everything is taught on a blackboard. A piece of chalk writes and draws while a voice explains; then the child traces, writes alone, and tries the idea out on the same board. A duster wipes it clean for the next activity.

This folder is independent. It uses nothing outside itself, and nothing outside it was changed.

## Run it

- **Windows:** double-click `Start Classroom.bat`. Nothing to install.
- **Anywhere with Node:** `npm start`, then open http://localhost:8095

It has to be opened through one of these, not by double-clicking `index.html`, because browsers block modules and sound files on `file://` pages.

| Address | Opens |
|---|---|
| `/` | the unfinished lesson, or Counting |
| `/?lesson=letter-a` | one lesson (`counting`, `letter-a`, `colours`, `shapes`, `seed`, `kannada-a`) |
| `/?lesson=seed&step=4` | one activity of a lesson |
| `/?lesson=seed&fresh` | a lesson from its beginning |

**For grown-ups:** press and hold the progress dots for one second to jump to any activity.

## The lessons

| Lesson | Activities |
|---|---|
| Counting 1 to 5 | board lesson, trace 1 to 5, count the ducklings, count and write the number alone, feed the animals |
| Letter A | board lesson, trace A, write A alone, find every A, write the missing A into words, does it begin with A? |
| Colours | board lesson, trace pictures in coloured chalk, rub to paint, mix two paints, what colour is it? |
| Shapes | board lesson, count the sides, trace, draw alone, spot them in real things, build a house and rocket |
| A seed grows | board lesson, plant it, what does it need?, water and sun, parts of a plant, trace the plant, put the story in order |
| Kannada ಅ | board lesson, trace ಅ, write ಅ alone, colour it with beads, build words |

When a child writes alone, the drawing may be big, small or crooked; it only has to look like the letter. If it does not, the chalk shows once more how it goes. After three tries a faint letter stays on the board to write over.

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
js/lessons/             one file per lesson; index.js lists them
js/art.js, fx.js        drawn shapes and plants; sparkles and confetti
js/audio.js, lines.js   voice, sounds, music; shared praise
js/progress.js          saved progress
assets/                 copies of existing Zooli pictures and sounds, chalk versions of them, and the voices
tools/, tests/          for developers only; the lessons do not need them
```

## Add a lesson

1. Write `js/lessons/<name>.js`. It exports `id`, `title`, `bg`, `lines` (what is shown and said), `packs` and `steps`, a list of `async (s) => { … }` activities. An activity ends when its function returns. `counting.js` is a good one to copy.
2. Add it to `js/lessons/index.js`.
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

English is one computer-made narrator (Kokoro, voice `af_heart`). Kannada uses the recordings already in Zooli. To remake the English after changing a line:

```
python3 tools/make-voice.py <folder of the kokoro-multi-lang-v1_0 model> [lesson …]
```

It needs `sherpa-onnx` and `ffmpeg`. Words the model says wrongly are corrected in the `SAY` list in that file.

## Chalk drawings

`python3 tools/make-chalk.py apple cat …` turns pictures from `assets/img` into chalk drawings. It needs `pillow` and `numpy`.

## Test

`python3 tests/play.py --size 390x844 --touch --wrong` plays every lesson in a real browser from beginning to end, and makes mistakes on purpose. It needs Playwright, Chrome and the server running.

## Credits

Pictures, music and Kannada recordings: the existing Zooli app. Fonts: Baloo 2 and Baloo Tamma 2, SIL Open Font License (`assets/font/OFL.txt`). Narrator model: Kokoro, Apache 2.0.
