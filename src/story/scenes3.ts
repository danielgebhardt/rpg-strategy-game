/** SPOILERS. The scenes of chapter 3, written like a play (script.ts says how). */
import type { SceneDef } from './script';
import { BATTLES3 } from './battles3';
import { PLACES } from './places';
import { edited } from '../data/fields';

const on = (id: string) => BATTLES3.find((b) => b.id === id)!.map;
const court = PLACES.court.map;
/** the wall over the stairs, with a picture on it */
const stairs = edited(on('rivergate'), [[9, 0, 'Y']]);

export const SCENES3: SceneDef[] = [
  {
    id: 'c3_wagon', map: on('pass'), calm: ['coyle', 'escort'], light: 'day', zoom: 1.35,
    script: `
      > music camp
      > at coyle 6,5 3
      > at joss 8,5 3
      > at averil 8,6 3
      > at petra 10,5 3
      > at oswin 10,6 3
      > at dunstan 12,5 3
      > at tibb 12,6 3
      > at escort 14,6 3
      > look 9,5
      > title The road to Stagmere, three days later
      coyle: Keep walking, please. It’s only one more day to Stagmere.
      petra: What happens in Stagmere?
      coyle: You’ll have a trial, and then you’ll be hanged. I’m sorry about it. The order hasn’t been signed yet, if that helps.
      dunstan: Is there lunch before the trial?
      coyle: There is, actually. It’s soup.
      averil: Coyle, we shared a campfire for a year. You know I didn’t blow up a bridge.
      coyle: I found you sitting at the end of a bridge that wasn’t there anymore, with six westerners. What was I supposed to write down, Averil?
      joss: What happened. That’s all anybody has to write down.
      coyle: Nobody would believe it.
      > face petra oswin
      petra: Your six days are up, Brother. They were up three days ago.
      oswin: I said I would tell you everything once we had saved Saint Osk’s Bridge.
      petra: We didn’t save it.
      oswin: No.
      petra (angry): That’s a coward’s answer!
      oswin (sad): Yes, it is. I can’t say it yet, Petra. But I can tell you where to look. There’s a toll book at the First Bridge. Somebody should read what it says about last winter.
      tibb (shock): Last winter?
      > sfx fall
      > shake 0.15
      > music tension
      > look 4,5
      escort: Riders! There are riders on the road, and archers on both of the ledges!
      coyle (shock): Those are western colors. They must have followed us all the way from the river.
      > look 8,5
      joss: Lieutenant, our book is locked in your wagon, and they’re going to burn that wagon. Cut these ropes. You can hang us afterward.
      coyle: Do I have your word on that?
      joss: I collect tolls for a living. I’ll write you a receipt.
    `,
  },
  {
    id: 'c3_court', map: court, calm: ['thorne', 'coyle'], light: 'day', zoom: 1.4,
    script: `
      > music court
      > at ilse 6,3 2
      > at thorne 8,3 2
      > at coyle 9,5 3
      > at joss 6,5 0
      > at averil 7,6 0
      > at dunstan 4,6 0
      > at petra 5,6 0
      > at tibb 3,5 1
      > at sorrel 8,6 0
      > look 6,4
      > title Stagmere
      thorne: These are the westerners who destroyed Saint Osk’s Bridge, Highness. The one on the end is Averil Rook. She used to be a knight.
      averil: My lord Marshal.
      thorne: Don’t.
      coyle: They could have run, my lord. The ropes were cut, and the road was wide open. They stayed and saved my whole escort, and then they asked if there was still going to be soup.
      ilse: Is that true?
      dunstan: It was good soup.
      > wait 400
      > walk ilse 6,4
      ilse: I have one question for you. Please answer it honestly, even if you think I won’t like it. My uncle Roderic holds the west. Does he ever talk about me?
      > wait 900
      joss: No, Your Highness.
      joss: In the west, they say the king never had a daughter.
      ilse: Do they laugh when they say it?
      joss: No. They say it the way you’d say it’s Tuesday.
      > wait 700
      ilse (sad): I knew that already. I’ve had forty letters come back. I only wanted to hear it once from somebody who was sorry about it.
      joss: I’ve got a sister. I found out last week. I don’t remember her at all, but I have it in writing.
      > pose joss cast0
      ~ Joss gives her the ledger, open to the page. She reads the line twice.
      > pose joss
      ilse: “Toll: none. I let her through.” Do all nine bridges keep a book like this one?
      joss: They’re supposed to. Somebody has been cutting pages out of them. We think the First Bridge’s book could tell us why.
      thorne: Highness, these people are spies.
      ilse: Then they’ll be spies with rooms, Lord Marshal.
      sorrel: Do the rooms have stoves?
      ilse: Every one of them.
      sorrel (happy): I like her.
      ilse: Sergeant, the White Stag Tourney is tomorrow. Whoever wins there may ask for one favor in front of the whole court, and even I can’t refuse it. Can you fight with a blunt sword?
      petra: It’s the only kind he’s ever owned.
    `,
  },
  {
    id: 'c3_lists', map: on('tourney'), light: 'day', zoom: 1.25,
    script: `
      > music tourney
      > at herald 8,3 2
      > at ilse 9,1 2
      > at thorne 11,1 2
      > at joss 9,10 0
      > at dunstan 8,10 0
      > at averil 10,10 0
      > at petra 7,11 0
      > at tibb 11,11 0
      ?bett > at bett 9,11 0
      > look 9,5
      > title The White Stag Tourney
      herald (happy): Welcome, everybody, to the White Stag Tourney! The swords are blunt, and the knights are brave! Please do not throw fruit at Ser Hugo this year!
      herald: Now entering the lists... I’m sorry, where are you all from?
      dunstan: A bridge.
      herald (happy): From a bridge! Give them a cheer!
      > look 9,10
      joss: If we can make three of them yield, we get our favor. How good are they?
      averil: They are very good. Ser Hugo Bell cries when somebody breaks his lance, so please try to break somebody else’s.
      ?bett bett: One of those horses costs more than my whole wood. If it steps on me, I’m going to say thank you.
      > look 1,8
      > at plainknight 1,8 1
      tibb: Who’s that over by the gate? There’s nothing painted on his shield.
      > look 9,10
      averil: I don’t know. Every knight has a crest. It is the first thing we learn to draw.
      petra: He hasn’t looked at one single horse. He’s only looking at the Princess’s box.
      joss: Then keep an eye on him. We’ll hit the ones who are supposed to be hit.
    `,
  },
  {
    id: 'c3_plain', map: on('tourney'), light: 'day', zoom: 1.45,
    script: `
      > music order
      > at plainknight 9,8 0
      > pose plainknight hurt
      > at joss 8,6 2
      > at averil 11,6 2
      > at ilse 9,6 2
      > at oswin 7,8 1
      > at petra 12,8 3
      > at thorne 10,4 2
      > look 9,7
      thorne: Take off his helmet.
      ~ Under the helmet there is an ordinary face. Nobody here has seen it before. There is a cord around his neck, with a piece of white wax on it.
      oswin (sad): He’s a Quiet Brother. My Order sends them to people who are in the way. I’d been told they were only a story.
      plainknight: It would be so much easier for everyone if you weren’t here, girl.
      ilse: Yes. I’ve been hearing that since the winter.
      > gone plainknight
      > walk thorne 10,6
      thorne: Highness, I let that man in myself. He brought a letter from me. It called him a friend of my house, and it had my seal on it, and my name at the bottom. I never wrote it.
      > wait 400
      averil: What color was the ink, my lord?
      thorne: ...Brown. This is not the time, Rook.
      averil: No, my lord.
      > face ilse joss
      > face joss ilse
      ilse: Three knights yielded to you, Sergeant, and then you saved my life. You may ask your favor.
      joss: I’d like to read a book, Highness. I’d like to read the toll ledger of the First Bridge.
      ilse: That’s all? The last winner asked for a village.
      joss: What did he do with it?
      ilse (happy): He gave it back. He said it was too much paperwork.
      ilse: I’ll have the road opened for you. Until then, you’re all going to eat supper with me, and nobody is allowed to say no. I’ve been eating alone since the winter.
    `,
  },
  {
    id: 'c3_stairs', map: on('rivergate'), light: 'night', zoom: 1.3,
    script: `
      > music court
      > at ilse 8,3 2
      > at averil 9,3 2
      > at joss 8,5 2
      > at tibb 10,5 2
      > at sorrel 7,5 2
      > at oswin 9,2 2
      > look 8,4
      > title Under the palace, after midnight
      averil: You shouldn’t be down here without a guard, Highness.
      ilse: You’re here. You stood outside my door for two years, and you never once told me I was humming off key.
      averil: You never asked me.
      ilse: Was I?
      averil: Yes.
      > music -
      > wait 700
      tibb: Shh. Somebody else is humming.
      > look 9,11
      > music pony
      ~ It’s four notes, over and over. It’s coming from the water.
      sorrel: There’s a light out there. It’s small, and it’s sitting on something bigger.
      > at pony 9,13 0
      > wait 600
      sorrel (shock): That’s a child! That’s a little girl on a pony!
      > look 8,4
      oswin (shock): Take the Princess up the stairs. Do it now, please!
      ilse: She’s looking right at me.
      oswin: She has been looking for you for a long time. When they find the one they came for, they don’t let go.
      joss: She rides on that water like it’s a road, and the tide’s coming in under her. She isn’t interested in us. She only wants to get to the Princess, so we stand in between, and we stay out of the wet.
    `,
  },
  {
    id: 'c3_painting', map: stairs, calm: [], light: 'dawn', zoom: 1.45,
    script: `
      > music sorrow
      > at ilse 8,1 0
      > at joss 7,3 0
      > at dunstan 9,3 0
      > at tibb 10,2 0
      > at petra 6,2 1
      > at sorrel 11,3 0
      > at oswin 5,3 0
      > look 8,2
      > title The top of the stairs, at dawn
      ~ A painting hangs over the stairs. It shows a girl of seven on a gray pony. One of her front teeth is missing.
      dunstan: That’s her. That’s the girl from the water.
      ilse: That’s me.
      > wait 700
      ilse: The pony was called Pudding. My uncle Roderic gave him to me, the summer I learned to ride.
      tibb: But you’re not dead. You’re standing right here.
      ilse: Yes. I checked.
      sorrel: She said you weren’t supposed to get big without her.
      > face petra oswin
      petra: You’ve seen that before, Brother. You knew what she was before any of us did.
      > wait 600
      oswin (sad): She isn’t a ghost. Nobody died. That is all I can... Please, Petra. Go to the First Bridge first.
      > face ilse 2
      ilse: I spent last winter here, with my mother’s family. That’s the only reason I still know who I am.
      ilse: Everyone I grew up with is in the capital, and they all forgot me. My nurse did, and my teacher, and the boy who lit the lamps. I wrote to every one of them. I kept a list of the letters that came back.
      joss: I’d like to copy that list into the ledger, if you’ll let me.
      ilse: Why?
      joss: Because then it’ll be written down in two places.
      > wait 600
      ilse: The road north is open. When you’ve read that book, come back and tell me what it says. Tell me even if it’s bad.
    `,
  },
  {
    id: 'c3_snow', map: on('firstbridge'), light: 'snow', zoom: 1.25,
    script: `
      > music tension
      > at joss 17,6 3
      > at tibb 18,5 3
      > at averil 18,7 3
      > at oswin 19,6 3
      > at dunstan 20,5 3
      > at sorrel 19,7 3
      ?osric > at osric 20,7 3
      > look 16,6
      > title The First Bridge
      averil: The capital is on the other side. Both armies have agreed to stay away from this bridge, so the Order looks after it.
      tibb: I’ve been here before. I don’t remember it, but my feet do. There’s a loose stone right about there.
      > walk dunstan 19,5
      > sfx thud
      dunstan: There’s a loose stone here.
      sorrel: This is the coldest place I’ve ever been, and I once slept in a well.
      ?osric osric: I’ve never seen the river this far up. It’s quieter here. I don’t trust it when it’s quiet.
      > at crane 10,6 1
      > at orderguard 11,5 1
      > at c1 9,7 1
      > look 12,6
      crane: The bridge is closed. We’re checking the work.
      joss: I don’t need to cross it. I only want to read the toll book.
      crane: The book is closed too. The Pontifex said somebody would come and ask for it one day. He said I’d feel bad about it, and I do.
      oswin: Tobit. You told me once you’d never build anything you couldn’t stand to look at.
      > wait 500
      crane (sad): I don’t look at it, Brother.
      > look 17,6
      joss: He’s laying stones the whole time he’s talking. Anybody who goes near him is going to find a wall in the way. And I don’t like the look of what’s hanging over our heads.
    `,
  },
  {
    id: 'c3_ninedays', map: on('firstbridge'), light: 'snow', zoom: 1.45,
    script: `
      > music sorrow
      > at crane 9,6 1
      > pose crane hurt
      > at joss 11,6 3
      > at tibb 12,5 3
      > at petra 13,7 3
      > at averil 10,7 0
      > at oswin 10,5 2
      > at dunstan 14,6 3
      > look 11,6
      > pose joss cast0
      joss: “The twelfth of Frost: four hundred and six crossings. The thirteenth: closed for repairs.” Then there’s nothing for nine days. On the tenth day it opens again, and the first line says, “All well.”
      averil: The king died on the fifteenth. That was the third day.
      crane: We took the middle out, and we put it back. He told me there was a crack in it. I’ve gone over that stone in my head a hundred times since then, and there wasn’t any crack.
      > pose joss
      petra: So the bridge comes down, and the king dies. By the time it’s back up, nobody in the capital remembers he had a daughter.
      dunstan: But it’s standing again. Why don’t they remember now?
      > wait 600
      oswin: You can put a stone back where it was, Dunstan. A person has to be told.
      > wait 500
      tibb: I woke up next to a road last winter. It was that same week. I had new boots on.
      joss: Tibb, there are four hundred names here, just on the twelfth.
      tibb: Is mine one of them?
      joss: I don’t know. Would you know it if you heard it?
      > wait 600
      tibb: Read them to me on the way back. Read all of them.
      > look 10,6
      crane: Brother? Is it true, then? Is that what happens when one of them comes down?
      oswin (sad): Yes, Tobit.
      > wait 700
      crane (sad): I’ve mended all nine.
    `,
  },
  {
    id: 'c3_ring', map: on('duel'), light: 'dusk', zoom: 1.3,
    script: `
      > music tension
      > at averil 8,12 0
      > at petra 7,13 0
      > at joss 9,13 0
      > at dunstan 8,14 0
      > look 8,12
      > title The Oath Ring
      petra: Explain the glove to me one more time.
      averil: A knight who is sent a glove must come to the ring and fight alone. It goes on until the one who sent it is satisfied.
      petra: What does it take to satisfy Lord Thorne?
      averil: I have never seen it happen.
      joss: You don’t have to do this.
      averil: He taught me to read, Joss. He taught me to tie my shoes. I ran away in the middle of a war, and I never told him why. I would like to tell him why, and this is how he listens.
      > at thorne 8,4 2
      > walk averil 8,10
      > look 8,7
      thorne: You came.
      averil: There was a glove, my lord.
      thorne: Yes. There was a glove.
      > wait 600
      thorne: They told me you had sold us to the west. I said it wasn’t possible. I said it in front of the whole court, Rook, and then the beacon didn’t light.
      averil: I had an order to burn Tarrow. It said you had approved it.
      thorne (angry): I never gave that order!
      averil: I know that now. I should have asked you.
      thorne: You should have. Lift your lance.
      > look 8,12
      joss: He’s in no hurry, that man. When he goes completely still, Averil, get your guard up!
    `,
  },
  {
    id: 'c3_sorry', map: on('duel'), light: 'night', zoom: 1.45,
    script: `
      > music sorrow
      > at thorne 7,7 1
      > pose thorne hurt
      > at averil 9,7 3
      > at petra 8,10 0
      > at dunstan 9,10 0
      > at joss 6,9 0
      > look 8,8
      averil: You’re bleeding, my lord.
      > pose thorne
      thorne: So are you.
      averil: Yes.
      > wait 900
      thorne: It only took one letter. It said you had run away for money. It took me a week to believe it, but I did.
      averil: I believed one letter too. It had your name on it.
      > wait 900
      thorne: Your footwork is adequate.
      averil (happy): Thank you, my lord!
      > look 8,10
      petra: Is one of them going to apologize?
      dunstan: I think they both just did.
      > look 8,8
      thorne: I’m glad you sent for me, anyway.
      averil: I didn’t send for you. You sent for me. I have your glove.
      > wait 500
      thorne: I have yours.
      > wait 600
      joss: Then somebody else sent both of them. They wanted the two of you alone, in the dark, already hurt.
      > sfx bell
      > at coyle 8,13 0
      > walk coyle 8,11
      coyle: My lord! The west is over the Third Bridge! It’s the whole army, and they’ll be at the causeway by sunrise!
      thorne: And the vanguard?
      coyle: The Heron’s still two days south of us, sir. There’s nobody else.
      > wait 400
      thorne: Then stand up straight, Ser Averil. We have work to do.
      averil: You called me...
      thorne: I know what I called you.
    `,
  },
  {
    id: 'c3_dawn', map: on('stagfield'), light: 'dawn', zoom: 1.25,
    script: `
      > music siege
      > at ilse 20,5 3
      > at thorne 21,4 3
      > at joss 19,6 3
      > at averil 20,7 3
      > at dunstan 21,6 3
      > look 19,5
      > title The causeway, at sunrise
      thorne: They have six thousand men, and we have four hundred. The causeway is narrow. We can hold it until noon.
      ilse: What happens at noon?
      thorne: We stop holding it, Highness.
      > look 4,5
      ilse: My great-grandfather was crowned on that stone, over at the far end. He picked it because everyone in the valley could see him.
      > look 19,5
      ilse: Those men have been told I’m a story. If I stand up there, six thousand people will have to look at me and decide what they see.
      thorne: I forbid it.
      ilse: I know you do. Thank you.
      > face ilse joss
      ilse: Sergeant, you’ve been getting people across things your whole life.
      joss: I usually charge them for it.
      ilse: What do I owe you?
      joss: You can pay on the way back.
      > at corvin 7,5 1
      > look 8,5
      averil: That is Ser Corvin, and he has brought a horse this time. When he lowers that lance, he will ride straight through whatever is in front of him.
      > look 19,5
      joss: Stay close to us, Highness. Go when we tell you, and don’t stop to be brave.
    `,
  },
  {
    id: 'c3_leave', map: on('stagfield'), light: 'dawn', zoom: 1.4,
    script: `
      > music court
      > at ilse 3,5 1
      > at joss 5,4 3
      > at averil 5,7 0
      > at dunstan 6,6 3
      > look 4,5
      ~ Ilse stands on the king’s stone, where everybody can see her face. One after another, six thousand men stop walking.
      ilse: My name is Ilse Strand! The king was my father! I didn’t come here to fight you! I only want you to have seen me!
      > wait 800
      > at corvin 9,5 3
      > pose corvin hurt
      > walk corvin 6,5
      > pose corvin
      corvin: I’ve served your family for twenty years, my lady. I have never seen you before in my life.
      ilse: I know, Ser Corvin.
      > wait 700
      corvin: You have his chin.
      corvin: I can’t tell the Regent I know you. But I’ll swear in any court, in front of anybody, that I saw you here today. That’s all I have.
      ilse (sad): It’s more than anyone has given me since the winter.
      > face corvin joss
      corvin: Have we met before, Sergeant? There’s a dent in the back of my armor, and I can’t remember how I got it.
      joss: We met in a toll yard one night, Ser Corvin. You were very polite about it.
      > sfx bell
      ~ The western army doesn’t surrender. But it turns around, and by noon it is marching back toward the river.
      > black
      > gone corvin
      > gone averil
      > gone dunstan
      > light dusk
      > at ilse 19,5 3
      > at joss 17,5 1
      > at dunstan 17,6 1
      > at petra 16,4 1
      > look 18,5
      > wait 500
      > clear
      ilse: This letter is for my uncle. He won’t believe a word of it, but I’d like him to have it. And this pass will get you through our lines. It won’t get you through his.
      joss: What’s in the letter?
      ilse: When I was seven, he ran next to my pony, holding on to the saddle, and he fell in a ditch. He made me promise not to tell anybody. So I never have. I wrote him about the ditch.
      > wait 600
      petra: The Order had a list. The Ninth was first, and then the Eighth. They’re going up the river, one bridge at a time.
      joss: So the next one is the Seventh. That’s Millbridge.
      dunstan (shock): That’s one day from our farm!
      > music heron
      > at wren 12,5 1
      > look 14,5
      > walk wren 15,5
      > face joss wren
      joss: Wren.
      > wait 900
      wren as Wren: Who told you to call me that?
      joss: I looked you up. It’s in the book, in my handwriting. “Wren Tarrant, my sister. Toll: none.” I know it’s true. I just don’t remember it.
      wren as Wren: Do you remember the rain?
      joss: No.
      wren as Wren: Or the gate? Or the two sticks behind the house?
      > wait 700
      joss (sad): No. I’m sorry. The line in the book is all I have.
      wren (angry) as Wren: Then you don’t get to look me up! I’m not somebody who came through on a Tuesday with two goats!
      > wait 900
      wren (sad) as Wren: I burned that bridge to keep Roderic’s army out, and they came over a different one. You tried to tell me something that night. I heard about half of it.
      joss: I’ll tell you the other half. Any time you want.
      > wait 700
      wren as Wren: Not today, Sergeant.
      > walk wren 12,5
      > gone wren
      > music sorrow
      > wait 700
      > pose joss cast0
      ~ Joss opens the ledger. He writes: “Stagmere. One princess, seen by six thousand. One letter, going west.”
      > wait 700
      ~ He waits for a while. Then he adds: “Wren Tarrant, going north. She didn’t want to talk. I’ll ask again.”
      > wait 1200
    `,
  },
  // ------------------------------------------------------------------ off the road
  {
    id: 'c3_wood', map: on('stag'), light: 'forest', zoom: 1.3,
    script: `
      > music town
      > at petra 8,11 0
      > at joss 9,12 0
      > at dunstan 7,12 0
      > at huntsman 9,10 2
      > look 8,11
      > title The Queen’s Wood
      huntsman: I shot at it three times. I’ve hunted this wood for thirty years, and I’m telling you, the arrows went straight through it. It was like shooting at the moon.
      petra (happy): So it’s a royal stag, in a royal wood, and I have the Princess’s permission to be here. I’ve had dreams about this.
      joss: The Princess asked us to calm it down, Petra. It’s been chasing people off the road. She didn’t ask us to eat it.
      petra: I heard what she asked.
      dunstan: Has anybody ever touched it?
      huntsman: My wife hit it with a broom once. It ran right off. I don’t know why a broom works when an arrow doesn’t.
      > at stag 9,3 2
      > look 9,5
      > wait 700
      ~ Something white is standing at the top of the clearing. It’s much too big, and there is moss on its antlers.
      petra: Oh.
      petra: All right. Nobody hurts it more than we need to.
    `,
  },
  {
    id: 'c3_antler', map: on('stag'), light: 'forest', zoom: 1.5,
    script: `
      > music home
      > at stag 8,11 3
      > at petra 7,11 1
      > at joss 6,12 0
      > at dunstan 9,12 0
      > look 8,11
      ~ The white stag stops running. It walks up to Petra and lowers its head.
      petra: I’ve put arrows in a lot of deer. You probably heard about that.
      > wait 600
      ~ It pushes its forehead against her hand. There is a small cracking sound, and one of the antlers comes off, as if it had been waiting for somebody to give it to.
      > gone stag
      petra (sad): It just... It gave me... Did you see that?
      dunstan: What are you going to do with it?
      petra: I’m going to keep it. I’ve never been given anything by something I was trying to shoot.
      > at huntsman 10,12 3
      huntsman: So it’s real! I knew it! Wait until I tell them!
      petra: No, you had it right the first time. There’s nothing in here but fog. I think you should tell everybody that.
      > wait 500
      huntsman: ...Yes. I suppose it was foggy.
      > gone huntsman
      joss: I’m supposed to write down what really happened.
      petra: Then write that I missed.
      joss: Nobody’s ever going to believe that.
    `,
  },
  {
    id: 'c3_roofs', map: on('roofs'), light: 'night', zoom: 1.35,
    script: `
      > music tension
      > at tibb 3,9 1
      > at joss 1,9 1
      > at petra 1,10 1
      > look 3,9
      > title The roofs of Stagmere
      joss: The cash box is still in the wagon, and so is the ledger. What did she take?
      tibb: Something of mine. It’s nothing. It’s a piece of leather.
      petra: You brought us up onto a roof, at night, for a piece of leather?
      > wait 500
      tibb: It’s the tag from inside my boot. It says “Arden and Daughter, Bridge Street.” It’s the only thing I have that’s from before.
      joss: Tibb, why didn’t you tell us about it?
      tibb: Because you’d have been nice about it.
      > at jackdaw 8,8 3
      > look 7,8
      jackdaw (happy): Good evening! Are you here about the boot?
      tibb (angry): Give it back!
      jackdaw: I can’t, sweetheart. I have a buyer. There are people in white coats who’ll pay silver for anything with somebody’s name on it.
      > look 3,9
      joss: She’s got one roof left to cross after this one, and then she’s gone. There are planks between the houses, and there’s more than one way around.
    `,
  },
  {
    id: 'c3_jackdaw', map: on('roofs'), light: 'night', zoom: 1.5,
    script: `
      > music sorrow
      > at jackdaw 16,8 3
      > pose jackdaw hurt
      > at tibb 15,8 1
      > at joss 14,9 1
      > at petra 17,10 0
      > look 15,8
      jackdaw: All right! All right, I’m caught! Here. It’s one boot tag, slightly used.
      > pose jackdaw
      tibb: How much of this have you sold them?
      jackdaw: I don’t know. A sackful, since the winter. There were rings and spoons, and a christening cup. They told me they were tidying up.
      > wait 600
      tibb (sad): Those were people’s names.
      jackdaw: Nobody ever came looking for them.
      tibb: That’s because nobody remembered to!
      > wait 800
      jackdaw (sad): ...Oh.
      jackdaw: I kept the cup. It was too pretty. It’s yours, if you want it.
      tibb: Keep it. But if you find anything else that says “Arden” on it, don’t sell it. I’ll pay you for it.
      jackdaw: With what? You don’t have any money. I looked.
      tibb: I’ll owe you. Joss will write it down.
      > pose joss cast0
      ~ Joss writes it down.
      jackdaw: You people are the strangest gang I’ve ever been robbed by. Here, take the spyglass too. You’ll see trouble coming with it, and you’ve got a lot of it.
    `,
  },
];
