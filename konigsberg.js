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
return {key:"konigsberg",short:"Königsberg 1784",chapter:"Chapter V · Dare to Think",sub:"Königsberg, 1784",where:"Königsberg, 1784",note:"About 12 minutes · Kant, the Enlightenment and seven bridges",stepIn:"Step into Königsberg",
 start:[0,20,0],plot:{x:-14,z:14},need:2,intro:"i1",dustColor:0xfff0d0,hills:0x7a9a58,leaf:0x5e8e40,
 cards:CARDS,who:WHO,npcof:NPCOF,nodes:NODES,goals:GOALS,looks:{},
 custom:{clock:{file:"c_galen",h:1.42,who:"C",hue:200},kant:{file:"c_journalist",h:1.38,who:"K",hue:280},johann:{file:"c_waiter",h:1.45,who:"J",hue:120}},
 names:{clock:"Herr Lampe",kant:"Immanuel Kant",johann:"Johann"},
 citizens:{"models":["cit_konig_m","cit_konig_w"],"greet":["Guten Tag.","Good day to you.","Fine weather for a walk.","You can set your watch by the professor."],"gossip":[["Professor Kant passes at half past three. Every day. To the minute.",0],["Dare to know! He wrote it in the Berlin monthly.",1],["Argue as much as you like, says the king. Only obey.",0],["Think for myself? I pay a pastor for that.",-1],["Hamann says reason can’t stand without language and faith.",-1],["Enlightenment is leaving the nursery you built for yourself. Something like that.",1],["He has never left Königsberg, and he tells the whole world how to think.",-1],["Act so that everyone could do the same. Try that at the fish market.",0],["My daughter reads now. She asks why. About everything.",1]],"n":10},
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
 side:[{id:"hamann",who:"H",name:"Johann Georg Hamann",file:"c_galen",hue:30,x:16,z:-4,rot:-1.4,start:"ha1",after:"ha9",
  cards:{guardians:{title:"Who are the guardians?",tag:"Hamann",body:"Kant blames the ‘immature’ for their own laziness. But look at the guardians: the powerful who benefit from keeping people dependent. Enlightenment needs them to change too.",glyph:g('<path d="M20 44V24l12-6 12 6v20" fill="none" stroke="#e9a070" stroke-width="2"/><circle cx="32" cy="34" r="4" fill="#e9a070"/>')}},
  nodes:{ha1:{who:"H",t:"Hamann. Kant’s friend, and his worst critic. I wrote to a friend about his essay this very year. Shall I tell you what’s wrong with it?",next:"ha2"},
   ha2:{who:"H",t:"He says immaturity is ‘self-incurred’: people are lazy and cowardly. But who keeps them that way?",choices:[["The guardians: the powerful, who profit from people staying dependent.","ha3"],["Nobody. It’s their own fault.","ha2h"]]},
   ha2h:{who:"H",t:"Easy to say from a professor’s chair. Ask the servant who’d be dismissed for having an opinion.",next:"ha2"},
   ha3:{who:"H",t:"Yes! Enlightenment isn’t only a lesson for the weak; it’s a demand on the strong. Kant writes beautifully, but he lectures the wrong people.",card:"guardians",next:"ha4"},
   ha4:{who:"H",t:"Your school sounds like it argues with its founders. Then I belong there.",act:"follow:hamann",exit:true},ha9:{who:"H",t:"Reason needs language, and language is never pure. Tell Kant I said so.",exit:true}}}],
 build(H){with(H){
  const cob=mat(0xffffff,0.9,{map:tex(256,(g2,S)=>{g2.fillStyle="#8e8a82";g2.fillRect(0,0,S,S);for(let y=0;y<10;y++)for(let x=0;x<10;x++){g2.fillStyle=`hsl(${rnd(20,40)},${rnd(5,12)}%,${rnd(52,66)}%)`;g2.beginPath();g2.ellipse(x*25.6+12.8+(y%2)*12.8,y*25.6+12.8,10.5,10,0,0,6.3);g2.fill()}},[120,120])});
  const gr=new THREE.Mesh(new THREE.PlaneGeometry(300,300),cob);gr.rotation.x=-Math.PI/2;gr.receiveShadow=true;scene.add(gr);
  // the Pregel along the south, a grassy embankment with lime trees (the "philosophers' walk")
  const river=new THREE.Mesh(new THREE.PlaneGeometry(300,14),M.water);river.rotation.x=-Math.PI/2;river.position.set(0,-0.25,-27);scene.add(river);
  const bankG=new THREE.Mesh(new THREE.PlaneGeometry(300,6),M.grass);bankG.rotation.x=-Math.PI/2;bankG.position.set(0,0.01,-17);bankG.receiveShadow=true;scene.add(bankG);
  bbox(300,0.8,0.6,ashlar(0x8a857c,{rows:2}),0,-0.3,-20.3);addBox(-150,150,-21,-19.8);
  for(let x=-30;x<=30;x+=6)tree(x+rnd(-0.5,0.5),-16.5+rnd(-0.5,0.5),1.25);
  // a timber bridge over the river
  {bbox(4,0.25,16,M.wood,4,0.15,-26);for(const sx of[-1.9,1.9]){bbox(0.12,0.9,16,M.darkwood,4+sx,0.7,-26);for(let z=-33;z<=-19;z+=2)bbox(0.18,1.0,0.18,M.darkwood,4+sx,0.5,z)}addBox(-150,1.9,-34,-20.2);addBox(6.1,150,-34,-20.2)}
  // Hanseatic brick gables around the square
  const cols=[0xb4603e,0xa65236,0xc0704a,0x9a4e34,0xc8805a];
  for(let i=0;i<11;i++){const a=Math.PI*0.08+i/10*Math.PI*0.84;const x=Math.cos(a)*30,z=Math.sin(a)*24+2;if(z<-10)continue;bldg({x,z,rot:-a-Math.PI/2,w:rnd(6.2,7.4),d:9,floors:Math.random()<0.5?3:4,style:"hansa",col:cols[i%5],sides:false})}
  for(const sx of[-1,1])for(let k=0;k<3;k++){const x=sx*(32+k*0.2),z=-4-k*7;bldg({x,z,rot:sx>0?-Math.PI/2:Math.PI/2,w:6.8,d:9,floors:3,style:"hansa",col:cols[(k+2)%5],sides:false})}
  // the cathedral on the Kneiphof island across the river
  {const cm=brick(0x8a3e2a),x=-24,z=-44;bbox(10,22,10,cm,x,11,z);B(new THREE.ConeGeometry(7.5,14,4),smat("hansa","roofM"),x,29,z,Math.PI/4,0,0,1,1,1);bbox(30,12,12,cm,x+18,6,z);B(prism([[-6,0],[0,6],[6,0]],30),smat("hansa","roofM"),x+18,12,z,0,0,0,1,1,1);
   for(let k=0;k<5;k++)B(new THREE.CylinderGeometry(0.9,0.9,0.1,16,1,false,0,Math.PI),GLASS,x+8+k*5,7,z+6.05,Math.PI/2,0,0,1,1,1)}
  for(const [x,z] of [[-8,4],[8,4],[-4,-12],[12,-10]])lamp(x,z);
  // a pump and a market cart
  {B(new THREE.CylinderGeometry(0.25,0.3,1.6,10),IRON,2,0.8,2);B(new THREE.TorusGeometry(0.3,0.05,6,12,Math.PI),IRON,2.3,1.5,2,0,0,Math.PI/2);colliders.circ.push([2,2,0.5])}
  stall(-10,10,0.5,"#2a5a8a","#f4ecd8");stall(10,12,-0.4,"#8a2a2a","#f4ecd8");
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
