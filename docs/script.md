# The Memory Thief: Act One script

Exported from the game content. Edit any text in place and send the file back: the IDs in [brackets] tell me where each line lives. Italic notes in _(brackets)_ are game effects, not text.

Speakers: **Nia** = what she says, **Your thoughts** = Nia's inner voice (tagged "Your thoughts..." in game), **Narration** = scene text.

## Prologue

1. In 1914, the War of Witches, Humans, and Elves nearly tore the world apart.
2. In its aftermath, the Entente Cordiale bound the world’s Collective Memory together.
3. A lucky few found their soulmates thanks to the Collective. They rule the world.
4. The rest are called Mateless. And there’s only one hope for them: guarding the Collective Memory.

Last words left on screen: “the Collective Memory”

_(Then the pilot plays, then Mission 1.)_

## The Brooklyn Bank [m1]

**Card:** Investigate the Brooklyn break-in.
**Briefing, where:** The Brooklyn Memory Bank · the morning after Manhattan's Collective Memory was stolen
- Last night, Blackhood's crew raided the Manhattan Memory Bank and stole the Collective Memory you work to protect. In 46 hours, the city will forget.
- Overnight, more memory banks were broken into, but no other Collective Memories were taken.
- You and Brett have been dispatched to speak with the Keeper of the Brooklyn Bank and get to the bottom of the break-in.
**Case progress after:** Brooklyn's bank was breached. The Collective Memory is intact, but the residue was stolen by a witch who deals Crude. Lead: Naird the Eye, the Bronx.
**Memory hint:** Manhattan's Collective Memory was stolen on your watch. Now Brooklyn's bank has been hit, but its Collective Memory survived. Grow closer to Brett and save your city's memory.

### City Hall, midnight [m1.s0] · story
_Memory hint: You're talking to your dad, the Mayor. The Collective Memory was stolen last night, on your watch, and now Brooklyn's memory bank has been hit too._

- _[image M1.00]_
- **Your thoughts:** I can always tell when Dad hasn't slept. Usually because I haven't either.
- **Your Dad (Allan):** Don't sit. You won't be here long.
- **Your Dad (Allan):** Tonight, on your watch, Blackhood's crew walked out of Manhattan with the Collective Memory.
- **Your Dad (Allan):** In less than two days, this city's memory will begin to unravel. Soulmates will sever. Races will riot. The Great War will begin again.
- **Your Dad (Allan):** But that's not the worst part. More memory banks were hit tonight. In Brooklyn, nothing was taken.
- **Your Dad (Allan):** The Keeper swears the Collective Memory there is intact. So I want to know what Blackhood wanted. Why was he there? Where is he hitting next?
- **Your Dad (Allan):** You and your elf friend will go to Brooklyn and report back. Don't embarrass me more than you already have.
- **Your thoughts:** He's never been proud of me. And why should he be? I'm the first Mateless in our family since the Threading. I'm a humiliation.
- **Your thoughts:** But since Blackhood stole the Memory, I remember things I shouldn't. About Brett. And about... other men. Things no Mateless should remember.

### Morning after [m1.s1] · phone
_Memory hint: Dispatch has sent you to the Brooklyn Memory Bank with your Memory Guard partner, Brett. Lately you've had memories of him that make you think he could once have been your soulmate._

- _(Lock screen 7:02 AM, 46:00:00 left)_
- Text, **Dispatch:** The Keeper is waiting for you inside Brooklyn's Memory Bank. Figure out why the Collective Memory wasn't taken.
- Text, **Dispatch:** This could be the key to Blackhood's identity and to recovering the Collective Memory.
- Text, **Brett:** Just got off the F at Jay Street. I've got coffee.
- Text, **Brett:** You feeling any better after last night? What was all that about memory hunting?
- **Choice** [m1.c1]
  - **a.** “I have memories I don't think I should have, Bretty. I'm not sure what's real anymore.”  _(Brett +2)_
    - **Brett:** Oh. Okay. Well, soulmate or not, I'm always here for you, Nia.
  - **b.** “Just forget it. I was upset.”  _(Brett +1)_
    - **Brett:** Okay. Consider it forgotten.

### Ext. Brooklyn Bank, day [m1.s2] · story
_Memory hint: Twelve hours ago you remembered being with Brett. He doesn't remember any of it. Be careful what you give away._

- _[image M1.01]_
- **Your thoughts:** Last night, when Blackhood stole the Collective, it was like a shard of memory broke away and pierced my mind. I remembered kissing Brett.
- **Brett:** You're staring. Do I have foam on my face?
- **Choice** [m1.c2]
  - **a.** “Sorry. I just zoned out.”  _(Brett +3, sets honest)_
    - **Narration:** He doesn't quite believe you, but he lets it go and leads the way into the Memory Bank.
  - **b.** “Yes. Left side.”  _(Brett +2)_
    - **Narration:** He wipes the wrong side, going pink as you lead the way into the Memory Bank.

### Int. Brooklyn Bank, vault [m1.s3] · story
_Memory hint: Crude is a witch's elixir. One glass and, for an hour, you feel what the Mated feel. All the Mateless drink this illegal tonic, but nobody admits it. You'd die of embarrassment if Brett knew you were hooked._

- _[image M1.02]_
- **Keeper:** The Collective is intact. It's only the residue.
- _[image M1.03]_
- **Narration:** He points to a sealed drain under the orb. A crust of glittering residue rings it.
- **Keeper:** It's run-off from the Collective. Old memories of the dead, or moments best left forgotten. We drain it weekly. Today, the drain was empty when we arrived.
- **Brett:** Somebody stole memory residue? What for?
- **Your thoughts:** I know what memory residue is for. It's the base of Crude, the illegal elixir that gives the Mateless a taste of the Collective Memory.
- **Your thoughts:** But who would steal it?

### Investigation [m1.s4] · phone
_Memory hint: Open every clue. Each one is saved to your case notes instantly._

- **Evidence:** The thief left clues. Inspect them carefully. [m1.e1]
  - Clue: **Vault log** [clue vault_log]
      - `TUE 02:58  Night patrol, all clear`
      - `TUE 03:13  VAULT LOCK OPENED`
      - `TUE 03:13  Key used: NONE`
      - `TUE 03:41  Vault lock closed`
      - `TUE 09:00  Drain service: drain found EMPTY`
      - Case note: Lock opened at 3:13 AM Tuesday. No key used.
  - Clue: **Drain photo** [clue drain_photo]
      - Case note: Purple scorch marks on the brass. An unmistakable sign of witch magic.
  - Clue: **Police radio** [clue police_radio]
      - Transcript: All units, Brooklyn. I've got a motorcycle leaving the Memory Bank, no plates, heading for the Bronx.
      - Case note: Motorcycle, no plates, heading for the Bronx.

### Ext. Brooklyn Bank, steps [m1.s5] · story
_Memory hint: You have a sinking feeling you know who took the residue. The real question is how much you tell Brett. Do you risk the truth about your addiction to Crude?_

- _[image M1.04]_
- **Your thoughts:** Witch magic on the drain. A motorcycle with no plates, heading for the Bronx. Residue taken at 3 AM, with no key.
- **Your thoughts:** Only one witch in the Bronx rides like that. Only one would have the guts to steal that much residue. Somebody who trades in it.
- **Your thoughts:** Naird the Eye. The dealer who sells me my Crude.
- **Your thoughts:** I can't tell Bretty I know him. He'd know I'm hooked on the stuff. It's humiliating.
- **Brett:** You've gone quiet. I know you. That's your overthinking face. Do you know who took the residue?
- **Choice** [m1.c3]: What do you tell Brett?
  - **a.** “I don't know. I think he's a Crude dealer, a witch from the Bronx.”  _(Brett +3, +100 credits)_
    - **Brett:** Naird the Eye? How do you know him?
    - **Choice** [m1.c4]
      - **a.** “I've... Um. You don't need to know.”  _(Brett −1)_
        - **Brett:** Okay. You don't have to tell me anything you don't want to.
        - **Your thoughts:** I can see it in his eyes. He knows I'm not telling him the whole truth, and it hurts him.
      - **b.** “I volunteer at the Crudehead camps. They talk about him a lot.”  _(Brett +4)_
        - **Brett:** You're so open-minded, Nia. It's what I love about you.
  - **b.** “Someone with witch magic. Somewhere in the Bronx.”
    - **Brett:** My thoughts exactly. Which means you know who it is.
    - **Brett:** Naird the Eye. The biggest Crude dealer in New York.
    - **Your thoughts:** He says the name like it's nothing. It's all I can do to keep my face still.
- **Nia:** We need to talk to him. He owns that speakeasy, The Underworld.
- **Brett:** I can't go to that place. A witch like him won't let an elf past the door. Some grudges even the Threading can't fix.
- **Your thoughts:** Then I'll go meet him. Alone.

### Memory surge [m1.s6] · story

- _(memory surge: Brett)_
- _[image M1.04]_
- **Brett:** You went somewhere just now. Just like last night.
- **Nia:** No. I'm fine. All good. I'm here.
- **Your thoughts:** I'm not.
- _(end)_

## The Underworld [m2]

**Card:** Confront Naird about the Brooklyn heist.
**Briefing, where:** The Underworld, Naird's illegal speakeasy in the Bronx · tonight
- The clues from Brooklyn point to Naird the Eye, the witch who runs the Crude trade in the Bronx.
- He's also the man who's been selling you Crude for years. It's the only thing that makes you feel normal anymore.
- Witch bars don't let elves in, so Brett is your backup from afar. He has no clue about your history with Naird. You go in alone to speak to the dangerous witch.
**Case progress after:** Naird may not have stolen the residue, but he sure knows who did. And he thinks your father is hiding something.
**Memory hint:** You have to meet Crude dealer Naird alone, because a witch would never let an elf like Brett into his speakeasy. The Eye knows more than he says. Figure out what.

### Going alone [m2.s1] · phone
_Memory hint: Elves and witches still don't trust each other, a century after the War ended. Naird knows you, so you figure you can convince him to admit to the theft._

- _(Lock screen 9:40 PM, 34:20:00 left)_
- Text, **Brett:** Text me every 20 minutes. I'm parked two blocks away.
- Text, **Brett:** If I don't hear from you, I'm coming in. Witch rules be damned.
- **Choice** [m2.c1]
  - **a.** “Deal.”  _(Brett +1)_
  - **b.** “You'd start a war for me?”  _(Brett +2)_
    - **Brett:** Just a small one. Tasteful.
- Text, **Unknown:** Gutsy, coming to this part of town, Memory Guard.
- Text, **Unknown:** Come around back.
- **Choice** [m2.c1b]
  - **a.** “How did you know I was coming?”
    - **Unknown:** The Eye knows everything.
  - **b.** “I'm on my way.”

### Int. Underworld Bar, hallway [m2.s2] · story
_Memory hint: The Underworld is the most dangerous Crude speakeasy in the Bronx. Crude flows here like whisky. So does blood. Be very careful if you want to get out alive._

- _[image M2.01]_
- **Narration:** A bouncer the size of the Chrysler Building towers by the door. He sniffs the air as you approach, and his eyes flash.
- **Bouncer:** You smell like elf.
- **Choice** [m2.c2]
  - **a.** “My partner's an elf.”
    - **Bouncer:** Disgusting.
    - **Narration:** He lets you into the speakeasy anyway, though he looks like he'd rather slit your throat.
  - **b.** “I'm here for Naird.”
    - **Bouncer:** Everybody is.
    - **Narration:** He stands aside, his suspicious gaze never leaving your back as you enter the speakeasy.

### Int. Underworld Bar, main room [m2.s3] · story
_Memory hint: Naird runs the Crude trade in the Bronx. He flirts as easily as he lies. Watch what he doesn't say, and watch your back._

- _[image M2.02]_
- **Naird:** Usually you come in here incognito, Officer Ewing. A uniformed Memory Guard in my speakeasy makes people uneasy, and that's bad for business. So you're either very brave or very reckless.
- _[image M2.03]_
- **Naird:** So which is it, sweetheart?
- **Choice** [m2.c3]
  - **a.** “Neither. I'm curious. Somebody robbed the Brooklyn Bank last night, and this case has your fingerprints all over it.”  _(Naird +1)_
    - **Naird:** Straight to business. I'm wounded.
  - **b.** “Maybe a bit of both.”  _(Naird +3, sets flirt_naird)_
    - **Naird:** I forgot how funny you are when you're not drinking away your shame, Ewing.
  - **c.** “Don't call me sweetheart.”  _(Naird +2)_
    - **Naird:** You never minded before.
- **Naird:** Listen, I'll play your game, Memory Cop. But I know you don't really think I stole that residue. I'm careful, not reckless.
- **Naird:** What makes you think I'd be desperate enough to swipe residue from Brooklyn?

### Questioning [m2.s4] · story
_Memory hint: You're starting to doubt your evidence. Show him what you found in Brooklyn and watch how he reacts to each piece. Then make your read. The right read earns you soul._

- _[image M2.03]_
- **Your thoughts:** Somehow, I think honesty is the best policy right now. So I lay it all out on the table between us. Everything from Brooklyn.
- **Show in any order** [m2.p1]: What do you show him?
  - **drain_photo.** “The drain photo”
    - **Show Naird:**
      - Clue: **Drain photo** [clue drain_photo]
    - **Naird:** That's Cursed Fire, not Witch Fire. It's a classic trick the elves use to frame us.
  - **police_radio.** “The police radio clip”
    - **Show Naird:**
      - Clue: **Police radio clip** [clue police_radio]
          - Transcript: All units, Brooklyn. I've got a motorcycle leaving the Memory Bank, no plates, heading for the Bronx.
    - **Naird:** Cute that you remember I ride a black devil. But good luck proving anything with that.
  - **vault_log.** “The vault log”
    - **Show Naird:**
      - Clue: **Vault log (3:13 AM)** [clue vault_log]
          - `TUE 03:13  VAULT LOCK OPENED`
          - `TUE 03:13  Key used: NONE`
    - **Narration:** He goes quiet.
    - **Naird:** I was here all night. Ask anyone.
- **Choice** [m2.c4]: Your read on Naird
  - **a.** “So let's say I believe you. You must know who stole the residue. Nothing happens in this borough without you knowing.”  _(Naird +3, +20 soul)_
    - **Naird:** If I did know, what makes you think I'd tell you?
  - **b.** “You're lying.”  _(Naird +1)_
    - **Naird:** Often. But not tonight.
    - **Naird:** I might know who you're looking for, though. Question is, is it worth my time?

### The elixir [m2.s5] · story
_Memory hint: Crude can shake memories loose. Drinking it here is a risk. Then again, so is refusing him._

- _[image M2.04]_
- **Nia:** So what can I do to make you tell me what you know?
- **Naird:** You can start by having a drink with me. You look like a girl who's ready to remember.
- **Your thoughts:** That look on his face... He knows something he's not telling me. How do I get him to talk?
- **Choice** [m2.c5]
  - **a.** “Drink it.”  _(Naird +2, sets drank_crude)_
    - **Naird:** There's my girl. Remember for me.
  - **b.** “Push it back.”  _(Naird +1)_
    - **Naird:** Smart girl. I'll start.
    - **Narration:** He drinks it himself. His fingers brush yours on the glass.

### Memory surge [m2.s6] · story

- _(memory surge: Naird)_

### The hint [m2.s7] · story
_Memory hint: Naird has given you a lead. It points at your Dad._

- _[image M2.05]_
- **Naird:** You saw something, didn't you?
- **Naird:** It's okay. You don't have to tell me what. Just like I don't have to tell you who took your residue.
- **Naird:** But here's some free advice. Before you go chasing ghosts, ask your daddy what you're really guarding.
- **Choice** [m2.c6]
  - **a.** “What do you know about my dad?”
    - **Naird:** Enough to stay alive.
    - **Narration:** He stands. Conversation over.
  - **b.** “Stop trying to get in my head.”  _(Naird −2)_
    - **Naird:** I'm not. I'm trying to help you. Go home, Nia.
    - **Your thoughts:** He's never used my name before. Has he?
- Notification, **Brett:** That was 22 minutes. I'm coming in.
  - **Nia replies:** Don't. I'm out.
- Case note: New lead: Ask Dad.
- _(unlocks speakeasy)_
- _(end)_

## Go Rogue [m3]

**Card:** Talk to your dad.
**Briefing, where:** City Hall · the next day
- Naird was a dead end, but he said something about your dad that you can't get out of your head. Now you've been called to his office.
- Your 48 hours are half up, and you're going to grill him about the secrets he's been keeping from you. He won't like that.
**Case progress after:** You're off the case, but Blackhood expert Callum Ortega has agreed to help through unofficial channels.
**Memory hint:** Your dad takes you off the case, so you decide to go around him. You need to find the man who knows Blackhood best.

### Int. Mayor's office, day [m3.s1] · story
_Memory hint: Your dad, the Mayor of New York, runs the city, and he never forgave you for being Mateless. Now you've been told he's hiding something from you, and you have to pull the truth out of him._

- _(countdown 22:00:00)_
- _[image M3.01]_
- **Your Dad (Allan):** Stolen residue? That's all you have for me? This city is going to hell in 22 hours, daughter!
- **Choice** [m3.c1]
  - **a.** “A witch named Naird knows who stole the residue, but I need to build trust with him.”
    - **Your Dad (Allan):** You went into a witch bar. Alone.
  - **b.** “Dad, what is the Memory Guard actually meant to protect?”  _(sets asked_father)_
    - **Narration:** His face goes cold.
    - **Your Dad (Allan):** Peace. As you were taught. You do still believe that, don't you?
- _[image M3.02]_
- **Your Dad (Allan):** When you failed to find your soulmate, you were given the one task that could bring your life meaning. But maybe you're just a stupid Mateless girl hooked on Crude.
- **Your Dad (Allan):** You are off the case. You and your elf boy toy.
- **Your Dad (Allan):** From now on, you will have no contact with him or the case. We have a flat in Alphabet City. You will stay there until this is over. That is not a request, daughter.
- **Choice** [m3.c2]
  - **a.** “Say nothing.”
    - **Your thoughts:** I want to rant and scream at him. But I bite my tongue. Nothing I say can make this better... or make him love me.
  - **b.** “Yes, Mayor.”  _(Brett +2)_

### Ext. Safe house, evening [m3.s2] · story
_Memory hint: This apartment is your safe house. Design it to keep your spirits up while the hunt for the Memory Thief wears you down._

- _[image M3.03X]_
- _(unlocks safehouse)_
- **Your thoughts:** The safe house is nothing special. But what's worse is that I'm all alone here. No Brett. Just memories creeping in from all sides. Still, I want to make it my own. I'm not letting my dad take that away from me.
- _(push in on the front door: M3.03X → M3.03D)_
- _(player designs the safe house: wall, floor, sofa, all free)_

### Research [m3.s3] · story
_Memory hint: The Guard has cut you off at your father's request, so you have no choice but to go rogue with Brett and chase down Blackhood yourselves. To do that, you need an expert._

- _[image the safe house as the player designed it]_
- Text, **Brett:** So we're not actually going to stop investigating, right? Screw your dad!
- Text, **Brett:** But if we're gonna find Blackhood, we need expert help.
- Text, **Brett:** I found this professor at Columbia, Callum Ortega. He's an expert on Blackhood. I think you should talk to him.
- **Evidence:** Research Callum Ortega. [m3.e1]
  - Clue: **Snap! @callum.ortega** [clue snap_callum]
      - Profile: @callum.ortega · Callum Ortega · “Professor of Memory History, Columbia. Author of Blackhood: Anatomy of a Movement.”
      - Post: Full house for Memory & Dissent tonight. Thank you, Columbia.
      - Post: Out today. Blackhood: Anatomy of a Movement.
      - Post: Morningside, 6 AM. Some mornings I dream in cherry blossom.
      - Case note: Callum Ortega wrote Blackhood: Anatomy of a Movement. 40k followers.
  - Clue: **The Night Desk podcast** [clue podcast_callum]
      - Transcript: HOST: My guest tonight wrote the book on Blackhood. Professor, who is he? CALLUM: Blackhood isn't a man. He's a symptom. Fix the disease.
      - Case note: "Blackhood isn't a man. He's a symptom. Fix the disease."
  - Clue: **Lecture schedule** [clue lecture_schedule]
      - `COLUMBIA PUBLIC LECTURES`
      - `Prof. C. Ortega`
      - `Memory & Dissent: The Unthreaded`
      - `TONIGHT, 7:00 PM`
      - `Havemeyer Hall`
      - Case note: Callum lectures tonight at 7 PM, Havemeyer Hall.

### Int. Columbia lecture hall, night [m3.s4] · story
_Memory hint: You've come to one of Callum's lectures in a last-ditch effort to get answers. Callum doesn't know you, but you know him from the memories that attack you every day. Who is he to you, really?_

- _[image M3.04]_
- **Narration:** You take a seat at the back of his lecture. From the moment he walks in, he takes your breath away.
- **Your thoughts:** He glances at me in the back row. For a second, he loses his place in his notes.
- **Callum:** ...which is why the Unthreaded will always win the argument, even if they lose the war. Questions?
- **Choice** [m3.c5]: Raise your hand
  - **a.** “Can you think of a reason a person might have a memory that isn't theirs?”  _(Callum +2)_
    - **Callum:** I'd take issue with the premise. What makes you think the memory isn't theirs?
  - **b.** “Do you think he's right? Blackhood, I mean?”  _(Callum +3, sets challenged_callum)_
    - **Callum:** Come to my office after class. We need to talk.

### Int. Callum's office [m3.s5] · story
_Memory hint: His office is full of Blackhood. Notes, maps, photographs. He knows a lot. Maybe too much._

- **Narration:** You find Callum in his office after the lecture. His gaze pierces you.
- _[image M3.05]_
- **Callum:** You're a Memory Guard. I can tell from the way you stand.
- **Callum:** And you've gone rogue, or you'd have come with swagger and a badge instead of pretty eyes and a thoughtful question. What can I do for you, Ms. Ewing?
- **Choice** [m3.c6]
  - **a.** “I need your help finding Blackhood.”  _(Callum +2)_
    - **Callum:** Then you have it.
  - **b.** “I think I know you.”  _(Callum +3, sets told_callum)_
    - **Callum:** I don't think so. I'd remember you.
    - **Callum:** ...Wouldn't I?
- **Your thoughts:** He doesn't remember. Maybe he's right. Maybe I'm going crazy.

### Memory surge [m3.s6] · story

- **Narration:** Just then, you notice a cherry petal drift past the office window.
- _(memory surge: Callum)_

### Cliffhanger [m3.s7] · story
_Memory hint: The handwriting on the note looks very familiar._

- _[image M3.06]_
- **Narration:** You're jolted back to reality by his soft hand sliding a notebook into your palm.
- **Callum:** These are all my notes on Blackhood.
- _[image M3.07]_
- **Your thoughts:** The same slanted writing. I've seen it somewhere. But where?
- **Callum:** Something wrong?
- **Nia:** No. Nothing.
- **Your thoughts:** Everything. Somebody is lying to me.
- _(end of Act One)_

## Safe house visits

### Brett comes over [sh.brett]

- **Brett:** I brought coffee. Hot, this time. I'm learning.
- **Brett:** Nice place. The Mayor has good taste for a man with no heart.
- **If told_brett:**
  - **Brett:** About Naird. You told me the truth on those steps. That mattered.
- **Otherwise:**
  - **Brett:** You don't have to tell me everything. Just tell me when you're in trouble.
- **Your thoughts:** He sits on the arm of the sofa, like sitting properly would break the code.
- **Choice** [sh.brett.c1]
  - **a.** “Sit properly. I won't report you.”  _(Brett +3)_
    - **Brett:** That's exactly what someone who'd report me would say.
  - **b.** “What would you do if there were no code?”  _(Brett +2)_
    - **Brett:** Something extremely against code. Ask me again sometime.
- **Brett:** Lock the door after I go. I'll be downstairs for a while. Not for any reason.

### Naird drops by [sh.naird]

- **Naird:** A Guard safe house. I've always wanted to be invited somewhere I could be arrested.
- **Naird:** Relax. I came up the fire escape. Your elf's watching the front door.
- **If drank_crude:**
  - **Naird:** Still tasting it? Crude stays with you. So do some people.
- **Otherwise:**
  - **Naird:** You pushed my drink back. Nobody does that. I've been thinking about it all week.
- **Choice** [sh.naird.c1]
  - **a.** “Tell me one true thing.”  _(Naird +3)_
    - **Naird:** I missed you. Don't ask me since when.
  - **b.** “You should go before he sees you.”  _(Naird +1)_
    - **Naird:** Sweetheart, I've been avoiding elves for sixty years.
- **Your thoughts:** He leaves the way he came. A violet ember glows on the windowsill for an hour after.

### Callum visits [sh.callum]

- **Callum:** I brought the rest of my notes. And a plant. It seemed rude to bring only Blackhood.
- **Callum:** It's a cherry. Don't ask me why. I walked past six other trees.
- **Your thoughts:** Of course it's a cherry.
- **If told_callum:**
  - **Callum:** You said you thought you knew me. I've been trying to prove you wrong all week. I can't.
- **Otherwise:**
  - **Callum:** You look at me like you're waiting for me to remember something.
- **Choice** [sh.callum.c1]
  - **a.** “Stay for dinner.”  _(Callum +3)_
    - **Callum:** I'll cook. I'm terrible. You'll love it.
  - **b.** “Tell me about Blackhood.”  _(Callum +2)_
    - **Callum:** Tonight? I'd rather hear about you.
- **Callum:** Goodnight, Guard. Water the tree. It's the only one of us that doesn't forget.

## Phone

### Messages already on the phone [contacts.seed]
- **Your Dad (Allan)** (Yesterday): 48 hours, daughter. Do not embarrass this office.
- **Dispatch** (Yesterday): MANHATTAN BANK BREACH. All Guard units report.
- **Brett** (Yesterday): You okay? You went white back there. Call me.
- **N.** (Last week): Same time Thursday?

### Scanner [contacts.radio]
- **Scanner: Manhattan, live:** ...all units, Collective Memory breach confirmed, midtown cordon in effect... civilians reporting memory gaps, do not engage...

### Texts between missions [idle]
- After m1, **Brett:** Filed the Brooklyn report. Left out the part where you stared at me for a full minute. [idle.m1.brett.1]
- After m1, **Brett:** Tonight, if you go to the Bronx, you text me. Every 20 minutes. Non-negotiable. [idle.m1.brett.2]
- After m1, **Unknown:** Heard the Guard was sniffing around Brooklyn. Thirsty, Guard? [idle.m1.naird.1]
- After m2, **Naird:** Your elf parked outside my bar for an hour. Cute. [idle.m2.naird.1]
- After m2, **Naird:** Whatever you saw in that booth, don't write it down. Paper remembers. [idle.m2.naird.2]
- After m2, **Brett:** 22 minutes. I counted every one. Don't do that to me again. [idle.m2.brett.1]
- After m3, **Callum:** Professor Ortega here. Brett gave me your number. Strange question: have we met before tonight? [idle.m3.callum.1]
- After m3, **Callum:** I found a cherry petal in my notes this morning. In December. Thought you'd find that funny. [idle.m3.callum.2]
- After m3, **Naird:** So you met the professor. Careful, sweetheart. Not everyone in white is an angel. [idle.m3.naird.1]
- After m3, **Brett:** Drove past your place in Alphabet City. Not checking on you. I was on duty. [idle.m3.brett.1]

### Side chat: he texts first [smalltalk]
_(A new one every 3 minutes. Flavour only.)_

#### Brett
- **Brett:** Rate today's coffee. Be honest. I can take it. [b1]
  - “Two stars. One for effort, one for the cup.” → **Brett:** Harsh. Fair. I'm keeping the cup star.
  - “Perfect. Because you brought it.” → **Brett:** Okay, now I have to keep bringing it. Trap.
- **Brett:** Do you think elves look good in Guard grey? Asking for me. [b2]
  - “You look like a very tall filing cabinet.” → **Brett:** A handsome filing cabinet. Say handsome.
  - “Better than anyone has a right to.” → **Brett:** Writing that down. Framing it.
- **Brett:** Found a cat outside the station. He has one ear. I've named him Detective. [b3]
  - “Detective needs a partner.” → **Brett:** That's what I said! He looked at me like I was the problem.
  - “You can't keep a station cat.” → **Brett:** He's not kept. He's consulting.
- **Brett:** Hundred and nineteen years and I still can't fold a fitted sheet. [b4]
  - “Nobody can. It's a conspiracy.” → **Brett:** Add it to the case board.
  - “Come over, I'll teach you.” → **Brett:** That's either very kind or a trick to make me do your laundry.
- **Brett:** What's the worst thing you ever ate on patrol? [b5]
  - “The 3 AM hot dog. You were there.” → **Brett:** I was there. I still think about that hot dog. Not fondly.
  - “Your cooking.” → **Brett:** Wow. Okay. Blocking you. (Not really.)
- **Brett:** Can't sleep. Counting memory banks instead of sheep. [b6]
  - “Try counting them backwards.” → **Brett:** Got to Queens and gave up. Queens is a lot.
  - “Same. Talk to me instead.” → **Brett:** Okay. Tell me something you've never told me.
- **Brett:** Rain's coming. You have an umbrella? You never have an umbrella. [b7]
  - “I have you.” → **Brett:** I am not an umbrella, Ewing. I'm barely a raincoat.
  - “Umbrellas are for the Mated.” → **Brett:** Then we'll get wet together. Very dignified.
- **Brett:** Remind me why we joined the Guard again? [b8]
  - “Honor. Duty. The dental plan.” → **Brett:** The dental plan is honestly carrying this job.
  - “So I'd meet you.” → **Brett:** …You can't just say that and then leave me on read.

#### Naird
- **Naird:** Still thinking about me, Guard? [n1]
  - “Only professionally.” → **Naird:** Pity. I'm much better unprofessionally.
  - “Who gave you this number?” → **Naird:** You did. Two years ago. You were very persuasive.
- **Naird:** New batch tonight. Plum and smoke. Thought of you. [n2]
  - “Why would plum and smoke make you think of me?” → **Naird:** Sweet first. Then it lingers.
  - “I'm on duty.” → **Naird:** You're always on duty. That's what makes it fun.
- **Naird:** The bouncer says you smell like elf. Rude of him. Accurate, though. [n3]
  - “Tell him I said hi.” → **Naird:** He blushed. I've never seen him blush. Stop doing that to my staff.
  - “Jealous?” → **Naird:** Of an elf? Please. …A little.
- **Naird:** Do you know what my name means? [n4]
  - “Nothing. You made it up.” → **Naird:** Everyone in the Bronx makes their name up, darling. Mine just stuck.
  - “Tell me.” → **Naird:** Later. Some things you earn.
- **Naird:** You walked past the bar today. Didn't come in. [n5]
  - “Are you watching me?” → **Naird:** They don't call me the Eye for my eyelashes. Although they are excellent.
  - “I was busy.” → **Naird:** Busy. Hm. Next time, be busy inside.
- **Naird:** What's your poison, if not mine? [n6]
  - “Black coffee. Cold.” → **Naird:** That's not a poison, that's a cry for help.
  - “You're not a poison.” → **Naird:** Careful. Say nice things and I'll start believing them.
- **Naird:** Rainy night. Bad for business, good for secrets. [n7]
  - “Tell me one.” → **Naird:** I hate the rain. Ruins the hair. That's all you get.
  - “I don't trade secrets.” → **Naird:** Everyone trades secrets. Most people just undercharge.
- **Naird:** Goodnight, Guard. Lock your door. [n8]
  - “Is that a threat?” → **Naird:** A kindness. I'm allowed one a week.
  - “Goodnight, Naird.” → **Naird:** Say it again. I like how it sounds when you mean it.

#### Callum
- **Callum:** Did you get home alright after the lecture? [c1]
  - “I did. Thanks for asking.” → **Callum:** Good. The city's not kind after dark lately.
  - “Worried about me, Professor?” → **Callum:** Professionally curious. Mostly.
- **Callum:** Reading recommendation: anything pre-Threading. People wrote love letters without knowing who they'd end up with. [c2]
  - “Sounds terrifying.” → **Callum:** It was. It was also the bravest thing they did.
  - “Sounds romantic.” → **Callum:** That's the word I didn't want to use. Thank you.
- **Callum:** I'm grading essays. One student wrote 'soulmates are a government plot.' Should I give him an A? [c3]
  - “Only if he cited his sources.” → **Callum:** He cited a podcast. Mine. So, conflict of interest.
  - “Is he wrong?” → **Callum:** …Let's say I gave him a B+ and a lot to think about.
- **Callum:** You have a very particular way of listening. Like you're remembering, not hearing. [c4]
  - “Is that a bad thing?” → **Callum:** No. It's rare. It's… nice.
  - “Maybe I am.” → **Callum:** Then I hope it's a good memory.
- **Callum:** Coffee shop on 116th does a terrible espresso. I go every day. [c5]
  - “Why?” → **Callum:** Habit. And the window seat. You can watch the whole street argue.
  - “Brett would love it. He likes terrible coffee.” → **Callum:** Your partner has interesting taste. In coffee.
- **Callum:** Do you ever dream about places you've never been? [c6]
  - “A garden. Cherry blossoms.” → **Callum:** …That's oddly specific. I dream about one too.
  - “I don't dream.” → **Callum:** Everyone dreams. Some of us just wake up faster.
- **Callum:** Teaching tomorrow at nine. Twelve students will be asleep. You're welcome to be the thirteenth. [c7]
  - “I'll sit in the back.” → **Callum:** The back is where the trouble sits. I'll keep an eye on you.
  - “Front row. Obviously.” → **Callum:** Then I'll have to be interesting. No pressure.
- **Callum:** Night, Nia. Don't let them tell you who you are. [c8]
  - “Who's 'them'?” → **Callum:** Everyone who's ever been sure about you. Goodnight.
  - “Night, Callum.” → **Callum:** Sleep well. Dream of somewhere good.

### Side chat: Nia texts first [smalltalk.starters]

#### Brett
- [bs1]
  - “You up?” → **Brett:** Always. The Guard doesn't sleep. The Guard naps aggressively.
  - “Bring coffee tomorrow. Hot this time.” → **Brett:** Hot coffee. Bold demand. I'll see what the cart guy can do.
- [bs2]
  - “What are you doing right now?” → **Brett:** Reading the incident manual. For fun. Please don't tell anyone.
  - “Tell me something good.” → **Brett:** Detective the cat sat on my lap today. Voluntarily. I'm a changed elf.
- [bs3]
  - “Do elves dream?” → **Brett:** We do. Mostly about paperwork. Sometimes about other things.
  - “What's the oldest thing you remember?” → **Brett:** A lamplighter on Mulberry Street. 1911. He whistled the same song every night.
- [bs4]
  - “Thank you for today.” → **Brett:** You don't have to thank me. But I'm saving this text.
  - “You were annoying today.” → **Brett:** I was charming today. Annoying is Tuesdays.
- [bs5]
  - “Favourite place in the city?” → **Brett:** The roof of the Brooklyn station at dawn. Don't tell the captain I go up there.
  - “If you weren't Guard, what would you be?” → **Brett:** A baker. Elves make excellent bread. It's the patience.
- [bs6]
  - “Do you ever wish you were Mated?” → **Brett:** Some days. Then I remember I'd have to share my fries.
  - “Is it lonely, living that long?” → **Brett:** Less lonely lately. That's all I'm saying.
- [bs7]
  - “Rate my driving. Honestly.” → **Brett:** Honestly? I've written my will twice since Tuesday.
  - “I think I'm a great partner.” → **Brett:** You are. Don't let it go to your head. It's already quite big.
- [bs8]
  - “Goodnight, Bravetongue.” → **Brett:** Goodnight, Ewing. Lock your door. Text me when you have.
  - “Sweet dreams. About paperwork.” → **Brett:** Stop. You know me too well. It's unsettling.

#### Naird
- [ns1]
  - “What are you wearing?” → **Naird:** Silk. Always silk. You're welcome for the mental image.
  - “Are you working tonight?” → **Naird:** I'm always working, darling. Some nights I just enjoy it more.
- [ns2]
  - “Tell me a secret.” → **Naird:** I've never told anyone my real birthday. Guess and I'll tell you if you're warm.
  - “How did you get into the Crude trade?” → **Naird:** A witch with no Mate and too many bills. It's not a sad story. I made it a glamorous one.
- [ns3]
  - “Is the bouncer still mad at me?” → **Naird:** He's mad at everyone. You're just his favourite person to be mad at.
  - “Save me a seat at the bar.” → **Naird:** Darling, I'd save you the whole bar.
- [ns4]
  - “Do witches believe in soulmates?” → **Naird:** We believe in choices. Soulmates are what elves call it when they're scared to make one.
  - “What do you do when you can't sleep?” → **Naird:** Brew. Count the stars over the Bronx. Text guards I shouldn't.
- [ns5]
  - “Why do they call you the Eye?” → **Naird:** Because I see everything. Including you, checking your phone for my texts.
  - “You're trouble, you know that?” → **Naird:** The best kind. Ask anyone. Actually, don't.
- [ns6]
  - “What's your favourite flavour of Crude?” → **Naird:** Plum and smoke. You know that. You've had it.
  - “Do you ever drink your own Crude?” → **Naird:** Never. A good dealer never samples. A bad one sometimes misses you anyway.
- [ns7]
  - “I had a weird dream about you.” → **Naird:** Only weird? I must be slipping.
  - “Do you think about the war?” → **Naird:** Every witch does. We just make it look like we don't.
- [ns8]
  - “Goodnight, Naird.” → **Naird:** Goodnight, Guard. Dream of something you'd never admit to.
  - “Don't do anything illegal tonight.” → **Naird:** Define illegal. No, don't. Goodnight.

#### Callum
- [cs1]
  - “What are you reading?” → **Callum:** A 1916 diary from a woman in Harlem. She fell in love before the Threading. It's devastating.
  - “Recommend me a book.” → **Callum:** The Lost Letters of Lower Manhattan. Bring it back with notes in the margins.
- [cs2]
  - “How was class?” → **Callum:** Twelve students. Three awake. One asked if I'm a spy. I said no. Too quickly.
  - “Do your students like you?” → **Callum:** They like the grades. I'm a fairly generous marker. Don't spread it.
- [cs3]
  - “Why Blackhood?” → **Callum:** Because everyone calls him a villain and nobody asks why he started.
  - “Do you ever stop working?” → **Callum:** I'm told this counts as stopping. Texting you. I think it does.
- [cs4]
  - “Do you believe in fate?” → **Callum:** I believe in footnotes. Fate is just history nobody's checked yet.
  - “What's your favourite place in the city?” → **Callum:** The reading room at Butler at closing time. The lights hum. It feels like the past is listening.
- [cs5]
  - “Coffee tomorrow?” → **Callum:** Terrible espresso on 116th. Ten o'clock. I'll save the window seat.
  - “I can't stop thinking about your lecture.” → **Callum:** That's the nicest thing anyone's said about a lecture. Which part?
- [cs6]
  - “Do you ever feel like you've lived before?” → **Callum:** Constantly. It's an occupational hazard for historians. Why do you ask?
  - “What did you want to be as a kid?” → **Callum:** An explorer. Now I explore archives. The dust is similar.
- [cs7]
  - “Is the Collective Memory fair?” → **Callum:** Nothing that decides who gets to love is fair. Don't quote me in front of the Mayor.
  - “Tell me something about the war.” → **Callum:** The Entente was signed in a garden. Cherry trees. Nobody remembers why there.
- [cs8]
  - “Goodnight, Professor.” → **Callum:** Goodnight, Nia. Try to dream about somewhere good.
  - “Stop grading and go to sleep.” → **Callum:** Two more essays. Then sleep. Probably. Goodnight.

## The Underworld speakeasy

- Back again, sweetheart? The good stuff's behind the bar.
- One Crude. One memory. House rules.
- You drink, you remember. Whose face you see is up to the fates.
- First one's on the house. After that, it's credits.

## Memory shards

### Brett

- **First Day Partners** (common) [sb01]
  - He offered his hand like it was a dare. "Bravetongue. I'm told you're trouble." / "You were told right." / He grinned like he'd been waiting years to hear it.
- **The Rooftop Stakeout** (common) [sb02]
  - Six hours on a Queens rooftop. He shared his scarf without asking. / At 3 AM he whispered, "If we were allowed, I'd ask you to dinner." / We weren't allowed.
- **Cold Coffee, Version One** (common) [sb03]
  - The first cold coffee. Before it was a joke. / "I waited outside for an hour." "Why?" "I wanted to be the first thing you saw."
- **Elf Ears, Explained** (common) [sb04]
  - "They're not sensitive." I touched one. He went pink to the collar. / "Okay. They're a little sensitive."
- **Sparring Match** (common) [sb05]
  - He let me win. I made him fight again until he didn't. / Then he lay on the mat laughing, and said my name like it was a secret.
- **The Lantern Festival** (common) [sb06]
  - Paper lanterns over the Hudson. He wrote a wish and wouldn't show me. / I found it years later in his coat pocket. It said my name.
- **Code Violation** (common) [sb07]
  - "Romance violates code," he said, very close. / "So does this." / Neither of us moved away.
- **Snow on Fifth** (common) [sb08]
  - The first snow. He caught a flake on his tongue like a kid, then pretended he hadn't. / "Guards don't do that." "You just did."
- **Photo: Asleep on Duty** (rare) [sb09]
  - A photo I took and swore I'd delete. Brett, asleep at his desk, my jacket over his shoulders. / I never deleted it.
- **Voice: Voicemail, 2:14 AM** (rare) [sb10]
  - A voicemail I don't remember receiving.
  - Voice: Hey. It's me. You're asleep, obviously. I just... I wanted to hear your voice say hello on the message. That's all. Okay. Goodnight, Nia. Lock your door.
- **Voice: The Promise** (rare) [sb11]
  - His voice, very close, in the dark of a stakeout car.
  - Voice: If they ever make us forget, I'll find you anyway. I don't care what the code says. I'll find you. That's a promise.
- **Central Park, Before** (Super Rare) [sb12]
  - The day in Central Park the city made me forget.

### Naird

- **The First Deal** (common) [sn01]
  - "First one's free," he said. "After that, it's your soul." / He was joking. I think.
- **Fire Escape** (common) [sn02]
  - We sat on his fire escape until the sun came up. / He named every star wrong on purpose until I laughed.
- **The Motorcycle** (common) [sn03]
  - "Hold on." "To what?" "Me, sweetheart. Obviously." / The Bronx went by in streaks of neon.
- **Witch Fire** (common) [sn04]
  - He lit a candle with two fingers, showing off. / Then he burned himself and swore so creatively I nearly fell off the bar stool.
- **The Jacket** (common) [sn05]
  - "You're cold." "I'm fine." His jacket was already around me. / It smelled like smoke and something sweet I still can't name.
- **Last Call** (common) [sn06]
  - He wiped the bar down slowly so I'd have a reason to stay. / "We're closed." "Then why are you still pouring?"
- **The Scar** (common) [sn07]
  - He let me trace the scar on his collarbone. / "A gangster gave me that when I was seven." A pause. "I gave him worse at twenty."
- **Rooftop Garden** (common) [sn08]
  - He grew herbs on his roof for elixirs. And roses, for no reason he'd admit. / "For the Crude." "Roses aren't in Crude." "Don't tell anyone."
- **Voice: Don't Come Back** (rare) [sn09]
  - A voice note he sent, and then tried to unsend.
  - Voice: Don't come back here, Nia. I mean it. People who know what I know end up forgotten, and I... I'd rather be forgotten than watch it happen to you.
- **Photo: Polaroid at the Bar** (rare) [sn10]
  - A polaroid tucked behind the register. Me, laughing. Him, looking at me instead of the camera.
- **Photo: The Bronx at 4 AM** (rare) [sn11]
  - He sent me the photo with no caption. The street outside my old apartment. His bike, parked, waiting.
- **Bronx Alley, Before** (Super Rare) [sn12]
  - The alley where he first said my name like it mattered.

### Callum

- **The Library Stacks** (common) [sc01]
  - He was reading in my favourite corner. I told him so. / "Then I'll come back tomorrow," he said, "to annoy you properly."
- **Cherry Blossom, First** (common) [sc02]
  - He caught a petal before it hit my hair. / "Make a wish." "That's eyelashes." "I won't tell the petals."
- **Margins** (common) [sc03]
  - He wrote in the margins of my books. Little arguments with the authors. / On the last page of one: "You're right. I'm wrong. Don't tell her."
- **The Protest** (common) [sc04]
  - He held my hand through the crowd at Washington Square. / "What are we marching for?" "Each other," he said. I thought it was a line.
- **Morningside Dawn** (common) [sc05]
  - Coffee on his windowsill at 6 AM. He didn't speak until the sun was fully up. / Then: "I dreamed about you before I met you."
- **Glasses Off** (common) [sc06]
  - He takes his glasses off when he's about to say something true. / He took them off a lot around me.
- **The Train to Kyoto** (common) [sc07]
  - He fell asleep on my shoulder somewhere past Nagoya. / I didn't move for two hours. My arm never forgave me.
- **Ink Stains** (common) [sc08]
  - He always had ink on his hands. I'd find it on my wrists after. / Like he'd been writing me down so he wouldn't forget.
- **Photo: Kyoto Temple Steps** (rare) [sc09]
  - The photo he took of me, then turned the camera around. Us. Petals in the frame.
- **Voice: Lecture Notes** (rare) [sc10]
  - A recording on his phone, labelled only with my initial.
  - Voice: Note to self. She asked if I think he's right. I said ask me in my office. Really, I wanted to say: I don't know anything anymore, except that I want you to keep asking.
- **Voice: Wake Up** (rare) [sc11]
  - Morning. His voice, half asleep, the sheets rustling.
  - Voice: Wake up. No, don't. Stay. Five more minutes. I had the strangest dream that I'd forgotten you. Stay where I can see you.
- **Kyoto, Before** (Super Rare) [sc12]
  - The garden in Kyoto. His hands over my eyes. The kiss the city made me forget.

## Design & Dress names

- **Room Wall:** Moonlit Limewash · Gilded Rococo · Witchwood
- **Room Floor:** Herringbone Oak · Black Marble · Moss & Stone
- **Room Sofa:** Cognac Chesterfield · Violet Velvet · Cloud Bouclé
- **Brett Top:** Cream Cable Knit · Rust Henley · Silver Silk Shirt
- **Brett Trousers:** Charcoal Wool · Selvedge Denim · Forest Cords
- **Brett Jacket:** Guard Greatcoat · Tan Suede Bomber · Midnight Velvet
- **Naird Top:** Black Mesh Tank · Violet Silk · Gold Chain Knit
- **Naird Trousers:** Black Leather · Pleated Charcoal · Distressed Denim
- **Naird Jacket:** Cropped Leather · Plum Velvet · Embroidered Bomber
- **Callum Top:** White Linen · Navy Turtleneck · Fisherman Knit
- **Callum Trousers:** Stone Chinos · Brown Cords · Black Tailored
- **Callum Jacket:** Tweed Blazer · Camel Overcoat · Black Denim

## The Memory says (help hints)

### By step
- **lockscreen:** Your phone. Tap anywhere to unlock it.
- **msg:** Tap to read the next message.
- **line:** Tap anywhere to keep going.
- **choice:** Your answer matters. Some answers bring him closer. Nobody tells you which.
- **deduction:** Use what you found. A wrong guess costs nothing but time.
- **evidence:** Open every clue. Each one goes into your case notes.
- **exhibit:** Show him the evidence, then tap to see how he reacts.
- **imagePick:** Pick the one that feels like home.
- **notif:** A message just came in. Tap to read it.
- **end:** The case is closed for now. Tap to see what you earned.
- **present:** Pick what to show him next. You'll get to show him everything, in the order you choose.
- **zoom:** Your new place. Tap to step inside.
- **design:** Make the safe house yours: a wall, then a floor, then a sofa. Everything is free while you move in.

### By screen
- **hub:** Your cases. Tap the glowing mission to play. The clock at the top is how long until the city forgets everything.
- **wall:** Every shard is a version of your past with one of them. Pull with soul. Rare and Super Rare shards make his feelings grow faster.
- **store:** Credits are Memory Guard pay. Convert them to soul to pull memories, or spend them dressing the guys in your safe house.
- **safehouse:** Your apartment. Design it one piece at a time: the first change is free. Or invite one of them over and pick what he wears.
- **speakeasy:** Crude is a witch's elixir that makes you feel what the Mated feel. Here, one glass also shakes loose a memory of whoever you choose.
- **endcard:** Act One is over. Leave your number and you'll hear the moment Act Two lands.
- **phone:** Your phone. Messages from the guys, your case notes, and every clue you've found.
- **phone.messages:** Texts from the guys. Reply when one of them messages, or text him first any time. It's just talk: it won't change the case.
- **phone.notes:** Every clue you've found, in one place. Switch to Mine to write private notes. Only you can see them.
- **phone.snap:** Snap! posts you've looked into. People share more than they mean to.
- **phone.podcasts:** Episodes you've listened to for your cases.
- **phone.radio:** Police scanner chatter. Sometimes the Guard hears things first.
- **phone.photos:** Evidence photos from your cases.
- **safehouse.design:** Pick a slot, then tap a swatch to preview it. Walls first, then floor, then sofa. Your first change is on the house.
- **safehouse.dress:** Dress him piece by piece: top, then trousers, then jacket. Anything you buy is his to keep.
