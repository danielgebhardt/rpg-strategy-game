# The Ninth Bridge (rpg-strategy-game): notes for Claude

- A tactics RPG for desktop browsers (smallest screen: a 13-inch MacBook Air, about 1440 × 790 in the browser). Original story, names, art and music.
- **The owner plays it without knowing the plot**: keep story out of replies, PR text, commit messages and pictures shown to them. The whole outline is `SPOILERS-story.md`.
- Dialogue: plain American English, full sentences, clear references. No British idioms, no clipped fragments, no jokes whose subject isn't named.
- TypeScript, Three.js, Vite, Vitest, Playwright; npm with exact versions. No image or audio files: all of it is drawn or played by code.
- Changes reach `main` through pull requests; a push to `main` deploys to GitHub Pages.

## Code map
- `src/rules/`: the battle, pure (no drawing): `types.ts` (a `Battle` is plain JSON), `grid.ts` (walking, ranges, shapes), `battle.ts` (`advance` the clock, `move`, `act`, `end`; each returns events `Ev`),
  `forecast` (what an order would do), `order` (the turn strip), `ai.ts` (`think`), `play.ts` (`autoTurn`), `setup.ts` (`BattleDef` → `Battle`, story `beats`), `party.ts` (heroes, levels, gear).
  Damage is certain, only hitting is chance, and the dice are part of the battle (`rng`), so a battle taken back plays out the same if nothing changes.
- `src/data/`: classes, skills, perks, items, foes, cast, words, `fields.ts` (what the letters of a map mean).
- `src/story/`: SPOILERS. Battles (maps are three pictures in letters: ground, heights, marks), scenes and talks.
- `src/view/`: the battlefield in 3D. `scene.ts` (camera, picking), `ground.ts`, `things.ts`, `actor.ts`, `overlay.ts` (marks on tiles), `spells.ts` (a `look` per skill), `playback.ts` (plays events).
  Tile = 1 unit, a height step = 0.4. The camera stands at 45° and turns by quarters, so nothing may be flat toward one side only.
- `src/art/`: people, beasts and portraits drawn pixel by pixel. `src/gfx/`: the renderer, from Dawnshard's HD-2D look.
- `src/game/`: `app.ts` (clock, mouse, keys), `fight.ts` (a battle as it is played), `story.ts` (what comes after what), `log.ts`, `settings.ts`. `src/ui/`: panels in HTML (`style.css`).
- `src/audio.ts`, `src/songs.ts`: songs as notes.

## Rules to keep
- Permanent losses are chosen at New Game and locked. A strike in the Ledger always counts (`strikes` in the save): the story needs the total later.
- Bosses: little health, different mechanics each, a hint before the battle and none during it, a visible sign when something about them changes. Charms change a rule and never just add a number.
- Saves: never rename a shipped flag, battle id, hero id or item id.

## Checks
- `npm test`: maps (sizes, everyone on solid ground and within reach), data, rules, balance by simulated battles (`tests/sim.ts`; `npx tsx tools/sims.ts [battle] [level]`).
- `npx vite build`, then `npx tsx e2e/play.ts` (plays in a browser), `npx tsx tools/look.ts <dir>` (pictures of a battle), `tools/people.ts` and `tools/beasts.ts` (contact sheets).
  The checks step the game's clock themselves (`window.__nb.app.manual`, `step`).
