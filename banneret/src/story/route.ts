/** The country, its places and the order they open in (SPOILERS: names of what is to come). */
export const LAND = [
  '^^^^^^^^^^^^^^ff~~~~',
  '^^^^^^^f..ccc..s~~~~',
  '^^^^^^f...cCc..s~~~~',
  '^^^^^^.....:...fs~~~',
  '^^^^^^^....:..ffs~~~',
  '^^^^^^^^.:::.fff.s~~',
  '^^^^^^^^^C^^^^ff.s~~',
  '^^^^^^^^^:^^^^^f..s~',
  '^^^^^^^.f:f^^^^^f.s~',
  '^^^^^ff..:..f^^ff.s~',
  '^^^^ff...::..fff..s~',
  '^^^ff....T::::::::Hs',
  '^^^f......:....f..s~',
  '^^ff..f...:...ff.s~~',
  '^^f.......:..ccc.s~~',
  '^ff..f....:..cCc..s~',
  '^f........:::::...s~',
  'ff..ff....:......fs~',
  'f....f....:...f..ffs',
  '~~~~~~~~~~|~~~~~~~~~',
  '~~~~~~~~~~|~~~~~~~~~',
  'f..ff.....:..H...f..',
  '..f.....H.::::...f..',
  '..........:..:..LL..',
  '.k.M......:..:::....',
  '.kk::::::::..f.....f',
  'f....vvv..:.ff....ff',
  '....fvVv..:..f...f..',
  'ff....::::::.....ff.',
  '^ff........:..f...H.',
  '^^f..f.....:....H...',
  '^^^ff...f..::::::...',
  '^^^^ff.....f.....ff.',
  '^^^^^fff..ff..ffffff',
];
export type Place = { id: string; name: string; at: [number, number]; battle?: string; /** opens once these are won */ needs: string[]; side?: boolean; /** sold here once the place is safe */ goods?: string[]; text: string; /** come along from here on */ joins?: string[]; /** come along afterwards, if they aren't there already */ then?: string[]; /** no longer along afterwards */ leaves?: string[] };
export const PLACES: Place[] = [
  { id: 'larkmoor', name: 'Larkmoor', at: [15, 31], battle: 'p0', needs: [], text: 'Tamsin\'s home, at the southern end of the Marches.' },
  { id: 'dunmere', name: 'Dunmere', at: [6, 28], battle: 'c1', needs: ['p0'], joins: ['hob'], goods: ['ironsword', 'ironlance', 'ironaxe', 'ironbow', 'slimsword', 'javelin', 'handaxe', 'heal', 'vulnerary', 'antitoxin'], text: 'A garrison town on the river road.' },
  { id: 'thorley', name: 'Thorley Mill', at: [4, 25], battle: 's1', needs: ['c1'], side: true, text: 'Somebody has moved into the mill, and the miller wants it back.' },
  { id: 'ashwater', name: 'Ashwater', at: [10, 22], battle: 'c2', needs: ['c1'], then: ['magnus'], goods: ['steelsword', 'steellance', 'steelaxe', 'steelbow', 'javelin', 'handaxe', 'horsesword', 'armorsword', 'heal', 'ember', 'vulnerary', 'antitoxin', 'doorkey', 'chestkey'], text: 'The only bridge over the Ash for thirty miles.' },
  { id: 'pomfret', name: 'Pomfret\'s Keep', at: [14, 16], battle: 'c3', needs: ['c2'], text: 'The baron who lives here is known for his wine and for his cellars.' },
  { id: 'ashby', name: 'Ashby', at: [15, 24], battle: 's2', needs: ['c3'], side: true, text: 'A tourney with blunted weapons, a real purse and a lot of pie.' },
  { id: 'watch', name: 'The Old Watch', at: [10, 11], battle: 'c4', needs: ['c3'], leaves: ['garrick'], text: 'An empty fort on the north road, older than the road.' },
  { id: 'pass', name: 'Crow Pass', at: [9, 7], battle: 'c5', needs: ['c4'], text: 'The way over the mountains. Snow lies here in June.' },
  { id: 'cove', name: 'Saltcellar Cove', at: [17, 11], battle: 's3', needs: ['c4'], side: true, goods: ['keensword', 'keenlance', 'keenaxe', 'shortbow', 'longbow', 'lancesword', 'gleam', 'bolt', 'mend', 'restore', 'elixir'], text: 'No ship has called here for years, and yet the inn never runs out of anything.' },
  { id: 'ferrers', name: 'Ferrers', at: [11, 3], battle: 'c6', needs: ['c5'], goods: ['steelsword', 'steellance', 'steelaxe', 'steelbow', 'blaze', 'dawnray', 'mend', 'elixir', 'crest'], text: 'Lucan\'s home, behind the highest walls in the north.' },
];
export const place = (id: string) => PLACES.find((p) => p.id === id)!;
export const byBattle = (id: string) => PLACES.find((p) => p.battle === id)!;
export const open = (p: Place, done: string[]) => p.needs.every((n) => done.includes(n));
/** the story's next battle, if there is one */
export const nextOf = (done: string[]) => PLACES.find((p) => p.battle && !p.side && !done.includes(p.battle) && open(p, done));
