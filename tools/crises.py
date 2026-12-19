"""Crisis content for the eras (Athens has its own, written by hand in athens.js).
Run once: inserts `crisis:{…}` and the `echo` lines into each era file. Safe to re-run (replaces its own block)."""
import json,os,re
R=os.path.join(os.path.dirname(os.path.abspath(__file__)),'..')
def V(good,narrow,bad): return [dict(min=0.5,flag=good[0],good=1,insight=3,title=good[1],text=good[2]),dict(min=0.44,flag=narrow[0],good=0,insight=2,title=narrow[1],text=narrow[2]),dict(min=0,flag=bad[0],good=0,insight=1,title=bad[1],text=bad[2])]
def cl(t,weak,you,win): return dict(t=t,weak=weak,you=you,win=win)
C={}
C['liang']=dict(title="The king’s council",noun="courtiers",total=60,clock=8,cause="for opening the granaries",against="for war",
 roles=["A minister","A granary clerk","An old general","A court lady","A village elder","A scribe","A tax collector","A young officer","A merchant","A diviner"],
 intro="New: the council meets at dusk. Famine or war? Walk up to the courtiers and use an idea on what they say.",
 use=dict(sprouts=dict(fits="against “people are selfish by nature”",ask="If you saw a child about to fall into a well, would you feel nothing?"),
          profit=dict(fits="against “what do we gain?”",ask="If everyone here asks only what profits him, what becomes of the state?"),
          names=dict(fits="against a pretty name for an ugly thing",ask="What would you call it if it happened to you?")),
 claims=[
  cl("People only help when there is something in it for them. That’s nature.","sprouts","A child is crawling toward a well. Before you think of any reward, your heart jumps. Whose profit was that?","…It jumps. Before I think. I can’t deny it."),
  cl("Opening the granaries gains the king nothing. Grain is power.","profit","If the king asks only what profits him, his ministers ask what profits their families and the farmers what profits them. Who is left to defend Liang?","A state where everyone grabs. I have seen where that ends."),
  cl("It isn’t a famine. The court calls it ‘a lean season’.","names","People are eating bark and selling their children. If that isn’t called famine, what would be?","Famine, then. And a famine needs an answer, not a nicer name."),
  cl("Those villagers are rough people. They don’t feel things as we do.","sprouts","Their mothers would run to the same well for the same child. The sprout is in everyone. Only the tending differs.","The same alarm, the same running feet. I spoke carelessly."),
  cl("War with Qi would bring us land. Land is profit.","profit","And when your neighbours reason the same way about your land? Lead with profit and you teach everyone to raid you.","Then we would be teaching Qin our own lesson. I withdraw it."),
  cl("We aren’t taking their sons. We are ‘inviting them to serve’.","names","If they may not refuse, is it an invitation? Call it what it is, and then see if you can defend it.","Conscription. Said plainly, it is harder to vote for."),
  cl("The dead by the roadside? I didn’t kill them. The harvest did.","names","Is there a difference between killing a man with a blade and killing him with a policy? Master Meng asked the king that.","…The king said there was none. I remember his face."),
  cl("A ruler who shows pity looks weak. Nobody follows weakness.","sprouts","They tell of a king who spared an ox because he couldn’t bear its trembling. That same feeling, stretched as far as his people, is how one rules.","Everyone knows that story. Perhaps pity is where authority begins."),
  cl("Feed them this year and they’ll expect it every year. Where’s the gain?","profit","The gain is a people who would stand by you instead of fleeing east. But ask ‘what’s my gain’ first and you will never have it.","Loyalty can’t be bought, only grown. Very well.")],
 ally="I’m for the granaries already. Go and talk to the others.",call="The bell sounds. The courtiers take their places before the king.",count="One by one they speak, and the scribe marks the tally…",early="Call the council now?",callBtn="Call the council",
 verdicts=V(("relief","The granaries open","{a} to {b}. Carts roll east before dawn. Mengzi watches them go: “You didn’t argue for kindness. You showed them they already had it.”"),
            ("half","Half measures","{a} to {b}. War wins, but only just, and the king sends one granary’s worth east to quiet the doubters. A few courtiers won’t meet his eye."),
            ("war","The drums of war","{a} to {b}. The levy lists go out at dawn. Still, some who voted for war walk home slower than they came.")),
 history="Mengzi left Liang without persuading King Hui, whose state kept losing wars. His book outlived every kingdom of his day.")
C['rome']=dict(title="A camp at the edge of panic",noun="soldiers",total=480,clock=8,cause="holding the line",against="ready to break",
 roles=["A legionary","A standard-bearer","A camp cook","A centurion","A stretcher-bearer","A sentry","A mule driver","A young recruit","An engineer","A veteran"],
 intro="New: the plague has the cohort close to breaking. Walk up to the soldiers and use an idea on what they say.",
 use=dict(control=dict(fits="against rage at what no one can change",ask="Is that up to you, or not?"),
          judgement=dict(fits="against “this is unbearable”",ask="Is it the thing that hurts, or your verdict on it?"),
          obstacle=dict(fits="against “so nothing can be done”",ask="What could this setback be used for?")),
 claims=[
  cl("The plague takes who it takes. I can’t sleep for counting the dead.","control","Who the fever takes isn’t up to you. Whether the water is boiled and the sick are fed is. Which pile are you counting?","The water. The watch. Those I can do. I’ll count those instead."),
  cl("Carrying corpses is a disgrace for a soldier. It’s unbearable.","judgement","The carrying is weight on your shoulder. ‘Disgrace’ is a verdict you added. What if it is the last service to a comrade?","A last service. Put like that, I can lift it."),
  cl("With half the cohort sick we can’t hold the wall. So why try?","obstacle","Half a cohort can’t hold it the old way. So the sickness forces a new way: shorter watches, signal fires, the walking wounded as lookouts.","Use what we have left. The obstacle draws the plan."),
  cl("The gods sent this. I’m furious with them.","control","Whether the gods sent it is not yours to settle. What you do in this hour is.","…Then I’ll stop arguing with the sky and go and relieve the gate."),
  cl("The Germans are laughing at us across the river. I can’t stand it.","judgement","Their laughter is noise across water. The sting is your opinion that it matters. Take the opinion back.","Noise across water. Ha. Let them laugh at a wall that still stands."),
  cl("The surgeon is dead. Now nobody can treat the wounded.","obstacle","Galen needs hands. Every man who learns to bind a wound this week is a surgeon’s mate for life.","So the loss makes us learn. I’ll go to the tent."),
  cl("My brother died at Aquileia and I wasn’t there. I should have been.","control","The past is the clearest case of what isn’t up to you. What is: how you carry his name from here.","From here. Yes. He would want the wall held."),
  cl("This posting is a punishment. Mud, fever, barbarians.","judgement","Mud is mud. ‘Punishment’ is what you call it. The emperor sleeps in the same mud and calls it his post.","He does sleep here. All right. A post, then."),
  cl("The supply boats are stuck in the ice. We’re finished.","obstacle","Ice that stops boats will carry sledges. What stands in the way becomes the way.","Sledges over the ice! Fetch the carpenters.")],
 ally="I’m staying at my post. Talk to the ones who are wavering.",call="The night horn sounds. The cohort musters by torchlight, and every man must decide where he stands.",count="The centurions walk the ranks and count who answers…",early="Sound the muster now?",callBtn="Sound the muster",
 verdicts=V(("held","The camp holds","{a} answer the muster, {b} do not. The wall is manned through the night. Marcus writes one line in his notebook and shows it to you: “What we do now echoes.”"),
            ("sullen","A sullen quiet","{a} answer, {b} do not. Too few for comfort, enough to hold till morning. The ones you spoke to stand a little straighter than the rest."),
            ("broke","The Second Cohort breaks","{a} answer, {b} do not. Men slip away toward the river in the dark. But a handful who meant to run are still at the wall at dawn.")),
 history="The Antonine Plague killed perhaps a tenth of the empire. Marcus Aurelius spent most of his remaining years on the Danube, writing the notes we call the Meditations.")
C['cordoba']=dict(title="The books in the square",noun="townspeople",total=300,clock=8,cause="for the library",against="for the fire",
 roles=["A cloth merchant","A water seller","A student","A bookbinder","A preacher’s nephew","A perfumer","A copyist","A mule driver","A midwife","A tanner"],
 intro="New: a crowd is gathering to burn the philosophers’ books. Walk up to people and use an idea on what they say.",
 use=dict(truth=dict(fits="against “reason is the enemy of faith”",ask="If both are true, how could they contradict each other?"),
          interpret=dict(fits="against a reading that is too literal",ask="Is that how it was meant?"),
          proof=dict(fits="against rumour and moving speeches",ask="Is that a proof, or only a persuasion?")),
 claims=[
  cl("Philosophy leads away from God. Faith and reasoning are enemies.","truth","The Book itself tells us to reflect on the heavens and the earth. If revelation is true and a proof is true, can truth fight truth?","Truth does not quarrel with itself. Then the fault is in our reading, not in thinking."),
  cl("Scripture says God’s hand is over their hands. So God has a hand, and the philosophers deny it.","interpret","Do you believe God has fingers and a wrist? You already read that verse as an image of power. The scholars only do it with care.","…No, not fingers. So I interpret too. I just hadn’t noticed."),
  cl("Everyone says the qadi teaches that the world has no creator.","proof","‘Everyone says’ is a rumour. Have you read one page of him? A claim needs premises you can check.","I have only heard it at the baths. That is not knowledge."),
  cl("Aristotle was a pagan. Nothing true can come from a pagan.","truth","We use the pagans’ geometry to find the direction of prayer. The qadi says: when the sacrifice is lawful, who asks whose knife it was?","The knife doesn’t spoil the sacrifice. True is true."),
  cl("‘He sits upon the throne.’ It says sits. Who are they to say otherwise?","interpret","We say a king ‘sits on the throne’ when he rules. Language speaks in pictures so that everyone can follow.","As we say a man ‘holds’ a city. Yes. I see."),
  cl("The preacher wept as he spoke against them. A man who weeps must be right.","proof","Tears persuade. They don’t demonstrate. What was his argument, once the weeping stopped?","I can’t recall one. Only the tears."),
  cl("If a proof ever disagrees with a verse, the proof must be burned.","truth","Or the verse has been misread, or the proof has a flaw. Burn either one and you will never find out which.","So we should look harder, not burn faster."),
  cl("Medicine comes from those same Greek books. I say all of it is suspect.","proof","The physician who set your son’s arm learned from them. That is evidence you can test with your own eyes.","His arm is straight. I can’t argue with the arm."),
  cl("The seven heavens are stacked exactly as told, like the layers of an onion.","interpret","Perhaps. But where a sound proof and a literal reading clash, those who know look for the deeper meaning, and don’t trouble others with it.","Let the scholars dig, then, and leave me my onion. Fair enough.")],
 ally="I’d never burn a book. Go and talk to the others.",call="The call to the square goes out. Someone has brought a torch, and someone else a cart of books.",count="The crowd divides, one side of the square or the other…",early="Let the square decide now?",callBtn="Go to the square",
 verdicts=V(("saved","The library stands","{a} to {b}. The torch is put out in the fountain. Ibn Rushd touches the cart: “You did not defend me. You defended their right to understand.”"),
            ("hidden","The books are hidden","{a} to {b}. Too close to call, so the cart is wheeled away ‘for inspection’. By morning the best volumes are behind a false wall in the copyists’ street."),
            ("burned","Smoke over the square","{a} to {b}. The cart burns. But a student you spoke to has three books under his cloak, and he is walking north.")),
 history="In 1195 Ibn Rushd was banished and his philosophical books were burned in Córdoba. His commentaries survived in Hebrew and Latin, and taught Europe to read Aristotle.")
C['konigsberg']=dict(title="The reading society",noun="citizens",total=200,clock=8,cause="for free print",against="for the ban",
 roles=["A merchant","A pastor’s wife","A customs clerk","A bookseller","A garrison officer","A schoolmaster","A brewer","A councillor","A seamstress","A student"],
 intro="New: tonight the town votes on banning the monthly journal. Walk up to people and use an idea on what they say.",
 use=dict(sapere=dict(fits="against “let someone else think for me”",ask="Who is doing your thinking for you?"),
          universal=dict(fits="against making an exception of yourself",ask="What if everyone did that?"),
          publicreason=dict(fits="against “criticism is disobedience”",ask="Can’t a man obey at his post and still argue in print?")),
 claims=[
  cl("I have a pastor for my conscience and a doctor for my diet. Why should I trouble to think?","sapere","It is comfortable to be a minor. But who checks the pastor and the doctor, if nobody dares to use his own understanding?","Comfortable, yes. And a little shameful, now you say it aloud."),
  cl("I’ll sign the ban, and go on reading the journal in secret.","universal","Suppose everyone signed bans they meant to break. What would a signature be worth? What would a law be?","Worth nothing. I can’t will that. Then I can’t sign."),
  cl("An officer who criticises the army is a mutineer.","publicreason","On parade he must obey. But as a writer before the reading public he may point out the army’s faults. How else would they ever be mended?","Obey at the post, argue in print. That is no mutiny."),
  cl("Ordinary people can’t handle ideas. Keep them in the walking-cart, like children.","sapere","They can’t walk because they have never been let out of the cart. A few falls, and they learn.","My own boy learned to walk by falling. Hm."),
  cl("A small lie to the censor does no harm, if the cause is good.","universal","If everyone lied to officials for causes they found good, would anyone believe a declaration again?","Then honesty itself would be finished. No."),
  cl("A pastor who doubts the catechism in a journal should lose his pulpit.","publicreason","In the pulpit he teaches what his church requires. As a scholar, in print, he must be free to doubt it. Otherwise every creed is frozen for ever.","And no generation may bind the next. I hadn’t thought so far."),
  cl("The king thinks for Prussia. That’s what kings are for.","sapere","Even Frederick says: argue as much as you like, about whatever you like, only obey. He doesn’t ask you to stop thinking.","If the king permits it, my laziness has no excuse."),
  cl("Let them ban it. Rules are for other people; I pay less duty than I owe as it is.","universal","You rely on everyone else paying. Could you will a town where all did as you do?","There would be no town. You have caught me."),
  cl("If taxpayers may complain about taxes in print, nobody will pay.","publicreason","He must pay when it falls due. But he may publish his view that the tax is unjust. Paying and arguing are different acts.","Pay, then argue. Orderly enough even for a Prussian.")],
 ally="I’m a subscriber. Go and talk to the others.",call="The clock on the castle tower strikes. The society files into the hall, and the ballot box goes round.",count="The slips are unfolded and read aloud…",early="Hold the vote now?",callBtn="Hold the vote",
 verdicts=V(("free","The presses stay free","{a} to {b}. The journal lives. Kant, exactly on time, lifts his hat to you: “You did not tell them what to think. You dared them to.”"),
            ("compromise","A cautious compromise","{a} to {b}. The ban carries, but so narrowly that the council adds: ‘religious questions only’. The bookseller is already planning a supplement on everything else."),
            ("banned","The ban is signed","{a} to {b}. The journal is forbidden. Three people you spoke to cancel nothing, and pass their copies along by hand.")),
 history="Kant published ‘What is Enlightenment?’ in 1784. Ten years later a royal order forbade him to write on religion. He obeyed until the king died, then published again.")
C['paris1791']=dict(title="The mob at the print shop",noun="people in the street",total=200,clock=8,cause="for the printer",against="for the torch",
 roles=["A fishwife","A water-carrier","A locksmith","A journeyman baker","A laundress","A National Guardsman","A wig-maker","A cobbler","A market porter","A flower seller"],
 intro="New: a crowd is coming for the shop that prints Olympe’s posters. Walk up to people and use an idea on what they say.",
 use=dict(consent=dict(fits="against power that nobody agreed to",ask="Who agreed to this?"),
          everyone=dict(fits="against an ‘all’ that leaves people out",ask="Who is missing from that ‘everyone’?")),
 claims=[
  cl("The Declaration says all men are born free. It’s finished. Nothing to add.","everyone","‘All men.’ Who wrote it, and who wasn’t in the room? Half the nation is missing from that sentence.","My own wife isn’t in it. I never counted."),
  cl("A husband decides for his household. That’s the natural order.","consent","Did she agree to be ruled? You threw out a king for governing without your consent.","…We said exactly that about Louis. It cuts both ways."),
  cl("Women don’t pay with their blood, so they get no voice.","everyone","The women who marched to Versailles brought the king back to Paris. And the scaffold makes no exception for them.","They did march. And the blade doesn’t ask. Then the tribune shouldn’t either."),
  cl("The Assembly has decided. Posters against it are treason.","consent","The Assembly rules by the will of the people. How can the people give that will, or withhold it, if they may not print?","A will that can’t speak isn’t a will. Leave the press alone."),
  cl("Liberty is for the French. The slaves of Saint-Domingue are another matter.","everyone","‘Men are born free’, except the ones who make your sugar? Either the word means all, or it means nothing.","Sugar and principles. It sticks in the throat now."),
  cl("Only men with property should vote. They have a stake.","consent","The laws bind the poor as tightly as the rich. Who asked them?","Bound but not asked. That is what we called tyranny in ’89."),
  cl("She’s a butcher’s daughter from Montauban. Who is she to rewrite the Rights of Man?","everyone","Who were the deputies before ’89? If ‘everyone’ may speak, that includes her.","A butcher’s daughter and a lawyer’s son. The same nation, I suppose."),
  cl("The people want that shop smashed. The people’s will is law.","consent","Which people? The forty in this street? Did the printer agree, or his neighbours? A mob is not a contract.","Forty men aren’t France. Put the torch down.")],
 ally="I read her posters aloud to the others. Go and talk to the angry ones.",call="Drums in the next street. The crowd turns the corner with torches, and stops in front of the shop.",count="The street decides: those who stand before the door, and those who push…",early="Face the crowd now?",callBtn="Face the crowd",
 verdicts=V(("printed","The press runs tonight","{a} to {b}. The crowd melts into the wine shops. Inside, Olympe is already setting type: “You asked them who ‘everyone’ is. Keep asking.”"),
            ("windows","Broken windows, saved type","{a} to {b}. Stones go through the glass, but enough people stand in the doorway that the press is not touched. It will print again by Thursday."),
            ("burned","The shop burns","{a} to {b}. The posters go up in smoke. A laundress you spoke to has one folded in her apron, and she can read.")),
 history="Olympe de Gouges published her Declaration of the Rights of Woman in September 1791. She was guillotined in November 1793. French women first voted in 1945.")
C['paris1943']=dict(title="Before the patrol",noun="people in the café",total=40,clock=8,cause="who will keep silent",against="who will talk",
 roles=["A waiter","A seamstress","A concierge","A clerk","A student","A railway man","A shopkeeper","A nurse","A typist","A pensioner"],
 intro="New: someone is hidden in the cellar, and the patrol comes at curfew. Walk up to people and use an idea on what they say.",
 use=dict(essence=dict(fits="against “that’s just what I am”",ask="Were you born that, or do you choose it each day?"),
          badfaith=dict(fits="against “I have no choice”",ask="Is that true, or is it only easier to say?")),
 claims=[
  cl("I’m a waiter. Waiters serve and keep out of things. That’s all I am.","essence","No one is a waiter the way a table is a table. You play one, and you could stop playing at any moment.","…I do play it. Rather well. Tonight I’ll play a man who saw nothing."),
  cl("If they ask me, I’ll have to tell them. I have no choice.","badfaith","You could say nothing. It would cost you, yes. But ‘no choice’ is what we say when we don’t want to pay.","It’s the price I’m afraid of, not the impossibility. Said honestly, then: I can refuse."),
  cl("People are cowards by nature. I’m no different.","essence","No nature decides it. A coward is someone who has acted like one, so far. Tonight isn’t written yet.","So far. I like those two words."),
  cl("It’s the times. In times like these nobody can be blamed.","badfaith","The times didn’t walk into this café. You did. The occupation makes choosing harder. It doesn’t do the choosing.","No. The times won’t be answering the officer. I will."),
  cl("Everyone informs. If I don’t, somebody else will.","badfaith","Then let it be somebody else. Hiding inside ‘everyone’ is still a decision, and it has your name on it.","My name, not everyone’s. I’ll keep my mouth shut."),
  cl("I’m a mother. A mother thinks of her own children and nobody else’s.","essence","‘Mother’ doesn’t come with instructions. You decide what a mother is by what you do in front of them.","What will they remember I did. Yes."),
  cl("I was made timid. God or my father, someone made me so.","essence","We aren’t made like paper knives, for a purpose. You exist first. What you are comes after, from what you do.","Then timid is a habit, not a design."),
  cl("I only follow the regulations. The law is the law.","badfaith","You choose to obey this one. You know which regulations you quietly ignore every week at the butcher’s.","The black-market butter. True. So I do pick and choose.")],
 ally="I saw nothing and I’ll say nothing. Talk to the others.",call="Boots on the pavement. The door opens, and an officer looks slowly round the room.",count="He asks his question. One by one, they answer or look into their cups…",early="Let the patrol come now?",callBtn="Wait for the patrol",
 verdicts=V(("silence","The café keeps its silence","{a} say nothing; {b} would have talked, and don’t dare alone. The patrol leaves. Simone closes her notebook: “Nobody here was a hero. They chose, that’s all. That’s everything.”"),
            ("pause","A long, dangerous pause","{a} keep silent, {b} waver. Someone starts to speak, and a neighbour knocks over a glass. In the confusion the officer shrugs and goes."),
            ("talked","Someone talks","{a} keep silent, {b} do not. The cellar is searched. But a railway man you spoke to slipped out first, and the cellar is already empty.")),
 history="Sartre and Beauvoir wrote through the occupation at the Café de Flore. Camus edited the underground paper Combat. France spent decades afterwards arguing about who had chosen what.")
C['jerusalem']=dict(title="What the gallery takes home",noun="people in the gallery",total=120,clock=8,cause="who hear the warning",against="who see only a monster",
 roles=["A reporter","A survivor’s son","A law student","A court clerk","A schoolteacher","A radio technician","A visitor from Tel Aviv","A translator","A policewoman","A kibbutz member"],
 intro="New: the session ends soon, and everyone here will tell the story at home. Walk up to people and use an idea on what they say.",
 use=dict(thinking=dict(fits="against “only a monster could do it”",ask="Did he ever stop and ask himself what he was doing?"),
          obedience=dict(fits="against “he only obeyed”",ask="When an adult obeys, isn’t he lending his support?")),
 claims=[
  cl("A man who did this must be a demon. Nothing like us.","thinking","Listen to him: clichés, office language, promotions. He never held the silent conversation with himself. That absence is more ordinary than any demon.","Ordinary. That is worse. That means it can come back."),
  cl("He was a small cog. Cogs aren’t responsible.","obedience","A machine has cogs. A state has people, and each one who goes along keeps it running. In politics, obedience is support.","Then every cog is someone who could have stepped out."),
  cl("He says he followed Kant: duty is duty.","thinking","Kant asks you to judge for yourself what could be a law for everyone. He put the Führer’s judgement in place of his own. That is the opposite.","So he quotes a thinker to excuse not thinking."),
  cl("Orders were orders. Any soldier knows that.","obedience","Children obey. When adults ‘obey’, they are choosing to support. And some did refuse.","Some refused. Then the others chose."),
  cl("It is enough to hang him. Then it’s over.","thinking","If we never ask how an ordinary man arrived there, we learn nothing that protects us. The rope ends him, not the question.","The question stays. All right. I’ll take the question home."),
  cl("I would never have done it. I’m a decent person.","thinking","So was he, by his neighbours’ account. Decency without stopping to think is only habit, and habits change with the regime.","Habit. That frightens me more than his face."),
  cl("The ones who only signed papers kept their hands clean.","obedience","The trains ran on those papers. Whoever signs supports what the paper does.","Ink instead of blood. They are still hands."),
  cl("If everyone was guilty, then no one was.","obedience","Not everyone. Each for what he himself supported. That is why a court tries one man for his own deeds.","One man, his own deeds. Yes. That is exactly what a trial is.")],
 ally="I’ve been thinking the same since the first day. Talk to the others.",call="The judges rise. The gallery empties into the afternoon heat, and the talking begins.",count="At the bus stops and the cafés, people tell each other what they saw…",early="Let the session end now?",callBtn="End the session",
 verdicts=V(("warning","The warning is heard","{a} to {b}. The talk in the cafés is not about a monster but about how it could happen. Arendt lights a cigarette: “Good. They are thinking. That is all one can ask, and it is a great deal.”"),
            ("uneasy","An uneasy gallery","{a} to {b}. Most still say ‘monster’, but they say it less firmly. The ones you spoke to are arguing with their neighbours on the bus."),
            ("monster","Only a monster","{a} to {b}. A monster in a glass box, nothing to do with us. But a law student you spoke to has started a notebook with one word on the cover: ‘How?’")),
 history="Eichmann was convicted in December 1961 and hanged in 1962. Arendt’s report, with its phrase ‘the banality of evil’, set off an argument that has not ended.")
C['today']=dict(title="The town meeting",noun="neighbours",total=150,clock=8,cause="for the commons",against="for the bulldozers",
 roles=["A cyclist","A shop owner","A nurse","A student","A bus driver","A retired teacher","A coder","A gardener","A delivery rider","A parent"],
 intro="New: tonight the town votes on paving the riverside garden. Walk up to people and use an idea on what they say.",
 use=dict(bag=dict(fits="against a story with one hero and one enemy",ask="What if the story is a bag, not a spear?"),
          actants=dict(fits="against “it’s only a tool, people decide”",ask="Follow the chain: what else is acting here?")),
 claims=[
  cl("We need one strong leader to fix this town. A hero.","bag","Hero stories need an enemy and a kill. Most of what keeps a town alive is gathering: seeds, favours, the minutes of meetings.","Whoever keeps the minutes… that is who actually runs this place."),
  cl("The app only shows the fastest route. It doesn’t decide anything.","actants","It sent four thousand cars a day down Elm Street. The street didn’t change. The app acted.","So the app is in this meeting, whether we invited it or not."),
  cl("A garden is nothing. Nothing happens there.","bag","Nothing with a spear in it. But food, shade, gossip and three languages are carried in it every day. That is a story too.","I learned to cook there. I’d forgotten that counts."),
  cl("Tools are neutral. A road is just a road.","actants","A speed bump does a police officer’s job without saying a word. Build the road and it will decide who can cross it.","A road that decides. Then it’s worth arguing about."),
  cl("Progress is a straight line. You’re on it or in the way.","bag","That is the arrow story again. A bag has no front. It asks what we want to carry with us.","What do we carry along. That’s a better question than ‘how fast’."),
  cl("The river has no say. It’s just water.","actants","It floods the east side every March. It has been voting for years. We only never counted it.","The river votes in March. Someone should speak for it here."),
  cl("History is made by great men’s decisions.","bag","And by whoever gathered the oats they ate. Le Guin says we told the wrong half of the story.","The oat-gatherers. My grandmother, basically."),
  cl("The algorithm is neutral. It only reflects us.","actants","Follow the chain: who set what it rewards? It nudges, ranks and hides. That is acting.","If it acts, someone should answer for it.")],
 ally="I’m voting for the garden. Go and talk to the others.",call="Seven o’clock. Folding chairs scrape in the community hall, and the chair calls the vote.",count="Hands go up and are counted, twice…",early="Call the vote now?",callBtn="Call the vote",
 verdicts=V(("commons","The commons stays","{a} to {b}. The garden stays, and a committee nobody will ever call heroic is formed to look after it. Le Guin would have liked the committee best."),
            ("delay","A year’s delay","{a} to {b}. Not enough to stop the plan, enough to postpone it for a study of the river. A year is a long time for a garden to make friends."),
            ("paved","The bulldozers come on Monday","{a} to {b}. The plan passes. But a coder you spoke to has started mapping who uses the garden, and the map is hard to ignore.")),
 history="Le Guin’s ‘Carrier Bag Theory of Fiction’, Latour’s speed bumps and Haraway’s ‘staying with the trouble’ are all arguments that the world is held together by more than heroes.")
# what people in a later era say about how an earlier one ended: echo[earlierEra]=[if it went well, if it did not]
ECHO={
 'rome':{'athens':["They say Athens once acquitted its gadfly. Imagine a city that listens.","Athens killed Socrates for asking questions. The emperor reads him anyway."]},
 'cordoba':{'rome':["The old books say a Roman camp held through the plague because its men kept their heads.","The old books say a Roman cohort broke in the plague. Fear spreads faster than fever."],'athens':["The Greeks let Socrates live, in one telling. I like that telling.","The Greeks killed their wisest man. Remember that when someone lights a torch."]},
 'konigsberg':{'cordoba':["Córdoba kept its library, they say. That is why we have Aristotle at all.","Córdoba burned its philosophers’ books. We read them in Latin all the same."]},
 'paris1791':{'konigsberg':["In Königsberg the presses stayed free. Even Prussians can manage it!","In Königsberg they banned a journal. And we call ourselves freer?"]},
 'paris1943':{'paris1791':["My grandmother’s grandmother stood in a printer’s doorway in ’91. The press ran.","They burned a print shop in ’91 for a woman’s posters. Nothing changes."]},
 'jerusalem':{'paris1943':["I heard of a Paris café where nobody talked. Nobody. So it was possible.","In Paris, someone always talked. That is how it worked everywhere."]},
 'today':{'jerusalem':["People once left a courtroom asking ‘how?’ instead of ‘who?’. We still need that.","People wanted a monster in a box. It’s still the easier story."],'athens':["Socrates got off, in the version I heard. Wild.","They voted to kill Socrates. A vote! Makes you think about tonight."]}}
# who the citizens are: [name, role] in the order of the figures (man, woman, man, woman …)
PEOPLE={
 'liang':[["Tian","A minister"],["Lady Ji","A court lady"],["Pang","An old general"],["Mei","A weaver"],["Gao","A village elder"],["Ah Lan","A granary keeper’s wife"],["Zou","A tax collector"],["Madam Qi","A silk merchant"],["Shen","A young officer"],["Old Wu","A diviner"]],
 'rome':[["Varro","A legionary"],["Prisca","A camp cook"],["Cassius","A standard-bearer"],["Mela","A laundress"],["Rufus","A centurion"],["Tertia","A wine seller"],["Ammianus","A sentry"],["Chloe","A healer’s helper"],["Felix","A young recruit"],["Sabina","A sutler"]],
 'cordoba':[["Harun","A cloth merchant"],["Zaynab","A midwife"],["Idris","A student"],["Maryam","A perfumer"],["Yahya","A bookbinder"],["Aisha","A water seller"],["Musa","A copyist"],["Fatima","A baker"],["Qasim","A tanner"],["Layla","A weaver"]],
 'konigsberg':[["Herr Brandt","A merchant"],["Frau Lindner","A pastor’s wife"],["Herr Vogel","A customs clerk"],["Frau Hartung","A bookseller"],["Leutnant Krause","A garrison officer"],["Liese","A seamstress"],["Herr Wald","A schoolmaster"],["Frau Neumann","A brewer"],["Rat Becker","A councillor"],["Fräulein Reuter","A governess"]],
 'paris1791':[["Jacques","A locksmith"],["Margot","A fishwife"],["Étienne","A water-carrier"],["Louison","A laundress"],["Pierre","A journeyman baker"],["Rosalie","A flower seller"],["Antoine","A National Guardsman"],["Manon","A seamstress"],["Baptiste","A cobbler"],["Catherine","A market woman"]],
 'paris1943':[["Marcel","A waiter"],["Yvonne","A seamstress"],["Henri","A clerk"],["Madame Petit","A concierge"],["Luc","A student"],["Odette","A nurse"],["Raymond","A railway man"],["Denise","A typist"],["Monsieur Aubry","A pensioner"],["Suzanne","A shopkeeper"]],
 'jerusalem':[["Avner","A reporter"],["Rivka","A schoolteacher"],["Yossi","A law student"],["Miriam","A translator"],["Shmuel","A court clerk"],["Dalia","A policewoman"],["Eli","A radio technician"],["Hanna","A visitor from Tel Aviv"],["Micha","A survivor’s son"],["Tamar","A kibbutz member"]],
 'today':[["Sam","A cyclist"],["Noor","A nurse"],["Mr Okafor","A shop owner"],["Lena","A student"],["Dev","A bus driver"],["Mrs Hall","A retired teacher"],["Jonas","A coder"],["Bea","A gardener"],["Tariq","A delivery rider"],["Ana","A parent"]]}
for k in PEOPLE: C[k]['roles']=[p[1] for p in PEOPLE[k]];C[k]['names']=[p[0] for p in PEOPLE[k]]
if __name__=='__main__':
    for k,c in C.items():
        p=os.path.join(R,k+'.js');s=open(p).read()
        s=re.sub(r'\n crisis:\{.*\},\n(?= citizens:)','\n',s,flags=re.S)
        assert s.count('\n citizens:{')==1,k
        s=s.replace('\n citizens:{','\n crisis:'+json.dumps(c,ensure_ascii=False,separators=(',',':'))+',\n citizens:{')
        if k in ECHO:
            s=re.sub(r'("echo":\{.*?\}\},)?"models":',lambda m:'"echo":'+json.dumps(ECHO[k],ensure_ascii=False,separators=(',',':'))+',"models":',s,count=1,flags=re.S)
        open(p,'w').write(s);print(k,len(c['claims']),'claims')
