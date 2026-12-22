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
 i3:{who:"N",t:"You arrive as a Greek teacher. Rumour says the emperor himself reads philosophy at night.",exit:true},
 l1:{who:"L",t:"Halt. No one sees the emperor. Greek? Another philosopher. The last one told me my brother’s death was ‘nothing to me’. Nothing! He drowned under the ice last week.",choices:[["I’m sorry. That isn’t nothing.","l2"],["Maybe the philosopher meant something else.","l3"]]},
 l2:{who:"L",t:"…Thanks. If you want Caesar, see the doctor, Galen. He decides who’s fit to go near the emperor. Everyone’s afraid of the plague.",act:"toGalen",exit:true},
 l3:{who:"L",t:"Then he should have said it. Go and see Galen if you want the emperor. He’s at the hospital, down the main street.",act:"toGalen",exit:true},
 l9:{who:"L",t:"The hospital is down the main street, past the camp fires. Go on.",exit:true},
 g1:{who:"G",t:"Ah, a Greek! Finally someone civilised. I am Galen. I know more about the body than any man alive. The plague? Bad air and an excess of black bile. I have never been wrong.",retry:"He waits for you to be impressed.",choices:[
   ["Then why are people still dying?","g2"],
   ["Which cases don’t fit your theory? A doctor who knows where his knowledge ends can find out more.","g4",0,"ignorance"],
   ["You’ve cut open apes, not people. Is a human body really the same?","g4",0,"counter"]]},
 g2:{who:"G",t:"Because they don’t follow my instructions!",next:"g3"},
 g3:{who:"N",t:"He has an answer for everything. What did Socrates do with men like this?",next:"g1"},
 g4:{who:"G",t:"…Hm. There are cases that don’t fit. Men who never breathed the marsh air and still burned with fever. I’ve been ignoring them.",next:"g5"},
 g5:{who:"G",t:"You argue like the old Athenians. Odd, in a soldier’s camp. Caesar will want to meet you. Go, and send for me when you’ve found more cases that don’t fit. I want to learn your method.",act:"toMarcus",exit:true},
 g9:{who:"G",t:"Caesar is in the great hall of the headquarters: through the gate with the standards, straight across the court. Don’t tire him.",exit:true},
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
 m9:{who:"N",t:"Shouting outside. A soldier runs across the court.",next:"m10"},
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
const GOALS=["Find a way to the emperor","See Galen at the hospital","Speak with the emperor","Stop Lucius at the prisoners’ pen","Report to the emperor"];
const ST=0x4a5a7a;
return {key:"rome",props:[],photoWalls:["roof"],short:"Rome",chapter:"Chapter III · The Emperor’s Notebook",sub:"Carnuntum on the Danube, winter 171 AD",where:"Carnuntum, 171",
 note:"About 15 minutes · your ideas from Athens come with you",stepIn:"Step into the camp",start:[0,-9,3.14],walkBox:[-134,134,-128,113],plot:{x:20,z:-40.5},need:3,snow:true,dustColor:0xffffff,intro:"i1",
 duels:{main:{"who": "L", "name": "Lucius", "lives": 3, "rounds": [{"why":["Nothing done tonight can undo the past, so revenge can’t ‘make it right’. Only what you do next is in your power.", "Because revenge is always illegal in the army.", "Because his brother died bravely, so there’s nothing to avenge."],"claim": {"id": "x1", "t": "His people killed my brother. Making him pay will make it right."}, "open": "His hand is on his sword. The prisoners watch.", "qs": [{"q": "Was this man at the river when your brother died?", "a": {"id": "y1", "t": "No. He’s a messenger. He wasn’t at the river."}, "say": "…No. He came later, with a message."}, {"q": "Can anything you do tonight undo your brother’s death?", "a": {"id": "y2", "t": "Nothing can bring him back."}, "say": "Nothing. Nothing ever will."}, {"q": "How did your brother die?", "a": {"id": "y3", "t": "He held the line until the ice broke."}, "say": "Holding the line. Like a Roman."}], "pairs": [["x1", "y2"], ["x1", "y1"]], "learn": ["What is in your power", "The past isn’t. Your brother’s death can’t be made right by anything you do now. What you do next is yours."], "hint": "He wants to ‘make it right’. Can he?", "hint0": "Ask whether anything he does tonight can change what happened.", "scoff": "Words! Greek words!", "crack": "Then… then I have no choice. The anger won’t let me go."}, {"why":["He has put his anger down before when he judged it right. So the anger doesn’t decide; his judgement does.", "Because the emperor will punish him anyway.", "Because anger is just a feeling and feelings don’t exist."],"claim": {"id": "x2", "t": "I have no choice. My anger makes me do it."}, "qs": [{"q": "Yesterday, when the emperor told you to stand down, what did you do?", "a": {"id": "z1", "t": "I held back. I put my sword away when he ordered it."}, "say": "I obeyed. Of course I did."}, {"q": "What is it that keeps the anger burning? Him, or what you tell yourself about him?", "a": {"id": "z2", "t": "What I keep telling myself: someone has to pay."}, "say": "I keep saying it over and over: someone has to pay."}, {"q": "Do you hate all of them?", "a": {"id": "z3", "t": "Every one of them across that river."}, "say": "Every last one."}], "pairs": [["x2", "z1"], ["x2", "z2"]], "learn": ["Judgement", "It isn’t things that upset us but our judgements about them. Lucius has put his anger down before, so it doesn’t rule him."], "hint": "He says he has no choice. Has he ever chosen differently?", "hint0": "Ask what he did when the emperor ordered him to stand down.", "scoff": "You weren’t there!"}]}},
 claims:[{"kind": "poster", "x": -4.2, "z": -4, "rot": 2.498091544796509, "label": "The camp notice", "text": "The plague is punishment because the army neglected the gods.", "round": {"why":["If neglect caused it, the great sacrifices should have stopped it. Instead it spread tent by tent, like a disease passed between people.", "Because Jupiter isn’t real.", "Because soldiers never pray."],"claim": {"id": "c", "t": "The plague is punishment because the army neglected the gods."}, "open": "People nearby stop to listen.", "qs": [{"q": "Did last month’s great sacrifices stop the sickness?", "a": {"id": "a1", "t": "After the great sacrifices, the sickness spread faster than before."}, "say": "We sacrificed a hundred beasts. It got worse."}, {"q": "Who falls sick most often?", "a": {"id": "a2", "t": "Men crowded in the same tents fall ill together."}, "say": "The ones packed into the same tents."}, {"q": "Which gods are the soldiers neglecting?", "a": {"id": "a3", "t": "Mostly Jupiter, the priests say."}, "say": "Jupiter, mainly."}], "pairs": [["c", "a1"], ["c", "a2"]], "learn": ["Test the cause", "If neglect caused it, sacrifice should have stopped it. It didn’t, and it spreads tent by tent, like something passed from person to person."], "hint": "If the gods sent it for neglect, what should sacrifice have done?", "hint0": "Ask what happened after the sacrifices.", "scoff": "That’s not the same thing at all."}}, {"kind": "poster", "x": 7, "z": 3.6, "rot": -2.5702551737561663, "label": "Graffiti on a crate", "text": "A real emperor never doubts himself.", "round": {"why":["The emperor questions his own judgement every night and is still the emperor. Doubt is self-examination, not weakness.", "Because the graffiti was written by a bored soldier.", "Because he held the Danube."],"claim": {"id": "c", "t": "A real emperor never doubts himself."}, "open": "People nearby stop to listen.", "qs": [{"q": "What does the emperor do each night?", "a": {"id": "a1", "t": "He writes notes to himself questioning his own judgement."}, "say": "Scribbles in his tent every night. Arguing with himself."}, {"q": "Has he held the frontier?", "a": {"id": "a2", "t": "He has held the Danube for years against the tribes."}, "say": "Held the river for years."}, {"q": "Who wrote this?", "a": {"id": "a3", "t": "Some bored legionary."}, "say": "Bored legionary, probably."}], "pairs": [["c", "a1"]], "learn": ["Self-examination", "Marcus doubts and questions himself every night, and he’s the emperor. Doubting your own judgements isn’t weakness; it’s the Stoic practice."], "hint": "Look at what the emperor does every night.", "hint0": "Ask what the emperor does in his tent.", "scoff": "That’s not the same thing at all."}}],
 activities:[{"x": -47, "z": 3.4, "label": "Help Galen with the plague", "type": "sort", "title": "The plague ward", "sub": "Galen calls out what’s happening. Sort each into what is in your power and what isn’t. Act on the first, accept the second.", "lanes": ["In my power", "Not in my power"], "seconds": 7, "need": 8, "items": [{"t": "Boiling the camp’s drinking water", "lane": 0, "why": "You can do it, so do it."}, {"t": "The winter cold", "lane": 1, "why": "Not yours. Accept it, and dress for it."}, {"t": "Moving the sick out of the crowded tents", "lane": 0, "why": "Yours to do, and it slows the spread."}, {"t": "Whether the gods are angry", "lane": 1, "why": "Not yours to control, or even to know."}, {"t": "How you answer a frightened recruit", "lane": 0, "why": "Your words are always yours."}, {"t": "The emperor’s decision to march in spring", "lane": 1, "why": "Not your decision. Prepare, don’t fret."}, {"t": "Keeping a record of who falls ill and when", "lane": 0, "why": "Galen’s method: observe, write it down, learn."}, {"t": "A fever that has already gone too far", "lane": 1, "why": "Grieve, but don’t torture yourself over what you couldn’t change."}, {"t": "Your own fear tonight", "lane": 0, "why": "A Stoic twist: the fear arrives by itself, but your judgement about it is yours."}, {"t": "What the soldiers say about you", "lane": 1, "why": "Other people’s opinions belong to them."}], "winTitle": "Galen nods", "winText": "“You sort faster than my assistants. Act where you can, accept where you can’t. Your emperor would approve.”", "loseText": "“Again. Faster, and calmer. Fretting about the cold won’t warm anyone.”"}],
 cards:CARDS,hills:false,who:WHO,npcof:NPCOF,nodes:NODES,goals:GOALS,looks:{},custom:{marcus:{file:"c_marcus",h:1.42,who:"M"},galen:{file:"c_galen",h:1.42,who:"G"},lucius:{file:"c_lucius",h:1.45,who:"L"},envoy:{file:"guard_chibi",h:1.6,who:"V",sink:0.045}},
 names:{galen:"Galen",lucius:"Lucius",envoy:"The envoy"},
 crisis:{"title":"A camp at the edge of panic","noun":"soldiers","total":480,"clock":8,"cause":"holding the line","against":"ready to break","roles":["A legionary","A camp cook","A standard-bearer","A laundress","A centurion","A wine seller","A sentry","A healer’s helper","A young recruit","A sutler"],"intro":"New: the plague has the cohort close to breaking. Walk up to the soldiers and use an idea on what they say.","use":{"control":{"fits":"against rage at what no one can change","ask":"Is that up to you, or not?"},"judgement":{"fits":"against “this is unbearable”","ask":"Is it the thing that hurts, or your verdict on it?"},"obstacle":{"fits":"against “so nothing can be done”","ask":"What could this setback be used for?"}},"claims":[{"t":"The plague takes who it takes. I can’t sleep for counting the dead.","weak":"control","you":"Who the fever takes isn’t up to you. Whether the water is boiled and the sick are fed is. Which pile are you counting?","win":"The water. The watch. Those I can do. I’ll count those instead."},{"t":"Carrying corpses is a disgrace for a soldier. It’s unbearable.","weak":"judgement","you":"The carrying is weight on your shoulder. ‘Disgrace’ is a verdict you added. What if it is the last service to a comrade?","win":"A last service. Put like that, I can lift it."},{"t":"With half the cohort sick we can’t hold the wall. So why try?","weak":"obstacle","you":"Half a cohort can’t hold it the old way. So the sickness forces a new way: shorter watches, signal fires, the walking wounded as lookouts.","win":"Use what we have left. The obstacle draws the plan."},{"t":"The gods sent this. I’m furious with them.","weak":"control","you":"Whether the gods sent it is not yours to settle. What you do in this hour is.","win":"…Then I’ll stop arguing with the sky and go and relieve the gate."},{"t":"The Germans are laughing at us across the river. I can’t stand it.","weak":"judgement","you":"Their laughter is noise across water. The sting is your opinion that it matters. Take the opinion back.","win":"Noise across water. Ha. Let them laugh at a wall that still stands."},{"t":"The surgeon is dead. Now nobody can treat the wounded.","weak":"obstacle","you":"Galen needs hands. Every man who learns to bind a wound this week is a surgeon’s mate for life.","win":"So the loss makes us learn. I’ll go to the tent."},{"t":"My brother died at Aquileia and I wasn’t there. I should have been.","weak":"control","you":"The past is the clearest case of what isn’t up to you. What is: how you carry his name from here.","win":"From here. Yes. He would want the wall held."},{"t":"This posting is a punishment. Mud, fever, barbarians.","weak":"judgement","you":"Mud is mud. ‘Punishment’ is what you call it. The emperor sleeps in the same mud and calls it his post.","win":"He does sleep here. All right. A post, then."},{"t":"The supply boats are stuck in the ice. We’re finished.","weak":"obstacle","you":"Ice that stops boats will carry sledges. What stands in the way becomes the way.","win":"Sledges over the ice! Fetch the carpenters."}],"ally":"I’m staying at my post. Talk to the ones who are wavering.","call":"The night horn sounds. The cohort musters by torchlight, and every man must decide where he stands.","count":"The centurions walk the ranks and count who answers…","early":"Sound the muster now?","callBtn":"Sound the muster","verdicts":[{"min":0.5,"flag":"held","good":1,"insight":3,"title":"The camp holds","text":"{a} answer the muster, {b} do not. The wall is manned through the night. Marcus writes one line in his notebook and shows it to you: “What we do now echoes.”"},{"min":0.44,"flag":"sullen","good":0,"insight":2,"title":"A sullen quiet","text":"{a} answer, {b} do not. Too few for comfort, enough to hold till morning. The ones you spoke to stand a little straighter than the rest."},{"min":0,"flag":"broke","good":0,"insight":1,"title":"The Second Cohort breaks","text":"{a} answer, {b} do not. Men slip away toward the river in the dark. But a handful who meant to run are still at the wall at dawn."}],"history":"The Antonine Plague killed perhaps a tenth of the empire. Marcus Aurelius spent most of his remaining years on the Danube, writing the notes we call the Meditations.","names":["Varro","Prisca","Cassius","Mela","Rufus","Tertia","Ammianus","Chloe","Felix","Sabina"]},
 life:{"game":"dice","coin":"sesterces","voiceName":"The inner citadel","local":"a soldier’s cloak","goods":[["a hard biscuit",1,""],["a cup of sour wine",1,"d"],["a soldier’s wool cloak",4,"w"],["a strip of clean linen",2,""],["a handful of olives",1,""],["a hooded cloak",5,"c"]],"voice":{"hit":"He did not hurt you. Your judgement did, and then your hand.","steal":"What is not good for the hive is not good for the bee.","bribe":"A bought loyalty holds until the next purse.","give":"Do it, and don’t look round to see who noticed.","push":"You were made to work with him, like two hands.","sorry":"The best revenge is not to be like that. Start with yourself."}},
 citizens:{"echo":{"athens":["They say Athens once acquitted its gadfly. Imagine a city that listens.","Athens killed Socrates for asking questions. The emperor reads him anyway."]},"echo":{"athens":["They say Athens once acquitted its gadfly. Imagine a city that listens.","Athens killed Socrates for asking questions. The emperor reads him anyway."]},"models":["cit_rome_m","cit_rome_w"],"greet":["Ave.","Keep your distance, friend. The sickness.","Salve, stranger.","Password? …Never mind."],"gossip":[["Three more from the Second Cohort this morning. The plague doesn’t salute.",0],["The emperor writes in his tent at night. In Greek. To himself.",1],["He says: you have power over your mind, not over events.",1],["Easy to be a Stoic in a purple cloak.",-1],["Galen cuts open apes to learn about men. The priests don’t like it.",0],["He sold palace treasures to pay for this war instead of taxing us. I’ll say that for him.",1],["Philosophy won’t hold the Danube.",-1],["What stands in the way becomes the way. I heard him say it.",1],["We doubled the sacrifices and the fever doubled too.",0]],"n":10},
 npcs:[{id:"lucius",who:"L",x:3,z:-3,rot:Math.PI},{id:"galen",who:"G",x:-54,z:3.2,rot:2.2},{id:"marcus",who:"M",x:13,z:48,rot:-2.2},{id:"envoy",who:"V",x:-8,z:-40,rot:1.2}],
 build(H){with(H){
  const snow=mat(0xc6d7ea,0.95,{map:tex(256,(g2,S)=>{g2.fillStyle="#f4f7fb";g2.fillRect(0,0,S,S);for(let i=0;i<700;i++){g2.fillStyle=["#e6edf6","#ffffff","#dfe7f2"][i%3];g2.beginPath();g2.ellipse(Math.random()*S,Math.random()*S,rnd(4,10),rnd(2,6),Math.random()*3,0,6.3);g2.fill()}},[40,40])});
  const gr=new THREE.Mesh(new THREE.PlaneGeometry(900,900),snow);gr.rotation.x=-Math.PI/2;gr.receiveShadow=true;scene.add(gr);
  const mudM=mat(0xffffff,0.95,{map:tex(256,(g2,S)=>{g2.fillStyle="#9a8670";g2.fillRect(0,0,S,S);for(let i=0;i<900;i++){g2.fillStyle=["#8e7a64","#a3907a","#978470","#cfd3d6"][i%4==3&&Math.random()<0.6?0:i%4];g2.globalAlpha=0.55;g2.beginPath();g2.ellipse(Math.random()*S,Math.random()*S,rnd(2,7),rnd(1.5,4),Math.random()*3,0,6.3);g2.fill()}g2.globalAlpha=1;
    for(let i=0;i<40;i++){const x=S*0.3+Math.random()*S*0.4,y=Math.random()*S;g2.fillStyle="rgba(80,64,48,.55)";g2.beginPath();g2.ellipse(x,y,4,8,0.1,0,6.3);g2.fill()}},[1,12])});
  photo(mudM,"mud",{rep:[1.6,24],tint:0xffffff});
  const snowM0=mat(0xc9d9ec,0.95);
  // the frozen Danube to the north and dark forest beyond
  const river=new THREE.Mesh(new THREE.PlaneGeometry(900,60),mat(0xbfe3f2,0.2,{metalness:0.1}));river.rotation.x=-Math.PI/2;river.position.set(0,0.03,-178);scene.add(river);
  // low snowy rises and dark conifer forest round the horizon
  for(let i=0;i<26;i++){const a=i/26*6.283,R2=330+rnd(-20,40),h=mesh(new THREE.SphereGeometry(1,20,10),snowM0,Math.cos(a)*R2,-6,Math.sin(a)*R2,false,false);h.scale.set(rnd(60,95),rnd(16,34),rnd(50,80))}
  {const N=700,f1=new THREE.InstancedMesh(new THREE.ConeGeometry(0.32,1,7),mat(0x3f6b4f,0.9),N),f2=new THREE.InstancedMesh(new THREE.ConeGeometry(0.23,0.42,7),snowM0,N),T=new THREE.Matrix4();for(let i=0;i<N;i++){const a=Math.random()*6.283,R2=rnd(222,300),h=rnd(8,15),x=Math.cos(a)*R2,z=Math.sin(a)*R2+20;if(z>-205&&z<-150){i--;continue}T.makeScale(h,h,h).setPosition(x,h/2,z);f1.setMatrixAt(i,T);T.makeScale(h,h,h).setPosition(x,h*0.84,z);f2.setMatrixAt(i,T)}for(const f of[f1,f2]){f.raycast=()=>{};f.frustumCulled=false;scene.add(f)}}
  // the emperor's tent (praetorium) is built below with the other tents
  // toy tents, standards and camp clutter
  const canvasM=(()=>{const m=mat(0xe9dcc0,0.95,{side:THREE.DoubleSide});photo(m,"canvas",{k:2,tint:0xf4ecdc});return m})(),redM=mat(0xc0392b,0.85,{side:THREE.DoubleSide}),goldM=mat(0xf2c14e,0.4,{metalness:0.3});
  // leather panels with stitched seams (contubernium tents were sewn from goatskin panels)
  function hideMat(base,dark){const c=new THREE.Color(base);const cv=cvs(256,(g2,S)=>{const rows=4,cols=3,rh=S/rows,cw=S/cols;for(let r=0;r<rows;r++)for(let k=0;k<cols;k++){g2.fillStyle="#"+c.clone().offsetHSL(rnd(-.01,.01),rnd(-.05,.05),rnd(-.07,.05)).getHexString();g2.fillRect(k*cw+(r%2)*cw/2-cw,r*rh,cw*2,rh)}
      g2.strokeStyle="#"+new THREE.Color(dark).getHexString();g2.lineWidth=2;g2.setLineDash([5,4]);for(let r=0;r<=rows;r++){g2.beginPath();g2.moveTo(0,r*rh+2);g2.lineTo(S,r*rh+2);g2.stroke()}for(let r=0;r<rows;r++)for(let k=0;k<=cols;k++){const x=k*cw+(r%2)*cw/2;g2.beginPath();g2.moveTo(x,r*rh);g2.lineTo(x,r*rh+rh);g2.stroke()}
      const im=g2.getImageData(0,0,S,S);for(let y=0;y<S;y++)for(let x=0;x<S;x++){const n=fbm(x/18,y/18,3)*0.12;const i=(y*S+x)*4;for(let q=0;q<3;q++)im.data[i+q]*=1+n}g2.putImageData(im,0,0)});
    const m=mat(0xffffff,0.8,{map:ctex(cv),side:THREE.DoubleSide});m.userData.tile=1.6;photo(m,"leather",{k:0.28,tint:new THREE.Color(base).lerp(new THREE.Color(0xffffff),0.12).multiplyScalar(1.25)});return m}
  const hide=hideMat(0x8a5f3c,0x3a2414),hide2=hideMat(0x7a5236,0x2e1c10),linen=hideMat(0xe6dcc4,0x9a8a6a),redL=hideMat(0xa8352a,0x5a1a12),rope=mat(0xc9b48a,0.9),peg=mat(0x6a4a30,0.9),snowM=mat(0xc9d9ec,0.95);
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
  // One scale for the whole fortress: 1 m = 0.8 units. Buildings modelled in metres in blender/castra.py; street plan after Becker & Harl 1983 and the
  // LBI ArchPro survey model: an irregular polygon (its north side has since slid into the Danube, so that edge is conjecture), via principalis along z=0,
  // via praetoria north on x=0, principia south of the crossing, praetorium behind it, tribunes' houses opposite, hospital west, granaries and shops east.
  const KM=0.8,put=(n,x,z,ry)=>placeGLB("m/c_"+n+".glb",x,0,z,ry||0,KM);
  // --- the walls: 12 m bays with the interval towers every fourth bay, four gates on the two main streets
  {const V=[[-125,-118],[100,-118],[150,-26],[150,100],[108,186],[-118,186],[-150,60],[-150,-30]],bays=[],tw=[],GT=[[0,-118],[150,0],[0,186],[-150,0]];
   for(let k=0;k<V.length;k++){const [ax,az]=V[k],[bx2,bz2]=V[(k+1)%V.length],L=Math.hypot(bx2-ax,bz2-az),n=Math.round(L/9.6),ux=(bx2-ax)/L,uz=(bz2-az)/L,ry=Math.atan2(uz,-ux),s2=L/n/9.6;   // outward face = local +z
     tw.push([ax,0,az,ry,KM*1.15,KM*1.1,KM*1.15]);
     for(let i=0;i<n;i++){const x=ax+ux*(i+0.5)*L/n,z=az+uz*(i+0.5)*L/n;if(GT.some(g=>Math.hypot(g[0]-x,g[1]-z)<13))continue;bays.push([x,0,z,ry,KM*s2,KM,KM]);for(const d of[-3.2,0,3.2])colliders.circ.push([x+ux*d-uz*2.2,z+uz*d+ux*2.2,3.4]);if(i%4===3)tw.push([x+ux*L/n/2,0,z+uz*L/n/2,ry,KM,KM,KM])}}
   const cell=l=>{const c={};for(const e of l){const k=Math.round(e[0]/90)+"_"+Math.round(e[2]/90);(c[k]=c[k]||[]).push(e)}return Object.values(c)};
   for(const l of cell(bays))instGLB("m/c_wall.glb",l);for(const l of cell(tw))instGLB("m/c_tower.glb",l);
   put("gate",0,-118,Math.PI);put("gate",150,0,Math.PI/2);put("gate",0,186,0);put("gate",-150,0,-Math.PI/2);
   for(const q of[-1,1]){addBox(q*7.6-3.4,q*7.6+3.4,-123,-113);}addBox(-0.6,0.6,-120.6,-115.4);addBox(-14,14,-122,-119)}
  const house=(n,x,z,ry,w,d)=>{put(n,x,z,ry);const t=Math.abs(Math.sin(ry||0))>0.5;addBox(x-(t?d:w)/2,x+(t?d:w)/2,z-(t?w:d)/2,z+(t?w:d)/2)};
  // --- principia: walk in through the gateway, across the court, into the basilica
  {const CZ=37.6,PB=(x0,x1,y0,y1)=>addBox(x0*KM,x1*KM,CZ+y0*KM,CZ+y1*KM);put("principia",0,CZ,Math.PI);
   PB(-32.8,-2.2,-37.4,-36.6);PB(2.2,32.8,-37.4,-36.6);for(const q of[-1,1]){PB(q>0?25:-33,q>0?33:-25,-37,-1);PB(q>0?2.2:-32,q>0?32:-2.2,-32.8,-32.2);for(const x of[3.1,4.6])colliders.circ.push([q*x*KM,CZ-39.4*KM,0.45]);
     for(let k=0;k<10;k++)colliders.circ.push([q*21*KM,CZ+(-28+k*26/9)*KM,0.3]);PB(q>0?32.2:-33,q>0?33:-32.2,-1,18.6)}
   for(let k=1;k<12;k++)colliders.circ.push([(-21+k*3.5)*KM,CZ-28*KM,0.3]);
   {const op=[[0,4.4],[7.5,2.6],[14.5,2.6],[20,2.6],[-7.5,2.6],[-14.5,2.6],[-20,2.6]].sort((a,b)=>a[0]-b[0]);let u=-33;for(const [c,w] of op){PB(u,c-w/2,-1.3,-0.7);u=c+w/2}PB(u,33,-1.3,-0.7)}
   for(let k=0;k<11;k++)colliders.circ.push([(-29.25+k*5.85)*KM,CZ+5.6*KM,0.5]);PB(-33,33,18.1,18.8);
   floors.push({minx:-26,maxx:26,minz:CZ-1.2*KM,maxz:CZ+18.4*KM,h:0.24});for(const q of[-1,1])floors.push({minx:q>0?20.4:-26,maxx:q>0?26:-20.4,minz:CZ+7.8*KM,maxz:CZ+17.8*KM,fn:x=>Math.max(0.24,Math.min(1.52,1.52-(20.4-Math.abs(x))*0.9)),h:1.52});
   // painted ceiling light, standards by the shrine steps and an altar in the court
   for(const x of[-3.4,-2.6,2.6,3.4])standard(x,CZ+13.4);{const ax=0,az=CZ-14*KM;mesh(new THREE.BoxGeometry(1.4,0.3,1.4),stoneM,ax,0.15,az);mesh(new THREE.BoxGeometry(1,1,1),stoneM,ax,0.8,az);mesh(new THREE.BoxGeometry(1.3,0.18,1.3),stoneM,ax,1.38,az);colliders.circ.push([ax,az,0.9])}
   for(const [x,z] of [[-8,46],[8,46],[17,50],[-17,50],[17,44],[-17,44]])fire(x,z,0.24,"torch")}
  house("praetorium",0,92,Math.PI,41.6,36.8);
  house("valetudinarium",-63,33,Math.PI,57.6,49.6);
  for(const x of[36,49,62])house("horreum",x,24,Math.PI/2,25.6,8);
  for(const x of[84,110])house("taberna",x,9.4,Math.PI,24,6.4);house("domus",97,34,Math.PI,28.8,27.2);house("domus",46,62,Math.PI,28.8,27.2);house("domus",82,68,Math.PI,28.8,27.2);house("domus",-112,24,Math.PI,28.8,27.2);house("domus",-50,84,Math.PI,28.8,27.2);house("domus",-90,84,Math.PI,28.8,27.2);
  for(const q of[-1,1])for(let k=0;k<3;k++)house("domus",q*(18.4+k*33),-19.4,0,28.8,27.2);
  // --- barracks in facing pairs: north of the tribunes' houses, and behind the praetorium
  {const n1=[],n2=[],n3=[];for(let k=0;k<9;k++)for(const q of[-1,1]){const x=q*(11+k*11.6);if(x>92)continue;(k<4?n1:n2).push([x,0,-77.5,k%2?-q*Math.PI/2:q*Math.PI/2,KM,KM,KM]);addBox(x-4.6,x+4.6,-107.6,-47.4)}
   for(let k=0;k<9;k++)for(const q of[-1,1])n3.push([q*(9+k*11.6),0,146,k%2?-q*Math.PI/2:q*Math.PI/2,KM,KM,KM]);for(const l of[n1,n2,n3])instGLB("m/c_barrack.glb",l);addBox(-150,150,116,118)}
  for(const [x,z,r] of [[-38,-39.5,0.1],[-43,-40.5,-0.1],[-48,-39.6,0.05],[34,-40.4,-0.1],[39,-39.6,0.1],[44,-40.2,0],[-40,4.6,Math.PI/2],[-73,1.8,Math.PI/2]])tent(x,z,r,1);
  const shieldTex=(()=>{const c=document.createElement("canvas");c.width=128;c.height=256;const g2=c.getContext("2d");g2.fillStyle="#9a2a20";g2.fillRect(0,0,128,256);g2.strokeStyle="#e2b84a";g2.lineWidth=6;g2.strokeRect(6,6,116,244);g2.fillStyle="#d9b34a";g2.beginPath();g2.arc(64,128,16,0,6.3);g2.fill();
    for(const [x,y,r] of [[64,60,0],[64,196,Math.PI]]){g2.save();g2.translate(x,y);g2.rotate(r);g2.beginPath();g2.moveTo(0,-30);g2.lineTo(12,0);g2.lineTo(0,30);g2.lineTo(-12,0);g2.fill();g2.restore()}for(const [x,y] of [[30,128],[98,128]]){g2.beginPath();g2.moveTo(x-20,y);g2.lineTo(x,y-8);g2.lineTo(x+20,y);g2.lineTo(x,y+8);g2.fill()}
    const t=new THREE.CanvasTexture(c);t.encoding=THREE.sRGBEncoding;return t})();const shieldM=mat(0xffffff,0.55,{map:shieldTex,side:THREE.DoubleSide});shieldM.userData.keepUV=true;const ironM=mat(0x55575c,0.4,{metalness:0.6});
  function shield(x,z,ry,lean){const g=new THREE.CylinderGeometry(0.75,0.75,1.1,16,1,true,-0.45,0.9);g.rotateY(Math.PI/2-0.0);B(g,shieldM,x,0.55,z,ry,lean||-0.18,0,1,1,1);B(new THREE.SphereGeometry(0.09,10,8,0,Math.PI*2,0,Math.PI/2),ironM,x+Math.sin(ry)*0.8,0.58,z+Math.cos(ry)*0.8,ry,Math.PI/2,0,1,1,1)}
  function pilaRack(x,z,ry){bbox(1.6,0.08,0.1,M.wood,x,1.2,z,ry);bbox(1.6,0.08,0.1,M.wood,x,0.3,z,ry);for(const s2 of[-0.75,0.75])bbox(0.08,1.3,0.08,M.wood,x+Math.cos(ry)*s2,0.65,z-Math.sin(ry)*s2,ry);
    for(let k=0;k<6;k++){const o=-0.6+k*0.24;B(new THREE.CylinderGeometry(0.02,0.025,2.0,5),M.wood,x+Math.cos(ry)*o,1.0,z-Math.sin(ry)*o+0.06,ry,0.08,0,1,1,1);B(new THREE.ConeGeometry(0.025,0.5,5),ironM,x+Math.cos(ry)*o,2.2,z-Math.sin(ry)*o+0.14,ry,0.08,0,1,1,1)}colliders.circ.push([x,z,0.9])}
  function woodpile(x,z){for(let r=0;r<4;r++)for(let k=0;k<5-r;k++)B(new THREE.CylinderGeometry(0.09,0.1,1.2,7),M.trunk,x-0.4+k*0.2+r*0.1,0.1+r*0.17,z,0,0,Math.PI/2,1,1,1);colliders.circ.push([x,z,0.7])}
  for(const [x,z,r] of [[-9,-36,0.3],[-4.6,-46,0.1],[4.8,-46.4,-0.2],[9,-36,-0.4],[-4.4,-5.2,0.15],[4.4,-5.2,-0.1]])shield(x,z,r);
  pilaRack(-7,-4.6,0.2);pilaRack(10,-4.6,-0.2);woodpile(-28,-37);woodpile(28,-37);woodpile(31,4.8);standard(-3.4,4.6);standard(3.4,4.6);barrel(-34,4.8);barrel(-34.9,5.1);barrel(72,5);barrel(73,5.3);
  // prisoners' pen by the river gate
  {const x=-8,z=-40;for(let i=0;i<14;i++){const a=i/14*Math.PI*2;if(i===1||i===0)continue;mesh(new THREE.CylinderGeometry(0.1,0.1,1.4,6),timberM,x+Math.cos(a)*3,0.7,z+Math.sin(a)*3,true,false)}}
  for(const [x,z] of [[-4.2,5.6],[4.2,5.6],[-4,-34],[4,-34],[-4,-46.6],[4,-46.6],[-60,5],[-66,5],[-4,-110],[4,-110]])fire(x,z,0,"torch");
  try{if(typeof redM!=="undefined")photo(redM,"canvas",{k:2,tint:0xd24a3c});}catch(e){console.warn("photo",e)}
 ;
  edgeRect(-3.2,3.2,-116,-3,1.6,"mud",{tint:0xffffff,y:0.025}).raycast=()=>{};edgeRect(-146,146,-3.6,3.6,1.6,"mud",{tint:0xffffff,y:0.024}).raycast=()=>{};
 ;
  // campfires between the tent rows: a ring of stones, crossed logs, flames, a bronze pot on an iron tripod, logs to sit on
  {const stoneR=mat(0x7a7670,0.9),logM=(()=>{const m=mat(0x6a4a30,0.95);m.userData.photoAs="bark";return m})(),flame=new THREE.MeshStandardMaterial({color:0xff7a28,emissive:0xff5a10,emissiveIntensity:1.15,transparent:true,opacity:0.85,depthWrite:false}),ember=new THREE.MeshStandardMaterial({color:0x401008,emissive:0xff3a08,emissiveIntensity:1.2}),
     iron=mat(0x2a2a2c,0.5,{metalness:0.6}),bronze=mat(0x8a5a2a,0.4,{metalness:0.7});
   window.__fires=[];for(const [x,z] of [[-30,-41],[29,-41],[-38,1.2]]){for(let k=0;k<11;k++){const a=k/11*Math.PI*2;const st=mesh(new THREE.DodecahedronGeometry(0.17,0),stoneR,x+Math.cos(a)*0.75,0.1,z+Math.sin(a)*0.75);st.rotation.set(k,k*2,0)}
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
  if(a==="crisis"){st.stage=3;const l=NPC.lucius;l.g.position.set(1.5,0,-14);l.walk={pts:[[-1,-24],[-3.6,-36]],i:0}}
  if(a==="follow:lucius"||a==="follow:envoy"){}
  if(st.stage===3&&(st.followers||[]).includes("lucius"))st.stage=4},
 restore(st,NPC){if(st.stage>=3&&!(st.followers||[]).includes("lucius")){NPC.lucius.g.position.set(-3.6,0,-36)}},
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
