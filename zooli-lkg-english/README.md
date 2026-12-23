# Zooli LKG: English and Kannada

Playable prototype for LKG children (KTBS syllabus). The home screen is the Tree of Knowledge; every subject has its own house and its own world.

- **English World** with Ollie the owl: 7 worlds, 56 levels
- **Kannada World** with Kesari the lion: 12 lands, 85 levels, all 49 letters
- **Home screen**: welcome by name, the child's friend with stars and coins, a surprise once a day, rhymes, stories and a grown-ups' button
- **Lessons** open in the magic classroom and are taught on the blackboard
- **Rewards**: stars, Zooli Coins, treasure chests, sticker album and store

## Run it
It is a static site with no build step.

    cd app
    python3 -m http.server 8000

Open http://localhost:8000. Opening index.html directly as a file will not work, because the page loads its data with fetch.
The microphone activity needs https or localhost.

## Folders
- `app/index.html`, `style.css`
- `app/core.js`: progress, sound, lip sync, Ollie and Kesari, letter strokes
- `app/activities.js`: one function per kind of activity (story, tap, trace, colour, drag, speak and so on)
- `app/rewards.js`: coins, treasure chests, sticker album, store
- `app/class.js`: the classroom opening and the blackboard
- `app/home.js`: the home screen, rhymes, stories and the daily surprise. To add a subject, add one line to `SUBJECTS`
- `app/screens.js`: learning map, level screen, grown-ups' panel
- `app/zooli.json`, `app/kannada.json`: all lesson content
- `app/a/`: voices, one pack per world
- `app/st/` story pages, `app/sc/` busy scenes, `app/s/` cut-out pictures, `app/r/` rewards, `app/i/` maps, home and characters, `app/v/` films and music
- `source/`: the scripts that made the content, pictures and voices. They use fixed working paths and need the original artwork, so treat them as reference
- `source/tests/`: automatic play-through and checks (Playwright)

Progress is kept in the browser only (`localStorage`, key `zooli1`). Voice recordings are played back once and never stored or sent.

## Credits
Pictures and films made with Google Flow (Nano Banana, Veo). Extra scenery, the classroom and the home objects painted with Stable Diffusion XL.
English voices made with Google Gemini speech. Kesari's Kannada voice made with svara-TTS by Kenpath and Indic-TTS by AI4Bharat, IIT Madras.
Two small shapes in `app/e/` are Microsoft Fluent Emoji (MIT).
