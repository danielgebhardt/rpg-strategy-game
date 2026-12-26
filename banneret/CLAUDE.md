# Banneret: notes for Claude

- A successor to the two GBA Fire Emblem games for a phone (upright first, sideways works), original in story, names, art and music. Working title in `src/name.ts`. It lives in this folder until the owner gives it a repository: nothing here may import from outside the folder, and nothing outside from here.
- **The owner plays it without knowing the plot**: keep story out of replies, PR text, commit messages and pictures. The outline is `SPOILERS-story.md`.
- Finished: the prologue, chapters 1 to 6 and three side battles. The rest of the story is an outline.
- Dialogue: plain American English, full sentences, short enough for a phone, clear references, no British idioms. A hint about a boss before the battle at most, never during it.
- TypeScript, Three.js, Vite, Vitest, Playwright; npm with exact versions. No image or audio files: everything is modeled, drawn or played by code.
- Published at `/rpg-strategy-game/banneret/` by the repository's `pages.yml`. The web origin is shared with the owner's other games: keys `banneret.*` and caches `banneret-*` only. The Ninth Bridge's service worker leaves this path alone (`scripts/lib/webapp.ts` at the root).

## Code map
- `src/rules/`: the battle, pure. `types.ts` (a `Battle` is plain JSON), `battle.ts` (reach, forecast, fight, levels, rescue, turns), `ai.ts` (`think`, `threat`), `data.ts` (terrain by map letter, items, classes), `setup.ts` (`start`, joining, waves). Two dice averaged decide a hit; the dice are in the battle (`seed`).
- `src/story/`: SPOILERS. `battles.ts` (maps as letters: `rows` = ground, `marks` = who stands where), `route.ts` (places on the world map), `scenes.ts` (small script language, read by `game/talk.ts`), `cast.ts`, `looks.ts` (what a class wears), `people.ts` (faces of townspeople and bosses).
- `src/gfx/`: the look. Everything is 3D, painted small and enlarged by whole pixels: materials first (`mesh.ts`, WORLD shader), then light in six tones per color (`palette.ts`, LIGHT shader), water, bloom. `stage.ts` keeps the standing land and paints it again only when the camera or the wind moves. A map is one mesh; every face names a color ramp, a pattern and an id (outlines run between ids).
- `src/world/`: land and what stands on it: `field.ts` (a map), `arena.ts` + `rooms.ts` (the same places from the side, for fights and talks), `houses.ts`, `places.ts` (villages, castles, rooms), `plants.ts`, `standard.ts` (the banner).
- `src/figure/`: people and mounts built from shapes on a skeleton (`rig.ts`: a `Pose` says where hands and feet are; `motion.ts`: fighting moves). The same figure stands on the map with a bigger head.
- `src/art/portrait/`: faces painted by code (`pen.ts` works in ramps, `head.ts`, `hair.ts`, `dress.ts`); a face is a row in `art/faces.ts` or `story/people.ts`.
- `src/game/`: `app.ts` (clock, fingers), `fight.ts` (a battle as it is played), `mapview.ts`, `duel.ts` (a fight from the side), `fx.ts`, `talk.ts`, `atlas.ts` (world map), `campaign.ts` (title, order of things), `save.ts` (three slots; saved after every step; `repair`), `trial.ts` (a made-up game for looking at any part).
- `src/ui/`: panels in HTML. `phone.ts`: Back button, full screen, a lost graphics context.
- `src/audio/`: songs as notes, sounds.

## Rules to keep
- Never rename a shipped battle, hero, item, place or scene id. A new field in `Game` needs a default in `fresh()`.
- Whatever fixed places a battle gives, `start(…, lost)` leaves out who fell for good.
- Tap once to look, again to do. Nothing is final before the big button. Hidden changes must be visible.
- Numbers on the ground tiles: danger pink, walk blue, attack red; the ground loses its own color first, or red on green turns to mud.

## Checks
- `npm test` (rules, maps, story, songs, battles played by a simple player), `npm run build`, then `npx tsx e2e/phone.ts` (installing, offline, Back, lost context). Everything below needs `npm run dev` (port 5210).
- `npx tsx tools/through.ts "/?done=p0,c1&next=c2" --to=c2 [--scenes]` plays battles in a browser by tapping. `npx tsx tools/campaign.ts 24 [0|1]` plays the whole route on paper (1 = with side battles); a battle should be won about 90 to 100% by that simple player. `tools/first.ts`: who can be hurt before the player has moved.
- Pictures: `tools/maps.ts <dir> c1 …`, `tools/scenes.ts <dir> c1a …`, `tools/faces.ts out.png "who=…&moods=1"` (all SPOILERS), `tools/bout.ts` (one fight as a strip), `tools/walk.ts <dir> "<url>" "adv 3; tap 5,10; shot a; film f 12 .05"` (any script), `tools/cost.ts` (triangles and time per frame).
- Any part at once: `/?done=p0,c1` (world map), `/?map=c3&mid` (a battle), `/?map=p0&scene=p0a`. `window.__bn` is the hook.
