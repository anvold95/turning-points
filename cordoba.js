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
return {key:"cordoba",props:[],photoWalls:["plaster","roof","ashlar"],short:"Córdoba 1180",chapter:"Chapter IV · Truth Does Not Contradict Truth",sub:"Córdoba, al-Andalus, 1180",where:"Córdoba, 1180",note:"About 12 minutes · Ibn Rushd and the defence of philosophy",stepIn:"Step into Córdoba",
 start:[0,0.5,0],plot:{x:20,z:-19},walkBox:[-67,57,-57,121],need:2,dustColor:0xfff2d8,hills:0xa8a464,hillsFrom:140,leaf:0x4f7f3a,
 cards:CARDS,who:WHO,npcof:NPCOF,nodes:NODES,goals:GOALS,looks:{},
 custom:{yusuf:{file:"c2_yusuf",rig:true,scale:.94,who:"Y"},ibnrushd:{file:"c2_ibnrushd",rig:true,who:"I"},abubakr:{file:"c2_abubakr",rig:true,scale:1.03,who:"Q"}},
 names:{yusuf:"Yusuf",ibnrushd:"Ibn Rushd",abubakr:"Abu Bakr"},
 place:"Córdoba",hook:"They are bringing the books out.<br>Someone has a torch.<br>Talk to them.",titleCam:[[5.44, 1.9, 5], [5.44, 2.6, 60]],
 throng:{"n": 90, "models": ["cordoba_m", "cordoba_w", "cordoba_m", "cordoba_w", "child"], "knots": [[-12, -8], [8, -10], [-6, -18], [14, -20], [-22, -12], [24, -14], [6, 8], [-5, 14], [11, 20], [-16, 24], [0, 34], [16, 40], [-22, 52], [-36, -20], [36, -22], [-10, -51], [14, -52], [30, -53], [-30, -52], [57, -10]], "paths": [[[-60, -54.5], [0, -54.5], [56, -54.5]], [[56, -50], [55, 20], [55, 86]], [[-44, -18], [44, -18]], [[16.3, -4], [16.3, 30], [16.3, 68]], [[-10.9, -4], [-10.9, 34], [-10.9, 68]]]},
 prologue:[{"cam": [26, 34, -44], "look": [-10, 2, 10], "to": [14, 22, -30], "lookTo": [-6, 3, 20], "d": 7, "t": "Córdoba, 1180. Scholars here write in Arabic, Hebrew and Latin, and read Athens better than anyone in the north."}, {"cam": [5.44, 1.9, 4], "look": [5.44, 2.2, 60], "to": [5.44, 1.9, 16], "lookTo": [5.44, 2.4, 70], "d": 7, "t": "The city’s chief judge is also a doctor, and the best reader of Aristotle alive. His name is Ibn Rushd."}, {"cam": [2, 2.4, -10], "look": [-9, 1.3, -6], "to": [-4, 1.8, -7], "lookTo": [-9, 1.2, -6], "d": 6, "t": "Some people want his books burned. Some of them are standing right here."}],
 crisis:{court:{"x": 0, "z": -12, "a": 2.6},shot:[[6, 3.8, -24], [0, 0, -11], [4, 2.8, -21]],"title":"The books in the square","noun":"townspeople","total":300,"clock":8,"cause":"for the library","against":"for the fire","roles":["A cloth merchant","A midwife","A student","A perfumer","A bookbinder","A water seller","A copyist","A baker","A tanner","A weaver"],"intro":"New: a crowd is gathering to burn the philosophers’ books. Walk up to people and use an idea on what they say.","use":{"truth":{"fits":"against “reason is the enemy of faith”","ask":"If both are true, how could they contradict each other?"},"interpret":{"fits":"against a reading that is too literal","ask":"Is that how it was meant?"},"proof":{"fits":"against rumour and moving speeches","ask":"Is that a proof, or only a persuasion?"}},"claims":[{"t":"Philosophy leads away from God. Faith and reasoning are enemies.","weak":"truth","you":"The Book itself tells us to reflect on the heavens and the earth. If revelation is true and a proof is true, can truth fight truth?","win":"Truth does not quarrel with itself. Then the fault is in our reading, not in thinking."},{"t":"Scripture says God’s hand is over their hands. So God has a hand, and the philosophers deny it.","weak":"interpret","you":"Do you believe God has fingers and a wrist? You already read that verse as an image of power. The scholars only do it with care.","win":"…No, not fingers. So I interpret too. I just hadn’t noticed."},{"t":"Everyone says the qadi teaches that the world has no creator.","weak":"proof","you":"‘Everyone says’ is a rumour. Have you read one page of him? A claim needs premises you can check.","win":"I have only heard it at the baths. That is not knowledge."},{"t":"Aristotle was a pagan. Nothing true can come from a pagan.","weak":"truth","you":"We use the pagans’ geometry to find the direction of prayer. The qadi says: when the sacrifice is lawful, who asks whose knife it was?","win":"The knife doesn’t spoil the sacrifice. True is true."},{"t":"‘He sits upon the throne.’ It says sits. Who are they to say otherwise?","weak":"interpret","you":"We say a king ‘sits on the throne’ when he rules. Language speaks in pictures so that everyone can follow.","win":"As we say a man ‘holds’ a city. Yes. I see."},{"t":"The preacher wept as he spoke against them. A man who weeps must be right.","weak":"proof","you":"Tears persuade. They don’t demonstrate. What was his argument, once the weeping stopped?","win":"I can’t recall one. Only the tears."},{"t":"If a proof ever disagrees with a verse, the proof must be burned.","weak":"truth","you":"Or the verse has been misread, or the proof has a flaw. Burn either one and you will never find out which.","win":"So we should look harder, not burn faster."},{"t":"Medicine comes from those same Greek books. I say all of it is suspect.","weak":"proof","you":"The physician who set your son’s arm learned from them. That is evidence you can test with your own eyes.","win":"His arm is straight. I can’t argue with the arm."},{"t":"The seven heavens are stacked exactly as told, like the layers of an onion.","weak":"interpret","you":"Perhaps. But where a sound proof and a literal reading clash, those who know look for the deeper meaning, and don’t trouble others with it.","win":"Let the scholars dig, then, and leave me my onion. Fair enough."}],"ally":"I’d never burn a book. Go and talk to the others.","call":"The call to the square goes out. Someone has brought a torch, and someone else a cart of books.","count":"The crowd divides, one side of the square or the other…","early":"Let the square decide now?","callBtn":"Go to the square","verdicts":[{"min":0.5,"flag":"saved","good":1,"insight":3,"title":"The library stands","text":"{a} to {b}. The torch is put out in the fountain. Ibn Rushd touches the cart: “You did not defend me. You defended their right to understand.”"},{"min":0.44,"flag":"hidden","good":0,"insight":2,"title":"The books are hidden","text":"{a} to {b}. Too close to call, so the cart is wheeled away ‘for inspection’. By morning the best volumes are behind a false wall in the copyists’ street."},{"min":0,"flag":"burned","good":0,"insight":1,"title":"Smoke over the square","text":"{a} to {b}. The cart burns. But a student you spoke to has three books under his cloak, and he is walking north."}],"history":"In 1195 Ibn Rushd was banished and his philosophical books were burned in Córdoba. His commentaries survived in Hebrew and Latin, and taught Europe to read Aristotle.","names":["Harun","Zaynab","Idris","Maryam","Yahya","Aisha","Musa","Fatima","Qasim","Layla"]},
 life:{"game":"tables (nard)","coin":"dirhams","voiceName":"Reason","local":"a Córdoban robe","goods":[["a honey pastry",1,""],["a glass of mint tea",1,"d"],["a Córdoban robe",4,"w"],["a sheet of fine paper",2,""],["a pomegranate",1,""],["a hooded cloak",5,"c"]],"voice":{"hit":"A blow proves nothing. It is not even a bad argument.","steal":"You know what the law says about this, and what reason says. They agree.","bribe":"Persuasion you paid for is rhetoric at its cheapest.","give":"Generosity needs no proof.","push":"Force is what is left when you have run out of premises.","sorry":"To correct an error is the whole use of reason."}},
 citizens:{"echo":{"rome":["The old books say a Roman camp held through the plague because its men kept their heads.","The old books say a Roman cohort broke in the plague. Fear spreads faster than fever."],"athens":["The Greeks let Socrates live, in one telling. I like that telling.","The Greeks killed their wisest man. Remember that when someone lights a torch."]},"echo":{"rome":["The old books say a Roman camp held through the plague because its men kept their heads.","The old books say a Roman cohort broke in the plague. Fear spreads faster than fever."],"athens":["The Greeks let Socrates live, in one telling. I like that telling.","The Greeks killed their wisest man. Remember that when someone lights a torch."]},"models":["cit_cordoba_m","cit_cordoba_w"],"greet":["As-salamu alaykum.","Peace be upon you.","Welcome to Córdoba.","Looking for the library?"],"gossip":[["The qadi reads Aristotle the way others read poetry.",1],["Truth does not contradict truth, he says. Scripture and proof must agree.",1],["Too much Greek in that man’s head.",-1],["Seventy libraries in this city, they say. And still people argue from rumour.",0],["Al-Ghazali called the philosophers incoherent. Ibn Rushd wrote back: so is that book.",1],["Let scholars read what they like. But don’t confuse ordinary people.",-1],["The caliph himself asked him to explain Aristotle.",1],["The winds are changing in Marrakesh. Books burn easily.",0],["My physician studied under him. Philosophy and medicine, the same care.",1]],"n":10},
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
  photo(pav,"paving",{rep:62,tint:0xfff0d8});const gr=new THREE.Mesh(new THREE.PlaneGeometry(300,300),pav);gr.rotation.x=-Math.PI/2;gr.receiveShadow=true;scene.add(gr);
  // the Great Mosque: a long arcade of horseshoe arches with red-and-white voussoirs
  const vous=mat(0xffffff,0.75,{map:tex(256,(g2,S)=>{for(let i=0;i<16;i++){g2.fillStyle=i%2?"#b8402e":"#efe2c8";g2.beginPath();g2.moveTo(S/2,S);g2.arc(S/2,S,S,Math.PI+i/16*Math.PI,Math.PI+(i+1)/16*Math.PI);g2.fill()}})});vous.userData.keepUV=true;
  const wallM=plaster(0xefe3cc,{tile:3}),stoneM=ashlar(0xd2b48a,{rows:4,cols:2});
  // ==== THE GREAT MOSQUE OF CÓRDOBA as it stood in 1180, after the plan of its four building phases (Abd al-Rahman I to al-Mansur) ====
  // north is -z, the river and the qibla to the south (+z). The court of oranges (sahn) lies north, galleries on three sides and the minaret
  // of Abd al-Rahman III on its north wall; the prayer hall to the south is a forest of columns carrying double tiers of red-and-white horseshoe
  // arches, the aisles running toward the qibla wall, each under its own gabled roof; the mihrab in the middle of the south wall.
  // West across the street: the walls of the Alcázar. South: the Roman bridge and the Calahorra. One scale, 1 m = 0.8 units: 19 aisles of 6.8 m, 32 columns deep at 2.90 m (Camps Cazorla's measured drawing of the arcade).
  const hsGeo=(()=>{const s=new THREE.Shape();s.absarc(0,0,1.75,-0.35,Math.PI+0.35,false);s.lineTo(Math.cos(Math.PI+0.35)*1.4,Math.sin(Math.PI+0.35)*1.4);s.absarc(0,0,1.4,Math.PI+0.35,-0.35,true);
    const ag=new THREE.ExtrudeGeometry(s,{depth:0.5,bevelEnabled:false,curveSegments:24});ag.translate(0,0,-0.25);const uv=ag.attributes.uv,p=ag.attributes.position;for(let k=0;k<uv.count;k++){const a=Math.atan2(p.getY(k),p.getX(k));uv.setXY(k,0.5+Math.cos(a)*0.5,Math.max(0,Math.sin(a))*0.5+0.5)}return ag})();
  const roofA=smat("andalus","roofM"),colG=new THREE.CylinderGeometry(0.22,0.25,3.4,14),capG=new THREE.CylinderGeometry(0.36,0.28,0.32,14);
  const T=(x,z,ry)=>new THREE.Matrix4().compose(new THREE.Vector3(x,0,z),new THREE.Quaternion().setFromEuler(new THREE.Euler(0,ry,0)),new THREE.Vector3(1,1,1));
  // a courtyard gallery: columns and horseshoe arches along local x at local z=0, a back wall at local z=-4.6 with an optional gateway, a flat roof
  const wbox=(bm,lx0,lx1,lz0,lz1)=>{const P=[[lx0,lz0],[lx1,lz0],[lx0,lz1],[lx1,lz1]].map(([a,b])=>new THREE.Vector3(a,0,b).applyMatrix4(bm));addBox(Math.min(...P.map(p=>p.x)),Math.max(...P.map(p=>p.x)),Math.min(...P.map(p=>p.z)),Math.max(...P.map(p=>p.z)))};
  const galL=[];
  function gallery(bm,n,sp,gap){for(let i=0;i<n;i++){const x=i*sp;B(colG,stoneM,x,1.7,0,0,0,0,1,1,1,bm);B(capG,stoneM,x,3.5,0,0,0,0,1,1,1,bm);
      if(i<n-1){const p=new THREE.Vector3(x+sp/2,0,0).applyMatrix4(bm);galL.push([p.x,0,p.z,Math.atan2(bm.elements[8],bm.elements[10]),1,1,1])}}
    const L=(n-1)*sp;const seg=(a,b)=>{if(b>a)bbox(b-a,8.2,1.0,wallM,(a+b)/2,4.1,-4.6,0,bm)};if(gap!=null){seg(-0.6,gap-1.78);seg(gap+1.78,L+0.6);for(const q of[-1,1])bbox(0.61,3.78,1.0,wallM,gap+q*1.48,1.89,-4.6,0,bm);const p=new THREE.Vector3(gap,0,-4.6).applyMatrix4(bm);galL.push([p.x,0,p.z,Math.atan2(bm.elements[8],bm.elements[10]),1,1,1.6])}else seg(-0.6,L+0.6);
    for(const e of[0,L]){const o=e?1:-1;bbox(.8,8.2,.8,wallM,e+o*.12,4.1,0,0,bm);bbox(.7,8.2,4.4,wallM,e+o*.35,4.1,-2.3,0,bm);bbox(1.0,.34,1.0,stoneM,e+o*.12,.17,0,0,bm);bbox(.95,.16,.95,stoneM,e+o*.12,3.7,0,0,bm);wbox(bm,Math.min(e,e+o*.7),Math.max(e,e+o*.7),-4.6,.4)}
    bbox(L+1.7,0.45,5.6,stoneM,L/2,8.4,-2.2,0,bm);for(let q=-.5;q<L+.6;q+=.9)bbox(.5,.42,.4,wallM,q,8.8,.35,0,bm)}
  const colL=[];
  // the court is as wide as the hall (103 units) and 46 deep; galleries on the north, west and east
  {const bm=T(-50,-40,0);gallery(bm,29,3.57,33);for(let i=0;i<29;i++)colliders.circ.push([-50+i*3.57,-40,0.3]);wbox(bm,-0.6,31.4,-5.1,-4.1);wbox(bm,34.6,100.6,-5.1,-4.1)}
  {const bm=T(-46,-36,Math.PI/2);gallery(bm,11,3.57,17.8);for(let i=0;i<11;i++)colliders.circ.push([-46,-36+i*3.57,0.3])}addBox(-51.2,-50,-46,-20);addBox(-51.2,-50,-16.4,2.5);
  {const bm=T(46,-0.3,-Math.PI/2);gallery(bm,11,3.57,17.8);for(let i=0;i<11;i++)colliders.circ.push([46,-0.3-i*3.57,0.3])}addBox(50,51.2,-46,-20);addBox(50,51.2,-16.4,2.5);
  instGLB("m/cgal.glb",galL);
  {const AW=5.44,X0=-51.7,X1=51.7,NB=32,SP=2.32,Z0=2,Z1=Z0+NB*SP+1.4,H=7.4,MX=X0+AW*5.5;  // 19 aisles after Almanzor; the mihrab stays on the axis of the first 11
   for(const x of [X0,X1]){bbox(1.2,6.9,Z1-Z0,wallM,x,3.45,(Z0+Z1)/2,0);for(let z=Z0+2;z<Z1;z+=7){}addBox(x-0.7,x+0.7,Z0,Z1)}
   // the west front along the street, laid stone by stone (blender/west.py): ten bays between buttresses, a gate in every other one
   {const g=[],p=[],o=[],PI=Math.PI,bay=(L,x,z,r,s)=>L.push([x,0,z,r,s||1,1,1]),W=52.75,S=Z1+1.05,N=-46.75;
    // along x=-W and x=W beside the hall; the short bay fills the corner to the south wall
    for(const q of[-1,1]){const r=q*PI/2;for(let i=0;i<10;i++)bay(i%2?g:p,q*W,Z0+5.5+i*7,r);bay(p,q*W,(Z0+72+S)/2,r,(S-Z0-72)/7);
     // beside the court: an open gate where the gallery has its gateway
     bay(o,q*W,-18.2,r);for(let i=0;i<3;i++){bay(p,q*W,-14.7+6.23*(i+.5),r,.8905);bay(p,q*W,-21.7-8.35*(i+.5),r,1.193)}
     addBox(q*W-.4,q*W+.4,-46.75,-19.4);addBox(q*W-.4,q*W+.4,-17,S);for(let z=Z0+2;z<Z1+2;z+=7)addBox(q>0?W:-W-.85,q>0?W+.85:-W,z-.72,z+.72);bbox(1.7,.3,48.8,stoneM,q*51.95,7.0,-22.4,0)}
    // the qibla wall to the south has no gates
    for(let i=0;i<15;i++){bay(p,-49.25+i*7.036,S,0,1.005);addBox(-49.25+(i+.5)*7.036-.72,-49.25+(i+.5)*7.036+.72,S-.1,S+.85)}addBox(-W,W,S-.6,S+.05);
    // the north wall with its gate beside the minaret
    bay(o,-17,N,PI);for(let i=0;i<4;i++)bay(p,-25.2-6.89*(i+.5),N,PI,.984);for(let i=0;i<9;i++)bay(p,-13.5+7.361*(i+.5),N,PI,1.0516);addBox(-W,-18.2,N-.2,N+.6);addBox(-15.8,W,N-.2,N+.6);bbox(105.5,.3,1.7,stoneM,0,7.0,-45.9,0);
    instGLB("m/cw_gate.glb",g);instGLB("m/cw_plain.glb",p);instGLB("m/cw_gateo.glb",o);
    // the ground: slabs in every street, on the bank and in the court
    const s=[],X=11.52,tl=(x,z)=>s.push([x,.012,z,0,1,1,1]);for(let i=0;i<20;i++)tl(-64.95,-52.5+i*7);for(let i=1;i<11;i++)for(const z of[-52.5,-45.5,87.5,94.5])tl(-64.95+X*i,z);for(let i=2;i<19;i++)tl(-64.95+X*10,-52.5+i*7);for(let i=0;i<8;i++)for(let k=0;k<6;k++)tl(-46.08+X*i,-33.5+k*7);instGLB("m/cw_pave.glb",s)}
   {const a=X0-.6,b=X1+.6,m=MX;bbox(m-1.15-a,6.9,1.2,wallM,(a+m-1.15)/2,3.45,Z1,0);bbox(b-m-1.15,6.9,1.2,wallM,(b+m+1.15)/2,3.45,Z1,0);bbox(2.3,3.2,1.2,wallM,m,5.3,Z1,0);instGLB("m/cw_niche.glb",[[m,0,Z1+1.75,0,1,1,1]])}
   addBox(X0,X1,Z1-0.7,Z1+0.7);
   // the forest of columns: 18 arcades of 32 bays (blender/cordoba_bay.py), drawn as instances in cells of eight bays so what is behind you is not drawn
   {const cells={};for(let k=0;k<18;k++)for(let i=0;i<NB;i++){if(k>2&&k<7&&i>29)continue;const x=X0+AW*(k+1),z=Z0+i*SP,v=(k*5+i*3)%7<3?0:(k*3+i)%2+1,c=v+"_"+Math.floor(k/6)+"_"+Math.floor(i/8);(cells[c]=cells[c]||[]).push([x,0,z,0,0.8,0.8,0.8]);colliders.circ.push([x,z,0.17])}
    for(const c in cells)instGLB("m/cbay"+c[0]+".glb",cells[c]);
    // every row ends on a column of its own, with a pier back to the south wall
    instGLB("m/cbayE.glb",[...Array(18).keys()].filter(k=>k<3||k>6).map(k=>[X0+AW*(k+1),0,Z0+NB*SP,0,0.8,0.8,0.8]))}
   // the front to the court: every aisle open under one great horseshoe arch
   instGLB("m/cfront.glb",Array.from({length:19},(_,k)=>[X0+AW*(k+0.5),0,Z0-0.4,0,1,1,1]));
   // the maqsura of al-Hakam II (965): screens of crossing arches, three ribbed domes, the mihrab with its mosaics between two doors
   const MZ=Z1-0.6-5.44,inM=k=>k>3&&k<7;instGLB("m/cmscreen.glb",[4,5,6].map(k=>[X0+AW*(k+.5),0,MZ,0,1,1,1]).concat([4,5,6,7].map(k=>[X0+AW*k,0,MZ+2.72,Math.PI/2,1,1,1])));
   instGLB("m/cmdome.glb",[[MX,7.62,MZ+2.72,0,1,1.12,1],[MX-AW,7.62,MZ+2.72,0,1,.86,1],[MX+AW,7.62,MZ+2.72,0,1,.86,1]]);
   instGLB("m/cmmihrab.glb",[[MX,0,Z1-0.6,0,1,1,1]]);
   for(const q of[-1,1]){const l=new THREE.PointLight(0xffdca0,.7,8,1.5);l.position.set(MX+q*1.2,4.6,Z1-3);scene.add(l)}
   for(const[a,b]of[[MZ,Z1]])for(const q of[-1,1])bbox(.5,1.3,b-a,wallM,MX+q*AW*1.5,8.2,(a+b)/2,0);bbox(AW*3+.5,1.3,.5,wallM,MX,8.2,MZ,0);
   // a gabled tile roof over every aisle, painted beams under it; gutters of lead between the roofs, a row of ridge tiles on each
   const RF_=[],gut=mat(0x4b4644,.85);
   for(let k=0;k<19;k++){const w=AW,cx=X0+AW*(k+0.5),rh=1.5,Ze=inM(k)?MZ-.2:Z1+.5,Zs=Z0-.5,Lz=Ze-Zs,Zc=(Ze+Zs)/2,L=Math.hypot(w/2+0.15,rh),ang=Math.atan2(rh,w/2+0.15);
     {const m=Math.round(Lz/7.25),q=Lz/m;for(let i=0;i<m;i++)RF_.push([cx,H+.06,Ze-i*q,0,1,1,q/7.25])}bbox(1.5,.34,Lz,gut,cx+AW/2,H+.19,Zc,0);if(!k)bbox(1.5,.34,Lz,gut,cx-AW/2,H+.19,Zc,0);
     bbox(w-0.6,0.1,Ze-Z0,mat(0x8a5a3a,0.9),cx,H-0.35,(Z0+Ze)/2,0)}
   instGLB("m/cw_roof.glb",RF_);
   {const bm2=mat(0x5a3420,0.9);const n=Math.floor((Z1-Z0)/1.6),im=new THREE.InstancedMesh(new THREE.BoxGeometry(X1-X0,0.22,0.2),bm2,n+9),m4=new THREE.Matrix4();let c=0;const S1=new THREE.Matrix4();for(let i=0;i<n;i++){const z=Z0+0.8+i*1.6;if(z<MZ-.2)im.setMatrixAt(c++,m4.makeTranslation(0,H-0.5,z));else for(const[a,b]of[[X0,MX-AW*1.5],[MX+AW*1.5,X1]])im.setMatrixAt(c++,m4.makeTranslation((a+b)/2,H-0.5,z).multiply(S1.makeScale((b-a)/(X1-X0),1,1)))}im.count=c;im.raycast=()=>{};scene.add(im)}
   {const g=new THREE.Mesh(new THREE.PlaneGeometry(X1-X0,Z1-Z0),mat(0xd8c4a0,0.9));photo(g.material,"paving",{rep:26,tint:0xe0cfae});g.rotation.x=-Math.PI/2;g.position.set(0,0.02,(Z0+Z1)/2);g.receiveShadow=true;scene.add(g)}
   for(let k=1;k<18;k+=3)for(let z=10;z<Z1-4;z+=16){const x=X0+AW*(k+0.5);mesh(new THREE.CylinderGeometry(0.012,0.012,2.6,5),M.gold,x,5.7,z,false,false);mesh(new THREE.TorusGeometry(0.55,0.05,6,24),M.gold,x,4.4,z,false,false).rotation.x=Math.PI/2;for(let q=0;q<8;q++){const a=q*0.785;mesh(new THREE.SphereGeometry(0.07,8,6),mat(0xffe0a0,0.4,{emissive:0xffb050,emissiveIntensity:1.6}),x+Math.cos(a)*0.55,4.36,z+Math.sin(a)*0.55,false,false)}}
   // the mihrab: a horseshoe niche framed in gold mosaic in the qibla wall
   // the lantern of the older crossing, where al-Hakam's part begins
   instGLB("m/cmdome.glb",[[MX,H+.9,Z1-29,0,1,.9,1]])}
  // the minaret of Abd al-Rahman III on the north wall, 47 m high: twin windows in tiers, a second stage, the gilded apples on top
  {const mx=-21.8,mz=-47.8;const wins=[];instGLB("m/cw_minaret.glb",[[mx,0,mz,0,1,1,1]]);
   for(let t=0;t<4;t++)for(const[dx,dz,a]of[[0,3.4,0],[0,-3.4,Math.PI],[3.4,0,Math.PI/2],[-3.4,0,-Math.PI/2]])if(t||dz<0||dx)wins.push([mx+dx,(t||!dz)?5+t*5.3+(dz>0?4:0)*(t?0:1):5,mz+dz,a,1.15,1.15,1]);wins.push([mx,10.3-0,mz+3.4,0,1.15,1.15,1]);instGLB("m/cwin.glb",wins.filter((w,i,L)=>L.findIndex(q=>q.every((v,k)=>v===w[k]))===i));addBox(mx-3.5,mx+3.5,mz-3.5,mz+3.5)}
  // the court of oranges: rows of orange trees in their irrigation rings, a fountain for ablutions
  const OT=[];for(const x of[-40,-32,-24,-16,16,24,32,40])for(const z of[-31,-23,-15,-7]){OT.push([x,0,z,(x*7+z*3)%6.28,1.12,1.02+.1*((x+z)&1),1.12]);colliders.circ.push([x,z,.3])}
  instGLB("m/cw_orange.glb",OT);
  {instGLB("m/cw_fount.glb",[[0,0,-22,0,1,1,1]]);const w=mesh(new THREE.CircleGeometry(1.45,8),M.water,0,0.61,-22,false,true);w.rotation.x=-Math.PI/2;{const b=mesh(new THREE.CircleGeometry(.62,24),M.water,0,1.13,-22,false,true);b.rotation.x=-Math.PI/2}colliders.circ.push([0,-22,1.9])}
  // the Alcázar walls to the west, across the street: crenellated rammed-earth walls with square towers, a garden of palms inside
  {const aw=plaster(0xd8c09a,{tile:3});const wl=(x0,z0,x1,z1)=>{const L=Math.hypot(x1-x0,z1-z0),a=Math.atan2(x1-x0,z1-z0);bbox(1.4,7,L,aw,(x0+x1)/2,3.5,(z0+z1)/2,a);if(x0===x1){instGLB("m/cw_alc.glb",Array.from({length:13},(_,i)=>[-64.98,0,-10+3.5+i*7,Math.PI/2,1,1,1]))}else for(let t=0.8;t<L;t+=1.6)bbox(1.5,0.8,0.7,aw,x0+(x1-x0)*t/L,7.4,z0+(z1-z0)*t/L,a);addBox(Math.min(x0,x1)-0.7,Math.max(x0,x1)+0.7,Math.min(z0,z1)-0.7,Math.max(z0,z1)+0.7)};
   wl(-66,-10,-66,80);wl(-66,-10,-104,-10);instGLB("m/cw_tower.glb",[-10,5,20,35,50,65,80].map(z=>[-66,0,z,0,1,1,1]));for(const x of[-79,-92,-104])bbox(3.8,10,3.8,aw,x,5,-10,0);
   for(const [x,z] of [[-76,6],[-82,14],[-74,24],[-86,30],[-78,48],[-90,60]])cypress(x,z,6.5)}
  // whitewashed houses in blocks along narrow lanes: north of the mosque and east of it
  {const H=[[],[],[],[],[]],ord=[1,0,3,4,2,0,1,3,2,4,0,3,1,2];let n=0,last=-1;const put=(x,z,r)=>{let v=ord[n++%ord.length];if(v===last)v=(v+2)%5;last=v;H[v].push([x,0,z,r,1,.95+.02*((n*7)%6),1]);const a=Math.abs(Math.sin(r))>.5?[3.98,4.3]:[4.3,3.98];addBox(x-a[0],x+a[0],z-a[1],z+a[1])};
   for(let i=0;i<22;i++)put(-100+i*8.6,-61,0);for(let i=0;i<22;i++)put(-98+i*8.6,-70.4,Math.PI);for(let i=0;i<22;i++)put(-101+i*8.6,-86,Math.PI);
   for(let i=0;i<16;i++)put(63,-48.4+i*8.6,-Math.PI/2);for(let i=0;i<16;i++)put(72.2,-49+i*8.6,Math.PI/2);for(let i=0;i<16;i++)put(88,-47+i*8.6,-Math.PI/2);
   put(104,-53.5,-Math.PI/2);put(-108,-53.5,Math.PI/2);H.forEach((L,v)=>instGLB("m/ch_"+v+".glb",L))}
  for(const[k,x]of[[8,-10],[9,16]]){instGLB("m/cl_"+k+".glb",[[x,0,-54.35,k===8?.05:-.05,1,1,1]]);addBox(x-1.3,x+1.3,-54.1,-53)}
// what stands along the walls: grain, fruit, oil jars, rugs, a cart, firewood, a trough, an oven (blender/clutter.py)
  {const L=Array.from({length:8},()=>[]),W=52.9,PI=Math.PI,HW=[1.3,1.4,1.6,1.7,1.8,1.5,1.6,1.5],DP=[1.1,1.2,1.1,1.0,1.4,.9,.9,1.8],put=(k,x,z,r)=>{L[k].push([x,0,z,r,1,1,1]);const c=Math.cos(r),q=Math.sin(r),w=HW[k],d=DP[k],a=Math.abs(c)*w+Math.abs(q)*d/2,b=Math.abs(q)*w+Math.abs(c)*d/2,X=x+q*d/2,Z=z+c*d/2;addBox(X-a,X+a,Z-b,Z+b)};
   [[0,7.5],[2,21.5],[4,35.5],[3,49.5],[5,63.5],[1,-12.5],[7,-34]].forEach(([k,z])=>put(k,-W,z,-PI/2));[[1,7.5],[6,21.5],[0,35.5],[5,49.5],[2,63.5],[3,-12.5],[4,-34]].forEach(([k,z])=>put(k,W,z,PI/2));
   [[2,1],[0,3],[6,5],[5,7]].forEach(([k,i])=>put(k,-13.5+7.361*(i+.5),-46.95,PI));put(7,-38,-46.95,PI);put(4,-31,-46.95,PI);
   [[5,1],[0,3],[2,8],[6,10],[1,12]].forEach(([k,i])=>put(k,-49.25+(i+.5)*7.036,78.9,0));
   [[4,2],[1,14],[7,29],[3,44],[0,58]].forEach(([k,z])=>put(k,-64.2,z,PI/2));L.forEach((l,k)=>instGLB("m/cl_"+k+".glb",l))}
 ;
  // ---- beyond the roofs to the south: the Guadalquivir, the Roman bridge, the Calahorra tower and the great Albolafia water wheel ----
  {const water=M.water.clone();water.userData.isWater=1;water.color.set(0x4a5a3c);water.opacity=1;water.transparent=false;water.envMapIntensity=0.4;water.roughness=0.15;
   const rv=new THREE.Mesh(new THREE.PlaneGeometry(420,22),water);rv.rotation.x=-Math.PI/2;rv.position.set(0,0.03,108);scene.add(rv);
   const st=ashlar(0xc8a878,{rows:5,cols:3}),st2=ashlar(0xb8946a,{rows:3,cols:2}),A=ARCH,dk=mat(0x1a1612,0.9);
   // the bridge: a long stone deck on round arches with cutwaters, from the city gate across to the Calahorra
   instGLB("m/cw_bridge.glb",[[-12,0,108,Math.PI/2,1,1,1]]);instGLB("m/cw_ramp.glb",[[-12,0,95,-Math.PI/2,1,1,1]]);instGLB("m/cw_calah.glb",[[-12,0,124.6,Math.PI,1,1,1]]);
   // the Albolafia mill: a stone mill house on the bank and its huge wooden water wheel, turning
   {const wx=16,wz=99.5,R=7.2,wm=mat(0x5a4030,0.8);photo(wm,"wood",{k:1,tint:0xa07a58});instGLB("m/cw_mill.glb",[[wx+4.6,0,wz+1,Math.PI,1,1,1]]);instGLB("m/cw_pier.glb",[[wx-1.2,0,wz+1,Math.PI/2,1,1,1]]);
    const wheel=new THREE.Group();wheel.position.set(wx-3.2,R+0.4,wz+1);scene.add(wheel);loadGLB("m/cw_wheel.glb").then(s=>{const g=s.clone(true);g.traverse(m=>{if(m.isMesh){relMat(m.material);m.castShadow=m.receiveShadow=true}});wheel.add(g)}).catch(()=>{});window.__wheel=wheel}
   {const P=[[-30,90.5],[-23,91.5],[31,90.5],[41,91.5],[4,91],[-47,90],[52,88]];instGLB("m/cw_palm.glb",P.map(([x,z],i)=>[x,0,z,i*2.1,1.05,.9+.07*(i%4),1.05]));for(const[x,z]of P)colliders.circ.push([x,z,.4])}
}
 }},
 tick(dt){if(window.__wheel)window.__wheel.rotation.x-=dt*0.18},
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
