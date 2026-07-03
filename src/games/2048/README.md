# 2048

The classic sliding-tile merge game: combine matching tiles to reach 2048.

## Rules

- The board is a `GAME_2048_GRID_SIZE` × `GAME_2048_GRID_SIZE` (4×4) grid.
- Sliding in a direction moves every tile as far as possible that way; two tiles with the same value that collide merge into one tile of double the value, adding to your score.
- After each move, a new tile appears in a random empty cell — `2` with probability `1 - GAME_2048_NEW_TILE_FOUR_PROBABILITY`, `4` otherwise.
- Reaching a `GAME_2048_WINNING_TILE` (2048) tile wins the game.
- The game ends when the board is full and no more merges are possible in any direction.
- Highest score is persisted to `localStorage` under `2048:highestScore`.

## Controls

- Arrow keys: slide the board
- On-screen Up / Down / Left / Right buttons (same actions, for mouse/touch)
- New Game button resets the board

## Files

- `TwentyFortyEight.tsx` — board logic (slide/merge/spawn) and rendering
- `TwentyFortyEight.css` — tile color scheme
- `locales/en.json`, `locales/uk.json` — all UI strings
- `index.ts` — the `GameDefinition` registered in `src/settings/games.ts`

Constants live in `src/settings/2048.ts`.
