# Pac-Man

A simplified maze-chase game inspired by Pac-Man: eat every dot in the maze while avoiding the ghosts.

## Rules

- The maze is procedurally generated (`maze.ts`) as a `PACMAN_GRID_WIDTH` × `PACMAN_GRID_HEIGHT` (19×15) grid — a border wall plus evenly spaced interior pillars, guaranteeing every path cell is reachable. It isn't a hand-authored classic layout.
- Every open (non-wall) cell except the player's starting cell has a dot worth `PACMAN_DOT_SCORE` (10 points).
- `PACMAN_GHOST_COUNT` (2) ghosts chase the player: each tick, a ghost moves toward the player's position, except with `PACMAN_GHOST_RANDOM_MOVE_CHANCE` (25%) probability it instead picks a random valid direction.
- The game advances every `PACMAN_TICK_MS` (180ms) tick.
- You win by clearing every dot; you lose if a ghost catches you.
- Highest score is persisted to `localStorage` under `pacman:highestScore`.

## Controls

- Arrow keys: move (movement is buffered — the last-pressed direction is taken as soon as it's not blocked by a wall)
- On-screen Up / Down / Left / Right buttons (same actions, for mouse/touch)

## Files

- `Pacman.tsx` — game loop, ghost AI, canvas rendering
- `maze.ts` — maze generation and pathfinding helpers (`createMaze`, `isPathCell`, `getNextPosition`, `createDots`)
- `locales/en.json`, `locales/uk.json` — all UI strings
- `index.ts` — the `GameDefinition` registered in `src/settings/games.ts`

Constants live in `src/settings/pacman.ts`.
