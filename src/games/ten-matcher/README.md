# Ten Matcher

A number-matching puzzle: click two adjacent tiles that are equal, or that sum to 10, to clear them. Add rows to make room, use Help when you're stuck, and try to beat your highest score.

## Rules

- The board is a grid of `TEN_MATCHER_COLUMNS_COUNT` (10) columns, starting at `TEN_MATCHER_INITIAL_ROWS_COUNT` (5) rows.
- Click two tiles that are **horizontally, vertically, or diagonally adjacent** and either **equal** or **sum to 10** to match (and clear) them.
- **Add Row** grows the board by one row, up to `TEN_MATCHER_MAX_ROWS_COUNT` (8).
- **Help** (starts with `TEN_MATCHER_INITIAL_HELP_COUNT` (4) uses) highlights one currently-possible match.
- The game is won once every tile is matched and all rows have been added; it's lost if you run out of Help uses.
- Highest score is persisted to `localStorage` under `ten-matcher:highestScore`.

## Controls

Mouse/touch only — click a tile to select it, click an adjacent matching tile to clear both.

## Files

- `TenMatcher.tsx` — game state and board rendering
- `Rules.tsx` — the in-game rules panel
- `locales/en.json`, `locales/uk.json` — all UI strings, including the rules text
- `index.ts` — the `GameDefinition` registered in `src/settings/games.ts`

Constants live in `src/settings/ten-matcher.ts`.
