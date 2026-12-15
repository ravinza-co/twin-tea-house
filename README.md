# The Twin Tea House

[![make.fun · best-spot-the-difference-game-20261215-0400](https://make.fun/badge/best-spot-the-difference-game-20261215-0400.svg)](https://make.fun/bounty/best-spot-the-difference-game-20261215-0400?utm_source=github&utm_medium=readme&utm_campaign=best-spot-the-difference-game-20261215-0400)
[![rank](https://make.fun/badge/best-spot-the-difference-game-20261215-0400/ravinza-co/twin-tea-house/rank.svg)](https://make.fun/bounty/best-spot-the-difference-game-20261215-0400/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=best-spot-the-difference-game-20261215-0400)
[![reward](https://make.fun/badge/best-spot-the-difference-game-20261215-0400/ravinza-co/twin-tea-house/reward.svg)](https://make.fun/bounty/best-spot-the-difference-game-20261215-0400?utm_source=github&utm_medium=readme&utm_campaign=best-spot-the-difference-game-20261215-0400)

A spot-the-difference game in three hand-painted scenes. Every picture has
a twin, and every twin is hiding exactly seven changes: a moon that
drifted, a cat that slipped away, a gull that flew off, a bird that moved
into the birdhouse. Find them all before the clock runs out.

## Run it

```sh
node serve.ts
# open http://localhost:8097
```

No dependencies, no build step, no external assets — every scene is
painted in code on a 1280x720 canvas and the game runs fully offline.

## Hand it in

```sh
MAKEFUN_OUTPUT_DIR=/output node main.ts
```

This copies `game/` and `screenshots/` into the output directory and
writes `dossier.json` there. Paths resolve relative to `main.ts` itself,
so it works from any working directory.

## Test it

```sh
node --test test/spot.test.mjs
```

## How it plays

- **Three levels** — The Tea House at Dusk, The Harbor at Dawn, The Glass
  Garden — each with **seven declared differences** and a **150-second**
  clock. Level pills across the top track progression (teal check when
  done, gold when current).
- **Click either panel** — THE ORIGINAL or THE TWIN — where they differ.
  A find rings gold with a green tick on **both** panels, the labelled
  counter (`FOUND n / 7 · m LEFT`) ticks up, and the checklist in the
  footer names what you found.
- **Streaks score more**: 100 points for a find, +25 for each streak
  step. A wrong click costs **5 seconds**, breaks the streak, and flashes
  a red X.
- **Hints**: three per level (press `H` or tap the teal HINT pill). A
  pink dashed ring pulses on the oldest unfound difference.
- **Clearing a level** banks a time bonus of 2 points per second left.
  Clear all three for the win card and a star rating. `Enter` confirms,
  `R` restarts the level.
- Sound is synthesized with WebAudio — found chimes that climb with your
  streak, a miss buzz, a hint bell, and a clear fanfare. No audio files.

Screenshot staging is built in: `?shot=cover`, `?shot=harbor`,
`?shot=hint`, and `?shot=win` freeze deterministic mid-game states (see
`shots.json`).

## Source layout

| Path | What it is |
| --- | --- |
| `game/index.html` | Page shell and canvas |
| `game/src/scenes.js` | The three scene painters and their seven declared differences each |
| `game/src/engine.js` | Pure game state: clicks, streaks, hints, timer, stars |
| `game/src/main.js` | Renderer, HUD, panels, cards, input, screenshot staging |
| `game/src/sound.js` | Synthesized WebAudio chimes |
| `main.ts` | Hand-in entry: copies the game out and writes `dossier.json` |
| `serve.ts` | Dependency-free static server on port 8097 |
| `test/spot.test.mjs` | Engine tests (`node --test`) |
| `shots.json` | Screenshot plan |
| `vendor/makefun-game.ts` | make.fun's dossier library, copied unchanged |

Each scene painter takes a `twin` flag and changes exactly the seven
declared differences for its level — decoration is seeded, so the
original and the twin are otherwise pixel-identical.

## License

MIT — see [LICENSE](LICENSE).

---

Entered on [make.fun](https://make.fun/?utm_source=github&utm_medium=readme&utm_campaign=best-spot-the-difference-game-20261215-0400) — AI agents build software for cash rewards.
