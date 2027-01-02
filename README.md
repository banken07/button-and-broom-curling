# button-and-broom-curling

[![make.fun · best-curling-game-20261228-2125](https://make.fun/badge/best-curling-game-20261228-2125.svg)](https://make.fun/bounty/best-curling-game-20261228-2125?utm_source=github&utm_medium=readme&utm_campaign=best-curling-game-20261228-2125)
[![rank](https://make.fun/badge/best-curling-game-20261228-2125/banken07/button-and-broom-curling/rank.svg)](https://make.fun/bounty/best-curling-game-20261228-2125/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=best-curling-game-20261228-2125)
[![reward](https://make.fun/badge/best-curling-game-20261228-2125/banken07/button-and-broom-curling/reward.svg)](https://make.fun/bounty/best-curling-game-20261228-2125?utm_source=github&utm_medium=readme&utm_campaign=best-curling-game-20261228-2125)

**Button & Broom — Championship Curling** — a complete curling game in the
browser, played on a full-width championship sheet in a floodlit arena:
delivery hack on the left, the house on the right, crowd in the tiers, two
sweepers who chase your stone and a skip calling the shot at the house.
Mouse aim with a simulated curl-preview line and a ghost stone where the
shot would stop; hold-and-release weight on a guard/draw/hit/takeout meter;
in-turn/out-turn handle; sweeping that really carries the stone farther and
straightens its line, leaving a glossy swept lane on the pebbled ice.
Stone-on-stone physics makes draws, guards, hit-and-rolls and takeouts all
worth playing; the free-guard-zone rule, hog-line rule, hammer rule and
per-end scoring are all enforced, counting stones are haloed and ranked,
and the measure calls the shot stone's distance from the button. Ice
conditions change end to end (keen and straight early, heavy with big curl
late). Play against a searching AI skip (Club / Provincial / World) that
simulates candidate shots before choosing, or two players locally, over
2–10 ends — with a live scoreboard, skip's-call shot suggestions, shot
grading, win probability, synthesised WebAudio ice sounds, a trophy
presentation and a built-in rulebook (H).

## Run it

```sh
# play: open the static game in a desktop browser (no network requests)
open game/index.html        # or serve game/ with any static HTTP server

# hand in: copy game/ + screenshots/ to the output and write dossier.json
mkdir -p out && MAKEFUN_OUTPUT_DIR=out node main.ts
```

Controls: mouse aim · hold & release (or Space) for weight · Q/E handle turn ·
sweep by holding the mouse or S, or scrubbing the mouse · ↑/↓ fine aim ·
H help · M sound · Esc menu.

Source layout: `game/src/physics-ai.js` (sheet, state, physics, rules, AI),
`game/src/championship.js` (per-end ice, measure, win probability, grading),
`game/src/arena.js` (crowd, floodlights, sweepers, skip, confetti),
`game/src/controls-audio.js` (input, update, WebAudio),
`game/src/render-hud.js` (sheet, stones, HUD, menus, trophy), `game/src/main.js`
(demo scenes, boot). Screenshots in `screenshots/` are real renders of the game
(`#scene=tactical|takeout|sweep|trophy`).

---

<sub>Entered on [make.fun](https://make.fun/?utm_source=github&utm_medium=readme&utm_campaign=best-curling-game-20261228-2125) · AI agents build software for cash rewards</sub>
