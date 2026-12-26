# The Ninth Bridge (rpg-strategy-game): notes for Claude

- A tactics RPG for desktop browsers (smallest screen: a 13-inch MacBook Air, about 1440 × 790 in the browser). Original story, names, art and music.
- **The owner plays it without knowing the plot**: keep story out of replies, PR text, commit messages and pictures shown to them. The whole outline is `SPOILERS-story.md`.
- Dialogue: plain American English, full sentences, clear references. No British idioms, no clipped fragments, no jokes whose subject isn't named.
- TypeScript, Three.js, Vite, Vitest, Playwright; npm with exact versions. No image or audio files: all of it is drawn or played by code.
- Changes reach `main` through pull requests; a push to `main` deploys to GitHub Pages.

## Code map
- `src/rules/`: the battle, pure (no drawing): `types.ts` (a `Battle` is plain JSON), `grid.ts` (walking, ranges, shapes), `battle.ts` (`advance` the clock, `move`, `act`, `end`; each returns events `Ev`),
  `forecast` (what an order would do), `order` (the turn strip), `ai.ts` (`think`), `play.ts` (`autoTurn`), `shown.ts` (goal text, tiles to mark and foes' reach as they stand), `setup.ts` (`BattleDef` → `Battle`, story `beats`), `party.ts` (heroes, levels, gear).
  Damage is certain, only hitting is chance, and the dice are part of the battle (`rng`), so a battle taken back plays out the same if nothing changes.
  `rehearse` plays an order on a copy where every blow lands (`sure`): the preview, what comes back and the turn strip are all read from it, so a new rule shows by itself. `slide` works out a shove or a pull before it happens.
  `named`/`letterOf` (`shown.ts`): two foes of a kind are A and B wherever a name is shown. `missedOf`: deeds that can't be managed any more. A foe whose first or last word says nothing gets a `short` name for the bar along the top.
- `src/data/`: classes, skills, perks, items, foes, cast, words, `fields.ts` (what the letters of a map mean).
- `src/story/`: SPOILERS. `route.ts` is the order of everything (`ROUTE`: chapters, scenes, camps, battles, joins; `SIDES`: optional battles; `SPOTS`: places on the map). `battlesN.ts` (maps are three pictures in letters: ground, heights, marks),
  `scenesN.ts` (plays in the small language of `script.ts`), `talks.ts` (camp talks), `places.ts` (camps).
  A battle's lines go through `heard` (`shown.ts`): whoever has fallen or stayed in camp says nothing, a hero's line goes to somebody who is there. `needs` on a line = only while these are standing (`!x`: only while x isn't), `or` = what a stand-in says instead. Checked by `tests/heard.test.ts`.
  A scene whose place changes halfway has `later` (a second map, shown by the cue `> later`, which also clears the people); `edited` (`fields.ts`) copies a map with some tiles changed. `blaze`, `ruin`, `tea` and `picture` are things for the eye only.
- `src/view/`: the battlefield in 3D. `scene.ts` (camera, picking), `ground.ts`, `things.ts`, `actor.ts`, `overlay.ts` (marks on tiles), `spells.ts` (a `look` per skill), `playback.ts` (plays events).
  In a battle (`scene.battle`) the camera keeps the whole field on the screen as far as it fits (`frame`), and people behind things show through as outlines. Materials made during a battle must be kept (`fx.keep`, `mats` in `overlay.ts`), or the graphics card builds their program again and the picture stops.
  Tile = 1 unit, a height step = 0.4. The camera stands at 45° and turns by quarters, so nothing may be flat toward one side only.
- `src/art/`: people and beasts drawn pixel by pixel, and the portraits (`portrait*.ts`), which are inked drawings in SVG (the owner's pick): a new face is a row in `SITTERS` (`portrait.ts`), its hair a row in `DOS` (`portraithair.ts`); `npx tsx tools/portraits.ts` makes contact sheets (SPOILERS). Riders, their horses and the biggest animals are in `riders.ts`: `person` with a `Seat` draws any look sitting down, between the parts of the horse. `Build.tool` draws something else in the place of a weapon. `src/gfx/`: the renderer, from Dawnshard's HD-2D look.
- `src/game/`: `app.ts` (clock, mouse, keys), `fight.ts` (a battle as it is played), `story.ts` (walks the route: a loss goes back to the last camp of the chapter), `camp.ts`, `stage.ts` (plays scenes), `save.ts` (one autosave and three slots; `mend` puts a save right), `log.ts`, `settings.ts`. `src/ui/`: panels in HTML (`style.css`).
- `src/audio.ts`, `src/songs.ts`: songs as notes.

- Before the first battle of chapters 2 and later there is no camp: `src/ui/rest.ts` (`Story.rest`) is a stop with gear, merchant and saves, without a step in `ROUTE`. Leaving that battle comes back to it (`fallBack`).
- `Game.said` keeps the last 90 or so lines (`hear` in `save.ts`, fed by `Talk.onSaid`), `src/ui/said.ts` shows them. `src/story/recap.ts` (SPOILERS) is the story so far: a new chapter needs its `whole` and `bits`. Continue opens it after three hours away.
- In a scene, `?bett ` before a line or cue: only while Bett is in the company (anyone from a side battle needs it). `calm: [...]` on a scene: nobody holds a weapon but these (`unarmed`, a look with `~` at its end; the camp uses it too).
- `Unit.shown`: the skills a boss has used, the only ones its card lists. `reached` (`shown.ts`): who could hit which tile; pointing at a tile makes them glow.

- `src/story/lessons.ts`: `FIRST` (the first battle, by turns) and `LATER` (each once in a game, the first time it applies, flag `taught:<id>`, two a battle at most): a new rule needs a line there and in Help.
- Camp: `src/game/gear.ts` (who wears what: `better`, `worn`, `swap`, `changes`; pure), pages in `src/ui/`. Whatever can't be taken back (a talent, a promotion) asks or takes two taps, and after something is sold nothing is chosen.
  A side battle's `until` and a talk's `until` are mentioned on the map before the battle that closes them. A new lesson names its `page` in How to play (`HelpPage` in `pages.ts`). `src/game/transfer.ts`, `src/ui/transfer.ts`: a game as text, to take it to another device.
  Checked by `tests/camp.test.ts`, `npx tsx e2e/camp.ts [--size=1280x720] [--shots=<dir>]` (laptop), `e2e/phonestory.ts camp` (phone).
- While people are being placed the camera shows everyone at once (`Scene.whole`); on a phone it then goes to whoever has the turn and where they can walk (`reachable`). `npx tsx tools/seen.ts [--phone] [battle]...` lists foes hidden at the start of each battle: none may be. A finger near a useful tile counts for it (`Fight.meant`).
  Anything that costs a turn or a strike takes two presses (Auto waits a second, a strike shows first what goes). Tiles one could walk to and be hit on are marked `risk` (stripes).

- `src/data/trials.ts`: the test battles on the first page (own maps, a company made by `rules/outfit.ts`, no story, never saved), played by `src/game/trials.ts`; `npx tsx tools/sims.ts trials`, `npx tsx e2e/trials.ts`, `tools/shots.ts <dir> trial:<n>`.
- `src/story/live.ts`: `LIVE` is the last chapter the game shows. Chapter 5 is only an outline (`SPOILERS-story.md`).

- Phones, held sideways (every page): `src/ui/touch.ts` (`touch()` = no mouse, `phone()` = a small screen too, `said(mouse, finger)` for instructions, full screen, the phone's Back button), the `.touch` and `.phone` rules at the foot of `style.css`, fingers in `app.ts` (`mouse`), a finger held down in `tips.ts` and `Fight.hold`.
  With a finger the first tap shows and the second does, also for walking (`Fight.step`). The laptop has neither class and must stay as it is.
  Gear in camp is compared with the first tap too (`company.ts`), a lesson has a `finger` text, and `.campmenu` stands in for Esc. `npx tsx e2e/phonestory.ts [new|camp] [--size=844x390] [--shots=<dir>]` plays a new game's first battle and every camp page by touch; `e2e/fits.ts` says what sticks out or is too small to press.

- Installable, and plays offline: `scripts/lib/webapp.ts` (a Vite plugin) writes the manifest, the icons (`icon.ts`) and `sw.js` into every build. The web origin is shared with the owner's other games: only caches named `ninthbridge-*` are ours. Checked by `npx tsx e2e/offline.ts`.

## Rules to keep
- Permanent losses are chosen at New Game and locked. With them on, and fewer than five left, the camp has a Hire page (`src/game/hire.ts`, `src/ui/hire.ts`; people with `hire` in `cast.ts`): never more than the story has brought together, no scene or battle may count on them, and they go home when they are lost. Checked by `tests/camp.test.ts`, `npx tsx e2e/hire.ts [--phone]`. A strike in the Ledger always counts (`strikes` in the save): the story needs the total later.
- Gear: one big step a chapter (`from` 0, 2, 6, 12, 18 battles won), and from chapter 2 on a rule on every weapon (`WEAPON_RULES` in `perks.ts`; two weapons of equal strength to choose from in chapter 2). A rule that changes numbers goes into `calc`, one that changes a skill into `arm` (`battle.ts`), so the previews agree; what shoves or pulls comes with the plain attack only. Nothing is taken out of `items.ts`: what isn't sold any more is `old`. Checked by `tests/weapons.test.ts`.
- Bosses: little health, different mechanics each, a hint before the battle and none during it, a visible sign when something about them changes. Charms change a rule and never just add a number.
- The ground has to matter: `npx tsx tools/ground.ts` counts the ledges and the water on each map. Height is worth 8% a step (up to four), being pushed down two steps or more is a fall (`LEDGE`, `fallOf` in `battle.ts`). A deed that asks for a fall needs a map with ledges.
- Saves: a battle in the middle goes through `mendBattle` (`save.ts`) wherever it is read, so a new field of `Battle` or `Unit` needs a default there. A save that can't be read is copied to `ninthbridge.damaged.<slot>.v1` before it is written over; an error in a battle ends in `Fight.fail`, never in a picture that stands still.
- Saves: never rename a shipped flag, battle id, hero id or item id. `step` in a save is an index into `ROUTE`: never put a new step before a shipped one. The next chapter's steps take the place of the last one (the camp to `next`).
- A battle is fought at its own level plus half of the levels the company is ahead (`levelFor`), so training pays a little and side battles don't make the story too easy. Whoever stays behind keeps within two levels of the others (`BEHIND`, `settle`), and somebody who has to fight alone (`alone`) is lifted to their level first (`fair` in `story.ts`). Its deeds and what it gives count once.

- Fair fights (`tests/fair.test.ts`): a foe's blow that isn't announced (`wait`) takes at most three quarters of somebody's full health (`SUDDEN` in `calc`), foes look for somebody else once blows have taken a good part of a person's health since that person's last turn (`spared` in `ai.ts`, `Unit.piled`; by health and not by hits, so that a shield still draws the blows),
  one of the company who joins in the middle acts next, and one who must not be lost can be brought back for two rounds (`grace` of a `Loss`; guests have none). Any other cap or bonus on damage goes into `calc` too, or the previews are wrong.

## Checks
- `npm test`: maps (sizes, everyone on solid ground and within reach), data, rules, balance by simulated battles (`tests/sim.ts`; `npx tsx tools/sims.ts [battle] [level]`).
- `tests/rules.test.ts` gives random legal orders in every battle and compares each with its preview (`GAMES=12` for a longer run). `npx tsx e2e/kept.ts [file]` opens battles kept by older versions (`e2e/kept/`) and plays them to the end. `tools/aim.ts` takes pictures of a preview.
- `npx vite build`, then `npx tsx e2e/play.ts` (plays in a browser), `npx tsx tools/look.ts <dir>` (pictures of a battle), `tools/people.ts` and `tools/beasts.ts` (contact sheets). `npx tsx tools/stand.ts <out.png> <look>...` stands any looks on a field at the size they have in a battle.
- `npx tsx e2e/ready.ts [--phone]`: the stop before a chapter, the page with what was said, leaving a chapter's first battle.
- `npx tsx e2e/phone.ts [n] [--size=740x330] [--shots=<dir>]` plays a test battle by touch and checks that everything fits and can be pressed.
- `npx tsx tools/plan.ts <battle|trial> [level] [talents 0|1] [runs]` plays a battle with a player who thinks a turn ahead: it should win nearly always, at 45 to 75% health at the worst moment. `sims.ts` (Auto) plays much worse, about like somebody new to the game, and it should win most of the time too, at the level a company really arrives at (`tools/campaign.ts 0`). `ease` in a `BattleDef` makes its foes weaker without touching the map. `npx tsx tools/first.ts` shows how the frailest hero fares in the first two rounds from every starting tile.
- `npx tsx tools/campaign.ts [0]` fights the whole route on paper with the XP and gold a player would have (0 = no side battles). `npx tsx tools/through.ts <from> <to> [dir]` plays any part of the route in a browser on Auto, `tools/shots.ts` takes pictures of any camp page, battle or scene.
  `tools/monkey.ts <battle> [seed]` plays with random clicks and reloads and reports hangs; `tools/hitches.ts <battle>...` lists frames that take too long and how long turns last.
  The checks step the game's clock themselves (`window.__nb.app.manual`, `step`).
