/** SPOILERS. Talks in camp: two or three people, when they have something to say. */
export interface TalkDef {
  id: string;
  who: string[];
  /** there once this battle is won, and gone when `until` is */
  after: string;
  until?: string;
  /** another talk that has to come first */
  need?: string;
  title: string;
  /** lines as in a scene (script.ts), only talking */
  text: string;
  gives?: string;
}
export const TALKS: TalkDef[] = [
  {
    id: 'letters', who: ['joss', 'dunstan'], after: 'bridge', until: 'bells', title: 'Letters home', text: `
      dunstan: How do you spell “heroically”?
      joss: What’s the rest of the sentence?
      dunstan: “Today I fell in the river heroically.”
      joss: You could write “today I pushed a man into the river.” That also happened.
      dunstan: She’d worry about the man.
      joss: What do you hear from the farm?
      dunstan: The roof’s holding. My brother broke the good plow. They all ask when I’m coming, and I say after the harvest, and I never say which harvest.
      dunstan: Who do you write to?
      joss: Nobody. It was only ever me and my mother, and she’s been gone six years. I write in the ledger. That’s plenty of writing.
    `,
  },
  {
    id: 'joke', who: ['joss', 'petra'], after: 'bridge', until: 'bells', title: 'An old joke', text: `
      joss: Did you ever write anything in my ledger? Besides “eleven months”?
      petra: I drew a duck once. Why?
      joss: There’s a line from three years ago. It says “Toll: none.” It’s in my handwriting, and the rest of it is smudged.
      petra: You? You let somebody cross for free?
      joss: That’s how I know it’s a joke. I charged my own mother.
      petra: Well, it wasn’t me. If I faked your handwriting, I’d have made you sign something useful.
      joss: That’s what I thought. It’s good work, though. It looks exactly like mine.
    `,
  },
  {
    id: 'stove', who: ['sorrel', 'dunstan'], after: 'mill', until: 'bells', title: 'The stove that works', text: `
      dunstan: You’ve been sitting on that stove since breakfast.
      sorrel: I’m not sitting on it. I’m sitting near it, from above.
      dunstan: Can’t you just make a fire? You’re a witch.
      sorrel: I can set things on fire. That’s different from being warm. Marrow says I’m drafty on the inside.
      dunstan: Do you miss her?
      sorrel (sad): She taught me everything, and then she packed my bag in ten minutes. She wouldn’t even let me finish my soup.
      dunstan: I could make you soup.
      sorrel: Is it good?
      dunstan: It’s hot.
      sorrel (happy): Dunstan, that’s the nicest thing anybody has said to me in this country.
    `,
  },
  {
    id: 'names', who: ['oswin', 'joss'], after: 'marsh', until: 'bells', title: 'One copper a name', text: `
      joss: Do you really read all of the names out loud?
      oswin: Every one. It takes two days. By the end I have no voice, and my prior has no patience.
      joss: Why bother? They can’t hear you.
      oswin: No. But we can. You’d be surprised how quickly someone is gone once nobody says their name.
      joss: That’s what the ledger’s for. I may not know who they were, but I know they came through on a Tuesday with two goats.
      oswin: You’re better at my job than I am, Sergeant.
      joss: Is something wrong, Brother?
      oswin: I was thinking that I should have come here years ago. Go to bed. It’ll keep.
    `,
  },
  {
    id: 'chicken', who: ['petra', 'sorrel'], after: 'banners', until: 'bells', title: 'How to steal a chicken', text: `
      sorrel: Is it true you’re a criminal?
      petra: It’s true I got caught. Everyone at that trial had eaten my venison, including the judge.
      sorrel: Could you teach me something? In case the army doesn’t work out.
      petra: Fine. To steal a chicken, first you make friends with the dog.
      sorrel: And then?
      petra: That’s it. After that you have a dog. You won’t need a chicken.
      sorrel: Petra, that’s not a crime. That’s just a nice afternoon.
      petra: Tell anyone, and I’ll say you snore.
    `,
  },
  {
    id: 'bett1', who: ['bett', 'petra'], after: 'wood', until: 'bells', title: 'Three words', text: `
      bett: I had a longer letter written, you know. It was four pages.
      petra: What happened to it?
      bett: I read it back and it was all about how quiet the wood got. So I burned it and wrote “come home, coward.”
      petra: The spelling was good.
      bett: I had help. Are they treating you right here?
      petra: The food’s bad, the roof leaks, and the sergeant writes down everything I say.
      bett: So you’re happy.
      petra: I’m not going to talk to you if you’re going to be like this.
    `,
  },
  {
    id: 'literal', who: ['averil', 'petra'], after: 'signal', until: 'bells', title: 'Watch your back', text: `
      petra: I don’t like knights. So you should watch your back.
      averil: I can’t. I’ve tried it with two mirrors. But if you would watch mine, I would be glad to watch yours.
      petra: That was a threat.
      averil: Oh. I see. I’m sorry, would you like to say it again? I could look worried.
      petra: ...No. The moment’s gone.
      averil: I did mean the offer.
      petra: You know what? Fine. If you ever call me “good woman,” it’s off.
      averil: I would never. I hardly know whether you are.
    `,
  },
  {
    id: 'orders', who: ['averil', 'joss'], after: 'signal', until: 'bells', title: 'Eleven times', text: `
      joss: You told us you read your orders eleven times.
      averil: Yes. I thought that if I read them carefully enough, there would be a word I had missed. “Pretend to,” perhaps. Or “don’t.”
      joss: Who signed them?
      averil: The Heron did. That is what I can’t understand. I’ve ridden with her for a year, and she carries spiders outside.
      joss: Do you still have them?
      averil: I kept them. Here. The ink is brown, though. She always writes in black.
      joss: Brown ink and a white wax seal. I’ve only ever seen one kind of letter like that, and it comes from people who fix bridges.
    `,
  },
];
