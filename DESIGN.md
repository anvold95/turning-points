# Design: why it isn't immersive yet, and the plan

## Honest diagnosis

1. **The world is scenery, not a place.** Walking only gets you from one conversation to the next. You can't touch anything, nothing reacts to you, and nothing changes when you leave.
2. **The figures stand still.** The Meshy figures are unrigged: no walk cycle, no idle breathing, no gestures. Nothing breaks immersion faster than a statue that talks.
3. **The worlds are empty.** The crowds were removed because the kitbashed people looked bad. Athens without a crowd doesn't feel like Athens.
4. **There are no stakes.** You can't really lose, so nothing makes you nervous and nothing pulls you forward.
5. **The loop is the same in every era.** Read, choose an answer, find a contradiction. It is clever the first time and predictable by the fourth era.
6. **Ideas are words, not tools.** The cards you collect barely change what you can *do*.
7. **There is almost no sound or music.** Sound carries half of immersion.

## Direction: ideas as powers, eras as living places with a problem

**One spine story.** Each era has a problem that is going wrong *right now*, with a visible clock:
- Socrates' trial runs out of time.
- The plague spreads through the Roman camp.
- A mob in Paris is about to storm the printing press.

You solve it by *using* ideas on the world and on people. How it ends depends on what you did, and later eras remember it.

**Ideas become verbs.** Each card is an ability with a cooldown that you aim at an NPC or a situation:
- *Socratic question* opens a hidden admission in anyone.
- *Universalise* (Kant) shows what happens if everyone does what the person is doing; the world flickers into that version.
- *Bad faith* (Sartre) breaks an excuse.
- *The four sprouts* (Mengzi) calms a hostile NPC.
- *Carrier bag* (Le Guin) gathers scattered items into a story.

Combining cards opens new solutions. That is the collecting hook.

**A crowd with opinions.** Each era has a square full of people, each carrying a visible opinion bar. Arguing well in public moves those around you. Win the assembly vote, calm the riot, sway the jury. This makes debating something you play, not a quiz.

**Feel.** In order of impact:
- Rigged and animated figures: Meshy rigging/animation needs credits, or use Mixamo-style retargeting.
- Ambient sound per era: market, wind, bells, typewriters. Add short music loops.
- Crowds of simple animated figures.
- Day/night cycle.
- A camera that leans into conversations, with lip and gesture animation.

**Session and loop.**
- Chapters of 10–15 minutes, each split into 3–4 scenes.
- The school hub grows visibly with every recruit (new buildings, students, debates).
- A daily dilemma.
- The Symposium boss scales with the cards you hold.

## Recommended order

1. Animated figures and ambient sound: the biggest gain in immersion per hour of work.
2. Ideas as abilities, prototyped in Athens: *Socratic question* and *Universalise* aimed at NPCs.
3. A crowd opinion system: the Athens trial as the first public set piece, with a clock.
4. Consequences between eras: flags that carry into later chapters.
5. Roll the same systems out to the other eras; drop the plain "talk to X" checklist goals.

## Research: what we borrow, and why

Each entry: how the game solves its core mechanic → what we take → where it lands in our game. The test for every borrowing is the same: *does it make the player want to use an idea, not just read it?*

### Disco Elysium: thoughts as abilities, skills as voices
- **How it works.** The *Thought Cabinet*: you pick up a thought in conversation, "internalise" it over in-game time, and it then permanently changes your stats and unlocks lines. The 24 skills are inner voices that interrupt dialogue unprompted (passive checks), so two players see different conversations. White checks can be retried later; red checks are one-shot.
- **We take.** (1) *Cards must be internalised before they work*: a fresh card is "half-understood" and only becomes a usable power after you have applied it once in a low-stakes situation. Learning *is* unlocking. (2) *Ideas as voices*: an equipped card whispers in conversation ("Socratic: he just used 'pious' twice in two senses") and reveals an extra choice only its owner sees. (3) *White/red checks*: everyday NPCs can be retried; the trial and set-piece moments are one-shot.
- **Why.** It turns the card collection into a lens on the world. The same NPC says different things depending on which ideas you carry. That is the strongest reason to collect.

### Griftlands: debate as a deck you build
- **How it works.** Negotiation is its own card battle. Both sides have a *core argument* with resolve; you damage theirs with your cards and build up *arguments* that persist on the table. Your deck grows and is trimmed between fights, so a run has an identity.
- **We take.** The duel becomes a light deck fight: your hand is drawn from the ideas you hold (3–4 cards per turn), the opponent's *core claim* has resolve, and some cards leave lasting effects (e.g. *Know what you don't know* is a shield that blunts their next rhetorical attack). Opponents have their own cards: *Appeal to the gods*, *Mockery*, *Appeal to tradition*.
- **Why.** Deck building gives synergy and the "one more fight" hook, and it makes each new card a *mechanical* reward. We keep it short (3–5 turns) for mobile.

### Ace Attorney: contradictions with tempo and drama
- **How it works.** In cross-examination you *press* each statement for detail, then *present* the one piece of evidence that contradicts it. Wrong presentations drain a penalty bar. The pay-off is theatre: "Objection!", a music change, a camera slam, the witness breaking down.
- **We take.** Our existing "link two contradicting cards" duel gets the press/present rhythm: *press* a statement to draw out a new admission, *present* a card or an earlier admission against it. A wrong objection costs the crowd's goodwill (penalty bar = crowd mood). Each win gets a *beat*: a word slam, a music sting, the opponent's figure staggering, the crowd reacting.
- **Why.** Our contradiction-finding is already the right puzzle; it lacks drama. Tempo and pay-off make the "aha" feel like a win, not a correct answer.

### Outer Wilds / Return of the Obra Dinn: knowledge is the progression
- **How it works.** In Outer Wilds nothing is locked by items, only by what you know; the ship's log is a rumour map that links clues. Obra Dinn asks you to deduce fates and only confirms them in batches of three, so you cannot brute-force by guessing.
- **We take.** (1) *Ideas open the world*, not keys: a door, a person, a shortcut only opens once you understand something (e.g. the guard lets you through only once you can *Universalise* his own rule back to him). (2) An *idea log* in the style of a rumour map: questions you have heard ("What is piety?") linked to whom you heard them from and what you suspect. (3) Obra Dinn's *batch confirmation* for the trial verdict and the "reconstruct the argument" puzzles: you only learn you are right once three pieces are correct.
- **Why.** The player feels clever because the game never hands out the answer, and nothing can be guessed. It also makes the philosophy itself the key, which is exactly what we want to teach.

### Pentiment / Heaven's Vault: history and consequences
- **How it works.** Pentiment has no correct answer to its murder; you accuse someone with incomplete evidence and live with it, and the game jumps years ahead to show what your choice did to the town. Time is scarce: you can't investigate everything before the deadline. Heaven's Vault has you translate an ancient language by guessing words, which are only confirmed once you have seen them in several contexts, and builds a timeline as you go.
- **We take.** (1) *Not enough time to do everything*: in each crisis the clock forces you to choose whom to talk to. (2) *A verdict with no clean right answer*, e.g. what to say at Socrates' trial, followed by an epilogue that shows the consequences. (3) *The timeline* in the school hub: each era's outcome is written into a growing scroll, and later eras quote it ("They say in Athens a young man argued that…"). (4) From Heaven's Vault: key terms (*eudaimonia*, *ren*, *Aufklärung*) are guessed from context and confirmed through use.
- **Why.** Consequences you can't undo make choices matter, and seeing them echo in later eras is what makes the whole journey a story instead of nine lessons.

### Hades / Animal Crossing: figures who remember you, a home that grows
- **How it works.** In Hades, characters comment on what happened in your last run from a huge pool of reactive lines, and failure moves the story forward instead of resetting it; you spend currency renovating the House. In Animal Crossing the town grows over real days, residents remember you, and there is always one small thing to do today.
- **We take.** (1) *Thinkers in the school hub react to what you did*: Socrates mentions how the trial went, Kant teases you about the guard. (2) *Losing a debate is not game over*: you gain a "scar" card (the argument that beat you) and can come back. (3) *The school grows visibly*: each recruit adds a building, students who walk and argue, a new debate in the courtyard. (4) *A daily dilemma*: one short, fresh question a day, answered with your cards, with a streak.
- **Why.** This is the "reason to come back" layer. Remembering and growth give attachment; the daily dilemma gives a habit.

### More games worth borrowing from
- **The Case of the Golden Idol.** Deduction by *filling in blanks in a sentence* with words you collected in the scene. Perfect for reconstructing an argument: "Euthyphro says the pious is what ___ love. But the gods ___." We use it for the *reconstruct the argument* puzzle at the end of each scene.
- **Slay the Spire.** Visible enemy intent (you see what the opponent is about to do next turn) and tight synergies. We show the opponent's next rhetorical move above their head, so each turn is a small puzzle.
- **Papers, Please.** Applying rules under time pressure, where the rules themselves have a moral cost. Good template for Königsberg (censorship office) and Jerusalem 1961 (following orders).
- **Frostpunk.** A crisis with a clock and *laws* you sign that have long-term side effects. Template for the plague in Carnuntum and the Paris mob.
- **Citizen Sleeper.** Visible clocks (segmented circles) for threats and opportunities. We use this for the trial clock and crisis clocks, because it reads instantly on a phone.
- **Hitman.** A crowded social space where you find *opportunities* by overhearing people. Fits the agora: listening to the crowd reveals arguments you can later use.

### What we deliberately do *not* take
- Long grinding or random loot: cards come from understanding, never from drops.
- Free-text parsing or complex menus: everything must work with one thumb on a phone.
- Failure that wipes progress (roguelike runs): losing gives a scar card and a second attempt, never a restart.

### How the pieces fit (the core loop)
1. **Listen** in a living place (Hitman, Disco voices) → you pick up half-understood ideas.
2. **Try** an idea on a low-stakes person → it becomes a usable power (Disco internalising).
3. **Use** ideas as powers on people and the world → doors, admissions and crowd opinion shift (Outer Wilds, Griftlands).
4. **Face the crisis** with a clock, in a public debate with drama (Ace Attorney, Citizen Sleeper, Frostpunk).
5. **Live with the consequence**, which follows you into later eras and grows your school (Pentiment, Hades, Animal Crossing).

---

## The plan we are holding to (living section — update the status column, don't drift)

The brief's order is the spine. New ideas are sorted *into* it, not built in the order they are spoken.

| # | Step from the brief | Status | What is still owed |
|---|---|---|---|
| 0 | Research note | done | — |
| 1 | Feel: animated figures, sound per era | mostly | sound has only been measured, never listened to; recorded/HF audio not tried; textures (bump/displacement) not started |
| 2 | Ideas as powers | done as duels | an idea is half-understood until used rightly once (internalised); inner voices exist only for deeds, not inside dialogue |
| 3 | Crowd with opinions + crisis with clock | done in all nine eras | only the winning path is tested end to end |
| 4 | Consequences between eras | started | verdict flags, deeds, school of thought and fame travel; later eras quote earlier verdicts in gossip, and the era's thinker remarks on your verdict, deeds, fame and past. Owed: the timeline board, alternative timelines |
| 5 | Roll out + replace "talk to X" goals | mostly | the headline goal is now listen → make the idea yours → win the crowd, with the story step as the small line; the story steps themselves are unchanged |
| 6 | Home: the school as *your* world | not started | things and people you bring home, shop / library / café that feed back into the eras, the timeline board |
| — | Scenery: big buildings in code, Meshy props | props done | no new code-built landmark buildings yet |

### Principles (what the owner's ideas have in common)
These are the rules new features are checked against. A suggestion like "buy a shirt" or "play backgammon" is an *instance*; build the principle.

1. **Every deed has a witness.** Nothing is a private menu choice. Who saw it decides what it costs or earns. (hit, bribe, gift, theft)
2. **Systems feed each other.** Money buys goodwill, goodwill moves votes, votes make fame, fame changes how people treat you, clothes change fame. A feature that touches only itself is not finished.
3. **The body is the controller.** How you move means something: slow or fast, in front or behind, a tap or two taps, standing near or far. Prefer a gesture to a button, a button to a menu.
4. **What you are shows on you.** Clothes, hat, cloak, school of thought and (later) what you carry are visible on the figure and at home, not only in a number.
5. **True to the time.** Each era has its own coin, drink, game, garment and manners. The same system wears nine costumes.
6. **You become what you do.** Repeated choices grow into a school of thought with perks and a look; no skill tree to click.
7. **The idea of the era is the lens, never the lock.** You may hit, steal and bribe. The era's idea speaks as an inner voice about it; it does not forbid.
8. **Every wrong has a road back.** Apology, a favour, a disguise, time. No state is a dead end.
9. **The world remembers and talks.** People remember what you did to them; the town repeats it; later eras hear of it.
10. **Understanding still wins.** Coins, fists and fame tilt a crisis. Only the right idea turns a mind. No shortcut may make listening pointless.
11. **One thumb, a phone, short sessions.**

### Fame and disguise (an example of 1–4 and 8 working together)
- Deeds seen by others raise **fame** (how widely you are known here) with a **standing** (well or ill spoken of). A share follows you to the next era as rumour.
- The better known you are, the farther away people notice you and turn; sneaking up on someone stops working once your face is known.
- Well spoken of: people come over, prices drop, the crowd overhears your arguments from farther away. Ill spoken of: people step back, sellers overcharge.
- **Local clothes** make you one of them (nobody calls you a stranger). A **hooded cloak** hides who you are: fame counts as zero while the hood is up — but a hooded stranger is trusted less in an argument, good deeds done hooded earn no name, and if you are caught at something with the hood up it is pulled back for good in that era.
