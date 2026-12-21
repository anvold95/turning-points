window.ERA=(function(){
const g=(p)=>'<circle cx="32" cy="32" r="26" fill="none" stroke="#d0703f" stroke-width="2"/>'+p;
const CARDS={
 control:{title:"Up to you, or not?",tag:"Epictetus and Marcus Aurelius",body:"Sort every worry into two piles. Your own judgements, choices and efforts are up to you. Weather, plague, other people and the past are not. Most misery comes from mixing the piles up.",glyph:g('<path d="M32 10v44" stroke="#e9a070" stroke-width="3"/><circle cx="21" cy="32" r="7" fill="#e9a070"/><circle cx="43" cy="32" r="7" fill="none" stroke="#e9a070" stroke-width="2"/>')},
 judgement:{title:"It’s your judgement that hurts",tag:"Marcus Aurelius, Meditations",body:"If something outside you troubles you, the pain isn’t in the thing itself but in your verdict about it. And a verdict is something you can take back.",glyph:g('<path d="M18 40l14-20 14 20z" fill="none" stroke="#e9a070" stroke-width="2"/><path d="M24 44h16" stroke="#e9a070" stroke-width="3"/>')},
 obstacle:{title:"The obstacle becomes the way",tag:"Marcus Aurelius, Meditations 5.20",body:"What stands in the way of acting can become the very way to act. A setback is material: it’s the thing you now get to practise patience, courage or fairness on.",glyph:g('<rect x="26" y="20" width="12" height="24" fill="#e9a070"/><path d="M12 32h12M40 32h12M46 26l6 6-6 6" stroke="#e9a070" stroke-width="2" fill="none"/>')}
};
const WHO={M:"Marcus Aurelius",G:"Galen",L:"Lucius",V:"Marcomannic envoy"};
const NPCOF={M:"marcus",G:"galen",L:"lucius",V:"envoy"};
const NODES={
 i1:{who:"N",t:"Time moves on. Your school outlived you: its questions were copied out, argued over and carried across the sea by Greek teachers.",next:"i2"},
 i2:{who:"N",t:"Carnuntum, on the Danube. Winter, 171 AD. The Roman army is camped against the Marcomanni, and the plague has followed it here.",next:"i3"},
 i3:{who:"N",t:"You arrive as a Greek teacher. Rumour says the emperor himself reads philosophy in his tent at night.",exit:true},
 l1:{who:"L",t:"Halt. No one sees the emperor. Greek? Another philosopher. The last one told me my brother’s death was ‘nothing to me’. Nothing! He drowned under the ice last week.",choices:[["I’m sorry. That isn’t nothing.","l2"],["Maybe the philosopher meant something else.","l3"]]},
 l2:{who:"L",t:"…Thanks. If you want Caesar, see the doctor, Galen. He decides who’s fit to go near the emperor. Everyone’s afraid of the plague.",act:"toGalen",exit:true},
 l3:{who:"L",t:"Then he should have said it. Go and see Galen if you want the emperor. He’s in the hospital tent.",act:"toGalen",exit:true},
 l9:{who:"L",t:"Galen’s tent is the big one with the smoke. Go on.",exit:true},
 g1:{who:"G",t:"Ah, a Greek! Finally someone civilised. I am Galen. I know more about the body than any man alive. The plague? Bad air and an excess of black bile. I have never been wrong.",retry:"He waits for you to be impressed.",choices:[
   ["Then why are people still dying?","g2"],
   ["Which cases don’t fit your theory? A doctor who knows where his knowledge ends can find out more.","g4",0,"ignorance"],
   ["You’ve cut open apes, not people. Is a human body really the same?","g4",0,"counter"]]},
 g2:{who:"G",t:"Because they don’t follow my instructions!",next:"g3"},
 g3:{who:"N",t:"He has an answer for everything. What did Socrates do with men like this?",next:"g1"},
 g4:{who:"G",t:"…Hm. There are cases that don’t fit. Men who never breathed the marsh air and still burned with fever. I’ve been ignoring them.",next:"g5"},
 g5:{who:"G",t:"You argue like the old Athenians. Odd, in a soldier’s camp. Caesar will want to meet you. Go, and send for me when you’ve found more cases that don’t fit. I want to learn your method.",act:"toMarcus",exit:true},
 g9:{who:"G",t:"Caesar is in the big red tent. Don’t tire him.",exit:true},
 g20:{who:"G",t:"I’ve started keeping notes on every patient who doesn’t fit my theory. It’s humiliating. And fascinating. Count me in your school.",act:"follow:galen",exit:true},
 g30:{who:"G",t:"Seventeen new cases that don’t fit. I’m becoming a better doctor out of pure embarrassment.",exit:true},
 m1:{who:"N",t:"The emperor of Rome sits at a camp table, writing by lamplight. Not a letter. Notes to himself.",next:"m2"},
 m2:{who:"M",t:"Galen says you argue like Socrates. Sit. I have an hour before the scouts report. Tell me: what’s troubling you tonight?",choices:[["The cold. The plague. A soldier at the gate who wants revenge.","m3"],["Nothing. I’m fine.","m3b"]]},
 m3b:{who:"M",t:"Nobody in this camp is fine. Try again.",next:"m2"},
 m3:{who:"M",t:"Let’s sort those. Which of them is in your power?",choices:[["None of them. That’s why they’re troubling.","m4a"],["Whether I stay calm about them.","m4b"]]},
 m4a:{who:"M",t:"Not quite. The plague isn’t in your power. The cold isn’t. But what you do about them, and what you think of them, is.",next:"m5"},
 m4b:{who:"M",t:"Yes. That one is yours. Everything else, the cold, the plague, other men, belongs to the world.",next:"m5"},
 m5:{who:"M",t:"Epictetus, a man who was once a slave, taught this. Some things are up to us: our judgements, our choices, our efforts. Everything else is not.",card:"control",next:"m6"},
 m6:{who:"M",t:"A harder one. The soldier at the gate was rude to you, wasn’t he? Did his words harm you?",choices:[["Yes, they stung.","m7a"],["No. He was grieving.","m7b"]]},
 m7a:{who:"M",t:"Did the words hurt, or what you told yourself about them? ‘He thinks I’m a fool, and that’s terrible.’ The words were air. The second part was you.",next:"m8"},
 m7b:{who:"M",t:"Exactly. You chose how to see it, so it didn’t hurt. Most people never notice they’re choosing.",next:"m8"},
 m8:{who:"M",t:"I write this down every night so I don’t forget it: if something outside troubles you, it isn’t the thing, it’s your judgement of it. And that you can wipe away, now.",card:"judgement",next:"m9"},
 m9:{who:"N",t:"Shouting outside. A soldier runs past the tent.",next:"m10"},
 m10:{who:"M",t:"The prisoners’ pen. It’s Lucius. His brother drowned, and tonight they brought in a Marcomannic envoy. Go. Not as my officer. As a teacher.",act:"crisis",exit:true},
 m11:{who:"M",t:"Go, quickly. The pen is by the river gate.",exit:true},
 c1:{who:"L",duel:"main",win:"c6",lose:"c1L"},
 c1L:{who:"N",t:"Lucius shoves you back. “Talk sense or get out of my way.” Breathe. Ask before you argue.",next:"c1"},
 c1old:{who:"L",meter:true,t:"Stay back, Greek! His people killed my brother. I’m going to make him pay.",retry:"His hand is still on his sword.",choices:[
   ["Revenge won’t bring your brother back.","c2",1],
   ["Your brother’s death isn’t in your power. What you do in the next minute is. What do you want it to be?","c4",0,"control"],
   ["Killing an envoy is a crime. They’ll execute you.","c3",1]]},
 c2:{who:"L",t:"Don’t you dare tell me what’s useless!",next:"c2b"},
 c2b:{who:"N",t:"True, but it sounded like a verdict. What did Marcus say was up to him?",next:"c1"},
 c3:{who:"L",t:"Let them!",next:"c2b"},
 c4:{who:"L",t:"I want… I want it to stop hurting.",retry:"He’s shaking.",choices:[
   ["It’s not him hurting you. It’s what you keep telling yourself: that someone has to pay. That’s yours to put down.","c6",0,"judgement"],
   ["Then hurt him, and see if it stops.","c5",1]]},
 c5:{who:"N",t:"Lucius takes a step forward. That was the wrong door to open.",next:"c4"},
 c6:{who:"L",t:"…He wasn’t even at the river. He’s a messenger.",next:"c7"},
 c7:{who:"V",t:"My brother also. At the river. The same ice.",next:"c8"},
 c8:{who:"N",meter:false,t:"For a moment the two men just look at each other. Then Lucius puts his sword away.",next:"c9"},
 c9:{who:"L",t:"I don’t know what to do now. Teach me, Greek. Whatever it is you do.",act:"follow:lucius",next:"c10"},
 c10:{who:"V",t:"I go home soon with Caesar’s answer. But first I learn these questions. My people argue too much with swords.",act:"follow:envoy",exit:true},
 stormL:{who:"L",t:"Enough talk! Get out of my way!",next:"stormL2"},
 stormL2:{who:"N",t:"A centurion shouts from the gate and Lucius freezes. You get one more chance.",refill:true,next:"c1"},
 f1:{who:"M",t:"You stopped a killing with nothing but questions. Lucius came to me. He wants to learn whatever you teach.",next:"f2"},
 f2:{who:"M",t:"Remember one more thing: what stands in the way becomes the way. The grief that nearly made him a murderer can make him a better man. The obstacle is the training.",card:"obstacle",next:"f3"},
 f3:{who:"M",t:"I can’t join a school. I have a war. But your school will have a place in every camp I command.",next:"f4"},
 f4:{who:"N",t:"Outside, the snow keeps falling on the tents. Somewhere a lamp is lit, and the emperor goes back to his notebook.",final:true},
 l30:{who:"L",t:"I still think about the river every day. But I think about it differently. Is that what you meant?",exit:true},
 v30:{who:"V",t:"Your questions are slower than swords. But they don’t leave widows.",exit:true},
 mm:{who:"M",t:"Keep teaching. The world needs more people who know what’s up to them.",exit:true}
};
const GOALS=["Find a way to the emperor","See Galen at the hospital tent","Speak with the emperor","Stop Lucius at the prisoners’ pen","Report to the emperor"];
const ST=0x4a5a7a;
return {key:"rome",props:[],photoWalls:["roof"],short:"Rome",chapter:"Chapter III · The Emperor’s Notebook",sub:"Carnuntum on the Danube, winter 171 AD",where:"Carnuntum, 171",
 note:"About 15 minutes · your ideas from Athens come with you",stepIn:"Step into the camp",start:[0,32,0],plot:{x:-27,z:-2},need:3,snow:true,dustColor:0xffffff,intro:"i1",
 duels:{main:{"who": "L", "name": "Lucius", "lives": 3, "rounds": [{"why":["Nothing done tonight can undo the past, so revenge can’t ‘make it right’. Only what you do next is in your power.", "Because revenge is always illegal in the army.", "Because his brother died bravely, so there’s nothing to avenge."],"claim": {"id": "x1", "t": "His people killed my brother. Making him pay will make it right."}, "open": "His hand is on his sword. The prisoners watch.", "qs": [{"q": "Was this man at the river when your brother died?", "a": {"id": "y1", "t": "No. He’s a messenger. He wasn’t at the river."}, "say": "…No. He came later, with a message."}, {"q": "Can anything you do tonight undo your brother’s death?", "a": {"id": "y2", "t": "Nothing can bring him back."}, "say": "Nothing. Nothing ever will."}, {"q": "How did your brother die?", "a": {"id": "y3", "t": "He held the line until the ice broke."}, "say": "Holding the line. Like a Roman."}], "pairs": [["x1", "y2"], ["x1", "y1"]], "learn": ["What is in your power", "The past isn’t. Your brother’s death can’t be made right by anything you do now. What you do next is yours."], "hint": "He wants to ‘make it right’. Can he?", "hint0": "Ask whether anything he does tonight can change what happened.", "scoff": "Words! Greek words!", "crack": "Then… then I have no choice. The anger won’t let me go."}, {"why":["He has put his anger down before when he judged it right. So the anger doesn’t decide; his judgement does.", "Because the emperor will punish him anyway.", "Because anger is just a feeling and feelings don’t exist."],"claim": {"id": "x2", "t": "I have no choice. My anger makes me do it."}, "qs": [{"q": "Yesterday, when the emperor told you to stand down, what did you do?", "a": {"id": "z1", "t": "I held back. I put my sword away when he ordered it."}, "say": "I obeyed. Of course I did."}, {"q": "What is it that keeps the anger burning? Him, or what you tell yourself about him?", "a": {"id": "z2", "t": "What I keep telling myself: someone has to pay."}, "say": "I keep saying it over and over: someone has to pay."}, {"q": "Do you hate all of them?", "a": {"id": "z3", "t": "Every one of them across that river."}, "say": "Every last one."}], "pairs": [["x2", "z1"], ["x2", "z2"]], "learn": ["Judgement", "It isn’t things that upset us but our judgements about them. Lucius has put his anger down before, so it doesn’t rule him."], "hint": "He says he has no choice. Has he ever chosen differently?", "hint0": "Ask what he did when the emperor ordered him to stand down.", "scoff": "You weren’t there!"}]}},
 claims:[{"kind": "poster", "x": -3, "z": 15, "rot": 2.498091544796509, "label": "The camp notice", "text": "The plague is punishment because the army neglected the gods.", "round": {"why":["If neglect caused it, the great sacrifices should have stopped it. Instead it spread tent by tent, like a disease passed between people.", "Because Jupiter isn’t real.", "Because soldiers never pray."],"claim": {"id": "c", "t": "The plague is punishment because the army neglected the gods."}, "open": "People nearby stop to listen.", "qs": [{"q": "Did last month’s great sacrifices stop the sickness?", "a": {"id": "a1", "t": "After the great sacrifices, the sickness spread faster than before."}, "say": "We sacrificed a hundred beasts. It got worse."}, {"q": "Who falls sick most often?", "a": {"id": "a2", "t": "Men crowded in the same tents fall ill together."}, "say": "The ones packed into the same tents."}, {"q": "Which gods are the soldiers neglecting?", "a": {"id": "a3", "t": "Mostly Jupiter, the priests say."}, "say": "Jupiter, mainly."}], "pairs": [["c", "a1"], ["c", "a2"]], "learn": ["Test the cause", "If neglect caused it, sacrifice should have stopped it. It didn’t, and it spreads tent by tent, like something passed from person to person."], "hint": "If the gods sent it for neglect, what should sacrifice have done?", "hint0": "Ask what happened after the sacrifices.", "scoff": "That’s not the same thing at all."}}, {"kind": "poster", "x": 2, "z": 18, "rot": -2.5702551737561663, "label": "Graffiti on a crate", "text": "A real emperor never doubts himself.", "round": {"why":["The emperor questions his own judgement every night and is still the emperor. Doubt is self-examination, not weakness.", "Because the graffiti was written by a bored soldier.", "Because he held the Danube."],"claim": {"id": "c", "t": "A real emperor never doubts himself."}, "open": "People nearby stop to listen.", "qs": [{"q": "What does the emperor do each night?", "a": {"id": "a1", "t": "He writes notes to himself questioning his own judgement."}, "say": "Scribbles in his tent every night. Arguing with himself."}, {"q": "Has he held the frontier?", "a": {"id": "a2", "t": "He has held the Danube for years against the tribes."}, "say": "Held the river for years."}, {"q": "Who wrote this?", "a": {"id": "a3", "t": "Some bored legionary."}, "say": "Bored legionary, probably."}], "pairs": [["c", "a1"]], "learn": ["Self-examination", "Marcus doubts and questions himself every night, and he’s the emperor. Doubting your own judgements isn’t weakness; it’s the Stoic practice."], "hint": "Look at what the emperor does every night.", "hint0": "Ask what the emperor does in his tent.", "scoff": "That’s not the same thing at all."}}],
 activities:[{"x": -9, "z": -15, "label": "Help Galen in the plague tent", "type": "sort", "title": "The plague tent", "sub": "Galen calls out what’s happening. Sort each into what is in your power and what isn’t. Act on the first, accept the second.", "lanes": ["In my power", "Not in my power"], "seconds": 7, "need": 8, "items": [{"t": "Boiling the camp’s drinking water", "lane": 0, "why": "You can do it, so do it."}, {"t": "The winter cold", "lane": 1, "why": "Not yours. Accept it, and dress for it."}, {"t": "Moving the sick out of the crowded tents", "lane": 0, "why": "Yours to do, and it slows the spread."}, {"t": "Whether the gods are angry", "lane": 1, "why": "Not yours to control, or even to know."}, {"t": "How you answer a frightened recruit", "lane": 0, "why": "Your words are always yours."}, {"t": "The emperor’s decision to march in spring", "lane": 1, "why": "Not your decision. Prepare, don’t fret."}, {"t": "Keeping a record of who falls ill and when", "lane": 0, "why": "Galen’s method: observe, write it down, learn."}, {"t": "A fever that has already gone too far", "lane": 1, "why": "Grieve, but don’t torture yourself over what you couldn’t change."}, {"t": "Your own fear tonight", "lane": 0, "why": "A Stoic twist: the fear arrives by itself, but your judgement about it is yours."}, {"t": "What the soldiers say about you", "lane": 1, "why": "Other people’s opinions belong to them."}], "winTitle": "Galen nods", "winText": "“You sort faster than my assistants. Act where you can, accept where you can’t. Your emperor would approve.”", "loseText": "“Again. Faster, and calmer. Fretting about the cold won’t warm anyone.”"}],
 cards:CARDS,hills:0xe9eef4,hillsFrom:105,who:WHO,npcof:NPCOF,nodes:NODES,goals:GOALS,looks:{},custom:{marcus:{file:"c_marcus",h:1.42,who:"M"},galen:{file:"c_galen",h:1.42,who:"G"},lucius:{file:"c_lucius",h:1.45,who:"L"},envoy:{file:"guard_chibi",h:1.6,who:"V",sink:0.045}},
 names:{galen:"Galen",lucius:"Lucius",envoy:"The envoy"},
 crisis:{"title":"A camp at the edge of panic","noun":"soldiers","total":480,"clock":8,"cause":"holding the line","against":"ready to break","roles":["A legionary","A camp cook","A standard-bearer","A laundress","A centurion","A wine seller","A sentry","A healer’s helper","A young recruit","A sutler"],"intro":"New: the plague has the cohort close to breaking. Walk up to the soldiers and use an idea on what they say.","use":{"control":{"fits":"against rage at what no one can change","ask":"Is that up to you, or not?"},"judgement":{"fits":"against “this is unbearable”","ask":"Is it the thing that hurts, or your verdict on it?"},"obstacle":{"fits":"against “so nothing can be done”","ask":"What could this setback be used for?"}},"claims":[{"t":"The plague takes who it takes. I can’t sleep for counting the dead.","weak":"control","you":"Who the fever takes isn’t up to you. Whether the water is boiled and the sick are fed is. Which pile are you counting?","win":"The water. The watch. Those I can do. I’ll count those instead."},{"t":"Carrying corpses is a disgrace for a soldier. It’s unbearable.","weak":"judgement","you":"The carrying is weight on your shoulder. ‘Disgrace’ is a verdict you added. What if it is the last service to a comrade?","win":"A last service. Put like that, I can lift it."},{"t":"With half the cohort sick we can’t hold the wall. So why try?","weak":"obstacle","you":"Half a cohort can’t hold it the old way. So the sickness forces a new way: shorter watches, signal fires, the walking wounded as lookouts.","win":"Use what we have left. The obstacle draws the plan."},{"t":"The gods sent this. I’m furious with them.","weak":"control","you":"Whether the gods sent it is not yours to settle. What you do in this hour is.","win":"…Then I’ll stop arguing with the sky and go and relieve the gate."},{"t":"The Germans are laughing at us across the river. I can’t stand it.","weak":"judgement","you":"Their laughter is noise across water. The sting is your opinion that it matters. Take the opinion back.","win":"Noise across water. Ha. Let them laugh at a wall that still stands."},{"t":"The surgeon is dead. Now nobody can treat the wounded.","weak":"obstacle","you":"Galen needs hands. Every man who learns to bind a wound this week is a surgeon’s mate for life.","win":"So the loss makes us learn. I’ll go to the tent."},{"t":"My brother died at Aquileia and I wasn’t there. I should have been.","weak":"control","you":"The past is the clearest case of what isn’t up to you. What is: how you carry his name from here.","win":"From here. Yes. He would want the wall held."},{"t":"This posting is a punishment. Mud, fever, barbarians.","weak":"judgement","you":"Mud is mud. ‘Punishment’ is what you call it. The emperor sleeps in the same mud and calls it his post.","win":"He does sleep here. All right. A post, then."},{"t":"The supply boats are stuck in the ice. We’re finished.","weak":"obstacle","you":"Ice that stops boats will carry sledges. What stands in the way becomes the way.","win":"Sledges over the ice! Fetch the carpenters."}],"ally":"I’m staying at my post. Talk to the ones who are wavering.","call":"The night horn sounds. The cohort musters by torchlight, and every man must decide where he stands.","count":"The centurions walk the ranks and count who answers…","early":"Sound the muster now?","callBtn":"Sound the muster","verdicts":[{"min":0.5,"flag":"held","good":1,"insight":3,"title":"The camp holds","text":"{a} answer the muster, {b} do not. The wall is manned through the night. Marcus writes one line in his notebook and shows it to you: “What we do now echoes.”"},{"min":0.44,"flag":"sullen","good":0,"insight":2,"title":"A sullen quiet","text":"{a} answer, {b} do not. Too few for comfort, enough to hold till morning. The ones you spoke to stand a little straighter than the rest."},{"min":0,"flag":"broke","good":0,"insight":1,"title":"The Second Cohort breaks","text":"{a} answer, {b} do not. Men slip away toward the river in the dark. But a handful who meant to run are still at the wall at dawn."}],"history":"The Antonine Plague killed perhaps a tenth of the empire. Marcus Aurelius spent most of his remaining years on the Danube, writing the notes we call the Meditations.","names":["Varro","Prisca","Cassius","Mela","Rufus","Tertia","Ammianus","Chloe","Felix","Sabina"]},
 life:{"game":"dice","coin":"sesterces","voiceName":"The inner citadel","local":"a soldier’s cloak","goods":[["a hard biscuit",1,""],["a cup of sour wine",1,"d"],["a soldier’s wool cloak",4,"w"],["a strip of clean linen",2,""],["a handful of olives",1,""],["a hooded cloak",5,"c"]],"voice":{"hit":"He did not hurt you. Your judgement did, and then your hand.","steal":"What is not good for the hive is not good for the bee.","bribe":"A bought loyalty holds until the next purse.","give":"Do it, and don’t look round to see who noticed.","push":"You were made to work with him, like two hands.","sorry":"The best revenge is not to be like that. Start with yourself."}},
 citizens:{"echo":{"athens":["They say Athens once acquitted its gadfly. Imagine a city that listens.","Athens killed Socrates for asking questions. The emperor reads him anyway."]},"echo":{"athens":["They say Athens once acquitted its gadfly. Imagine a city that listens.","Athens killed Socrates for asking questions. The emperor reads him anyway."]},"models":["cit_rome_m","cit_rome_w"],"greet":["Ave.","Keep your distance, friend. The sickness.","Salve, stranger.","Password? …Never mind."],"gossip":[["Three more from the Second Cohort this morning. The plague doesn’t salute.",0],["The emperor writes in his tent at night. In Greek. To himself.",1],["He says: you have power over your mind, not over events.",1],["Easy to be a Stoic in a purple cloak.",-1],["Galen cuts open apes to learn about men. The priests don’t like it.",0],["He sold palace treasures to pay for this war instead of taxing us. I’ll say that for him.",1],["Philosophy won’t hold the Danube.",-1],["What stands in the way becomes the way. I heard him say it.",1],["We doubled the sacrifices and the fever doubled too.",0]],"n":10},
 npcs:[{id:"lucius",who:"L",x:3,z:24,rot:Math.PI},{id:"galen",who:"G",x:-11,z:17.4,rot:0.6},{id:"marcus",who:"M",x:12,z:16.6,rot:0},{id:"envoy",who:"V",x:-6,z:-37.5,rot:-1.2}],
 build(H){with(H){
  const snow=mat(0xf4f7fb,0.95,{map:tex(256,(g2,S)=>{g2.fillStyle="#f4f7fb";g2.fillRect(0,0,S,S);for(let i=0;i<700;i++){g2.fillStyle=["#e6edf6","#ffffff","#dfe7f2"][i%3];g2.beginPath();g2.ellipse(Math.random()*S,Math.random()*S,rnd(4,10),rnd(2,6),Math.random()*3,0,6.3);g2.fill()}},[40,40])});
  photo(snow,"snow",{rep:110,tint:0xffffff});const gr=new THREE.Mesh(new THREE.PlaneGeometry(300,300),snow);gr.rotation.x=-Math.PI/2;gr.receiveShadow=true;scene.add(gr);
  const mudM=mat(0xffffff,0.95,{map:tex(256,(g2,S)=>{g2.fillStyle="#9a8670";g2.fillRect(0,0,S,S);for(let i=0;i<900;i++){g2.fillStyle=["#8e7a64","#a3907a","#978470","#cfd3d6"][i%4==3&&Math.random()<0.6?0:i%4];g2.globalAlpha=0.55;g2.beginPath();g2.ellipse(Math.random()*S,Math.random()*S,rnd(2,7),rnd(1.5,4),Math.random()*3,0,6.3);g2.fill()}g2.globalAlpha=1;
    for(let i=0;i<40;i++){const x=S*0.3+Math.random()*S*0.4,y=Math.random()*S;g2.fillStyle="rgba(80,64,48,.55)";g2.beginPath();g2.ellipse(x,y,4,8,0.1,0,6.3);g2.fill()}},[1,12])});
  const mud=(photo(mudM,"mud",{rep:[1.6,24],tint:0xffffff}),new THREE.Mesh(new THREE.PlaneGeometry(5,80),mudM));mud.rotation.x=-Math.PI/2;mud.position.set(0,0.02,-3);mud.receiveShadow=true;scene.add(mud);
  const mud2=new THREE.Mesh(new THREE.PlaneGeometry(76,5),mudM);mud2.rotation.x=-Math.PI/2;mud2.position.set(0,0.021,-7);mud2.receiveShadow=true;scene.add(mud2);
  // the frozen Danube to the north and dark forest beyond
  const river=new THREE.Mesh(new THREE.PlaneGeometry(400,40),mat(0xbfe3f2,0.2,{metalness:0.1}));river.rotation.x=-Math.PI/2;river.position.set(0,0.03,-58);scene.add(river);
  for(let i=0;i<90;i++){const x=rnd(-140,140),z=rnd(-100,-82);const h=rnd(6,12);const t=mesh(new THREE.ConeGeometry(h*0.32,h,8),mat(0x3f6b4f,0.9),x,h/2,z,false,false);const c=mesh(new THREE.ConeGeometry(h*0.22,h*0.3,8),snow,x,h*0.88,z,false,false)}
  // the emperor's tent (praetorium) is built below with the other tents
  // toy tents, standards and camp clutter
  const canvasM=(()=>{const m=mat(0xe9dcc0,0.95,{side:THREE.DoubleSide});photo(m,"canvas",{k:2,tint:0xf4ecdc});return m})(),redM=mat(0xc0392b,0.85,{side:THREE.DoubleSide}),goldM=mat(0xf2c14e,0.4,{metalness:0.3});
  // leather panels with stitched seams (contubernium tents were sewn from goatskin panels)
  function hideMat(base,dark){const c=new THREE.Color(base);const cv=cvs(256,(g2,S)=>{const rows=4,cols=3,rh=S/rows,cw=S/cols;for(let r=0;r<rows;r++)for(let k=0;k<cols;k++){g2.fillStyle="#"+c.clone().offsetHSL(rnd(-.01,.01),rnd(-.05,.05),rnd(-.07,.05)).getHexString();g2.fillRect(k*cw+(r%2)*cw/2-cw,r*rh,cw*2,rh)}
      g2.strokeStyle="#"+new THREE.Color(dark).getHexString();g2.lineWidth=2;g2.setLineDash([5,4]);for(let r=0;r<=rows;r++){g2.beginPath();g2.moveTo(0,r*rh+2);g2.lineTo(S,r*rh+2);g2.stroke()}for(let r=0;r<rows;r++)for(let k=0;k<=cols;k++){const x=k*cw+(r%2)*cw/2;g2.beginPath();g2.moveTo(x,r*rh);g2.lineTo(x,r*rh+rh);g2.stroke()}
      const im=g2.getImageData(0,0,S,S);for(let y=0;y<S;y++)for(let x=0;x<S;x++){const n=fbm(x/18,y/18,3)*0.12;const i=(y*S+x)*4;for(let q=0;q<3;q++)im.data[i+q]*=1+n}g2.putImageData(im,0,0)});
    const m=mat(0xffffff,0.8,{map:ctex(cv),side:THREE.DoubleSide});m.userData.tile=1.6;photo(m,"leather",{k:0.28,tint:new THREE.Color(base).lerp(new THREE.Color(0xffffff),0.12).multiplyScalar(1.25)});return m}
  const hide=hideMat(0x8a5f3c,0x3a2414),hide2=hideMat(0x7a5236,0x2e1c10),linen=hideMat(0xe6dcc4,0x9a8a6a),redL=hideMat(0xa8352a,0x5a1a12),rope=mat(0xc9b48a,0.9),peg=mat(0x6a4a30,0.9),snowM=mat(0xf4f7fb,0.95);
  function tent(x,z,r,s,m){s=s||1;m=m||(Math.random()<0.5?hide:hide2);const bm=new THREE.Matrix4().compose(new THREE.Vector3(x,0,z),new THREE.Quaternion().setFromEuler(new THREE.Euler(0,r||0,0)),new THREE.Vector3(s,s,s));
    const L=3.0,hw=1.45,wh=0.55,rh=1.85;
    // walls + roof as one sewn skin (ridge tent with low side walls), end walls with door flaps
    B(prism([[-hw,0],[-hw,wh],[0,rh],[hw,wh],[hw,0],[hw-0.04,0],[hw-0.04,wh-0.02],[0,rh-0.05],[-hw+0.04,wh-0.02],[-hw+0.04,0]],L),m,0,0,0,Math.PI/2,0,0,1,1,1,bm);
    for(const sz of[-1,1])B(prism([[-hw,0],[-hw,wh],[0,rh],[hw,wh],[hw,0]],0.04),m,0,0,sz*(L/2-0.02),Math.PI/2,0,0,1,1,1,bm);
    B(prism([[-0.38,0],[0,1.45],[0.38,0]],0.02),mat(0x1e140c,0.95),0,0,L/2+0.01,Math.PI/2,0,0,1,1,1,bm);for(const sx of[-1,1])B(prism([[0,0],[0,1.4],[sx*0.6,0]],0.03),m,sx*0.36,0,L/2+0.06,Math.PI/2,0,0,1,1,1,bm);
    B(new THREE.CylinderGeometry(0.035,0.035,L+0.5,6),peg,0,rh+0.02,0,0,Math.PI/2,0,1,1,1,bm);
    for(const sz of[-1,1])B(new THREE.CylinderGeometry(0.04,0.045,rh+0.1,6),peg,0,(rh+0.1)/2,sz*(L/2+0.2),0,0,0,1,1,1,bm);
    // guy ropes and pegs along both eaves
    for(const sx of[-1,1])for(const zz of[-L/2+0.2,0,L/2-0.2]){const ax=sx*hw,ay=wh,bx=sx*(hw+0.9),by=0.05;const len=Math.hypot(bx-ax,by-ay);const g=new THREE.CylinderGeometry(0.008,0.008,len,4);
      B(g,rope,(ax+bx)/2,(ay+by)/2,zz,0,0,Math.atan2(bx-ax,ay-by)*-1,1,1,1,bm);B(new THREE.BoxGeometry(0.05,0.25,0.05),peg,bx,0.08,zz,0,0,-sx*0.4,1,1,1,bm)}
    // snow lying on the roof slopes
    for(const sx of[-1,1])B(new THREE.BoxGeometry(0.85,0.07,L+0.05),snowM,sx*0.5,(wh+rh)/2+0.17,0,0,0,-sx*Math.atan2(rh-wh,hw),1,1,1,bm);
    colliders.circ.push([x,z,1.7*s])}
  function praetorium(x,z){const bm=new THREE.Matrix4().makeTranslation(x,0,z);const W2=5.2,D2=4.2,wh=2.6,rh=2.4;
    // the commander's tent: the same sewn leather ridge tent as the men's, nearly three times the size, dyed red
    tent(x,z,0,2.8,redL);
    B(new THREE.PlaneGeometry(4.4,2.6),linen,0,wh+0.25,D2+1.3,0,-Math.PI/2+0.15,0,1,1,1,bm);
    for(const sx of[-2.1,2.1]){B(new THREE.CylinderGeometry(0.07,0.08,wh+0.45,8),peg,sx,(wh+0.45)/2,D2+2.55,0,0,0,1,1,1,bm);B(new THREE.SphereGeometry(0.12,10,8),goldM,sx,wh+0.5,D2+2.55,0,0,0,1,1,1,bm)}
    bbox(2.4,2.4,0.06,mat(0x2a120c,0.9),0,1.2,D2+0.02,0,bm);for(const sx of[-1,1])B(new THREE.PlaneGeometry(0.9,2.5),redL,sx*1.3,1.25,D2+0.25,sx*0.6,0,0,1,1,1,bm);
    for(const sx of[-1,1])for(const sz of[-1,1]){const ax=sx*(W2+0.3),az=sz*(D2+0.3),bx=sx*(W2+1.3),bz=sz*(D2+1.0);B(new THREE.CylinderGeometry(0.01,0.01,Math.hypot(1,wh),4),rope,(ax+bx)/2,wh/2,(az+bz)/2,Math.atan2(bx-ax,bz-az),Math.atan2(Math.hypot(bx-ax,bz-az),wh),0,1,1,1,bm)}
    for(const sx of[-1,1])B(new THREE.BoxGeometry(2.0,0.08,Math.hypot(D2,rh)+0.2),snowM,sx*1.2,wh+rh/2+0.06,0,0,0,0,1,1,1,bm);
    colliders.circ.push([x,z,5.8])}

  function standard(x,z){mesh(new THREE.CylinderGeometry(0.05,0.05,3.4,8),M.wood,x,1.7,z);mesh(new THREE.SphereGeometry(0.22,12,10),goldM,x,3.5,z);for(const sd of[-1,1]){const w=mesh(rbox(0.5,0.16,0.06,0.03),goldM,x+sd*0.3,3.55,z);w.rotation.z=sd*0.4}
    const b=mesh(new THREE.PlaneGeometry(0.7,0.9),redM,x,2.6,z+0.02);for(let i=0;i<3;i++)mesh(new THREE.CylinderGeometry(0.12,0.12,0.04,14),goldM,x,2.0-i*0.3,z+0.05).rotation.x=Math.PI/2;colliders.circ.push([x,z,0.3])}
  function barrel(x,z){mesh(new THREE.CylinderGeometry(0.36,0.36,0.9,14),mat(0xa8713f,0.8),x,0.45,z);for(const y of[0.15,0.75])mesh(new THREE.TorusGeometry(0.37,0.03,6,18),mat(0x55575c,0.5),x,y,z).rotation.x=Math.PI/2;colliders.circ.push([x,z,0.45])}
  // ==== CARNUNTUM, the stone fortress of Legio XIV Gemina, where Marcus Aurelius wintered 171-173 ====
  // laid out after the excavated plan (Carnuntum archaeological park): a playing-card rectangle of stone walls with towers and four gates,
  // the via principalis across it, the via praetoria from the gate facing the Danube (north, -z) to the principia; the commander's house,
  // the hospital (valetudinarium), granaries (horrea) and long barrack blocks. Compressed about 6:1 so it can be walked.
  const stoneM=ashlar(0xc9c2b4,{rows:6,cols:5}),plasterM=mat(0xe8e0cf,0.92),tileM=mat(0xb5553a,0.8),timberM=mat(0x6a4a30,0.9),doorM=mat(0x4a3220,0.9),winM=mat(0x2a2622,0.9);
  try{photo(plasterM,"plaster",{k:1.2,tint:0xfff6e6});photo(tileM,"roof",{k:0.9,tint:0xffd6c6})}catch(e){}
  // a gabled Roman building: stone plinth, plastered walls, tiled roof with snow on it, doors and small windows along the front (local +z)
  function rblock(x,z,w,d,h,ry,o){o=o||{};const bm=new THREE.Matrix4().compose(new THREE.Vector3(x,0,z),new THREE.Quaternion().setFromEuler(new THREE.Euler(0,ry,0)),new THREE.Vector3(1,1,1));
    bbox(w+0.3,0.6,d+0.3,stoneM,0,0.3,0,0,bm);bbox(w,h-0.6,d,plasterM,0,0.6+(h-0.6)/2,0,0,bm);
    const rh=d*0.32,L=Math.hypot(d/2+0.5,rh),ang=Math.atan2(rh,d/2+0.5);
    for(const sd of[-1,1]){const g=new THREE.BoxGeometry(w+0.8,0.18,L);g.translate(0,0,-sd*L/2);g.rotateX(sd*ang);B(g,tileM,0,h+0.05,sd*(d/2+0.5),0,0,0,1,1,1,bm);
      const sg=new THREE.BoxGeometry(w+0.6,0.1,L*0.9);sg.translate(0,0.12,-sd*L*0.48);sg.rotateX(sd*ang);B(sg,snowM,0,h+0.05,sd*(d/2+0.5),0,0,0,1,1,1,bm)}
    const gab=[[-d/2,0],[d/2,0],[0,rh]];for(const sx of[-1,1])B(prism(gab,0.2),plasterM,sx*(w/2-0.1),h,0,0,Math.PI/2,0,1,1,1,bm);
    const nd=o.doors||Math.max(1,Math.round(w/4.2));for(let k=0;k<nd;k++){const dx=-w/2+(k+0.5)*w/nd;bbox(1.0,2.0,0.08,doorM,dx,1.6,d/2+0.02,0,bm);bbox(1.2,0.15,0.12,stoneM,dx,2.65,d/2+0.04,0,bm);
      if(w/nd>3)bbox(0.5,0.6,0.06,winM,dx+1.3,2.6,d/2+0.02,0,bm)}
    if(o.portico){const n=o.portico;for(let k=0;k<n;k++){const cx=-w/2+0.5+k*(w-1)/(n-1);B(new THREE.CylinderGeometry(0.22,0.26,h-0.6,12),plasterM,cx,0.6+(h-0.6)/2,d/2+1.4,0,0,0,1,1,1,bm)}
      bbox(w+0.2,0.35,1.8,plasterM,0,h-0.1,d/2+0.9,0,bm);const pg=new THREE.BoxGeometry(w+0.4,0.14,2.2);pg.rotateX(-0.28);B(pg,tileM,0,h+0.25,d/2+1.1,0,0,0,1,1,1,bm)}
    const c=Math.cos(ry),s2=Math.sin(ry),ex=Math.abs(w/2*c)+Math.abs(d/2*s2),ez=Math.abs(w/2*s2)+Math.abs(d/2*c);addBox(x-ex,x+ex,z-ez,z+ez)}
  // walls with crenellations, rounded corners, interval towers and four double gates
  const X0=-38,X1=38,Z0=-44,Z1=38,WH=4.6;
  function wallRun(ax,az,bx,bz,gap){const L=Math.hypot(bx-ax,bz-az),a=Math.atan2(bx-ax,bz-az);const segs=gap?[[0,L/2-gap/2],[L/2+gap/2,L]]:[[0,L]];
    for(const [t0,t1] of segs){const mx=ax+(bx-ax)*(t0+t1)/2/L,mz=az+(bz-az)*(t0+t1)/2/L,len=t1-t0;const bm=new THREE.Matrix4().compose(new THREE.Vector3(mx,0,mz),new THREE.Quaternion().setFromEuler(new THREE.Euler(0,a,0)),new THREE.Vector3(1,1,1));
      bbox(1.6,WH,len,stoneM,0,WH/2,0,0,bm);bbox(1.9,0.2,len,snowM,0,WH+0.1,0,0,bm);for(let k=0.6;k<len;k+=1.2)bbox(1.7,0.7,0.6,stoneM,0.55,WH+0.45,-len/2+k,0,bm);
      const ex=Math.abs(Math.sin(a))*len/2+0.9,ez=Math.abs(Math.cos(a))*len/2+0.9;addBox(mx-ex,mx+ex,mz-ez,mz+ez)}}
  wallRun(X0,Z0,X1,Z0,7);wallRun(X0,Z1,X1,Z1,7);wallRun(X0,Z0,X0,Z1,7);wallRun(X1,Z0,X1,Z1,7);
  // (the gates sit on the via praetoria / decumana (x=0) and the via principalis (z=-7); the wall gaps above are centred on the runs, so the
  //  east and west gaps are moved to z=-7 by closing the middle and cutting there)
  function tower(x,z,r){const t=mesh(new THREE.BoxGeometry(r,WH+2.4,r),stoneM,x,(WH+2.4)/2,z);for(const [dx,dz] of [[-1,-1],[1,-1],[-1,1],[1,1]])mesh(new THREE.BoxGeometry(0.7,0.8,0.7),stoneM,x+dx*(r/2-0.35),WH+2.8,z+dz*(r/2-0.35));
    mesh(new THREE.BoxGeometry(r+0.2,0.2,r+0.2),snowM,x,WH+2.5,z);addBox(x-r/2,x+r/2,z-r/2,z+r/2)}
  for(const [x,z] of [[X0,Z0],[X1,Z0],[X0,Z1],[X1,Z1]])tower(x,z,4.2);
  for(const x of[-22,-11,11,22]){tower(x,Z0,3);tower(x,Z1,3)}for(const z of[-30,-19,12,25]){tower(X0,z,3);tower(X1,z,3)}
  function gate(x,z,ry){for(const s of[-1,1]){const tx=x+Math.cos(ry)*s*5,tz=z-Math.sin(ry)*s*5;tower(tx,tz,4)}
    const bm=new THREE.Matrix4().compose(new THREE.Vector3(x,0,z),new THREE.Quaternion().setFromEuler(new THREE.Euler(0,ry,0)),new THREE.Vector3(1,1,1));
    bbox(6.4,1.4,2.2,stoneM,0,WH+0.3,0,0,bm);for(const sx of[-1.6,1.6])B(new THREE.TorusGeometry(1.45,0.25,8,18,Math.PI),stoneM,sx,WH-1.4,0,0,0,0,1,1,1,bm);bbox(0.6,WH-0.4,2.2,stoneM,0,(WH-0.4)/2,0,0,bm);
    bbox(6.8,0.2,2.4,snowM,0,WH+1.1,0,0,bm)}
  gate(0,Z0,0);gate(0,Z1,0);gate(X0,-7,Math.PI/2);gate(X1,-7,Math.PI/2);
  // close the centred east/west gaps (at z=-3) and open them at the via principalis (z=-7)
  {const zc=(Z0+Z1)/2;for(const x of[X0,X1]){/* wallRun left a gap of 7 around zc; fill zc-3.5..zc+3.5 except -7 +-3.5 */ const a=Math.max(zc-3.5,-3.5),b=zc+3.5;if(b>a){const bm=new THREE.Matrix4().makeTranslation(x,0,(a+b)/2);bbox(1.6,WH,b-a,stoneM,0,WH/2,0,0,bm);addBox(x-0.9,x+0.9,a,b)}}}
  // principia: the headquarters at the crossing, a colonnaded courtyard in front of the cross-hall and the shrine of the standards
  {const x=0,z=6;rblock(x,z+6,18,5,6.2,Math.PI,{doors:1});           // cross-hall (basilica) along the back
   rblock(x-7.6,z-2,10,3,4.2,Math.PI/2,{doors:3});rblock(x+7.6,z-2,10,3,4.2,-Math.PI/2,{doors:3});   // offices (armouries) on both sides of the court
   rblock(x-5.5,z-8,6,3,4.6,Math.PI,{doors:1});rblock(x+5.5,z-8,6,3,4.6,Math.PI,{doors:1});            // front range, with the gateway between
   mesh(rbox(3.2,5.8,3.2,0.1),plasterM,x,2.9,z+10.6);mesh(new THREE.BoxGeometry(3.6,0.4,3.6),tileM,x,6.0,z+10.6);  // aedes, the shrine of the standards
   for(let k=0;k<7;k++)for(const sx of[-1,1])mesh(new THREE.CylinderGeometry(0.2,0.24,3.4,10),plasterM,x+sx*5.4,1.7,z-5+k*1.6);
   const ct=new THREE.Mesh(new THREE.PlaneGeometry(10,10),snowM);ct.rotation.x=-Math.PI/2;ct.position.set(x,0.03,z-1.5);scene.add(ct);
   mesh(new THREE.CylinderGeometry(0.5,0.6,1.1,12),stoneM,x,0.55,z-1.5);colliders.circ.push([x,z-1.5,0.7])}
  // the praetorium, the commander's house east of the principia, where the emperor lodged
  // the praetorium stands behind the principia toward the porta decumana (Becker & Harl 1983, no. 2)
  rblock(12,24,12,9,5.6,Math.PI,{doors:1,portico:5});
  // the valetudinarium (hospital) to the west, Galen's ward
  // the valetudinarium south-west of the praetorium (no. 5): two ward wings round a court
  rblock(-12,21,12,4,4.4,Math.PI,{doors:3});rblock(-12,30.5,12,4,4.4,Math.PI,{doors:3});rblock(-17.5,25.8,5.5,3.4,4.4,Math.PI/2,{doors:1});
  // the tribunes' houses along the via principalis (no. 3), workshops and stores west of the principia (no. 6)
  for(const sx of[-1,1])rblock(sx*23,-12.6,8,4,4.6,0,{doors:1});rblock(-21,2,10,5,4.4,Math.PI/2,{doors:2});rblock(-21,12,6,5,4.4,Math.PI/2,{doors:1});
  // granaries by the via praetoria: raised floors, buttressed walls
  for(const sx of[-1,1]){const x=sx*8.5,z=-25;rblock(x,z,12,4.8,5,sx<0?Math.PI/2:-Math.PI/2,{doors:1});for(let k=0;k<5;k++)mesh(new THREE.BoxGeometry(0.9,3.6,0.5),stoneM,x-sx*2.65,1.8,z-5+k*2.5)}
  // barrack blocks: long and narrow, ten rooms for ten tent-groups, the centurion's house at the end
  for(const sx of[-1,1])for(const k of[0,1]){const x=sx*(17+k*10),z=-27;rblock(x,z,20,3.6,3.8,sx<0?Math.PI/2:-Math.PI/2,{doors:9});rblock(x,z-12.4,4.4,5,4.2,sx<0?Math.PI/2:-Math.PI/2,{doors:1})}
  for(const sx of[-1,1])for(const k of[0,1]){const x=sx*(23+k*8),z=25;rblock(x,z,16,3.6,3.8,sx<0?Math.PI/2:-Math.PI/2,{doors:7})}
  const shieldTex=(()=>{const c=document.createElement("canvas");c.width=128;c.height=256;const g2=c.getContext("2d");g2.fillStyle="#9a2a20";g2.fillRect(0,0,128,256);g2.strokeStyle="#e2b84a";g2.lineWidth=6;g2.strokeRect(6,6,116,244);g2.fillStyle="#d9b34a";g2.beginPath();g2.arc(64,128,16,0,6.3);g2.fill();
    for(const [x,y,r] of [[64,60,0],[64,196,Math.PI]]){g2.save();g2.translate(x,y);g2.rotate(r);g2.beginPath();g2.moveTo(0,-30);g2.lineTo(12,0);g2.lineTo(0,30);g2.lineTo(-12,0);g2.fill();g2.restore()}for(const [x,y] of [[30,128],[98,128]]){g2.beginPath();g2.moveTo(x-20,y);g2.lineTo(x,y-8);g2.lineTo(x+20,y);g2.lineTo(x,y+8);g2.fill()}
    const t=new THREE.CanvasTexture(c);t.encoding=THREE.sRGBEncoding;return t})();const shieldM=mat(0xffffff,0.55,{map:shieldTex,side:THREE.DoubleSide});shieldM.userData.keepUV=true;const ironM=mat(0x55575c,0.4,{metalness:0.6});
  function shield(x,z,ry,lean){const g=new THREE.CylinderGeometry(0.75,0.75,1.1,16,1,true,-0.45,0.9);g.rotateY(Math.PI/2-0.0);B(g,shieldM,x,0.55,z,ry,lean||-0.18,0,1,1,1);B(new THREE.SphereGeometry(0.09,10,8,0,Math.PI*2,0,Math.PI/2),ironM,x+Math.sin(ry)*0.8,0.58,z+Math.cos(ry)*0.8,ry,Math.PI/2,0,1,1,1)}
  function pilaRack(x,z,ry){bbox(1.6,0.08,0.1,M.wood,x,1.2,z,ry);bbox(1.6,0.08,0.1,M.wood,x,0.3,z,ry);for(const s2 of[-0.75,0.75])bbox(0.08,1.3,0.08,M.wood,x+Math.cos(ry)*s2,0.65,z-Math.sin(ry)*s2,ry);
    for(let k=0;k<6;k++){const o=-0.6+k*0.24;B(new THREE.CylinderGeometry(0.02,0.025,2.0,5),M.wood,x+Math.cos(ry)*o,1.0,z-Math.sin(ry)*o+0.06,ry,0.08,0,1,1,1);B(new THREE.ConeGeometry(0.025,0.5,5),ironM,x+Math.cos(ry)*o,2.2,z-Math.sin(ry)*o+0.14,ry,0.08,0,1,1,1)}colliders.circ.push([x,z,0.9])}
  function woodpile(x,z){for(let r=0;r<4;r++)for(let k=0;k<5-r;k++)B(new THREE.CylinderGeometry(0.09,0.1,1.2,7),M.trunk,x-0.4+k*0.2+r*0.1,0.1+r*0.17,z,0,0,Math.PI/2,1,1,1);colliders.circ.push([x,z,0.7])}
  for(const [x,z,r] of [[-12.5,-13,0.3],[-12.5,-15,0.1],[12.5,-13,-0.2],[12.5,-15,-0.4],[-4,30,0.15],[4,30,-0.1]])shield(x,z,r);
  pilaRack(-4.4,-15,0.2);pilaRack(4.4,-15,-0.2);woodpile(-3,30);woodpile(25,14);woodpile(-30,-12);
  standard(-2.2,-3.2);standard(2.2,-3.2);barrel(-6,17);barrel(-6.8,17.4);barrel(24,10);
  // prisoners' pen by the river gate
  {const x=-6,z=-37.5;for(let i=0;i<14;i++){const a=i/14*Math.PI*2;if(i===10||i===11)continue;mesh(new THREE.CylinderGeometry(0.1,0.1,1.4,6),timberM,x+Math.cos(a)*3,0.7,z+Math.sin(a)*3,true,false)}}
  fire(-3.5,-3.4,0,"torch");fire(3.5,-3.4,0,"torch");fire(7,18,0,"torch");fire(17,18,0,"torch");fire(-3.5,-40,0,"torch");fire(3.5,-40,0,"torch");
  try{if(typeof redM!=="undefined")photo(redM,"canvas",{k:2,tint:0xd24a3c});}catch(e){console.warn("photo",e)}
 ;
  edgeRect(-2.5,2.5,-43,37,1.6,"mud",{tint:0xffffff,y:0.025}).raycast=()=>{};edgeRect(-38,38,-9.5,-4.5,1.6,"mud",{tint:0xffffff,y:0.024}).raycast=()=>{};
 ;
  // campfires between the tent rows: a ring of stones, crossed logs, flames, a bronze pot on an iron tripod, logs to sit on
  {const stoneR=mat(0x7a7670,0.9),logM=(()=>{const m=mat(0x6a4a30,0.95);m.userData.photoAs="bark";return m})(),flame=new THREE.MeshStandardMaterial({color:0xff7a28,emissive:0xff5a10,emissiveIntensity:1.15,transparent:true,opacity:0.85,depthWrite:false}),ember=new THREE.MeshStandardMaterial({color:0x401008,emissive:0xff3a08,emissiveIntensity:1.2}),
     iron=mat(0x2a2a2c,0.5,{metalness:0.6}),bronze=mat(0x8a5a2a,0.4,{metalness:0.7});
   window.__fires=[];for(const [x,z] of [[-4,-21],[-1,22]]){for(let k=0;k<11;k++){const a=k/11*Math.PI*2;const st=mesh(new THREE.DodecahedronGeometry(0.17,0),stoneR,x+Math.cos(a)*0.75,0.1,z+Math.sin(a)*0.75);st.rotation.set(k,k*2,0)}
     mesh(new THREE.CircleGeometry(0.62,16),ember,x,0.03,z,false,false).rotation.x=-Math.PI/2;
     for(let k=0;k<4;k++){const lg=mesh(new THREE.CylinderGeometry(0.07,0.08,1.1,8),logM,x,0.16,z);lg.rotation.z=Math.PI/2-0.25;lg.rotation.y=k*Math.PI/4}
     const fl=[];for(let k=0;k<3;k++){const f=mesh(new THREE.ConeGeometry(0.2-k*0.04,0.55-k*0.1,8,1,true),flame,x+(k-1)*0.12,0.42,z+(k%2)*0.1,false,false);fl.push(f)}window.__fires.push(fl);
     for(let k=0;k<3;k++){const a=k*Math.PI*2/3;const lg=mesh(new THREE.CylinderGeometry(0.025,0.025,1.6,6),iron,x+Math.cos(a)*0.38,0.75,z+Math.sin(a)*0.38);lg.rotation.z=Math.cos(a)*0.25;lg.rotation.x=-Math.sin(a)*0.25}
     mesh(new THREE.SphereGeometry(0.28,16,10,0,Math.PI*2,Math.PI/2,Math.PI/2),iron,x,0.98,z);mesh(new THREE.TorusGeometry(0.28,0.025,6,20),iron,x,0.98,z).rotation.x=Math.PI/2;mesh(new THREE.CylinderGeometry(0.012,0.012,0.55,4),iron,x,1.3,z);
     for(const [dx,dz,r] of [[1.6,0,0],[-1.5,0.4,0.3],[0.2,1.6,Math.PI/2]]){const lg=mesh(new THREE.CylinderGeometry(0.17,0.19,1.6,10),logM,x+dx,0.18,z+dz);lg.rotation.z=Math.PI/2;lg.rotation.y=r}
     colliders.circ.push([x,z,1.0])}}
 }},
 startNode(id,st,NPC){const F=st.followers||[];
  if(id==="lucius"){if(st.stage===3)return "c1";if(F.includes("lucius"))return "l30";return st.stage===0?"l1":"l9"}
  if(id==="galen"){if(F.includes("galen"))return "g30";if(st.stage<=1)return st.stage===1?"g1":null;return st.ended?"g20":"g9"}
  if(id==="marcus"){if(st.stage===2)return "m1";if(st.stage===3)return "m11";if(st.stage===4)return "f1";return st.ended?"mm":null}
  if(id==="envoy"){return F.includes("envoy")?"v30":null}},
 act(a,st,NPC){if(a==="toGalen")st.stage=Math.max(st.stage,1);if(a==="toMarcus")st.stage=Math.max(st.stage,2);
  if(a==="crisis"){st.stage=3;const l=NPC.lucius;l.g.position.set(1.5,0,-12);l.walk={pts:[[-1,-22],[-3,-32.5]],i:0}}
  if(a==="follow:lucius"||a==="follow:envoy"){}
  if(st.stage===3&&(st.followers||[]).includes("lucius"))st.stage=4},
 restore(st,NPC){if(st.stage>=3&&!(st.followers||[]).includes("lucius")){NPC.lucius.g.position.set(-3,0,-32.5)}},
 goalText(st){if(!st.ended){if(st.stage===3&&(st.followers||[]).includes("lucius"))st.stage=4;return GOALS[st.stage]}const F=st.followers||[];return F.length>=3?"":"Win people over to your school ("+F.length+"/3)"},
 goalTarget(st,NPC){if(!st.ended)return [NPC.lucius,NPC.galen,NPC.marcus,NPC.lucius,NPC.marcus][st.stage];const F=st.followers||[];return !F.includes("galen")?NPC.galen:null},
 endStage:5,
 endItems:[["The notebook","Marcus Aurelius kept writing on campaign, in Greek, for himself. One section is headed ‘At Carnuntum’. We call the notebook the <i>Meditations</i>, though he never meant anyone to read it."],["The war","The Marcomannic Wars dragged on for years. Marcus died in 180, still on campaign by the Danube, probably of the plague."],["The plague","The Antonine Plague, which may have been smallpox, killed millions across the empire."],["Galen","Galen became the most influential doctor for over a thousand years. Partly, critics say, because people stopped questioning him."],["Today","Modern cognitive behavioural therapy openly credits the Stoics’ idea that our judgements shape our suffering."]],
 endQ:"Next time something gets to you, try sorting it: what here is actually up to me?",
 nextHTML:"<b style=\"font-family:Marcellus,serif;color:var(--clay2)\">Next · Córdoba, 1180</b><br>A thousand years later, in al-Andalus, a judge and doctor defends Marcus’s Greek teachers against those who would burn their books.",
 credits:"Lucius and the envoy are invented. Marcus’s and Galen’s lines are written for the game but built on the <i>Meditations</i>, Epictetus’ <i>Handbook</i> and Galen’s own writings.",
 travelTitle:"Ready to travel on",travelText:"Galen, Lucius and the envoy now ask better questions. Time moves on: Paris, 1791. The revolution has declared the rights of man. A playwright named Olympe de Gouges is about to ask an awkward question.",
 next:"cordoba.html",storm:"stormL",meterLabel:"Lucius is listening"};
})();
