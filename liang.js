window.ERA=(function(){
const g=(p)=>'<circle cx="32" cy="32" r="26" fill="none" stroke="#d0703f" stroke-width="2"/>'+p;
const CARDS={
 sprouts:{title:"The four sprouts",tag:"Mengzi (Mencius)",body:"Anyone who suddenly sees a child about to fall into a well feels alarm and compassion, before any thought of reward. That feeling is a sprout of goodness. Every person has such sprouts; they need tending, like seedlings.",glyph:g('<path d="M32 46V28M32 30c-8-2-12-8-12-12 6 0 12 4 12 12zM32 30c8-2 12-8 12-12-6 0-12 4-12 12z" stroke="#e9a070" stroke-width="2" fill="none"/>')},
 profit:{title:"Why speak of profit?",tag:"Mengzi",body:"If the king asks ‘what profits my state?’, ministers ask ‘what profits my family?’ and everyone asks ‘what profits me?’, and the state tears itself apart. Lead with humaneness and rightness instead.",glyph:g('<circle cx="32" cy="32" r="10" fill="none" stroke="#e9a070" stroke-width="2"/><path d="M28 32h8" stroke="#e9a070" stroke-width="2"/>')},
 names:{title:"Call things by their right names",tag:"Confucius",body:"If names are not correct, words don’t match reality, and nothing can be done well. A raid called a ‘gift’ or a war called ‘peacekeeping’ hides the truth and lets wrongs go on.",glyph:g('<rect x="22" y="18" width="20" height="28" fill="none" stroke="#e9a070" stroke-width="2"/><path d="M26 26h12M26 32h12M26 38h8" stroke="#e9a070" stroke-width="2"/>')}};
const WHO={O:"Lady Wen, court official",M:"Mengzi",R:"Minister Bai"};
const NPCOF={O:"wen",M:"mengzi",R:"bai"};
const NODES={
 i1:{who:"N",t:"Time moves on, and across the world. Daliang, capital of the state of Liang, about 320 BC. China is split into warring states, and kings collect philosophers the way they collect swords.",next:"i2"},
 i2:{who:"N",t:"Today King Hui receives a famous teacher from the state of Zou. He is a follower of Confucius, and his name is Mengzi.",exit:true},
 w1:{who:"O",t:"Visitor! You’ve come for the audience? The king is impatient. He fought three wars and lost them all; he wants to hear how to make his state profitable again.",next:"w2"},
 w2:{who:"O",t:"Master Mengzi is waiting under the willows by the hall. Go quickly; Minister Bai has already warned the king against him.",act:"toMeng",exit:true},
 w9:{who:"O",t:"Under the willows, by the great hall.",exit:true},
 m1:{who:"M",t:"A traveller. Good. Let me ask you something before the king does. Imagine you suddenly see a small child crawling towards the edge of a well. What do you feel?",choices:[["Alarm, and the urge to grab her, before I think about anything else.","m2"],["I’d think about whether the parents would reward me.","m1h"]]},
 m1h:{who:"M",t:"Would you? Truly? Before any thought, wouldn’t your heart jump? Try again, honestly.",next:"m1"},
 m2:{who:"M",t:"Yes. Not for reward, not for reputation. That jolt of compassion is a sprout of goodness. Every person has it. Even ministers.",card:"sprouts",next:"m3"},
 m3:{who:"M",t:"Speaking of ministers: Minister Bai is by the bridge, telling everyone that only profit matters. Go and talk to him. I need to save my voice for the king.",act:"toBai",exit:true},
 m9:{who:"M",t:"Minister Bai is by the bridge.",exit:true},
 r1:{who:"R",t:"Another follower of the old windbag? Listen. Kingdoms don’t run on kindness. They run on grain, taxes and soldiers. Profit is the only rule.",next:"r2"},
 r2:{who:"R",duel:"main",win:"r3",lose:"r2L"},
 r2L:{who:"N",t:"Minister Bai waves you away and returns to his ledgers. Ask about his own experience first.",next:"r2"},
 r3:{who:"R",t:"…The clerk who robbed me did ask himself what profited him. Hm. Fine. I’ll come to your school and keep the accounts. Someone has to.",act:"follow:bai",exit:true},
 r9:{who:"R",t:"I’m auditing my own clerks. Kindly.",exit:true},
 m10:{who:"M",t:"Minister Bai is with you? Then you understand what I will tell the king. He will ask me: ‘Venerable sir, what will you profit my state?’",next:"m11"},
 m11:{who:"M",t:"What should I answer?",choices:[["Why speak of profit? If the king seeks profit, everyone below will seek their own, and the state will tear itself apart. Lead with humaneness and rightness.","m12"],["Promise him gold.","m11h"]]},
 m11h:{who:"M",t:"And when the gold runs out, so does his loyalty. Try again.",next:"m11"},
 m12:{who:"M",t:"Yes. That is exactly how I will begin. Whether he listens is another matter. Kings rarely do. Their students sometimes do.",card:"profit",next:"m13"},
 m13:{who:"M",t:"I will come to your school. A teacher should go where the sprouts are tended.",act:"follow:mengzi",final:true},
 m30:{who:"M",t:"Tend the sprouts. Every day a little.",exit:true}};
const GOALS=["Talk to the court official","Find Mengzi under the willows","Debate Minister Bai at the bridge","Return to Mengzi"];
return {key:"liang",props:[],photoWalls:["ashlar","plaster"],short:"Liang, 320 BC",chapter:"Chapter II · The Child at the Well",sub:"Daliang, state of Liang, about 320 BC",where:"Daliang, c. 320 BC",note:"About 12 minutes · Mengzi, Zhuangzi and the warring states",stepIn:"Step into Daliang",
 start:[0,20,0],walkBox:[-129,129,-105,121],plot:{x:-15,z:14},need:2,intro:"i1",dustColor:0xfff0d8,hills:0x8a9a62,leaf:0x6a9a48,grassH:0.6,
 cards:CARDS,who:WHO,npcof:NPCOF,nodes:NODES,goals:GOALS,looks:{},
 custom:{wen:{file:"woman_chibi",h:1.42,who:"O",hue:160},mengzi:{file:"socrates_chibi",h:1.42,who:"M",hue:210},bai:{file:"c_marcus",h:1.45,who:"R",hue:40}},
 names:{wen:"Lady Wen",mengzi:"Mengzi",bai:"Minister Bai"},
 crisis:{"title":"The king’s council","noun":"courtiers","total":60,"clock":8,"cause":"for opening the granaries","against":"for war","roles":["A minister","A court lady","An old general","A weaver","A village elder","A granary keeper’s wife","A tax collector","A silk merchant","A young officer","A diviner"],"intro":"New: the council meets at dusk. Famine or war? Walk up to the courtiers and use an idea on what they say.","use":{"sprouts":{"fits":"against “people are selfish by nature”","ask":"If you saw a child about to fall into a well, would you feel nothing?"},"profit":{"fits":"against “what do we gain?”","ask":"If everyone here asks only what profits him, what becomes of the state?"},"names":{"fits":"against a pretty name for an ugly thing","ask":"What would you call it if it happened to you?"}},"claims":[{"t":"People only help when there is something in it for them. That’s nature.","weak":"sprouts","you":"A child is crawling toward a well. Before you think of any reward, your heart jumps. Whose profit was that?","win":"…It jumps. Before I think. I can’t deny it."},{"t":"Opening the granaries gains the king nothing. Grain is power.","weak":"profit","you":"If the king asks only what profits him, his ministers ask what profits their families and the farmers what profits them. Who is left to defend Liang?","win":"A state where everyone grabs. I have seen where that ends."},{"t":"It isn’t a famine. The court calls it ‘a lean season’.","weak":"names","you":"People are eating bark and selling their children. If that isn’t called famine, what would be?","win":"Famine, then. And a famine needs an answer, not a nicer name."},{"t":"Those villagers are rough people. They don’t feel things as we do.","weak":"sprouts","you":"Their mothers would run to the same well for the same child. The sprout is in everyone. Only the tending differs.","win":"The same alarm, the same running feet. I spoke carelessly."},{"t":"War with Qi would bring us land. Land is profit.","weak":"profit","you":"And when your neighbours reason the same way about your land? Lead with profit and you teach everyone to raid you.","win":"Then we would be teaching Qin our own lesson. I withdraw it."},{"t":"We aren’t taking their sons. We are ‘inviting them to serve’.","weak":"names","you":"If they may not refuse, is it an invitation? Call it what it is, and then see if you can defend it.","win":"Conscription. Said plainly, it is harder to vote for."},{"t":"The dead by the roadside? I didn’t kill them. The harvest did.","weak":"names","you":"Is there a difference between killing a man with a blade and killing him with a policy? Master Meng asked the king that.","win":"…The king said there was none. I remember his face."},{"t":"A ruler who shows pity looks weak. Nobody follows weakness.","weak":"sprouts","you":"They tell of a king who spared an ox because he couldn’t bear its trembling. That same feeling, stretched as far as his people, is how one rules.","win":"Everyone knows that story. Perhaps pity is where authority begins."},{"t":"Feed them this year and they’ll expect it every year. Where’s the gain?","weak":"profit","you":"The gain is a people who would stand by you instead of fleeing east. But ask ‘what’s my gain’ first and you will never have it.","win":"Loyalty can’t be bought, only grown. Very well."}],"ally":"I’m for the granaries already. Go and talk to the others.","call":"The bell sounds. The courtiers take their places before the king.","count":"One by one they speak, and the scribe marks the tally…","early":"Call the council now?","callBtn":"Call the council","verdicts":[{"min":0.5,"flag":"relief","good":1,"insight":3,"title":"The granaries open","text":"{a} to {b}. Carts roll east before dawn. Mengzi watches them go: “You didn’t argue for kindness. You showed them they already had it.”"},{"min":0.44,"flag":"half","good":0,"insight":2,"title":"Half measures","text":"{a} to {b}. War wins, but only just, and the king sends one granary’s worth east to quiet the doubters. A few courtiers won’t meet his eye."},{"min":0,"flag":"war","good":0,"insight":1,"title":"The drums of war","text":"{a} to {b}. The levy lists go out at dawn. Still, some who voted for war walk home slower than they came."}],"history":"Mengzi left Liang without persuading King Hui, whose state kept losing wars. His book outlived every kingdom of his day.","names":["Tian","Old Ji","Pang","Wei","Gao","Ah Lin","Zou","Master Qi","Shen","Old Wu"]},
 life:{"game":"liubo","coin":"bronze coins","voiceName":"The sprouts","local":"a hemp robe like theirs","goods":[["a bowl of millet",1,""],["a cup of hot tea",1,"d"],["a hemp robe",4,"w"],["a bundle of silk thread",3,""],["a roasted sweet potato",1,""],["a hooded cloak",5,"c"]],"voice":{"hit":"The sprout of compassion was there. You stepped on it.","steal":"‘What profits me?’ That was the king’s question too.","bribe":"Buy a minister and you have taught him to ask: what profits me?","give":"That was the sprout. Tend it.","push":"Even a small cruelty is practice.","sorry":"Shame at a wrong is one of the four sprouts. It is growing."}},
 citizens:{"models":["cit_liang_m"],"greet":["Peace, traveller.","Have you eaten?","You’ve come far.","Careful, the road is muddy."],"gossip":[["Master Meng told the king: why speak of profit? Speak of what is right.",1],["A child about to fall into a well. Anyone would run to help. That’s his whole argument.",1],["Fine words. Will kindness stop Qin’s armies?",-1],["Zhuangzi dreamed he was a butterfly. Now he isn’t sure which one is dreaming.",0],["The king wants a strong state. The scholars want a good one.",0],["They say Zhuangzi turned down a minister’s seal to keep fishing.",0],["Human nature is good? He should meet my landlord.",-1],["Barley sprouts by itself, if you don’t pull at it.",1],["Every court has a wandering scholar now. And every scholar has an appetite.",-1]],"n":10},
 npcs:[{id:"wen",who:"O",x:4,z:12,rot:-0.5},{id:"mengzi",who:"M",x:-10,z:-4,rot:0.8},{id:"bai",who:"R",x:5,z:-8.6,rot:-0.4}],
 duels:{main:{who:"R",name:"Minister Bai",lives:3,rounds:[
  {claim:{id:"x1",t:"A kingdom runs on profit. If everyone pursues profit, the state grows rich."},open:"He taps his abacus.",
   why:["If everyone pursues their own profit, his own clerk robbing him is exactly what follows. Profit as the only rule turns everyone against everyone, including him.","Because profit is boring.","Because the king lost three wars."],
   qs:[{q:"Has anyone in your own office ever pursued their own profit?",a:{id:"y1",t:"My chief clerk stole from the granary last winter."},say:"My clerk. Stole half a granary."},
       {q:"Why did the king lose his last war?",a:{id:"y2",t:"His generals fought for their own rewards, not for the state."},say:"The generals squabbled over plunder."},
       {q:"How many coins are in the treasury?",a:{id:"y3",t:"Fewer than last year."},say:"Fewer than last year."}],
   pairs:[["x1","y1"],["x1","y2"]],learn:["Why speak of profit?","When everyone pursues profit, everyone pursues it against everyone else: clerks against ministers, generals against kings."],
   hint:"What happens when the people below him follow his rule?",hint0:"Ask whether anyone in his office pursued their own profit.",scoff:"That’s just a bad clerk.",crack:"Kindness won’t fill granaries. People only behave when they fear punishment."},
  {claim:{id:"x2",t:"People only do good when they fear punishment. Take away fear and they’ll do nothing good."},
   why:["He jumped to save a drowning stranger with no fear of punishment at all. Fear isn’t the only thing that moves people to do good.","Because punishment is cruel.","Because the canal is deep."],
   qs:[{q:"Have you ever helped someone with no reward and no punishment involved?",a:{id:"z1",t:"Last spring I pulled a stranger’s boy out of the canal without thinking."},say:"…I once jumped into the canal for a boy. Didn’t think."},
       {q:"Did anyone order you to?",a:{id:"z2",t:"No one ordered me. There was no time."},say:"No one ordered me. There was no time."},
       {q:"How wide is the canal?",a:{id:"z3",t:"Twenty paces."},say:"Twenty paces."}],
   pairs:[["x2","z1"],["x2","z2"]],learn:["The four sprouts","Goodness can spring up with no fear of punishment, as the child at the well and the boy in the canal show. The sprouts are already there; they need tending."],
   hint:"Has he himself ever done good without fear?",hint0:"Ask whether he ever helped someone with no reward or punishment.",scoff:"Once doesn’t count."}]}},
 claims:[{kind:"poster",x:-6,z:12,rot:2.68,label:"A Legalist proclamation",text:"Strict punishments are the only way to make people good.",
   round:{claim:{id:"c",t:"Strict punishments are the only way to make people good."},open:"People nearby stop to listen.",why:["The harshest state has the most rebels and the most thieves. Punishment alone breeds evasion, not goodness.","Because laws are written in ink.","Because the posters are new."],
    qs:[{q:"Which state has the harshest laws?",a:{id:"a1",t:"Our neighbour, and it has the most rebels and bandits."},say:"Next door. Full of bandits."},{q:"What do people do when the inspector leaves?",a:{id:"a2",t:"They go back to cheating."},say:"The moment he’s gone? Cheat."},{q:"Who wrote this?",a:{id:"a3",t:"A clerk of the Ministry of Punishments."},say:"The ministry."}],
    pairs:[["c","a1"],["c","a2"]],learn:["Lead by virtue","Confucius: lead by punishment and people avoid punishment but feel no shame; lead by virtue and they become good on their own."],hint:"Do punishments actually make people good, or just careful?",hint0:"Ask what people do when the inspector leaves.",scoff:"That’s not the same thing at all."}},
  {kind:"poster",x:14,z:4,rot:-1.29,label:"A woodcutters’ sign",text:"Cut down the crooked tree. A useless tree is worthless.",
   round:{claim:{id:"c",t:"Cut down the crooked tree. A useless tree is worthless."},open:"A woodcutter sharpens his axe.",why:["The crooked tree has survived for centuries and shades the whole market because carpenters had no use for it. Its ‘uselessness’ is exactly its value.","Because axes are dangerous.","Because wood is cheap."],
    qs:[{q:"Why is that crooked tree so ancient, when the straight ones are gone?",a:{id:"a1",t:"Every carpenter passed it by. Its wood is no good for anything."},say:"No carpenter ever wanted it."},{q:"Where does the market sit in summer?",a:{id:"a2",t:"In the shade of the crooked tree."},say:"Under the crooked tree, of course."},{q:"How sharp is your axe?",a:{id:"a3",t:"Very."},say:"Very sharp."}],
    pairs:[["c","a1"],["c","a2"]],learn:["The usefulness of the useless","Zhuangzi: the tree survived because it was ‘useless’, and now it shelters everyone. What we call useless can be what lets things live."],hint:"Why did this tree survive at all?",hint0:"Ask why the crooked tree is so old.",scoff:"That’s not the same thing at all."}}],
 activities:[{x:-14,z:6,label:"Correct the names",type:"sort",title:"The rectification of names",sub:"Confucius said: if names are not correct, nothing can be done well. Does each name fit the reality, or does it hide it?",lanes:["Name fits","Name hides the truth"],seconds:9,need:6,
   items:[{t:"Calling a surprise tax raid ‘a voluntary gift to the king’",lane:1,why:"Nobody volunteered. The name hides a raid."},{t:"Calling a ruler who feeds his people in famine ‘a true king’",lane:0,why:"The name fits the reality."},
    {t:"Calling an invasion of a neighbour ‘restoring harmony’",lane:1,why:"A war renamed as peace."},{t:"Calling a son who cares for his old parents ‘filial’",lane:0,why:"The name fits."},
    {t:"Calling a minister who flatters the king ‘loyal’",lane:1,why:"Loyalty sometimes means telling the king hard truths."},{t:"Calling a promise kept ‘trustworthy’",lane:0,why:"The name fits the act."},
    {t:"Calling forced labour on the walls ‘an honour’",lane:1,why:"Nobody asked for this ‘honour’."},{t:"Calling a teacher who learns from students ‘wise’",lane:0,why:"Confucius would agree."}],
   winTitle:"Lady Wen bows",winText:"“You would make a good court historian. Correct names first; then everything else can be put right.”",loseText:"“Look at what each thing actually is, then at what it’s called.”"}],
 side:[{id:"zhuangzi",who:"Z",name:"Zhuangzi",file:"euthyphro_chibi",hue:150,x:2,z:-14.2,rot:0.1,start:"zh1",after:"zh9",
  cards:{fish:{title:"The joy of fish",tag:"Zhuangzi",body:"‘You’re not a fish, how do you know the fish are happy?’ ‘You’re not me, how do you know I don’t know?’ Every view comes from somewhere. Hold your certainties lightly, and enjoy the river.",glyph:g('<path d="M16 32c8-10 20-10 28 0-8 10-20 10-28 0zM44 32l8-6v12z" fill="none" stroke="#e9a070" stroke-width="2"/><circle cx="24" cy="30" r="2" fill="#e9a070"/>')}},
  nodes:{zh1:{who:"Z",t:"Zhuangzi. I came to visit my old friend Huizi, the king’s minister. We stood on this bridge and I said: look how happily the fish swim!",next:"zh2"},
   zh2:{who:"Z",t:"Huizi said: you are not a fish, how do you know the fish are happy? What would you have answered?",choices:[["You’re not me, so how do you know I don’t know that the fish are happy?","zh3"],["He’s right. We can’t know anything.","zh2h"]]},
   zh2h:{who:"Z",t:"Then how did Huizi know that I didn’t know? Ha! Try again.",next:"zh2"},
   zh3:{who:"Z",t:"Exactly what I said! And then: you asked how I know, so you already admitted I know. I know it here, standing above the river. Every view comes from somewhere.",card:"fish",next:"zh4"},
   zh4:{who:"Z",t:"I once dreamed I was a butterfly. Or perhaps a butterfly is now dreaming it’s me. Either way, I’ll come to your school, if I don’t wander off.",act:"follow:zhuangzi",exit:true},zh9:{who:"Z",t:"The fish are still happy. I checked.",exit:true}}}],
 build(H){with(H){
  const earth=mat(0xffffff,0.95,{map:tex(256,(g2,S)=>{g2.fillStyle="#b8a07a";g2.fillRect(0,0,S,S);for(let i=0;i<900;i++){g2.fillStyle=["#a8906a","#c4ae88","#9c8662"][i%3];g2.globalAlpha=0.6;g2.beginPath();g2.ellipse(Math.random()*S,Math.random()*S,rnd(2,8),rnd(1,4),Math.random()*3,0,6.3);g2.fill()}g2.globalAlpha=1},[60,60])});
  photo(earth,"earth",{rep:240,tint:0xd6cbb8});const gr=new THREE.Mesh(new THREE.PlaneGeometry(900,900),earth);gr.rotation.x=-Math.PI/2;gr.receiveShadow=true;scene.add(gr);
  const flag=mat(0xffffff,0.9,{map:tex(256,(g2,S)=>{g2.fillStyle="#8c8478";g2.fillRect(0,0,S,S);for(let y=0;y<8;y++)for(let x=0;x<8;x++){g2.fillStyle=`hsl(30,${rnd(4,10)}%,${rnd(44,56)}%)`;g2.fillRect(x*32+2,y*32+2,28,28)}},[12,12])});
  {const p=new THREE.Mesh(new THREE.PlaneGeometry(26,19),flag);p.rotation.x=-Math.PI/2;p.position.set(0,0.01,-0.5);p.receiveShadow=true;scene.add(p)}
  const red=mat(0x9a2a22,0.45);photo(red,"lacquer",{k:2,tint:0xffffff}),tileM=shingles(0x4a4e52,{rows:12,cols:10,round:1,tile:1.0,r:0.6}),wood=mat(0x6a4a2e,0.7),stoneM=ashlar(0x9a9488,{rows:3,cols:3}),plasterM=plaster(0xe8dcc2,{tile:3});
  const roofM=tileM.clone();roofM.side=THREE.DoubleSide;roofM.userData=Object.assign({},tileM.userData);
  const lattice=(()=>{const c=document.createElement("canvas");c.width=c.height=128;const x=c.getContext("2d");x.fillStyle="#f2e6c8";x.fillRect(0,0,128,128);x.strokeStyle="#6a4a2e";x.lineWidth=5;for(let i=0;i<=128;i+=16){x.beginPath();x.moveTo(i,0);x.lineTo(i,128);x.stroke();x.beginPath();x.moveTo(0,i);x.lineTo(128,i);x.stroke()}const t=new THREE.CanvasTexture(c);t.encoding=THREE.sRGBEncoding;const m=mat(0xffffff,0.8,{map:t,emissive:0x2a1a08,emissiveIntensity:0.15});m.userData.keepUV=true;return m})();
  // a timber hall: stone platform, red columns, lattice walls, hip-and-gable roof with upturned eaves
  function hall(x,z,w,d,ry,big,y0){const bm=new THREE.Matrix4().compose(new THREE.Vector3(x,y0||0,z),new THREE.Quaternion().setFromEuler(new THREE.Euler(0,ry,0)),new THREE.Vector3(1,1,1));const ph=big?1.2:0.6,ch=big?4.2:3.2;
    bbox(w+1.6,ph,d+1.6,stoneM,0,ph/2,0,0,bm);for(let k=0;k<3;k++)bbox(3,0.2,0.5,stoneM,0,ph-0.2*(k+1)+0.1,d/2+0.8+k*0.5,0,bm);
    const nx=Math.round(w/2.6),nz=Math.max(2,Math.round(d/2.6));for(let i=0;i<=nx;i++)for(const sz of[-1,1]){B(new THREE.CylinderGeometry(0.2,0.22,ch,12),red,-w/2+i*w/nx,ph+ch/2,sz*d/2,0,0,0,1,1,1,bm)}
    for(let i=0;i<=nz;i++)for(const sx of[-1,1])B(new THREE.CylinderGeometry(0.2,0.22,ch,12),red,sx*w/2,ph+ch/2,-d/2+i*d/nz,0,0,0,1,1,1,bm);
    for(let i=0;i<nx;i++){const cx=-w/2+(i+0.5)*w/nx;if(i===Math.floor(nx/2))bbox(w/nx-0.5,ch-0.6,0.06,mat(0x2a1a10,0.8),cx,ph+(ch-0.6)/2,d/2-0.4,0,bm);else B(new THREE.BoxGeometry(w/nx-0.5,ch-0.8,0.06),lattice,cx,ph+(ch-0.8)/2+0.2,d/2-0.4,0,0,0,1,1,1,bm)}
    bbox(w-0.6,ch,d-0.8,plasterM,0,ph+ch/2,-0.2,0,bm);
    bbox(w+0.6,0.35,d+0.6,red,0,ph+ch+0.17,0,0,bm);for(let i=0;i<=nx*2;i++)bbox(0.18,0.3,0.6,mat(0x2a6a5a,0.6),-w/2+i*w/(nx*2),ph+ch+0.45,d/2+0.2,0,bm);
    const ry0=ph+ch+0.5,ov=1.4,rh=big?3.2:2.4;const roofG=new THREE.BufferGeometry();const W2=w/2+ov,D2=d/2+ov;
    const pts=[[-W2,0,-D2],[W2,0,-D2],[W2,0,D2],[-W2,0,D2],[-w/2+d/2*0.6,rh,0],[w/2-d/2*0.6,rh,0]];const idx=[0,4,1,1,4,5,1,5,2,2,5,4,2,4,3,3,4,0];const pos=[];for(const i of idx)pos.push(...pts[i]);
    roofG.setAttribute("position",new THREE.Float32BufferAttribute(pos,3));const P=roofG.attributes.position;for(let i=0;i<P.count;i++){const px=P.getX(i),pz=P.getZ(i),py=P.getY(i);if(py<0.01){const c=Math.max(Math.abs(px)/W2,Math.abs(pz)/D2);P.setY(i,py+(c>0.98&&Math.abs(px)/W2>0.98&&Math.abs(pz)/D2>0.98?0.7:0.25))}}roofG.computeVertexNormals();
    B(roofG,roofM,0,ry0,0,0,0,0,1,1,1,bm);B(roofG.clone().scale(0.985,0.97,0.985).translate(0,-0.12,0),mat(0x5a3a22,0.8,{side:THREE.BackSide}),0,ry0,0,0,0,0,1,1,1,bm);bbox(w-d*0.6+0.4,0.4,0.5,mat(0x2a2c30,0.5),0,ry0+rh+0.15,0,0,bm);
    for(const sx of[-1,1]){B(new THREE.ConeGeometry(0.25,0.9,6),mat(0x2a2c30,0.5),sx*(w/2-d*0.3+0.2),ry0+rh+0.6,0,0,0,sx*0.4,1,1,1,bm);for(const sz of[-1,1])B(new THREE.ConeGeometry(0.15,0.8,6),tileM,sx*W2*0.98,ry0+0.95,sz*D2*0.98,0,sz*0.6,-sx*0.6,1,1,1,bm)}
    colliders.circ.push([x,z,Math.max(w,d)*0.55+0.8])}
  // ==== DALIANG, capital of Wei, c. 320 BC. One scale: 1 m = 0.8 units; buildings in blender/liang.py ====
  // The city itself lies 10 m under modern Kaifeng and has never been dug, so the plan follows the Kaogong ji (court in front, market behind, ancestral
  // temple left, altar of soil right, streets on a grid) and excavated capitals (Handan, Xianyang). North is -z.
  const KM=0.8,put=(n,x,z,ry)=>placeGLB("m/l_"+n+".glb",x,0,z,ry||0,KM);
  put("tai",0,-62,0);
  {const PZ=y=>-62-y*KM,X1=3.36;   // blender -y is game +z
   floors.push({minx:-X1,maxx:X1,minz:PZ(-16.3),maxz:PZ(-40),fn:(x,z)=>Math.max(0,Math.min(9.04,(PZ(-40)-z)/(23.7*KM)*9.04)),h:9.04});floors.push({minx:-17.6,maxx:17.6,minz:-62-13.2,maxz:-62+13.05,h:9.04});
   for(const q of[-1,1]){addBox(q>0?3.7:-25.8,q>0?25.8:-3.7,-83,-41);addBox(q>0?3.3:-4,q>0?4:-3.3,-43,-29.4)}addBox(-26,26,-83,-75);
   for(const q of[-1,1])colliders.box&&0;for(let i=0;i<=9;i++){const x=(-16+i*32/9)*KM;colliders.circ.push([x,-62+11*KM,0.35]);}}
  put("que",-13,-24,0);put("que",13,-24,0);addBox(-15.2,-10.8,-26.2,-21.8);addBox(10.8,15.2,-26.2,-21.8);
  const wallM=mat(0xc8b48a,0.95);photo(wallM,"earth",{k:1,tint:0xe6d6b4});
  // walled wards of courtyard houses on the street grid
  {const L=[];for(const q of[-1,1])for(let c=0;c<6;c++)for(let k=0;k<7;k++){const x=q*(27+c*16.4+(c>1?5:0)+(c>3?5:0)),z=(c<2?31:9)+k*20.6-(c>=2?20.6:0)+(k>2?5:0);if(z>116||Math.abs(x)>124)continue;const f=k%2;L.push([x,0,z,f?Math.PI:0,KM,KM,KM]);
      const s=f?-1:1;addBox(x-7.5,x-6.9,z-9.8,z+9.8);addBox(x+6.9,x+7.5,z-9.8,z+9.8);addBox(x-7.5,x+7.5,z-s*9.8-0.4,z-s*9.8+0.4);addBox(x-7.5,x-1.2,z+s*9.6-0.3,z+s*9.6+0.3);addBox(x+1.2,x+7.5,z+s*9.6-0.3,z+s*9.6+0.3);addBox(x-6.6,x+6.6,z-s*9.4-0.2,z-s*4.2+0.2);addBox(x-7,x-3.4,z-2,z+5.8);addBox(x+3.4,x+7,z-2,z+5.8)}
   const cl={};for(const e of L){const k=Math.round(e[0]/45)+"_"+Math.round(e[2]/45);(cl[k]=cl[k]||[]).push(e)}for(const k in cl)instGLB("m/l_house.glb",cl[k])}
  {
   // well
   {const w=mesh(new THREE.CylinderGeometry(0.9,1.0,0.8,20,1,true),stoneM,-8,0.4,8);w.material=stoneM;mesh(new THREE.CircleGeometry(0.85,20),M.water,-8,0.3,8).rotation.x=-Math.PI/2;for(const sx of[-0.9,0.9])mesh(new THREE.BoxGeometry(0.12,1.8,0.12),M.wood,-8+sx,0.9,8);mesh(new THREE.CylinderGeometry(0.08,0.08,2,8),M.wood,-8,1.7,8).rotation.z=Math.PI/2;colliders.circ.push([-8,8,1.2])}
   // haystacks and grain jars
   for(const [x,z] of [[-22,14],[-24,16],[22,14],[25,-12]]){const h=mesh(new THREE.ConeGeometry(1.2,1.8,14),mat(0xc9a85a,0.95),x,0.9,z);colliders.circ.push([x,z,1.2])}
   for(let i=0;i<6;i++){const x=12+i*0.9,z=-6+(i%2)*0.8;const j=mesh(ampG,mat(0x6a4a32,0.7),x,0,z);j.scale.setScalar(1.6)}
  }
// the ancestral temple of the house of Wei, east of the palace, in its own walled court
put("temple",62,-56,0);addBox(51.6,72.4,-62.8,-49.2);{const T0=62,A0=-62;const wm=mat(0xc8b48a,0.95);photo(wm,"earth",{k:1,tint:0xe6d6b4});const W=(cx,cz,w,d)=>{bbox(w,2.4,d,wm,cx,1.2,cz,0);bbox(w+0.4,0.2,d+0.6,M.tile||wm,cx,2.5,cz,0);addBox(cx-w/2,cx+w/2,cz-d/2,cz+d/2)};
 W(T0,-74,40,0.8);W(T0-20,-55,0.8,38);W(T0+20,-55,0.8,38);W(T0-12,-36,16,0.8);W(T0+12,-36,16,0.8);
 // the altar of soil and grain to the west: a square earthen mound in the five colours of the directions, a low wall with four gates, a sacred tree
 const cols=[[0,0,0xd8b84a],[1,0,0x3a7a6a],[0,1,0xb8432e],[-1,0,0xece6d8],[0,-1,0x2a2622]];mesh(new THREE.BoxGeometry(12,0.6,12),stoneM,A0,0.3,-56);
 for(const [dx,dz,c] of cols)mesh(new THREE.BoxGeometry(dx||dz?3:3.4,0.5,dx||dz?3:3.4),mat(c,0.95),A0+dx*3.2,0.85,-56+dz*3.2);for(const [dx,dz] of [[1,1],[1,-1],[-1,1],[-1,-1]])mesh(new THREE.BoxGeometry(3,0.45,3),mat(0xb09a72,0.95),A0+dx*3.2,0.82,-56+dz*3.2);
 addBox(A0-6.2,A0+6.2,-62.2,-49.8);for(const [cx,cz,w,d] of [[A0-9.5,-72,13,0.6],[A0+9.5,-72,13,0.6],[A0-9.5,-40,13,0.6],[A0+9.5,-40,13,0.6],[A0-16,-65.5,0.6,13],[A0-16,-46.5,0.6,13],[A0+16,-65.5,0.6,13],[A0+16,-46.5,0.6,13]]){bbox(w,1.2,d,wm,cx,0.6,cz,0);addBox(cx-w/2,cx+w/2,cz-d/2,cz+d/2)}
 for(const [x,z] of [[-74,-68],[-50,-68],[-74,-44],[-50,-44]])tree(x,z,1.5)}
  // the city wall of rammed earth, nine metres high, a gate where each main street meets it
  {const X0=-136,X1=136,Z0=-112,Z1=128,W=[],G=[[0,Z1,0],[X0,-2,-Math.PI/2],[X1,-2,Math.PI/2],[0,Z0,Math.PI]];
   const run=(x0,z0,x1,z1,ry)=>{const L=Math.hypot(x1-x0,z1-z0),n=Math.round(L/16);for(let i=0;i<n;i++){const x=x0+(x1-x0)*(i+0.5)/n,z=z0+(z1-z0)*(i+0.5)/n;let px=x,pz=z,s=L/n/16;const g=G.find(g=>Math.hypot(g[0]-x,g[1]-z)<L/n/2+9.5);if(g)continue;W.push([px,0,pz,ry,KM*s,KM,KM])}
     for(const g of G)if(Math.hypot(g[0]-x0,g[1]-z0)+Math.hypot(g[0]-x1,g[1]-z1)<L+1)for(const q of[-1,1])W.push([g[0]+q*(x1-x0)/L*19,0,g[1]+q*(z1-z0)/L*19,ry,KM*1.05,KM,KM])};
   run(X0,Z1,X1,Z1,0);run(X0,Z0,X1,Z0,Math.PI);run(X0,Z0,X0,Z1,-Math.PI/2);run(X1,Z0,X1,Z1,Math.PI/2);const cl={};for(const e of W){const k=Math.round(e[0]/80)+"_"+Math.round(e[2]/80);(cl[k]=cl[k]||[]).push(e)}for(const k in cl)instGLB("m/l_wall.glb",cl[k]);
   for(const [x,z,r2] of G)put("gate",x,z,r2)}
  // the Hao river with a stone arch bridge, willows along it
  {const river=new THREE.Mesh(new THREE.PlaneGeometry(276,6),(()=>{const w=M.water.clone();w.color.set(0x2e5a52);w.opacity=1;w.transparent=false;w.envMapIntensity=0.35;w.roughness=0.12;return w})());river.rotation.x=-Math.PI/2;river.position.set(0,0.04,-14);river.receiveShadow=true;for(const ez of[-17.2,-10.8]){const k=new THREE.Mesh(new THREE.PlaneGeometry(276,0.5),stoneM);k.rotation.x=-Math.PI/2;k.position.set(0,0.05,ez);k.receiveShadow=true;scene.add(k)};scene.add(river);
   for(let k=-3;k<=3;k++){const t=k/3,y=0.5*(1-t*t);bbox(3.2,0.3,1.45,stoneM,2,y,-14+k*1.4,0);for(const sx of[-1.5,1.5])bbox(0.22,0.55,1.45,stoneM,2+sx,y+0.42,-14+k*1.4,0)}for(const sx of[-1.5,1.5])for(const sz of[-4.9,4.9]){B(new THREE.CylinderGeometry(0.16,0.2,1.3,8),stoneM,2+sx,0.65,-14+sz,0,0,0,1,1,1)}
   addBox(-140,0.4,-17,-11);addBox(3.6,140,-17,-11);floors.push({minx:0.4,maxx:3.6,minz:-19.4,maxz:-8.6,fn:(x,z)=>{const t=(z+14)/5.4;return Math.max(0,0.66*(1-t*t))}});
   const fm=mat(0xe86a2a,0.4);for(let i=0;i<10;i++){const f=mesh(new THREE.SphereGeometry(0.12,8,6),fm,rnd(-12,14),0.0,-14+rnd(-2,2),false,false);f.scale.set(2.2,0.6,0.9);f.rotation.y=Math.random()*6}}
  const willow=(x,z)=>{const t=organicTree(x,z,1.15,{col:0x8ab04a});};for(const x of [-14,-8,10,16])willow(x,-9.6);
  for(const [x,z] of [[-12,10],[12,10],[-20,4],[20,4]])tree(x,z,1.0);
  // bamboo clumps, stone lanterns, banners
  const bam=mat(0x7a9a42,0.6);for(const [bx,bz] of [[-26,10],[26,10],[-8,22],[8,22]])for(let k=0;k<14;k++){const h=rnd(4,7);B(new THREE.CylinderGeometry(0.05,0.06,h,6),bam,bx+rnd(-1,1),h/2,bz+rnd(-1,1),0,rnd(-0.08,0.08),rnd(-0.08,0.08),1,1,1)}
  for(const [x,z] of [[-5,-8.5],[9,-8.5],[-6,6],[6,6]]){bbox(0.6,0.3,0.6,stoneM,x,0.15,z);B(new THREE.CylinderGeometry(0.12,0.15,0.9,8),stoneM,x,0.75,z,0,0,0,1,1,1);bbox(0.6,0.5,0.6,stoneM,x,1.45,z);B(new THREE.ConeGeometry(0.55,0.45,4),stoneM,x,1.95,z,Math.PI/4,0,0,1,1,1);B(new THREE.BoxGeometry(0.3,0.25,0.62),LAMPGLOW,x,1.45,z,0,0,0,1,1,1);colliders.circ.push([x,z,0.5])}
  stall(-8,13,0.4,"#9a2a22","#f2e6c8");stall(9,14,-0.3,"#2a6a5a","#f2e6c8");
  // the market behind the palace ("court in front, market behind", Kaogong ji): rows of stalls between the terrace and the north wall
  for(let k=0;k<7;k++)for(const sz of[-1,1])stall(-27+k*9,-95+sz*3.6,sz>0?Math.PI:0,["#9a2a22","#2a6a5a","#c9a85a","#3a4a6a","#7a3a2a"][k%5],"#f2e6c8");
  try{photo(flag,"paving",{k:1,tint:0xc4beb2});}catch(e){console.warn("photo",e)}
 ;
  edgeRect(-4.5,4.5,-28,-17.4,1.2,"paving",{tint:0xc4beb2});edgeRect(-6,6,9,118,1.4,"mud",{tint:0xd8c4a0,y:0.018});edgeRect(-128,128,-8.5,-3.5,1.4,"mud",{tint:0xd8c4a0,y:0.016});
  edgeRect(-13,13,-10,9,2.6,"paving",{tint:0xc4beb2});
 }},
 startNode(id,st,NPC){const F=st.followers||[];
  if(id==="wen"){if(st.stage===0)return "w1";return "w9"}
  if(id==="mengzi"){if(F.includes("mengzi"))return "m30";if(st.stage===1)return "m1";if(st.stage===2)return "m9";if(st.stage>=3)return "m10";return null}
  if(id==="bai"){if(F.includes("bai"))return "r9";if(st.stage===2)return "r1";return null}},
 act(a,st){if(a==="toMeng")st.stage=Math.max(st.stage,1);if(a==="toBai")st.stage=Math.max(st.stage,2)},
 goalText(st){if(!st.ended){if(st.stage===2&&(st.followers||[]).includes("bai"))st.stage=3;return GOALS[st.stage]}return ""},
 goalTarget(st,NPC){if(st.ended)return null;return [NPC.wen,NPC.mengzi,NPC.bai,NPC.mengzi][st.stage]},
 endStage:4,
 endItems:[["The Mengzi","The book of Mengzi opens with exactly this scene: King Hui of Liang asks what Mengzi will profit his state, and Mengzi asks why the king must speak of profit."],["The well","Mengzi’s child-at-the-well example became one of the most famous arguments in Chinese philosophy for innate human goodness."],["The fish","Zhuangzi’s exchange with Huizi on the bridge over the Hao river is in the Zhuangzi, chapter 17."],["Confucius","Mengzi saw himself as Confucius’s follower. The ‘rectification of names’ comes from the Analects."]],
 endQ:"When did you last do something good with no thought of reward? What made you do it?",
 nextHTML:"<b style=\"font-family:Marcellus,serif;color:var(--clay2)\">Next · Carnuntum, 171</b><br>Five centuries later, on the edge of another empire, a Roman emperor writes notes to himself in a freezing camp.",
 credits:"Lady Wen and Minister Bai are invented. Mengzi’s and Zhuangzi’s lines are written for the game, built on the Mengzi (1A1, 2A6) and the Zhuangzi (ch. 1, 2 and 17).",
 travelTitle:"Ready to travel on",travelText:"Minister Bai and Mengzi have joined your school. Westward and five centuries on, a Stoic emperor is writing in a tent.",
 next:"rome.html"};
})();
