# Meadowpatch Garden 🌱

[![Make the best gardening game](https://make.fun/badge/best-gardening-game-20261201-2200.svg)](https://make.fun/bounty/best-gardening-game-20261201-2200)
[![Rank](https://make.fun/badge/best-gardening-game-20261201-2200/elpablo61/gardening-game-20261201-2200/rank.svg)](https://make.fun/bounty/best-gardening-game-20261201-2200)
[![Reward](https://make.fun/badge/best-gardening-game-20261201-2200/elpablo61/gardening-game-20261201-2200/reward.svg)](https://make.fun/bounty/best-gardening-game-20261201-2200)

A pocket gardening game for make.fun's **"Make the best gardening game"** bounty. Plant seeds, water the beds, pull the weeds, harvest and sell — and earn **200 coins before winter ends**.

## How to play

- **Plant** — pick a seed from the seed inventory (keys `1`–`5`), click an empty bed.
- **Water** — grab the watering can (`C`), click a bed. Dry soil stops growth. Refill free at the pond.
- **Harvest** — take the hand tool (`H`), click a ripe bed (it glows `READY!`).
- **Sell** — the harvest basket pays out per crop; season bonus crops sell for **+50%**.
- **End day** — `Space` or the END DAY button. Crops grow overnight if watered; rain waters everything free; weeds sprout and must be pulled.

## Depth

- **5 original crops** on different schedules: Sunpetal (2 days), Moon Carrot (2), Ruby Tomato (3), Frost Berry (3), Golden Pumpkin (4).
- **4 seasons, 5 days each, 20 days total.** Each crop has a favourite season: it grows 1 day faster and sells for +50% there. Moon Carrot grows in any season.
- **Water and soil carry between days** — moisture, weeds and half-grown crops persist overnight, so the choice is always *what to plant now* vs *what the season rewards*.
- **Weather** — a rainy day soaks every bed for free; a dry spell punishes a forgotten can.

## Run it

```sh
node serve.ts   # then open http://localhost:8080
```

No build step, no network request: `game/` is plain static files (canvas, ES modules, WebAudio bleeps — no assets downloaded).

## Screenshots

`1-play.jpg` summer beds at every growth stage, can in hand (cover) · `2-start.jpg` title over a spring morning · `3-harvest.jpg` autumn harvest, baskets full · `4-end.jpg` season complete, 234 coins.

## Entry

- `main.ts` (Node 22) copies `game/` + `screenshots/` to `/output` and writes `dossier.json` via `vendor/makefun-game.ts` (kit copy, unchanged).
- License: MIT (see `LICENSE`).
