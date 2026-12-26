/** SPOILERS. The scenes of chapter 1, written like a play (script.ts says how). */
import type { SceneDef } from './script';
import { BATTLES1 } from './battles1';
import { PLACES } from './places';
import { edited, type Edit } from '../data/fields';

const on = (id: string) => BATTLES1.find((b) => b.id === id)!.map;
const yard = PLACES.yard.map;
/** the bridge after the night it fell: water where the middle was */
const broken = edited(on('bells'), [5, 6, 7].flatMap((y) => [10, 11, 12, 13, 14].map((x): Edit => [x, y, 'w', '.'])));

export const SCENES1: SceneDef[] = [
  {
    id: 'c1_morning', map: on('bridge'), light: 'dawn', zoom: 1.4,
    script: `
      > music town
      > at joss 10,6 3
      > at dunstan 8,5 1
      > at petra 9,7 1
      > look 9,6
      > title The Ninth Bridge
      ~ Nine bridges cross the river Sallow. This is the last of them, and the toll is four coppers.
      joss: One cart of turnips, going east. Four coppers. Pulled by one mule, who gave me a look.
      dunstan: You don’t have to write down the look.
      joss: If it crosses, it goes in the book. That’s the whole job.
      petra: Then why does today’s page start with “eleven months” in big letters?
      joss: You wrote that, Petra. That’s your handwriting.
      petra (happy): Eleven months, and I’ve served my sentence. I wanted it on the record.
      dunstan: I wrote home again. I told them about the turnips. My mother always asks if there’s enough to eat here.
      joss: What do you tell her?
      dunstan (sad): I tell her no.
      > at ingram 2,6 1
      > walk ingram 6,6
      > face joss 3
      > face dunstan ingram
      > face petra ingram
      ingram: Good morning. What does the book say?
      joss: Nine crossings since midnight, Captain. Everybody paid.
      ingram: Any word from the far side?
      joss: From who, sir?
      > wait 700
      ingram: Never mind. It’s a habit.
      petra: He asks you that every morning.
      joss: I know. One of these days I’ll ask him who he’s waiting for.
      > music tension
      > at harl 0,6 1
      > look 4,6
      petra: Company. Six or seven people on the west road. They walk like people who are being looked for.
      > walk harl 3,6
      > face ingram 3
      harl (happy): Good morning, soldiers! That’s a lovely bridge. We’ll just be crossing it.
      joss: Four coppers each. And I need your names for the book.
      harl: See, that’s the trouble. We’ll pay you twice that if you don’t write us down.
      ingram: You’re wearing a western army coat with an eastern army coat under it. Which one did you desert from?
      harl (angry): You know what? We’re not paying at all. Boys!
      ingram: You three know how this goes. Stay close together, watch each other’s backs, and use the river. It works for us.
      ingram: Sergeant, they’re yours. I’ll be right behind you.
    `,
  },
  {
    id: 'c1_smoke', map: on('bridge'), light: 'dawn', zoom: 1.4,
    script: `
      > music town
      > at joss 8,6 3
      > at ingram 9,5 3
      > at petra 7,7 3
      > at dunstan 7,5 3
      > at harl 5,6 1
      > pose harl hurt
      > look 7,6
      harl: Fine! Four coppers! Here, take it!
      joss: There are eight of you. That’s thirty-two.
      harl (sad): You really are going to write this down, aren’t you?
      ingram: Tell me something for free instead. Why are so many people crossing without names lately?
      harl: They’re scouts, mostly. The west sends men east to count soldiers, and the east sends men west to do the same. When they’re done counting, each side is going to want a bridge.
      > face ingram joss
      ingram: The king’s been dead for ten months, and nobody is sitting in his chair. His brother Roderic says it’s his. The east says it belongs to the king’s daughter.
      petra: What daughter? The king never had a daughter.
      ingram: I met him twice, and he never mentioned one. But half the country is ready to die for her, so somebody is wrong.
      > pose joss hurt
      dunstan: Is it your head again?
      joss: It’s nothing. I struck a line out of the ledger, and that always gives me a headache.
      dunstan: Maybe don’t strike out lines, then.
      joss: Sometimes it goes better the second time I write it.
      > pose joss
      > face petra 3
      petra: Captain, there’s smoke in the southwest. It’s coming from Harrow Mill.
      dunstan (shock): That’s where our bread comes from!
      ingram: Then go and get our bread, all three of you. I’ll watch the bridge. I was watching it before you were born.
    `,
  },
  {
    id: 'c1_wheat', map: on('mill'), light: 'wheat', zoom: 1.3,
    script: `
      > music tension
      > at miller 5,3 2
      > at d1 5,5 0
      > at d2 7,5 0
      > at d3 4,4 1
      > look 6,4
      > title Harrow Mill
      d1: We’ll ask you one more time, grandmother. We want the flour, the cart and the mule.
      miller: And I’ll tell you one more time. The mill isn’t for sale, and it isn’t for stealing either.
      d2: The Regent stopped paying us in the spring. We’re only collecting what we’re owed.
      miller: I don’t owe you anything. I’m a miller!
      d1: We also hear you’re hiding a witch.
      > wait 400
      miller: There is no witch in my mill.
      > at joss 11,12 0
      > at dunstan 12,12 0
      > at petra 11,11 0
      > look 11,10
      dunstan: That’s Agnes. She saves the burnt loaves for me.
      petra: I count seven of them, and one is carrying a pot of hot coals. That wheat is as dry as paper.
      joss: Then stay on the bare ground if things start burning. Let’s go and buy some bread.
    `,
  },
  {
    id: 'c1_sorrel', map: on('mill'), calm: [], light: 'wheat', zoom: 1.4,
    script: `
      > music town
      > at miller 6,3 2
      > at sorrel 5,3 2
      > at joss 6,5 0
      > at dunstan 7,5 0
      > at petra 4,5 0
      > at hand1 8,3 3
      > look 6,4
      miller: I’d like to say again that there is no witch in my mill.
      sorrel: Agnes, they saw me set a man’s hat on fire.
      miller: They might have been looking the other way.
      joss: Nobody is in trouble. I only need a name.
      sorrel: Sorrel. It’s just Sorrel. My teacher found me under a hedge, and that’s what was growing there.
      joss: Sorrel. You crossed our bridge a month ago, going west. “One girl, soaking wet, two coppers short.”
      sorrel (shock): You wrote that down?
      joss: I also let you cross.
      sorrel: Old Marrow sent me away, over on the east side. She packed me a bag and told me to keep going west until the bells stopped.
      dunstan: What bells?
      sorrel: That’s what I asked! She said I would know. She looked scared, and I once saw her slap a bear.
      petra: The mill isn’t safe for you anymore. By tonight, everyone in the valley will know there’s a witch here.
      sorrel: Do you have a stove at this bridge of yours?
      dunstan: We have two. One of them works.
      sorrel (happy): Then I’m joining the army. I’ve been cold since I was born.
      miller: Take some bread along. Take the burnt ones too, Dunstan. I saved them for you.
      dunstan (happy): This is the best day of the war so far.
    `,
  },
  {
    id: 'c1_wagon', map: on('marsh'), light: 'marsh', zoom: 1.3,
    script: `
      > music tension
      > at oswin 2,5 1
      > at joss 1,5 1
      > at dunstan 1,4 2
      > at sorrel 0,6 1
      > at petra 3,5 3
      > look 2,5
      > title The Marsh Road
      oswin: You must be the escort. I’m Brother Oswin, of the Order of the Span. I collect the tolls for the dead.
      dunstan: The dead pay a toll?
      oswin: Their families do. One copper for each name, so that the Order says it aloud on the bridges once a year. This wagon is everything your end of the river gave us, and some salt fish.
      sorrel: Why does the wagon need four of us?
      petra: Because there are people in the reeds. I can see two, and I’m not supposed to be able to, so there are more.
      joss: Those are eastern colors. What would the east want with a wagon of coppers?
      oswin: I don’t think it’s the coppers they want, Sergeant. There are books on this wagon as well.
      joss: What kind of books?
      > wait 500
      oswin: Heavy ones. The driver will keep to the road and won’t stop, so please keep the road clear for him. I’ll do what I can for anyone who gets hurt.
    `,
  },
  {
    id: 'c1_oswin', map: yard, calm: [], light: 'dusk', zoom: 1.4,
    script: `
      > music town
      > at ingram 5,4 2
      > at oswin 6,4 2
      > at joss 4,6 1
      > at dunstan 8,4 3
      > at sorrel 7,6 0
      > at petra 3,3 1
      > fire 6,5
      > look 5,5
      ingram: Oswin. You got old.
      oswin: You were old already. It’s good to see you, Ingram.
      ingram: Will the Order send someone to look at our bridge this year? The third arch has been groaning since autumn.
      oswin: The Order has been busy. The First Bridge was down for nine days last winter while they mended it.
      ingram: The First Bridge? The one by the palace? Nobody told us.
      oswin: No. I don’t believe anyone was told.
      > wait 400
      oswin: Sergeant, they say you keep the neatest ledger on the river. May I see it?
      > walk joss 5,6
      joss: Of course. It goes back three hundred years, but the first two hundred are mostly geese.
      > pose oswin cast0
      ~ The friar holds the book in both hands. He looks at the cover for a long time. He doesn’t open it.
      > pose oswin
      oswin: Thank you. Take good care of it.
      joss: Don’t you want to read it?
      oswin (sad): Very much. Not tonight.
      > wait 300
      ingram: Stay a while, Brother. We have a leaking roof and a healer’s bed with no healer in it.
      oswin: I would like that. My knees have been asking me to stop walking since about the Fourth Bridge.
      ingram: And you, Joss. You walked twenty miles of marsh in those shoes. Take my old boots. They’ve never once let the river in.
      > give oldboots
    `,
  },
  {
    id: 'c1_envoys', map: on('banners'), calm: ['corvin', 'w1', 'guard1'], light: 'night', zoom: 1.35,
    script: `
      > music tension
      > at ingram 9,6 3
      > at joss 10,5 3
      > at petra 10,8 3
      > at dunstan 11,7 3
      > at envoywest 7,6 1
      > at envoyeast 8,8 0
      > at guard1 9,9 0
      > look 9,7
      > title The Toll Yard, after supper
      ingram: I’ll say it plainly, because the soup is getting cold. You’re both here to buy my bridge.
      envoywest: To hire it. The Regent offers four hundred crowns, new uniforms and a pardon for anyone in your garrison who needs one.
      petra: Go on.
      envoyeast: Princess Ilse offers the same, and she offers it as your queen.
      envoywest: My lady, I say this with respect. There is no Princess Ilse. The king had no children.
      envoyeast (angry): You carried her train at her naming day, Lord Ambry. I was standing next to you.
      envoywest (sad): I think I would remember that.
      > wait 500
      joss: He isn’t lying, Captain. I’ve been lied to across a toll gate every day for four years, and that’s not what it looks like.
      ingram: No. She isn’t either. That’s what’s bothering me.
      ingram: Here’s my answer. This bridge belongs to whoever has four coppers. If I sell it to one of you, the other one’s children will drown trying to swim. So no. Thank you both for coming.
      envoywest: I was afraid you’d say that, Captain. I did ask them to let me try first.
      > sfx bell
      > at corvin 1,6 1
      > at w1 1,7 1
      > look 3,6
      > walk corvin 4,6
      > music boss
      corvin: Then we’ll stop asking. In the name of the Regent, I’m taking this crossing. Put down your swords and you’ll be home by winter.
      dunstan: I like it here.
      > look 9,6
      ingram: That’s Ser Corvin Hale. Nobody has put a scratch on him in eleven years.
      petra: Is he that good?
      ingram: His shield is that good. I’ve never heard anyone say a word about his back.
    `,
  },
  {
    id: 'c1_after', map: on('banners'), light: 'night', zoom: 1.35,
    script: `
      > music camp
      > at corvin 5,6 1
      > pose corvin hurt
      > at joss 7,6 3
      > at ingram 7,7 3
      > at petra 8,5 3
      > at oswin 9,7 3
      > look 6,6
      corvin: You’re wasted here, Sergeant.
      joss: I’m told that a lot. Usually by people who owe me four coppers.
      ingram: Go home, Ser Corvin. Tell Roderic that he was a decent boy, and that this isn’t what a decent man does.
      corvin: He has twelve thousand men, Captain, and they need somewhere to walk. I was the polite way of asking.
      > gone corvin
      > face ingram joss
      > face joss ingram
      ingram: He’s right about that. The next ones won’t knock.
      joss: What do we do?
      ingram: We do what we always do. We keep the gate, and you keep the book. If this place ever falls down around your ears, you leave everything else, and you keep that book dry.
      joss: It’s a list of turnips, sir.
      ingram: It’s a list of everybody who ever trusted this bridge to hold. That isn’t the same thing.
      > at dunstan 11,6 3
      > walk dunstan 9,6
      dunstan: Captain! There are lights on Signal Hill, over on the east side. Somebody’s stacking wood under the old beacon.
      ingram: If that beacon is lit, the whole eastern army marches for it, and it stands less than a day from our gate. Get some sleep, Sergeant. Then get up that hill.
    `,
  },
  {
    id: 'c1_hill', map: on('signal'), light: 'dusk', zoom: 1.25,
    script: `
      > music tension
      > at joss 8,14 0
      > at petra 9,13 0
      > at dunstan 7,14 0
      > at sorrel 9,15 0
      > at oswin 7,13 0
      > look 8,12
      > title Signal Hill
      petra: There are archers on the ledges and a pair of scouts on the path. At the top there’s a knight standing beside the beacon.
      sorrel: Why hasn’t the knight lit it?
      petra: I don’t know. She has a torch in one hand and a piece of paper in the other, and she keeps looking at the paper.
      > look 8,4
      > at averil 7,3 2
      > wait 700
      averil: “Light the beacon at sundown.” It is sundown. “Then burn the village.” It is... It is still sundown.
      > look 8,12
      oswin: The village of Tarrow is just behind that hill. There are forty people there. I buried one of them in the spring.
      joss: Then we get up there before she finishes reading. They have the high ground, so don’t stand around where the archers can see you.
      dunstan: And if somebody stands too close to an edge?
      joss: Then use your judgment, Dunstan.
    `,
  },
  {
    id: 'c1_averil', map: yard, calm: ['averil'], light: 'dusk', zoom: 1.4,
    script: `
      > music town
      > at averil 6,4 2
      > at ingram 5,4 1
      > at joss 4,4 1
      > at petra 8,4 3
      > at sorrel 7,6 0
      > at dunstan 5,6 0
      > at oswin 3,6 1
      > fire 6,5
      > look 6,5
      averil: Averil Rook, Knight of the Stag, formerly. I wish to surrender my sword. I don’t have a sword. Would you accept a lance?
      ingram: Keep it. You’ll need it. What did you see up there, before we came?
      averil: Forty people and their laundry.
      ingram: That’s a good enough answer for me.
      petra: She’s a knight, Captain. She’ll be telling us which fork to use by Friday.
      averil: Do you have more than one fork?
      dunstan: We have three.
      averil: Then I don’t expect it to come up.
      > wait 300
      joss: Is she real? The princess?
      averil: I stood guard outside her door for two years. She hums when she reads. She can’t whistle, and she won’t admit it.
      petra: The king never had a daughter. Everybody knows that.
      averil: I’m not lying to you. And I don’t think you’re lying to me. That is the part that frightens me.
      > wait 500
      averil: You should know what’s coming. The vanguard is one day behind me. The Heron commands it, and she has never lost a crossing.
      ingram: And the west is a day away on the other side. Well. Everybody eat something.
    `,
  },
  {
    id: 'c1_bells', map: on('bells'), light: 'siege', zoom: 1.3,
    script: `
      > music siege
      > at ingram 7,6 3
      > at joss 9,6 3
      > at sorrel 10,5 1
      > at averil 11,6 1
      > at dunstan 10,7 3
      > at petra 9,5 3
      > at oswin 11,7 3
      > look 9,6
      > sfx bell
      > title The Ninth Bridge, midnight
      > sfx bell
      sorrel (shock): Those are bells. Those are a lot of bells!
      oswin: Every bridge on the river has one. When a bridge is in danger, it rings, and then the next one takes it up. I have never heard all nine.
      sorrel: Marrow said to keep going until the bells stopped. Nobody told me what to do if they started.
      > look 2,6
      petra: Red coats on the west road. It’s a lot of them, and they brought ladders.
      > look 19,6
      averil: Green on the east road. That’s the vanguard.
      > look 9,6
      dunstan: They could just fight each other, and we could go to bed.
      ingram: They will. They’ll do it here, on top of us, until there’s nobody left on either bank who remembers what it was about.
      ingram: I’ll take the west gate. Joss, keep everyone together in the middle and don’t let either side get through. I need a little time to think of something terrible.
    `,
  },
  {
    id: 'c1_fall', map: on('bells'), later: broken, light: 'siege', zoom: 1.35,
    script: `
      > music sorrow
      > at ingram 7,6 1
      > at joss 11,6 3
      > at dunstan 12,5 3
      > at petra 12,7 3
      > at sorrel 13,6 3
      > at averil 14,5 3
      > at oswin 14,7 3
      > look 10,6
      > shake 0.15
      dunstan: Captain! It’s going! Come on!
      ingram: Somebody has to shut this gate, son, and it only shuts from here.
      joss (shock): You said nothing about staying. Sir, you said nothing about that!
      ingram: I know. I didn’t want to have the argument.
      > shake 0.3
      > walk& joss 9,6
      ingram (happy): Twenty-two years. It never once got polished. I’m proud of that.
      ingram: Joss. Whatever they tell you over there, whatever anyone says, you look it up first. Do you understand me? Look it up.
      joss: Look up what?
      ingram: Keep the book dry, Sergeant.
      > sfx boom
      > shake 0.6
      > wait 300
      > sfx boom
      > shake 0.9
      > black
      > gone joss
      > gone dunstan
      > gone petra
      > gone sorrel
      > gone averil
      > gone oswin
      > wait 900
      > later
      > light dawn
      > at ingram 7,6 1
      > at w1 4,6 1
      > look 6,6
      > music -
      > clear
      ~ In the morning, the river is very calm.
      > walk w1 6,6
      w1: We searched the barracks, sir. All of the beds have been slept in, and somebody left bread on the stove. How many people did you have here?
      > face ingram w1
      ingram: None. There’s only ever been me.
      > wait 800
      ingram: It’s odd, though. I don’t know what I’d want with all those beds.
      > face ingram 1
      > wait 1400
    `,
  },
  // ------------------------------------------------------------------ off the road
  {
    id: 'c1_cellar', map: on('cellar'), light: 'cellar', zoom: 1.3,
    script: `
      > music tension
      > at keeper 7,11 0
      > at joss 6,11 0
      > at dunstan 8,11 0
      > at sorrel 5,11 0
      > at oswin 9,10 0
      > look 7,9
      > title The Toll House Inn
      keeper: It started on Tuesday. The water comes up through the floor, and then it goes away again. I thought I had a leak.
      dunstan: And then?
      keeper: And then the leak started moving my barrels.
      sorrel: Something’s humming down there. Does anyone else hear humming?
      oswin (sad): Sallowlings. I’ve read about them. I never thought I’d see one this far from the river’s edge.
      joss: What are they?
      oswin: They’re cold, and they’re lost. Please don’t hate them for it. They don’t care for candlelight, and they do like to pull people under, so don’t stand in the low part when the water is coming up.
    `,
  },
  {
    id: 'c1_coat', map: on('cellar'), light: 'cellar', zoom: 1.4,
    script: `
      > music sorrow
      > at keeper 6,2 0
      > at joss 7,2 3
      > at dunstan 8,3 3
      > at oswin 5,3 1
      > look 6,3
      dunstan: It left its coat behind. It hung it up on the hook first.
      keeper: That’s my hook. That coat’s been hanging there for years.
      joss: Whose is it?
      keeper: Well, it’s... It’s a man’s coat. It must have been here when I bought the place.
      joss: The elbow has been patched with blue wool. It’s the same wool as your apron.
      > wait 600
      keeper: So it is. Isn’t that funny? And there’s a pair of little boots under it. I’ve never had children. I think I’d remember.
      > wait 600
      > face oswin 2
      ~ Oswin has gone to stand by the stairs, where nobody can see his face.
      keeper: Take what you like from the shelves, dears. I’m going to hang this back up. It seems like it belongs there.
    `,
  },
  {
    id: 'c1_wood', map: on('wood'), light: 'forest', zoom: 1.3,
    script: `
      > music tension
      > at petra 9,11 0
      > at joss 8,12 0
      > at dunstan 10,12 0
      > at sorrel 9,13 0
      > look 9,9
      > title Poachers’ Wood
      joss: What did the note say?
      petra: “Come home, coward.” It’s from Bett Crake. We used to run this wood together, before I got caught and she didn’t.
      dunstan: Why would she call you a coward?
      petra: Because I never told the judge about her. She thinks I was too scared to.
      joss: What’s the truth?
      petra: The truth is that I’d do five years on a bridge before I’d see Bett in a cage. If any of you tell her that, I’ll shoot you.
      > at bettfoe 9,3 2
      > look 9,5
      bettfoe (happy): Quill! You brought friends! Did you count the ones I’ve got in the trees?
      > look 9,10
      petra: Three archers, and she has the wood full of animals. Bett never starts a fight on foot when something with tusks can do it for her.
    `,
  },
  {
    id: 'c1_bett', map: on('wood'), light: 'forest', zoom: 1.4,
    script: `
      > music town
      > at petra 9,5 0
      > at bettfoe 9,3 2
      > pose bettfoe hurt
      > at joss 7,5 0
      > at dunstan 10,6 0
      > look 9,5
      bettfoe: All right, you win. Why didn’t you tell them, Quill? You could have been out in a year if you’d given them my name.
      petra: I forgot.
      dunstan: She said she’d rather do five years on a bridge than...
      petra (angry): Dunstan.
      > wait 500
      > pose bettfoe
      bettfoe (happy): Five years. You big softhearted idiot.
      > walk bettfoe 9,4
      bettfoe: There are soldiers all over my wood. Red ones on Monday, green ones on Wednesday. They cut my trees and they scare the pigs. It isn’t fun anymore.
      joss: We have a bridge. It’s about to get a lot worse than this.
      bettfoe: Does it come with meals?
      dunstan: Not really.
      bettfoe: I’ll come anyway. Somebody has to get Quill through her last eleven months.
    `,
  },
];
