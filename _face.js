// ======================= FACES =======================
// Everybody blinks, looks where they are attending, and shows a little of what goes on inside. Whoever speaks moves the mouth with the sound of the voice.
// fcA: lids, inner brow, outer brow, smile.  fcB: mouth, gaze sideways, gaze up, squint.
const FCM={calm:[0,0,.10,0],happy:[.10,.25,.75,.35],sad:[.55,-.35,-.55,.05],angry:[-.95,.25,-.45,.45],doubt:[-.35,.65,-.20,.35],fear:[.85,.35,-.45,-.1],wonder:[.75,.75,.15,-.1],proud:[-.10,.35,.40,.25],think:[-.45,.10,-.05,.30],sly:[-.30,.55,.35,.55]},
 FC={sp:null,t:0,v:{},on:1};
function fcMats(a){const g=a.g;if(!g)return null;if(a._fm&&a._fg===g.children.length&&a._fc===a.c)return a._fm;const L=[];g.traverse(o=>{if(o.isSkinnedMesh&&o.material&&o.material.userData&&o.material.userData.figU&&!L.includes(o.material.userData.figU))L.push(o.material.userData.figU)});a._fg=g.children.length;a._fc=a.c;return a._fm=L.length?L:null}
// how a line sounds tells how the face looks while it is said
function fcRead(t){t=t||"";if(/^(Ha!|Ha,|Wonderful|Exactly|Precisely|Good\.|Yes!|Marvel|Bravo)/.test(t)||/\bmine!$/.test(t))return"happy";if(/(never|nonsense|how dare|enough!|out!|liar|guilty|shame on|stupid)/i.test(t)&&/[!]/.test(t))return"angry";if(/(afraid|scare|danger|they will come|hide|quick)/i.test(t))return"fear";if(/(dead|died|lost|alone|sorry|burn|grave|miss (him|her|them))/i.test(t))return"sad";if(/^(…|Hm|But |So you|Is it|Really|Are you)/.test(t)||/\?\s*$/.test(t))return"doubt";if(/(suppose|imagine|ask yourself|think|perhaps|maybe|if )/i.test(t))return"think";if(/!/.test(t))return"wonder";return"calm"}
function fcSay(id,text,dur,an){FC.sp={id,t0:T,end:T+dur,an,m:fcRead(text),b:an?new Uint8Array(an.fftSize):null,x:text};const a=typeof id==="string"?NPC[id]:id;if(a){a.fm=FC.sp.m;a.fmT=T+dur+2.2}}
function fcQuiet(){if(FC.sp)FC.sp.end=T}
function fcOne(a,dt,me){const U=fcMats(a);if(!U)return;const F=a._f||(a._f={bl:T+Math.random()*4,b0:-9,gx:0,gy:0,tx:0,ty:0,gt:0,m:[0,0,.1,0],o:0,s:Math.random()*99}),g=a.g,A=U[0].fcA.value,B=U[0].fcB.value;
  // lids
  if(T>F.bl){F.b0=T;F.bl=T+(Math.random()<.16?.28:1.9+Math.random()*4.4)*(a.fm==="fear"?.55:1)}const q=(T-F.b0)/.27,bk=q<0||q>1?0:q<.34?q/.34:1-(q-.34)/.66;
  let bkk=bk;const down=a.state==="down"||a.state==="asleep";
  // where the eyes go: to you when you are near, otherwise here and there; eyes lead, the head follows
  const dx=st.px-g.position.x,dz=st.pz-g.position.z,d=Math.hypot(dx,dz);if(T>F.gt){F.gt=T+.5+Math.random()*(d<4?2.6:1.8);const sp=FC.sp&&FC.sp.end>T&&(FC.sp.id===a||NPC[FC.sp.id]===a),h=a.hd||a.head;let y=Math.atan2(dx,dz)-g.rotation.y-(a.lk||0);y=Math.atan2(Math.sin(y),Math.cos(y));
    const look=!me&&d<5.5&&Math.abs(y)<1.15&&Math.random()<(a.fm==="sly"||a.fm==="fear"?.45:sp?.72:.85);if(look){F.tx=Math.max(-1,Math.min(1,y*1.25))+(Math.random()-.5)*.14;F.ty=.06+(Math.random()-.5)*.12}else{F.tx=(Math.random()-.5)*1.5;F.ty=(Math.random()-.55)*.7}if(a.fm==="think"&&Math.random()<.5){F.tx=(Math.random()<.5?-1:1)*.7;F.ty=.75}}
  const gk=Math.min(1,dt*26);F.gx+=(F.tx-F.gx)*gk;F.gy+=(F.ty-F.gy)*gk;
  // what shows
  let m=FCM[a.fmT>T?a.fm:a.st==="flee"||a.state==="flee"?"fear":a.angry||a.state==="chase"?"angry":a.state==="chat"?(Math.sin(T*.35+F.s)>.2?"happy":"doubt"):"calm"]||FCM.calm;const mk=Math.min(1,dt*5);for(let i=0;i<4;i++)F.m[i]+=(m[i]-F.m[i])*mk;const br=Math.sin(T*.9+F.s)*.05;
  // the mouth
  let o=0;const S=FC.sp;if(S&&S.end>T&&(S.id===a||NPC[S.id]===a)){if(S.an){S.an.getByteTimeDomainData(S.b);let e=0;for(let i=0;i<S.b.length;i+=4){const v=(S.b[i]-128)/128;e+=v*v}o=Math.min(1,Math.sqrt(e/(S.b.length/4))*7.5)}else{const k=(T-S.t0)*15;o=Math.max(0,Math.sin(k)*.5+Math.sin(k*.63+1)*.45)*.75}}
  else if(a.state==="chat"&&Math.sin(T*.5+F.s*3)>.1)o=Math.max(0,Math.sin(T*13+F.s)*.5+Math.sin(T*8.1)*.4)*.6;F.o+=(o-F.o)*Math.min(1,dt*(o>F.o?30:16));
  if(FC.dbg){bkk=FC.dbg[0];F.o=FC.dbg[1];F.gx=FC.dbg[2]||0;F.gy=FC.dbg[3]||0}for(const u of U){u.fcA.value.set(down?1:bkk,F.m[0]+br+F.o*.10,F.m[1]+br,F.m[2]);u.fcB.value.set(F.o,F.gx,F.gy,Math.max(0,F.m[3])*(1-bk))}}
function fcTick(dt){if(ILLU<2)return;const cx=camera.position.x,cz=camera.position.z,N=a=>a&&a.g&&a.g.visible&&Math.abs(a.g.position.x-cx)<17&&Math.abs(a.g.position.z-cz)<17;for(const k in NPC)if(N(NPC[k]))fcOne(NPC[k],dt);for(const c of CITS)if(N(c))fcOne(c,dt);if(typeof MS!=="undefined"&&MS.A)for(const a of MS.A)if(N(a))fcOne(a,dt);if(player&&player.g.visible)fcOne(player,dt,1)}
function fcRun(dt){try{fcTick(Math.min(.05,dt))}catch(e){if(!FC.er){FC.er=1;console.warn('faces',e)}}}
// ---------- voices: the lines themselves, spoken (tools/voices.py). Where there is no recording the old sounds remain ----------
const VO={k:null,a:null,src:null,an:null};
const voKey=(w,t)=>{let h=2166136261;const s=w+"|"+t;for(let i=0;i<s.length;i++){h^=s.charCodeAt(i);h=Math.imul(h,16777619)}return(h>>>0).toString(36)};
fetch("m/v/index.json").then(r=>r.ok?r.json():null).then(j=>VO.k=j).catch(()=>{});
function voStop(){if(VO.a){try{VO.a.pause()}catch(e){}VO.a=null}fcQuiet()}
// returns how long it takes to say, or 0
function voLine(n,text){voStop();VO.on=0;const id=n.who==="N"?null:NPCOF[n.who],k=voKey(n.who,text),d=VO.k&&VO.k[k];const len=text.length;if(!d||Snd.mute&&Snd.mute()){if(id)fcSay(id,text,Math.min(9,len*26/2000+.3));return 0}
  const D=Snd._dbg&&Snd._dbg(),a=new Audio("m/v/"+k+".mp3");VO.a=a;VO.on=1;let an=null;try{if(D&&D.ctx){const s=D.ctx.createMediaElementSource(a);an=D.ctx.createAnalyser();an.fftSize=512;s.connect(an);const g=D.ctx.createGain();g.gain.value=1.15;an.connect(g);g.connect(D.master||D.ctx.destination)}}catch(e){an=null}
  a.play().catch(()=>{VO.on=0});if(id)fcSay(id,text,d,an);return d}
{const o=endTalk;endTalk=function(){voStop();return o()}}
