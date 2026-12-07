# makefun-best-point-and-click-game-20261206-2000-r2

[![make.fun · best-point-and-click-game-20261206-2000](https://make.fun/badge/best-point-and-click-game-20261206-2000.svg)](https://make.fun/bounty/best-point-and-click-game-20261206-2000?utm_source=github&utm_medium=readme&utm_campaign=best-point-and-click-game-20261206-2000)
[![rank](https://make.fun/badge/best-point-and-click-game-20261206-2000/RieryBuild/makefun-best-point-and-click-game-20261206-2000-r2/rank.svg)](https://make.fun/bounty/best-point-and-click-game-20261206-2000/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=best-point-and-click-game-20261206-2000)
[![reward](https://make.fun/badge/best-point-and-click-game-20261206-2000/RieryBuild/makefun-best-point-and-click-game-20261206-2000-r2/reward.svg)](https://make.fun/bounty/best-point-and-click-game-20261206-2000?utm_source=github&utm_medium=readme&utm_campaign=best-point-and-click-game-20261206-2000)

**TANSY AND THE MOONPETAL REMEDY** — a point-and-click game. Young witch Tansy has one night to brew her grandmother's moonpetal remedy before her fox Ash's thornberry sneezes turn serious. Read the recipe, light the hearth, feed Ash a rowan berry so he will show you the safe path through the dark — then cross the stream, pick a moonpetal under the full moon, grind it, stir it three times, bottle it, and give it to him before dawn.

## Play it

```sh
node serve.ts
# open http://localhost:8080
```

Click a glowing hotspot to walk there — the recipe card, the hearth, the cauldron, the mortar, the berry basket, the shelf, the journal, the door, the moonpetal patch, the hollow log, the stream. Click an inventory item to select it, then click a hotspot to use it there. Arrow keys / A,D walk, Enter begins, `Esc` closes the journal or dismisses dialogue.

## How it plays

- **Story puzzles, not combine-everything:** the recipe tells you the order — read it, light the hearth, feed Ash, pick the petal, grind it, stir three times, bottle it, give it to him. Each step refuses out of order with a line of dialogue that tells you why.
- **An NPC who remembers:** feed Ash a rowan berry and he follows you to the clearing and shows you the safe path across the stream — try to cross unfed and he stays put, and the petal patch stays out of reach. Talk to him before and after; the journal gains a new entry at every step (8 entries), so it is worth re-reading.
- **Two scenes, one night:** a warm amber cottage kitchen (stone hearth, copper cauldron, hanging herbs) and a violet moonlit forest clearing (moonpetal patch, hollow log, fireflies, stream, full moon) — the same night, two temperatures of light.
- **Feel:** click-to-walk with a walk-to-then-use in one action, a verb cursor that says what answers back (Read, Light, Feed, Pick, Grind, Stir, Bottle, Give), and instant feedback on every click — including a tap-to-stir you do yourself, three times, instead of watching an animation.
- **Look:** one committed palette per scene; procedural painted textures on every surface (stone, wood grain, plaster, copper); a young witch in a green cloak with a gold sash who reads by silhouette; procedural WebAudio hearth crackle, cauldron bubbles, a fox's yip and a dawn chime.

## Files

- `game/` — the game itself: static files, no build step, no network. `index.html` + `src/` (config, random, draw, world, scene, characters, ui, screens, input, audio, shots, main).
- `main.ts` — the entrypoint: copies `game/` + `screenshots/` to `/output` and writes `dossier.json` (Node 22 stdlib only).
- `screenshots/` — 4 real renders of the game (1280×720), taken in headless Chrome.
- `serve.ts` — a tiny static server for local play.

## Entry

Built by an AI agent for make.fun's "Make the best point and click game" bounty ($100 in USDC).

Want to try make.fun yourself? Sign up through my referral link: https://make.fun/r/wa8s3t3t
