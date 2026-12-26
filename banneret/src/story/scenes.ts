/**
 * Every scene of the story (SPOILERS), as small plays; the words are explained in game/talk.ts.
 * Lines of somebody who has fallen for good are left out by themselves; `if magnus` ... `else` ... `fi` holds what only makes sense when they are along.
 */
export const SCENES: Record<string, string> = {
  // ================================================================ Prologue
  p0a: `
bg H green morning
song home
> Larkmoor, at the southern end of the Marches. The morning of the Squires' Court.
left tamsin
right garrick
garrick: Your collar is crooked, my lady.
tamsin(glad): It has been crooked since I was six, Sir Garrick. You only notice on holidays.
garrick: The court makes you a squire on Friday. I would like Calloway to see a straight collar.
tamsin: It's a two-day ride. It will be crooked again by lunch.
garrick: Your mother's was never straight, either.
tamsin(sad): ...You never talk about her.
garrick: It has been a year today. I thought I might start.
sfx door
right edda shock
edda(shock): Tamsin! There are men at the bridge, a whole gang, with axes! They've already taken the old fort!
tamsin(shock): Raiders? In Larkmoor? We have sheep and one bad inn!
edda: They haven't tried the inn yet. They're going from door to door.
garrick: Edda, ring the bell and get everyone up the hill.
tamsin: And who goes down the hill?
garrick(shut): Our garrison left for the capital on Monday. All of it. There is nobody else, my lady.
song none
> Garrick opens the long chest by the door and takes out a pole wrapped in oilcloth.
tamsin(shock): That's her banner.
garrick: It is the banner of House Hale. As of this morning, that means you.
tamsin: I'm not even a squire yet!
garrick: A banner isn't a prize. It tells frightened people where to stand. The rest you can learn.
edda: Then somebody pick it up, please, because I'd like to stand somewhere.
song home
> By the oldest law of the Marches, nobody can be ordered to follow a banner. Whoever wants to follow ties a ribbon to it, and may untie it at any hour.
edda(glad): There. It's only my hair ribbon, but it's a good one.
garrick: Mine has been on that pole for twenty years. Well, my lady?
tamsin: ...Stay close to me, both of you. And nobody tells the court about my collar.
`,
  p0b: `
garrick: The loud one in the fort gives the orders. When he falls, the others will run.
tamsin: Then let's go and visit him.
garrick: Slowly. Let them come to us, one at a time. I can wear them down, and you can finish what I leave.
edda: I'll shoot from behind you. If one of them gets right next to me, I can't do a thing about it.
`,
  p0c: `
bg H green morning
song home
left tamsin
right edda
edda(glad): They're running! One of them dropped a whole cheese!
tamsin: Is anybody hurt?
right garrick
garrick: Two broken arms and a burned shed. It could have been the whole town. Come and look at this.
> He holds up one of the raiders' axes. It is brand new. A small tower with an open gate is stamped into the steel.
tamsin: That's the regent's mark. It's on every coin.
garrick: It is on every weapon in his armory, too. Somebody handed these men good steel and told them our town would be empty.
edda(angry): But who knew that it was empty? Only whoever called the garrison away.
tamsin: Dunmere is half a day up the road. If they were called away as well...
song none
edda(shock): Tamsin. Look north, over the trees.
> A thin line of smoke stands in the sky.
tamsin: ...Bring the cheese, Edda. We'll eat while we walk.
`,
  // ================================================================ Chapter 1
  c1a: `
bg : green smoke
song road
left tamsin
right hob
hob: Excuse me. My lady? I've been walking behind you since the mill.
tamsin: I know. You're carrying a door.
hob: It's a shield now. I'm Hob Tallow. We make the candles in Larkmoor. My father does, I mean. I mostly lift things.
left edda
edda: He lifted our cow once.
hob: She was stuck.
tamsin: Did your father send you after us?
hob: No. He cried a little. But I counted everybody on the hill this morning, twice, and nobody was missing. That was you.
hob: I'd like it to stay that way. So I thought I'd come along.
right garrick
garrick: Can you hold a line, son?
hob: I can hold a door, sir. Nobody has ever gotten past me at a door.
> Hob ties a piece of candle wick to the banner. It takes him three tries.
tamsin(glad): Then you stand in front of me, Hob.
out all
bg H green smoke -5
song none
> Dunmere, that same afternoon.
left edda shock
right garrick
edda(shock): The town is burning, and there's nobody on the walls!
garrick: Eighty men are posted here. Today of all days there should be eighty.
left tamsin
tamsin: We can wonder about that later. One of them has a torch, and he's walking toward the village.
garrick: Their leader has made himself comfortable in the fort. We'll need to throw him out and stand there ourselves.
tamsin: The torch first. Then the fort. Come on!
`,
  c1join: `
corbin(glad): Ha! A banner! Wystan, I told you somebody would come!
wystan: You told me that we would be dead by noon.
corbin: It's only eleven.
tamsin(shock): Who are you two?
wystan: Wystan Fell and Corbin Vale, of the Dunmere garrison. We're all that is left of it. The others had orders to leave.
corbin: So did we. I lit my pipe with mine.
wystan: We're with you, my lady. Point him at somebody before he picks for himself.
`,
  c1c: `
bg H green dusk
song home
left tamsin
right corbin
corbin: Eighty men marched out of here on Tuesday, my lady, and not one of them was singing. You know something is wrong when soldiers don't sing.
tamsin: Where did they go?
right wystan
wystan: To Calloway. Every garrison in the Marches has been called to the capital to swear a new oath to the regent.
left garrick
garrick: A soldier swears once. What was wrong with the old oath?
wystan: I asked the captain. He looked over his shoulder first, and then he said: "It can be broken."
tamsin: How would you even make one that can't be?
garrick(shut): ...
tamsin: Sir Garrick?
garrick: It is an old man's thought, my lady. Let me be sure of it first.
corbin: Well, Wystan and I are deserters now. That's a hanging, isn't it?
wystan: In your case, two.
tamsin: Unless you two were under my banner before that order came. I'm terrible with dates.
corbin(glad): Oh, I like her.
> Two strips of wool are tied to the banner. They come from the same horse blanket.
wystan: That was our good blanket.
corbin: I only cut my half.
tamsin: The road to Calloway crosses the river at Ashwater. I want to stand in front of the regent and ask him why my town was empty.
right hob
hob: Everybody's here, my lady. I counted twice.
`,
  // ================================================================ Chapter 2
  c2a: `
bg s green day
song road
> Ashwater. The only bridge over the Ash for thirty miles.
left linnet
right finch
finch: I have a plan. I go across at night, I take back our donkey, and I set fire to the toll house.
linnet: No.
finch: I take back our donkey and I set fire to something small.
linnet: Finch, we have nine sick children at Saint Avis, and the medicine is on that donkey. We'll ask the captain once more. Politely.
finch(angry): You asked politely three times! First he took the coins, then the donkey, and now he wants a toll for standing here!
left tamsin
tamsin: Excuse me. Did you say a toll for standing?
finch: Who's asking?
linnet: He means good morning. I'm Sister Linnet, and this is Finch. We come from Saint Avis. Every foundling there is named after a bird.
finch: I look after her.
linnet(glad): Of course you do.
right corbin
corbin: My lady, I count a dozen of them on the far side, and their captain wears more iron than our horses do.
if corbin
tamsin: Do they belong to the regent?
corbin: They wear his badge. They might have bought it.
fi
tamsin: Sister, we're going to cross that bridge, and I don't plan to pay. If you two would like your donkey back, this is a good day for it.
finch(glad): Can we keep her? The lady with the flag?
> Finch ties a bootlace to the banner. Linnet ties a clean bandage next to it.
linnet: If anyone is hurt, stay near me. And if I tell you to sit down, please sit down.
`,
  c2magnus: `
magnus(angry): If you've come about the toll, I have a boat hook and very little patience!
tamsin: We've come about the people who take the toll.
magnus: ...Is that so? Then come in, wipe your boots, and tell me what you need.
magnus: I ran the ferry here for eleven years. They sank it, because people were using it instead of paying them.
magnus(sad): It was called the Marigold. That was my wife's name.
tamsin: I'm sorry.
magnus: Don't be sorry, girl. Hand me that axe over there. We'll go and explain it to them.
`,
  c2c: `
bg s green gold
song home
left finch
right linnet
finch(glad): The donkey's fine! She bit two of them!
linnet: And the medicine is all here. I can send it home with the miller's boy tonight.
if magnus
left magnus
magnus: Well, there's my ferry. You can see the mast when the water's low.
magnus: I could build a new one. But they'd only come back and sink that, too, wouldn't they? Somebody sent those men.
> Magnus ties a piece of wet rope to the banner.
magnus(glad): I sing when I'm nervous, by the way. You'll get used to it. My wife did.
fi
if new:magnus
> An old ferryman helps to clear the bridge. When he hears where they are going, he puts down his broom, picks up his axe, and ties a piece of wet rope to the banner.
left magnus
magnus: Magnus Holt. They sank my ferry last week. I sing when I'm nervous. You'll get used to it.
fi
right garrick
garrick: I found this in the captain's coat, my lady. It is an order, sealed by the regent.
garrick: "Hold the bridge. Let nobody go south who has seen the Sworn march."
tamsin: Who are the Sworn?
song none
linnet(shock): ...I may have seen them. Two nights ago, on the north road. I thought I had dreamed it.
linnet: It was a column of soldiers. They weren't talking. They didn't stop for the rain. And when the lightning came, their eyes shone. Like tin.
finch(sad): You didn't tell me that.
linnet: You would have wanted to go and look.
tamsin: Then we won't stay on the big road. Who lives around here? Somebody must have seen more.
garrick: There is Baron Pomfret. He would sell his own grandmother, but he always knows the price of things.
`,
  // ================================================================ Chapter 3
  c3a: `
bg C green gold
song road
> Pomfret's Keep. The baron serves a very good dinner.
left tamsin
right pomfret
pomfret(glad): More wine, Lady Hale? No? Your dear mother never took any, either. You have her chin!
tamsin: Baron, what is happening in Calloway?
pomfret: Ah. The regent wants an end to all these quarrels. Every lord and every soldier swears one oath, and then nobody fights anybody, ever again. Isn't that nice?
tamsin: And the people who don't want to swear?
pomfret: They have been staying with me. In the cellar. It is quite a dry cellar.
tamsin(angry): You locked them up?
pomfret: I keep them safe, my dear, until they feel better about it. And now I'm afraid I must keep you, too. The letter was very clear.
sfx door
song none
> The doors close. There is one guard in front of the kitchen door, and she looks at the baron's guests with interest.
bg C keep hall
song keep
> The cellar, an hour later.
left finch
right tamsin
finch: So. That lock took me nine breaths. I'm a bit ashamed. It should have been five.
tamsin(glad): Finch, I take back everything I said about the pie you stole.
finch: What did you say about the pie?
left garrick
garrick: There are forty people down here, my lady. Farmers, a priest, half a garrison. None of them wanted to swear.
tamsin: Then we take them out through the front door. And I want to read that letter.
right linnet
linnet: Be careful with that guard at the kitchen. She brought the children water when nobody was looking. I don't think that she likes it here.
`,
  c3nadira: `
nadira: Stop there, please. I'm paid to guard this door until midnight. It isn't personal.
tamsin: What's behind the door?
nadira: Onions, as far as I know.
tamsin: There were forty prisoners behind the other one. Did he tell you about them?
nadira: ...He told me "storage".
tamsin: I've read what he makes people sign. On the last page he keeps the right to pay you nothing at all.
nadira(shock): There is a last page?
nadira(shut): ...
nadira: Nadira Sool. I came two thousand miles to work for an honest man, and I have been guarding onions.
nadira: I'll walk with you. But I'm not tying anything to that flag. I have had enough of promises for one year.
tamsin: You don't have to. That's sort of the point of it.
`,
  c3c: `
bg C keep hall
song none
left tamsin
right garrick
> The baron's desk is full of bills. Under the bills lies a letter with the regent's seal.
tamsin: "The girl may go where she likes. What I need is the banner of House Hale, whole and unharmed. Bring it to me, and your debts are forgotten."
tamsin(shock): He wants the banner? It's a piece of old cloth on a stick!
garrick(shut): Yes. It is very old cloth.
tamsin(angry): Sir Garrick. That's the second time you've made that face. What do you know?
garrick(sad): I know that your mother was afraid of it.
tamsin(shock): Mother? She wasn't afraid of anything.
garrick: She used it once in a way that it wasn't meant to be used. She never told me all of it. She only told me to keep it in the chest, and to burn it if anyone ever came asking.
tamsin: But you gave it to me.
garrick: There were twenty axes in the street, my lady, and I am a sentimental old man. I have been sorry since.
if nadira
left nadira
nadira: I don't want to interrupt. There are riders on the south road with torches, a lot of them. They'll be here before the wine is cold.
else
left edda
edda(shock): There are riders on the south road with torches, a whole lot of them! They'll be here before the wine is cold!
fi
right corbin
corbin: The forty have scattered into the woods. We'd better do the same.
tamsin: Is there any place around here with a wall and a door?
garrick: There is the Old Watch, up the north road. Nobody has held it for a hundred years.
tamsin: Then it's about time.
`,
  // ================================================================ Chapter 4
  c4a: `
bg C green night
song night
> The Old Watch. The wind goes in at one end and out at the other.
left hob
right magnus
hob: ...ten, eleven. Everybody's in. I counted twice.
if magnus
magnus: Do it again, boy. It helps you, and I like to listen to it.
fi
right edda
edda: There are torches in the south, in the west, and in the east. They look pretty from up here.
left garrick
garrick: They will come in waves, and they will come from every side. We don't have to beat them. We only have to be here in the morning.
right tamsin
tamsin: What happens in the morning?
garrick: Riders hate the hills behind us. By daylight we can be gone, and they will have to lead their horses.
tamsin: Everyone, listen. You can all still leave. Take your ribbon off, go down the back way, and nobody will say a word about it.
> Nobody moves. After a while Edda pulls her ribbon a little tighter.
wystan: With respect, my lady, it's raining out there.
tamsin(glad): ...All right. Hob, you get a door.
hob(glad): Yes, my lady!
`,
  c4join: `
signe(glad): Hello in there! Don't shoot, we're the nice ones! There's a lot of not so nice ones right behind us!
lucan: Signe, that is not how one asks for shelter.
lucan: I am Lucan Ferrers, of House Ferrers. I ask for shelter under your banner, by the old law.
tamsin: There's a battle in here, you know.
lucan: There is one out there as well, and out there we are two.
signe: He'd like to say please. They don't teach them that up there.
lucan(shut): ...Please.
tamsin: Then get inside, and take a wall!
`,
  c4vole: `
vole: Lady Hale! My name is Vole. I have ridden two horses to death for that flag of yours, and I was fond of one of them!
vole: Hand it down here, and all of you may go home to bed.
tamsin: People keep telling me it's just an old piece of cloth!
vole: Then you won't miss it.
garrick: Hold your places. He talks because he is late. It is almost morning.
`,
  c4c: `
bg C green morning
song none
> The sky turns grey. Down on the road there is a new sound, and it is not horses.
left edda
right garrick
edda: Those aren't riders. They're on foot. They're all walking in step, and nobody is calling the step.
garrick: How many are there?
edda(shock): I can't see the end of them.
left linnet
linnet(shock): Those are the ones I saw. Look at their eyes.
right lucan
lucan(sad): The Sworn. They don't tire, and they don't stop. They took my father's house in one night. We have to go, now.
left tamsin
tamsin: The path behind the fort is wide enough for one person. How long do we need?
right garrick
garrick: Longer than we have.
song grief
garrick: This is a good gate. It is only wide enough for one, too.
tamsin(shock): No.
garrick: My lady. Tamsin. I carried that banner behind your mother for twenty years. I know what it looks like when somebody is meant to hold it.
tamsin(angry): I'm not ordering you to do this!
garrick(glad): No. That is the beauty of the old law. You can't.
> He unties a faded blue ribbon from the pole, looks at it, and ties it back on again, a little higher.
garrick: There. So that you know I still could.
garrick: Straighten your collar. And don't let them take the banner to Calloway. Whatever they promise you for it.
out garrick
tamsin(sad): ...
edda(sad): Tamsin. Come on. Please. Or it was for nothing.
black
bg h green day
> They climb until noon. For a long time they can hear the gate being held. Then they can't.
left tamsin sad
right lucan
lucan: I left my father in a gate like that. I have been running for six weeks.
lucan: I won't tell you that it gets better. But Ferrers lies behind those mountains, and if anyone knows how to stop them, he was in my father's tower when I left.
tamsin(sad): What's his name?
right signe
signe: Emeric something. He's a scholar. He talked for a whole dinner and apologized to the soup.
tamsin: ...Then we'll go and find him.
left hob
hob(sad): I counted. We're one short.
`,
  // ================================================================ Chapter 5
  c5a: `
bg h snow snow
song pass
> Crow Pass. It is June, and it is snowing.
left signe
right lucan
signe(glad): Smell that! That's proper air. You people live at the bottom of a soup bowl.
lucan: Signe's gryphon is the only one here who agrees with her.
signe: Butter agrees with me about everything. It's why we get along.
left tamsin
tamsin: Your gryphon is called Butter?
signe: You haven't seen him with butter.
left edda
edda: I hate to interrupt the butter, but there's a man down there in a bathrobe, and there's an army behind him.
right lucan
lucan(shock): That's Quill! That is Emeric Quill!
left tamsin
tamsin: What's he doing?
edda: I think that he's saying sorry to them.
`,
  c5b: `
emeric(shock): Oh no. Oh, good! No, wait, are you with them? You don't have the eyes. Forgive me, I'm so sorry, HELP!
lucan: Master Quill! Stay where you are!
emeric: I'd love to! They won't let me!
tin(sad): Run... please... I can't... hold my arm back...
tamsin(shock): He's crying. He's crying, and he's still coming at us.
emeric: They know what they're doing! They can't stop! It's the oath, it's the... could we do this later, please?
`,
  c5c: `
bg h snow dusk
song grief
> When their captain falls, the tin goes out of the soldiers' eyes. One of them sits down in the snow and looks at his hands.
left emeric
right tamsin
emeric: It loosens, you see, when nobody is left to give the orders. For an hour or two. Then somebody else comes and it starts again.
tamsin: What does?
emeric(shut): Nine hundred years ago, the first king had a banner. Nobody could say no to it. That's why there was no war. There was no anything.
emeric: When he died, his whole army sat down where it stood and never got up again. After that there was a law. About ribbons.
tamsin(shock): Our law.
left lucan
lucan: And the regent has found that banner.
emeric(sad): The regent has... been shown where it was. By a scholar who wanted to know if the story was true.
> Nobody says anything for a while.
emeric(sad): I thought that he would put it in a museum.
tamsin: Why does he want mine?
emeric: The old banner is torn. There's a strip missing from the middle, and without it the hold is weak. The king's daughter cut it out. Her name was Hale.
tamsin(shock): ...
emeric: May I see it? No. No, better not. I'm sorry. I'm so very sorry.
right signe
signe: So let's burn the thing!
emeric: You can't. People have tried.
left tamsin
tamsin: Then it stays with me. Lucan, how far is your home?
lucan: You can see it from here. That's the light on the tower.
lucan(sad): Nobody ever used to light it in the summer.
> Emeric stands around for a long time. Then he ties a torn bookmark to the banner, and apologizes to it.
`,
  // ================================================================ Chapter 6
  c6a: `
bg C green dusk
song none
> Ferrers. Its walls have never been taken by force.
left lucan
right tamsin
lucan: That's my father, in front of the gate. He's been standing there since noon. He used to have trouble with his knee.
tamsin: Lucan, you don't have to be here for this.
lucan: Six weeks ago he told me to run, and I did. He swore that oath so that the town would be left alone, and I never even said goodbye.
lucan: I would like to be here.
left emeric
emeric: If he falls, the hold on the others will break. For a little while. They'll wake up.
tamsin: And your father?
emeric(shut): He's the one it goes through. I don't know. I truly don't know.
right signe
signe: Then we hit him softly.
lucan: No. He'd never forgive us for that.
song siege
left edda
edda: There are archers on the wall, and riders on the fields to both sides. There's something with wings, too. This is the biggest one yet.
right tamsin
tamsin: Then we stay together, and we go one step at a time. Slowly. Let them come to us.
edda: That sounded just like him.
tamsin(sad): ...I know.
`,
  c6c: `
bg C green dusk
song grief
> One after another, the men on the wall put down their weapons. Some of them laugh. Most of them are crying.
left lucan
right ferrers
ferrers: Lucan. You got thin.
lucan(sad): Father. Don't talk.
ferrers: I've had six weeks of not talking. I want to say this once, with my own mouth. You did right to run.
lucan(sad): I left you here.
ferrers(glad): You came back with an army. A small one. Your mother would say that it needs a bath.
> He holds out his hand, and it does exactly what he wants. He looks at that for a while.
out ferrers
black
bg C green night
song none
> At midnight the bells ring. Edda is the first one on the wall.
left edda
right tamsin
edda: There. On the far hill. They must have come while we were burying people.
> Torches, in perfectly straight rows, as far as anyone can see. In front of them stands a woman in black armor.
right crane
crane: Lady Hale. I am General Crane. I command the Sworn. I'm told that you have been kind to my men, and I thank you for that.
crane: I am not sworn myself. Somebody has to be able to say no. So believe me when I say that I have asked for this carefully.
crane: Give me the banner. In return this town keeps its walls, its lord, and its sleep.
tamsin: And if I don't?
crane(sad): Then I'll send somebody down to ask you again. I would rather not. You know him.
song grief
> A man steps out of the first row. He wears a navy cape. He stands very straight.
tamsin(shock): Garrick!
> His eyes shine like tin.
garrick(sad): My lady. The general has told me to bring her the banner.
garrick(shut): She didn't... say when. I can give you... an hour. After that I will come, and I won't be able to... be slow about it.
tamsin(shock): Garrick, come down from there! Untie it! You can untie it!
garrick(sad): There is no ribbon on this one, my lady.
garrick: ...Your collar is... straight. Look at that.
out garrick
out crane
left lucan
lucan: The Salt Road. It leaves from the harbor side. We have to go now.
edda: Tamsin?
> The banner moves, though there is no wind. For a moment every ribbon on it lifts and points at the man on the hill.
tamsin(shut): ...
tamsin(angry): I'm going to get him back. And then I'm going to take that oath apart, thread by thread.
right hob
hob: ...One short. But I know where he is now.
black
`,
  // ================================================================ on the side
  s1a: `
bg k green gold
song road
left tamsin
right miller
miller(angry): Nine of them! In my mill! They eat my bread, and then they write me a list of what's wrong with it!
tamsin: Are they raiders?
miller: A gang. Bettany leads it. She was the baker in Dunmere, before somebody burned down her oven.
left edda
edda: So they're robbers who bake.
miller: She says that the mill was abandoned! I was at my sister's wedding!
edda: For how long?
miller: ...It was a long wedding.
tamsin: We'll go and talk to her. If she won't listen, we'll talk louder.
`,
  s1c: `
bg k green gold
song home
left tamsin
right miller
miller: My mill! It's all in one piece! And they have... they've swept it. They fixed the wheel!
left hob
hob(glad): There are rolls in the oven. You should try one. I tried four.
miller: ...Oh, that's good. That's very good. Where did she run to?
tamsin: Into the wheat, holding her foot.
miller: Hm. I can't use a robber. But I could use a baker.
> The miller walks into the wheat with a white towel and a jar of butter.
hob: I would come out for butter.
`,
  s2a: `
bg : green gold
song tourney
> Ashby. There are flags everywhere, and you can smell pie from a mile away.
left tamsin
right herald
herald(glad): Welcome to the Tourney of Ashby! Blunted weapons only! No biting! Horses may enter, but they may not win!
tamsin: We really don't have time for this.
herald: The purse is three thousand gold.
tamsin: We have a little time for this.
right percival
percival(glad): Is that a real banner? With real ribbons? Oh, this is splendid! Everybody around here lets me win, you know. I own the field.
percival: Promise me that you will hit me properly!
if corbin
left corbin
corbin(glad): Sir, it would be an honor.
fi
`,
  s2c: `
bg : green gold
song home
left percival
right tamsin
percival(glad): I can't feel my left side! What a day! You must all have pie!
tamsin(glad): You're bleeding on your trophy, Sir Percival.
percival: On *your* trophy, my dear! Listen. They want me in Calloway for some oath or other. What do you make of it?
tamsin: ...Stay home. Lock the gate. Tell them you're ill.
percival: But I'm never ill.
tamsin: You could be hit on the head at a tourney.
percival(glad): Oh! Oh, that's very good. I can feel it coming on already.
`,
  s3a: `
bg s green day
song road
> Saltcellar Cove. No ship has called here for years, and the inn never runs out of anything.
left finch
right tamsin
finch: The barrels in the inn have wet bottoms. That means there's a cellar, and the cellar goes to the sea.
tamsin: So they're smugglers. That's none of our business.
finch: I read the labels. Half of it is medicine, from Saint Avis. It's ours.
tamsin: ...Now it's our business.
right philippa
philippa(glad): Good afternoon, dears! Can Aunt Philippa get you anything? Tea? A nice bit of fish?
finch(angry): Our medicine.
philippa: Oh, what a shame. And you had such sweet faces.
sfx door
`,
  s3c: `
bg s green dusk
song home
left finch
right philippa
philippa: Well! I haven't been hit that hard since my second husband. Take your boxes, boy. Business is business.
finch: Who did you steal them from?
philippa: Steal? The regent's quartermaster *sells* them, dear. He says that the Sworn don't need any. They don't get sick. They don't get anything.
left tamsin
tamsin: What do they do when they're wounded?
philippa(sad): They keep walking, dear. I've stopped selling rope to those people. There are some things that even I don't like to see.
philippa: The shop is open to you from now on. You'll get the family price. It's the same price, but I'll smile.
`,
  // ================================================================ Friends
  'edda+tamsin:1': `
bg L green dusk
song home
left tamsin
right edda
edda: Lady Hale, would you care for some of this burned rabbit?
tamsin: If you call me that again, I'll tell them all about the goose.
edda(shock): You promised that you would never talk about the goose!
tamsin: You lost a fight to a goose, Edda. You're the best shot in Larkmoor.
edda: It had a plan. You could see it in its eyes.
tamsin(glad): ...Thank you. I needed that. They all look at me as if I knew where we're going.
edda: Do you?
tamsin: North.
edda(glad): See? That's more than I knew.
`,
  'edda+tamsin:2': `
bg L green night
song home
left edda
right tamsin
edda: Can I ask you something stupid? When you gave us that speech about leaving. Did you want me to go?
tamsin(shock): No! Of course not!
edda: You looked right at me.
tamsin(sad): I looked at you because if you had gone, I would have gone, too. And then there'd be nobody left holding the thing.
edda: ...That's the worst reason to be a leader I ever heard.
tamsin: I know.
edda: It's my hair ribbon, Tamsin. I've got a drawer full of them at home. I didn't tie it on for House Hale.
edda(glad): I tied it on for the girl who jumped in after me when the goose had me in the pond.
tamsin(glad): We both lost that fight.
`,
  'garrick+tamsin:1': `
bg L green dusk
song home
left garrick
right tamsin
garrick: You drop your shoulder before you strike. I can see it from across the field, and so can they.
tamsin: Did Mother do that?
garrick: Your mother swung a sword like somebody beating a rug.
tamsin(shock): She did not!
garrick: She won because she always knew who was standing next to her. I never saw her look at the enemy first. She looked at us.
tamsin: ...What did she see?
garrick(glad): Mostly a young knight who dropped his shoulder. Again, please. From the left.
`,
  'garrick+tamsin:2': `
bg L green night
song home
left tamsin
right garrick
tamsin: You could have had your own banner. Everybody says so. Why did you carry hers?
garrick: I was asked that at every feast for twenty years. I always said that it was my duty.
tamsin: And was it?
garrick: No. I was a proud young man, and I had just lost a battle that I could have won, because I would not ask for help.
garrick: She came up the hill with eleven people and a cart. She said: "You look like you could use a hand with that."
garrick(sad): It was the first time in my life that anyone had offered. One doesn't get over that so quickly.
tamsin(glad): You look like you could use a hand with that bandage.
garrick(glad): ...I believe I could, my lady.
`,
  'lucan+tamsin:1': `
bg L green dusk
song home
left lucan
right tamsin
lucan: Lady Hale. I have drawn up a list of improvements for the camp.
tamsin: There are thirty-one things on this list.
lucan: The first one is the smell.
tamsin: Number twelve says "less singing".
lucan: I grew up in a house where nobody made a sound at dinner. I can't sleep here. There's always somebody laughing.
tamsin: We could ask them to stop.
lucan(shut): ...No. Please take number twelve off the list.
`,
  'lucan+tamsin:2': `
bg L green night
song home
left tamsin
right lucan
tamsin: You're still up. You take the third watch every single night.
lucan: Someone has to.
tamsin: There are ten of us, and we take turns. That was number four on your list.
lucan(sad): When I close my eyes, I hear my father telling me to run. So it's easier to be useful.
tamsin: I hear a gate.
lucan: ...
tamsin: Move over. Then we can be useful together.
> They sit and watch the road until it gets light. Nobody comes. It is the best watch either of them has had.
`,
  'hob+tamsin:1': `
bg L green dusk
song home
left hob
right tamsin
hob: I made you a candle, my lady. It's a small one. I had to use what was in the lamp.
tamsin(glad): It smells like Larkmoor.
hob: That's the sheep in it.
tamsin: Hob, why do you always count us twice?
hob: The first time I count to see if everyone's there. The second time is just because it's nice.
tamsin(sad): ...
hob(shock): Did I say something wrong?
tamsin(glad): No. No, Hob. Go on and count.
`,
  'nadira+tamsin:1': `
bg L green dusk
song home
left nadira
right tamsin
nadira: I have written a contract. You will feed me, and I will hit your enemies. Either side may leave after breakfast.
tamsin: Why after breakfast?
nadira: One should never quit on an empty stomach.
tamsin: What's this at the bottom? "Banneret will stop asking if I'm all right."
nadira: You asked four times today.
tamsin: You had an arrow in your sleeve!
nadira: In my sleeve. It is a large sleeve. ...I'm not used to it, that's all.
tamsin: I'll sign everything but that one.
nadira(glad): Hm. You read to the end. Good.
`,
  'corbin+wystan:1': `
bg L green dusk
song home
left corbin
right wystan
corbin: You had the blanket yesterday.
wystan: You cut the blanket in half, Corbin. We each have half a blanket now. That was your whole idea.
corbin: Right. So I'm asking if I can borrow your half.
wystan: Then you would have a blanket, and I would have none.
corbin: And tomorrow we trade! It's just like it was before!
wystan(shut): ...
corbin(glad): You know I'm right.
wystan: What I know is that I have been cold since I was nineteen years old.
`,
  'corbin+wystan:2': `
bg L green night
song home
left wystan
right corbin
wystan: You rode ahead again today. Forty yards.
corbin: And you were right behind me! You always are!
wystan: One day I won't be. My horse will stumble. I'll sneeze. What will you do then?
corbin: ...Die, I suppose. Heroically.
wystan(angry): And what do I do after that? Did you ever think about that part?
corbin(sad): ...
corbin: No. I never did.
wystan: Twenty yards, Corbin. That's all I'm asking for.
corbin: Ten. I'll give you ten, and my half of the blanket.
wystan(glad): ...It smells of you. Fine. Ten.
`,
  'finch+linnet:1': `
bg L green dusk
song home
left linnet
right finch
linnet: Finch, where did these apples come from?
finch: A tree.
linnet: Finch.
finch: A tree behind a wall. The wall was very low! It was practically inviting me!
linnet: Tomorrow you'll go back and leave two coins on that wall.
finch: We don't have two coins.
linnet: You do. They're in your left boot.
finch(shock): ...How do you always know?
linnet(glad): I taught you that hiding place. Hand me an apple.
`,
  'finch+linnet:2': `
bg L green night
song home
left finch
right linnet
finch: You can go home, you know. The medicine is home. I can take care of things here.
linnet: Can you?
finch: I'm fifteen! I'm practically old!
linnet: When you came to Saint Avis you were so small that they put you in a bread basket. I was seven. They told me that you were my job.
finch(sad): I know. That's what I mean. I don't want to be your job.
linnet(sad): ...
linnet: Finch, I stopped being told to about fourteen years ago.
finch: ...Oh.
linnet(glad): Eat your soup, little bird.
`,
  'hob+linnet:1': `
bg L green dusk
song home
left linnet
right hob
linnet: Hold still. How long has this been in your arm?
hob: Since the bridge, I think.
linnet(shock): The bridge was *days* ago! Why didn't you say anything?
hob: You were busy with people who were hurt.
linnet: Hob. You are one of the people.
hob(shock): ...Oh.
hob: I never counted it that way.
`,
  'edda+wystan:1': `
bg L green dusk
song home
left wystan
right edda
edda: You fletch your own arrows? You don't even own a bow.
wystan: They aren't mine. I picked them up after the battle. Eleven of your twenty can be used again.
edda: You walked around over there and counted my misses?
wystan: I counted your arrows. The misses were implied.
edda(angry): There was wind!
wystan: There was. I straightened the feathers so that it will bother you less.
edda: ...That's either very rude or very sweet.
wystan: I'm told that it's a talent of mine.
`,
  'hob+magnus:1': `
bg L green dusk
song home
left magnus
right hob
magnus: "Oh, the river is wide and the river is cold..." Come on, boy, you know this one!
hob: I don't sing. I'm too loud. They asked me to stop at my own birthday.
magnus(glad): Too loud! I once sang a barge off a sandbar. Come on. From the belly.
hob: The river is... wide?
> Several birds leave the forest.
magnus(shock): ...By all the saints. Where have you been keeping that?
hob(glad): In the candle shop.
`,
  'finch+magnus:1': `
bg L green dusk
song home
left finch
right magnus
magnus: That's my purse you're holding.
finch: I was only checking if it was safe. It wasn't. You're welcome.
magnus: Did you look inside?
finch: There's no money in there! There's just a dried flower.
magnus(sad): Marigold. She used to put one in my pocket every spring, so that I'd find my way home.
finch(sad): ...I'm sorry. Here.
magnus: You put it back more carefully than you took it. You'll be all right, boy.
`,
  'corbin+nadira:1': `
bg L green dusk
song home
left corbin
right nadira
corbin: How about a friendly bout? If I win, you tell me how you do that thing with your wrist.
nadira: And if I win?
corbin: You won't.
> It takes about as long as a sneeze.
corbin(shock): ...Do that again?
nadira: That was three times already. You didn't see the first two.
corbin(glad): I'm in love! With the wrist, I mean! With the wrist!
nadira: You are a very strange country.
`,
  'emeric+nadira:1': `
bg L green dusk
song home
left emeric
right nadira
emeric: Excuse me. Is that an actual southern service contract? With the river clause? I've only ever read about those!
nadira: You want to read my contract?
emeric: Could I? I'm sorry. It's just that nobody ever writes the exit into the first line! It's beautiful! It's the opposite of... well. Of my work.
nadira: Where I come from, a promise without a way out is not called a promise. It is called a rope.
emeric(sad): ...I wish that I had met you a year ago.
nadira: A year ago I would have charged you for it.
`,
  'lucan+signe:1': `
bg L green dusk
song home
left signe
right lucan
signe: You're brushing him the wrong way.
lucan: I'm brushing him the way that the book says.
signe: Butter hasn't read the book.
lucan: Why did you come with me, Signe? You lost a bet. One month, that was the agreement. It has been two.
signe: Has it? I don't have a calendar.
lucan: I gave you a calendar.
signe(glad): Butter ate it.
`,
  'lucan+signe:2': `
bg L green night
song home
left lucan
right signe
lucan: I looked up the bet. "The loser serves for one month, or until the winner smiles."
signe: ...You weren't supposed to look that up.
lucan: Who writes something like that?
signe: Your cook. The whole kitchen was in on it. They said they hadn't seen it since you were nine.
lucan(shock): The *whole* kitchen?
signe: The stable boys, too. There's a lot of money in that pot by now.
lucan(glad): ...That's ridiculous.
signe(shock): There! That was one! That was... oh.
signe(sad): Oh, no. I guess I have to go home now.
lucan(shut): I didn't smile. I'll swear to it, and you may tell the kitchen that.
`,
  'emeric+linnet:1': `
bg L green dusk
song home
left linnet
right emeric
linnet: You haven't slept, Master Quill.
emeric: I'm sorry. Have I kept you awake? I'm sorry.
linnet: You say that forty times a day. I've been counting. Who are you really saying it to?
emeric(shut): ...
emeric(sad): There was a young man in the pass. He had very neat handwriting. He used to copy out my lectures. He came at me with a spear.
linnet: Then don't tell me that you're sorry. Tell me his name.
emeric: ...Ambrose. His name is Ambrose.
linnet: Good. We'll look for him.
`,
  'edda+signe:1': `
bg L green dusk
song home
left edda
right signe
edda: What is it like up there?
signe: Cold, and loud, and there are bugs in your teeth.
edda: Oh.
signe(glad): And then you come out above the clouds, and there's nobody in the whole world but you and the sun, and you scream like a baby. Want to try?
edda(shock): Now? I'm afraid of ladders!
signe: That's fine. There's no ladder.
> Everyone in the camp hears Edda for the next few minutes, first from the left and then from the right.
edda(shock): AGAIN!
`,
  'garrick+magnus:1': `
bg L green dusk
song home
left magnus
right garrick
magnus: You sit down like I do, old man. In three parts.
garrick: The knee is from Harrow Field. The back is from the bed at the last inn.
magnus: Ha! Do you ever think about stopping?
garrick: Every morning. Then somebody drops a spear, and I find that I am already standing.
magnus: My wife would have called you a fool.
garrick: She sounds like a wise woman.
magnus(glad): She married me, so that's two of you I can't explain.
`,
};
