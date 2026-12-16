# The Twin Carriage

[![make.fun · best-spot-the-difference-game-20261216-0400](https://make.fun/badge/best-spot-the-difference-game-20261216-0400.svg)](https://make.fun/bounty/best-spot-the-difference-game-20261216-0400?utm_source=github&utm_medium=readme&utm_campaign=best-spot-the-difference-game-20261216-0400)
[![rank](https://make.fun/badge/best-spot-the-difference-game-20261216-0400/NenengR/best-spot-the-difference-game-20261216-0400/rank.svg)](https://make.fun/bounty/best-spot-the-difference-game-20261216-0400/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=best-spot-the-difference-game-20261216-0400)
[![reward](https://make.fun/badge/best-spot-the-difference-game-20261216-0400/NenengR/best-spot-the-difference-game-20261216-0400/reward.svg)](https://make.fun/bounty/best-spot-the-difference-game-20261216-0400?utm_source=github&utm_medium=readme&utm_campaign=best-spot-the-difference-game-20261216-0400)

Built for the [make.fun bounty](https://make.fun/bounty/best-spot-the-difference-game-20261216-0400): make the best spot the difference game.

One night train, every carriage painted twice, only one of them is lying.
A spot-the-difference campaign in four carriages. Each scene is drawn
procedurally on canvas from the same painter code: the left panel plain,
the right panel with a handful of quiet mutations switched on. A teapot
changed colour, a cat lost its collar, a clock jumped half an hour, a
parcel stamp turned green. Find every lie before the next station.

## The carriages

1. **The Supper Service** (dining car, 9 differences, 2:30): menu board,
   cake stand, curtain ties, a collared cat on the bench.
2. **Berths and Blankets** (sleeper car, 10 differences, 2:45): bunk beds,
   a hat on its hook, an alarm clock, one slipper going missing.
3. **The Glass Tail** (observation car, 10 differences, 3:00): a brass
   telescope, a chess game, string lights, the moon in the glass.
4. **Parcels for Dawn** (mail car, 11 differences, 3:15): sorting shelves,
   a balance scale, mail sacks, and a cat where no cat should be.


Every difference is a data mutation (an element removed, a colour swapped,
a count changed, a label rewritten), never a second hand-drawn picture, so
the twins cannot drift apart anywhere else. Night rushes past both windows
in the same phase: moon, hills, telegraph poles and farmhouse lights.

## How it plays

- Click either carriage to mark a difference. A correct mark rings both
  panels with a tick badge, a particle burst and a chime that climbs as
  your combo grows. Quick chained finds earn combo bonus points.
- A wrong click costs 5 seconds and 50 points, shakes the panel and resets
  the combo, so guessing is expensive but never fatal.
- The counter always shows how many differences remain, with progress dots
  under the panels. The time bar shifts from green to gold to red, and the
  last ten seconds tick.
- Hints are limited to three per carriage and cost 100 points. A hint only
  pulses the quadrant that hides a difference, never the exact spot.
- The magnifier lens (hold Shift, press L, or use the Lens button) zooms
  the scene under your cursor, markers included.
- Clearing a carriage banks a time bonus of 10 points per second left.
  Unlocked carriages, cleared stamps and the best campaign score persist
  in localStorage.

## Controls

| Input | Action |
| --- | --- |
| Mouse click | Mark a difference on either panel |
| Arrow keys or WASD | Move the twin reticle |
| Enter or Space | Mark at the reticle |
| Shift (hold) or L | Magnifier lens |
| H | Spend a hint |
| P or Esc | Pause or resume |

## Running it

The game is static files with no library and no network request: open
`game/index.html` in a desktop browser, or serve it with `node serve.ts`.
The entry program is `main.ts` (Node 22, standard library only): it copies
`game/` and `screenshots/` to the output directory and writes
`dossier.json` with the vendored make.fun library. Level data checks live
in `tests/levels.test.mjs` (`node tests/levels.test.mjs`).

## Source layout

- `game/src/paint.js`: drawing primitives and shared props (windows,
  curtains, lamps, cats, passengers, parcels).
- `game/src/carriages.js`: the four carriage scenes and their difference
  lists, painted from one code path per scene.
- `game/src/main.js`: the engine (marking, combo, timer, hints, lens,
  reticle, overlays, screenshot staging).
- `game/src/audio.js`: a tiny WebAudio synth, no audio files.
- `main.ts`, `serve.ts`: the entry program and a local preview server.

MIT licensed. All art, names and sounds are original to this entry.
