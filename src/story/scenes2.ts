/** SPOILERS. The scenes of chapter 2, written like a play (script.ts says how). */
import type { SceneDef } from './script';
import { BATTLES2 } from './battles2';
import { PLACES } from './places';
import { edited, type Edit } from '../data/fields';

const on = (id: string) => BATTLES2.find((b) => b.id === id)!.map;
const wood = PLACES.wood.map;
/** the bridge once its middle has gone */
const broken = edited(on('osk'), [3, 4, 5, 6, 7, 8].flatMap((y) => [9, 10, 11, 12].map((x): Edit => [x, y, 'w', '.'])));

export const SCENES2: SceneDef[] = [
  {
    id: 'c2_shore', map: on('wash'), light: 'night', zoom: 1.35,
    script: `
      > music sorrow
      > at joss 2,7 2
      > pose joss ko
      > at dunstan 2,6 2
      > look 3,7
      > title The East Bank
      dunstan: Joss. Joss! Please don’t be dead. I can’t carry you and the book.
      > pose joss
      joss: The book. Is it dry?
      dunstan: You had it buttoned inside your coat. You were holding on to it when I pulled you out. You wouldn’t let go to swim.
      joss: Where is everybody?
      > look 10,6
      > at petra 9,6 2
      > at oswin 10,7 2
      petra: Over here! I’ve got the friar, and he’s swallowed half the river!
      > look 16,7
      > at averil 17,6 3
      > at sorrel 16,7 2
      averil: Sorrel and I are alive! I have lost one boot!
      > look 9,8
      sorrel: Why is it so quiet? There were two armies here an hour ago.
      > wait 500
      > sfx splash
      > music sallow
      sorrel (shock): Something’s standing up out there. In the water. There’s more than one.
      oswin (sad): I was afraid of this. When a bridge falls, the river comes up after whatever was on it.
      joss: How do you know that?
      oswin: Ask me on dry land, Sergeant! There’s an old mill road at the top of the bank. They won’t follow us far from the water.
    `,
  },
  {
    id: 'c2_morning', map: on('wash'), light: 'dawn', zoom: 1.35,
    script: `
      > music camp
      > at joss 9,4 2
      > at petra 7,4 2
      > at dunstan 11,5 2
      > at sorrel 8,3 2
      > at averil 12,4 3
      > at oswin 6,3 2
      ?bett > at bett 5,4 1
      > look 9,5
      ~ By sunrise the river is calm again. Fog covers all of the far side.
      dunstan: I can’t see our lamp. We always leave one lit in the yard.
      petra: The Captain’s probably saving oil.
      > wait 500
      petra (sad): He got out, didn’t he? He was on the right side of the gate.
      joss: He was on the land side. He’s fine. He’s going to be insufferable about it.
      > walk averil 10,4
      averil: The vanguard will be looking for me. Hollin Ford is a morning’s walk from here. I bought a pie there in the summer, and the people are kind.
      sorrel: Do they have stoves?
      averil: The pie was hot. I assume so.
      petra: I have a question. I was sentenced to five years at the Ninth Bridge, and there’s no Ninth Bridge anymore. Am I free?
      joss: You have eleven months left, and I have the book.
      petra: I hate that book.
      ?bett bett: I promised to get you through those eleven months, Quill. I swam a river for it, so don’t you dare lose count.
      > pose joss cast0
      ~ Joss opens the ledger at the last page. He writes: “Bridge closed. Everyone crossed. Captain I. Vale stayed.” He reads it again and strikes out the word “everyone.”
      > pose joss
      joss: He told me to look things up. I still don’t know what he meant. Let’s go and get dry.
    `,
  },
  {
    id: 'c2_town', map: on('hollin'), calm: ['constable', 'averil'], light: 'autumn', zoom: 1.35,
    script: `
      > music town
      > at constable 9,6 3
      > at joss 7,6 1
      > at averil 7,7 1
      > at dunstan 7,5 1
      > at petra 8,7 1
      > at man 11,7 3
      > at woman 12,5 3
      > look 9,6
      > title Hollin Ford
      constable: Start over, son. You fell off a what?
      joss: A bridge. The Ninth Bridge. It’s a morning’s walk west of here. It fell last night, and you must have heard it.
      constable: I heard thunder.
      woman: Does he mean the old stones in the river?
      man: Those are ruins. My grandfather used to fish off them.
      joss (shock): Your grandfather paid me a toll on Thursday! He had a goat with him!
      > wait 400
      man (sad): My grandfather’s been gone for ten years. I don’t think that’s a nice thing to say to somebody.
      averil: I bought a pie from that window in August. We talked about the toll. The baker said that four coppers was robbery.
      woman: I’m sorry, miss. I’ve never seen you before in my life.
      dunstan: Joss? They’re not joking.
      constable: Here’s what I see. Three western coats, one eastern lance, and a story that a child wouldn’t believe. There’s a war on. You’re spies, and you’re terrible at it.
      constable: Lock up the western coats, and be gentle with the big one. He looks hungry. The lady can wait outside while I write to her captain.
      > black
      > gone averil
      > gone dunstan
      > gone petra
      > gone constable
      > gone man
      > gone woman
      > at joss 1,12 1
      > at dunstan 1,11 1
      > at petra 2,11 2
      > at tibb 3,12 3
      > look 3,11
      > wait 500
      > clear
      petra: You’re not the jailer.
      tibb: The jailer has a bad back and a good lunch. I’m Tibb. I can get you out of here, for a fee.
      joss: We have no money. They took everything but the book.
      tibb: I don’t want money. I want something with a name on it. Anything will do, a spoon or a handkerchief.
      dunstan: My mother sewed my name into my socks.
      > wait 500
      tibb (happy): Your mother sewed... Yes. Yes, that’s perfect. One sock.
      petra: What do you want with a sock that says Dunstan?
      tibb: I collect them. Your gear’s in the shed outside, and your friends are waiting there. The north gate’s open until sundown. The constable’s going to stand in it, because he always stands in it.
      joss: These people aren’t our enemies. Nobody hurts them more than we have to.
    `,
  },
  {
    id: 'c2_tibb', map: wood, calm: [], light: 'night', zoom: 1.4,
    script: `
      > music night
      > at joss 4,4 1
      > at tibb 6,6 0
      > at dunstan 3,6 1
      > at petra 6,3 2
      > at sorrel 8,4 3
      > at averil 8,6 3
      > at oswin 5,7 0
      > fire 6,5
      > look 6,5
      > title That night, in the hills
      ~ Tibb has laid everything out on a blanket. There are spoons, buttons, a pipe, two rings, a prayer book and one sock.
      averil: “To Maud, on her wedding day.” “Property of Arlen Reed.” “For my darling Peter.” Tibb, whose things are these?
      tibb: Maud’s, Arlen’s and Peter’s.
      averil: I see. Then why do you have them?
      tibb: Because everyone else’s things say who they belong to. I keep thinking that one of them will be mine.
      sorrel: Don’t you know your own name?
      tibb: I know Tibb. A tinker called me that. The rest starts last winter. I woke up beside the road with a good coat, new boots and nobody looking for me.
      > wait 600
      joss: That whole town forgot a bridge. It wasn’t one man lying. It was everybody, all at once, and it only took them a night.
      petra: Maybe we’re the ones who are wrong.
      joss: It’s written down, Petra. The baker, the goat and the grandfather. It’s all in here, in ink, with the dates.
      tibb: You should see the place up the hill, then. It’s the biggest pile of books in the valley. The white-coats carry them in by the cartload, and they never carry any out.
      > pose oswin hurt
      ~ Oswin has dropped his cup.
      joss: Brother? Is that a house of your Order?
      oswin: ...Yes. It’s an old one. They call it the House Without a Door.
      dunstan: How do you get in?
      oswin (sad): You have to know what to be sorry for.
    `,
  },
  {
    id: 'c2_wall', map: on('house'), light: 'hall', zoom: 1.35,
    script: `
      > music order
      > at oswin 7,11 0
      > at joss 8,11 0
      > at petra 6,12 0
      > at tibb 9,12 0
      > at averil 10,11 0
      > at sorrel 5,11 0
      > look 8,10
      > title The House Without a Door
      tibb: That was a wall. You talked to a wall, and it opened. What did you say to it?
      oswin: You say the name of someone you have wronged. If you mean it, they let you in.
      petra: Whose name did you say?
      oswin: I would rather not repeat it, Petra. It was a long list.
      > at prior 7,1 2
      > at c1 4,2 2
      > at c2 11,2 2
      > look 7,4
      prior: Oswin. We heard that you had gone walking. The Pontifex still sets a place for you at supper.
      oswin: Hello, Wendel. I’ve brought some people who would like to read.
      prior: Oh, I’m sorry. It isn’t that sort of library.
      joss: Those are toll ledgers. I’d know that binding anywhere. Those are the books of every bridge on the river. Why do you have them?
      prior: Because nobody should have to. Cantors, if you please. A hymn for our guests. Something restful.
      > look 8,10
      oswin: When they sing, don’t stand together. I’ve seen that hymn put a whole wedding to sleep.
    `,
  },
  {
    id: 'c2_shelves', map: on('house'), light: 'hall', zoom: 1.4,
    script: `
      > music sorrow
      > at joss 8,3 0
      > at oswin 5,3 1
      > at averil 10,3 3
      > at petra 7,5 0
      > at tibb 10,4 3
      > at prior 7,1 2
      > pose prior hurt
      > look 8,3
      joss: These pages have been cut out with a knife. Here’s the First Bridge, and the Second. “Ebba Stone, going east to be married.” “Two brothers, for the harvest.”
      averil: This one has a whole family. “Vry, four sons, going west with the army.” Why would anyone cut that out?
      prior: Because she asked us to.
      > wait 600
      tibb: Is there one for winter? Last winter, at the First Bridge?
      joss: It ends in the fall. The winter book isn’t here, Tibb. I’m sorry.
      averil: Sergeant, look at this seal. It’s white wax, and the ink is brown.
      joss: That’s the same as your orders for Tarrow.
      averil (angry): Then the Heron never wrote them. Somebody in this house told me to burn a village, and signed her name to it.
      petra: Here’s another list. It’s short. “The Ninth: done. The Eighth, Saint Osk’s: at the new moon.”
      > wait 500
      joss: The new moon is in six days.
      petra: The Order builds the bridges. Why would they have a list of...
      > face petra oswin
      petra (angry): Oswin? Why would they have a list?
      prior: Tell them, Brother. You were always the brave one.
      > wait 700
      oswin (sad): I can’t. Not here. Let me help you save Saint Osk’s, and then I’ll tell you everything I know, and you can decide whether to forgive me. Please give me until then.
      joss: You’ve patched up every one of us. You can have six days.
      petra: He can have six days. I’m going to count them.
    `,
  },
  {
    id: 'c2_weir', map: on('weir'), light: 'rain', zoom: 1.3,
    script: `
      > music order
      > at joss 9,10 0
      > at tibb 11,10 0
      > at averil 8,11 0
      > at sorrel 10,11 0
      > at dunstan 7,10 0
      > look 9,9
      > title The Weir
      averil: There is one road to Saint Osk’s Bridge, and it crosses here. The Order has soldiers at both of the gates.
      tibb: They open them, the water comes down, and they shut them again. They’ve been doing it for days. What’s the point?
      > look 9,6
      sorrel (sad): Listen. There’s that humming again. It’s coming from the lake, on the other side.
      joss: They’re letting them out. They’re washing the sallowlings down the valley, a few at a time.
      dunstan: There are farms down there!
      joss: I know. We break the winches, and the gates stay shut for good. The two crossings are only dry some of the time, so watch the water and pick your moment.
    `,
  },
  {
    id: 'c2_letter', map: wood, calm: [], light: 'night', zoom: 1.4,
    script: `
      > music camp
      > at dunstan 4,4 1
      > at joss 6,3 2
      > at tibb 8,6 3
      > at sorrel 3,6 1
      > at oswin 5,7 0
      > at carrier 10,4 3
      > fire 6,5
      > look 6,5
      > walk carrier 8,5
      carrier: Is there a Dunstan Pike here? I’ve got one coming back to you. I’ve been chasing you for four days.
      dunstan (happy): You crossed the river? How? Is it from my mother?
      carrier: I crossed at Saint Osk’s. It isn’t from anybody, I’m afraid. It’s the one you sent. They wouldn’t take it.
      > walk dunstan 7,4
      dunstan: They wouldn’t take it?
      carrier: There’s a note on the back.
      > wait 700
      ~ Dunstan reads it. It takes him a long time, because it’s very short.
      dunstan: “Sorry. There’s no one here by this name, and we don’t know a Dunstan. You must want some other Pikes. We only have the one son. I hope you find your people.”
      dunstan: That’s my brother’s handwriting. He never could spell “people.”
      > wait 700
      joss: Dunstan...
      dunstan (sad): He was nice about it. He didn’t have to write a note.
      > walk tibb 7,6
      > wait 400
      ~ Tibb sits down beside him, digs around in the pack, and gives him back his sock.
    `,
  },
  {
    id: 'c2_taken', map: on('heron'), light: 'dawn', zoom: 1.3,
    script: `
      > music heron
      > at joss 8,6 0
      > pose joss hurt
      > at petra 10,7 3
      > at dunstan 7,7 0
      > at averil 10,6 1
      > at oswin 7,8 2
      > at e1 9,3 2
      > at e2 9,10 0
      > at e3 3,6 1
      > at e4 14,6 3
      > look 9,6
      petra: I was on watch. I swear I was awake the whole time. I blinked, and there was an army.
      averil: That is how she does it.
      > pose joss
      > at heron 8,2 2
      > walk heron 8,4
      heron: Rook. I heard you were dead. Then I heard you were a traitor. I was hoping it was the first one.
      averil: Captain, I received an order to burn Tarrow, with your name on it. I refused.
      heron: I never gave that order.
      averil: I know that now. I should have asked you then. I am sorry.
      > wait 500
      heron: ...Later. Which one of you keeps the book?
      > face heron joss
      joss: I do.
      > wait 900
      heron: Of course you do. Hand it over, and the rest of your people can go home.
      joss: Nobody gets the book. That was my captain’s last order.
      heron: Then I’ll take it off you.
      > look 8,7
      averil: Listen to me. Nobody here can beat her, but the vanguard marches at sunrise, and she’s never once been late. If we can stay on our feet until the horn blows, she’ll have to go.
    `,
  },
  {
    id: 'c2_jossie', map: on('heron'), light: 'dawn', zoom: 1.5,
    script: `
      > music heron
      > at joss 8,6 0
      > pose joss hurt
      > at heron 8,4 2
      > at averil 11,8 3
      > at dunstan 6,8 1
      > at oswin 5,7 1
      > look 8,5
      > sfx bell
      ~ The horn blows. All around the camp, soldiers pick up their packs. The Heron doesn’t move.
      heron: You could have used that trick of yours. With the ledger. Why didn’t you?
      joss: How do you know about that?
      heron: You’re really going to do this. You’re going to stand there and look at me like that.
      joss: Like what?
      > wait 900
      heron: You should have stayed on your own side of the river, Jossie.
      > walk heron 8,2
      > gone heron
      > music sorrow
      > pose joss
      > walk averil 9,6
      averil: She had you. She had the blade at your throat, and she put it away. I have never seen her do that.
      dunstan: Who’s Jossie?
      joss: I am. My mother used to call me that. Nobody else ever did. There wasn’t anybody else.
      > wait 600
      > face oswin 3
      dunstan: Brother Oswin? Are you all right?
      oswin: It’s only the cold. We should go. The new moon is tomorrow.
    `,
  },
  {
    id: 'c2_osk', map: on('osk'), light: 'siege', zoom: 1.3,
    script: `
      > music tension
      > at joss 16,5 3
      > at petra 17,4 3
      > at dunstan 17,6 3
      > at tibb 18,5 3
      > at oswin 18,7 3
      > at averil 16,7 3
      ?osric > at osric 19,6 3
      > look 15,5
      > title Saint Osk’s Bridge, the new moon
      tibb: There’s powder in the middle, under the planks. It’s enough to send the whole thing to the moon, if there was a moon.
      ?osric osric: The river is pulling harder than it should tonight. I’ve felt it do that once before, on the night I lost my far bank.
      > at ottoline 5,5 1
      > at orderguard 6,4 1
      > at sapper 5,7 1
      > look 9,5
      > walk ottoline 7,5
      ottoline: Good evening. I’m Dame Ottoline Vry. I ring the hours. Please go home, all of you. It’s going to be loud.
      joss: There are towns on both sides of this bridge, and people cross it every day. Do you know what happens to them when it falls?
      ottoline: They sleep well. By Friday, nobody will miss anybody. I’ve seen it done, and I’ve never seen a crueler thing turn out so kind.
      oswin: Ottoline. It’s Oswin. Do you remember me?
      ottoline: I’m afraid not, Brother. Should I be sad about it?
      > wait 600
      oswin (sad): No. No, you never have to be.
      ottoline: Then let’s begin. Sappers, light your matches. I’ll keep these people company.
      > look 15,5
      joss: If one of those sappers gets to the middle, we lose the bridge. And watch her hammer. She isn’t quick, but when she lifts it, everybody move.
    `,
  },
  {
    id: 'c2_mask', map: on('osk'), later: broken, light: 'siege', zoom: 1.45,
    script: `
      > music order
      > at ottoline 8,5 1
      > pose ottoline hurt
      > at joss 10,6 3
      > at oswin 11,5 3
      > at dunstan 12,6 3
      > at petra 13,5 3
      > at averil 14,6 3
      > at tibb 14,4 3
      > look 9,5
      ottoline: You keep a ledger, young man. I can see it under your coat. There are four rings on this hand, and none of them are mine. Do you know whose they were?
      ~ “Vry, four sons, going west with the army.”
      > wait 700
      joss: No, ma’am. I don’t.
      > wait 500
      ottoline (happy): You’re a very bad liar. Thank you.
      > sfx splash
      > gone ottoline
      petra (shock): She just stepped off! Over the rail!
      oswin: The river won’t keep her. It never has. She’ll wake up somewhere cold and go back to work.
      dunstan (happy): But we did it. Look at it! It’s still standing. We finally saved a bridge!
      > music heron
      > at heron 1,5 1
      > look 4,5
      > walk heron 7,5
      heron: Step away from the powder, all of you.
      averil: Captain! The bridge is safe. The Order wanted to break it.
      heron: Then for once we want the same thing. Roderic’s army is an hour behind me. If this bridge is standing at sunrise, they’ll be in every village in the east by noon.
      > walk joss 9,6
      joss: You can’t. You don’t know what it does. People forget each other. Whole towns do. It’s what somebody wants!
      heron: Don’t you lecture me about forgetting.
      > wait 500
      ~ The Heron takes off her mask.
      > music sorrow
      > gone heron
      > at wren 7,5 1
      > look 8,5
      > wait 900
      wren: Say it. Say my name. Just say it one time, and I’ll put this torch out, I swear to you, and we’ll think of something else.
      > wait 900
      joss: I don’t know you.
      wren (angry): Stop it.
      joss: I’m sorry. I’ve never seen you before.
      wren (sad): You held the gate for me. It was pouring rain. You said, “Go on, before I have to charge you.” I’ve been carrying that around for three years like it was money.
      joss: I don’t have... There was only ever me and my mother. I’m an only child.
      > wait 1200
      wren: All right.
      wren: All right, Sergeant.
      > sfx fire
      > fire 9,5
      dunstan (shock): Joss! Run!
      > shake 0.4
      > sfx boom
      > shake 0.9
      > black
      > gone joss
      > gone oswin
      > gone dunstan
      > gone petra
      > gone averil
      > gone tibb
      > gone wren
      > music -
      > wait 1200
      > light dawn
      > later
      > at joss 14,6 3
      > at oswin 16,5 3
      > look 14,6
      > clear
      ~ In the morning, Joss sits at the end of what used to be Saint Osk’s Bridge, with the ledger on his knees.
      joss: “If anyone tells you anything, look it up first.” That’s what he said.
      > pose joss cast0
      ~ He turns back three years, to the line he always took for a joke. “Toll: none.” He used to tell people that the rest of it was smudged.
      > wait 900
      ~ It isn’t smudged. It has never been smudged. It’s in his own handwriting, and it says:
      ~ “Crossed eastward, at night: Wren Tarrant, my sister. Toll: none. I let her through.”
      > wait 1500
    `,
  },
  // ------------------------------------------------------------------ off the road
  {
    id: 'c2_orchard', map: on('orchard'), light: 'autumn', zoom: 1.3,
    script: `
      > music town
      > at sorrel 8,11 0
      > at joss 9,12 0
      > at dunstan 7,12 0
      > at petra 10,12 0
      > look 9,10
      > title The Orchard
      sorrel (happy): That’s the house, and that’s the tree I fell out of. That’s the other tree I fell out of. She’s going to be furious that I didn’t wear a hat.
      dunstan: Is that her on the porch?
      > at marrow 9,2 2
      > look 9,4
      sorrel: Marrow! It’s me! I came back! The bells stopped!
      > wait 800
      marrow: Who’s that? Get off my land!
      > look 9,10
      sorrel: She’s only teasing. She does that. Marrow, it’s Sorrel!
      marrow (angry): I don’t buy, I don’t sell and I don’t know any Sorrels! Pigs! There are people in the trees!
      joss: Sorrel... The Ninth Bridge fell. You were on the other side of it.
      sorrel: No. She taught me everything I know. She wouldn’t. Not her.
      petra: She has a whole farmyard on its feet. If we’re doing this, somebody has to get Sorrel close enough to talk.
    `,
  },
  {
    id: 'c2_porridge', map: on('orchard'), calm: [], light: 'autumn', zoom: 1.45,
    script: `
      > music sorrow
      > at marrow 9,3 2
      > pose marrow hurt
      > at sorrel 9,5 0
      > at joss 7,6 0
      > at dunstan 11,6 0
      > look 9,5
      marrow: Enough! I’m too old for this. Say your piece, girl, and then go.
      sorrel: There are two beds in your house. One of them is short. There’s a scarf on it that you never finished, and it’s orange, because I like orange.
      > wait 700
      > pose marrow
      marrow: I’ve been wondering about that scarf. I hate orange.
      > walk sorrel 9,4
      marrow: I don’t know you, child. I’m sorry. I’m looking right at you, and there’s nothing there.
      sorrel (sad): I know. It’s all right.
      marrow: You did my thorn wall just now. You did it badly, with the wrong hand. I do it with the wrong hand. Nobody else in the world does that.
      > wait 600
      marrow: Come inside. I’ll finish the scarf. You can tell me about her, this girl who lived here. It’ll be like a story.
      sorrel: You burn the porridge every morning.
      marrow: It’s the pot.
    `,
  },
  {
    id: 'c2_ferry', map: on('ferry'), light: 'dusk', zoom: 1.35,
    script: `
      > music town
      > at osric 9,3 0
      > at joss 9,7 0
      > at tibb 10,7 0
      > at dunstan 8,8 0
      > look 9,5
      > title The Old Landing
      osric: You’re too late for the crossing, if there is one. I’m not sure there is one.
      tibb: Then what’s the boat for?
      osric: I’ve been asking it that. My name’s Osric Fenn. I’ve rowed this ferry for forty years, and since last week I can’t think where I’ve been going.
      joss: To the west bank. To Pell Landing. You brought us salt fish every month. You owe the garrison a barrel.
      osric (happy): Do I? That’s the best news I’ve had all week. A man who owes somebody a barrel must have been somewhere.
      > sfx splash
      > look 5,3
      > music sallow
      osric: They’ve started coming at sundown. They pull at the boat. I think they’re waiting for me to take them home, and I don’t know the way.
      joss: They’re coming at your pier from both sides. Stay where you are, Mr. Fenn. We’ll come out to you.
    `,
  },
  {
    id: 'c2_osric', map: on('ferry'), light: 'night', zoom: 1.4,
    script: `
      > music night
      > at osric 9,7 2
      > at joss 9,9 0
      > at tibb 10,9 0
      > at dunstan 7,8 1
      > look 9,8
      osric: That’s all of them. Poor cold things. One of them was wearing a hat I used to have.
      joss: Will you be all right out here?
      osric: I’ve been thinking about that. A ferryman without a far side is only a man sitting in a boat.
      osric: You said I owe you a barrel of fish.
      joss: You really don’t have to...
      osric: Forty years, and I never owed anyone past the end of the month. I’ll work it off. I can handle a hook and a net, and I don’t eat much.
      dunstan: I like him already.
      > pose joss cast0
      ~ Joss writes it down. “Osric Fenn, ferryman. One barrel. Paid in service.”
      osric: Read that back to me, would you? ...Yes. That’s nice. That sounds just like me.
    `,
  },
];
