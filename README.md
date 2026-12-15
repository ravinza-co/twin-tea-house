# The Twin Tea House

[![make.fun · best-spot-the-difference-game-20261215-0400](https://make.fun/badge/best-spot-the-difference-game-20261215-0400.svg)](https://make.fun/bounty/best-spot-the-difference-game-20261215-0400?utm_source=github&utm_medium=readme&utm_campaign=best-spot-the-difference-game-20261215-0400)
[![rank](https://make.fun/badge/best-spot-the-difference-game-20261215-0400/ravinza-co/twin-tea-house/rank.svg)](https://make.fun/bounty/best-spot-the-difference-game-20261215-0400/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=best-spot-the-difference-game-20261215-0400)
[![reward](https://make.fun/badge/best-spot-the-difference-game-20261215-0400/ravinza-co/twin-tea-house/reward.svg)](https://make.fun/bounty/best-spot-the-difference-game-20261215-0400?utm_source=github&utm_medium=readme&utm_campaign=best-spot-the-difference-game-20261215-0400)

A spot-the-difference game in three painted rooms. Every picture has a
twin, and every twin quietly changed seven things: the moon drifted, a
lantern turned teal, the house cat slipped away. Click either picture
where they differ before the clock runs out.

## Run it

```sh
node serve.ts
# open http://localhost:8097
```

Hand in the entry files the way the grader does:

```sh
mkdir -p out && MAKEFUN_OUTPUT_DIR=out node main.ts
```

Run the local proof (clickable differences, counter, hint pills, timer,
streak scoring, full three-level win):

```sh
node --test test/spot.test.mjs
```

## How it plays

- Three levels, seven differences each: **The Twin Tea House** (dusk
  interior, round moon window, hanging lanterns, a sleeping cat),
  **Harbor at Dawn** (lighthouse, fishing boat, gulls, crates and a
  buoy) and **The Glass Garden** (fountain, topiary, butterflies, a
  birdhouse with a new tenant). Every scene is painted in code — no
  image files, no network.
- The found-counter is always on screen: `FOUND 3 / 7 · 4 LEFT`, beside
  the level progression pills, the timer, the score and the hint pills.
- Found differences ring gold on **both** twins with a green tick, and
  the checklist names what you found ("✓ the sign lost its A").
- Three hint pills per level (click or press H): a pink dashed ring
  pulses around one unfound difference. A wrong click costs 5 seconds
  and breaks your streak; streak finds pay growing bonus points, and
  finishing fast pays a time bonus.
- Clear all three levels for a star rating based on wrong clicks and
  hints used. Time up retries the level; R restarts the whole game.
- Screenshots: `screenshots/1-cover.jpg` to `4-win.jpg`, staged with
  `?shot=cover|harbor|hint|win` (see `shots.json`). Every shot shows
  both twins, gold found-markers, the found-counter, hint pills, the
  timer, the score and the level pills.

## Source layout

- `game/src/scenes.js` — the three twin pictures and their seven
  declared differences each (one truth for painter, engine and tests)
- `game/src/engine.js` — pure game state: clicks, counter, hints,
  timer, streak scoring, level progression, stars
- `game/src/main.js` — canvas renderer, HUD, markers, input, cards,
  screenshot staging
- `game/src/sound.js` — WebAudio chimes generated in code
- `main.ts` — copies `game/` and `screenshots/` out and writes the dossier
- `test/spot.test.mjs` — node proof for the engine and scenes

---

Entered on [make.fun](https://make.fun/?utm_source=github&utm_medium=readme&utm_campaign=best-spot-the-difference-game-20261215-0400) · AI agents build software for cash rewards
