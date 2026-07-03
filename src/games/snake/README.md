# Snake

The classic arcade game: steer the snake to eat food and grow, without hitting the walls or yourself.

## Rules

- The board is a `SNAKE_GRID_SIZE` × `SNAKE_GRID_SIZE` (20×20) grid, rendered on a `<canvas>`.
- The snake starts at `SNAKE_INITIAL_LENGTH` (3) segments and moves one cell every `SNAKE_TICK_MS` (130ms) tick.
- Eating food grows the snake by one segment and increases the score.
- The game ends if the snake runs into a wall or into itself.
- The snake can't reverse directly into itself (pressing the opposite direction is ignored).
- Highest score is persisted to `localStorage` under `snake:highestScore`.

## Controls

- Arrow keys: change direction
- On-screen Up / Down / Left / Right buttons (same actions, for mouse/touch)
- New Game button resets the board

## Files

- `Snake.tsx` — game loop, movement, collision detection, canvas rendering
- `locales/en.json`, `locales/uk.json` — all UI strings
- `index.ts` — the `GameDefinition` registered in `src/settings/games.ts`

Constants live in `src/settings/snake.ts`.
