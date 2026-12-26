/** SPOILERS. The scenes of chapter 4, written like a play (script.ts says how). */
import type { SceneDef } from './script';
import { BATTLES2 } from './battles2';
import { BATTLES4, BURNING } from './battles4';
import { PLACES } from './places';
import { edited, type Edit } from '../data/fields';

const on = (id: string) => BATTLES4.find((b) => b.id === id)!.map;
const barn = PLACES.barn.map;
/** the Seventh Bridge while it still reached the other side */
const whole = edited(on('plank'), [2, 3, 4, 5, 6].flatMap((y): Edit[] => [[21, y, '_', '4'], [22, y, '_', '4'], [23, y, '=', '4']]));

export const SCENES4: SceneDef[] = [
  {
    id: 'c4_robes', map: on('pilgrims'), light: 'wetnight', zoom: 1.35,
    script: `
      > music tension
      > at joss 19,5 3
      > at dunstan 20,4 3
      > at petra 20,6 3
      > at averil 21,5 3
      > at tibb 19,7 3
      > at oswin 18,5 1
      > at sorrel 21,6 3
      > look 19,5
      > title The Third Bridge, two nights later
      oswin: Keep your hoods up. Pilgrims walk slowly, and they look at the ground.
      averil: What should I do with my lance?
      oswin: It’s a staff.
      averil: It has a blade on the end of it.
      oswin: Then it’s a staff that has had a difficult life.
      sorrel: This robe is the first warm thing anybody has given me in the whole war. I’m keeping it.
      petra: The Princess’s pass got us through the eastern lines. It’s worth nothing on this side. If anybody stops us, we’re walking to the shrine at Millbridge to pray for dry weather.
      dunstan: I’d pray for that right now.
      > look 9,5
      ~ There are lamps on the bridge, and soldiers of the west around them. None of them is moving.
      tibb: They’re asleep. All of them are asleep, standing up.
      joss: They marched to the causeway and back in three days. I’d be asleep too.
      > look 19,5
      joss: We don’t need to fight anybody. Walk around them, and don’t step right next to one, or he’ll wake up. If one of them goes down, the noise will wake the rest.
      averil: And if they do wake up?
      joss: Then we’re very bad pilgrims, and we should get to the other side.
    `,
  },
  {
    id: 'c4_west', map: barn, calm: [], light: 'dawn', zoom: 1.4,
    script: `
      > music camp
      > at joss 5,4 2
      > at dunstan 7,5 3
      > at petra 3,5 1
      > at oswin 4,6 0
      > at tibb 8,4 3
      > at averil 6,3 2
      ?bett > at bett 7,3 2
      > look 5,5
      > title An empty barn on the west bank
      petra: I can smell our side of the river. It smells like cows.
      dunstan (happy): That’s home!
      ?bett bett: My wood is on this side of the river, too. If anybody asks, I’ve never heard of the place, and those aren’t my snares.
      joss: Millbridge is two days south. We have to warn them about the Order, and we have a letter for the Regent. His camp is in between.
      dunstan: Our farm’s on the way.
      petra: Dunstan, it’s half a day in the wrong direction.
      dunstan: It’s a little bit on the way.
      > wait 600
      ~ Nobody says anything. They have all seen the letter that came back, and how politely it was written.
      dunstan (sad): I know what the letter said. I know they won’t know who I am. I just want to see if the gate’s still broken. I said I’d fix it before I left, and I didn’t.
      > wait 600
      joss: It’s on the way.
      petra: It’s completely on the way.
    `,
  },
  {
    id: 'c4_home', map: on('farm'), light: 'dusk', zoom: 1.35,
    script: `
      > music home
      > at nell 5,2 2
      > at hob 4,3 2
      > at wat 8,3 2
      > at dunstan 8,7 0
      > at joss 7,8 0
      > at petra 8,9 0
      > look 7,5
      > title Pike’s Farm
      > walk dunstan 8,5
      nell: Good evening! Are you folks lost?
      > wait 900
      dunstan: No, ma’am.
      nell: You’re a big one, aren’t you? Hob, look at the size of him. He’s as big as you are.
      hob: Bigger. Somebody fed him right.
      > wait 700
      dunstan (sad): Yes, sir. Somebody did.
      > face dunstan 1
      wat: That’s our bull over there. Please don’t go near the pen. His name’s Buttercup, and he’s only nice when he’s asleep.
      dunstan: I know. I mean... he looks like that kind of bull.
      > face petra 2
      petra: Joss. There are torches on the road.
      > sfx fall
      > music tension
      > at westhalberd 7,12 0
      > at westsword 6,12 0
      > look 7,10
      westhalberd as Sergeant: By order of the Regent! This farm owes the army forty sacks of flour, two pigs and the barn!
      hob (angry): We gave you the flour last week!
      westhalberd as Sergeant: Then this will be quick.
      > look 8,6
      dunstan (angry): No, sir.
      westhalberd as Sergeant: Who are you supposed to be?
      > wait 600
      dunstan: Nobody. I’m just passing through.
      joss: That wheat’s dry, and they’ve brought torches. Stay close to the family, and whatever you do, don’t wake up the bull.
    `,
  },
  {
    id: 'c4_soup', map: edited(on('farm'), [[7, 3, 'J'], [8, 3, 'J']]), calm: [], light: 'night', zoom: 1.5,
    script: `
      > music home
      > at nell 6,3 1
      > at hob 5,4 1
      > at wat 7,2 2
      > at dunstan 8,4 3
      > at joss 9,5 3
      > at petra 9,2 3
      > look 7,4
      ~ Nell Pike has made soup for everybody. She gives Dunstan the biggest bowl, and a blanket.
      nell: Eat. You saved our house. I’m sorry there aren’t enough chairs.
      wat: There’s that one, Ma.
      nell: Oh. So there is.
      > wait 800
      ~ There are four chairs at the table. Three of them are worn smooth. So is the fourth.
      hob: I don’t know why we’ve got four. I must have been in a good mood.
      nell: Somebody carved a D on the back of it. We thought it might stand for “dinner.”
      > wait 900
      petra (sad): Dunstan. Do you want me to say something?
      dunstan: No. Don’t.
      dunstan: They’re happy. Look at them. If I tell them, they won’t remember me. They’ll only find out they lost somebody.
      > black
      > gone nell
      > gone hob
      > gone petra
      > gone joss
      > light dawn
      > at dunstan 14,5 0
      > at wat 13,5 1
      > look 13,4
      > wait 500
      > clear
      ~ When the sun comes up, Dunstan is fixing the gate.
      wat: It’s been broken for two years. Pa keeps saying somebody promised to do it, and he can’t think who.
      dunstan: It’s the hinge. You have to hang it a little high, because the post leans.
      wat: How did you know the post leans?
      > wait 700
      dunstan: They all do.
      > at nell 9,5 1
      > walk nell 12,5
      nell: Look at that. It closes!
      nell: Wherever you’re from, young man, somebody raised you well. I hope they know it. They must be very proud.
      > wait 1200
      dunstan (sad): Yes, ma’am. I think they are.
      > give gatelatch
      ~ She gives him the old latch, because it seems wrong to throw it away, and a loaf of bread for the road.
    `,
  },
  {
    id: 'c4_tent', map: on('regent'), light: 'night', zoom: 1.4,
    script: `
      > music tension
      > at roderic 9,2 2
      > at westhalberd 8,3 2
      > at westsword 11,3 2
      > at joss 9,5 0
      > at dunstan 8,6 0
      > at averil 10,6 0
      > at oswin 11,5 0
      > look 9,4
      > title The Regent’s camp
      roderic: You walked through two thousand of my soldiers to bring me a letter?
      joss: Most of them were asleep, sir.
      roderic: Who is it from?
      joss: It’s from your niece.
      > wait 700
      roderic (sad): I don’t have a niece. My brother never had any children. I’m sorry, Sergeant. People keep telling me about her, and I keep having to say that.
      joss: She thought you’d say that. She asked me to bring it anyway.
      > pose roderic cast0
      ~ He reads it. It’s one page long. He gets to the end, and then he starts again at the top.
      roderic: It’s a kind letter. It’s well written, too. Whoever she is, I hope somebody’s looking after her.
      averil: Do you believe any of it, sir?
      roderic: Not a word.
      > wait 700
      ~ He doesn’t put the letter down.
      > pose roderic
      roderic: She says I fell into a ditch.
      joss: Did you?
      roderic: Everybody falls into a ditch once in a while.
      > sfx splash
      > music sallow
      > shake 0.12
      > at sallow1 5,8 0
      > at sallow2 14,8 0
      > look 9,8
      westsword as Guard (shock): Sir! The river’s in the camp! There are people in it!
      > look 9,4
      oswin (shock): They’re here for him. All of them are here for him. He’s the one who has forgotten the most.
      roderic: What did he say?
      joss: He said to stand behind us, sir! We only have to hold them until the water goes down!
    `,
  },
  {
    id: 'c4_tune', map: on('regent'), light: 'dawn', zoom: 1.5,
    script: `
      > music pony
      > at pony 9,6 0
      > at roderic 9,4 2
      > at joss 7,5 1
      > at averil 11,5 3
      > at oswin 12,6 3
      > at dunstan 6,6 1
      > look 9,5
      ~ The water has gone down. The girl on the pony hasn’t gone with it.
      pony: La, la la, la.
      > wait 700
      roderic: ...La, la.
      > wait 900
      ~ It’s the end of the tune. He has hummed it without thinking. She has been trying to remember that part all year.
      pony (happy): That’s how it goes! That’s how it ends!
      roderic (shock): How did I know that?
      averil: Who taught it to you, sir?
      roderic: Nobody did. I don’t know. I’ve never heard it before in my life.
      pony: You ran beside me. You held on to the saddle.
      > wait 900
      roderic (sad): I’m sorry, little one. You have me mixed up with somebody else.
      pony: That’s all right. I’ll wait.
      > walk pony 9,8
      > gone pony
      > music sorrow
      > wait 600
      > look 9,4
      roderic: Sergeant, I should have you arrested. You came here from the enemy, with a forged letter.
      joss: Yes, sir.
      roderic: But my vanguard leaves for Millbridge in the morning, and they march quickly. If there’s something you have to do there, do it before they arrive. I have a new captain in front, and he’s very good. He never lets anybody polish anything.
      > wait 900
      joss (shock): What’s his name?
      roderic: Vale. My men found him a few weeks ago, minding an empty toll house all by himself. Why? Do you know him?
      > wait 1000
      joss (sad): No, sir. I suppose I don’t.
      ~ The Regent folds the letter up small, and puts it inside his coat.
    `,
  },
  {
    id: 'c4_mills', map: on('mills'), light: 'smoke', zoom: 1.3,
    script: `
      > music fire
      > at joss 18,5 3
      > at petra 18,4 3
      > at sorrel 19,5 3
      > at dunstan 19,6 3
      > at oswin 17,6 3
      > look 17,5
      > title The windmills above Millbridge
      sorrel (shock): They’re burning the mills! There are people’s houses down there!
      petra: Look at the carts, Joss. Look at what’s under the cloth.
      joss: That’s powder. This road goes straight down to the bridge.
      > at calla 4,3 1
      > look 5,4
      calla: Hello, Brother Oswin. You look tired.
      oswin (sad): Calla. You lit the lamps on the Fourth Bridge every night for six years. Children used to come and watch you do it.
      calla: Did they? That sounds nice.
      > wait 600
      oswin: You were there. They used to clap.
      calla: I gave that one to the river. I gave it all of the ones that hurt, and it turned out they were the same ones.
      > look 17,5
      sorrel: She’s standing in it. She’s standing in the fire, and she isn’t even warm.
      joss: The carts are what matters. If one of them gets to the end of this road, there won’t be a bridge. And there’s enough powder in every one of them to take half the hill along.
    `,
  },
  {
    id: 'c4_ash', map: edited(on('mills'), [...BURNING, [11, 9] as const].map(([x, y]): Edit => [x, y, 'Z'])), light: 'dusk', zoom: 1.5,
    script: `
      > music sorrow
      > at calla 9,5 1
      > pose calla hurt
      > at oswin 11,5 3
      > at sorrel 12,4 3
      > at joss 12,6 3
      > at petra 14,5 3
      > look 11,5
      calla: You put them out. It’s dark now.
      oswin: It’s only evening, Calla.
      calla: I don’t like it when it’s dark. I don’t remember why.
      > wait 700
      sorrel: Here. Hold this.
      ~ Sorrel lights a candle and gives it to her. It’s a very small one.
      calla: ...Did they really clap?
      oswin: Every night.
      > wait 900
      calla: Master Kell is already under the bridge. He’s been there since yesterday. The carts were only there to keep you busy.
      petra (angry): You could have started with that!
      calla: Nobody asked me.
      > at penn 16,6 3
      > at hand1 17,5 3
      > walk penn 14,6
      penn: Are you the people who saved my mills? I’m Dorcas Penn. I’m the mayor here, on both banks. Sixteen are still standing. You can have flour for the rest of your lives.
      joss: Mayor, there’s more powder under your bridge. We’re going down there now.
      penn: And after that? I’ve been up on the roof with a spyglass. There’s an army coming from the west, and there’s another one coming from the east. They’ll both be here tomorrow, and they both want my bridge.
      > wait 700
      joss: We’ll save the bridge first. Then we’ll think about the armies.
      > wait 500
      penn: Yes. That’s one way to do it.
      ~ She looks down the hill at the bridge for a long time.
    `,
  },
  {
    id: 'c4_under', map: on('arches'), light: 'dawn', zoom: 1.35,
    script: `
      > music tension
      > at joss 9,9 0
      > at dunstan 10,9 0
      > at petra 8,10 0
      > at tibb 11,10 0
      > look 9,8
      > title Under the Seventh Bridge
      tibb: There are four kegs. They’re chained to the piers, and all of the fuses are lit.
      > at kell 10,3 2
      > look 10,5
      kell (happy): Good morning! You’re just in time! Mind the third step, there’s something under it!
      dunstan: Is he laughing?
      kell: I’ve got nothing against you, honestly! I’ve got nothing against anybody! Forty years I’ve been doing this, and do you know how many people have come to watch? None! They always run away!
      > look 9,8
      petra: I wonder why.
      joss: The fuses are long, but they aren’t that long. Break the chains, and the kegs will roll into the river. The water comes up under here every little while, so don’t be standing in the mud when it does.
      tibb: What about the little things he’s throwing around?
      joss: They don’t go off right away. He gives them a moment first. I think he likes to watch our faces.
    `,
  },
  {
    id: 'c4_stands', map: whole, calm: [], light: 'day', zoom: 1.4,
    script: `
      > music victory
      > at joss 14,4 1
      > at dunstan 13,3 1
      > at petra 13,5 1
      > at tibb 12,4 1
      > at averil 15,3 2
      > at oswin 15,5 0
      > at sorrel 12,5 1
      ?bett > at bett 12,3 1
      > look 14,4
      > title On the Seventh Bridge, that morning
      tibb (happy): We did it! It’s still here! We’re standing on it!
      dunstan (happy): We saved one! We actually saved one!
      sorrel (happy): And I didn’t have to set fire to anything!
      ?bett bett (happy): I used to rob the people who came over bridges like this one. Nobody at home can ever hear that I saved it.
      averil: I would like to jump up and down. Is that allowed on a bridge?
      petra: Go ahead. It’ll hold.
      ~ Averil jumps up and down, once, very seriously.
      > pose joss cast0
      ~ Joss opens the ledger. He writes: “Millbridge. Standing.” He underlines it.
      > pose joss
      > wait 600
      oswin: I’d stopped believing I would ever see that line in a book.
      > at penn 18,4 3
      > walk penn 16,4
      penn: Well, there you are. There’s bread, and there’s a dry barn. Get some sleep, all of you.
      joss: What about the armies?
      penn: They’ll be here by tonight. The town is having a meeting about it.
      joss: Do you want us to come?
      > wait 700
      penn: No, dear. You’ve done enough.
    `,
  },
  {
    id: 'c4_axes', map: on('plank'), light: 'dusk', zoom: 1.4,
    script: `
      > music tension
      > at joss 14,4 1
      > at dunstan 13,3 1
      > at petra 13,5 1
      > at oswin 15,5 1
      > at averil 15,3 1
      > look 15,4
      > title The same bridge, at sunset
      > sfx thud
      > wait 500
      > sfx thud
      averil: What is that noise?
      > at penn 21,4 3
      > at hand1 21,3 3
      > at woman 20,2 3
      > look 19,4
      ~ The people of Millbridge are standing at the east end of the bridge. All of them have brought axes. There is water where the road used to be, and there are boats tied up below.
      joss: Mayor Penn? What are you doing?
      penn: I’m sorry, Sergeant. I really am. You’ve been very good to us.
      > wait 500
      penn: The Heron has brought four thousand soldiers to the east bank, and the Regent has six thousand on the west bank. They’ve been coming for each other all year. This is the only place left for them to meet, and we live in the middle of it.
      oswin (shock): You mustn’t! You don’t know what it does! You’ll forget each other! Half of this town will forget the other half!
      > wait 900
      penn: We have boats. We’ll be on the west bank before the last plank goes. My sister lives on the other one, Brother. I’m told I won’t miss her.
      oswin: Who told you that?
      penn: A kind old man in a white coat. He was the only one who came here and told us the truth.
      > wait 900
      penn (sad): It’s our bridge. We’d rather have a river.
      > sfx fall
      > shake 0.2
      > music planks
      > look 14,4
      petra (shock): Joss! The planks are going!
      averil: The Order’s men are still on the bridge, and there are western soldiers at the far end. It is the only end that is still attached to anything.
      joss: Then that’s where we’re going! Run, and stay off the parts that are cracking!
    `,
  },
  {
    id: 'c4_dry', map: BATTLES2.find((b) => b.id === 'wash')!.map, light: 'night', zoom: 1.45,
    script: `
      > music sorrow
      > at joss 9,6 2
      > at dunstan 10,6 2
      > at petra 7,6 2
      > at averil 12,6 2
      > at oswin 6,7 2
      ?osric > at osric 4,7 1
      > look 9,7
      > title The west bank, below Millbridge
      ~ There is no bridge. There are lamps on both sides of the water, and they are the same kind of lamp.
      petra: We had it. It was standing. We had it.
      > wait 700
      dunstan: Can they still see each other? The two halves?
      oswin (sad): They can see each other. They’re wondering who those people are.
      ?osric osric (sad): I know what that’s like. You look at the lamps on the other side, and you’re sure that you left something over there.
      > at penn 14,7 2
      > look 12,7
      joss: Mayor Penn. Your sister’s over there.
      > wait 700
      penn: I’m sorry, dear, have we met? I don’t have a sister. I’ve always thought it would have been nice.
      > wait 900
      > gone penn
      > look 9,7
      averil: We did everything correctly. We found the powder. We were on time.
      joss: Yes.
      averil: Then why do I feel like this?
      joss: Because nobody blew it up. They took it down themselves, and I can’t even tell them they were wrong.
      > wait 900
      > pose joss cast0
      ~ He opens the ledger to “Millbridge. Standing.” He doesn’t strike it out. He writes under it: “It was, for one day.”
      > pose joss
      > wait 600
      petra (angry): Brother. The Ninth, the Eighth, and now this one. How many more of these are you going to watch before you tell us?
      > wait 1200
      oswin (sad): None. I’ve watched enough of them.
      oswin: Find us somewhere with a door that closes, and I’ll tell you all of it. You won’t like me afterward.
      > black
      > gone oswin
      > gone averil
      > gone petra
      > gone dunstan
      ?osric > gone osric
      > gone joss
      > wait 700
      > at westsword 9,3 2
      > at ingram 8,3 2
      > look 8,4
      > music home
      > clear
      ~ At the top of the bank, two officers of the western vanguard are watching the strangers climb out of the water.
      westsword as Lieutenant: Should we arrest them, Captain? Do you know those people?
      > wait 1100
      ingram: I’ve never seen them before in my life.
      > wait 1100
      ingram: Whoever he is, though, he’s keeping that book dry.
      > wait 1400
    `,
  },
  // ------------------------------------------------------------------ off the road
  {
    id: 'c4_jail', map: on('lockup'), light: 'cellar', zoom: 1.4,
    script: `
      > music tension
      > at joss 8,10 0
      > at petra 9,10 0
      > at tibb 7,10 0
      > at dunstan 10,10 0
      > look 8,8
      > title The lockup at Eddan
      petra: Tell me again why we’re breaking into a jail. Usually I’m on the other side of this.
      joss: There was a notice in the village. “Any person keeping a diary that disagrees with their neighbors is to be held until they are feeling better.”
      tibb: What do they write in the diaries?
      joss: What happened to them, I think.
      > at mott 8,4 2
      > at prisoner 2,1 2
      > look 6,3
      prisoner: I had a daughter! I wrote down the day she was born! I wrote down what it was like outside!
      mott: And your own husband says you never did. So who’s lying, the whole village or a book?
      > wait 600
      > look 8,9
      joss (angry): I’d like to talk to that man.
      dunstan: Talk to him, or hit him?
      joss: I’ll start with one and see how it goes.
      joss: He’s got the only keys, but those doors don’t look very strong. Anybody we let out will head straight for the way we came in.
    `,
  },
  {
    id: 'c4_diaries', map: on('lockup'), light: 'cellar', zoom: 1.5,
    script: `
      > music sorrow
      > at joss 8,7 1
      > at prisoner 10,7 3
      > at tibb 7,8 1
      > at petra 11,9 3
      > at man 12,7 3
      > look 9,7
      prisoner: They took the books away. There were forty-one of them. We don’t know where they went.
      tibb: They’re over here. He was using them to hold up the table.
      > wait 700
      prisoner (happy): That one’s mine! The blue one!
      > wait 700
      prisoner (sad): I don’t remember her, you know. I don’t remember one single thing about her. But it’s my handwriting, and I dotted the i in her name with a little heart. I wouldn’t do that for somebody I made up.
      > wait 900
      joss: No. You wouldn’t.
      joss: I’ve got a sister I only know from a book. She’s real. She’s furious with me.
      prisoner: Then you’re lucky.
      > wait 700
      joss: What was your daughter’s name?
      prisoner: Hazel. Why?
      > pose joss cast0
      ~ Joss writes down the name. Then the man behind her steps up and gives him one, and then the next person does. It takes until dark.
    `,
  },
  {
    id: 'c4_cups', map: edited(on('landing'), [[9, 4, 'N']]), light: 'marsh', zoom: 1.4,
    script: `
      > music sallow
      > at osric 7,3 2
      > at joss 8,3 2
      > at dunstan 9,3 2
      > at sorrel 10,3 2
      > look 8,3
      > title The other landing
      osric: This is it. This is where I’ve been rowing to.
      joss: Do you remember any of it?
      osric: My arms do.
      > look 9,4
      sorrel: Somebody lives here. There’s a lamp in the window, and there’s a table outside.
      ~ There are two cups on the table. Both of them are full. One of them has gone cold.
      > at ann 8,1 2
      > wait 600
      ann: Oh! I’m sorry, I didn’t hear anybody come up from the water. Can I help you?
      > wait 1100
      osric: I’m the ferryman.
      ann: Is there a ferry here? I didn’t know that.
      > wait 700
      osric (sad): No. I suppose there isn’t.
      ann: You’re welcome to that tea. I always seem to make too much.
      > sfx splash
      > music tension
      > at passenger 8,9 0
      > look 8,7
      dunstan (shock): Osric, somebody followed your boat!
      osric: That’s a man in a hat. I’d forgotten him until now. He was in my boat on the last night, before the bridge came down, and I never saw him get out.
      > look 8,3
      joss: Get her behind us! That thing isn’t after the tea!
    `,
  },
  {
    id: 'c4_ann', map: on('landing'), calm: [], light: 'dawn', zoom: 1.5,
    script: `
      > music home
      > at ann 7,2 1
      > at osric 9,2 3
      > at joss 11,3 3
      > at sorrel 12,4 3
      > look 8,2
      ann: You were very brave. All of you were. You’re soaked through, though. Sit down, Mister...
      osric: Fenn. Osric Fenn.
      ann: That’s funny. That’s my name, too. Fenn, I mean. I’m Ann.
      > wait 1000
      osric: It’s a common name.
      ann: Is it? I’ve never met another one.
      > wait 900
      sorrel (sad): Tell her. Somebody has to tell her!
      joss: That’s up to him.
      > wait 700
      osric: Do you do this every evening, ma’am? The two cups?
      ann: Every evening, as soon as it gets dark. I couldn’t tell you why. It would feel rude not to.
      > wait 1000
      osric: I’m going to be away for a while, with these people. But I’ve got a boat, and I know the way now. If I came by here some evening, would there be tea?
      ann (happy): There’s always a cup too many, Mister Fenn. You might as well have it.
      > wait 900
      ~ Osric doesn’t say anything in the boat until they’re halfway across.
      > black
      osric: Forty years. She still makes it too strong.
      > wait 700
      > clear
    `,
  },
];
