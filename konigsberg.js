window.ERA=(function(){
const g=(p)=>'<circle cx="32" cy="32" r="26" fill="none" stroke="#d0703f" stroke-width="2"/>'+p;
const CARDS={
 sapere:{title:"Dare to think for yourself",tag:"Kant · Sapere aude",body:"Enlightenment is leaving the immaturity you have imposed on yourself: letting priests, doctors and books do your thinking. The problem usually isn’t a lack of understanding but a lack of courage to use it.",glyph:g('<path d="M32 14v24M24 30l8 8 8-8" stroke="#e9a070" stroke-width="3" fill="none"/><circle cx="32" cy="46" r="4" fill="#e9a070"/>')},
 universal:{title:"Could everyone do it?",tag:"Kant · The categorical imperative",body:"Act only on a rule you could will everyone to follow. A lying promise works only because others keep theirs. If everyone did it, promising itself would collapse.",glyph:g('<circle cx="32" cy="32" r="12" fill="none" stroke="#e9a070" stroke-width="2"/><path d="M20 32h24M32 20v24" stroke="#e9a070" stroke-width="2"/>')},
 publicreason:{title:"Argue freely in public",tag:"Kant · Public use of reason",body:"In your job you may have to follow orders. But as a scholar speaking to the public, in print, you must be free to argue, question and criticise. That freedom is how a society grows up.",glyph:g('<rect x="18" y="20" width="28" height="22" fill="none" stroke="#e9a070" stroke-width="2"/><path d="M22 28h20M22 34h14" stroke="#e9a070" stroke-width="2"/>')}};
const WHO={C:"Herr Lampe, clockmaker",K:"Immanuel Kant",J:"Johann, student"};
const NPCOF={C:"clock",K:"kant",J:"johann"};
const NODES={
 i1:{who:"N",t:"Time moves on. Königsberg, Prussia, 1784. A Baltic trading town of brick gables, the river Pregel and seven bridges.",next:"i2"},
 i2:{who:"N",t:"Every afternoon at half past three, a small man in a grey coat walks along the river. People say you can set your watch by him.",exit:true},
 c1:{who:"C",t:"You’re looking for the Herr Professor? Ha! Wait a minute and he’ll walk past. I set my clocks by him. Twenty years, never late.",next:"c2"},
 c2:{who:"C",t:"He’s written something for the Berlin monthly. ‘What is Enlightenment?’ My apprentice read it and now he argues with me about everything. Go on, he’s by the lime trees.",act:"toKant",exit:true},
 c9:{who:"C",t:"The lime trees, along the river. Half past three, on the dot.",exit:true},
 k1:{who:"K",t:"Good afternoon. Walk with me, but please breathe through your nose. I don’t talk while I walk, it’s bad for the chest. …I’ll make an exception.",next:"k2"},
 k2:{who:"K",t:"Most people stay children all their lives. Not because they can’t think, but because it’s comfortable. I have a book that thinks for me, a pastor for my conscience, a doctor for my diet. Why bother?",choices:[["So the problem isn’t stupidity. It’s a lack of courage to use your own mind.","k3"],["Because ordinary people can’t think.","k2h"]]},
 k2h:{who:"K",t:"Can’t? Watch the fishmonger haggle, or the sailor read the sky. They think very well, just not about the things their guardians reserve for themselves.",next:"k2"},
 k3:{who:"K",t:"Exactly. Sapere aude: have the courage to use your own understanding. That is the motto of enlightenment.",card:"sapere",next:"k4"},
 k4:{who:"K",t:"My student Johann is a perfect case. Clever, and terrified of having an opinion. He’s at the bridge. See if you can wake him up.",act:"toJohann",exit:true},
 k9:{who:"K",t:"Johann is at the bridge. I must keep walking; my servant will worry.",exit:true},
 j1:{who:"J",t:"You’ve been walking with the Professor? He scares me. He wants me to think for myself. Why would I, when there are so many wiser people to do it?",next:"j2"},
 j2:{who:"J",duel:"main",win:"j3",lose:"j2L"},
 j2L:{who:"N",t:"Johann shrugs and goes back to his catechism. Ask about his own life before you argue.",next:"j2"},
 j3:{who:"J",t:"…So I was choosing not to choose. That’s embarrassing. Can I come to your school? I’d like to try being wrong on my own.",act:"follow:johann",exit:true},
 j9:{who:"J",t:"I wrote my first opinion today. It was wrong. It was mine!",exit:true},
 k10:{who:"K",t:"You woke him up. Good. Now one more lesson, the one I’m working on this year. When you’re unsure whether something is right, ask yourself one question.",next:"k11"},
 k11:{who:"K",t:"Could everyone do it? Suppose I make a promise I don’t intend to keep, to borrow money. What if everybody did that?",choices:[["Then nobody would believe any promise, and the trick would destroy itself.","k12"],["Then everybody would have money.","k11h"]]},
 k11h:{who:"K",t:"Would anyone still lend, if every promise was empty?",next:"k11"},
 k12:{who:"K",t:"Precisely. Act only on a rule you could will to be a law for everyone. I call it the categorical imperative. My friends call it Kant being difficult.",card:"universal",next:"k13"},
 k13:{who:"K",t:"I have never travelled more than a few miles from Königsberg. But I will visit your school, in thought. And in person, if it’s on my walk.",act:"follow:kant",final:true},
 k30:{who:"K",t:"Half past three. Always half past three.",exit:true}};
const GOALS=["Talk to the clockmaker","Find Kant under the lime trees","Wake Johann up at the bridge","Go back to Kant"];
return {key:"konigsberg",props:[],photoWalls:["brick","plaster","roof","slate"],short:"Königsberg 1784",chapter:"Chapter V · Dare to Think",sub:"Königsberg, 1784",where:"Königsberg, 1784",note:"About 12 minutes · Kant, the Enlightenment and seven bridges",stepIn:"Step into Königsberg",
 start:[0,12,0],plot:{x:-14,z:14},walkBox:[-100,98,-99,24],need:2,intro:"i1",dustColor:0xfff0d0,hills:0x7a9a58,hillsFrom:190,leaf:0x5e8e40,
 cards:CARDS,who:WHO,npcof:NPCOF,nodes:NODES,goals:GOALS,looks:{},
 custom:{clock:{file:"c2_lampe",rig:true,who:"C"},kant:{file:"c2_kant",rig:true,scale:.93,who:"K"},johann:{file:"c2_johann",rig:true,scale:.96,who:"J"}},
 names:{clock:"Herr Lampe",kant:"Immanuel Kant",johann:"Johann"},
 titleCam:[[8,3.2,-12],[-10,5.6,14]],place:"Königsberg",hook:"Tonight the town votes<br>on what you are allowed to read.",
 prologue:[{"cam": [34, 30, 30], "look": [0, 2, -30], "to": [22, 22, 16], "lookTo": [0, 4, -50], "d": 7, "t": "Königsberg, 1784. A trading town on the Baltic, with a river, seven bridges and a professor you can set your clock by."}, {"cam": [8, 2.6, -12], "look": [-8, 5, 14], "to": [3, 2.2, -9], "lookTo": [-9, 5, 14], "d": 6, "t": "The king allows people to argue as much as they like, as long as they obey. A magazine in Berlin has asked: what is enlightenment?"}, {"cam": [-6, 2, 0], "look": [-12, 1.2, -6], "to": [-9.2, 1.7, -3.2], "lookTo": [-12, 1.2, -6], "d": 6, "t": "The professor has an answer. Tonight the town will vote on whether people may read it."}],
 throng:{"n": 80, "models": ["konig_m", "konig_w"], "knots": [[4, 14], [-6, 10], [10, 4], [-10, 0], [6, -8], [14, 12], [-14, 14], [0, -14], [31, -8], [9, -10], [-30, 6], [40, 8], [60, 4], [31, -46], [9, -46]], "paths": [[[-90, 2], [-40, 2], [0, 2], [50, 2], [90, 2]], [[31, 4], [31, -24], [31, -60], [31, -91]], [[9, 4], [9, -24], [9, -60], [9, -91]]]},
 crisis:{court:{"x": 0, "z": 6, "a": 0.3},shot:[[4, 3.6, 17], [0, 0, 5], [2.4, 2.8, 14.5]],"title":"The reading society","noun":"citizens","total":200,"clock":8,"cause":"for free print","against":"for the ban","roles":["A merchant","A pastor’s wife","A customs clerk","A bookseller","A garrison officer","A seamstress","A schoolmaster","A brewer","A councillor","A governess"],"intro":"New: tonight the town votes on banning the monthly journal. Walk up to people and use an idea on what they say.","use":{"sapere":{"fits":"against “let someone else think for me”","ask":"Who is doing your thinking for you?"},"universal":{"fits":"against making an exception of yourself","ask":"What if everyone did that?"},"publicreason":{"fits":"against “criticism is disobedience”","ask":"Can’t a man obey at his post and still argue in print?"}},"claims":[{"t":"I have a pastor for my conscience and a doctor for my diet. Why should I trouble to think?","weak":"sapere","you":"It is comfortable to be a minor. But who checks the pastor and the doctor, if nobody dares to use his own understanding?","win":"Comfortable, yes. And a little shameful, now you say it aloud."},{"t":"I’ll sign the ban, and go on reading the journal in secret.","weak":"universal","you":"Suppose everyone signed bans they meant to break. What would a signature be worth? What would a law be?","win":"Worth nothing. I can’t will that. Then I can’t sign."},{"t":"An officer who criticises the army is a mutineer.","weak":"publicreason","you":"On parade he must obey. But as a writer before the reading public he may point out the army’s faults. How else would they ever be mended?","win":"Obey at the post, argue in print. That is no mutiny."},{"t":"Ordinary people can’t handle ideas. Keep them in the walking-cart, like children.","weak":"sapere","you":"They can’t walk because they have never been let out of the cart. A few falls, and they learn.","win":"My own boy learned to walk by falling. Hm."},{"t":"A small lie to the censor does no harm, if the cause is good.","weak":"universal","you":"If everyone lied to officials for causes they found good, would anyone believe a declaration again?","win":"Then honesty itself would be finished. No."},{"t":"A pastor who doubts the catechism in a journal should lose his pulpit.","weak":"publicreason","you":"In the pulpit he teaches what his church requires. As a scholar, in print, he must be free to doubt it. Otherwise every creed is frozen for ever.","win":"And no generation may bind the next. I hadn’t thought so far."},{"t":"The king thinks for Prussia. That’s what kings are for.","weak":"sapere","you":"Even Frederick says: argue as much as you like, about whatever you like, only obey. He doesn’t ask you to stop thinking.","win":"If the king permits it, my laziness has no excuse."},{"t":"Let them ban it. Rules are for other people; I pay less duty than I owe as it is.","weak":"universal","you":"You rely on everyone else paying. Could you will a town where all did as you do?","win":"There would be no town. You have caught me."},{"t":"If taxpayers may complain about taxes in print, nobody will pay.","weak":"publicreason","you":"He must pay when it falls due. But he may publish his view that the tax is unjust. Paying and arguing are different acts.","win":"Pay, then argue. Orderly enough even for a Prussian."}],"ally":"I’m a subscriber. Go and talk to the others.","call":"The clock on the castle tower strikes. The society files into the hall, and the ballot box goes round.","count":"The slips are unfolded and read aloud…","early":"Hold the vote now?","callBtn":"Hold the vote","verdicts":[{"min":0.5,"flag":"free","good":1,"insight":3,"title":"The presses stay free","text":"{a} to {b}. The journal lives. Kant, exactly on time, lifts his hat to you: “You did not tell them what to think. You dared them to.”"},{"min":0.44,"flag":"compromise","good":0,"insight":2,"title":"A cautious compromise","text":"{a} to {b}. The ban carries, but so narrowly that the council adds: ‘religious questions only’. The bookseller is already planning a supplement on everything else."},{"min":0,"flag":"banned","good":0,"insight":1,"title":"The ban is signed","text":"{a} to {b}. The journal is forbidden. Three people you spoke to cancel nothing, and pass their copies along by hand."}],"history":"Kant published ‘What is Enlightenment?’ in 1784. Ten years later a royal order forbade him to write on religion. He obeyed until the king died, then published again.","names":["Herr Brandt","Frau Lindner","Herr Vogel","Frau Hartung","Leutnant Krause","Liese","Herr Wald","Frau Neumann","Rat Becker","Fräulein Reuter"]},
 life:{"game":"dice at the coffee house","coin":"groschen","voiceName":"The moral law","local":"a Prussian coat","goods":[["a rye roll",1,""],["a cup of coffee",1,"d"],["a plain Prussian coat",4,"w"],["a pinch of snuff",2,""],["a marzipan sweet",1,""],["a hooded cloak",5,"c"]],"voice":{"hit":"You used a person as a thing that was in your way.","steal":"Could you will a world where everyone takes what they please? There would be nothing left to own.","bribe":"You treated his judgement as something with a price, not a dignity.","give":"From duty, or to be seen? Only you can know.","push":"Would you make that a law for everyone? Including for those bigger than you?","sorry":"You owed that. It was not a kindness, it was his due."}},
 citizens:{"echo":{"cordoba":["Córdoba kept its library, they say. That is why we have Aristotle at all.","Córdoba burned its philosophers’ books. We read them in Latin all the same."]},"echo":{"cordoba":["Córdoba kept its library, they say. That is why we have Aristotle at all.","Córdoba burned its philosophers’ books. We read them in Latin all the same."]},"models":["cit_konig_m","cit_konig_w"],"greet":["Guten Tag.","Good day to you.","Fine weather for a walk.","You can set your watch by the professor."],"gossip":[["Professor Kant passes at half past three. Every day. To the minute.",0],["Dare to know! He wrote it in the Berlin monthly.",1],["Argue as much as you like, says the king. Only obey.",0],["Think for myself? I pay a pastor for that.",-1],["Hamann says reason can’t stand without language and faith.",-1],["Enlightenment is leaving the nursery you built for yourself. Something like that.",1],["He has never left Königsberg, and he tells the whole world how to think.",-1],["Act so that everyone could do the same. Try that at the fish market.",0],["My daughter reads now. She asks why. About everything.",1]],"n":10},
 npcs:[{id:"clock",who:"C",x:6,z:12,rot:-0.6},{id:"kant",who:"K",x:-12,z:-6,rot:0.8},{id:"johann",who:"J",x:10,z:-12,rot:-0.5}],
 duels:{main:{who:"J",name:"Johann",lives:3,rounds:[
  {claim:{id:"x1",t:"Thinking for myself is too hard. The pastor, the doctor and my books can think for me."},open:"He clutches his catechism.",
   why:["He thinks perfectly well about chess, so the problem isn’t ability. And when his guardians disagree he has to choose anyway.","Because pastors are always wrong.","Because books are expensive."],
   qs:[{q:"Who plans your moves when you play chess?",a:{id:"y1",t:"I do. I plan every move myself, ten moves ahead."},say:"Me! I’m rather good."},
       {q:"Do the pastor and the doctor ever disagree?",a:{id:"y2",t:"Constantly. About fasting, about sleep, about everything."},say:"All the time. It’s exhausting."},
       {q:"Who chose your coat?",a:{id:"y3",t:"My tailor."},say:"My tailor, of course."}],
   pairs:[["x1","y1"],["x1","y2"]],learn:["Self-incurred immaturity","He can think, as chess shows, and his guardians contradict each other anyway. What’s missing is courage, not understanding."],
   hint:"Look at something he clearly does think about himself.",hint0:"Ask about something he’s good at.",scoff:"That’s different.",crack:"Fine. But if everyone thought for themselves, there’d be chaos."},
  {claim:{id:"x2",t:"If everyone argued in public, the state would collapse. Better to keep your doubts to yourself."},
   why:["Prussia allows free argument in print and is stronger than ever, while officials still do their duty at work. Arguing in public and obeying on duty can coexist.","Because the King is kind.","Because chaos is sometimes good."],
   qs:[{q:"Has Prussia collapsed since the King allowed debate in print?",a:{id:"z1",t:"No. Prussia is stronger than ever."},say:"No… it’s doing rather well."},
       {q:"Do soldiers still obey orders on duty, even though people argue in the papers?",a:{id:"z2",t:"Yes. On duty they obey; in print they may argue."},say:"Of course they obey on duty."},
       {q:"Which paper do you read?",a:{id:"z3",t:"The Berlin monthly."},say:"The Berlinische Monatsschrift."}],
   pairs:[["x2","z1"],["x2","z2"]],learn:["The public use of reason","Argue freely as a member of the public; do your duty in your post. Free debate doesn’t mean chaos; it’s how a society grows up."],
   hint:"Has the free debate actually caused collapse?",hint0:"Ask what happened since debate in print was allowed.",scoff:"You don’t understand politics."}]}},
 claims:[{kind:"paper",x:-6,z:12,rot:2.68,label:"The Hartungsche Zeitung",masthead:"KÖNIGSBERGER ZEITUNG",text:"The common people are not ready for enlightenment.",
   round:{claim:{id:"c",t:"The common people are not ready for enlightenment."},open:"People nearby stop to listen.",why:["People become ready by using their reason, as the apprentice did. And those who declare them ‘not ready’ profit from keeping them so.","Because newspapers lie.","Because reading is easy."],
    qs:[{q:"How did the clockmaker’s apprentice learn to read?",a:{id:"a1",t:"He taught himself, from a Bible and old newspapers."},say:"Taught himself, at night."},{q:"Who decides when people are ‘ready’?",a:{id:"a2",t:"The same guardians who benefit from keeping them unready."},say:"The guardians, naturally."},{q:"How much does the paper cost?",a:{id:"a3",t:"Two groschen."},say:"Two groschen."}],
    pairs:[["c","a1"],["c","a2"]],learn:["Readiness comes from practice","Nobody becomes ready without trying, and the guardians will never declare them ready."],hint:"How do people actually become ‘ready’?",hint0:"Ask how the apprentice learned to read.",scoff:"That’s not the same thing at all."}},
  {kind:"poster",x:14,z:4,rot:-1.29,label:"A bookshop notice",text:"Read only approved books. Let the censor think for you.",
   round:{claim:{id:"c",t:"Read only approved books. Let the censor think for you."},open:"The bookseller shrugs.",why:["The censor skims titles and nobody checks him. Handing him your thinking just swaps your judgement for a worse one.","Because books are dangerous.","Because the bookseller wants money."],
    qs:[{q:"Has the censor read every book he bans?",a:{id:"a1",t:"No. He skims the titles."},say:"Ha! He reads the titles."},{q:"Who checks the censor?",a:{id:"a2",t:"Nobody checks the censor."},say:"Nobody."},{q:"What sells best?",a:{id:"a3",t:"Almanacs and sermons."},say:"Almanacs."}],
    pairs:[["c","a1"],["c","a2"]],learn:["Sapere aude","Letting someone else think for you just swaps your judgement for theirs, often a worse one."],hint:"Is the censor a reliable thinker?",hint0:"Ask whether he reads what he bans.",scoff:"That’s not the same thing at all."}}],
 activities:[{x:-14,z:6,label:"Kant’s test: could everyone do it?",type:"sort",title:"The categorical imperative",sub:"For each rule, ask Kant’s question: could everyone act on it, or would it collapse if everyone did?",lanes:["Everyone could","Collapses if everyone did"],seconds:9,need:6,
   items:[{t:"Making a promise you won’t keep, to get a loan",lane:1,why:"If everyone did, nobody would believe promises, so the trick destroys itself."},{t:"Helping someone in need when you easily can",lane:0,why:"A world where everyone does this works fine."},
    {t:"Skipping the bridge toll when nobody’s looking",lane:1,why:"If everyone did, there’d be no money for bridges."},{t:"Paying back what you borrowed",lane:0,why:"Everyone can do it, and lending depends on it."},
    {t:"Cutting the queue at the bakery",lane:1,why:"If everyone did, there’d be no queue to cut."},{t:"Telling the truth when you’re asked",lane:0,why:"Truth-telling works when everyone does it."},
    {t:"Keeping a book you promised to return",lane:1,why:"Lending would stop."},{t:"Flattering your teacher with lies",lane:1,why:"If everyone flattered, praise would mean nothing."}],
   winTitle:"Kant almost smiles",winText:"“Good. Not ‘what do I want?’ but ‘what could everyone do?’ You have a categorical imperative in your pocket now.”",loseText:"“Ask each time: if everyone did this, would it still work?”"},
  {x:4,z:-18,label:"Walk the seven bridges",type:"bridges",title:"The seven bridges of Königsberg",sub:"A famous town puzzle: walk through the city crossing each of the seven bridges exactly once. Tap the bridges in order.",
   winTitle:"Euler’s answer",winText:"It can’t be done. In 1736 the mathematician Leonhard Euler proved it by counting the bridges at each piece of land. If more than two pieces of land have an odd number, no such walk exists. His proof started a whole new branch of mathematics: graph theory."}],
 side:[{id:"hamann",who:"H",name:"Johann Georg Hamann",file:"c2_hamann",rig:true,x:16,z:-4,rot:-1.4,start:"ha1",after:"ha9",
  cards:{guardians:{title:"Who are the guardians?",tag:"Hamann",body:"Kant blames the ‘immature’ for their own laziness. But look at the guardians: the powerful who benefit from keeping people dependent. Enlightenment needs them to change too.",glyph:g('<path d="M20 44V24l12-6 12 6v20" fill="none" stroke="#e9a070" stroke-width="2"/><circle cx="32" cy="34" r="4" fill="#e9a070"/>')}},
  nodes:{ha1:{who:"H",t:"Hamann. Kant’s friend, and his worst critic. I wrote to a friend about his essay this very year. Shall I tell you what’s wrong with it?",next:"ha2"},
   ha2:{who:"H",t:"He says immaturity is ‘self-incurred’: people are lazy and cowardly. But who keeps them that way?",choices:[["The guardians: the powerful, who profit from people staying dependent.","ha3"],["Nobody. It’s their own fault.","ha2h"]]},
   ha2h:{who:"H",t:"Easy to say from a professor’s chair. Ask the servant who’d be dismissed for having an opinion.",next:"ha2"},
   ha3:{who:"H",t:"Yes! Enlightenment isn’t only a lesson for the weak; it’s a demand on the strong. Kant writes beautifully, but he lectures the wrong people.",card:"guardians",next:"ha4"},
   ha4:{who:"H",t:"Your school sounds like it argues with its founders. Then I belong there.",act:"follow:hamann",exit:true},ha9:{who:"H",t:"Reason needs language, and language is never pure. Tell Kant I said so.",exit:true}}}],
 build(H){with(H){
  const cob=mat(0xffffff,0.9,{map:tex(256,(g2,S)=>{g2.fillStyle="#8e8a82";g2.fillRect(0,0,S,S);for(let y=0;y<10;y++)for(let x=0;x<10;x++){g2.fillStyle=`hsl(${rnd(20,40)},${rnd(5,12)}%,${rnd(52,66)}%)`;g2.beginPath();g2.ellipse(x*25.6+12.8+(y%2)*12.8,y*25.6+12.8,10.5,10,0,0,6.3);g2.fill()}},[120,120])});
  photo(cob,"cobble",{rep:95,tint:0xffffff});const gr=new THREE.Mesh(new THREE.PlaneGeometry(420,420),cob);gr.rotation.x=-Math.PI/2;gr.receiveShadow=true;scene.add(gr);
  // the Pregel along the south, a grassy embankment with lime trees (the "philosophers' walk")
  const bankG=new THREE.Mesh(new THREE.PlaneGeometry(300,6),M.grass);bankG.rotation.x=-Math.PI/2;bankG.position.set(0,0.01,-17);bankG.receiveShadow=true;scene.add(bankG);
  bbox(300,0.8,0.6,ashlar(0x8a857c,{rows:2}),0,-0.3,-20.3);
  for(let x=-30;x<=30;x+=6)tree(x+rnd(-0.5,0.5),-16.5+rnd(-0.5,0.5),1.25);
  // ==== THE PREGEL AND THE SEVEN BRIDGES, after the town plan Euler used in 1736 (Merian's view; the 1763 plan) ====
  // north is +z and EAST IS -x (with east at +x the whole town was a mirror image). The Altstadt with the castle is the north bank (the square). The river comes from the east in two arms, the Old Pregel (north)
  // and the New Pregel (south), around the Lomse; a short channel separates the Lomse from the Kneiphof island with the cathedral, and west of the
  // Kneiphof the arms join. Seven bridges: Krämer and Schmiede (Altstadt-Kneiphof), Grüne and Köttel (Kneiphof-south bank), Honig (Kneiphof-Lomse),
  // Holz (Altstadt-Lomse), Hohe (Lomse-south bank).
  const WM=(()=>{const w=M.water.clone();w.userData.isWater=1;w.color.set(0x1c3030);w.opacity=1;w.transparent=false;w.envMapIntensity=0.3;w.roughness=0.1;return w})(),quay=ashlar(0x8a857c,{rows:2});
  const pool=(x0,x1,z0,z1)=>{const p=new THREE.Mesh(new THREE.PlaneGeometry(x1-x0,z1-z0),WM);p.rotation.x=-Math.PI/2;p.position.set((x0+x1)/2,0.03,(z0+z1)/2);p.receiveShadow=true;scene.add(p)};
  const NA=[-29,-19],SA=[-96,-86],CH=[-62,-56],KX=100;
  pool(-160,160,NA[0],NA[1]);pool(-160,160,SA[0],SA[1]);pool(KX,160,SA[1],NA[0]);pool(CH[0],CH[1],SA[1],NA[0]);
  // quays: stone edges along every bank
  for(const [x0,x1,z] of [[-160,160,NA[1]],[CH[1],KX,NA[0]],[-160,CH[0],NA[0]],[CH[1],KX,SA[1]],[-160,CH[0],SA[1]],[-160,160,SA[0]]])bbox(x1-x0,0.8,0.6,quay,(x0+x1)/2,-0.3,z+(z===NA[1]?-0.3:z===SA[0]?0.3:0));
  for(const x of[KX,CH[0],CH[1]])bbox(0.6,0.8,SA[1]-NA[0],quay,x+(x===CH[0]?-0.3:x===KX?-0.3:0.3),-0.3,(SA[1]+NA[0])/2);
  // the river is not walkable except over the bridges: collision boxes with gaps where the bridges stand
  const BR={north:[31,9,-75],south:[31,9,-75]};
  const runWithGaps=(z0,z1,gaps)=>{let x=-160;for(const g of [...gaps].sort((a,b)=>a-b)){addBox(x,g-1.9,z0,z1);x=g+1.9}addBox(x,160,z0,z1)};
  runWithGaps(NA[0]-0.2,NA[1]+0.2,BR.north);runWithGaps(SA[0]-0.2,SA[1]+0.2,BR.south);addBox(KX-0.2,160,SA[1],NA[0]);
  addBox(CH[0]-0.2,CH[1]+0.2,SA[1],-61.9);addBox(CH[0]-0.2,CH[1]+0.2,-58.1,NA[0]);
  // a bridge: deck rising to a gentle hump, railings with posts, piers in the water; timber or stone
  function bridge(x,z,len,alongX,stone,loose){const LB=loose&&(window.KBR=[]),BXX=!loose?bbox:(w,h,d,m,px,py,pz,ry,bm)=>{const g=new THREE.BoxGeometry(w,h,d),u=g.attributes.uv,o=new THREE.Mesh(g,m);for(let i=0;i<u.count;i++)u.setXY(i,u.getX(i)*Math.max(w,d)*.5,u.getY(i)*.6);o.position.set(px,py,pz).applyMatrix4(bm);o.castShadow=o.receiveShadow=true;o.userData.noBatch=1;scene.add(o);LB.push(o)};const W=3.6,dk=stone?ashlar(0x9a948a,{rows:1,cols:6}):M.wood,rail=stone?ashlar(0x8a857c,{rows:1}):M.darkwood;
    const bm=new THREE.Matrix4().compose(new THREE.Vector3(x,0,z),new THREE.Quaternion().setFromEuler(new THREE.Euler(0,alongX?Math.PI/2:0,0)),new THREE.Vector3(1,1,1));
    const n=8;if(PRO){// PC: planks one by one, posts, rails and braces that follow the hump, trestles in the water
      const Y=v=>.25+.45*Math.sin(Math.PI*Math.min(1,Math.max(0,v/len+.5))),hs=q=>{const v=Math.sin(q*127.1+x*3.1+z)*43758.5;return v-Math.floor(v)},wm=window.__brW||(window.__brW=(()=>{const a=mat(0xffffff,.9,{vertexColors:true});photo(a,"wood",{k:1,tint:0xffffff});const b=mat(0xffffff,.95,{vertexColors:true});photo(b,"rock",{k:1,tint:0xffffff});return[a,b]})());
      const seg=()=>({p:[],n:[],u:[],c:[]}),bx=(G,w,h,d,px,py,pz,col,o={})=>{const g=new THREE.BoxGeometry(w,h,d,1,1,o.s||1).toNonIndexed();if(o.rx)g.rotateX(o.rx);if(o.rz)g.rotateZ(o.rz);const P=g.attributes.position,N=g.attributes.normal,u=g.attributes.uv,L=Math.max(w,d);for(let i=0;i<P.count;i++){const Z=P.getZ(i)+pz;G.p.push(P.getX(i)+px,P.getY(i)+py+(o.flat?0:Y(o.at!==undefined?o.at:Z)),Z);G.n.push(N.getX(i),N.getY(i),N.getZ(i));G.u.push(u.getX(i)*L*.5+col*7,u.getY(i)*.3+col*3);const k=.72+col*.5,b=stone?[.50,.47,.41]:[.42,.33,.235];G.c.push(b[0]*k,b[1]*k,b[2]*k)}},
       out=(G,zc)=>{const g=new THREE.BufferGeometry();g.setAttribute("position",new THREE.Float32BufferAttribute(G.p,3));g.setAttribute("normal",new THREE.Float32BufferAttribute(G.n,3));g.setAttribute("uv",new THREE.Float32BufferAttribute(G.u,2));g.setAttribute("color",new THREE.Float32BufferAttribute(G.c,3));const m=wm[stone?1:0],o=new THREE.Mesh(g,m);if(loose)g.translate(0,0,-zc);o.position.set(0,0,loose?zc:0).applyMatrix4(bm);o.quaternion.setFromRotationMatrix(bm);o.castShadow=o.receiveShadow=true;o.userData.noBatch=1;scene.add(o);if(loose)LB.push(o)};
      const sl=len/n,np=Math.round(sl/(stone?.5:.25));let all=seg();for(let k=0;k<n;k++){const za=-len/2+k*sl,zm=za+sl/2;let D=loose?seg():all;for(let i=0;i<np;i++){const q=hs(k*20+i);if(stone)for(let c=0;c<5;c++)bx(D,W/5-.02,.16,sl/np-.02,-W/2+W/5*(c+.5),.07+hs(k*91+i*7+c)*.012,za+(i+.5)*sl/np,hs(k*31+i*5+c));else bx(D,W+.10+q*.14,.085,sl/np-.014,(hs(k*9+i*3)-.5)*.08,.10+q*.010,za+(i+.5)*sl/np,q)}
       if(!stone)for(const u of[-1.35,0,1.35])bx(D,.22,.26,sl+.02,u,-.08,zm,hs(k+u),{s:3});else bx(D,W-.06,.22,sl,0,-.10,zm,.3,{s:3});if(loose)out(D,zm);
       for(const e of[-1,1]){D=loose?seg():all;const X=e*(W/2-.10);if(stone){bx(D,.36,.62,sl-.012,X,.46,zm,hs(k*3+e),{s:3});bx(D,.50,.13,sl-.008,X,.835,zm,hs(k*5+e),{s:3})}
        else{const pz=za+.07;bx(D,.16,1.16,.16,X,.44,pz,hs(k*3+e));bx(D,.21,.05,.21,X,1.045,pz,.8);if(k===n-1)bx(D,.16,1.16,.16,X,.44,za+sl-.07,hs(k*4+e));bx(D,.13,.10,sl+.01,X,.95,zm,hs(k*5+e),{s:3});bx(D,.07,.09,sl,X,.56,zm,hs(k*6+e),{s:3});const a=Math.atan2(.40,sl-.2);for(const f of[-1,1])bx(D,.05,.07,Math.hypot(.40,sl-.2),X+f*.02,.33,zm,hs(k*7+f),{rx:f*a,at:zm});bx(D,.10,.10,sl,X,.17,zm,.2,{s:3})}if(loose)out(D,zm)}}
      for(const t of[-.25,.25]){if(stone){bx(all,W-.3,1.5,1.1,0,-.60,t*len,.3,{at:t*len});for(const e of[-1,1])bx(all,.78,1.5,.78,e*(W/2-.15),-.60,t*len,.35,{at:t*len});}else{for(const u of[-1.4,0,1.4])bx(all,.24,2.0,.24,u,-1.15,t*len,hs(u+t),{at:t*len,rz:u*.045});bx(all,W,.24,.28,0,-.30,t*len,.4,{at:t*len});for(const f of[-1,1])bx(all,2.9,.12,.08,0,-.75,t*len+f*.15,.3,{at:t*len,rz:f*.28})}}
      out(all,0);if(loose)LB.pop();}
    else for(let k=0;k<n;k++){const t0=k/n,t1=(k+1)/n,zm=(t0+t1)/2*len-len/2,y=0.25+0.45*Math.sin(Math.PI*(t0+t1)/2);BXX(W,0.3,len/n+0.05,dk,0,y,zm,0,bm);
      for(const sx of[-1,1])BXX(stone?0.35:0.12,stone?0.7:0.9,len/n+0.05,rail,sx*(W/2-0.1),y+(stone?0.5:0.6),zm,0,bm)}
    if(!PRO)for(const t of[-0.25,0.25])BXX(W-0.4,1.2,stone?1.2:0.4,stone?rail:M.darkwood,0,-0.3,t*len,0,bm);
    const fn=alongX?((px,pz)=>0.4+0.45*Math.sin(Math.PI*Math.min(1,Math.max(0,(px-x+len/2)/len)))):((px,pz)=>0.4+0.45*Math.sin(Math.PI*Math.min(1,Math.max(0,(pz-z+len/2)/len))));
    floors.push(alongX?{minx:x-len/2,maxx:x+len/2,minz:z-W/2,maxz:z+W/2,fn}:{minx:x-W/2,maxx:x+W/2,minz:z-len/2,maxz:z+len/2,fn});
    if(alongX){addBox(x-len/2,x+len/2,z-W/2-0.4,z-W/2);addBox(x-len/2,x+len/2,z+W/2,z+W/2+0.4)}else{addBox(x-W/2-0.4,x-W/2,z-len/2,z+len/2);addBox(x+W/2,x+W/2+0.4,z-len/2,z+len/2)}}
  bridge(31,-24,12,false,false);  // Krämerbrücke
  bridge(9,-24,12,false,false,1);    // Schmiedebrücke: of loose planks, because one day everybody jumps on it (_echo.js)
  bridge(-75,-24,12,false,false);   // Holzbrücke
  bridge(31,-91,12,false,true);   // Grüne Brücke
  bridge(9,-91,12,false,false);   // Köttelbrücke
  bridge(-75,-91,12,false,true);    // Hohe Brücke
  bridge(-59,-60,9,true,false);      // Honigbrücke
  // the Kneiphof: merchants' houses along the Langgasse at its west end; the Lomse: tall timber-framed warehouses; the south bank's suburb
  // the Kneiphof as Merian drew it (1652): a long island packed with gabled merchants' houses on both sides of the Langgasse, a cross street, the cathedral at the east end
  {const hc=[0xb4603e,0xa65236,0xc0704a,0x9a4e34,0xc8805a];let k=0;const H=(x,z,rot,w)=>{k++;bldg({x,z,rot,w:w||5.9,d:7.4,floors:k%3?4:3,style:"hansa",col:hc[k%5],sides:false});const a=Math.abs(Math.sin(rot))>.5;addBox(x-(a?3.7:3),x+(a?3.7:3),z-(a?3:3.7),z+(a?3:3.7))};
   // the Langgasse runs north-south from the Kraemer to the Gruene bridge, the Schmiedegasse from the Schmiede to the Koettel bridge; two more lanes west of them
   for(const z of [-33,-39.2,-45.4,-51.6,-63.4,-69.6,-75.8,-82])for(const [x,r] of [[37,-1],[25,1],[15.6,-1],[55,1],[67,-1],[79,1],[91,-1],[44.7,1]])H(x,z,r*Math.PI/2);
   for(const z of [-32.7,-39,-77,-83])H(2.4,z,Math.PI/2);for(const x of [-6,-12.4,-18.8,-25.2,-31.6,-38,-44.4,-50.4]){H(x,-33.2,Math.PI);H(x,-82.4,0)}
   const lane=(x0,x1,z0,z1)=>{const g=new THREE.Mesh(new THREE.PlaneGeometry(x1-x0,z1-z0),M.path);g.rotation.x=-Math.PI/2;g.position.set((x0+x1)/2,0.02,(z0+z1)/2);g.receiveShadow=true;scene.add(g)};lane(29.2,32.8,-85.6,-29.4);lane(7.2,10.8,-85.6,-29.4);lane(-54,98,-59.4,-55.6);lane(-12,46,-14,-9);
   for(const [x,z] of [[29.6,-48],[32.4,-70],[7.6,-46],[10.4,-74],[5,-66],[-20,-40.5],[-40,-76]])lamp(x,z);
   const yard=new THREE.Mesh(new THREE.PlaneGeometry(54,32),M.grass);yard.rotation.x=-Math.PI/2;yard.position.set(-27.5,0.015,-58);yard.receiveShadow=true;scene.add(yard);for(const [x,z] of [[-14,-42.5],[-26,-43],[-39,-42.5],[-12,-73.5],[-24,-73],[-46,-73.5]])tree(x,z,1.15);
   // the south bank (the Vordere Vorstadt) and the Lomse: timber warehouses by the water, then gardens and meadows with ditches
   for(let x=-92;x<=96;x+=7.2)if(Math.abs(x-31)>4&&Math.abs(x-9)>4&&Math.abs(x+75)>4){H(x,-102,0,6.6);H(x,-112,Math.PI,6.6)}
   for(let x=-70.5;x>=-120;x-=7.4)if(Math.abs(x+75)>5){bldg({x,z:-33.6,rot:Math.PI,w:6.4,d:7,floors:3,style:"hansa",timber:1,sides:false});addBox(x-3.2,x+3.2,-37.2,-30)}
   const mead=new THREE.Mesh(new THREE.PlaneGeometry(96,46),M.grass);mead.rotation.x=-Math.PI/2;mead.position.set(-111,0.022,-62);mead.receiveShadow=true;scene.add(mead);
   for(let x=-84;x>-156;x-=14){mesh(new THREE.BoxGeometry(0.5,0.05,44),mat(0x3c5a4a,0.3),x,0.03,-62,false,true);for(let z=-81;z<=-43;z+=9.5)tree(x-0.9,z+(x%28?0:4),0.62+((x*7+z*3)%5+5)%5*0.05)}
   // more of the Altstadt along the river, either side of the market
   for(const x of [40,46.6,53.2,59.8,66.4,73,79.6,-40,-46.6,-53.2,-59.8,-66.4,-83,-89.6]){H(x,-11.5,Math.PI,6.4);H(x,3,0,6.4);H(x,12.5,Math.PI,6.4)}}
  // Hanseatic brick gables around the square
  const cols=[0xb4603e,0xa65236,0xc0704a,0x9a4e34,0xc8805a];
  {// round the south of the square, wall to wall: the fronts stand corner to corner on one curve, so that no house runs into the next
   const A0=Math.PI*.065,A1=Math.PI*.935,F=a=>[Math.cos(a)*25.6,Math.sin(a)*19.6+2],nx=(a,w)=>{const p=F(a);let lo=a,hi=a+.8;for(let k=0;k<30;k++){const m=(lo+hi)/2,q=F(m);Math.hypot(q[0]-p[0],q[1]-p[1])<w?lo=m:hi=m}return lo},N=9;let lo=4,hi=10;for(let k=0;k<30;k++){const m=(lo+hi)/2;let a=A0;for(let i=0;i<N;i++)a=nx(a,m);a<A1?lo=m:hi=m}
   let a=A0;for(let i=0;i<N;i++){const b=nx(a,lo),p=F(a),q=F(b),dx=q[0]-p[0],dz=q[1]-p[1],l=Math.hypot(dx,dz),ox=dz/l,oz=-dx/l,D=9;/* outward */bldg({x:(p[0]+q[0])/2+ox*D/2,z:(p[1]+q[1])/2+oz*D/2,rot:Math.atan2(-ox,-oz),w:l-.06,d:D,floors:i%2?3:4,style:"hansa",col:cols[i%5],sides:false});a=b}}
  for(const sx of[-1,1])for(let k=0;k<3;k++){const x=sx*(32+k*0.2),z=-4-k*7;bldg({x,z,rot:sx>0?-Math.PI/2:Math.PI/2,w:6.8,d:9,floors:3,style:"hansa",col:cols[(k+2)%5],sides:false})}
  // the cathedral on the Kneiphof island across the river
  // (blender/kdom.py) 88.5 m long at 0.6: the west front faces the Schmiedegasse, the choir points east toward the Honey Bridge
  placeGLB("m/kdom.glb",1.5,0,-58,Math.PI,0.6);addBox(-4.4,2.8,-67.4,-48.6);addBox(-30,-4.2,-66.8,-49.2);addBox(-50.5,-29.8,-62.6,-53.4);
  for(const [x,z] of [[-8,4],[8,4],[-4,-12],[12,-10]])lamp(x,z);
  // a pump and a market cart
  if(PRO){placeGLB('m/kh_8.glb',2,0,2,.4,1);colliders.circ.push([2,2,.9])}else{B(new THREE.CylinderGeometry(0.25,0.3,1.6,10),IRON,2,0.8,2);B(new THREE.TorusGeometry(0.3,0.05,6,12,Math.PI),IRON,2.3,1.5,2,0,0,Math.PI/2);colliders.circ.push([2,2,0.5])}
  stall(-10,10,0.5,"#2a5a8a","#f4ecd8");stall(10,12,-0.4,"#8a2a2a","#f4ecd8");
 ;
  // ---- the Pregel at work: moored river barges, and the castle tower rising over the town to the north ----
  {const hullM=mat(0x4a3424,0.7);photo(hullM,"wood",{k:1.5,tint:0x8a6a4a});const tar=mat(0x1e1a16,0.6),sail=mat(0xd8ccb0,0.9,{side:THREE.DoubleSide}),rope=mat(0x6a5a40,0.9);
   const barge=(x,z,ry,L)=>{const g=new THREE.Group();g.position.set(x,0.0,z);g.rotation.y=ry;scene.add(g);const add=(geo,m,px,py,pz,rx,ryy,rz)=>{const o=new THREE.Mesh(geo,m);o.position.set(px,py,pz);o.rotation.set(rx||0,ryy||0,rz||0);o.castShadow=o.receiveShadow=true;g.add(o);return o};
     // a clinker hull lofted from sections: broad, flat-bottomed, rising at bow and stern
     const n=12,ring=8,pos=[],idx=[];for(let i=0;i<=n;i++){const t=i/n,zz=(t-0.5)*L,b=Math.sin(Math.PI*Math.min(1,0.15+t*0.85))*1.5+0.25,sheer=0.9+Math.pow(Math.abs(t-0.5)*2,3)*0.7;
       for(let k=0;k<=ring;k++){const a=k/ring*Math.PI;const xx=Math.cos(a)*b,yy=-Math.sin(a)*0.75*Math.max(0.3,b/1.75);pos.push(xx,yy+sheer*(1-Math.sin(a))+0.1,zz)}}
     for(let i=0;i<n;i++)for(let k=0;k<ring;k++){const a=i*(ring+1)+k,b2=a+ring+1;idx.push(a,b2,a+1,a+1,b2,b2+1)}
     const hg=new THREE.BufferGeometry();hg.setAttribute("position",new THREE.Float32BufferAttribute(pos,3));hg.setIndex(idx);hg.computeVertexNormals();const uv=[];for(let q=0;q<pos.length;q+=3)uv.push(pos[q+2]/2,pos[q+1]*3);hg.setAttribute("uv",new THREE.Float32BufferAttribute(uv,2));
     const hm=add(hg,hullM,0,0,0);hm.material=hullM.clone();hm.material.side=THREE.DoubleSide;photo(hm.material,"wood",{k:1.5,tint:0x8a6a4a});
     for(let k=-3;k<=3;k++)add(new THREE.BoxGeometry(2.9,0.08,0.25),hullM,0,0.75,k*L/8);add(new THREE.BoxGeometry(3.2,0.12,L*0.92),tar,0,0.9,0).scale.set(0.02,1,1);
     add(new THREE.CylinderGeometry(0.1,0.13,9,10),hullM,0,5.2,L*0.12);add(new THREE.CylinderGeometry(0.06,0.06,5,8),hullM,0,4.0,L*0.12-0.3,0,0,Math.PI/2);
     const sl=new THREE.CylinderGeometry(0.32,0.32,4.6,10);sl.rotateZ(Math.PI/2);add(sl,sail,0,4.0,L*0.12-0.6);
     for(const sd of[-1,1])add(new THREE.CylinderGeometry(0.012,0.012,9.5,4),rope,sd*1.1,5,L*0.12-1.5,-0.32,0,sd*0.12);
     for(let k=0;k<5;k++)add(new THREE.BoxGeometry(0.6,0.5,0.6),mat(0x8a6a44,0.8),(k%2-0.5)*0.9,1.15,-L*0.2+k*0.7);add(new THREE.CylinderGeometry(0.35,0.35,0.9,12),mat(0x6a4a2a,0.8),0.6,1.3,-L*0.32)};
   barge(20,-26.6,Math.PI/2,13);barge(-16,-26.8,-Math.PI/2+0.06,10);barge(60,-93.4,Math.PI/2,12);
   // mooring posts on the embankment
   for(const x of[-30,-14,18,34])mesh(new THREE.CylinderGeometry(0.16,0.2,1.4,10),M.darkwood,x,0.4,-20.8);
   // Königsberg Castle: the great brick tower with its pointed spire, and a long wing, over the roofs to the north
   {const cm=brick(0x8a3e2a),cm2=brick(0x6e3020),dk=mat(0x17140f,0.9),rf=mat(0x3c4a3e,0.6,{metalness:0.3}),A=ARCH,x=56,z=50,T=13,H=46;
    for(let k=0;k<4;k++){const a=k*Math.PI/2,W=k%2?T-2:T,bm=A.mtx(x+Math.sin(a)*T/2,0,z+Math.cos(a)*T/2,a);const ws=[];for(let r=0;r<4;r++)ws.push({x:0,y:8+r*9,w:1.6,h:4.4,kind:"pointed"});
      A.put(A.wall(W,H,1.2,ws,0),cm,bm);for(const h of ws){A.recess(h,0.8,dk,bm);A.voussoirs(h,{m:cm2,n:9,depth:0.3},bm)}for(const y of[7,16,25,34])A.course(W,y,[[0.12,0],[0.2,0.14],[0,0.28]],cm2,bm);A.corbels(W,H,cm2,bm,0.5);
      for(const sx of[-1,1])A.buttress(sx*(W/2-0.6),1.2,1.3,30,4,cm,bm);for(let q=0;q<5;q++)A.put(new THREE.BoxGeometry(1.2,1.6,1.2).translate(-W/2+1.2+q*(W-2.4)/4,H+0.8,-0.6),cm,bm)}
    A.spire(x,H,z,6.8,24,rf,rf,dk);
    // the castle as a quadrangle round its great courtyard (Saemann/Bläser, the homage of 1786): the Gothic west wing with stepped gables and the
    // castle church, the long baroque east wing with even rows of windows, the south wing toward the town, the north wing; the tower at the south-west corner
    bldg({x:22,z:54.5,rot:Math.PI,w:56,d:9,floors:4,style:"paris",col:0xe8dcc4,sides:false});
    bldg({x:22,z:89.5,rot:0,w:56,d:9,floors:4,style:"paris",col:0xe2d4ba,sides:false});
    bldg({x:-3.5,z:72,rot:Math.PI/2,w:44,d:9,floors:4,style:"paris",col:0xeee2cc,sides:false});
    for(let k=0;k<6;k++)bldg({x:48,z:56+k*6.4,rot:-Math.PI/2,w:6.2,d:10,floors:4,style:"hansa",col:[0x8a3e2a,0x9a4a32][k%2],sides:false});
    addBox(-8,54,50,94)}}
 }},
 startNode(id,st,NPC){const F=st.followers||[];
  if(id==="clock"){if(st.stage===0)return "c1";return "c9"}
  if(id==="kant"){if(F.includes("kant"))return "k30";if(st.stage===1)return "k1";if(st.stage===2)return "k9";if(st.stage>=3)return "k10";return null}
  if(id==="johann"){if(F.includes("johann"))return "j9";if(st.stage===2)return "j1";return null}},
 act(a,st){if(a==="toKant")st.stage=Math.max(st.stage,1);if(a==="toJohann")st.stage=Math.max(st.stage,2)},
 goalText(st){if(!st.ended){if(st.stage===2&&(st.followers||[]).includes("johann"))st.stage=3;return GOALS[st.stage]}return ""},
 goalTarget(st,NPC){if(st.ended)return null;return [NPC.clock,NPC.kant,NPC.johann,NPC.kant][st.stage]},
 endStage:4,
 endItems:[["1784","Kant’s essay ‘An Answer to the Question: What is Enlightenment?’ appeared in the Berlinische Monatsschrift. Moses Mendelssohn answered the same question in the same journal that year."],["The walk","Kant’s daily walk was so regular that, the story goes, his neighbours set their clocks by it."],["1785","A year later Kant published the Groundwork of the Metaphysics of Morals, with the categorical imperative."],["Hamann","Kant’s friend and critic Johann Georg Hamann wrote a sharp letter about the essay in 1784: why lecture the dependent and not their guardians?"],["The bridges","In 1736 Leonhard Euler proved the seven-bridges walk impossible, founding graph theory."]],
 endQ:"Where in your life do you let someone else do your thinking, and why?",
 nextHTML:"<b style=\"font-family:Marcellus,serif;color:var(--clay2)\">Next · Paris, 1791</b><br>Seven years later, in revolutionary Paris, a playwright asks whether the rights of man include women.",
 credits:"Herr Lampe and Johann are invented (Kant’s real servant was called Martin Lampe). Kant’s and Hamann’s lines are written for the game, built on their writings.",
 travelTitle:"Ready to travel on",travelText:"Johann and Kant have joined your school. Seven years later, in Paris, the rights of man are being written.",
 next:"paris1791.html"};
})();
