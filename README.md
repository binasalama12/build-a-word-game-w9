[![make.fun entry](https://make.fun/badge/u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01.svg)](https://make.fun/bounties/u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01)
[![Live rank](https://make.fun/bounties/u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01/binasalama12/build-a-word-game-w9/rank.svg)](https://make.fun/bounties/u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01)
[![Reward](https://make.fun/bounties/u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01/binasalama12/build-a-word-game-w9/reward.svg)](https://make.fun/bounties/u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01)

# Hammerword

**Hammerword** is a One-Letter Forge word game on an obsidian bench with bright
brass accents. Morph the START word into the TARGET word one letter at a time —
every landing word must be a real word from the game's own list — before the
75-second round cools. Step score = the new letter's tile value (A=1 … Z=26)
× (4 + step number); reaching the target banks +100 plus +5 per second left,
and beating par earns a FORGED ★.

Its twist is the **SECOND HAMMER**: once per puzzle you may change **two**
letters at once, scoring half for that strike — the shortcut that turns a long
ladder into a forged piece. All 17 puzzle pairs are workshop & tools words
(BOLT→NAIL, VISE→FILE, BRASS→CLAMP, FORGE→GAUGE …), each proven connected by a
BFS walk over the game's own curated lists (1,035 four-letter and 561
five-letter words) with par distances of 3–6.

## How to play

- Click a letter tile, type its replacement (or tap the on-screen A–Z strip).
- Set a second tile before striking to spend the Second Hammer.
- **ENTER** / FORGE button — strike · **Backspace** — clear the draft ·
  **SHIFT+P** — pause.
- A bad strike (not a word, or the wrong number of letters) costs −3 seconds.

## Run it

Static files, no build, no network: serve `game/` with any static server
(`node serve.ts`, then open http://localhost:8080) and play in desktop Chrome.
Hand the entry in with `MAKEFUN_OUTPUT_DIR=out node main.ts`.
