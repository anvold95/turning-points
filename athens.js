window.ERA=(function(){

const CARDS={
  counter:{title:"Test it with a case",tag:"Socrates’ method",
    body:"When someone offers a rule, like “courage means never retreating”, look for one clear case that fits the rule but not the idea, or the idea but not the rule. One good case can topple a definition.",
    glyph:'<circle cx="32" cy="32" r="26" fill="none" stroke="#d0703f" stroke-width="2"/><path d="M20 44 44 20M22 22l20 20" stroke="#e9a070" stroke-width="3" stroke-linecap="round"/>'},
  ignorance:{title:"Know what you don’t know",tag:"Socratic wisdom",
    body:"Be honest about where your knowledge ends. Someone sure they already know can’t learn anything. Someone who knows they don’t know can start looking.",
    glyph:'<path d="M8 32c8-12 40-12 48 0-8 12-40 12-48 0z" fill="none" stroke="#d0703f" stroke-width="2"/><circle cx="32" cy="32" r="7" fill="#e9a070"/><circle cx="32" cy="32" r="16" fill="none" stroke="#d0703f" stroke-dasharray="3 4"/>'},
  dilemma:{title:"Which comes first?",tag:"The Euthyphro dilemma",
    body:"Is something good because an authority approves of it, or does the authority approve because it’s good? If the first, goodness is just whatever they decide. If the second, goodness has its own reasons, and you still have to say what they are.",
    glyph:'<path d="M32 8v48M14 22h36" stroke="#d0703f" stroke-width="2"/><path d="M14 22 6 40h16zM50 22l-8 18h16z" fill="none" stroke="#e9a070" stroke-width="2"/><path d="M6 40a8 4 0 0 0 16 0M42 40a8 4 0 0 0 16 0" fill="#e9a07055"/>'}
};
const WHO={N:"",Y:"You",S:"Socrates",E:"Euthyphro",A:"Scythian guard",W:"Water-carrier"};
const FACE={S:"img/socrates_face.webp",E:"img/euthyphro_face.webp",A:"img/guard_face.webp",W:"img/woman_face.webp"};
const NPCOF={S:"socrates",E:"euthyphro",A:"guard",W:"woman"};
const NODES={
 // --- the guard ---
 g1:{who:"A",t:"Out late, boy. The market closed hours ago. Looking for trouble, or for Socrates? These days it’s the same thing.",choices:[["Why is Socrates trouble?","g2"],["Just walking.","g3"]]},
 g2:{who:"A",t:"A man called Meletus has charged him with impiety and corrupting the young. The old man is at the King’s porch tonight, by the north-west corner, for his hearing.",next:"g4"},
 g3:{who:"A",t:"Then walk past the King’s porch, north-west corner. The old philosopher’s there tonight. Half the city wants to see him punished, the other half wants to listen to him.",next:"g4"},
 g4:{who:"A",t:"A word of advice, from a foreigner who has watched him for years: he’ll ask you a simple question. Don’t answer it too quickly.",exit:true},
 g9:{who:"A",t:"The King’s porch is at the north-west corner. Follow the torches.",exit:true},
 // --- the water-carrier ---
 w1:{who:"W",t:"Mind the jar. You’re going to see Socrates, aren’t you? All you young ones are.",choices:[["What’s wrong with Socrates?","w2"],["Is everyone talking about him?","w3"]]},
 w2:{who:"W",t:"He stopped my son in the street and asked him what justice is. Now the boy comes home saying he knows nothing. Twenty years I spent raising a boy who knew things!",next:"w4"},
 w3:{who:"W",t:"Him, and Euthyphro. That one is prosecuting his own father, if you can believe it. The whole fountain’s talking.",next:"w4"},
 w4:{who:"W",t:"Go on, then. But if he asks you anything, tell him you have to get home.",exit:true},
 w9:{who:"W",t:"Still here? The King’s porch is that way, where the torches are.",exit:true},
 // --- Socrates ---
 a3:{who:"N",t:"Socrates. Seventy years old, barefoot, snub-nosed, cloak worn thin. He has been charged with impiety. If he loses, the penalty could be death.",next:"a4"},
 a4:{who:"S",t:"You’ve been staring at me for a while, friend. Come closer. Are you here to be corrupted too?",choices:[
   ["I want to see if you’re as clever as they say.","a5a"],
   ["People say you make important men look like fools.","a5b"],
   ["I want to understand why everyone’s so angry with you.","a5c"]]},
 a5a:{who:"S",t:"Clever? I’m the least clever man you’ll meet. But maybe you’re clever. Shall we find out?",next:"b1"},
 a5b:{who:"S",t:"I never make them look like anything. I only ask questions. Their answers do the rest. Shall I show you?",next:"b1"},
 a5c:{who:"S",t:"So do I! Perhaps we’ll both understand by the end of the evening. Let me ask you something first.",next:"b1"},
 b1:{who:"S",t:"You look old enough to stand in the battle line soon. So tell me: what is courage?",choices:[
   ["Courage is standing your ground and never running from the enemy.","b2a"],
   ["Courage is not being afraid.","b2b"],
   ["Courage is doing the right thing even when it’s hard.","b2c"]]},
 b2a:{who:"S",t:"A fine answer. But Scythian horsemen ride away from their enemies, then turn in the saddle and shoot as they retreat. And at Plataea the Spartans fell back on purpose, then turned and won. Were they cowards?",next:"b3a"},
 b3a:{who:"Y",t:"No… that took nerve. And brains.",next:"b4"},
 b2b:{who:"S",t:"Hmm. A man jumps into a deep well to show off. He can’t swim, and he isn’t the least bit afraid. Is he brave?",next:"b3b"},
 b3b:{who:"Y",t:"No. He’s just a fool.",next:"b4"},
 b2c:{who:"S",t:"Closer! But a thief climbing a wall at night does something hard, and keeps his nerve. Brave? If not, you’ll have to tell me what “the right thing” is, and now we’re in deep water.",next:"b3c"},
 b3c:{who:"Y",t:"…I don’t know how to say what the right thing is.",next:"b4"},
 b4:{who:"S",t:"Don’t look so gloomy! You gave a rule, and one clear case broke it. Now you know something you didn’t a minute ago: you didn’t know what courage is. That isn’t losing. It’s where thinking starts.",card:"counter",next:"b5"},
 b5:{who:"S",t:"Go on. Ask me something.",choices:[["Then what is courage?","b6a"],["Why do people call you the wisest man in Athens?","b6b"]]},
 b6a:{who:"S",t:"I don’t know! That’s my whole problem. Strangely, it’s also why they call me wise.",next:"b7"},
 b6b:{who:"S",t:"Ah. Blame the oracle for that.",next:"b7"},
 b7:{who:"S",t:"Years ago my friend Chaerephon went to Delphi and asked Apollo’s priestess whether anyone was wiser than Socrates. She answered: no one.",next:"b8"},
 b8:{who:"S",t:"I was baffled, because I knew I wasn’t wise. So I went to test the god. I questioned politicians, poets, craftsmen: anyone with a reputation.",next:"b9"},
 b9:{who:"S",t:"Each of them knew something. But each thought he knew far more than he did. So perhaps I’m wiser in one small way: what I don’t know, I don’t pretend to know.",card:"ignorance",next:"b10"},
 b10:{who:"S",t:"And some of those men will sit on my jury. Ah, look who’s crossing the square! Euthyphro, the man who knows everything about the gods. Go and greet him, friend. Bring him here.",act:"euthArrive",exit:true},
 s9:{who:"S",t:"Go on, greet Euthyphro. I’m curious what he’ll teach us.",exit:true},
 // --- Euthyphro ---
 c2:{who:"E",t:"You were talking with Socrates. What is the old man doing at the King’s porch? Surely he’s not suing anyone?",next:"c3"},
 c3:{who:"S",t:"Not suing, Euthyphro. Being sued. A young man named Meletus says I invent new gods and corrupt the youth. And you?",next:"c4"},
 c4:{who:"E",t:"I’m prosecuting my father. For murder.",next:"c5"},
 c5:{who:"N",t:"A hired worker on his family’s farm killed a slave in a drunken fight. Euthyphro’s father tied the man up, threw him in a ditch and sent to Athens to ask what to do. Before word came back, the man died of cold and hunger.",next:"c6"},
 c6:{who:"E",t:"My family says it’s impious for a son to prosecute his father. They don’t understand what the gods want. I do. Precisely.",next:"c7"},
 c7:{who:"S",t:"Precisely! What luck. My young friend and I were just finding out how little we know. You ask him, friend. I’ll listen. If he knows what piety is, we can both learn it.",next:"c8"},
 c8:{who:"N",meter:true,t:"Euthyphro looks at you, amused. Careful: men this sure of themselves don’t stay patient for long.",next:"dd0"},
 dd0:{who:"S",t:"A crowd is gathering. Here is how it’s done: ask him questions, and lay his answers on the table. When two of his own answers can’t both be true, show him.",next:"dd1"},
 dd1:{who:"N",duel:"euth",win:"d9",lose:"ddL"},
 ddL:{who:"S",t:"The crowd is laughing at you, not at him. Never mind. Breathe, and begin again: ask before you accuse.",next:"dd1"},
 d1:{who:"Y",t:"So… what is piety?",next:"d2"},
 d2:{who:"E",t:"Piety is what I’m doing now: prosecuting wrongdoers, even if it’s your own father. Zeus himself punished his father, Kronos!",retry:"He’s still waiting for your question.",choices:[
   ["That’s one example. But lots of things are pious. What do they all have in common?","d3"],
   ["Prosecuting your own father? That’s awful.","d2h1",1],
   ["So anything Zeus did is pious?","d2h2",1]]},
 d2h1:{who:"E",t:"You sound like my relatives. I didn’t come here to be lectured by a boy.",next:"d2s1"},
 d2s1:{who:"S",t:"Gently. Don’t tell him he’s wrong. Help him find out for himself.",next:"d2"},
 d2h2:{who:"E",t:"Well… no, not everything. Don’t be clever.",next:"d2s2"},
 d2s2:{who:"S",t:"You’re picking at his example. Ask him what every pious act shares.",next:"d2"},
 d3:{who:"E",t:"Fine. Piety is what is dear to the gods. Impiety is what they hate.",retry:"He waits, arms folded.",choices:[
   ["But the gods quarrel all the time. Couldn’t Zeus love something Hera hates? Then the same act would be pious and impious.","d4",0,"counter"],
   ["How do you even know what the gods love?","d3h1",1],
   ["How convenient. The gods just love whatever you’re doing.","d3h2",1]]},
 d3h1:{who:"E",t:"From the stories. From the priests. Obviously.",next:"d3s1"},
 d3s1:{who:"S",t:"A fair question, but it lets him off easily. Is his definition true? Is there a case that breaks it?",next:"d3"},
 d3h2:{who:"E",t:"Careful, boy.",next:"d3s2"},
 d3s2:{who:"S",t:"An accusation only makes him dig in. Find him a case instead.",next:"d3"},
 d4:{who:"E",t:"Hm. Then piety is what all the gods love, and impiety is what they all hate. Agreed?",retry:"“Agreed?” he repeats.",choices:[
   ["Agreed. I think you’ve got it.","d4h1"],
   ["Do the gods love what’s pious because it’s pious? Or is it pious because they love it?","d5"],
   ["What if all the gods agreed on something cruel?","d4h2"]]},
 d4h1:{who:"S",t:"Have we? He’s told us the gods love piety. But what makes something pious in the first place? Which comes first?",next:"d4"},
 d4h2:{who:"E",t:"The gods would never agree on something cruel.",next:"d4s2"},
 d4s2:{who:"S",t:"You’re circling something big. Ask which comes first: the gods’ love, or the goodness.",next:"d4"},
 d5:{who:"E",t:"I don’t follow.",next:"d6"},
 d6:{who:"Y",t:"Do they love it because it’s already pious? Or does their loving it make it pious?",next:"d7"},
 d7:{who:"E",t:"They love it because it’s pious, of course.",retry:"He frowns, waiting for your point.",choices:[
   ["Then their love doesn’t make anything pious. It only recognises it. So you still haven’t told us what piety is.","d9"],
   ["So the gods decide what’s pious.","d8h",1]]},
 d8h:{who:"S",t:"Listen again: he said they love it because it’s pious. So which came first?",next:"d7"},
 d9:{who:"N",t:"Euthyphro opens his mouth. Then closes it.",card:"dilemma",next:"d10"},
 d10:{who:"S",t:"You see, Euthyphro? Every answer you set down gets up and walks away.",next:"d11"},
 d11:{who:"E",t:"Another time, Socrates. I’m in a hurry, and I have to go.",next:"d12"},
 d12:{who:"N",act:"euthLeave",meter:false,t:"He gathers his cloak and turns away.",choices:[["Wait! You’re putting your father on trial and you can’t say what piety is!","d13a"],["Let him go.","d13b"]]},
 d13a:{who:"N",t:"He doesn’t turn around.",next:"e1"},
 d13b:{who:"N",t:"His blue cloak disappears between the columns.",next:"e1"},
 e1:{who:"S",t:"There goes my teacher. If he’d taught me, I could have told the jury I’m an expert on the gods now.",next:"e2"},
 e2:{who:"S",t:"You did well tonight. You never told him he was wrong. You helped him find out. That’s all I’ve ever done. Apparently it’s a crime.",choices:[["What will you tell the jury?","e3a"],["Aren’t you afraid?","e3b"]]},
 e3a:{who:"S",t:"The truth. Probably at too great length.",next:"e4"},
 e3b:{who:"S",t:"Of death? I don’t know what death is. To fear it would be to think I know what I don’t. You remember that one.",next:"e4"},
 e4:{who:"N",t:"The torches burn low. You walk home through the dark streets, arguing with yourself the whole way.",final:true},
 // --- winning people over to your school ---
 w20:{who:"W",t:"Back again? My son still walks around saying he knows nothing. Is that what your philosopher teaches? To be ignorant?",retry:"She shifts the jar on her hip, waiting.",choices:[
   ["He’s right to be ashamed. Knowing nothing is a disgrace.","w21"],
   ["Knowing that you don’t know is where learning starts. Before, he thought he knew everything, so he learned nothing.","w23",0,"ignorance"],
   ["Socrates just likes confusing people.","w22"]]},
 w21:{who:"W",t:"So the old man broke my boy, and you agree with him? Try again, or leave me be.",next:"w20"},
 w22:{who:"W",t:"Then why do you keep following him around? Make up your mind.",next:"w20"},
 w23:{who:"W",t:"…He has been asking the potter how glazes are fired. And the old sailor about the stars. He never asked anyone anything before.",next:"w24"},
 w24:{who:"W",t:"Maybe a boy who asks is better than a boy who’s sure. Where do you and your friends meet? I’d like to listen, once the water’s home.",act:"follow:woman",exit:true},
 w30:{who:"W",t:"My son wants to come next time. I told him he has to bring his own questions.",exit:true},
 g20:{who:"A",t:"You again. I keep order, I don’t philosophise. A law is just because the Assembly voted for it. That’s all a guard needs to know.",retry:"He leans on his staff, waiting.",choices:[
   ["Laws are all unjust anyway.","g21"],
   ["Then if the Assembly voted to execute an innocent man, would that be just? Or do they vote for laws because they’re just?","g23",0,"dilemma"],
   ["You’re right. A law is a law.","g22"]]},
 g21:{who:"A",t:"Careful, boy. That kind of talk gets people arrested. Ask me something real.",next:"g20"},
 g22:{who:"A",t:"Good. Then we agree, and there’s nothing more to say.",next:"g22b"},
 g22b:{who:"N",t:"There’s nothing to say as long as you just agree. Think about which comes first.",next:"g20"},
 g23:{who:"A",t:"…If the vote is what makes a law just, then no law could ever be unjust. But I’ve seen unjust laws. Back home, and here.",next:"g24"},
 g24:{who:"A",t:"So there must be something the vote is trying to get right. Hm. I’d like to hear more of this, off duty. Where do your people gather?",act:"follow:guard",exit:true},
 g30:{who:"A",t:"Off duty, I’m all questions. Don’t tell the magistrates.",exit:true},
 s20:{who:"S",t:"I hear you’re gathering people, friend. Your own school?",choices:[
   ["I want to teach them what you taught me.","s21"],
   ["I want them to find things out for themselves.","s22"]]},
 s21:{who:"S",t:"Then teach them nothing! Give them better questions instead. Answers make people stop thinking.",next:"s23"},
 s22:{who:"S",t:"Good. Then you understand more than most of the men who will judge me.",next:"s23"},
 s23:{who:"S",t:"I have a little time before my trial. Show me this school of yours. I promise to make a nuisance of myself.",act:"follow:socrates",exit:true},
 s30:{who:"S",t:"Your students argue well. Annoyingly well. Keep going.",exit:true},
 storm:{who:"E",t:"Enough. I have better things to do than be lectured by a child.",next:"storm2"},
 storm2:{who:"S",t:"Ah. Let’s try that again, more questions and fewer verdicts. Euthyphro, humour us once more?",refill:true,next:"d1"}
};
const GOALS=["Find Socrates at the King’s porch","Greet Euthyphro","",""];

const LOOKS={
  socrates:{skin:"#f6c49a",hair:"bald",sides:true,hc:"#e8e4dc",beard:"long",bc:"#f2eee6",out:"robe",oc:"#a08a70",oc2:"#7d6a55",barefoot:true,eye:"#4a3020"},
  euthyphro:{skin:"#dca274",hair:"curly",hc:"#2b1d14",beard:"short",out:"toga",oc:"#f6f1e7",oc2:"#3a64c8",shoes:"#8a5a32",acc:"scroll"},
  guard:{skin:"#f6c49a",hair:"short",hc:"#7a4a26",beard:"long",bc:"#8a5530",out:"tunic",oc:"#c0504a",oc2:"#f2c14e",pants:"#3d4b6b",shoes:"#6b4a2e",hat:"cone",hatc:"#d9c08f",acc:"staff"},
  woman:{skin:"#dca274",hair:"long",hc:"#3b2a1e",out:"dress",oc:"#e2a23a",oc2:"#7a4a26",hat:"scarf",hatc:"#f3ead8",acc:"jar"}
};
const CUSTOM={socrates:{file:"socrates_chibi",h:1.42,who:"S"},euthyphro:{file:"euthyphro_chibi",h:1.48,who:"E"},guard:{file:"guard_chibi",h:1.6,who:"A",sink:0.045},woman:{file:"woman_chibi",h:1.42,who:"W",sink:0.05}};
return {key:"athens",props:[],hills:false,walkBox:[-92,88,-98,93],photoWalls:["plaster","roof","ashlar"],short:"Athens",chapter:"Chapter I · The Porch of the King",sub:"Athens, spring 399 BC",where:"Athens, 399 BC",
 note:"About 15 minutes for the story · then build as long as you like",stepIn:"Step into Athens",start:[-12,14,0],plot:{x:24,z:10},need:3,
 duels:{euth:{who:"E",name:"Euthyphro",lives:3,rounds:[
  {"why":["If piety were just ‘prosecuting wrongdoers’, prayer and sacrifice couldn’t be pious. But he says they are. An example isn’t a definition.", "Because prosecuting your own father is obviously wrong.", "Because Zeus also punished his father, so it’s only one story."],claim:{id:"c1",t:"Piety is what I’m doing now: prosecuting wrongdoers, even my own father."},open:"He folds his arms. The crowd waits.",
   qs:[{q:"Is prosecuting wrongdoers the only pious thing a person can do?",a:{id:"a1",t:"No. Many other things are pious too: prayers, sacrifices, honouring your parents."},say:"Of course not. There are countless pious acts."},
       {q:"When you call all those things pious, is there something they share?",a:{id:"a2",t:"Yes. There must be one thing that makes every pious act pious."},say:"Naturally. They’re all pious for the same reason."},
       {q:"Is your father really guilty?",a:{id:"a3",t:"He left a labourer bound in a ditch, and the man died."},say:"He let a man die. That’s all you need to know."}],
   pairs:[["c1","a1"],["c1","a2"]],learn:["Counterexample","One example isn’t a definition. If piety is “prosecuting wrongdoers”, then prayer isn’t pious. But he says it is."],
   hint:"Look at his claim. Does it fit everything else he calls pious?",hint0:"Ask whether his example is the only pious act there is.",scoff:"You’re confusing yourself, boy.",crack:"…Fine. Then piety is what is dear to the gods."},
  {"why":["The gods disagree about what is good, so one act can be loved by one god and hated by another. It would be pious and impious at once.", "Because nobody can know what the gods love.", "Because Euthyphro honours all the gods, so he can’t pick sides."],claim:{id:"c2",t:"Piety is what is dear to the gods. Impiety is what they hate."},
   qs:[{q:"Do the gods ever quarrel?",a:{id:"b1",t:"Yes. The gods quarrel. All the stories say so."},say:"Constantly. Zeus and Kronos, Hera and everyone."},
       {q:"What do they quarrel about? The weight of things? Numbers?",a:{id:"b2",t:"No, they quarrel about right and wrong, good and bad."},say:"Not about sums. About what’s just and unjust."},
       {q:"Do you honour all the gods?",a:{id:"b3",t:"I honour every one of the gods."},say:"Every one of them, properly."}],
   pairs:[["c2","b2"]],learn:["Contradiction","If the gods disagree about what’s good, the same act is loved by one god and hated by another. By his own definition it would be pious and impious at once."],
   hint:"If the gods disagree about right and wrong, what happens to his definition?",hint0:"Ask what the gods actually disagree about.",scoff:"That proves nothing.",crack:"Then… piety is what ALL the gods love. Agreed?"},
  {"why":["If the gods love it because it is pious, their love can’t be what makes it pious. So he still hasn’t said what piety is.", "Because gods can’t love anything.", "Because sacrifices cost money, so piety can’t be about the gods."],claim:{id:"c3",t:"Piety is what all the gods love. What they all hate is impious."},
   qs:[{q:"Do the gods love what is pious because it is pious? Or is it pious because they love it?",a:{id:"d1",t:"They love it because it is pious, of course."},say:"Because it’s pious. What a strange question."},
       {q:"If something is ‘loved’, is it loved because someone loves it?",a:{id:"d2",t:"Yes. A thing is ‘loved’ only because someone loves it."},say:"Obviously. Being loved comes from the lover."},
       {q:"Shouldn’t piety be about giving the gods gifts?",a:{id:"d3",t:"Pious people give the gods gifts and prayers."},say:"Sacrifice is part of it, yes."}],
   pairs:[["d1","d2"],["c3","d1"]],learn:["The Euthyphro dilemma","If the gods love it BECAUSE it’s pious, their love doesn’t make it pious. So “loved by the gods” can’t be what piety IS. He still hasn’t said."],
   hint:"Put his answer about WHY the gods love it next to his answer about what ‘being loved’ means.",hint0:"Ask him which comes first: the gods’ love, or the piety.",scoff:"You twist my words!"}]}},
 claims:[{"kind": "stele", "x": -6, "z": 4, "rot": -0.7853981633974483, "label": "The stele", "text": "The gods punish every wrongdoer in this life.", "round": {"why":["‘Every’ is broken by a single wrongdoer who lived well and died in peace.", "Because the stele was paid for by the temple.", "Because Aristides was poor."],"claim": {"id": "c", "t": "The gods punish every wrongdoer in this life."}, "open": "People nearby stop to listen.", "qs": [{"q": "Did the tyrant Peisistratos suffer for seizing power?", "a": {"id": "a1", "t": "No. He ruled for years and died peacefully, old and rich."}, "say": "Peisistratos? Died in his bed, old and comfortable."}, {"q": "Who carved this stele?", "a": {"id": "a2", "t": "The temple paid the stonecutters to carve it."}, "say": "The temple paid for it."}, {"q": "Do honest men always prosper?", "a": {"id": "a3", "t": "Aristides the Just died so poor his daughters needed help from the city."}, "say": "Aristides? Poor as a mouse at the end."}], "pairs": [["c", "a1"]], "learn": ["Counterexample", "One tyrant who died rich and happy breaks the word ‘every’."], "hint": "Is there a wrongdoer who was never punished?", "hint0": "Ask about someone who did wrong and lived well.", "scoff": "That’s not the same thing at all."}}, {"kind": "poster", "x": -10, "z": 0, "rot": 2.819842099193151, "label": "Phaidon’s sign", "text": "Everyone who uses Phaidon’s olive oil lives to a great age!", "round": {"why":["One customer who used it and died young breaks ‘everyone’. And the claim comes from the seller.", "Because olive oil is bad for you.", "Because Phaidon grows his own trees."],"claim": {"id": "c", "t": "Everyone who uses Phaidon’s olive oil lives to a great age!"}, "open": "People nearby stop to listen.", "qs": [{"q": "Who says so?", "a": {"id": "a1", "t": "Phaidon himself, the man selling the oil."}, "say": "Phaidon told me. He sells it."}, {"q": "Did any of his customers die young?", "a": {"id": "a2", "t": "Old Kleon bought a jar every week and died at forty."}, "say": "Kleon bought it weekly. Died at forty, poor man."}, {"q": "Is the oil any good?", "a": {"id": "a3", "t": "It’s decent oil, from Phaidon’s own trees."}, "say": "Tastes fine."}], "pairs": [["c", "a2"]], "learn": ["Check the claim against a case", "A single customer who died young breaks ‘everyone’. And notice who’s making the claim: the seller."], "hint": "Find someone who used it and didn’t live long.", "hint0": "Ask whether any customer died young.", "scoff": "That’s not the same thing at all."}}],
 side:[{"id": "plato", "who": "P", "name": "Plato", "file": "euthyphro_chibi", "hue": 205, "x": -6, "z": 27, "rot": 0.2, "start": "pl1", "after": "pl9", "cards": {"form": {"title": "Look for the Form", "tag": "Plato", "body": "Examples aren’t the thing itself. When Socrates asks ‘what is piety?’ he wants the one Form that every pious act shares, the pattern behind all the examples.", "glyph": "<circle cx=\"32\" cy=\"32\" r=\"26\" fill=\"none\" stroke=\"#d0703f\" stroke-width=\"2\"/><rect x=\"20\" y=\"20\" width=\"24\" height=\"24\" fill=\"none\" stroke=\"#e9a070\" stroke-width=\"2\"/><circle cx=\"32\" cy=\"32\" r=\"5\" fill=\"#e9a070\"/>"}}, "nodes": {"pl1": {"who": "P", "t": "You were with Socrates? I follow him everywhere. My family wants me in politics. I want to understand what justice is first. Can I ask you something?", "next": "pl2"}, "pl2": {"who": "P", "t": "When you ask someone ‘what is courage?’, they always give you an example: a soldier who stands his ground. Why isn’t that enough?", "choices": [["Because one example can’t cover all the other brave acts.", "pl3"], ["Because soldiers aren’t always brave.", "pl2h"], ["It is enough. Examples are how we learn.", "pl2h"]]}, "pl2h": {"who": "P", "t": "Hm. But a sailor in a storm is brave too, and so is a man who admits he was wrong. What do they all share?", "next": "pl2"}, "pl3": {"who": "P", "t": "Yes! Every brave act shares something, a pattern, a Form. Courage itself. Socrates never says it this way, but I think that’s what he’s hunting for.", "card": "form", "next": "pl4"}, "pl4": {"who": "P", "t": "I’m going to write all this down. Every conversation. People will want to read them long after we’re gone. Take me to your school; I’ll take notes.", "act": "follow:plato", "exit": true}, "pl9": {"who": "P", "t": "I’m writing a dialogue about today. I’ve called it ‘Euthyphro’. He won’t like it.", "exit": true}}}],
 activities:[{"x": 10, "z": 13, "label": "Test who is wise", "type": "sort", "title": "The oracle’s puzzle", "sub": "The oracle said no one is wiser than Socrates. He decided to test it. Sort each person: do they really know it, or only think they do?", "lanes": ["Really knows", "Only thinks he knows"], "seconds": 8, "need": 7, "items": [{"t": "The shoemaker explains how to cut leather for a sandal", "lane": 0, "why": "His craft: real, tested knowledge."}, {"t": "The shoemaker explains how Athens should fight Sparta", "lane": 1, "why": "Expert in one thing, so he assumes he’s expert in everything."}, {"t": "The poet recites a beautiful poem", "lane": 0, "why": "He can make it. Making isn’t the same as explaining."}, {"t": "The poet explains what his poem means, and contradicts himself", "lane": 1, "why": "Inspiration, not understanding."}, {"t": "The general says ‘courage is never retreating’", "lane": 1, "why": "Yet retreating to regroup can be brave. He hasn’t examined it."}, {"t": "The doctor sets a broken arm", "lane": 0, "why": "Real skill, checked against results."}, {"t": "Socrates says: ‘I know that I don’t know what justice is’", "lane": 0, "why": "Knowing the limits of what you know is the start of wisdom."}, {"t": "Meletus says he knows exactly what corrupts the young", "lane": 1, "why": "Certain, and never asked himself a single question."}], "winTitle": "Socrates laughs", "winText": "“Now you see why the oracle called me wise. Not because I know more, but because I know what I don’t know.”", "loseText": "“Look again at who actually tested their knowledge, and who just sounded sure.”"}],
 crisis:{title:"The trial of Socrates",noun:"jurors",total:501,clock:8,cause:"for Socrates",against:"to convict",
  roles:["A potter","A fishmonger","An old soldier","A sandal-maker","A weaver","An old sailor","A farmer","A flute-player","A stonecutter","A wine-seller","A baker","A scribe"],
  names:["Nikias","Xanthe","Laches","Myrto","Simon","Phile","Kephalos","Thratta","Sophron","Kallisto","Dikaios","Lysilla"],
  intro:"New: the jury is drawn from this square. Walk up to people and use an idea on what they say.",
  use:{counter:{fits:"against a rule or a definition",ask:"Can you think of one case where that fails?"},
       ignorance:{fits:"against someone who is sure they know",ask:"How do you know that? Have you looked for yourself?"},
       dilemma:{fits:"against “it’s right because they say so”",ask:"Is it right because they say so, or do they say so because it’s right?"}},
  claims:[
   {t:"A good citizen never questions the city’s customs. That’s what loyalty means.",weak:"counter",you:"Solon questioned the customs, and then rewrote the laws. Was Solon disloyal?",win:"Solon… no. He saved us. So questioning isn’t the same as betraying."},
   {t:"I know exactly what justice is. Everyone does.",weak:"ignorance",you:"Then tell me. Giving each man what he’s owed? Even handing a sword back to a friend who has gone mad?",win:"…I was sure a moment ago. Maybe that is all the old man is saying."},
   {t:"The priests say he’s impious. So he is.",weak:"dilemma",you:"Is it impious because the priests say so, or do they say so because it is? If it is, what’s their reason?",win:"They never gave one. I’d want a reason before a man dies for it."},
   {t:"Anyone the young men follow around is corrupting them. Simple.",weak:"counter",you:"They follow the wrestling master around too. Is he corrupting them?",win:"The wrestling master makes them stronger… So being followed isn’t the crime."},
   {t:"He’s guilty. I don’t need to hear the speeches.",weak:"ignorance",you:"What exactly did he teach? Have you ever heard him yourself?",win:"No. Only what the comedians say on stage. I should listen before I vote."},
   {t:"Most of the city wants him punished. That makes it right.",weak:"dilemma",you:"Is it right because most people want it? Most people voted to execute the generals after Arginusae, and wept within the month.",win:"Arginusae. Yes. We were ashamed of that. A vote doesn’t make a thing just."},
   {t:"A wise man gives answers. He only asks questions, so he’s no wise man.",weak:"counter",you:"A doctor asks where it hurts before he treats you. Is he no doctor?",win:"Ha! A doctor for what we think we know. I hadn’t seen it like that."},
   {t:"He teaches that the sun is a stone. Everybody knows that.",weak:"ignorance",you:"Who told you? That’s in Anaxagoras’ book. You can buy it in this market for a drachma.",win:"Anaxagoras? Then I’ve been angry at the wrong man."},
   {t:"The gods are offended by him. In Apollo’s own city!",weak:"dilemma",you:"Apollo’s oracle called him the wisest of men. So do the gods love him or hate him? Or is piety something other than their moods?",win:"The oracle did say that. The gods can’t both praise him and condemn him."},
   {t:"Whoever makes people angry is a danger to the city.",weak:"counter",you:"The runner who cried that the Persians were coming made people angry too.",win:"Fair. Some anger is the price of a warning."},
   {t:"Meletus is a poet. He must know what is good for the young.",weak:"ignorance",you:"Does writing verses teach you how to raise a child? What does Meletus actually know about it?",win:"I never asked what he knows. Only how loudly he said it."},
   {t:"My father distrusted philosophers, so I do too.",weak:"dilemma",you:"Is it true because your father said it, or did he have a reason? What was it?",win:"He never told me why. Maybe I should find a reason of my own."}],
  ally:"I’m with the old man already. Go and talk to the others.",
  call:"The water-clock has run out. Five hundred and one jurors file past the urns, a pebble in each hand.",count:"The pebbles are poured out and counted…",
  early:"Call the jury now?",callBtn:"Call the jury",
  verdicts:[
   {min:0.5,flag:"acquitted",good:1,insight:3,title:"Acquitted",text:"{a} to {b}. Socrates walks free, in your Athens. He finds you in the crowd: “You didn’t tell them what to think. You asked them to. That is all I ever wanted.”"},
   {min:0.44,flag:"narrow",good:0,insight:2,title:"Guilty, by a handful of pebbles",text:"{a} to {b}. So close. Socrates smiles at the count: “If only thirty had gone the other way.” The ones you spoke to are still arguing as they leave."},
   {min:0,flag:"condemned",good:0,insight:1,title:"Guilty",text:"{a} to {b}. The square was against him before you arrived, and there was not enough time. But a few of them walked away less sure than they came."}],
  history:"In the real Athens of 399 BC, about 280 of the 501 jurors voted to convict. Socrates said he was surprised it was so close."},
 life:{"game":"knucklebones","coin":"drachmas","voiceName":"The Socratic question","local":"a chiton like theirs","goods":[["a loaf of barley bread",1,""],["a cup of watered wine",1,"d"],["a handful of figs",1,""],["a plain Athenian chiton",4,"w"],["a little jar of olive oil",2,""],["a clay cup",2,""],["a hooded cloak",5,"c"]],"voice":{"hit":"Is it worse to suffer a wrong, or to do one? You just answered.","steal":"If you would be ashamed for the whole agora to see it, what does that tell you it is?","bribe":"A juror you bought has not been persuaded. So what exactly have you won?","give":"A gift asks for nothing back. Did yours?","push":"Was that an argument? It felt like the opposite of one.","sorry":"To know you were wrong, and say so. That is where it starts."}},
 citizens:{models:["cit_man","cit_woman"],n:12,hues:[0,35,-28,150],
  spots:[[0,0],[6,4],[-6,5],[10,-4],[-8,-4],[14,10],[3,12],[-12,8],[18,2],[-3,-9],[20,-8],[-16,0]],
  greet:["Chaire, stranger!","Good evening.","You’re the one talking to Socrates!","Mind your step.","New in Athens?","Looking for the old man? Follow the torches."],
  gossip:[["They say Socrates asked a general what courage is. The general still hasn’t answered.",1],["Meletus wants him dead. For asking questions!",1],["My son came home saying he knows nothing. Thank you, Socrates.",-1],
   ["The oracle said no one is wiser than him. No one!",1],["If the gods quarrel among themselves, who decides what’s holy?",0],["He never takes a fee. Suspicious, if you ask me.",-1],
   ["Five hundred jurors tomorrow. I’m one of them.",0],["A gadfly, he calls himself. Stinging a lazy horse awake.",1],["Euthyphro is prosecuting his own father. Imagine!",0],
   ["He makes the worse argument look the better. That’s what they say.",-1],["He only asks. It’s our own answers that embarrass us.",1],["Since the war, people want someone to blame.",0],
   ["He doesn’t believe in the city’s gods. He has some voice of his own.",-1],["Figs are two obols. Wisdom is free, apparently.",0]]},
 cards:CARDS,leaf:0x5f9a45,who:WHO,npcof:NPCOF,nodes:NODES,goals:GOALS,looks:LOOKS,custom:CUSTOM,
 names:{woman:"The water-carrier",guard:"The guard",socrates:"Socrates"},
 npcs:[{id:"socrates",who:"S",x:-24,z:24.5,rot:1.6},{id:"euthyphro",who:"E",x:-10,z:30,hidden:true},{id:"guard",who:"A",x:-29,z:-22,rot:2.0},{id:"woman",who:"W",x:14,z:-48,rot:0.4}],
 build(H){with(H){
// ==== THE AGORA OF ATHENS, c. 399 BC, laid out after the excavated plan (American School, Agora excavations) ====
// north is +z, east is +x. Distances are compressed about 3:1 so it can be walked, buildings about 0.6 of real size.
// West side, north to south, at the foot of Kolonos Agoraios: Stoa Basileios, Stoa of Zeus Eleutherios, temple of Apollo Patroos,
// Bouleuterion and Metroon, Tholos; the Hephaisteion on the hill above. North: Stoa Poikile, Altar of the Twelve Gods.
// South: the Heliaia, South Stoa I, the Southeast Fountain House. The Panathenaic Way crosses the square from the Dipylon (NW) to the Acropolis (SE).
// Kimon planted plane trees in the Agora (Plutarch, Kimon 13): they line the Way and shade the open ground.
const BLK=[];const blk=(x0,x1,z0,z1)=>BLK.push([x0,x1,z0,z1]);const free=(x,z,r)=>!BLK.some(b=>x>b[0]-r&&x<b[1]+r&&z>b[2]-r&&z<b[3]+r);
{// the ground rolls up into the hills of Attica beyond the town (Kolonos, the Nymphs, the Areopagus side), flat where people walk
 const gg=new THREE.PlaneGeometry(420,420,140,140);gg.rotateX(-Math.PI/2);const GP=gg.attributes.position;
 for(let k=0;k<GP.count;k++){const x=GP.getX(k),z=GP.getZ(k);const dx=Math.max(0,-150-x,x-145),dz=Math.max(0,-150-z,z-150),d=Math.hypot(dx,dz);
   if(d===0)GP.setY(k,-0.3);else{const t=Math.min(1,d/60);const n=0.55+0.9*fbm(x*0.018,z*0.018,4);const ac=Math.min(1,Math.hypot((x-70)/90,(z+150)/60));GP.setY(k,t*t*(3-2*t)*n*18*ac+fbm(x*0.06,z*0.06,7)*0.8*t)}}
 gg.computeVertexNormals();const g=new THREE.Mesh(gg,M.grass);g.receiveShadow=true;g.raycast=()=>{};scene.add(g);
 photo(M.plaza,"gravel",{rep:26,tint:0xdde4f2,ns:0.6});M.plaza.color.setHex(0xdde4f2);const p=new THREE.Mesh(new THREE.PlaneGeometry(96,112),M.plaza);p.rotation.x=-Math.PI/2;p.position.set(-2,0.015,-8);p.receiveShadow=true;scene.add(p);
 {const e=edgeRect(-50,46,-64,48,3.5,"earth",{tint:0xd6dce6,solid:0.2});e.raycast=()=>{}}
 // the Panathenaic Way, a broad gravel road, NW -> SE
 // the Panathenaic Way, after the plan: in from the Dipylon at the north-west corner between the Royal Stoa and the Painted Stoa, a bend by the
 // Altar of the Twelve Gods, then down the east side of the square toward the Acropolis
 const seg=(x0,z0,x1,z1,w)=>{const L=Math.hypot(x1-x0,z1-z0),g=new THREE.PlaneGeometry(w,L+w*0.5);g.rotateX(-Math.PI/2);const r=new THREE.Mesh(g,M.path);r.rotation.y=Math.atan2(x1-x0,z1-z0);r.position.set((x0+x1)/2,0.025,(z0+z1)/2);r.receiveShadow=true;scene.add(r)};
 seg(-70,62,-38,41,7);seg(-38,41,-2,13,7);seg(-2,13,48,-75,7);
 // the street in front of the west side buildings and the road to the south-west
 seg(-23,32,-28,-32,4);seg(-28,-32,-50,-60,4)}
// ground detail, so the square is not a flat sheet: the Great Drain along the west side with its cover slabs, cart ruts in the Way,
// loose stones, kerbs of fieldstones along the edges, grass tufts where feet don't reach
{const stoneM=mat(0xd8d0c0,0.95),darkM=mat(0x6b6458,1),R=(a,b)=>a+Math.random()*(b-a),dum=new THREE.Object3D();
 const inst=(geo,m,n,f)=>{const im=new THREE.InstancedMesh(geo,m,n);for(let i=0;i<n;i++){f(i,dum);dum.updateMatrix();im.setMatrixAt(i,dum.matrix)}im.castShadow=false;im.receiveShadow=true;im.raycast=()=>{};scene.add(im);return im};
 // the Great Drain: a stone-lined channel running north-south in front of the west buildings, roofed with slabs where people cross
 {const x=-24.6,z0=-11,z1=31,n=Math.round((z1-z0)/1.1);const ch=new THREE.Mesh(new THREE.PlaneGeometry(1.0,z1-z0),darkM);ch.rotation.x=-Math.PI/2;ch.position.set(x,0.03,(z0+z1)/2);ch.raycast=()=>{};scene.add(ch);
  inst(new THREE.BoxGeometry(0.34,0.22,1.06),stoneM,n*2,(i,o)=>{const s=i%2?1:-1,k=i>>1;o.position.set(x+s*0.67,0.08,z0+0.55+k*1.1);o.rotation.set(0,R(-0.03,0.03),0);o.scale.set(1,R(0.8,1.2),1)});
  inst(new THREE.BoxGeometry(1.7,0.14,1.0),stoneM,n,(i,o)=>{const cov=(i%5)<3;o.position.set(x,cov?0.11:-5,z0+0.55+i*1.1);o.rotation.set(R(-0.02,0.02),R(-0.05,0.05),R(-0.02,0.02))})}
 // cart ruts worn into the Panathenaic Way
 {const W=[[-70,62],[-38,41],[-2,13],[48,-75]];const rut=new THREE.MeshLambertMaterial({color:0xb8ab92});for(let k=0;k<W.length-1;k++){const [x0,z0]=W[k],[x1,z1]=W[k+1],L=Math.hypot(x1-x0,z1-z0),a=Math.atan2(x1-x0,z1-z0),nx=Math.cos(a),nz=-Math.sin(a);
   for(const s of[-0.75,0.75]){const g=new THREE.PlaneGeometry(0.32,L);g.rotateX(-Math.PI/2);const r=new THREE.Mesh(g,rut);r.rotation.y=a;r.position.set((x0+x1)/2+nx*s,0.032,(z0+z1)/2+nz*s);r.raycast=()=>{};scene.add(r)}}}
 // loose stones and pebbles strewn over the square, denser along the edges
 {const g=new THREE.DodecahedronGeometry(0.16,0);inst(g,stoneM,900,(i,o)=>{let x,z;if(i<500){x=R(-50,46);z=R(-64,48)}else{const e=i%4;x=e<2?(e?46:-50)+R(-2,2):R(-50,46);z=e<2?R(-64,48):(e==2?48:-64)+R(-2,2)}
   o.position.set(x,0.02,z);o.rotation.set(R(0,3),R(0,3),R(0,3));const s=R(0.4,1.6);o.scale.set(s,s*0.45,s*R(0.7,1.2))})}
 // grass tufts in the corners of the square, around tree bases and along the edges
 {const g=new THREE.ConeGeometry(0.05,0.5,3);g.translate(0,0.25,0);const gm=mat(0x6fa64a,0.9);inst(g,gm,5000,(i,o)=>{const c=Math.floor(i/7);let cx,cz;
   const r1=Math.sin(c*12.9898)*43758.5453,r2=Math.sin(c*78.233)*12345.678,fx=r1-Math.floor(r1),fz=r2-Math.floor(r2);const e=c%3;
   if(e===0){cx=-50+fx*96;cz=fz<0.5?R(44,50):R(-66,-60)}else if(e===1){cx=fx<0.5?R(-52,-46):R(42,48);cz=-64+fz*112}else{cx=-50+fx*96;cz=-64+fz*112;if(!free(cx,cz,0)||Math.random()<0.6){cx=-50+fx*96;cz=fz<0.5?R(45,49):R(-65,-61)}}
   o.position.set(cx+R(-0.25,0.25),0,cz+R(-0.25,0.25));o.rotation.set(R(-0.35,0.35),R(0,6),R(-0.35,0.35));const s=R(0.6,1.4);o.scale.set(s,s,s)})}
 // boundary stones (horoi) where the roads enter the square: 'I am the boundary of the Agora'
 for(const [x,z] of [[-31.5,-32.5],[-40,38],[44,-60]]){mesh(new THREE.BoxGeometry(0.5,1.1,0.36),M.marble,x,0.55,z)}}
window.__WAY=[[-70,62],[-38,41],[-2,13],[48,-75]];M.path.color.setHex(0xe2e4ea);setTimeout(()=>M.path.color.setHex(0xe2e4ea),4000);
// west side, facing east
stoa({x:-28,z:26,len:12,depth:6,n:6,rot:Math.PI/2,glb:"m/stoa_basileios.glb"});blk(-35,-27,19,33);                  // Stoa Basileios, the King's porch
stoa({x:-29,z:11,len:20,depth:7,n:9,rot:Math.PI/2,glb:"m/stoa_zeus.glb"});blk(-37,-28,0,22);                    // Stoa of Zeus Eleutherios
const PNT={blue:mat(0x2a4f8a,0.6),ochre:mat(0xc99a4a,0.7)};const temple=(X,Y,Z,rot,w,l,nf,ns,ch,cs)=>{const T=new THREE.Group();T.position.set(X,Y,Z);T.rotation.y=rot;scene.add(T);const A=(geo,m,x,y,z)=>{const o=new THREE.Mesh(geo,m);o.position.set(x,y,z);o.castShadow=true;o.receiveShadow=true;T.add(o);return o};
  const st=M.marble;for(let k=0;k<3;k++)A(new THREE.BoxGeometry(w+1.5-k*0.5,0.22,l+1.5-k*0.5),st,0,0.11+k*0.22,0);const b=0.66,sh=doricShaft(ch);
  const col=(x,z)=>A(sh,M.column,x,b+ch/2,z).scale.set(cs,1,cs);
  if(ns>0){for(let i=0;i<nf;i++)for(const z of[-l/2,l/2])col(-w/2+i*w/(nf-1),z);for(let i=1;i<ns-1;i++)for(const x of[-w/2,w/2])col(x,-l/2+i*l/(ns-1))}
  else for(let i=0;i<nf;i++)col(-w/2+i*w/(nf-1),l/2);
  A(new THREE.BoxGeometry(w-1.6,ch,ns>0?l-3:l-2.2),ashlar(0xe8dccb,{rows:7,cols:3}),0,b+ch/2,ns>0?0:-1.1);
  A(new THREE.BoxGeometry(w+0.8,0.6,l+0.8),st,0,b+ch+0.3,0);A(new THREE.BoxGeometry(w+0.8,0.55,l+0.8),PNT.ochre,0,b+ch+0.88,0);
  for(const z of[-l/2-0.41,l/2+0.41])for(let i=0;i<Math.round(w*1.4);i++)A(new THREE.BoxGeometry(0.28,0.5,0.06),PNT.blue,-w/2+0.3+i*(w-0.6)/(Math.round(w*1.4)-1),b+ch+0.88,z);
  A(new THREE.BoxGeometry(w+1.2,0.25,l+1.2),st,0,b+ch+1.28,0);const rh=w*0.16,y0=b+ch+1.4;
  for(const z of[-1,1]){const s2=new THREE.Shape();s2.moveTo(-w/2-0.6,0);s2.lineTo(w/2+0.6,0);s2.lineTo(0,rh);s2.lineTo(-w/2-0.6,0);const pg=new THREE.ExtrudeGeometry(s2,{depth:0.5,bevelEnabled:false});pg.translate(0,0,-0.25);A(pg,st,0,y0,z*(l/2+0.35));
    const tg=new THREE.ExtrudeGeometry(s2,{depth:0.1,bevelEnabled:false});tg.scale(0.8,0.7,1);A(tg,PNT.blue,0,y0+0.12,z*(l/2+0.62))}
  for(const sd of[-1,1]){const L=Math.hypot(w/2+0.7,rh),ang=Math.atan2(rh,w/2+0.7);const r=new THREE.BoxGeometry(L,0.22,l+1.4);r.translate(-sd*L/2,0,0);r.rotateZ(-sd*ang);A(r,smat("greek","roofM"),sd*(w/2+0.7),y0+0.1,0)}
  return T};
placeGLB("m/apollo_patroos.glb",-31.5,0,-1.5,0,0.63);blk(-35,-28,-5.5,2.5);addBox(-35,-28,-5,2);  // Apollo Patroos (a small prostyle temple)
// its two wings project toward the square, each with a temple-like front
placeGLB("m/zeus_wing.glb",-27.5,0,22.2,0,0.683);placeGLB("m/zeus_wing.glb",-27.5,0,-0.2,0,0.683);addBox(-30.5,-25.2,20,24.4);addBox(-30.5,-25.2,-2.4,2);
placeGLB("m/bouleuterion_porch.glb",-34,0,-12,0,0.736);blk(-40,-28,-18,-6);addBox(-40,-28.5,-17.5,-6.5);   // the Old Bouleuterion and Metroon
bldg({x:-45,z:-12,rot:Math.PI/2,w:12,d:10,floors:1,style:"greek",col:0xe0d2b6});addBox(-50,-40.2,-18,-6);   // the New Bouleuterion, behind
// the monument of the Eponymous Heroes: a long base with the ten bronze heroes; the altar of Zeus Agoraios
{const b=ashlar(0xe6dccb,{rows:1,cols:6});mesh(new THREE.BoxGeometry(1.6,1.2,9),b,-25,0.6,-19);addBox(-25.9,-24.1,-23.6,-14.4);
 for(let k=0;k<10;k++){const y=1.2;mesh(new THREE.CylinderGeometry(0.16,0.2,1.5,8),mat(0x7a5a30,0.4,{metalness:0.7}),-25,y+0.75,-23+k*0.9);mesh(new THREE.SphereGeometry(0.17,10,8),mat(0x7a5a30,0.4,{metalness:0.7}),-25,y+1.62,-23+k*0.9)}
 placeGLB("m/altar.glb",-21,0,-12,Math.PI/2,0.75);addBox(-22.4,-19.6,-14,-10)}   // altar of Zeus Agoraios (blender/altar.py)
// the house of Simon the shoemaker at the south-west boundary stone, where Socrates sat and talked; the Strategeion beyond the road
placeGLB("m/ghouse_a.glb",-31,0,-34,Math.PI/4,[0.8,1,0.8]);addBox(-34,-28,-37,-31);mesh(new THREE.BoxGeometry(0.5,1.1,0.4),M.marble,-27.5,0.55,-33);
bldg({x:-50,z:-36,rot:Math.PI/2+0.6,w:10,d:9,floors:1,style:"greek",col:0xd6c3a0});   // the New Bouleuterion, where the Council of 500 met, with its columned porch
// Tholos, where the prytaneis ate and slept: a round building with a cone roof
{const x=-37,z=-25;placeGLB("m/tholos.glb",x,0,z,0,1);colliders.circ.push([x,z,6.6]);addBox(x+6,x+8.6,z-1.8,z+1.8);blk(x-7,x+7,z-7,z+7)}   // modelled in Blender (blender/tholos.py)
// Kolonos Agoraios with the Hephaisteion, the best-preserved Doric temple in Greece, looking down on the square
{const h=new THREE.Mesh(new THREE.SphereGeometry(1,48,20,0,Math.PI*2,0,Math.PI/2),M.grass);h.scale.set(18,7,28);h.position.set(-62,0,4);h.receiveShadow=true;scene.add(h);
 for(let k=-2;k<=2;k++)colliders.circ.push([-62,4+k*9,15]);blk(-80,-46,-26,34);
 placeGLB("m/hephaisteion.glb",-60,6.95,4,0,0.62);   // modelled in Blender at real size (blender/doric_temple.py), scaled to the map
 [[-50,-14],[-49,16],[-66,-18],[-68,20],[-54,24],[-55,-22]].forEach(([x,z])=>cypress(x,z,rnd(5,6.5)))}
// north side: the Stoa Poikile, the Painted Stoa, facing south across the Way
stoa({x:-10,z:36,len:22,depth:7,n:10,wall:M.sky,rot:Math.PI-0.41,glb:"m/stoa_poikile.glb"});blk(-22,2,30,46);
{const c=document.createElement("canvas");c.width=1024;c.height=256;const g=c.getContext("2d");g.fillStyle="#fff4dc";g.fillRect(0,0,1024,256);
 for(let i=0;i<26;i++){const x=20+i*39,y=150+Math.sin(i)*20;g.fillStyle=["#e8826a","#4c8fd6","#f2c14e","#5fb548"][i%4];g.beginPath();g.arc(x,y-40,14,0,6.3);g.fill();g.fillRect(x-10,y-26,20,40)}
 g.strokeStyle="#f2c14e";g.lineWidth=10;g.strokeRect(5,5,1014,246);const t=new THREE.CanvasTexture(c);t.encoding=THREE.sRGBEncoding;
 const m=mesh(new THREE.PlaneGeometry(19,3.2),mat(0xffffff,0.9,{map:t}),-10+Math.sin(-0.41)*6.65,3.1,36+Math.cos(-0.41)*6.65,false,true);m.rotation.y=Math.PI-0.41}
// Altar of the Twelve Gods, the point from which all distances in Attica were measured
{const x=-14,z=14,lime=ashlar(0xe6dcc6,{rows:3,cols:4}),relief=ashlar(0xf0e8d6,{rows:1,cols:2});
 const seg=(cx,cz,w,d)=>{B(new THREE.BoxGeometry(w,0.18,d),lime,cx,0.09,cz,0,0,0,1,1,1);B(new THREE.BoxGeometry(w-0.06,0.62,d-0.04),relief,cx,0.49,cz,0,0,0,1,1,1);
   B(new THREE.BoxGeometry(w+0.12,0.1,d+0.14),M.marble,cx,0.85,cz,0,0,0,1,1,1);const L=Math.max(w,d),n=Math.max(1,Math.round(L/1.5));for(let k=0;k<=n;k++){const t=-L/2+k*L/n;B(new THREE.BoxGeometry(w>d?0.22:d+0.06,0.8,w>d?d+0.06:0.22),lime,cx+(w>d?t:0),0.4,cz+(w>d?0:t),0,0,0,1,1,1)}};
 for(const [dx,dz,w,d] of [[0,3,6,0.3],[-3,0,0.3,6],[3,0,0.3,6]]){seg(x+dx,z+dz,w,d);addBox(x+dx-w/2,x+dx+w/2,z+dz-d/2-0.1,z+dz+d/2+0.1)}
 for(const sx of[-1.9,1.9]){seg(x+sx,z-3,2.2,0.3);addBox(x+sx-1.1,x+sx+1.1,z-3.2,z-2.8)}
 mesh(rbox(1.6,1.1,1.1,0.12),M.marble,x,0.55,z+0.6);addBox(x-0.9,x+0.9,z,z+1.2);blk(x-3.5,x+3.5,z-3.5,z+3.5)}
// south side: the Heliaia (the great law court enclosure), South Stoa I, the Southeast Fountain House
{const x=-25,z=-47,W=12,D=12,wm=ashlar(0xd9cbb0,{rows:5,cols:6});const wall=(cx,cz,w,d)=>{mesh(new THREE.BoxGeometry(w,3.6,d),wm,cx,1.8,cz);mesh(new THREE.BoxGeometry(w+0.3,0.25,d+0.3),M.marble,cx,3.7,cz);addBox(cx-w/2,cx+w/2,cz-d/2,cz+d/2)};
 wall(x,z-D/2,W,0.7);wall(x-W/2,z,0.7,D);wall(x+W/2,z,0.7,D);wall(x-W/4-1.2,z+D/2,W/2-2.4,0.7);wall(x+W/4+1.2,z+D/2,W/2-2.4,0.7);
 for(const sx of[-1,1])mesh(new THREE.CylinderGeometry(0.4,0.45,3.6,16),M.column,x+sx*2,1.8,z+D/2);blk(x-W/2,x+W/2,z-D/2,z+D/2)}
stoa({x:-3,z:-46,len:28,depth:7,n:12,rot:-0.13,glb:"m/stoa_south.glb"});blk(-18,12,-54,-44);
{const x=15,z=-52,len=8;mesh(new THREE.BoxGeometry(len,4.2,0.5),M.cream,x,2.1,z-3.2);addBox(x-len/2,x+len/2,z-3.5,z-2.9);
 for(const sx of[-1,1]){mesh(new THREE.BoxGeometry(0.5,4.2,3.6),M.cream,x+sx*len/2,2.1,z-1.4);addBox(x+sx*len/2-0.3,x+sx*len/2+0.3,z-3.2,z+0.4)}
 for(let i=0;i<4;i++){const cx=x-len/2+1+i*(len-2)/3;mesh(new THREE.CylinderGeometry(0.32,0.36,3.6,16),M.column,cx,1.8,z+0.2);colliders.circ.push([cx,z+0.2,0.4])}
 mesh(rbox(len+0.4,0.5,4.2,0.1),M.marble,x,4.1,z-1.3);const rf=mesh(new THREE.BoxGeometry(len+0.8,0.24,4.8),M.tile,x,4.55,z-1.4);rf.rotation.x=0.18;
 mesh(rbox(len-1.2,0.7,1.4,0.12),M.marble,x,0.35,z-2.1);const w=mesh(new THREE.PlaneGeometry(len-1.6,1.1),M.water,x,0.66,z-2.1,false,true);w.rotation.x=-Math.PI/2;addBox(x-len/2+0.6,x+len/2-0.6,z-2.9,z-1.3);
 for(let i=0;i<3;i++){const sx=x-2.2+i*2.2;mesh(new THREE.SphereGeometry(0.18,12,10),M.gold,sx,1.9,z-2.85);const st=new THREE.Mesh(new THREE.CylinderGeometry(0.04,0.06,1.2,8),mat(0xbfe9ff,0.1,{transparent:true,opacity:0.7}));st.position.set(sx,1.25,z-2.7);scene.add(st)}blk(x-5,x+5,z-4,z+1)}
// the Mint in the south-east corner, a square workshop court
bldg({x:24,z:-54,rot:0,w:9,d:9,floors:1,style:"greek",col:0xd8c8a8});addBox(19.5,28.5,-58.5,-49.5);
// the town around the square: blocks of houses along lanes, all facing the Agora
const tree=(x,z,s)=>{const v=1+Math.floor(Math.random()*3),k=(s||1)*0.85;placeGLB("m/tree_plane"+v+".glb",x,0,z,Math.random()*6.28,k);colliders.circ.push([x,z,0.5*k])},   // Blender trees (blender/tree.py)
 olive=(x,z,s)=>{const v=1+Math.floor(Math.random()*3),k=(s||1)*1.1;placeGLB("m/tree_olive"+v+".glb",x,0,z,Math.random()*6.28,k);colliders.circ.push([x,z,0.45*k])};
const house=(x,z,w,d,h,rot)=>{const v=["a","a","b","c"][Math.floor(Math.random()*4)],f=0.9+Math.random()*0.2;   // Blender town houses (blender/greek_house.py)
 placeGLB("m/ghouse_"+v+".glb",x,0,z,rot,[f,1,f]);const c=Math.cos(rot),s=Math.sin(rot),hw=3.9*f,hd=3.3*f,ex=Math.abs(c)*hw+Math.abs(s)*hd,ez=Math.abs(s)*hw+Math.abs(c)*hd;addBox(x-ex,x+ex,z-ez,z+ez)};
// THE TOWN. Athens around the Agora was a dense web of courtyard houses wall to wall, in irregular blocks between narrow lanes,
// cut by the roads that ran out from the square: the Panathenaic Way to the Dipylon (NW) and up to the Acropolis (SE),
// the road to the Pnyx through the potters' and smiths' quarter (SW), the roads north to the Acharnian gate and east.
{const STR=[[-150,118,-47,49,7],[44,-66,62,-95,7],[-50,-64,-112,-150,4.5],[-28,-32,-50,-64,4.5],[10,-68,22,-150,4.5],[4,52,-8,150,5],[49,-12,150,-2,5],[38,51,92,104,4],[92,104,104,150,4],[-120,-40,-150,-48,4],[-96,40,-150,52,4],[-60,-90,-150,-100,3.5],[-20,100,-150,96,3.5],[60,120,150,118,3.5],[100,-60,150,-70,3.5],
  [-50,53,50,53,4.2],[51,52,51,-68,4.2],[-48,-70,48,-70,4.2],[-30,53,-46,104,3.5],[51,22,112,30,3.5],[51,-40,100,-58,3.5],[-20,-70,-34,-112,3.5],[30,53,40,112,3.2]];
 const dseg=(x,z,s)=>{const [ax,az,bx,bz]=s,dx=bx-ax,dz=bz-az,t=Math.max(0,Math.min(1,((x-ax)*dx+(z-az)*dz)/(dx*dx+dz*dz)));return Math.hypot(x-ax-t*dx,z-az-t*dz)};
 // ground of the town: beaten earth, and the streets as paths
 {const e=new THREE.Mesh(new THREE.PlaneGeometry(296,302),mat(0xffffff,1));photo(e.material,"earth",{rep:46,tint:0xd4c4a6});e.rotation.x=-Math.PI/2;e.position.set(-2.5,0.006,0);e.receiveShadow=true;e.raycast=()=>{};scene.add(e);window.__EARTH=e}
 for(const [x0,z0,x1,z1,w] of STR){const Ln=Math.hypot(x1-x0,z1-z0),g=new THREE.PlaneGeometry(w,Ln+w*0.5);g.rotateX(-Math.PI/2);const r=new THREE.Mesh(g,M.path);r.rotation.y=Math.atan2(x1-x0,z1-z0);r.position.set((x0+x1)/2,0.02,(z0+z1)/2);r.receiveShadow=true;r.raycast=()=>{};scene.add(r)}
 const occ=(x,z,r)=>{for(const b of colliders.box)if(x>b[0]-r&&x<b[1]+r&&z>b[2]-r&&z<b[3]+r)return true;for(const c of colliders.circ)if(Math.hypot(x-c[0],z-c[1])<c[2]+r)return true;
   for(const b of BLK)if(x>b[0]-r&&x<b[1]+r&&z>b[2]-r&&z<b[3]+r)return true;return false};
 const TR=window.__TR={sq:0,out:0,st:0,occ:0};const L={a:[],b:[],c:[],a_lo:[],b_lo:[],c_lo:[]},HW=3.75,HD=3.25;let n=0;
 // blocks: 2 houses deep, 3-5 wide, on a grid that turns a little from quarter to quarter; lanes of ~2.6 m between blocks
 for(let bz=-146,rz=0;bz<=146;bz+=13.1+2.4+Math.random()*1.2,rz++)for(let bx=-146+(rz%2)*5,w=0;bx<=140;bx+=w*7.35+2.4+Math.random()*1.4){w=3+Math.floor(Math.random()*3);
   const th=0.06*Math.sin(bx*0.031+1.3)+0.05*Math.cos(bz*0.027),c=Math.cos(th),s=Math.sin(th);const cx=bx+w*7.35/2;
   for(let row=0;row<2;row++)for(let k=0;k<w;k++){const lx=(k-(w-1)/2)*7.35,lz=(row-0.5)*6.55,x=cx+lx*c+lz*s+(Math.random()-0.5)*0.2,z=bz-lx*s+lz*c;
     if(x>-56&&x<53&&z>-71&&z<55){TR.sq++;continue}                                  // the open square and its stoas
     if(x<-142||x>138||z<-145||z>146||Math.hypot(x-110,z-130)<42){TR.out++;continue}                                  // the hills begin
     if(Math.hypot((x-70)/90,(z+150)/60)<1.05)continue;                     // the Acropolis rock
     if(STR.some(q=>dseg(x,z,q)<q[4]/2+3.5)){TR.st++;continue}                       // keep the streets open
     if(occ(x,z,0.4)){TR.occ++;continue}
     if(Math.random()<0.07)continue;                                        // here and there an open yard or garden
     const v=Math.random(),key=v<0.5?"a":v<0.78?"b":"c",f=0.94+Math.random()*0.1,ry=th+(row?0:Math.PI),hy=key==="b"?1:0.9+Math.random()*0.25;
     const hi=x>-72&&x<69&&z>-87&&z<71;(hi?L[key]:L[key+'_lo']).push([x,0,z,ry,f,hy,f]);if(!hi&&(x<-98||x>94||z<-104||z>99))continue;const ex=Math.abs(c)*HW+Math.abs(s)*HD,ez=Math.abs(s)*HW+Math.abs(c)*HD;addBox(x-ex,x+ex,z-ez,z+ez);n++}}
 for(const k in L)instGLB("m/ghouse_"+k+".glb",L[k]);window.__TOWN=n}
// market stalls on the open east side of the square, where the perishables were sold
stall(14,6,-1.2,"#e8826a","#fff4dc");stall(19,11,-1.0,"#4c8fd6","#fff4dc");stall(17,-7,-1.4,"#5fb548","#fff4dc");stall(21,-1,-1.3,"#f2c14e","#fff4dc");
[[13,7.6],[13.4,8.4],[18,12.6],[18.6,12],[15.6,-5.2],[20,0.6],[20.6,-0.2],[-25,17.5],[-24.6,18.3],[27,-23.6]].forEach(([x,z],i)=>{const m=mesh(ampG,i%4===3?M.blackclay:M.clay,x,0,z);m.scale.setScalar(rnd(1,1.4))});
// Kimon's plane trees along the Way, and small lawns of shade in the open square
{const W=window.__WAY;for(let q=1;q<3;q++){const [ax,az]=W[q],[bx,bz]=W[q+1],L=Math.hypot(bx-ax,bz-az),dx=(bx-ax)/L,dz=(bz-az)/L;for(let t=5;t<L-2;t+=15)for(const sd of[-1,1]){const x=ax+dx*t+dz*sd*5,z=az+dz*t-dx*sd*5;if(free(x,z,2.5)&&Math.hypot(x+24,z-24.5)>4&&Math.hypot(x+14,z-14)>5&&Math.hypot(x+20,z-19)>3&&Math.abs(x)<46&&z>-62)tree(x,z,rnd(0.95,1.2))}}}
[[16,17,4],[-12,-6,3.2],[26,-12,3.4],[-18,5,2.8],[6,-20,3]].forEach(([x,z,r])=>{const g=new THREE.Mesh(new THREE.CircleGeometry(r,40),M.grass);g.rotation.x=-Math.PI/2;g.position.set(x,0.028,z);g.receiveShadow=true;scene.add(g);
  edgeRing(x,z,r,1.4,"lawn",{inside:0.3,solid:0.15,y:0.03});tree(x+rnd(-0.6,0.6),z+rnd(-0.6,0.6),rnd(0.85,1.1))});
// beyond the town: olive groves, cypresses, the green flank of the hills
for(let i=0;i<26;i++){const a=i/26*Math.PI*2+rnd(-0.08,0.08),r=rnd(72,92);const x=Math.cos(a)*r,z=Math.sin(a)*r;if(Math.hypot(x-70,z+150)<90)continue;if(Math.abs(x)<92&&Math.abs(z)<98)continue;olive(x,z,rnd(1.1,1.6))}
for(let i=0;i<12;i++){const a=rnd(0,6.28),r=rnd(70,88);const x=Math.cos(a)*r,z=Math.sin(a)*r;if(Math.hypot(x-70,z+150)<90)continue;cypress(x,z,rnd(5,7.5))}
{const fl=new THREE.InstancedMesh(new THREE.SphereGeometry(0.09,8,6),mat(0xffffff,0.6),500);const m4=new THREE.Matrix4(),col=new THREE.Color();let k=0;
 for(let i=0;i<500;i++){let x,z;do{x=rnd(-90,90);z=rnd(-90,90)}while(Math.abs(x-1)<47&&Math.abs(z)<47||Math.abs(x)<66&&Math.abs(z)<66&&!(z>58||z<-66||x>66));m4.makeTranslation(x,0.12,z);fl.setMatrixAt(k,m4);fl.setColorAt(k,col.set([0xffffff,0xf2c14e,0xe8826a,0xc05a9e,0x7aa8f0][i%5]));k++}scene.add(fl)}
// Lykabettos to the north-east: a green hill with a pale rocky crown
{const g=new THREE.Group();g.position.set(110,0,130);scene.add(g);
 const rock=new THREE.IcosahedronGeometry(1,3);const p=rock.attributes.position;for(let i=0;i<p.count;i++){const v=new THREE.Vector3().fromBufferAttribute(p,i);if(v.y>0.55)v.y=0.55+(v.y-0.55)*0.6;p.setXYZ(i,v.x,v.y,v.z)}rock.computeVertexNormals();
 const r=new THREE.Mesh(rock,M.leaf2);r.scale.set(46,40,30);r.position.y=-4;g.add(r)}
fire(-14,14.6);mesh(new THREE.BoxGeometry(3.4,1.4,3.4),ashlar(0xd8ccb0,{rows:2,cols:2}),-20,0.7,19);addBox(-21.7,-18.3,17.3,20.7);fire(-26.5,20,0,"torch");fire(-26.8,3,0,"torch");fire(-14,31,0,"torch");fire(-4,27.5,0,"torch");fire(-21.5,-19,0,"torch");fire(11,-47.5,0,"torch");fire(-8,-40,0,"torch");
 ;
  // ---- the Acropolis on its rock to the south-east, the Parthenon on top: the view every Athenian in the Agora had ----
  {const rockM=mat(0xb0a48c,0.95);photo(rockM,"rock",{k:1,tint:0xd8ccb4});const marb=M.marble,X=70,Z=-150,TOP=34;
   // the rock: a lumpy mesa with steep cliffs, made from a displaced cylinder
   const g=new THREE.CylinderGeometry(52,78,TOP,48,8,false);const P=g.attributes.position;for(let k=0;k<P.count;k++){const x=P.getX(k),y=P.getY(k),z=P.getZ(k);const a=Math.atan2(z,x);
     const n=fbm(Math.cos(a)*3+y*0.05,Math.sin(a)*3,5)*10+fbm(x*0.05,z*0.05,9)*6;const r=Math.hypot(x,z);if(r>1){const f=(r+n*(0.3+0.7*(y+TOP/2)/TOP))/r;P.setX(k,x*f*(1.25));P.setZ(k,z*f*0.62)}if(y>TOP/2-0.1)P.setY(k,y+fbm(x*0.08,z*0.08,3)*1.2)}
   g.computeVertexNormals();g.translate(0,TOP/2,0);const worldUV=(G,s)=>{const Q=G.attributes.position,uv=new Float32Array(Q.count*2);for(let k=0;k<Q.count;k++){uv[k*2]=(Q.getX(k)+Q.getZ(k))/s;uv[k*2+1]=Q.getY(k)/s}G.setAttribute("uv",new THREE.BufferAttribute(uv,2))};worldUV(g,9);
   const rock=new THREE.Mesh(g,rockM);rock.position.set(X,-2,Z);rock.receiveShadow=true;scene.add(rock);
   // the fortification wall along the edge of the summit
   for(let k=0;k<40;k++){const a=k/40*Math.PI*2;const x=X+Math.cos(a)*60,z=Z+Math.sin(a)*28.5;const w=mesh(new THREE.BoxGeometry(10,8,2.4),ashlar(0xcdbf9f,{rows:4,cols:3}),x,TOP-1.5,z,true,true);w.rotation.y=-a+Math.PI/2}
   // the Parthenon: 8 x 17 Doric columns on a three-step stylobate, entablature with triglyphs, pediments, a marble-tiled roof
   const px=X-6,pz=Z+2,pw=31,pl=70,cy=TOP+1.4,ch=10.4,base=new THREE.Group();base.position.set(px,0,pz);base.rotation.y=0.08;scene.add(base);const A=(geo,m,x,y,z)=>{const o=new THREE.Mesh(geo,m);o.position.set(x,y,z);o.castShadow=true;o.receiveShadow=true;base.add(o);return o};
   {const pod=mesh(new THREE.BoxGeometry(76,8,36),rockM,px,TOP-4.55,pz,true,true);pod.rotation.y=0.08}const shaft=doricShaft(ch);placeGLB("m/parthenon.glb",px,TOP-0.6,pz,0.08,1);   // Blender, real size: 8 x 17 Doric columns (blender/doric_temple.py)
   // the Erechtheion and the bronze Athena Promachos beside it
   A(new THREE.BoxGeometry(12,7,22),ashlar(0xe6dccb,{rows:8,cols:4}),-34,TOP+3,-14).rotation.y=0.1;for(let i=0;i<6;i++)A(new THREE.CylinderGeometry(0.45,0.5,7,16),marb,-40+i*2.4,TOP+3.4,-2.5);
   A(new THREE.CylinderGeometry(0.9,1.4,4,12),marb,-18,TOP+2,6);const ath=A(new THREE.ConeGeometry(1.1,9,10),mat(0x8a6a3a,0.4,{metalness:0.7}),-18,TOP+8.5,6);
   // the Propylaia gateway at the west end, with the ramp climbing to it
   for(let i=0;i<6;i++)A(shaft,marb,-62,TOP-1.2,-11+i*4.4).scale.set(2.4,1,2.4);A(new THREE.BoxGeometry(6,2,24),marb,-62,TOP+ch-1.2+1,-0);
   const ramp=new THREE.BoxGeometry(60,1,9);ramp.rotateZ(0.42);A(ramp,mat(0xb8a888,0.95),-92,TOP/2-3,4)}
 }},
 startNode(id,st,NPC){const F=st.followers||[];
  if(id==="guard")return F.includes("guard")?"g30":!st.seen.guard?"g1":st.cards.includes("dilemma")?"g20":"g9";
  if(id==="woman")return F.includes("woman")?"w30":!st.seen.woman?"w1":st.cards.includes("ignorance")?"w20":"w9";
  if(id==="socrates")return st.stage===0?"a3":st.stage===1?"s9":F.includes("socrates")?"s30":"s20";
  if(id==="euthyphro")return st.stage===1&&!NPC.euthyphro.walk?"c2":null},
 act(a,st,NPC){if(a==="euthArrive"){st.stage=1;const e=NPC.euthyphro;e.g.visible=true;e.g.position.set(-12,0,18);e.walk={pts:[[-22.6,22.4]],i:0}}
  if(a==="euthLeave"){const e=NPC.euthyphro;e.walk={pts:[[-14,14],[0,0],[16,-16]],i:0,hide:true}}},
 restore(st,NPC){const e=NPC.euthyphro;e.walk=null;if(st.stage===1){e.g.visible=true;e.g.position.set(-22.6,0,22.4)}else e.g.visible=false},
 goalText(st){if(st.stage<2)return GOALS[st.stage];const F=st.followers||[];if(F.length>=3)return"";return"Win people over to your school ("+F.length+"/3)"},
 goalTarget(st,NPC){if(st.stage===0)return NPC.socrates;if(st.stage===1)return NPC.euthyphro;const F=st.followers||[];
  const want=["socrates","woman","guard"].filter(id=>!F.includes(id)&&NPC[id]&&(id!=="woman"||st.cards.includes("ignorance"))&&(id!=="guard"||st.cards.includes("dilemma")));
  let best=null,bd=1e9;want.forEach(id=>{const n=NPC[id],d=Math.hypot(n.g.position.x-st.px,n.g.position.z-st.pz);if(d<bd){bd=d;best=n}});return best},
 endItems:[["Weeks later","Socrates stood before a jury of 501 Athenians. He didn’t beg. He questioned his accuser, Meletus, the same way you questioned Euthyphro."],["The verdict","Guilty, by roughly 280 votes to 221. If about 30 jurors had voted the other way, he would have walked free."],["The penalty","Asked to propose his own punishment, he suggested free meals for life, the honour Athens gave its benefactors. The jury sentenced him to death, by an even larger margin."],["A month on","His friends arranged an escape. He refused, and drank hemlock in prison, talking philosophy to the end."],["Why we know","Socrates never wrote a word. His student Plato wrote these conversations down, including this one, the <i>Euthyphro</i>."]],
 endQ:"The question you asked tonight is still argued over: is something right because a god, a law or a boss says so? Or do they say so because it’s right?",
 nextHTML:"<b style=\"font-family:Marcellus,serif;color:var(--clay2)\">Next · Daliang, about 320 BC</b><br>Two generations later and half a world away, a follower of Confucius asks a king why he must always talk about profit.",
 credits:"Dialogue adapted from Plato’s <i>Euthyphro</i>, <i>Laches</i> and <i>Apology</i>. You, the guard and the water-carrier are invented; the square is a reconstruction, and the vote counts are those usually given from Plato’s account.",
 travelTitle:"Ready to travel on",travelText:"Three people now ask better questions because of you. Time moves on: Carnuntum on the Danube, 171 AD, a frozen army camp and an emperor who writes notes to himself at night. Your ideas come with you.",
 next:"liang.html",meterLabel:"Euthyphro’s patience"};
})();
