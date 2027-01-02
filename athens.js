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
 g1:{who:"A",t:"Looking for trouble, or for Socrates? These days it’s the same thing.",choices:[["Why is Socrates trouble?","g2"],["Just walking.","g3"]]},
 g2:{who:"A",t:"A man called Meletus has charged him with impiety and corrupting the young. The old man is at the King’s porch today, by the north-west corner, to answer the charge.",next:"g4"},
 g3:{who:"A",t:"Then walk past the King’s porch, north-west corner. The old philosopher’s there today. Half the city wants to see him punished, the other half wants to listen to him.",next:"g4"},
 g4:{who:"A",t:"A word of advice, from a slave of this city who has watched him for years: he’ll ask you a simple question. Don’t answer it too quickly.",exit:true},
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
 a5c:{who:"S",t:"So do I! Perhaps we’ll both understand before the day is out. Let me ask you something first.",next:"b1"},
 b1:{who:"S",t:"The young men of this city will soon stand in the battle line, and everyone tells them to be brave. So tell me: what is courage?",choices:[
   ["Courage is standing your ground and never running from the enemy.","b2a"],
   ["Courage is not being afraid.","b2b"],
   ["Courage is doing the right thing even when it’s hard.","b2c"]]},
 b2a:{who:"S",t:"A fine answer. But Scythian horsemen ride away from their enemies, then turn in the saddle and shoot as they retreat. And at Plataea the Spartans fell back on purpose, then turned and won. Were they cowards?",next:"b3a"},
 b3a:{who:"Y",t:"No… that took nerve. And brains.",next:"b4"},
 b2b:{who:"S",t:"Hmm. A man jumps into a deep well to show off. He can’t swim, and he isn’t the least bit afraid. Is he brave?",next:"b3b"},
 b3b:{who:"Y",t:"No. He’s just a fool.",next:"b4"},
 b2c:{who:"S",t:"Closer! But a thief climbing a wall at night does something hard, and keeps his nerve. Brave? If not, you’ll have to tell me what “the right thing” is, and now we’re in deep water.",next:"b3c"},
 b3c:{who:"Y",t:"…I don’t know how to say what the right thing is.",next:"b4c"},
 b4c:{who:"S",t:"Don’t look so gloomy! Your answer hides a harder question: what is right? A minute ago you didn’t know that you didn’t know. That isn’t losing. It’s where thinking starts.",card:"counter",next:"b5"},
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
 dd0:{who:"S",t:"A crowd is gathering. He says he knows what piety is: doing right by the gods. Ask him questions and lay his answers on the table. When two of them can’t both be true, show him.",next:"dd1"},
 dd1:{who:"N",duel:"euth",win:"d9",lose:"ddL"},
 ddL:{who:"S",t:"The crowd is laughing at you, not at him. Never mind. Breathe, and begin again: ask before you accuse.",next:"dd1"},
 d1:{who:"Y",t:"So… what is piety?",next:"d2"},
 d2:{who:"E",t:"Piety is what I’m doing now: prosecuting wrongdoers, even if it’s your own father. Zeus himself punished his father, Kronos!",retry:"He’s still waiting for your question.",choices:[
   ["That’s one example. But lots of things are pious. What do they all have in common?","d3"],
   ["Prosecuting your own father? That’s awful.","d2h1",1],
   ["So anything Zeus did is pious?","d2h2",1]]},
 d2h1:{who:"E",t:"You sound like my relatives. I didn’t come here to be lectured by someone your age.",next:"d2s1"},
 d2s1:{who:"S",t:"Gently. Don’t tell him he’s wrong. Help him find out for himself.",next:"d2"},
 d2h2:{who:"E",t:"Well… no, not everything. Don’t be clever.",next:"d2s2"},
 d2s2:{who:"S",t:"You’re picking at his example. Ask him what every pious act shares.",next:"d2"},
 d3:{who:"E",t:"Fine. Piety is what is dear to the gods. Impiety is what they hate.",retry:"He waits, arms folded.",choices:[
   ["But the gods quarrel all the time. Couldn’t Zeus love something Hera hates? Then the same act would be pious and impious.","d4",0,"counter"],
   ["How do you even know what the gods love?","d3h1",1],
   ["How convenient. The gods just love whatever you’re doing.","d3h2",1]]},
 d3h1:{who:"E",t:"From the stories. From the priests. Obviously.",next:"d3s1"},
 d3s1:{who:"S",t:"A fair question, but it lets him off easily. Is his definition true? Is there a case that breaks it?",next:"d3"},
 d3h2:{who:"E",t:"Careful, young one.",next:"d3s2"},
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
 e2:{who:"S",t:"You did well today. You never told him he was wrong. You helped him find out. That’s all I’ve ever done. Apparently it’s a crime.",choices:[["What will you tell the jury?","e3a"],["Aren’t you afraid?","e3b"]]},
 e3a:{who:"S",t:"The truth. Probably at too great length.",next:"e4"},
 e3b:{who:"S",t:"Of death? I don’t know what death is. To fear it would be to think I know what I don’t. You remember that one.",next:"e4"},
 e4:{who:"N",t:"You walk away, arguing with yourself. In this city the jurors for a trial are drawn from people like the ones all around you.",final:true},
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
 g21:{who:"A",t:"Careful, young one. That kind of talk gets people arrested. Ask me something real.",next:"g20"},
 g22:{who:"A",t:"Good. Then we agree, and there’s nothing more to say.",next:"g22b"},
 g22b:{who:"N",t:"There’s nothing to say as long as you just agree. Think about which comes first.",next:"g20"},
 g23:{who:"A",t:"…If the vote is what makes a law just, then no law could ever be unjust. But I’ve seen unjust laws. Back home, and here.",next:"g24"},
 g24:{who:"A",t:"So there must be something the vote is trying to get right. Hm. I’d like to hear more of this, off duty. Where do your people gather?",act:"follow:guard",exit:true},
 g30:{who:"A",t:"Off duty, I’m all questions. Don’t tell the magistrates.",exit:true},
 s20:{who:"S",t:"I hear you’re gathering people, friend. Your own school?",choices:[
   ["I want to teach them what you taught me.","s21"],
   ["I want them to find things out for themselves.","s22"]]},
 s21:{who:"S",t:"Teach? I never taught anyone anything. Ask them something you really want to know.",next:"s23"},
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
const CUSTOM={socrates:{file:"rg_socrates",rig:true,scale:.835,ws:0.74,who:"S"},euthyphro:{file:"rg_euthyphro",rig:true,scale:.87,ws:1.0,who:"E"},guard:{file:"rg_guard",rig:true,scale:.955,ws:0.85,who:"A"},woman:{file:"rg_woman",rig:true,scale:.85,ws:0.52,who:"W"}};
// The Painted Stoa as it may have looked: four panels on a pale ground in the four old colours, figures set one above another on lines of ground. Nobody knows how they were drawn.
function paintStoa(){const c=document.createElement("canvas");c.width=4096;c.height=340;const g=c.getContext("2d");let s=77;const r=()=>(s=(s*16807)%2147483647)/2147483647,R_=(a,b)=>a+(b-a)*r();
 const RED="#7d2a1c",OCH="#b9853a",BLK="#2a2320",WHT="#e9dfc8",SK="#a8663e",SKW="#d9b892";
 const limb=(P,w,k)=>{g.strokeStyle=k;g.lineCap=g.lineJoin="round";g.lineWidth=w;g.beginPath();g.moveTo(P[0],P[1]);for(let i=2;i<P.length;i+=2)g.lineTo(P[i],P[i+1]);g.stroke()},ell=(x,y,a,b,k,t,l)=>{g.beginPath();g.ellipse(x,y,a,b,t||0,0,6.284);if(k){g.fillStyle=k;g.fill()}if(l){g.strokeStyle=l;g.lineWidth=1.6;g.stroke()}},poly=(P,k,l)=>{g.beginPath();g.moveTo(P[0],P[1]);for(let i=2;i<P.length;i+=2)g.lineTo(P[i],P[i+1]);g.closePath();g.fillStyle=k;g.fill();if(l){g.strokeStyle=l;g.lineWidth=1.5;g.stroke()}};
 // a man with shield and spear, running to d; x,y = where he stands, h = his height
 const man=(x,y,h,d,o)=>{const u=h/8,X=q=>x+d*q*u,Y=q=>y-q*u,st=R_(.9,1.7),tu=o.t,sk=o.w?SKW:SK;if(o.sp!==0){limb([X(-2.6),Y(6.2),X(4.6),Y(5.2)],Math.max(1.6,u*.16),BLK);poly([X(4.6),Y(5.35),X(5.4),Y(5.1),X(4.6),Y(5.0)],BLK)}
  limb([X(-.2),Y(3.9),X(-st*.7),Y(2.2),X(-st*1.5),Y(.4),X(-st*1.25),Y(.05)],u*.62,sk);limb([X(.2),Y(3.9),X(st*.9),Y(2.5),X(st*.9),Y(.3),X(st*.9+.6),Y(.05)],u*.66,sk);
  limb([X(-.3),Y(6.2),X(-1.5),Y(5.4),X(-1.1),Y(6.1)],u*.5,sk);
  poly([X(-.95),Y(6.5),X(.85),Y(6.55),X(.75),Y(4.5),X(1.25),Y(3.1),X(-1.2),Y(3.0),X(-.7),Y(4.5)],tu,BLK);for(let i=-2;i<3;i++)limb([X(i*.28),Y(4.3),X(i*.44),Y(3.15)],1,"rgba(30,20,16,.45)");limb([X(-.75),Y(4.5),X(.8),Y(4.5)],u*.22,BLK);
  limb([X(.05),Y(6.4),X(.12),Y(7)],u*.5,sk);ell(X(.2),Y(7.35),u*.62,u*.72,sk);if(o.p){poly([X(-.5),Y(7.3),X(-.6),Y(8.5),X(.1),Y(8.9),X(.75),Y(8.0),X(.5),Y(7.7)],o.p,BLK)}else{g.fillStyle=OCH;g.beginPath();g.ellipse(X(.1),Y(7.55),u*.76,u*.74,0,Math.PI,0);g.fill();poly([X(-.66),Y(7.6),X(-.7),Y(6.75),X(-.1),Y(6.85),X(-.1),Y(7.6)],OCH);g.strokeStyle=o.c||RED;g.lineWidth=u*.42;g.beginPath();g.ellipse(X(-.1),Y(7.6),u*1.05,u*1.0,0,d>0?Math.PI*.95:Math.PI*1.25,d>0?Math.PI*1.75:Math.PI*2.05);g.stroke()}ell(X(.52),Y(7.36),Math.max(1,u*.08),Math.max(1,u*.08),BLK);
  if(o.sh!==0){ell(X(1.15),Y(5.35),u*1.28,u*1.42,o.sh||WHT,0,BLK);ell(X(1.15),Y(5.35),u*1.06,u*1.2,null,0,"rgba(40,28,20,.55)");const e=(r()*4)|0,cx=X(1.15),cy=Y(5.35);if(e===0)ell(cx,cy,u*.42,u*.46,BLK);else if(e===1)for(let i=0;i<3;i++)limb([cx,cy,cx+Math.cos(i*2.09+.5)*u*.8,cy+Math.sin(i*2.09+.5)*u*.85],u*.24,RED);else if(e===2)poly([cx-u*.7,cy+u*.5,cx,cy-u*.8,cx+u*.7,cy+u*.5],RED);else limb([cx-u*.7,cy+u*.3,cx-u*.25,cy-u*.3,cx+u*.2,cy+u*.3,cx+u*.7,cy-u*.3],u*.2,BLK)}else limb([X(.4),Y(6.1),X(1.6),Y(5.5),X(2.6),Y(6.0)],u*.48,sk)};
 const horse=(x,y,h,d,k)=>{const u=h/8,X=q=>x+d*q*u,Y=q=>y-q*u;for(const[a,b,e]of[[-2.4,-3.4,-4.1],[-1.9,-2.2,-3.0],[1.7,3.1,2.7],[2.1,4.0,4.4]])limb([X(a),Y(3.6),X(b),Y(2.0),X(e),Y(.3)],u*.46,k);ell(X(-.1),Y(4.3),u*2.9,u*1.15,k);limb([X(2.0),Y(4.8),X(3.3),Y(6.7)],u*1.25,k);limb([X(3.2),Y(6.9),X(4.7),Y(6.1)],u*.72,k);limb([X(1.9),Y(5.7),X(2.7),Y(7.3)],u*.34,BLK);limb([X(-2.8),Y(4.8),X(-4.2),Y(3.9),X(-4.5),Y(2.2)],u*.4,BLK)};
 for(let q=0;q<4;q++){const x0=q*1024;g.save();g.beginPath();g.rect(x0,0,1024,340);g.clip();const G=g.createLinearGradient(0,0,0,340);G.addColorStop(0,"#d8c6a0");G.addColorStop(1,"#c2a778");g.fillStyle=G;g.fillRect(x0,0,1024,340);
  const row=(y,n,h,f)=>{g.strokeStyle="rgba(70,48,30,.55)";g.lineWidth=2;g.beginPath();for(let i=0;i<=40;i++){const x=x0+i*25.6,yy=y+Math.sin(i*.7+q+y)*5;i?g.lineTo(x,yy):g.moveTo(x,yy)}g.stroke();for(let i=0;i<n;i++)f(x0+60+(i+.5+R_(-.2,.2))*900/n,y+R_(-4,4),h*R_(.93,1.06),i/n)};
  if(q===0){poly([x0+860,262,x0+1024,246,x0+1024,120,x0+900,140],"#6d4a33",BLK);poly([x0+900,140,x0+1024,120,x0+1024,106,x0+880,126],RED);row(150,12,104,(x,y,h,t)=>man(x,y,h,t<.62?1:-1,t<.62?{t:[RED,WHT,OCH][(r()*3)|0]}:{t:[OCH,RED][(r()*2)|0],p:r()<.7?WHT:RED,sh:0,w:0}));row(316,15,138,(x,y,h,t)=>man(x,y,h,t<.6?1:r()<.6?1:-1,t<.6?{t:[RED,WHT,BLK][(r()*3)|0],c:r()<.5?RED:BLK}:{t:[OCH,RED,"#4a5a66"][(r()*3)|0],p:OCH,sh:r()<.5?"#8a5a34":0}))}
  else if(q===1){row(148,10,102,(x,y,h,t)=>man(x,y,h,t<.5?1:-1,{t:[WHT,RED][(r()*2)|0]}));row(316,13,140,(x,y,h,t)=>man(x,y,h,t<.5?1:-1,{t:t<.5?RED:WHT,sh:t<.5?WHT:OCH}))}
  else if(q===2){poly([x0,330,x0,70,x0+70,70,x0+70,40,x0+150,40,x0+150,78,x0+260,78,x0+260,330],"#a5794c",BLK);for(let i=0;i<7;i++)limb([x0,92+i*36,x0+260,92+i*36],1.4,"rgba(50,32,20,.5)");row(170,8,104,(x,y,h)=>man(x+90,y,h,r()<.5?1:-1,{t:[RED,WHT,OCH][(r()*3)|0],sh:r()<.5?0:undefined,w:r()<.5,sp:0,p:r()<.4?WHT:null}));row(318,11,140,(x,y,h)=>man(x+60,y,h,r()<.6?1:-1,{t:[WHT,RED,OCH][(r()*3)|0],sh:r()<.55?0:undefined,w:r()<.45,sp:r()<.5?0:1}))}
  else{row(152,5,108,(x,y,h,t)=>{horse(x,y,h,t<.5?1:-1,t<.5?WHT:"#6a4428");man(x,y-h*.36,h*.86,t<.5?1:-1,{t:OCH,w:1,p:RED,sh:0})});row(318,10,138,(x,y,h,t)=>t>.3&&t<.75&&r()<.5?(horse(x,y,h*1.02,-1,"#7a5234"),man(x,y-h*.37,h*.84,-1,{t:RED,w:1,p:OCH,sh:0})):man(x,y,h,t<.5?1:-1,{t:[RED,WHT][(r()*2)|0]}))}
  g.restore();g.strokeStyle=RED;g.lineWidth=16;g.strokeRect(x0+8,8,1008,324);g.strokeStyle=WHT;g.lineWidth=3;g.strokeRect(x0+19,19,986,302)}
 for(let i=0;i<2600;i++){g.fillStyle=r()<.5?"rgba(225,210,180,"+R_(.03,.14)+")":"rgba(50,34,22,"+R_(.03,.11)+")";const w=R_(2,26);g.fillRect(r()*4096,r()*340,w,R_(1,5))}return c}
return {key:"athens",jars:[[19,-17.6],[20.2,-17.2],[26,-14],[-9,-7.6],[-6,10],[9,9],[27,4],[-12,-12],[2,-20],[34,-6]],props:[],hills:false,walkBox:[-150,125,-75,205],photoWalls:["plaster","roof","ashlar"],short:"Athens",chapter:"Chapter I · The Porch of the King",sub:"Athens, spring 399 BC",where:"Athens, 399 BC",
 note:"About 15 minutes for the story · then build as long as you like",stepIn:"Step into Athens",start:[-8,-20,1.45],plot:{x:-6,z:26},need:3,
 duels:{euth:{who:"E",name:"Euthyphro",lives:3,rounds:[
  {"why":["If piety were just ‘prosecuting wrongdoers’, prayer and sacrifice couldn’t be pious. But he says they are. An example isn’t a definition.", "Because prosecuting your own father is wrong, and everybody in this square can see that it is wrong, so it can’t be piety.", "Because Zeus punished his own father too, and one old story about Zeus is not enough to prove anything about people."],claim:{id:"c1",t:"Piety is what I’m doing now: prosecuting wrongdoers, even my own father."},open:"He folds his arms. The crowd waits.",
   qs:[{q:"Is prosecuting wrongdoers the only pious thing a person can do?",a:{id:"a1",t:"No. Many other things are pious too: prayers, sacrifices, honouring your parents."},say:"Of course not. There are countless pious acts."},
       {q:"When you call all those things pious, is there something they share?",a:{id:"a2",t:"Yes. There must be one thing that makes every pious act pious."},say:"Naturally. They’re all pious for the same reason."},
       {q:"Is your father really guilty?",a:{id:"a3",t:"He left a labourer bound in a ditch, and the man died."},say:"He let a man die. That’s all you need to know."}],
   pairs:[["c1","a1"]],learn:["Counterexample","One example isn’t a definition. If piety is “prosecuting wrongdoers”, then prayer isn’t pious. But he says it is."],
   hint:"Look at his claim. Does it fit everything else he calls pious?",hint0:"Ask whether his example is the only pious act there is.",scoff:"You’re confusing yourself.",crack:"…Fine. Then piety is what is dear to the gods."},
  {"why":["The gods disagree about what is good, so one act can be loved by one god and hated by another. It would be pious and impious at once.", "Because nobody has ever spoken with the gods, so nobody can know what is dear to them and what they hate.", "Because Euthyphro honours every god there is, so he is not allowed to take sides when they quarrel."],claim:{id:"c2",t:"Piety is what is dear to the gods. Impiety is what they hate."},
   qs:[{q:"Do the gods ever quarrel?",a:{id:"b1",t:"Yes. The gods quarrel. All the stories say so."},say:"Constantly. Zeus and Kronos, Hera and everyone."},
       {q:"What do they quarrel about? The weight of things? Numbers?",a:{id:"b2",t:"No, they quarrel about right and wrong, good and bad."},say:"Not about sums. About what’s just and unjust."},
       {q:"Do you honour all the gods?",a:{id:"b3",t:"I honour every one of the gods."},say:"Every one of them, properly."}],
   pairs:[["c2","b2"]],learn:["Contradiction","If the gods disagree about what’s good, the same act is loved by one god and hated by another. By his own definition it would be pious and impious at once."],
   hint:"If the gods disagree about right and wrong, what happens to his definition?",hint0:"Ask what the gods actually disagree about.",scoff:"That proves nothing.",crack:"Then… piety is what ALL the gods love. Agreed?"},
  {"why":["If the gods love it because it is pious, their love can’t be what makes it pious. So he still hasn’t said what piety is.", "Because the gods are far above us and can’t really love anything that people do down here.", "Because gifts and sacrifices cost money, so piety would only be possible for the rich."],claim:{id:"c3",t:"What makes a thing pious is that all the gods love it."},
   qs:[{q:"Do the gods love what is pious because it is pious? Or is it pious because they love it?",a:{id:"d1",t:"No, they love it because it is already pious."},say:"Because it’s pious. What a strange question."},
       {q:"If something is ‘loved’, is it loved because someone loves it?",a:{id:"d2",t:"Yes. A thing is ‘loved’ only because someone loves it."},say:"Obviously. Being loved comes from the lover."},
       {q:"Shouldn’t piety be about giving the gods gifts?",a:{id:"d3",t:"Pious people give the gods gifts and prayers."},say:"Sacrifice is part of it, yes."}],
   pairs:[["c3","d1"]],learn:["The Euthyphro dilemma","If the gods love it BECAUSE it’s pious, their love doesn’t make it pious. So “loved by the gods” can’t be what piety IS. He still hasn’t said."],
   hint:"He says their love makes it pious. Then why do they love it?",hint0:"Ask him which comes first: the gods’ love, or the piety.",scoff:"You twist my words!"}]}},
 throng:{n:235,runs:[{path:[[12,2],[42,134]],n:5},{path:[[16,2],[46,133]],n:4}],models:["man","woman","elder","man","woman"],
  knots:[[18,-17],[15,-20],[12,-17],[21,-19],[27,-15.5],[33,-12],[8,-19],[5,-15],[-16,-17],[-26,-12],[0,-12],[12,-12],[-10,-4],[-18,-6],[16,-6],[24,-4],[24,-13.5],[30,-10],[36,-6],[-14,-14],[-20,-13],[2,-22],[10,-26],[-2,-4],[8,-4],[-16,2],[14,8],[-26,14],[4,18],[-6,28],[18,30],[40,18],[56,12],[60,30],[-34,40],[-30,62],[-34,84],[-26,110],[-20,130],[6,140],[30,146],[50,142],[20,-36],[0,-34],[-36,-12],[4,46],[-2,62],[6,78],[-8,92],[2,104],[-4,118],[12,150],[24,158],[44,62],[52,84],[60,104],[66,126],[70,140],[8,36],[-14,52],[-20,76]],
  paths:[[[-98,-62],[-64,-48],[-19,-24],[26,7],[57,60],[85,112],[108,160]],[[-16,-21],[-23,15],[-32,69],[-36,102]],[[-36,102],[-52,133],[-52,161]],[[-52,161],[-19,159],[8,164],[78,178]],[[30,-45],[40,-63],[51,-80]],[[-10,-45],[-15,-69],[-25,-117]],[[8,-14],[44,-4],[74,-6],[110,-10]],[[-8,-12],[10,30],[16,80],[22,130]]]},
 place:"Athens",hook:"One old man. 501 votes.<br>Change their minds before the water runs out.",titleCam:[[-19.0,1.25,-17.9],[-23.0,1.75,-20.5]],
 prologue:[
  {cam:[96,34,-62],look:[20,0,30],to:[62,24,-40],lookTo:[-20,4,40],d:7,t:"Athens, spring 399 BC. The war was lost five years ago, and the Thirty Tyrants are gone. There is an amnesty. It does not cover grudges."},
  {cam:[29,3.4,-7],look:[20,1.0,-16],to:[20,2.4,-7.5],lookTo:[8,1.0,-18],d:6.5,t:"Soon 501 citizens will decide whether he lives. Today they are here, buying fish."},
  {film:"film/athens",d:10,cam:[-5.6,1.7,-17.6],look:[-8,1.25,-20],L:[[.9,"They have found an old man who asks questions."],[4.9,""],[6.1,"You came to hear him. You may end up doing more than that."]],or:[
   {cam:[-6,3.4,-34],look:[-30,3,-20],to:[-13,2.4,-27],lookTo:[-24,1.6,-20.4],d:6,t:"They have found an old man who asks questions."},
   {p:1,cam:[-1,3.2,-13],look:[-8,1.4,-20],to:[-5.6,1.7,-17.6],lookTo:[-8,1.25,-20],d:5,t:"You came to hear him. You may end up doing more than that.",s:"objection"}]}],
 sights:[
  {id:"law",x:-25,z:-18,r:7,name:"The King’s Porch",the:"the laws on the King’s porch",t:"The laws of Athens stand here on stone, for anyone to read. Solon threw out most of the old ones and wrote new.",ev:"Solon changed the laws, and the city honours him for it."},
  {id:"gods",x:3.6,z:2.2,r:8,name:"The Altar of the Twelve Gods",the:"the altar of the gods",t:"The roads of Attica are measured from here. This is where you set out for Delphi, to ask Apollo what is true.",ev:"Apollo’s own oracle said no one was wiser than Socrates."},
  {id:"poikile",x:10,z:-38,r:9,name:"The Painted Stoa",the:"the Painted Stoa",t:"The battle of Marathon runs along the back wall. Somebody had to stand up and tell the city that the Persians were landing.",ev:"The man who frightened the city also saved it."},
  {id:"books",x:15,z:3,r:7,name:"The booksellers’ corner",the:"the booksellers by the running track",t:"Scrolls are sold where the dancers used to perform. Anaxagoras, who wrote that the sun is a burning stone, costs a drachma.",ev:"The book about the sun is by Anaxagoras, not Socrates."},
  {id:"track",x:27,z:92,r:12,name:"The running track",the:"the young men on the running track",t:"Young men follow the trainer up and down in the dust, copying everything he does. Their fathers look on, proud.",ev:"The young follow their trainer everywhere, and grow stronger."},
  {id:"notice",x:-32.8,z:125,r:9,name:"The Ten Heroes",the:"the notice boards under the Ten Heroes",t:"Public notices hang under the bronze heroes. One is new: “Meletus against Socrates.” It says what he is charged with. It does not say how Meletus knows.",ev:"Meletus’ charge is pinned up for all to read, and it gives no proof."},
  {id:"tholos",x:-46,z:92,r:9,name:"The Round House",the:"the Round House",t:"Councillors eat and sleep here, so that someone is always awake for the city. When the crowd wanted the generals dead, Socrates was on duty. He alone refused to put it to the vote.",ev:"The crowd voted to kill the generals, and soon regretted it."},
  {id:"simon",x:-38,z:114,r:8,name:"Simon’s workshop",the:"the workshop of Simon the shoemaker",t:"Hobnails and leather scraps. They say Socrates sits here for hours, asking how one knows a good shoe, and that Simon writes the questions down.",ev:"Simon thinks harder about shoes since he was asked what a shoe is for."},
  {id:"court",x:70,z:20,r:11,name:"The law court",the:"the water-clock at the law court",t:"A clay pot with a hole in it. Accuser and accused get the same amount of water, and when it stops running, you stop talking.",ev:"The law gives both sides the same water. You are meant to hear both."},
  {id:"hill",x:-78,z:28,r:12,name:"The temple of Hephaistos",the:"the view from the hill",t:"From up here you can cover the whole quarrel with one hand. Smiths hammer in the streets below, and the Parthenon shines across the square.",ev:""}],
 claims:[{"kind": "stele", "x": -6, "z": -4, "rot": -2.36, "label": "The stele", "text": "The gods punish every wrongdoer in this life.", "round": {"why":["‘Every’ is broken by a single wrongdoer who lived well and died in peace.", "Because the stele was paid for by the temple.", "Because Aristides was poor."],"claim": {"id": "c", "t": "The gods punish every wrongdoer in this life."}, "open": "People nearby stop to listen.", "qs": [{"q": "Did the tyrant Peisistratos die a punished man?", "a": {"id": "a1", "t": "No. They threw him out twice, but he died in power, an old man."}, "say": "Peisistratos? He came back every time, and died in his bed."}, {"q": "Who carved this stele?", "a": {"id": "a2", "t": "The temple paid the stonecutters to carve it."}, "say": "The temple paid for it."}, {"q": "Do honest men always prosper?", "a": {"id": "a3", "t": "Aristides the Just died so poor his daughters needed help from the city."}, "say": "Aristides? Poor as a mouse at the end."}], "pairs": [["c", "a1"]], "learn": ["Counterexample", "One tyrant who died old and in power breaks the word ‘every’."], "hint": "Is there a wrongdoer who was never punished?", "hint0": "Ask about someone who did wrong and lived well.", "scoff": "That’s not the same thing at all."}}, {"kind": "poster", "x": -10, "z": 0, "rot": 2.819842099193151, "label": "Phaidon’s sign", "text": "Everyone who uses Phaidon’s olive oil lives to a great age!", "round": {"why":["One customer who used it and died young breaks ‘everyone’. And the claim comes from the seller.", "Because olive oil is bad for you.", "Because Phaidon grows his own trees."],"claim": {"id": "c", "t": "Everyone who uses Phaidon’s olive oil lives to a great age!"}, "open": "People nearby stop to listen.", "qs": [{"q": "Who says so?", "a": {"id": "a1", "t": "Phaidon himself, the man selling the oil."}, "say": "Phaidon told me. He sells it."}, {"q": "Did any of his customers die young?", "a": {"id": "a2", "t": "Old Kleon bought a jar every week and died at forty."}, "say": "Kleon bought it weekly. Died at forty, poor man."}, {"q": "Is the oil any good?", "a": {"id": "a3", "t": "It’s decent oil, from Phaidon’s own trees."}, "say": "Tastes fine."}], "pairs": [["c", "a2"]], "learn": ["Check the claim against a case", "A single customer who died young breaks ‘everyone’. And notice who’s making the claim: the seller."], "hint": "Find someone who used it and didn’t live long.", "hint0": "Ask whether any customer died young.", "scoff": "That’s not the same thing at all."}}],
 side:[{"id": "plato", "who": "P", "name": "Plato", "file": "euthyphro_chibi", "hue": 205, "x": -6, "z": -27, "rot": 0.2, "start": "pl1", "after": "pl9", "cards": {"form": {"title": "Look for the Form", "tag": "Plato", "body": "Courage and piety are virtues, and examples of them aren’t the thing itself. When Socrates asks ‘what is piety?’ he wants the one Form that every pious act shares, the pattern behind all the examples.", "glyph": "<circle cx=\"32\" cy=\"32\" r=\"26\" fill=\"none\" stroke=\"#d0703f\" stroke-width=\"2\"/><rect x=\"20\" y=\"20\" width=\"24\" height=\"24\" fill=\"none\" stroke=\"#e9a070\" stroke-width=\"2\"/><circle cx=\"32\" cy=\"32\" r=\"5\" fill=\"#e9a070\"/>"}}, "nodes": {"pl1": {"who": "P", "t": "You were with Socrates? I follow him everywhere. My family wants me in politics. I want to understand what justice is first. Can I ask you something?", "next": "pl2"}, "pl2": {"who": "P", "t": "When you ask someone ‘what is courage?’, they always give you an example: a soldier who stands his ground. Why isn’t that enough?", "choices": [["Because one example can’t cover all the other brave acts.", "pl3"], ["Because soldiers aren’t always brave.", "pl2h"], ["It is enough. Examples are how we learn.", "pl2h"]]}, "pl2h": {"who": "P", "t": "Hm. But a sailor in a storm is brave too, and so is a man who admits he was wrong. What do they all share?", "next": "pl2"}, "pl3": {"who": "P", "t": "Yes! Every brave act shares something, a pattern, a Form. Courage itself. Socrates keeps asking for the one form they all share. I want to know what kind of thing that is.", "card": "form", "next": "pl4"}, "pl4": {"who": "P", "t": "I’m going to write all this down. Every conversation. People will want to read them long after we’re gone. Take me to your school; I’ll take notes.", "act": "follow:plato", "exit": true}, "pl9": {"who": "P", "t": "One day I’ll write about this. I’ve called it ‘Euthyphro’. He won’t like it.", "exit": true}}}],
 activities:[{"x": 10, "z": -13, "label": "Test who is wise", "type": "sort", "title": "The oracle’s puzzle", "sub": "The oracle said no one is wiser than Socrates. He decided to test it. Sort each person: do they really know it, or only think they do?", "lanes": ["Really knows", "Only thinks he knows"], "seconds": 8, "need": 7, "items": [{"t": "The shoemaker explains how to cut leather for a sandal", "lane": 0, "why": "His craft: real, tested knowledge."}, {"t": "The shoemaker explains how Athens should fight Sparta", "lane": 1, "why": "Expert in one thing, so he assumes he’s expert in everything."}, {"t": "The potter explains why this jar cracked in the kiln", "lane": 0, "why": "His craft. He has tested it."}, {"t": "The poet explains what his poem means, and contradicts himself", "lane": 1, "why": "Inspiration, not understanding."}, {"t": "The general says ‘courage is never retreating’", "lane": 1, "why": "Yet retreating to regroup can be brave. He hasn’t examined it."}, {"t": "The doctor sets a broken arm", "lane": 0, "why": "Real skill, checked against results."}, {"t": "Socrates says: ‘I know that I don’t know what justice is’", "lane": 0, "why": "Knowing the limits of what you know is the start of wisdom."}, {"t": "Meletus says he knows exactly what corrupts the young", "lane": 1, "why": "Certain, and never asked himself a single question."}], "winTitle": "Socrates laughs", "winText": "“Now you see why the oracle called me wise. Not because I know more, but because I know what I don’t know.”", "loseText": "“Look again at who actually tested their knowledge, and who just sounded sure.”"}],
 crisis:{title:"The trial of Socrates",noun:"jurors",total:501,clock:8,cause:"for Socrates",against:"to convict",
  roles:["A potter","A fishmonger","An old soldier","A wool-worker","A shoemaker","A bread-seller","A farmer","A flute-player","A stonecutter","A wine-seller","A baker","A midwife"],
  names:["Nikias","Xanthe","Straton","Myrto","Simon","Phile","Kephalos","Thratta","Sophron","Kallisto","Dikaios","Lysilla"],
  intro:"New: the jury is drawn from this square. Walk up to people and use an idea on what they say.",
  use:{counter:{fits:"against a rule or a definition",ask:"Can you think of one case where that fails?"},
       ignorance:{fits:"against someone who is sure they know",ask:"How do you know that? Have you looked for yourself?"},
       dilemma:{fits:"against “it’s right because they say so”",ask:"Is it right because they say so, or do they say so because it’s right?"}},
  claims:[
   {ev:"law",t:"A good citizen never questions the city’s customs. That’s what loyalty means.",alt:["The Persians have other customs, and they manage.","Would you like it if I questioned YOUR customs?"],weak:"counter",you:"Solon questioned the customs, and then rewrote the laws. Was Solon disloyal?",win:"Solon… no. He saved us. So questioning isn’t the same as betraying."},
   {also:"counter",t:"I know exactly what justice is. Everyone does.",alt:["Then you are the wisest person in Athens!","Have you ever read a book about justice?"],weak:"ignorance",you:"Then tell me. Giving each man what he’s owed? Even handing a sword back to a friend who has gone mad?",win:"…I was sure a moment ago. Maybe that is all the old man is saying."},
   {ev:"gods",t:"The priests say he’s impious. So he is.",alt:["The priests are liars, all of them.","Have you never been impious yourself?"],weak:"dilemma",you:"Is it impious because the priests say so, or do they say so because it is? If it is, what’s their reason?",win:"They never gave one. I’d want a reason before a man dies for it."},
   {ev:"track",t:"Whoever the young men follow around must be corrupting them.",alt:["The young should not follow anyone at all.","Do you have sons who follow him?"],weak:"counter",you:"They follow the wrestling master around too. Is he corrupting them?",win:"The wrestling master makes them stronger… So being followed isn’t the crime."},
   {ev:"court",t:"He’s guilty. I don’t need to hear the speeches.",alt:["The speeches will be short. You can sit through them.","Are you in a hurry to get home?"],weak:"ignorance",you:"What exactly did he teach? Have you ever heard him yourself?",win:"No. Only what the comedians say on stage. I should listen before I vote."},
   {ev:"tholos",t:"Most of the city wants him punished. That makes it right.",alt:["It isn’t most of the city. I counted.","How many is ‘most’? A hundred? A thousand?"],weak:"dilemma",you:"Is it right because most people want it? Most people voted to execute the generals after Arginusae, and were soon sorry.",win:"Arginusae. Yes. We were ashamed of that. A vote doesn’t make a thing just."},
   {ev:"simon",t:"A wise man gives answers. He only asks questions, so he’s no wise man.",alt:["He does have answers. He just keeps them to himself.","Can you name one wise man who is alive today?"],weak:"counter",you:"A midwife only helps. The child is not hers. Does that mean she knows nothing?",win:"Ha! So he helps other people’s ideas get born. I hadn’t seen it like that."},
   {ev:"books",t:"He teaches that the sun is a stone. Everybody knows that.",alt:["Perhaps the sun is a stone. Have you thought of that?","Would it be so terrible if the sun were a stone?"],weak:"ignorance",you:"Who told you? That’s in Anaxagoras’ book. You can buy it in this market for a drachma.",win:"Anaxagoras? Then I’ve been angry at the wrong man."},
   {ev:"gods",t:"The gods are offended by him. In Athena’s own city!",alt:["Do you go to the temple often yourself?","The gods love an honest man, and he is honest."],weak:"ignorance",you:"Which god told you? Apollo’s oracle said no one was wiser than he is.",win:"Nobody told me. I just assumed."},
   {ev:"poikile",t:"Whoever makes people angry is a danger to the city.",alt:["Has he ever made you angry?","He doesn’t mean to make anyone angry."],weak:"counter",you:"Whoever first cried that the Persians were landing frightened the whole city. Was he a danger to it?",win:"Fair. A warning is not an attack."},
   {ev:"notice",t:"Meletus is a poet. He must know what is good for the young.",alt:["Meletus is a bad poet. Everyone says so.","Have you ever read one of his poems?"],weak:"ignorance",you:"Does writing verses teach you how to raise a child? What does Meletus actually know about it?",win:"I never asked what he knows. Only how loudly he said it."},
   {t:"Critias was his friend. Critias and his tyrants killed my brother. That is what this talk leads to.",alt:["Did you see it yourself?","Critias was never really his friend."],weak:"counter",you:"I’m sorry about your brother. But others listened to Socrates too, and stayed true to the city. If his talk makes tyrants, why not them?",win:"…I still don’t like him. But I can’t kill him for what Critias did."}],
  foe:{name:"Meletus, by the notice board:",k:.12,say:["He makes the weaker argument the stronger! Ask any father here!","He believes in new gods of his own. Is that what you want your sons to learn?","Remember who his friends were. Remember Critias!","He never denied it. Did you notice? He never denied it!"]},
  fin:{at:[-22.4,-19.9,1.15],good:[{cam:[-19.2,1.25,-18.1],look:[-22.5,.72,-20.0],to:[-20.2,1.2,-18.7],lookTo:[-22.5,.72,-19.95],d:7,s:"win",t:"“You didn’t tell them what to think. You asked them to. That is all I ever wanted.”"},{cam:[6,3,14],look:[-20,4.5,-20],to:[14,9,30],lookTo:[-14,5,-20],d:6,t:"He walks home across the square, barefoot, and stops to ask a baker what a good loaf is."}],
   bad:[{cam:[-19.2,1.25,-18.1],look:[-22.5,.72,-20.0],to:[-20.2,1.2,-18.7],lookTo:[-22.5,.72,-19.95],d:7,s:"lose",t:"He is not angry. “Now it is time to go: I to die, and you to live. Which of us goes to the better thing, nobody knows.”"},{cam:[14,9,30],look:[-14,5,-20],to:[6,3,14],lookTo:[-20,4.5,-20],d:6,t:"The square empties slowly. By the porch, two people you talked to are still arguing."}]},
  ally:"I’m with the old man already. Go and talk to the others.",
  call:"The day of the trial has come. Five hundred and one jurors file past the urns, a pebble in each hand.",count:"The pebbles are poured out and counted…",
  early:"Call the jury now?",callBtn:"Call the jury",
  verdicts:[
   {min:0.5,flag:"acquitted",good:1,insight:3,title:"Acquitted",text:"{a} to {b}. Socrates walks free, in your Athens. He finds you in the crowd: “You didn’t tell them what to think. You asked them to. That is all I ever wanted.”"},
   {min:0.44,flag:"narrow",good:0,insight:2,title:"Guilty, by a handful of pebbles",text:"{a} to {b}. So close. A few more pebbles, and he would have walked free. The ones you spoke to are still arguing as they leave."},
   {min:0,flag:"condemned",good:0,insight:1,title:"Guilty",text:"{a} to {b}. The square was against him before you arrived, and there was not enough time. But a few of them walked away less sure than they came."}],
  afterT:"The jurors are in this square",after:"Five hundred and one citizens will judge Socrates, and they will be drawn from people like these. He will not beg them. But you can talk to them, before the water-clock runs out. The women have no vote, but they have husbands and sons who do.",
  wait:"The jurors are taking their places, but the King’s porch comes first. Find Socrates.",
  court:{who:"socrates",no:["woman"],x:-14,z:-19,a:.95},shot:[[-4.6,2.9,-12.4],[-14,-.1,-19.2],[-6.2,2.7,-13.7]],
  closing:{open:"Meletus reads the charge: “Socrates does wrong. He corrupts the young, and does not believe in the gods the city believes in.” Socrates asks him who makes the young better. “The laws,” says Meletus. “Which man, I mean?” “The jurors.” “All of them?” “All.” “So I alone ruin them?” He does not beg. Then the herald calls out: “Will anyone else speak, while there is water in the clock?”",q:"You step forward. Think of those who are still against him. What are most of them leaning on?",
   say:{counter:"You say he ruins the young. Critias listened to him and became a tyrant. Plato listened too. Did Socrates make them both?",ignorance:"Which of us has heard him teach, with our own ears? If we don’t know, let us not vote as if we did.",dilemma:"Is he guilty because so many say so? Or do so many say so because someone told them he is guilty?"}},
  history:"In the real Athens of 399 BC, about 280 of the 501 jurors voted to convict. Socrates said he was surprised it was so close."},
 life:{"game":"dice","coin":"obols","voiceName":"The Socratic question","local":"a chiton like theirs","goods":[["a loaf of barley bread",1,""],["a cup of watered wine",1,"d"],["a handful of figs",1,""],["a plain Athenian chiton",4,"w"],["a little jar of olive oil",2,""],["a clay cup",2,""],["a hooded cloak",5,"c"]],"voice":{"hit":"Is it worse to suffer a wrong, or to do one? You just answered.","steal":"If you would be ashamed for the whole agora to see it, what does that tell you it is?","bribe":"A juror you bought has not been persuaded. So what exactly have you won?","give":"A gift asks for nothing back. Did yours?","push":"Was that an argument? It felt like the opposite of one.","sorry":"To know you were wrong, and say so. That is where it starts."}},
 citizens:{models:["cit_man","cit_woman","cit_elder","cit_woman"],n:12,hues:[0,35,-28,150],
  spots:[[-4,8],[8,-7],[-5,-8],[14,6],[-9,6],[16,-14],[3,-14],[-14,-6],[26,-10],[-10,18],[22,10],[-18,-2]],
  greet:["Chaire, stranger!","Good day.","You’re the one talking to Socrates!","Mind your step.","New in Athens?","Looking for the old man? Follow the torches."],
  gossip:[["They say Socrates asked a general what courage is. The general still hasn’t answered.",1],["Meletus wants him dead. For asking questions!",1],["My son came home saying he knows nothing. Thank you, Socrates.",-1],
   ["The oracle said no one is wiser than him. No one!",1],["If the gods quarrel among themselves, who decides what’s holy?",0],["He never takes a fee. Suspicious, if you ask me.",-1],
   ["Five hundred jurors for one old man. I might be one of them.",0],["A gadfly, he calls himself. Stinging a lazy horse awake.",1],["Euthyphro is prosecuting his own father. Imagine!",0],
   ["He makes the worse argument look the better. That’s what they say.",-1],["He only asks. It’s our own answers that embarrass us.",1],["Since the war, people want someone to blame.",0],
   ["He doesn’t believe in the city’s gods. He has some voice of his own.",-1],["Figs are two obols. Wisdom is free, apparently.",0]]},
 cards:CARDS,leaf:0x5f9a45,who:WHO,npcof:NPCOF,nodes:NODES,goals:GOALS,looks:LOOKS,custom:CUSTOM,
 names:{woman:"The water-carrier",guard:"The guard",socrates:"Socrates"},
 npcs:[{id:"socrates",who:"S",x:-22.9,z:-20,rot:1.5},{id:"euthyphro",who:"E",x:-10,z:-26,hidden:true},{id:"guard",who:"A",x:-24,z:24,rot:1.5},{id:"woman",who:"W",x:-10.2,z:-9.4,rot:.74}],
 build(H){with(H){
// ==== THE AGORA OF ATHENS, c. 400 BC, set out from the excavators' plan PD 873-2010 (American School, agathe.gr) ====
// Everything is ONE scale: 1 m = 0.8 game units, the same scale as the people. Positions are given in the pixels of that
// drawing (2.85 px = 1 m) and converted by U(): NORTH IS -z, east is +x (with +z north the whole city comes out as a mirror image). The Royal Stoa and Socrates are near the origin.
// Facades come from the measured restorations (see blender/agora.py and ref/SOURCES.md).
const KU=0.8/2.85,U=(px,py)=>[(px-628)*KU,(py-375)*KU];
const BLK=[];const blk=(x0,x1,z0,z1)=>BLK.push([x0,x1,z0,z1]);const free=(x,z,r)=>!BLK.some(b=>x>b[0]-r&&x<b[1]+r&&z>b[2]-r&&z<b[3]+r);
const segD=(x,z,ax,az,bx,bz)=>{const dx=bx-ax,dz=bz-az,t=Math.max(0,Math.min(1,((x-ax)*dx+(z-az)*dz)/(dx*dx+dz*dz)));return Math.hypot(x-ax-t*dx,z-az-t*dz)};
const inPoly=(P,x,z)=>{let c=false;for(let i=0,j=P.length-1;i<P.length;j=i++){const a=P[i],b=P[j];if((a[1]>z)!==(b[1]>z)&&x<(b[0]-a[0])*(z-a[1])/(b[1]-a[1])+a[0])c=!c}return c};
const polyD=(P,x,z)=>{let d=1e9;for(let i=0;i<P.length;i++){const a=P[i],b=P[(i+1)%P.length];d=Math.min(d,segD(x,z,a[0],a[1],b[0],b[1]))}return d};
const quiet=o=>{o.raycast=()=>{};return o};
const flat=(P,m,y)=>{const s=new THREE.Shape(P.map(p=>new THREE.Vector2(p[0],-p[1])));const g=new THREE.ShapeGeometry(s);g.rotateX(-Math.PI/2);const q=g.attributes.position,uv=g.attributes.uv;for(let i=0;i<q.count;i++)uv.setXY(i,q.getX(i)/200+.5,q.getZ(i)/200+.5);const o=new THREE.Mesh(g,m);o.position.y=y;o.receiveShadow=true;scene.add(o);return o};
// a road or channel as one ribbon with mitred bends
const ribbon=(pts,w,m,y)=>{const n=pts.length,V=[],I=[],T=[];let run=0;for(let i=0;i<n;i++){const a=pts[Math.max(0,i-1)],b=pts[Math.min(n-1,i+1)],c=pts[i];let dx=b[0]-a[0],dz=b[1]-a[1];const L=Math.hypot(dx,dz);dx/=L;dz/=L;if(i)run+=Math.hypot(c[0]-pts[i-1][0],c[1]-pts[i-1][1]);
  V.push(c[0]+dz*w/2,0,c[1]-dx*w/2,c[0]-dz*w/2,0,c[1]+dx*w/2);T.push(0,run/w,1,run/w);if(i<n-1)I.push(i*2,i*2+2,i*2+1,i*2+1,i*2+2,i*2+3)}
  const g=new THREE.BufferGeometry();g.setAttribute("position",new THREE.Float32BufferAttribute(V,3));g.setAttribute("uv",new THREE.Float32BufferAttribute(T,2));g.setIndex(I);g.computeVertexNormals();if(g.attributes.normal.getY(0)<0){for(let i=0;i<I.length;i+=3){const t=I[i];I[i]=I[i+1];I[i+1]=t}g.setIndex(I);g.computeVertexNormals()}
  const o=quiet(new THREE.Mesh(g,m));o.position.y=y;o.receiveShadow=true;scene.add(o);return o};
const inst=(geo,m,n,f)=>{const dum=new THREE.Object3D(),im=quiet(new THREE.InstancedMesh(geo,m,n));for(let i=0;i<n;i++){dum.scale.set(1,1,1);dum.rotation.set(0,0,0);f(i,dum);dum.updateMatrix();im.setMatrixAt(i,dum.matrix)}im.receiveShadow=true;im.frustumCulled=false;scene.add(im);return im};
const along=(pts,step,f)=>{let k=0;for(let i=0;i<pts.length-1;i++){const [ax,az]=pts[i],[bx,bz]=pts[i+1],L=Math.hypot(bx-ax,bz-az),n=Math.max(1,Math.round(L/step));for(let j=0;j<n;j++){const t=(j+.5)/n;f(ax+(bx-ax)*t,az+(bz-az)*t,Math.atan2(bx-ax,bz-az),k++,L/n)}}};
const wallC=(ax,az,bx,bz,r)=>{const L=Math.hypot(bx-ax,bz-az),n=Math.max(1,Math.ceil(L/(r*1.6)));for(let i=0;i<=n;i++)colliders.circ.push([ax+(bx-ax)*i/n,az+(bz-az)*i/n,r])};
// a modelled building at its place on the plan: th = direction its front faces; w,d in metres; h = height of its floor; cols = front columns
const S=0.8;const put=(glb,px,py,th,o)=>{const [x,z]=U(px,py),y=o.y||0;placeGLB("m/"+glb+".glb",x,y,z,th,S);const c=Math.cos(th),s=Math.sin(th),L=(a,b)=>[x+a*S*c+b*S*s,z-a*S*s+b*S*c],w=o.w/2,d=o.d/2;
  const f0=o.wallFront==null?0:o.wallFront;const A=L(-w+.4,-d+.4),B2=L(w-.4,-d+.4),C2=L(w-.4,d-f0),D2=L(-w+.4,d-f0);wallC(A[0],A[1],B2[0],B2[1],.45);wallC(B2[0],B2[1],C2[0],C2[1],.45);wallC(A[0],A[1],D2[0],D2[1],.45);
  for(const q of o.cols||[]){const p=L(q[0],q[1]);colliders.circ.push([p[0],p[1],o.cr||.26])}for(const q of o.walls||[]){const a=L(q[0],q[1]),b=L(q[2],q[3]);wallC(a[0],a[1],b[0],b[1],.4)}
  if(o.h){const R=Math.hypot(w,d)*S+1;floors.push({minx:x-R,maxx:x+R,minz:z-R,maxz:z+R,h:o.h*S,fn:(X,Z)=>{const dx=X-x,dz=Z-z,a=Math.abs(dx*c-dz*s)/S,b=Math.abs(dx*s+dz*c)/S,e=Math.min(w+.6-a,d+.6-b);return e<=0?0:y+o.h*S*Math.min(1,e/.8)}})}
  const R=[[-w,-d],[w,-d],[w,d],[-w,d]].map(q=>L(q[0],q[1])),xs=R.map(q=>q[0]),zs=R.map(q=>q[1]);blk(Math.min(...xs),Math.max(...xs),Math.min(...zs),Math.max(...zs));return L};
const row=(a,b,n,y)=>Array.from({length:n},(_,i)=>[a+(b-a)*i/(n-1),y]);
const fence=(P,h,t,m)=>{along(P,4.5,(x,z,a,k,l)=>{const o=mesh(new THREE.BoxGeometry(t,h,l+.05),m,x,h/2,z);o.rotation.y=a;const c=mesh(new THREE.BoxGeometry(t+.18,.14,l+.05),M.marble,x,h+.05,z);c.rotation.y=a});for(let i=0;i<P.length-1;i++)wallC(P[i][0],P[i][1],P[i+1][0],P[i+1][1],.4)};
const PP=L=>L.map(p=>U(p[0],p[1]));

// ---- ground -------------------------------------------------------------------------------------------------------
const OPEN=PP([[440,322],[452,262],[600,212],[740,168],[752,262],[770,345],[1035,965],[1050,1022],[905,1008],[660,955],[443,948],[480,790],[395,775],[366,640],[425,470]]);   // the open square and its public buildings
const WAY=PP([[-60,-60],[170,85],[400,205],[560,290],[720,400],[830,590],[930,775],[1040,1010],[1100,1130],[1160,1290]]);
const ROADS=[[WAY,9.5],[PP([[572,300],[545,430],[515,620],[500,738]]),7],[PP([[500,738],[440,850],[443,948],[380,1000],[300,1040],[180,1130],[60,1290]]),6],[PP([[500,738],[380,825],[262,935],[130,1030],[40,1150]]),5],
  [PP([[443,948],[560,940],[660,958],[907,1010],[1051,1026],[1250,1060]]),5.5],[PP([[735,215],[770,150],[810,90],[860,-40]]),6],[PP([[740,250],[860,250],[1130,300],[1330,330]]),4],[PP([[950,772],[1080,780],[1330,800]]),4],[PP([[1078,775],[1085,560],[1095,440],[1130,300],[1140,90],[1160,-40]]),3.6],
  [PP([[590,215],[575,130],[540,-40]]),3.6],[PP([[380,195],[430,120],[500,-40]]),3.6],[PP([[1110,1130],[1330,1160]]),3.4],[PP([[380,1000],[520,1055],[560,1130],[560,1290]]),3.6],[PP([[907,1010],[880,1120],[900,1290]]),3.4],[PP([[690,962],[720,1110],[700,1290]]),3.2]];
const KOL=PP([[440,322],[458,400],[432,480],[388,545],[366,600],[372,690],[345,742],[250,800],[40,862],[-30,700],[-10,450],[60,365],[200,296],[290,262],[385,280]]);   // Kolonos Agoraios, traced from the scarp on the plan
// PC: Attic ground in summer: thin dry grass on ochre earth, bare pale rock where it is steep
const atticGround=(geo,cell)=>{const P=geo.attributes.position,N=geo.attributes.normal,C=new Float32Array(P.count*3);for(let k=0;k<P.count;k++){const x=P.getX(k),z=P.getZ(k),g=Math.max(0,Math.min(1,.5+.9*fbm(x*.045,z*.045,11)+.5*fbm(x*.21,z*.21,5))),st=Math.max(0,Math.min(1,(1-N.getY(k)-.09)*7));const a=[.60+(.43-.60)*g,.52+(.44-.52)*g,.38+(.25-.38)*g],b=[.74,.69,.58];for(let j=0;j<3;j++)C[k*3+j]=a[j]+(b[j]-a[j])*st}
 geo.setAttribute("color",new THREE.Float32BufferAttribute(C,3));const m=mat(0xffffff,1,{vertexColors:true});photo(m,"gravel",{rep:cell,tint:0xffffff});return m};
const TRK=PP([[645,374],[718,369],[767,855],[696,861]]);
const KH=6.6,kolH=(x,z)=>{if(!inPoly(KOL,x,z))return 0;const t=Math.min(1,polyD(KOL,x,z)/11);return KH*t*t*(3-2*t)};
{const gg=new THREE.PlaneGeometry(860,860,150,150);gg.rotateX(-Math.PI/2);const GP=gg.attributes.position;
 for(let k=0;k<GP.count;k++){const x=GP.getX(k),z=GP.getZ(k);const dx=Math.max(0,-195-x,x-190),dz=Math.max(0,-135-z,z-258),d=Math.hypot(dx,dz);
   if(d===0)GP.setY(k,-0.6);else{const t=Math.min(1,d/70);const n=0.55+0.9*fbm(x*0.014,z*0.014,4);const ac=Math.min(1,Math.hypot((x-150)/110,(z-330)/80));GP.setY(k,t*t*(3-2*t)*n*26*ac+fbm(x*0.05,z*0.05,7)*0.8*t-0.6*(1-t))}}
 gg.computeVertexNormals();const g=quiet(new THREE.Mesh(gg,PRO?atticGround(gg,300):M.grass));g.receiveShadow=true;scene.add(g);
 const e=quiet(new THREE.Mesh(new THREE.PlaneGeometry(392,400),mat(0xffffff,1)));photo(e.material,"earth",{rep:60,tint:0x9c8762});const ec=PRO?0xa08c6c:0x9a8a6c;e.material.color.setHex(ec);{let q=0;const iv=setInterval(()=>{e.material.color.setHex(ec);if(++q>60)clearInterval(iv)},500)};e.rotation.x=-Math.PI/2;e.position.set(-2.5,-0.05,61);e.receiveShadow=true;scene.add(e);
 photo(M.plaza,"gravel",{rep:44,tint:0xdde4f2,ns:0.6});M.plaza.color.setHex(0xdde4f2);flat(OPEN,M.plaza,0.0);
 ROADS.forEach(([p,w],i)=>ribbon(p,w,M.path,0.03+i*0.002));M.path.color.setHex(0x80705a);setTimeout(()=>M.path.color.setHex(0x80705a),4000);
 // the hill as real relief, which can be walked: grass on top, bare rock where the scarp was cut back above the square
 let x0=1e9,x1=-1e9,z0=1e9,z1=-1e9;KOL.forEach(p=>{x0=Math.min(x0,p[0]);x1=Math.max(x1,p[0]);z0=Math.min(z0,p[1]);z1=Math.max(z1,p[1])});const W=x1-x0,D=z1-z0,h=new THREE.PlaneGeometry(W,D,72,72);h.rotateX(-Math.PI/2);h.translate((x0+x1)/2,0,(z0+z1)/2);const P=h.attributes.position;
 for(let k=0;k<P.count;k++){const x=P.getX(k),z=P.getZ(k),y=kolH(x,z);P.setY(k,y>0?y+fbm(x*.2,z*.2,3)*.25*Math.min(1,y/2)-.03:-.4)}h.computeVertexNormals();const hm=quiet(new THREE.Mesh(h,PRO?atticGround(h,40):M.grass));hm.receiveShadow=true;hm.castShadow=true;scene.add(hm);floors.push({minx:x0,maxx:x1,minz:z0,maxz:z1,h:KH,fn:kolH});
 const rk=mat(0xc9bb9c,0.95);photo(rk,"rock",{k:1,tint:0xe0d3ba});inst(new THREE.DodecahedronGeometry(1,0),rk,150,(i,o)=>{const j=i%6,a=KOL[j],b=KOL[j+1],t=Math.random(),q=rnd(1,5),x=a[0]+(b[0]-a[0])*t-q,z=a[1]+(b[1]-a[1])*t+rnd(-1,1);o.position.set(x,kolH(x,z)-.1,z);o.rotation.set(rnd(0,3),rnd(0,3),rnd(0,3));const s=rnd(.4,1.3);o.scale.set(s,s*.7,s)}).castShadow=true}

// ---- water: the Eridanos in its stone channel in front of the Painted Stoa, the Great Drain down the west side -----
{const stoneM=mat(0xa3967c,0.95),darkM=mat(0x6b6458,1);const ER=PP([[-78,-108],[80,-8],[185,59],[300,120],[400,172],[470,207],[530,238],[585,253],[640,250],[735,229],[860,196],[1000,150],[1138,108],[1330,44]]),DR=PP([[566,256],[573,316],[545,480],[508,724]]),DB=PP([[508,724],[600,817],[895,788],[968,930]]),DS=PP([[508,724],[420,770],[340,850],[262,930]]);
 ROADS.push([ER,4.4]);ribbon(ER,2.6,M.water,0.05);for(const s of[-1.55,1.55])along(ER,1.3,(x,z,a,k,l)=>{const o=mesh(new THREE.BoxGeometry(.5,.34,l*.96),stoneM,x+Math.cos(a)*s,.14,z-Math.sin(a)*s);o.rotation.y=a});
 // stone bridges wherever a road meets the river: two abutments, a slightly arched deck, a low parapet
 for(const [px,py,w] of [[587,253,4.4],[668,243,4.4],[735,229,6.4],[418,181,5],[800,212,5.4],[1138,108,4.6]]){const [x,z]=U(px,py);let b=9e9,a=0;for(let i=0;i<ER.length-1;i++){const d=segD(x,z,ER[i][0],ER[i][1],ER[i+1][0],ER[i+1][1]);if(d<b){b=d;a=Math.atan2(ER[i+1][0]-ER[i][0],ER[i+1][1]-ER[i][1])}}
  const g=new THREE.Group();g.position.set(x,0,z);g.rotation.y=a;scene.add(g);for(let k=-4;k<=4;k++){const y=.42-k*k*.016,o=new THREE.Mesh(new THREE.BoxGeometry(.56,.2,w),stoneM);o.position.set(k*.55,y-.1,0);o.rotation.z=-k*.055*-1;o.rotation.z=-k*.058;o.castShadow=o.receiveShadow=true;g.add(o)}
  const c=Math.cos(a),n=Math.sin(a);floors.push({minx:x-4.4,maxx:x+4.4,minz:z-4.4,maxz:z+4.4,h:.43,fn:(X,Z)=>{const u=(X-x)*c-(Z-z)*n,v=(X-x)*n+(Z-z)*c;return Math.abs(v)>w/2+.1||Math.abs(u)>2.6?0:Math.max(0,.43-u*u*.053)}})}
 for(const D of [DR,DB,DS]){ribbon(D,1.0,darkM,.055);const L=[];along(D,1.1,(x,z,a,k,l)=>L.push([x,z,a,k,l]));
  inst(new THREE.BoxGeometry(.32,.2,1.04),stoneM,L.length*2,(i,o)=>{const q=L[i>>1],s=i%2?.66:-.66;o.position.set(q[0]+Math.cos(q[2])*s,.09,q[1]-Math.sin(q[2])*s);o.rotation.y=q[2]+rnd(-.03,.03);o.scale.y=rnd(.8,1.2)});
  const cov=L.filter(q=>(q[3]*7)%11<7);inst(new THREE.BoxGeometry(1.6,.13,1),stoneM,cov.length,(i,o)=>{const q=cov[i];o.position.set(q[0],.14,q[1]);o.rotation.y=q[2]+rnd(-.05,.05)})}}

// ---- the west side, north to south ---------------------------------------------------------------------------------
const TW=1.3926;                                                                                                  // 100.2 deg: the front line of the west side faces a little south of east
put("stoa_basileios",526,302,1.2146,{w:17.86,d:7.57,h:.45,cols:[-6.72,-4.8,-2.88,-.96,.96,2.88,4.8,6.72].map(x=>[x,3.4]),cr:.2});   // Royal Stoa (PD 1990)
put("stoa_zeus",495.5,396,TW,{w:44.3,d:17.5,h:.68,wallFront:1.7,cr:.3,cols:[].concat([12.03,13.85,15.9,17.9,19.95,21.75,-12.03,-13.85,-15.9,-17.9,-19.95,-21.75].map(x=>[x,8.3]),[-12.03,-9.04,-6.02,-3.01,0,3.01,6.02,9.04,12.03].map(x=>[x,2.3]),[[12.03,6.3],[12.03,4.3],[-12.03,6.3],[-12.03,4.3]])});   // Stoa of Zeus (PD 24)
{// Zeus Eleutherios on his round base, and the altar beside the drain
 const [x,z]=U(517,400);for(let k=0;k<3;k++)mesh(new THREE.CylinderGeometry(2-k*.35,2-k*.35,.2,40),M.marble,x,.1+k*.2,z);mesh(new THREE.CylinderGeometry(.62,.68,1.25,28),M.marble,x,1.2,z);mesh(new THREE.CylinderGeometry(.8,.8,.12,28),M.marble,x,1.85,z);colliders.circ.push([x,z,1.7]);
 if(PRO)statSet("cit_elder","thrust",.16,"bronze",2.5,[[x,1.9,z,TW]]);const br=mat(0x8a6434,0.38,{metalness:0.75});const lim=(a,b,r0,r1)=>{if(PRO)return;const d=new THREE.Vector3().subVectors(b,a),o=mesh(new THREE.CylinderGeometry(r1,r0,d.length(),10),br,0,0,0);o.position.copy(a).addScaledVector(d,.5);o.quaternion.setFromUnitVectors(new THREE.Vector3(0,1,0),d.normalize())};const V=(a,b,c)=>new THREE.Vector3(x+Math.sin(TW)*c+Math.cos(TW)*a,1.9+b,z+Math.cos(TW)*c-Math.sin(TW)*a);
 lim(V(.32,0,.3),V(.16,.62,.12),.09,.13);lim(V(.16,.62,.12),V(.09,1.15,0),.13,.17);lim(V(-.34,0,-.3),V(-.2,.6,-.1),.09,.13);lim(V(-.2,.6,-.1),V(-.09,1.15,0),.13,.17);lim(V(0,1.1,0),V(0,1.75,.02),.2,.29);lim(V(0,1.75,.02),V(0,1.98,.03),.1,.1);lim(V(.2,1.78,0),V(.7,1.86,.1),.1,.075);lim(V(.7,1.86,.1),V(1.2,1.84,.25),.075,.05);lim(V(-.2,1.78,0),V(-.68,1.8,-.12),.1,.075);lim(V(-.68,1.8,-.12),V(-1.05,2.05,-.1),.075,.05);if(!PRO)mesh(new THREE.SphereGeometry(.17,16,12),br,0,0,0).position.copy(V(0,2.12,.04));lim(V(-1.0,2.0,-.45),V(-1.1,2.12,.3),.05,.05);
 const [ax,az]=U(543,409);placeGLB("m/altar.glb",ax,0,az,TW,[1.2,.85,1]);wallC(ax,az-1.6,ax,az+1.6,1.0);blk(ax-3,ax+3,az-4,az+4)}
{// the stone benches ("seats") cut into the foot of the hill: four rows, the oldest meeting place of the square
 const a=U(441,460),b=U(424,570),st=ashlar(0xe0d4bc,{rows:1,cols:6}),an=Math.atan2(b[0]-a[0],b[1]-a[1]),L=Math.hypot(b[0]-a[0],b[1]-a[1]);for(let k=0;k<4;k++){const o=mesh(new THREE.BoxGeometry(1.0,.42*(k+1),L),st,(a[0]+b[0])/2-k*1.0,.21*(k+1),(a[1]+b[1])/2);o.rotation.y=an}wallC(a[0]-1.6,a[1],b[0]-1.6,b[1],1.4)}
put("old_bouleuterion",461,611,TW-Math.PI/2,{w:23.07,d:22.74,h:.22,cols:[-5.02,-2.51,0,2.51,5.02].map(x=>[x,10.9]),cr:.32,walls:[[-11,10.9,-7.2,10.9],[7.2,10.9,11,10.9],[-7,10.9,-3.3,10.9],[3.3,10.9,7,10.9],[-11,5.6,11,5.6]]});   // Old Bouleuterion, by now the Metroon; it faces SOUTH (PD 2679)
put("new_bouleuterion",401,609,TW-Math.PI/2,{w:16.5,d:27,h:.3,cols:[-6.6,-3.96,-1.32,1.32,3.96,6.6].map(x=>[x,13]),cr:.27,walls:[[-8,8.6,8,8.6]]});
{const [x,z]=U(428,697);placeGLB("m/tholos.glb",x,0,z,-.179,S);colliders.circ.push([x,z,7.7]);blk(x-8,x+8,z-8,z+8);                       // the Tholos, plain and round, with no porch (PD 77)
 const wm=ashlar(0xd9cbb0,{rows:3,cols:5});fence(PP([[430,657],[463,660],[491,667],[495,700]]),2.2,.5,wm);fence(PP([[494,714],[432,752],[409,722]]),2.2,.5,wm);
 const [kx,kz]=U(466,672);bldg({x:kx-1.5,z:kz+1.2,rot:-.18,w:4,d:3.6,floors:1,style:"greek",col:0xe0d2b6})}                              // its kitchen
{const wm=ashlar(0xd3c4a6,{rows:4,cols:5});fence(PP([[349,744],[391,781],[337,837],[308,795],[349,744]]),3,.6,wm);const [x,z]=U(349,790);blk(x-13,x+13,z-13,z+13);   // the Strategeion (?), with its court
 fence(PP([[364,836],[419,775],[503,738],[495,800],[454,862],[396,842]]),1.6,.5,wm)}
{const [x,z]=U(472,790);HSF.L.push({x,z,r:Math.PI/2+.3,w:6.62,d:5.83});placeGLB(PRO?"m/gh_0.glb":"m/ghouse_a.glb",x,0,z,Math.PI/2+.3,.9);wallC(x-1.8,z-2.6,x-1.8,z+2.6,2)}                              // the house of Simon the shoemaker, by the boundary stone
for(const [px,py] of [[508,741],[502,800]]){const [x,z]=U(px,py);const o=mesh(new THREE.BoxGeometry(.36,1.0,.26),M.marble,x,.5,z);o.rotation.y=.2;colliders.circ.push([x,z,.3])}   // horoi: "I am the boundary of the Agora"

// ---- Kolonos Agoraios: the Hephaisteion in its walled precinct ------------------------------------------------------
{const [x,z]=U(303,470);const y=kolH(x,z)-.05;placeGLB("m/hephaisteion.glb",x,y,z,-.2425,S);const c=Math.cos(-.2425),s=Math.sin(-.2425),Q=[[-14,-6],[14,-6],[14,6],[-14,6]].map(q=>[x+q[0]*S*c+q[1]*S*s,z-q[0]*S*s+q[1]*S*c]);for(let i=0;i<4;i++){const a=Q[i],b=Q[(i+1)%4];wallC(a[0],a[1],b[0],b[1],1)}blk(x-18,x+18,z-14,z+14);
 const wm=ashlar(0xd9cbb0,{rows:2,cols:5});const PR=PP([[243,497],[203,480],[292,388],[400,455],[383,537],[285,517],[252,502]]);along(PR,4,(X,Z,a,k,l)=>{const gt=U(391,496);if(Math.hypot(X-gt[0],Z-gt[1])<3.4)return;const h=kolH(X,Z),o=mesh(new THREE.BoxGeometry(.5,2.4,l+.1),wm,X,h+.3,Z);o.rotation.y=a});{const gate=U(391,496);for(let i=0;i<PR.length-1;i++){const [ax,az]=PR[i],[bx,bz]=PR[i+1],L=Math.hypot(bx-ax,bz-az),n=Math.ceil(L/.8);for(let k=0;k<=n;k++){const X=ax+(bx-ax)*k/n,Z=az+(bz-az)*k/n;if(Math.hypot(X-gate[0],Z-gate[1])>2.6)colliders.circ.push([X,Z,.45])}}}
 [[262,425],[285,412],[335,425],[362,445],[250,500],[290,505],[330,512],[362,520],[228,470]].forEach(p=>{const q=U(p[0],p[1]);cypress(q[0],q[1],rnd(5,6.5))})}

// ---- the north side ---------------------------------------------------------------------------------------------------
{const L=put("stoa_poikile",671,210,.2636,{w:45.8,d:12,h:.6,cols:row(-22.4,22.4,23,5.5),cr:.24});                                         // the Painted Stoa, on the plan's footprint, facing south across the river
 const c=PRO?paintStoa():document.createElement("canvas");if(!PRO){c.width=2048;c.height=256;const g=c.getContext("2d");const P=["#c98a5a","#8fa3b8","#b89a5a","#7f9a72"];for(let q=0;q<4;q++){const x0=q*512;g.fillStyle=P[q];g.fillRect(x0,0,512,256);g.fillStyle="rgba(255,240,210,.35)";g.fillRect(x0,170,512,86);
  for(let i=0;i<22;i++){const x=x0+20+i*22+Math.sin(i*5+q)*6,y=150+Math.sin(i*3+q)*22,l=i%2?1:-1;g.fillStyle=["#7a2f22","#2f4f7a","#e9d9b0","#3c3a32"][(i+q)%4];g.beginPath();g.arc(x,y-34,8,0,6.3);g.fill();g.beginPath();g.ellipse(x,y,9,26,l*.18,0,6.3);g.fill();g.fillStyle="#c9a24a";g.beginPath();g.arc(x+l*9,y-4,11,0,6.3);g.fill();g.strokeStyle="#4a3420";g.lineWidth=2.5;g.beginPath();g.moveTo(x-l*4,y+10);g.lineTo(x+l*22,y-58);g.stroke()}g.strokeStyle="#5a3a22";g.lineWidth=12;g.strokeRect(x0+6,6,500,244)}}
 const t=new THREE.CanvasTexture(c);t.encoding=THREE.sRGBEncoding;const p=L(0,-5.2),m=mesh(new THREE.PlaneGeometry(33,2.7),mat(0xffffff,0.9,{map:t}),p[0],2.3,p[1],false,true);m.rotation.y=.2636}                      // Marathon, Oinoe, Troy, the Amazons
{const [x,z]=U(571,228);mesh(rbox(2,1,3.6,.08),M.marble,x,.5,z);colliders.circ.push([x,z,1.6])}                                          // the altar of Aphrodite by the river

// ---- in the open square ------------------------------------------------------------------------------------------------
{// Altar of the Twelve Gods: a fenced enclosure about 9.8 m square, the zero point of all roads in Attica; the Eschara beside it
 const [x,z]=U(641,383),a=.17,c=Math.cos(a),s=Math.sin(a),h=3.9,L=(p,q)=>[x+p*c+q*s,z-p*s+q*c],m=ashlar(0xe6dcc6,{rows:1,cols:3});
 for(const [p,q,r,t] of [[-h,-h,h,-h],[-h,h,h,h],[-h,-h,-h,-.9],[-h,.9,-h,h],[h,-h,h,-.9],[h,.9,h,h]]){const A=L(p,q),B2=L(r,t);fence([A,B2],.95,.26,m)}
 const o=mesh(rbox(2.2,1.1,3,.08),M.marble,x,.55,z);o.rotation.y=a;colliders.circ.push([x,z,1.7]);blk(x-5,x+5,z-5,z+5);fire(x,z,1.1);
 const [ex,ez]=U(631,413);fence([[ex-1.6,ez-1.6],[ex+1.6,ez-1.6],[ex+1.6,ez+1.6],[ex-1.6,ez+1.6],[ex-1.6,ez-1.6]],.55,.24,m);mesh(new THREE.BoxGeometry(1.4,.5,1.4),M.marble,ex,.25,ez);blk(ex-3,ex+3,ez-3,ez+3)}
{const [x,z]=U(586,337);mesh(new THREE.CylinderGeometry(.75,.85,.85,24,1,true),M.marble,x,.42,z).material.side=2;mesh(new THREE.CylinderGeometry(.62,.62,.04,24),M.water,x,.62,z);mesh(new THREE.TorusGeometry(.72,.12,8,28),M.marble,x,.86,z).rotation.x=Math.PI/2;
 for(const s2 of[-.8,.8])mesh(new THREE.CylinderGeometry(.06,.07,2,8),M.wood,x+s2,1,z);mesh(new THREE.CylinderGeometry(.05,.05,1.9,8),M.wood,x,1.95,z).rotation.z=Math.PI/2;colliders.circ.push([x,z,.95]);blk(x-1.5,x+1.5,z-1.5,z+1.5)}   // the crossroads well
{// the orchestra and the race track: a levelled strip about 185 m long with a stone starting line
 const T=PP([[657,374],[706,369],[755,855],[708,861]]);const tm=mat(0xb48a5c,1);PRO?photo(tm,'gravel',{rep:26,tint:0xf0e2c8}):photo(tm,'earth',{rep:26,tint:0xb88f62});flat(T,tm,.022);for(let q=1;q<6;q++){const l=[0,1].map(e=>{const A=T[e?3:0],B=T[e?2:1];return [A[0]+(B[0]-A[0])*q/6,A[1]+(B[1]-A[1])*q/6]});ribbon(l,.09,mat(0xe9dfc6,1),.03)};const k=mat(0xe8dfcc,0.9);for(const [a,b] of [[0,3],[1,2]]){along([T[a],T[b]],2.4,(x,z,r,i,l)=>{const o=mesh(new THREE.BoxGeometry(.16,.1,l*.94),k,x,.05,z);o.rotation.y=r})}along([T[0],T[1]],1.25,(x,z)=>mesh(new THREE.CylinderGeometry(.09,.1,1.0,10),M.wood,x,.5,z))}
{const [x,z]=U(511,820);const b=ashlar(0xe6dccb,{rows:1,cols:6}),br=mat(0x7a5a30,0.4,{metalness:0.7});const o=mesh(new THREE.BoxGeometry(1.5,1.1,7.6),b,x,.55,z);o.rotation.y=.1;if(PRO){const V=[["cit_man","idle",.4],["rg_guard","idle",.2],["cit_elder","talk",.9],["cit_man","speak",1.1]],L=[[],[],[],[]];for(let i=0;i<10;i++)L[[0,1,2,3,1,0,2,1,3,0][i]].push([x,1.1,z-3.3+i*.733,Math.PI/2]);V.forEach((v,i)=>statSet(v[0],v[1],v[2],"bronze",1.5,L[i]))}else setTimeout(()=>{for(let i=0;i<10;i++){const zz=z-3.3+i*.733,g=window.__PROP.statue.children[1].clone();g.traverse(m=>{if(m.isMesh)m.material=br});g.position.set(x,1.1,zz);g.rotation.y=Math.PI/2;g.scale.setScalar(.72);scene.add(g)}},0);wallC(x,z-3.2,x,z+3.2,.9);blk(x-2,x+2,z-5,z+5)}   // the Eponymous Heroes (?), where the plan puts them for 400 BC

// ---- the south side ----------------------------------------------------------------------------------------------------
{const wm=ashlar(0xd9cbb0,{rows:5,cols:6});fence(PP([[540,850],[512,852],[519,934],[611,926],[603,845],[575,847]]),3.6,.7,wm);const [x,z]=U(561,889);blk(x-14,x+14,z-13,z+13)}   // the Aiakeion
put("stoa_south",748,931,2.9266,{w:80.4,d:14.7,h:.2,cols:row(-38.3,38.3,45,7.05),cr:.15,walls:[[-40,-1.4,40,-1.4]]});                     // South Stoa I: 80 m, forty-five columns, sixteen rooms (PD 1622)
put("fountain_se",890,976,2.9266,{w:17.8,d:6,h:.3,cols:[[-2.6,2.5],[0,2.5],[2.6,2.5]],cr:.27,walls:[[-8.6,2.6,-4.6,2.6],[4.6,2.6,8.6,2.6]]});
{const wm=ashlar(0xd3c4a6,{rows:5,cols:6});fence(PP([[925,928],[1008,936],[1000,1012],[920,1005],[925,928]]),3.4,.7,wm);const [x,z]=U(963,967);blk(x-14,x+14,z-14,z+14);const [a,b]=U(942,988);bldg({x:a,z:b,rot:.09,w:12,d:9,floors:1,style:"greek",col:0xd8c8a8})}   // the Mint: a walled court with the workshop in one corner
// ---- the east side -----------------------------------------------------------------------------------------------------
{const wm=ashlar(0xd9cbb0,{rows:4,cols:6});fence(PP([[900,494],[974,516],[991,450],[873,416],[853,482],[888,491]]),3,.6,wm);const [x,z]=U(922,466);blk(x-19,x+19,z-14,z+14)}   // the law courts
for(const [a,b,n] of [[[804,366],[874,381],3],[[894,372],[962,396],3]]){const A=U(...a),B2=U(...b),r=-Math.atan2(B2[1]-A[1],B2[0]-A[0]);const E=[[],[]];for(let i=0;i<n;i++){const t=(i+.5)/n,x=A[0]+(B2[0]-A[0])*t,z=A[1]+(B2[1]-A[1])*t,w=Math.hypot(B2[0]-A[0],B2[1]-A[1])/n;E[i%2].push([x,-.05,z,r,w/7.35,.86,.72])}if(PRO){E.flat().forEach(e=>HSF.L.push({x:e[0],z:e[2],r:e[3],w:7.36*e[4],d:6.48*.9}));instGLB('m/gh_2.glb',E[0].map(e=>(e=e.slice(),e[6]=.9,e)));instGLB('m/gh_0.glb',E[1].map(e=>(e=e.slice(),e[6]=.9,e)))}else{instGLB('m/ghouse_a.glb',E[0]);instGLB('m/ghouse_c.glb',E[1])}wallC(A[0],A[1],B2[0],B2[1],2.2)}   // the row of shops

// ---- THE TOWN: courtyard houses wall to wall in blocks between the streets of the plan ---------------------------------
const tree=(x,z,s)=>organicTree(x,z,(s||1)*1.35,{col:[0x6aa53f,0x7cb24a,0x5c9a3e][Math.floor(Math.random()*3)]}),
 olive=(x,z,s)=>{if(PRO){trPro("olive",x,z,(s||1)*1.5,floorAt(x,z),.45);return}const v=1+Math.floor(Math.random()*3),k=(s||1)*1.1;placeGLB("m/tree_olive"+v+".glb",x,floorAt(x,z),z,Math.random()*6.28,k);colliders.circ.push([x,z,0.45*k])};
{const occ=(x,z,r)=>colliders.circ.some(c=>Math.hypot(x-c[0],z-c[1])<c[2]+r)||BLK.some(b=>x>b[0]-r&&x<b[1]+r&&z>b[2]-r&&z<b[3]+r);
 const L={a:[],b:[],c:[],a_lo:[],b_lo:[],c_lo:[]},HW=3.75,HD=3.25;let n=0;const put2=[];
 for(let bz=-128,rz=0;bz<=250;bz+=13.1+2.4+Math.random()*1.2,rz++)for(let bx=-190+(rz%2)*5,w=0;bx<=182;bx+=w*7.35+2.4+Math.random()*1.4){w=3+Math.floor(Math.random()*3);
   const th=0.06*Math.sin(bx*0.031+1.3)+0.05*Math.cos(bz*0.027)+(bz<-40?.2:0),c=Math.cos(th),s=Math.sin(th),cx=bx+w*7.35/2;
   for(let r=0;r<2;r++)for(let k=0;k<w;k++){const lx=(k-(w-1)/2)*7.35,lz=(r-0.5)*6.55,x=cx+lx*c+lz*s+(Math.random()-0.5)*0.2,z=bz-lx*s+lz*c;
     if(x<-188||x>184||z<-130||z>252||Math.hypot((x-150)/108,(z-330)/82)<1)continue;
     if(inPoly(OPEN,x,z)||polyD(OPEN,x,z)<4.2||inPoly(KOL,x,z)||polyD(KOL,x,z)<4.2)continue;
     if(ROADS.some(([p,q])=>{for(let i=0;i<p.length-1;i++)if(segD(x,z,p[i][0],p[i][1],p[i+1][0],p[i+1][1])<q/2+3.7)return true;return false}))continue;
     if(occ(x,z,3.6)||Math.random()<0.06)continue;
     const v=Math.random(),key=v<0.5?"a":v<0.78?"b":"c",f=0.94+Math.random()*0.1,ry=th+(r?0:Math.PI),hy=key==="b"?1:0.9+Math.random()*0.25,hi=polyD(OPEN,x,z)<17&&x>-70&&z<190;
     const fw=PRO?Math.min(f,.997):f,fd=PRO?Math.min(f,1.005):f;if(PRO&&!HSF.put(x,z,ry,7.36*fw,6.48*fd))continue;(hi?L[key]:L[key+"_lo"]).push([x,-.05,z,ry,fw,hy,fd]);if(x>-155&&x<132&&z>-82&&z<212)put2.push([x,z,Math.abs(c)*HW+Math.abs(s)*HD,Math.abs(s)*HW+Math.abs(c)*HD]);n++}}
 put2.forEach(q=>addBox(q[0]-q[2],q[0]+q[2],q[1]-q[3],q[1]+q[3]));
 if(PRO){const H=[[],[],[],[],[]];for(const k in L)L[k].forEach((e,i)=>H[k[0]==="b"?[1,1,4][i%3]:k[0]==="c"?3:[0,2,0,4,0,1][i%6]].push(e));H.forEach((E,v)=>instGLB("m/gh_"+v+".glb",E))}else for(const k in L){const cells={};L[k].forEach(e=>{const q=k[1]?150:36,c=Math.floor(e[0]/q)+"_"+Math.floor(e[2]/q);(cells[c]=cells[c]||[]).push(e)});for(const c in cells)if(k[1])instGLB("m/ghouse_"+k+".glb",cells[c]);else{instGLB("m/ghouse_"+k+".glb",cells[c],["hi",26]);instGLB("m/ghouse_"+k+"_lo.glb",cells[c],["lo",26])}}window.__TOWN=n}

// ---- FURNISHING: the square as people used it, so no corner is empty ------------------------------------------------------
{const R0=s=>{let v=s;return()=>{v=(v*16807)%2147483647;return v/2147483647}},r=R0(4242),rr=(a,b)=>a+(b-a)*r(),wood=mat(0xb07a48,.9),dk=mat(0x7a4f2e,.9),lime=mat(0xefe6d2,.95),ivyM=mat(0x5f9a3c,.95),clay=mat(0x9c5636,.9),rope=mat(0xc9a874,1);
 const ok=(x,z,q)=>free(x,z,q)&&!inPoly(TRK,x,z)&&!ROADS.some(([p,w])=>{for(let i=0;i<p.length-1;i++)if(segD(x,z,p[i][0],p[i][1],p[i+1][0],p[i+1][1])<w/2+q)return true;return false});
 // grass where nobody walks: soft-edged islands, thick with blades and flowers
 const isl=[[600,520,7],[640,600,9],[585,650,8],[640,690,10],[600,770,7],[650,800,8],[790,560,8],[810,640,9],[830,740,9],[700,900,10],[790,900,9],[900,900,9],[560,470,6],[770,450,6],[690,520,6],[860,820,7]].map(q=>{const [x,z]=U(q[0],q[1]);return [x,z,q[2]]}),tuft=[],flo=[];
 const gm=M.grass;isl.forEach(([x,z,s],i)=>{const P=[];for(let k=0;k<26;k++){const a=k/26*6.283,q=s*(.72+.28*Math.sin(a*3+i)+.12*Math.sin(a*7+i*2));P.push([x+Math.cos(a)*q,z+Math.sin(a)*q*.8])}if(!PRO)flat(P,gm,.017+i*.0004);for(let k=0;k<s*46;k++){const a=rr(0,6.283),q=Math.sqrt(r())*s*.86;tuft.push([x+Math.cos(a)*q,z+Math.sin(a)*q*.8])}for(let k=0;k<s*3;k++){const a=rr(0,6.283),q=Math.sqrt(r())*s*.8;flo.push([x+Math.cos(a)*q,z+Math.sin(a)*q*.8])}});
 {const off=p=>!inPoly(TRK,p[0],p[1]);for(const A of[tuft,flo]){const B=A.filter(off);A.length=0;B.forEach(p=>A.push(p))}}
 if(PRO){let x0=1e9,x1=-1e9,z0=1e9,z1=-1e9;KOL.forEach(p=>{x0=Math.min(x0,p[0]);x1=Math.max(x1,p[0]);z0=Math.min(z0,p[1]);z1=Math.max(z1,p[1])});for(let k=0;k<9000;k++){const x=rr(Math.max(x0,-135),x1),z=rr(z0,z1);if(inPoly(KOL,x,z)&&free(x,z,0)&&fbm(x*.09,z*.09,2)>-.15)tuft.push([x,z])}}
 if(PRO){const V=[],N=[],C=[],I=[];for(let b=0;b<20;b++){const t=b*2.4,q=.02+.09*Math.sqrt(b/20),h=.16+.20*((b*7)%11)/11,l=.05+.16*((b*5)%7)/7,w=.0055,cx=Math.cos(t),sx=Math.sin(t),k=V.length/3,sh=.7+.5*((b*3)%5)/5;for(let j=0;j<4;j++){const u=j/3,o=q+l*u*u,y=h*(u-.18*u*u*l*4),ww=w*(1-u*.92);for(const s of[-1,1]){V.push(cx*o-sx*ww*s,y,sx*o+cx*ww*s);N.push(cx*.3,.9,sx*.3);const d=(.35+.75*u)*sh;b%4?C.push(.50*d,.40*d,.19*d):C.push(.27*d,.30*d,.10*d)}if(j)I.push(k+j*2-2,k+j*2-1,k+j*2,k+j*2-1,k+j*2+1,k+j*2)}}
  const g=new THREE.BufferGeometry();g.setAttribute("position",new THREE.Float32BufferAttribute(V,3));g.setAttribute("normal",new THREE.Float32BufferAttribute(N,3));g.setAttribute("color",new THREE.Float32BufferAttribute(C,3));g.setIndex(I);const m=mat(0xffffff,.95,{vertexColors:true,side:THREE.DoubleSide});m.userData.noPhoto=1;inst(g,m,tuft.length,(i,o)=>{o.position.set(tuft[i][0],kolH(tuft[i][0],tuft[i][1]),tuft[i][1]);o.rotation.set(0,rr(0,6),0);o.scale.setScalar(rr(.55,1.35)*(kolH(tuft[i][0],tuft[i][1])>.2?1.5:1))});
  // low scrub: lentisk and wild olive, browsed down by goats
  for(let k=0,n=0;k<700&&n<64;k++){const x=rr(-120,-34),z=rr(-60,90);if(!inPoly(KOL,x,z)||!free(x,z,1.5)||fbm(x*.07+4,z*.07,2)<-.05)continue;trPro('olive',x,z,rr(.38,.62),kolH(x,z)-.45);n++}}else inst((()=>{const g=new THREE.ConeGeometry(.045,.36,3);g.translate(0,.16,0);return g})(),mat(0x7fb548,.9),tuft.length,(i,o)=>{o.position.set(tuft[i][0],0,tuft[i][1]);o.rotation.set(rr(-.35,.35),rr(0,6),rr(-.35,.35));o.scale.setScalar(rr(.6,1.5))});
 for(const [c,j] of [[0xf6f0e2,0],[0xf2c14e,1],[0xd8564a,2]]){const F=flo.filter((_,i)=>i%3===j);inst(new THREE.SphereGeometry(.07,7,5),mat(c,.8),F.length,(i,o)=>{o.position.set(F[i][0],.24,F[i][1]);o.scale.set(1,.55,1);if(PRO)o.scale.multiplyScalar(.38)})}
 // walls: a course of big dark stones at the foot, buttress piers, ivy hanging over the top
 const ivy=[],foot=[],pier=[];
 for(const [P,h] of [[PP([[540,850],[512,852],[519,934],[611,926],[603,845],[575,847]]),3.6],[PP([[925,928],[1008,936],[1000,1012],[920,1005],[925,928]]),3.4],[PP([[900,494],[974,516],[991,450],[873,416],[853,482],[888,491]]),3]])along(P,3.2,(x,z,a,k,l)=>{foot.push([x,z,a,l]);if(k%2)pier.push([x,z,a,h]);if((k*7)%5<3){const n=16+((k*13)%14);for(let j=0;j<n;j++){const t=rr(-1.5,1.5),d=Math.pow(r(),1.6)*h*.75,sd=r()<.5?-1:1;ivy.push([x+Math.sin(a)*t+Math.cos(a)*sd*.42,h+.12-d,z+Math.cos(a)*t-Math.sin(a)*sd*.42,rr(.16,.36)])}}});
 inst(new THREE.BoxGeometry(1,.62,1),ashlar(0xb7a684,{rows:1,cols:2}),foot.length,(i,o)=>{const q=foot[i];o.position.set(q[0],.31,q[1]);o.rotation.y=q[2];o.scale.set(.94,1,q[3])});
 inst(new THREE.BoxGeometry(1.02,1,.62),ashlar(0xcdbb98,{rows:6,cols:1}),pier.length,(i,o)=>{const q=pier[i];o.position.set(q[0],q[3]/2,q[1]);o.rotation.y=q[2];o.scale.y=q[3]-.1});
 leafBlobs(ivy.filter((_,i)=>i%2).map(q=>({x:q[0],y:q[1],z:q[2],r:q[3]*1.5,sy:.95,n:Math.round(34+q[3]*70),col:[0x4f8a36,0x5f9a3c,0x3f7a34][Math.floor(q[3]*90)%3]})));
 // the law court: benches for the jurors, the speakers' steps, two urns and the water clock
 {const [x,z]=U(922,466),a=-.26,c=Math.cos(a),s=Math.sin(a),L=(p,q)=>[x+p*c+q*s,z-p*s+q*c];const B=[];for(let q=0;q<5;q++)for(const p of [-6.4,0,6.4])B.push([...L(p,-5+q*2.1)]);inst(new THREE.BoxGeometry(5.4,.12,.62),wood,B.length,(i,o)=>{o.position.set(B[i][0],.5,B[i][1]);o.rotation.y=a});inst(new THREE.BoxGeometry(5,.46,.2),dk,B.length,(i,o)=>{o.position.set(B[i][0],.23,B[i][1]);o.rotation.y=a});
  for(const p of [-2.6,2.6]){const [bx,bz]=L(p,8);for(let k=0;k<2;k++){const o=mesh(new THREE.BoxGeometry(2.4-k*.7,.3,2-k*.6),M.marble,bx,.15+k*.3,bz);o.rotation.y=a}}for(const p of [-.5,.5]){const [ux,uz]=L(p,7.4);const o=mesh(ampG,p<0?M.bronze:wood,ux,.0,uz);o.scale.setScalar(1.3)}}
 // the orchestra: wooden stands (ikria) for watching the dances, before Athens had a stone theatre
 for(const [px,py,ry] of [[612,470,1.45],[640,735,1.45]]){const [x,z]=U(px,py),c=Math.cos(ry),s=Math.sin(ry),L=(p,q)=>[x+p*c+q*s,z-p*s+q*c],n=4,W=9;const S=[],Q=[];for(let k=0;k<n;k++){S.push([...L(0,-k*.75),.42+k*.42]);for(let j=-2;j<=2;j++)Q.push([...L(j*W/4.3,-k*.75),.42+k*.42])}
  inst(new THREE.BoxGeometry(W,.1,.7),wood,S.length,(i,o)=>{o.position.set(S[i][0],S[i][2],S[i][1]);o.rotation.y=ry});inst(new THREE.CylinderGeometry(.06,.07,1,6),dk,Q.length,(i,o)=>{const q=Q[i];o.position.set(q[0],q[2]/2,q[1]);o.scale.y=q[2]});for(let j=-2;j<=2;j++){const [a1,b1]=L(j*2,-1.1);colliders.circ.push([a1,b1,1.5])}blk(x-4,x+4,z-5,z+5)}
 // benches, jars, baskets, sacks and herms
 const spots=[];for(let k=0,t=0;k<74&&t<900;t++){const x=rr(-32,96),z=rr(8,168);if(!inPoly(OPEN,x,z)||!ok(x,z,1.6)||spots.some(q=>Math.hypot(q[0]-x,q[1]-z)<5.2))continue;spots.push([x,z,rr(0,6.28)]);k++}
 const J=[],K=[],BN=[],SK=[];spots.forEach(([x,z,a],i)=>{const t=i%6;if(t<2)for(let j=0;j<4+i%4;j++)J.push([x+Math.cos(a+j*1.3)*(.3+j*.13),z+Math.sin(a+j*1.3)*(.3+j*.13),rr(.8,1.35)]);if(t===2||t===4){BN.push([x,z,a]);colliders.circ.push([x,z,.7])}if(t===3)for(let j=0;j<3;j++)K.push([x+Math.cos(a+j*2)*.45,z+Math.sin(a+j*2)*.45,rr(.8,1.2)]);if(t===5)for(let j=0;j<4;j++)SK.push([x+Math.cos(a+j*1.6)*.5,z+Math.sin(a+j*1.6)*.5,rr(.8,1.2)]);if(t===0)colliders.circ.push([x,z,.7])});
 inst(ampG,clay,J.length,(i,o)=>{o.position.set(J[i][0],0,J[i][1]);o.scale.setScalar(J[i][2]);o.rotation.y=i;if(i%9===4){o.rotation.z=1.45;o.position.y=.2}}).castShadow=true;
 inst(rbox(2,.14,.62,.05),M.marble,BN.length,(i,o)=>{o.position.set(BN[i][0],.5,BN[i][1]);o.rotation.y=BN[i][2]}).castShadow=true;inst(rbox(.24,.46,.5,.05),M.marble,BN.length*2,(i,o)=>{const q=BN[i>>1],s=i%2?.75:-.75;o.position.set(q[0]+Math.cos(q[2])*s,.23,q[1]-Math.sin(q[2])*s);o.rotation.y=q[2]});
 inst(new THREE.CylinderGeometry(.34,.24,.36,14),rope,K.length,(i,o)=>{o.position.set(K[i][0],.18,K[i][1]);o.scale.setScalar(K[i][2])}).castShadow=true;inst(new THREE.SphereGeometry(.28,10,8,0,6.3,0,1.7),mat(0x8fb04a,.8),K.length,(i,o)=>{o.position.set(K[i][0],.3*K[i][2],K[i][1]);o.scale.set(K[i][2],.5,K[i][2])});
 inst((()=>{const g=new THREE.LatheGeometry([[0,0],[.3,0],[.4,.06],[.42,.2],[.38,.38],[.27,.54],[.11,.64],[.085,.68],[.1,.71],[.19,.8],[.2,.83],[.13,.8],[0,.76]].map(p=>new THREE.Vector2(...p)),18),P=g.attributes.position;for(let k=0;k<P.count;k++){const x=P.getX(k),y=P.getY(k),z=P.getZ(k),a=Math.atan2(z,x),w=1+Math.sin(a*3+y*5)*.05+Math.sin(a*7)*.03*(y>.4?2:.6);P.setXYZ(k,x*w+y*y*.12,y-Math.max(0,x)*.06,z*w)}g.computeVertexNormals();return g})(),(()=>{const m=mat(0xb98f58,1);photo(m,"canvas",{rep:[5,3],tint:0xcfa468});return m})(),SK.length,(i,o)=>{o.position.set(SK[i][0],0,SK[i][1]);o.rotation.set(0,i*2.1,0);o.scale.set(SK[i][2]*.85,1,SK[i][2]*.85)}).castShadow=true;
 // awnings on poles: shade for the sellers in the south half
 [[655,640,.2,"#e8826a"],[600,700,-.3,"#4c8fd6"],[690,610,.5,"#f2c14e"],[640,850,.1,"#5fb548"],[840,690,-.5,"#e8826a"],[735,905,.25,"#4c8fd6"]].forEach(([px,py,ry,c])=>{const [x,z]=U(px,py);if(free(x,z,2))stall(x,z,ry,c,"#fff4dc")});
 // statues of athletes and generals on plinths beside the track and the Way
 const pl=[];[[690,480],[705,600],[718,700],[735,800],[600,430],[640,660]].forEach(([px,py])=>{const [x,z]=U(px,py),X=x+(px>680?-9:0);if(!ok(X,z,.9))return;if(PRO){const i=pl.length,v=[["rg_guard","idle",.2,"marble"],["cit_man","throw_over",.5,"bronze"],["cit_woman","idle",.3,"marble"],["cit_elder","speak",1.2,"bronze"],["cit_man","thrust",.16,"bronze"],["cit_elder","read_up",1,"marble"]][i%6];pl.push(1);mesh(rbox(1.1,1,1.1,.05),M.marble,X,.5,z);mesh(rbox(1.3,.16,1.3,.03),M.marble,X,.08,z);statSet(v[0],v[1],v[2],v[3],1.75,[[X,1,z,px>680?1.4:0]])}else setTimeout(()=>{const g=window.__PROP.statue.clone();g.position.set(X,0,z);g.rotation.y=px>680?1.4:0;scene.add(g)},0);colliders.circ.push([X,z,.8])})}
const S0=ERA.start;
// ---- life of the square: stalls north of the Way, Kimon's plane trees, shade, jars, stones ------------------------------
stall(18,-20,0,"#e8826a","#fff4dc");stall(24,-16.5,0,"#4c8fd6","#fff4dc");stall(30,-13,0,"#5fb548","#fff4dc");stall(36,-9,0,"#f2c14e","#fff4dc");
[[16,18.6],[16.6,19.3],[22,15],[22.6,15.5],[28,11.4],[34,7.6],[34.6,8.2],[-13.6,11.8],[-10.6,9.2]].forEach(([x,z],i)=>{const m=mesh(ampG,i%4===3?M.blackclay:M.clay,x,0,-z);m.scale.setScalar(rnd(.8,1.1))});
PP([[600,455],[625,520],[590,560],[628,610],[575,650],[620,700],[570,745],[640,770],[775,560],[800,660],[790,770],[845,745],[870,860],[930,880],[755,470],[545,800],[770,295],[700,300],[610,300],[640,640],[800,870],[585,500]]).forEach(([x,z])=>{if(free(x,z,2.2)&&Math.hypot(x-S0[0],z-S0[1])>13)tree(x,z,rnd(.95,1.25))});
PP([[90,560],[130,640],[180,700],[110,480],[160,420],[210,640],[250,720],[60,620],[190,560]]).forEach(([x,z])=>olive(x,z,rnd(.9,1.3)));
inst(new THREE.DodecahedronGeometry(.14,0),mat(0xc9bfa8,.95),230,(i,o)=>{let x,z,k=0;do{x=rnd(-60,115);z=rnd(-55,180)}while(!inPoly(OPEN,x,z)&&++k<30);o.position.set(x,.02,z);o.rotation.set(rnd(0,3),rnd(0,3),rnd(0,3));const s=rnd(.4,1.5);o.scale.set(s,s*.45,s)});
inst((()=>{const g=new THREE.ConeGeometry(.04,.34,3);g.translate(0,.17,0);return g})(),mat(0x7d9a52,.9),4200,(i,o)=>{const c=Math.floor(i/9),r=q=>{const v=Math.sin(c*q)*43758.5453;return v-Math.floor(v)},j=Math.floor(r(3.1)*OPEN.length),a=OPEN[j],b=OPEN[(j+1)%OPEN.length],t=r(12.9898);o.position.set(a[0]+(b[0]-a[0])*t+(r(7.7)-.5)*3+rnd(-.3,.3),0,a[1]+(b[1]-a[1])*t+(r(5.3)-.5)*3+rnd(-.3,.3));o.rotation.set(rnd(-.35,.35),rnd(0,6),rnd(-.35,.35));o.scale.setScalar(rnd(.6,1.4))});
for(let i=0;i<70;i++){const a=rnd(0,6.28),x=Math.cos(a)*rnd(205,250),z=61+Math.sin(a)*rnd(210,250);if(Math.hypot((x-150)/110,(z-330)/85)<1.1)continue;if(PRO){trPro("olive",x,z,rnd(1.4,2.1));continue}const v=1+i%3;placeGLB("m/tree_olive"+v+".glb",x,0,z,rnd(0,6),rnd(1.1,1.7))}
fire(-23.2,-25.4,0,"torch");fire(-20.6,-15.2,0,"torch");fire(4,-35.5,0,"torch");fire(20,-39.5,0,"torch");fire(-27,30,0,"torch");
// Lykabettos to the north-east is painted on the horizon
  // ---- the Acropolis on its rock to the south-east, the Parthenon on top: the view every Athenian in the Agora had ----
  {const rockM=mat(0xb0a48c,0.95);photo(rockM,"rock",{k:1,tint:0xd8ccb4});const marb=M.marble,X=150,Z=330,TOP=38;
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
   // the Propylaia at the west end with its wings, the temple of Athena Nike and the ramp (blender/propylaia.py)
   {const a=.08,lx=-47,lz=2;placeGLB("m/propylaia.glb",px+lx*Math.cos(a)+lz*Math.sin(a),TOP+.4,pz-lx*Math.sin(a)+lz*Math.cos(a),a-Math.PI/2,.92)}}
 }},
 startNode(id,st,NPC){const F=st.followers||[];
  if(id==="guard")return F.includes("guard")?"g30":!st.seen.guard?"g1":st.cards.includes("dilemma")?"g20":"g9";
  if(id==="woman")return F.includes("woman")?"w30":!st.seen.woman?"w1":st.cards.includes("ignorance")?"w20":"w9";
  if(id==="socrates")return st.stage===0?"a3":st.stage===1?"s9":F.includes("socrates")?"s30":"s20";
  if(id==="euthyphro")return st.stage===1&&!NPC.euthyphro.walk?"c2":null},
 act(a,st,NPC){if(a==="euthArrive"){st.stage=1;const e=NPC.euthyphro;e.g.visible=true;e.g.position.set(-12,0,-22);e.walk={pts:[[-20.8,-22.2]],i:0}}
  if(a==="euthLeave"){const e=NPC.euthyphro;e.walk={pts:[[-14,-8],[-10,10],[-10,34]],i:0,hide:true}}},
 restore(st,NPC){const e=NPC.euthyphro;e.walk=null;if(st.stage===1){e.g.visible=true;e.g.position.set(-20.8,0,-22.2)}else e.g.visible=false},
 goalText(st){if(st.stage<2)return GOALS[st.stage];const F=st.followers||[];if(F.length>=3)return"";return"Win people over to your school ("+F.length+"/3)"},
 goalTarget(st,NPC){if(st.stage===0)return NPC.socrates;if(st.stage===1)return NPC.euthyphro;const F=st.followers||[];
  const want=["socrates","woman","guard"].filter(id=>!F.includes(id)&&NPC[id]&&(id!=="woman"||st.cards.includes("ignorance"))&&(id!=="guard"||st.cards.includes("dilemma")));
  let best=null,bd=1e9;want.forEach(id=>{const n=NPC[id],d=Math.hypot(n.g.position.x-st.px,n.g.position.z-st.pz);if(d<bd){bd=d;best=n}});return best},
 endItems:[["The trial","Socrates stood before a jury of 501 Athenians. He didn’t beg. He questioned his accuser, Meletus, the same way you questioned Euthyphro."],["The verdict","Guilty, by roughly 280 votes to 221. If about 30 jurors had voted the other way, he would have walked free."],["The penalty","Asked to name his own punishment, he first suggested free meals for life, the honour Athens gave its heroes. Then he offered a fine, which his friends would pay. The jury chose death."],["A month on","His friends arranged an escape. He refused, and drank hemlock in prison, talking philosophy to the end."],["Why we know","Socrates never wrote a word. His student Plato wrote these conversations down, including this one, the <i>Euthyphro</i>."]],
 endA:[["Because they say so","Then ask who told them. And what you would do if they changed their minds tomorrow."],["They say so because it’s right","Then you could work it out without them. That is a big thing to claim. Socrates would ask how."],["I don’t know yet","That is exactly where Socrates stood, at seventy, in front of 501 jurors."]],
 endQ:"The question you asked today is still argued over: is something right because a god, a law or a boss says so? Or do they say so because it’s right?",
 nextHTML:"<b style=\"font-family:Marcellus,serif;color:var(--clay2)\">Next · Daliang, about 320 BC</b><br>Two generations later and half a world away, a follower of Confucius asks a king why he must always talk about profit.",
 credits:"Dialogue adapted from Plato’s <i>Euthyphro</i>, <i>Laches</i> and <i>Apology</i>. Ideas also from <i>Republic</i> 1, <i>Theaetetus</i> and Xenophon. Invented for this game: you, the guard, the water-carrier, the jurors and what they say, Plato’s scene, your speech, and any acquittal. Real jurors were male citizens over thirty, chosen by lot. The square is a reconstruction for about 400 BC, nobody knows for certain where the court met, and the vote counts are those usually given from Plato’s account.",
 travelTitle:"Ready to travel on",travelText:"Three people now ask better questions because of you. Time moves on: Daliang, about 320 BC, where a king is asked why he must always talk about profit. Your ideas come with you.",
 next:"liang.html",meterLabel:"Euthyphro’s patience"};
})();
