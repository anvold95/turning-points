window.ERA=(function(){
const g=(p)=>'<circle cx="32" cy="32" r="26" fill="none" stroke="#d0703f" stroke-width="2"/>'+p;
const CARDS={
 truth:{title:"Truth does not contradict truth",tag:"Ibn Rushd · Fasl al-Maqal",body:"If revelation is true and careful reasoning is true, they cannot really contradict each other. When they seem to, one of them hasn’t been understood properly yet. So reasoning should be studied, not feared.",glyph:g('<path d="M20 32h24" stroke="#e9a070" stroke-width="3"/><circle cx="20" cy="32" r="5" fill="#e9a070"/><circle cx="44" cy="32" r="5" fill="#e9a070"/>')},
 interpret:{title:"Read it the way it was meant",tag:"Ibn Rushd · Interpretation",body:"Texts often speak in images to reach everyone. When the literal reading clashes with a solid proof, look for the deeper meaning, the way you would never read ‘the hand of God’ as a literal hand.",glyph:g('<path d="M18 22h28v20H18z" fill="none" stroke="#e9a070" stroke-width="2"/><path d="M24 30h16M24 36h10" stroke="#e9a070" stroke-width="2"/>')},
 proof:{title:"Proof, debate or persuasion?",tag:"Ibn Rushd · Three kinds of argument",body:"A demonstration proves from certain premises. A debate argues from what people accept. A speech persuades with images and feeling. All have their place, but only demonstration proves.",glyph:g('<path d="M20 44l12-24 12 24z" fill="none" stroke="#e9a070" stroke-width="2"/>')}};
const WHO={Y:"Yusuf, scribe",I:"Ibn Rushd",Q:"Abu Bakr, jurist"};
const NPCOF={Y:"yusuf",I:"ibnrushd",Q:"abubakr"};
const NODES={
 i1:{who:"N",t:"Time moves on. Córdoba, al-Andalus, 1180. The biggest library in Europe is in this city, and its scholars write in Arabic, Hebrew and Latin.",next:"i2"},
 i2:{who:"N",t:"The chief judge of the city is also a doctor, and the greatest reader of Aristotle alive. His name is Ibn Rushd. Some people want his books burned.",exit:true},
 y1:{who:"Y",t:"Careful, the ink is wet! I’m copying the judge’s commentary on Aristotle. Three hundred pages. He writes faster than I copy.",next:"y2"},
 y2:{who:"Y",t:"The judge is in the orange courtyard by the mosque. Go, before Abu Bakr finds him again; they argue every afternoon.",act:"toIbn",exit:true},
 y9:{who:"Y",t:"The orange courtyard. Follow the sound of arguing.",exit:true},
 b1:{who:"I",t:"Welcome. You’ve come at a bad time; my colleague Abu Bakr believes philosophy is poison. He might be right, if people read it badly. Tell me: is it dangerous to think carefully?",choices:[["Only if you’re afraid of what you’ll find. If something is true, careful thinking can only confirm it.","b2"],["Yes. Some things shouldn’t be questioned.","b1h"]]},
 b1h:{who:"I",t:"Then you must also believe the truth is fragile. I don’t. Try again.",next:"b1"},
 b2:{who:"I",t:"Yes. Truth does not contradict truth. If scripture is true and a proof is sound, they agree. If they seem not to, we haven’t understood one of them yet.",card:"truth",next:"b3"},
 b3:{who:"I",t:"Abu Bakr is by the fountain, sharpening his arguments. He won’t listen to me any more. Perhaps he’ll listen to you.",act:"toAbu",exit:true},
 b9:{who:"I",t:"Abu Bakr is by the fountain. Be patient with him; he is protecting what he loves.",exit:true},
 q1:{who:"Q",t:"Another one of the judge’s pupils? His Greeks will lead the young away from God. I say: forbid philosophy, and burn the books if necessary.",next:"q2"},
 q2:{who:"Q",duel:"main",win:"q3",lose:"q2L"},
 q2L:{who:"N",t:"Abu Bakr turns away to his prayers. Ask him about his own sources before you argue.",next:"q2"},
 q3:{who:"Q",t:"…You argue like him, but more politely. Very well. I will read the book before I burn it. Perhaps I won’t burn it. I will come and argue at your school, where at least someone listens.",act:"follow:abubakr",exit:true},
 q9:{who:"Q",t:"I read one chapter. I disagree with all of it. Beautifully argued, though.",exit:true},
 b10:{who:"I",t:"He followed you? Then you have done what I couldn’t in ten years. Come; I want to show you why I write commentaries at all.",next:"b11"},
 b11:{who:"I",t:"These pages will be copied, translated into Hebrew and Latin, and read in Paris and Oxford long after Córdoba forgets me. Ideas travel further than the people who have them.",choices:[["So copying and translating are as important as thinking.","b12"],["Then why bother, if you’ll be forgotten?","b11h"]]},
 b11h:{who:"I",t:"Because the idea won’t be. That is enough.",next:"b11"},
 b12:{who:"I",t:"Exactly. Every library is a school without walls. I’ll come to yours. Bring Aristotle.",act:"follow:ibnrushd",final:true},
 b30:{who:"I",t:"In Latin they will call me ‘the Commentator’. I quite like that.",exit:true}};
const GOALS=["Talk to the scribe","Find Ibn Rushd in the orange courtyard","Answer Abu Bakr by the fountain","Return to Ibn Rushd"];
return {key:"cordoba",short:"Córdoba 1180",chapter:"Chapter IV · Truth Does Not Contradict Truth",sub:"Córdoba, al-Andalus, 1180",where:"Córdoba, 1180",note:"About 12 minutes · Ibn Rushd and the defence of philosophy",stepIn:"Step into Córdoba",
 start:[0,20,0],plot:{x:14,z:14},need:2,intro:"i1",dustColor:0xfff2d8,hills:0xb0a070,leaf:0x4f7f3a,
 cards:CARDS,who:WHO,npcof:NPCOF,nodes:NODES,goals:GOALS,looks:{},
 custom:{yusuf:{file:"euthyphro_chibi",h:1.42,who:"Y",hue:60},ibnrushd:{file:"c_galen",h:1.45,who:"I",hue:35},abubakr:{file:"socrates_chibi",h:1.4,who:"Q",hue:120}},
 names:{yusuf:"Yusuf",ibnrushd:"Ibn Rushd",abubakr:"Abu Bakr"},
 citizens:{"models":["cit_cordoba_m","cit_cordoba_w"],"greet":["As-salamu alaykum.","Peace be upon you.","Welcome to Córdoba.","Looking for the library?"],"gossip":[["The qadi reads Aristotle the way others read poetry.",1],["Truth does not contradict truth, he says. Scripture and proof must agree.",1],["Too much Greek in that man’s head.",-1],["Seventy libraries in this city, they say. And still people argue from rumour.",0],["Al-Ghazali called the philosophers incoherent. Ibn Rushd wrote back: so is that book.",1],["Let scholars read what they like. But don’t confuse ordinary people.",-1],["The caliph himself asked him to explain Aristotle.",1],["The winds are changing in Marrakesh. Books burn easily.",0],["My physician studied under him. Philosophy and medicine, the same care.",1]],"n":10},
 npcs:[{id:"yusuf",who:"Y",x:5,z:12,rot:-0.5},{id:"ibnrushd",who:"I",x:-9,z:-6,rot:0.7},{id:"abubakr",who:"Q",x:8,z:-4,rot:-0.9}],
 duels:{main:{who:"Q",name:"Abu Bakr",lives:3,rounds:[
  {claim:{id:"x1",t:"Philosophy leads believers astray, so it should be forbidden."},open:"He fingers his prayer beads.",
   why:["Scripture itself asks people to reflect on creation, and forbidding something useful because some misuse it is like forbidding water because someone once choked.","Because philosophers are clever.","Because the library is very big."],
   qs:[{q:"Does scripture ask people to reflect on the world?",a:{id:"y1",t:"Yes: ‘Reflect, you who have vision.’"},say:"It says: reflect, you who have vision."},
       {q:"If someone chokes on water, should water be forbidden?",a:{id:"y2",t:"Of course not. People would die of thirst."},say:"What a ridiculous question. No."},
       {q:"Which books are in your own library?",a:{id:"y3",t:"Law, grammar and the traditions."},say:"Law. Grammar. The traditions."}],
   pairs:[["x1","y1"],["x1","y2"]],learn:["Truth does not contradict truth","If reflection is commanded and misuse doesn’t make a thing harmful in itself, careful reasoning should be studied, not banned."],
   hint:"What does his own scripture say about reflecting?",hint0:"Ask whether scripture tells people to reflect.",scoff:"That proves nothing.",crack:"Fine. But when a philosopher’s conclusion contradicts the literal words, the philosopher is wrong."},
  {claim:{id:"x2",t:"When reasoning contradicts the literal words of scripture, the reasoning is wrong. Always."},
   why:["Even he doesn’t read every word literally: ‘the hand of God’ isn’t a literal hand. When a sound proof clashes with the literal reading, interpretation is the faithful answer.","Because literal readings are boring.","Because Aristotle was Greek."],
   qs:[{q:"When scripture speaks of ‘the hand of God’, does God have a literal hand?",a:{id:"z1",t:"No. It’s a way of speaking about power."},say:"Of course not. It’s an image."},
       {q:"Are there scholars who read some verses as images?",a:{id:"z2",t:"Yes. The great scholars have always interpreted some verses."},say:"The great scholars did, carefully."},
       {q:"How old is this mosque?",a:{id:"z3",t:"Nearly four hundred years."},say:"Almost four hundred years."}],
   pairs:[["x2","z1"],["x2","z2"]],learn:["Interpretation","He already reads some verses as images. So ‘always literal’ is false, and careful interpretation can reconcile a sound proof with faith."],
   hint:"Does he read every phrase literally himself?",hint0:"Ask whether God has a literal hand.",scoff:"You twist things."}]}},
 claims:[{kind:"poster",x:-4,z:12,rot:2.82,label:"A notice by the gate",text:"Burn the books of the philosophers. They corrupt the faith.",
   round:{claim:{id:"c",t:"Burn the books of the philosophers. They corrupt the faith."},open:"People nearby stop to listen.",why:["Their books are what doctors use to heal and what judges use to reason. Burning them destroys medicine and law along with any error.","Because books are expensive.","Because fire is dangerous."],
    qs:[{q:"Where did the city’s doctors learn their medicine?",a:{id:"a1",t:"From Galen and Aristotle, the same philosophers’ books."},say:"From the Greeks, mostly."},{q:"Has anyone who wants to burn them read them?",a:{id:"a2",t:"No. They judge by the titles."},say:"Read them? No."},{q:"Who wrote the notice?",a:{id:"a3",t:"A preacher from the north."},say:"Some preacher."}],
    pairs:[["c","a1"],["c","a2"]],learn:["Don’t burn what you haven’t read","The same books teach medicine and reasoning. And condemning unread books is judging without knowing."],hint:"What else do those books teach?",hint0:"Ask where the doctors learned medicine.",scoff:"That’s not the same thing at all."}},
  {kind:"board",x:14,z:6,rot:-1.17,label:"The astrologer’s board",text:"Your fate is written in the stars. Buy your horoscope!",
   round:{claim:{id:"c",t:"Your fate is written in the stars. Buy your horoscope!"},open:"The astrologer smiles.",why:["Twins born under the same stars lived completely different lives. Same stars, different fates.","Because stars are far away.","Because horoscopes cost money."],
    qs:[{q:"Did the twins born on the same night as the prince have the same life?",a:{id:"a1",t:"No. One became a merchant, the other a soldier."},say:"Them? One trades silk, one went to war."},{q:"Do your predictions ever fail?",a:{id:"a2",t:"Sometimes, but then the reading was done wrong."},say:"Only when the reading is wrong."},{q:"What’s your fee?",a:{id:"a3",t:"Two silver dirhams."},say:"Two dirhams."}],
    pairs:[["c","a1"],["c","a2"]],learn:["Test the claim","Same stars, different lives breaks the claim. And blaming every failure on ‘a bad reading’ means nothing could ever prove it wrong."],hint:"What happened to people born under the same stars?",hint0:"Ask about the twins.",scoff:"That’s not the same thing at all."}}],
 activities:[{x:-12,z:6,label:"Proof or persuasion?",type:"sort",title:"Three kinds of argument",sub:"Ibn Rushd sorts arguments: a demonstration proves from certain premises; persuasion moves people with authority, images or feeling. Sort each.",lanes:["Proof","Persuasion"],seconds:9,need:6,
   items:[{t:"All humans are mortal. Socrates is human. So Socrates is mortal.",lane:0,why:"A demonstration: certain premises, a necessary conclusion."},{t:"Everyone important agrees, so it must be true.",lane:1,why:"Persuasion by authority and popularity."},
    {t:"The sky looks like a dome, so the world must be a tent.",lane:1,why:"An image, not a proof."},{t:"If every even number is divisible by two, and 12 is even, 12 is divisible by two.",lane:0,why:"A demonstration."},
    {t:"Think of your mother’s tears if you disagree!",lane:1,why:"An appeal to feeling."},{t:"The ship’s hull disappears before its mast as it sails away, so the sea’s surface is curved.",lane:0,why:"Reasoning from observation to a necessary explanation."},
    {t:"My teacher said so, and he is very old.",lane:1,why:"Authority, not proof."},{t:"A whole is greater than any of its parts; the city is a whole; so the city is greater than one house.",lane:0,why:"A demonstration from a first principle."}],
   winTitle:"Ibn Rushd nods",winText:"“Good. Use persuasion for crowds, debate for colleagues, and proof when you need to be sure. Just never confuse the three.”",loseText:"“Ask: does this follow necessarily, or does it just move me?”"}],
 build(H){with(H){
  const pav=mat(0xffffff,0.9,{map:tex(256,(g2,S)=>{g2.fillStyle="#cdb58c";g2.fillRect(0,0,S,S);for(let y=0;y<16;y++)for(let x=0;x<16;x++){g2.fillStyle=`hsl(${rnd(28,40)},${rnd(25,40)}%,${rnd(55,70)}%)`;g2.beginPath();g2.ellipse(x*16+8+(y%2)*8,y*16+8,6.5,6.5,0,0,6.3);g2.fill()}},[90,90])});
  const gr=new THREE.Mesh(new THREE.PlaneGeometry(300,300),pav);gr.rotation.x=-Math.PI/2;gr.receiveShadow=true;scene.add(gr);
  // the Great Mosque: a long arcade of horseshoe arches with red-and-white voussoirs
  const vous=mat(0xffffff,0.75,{map:tex(256,(g2,S)=>{for(let i=0;i<16;i++){g2.fillStyle=i%2?"#b8402e":"#efe2c8";g2.beginPath();g2.moveTo(S/2,S);g2.arc(S/2,S,S,Math.PI+i/16*Math.PI,Math.PI+(i+1)/16*Math.PI);g2.fill()}})});vous.userData.keepUV=true;
  const wallM=plaster(0xefe3cc,{tile:3}),stoneM=ashlar(0xd2b48a,{rows:4,cols:2});
  {const x0=-18,z=-18,n=10,sp=3.6;bbox(n*sp+2,9,1.2,wallM,x0+n*sp/2-sp/2,4.5,z-4);bbox(n*sp+2,0.5,7,stoneM,x0+n*sp/2-sp/2,9.2,z-1);
   for(let i=0;i<n;i++){const x=x0+i*sp;B(new THREE.CylinderGeometry(0.22,0.25,3.4,14),stoneM,x,1.7,z+2,0,0,0,1,1,1);B(new THREE.CylinderGeometry(0.35,0.3,0.3,14),stoneM,x,3.5,z+2,0,0,0,1,1,1);colliders.circ.push([x,z+2,0.4]);
     if(i<n-1){const ax=x+sp/2;const s=new THREE.Shape();s.absarc(0,0,1.75,-0.35,Math.PI+0.35,false);s.lineTo(Math.cos(Math.PI+0.35)*1.4,Math.sin(Math.PI+0.35)*1.4);s.absarc(0,0,1.4,Math.PI+0.35,-0.35,true);const ag=new THREE.ExtrudeGeometry(s,{depth:0.5,bevelEnabled:false,curveSegments:24});
       const uv=ag.attributes.uv,p=ag.attributes.position;for(let k=0;k<uv.count;k++){const a=Math.atan2(p.getY(k),p.getX(k));uv.setXY(k,0.5+Math.cos(a)*0.5,Math.max(0,Math.sin(a))*0.5+0.5)}
       B(ag,vous,ax,4.3,z+1.75,0,0,0,1,1,1);bbox(sp-0.4,2.2,0.5,wallM,ax,7.3,z+2,0)}}
   addBox(x0-1,x0+n*sp,z-5,z-3);
   // the minaret
   {const mx=x0+n*sp+2,mz=z-2;bbox(4,18,4,stoneM,mx,9,mz);bbox(4.6,0.5,4.6,stoneM,mx,18.2,mz);bbox(2.6,4,2.6,wallM,mx,20.5,mz);B(new THREE.ConeGeometry(1.8,2.5,4),smat("andalus","roofM"),mx,23.7,mz,Math.PI/4,0,0,1,1,1);B(new THREE.SphereGeometry(0.3,12,10),M.gold,mx,25.2,mz,0,0,0,1,1,1);
    for(let k=0;k<3;k++)B(new THREE.CylinderGeometry(0.4,0.4,0.05,16,1,false,0,Math.PI),GLASS,mx,6+k*4,mz+2.03,Math.PI/2,0,0,1,1,1);colliders.circ.push([mx,mz,2.6])}}
  // the courtyard of oranges: rows of orange trees with fruit, a fountain
  for(let i=0;i<4;i++)for(let j=0;j<2;j++){const x=-14+i*6,z=-8+j*5;const t=tree(x,z,1.0);const fm=mat(0xf28a1a,0.4);for(let k=0;k<18;k++){const a=Math.random()*6.28,r=rnd(0.9,1.6),y=rnd(2.4,3.8);mesh(new THREE.SphereGeometry(0.08,8,6),fm,x+Math.cos(a)*r,y,z+Math.sin(a)*r,false,false)}
    const ring=new THREE.Mesh(new THREE.RingGeometry(0.4,0.9,16),stoneM);ring.rotation.x=-Math.PI/2;ring.position.set(x,0.03,z);scene.add(ring)}
  {mesh(new THREE.CylinderGeometry(1.6,1.8,0.6,8),stoneM,6,0.3,-4);const w=mesh(new THREE.CircleGeometry(1.45,8),M.water,6,0.61,-4,false,true);w.rotation.x=-Math.PI/2;mesh(new THREE.CylinderGeometry(0.2,0.3,1.0,8),stoneM,6,0.8,-4);colliders.circ.push([6,-4,1.9])}
  // whitewashed houses around
  for(let i=0;i<16;i++){const a=Math.PI*0.06+i/15*Math.PI*0.88;const x=Math.cos(a)*30,z=Math.sin(a)*26+2;bldg({x,z,rot:-a-Math.PI/2,w:rnd(7,9.5),d:8,floors:Math.random()<0.5?1:2,style:"andalus",col:[0xf6f1e8,0xf3ead8,0xf8f4ec,0xefe4cc][i%4],sides:false})}
  for(const sx of[-1,1])for(let k=0;k<2;k++)bldg({x:sx*31,z:-6-k*9,rot:sx>0?-Math.PI/2:Math.PI/2,w:8,d:8,floors:2,style:"andalus",col:0xf3ead8,sides:false});
  for(const [x,z] of [[-20,8],[20,8],[-24,-2],[24,-2]])cypress(x,z,6);
  stall(-6,14,0.4,"#2f5a7a","#f4ecd8");stall(9,15,-0.3,"#b8402e","#f4ecd8");
  // pots of geraniums along the walls
  const potM=mat(0xb8603a,0.8),flM=mat(0xd0283a,0.6);for(let i=0;i<12;i++){const a=Math.PI*0.1+i/11*Math.PI*0.8,x=Math.cos(a)*24,z=Math.sin(a)*20+2;mesh(new THREE.CylinderGeometry(0.22,0.16,0.35,10),potM,x,0.18,z);for(let k=0;k<5;k++)mesh(new THREE.SphereGeometry(0.07,8,6),flM,x+rnd(-0.15,0.15),0.42+rnd(0,0.1),z+rnd(-0.15,0.15),false,false)}
 }},
 startNode(id,st,NPC){const F=st.followers||[];
  if(id==="yusuf"){if(st.stage===0)return "y1";return "y9"}
  if(id==="ibnrushd"){if(F.includes("ibnrushd"))return "b30";if(st.stage===1)return "b1";if(st.stage===2)return "b9";if(st.stage>=3)return "b10";return null}
  if(id==="abubakr"){if(F.includes("abubakr"))return "q9";if(st.stage===2)return "q1";return null}},
 act(a,st){if(a==="toIbn")st.stage=Math.max(st.stage,1);if(a==="toAbu")st.stage=Math.max(st.stage,2)},
 goalText(st){if(!st.ended){if(st.stage===2&&(st.followers||[]).includes("abubakr"))st.stage=3;return GOALS[st.stage]}return ""},
 goalTarget(st,NPC){if(st.ended)return null;return [NPC.yusuf,NPC.ibnrushd,NPC.abubakr,NPC.ibnrushd][st.stage]},
 endStage:4,
 endItems:[["c. 1178","Ibn Rushd wrote ‘The Decisive Treatise’ (Fasl al-Maqal), arguing that philosophy is not only allowed but commanded for those able to do it."],["The Commentator","His commentaries on Aristotle were translated into Hebrew and Latin. Thomas Aquinas and the scholars of Paris called him simply ‘the Commentator’."],["1195","Late in life he fell from favour; some of his books were burned and he was briefly exiled. He died in 1198 in Marrakesh."],["Al-Ghazali","His book ‘The Incoherence of the Incoherence’ answered al-Ghazali’s attack on the philosophers, ‘The Incoherence of the Philosophers’."]],
 endQ:"When reason and what you were taught seem to clash, do you stop thinking, or look deeper?",
 nextHTML:"<b style=\"font-family:Marcellus,serif;color:var(--clay2)\">Next · Königsberg, 1784</b><br>Six centuries later, on the Baltic, a professor asks: dare you think for yourself?",
 credits:"Yusuf and Abu Bakr are invented. Ibn Rushd’s lines are written for the game, built on the Decisive Treatise, including its water analogy and its use of the verse ‘Reflect, you who have vision’.",
 travelTitle:"Ready to travel on",travelText:"Abu Bakr and Ibn Rushd have joined your school. The ideas they kept alive will travel north into Europe.",
 next:"konigsberg.html"};
})();
