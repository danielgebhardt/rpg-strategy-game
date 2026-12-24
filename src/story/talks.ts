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
  // ------------------------------------------------------------------ chapter 2
  {
    id: 'stripes', who: ['petra', 'joss'], after: 'wash', title: 'Time served', text: `
      petra: I had a chance to run, you know. On the beach. It was dark, and everyone was drowning.
      joss: I noticed that you didn’t.
      petra: I was busy. Your friar was lying on my foot.
      joss: I could write that down as good behavior.
      petra: How much is that worth?
      joss: A week.
      petra: I saved a holy man from the sea!
      joss: It’s a river. A week and a half.
    `,
  },
  {
    id: 'supper', who: ['tibb', 'dunstan'], after: 'hollin', title: 'One sock', text: `
      tibb: What’s she like? The person who sews names in socks.
      dunstan: She’s small. She’s very loud. She once chased a bull out of the kitchen with a ladle.
      tibb: Did she win?
      dunstan: The bull still won’t look at her. Why do you ask?
      tibb: I like to know who I’m carrying. I know a lot about Maud. She pressed flowers in the prayer book, and she was left-handed.
      dunstan: What do you think yours are like? Your people?
      tibb (sad): I think they bought good boots. That’s all I’ve got. Somebody made sure that my feet were dry.
    `,
  },
  {
    id: 'thief', who: ['averil', 'tibb'], after: 'hollin', title: 'The code of thieves', text: `
      averil: Tibb, I believe you have my other glove.
      tibb: It says “A. Rook” on the inside.
      averil: Yes. That’s how I know that it’s mine.
      tibb: You could have two names on it. Yours and somebody’s.
      averil: Whose?
      tibb: Whoever finds it. Then if you got lost, they’d both know to look for each other.
      averil: ...You may keep the glove.
      tibb: I already wrote “Tibb” in it.
    `,
  },
  {
    id: 'sixdays', who: ['petra', 'oswin'], after: 'house', until: 'osk', title: 'Counting', text: `
      petra: That’s one day gone, Brother.
      oswin: I know, Petra. I’m counting too.
      petra: I’ve known a lot of men who were about to tell me something. They mostly never did.
      oswin: What did you do with them?
      petra: I left.
      oswin: And yet you’re mending my sandal.
      petra (angry): You walk too slowly with it flapping. Don’t make it into something.
      oswin: I’ll tell you all of it. I’m only trying to find an order to say it in that lets me go on being your friend at the end.
      petra: ...Hold still. There’s a nail in this.
    `,
  },
  {
    id: 'twosons', who: ['dunstan', 'joss'], after: 'weir', title: 'Two sons', text: `
      dunstan: I’ve been thinking that it’s better this way.
      joss: How could it be better?
      dunstan: She isn’t worried. She used to lie awake about me. Now she’s sleeping all night. That’s something.
      joss: Dunstan.
      dunstan (sad): I keep thinking that there’s an extra chair at the table, and they don’t know why.
      joss: Tell me about the farm. All of it. The bull, the plow and the roof.
      dunstan: Why?
      joss: So that I can write it down.
    `,
  },
  {
    id: 'scarf', who: ['sorrel', 'tibb'], after: 'orchard', title: 'An orange scarf', text: `
      tibb: Did it hurt? When she didn’t know you?
      sorrel: Yes. Then she made me porridge, and it was burnt, and that hurt more.
      tibb: I’d like that. Somebody to be sad about.
      sorrel: You can have half of mine. She’s mean, she cheats at cards, and she’ll teach you to talk to pigs.
      tibb: Really?
      sorrel (happy): You’d have to be her student, though. That would make me your elder. You’d have to carry my things.
      tibb: I’m already carrying your things.
      sorrel: That’s... Tibb, give me back my hat.
    `,
  },
  {
    id: 'shoulder', who: ['averil', 'joss'], after: 'heron', title: 'Left shoulder', text: `
      averil: She was right. You do drop your left shoulder.
      joss: Nobody’s ever told me that. How would she know after one fight?
      averil: She wouldn’t. It took me a month to see it. One would have to have trained with you for years.
      joss: I learned from the Captain, and from hitting a post behind our house.
      averil: By yourself?
      joss: Yes. I think so. There were two sticks, though. I remember that there were always two sticks.
      averil: Perhaps you kept a spare.
      joss: That must be it.
    `,
  },
  {
    id: 'bett2', who: ['bett', 'averil'], after: 'hollin', title: 'How knights sleep', text: `
      bett: Is it true that knights sleep standing up?
      averil: No. Horses do. We’re often seen together, so I understand the confusion.
      bett (happy): You’re funny.
      averil: I’m told that I’m not.
      bett: Who told you that?
      averil: Everyone. It was at a dinner.
      bett: Well, they’re not here, and I am. Want to learn how to throw an axe?
      averil: At what?
      bett: See, that’s the first thing anybody sensible asks. You’ll do fine.
    `,
  },
  {
    id: 'farside', who: ['osric', 'oswin'], after: 'ferry', title: 'The far side', text: `
      osric: You don’t sleep much, Brother.
      oswin: Neither do you.
      osric: I’m old. What’s your excuse?
      oswin: I was a friend to someone powerful. He told me everything, because I was the one person who could never repeat it. That was my whole job.
      osric: That’s a heavy cargo.
      oswin: I thought that if I carried it far enough, there’d be somewhere to put it down.
      osric: Forty years on the water, and I’ll tell you what I know. You don’t put it down. You just get to the other bank, and somebody helps you unload.
    `,
  },
];
