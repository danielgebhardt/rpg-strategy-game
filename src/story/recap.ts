/** SPOILERS. What has happened so far, for somebody who comes back to the game after a while. Each piece is told once the scene or battle it is named after is behind the company. */
import { ROUTE } from './route';

/** `whole`: the chapter in short, once it is over. */
interface Told {
  n: number;
  whole: string;
  bits: { after: string; text: string }[];
}
export const TOLD: Told[] = [
  {
    n: 1,
    whole: 'The king is dead, and two armies want his crown: his brother Roderic holds the west, and Princess Ilse, whom nobody in the west has ever heard of, holds the east. Joss and the garrison of the Ninth Bridge refused to sell their crossing to either side. When both armies came for it on the same night, Captain Ingram broke the bridge himself and stayed behind on the west bank. By morning, he had forgotten that he ever had a garrison.',
    bits: [
      { after: 'c1_smoke', text: 'The king is dead. His brother Roderic claims the crown in the west, and the east fights for a daughter that nobody in the west has ever heard of. Joss keeps the toll book at the Ninth Bridge, where a band of deserters tried to cross without giving their names.' },
      { after: 'c1_sorrel', text: 'More deserters attacked Harrow Mill, where the garrison’s bread comes from. A young witch named Sorrel was hiding there. Her teacher had told her to go west “until the bells stop,” and she joined the garrison.' },
      { after: 'c1_oswin', text: 'The garrison brought in the toll wagon and Brother Oswin of the Order of the Span, the people who build the bridges. He asked to see Joss’s ledger, and then he didn’t open it.' },
      { after: 'c1_after', text: 'Envoys from both sides came to buy the bridge, and Captain Ingram refused them both. Ser Corvin Hale tried to take it for the west, and lost.' },
      { after: 'c1_averil', text: 'On Signal Hill, a knight of the east named Averil Rook had orders to burn a village. She couldn’t do it, and now she is with the garrison. Both armies are one day away.' },
    ],
  },
  {
    n: 2,
    whole: 'On the east bank, nobody remembered that there had ever been a Ninth Bridge. In a house of Brother Oswin’s Order, the company found pages cut out of toll ledgers and a list of the bridges that were to fall. They saved the Eighth Bridge from the Order, but the Heron, who commands the eastern vanguard, burned it to keep Roderic’s army out. She took off her mask and asked Joss to say her name, and he didn’t know her. In his own handwriting, the ledger says that she is Wren Tarrant, his sister.',
    bits: [
      { after: 'c2_morning', text: 'The company came ashore on the east bank, and the river sent cold, lost shapes after them. Oswin calls them sallowlings. Captain Ingram stayed on the other side.' },
      { after: 'c2_tibb', text: 'In Hollin Ford, a morning’s walk from the Ninth Bridge, nobody remembered that there had ever been a bridge. The company was arrested for spying. Tibb, a young thief who can’t remember anything from before last winter, got them out.' },
      { after: 'c2_shelves', text: 'In the House Without a Door, Oswin’s own Order keeps pages that were cut out of toll ledgers. A list there said which bridge would fall next: the Eighth, at the new moon. Oswin has promised to explain once that bridge is safe.' },
      { after: 'c2_letter', text: 'At the weir, the Order was washing sallowlings down the valley, and the company stopped it. Then Dunstan’s letter home came back. His family wrote that they don’t know any Dunstan.' },
      { after: 'c2_jossie', text: 'The Heron, who commands the eastern vanguard, surrounded the company at dawn. She could have won, and she put her sword away instead. She called Joss “Jossie,” a name that only his mother ever used.' },
    ],
  },
  {
    n: 3,
    whole: 'Princess Ilse is real, and everyone in the west has forgotten her. The toll book of the First Bridge explained when: the Order took that bridge down for nine days last winter, and the king died on the third of them. When Roderic’s army came for Ilse, she stood up in front of six thousand men and let them look at her, and they turned around. Wren isn’t ready to talk to Joss. He has promised to take Ilse’s letter to her uncle, and the next bridge on the Order’s list is at Millbridge, near Dunstan’s home.',
    bits: [
      { after: 'c3_court', text: 'The company was taken to Stagmere to stand trial for burning the Eighth Bridge. Princess Ilse believed them instead. She asked whether her uncle Roderic ever talks about her, and the answer was no.' },
      { after: 'c3_plain', text: 'Joss and the others won the White Stag Tourney, and stopped a man of Oswin’s Order who had come to kill Ilse. As a reward, Joss asked to read the toll book of the First Bridge.' },
      { after: 'c3_painting', text: 'A little girl on a gray pony came up out of the river, looking for Ilse. She looks exactly like Ilse did when she was seven. Oswin says that nobody died, and he won’t say more until they have been to the First Bridge.' },
      { after: 'c3_ninedays', text: 'The toll book of the First Bridge shows that the Order took the bridge down for nine days last winter. The king died on the third day. By the time the bridge stood again, the whole capital had forgotten his daughter.' },
      { after: 'c3_sorry', text: 'Lord Marshal Thorne and Averil were tricked into a duel by forged letters, and they have made up. Now Roderic’s army has crossed the Third Bridge and is on its way to Stagmere.' },
    ],
  },
  {
    n: 4,
    whole: 'Dunstan mended his family’s gate, and they thanked him without knowing who he was. Roderic read Ilse’s letter and didn’t believe it, but he kept it. His new captain is Ingram Vale, who doesn’t remember the garrison. The company saved the Seventh Bridge at Millbridge from the Order, and that evening the people of the town took it down themselves, to keep the war away. Oswin has promised to tell the company everything, as soon as there is a door they can close.',
    bits: [
      { after: 'c4_west', text: 'The company crossed the Third Bridge dressed as pilgrims, between soldiers who were asleep on their feet. They are on the way to warn Millbridge about the Order, and to bring Ilse’s letter to Roderic. Dunstan’s farm is on the way.' },
      { after: 'c4_soup', text: 'Dunstan’s family didn’t know him. The company saved their farm from Roderic’s foragers, and Dunstan mended the gate, as he had once promised to. He didn’t tell them who he is.' },
      { after: 'c4_tune', text: 'Roderic read the letter and said that he has no niece. Then he hummed the end of the girl’s tune without knowing how he knew it. The new captain of his vanguard is Ingram Vale, who doesn’t remember the garrison.' },
      { after: 'c4_ash', text: 'Above Millbridge, the Order burned the windmills and sent carts of powder down the road, and the company stopped them. That was only meant to keep them busy. There is more powder under the bridge.' },
      { after: 'c4_stands', text: 'The company put out the fuses under the Seventh Bridge, and it is still standing. Two armies will be there by tonight, and the people of Millbridge are holding a meeting.' },
    ],
  },
];

const at = (id: string) => ROUTE.findIndex((s) => 'id' in s && s.id === id);
/** The chapters that are over in short, and as much of this one as has happened. */
export function soFar(g: { step: number }): { n: number; title: string; text: string[] }[] {
  const out: { n: number; title: string; text: string[] }[] = [];
  for (const [i, s] of ROUTE.entries()) {
    if (s.k !== 'chapter' || i >= g.step) continue;
    const t = TOLD.find((q) => q.n === s.n);
    const end = ROUTE.findIndex((q) => q.k === 'end' && q.n === s.n);
    if (!t) continue;
    const text = end >= 0 && end < g.step ? [t.whole] : t.bits.filter((b) => at(b.after) < g.step).map((b) => b.text);
    if (text.length) out.push({ n: s.n, title: s.title, text });
  }
  return out;
}
