# Lantern Tide — the night-market catch

[![make.fun · best-fishing-game-20261213-1200](https://make.fun/badge/best-fishing-game-20261213-1200.svg)](https://make.fun/bounty/best-fishing-game-20261213-1200?utm_source=github&utm_medium=readme&utm_campaign=best-fishing-game-20261213-1200)
[![rank](https://make.fun/badge/best-fishing-game-20261213-1200/stevengongqwe-code/lantern-tide-fishing/rank.svg)](https://make.fun/bounty/best-fishing-game-20261213-1200/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=best-fishing-game-20261213-1200)
[![reward](https://make.fun/badge/best-fishing-game-20261213-1200/stevengongqwe-code/lantern-tide-fishing/reward.svg)](https://make.fun/bounty/best-fishing-game-20261213-1200?utm_source=github&utm_medium=readme&utm_campaign=best-fishing-game-20261213-1200)

A complete fishing game for the desktop browser, built for make.fun's
"Make the best fishing game" bounty. Three dusks on a lantern pier: aim,
charge the cast, wait for the bobber to dip, set the hook, then fight the
fish on a tension line — hold to reel, release to ease, keep the needle in
the green. Every catch goes in the log with species, weight and coin value;
coins buy better rod, line and lure in the tackle shop. Earn 900 coins in
three days to win the night-market stall.

Three spots hold different fish: reed shallows (quick, small), lantern pier
(steady, silver) and the deep channel (slow, heavy fighters). Eight original
species, from Silver Dace to the Emperor Koi, plus a species log to fill.

## Play

Open `game/index.html` in a desktop browser, or serve the folder:

```sh
python3 -m http.server 8080 --directory game
```

Mouse or SPACE casts, hooks and reels. Arrow keys aim, 1/2/3 pick a spot,
M toggles sound. No network requests, no build step, no dependencies.

## Hand in

```sh
mkdir -p out && MAKEFUN_OUTPUT_DIR=out node main.ts
```

`main.ts` (Node 22, standard library only) copies `game/` and
`screenshots/` to the output directory and writes `dossier.json` with the
vendored make.fun library in `vendor/makefun-game.ts`.
