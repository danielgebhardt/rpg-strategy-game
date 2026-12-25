/** What the first battle teaches, by the player's turns in it. */
export const LESSONS: { at: number; title: string; text: string; finger?: string }[] = [
  { at: 1, title: 'Whose turn is it?', text: 'The bar along the top shows who acts next. Click a blue tile to walk there. Point at a foe in red to see what an attack would do, and click them to attack.', finger: 'The bar along the top shows who acts next. Tap a blue tile to see the way there, and tap it again to walk. Tap a foe in red to see what an attack would do, and tap them again to attack.' },
  { at: 2, title: 'Mind their backs', text: 'The arrow at someone’s feet shows which way they face. From behind, a blow hurts a third more and can’t be dodged. If a friend stands right across from you, they join in.' },
  { at: 3, title: 'Mind the edge', text: 'Dunstan’s Shield Bash pushes a foe back two tiles. On a bridge, that is worth thinking about.' },
  { at: 5, title: 'The Ledger', text: 'Did something go badly? Press L. Three times in a battle, Joss can strike out a line, and it never happened.', finger: 'Did something go badly? Tap Ledger at the top. Three times in a battle, Joss can strike out a line, and it never happened.' },
];
