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
    id: 'armor', who: ['petra', 'joss'], after: 'bridge', until: 'mill', title: 'A hole in a coat', text: `
      petra: There’s a hole in your coat, Sergeant.
      joss: It was only a knife.
      petra: Dunstan wears mail, and you wear wool. Who decided that?
      joss: I did. Mail costs money.
      petra: The merchant has a suit of old mail for two hundred gold. Buy it before we go anywhere else.
      joss: That’s a lot of money for a coat.
      petra: It’s cheap for a sergeant. If you get yourself killed, I’ll have to do the paperwork.
    `,
  },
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
  // ------------------------------------------------------------------ chapter 3
  {
    id: 'sheets', who: ['dunstan', 'petra'], after: 'pass', until: 'stagfield', title: 'Clean sheets', text: `
      dunstan: Have you slept in your bed yet?
      petra: No. It’s too soft. I slept on the floor next to it.
      dunstan: Me too! I thought I’d break it.
      petra: They gave me a room with a lock on the inside, Dunstan. I’ve never had a lock on the inside.
      dunstan: Is that good?
      petra: I got up four times to check that it still worked.
      dunstan: They left a mint on my pillow. I think somebody lost it. I’ve been asking around.
      petra (happy): Don’t stop asking. I want to see how far you get.
    `,
  },
  {
    id: 'forty', who: ['joss', 'averil'], after: 'pass', until: 'stagfield', title: 'Two years at a door', text: `
      joss: You guarded the Princess for two years, and you never told us about it.
      averil: You never asked me what I did before the war. You asked me whether I could cook.
      joss: That was the more urgent question. What’s she like?
      averil: She practices her signature. She says somebody may need to compare it one day.
      joss: That’s a sad thing for a seventeen-year-old to think about.
      averil: I told her so. She said I should practice mine too.
      joss: Did you?
      averil (sad): Every evening, for a month. I thought she was only being thorough.
    `,
  },
  {
    id: 'yield', who: ['sorrel', 'averil'], after: 'tourney', until: 'stagfield', title: 'A scarf for luck', text: `
      sorrel: Three different knights asked me for my scarf today.
      averil: It’s a custom. A knight carries a lady’s scarf into the lists, for luck.
      sorrel: I thought they were cold!
      averil: What did you tell them?
      sorrel: I said, “Get your own.”
      averil: One of them has written a poem about it. It is being read aloud at supper.
      sorrel (shock): Is it any good?
      averil: No. It rhymes “sorrel” with “moral,” and then with “quarrel.”
      sorrel (happy): Can we sit near the front?
    `,
  },
  {
    id: 'wax', who: ['oswin', 'averil'], after: 'tourney', until: 'firstbridge', title: 'White wax', text: `
      averil: Brother Oswin, may I ask you something about your Order?
      oswin: You may. I might not be brave enough to answer.
      averil: The man at the tourney had never met the Princess. He didn’t hate her. He looked as if he were putting out a lamp.
      oswin (sad): That’s how they’re taught to think about it. They believe they’re making things quieter.
      averil: Did you ever believe that?
      oswin: I believed the man who said it. That’s much easier to do, and it’s much harder to stop.
      averil: I believed a letter.
      oswin: Then you know how it goes. Come on. Let’s see if there’s any soup left. We’ll both feel braver.
    `,
  },
  {
    id: 'pudding', who: ['sorrel', 'joss'], after: 'rivergate', until: 'stagfield', title: 'What the river wanted', text: `
      sorrel: I can’t stop thinking about that little girl. She wasn’t angry. She was lonely.
      joss: She nearly drowned all of us.
      sorrel: I’ve been that lonely! I didn’t have a pony, that’s all.
      joss: Did you notice that none of the pale ones have ever attacked the ledger? I dropped it on those stairs. They walked around it.
      sorrel: Maybe they can’t read.
      joss: One of them stopped and looked at the page for a while.
      sorrel (shock): Which page?
      joss: I don’t know. It was open to last spring. It’s all names.
    `,
  },
  {
    id: 'arden', who: ['tibb', 'joss'], after: 'firstbridge', until: 'stagfield', title: 'Four hundred names', text: `
      joss: “Edith Holt, with a goose. Peter Vane, his wife, and three children. Old Tam, no toll, he never pays.” Do you want me to stop?
      tibb: No. Keep going.
      joss: That was three hundred and ninety. You haven’t liked any of them.
      tibb: I liked Old Tam.
      joss: You can’t be Old Tam.
      tibb: What if I hear it and I don’t know it’s mine? What if you read it already?
      joss: Then it’s still in the book, and I’ll read it to you again tomorrow. It isn’t going anywhere.
      tibb (sad): Joss? If it turns out that nobody’s looking for me, can I still stay?
      joss: You’re already in the ledger, Tibb. You’re on the first page of the new month. “Tibb Magpie, one of ours. Toll: none.”
    `,
  },
  {
    id: 'mended', who: ['oswin', 'petra'], after: 'firstbridge', until: 'stagfield', title: 'What Petra knows', text: `
      petra: I’ve been working it out, you know. I’m a poacher. I can read tracks.
      oswin: What do the tracks say?
      petra: A bridge comes down, and people forget each other. Your friend with the hammer didn’t know that. You did.
      oswin: Yes.
      petra (angry): So when we cut the Ninth Bridge, you knew what it would do to us.
      oswin (sad): I didn’t know you were going to cut it. By the time I saw the axes, it was already over.
      petra: Who’s forgotten me, Brother? On the west side?
      oswin: Everybody who only knew you there.
      petra: Huh.
      petra: Well, the judge, then. That’s one good thing. Tell Joss the rest of it. He’s a grown man. He should hear it from you before he works it out by himself.
      oswin: I will. I promised you, and I’ve run out of bridges to hide behind.
    `,
  },
  {
    id: 'glove', who: ['averil', 'dunstan'], after: 'duel', until: 'stagfield', title: 'Adequate', text: `
      averil (happy): He said my footwork is adequate, Dunstan.
      dunstan: Is that good?
      averil: He once told the King a victory was “acceptable.” The King had it carved over a door.
      dunstan: My father’s like that. He looked at a wall I’d built for two days, and he said, “That’s up, then.”
      averil: Were you proud?
      dunstan: I nearly cried. I went and stood behind the barn.
      averil: I also went and stood behind something. It was a very large rock.
    `,
  },
  {
    id: 'antlertalk', who: ['petra', 'joss'], after: 'stag', until: 'stagfield', title: 'Fog', text: `
      petra: I hear you wrote “missed” in the ledger.
      joss: You asked me to.
      petra: I know I did. I thought you’d argue about it more.
      joss: I put a small drawing next to it.
      petra: What does it show?
      joss: You, and some fog. The fog has antlers.
      petra (happy): ...All right. You can leave that in.
    `,
  },
  {
    id: 'bett3', who: ['bett', 'tibb'], after: 'tourney', until: 'stagfield', title: 'Shopping', text: `
      bett: What’s in the bag?
      tibb: Spoons.
      bett: Whose spoons?
      tibb: They belong to somebody called “Property of the Crown.” It’s written on every one of them. She must be very rich.
      bett (happy): Oh, kid. Come here. Sit down. Let me tell you who that is.
      tibb (shock): ...We should put them back.
      bett: We should put most of them back.
    `,
  },
  {
    id: 'oldwater', who: ['osric', 'tibb'], after: 'rivergate', until: 'stagfield', title: 'Rowing lesson', text: `
      tibb: Osric, how do you row somewhere if you can’t see it?
      osric: You pick something behind you and you keep it straight. A tree, or a light in a window. You row by what you’re leaving.
      tibb: What if you can’t remember what you left?
      osric: Then you row by feel, and you go every night, and you don’t let anybody tell you that you’re being foolish.
      tibb: Did they tell you that?
      osric: Everybody at the landing did. Then all of you came along, and you got into the boat.
    `,
  },

  // ------------------------------------------------------------------ chapter 4
  {
    id: 'hoods', who: ['averil', 'petra'], after: 'pilgrims', title: 'A good disguise', text: `
      averil: I think I would have made a good pilgrim.
      petra: You saluted one of the guards.
      averil: He was asleep.
      petra: You saluted a sleeping guard, in a robe, with a lance.
      averil: It would have been rude not to.
      petra (happy): Never change. I mean that. Not even a little.
    `,
  },
  {
    id: 'fourchairs', who: ['dunstan', 'joss'], after: 'farm', title: 'Four chairs', text: `
      dunstan: She salts it the same way.
      joss: The soup?
      dunstan: Too much, and then she says, “It needed that.” She said it to Wat last night. She used to say it to me.
      joss: You could go back. When this is over, you could knock on the door and tell them.
      dunstan (sad): Tell them what? “I’m your son, and you’ll have to take my word for it?”
      joss: You wouldn’t have to ask them for that. I have your enlistment page in the ledger. It says “Dunstan Pike, son of Nell and Hob, of Pike’s Farm.” I wrote it down the day you came. You were eating an onion.
      dunstan: ...It says that? With their names?
      joss: With their names.
      dunstan (happy): It was a good onion.
    `,
  },
  {
    id: 'letters2', who: ['petra', 'dunstan'], after: 'farm', title: 'One more letter', need: 'fourchairs', text: `
      petra: Are you writing to them again?
      dunstan: Yes.
      petra: They’ll send it back.
      dunstan: I’m not signing this one. It says, “Dear Mr. and Mrs. Pike, thank you for the soup. The gate will need oil in the spring.”
      petra: Give it here. I’ll find somebody who’s going that way.
      dunstan: You said letters were a waste of ink.
      petra: I say a lot of things.
    `,
  },
  {
    id: 'ditch', who: ['joss', 'averil'], after: 'regent', title: 'The ditch', text: `
      averil: He kept the letter.
      joss: I saw that.
      averil: He said he did not believe a word of it. Then why did he keep it?
      joss: I’ve got a line in this book that says I have a sister. The first time I read it, I thought it was a mistake. I read it again every night anyway.
      averil: Do you believe it now?
      joss: I believe somebody ran next to that pony. I’d like it to have been him.
    `,
  },
  {
    id: 'vale', who: ['joss', 'dunstan', 'petra'], after: 'regent', title: 'Captain of the vanguard', text: `
      dunstan: He’s alive! The Captain’s alive! Why isn’t anybody jumping?
      petra: Because of what the Regent said. They found him alone, minding an empty toll house.
      dunstan: That’s him! That’s exactly what he would do!
      petra: He told them there had never been anybody else, Dunstan.
      dunstan (sad): Oh.
      joss: He taught us how to hold a bridge. If he’s in front of the western army, then he’s going to hold one against us, sooner or later, and he won’t know who he’s doing it to.
      petra: He’ll still be better at it than we are.
      joss: Yes. That’s what I was thinking about.
    `,
  },
  {
    id: 'candle', who: ['sorrel', 'oswin'], after: 'mills', title: 'Candles', text: `
      sorrel: That woman, Calla. She gave away the memory of the fire, didn’t she? The one that burned her.
      oswin: Yes. She asked to.
      sorrel: But then why does she keep lighting them?
      oswin: Because she forgot why she was afraid. She does remember there was something. She keeps going back to look for it.
      sorrel: My teacher says a burn is how your hand remembers the stove.
      oswin (sad): I wish somebody had said that to us thirty years ago.
    `,
  },
  {
    id: 'bett4', who: ['bett', 'petra'], after: 'farm', title: 'Eleven months', text: `
      bett: How many months do you have left, Quill?
      petra: I stopped counting when the Eighth Bridge burned.
      bett: You used to scratch the days into your bow. I saw it. That bow looks like a cat lives with you.
      petra (happy): Joss says he’ll sign my papers whenever I ask him to.
      bett: So why haven’t you asked him?
      petra: Because then I’d have to decide where to go.
      bett: I came along to get you through your sentence. I thought we’d go back to the wood afterward, the two of us.
      petra: Is that what you want?
      bett: I did, until I watched that big idiot fix a gate for people who had never heard of him. Now I’d feel bad about the wood.
      petra (happy): You’ve gone soft, Bett.
      bett (angry): Say that a little louder, and I’ll put you in the next river myself.
    `,
  },
  {
    id: 'stone', who: ['tibb', 'joss'], after: 'arches', title: 'Bridge Street', text: `
      tibb: There’s a Bridge Street in Millbridge. I went and looked. There’s a baker, and a man who fixes clocks.
      joss: No boots?
      tibb: No boots. Every town has a Bridge Street. I counted. There are at least nine.
      joss: Then you’ve got eight left.
      tibb: Doesn’t it bother you? Looking things up, and having them not be there?
      joss: It bothers me when I don’t look.
    `,
  },
  {
    id: 'twocups', who: ['osric', 'joss'], after: 'landing', title: 'Too strong', text: `
      osric: You want to ask me why I didn’t tell her.
      joss: I wasn’t going to.
      osric: When I met her the first time, I didn’t tell her I was going to marry her, either. I said I liked the tea.
      joss: Did you?
      osric: It was terrible. I drank it for forty years.
      osric (happy): I can wait for a second cup.
    `,
  },
  {
    id: 'hazel', who: ['joss', 'tibb'], after: 'lockup', title: 'Forty-one names', text: `
      tibb: You wrote down all of them?
      joss: All forty-one, and the names of the people in the diaries.
      tibb: The toll ledger’s going to be full.
      joss: I’ve started writing in the margins.
      tibb: Joss, if there was a page for me... I mean, if somebody was sitting in a jail somewhere because they wouldn’t say I was made up...
      joss: Then we’d go and get them out.
      tibb: Even if it was only one person?
      joss: It only takes one.
    `,
  },
];
