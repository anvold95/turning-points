// ---- extra philosophers: merged into the era before anything else reads it ----
(function(){for(const s of ERA.side||[]){ERA.npcs.push({id:s.id,who:s.who,x:s.x,z:s.z,rot:s.rot||0});(ERA.custom=ERA.custom||{})[s.id]={file:s.file,h:s.h||1.45,who:s.who,hue:s.hue,sink:s.sink,rig:s.rig,wear:s.wear,scale:s.scale};
  ERA.who=ERA.who||{};ERA.who[s.who]=s.name;ERA.npcof=ERA.npcof||{};ERA.npcof[s.who]=s.id;(ERA.names=ERA.names||{})[s.id]=s.name;Object.assign(ERA.nodes,s.nodes);ERA.cards=Object.assign(ERA.cards||{},s.cards||{})}})();
{
const $=id=>document.getElementById(id);
const ERA=window.ERA;
const PROFILE=(()=>{try{return JSON.parse(localStorage.getItem("tp-profile")||"{}")}catch(e){return{}}})();
PROFILE.cardDefs=PROFILE.cardDefs||{};PROFILE.cards=PROFILE.cards||[];PROFILE.done=PROFILE.done||{};
const CARDS=Object.assign({},PROFILE.cardDefs,ERA.cards||{});
const WHO=Object.assign({N:"",Y:"You"},ERA.who);const FACE={};const NPCOF=ERA.npcof;const NODES=ERA.nodes;const GOALS=ERA.goals||[];
/* ======================= STATE ======================= */
function freshState(){return{stage:0,cards:PROFILE.cards.slice(),pat:3,meter:false,seen:{},px:ERA.start[0],pz:ERA.start[1],yaw:ERA.start[2]||0,started:true,ended:false,builds:[],followers:[]}}
let st=freshState();st.started=false;
const hot=window.claude&&window.claude.hot;
function save(){if(window.__nosave)return;try{localStorage.setItem("tp-"+ERA.key,JSON.stringify(st));
  st.cards.forEach(k=>{if(!PROFILE.cards.includes(k))PROFILE.cards.push(k);if(CARDS[k])PROFILE.cardDefs[k]=CARDS[k]});if(st.ended)PROFILE.done[ERA.key]=true;
  localStorage.setItem("tp-profile",JSON.stringify(PROFILE))}catch(e){}}
if(hot&&hot.snapshot)hot.snapshot(()=>JSON.parse(JSON.stringify(st)));

/* ======================= AUDIO =======================
   Everything is synthesised in WebAudio: no files, no licences, nothing to download.
   Each era has its own instrument, mode, way of playing and ambience (SND_ERAS below).
   Public API (kept from the old engine, plus new calls):
     start() toggle() fire(a) step(run) tick(who) click() thud() chime(small)
     sting(kind)  "win" | "lose" | "card" | "objection"
     tension(0..1) adds a pulse under the music (for crises with a clock)
     crowd(0..1)   scales the murmur of people (for proximity to a crowd) */
const SND_ERAS={
  athens:   {inst:"lyre", root:57,mode:[0,2,4,5,7,9,10],style:"phrase",bpm:76,gap:[5,10],surface:"stone", amb:{wind:.10,birds:.5,cicada:.012,murmur:.05}},
  liang:    {inst:"guqin",root:48,mode:[0,2,4,7,9],     style:"phrase",bpm:46,gap:[6,12],surface:"gravel",amb:{wind:.13,birds:.7,water:.02}},
  rome:     {inst:"horn", root:50,mode:[0,2,3,5,7,9,10],style:"march", bpm:66,gap:[7,14],surface:"gravel",amb:{wind:.2,anvil:1,murmur:.035}},
  cordoba:  {inst:"oud",  root:50,mode:[0,1,4,5,7,8,10],style:"phrase",bpm:70,gap:[5,10],surface:"stone", amb:{wind:.06,birds:.5,water:.05,cicada:.008}},
  konigsberg:{inst:"harpsi",root:55,mode:[0,2,4,5,7,9,11],style:"arp",bpm:84,gap:[7,13],prog:[[0,3,4,0],[0,5,3,4],[0,4,5,3]],surface:"stone",amb:{wind:.12,bell:[40,90,55],murmur:.03}},
  paris1791:{inst:"harpsi",root:50,mode:[0,2,4,5,7,9,11],style:"arp",bpm:108,gap:[6,11],prog:[[0,4,0,4],[0,3,4,0],[5,3,4,0]],drum:1,surface:"stone",amb:{wind:.07,bell:[50,110,62],murmur:.09}},
  paris1943:{inst:"piano",root:57,mode:[0,2,3,5,7,8,10],style:"arp",bpm:58,gap:[6,12],prog:[[0,3,4,0],[0,5,3,4],[3,6,0,4]],sevenths:1,surface:"wood",amb:{rain:.05,murmur:.04}},
  jerusalem:{inst:"piano",root:50,mode:[0,1,4,5,7,8,10],style:"phrase",bpm:50,gap:[8,15],surface:"wood",amb:{typew:1,murmur:.035,hum:.03}},
  today:    {inst:"epiano",root:60,mode:[0,2,4,7,9],    style:"pad",  bpm:60,gap:[2,5],surface:"stone", amb:{hum:.06,birds:.35,wind:.05}},
  school:   {inst:"harp", root:60,mode:[0,2,4,5,7,9,11],style:"arp",bpm:72,gap:[7,13],prog:[[0,5,3,4],[0,3,0,4]],surface:"stone",amb:{wind:.07,birds:.7,water:.03,murmur:.04}}
};
const Snd=(()=>{
  const KEY=(window.ERA&&ERA.key)||"athens",E=SND_ERAS[KEY]||SND_ERAS.athens;
  let ctx=null,master=null,bus=null,rev=null,musG=null,ambG=null,sfxG=null,murG=null,on=true,sr=44100,wb=null,nb=null,wl=null;
  let lastTick=0,lastVoice=0,fireAmt=0,tense=0,crowdAmt=1,mT=0,tT=0;
  const R=(a,b)=>a+Math.random()*(b-a),pick=a=>a[Math.floor(Math.random()*a.length)],mtof=m=>440*Math.pow(2,(m-69)/12);
  const sn=(deg,mode)=>{mode=mode||E.mode;const n=mode.length;return mode[((deg%n)+n)%n]+12*Math.floor(deg/n)};
  function G(v,dest){const g=ctx.createGain();g.gain.value=v;g.connect(dest||bus);return g}
  function F(type,f,q,dest){const x=ctx.createBiquadFilter();x.type=type;x.frequency.value=f;if(q)x.Q.value=q;if(dest)x.connect(dest);return x}
  function src(buf,loop,dest){const s=ctx.createBufferSource();s.buffer=buf;s.loop=!!loop;if(dest)s.connect(dest);return s}
  function pan(p,dest){if(!ctx.createStereoPanner)return dest;const x=ctx.createStereoPanner();x.pan.value=p;x.connect(dest);return x}
  function mkBuf(sec,fn){const b=ctx.createBuffer(1,Math.floor(sr*sec),sr);fn(b.getChannelData(0));return b}
  // ---------- instruments: rendered once per note into a buffer, then cached ----------
  const cache={};
  function ks(f,T60,b,soft){const N=Math.max(2,Math.round(sr/f-(1-b))),dur=Math.min(6,T60*1.15),g=Math.pow(0.001,N/(sr*T60));
    const buf=mkBuf(dur,d=>{let l=0;for(let i=0;i<=N;i++){const w=Math.random()*2-1;l=soft?l+(w-l)*soft:w;d[i]=l}
      for(let i=N+1;i<d.length;i++)d[i]=g*(b*d[i-N]+(1-b)*d[i-N-1]);
      const a=Math.floor(sr*0.002),z=Math.floor(sr*0.05);for(let i=0;i<a;i++)d[i]*=i/a;for(let i=0;i<z;i++)d[d.length-1-i]*=i/z});
    return{buf,rate:f/(sr/(N+1-b))}}
  function add(f,parts,dur,att){const buf=mkBuf(dur,d=>{for(const [r,a,T] of parts){const w=2*Math.PI*f*r/sr;if(f*r>sr*0.45)continue;const k=Math.exp(-6.9/(T*sr));let e=a;for(let i=0;i<d.length;i++){d[i]+=Math.sin(w*i)*e;e*=k}}
      const a=Math.floor(sr*(att||0.004)),z=Math.floor(sr*0.05);for(let i=0;i<a;i++)d[i]*=i/a;for(let i=0;i<z;i++)d[d.length-1-i]*=i/z});return{buf,rate:1}}
  const INST={
    lyre:f=>ks(f,2.6,0.5,0.55),harp:f=>ks(f,3.2,0.5,0.4),guqin:f=>ks(f,5,0.5,0.22),oud:f=>ks(f,1.5,0.5,0.6),harpsi:f=>ks(f,1.7,0.82,0),
    piano:f=>{const p=[];for(let k=1;k<=8;k++)p.push([k*Math.sqrt(1+0.0004*k*k),0.5/Math.pow(k,1.5),3.2/Math.pow(k,0.6)]);return add(f,p,3.4,0.006)},
    epiano:f=>add(f,[[1,0.5,2.6],[2,0.12,1.4],[4,0.1,0.25],[7,0.04,0.12]],2.8,0.004),
    bell:f=>add(f,[[0.5,0.25,6],[1,0.4,5],[1.19,0.3,3.5],[1.5,0.2,2.6],[2,0.25,2.2],[2.51,0.12,1.4],[3.01,0.1,1]],6.5,0.004)
  };
  const GAIN={lyre:.2,harp:.2,guqin:.28,oud:.24,harpsi:.11,piano:.3,epiano:.3,bell:.22};
  function note(inst,midi,t,vel,p,dest){if(!ctx)return;if(!INST[inst])return sus(inst,midi,t,0.5,vel);const key=inst+midi;const c=cache[key]||(cache[key]=INST[inst](mtof(midi)));
    const s=src(c.buf);s.playbackRate.value=c.rate;const g=G((GAIN[inst]||.2)*(vel==null?0.7:vel),pan(p||0,dest||musG));s.connect(g);if(rev){const r=G(0.35,rev);g.connect(r)}s.start(t);
    if(inst==="oud"){const s2=src(c.buf,false,g);s2.playbackRate.value=c.rate*1.004;s2.start(t+0.012)}}
  // sustained voices (horn, reed, pad)
  function sus(type,midi,t,dur,vel){if(!ctx)return;const f=mtof(midi),g=G(0,musG);if(rev)g.connect(G(0.5,rev));const lp=F("lowpass",type==="horn"?f*3.2:type==="pad"?f*2.2:f*5,0.7,g);
    const a=type==="pad"?dur*0.35:0.08,v=(vel||0.6)*(type==="pad"?0.05:0.07);
    [1,type==="pad"?1.005:0.997].forEach(dt=>{const o=ctx.createOscillator();o.type=type==="pad"?"triangle":"sawtooth";o.frequency.value=f*dt;o.connect(lp);o.start(t);o.stop(t+dur+1.2)});
    g.gain.setValueAtTime(0,t);g.gain.linearRampToValueAtTime(v,t+a);g.gain.setValueAtTime(v,t+dur);g.gain.setTargetAtTime(0,t+dur,type==="pad"?0.6:0.12)}
  function drum(t,v,hi){if(!ctx)return;const o=ctx.createOscillator(),g=G(0,musG);if(rev)g.connect(G(0.3,rev));o.frequency.setValueAtTime(hi?190:95,t);o.frequency.exponentialRampToValueAtTime(hi?120:48,t+0.18);g.gain.setValueAtTime(v,t);g.gain.exponentialRampToValueAtTime(0.001,t+(hi?0.16:0.4));o.connect(g);o.start(t);o.stop(t+0.5);
    if(hi){const s=src(wb),x=G(0,musG);x.gain.setValueAtTime(v*0.5,t);x.gain.exponentialRampToValueAtTime(0.001,t+0.09);s.connect(F("highpass",1800,0,x));s.start(t);s.stop(t+0.12)}}
  // ---------- music: three ways of playing ----------
  let motif=null;
  function phrase(t){const beat=60/E.bpm,top=E.mode.length+3;let tt=t;
    if(Math.random()<0.7)note(E.inst,E.root-12,t,0.55,-0.2);
    let m;if(motif&&Math.random()<0.6){const sh=pick([0,0,1,2,-1]);m=motif.map(x=>[x[0]+sh,x[1]])}
    else{m=[];let d=pick([0,2,4,E.mode.length]);const n=5+Math.floor(Math.random()*4);for(let i=0;i<n;i++){m.push([d,pick([0.5,0.5,1,1,1.5,2])]);d=Math.max(0,Math.min(top,d+pick([-2,-1,-1,1,1,2])))}motif=m}
    const last=m.length-1;m.forEach((x,i)=>{let d=x[0];if(i===last){const n=E.mode.length;d=[0,n===5?3:4,n].reduce((a,b)=>Math.abs(b-x[0])<Math.abs(a-x[0])?b:a)}
      const midi=E.root+sn(d);note(E.inst,midi,tt,i===last?0.8:R(0.5,0.85),R(-0.25,0.25));if(i===last&&Math.random()<0.5)note(E.inst,midi-(E.mode.length===5?5:7),tt+0.03,0.45,-0.15);tt+=x[1]*beat*R(0.96,1.06)});
    return tt+R(E.gap[0],E.gap[1])}
  function arp(t){const beat=60/E.bpm,prog=pick(E.prog),sw=E.inst==="piano"?0.06:0;let mel=4+Math.floor(Math.random()*3);
    prog.forEach((r,b)=>{const t0=t+b*4*beat,ch=[r,r+2,r+4].concat(E.sevenths?[r+6]:[r+7]),lastBar=b===prog.length-1;
      note(E.inst,E.root-12+sn(r)-(sn(r)>6?12:0),t0,0.75,-0.25);
      if(E.drum)for(let k=0;k<4;k++){drum(t0+k*beat,0.07,k%2);if(k===3)drum(t0+k*beat+beat*0.5,0.05,1)}
      if(lastBar){ch.slice(0,3).forEach((d,i)=>note(E.inst,E.root+sn(d),t0+i*0.05,0.6,R(-0.2,0.2)));note(E.inst,E.root+12+sn(r),t0+0.16,0.8,0.2);return}
      for(let k=0;k<8;k++){if(E.inst==="piano"&&k%2&&Math.random()<0.45)continue;const d=ch[[0,1,2,3,2,1,2,1][k]];note(E.inst,E.root+sn(d),t0+k*beat/2+(k%2?sw:0),k%4===0?0.6:R(0.3,0.5),R(-0.2,0.2))}
      for(let k=0;k<4;k++){if(Math.random()<0.3)continue;const tgt=pick(ch)+E.mode.length;mel+= Math.sign(tgt-mel)*pick([0,1,1,2]);note(E.inst,E.root+sn(mel),t0+k*beat+(Math.random()<0.25?beat/2:0),R(0.55,0.85),0.25)}});
    return t+prog.length*4*beat+R(E.gap[0],E.gap[1])}
  let padI=0;
  function pad(t){const ch=[[0,2,4],[3,5,7],[1,3,5],[2,4,6]][padI++%4],dur=R(7,9);ch.forEach(d=>sus("pad",E.root-12+sn(d),t,dur,0.6));sus("pad",E.root-24+sn(ch[0]),t,dur,0.8);
    const n=2+Math.floor(Math.random()*4);for(let i=0;i<n;i++)note(E.inst,E.root+sn(pick(ch)+pick([0,5,5])),t+1+i*R(0.8,1.7),R(0.4,0.8),R(-0.4,0.4));return t+dur+R(E.gap[0],E.gap[1])}
  function march(t){const beat=60/E.bpm;for(let b=0;b<8;b++){drum(t+b*beat,b%4===0?0.16:0.08);if(b%4===2)drum(t+b*beat+beat/2,0.05)}
    if(Math.random()<0.55){let tt=t+beat*2;[[0,2],[4,1],[7,3]].slice(0,2+Math.floor(Math.random()*2)).forEach(x=>{sus("horn",E.root-12+sn(x[0]),tt,x[1]*beat*0.9,0.7);tt+=x[1]*beat})}
    else note("lyre",E.root+sn(pick([0,2,4])),t+beat,0.5);
    return t+8*beat+R(E.gap[0],E.gap[1])}
  const STYLE={phrase,arp,pad,march};
  function sched(){if(!ctx||ctx.state!=="running")return;const now=ctx.currentTime;
    if(mT<now)mT=now+0.2;if(mT<now+0.5)mT=STYLE[E.style](mT);
    if(tense>0.02){if(tT<now)tT=now+0.1;const per=60/(64+56*tense);while(tT<now+0.5){drum(tT,0.1+0.14*tense);drum(tT+per*0.28,0.05+0.08*tense);tT+=per}}}
  // ---------- ambience ----------
  function wind(v){const g=G(v,ambG),f=F("lowpass",380,0,g),s=src(nb,true,f);const l=ctx.createOscillator();l.frequency.value=0.07;const lg=ctx.createGain();lg.gain.value=v*0.5;l.connect(lg);lg.connect(g.gain);const l2=ctx.createOscillator();l2.frequency.value=0.031;const l2g=ctx.createGain();l2g.gain.value=140;l2.connect(l2g);l2g.connect(f.frequency);s.start();l.start();l2.start()}
  function birds(rate){setInterval(()=>{if(!ctx||ctx.state!=="running"||Math.random()>rate)return;const t=ctx.currentTime,n=2+Math.floor(Math.random()*4),base=R(2200,3800),p=pan(R(-0.8,0.8),ambG),up=Math.random()<0.6;
      for(let k=0;k<n;k++){const o=ctx.createOscillator(),g=G(0,p),tt=t+k*R(0.1,0.16);o.frequency.setValueAtTime(base,tt);o.frequency.exponentialRampToValueAtTime(base*(up?R(1.25,1.7):R(0.6,0.85)),tt+0.08);g.gain.setValueAtTime(0,tt);g.gain.linearRampToValueAtTime(0.014,tt+0.02);g.gain.linearRampToValueAtTime(0,tt+0.1);if(rev)g.connect(G(0.6,rev));o.connect(g);o.start(tt);o.stop(tt+0.12)}},1700)}
  function cicada(v){const g=G(0,ambG),bp=F("bandpass",5200,9,g),s=src(wl,true,bp);const am=ctx.createOscillator();am.type="square";am.frequency.value=11;const ag=ctx.createGain();ag.gain.value=v*0.5;am.connect(ag);ag.connect(g.gain);g.gain.value=v*0.5;
    const sw=ctx.createOscillator();sw.frequency.value=0.09;const sg=ctx.createGain();sg.gain.value=v*0.45;sw.connect(sg);sg.connect(g.gain);s.start();am.start();sw.start()}
  function water(v){const g=G(v,pan(0.3,ambG));[[1300,0.8,1],[3200,1.2,0.5]].forEach(([f,q,a],i)=>{const x=G(a,g),bp=F("bandpass",f,q,x),s=src(wl,true,bp);const l=ctx.createOscillator();l.frequency.value=[3.1,7.3][i];const lg=ctx.createGain();lg.gain.value=a*0.35;l.connect(lg);lg.connect(x.gain);s.start(i*0.37);l.start()})}
  function rain(v){const g=G(v,ambG);src(wl,true,F("highpass",2600,0,g)).start();src(nb,true,F("lowpass",500,0,G(v*4,ambG))).start(0.5);
    setInterval(()=>{if(!ctx||ctx.state!=="running")return;const t=ctx.currentTime+Math.random()*0.2,o=ctx.createOscillator(),dg=G(0,pan(R(-1,1),ambG));o.frequency.setValueAtTime(R(900,2200),t);o.frequency.exponentialRampToValueAtTime(R(300,600),t+0.03);dg.gain.setValueAtTime(v*0.5,t);dg.gain.exponentialRampToValueAtTime(0.0005,t+0.05);o.connect(dg);o.start(t);o.stop(t+0.06)},230)}
  const VOW=[[730,1090],[270,2290],[570,840],[440,1020],[300,870],[530,1840],[660,1720]];
  function murmur(v){murG=G(v*crowdAmt,ambG);murG._v=v;const lp=F("lowpass",2400,0,murG);if(rev)lp.connect(G(0.5,rev));
    for(let i=0;i<5;i++){const f0=R(95,215),o=ctx.createOscillator();o.type="sawtooth";o.frequency.value=f0;const vg=G(0,pan(R(-0.9,0.9),lp)),f1=F("bandpass",600,4,vg),f2=F("bandpass",1400,7,vg);o.connect(f1);o.connect(f2);o.start();
      (function syl(){let d;if(ctx.state==="running"){const t=ctx.currentTime;if(Math.random()<0.72){const w=pick(VOW);d=R(0.11,0.27);f1.frequency.setTargetAtTime(w[0],t,0.03);f2.frequency.setTargetAtTime(w[1],t,0.03);o.frequency.setTargetAtTime(f0*R(0.88,1.18),t,0.05);vg.gain.setTargetAtTime(R(0.3,1),t,0.02);vg.gain.setTargetAtTime(0.04,t+d*0.7,0.03)}else{d=R(0.3,1.6);vg.gain.setTargetAtTime(0,t,0.05)}}else d=1;setTimeout(syl,d*1000)})()}}
  function clack(t,p){const s=src(wb),g=G(0,p);g.gain.setValueAtTime(0.05,t);g.gain.exponentialRampToValueAtTime(0.0005,t+0.035);s.connect(F("bandpass",R(2300,3000),2,g));s.start(t);s.stop(t+0.05);const o=ctx.createOscillator(),og=G(0,p);o.frequency.value=170;og.gain.setValueAtTime(0.04,t);og.gain.exponentialRampToValueAtTime(0.0005,t+0.03);o.connect(og);o.start(t);o.stop(t+0.04)}
  function typew(){const p=pan(-0.5,ambG);
    (function burst(){if(ctx.state==="running"){let t=ctx.currentTime+0.05;const n=3+Math.floor(Math.random()*12);for(let i=0;i<n;i++){clack(t,p);t+=R(0.09,0.17)+(Math.random()<0.12?0.25:0)}
      if(Math.random()<0.15){const o=ctx.createOscillator(),g=G(0,p);o.frequency.value=2100;g.gain.setValueAtTime(0.02,t+0.1);g.gain.exponentialRampToValueAtTime(0.0003,t+0.9);o.connect(g);o.start(t+0.1);o.stop(t+1)}}
      setTimeout(burst,R(1800,6500))})()}
  function bells(lo,hi,midi){(function ring(){setTimeout(()=>{if(ctx.state==="running"){const t=ctx.currentTime+0.1,n=1+Math.floor(Math.random()*4);for(let i=0;i<n;i++)note("bell",midi,t+i*2.1,0.22,0.5,ambG)}ring()},R(lo,hi)*1000)})()}
  function anvil(){(function go(){setTimeout(()=>{if(ctx.state==="running"){let t=ctx.currentTime+0.1;const p=pan(0.6,ambG),n=3+Math.floor(Math.random()*5);for(let i=0;i<n;i++){[2350,3140,4720].forEach((f,k)=>{const o=ctx.createOscillator(),g=G(0,p);o.frequency.value=f*R(0.995,1.005);g.gain.setValueAtTime([0.012,0.008,0.004][k],t);g.gain.exponentialRampToValueAtTime(0.0002,t+0.22);if(rev)g.connect(G(0.8,rev));o.connect(g);o.start(t);o.stop(t+0.25)});t+=i%3===2?0.75:0.42}}go()},R(6,18)*1000)})()}
  function hum(v){src(nb,true,F("lowpass",170,0,G(v*3,ambG))).start();
    (function car(){setTimeout(()=>{if(ctx.state==="running"){const t=ctx.currentTime,d=R(4,7),g=G(0,pan(R(-0.6,0.6),ambG)),bp=F("bandpass",300,0.6,g),s=src(nb,true,bp);g.gain.setValueAtTime(0,t);g.gain.linearRampToValueAtTime(v*2.5,t+d*0.5);g.gain.linearRampToValueAtTime(0,t+d);bp.frequency.setValueAtTime(260,t);bp.frequency.linearRampToValueAtTime(700,t+d*0.5);bp.frequency.linearRampToValueAtTime(240,t+d);s.start(t);s.stop(t+d+0.1)}car()},R(7,20)*1000)})()}
  function crackle(){if(ctx&&ctx.state==="running"&&fireAmt>0.05){const t=ctx.currentTime,s=src(wb),g=G(0,sfxG);g.gain.setValueAtTime(0,t);g.gain.linearRampToValueAtTime((0.1*Math.random()+0.03)*fireAmt,t+0.003);g.gain.exponentialRampToValueAtTime(0.0001,t+0.06);s.connect(F("highpass",R(1500,4500),0,g));s.start(t);s.stop(t+0.1)}setTimeout(crackle,90+Math.random()*500)}
  // ---------- start ----------
  function start(){
    if(ctx){if(ctx.state!=="running"&&!document.hidden)ctx.resume();return}
    try{ctx=new (window.AudioContext||window.webkitAudioContext)()}catch(e){ctx=null;return}
    sr=ctx.sampleRate;master=ctx.createGain();master.gain.value=on?0.9:0;master.connect(ctx.destination);
    const comp=ctx.createDynamicsCompressor();comp.threshold.value=-14;comp.ratio.value=5;const mk=ctx.createGain();mk.gain.value=2.2;comp.connect(mk);mk.connect(master);bus=comp;
    musG=G(0.85);ambG=G(1);sfxG=G(1);
    wb=mkBuf(0.3,d=>{for(let i=0;i<d.length;i++)d[i]=Math.random()*2-1});
    wl=mkBuf(2.5,d=>{for(let i=0;i<d.length;i++)d[i]=Math.random()*2-1});
    nb=mkBuf(4,d=>{let l=0;for(let i=0;i<d.length;i++){const w=Math.random()*2-1;l=(l+0.02*w)/1.02;d[i]=l*3.5}});
    try{rev=ctx.createConvolver();const L=Math.floor(sr*2.4),ir=ctx.createBuffer(2,L,sr);for(let c=0;c<2;c++){const d=ir.getChannelData(c);for(let i=0;i<L;i++)d[i]=(Math.random()*2-1)*Math.pow(1-i/L,3.2)*(i<sr*0.01?i/(sr*0.01):1)}rev.buffer=ir;rev.connect(G(0.5))}catch(e){rev=null}
    const A=E.amb||{};
    if(A.wind)wind(A.wind);if(A.birds)birds(A.birds);if(A.cicada)cicada(A.cicada);if(A.water)water(A.water);if(A.rain)rain(A.rain);
    if(A.murmur)murmur(A.murmur);if(A.typew)typew();if(A.bell)bells(A.bell[0],A.bell[1],A.bell[2]);if(A.anvil)anvil();if(A.hum)hum(A.hum);
    mT=ctx.currentTime+2.5;setInterval(sched,200);setTimeout(crackle,500);
    document.addEventListener("visibilitychange",()=>{if(!ctx)return;if(document.hidden)ctx.suspend();else ctx.resume()});
  }
  function hash(s){let h=7;for(let i=0;i<s.length;i++)h=(h*31+s.charCodeAt(i))>>>0;return h}
  const STEP={stone:[650,0.09,0.09],wood:[300,0.11,0.12],gravel:[1500,0.07,0.13],grass:[900,0.05,0.1]};
  return{start,
    fire(a){fireAmt=a},
    toggle(){on=!on;if(master)master.gain.setTargetAtTime(on?0.9:0,ctx.currentTime,0.1);return on},
    tension(a){tense=Math.max(0,Math.min(1,a||0))},
    crowd(a){crowdAmt=a;if(murG)murG.gain.setTargetAtTime(murG._v*a,ctx.currentTime,0.4)},
    splash(v){if(!ctx)return;const t=ctx.currentTime;[[900,.8,.16],[2600,.7,.09]].forEach(([f,q,d],i)=>{const g=G(0,sfxG),b=F('bandpass',f*R(.8,1.25),q,g),s=src(wl,false,b);g.gain.setValueAtTime(.0001,t);g.gain.linearRampToValueAtTime(v*(i?.5:.8),t+.015);g.gain.exponentialRampToValueAtTime(.001,t+d+v*.22);s.start(t,Math.random());s.stop(t+.6)})},
    step(){if(!ctx)return;const t=ctx.currentTime,[fq,v,d]=STEP[E.surface]||STEP.stone,s=src(wb),g=G(0,sfxG);g.gain.setValueAtTime(v*R(0.7,1.1),t);g.gain.exponentialRampToValueAtTime(0.001,t+d);
      s.connect(F(E.surface==="gravel"?"bandpass":"lowpass",fq*R(0.8,1.25),E.surface==="wood"?3:0.7,g));s.start(t);s.stop(t+d+0.03)},
    // one blip per few letters; every speaker has a pitch of their own, the narrator only ticks
    tick(who){if(!ctx||!on)return;const t=ctx.currentTime;
      if(!who){if(t-lastTick<0.07)return;lastTick=t;const o=ctx.createOscillator();o.frequency.value=1400+Math.random()*200;const g=G(0,sfxG);g.gain.setValueAtTime(0.006,t);g.gain.exponentialRampToValueAtTime(0.0001,t+0.03);o.connect(g);o.start(t);o.stop(t+0.04);return}
      if(t-lastVoice<0.082)return;lastVoice=t;const h=hash(who),f0=105+(h%13)*11,f=f0*Math.pow(2,pick([0,0,2,3,5,-2])/12),w=VOW[(h+Math.floor(Math.random()*4))%VOW.length];
      const o=ctx.createOscillator();o.type="sawtooth";o.frequency.setValueAtTime(f,t);o.frequency.linearRampToValueAtTime(f*R(0.94,1.05),t+0.07);const g=G(0,sfxG);g.gain.setValueAtTime(0,t);g.gain.linearRampToValueAtTime(0.11,t+0.012);g.gain.setTargetAtTime(0,t+0.045,0.018);
      o.connect(F("bandpass",w[0],3,g));o.connect(F("bandpass",w[1],5,G(0.5,g)));o.start(t);o.stop(t+0.14)},
    click(){if(ctx)note(E.inst,E.root+sn(4),ctx.currentTime,0.35,0,sfxG)},
    thud(){if(!ctx)return;const t=ctx.currentTime;const o=ctx.createOscillator();o.frequency.setValueAtTime(140,t);o.frequency.exponentialRampToValueAtTime(50,t+0.25);const g=G(0,sfxG);g.gain.setValueAtTime(0.25,t);g.gain.exponentialRampToValueAtTime(0.001,t+0.3);o.connect(g);o.start(t);o.stop(t+0.35)},
    chime(small){if(!ctx)return;const t=ctx.currentTime,n=E.mode.length;(small?[4%n+(n===5?-1:0),n]:[0,2,n===5?3:4,n]).forEach((d,i)=>note(E.inst==="horn"?"lyre":E.inst,E.root+sn(d),t+i*0.12,0.8,0,sfxG))},
    sting(kind){if(!ctx)return;const t=ctx.currentTime,n=E.mode.length,I=E.inst==="horn"?"lyre":E.inst,fifth=n===5?3:4;
      if(kind==="lose"){[fifth,2,0].forEach((d,i)=>note(I,E.root-12+sn(d),t+i*0.22,0.8,0,sfxG));drum(t+0.66,0.2);return}
      if(kind==="objection"){drum(t,0.3);drum(t+0.02,0.2,1);[0,fifth,n].forEach(d=>note(I,E.root+sn(d),t+0.03,0.9,0,sfxG));return}
      const up=kind==="win"?[0,2,fifth,n,n+2,n+fifth]:[0,fifth,n];up.forEach((d,i)=>note(I,E.root+sn(d),t+i*0.085,0.85,0,sfxG));if(kind==="win"){drum(t+up.length*0.085,0.22);[0,fifth,n].forEach(d=>note(I,E.root+sn(d),t+up.length*0.085,0.9,0,sfxG))}},
    _dbg(){return{ctx,master,bus,E,note,musG}}
  };
})();

/* ======================= WORLD ======================= */
if(!window.THREE){$("note").textContent="3D couldn’t load. Check your connection and reload.";throw new Error("no three")}
const canvas=$("gl");
const R=new THREE.WebGLRenderer({canvas,antialias:true,powerPreference:"high-performance"});
let DPR=Math.min(devicePixelRatio||1,1.75);
R.setPixelRatio(DPR);R.outputEncoding=THREE.sRGBEncoding;R.toneMapping=THREE.ACESFilmicToneMapping;
R.shadowMap.enabled=true;R.shadowMap.type=THREE.PCFSoftShadowMap;
const scene=new THREE.Scene();
scene.fog=new THREE.Fog(0xcfe9f7,70,190);
const camera=new THREE.PerspectiveCamera(55,1,0.22,800);
function rnd(a,b){return a+Math.random()*(b-a)}

// ---------- soft, toy-like materials ----------
function mat(c,r=0.75,extra){const e=Object.assign({},extra||{});delete e.flatShading;return new THREE.MeshStandardMaterial(Object.assign({color:c,roughness:r,metalness:0,envMapIntensity:0.55},e))}
function tex(size,draw,rep){const c=document.createElement("canvas");c.width=c.height=size;draw(c.getContext("2d"),size);const t=new THREE.CanvasTexture(c);t.encoding=THREE.sRGBEncoding;t.wrapS=t.wrapT=THREE.RepeatWrapping;if(rep)t.repeat.set(rep[0],rep[1]);t.anisotropy=8;t.userData.cv=c;return t}
const M={};
M.grass=mat(0x8ccf5a,0.95,{map:tex(256,(g,S)=>{g.fillStyle="#9bd86a";g.fillRect(0,0,S,S);for(let i=0;i<900;i++){g.fillStyle=["#8ccf5a","#a6e07a","#7fc452"][i%3];g.beginPath();g.ellipse(Math.random()*S,Math.random()*S,rnd(3,8),rnd(2,5),Math.random()*3,0,6.3);g.fill()}},[40,40])});
M.plaza=mat(0xffffff,0.85,{map:tex(512,(g,S)=>{g.fillStyle="#d9c9a8";g.fillRect(0,0,S,S);const n=8,w=S/n;for(let y=0;y<n;y++)for(let x=0;x<n;x++){const o=(y%2)*w/2;g.fillStyle=`hsl(${rnd(34,42)},${rnd(35,48)}%,${rnd(80,88)}%)`;g.beginPath();if(g.roundRect)g.roundRect(x*w+o+3,y*w+3,w-6,w-6,10);else g.rect(x*w+o+3,y*w+3,w-6,w-6);g.fill();if(o&&x===n-1){g.beginPath();if(g.roundRect)g.roundRect(-w/2+3,y*w+3,w-6,w-6,10);else g.rect(-w/2+3,y*w+3,w-6,w-6);g.fill()}}},[16,16])});
M.path=mat(0xf0dca8,0.95);
M.marble=mat(0xf6f1e7,0.55);
M.column=mat(0xf8f3ea,0.5,{map:tex(256,(g,S)=>{g.fillStyle="#f8f3ea";g.fillRect(0,0,S,S);const f=S/12;for(let i=0;i<12;i++){const gr=g.createLinearGradient(i*f,0,i*f+f,0);gr.addColorStop(0,"#ddd3c2");gr.addColorStop(.5,"#ffffff");gr.addColorStop(1,"#ddd3c2");g.fillStyle=gr;g.fillRect(i*f,0,f,S)}})});
M.coral=mat(0xe8826a,0.8);M.cream=mat(0xf6e3c2,0.85);M.sky=mat(0x7cc3e8,0.7);M.gold=mat(0xf2c14e,0.45,{metalness:0.2});
M.tile=mat(0xe06a43,0.7,{map:tex(256,(g,S)=>{g.fillStyle="#d95f3b";g.fillRect(0,0,S,S);const r=S/6,c=S/8;for(let y=0;y<6;y++)for(let x=0;x<8;x++){const ox=(y%2)*c/2;const gr=g.createLinearGradient(0,y*r,0,y*r+r);gr.addColorStop(0,"#f08a5d");gr.addColorStop(1,"#c9512f");g.fillStyle=gr;g.beginPath();if(g.roundRect)g.roundRect(x*c+ox+2,y*r+2,c-4,r-3,8);else g.rect(x*c+ox+2,y*r+2,c-4,r-3);g.fill()}},[4,2])});
M.wood=mat(0xa8713f,0.8);M.darkwood=mat(0x6e4626,0.85);M.leaf=mat(0x5fb548,0.9);M.leaf2=mat(0x7ccb55,0.9);M.trunk=mat(0x8a5a32,0.9);
M.cloth=mat(0xe8826a,0.95,{side:THREE.DoubleSide});M.cloth2=mat(0x6fb7e0,0.95,{side:THREE.DoubleSide});M.cloth3=mat(0xf2c14e,0.95,{side:THREE.DoubleSide});
M.bronze=mat(0x7a5530,0.62,{metalness:0.55});M.clay=mat(0xe58a4e,0.7);M.blackclay=mat(0x2b2523,0.45);M.water=mat(0x5fc3e8,0.15,{transparent:true,opacity:0.85});M.rock=mat(0xc9b99a,0.95);

const colliders={box:[],circ:[]};const floors=[];
function addBox(x0,x1,z0,z1){colliders.box.push([Math.min(x0,x1),Math.max(x0,x1),Math.min(z0,z1),Math.max(z0,z1)])}
function mesh(geo,m,x,y,z,cast=true,rec=true,parent){const o=new THREE.Mesh(geo,m);o.position.set(x,y,z);o.castShadow=cast;o.receiveShadow=rec;(parent||scene).add(o);return o}
function uvScale(geo,su,sv){const uv=geo.attributes.uv;for(let i=0;i<uv.count;i++)uv.setXY(i,uv.getX(i)*su,uv.getY(i)*sv);return geo}
function rbox(w,h,d,r){// rounded box
  const s=new THREE.Shape(),x=-w/2,y=-h/2;r=Math.min(r,w/2,h/2);s.moveTo(x+r,y);s.lineTo(x+w-r,y);s.quadraticCurveTo(x+w,y,x+w,y+r);s.lineTo(x+w,y+h-r);s.quadraticCurveTo(x+w,y+h,x+w-r,y+h);s.lineTo(x+r,y+h);s.quadraticCurveTo(x,y+h,x,y+h-r);s.lineTo(x,y+r);s.quadraticCurveTo(x,y,x+r,y);
  const g=new THREE.ExtrudeGeometry(s,{depth:d-r*2,bevelEnabled:true,bevelSegments:3,bevelSize:r,bevelThickness:r,curveSegments:6});g.translate(0,0,-(d-r*2)/2);return g}
// floors are platforms: the last 0.7 m inside each edge is a ramp (so steps are climbed, not jumped); f.fn gives a shaped deck (bridges)
function floorAt(x,z){let h=0;for(const f of floors)if(x>f.minx&&x<f.maxx&&z>f.minz&&z<f.maxz){const v=f.fn?f.fn(x,z):f.h*Math.min(1,Math.min(x-f.minx,f.maxx-x,z-f.minz,f.maxz-z)/(f.ramp||0.7));if(v>h)h=v}return h}

// ---------- sky, sun and clouds ----------
const LP=Object.assign({sun:[0xfff0d8,2.2],dir:[.55,.5,.66],hemi:[0xdcefff,0xa89270,.35],zen:[.30,.60,.95],hor:[.86,.92,.97],fog:[0xd6e6f2,.006],exp:1.0},({athens:{sun:[0xffd29a,3.0],dir:[.72,.3,.5],hemi:[0xbcd6ff,0x86a65c,.34],zen:[.22,.48,.9],hor:[.9,.9,.84],fog:[0xe3e6e4,.0022],exp:0.74},rome:{sun:[0xffe6c4,2.7],dir:[-.5,.3,-.55],hemi:[0xcfe2ff,0xc4ccd8,.5],zen:[.30,.52,.86],hor:[.88,.92,.96],fog:[0xdbe6f0,.0035],exp:0.86},paris1791:{sun:[0xffd6a0,2.8],dir:[.6,.42,.55],hemi:[0xdce8f6,0xb09a78,.4],zen:[.25,.5,.88],hor:[.94,.9,.82],fog:[0xe6dccb,.0045],exp:0.8},paris1943:{sun:[0xffd2a0,2.1],dir:[-.62,.17,.42],hemi:[0xc4d0e2,0x6a6870,.5],zen:[.28,.38,.58],hor:[.88,.84,.8],fog:[0xb8b8bc,.013],exp:0.82},jerusalem:{sun:[0xfff2e0,2.4],dir:[.45,.6,.4],hemi:[0xe8f0ff,0xd8c8a0,.3],zen:[.2,.45,.88],hor:[.86,.9,.95],fog:[0xf0eadc,.004],exp:0.68},liang:{sun:[0xffe0b0,2.5],dir:[.58,.4,.5],hemi:[0xe4ecf2,0xb8a078,.35],zen:[.3,.52,.86],hor:[.95,.9,.8],fog:[0xe8dcc4,.006],exp:0.8},cordoba:{sun:[0xfff0d8,2.8],dir:[.5,.62,.45],hemi:[0xe8f0ff,0xd8c09a,.32],zen:[.22,.48,.9],hor:[.92,.9,.86],fog:[0xf0e6d4,.004],exp:0.72},konigsberg:{sun:[0xffe2b8,2.5],dir:[.62,.36,.48],hemi:[0xdde8f5,0xa08a6a,.35],zen:[.3,.5,.85],hor:[.94,.9,.82],fog:[0xdcd8cc,.006],exp:0.82},school:{sun:[0xffd8a0,2.4],dir:[.62,.34,.5],hemi:[0xdfeeff,0xb0a070,.35],zen:[.28,.52,.9],hor:[.98,.88,.72],fog:[0xeadcc0,.004],exp:0.85},today:{sun:[0xffad66,2.8],dir:[.78,.2,.3],hemi:[0xd8e0ff,0xb09070,.4],zen:[.28,.42,.78],hor:[1,.8,.6],fog:[0xf2c9a2,.008],exp:1.0}})[ERA.key]||{});R.toneMappingExposure=LP.exp*0.62;scene.fog=new THREE.FogExp2(LP.fog[0],LP.fog[1]*0.6);
const SKYMAT=new THREE.ShaderMaterial({uniforms:{zen:{value:new THREE.Vector3(...LP.zen)},hor:{value:new THREE.Vector3(...LP.hor)},sd:{value:new THREE.Vector3(...LP.dir).normalize()},sc:{value:new THREE.Color(LP.sun[0])}},side:THREE.BackSide,depthWrite:false,fog:false,
  vertexShader:"varying vec3 vP;void main(){vP=normalize(position);gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}",
  fragmentShader:"uniform vec3 zen,hor,sd,sc;varying vec3 vP;void main(){float h=clamp(vP.y,-.1,1.);vec3 c=mix(hor,zen,pow(max(h,0.),.6));float d=max(dot(sd,vP),0.);c+=sc*(pow(d,900.)*6.+pow(d,40.)*.35+pow(d,6.)*.12);c=mix(c,hor*.8,smoothstep(.0,-.1,vP.y));gl_FragColor=vec4(c,1.);}"});
scene.add(new THREE.Mesh(new THREE.SphereGeometry(600,32,16),SKYMAT));
{const es=new THREE.Scene();es.add(new THREE.Mesh(new THREE.SphereGeometry(50,32,16),SKYMAT));const gnd=new THREE.Mesh(new THREE.CircleGeometry(49,24),new THREE.MeshBasicMaterial({color:new THREE.Color(LP.hemi[1]).multiplyScalar(.7)}));gnd.rotation.x=-Math.PI/2;gnd.position.y=-2;es.add(gnd);const pm=new THREE.PMREMGenerator(R);scene.environment=pm.fromScene(es,0.02).texture;pm.dispose()}
function gradTex(stops,size=128){const c=document.createElement("canvas");c.width=c.height=size;const g=c.getContext("2d");const r=g.createRadialGradient(size/2,size/2,0,size/2,size/2,size/2);stops.forEach(s=>r.addColorStop(s[0],s[1]));g.fillStyle=r;g.fillRect(0,0,size,size);const t=new THREE.CanvasTexture(c);t.encoding=THREE.sRGBEncoding;return t}
const glowTex=gradTex([[0,"rgba(255,255,255,1)"],[.25,"rgba(255,220,160,.8)"],[1,"rgba(255,140,40,0)"]]);
const softTex=gradTex([[0,"rgba(0,0,0,.45)"],[.6,"rgba(0,0,0,.2)"],[1,"rgba(0,0,0,0)"]]);
const cloudTex=gradTex([[0,"rgba(255,255,255,1)"],[.55,"rgba(255,255,255,.9)"],[1,"rgba(255,255,255,0)"]]);
const clouds=new THREE.Group();scene.add(clouds);
for(let i=0;i<16;i++){const a=Math.random()*6.28,r=rnd(180,320),y=rnd(70,150);const cg=new THREE.Group();cg.position.set(Math.cos(a)*r,y,Math.sin(a)*r);
  for(let k=0;k<5;k++){const s=new THREE.Sprite(new THREE.SpriteMaterial({map:cloudTex,fog:false,depthWrite:false,transparent:true,opacity:0.95,color:new THREE.Color(...LP.hor).lerp(new THREE.Color(1,1,1),.5)}));s.position.set(rnd(-25,25),rnd(-5,6),rnd(-8,8));const sc=rnd(28,48);s.scale.set(sc,sc*0.62,1);cg.add(s)}clouds.add(cg)}
const moonPos=new THREE.Vector3(...LP.dir).normalize().multiplyScalar(500); // the sun (kept the old name)

// ---------- light ----------
scene.add(new THREE.HemisphereLight(LP.hemi[0],LP.hemi[1],LP.hemi[2]*0.6));
const moonL=new THREE.DirectionalLight(LP.sun[0],LP.sun[1]);moonL.castShadow=true;moonL.shadow.mapSize.set(2048,2048);
Object.assign(moonL.shadow.camera,{left:-30,right:30,top:30,bottom:-30,near:10,far:140});moonL.shadow.bias=-0.0035;moonL.shadow.normalBias=0.05;moonL.shadow.radius=2;moonL.shadow.radius=4;scene.add(moonL);scene.add(moonL.target);
// more than one light: a cool rim from behind the sun, a warm bounce from the side; and in dim eras the nearest lamps really shine
{const rim=new THREE.DirectionalLight(0xbfd4ff,LP.sun[1]*0.12);rim.position.set(-LP.dir[0]*100,LP.dir[1]*70+25,-LP.dir[2]*100);scene.add(rim);
 const bounce=new THREE.DirectionalLight(LP.hemi[1],LP.sun[1]*0.05);bounce.position.set(LP.dir[2]*100,12,-LP.dir[0]*100);scene.add(bounce)}
function lampLights(){if(typeof LAMPS==="undefined"||!LAMPS.length)return;const dim=LP.sun[1]<1.6;LAMPS.slice().sort((a,b)=>Math.hypot(a[0]-ERA.start[0],a[1]-ERA.start[1])-Math.hypot(b[0]-ERA.start[0],b[1]-ERA.start[1])).slice(0,dim?4:2).forEach(l=>{const p=new THREE.PointLight(0xffc27a,dim?0.45:0.25,dim?10:8,2);p.position.set(l[0],l[2]-0.3,l[1]);scene.add(p)})}


// ---------- ground: grass, a stone plaza and sandy paths ----------

// ---------- buildings (chunky, rounded, bright) ----------
// little houses all around
function house(x,z,w,d,h,rot){bldg({x,z,rot,w:w+1.5,d:d+1,floors:h>3.7?2:1,style:"greek",col:[0xe8dcc4,0xdcc8a8,0xe4d2b2,0xd6c3a0][Math.floor(Math.random()*4)],sides:false})}
// market stalls with striped awnings
const stripe=(a,b)=>mat(0xffffff,0.9,{side:THREE.DoubleSide,map:tex(64,(g,S)=>{for(let i=0;i<8;i++){g.fillStyle=i%2?a:b;g.fillRect(i*S/8,0,S/8,S)}})});
var STALLS=[];function stall(x,z,rot,a,b){STALLS.push([x,z,rot]);const g=new THREE.Group();g.position.set(x,0,z);g.rotation.y=rot;scene.add(g);
  for(const [px,pz] of [[-1.2,-0.8],[1.2,-0.8],[-1.2,0.8],[1.2,0.8]]){const p=new THREE.Mesh(new THREE.CylinderGeometry(0.07,0.07,2.2,8),M.wood);p.position.set(px,1.1,pz);p.castShadow=true;g.add(p)}
  const cl=new THREE.Mesh(new THREE.PlaneGeometry(3,2.1),stripe(a,b));cl.rotation.x=-Math.PI/2+0.2;cl.position.y=2.25;cl.castShadow=true;g.add(cl);
  const tb=new THREE.Mesh(rbox(2.5,0.14,1.3,0.05),M.wood);tb.position.y=0.85;tb.castShadow=tb.receiveShadow=true;g.add(tb);
  {const wick=mat(0x9a7444,0.9);const fruitC=[[0xe0a030,0.06],[0x7a2a3a,0.045],[0x6a8a2a,0.05],[0xd8c070,0.055],[0x5a3a5a,0.04]];for(let i=0;i<4;i++){const bx=-0.85+i*0.56,bz=rnd(-0.25,0.2);const bk=new THREE.Mesh(new THREE.CylinderGeometry(0.24,0.18,0.18,14,1,true),wick);bk.material.side=THREE.DoubleSide;bk.position.set(bx,1.0,bz);bk.castShadow=true;g.add(bk);
    const fc=fruitC[i%fruitC.length];const fm=mat(fc[0],0.45);for(let k=0;k<14;k++){const a=Math.random()*6.28,r=Math.sqrt(Math.random())*0.17;const f=new THREE.Mesh(new THREE.SphereGeometry(fc[1]*rnd(0.85,1.15),8,6),fm);f.position.set(bx+Math.cos(a)*r,1.06+(0.17-r)*0.5+Math.random()*0.03,bz+Math.sin(a)*r);g.add(f)}}}
  colliders.circ.push([x,z,1.5])}
// amphorae
const ampProf=[[0,0],[.06,0],[.1,.05],[.19,.25],[.22,.45],[.18,.62],[.08,.72],[.07,.85],[.09,.88],[.001,.88]].map(p=>new THREE.Vector2(p[0],p[1]));
const ampG=new THREE.LatheGeometry(ampProf,20);
// round trees, cypresses and flowers
function tree(x,z,s){return organicTree(x,z,s)}
function cypress(x,z,h){return organicCypress(x,z,h)}

// ---------- the Acropolis on its hill, far away ----------

// ---------- braziers and torches (still lit, it's festival day) ----------
const flameTex=(()=>{const c=document.createElement("canvas");c.width=64;c.height=128;const g=c.getContext("2d");const r=g.createRadialGradient(32,96,2,32,80,60);r.addColorStop(0,"rgba(255,250,220,1)");r.addColorStop(.3,"rgba(255,190,80,.9)");r.addColorStop(.7,"rgba(230,80,20,.4)");r.addColorStop(1,"rgba(120,20,0,0)");g.fillStyle=r;g.beginPath();g.moveTo(32,4);g.bezierCurveTo(60,60,62,100,32,124);g.bezierCurveTo(2,100,4,60,32,4);g.fill();const t=new THREE.CanvasTexture(c);t.encoding=THREE.sRGBEncoding;return t})();
const fires=[];
function fire(x,z,light,kind){const g=new THREE.Group();g.position.set(x,0,z);scene.add(g);let top=1.42;
  if(kind==="torch"){const p=new THREE.Mesh(new THREE.CylinderGeometry(0.07,0.09,2.2,8),M.wood);p.position.y=1.1;p.castShadow=true;g.add(p);const cup=new THREE.Mesh(new THREE.CylinderGeometry(0.18,0.1,0.24,12),M.bronze);cup.position.y=2.25;g.add(cup);top=2.35}
  else{for(let i=0;i<3;i++){const a=i/3*Math.PI*2;const leg=new THREE.Mesh(new THREE.CylinderGeometry(0.05,0.06,1.35,6),M.bronze);leg.position.set(Math.cos(a)*0.2,0.65,Math.sin(a)*0.2);leg.rotation.set(Math.sin(a)*0.18,0,-Math.cos(a)*0.18);leg.castShadow=true;g.add(leg)}
   const bowl=new THREE.Mesh(new THREE.SphereGeometry(0.4,16,8,0,Math.PI*2,Math.PI/2,Math.PI/2),M.bronze);bowl.position.y=1.42;bowl.castShadow=true;g.add(bowl)}
  const sc=kind==="torch"?0.6:1;const fl=[];
  for(let i=0;i<3;i++){const s=new THREE.Sprite(new THREE.SpriteMaterial({map:flameTex,color:0xffa050,opacity:0.7,blending:THREE.AdditiveBlending,depthWrite:false,transparent:true}));s.position.set(rnd(-.07,.07)*sc,top+0.3*sc,rnd(-.07,.07)*sc);g.add(s);fl.push(s)}
  const halo=new THREE.Sprite(new THREE.SpriteMaterial({map:glowTex,color:0xff9040,blending:THREE.AdditiveBlending,depthWrite:false,transparent:true,opacity:0.25}));halo.position.y=top+0.35*sc;halo.scale.set(1.6*sc,1.6*sc,1);g.add(halo);
  fires.push({fl,L:null,halo,ph:Math.random()*10,base:0,pos:new THREE.Vector3(x,top+0.3,z),sc,top});colliders.circ.push([x,z,0.4])}
const PLACE_Q=[];const placeModel=(n,x,z,rot,h,col,sink)=>{PLACE_Q.push(()=>getModel(n).then(g=>{const w=fitModel(g.scene.clone(true),h);if(sink)w.children[0].position.y-=sink*h;w.position.set(x,floorAt(x,z),z);w.rotation.y=rot||0;scene.add(w)}).catch(e=>console.warn(n,e)));if(col)colliders.circ.push([x,z,col])};
/* ======================= WORLD: realistic geometry, surfaces, vegetation ======================= */
// ---- tiny noise ----
function hash3(x,y,z){const s=Math.sin(x*127.1+y*311.7+z*74.7)*43758.5453;return s-Math.floor(s)}
function vnoise(x,y,z){const ix=Math.floor(x),iy=Math.floor(y),iz=Math.floor(z),fx=x-ix,fy=y-iy,fz=z-iz;const u=fx*fx*(3-2*fx),v=fy*fy*(3-2*fy),w=fz*fz*(3-2*fz);
  const L=(a,b,t)=>a+(b-a)*t;const h=(i,j,k)=>hash3(ix+i,iy+j,iz+k);
  return L(L(L(h(0,0,0),h(1,0,0),u),L(h(0,1,0),h(1,1,0),u),v),L(L(h(0,0,1),h(1,0,1),u),L(h(0,1,1),h(1,1,1),u),v),w)*2-1}
function fbm(x,y,z){return vnoise(x,y,z)*0.6+vnoise(x*2.1,y*2.1,z*2.1)*0.28+vnoise(x*4.3,y*4.3,z*4.3)*0.12}

// ---- canvas helpers ----
function cvs(S,draw){const c=document.createElement("canvas");c.width=c.height=S;draw(c.getContext("2d"),S);return c}
function ctex(c,rep,srgb=true){const t=new THREE.CanvasTexture(c);if(srgb)t.encoding=THREE.sRGBEncoding;t.wrapS=t.wrapT=THREE.RepeatWrapping;if(rep)t.repeat.set(rep[0],rep[1]);t.anisotropy=8;t.userData.cv=c;return t}
// height (luminance) -> normal map, so painted grooves and stones catch the light
const NMCACHE=new Map();
function nmFrom(t,strength){if(NMCACHE.has(t))return NMCACHE.get(t);const c=t.userData.cv;const S=c.width,H=c.height;const d=c.getContext("2d").getImageData(0,0,S,H).data;
  const L=new Float32Array(S*H);for(let i=0;i<S*H;i++)L[i]=(d[i*4]*0.3+d[i*4+1]*0.59+d[i*4+2]*0.11)/255;
  const o=document.createElement("canvas");o.width=S;o.height=H;const og=o.getContext("2d");const im=og.createImageData(S,H);const k=strength||2.2;
  for(let y=0;y<H;y++)for(let x=0;x<S;x++){const xl=L[y*S+(x-1+S)%S],xr=L[y*S+(x+1)%S],yu=L[((y-1+H)%H)*S+x],yd=L[((y+1)%H)*S+x];
    let nx=(xl-xr)*k,ny=(yd-yu)*k,nz=1;const l=Math.hypot(nx,ny,nz);const i=(y*S+x)*4;im.data[i]=(nx/l*0.5+0.5)*255;im.data[i+1]=(ny/l*0.5+0.5)*255;im.data[i+2]=(nz/l*0.5+0.5)*255;im.data[i+3]=255}
  og.putImageData(im,0,0);const n=new THREE.CanvasTexture(o);n.wrapS=n.wrapT=THREE.RepeatWrapping;n.repeat.copy(t.repeat);n.anisotropy=8;NMCACHE.set(t,n);return n}
let _NOISEN=null;
function noiseN(){if(_NOISEN)return _NOISEN;const c=cvs(256,(g,S)=>{const im=g.createImageData(S,S);for(let y=0;y<S;y++)for(let x=0;x<S;x++){const v=(fbm(x/22,y/22,0.5)*0.5+0.5)*0.7+(fbm(x/5,y/5,3.1)*0.5+0.5)*0.3;const i=(y*S+x)*4;im.data[i]=im.data[i+1]=im.data[i+2]=v*255;im.data[i+3]=255}g.putImageData(im,0,0)});
  _NOISEN=nmFrom(ctex(c,null,false),1.6);return _NOISEN}

// ---- realistic surface materials ----
// ---- photo textures: generated photographs (t/*.webp) swapped in for the procedural canvases once they load ----
// photo(m,"name",{k,tint,n}) replaces m.map with t/name.jpg (k scales the repeat, n is the normal strength). The normal map is
// derived from the photo itself (nmFrom), and parallax occlusion keeps reading the new map, so joints sink and stones stand up.
// plaster() and ashlar() materials take a photo automatically when the era lists them in ERA.photoWalls.
// One texture per file, shared by every material that uses it: clones share the image source, so the GPU holds a single copy.
// (Before, each material made its own canvas and texture; on a phone dozens of 1024px copies crashed the tab.)
// On phones the photos are scaled down to 512 px once, on load.
var PHOTO_IMG={},PHOTO_BASE={};const PHOTO_SMALL=Math.min(screen.width,screen.height)<900||/iPhone|iPad|Android/i.test(navigator.userAgent);
function photoLoad(f){if(!PHOTO_IMG[f])PHOTO_IMG[f]=new Promise((ok,no)=>{const im=new Image();im.onload=()=>{if(!PHOTO_SMALL||im.width<=512)return ok(im);const c=document.createElement("canvas");c.width=c.height=512;c.getContext("2d").drawImage(im,0,0,512,512);ok(c)};im.onerror=no;im.src=(PHOTO_SMALL?"t/s/":"t/")+f+".webp"});return PHOTO_IMG[f]}
function photoBase(f,srgb){const k=f+(srgb?"|s":"");if(!PHOTO_BASE[k])PHOTO_BASE[k]=photoLoad(f).then(im=>{const t=new THREE.Texture(im);t.wrapS=t.wrapT=THREE.RepeatWrapping;if(srgb)t.encoding=THREE.sRGBEncoding;
    try{t.anisotropy=Math.min(PHOTO_SMALL?4:8,R.capabilities.getMaxAnisotropy())}catch(e){}t.needsUpdate=true;return t}).catch(()=>null);return PHOTO_BASE[k]}
function photoTexLin(f){return photoBase(f,false).then(b=>b?b.clone():null)}
function photo(m,f,o){o=o||{};if(!m)return;Promise.all([photoBase(f,true),photoBase(f+"_h",false),photoBase(f+"_n",false)]).then(([bt,hb,nb])=>{if(!bt)return;
  const t=bt.clone();const old=m.map;if(old){t.repeat.copy(old.repeat);t.offset.copy(old.offset);t.rotation=old.rotation;t.center.copy(old.center)}t.repeat.multiplyScalar(o.k||1);
  if(o.rep)Array.isArray(o.rep)?t.repeat.set(o.rep[0],o.rep[1]):t.repeat.set(o.rep,o.rep);
  // free the procedural canvas this photo replaces (a later render re-uploads it if another material still uses it)
  const oldN=m.normalMap;if(old&&old!==t&&!old.isPhoto)old.dispose();if(oldN&&!oldN.isPhoto)oldN.dispose();t.isPhoto=true;
  m.map=t;if(o.tint!=null)m.color.set(o.tint);
  const ht=hb&&hb.clone(),nt=nb&&nb.clone();if(ht)ht.isPhoto=true;if(nt)nt.isPhoto=true;
  if(ht){ht.repeat.copy(t.repeat);ht.offset.copy(t.offset);m.userData.hmap=ht;if(o.disp){m.displacementMap=ht;m.displacementScale=o.disp;m.displacementBias=o.dbias||0}}
  if(nt){nt.repeat.copy(t.repeat);nt.offset.copy(t.offset);nt.rotation=t.rotation;nt.center.copy(t.center);m.normalMap=nt;m.normalScale=new THREE.Vector2(o.ns||1.1,o.ns||1.1)}
  if(o.rough!=null)m.roughness=o.rough;m.needsUpdate=true}).catch(e=>console.warn("photo "+f,e))}
function photoWall(kind,m,col){const W=ERA.photoWalls;if(!W||!W.includes(kind))return m;const c=new THREE.Color(col);
  if(kind==="roof"){const h={};c.getHSL(h);if(!((h.h<0.11||h.h>0.95)&&h.s>0.25)){if(W.includes("slate")&&h.h>0.45&&h.h<0.75&&h.s<0.4)kind="slate";else return m}}
  const file=(ERA.photoAlias||{})[kind]||kind;
  const soft=new THREE.Color(0xffffff).lerp(c,0.35);
  const P={plaster:{k:1.25,tint:c.clone().multiplyScalar(1.12)},ashlar:{k:0.7,tint:c.clone().multiplyScalar(1.05)},brick:{k:0.32,tint:soft},roof:{k:1,tint:soft},slate:{k:1,tint:new THREE.Color(0xffffff).lerp(c,0.2)},zinc:{k:1,tint:0xffffff}}[kind];
  if(P)photo(m,file,P);return m}
// surfaces every era shares: grass ground, marble, wood, gravel paths
function photoGlobals(){if(ERA.noPhotoGlobals)return;photo(M.grass,"lawn",{rep:110});photo(M.marble,"marble",{k:1});photo(M.column,"marble",{k:1});photo(M.wood,"wood",{k:1});photo(M.path,"gravel",{k:1});if(ERA.key!=="athens")photo(M.plaza,"paving",{k:1.6,tint:0xffffff})}

// every flat (untextured) surface left after the build gets the photo that fits its colour: browns become wood, greys rock, creams marble
function photoAuto(){if(ERA.noPhotoGlobals)return;const seen=new Set(),h={};
  scene.traverse(o=>{if(!o.isMesh||o.isSkinnedMesh)return;(Array.isArray(o.material)?o.material:[o.material]).forEach(m=>{
    if(!m||seen.has(m)||!m.isMeshStandardMaterial||m.map||m.transparent||m.vertexColors||m.userData.hmap||m.userData.noPhoto)return;seen.add(m);
    if(m.metalness>0.3||m.roughness<0.3||(m.emissive&&m.emissive.getHex()!==0&&m.emissiveIntensity>0.2))return;
    m.color.getHSL(h);const c=m.color.clone();let f=null,k=1;
    const gt=o.geometry&&o.geometry.type,par=o.geometry&&o.geometry.parameters||{};const trunk=(gt==="CylinderGeometry"&&par.height>2.2*Math.max(par.radiusTop||0,par.radiusBottom||0))||gt==="TubeGeometry";
    if(m.userData.photoAs){f=m.userData.photoAs;k=1}
    else if(h.h>0.02&&h.h<0.13&&h.s>0.2&&h.l>0.08&&h.l<0.5){f=trunk&&h.s<0.6?"bark":"wood";k=1}
    else if(h.s<0.14&&h.l>0.2&&h.l<0.75){f="rock";k=1.5}
    else if(h.h>0.06&&h.h<0.17&&h.l>=0.6&&h.s<0.6){f="marble";k=1}
    else if(h.l>=0.75&&h.s<0.25){f="plaster";k=1.2}
    if(!f)return;const avg={wood:0.42,rock:0.55,marble:0.85,bark:0.4,plaster:0.88}[f]||0.5;photo(m,f,{k,tint:c.multiplyScalar(1/avg)})})})}
function photoHills(m,col){const c=new THREE.Color(col),hh={};c.getHSL(hh);const green=hh.h>0.17&&hh.h<0.45&&hh.s>0.15;
  photo(m,green?"lawn":"earth",{rep:70,tint:new THREE.Color(0xffffff).multiplyScalar(green?1.9:1.5),ns:0.8})}
// ---- edges: kerbs where paving meets the street, and soft worn transitions where paving or a path meets grass or earth ----
// curbRect(x0,x1,z0,z1,o): granite kerbstones along the sides of a raised rectangle (o.h top height, o.sides "nsew" to choose sides).
// curbRing(x,z,r,o): kerbstones around a round plaza.
// edgeRing(x,z,r,w,file,o) / edgeRect(x0,x1,z0,z1,w,file,o): a strip of worn ground (earth, gravel) that fades with a ragged edge,
// laid just outside a plaza or path so the grass does not start on a knife edge.
var CURB_M=null;function curbMat(){if(!CURB_M){CURB_M=new THREE.MeshStandardMaterial({color:0xb8b6b0,roughness:0.85});photo(CURB_M,"rock",{k:2.2,tint:0xc8c6c0})}return CURB_M}
function curbStones(len,h){// a run of separate kerbstones 1 m long with chamfered top edges and 6 mm joints
  const out=[];const n=Math.max(1,Math.round(len/1.0)),L=len/n;
  const sh=new THREE.Shape();const w=0.24,c=0.03;sh.moveTo(-w/2,0);sh.lineTo(w/2,0);sh.lineTo(w/2,h-c);sh.lineTo(w/2-c,h);sh.lineTo(-w/2+c,h);sh.lineTo(-w/2,h-c);sh.lineTo(-w/2,0);
  for(let i=0;i<n;i++){const g=new THREE.ExtrudeGeometry(sh,{depth:L-0.006,bevelEnabled:false});g.translate(0,0,-len/2+i*L+0.003);out.push(g)}return out}
function curbRun(x0,z0,x1,z1,h,y){const len=Math.hypot(x1-x0,z1-z0),a=Math.atan2(x1-x0,z1-z0);const m=curbMat();
  for(const g of curbStones(len,h)){g.rotateY(a);g.translate((x0+x1)/2,y||0,(z0+z1)/2);const o=new THREE.Mesh(g,m);o.castShadow=false;o.receiveShadow=true;scene.add(o)}}
function curbRect(x0,x1,z0,z1,o){o=o||{};const h=o.h||0.16,s=o.sides||"nsew",e=0.12;
  if(s.includes("n"))curbRun(x0,z0+e,x1,z0+e,h);if(s.includes("s"))curbRun(x0,z1-e,x1,z1-e,h);
  if(s.includes("w"))curbRun(x0+e,z0,x0+e,z1,h);if(s.includes("e"))curbRun(x1-e,z0,x1-e,z1,h)}
function curbRing(x,z,r,o){o=o||{};const h=o.h||0.12,n=Math.max(12,Math.round(Math.PI*2*r/1.0));
  for(let i=0;i<n;i++){const a0=i/n*Math.PI*2,a1=(i+1)/n*Math.PI*2;curbRun(x+Math.cos(a0)*r,z+Math.sin(a0)*r,x+Math.cos(a1)*r,z+Math.sin(a1)*r,h,-0.02)}}
const EDGE_MS={};function edgeMat(file,tint){const k=file+tint;if(!EDGE_MS[k]){const m=new THREE.MeshStandardMaterial({color:0xffffff,roughness:0.95,transparent:true,depthWrite:false,vertexColors:true,polygonOffset:true,polygonOffsetFactor:-2,polygonOffsetUnits:-2});
  photo(m,file,{rep:1,tint:tint==null?0xffffff:tint});EDGE_MS[k]=m}return EDGE_MS[k]}
// alpha falls from 1 at the inner side to 0 at the outer side, broken up by noise so the edge is ragged like worn ground
function edgeAlpha(g,inner,outer,dist){const P=g.attributes.position,c=new Float32Array(P.count*4);
  for(let i=0;i<P.count;i++){const x=P.getX(i),y=P.getY(i),z=P.getZ(i);const d=dist(x,y,z);let t=(d-inner)/(outer-inner);
    const n=fbm(x*0.35+z*0.11,z*0.35-x*0.07,3)*0.55+fbm(x*1.3,z*1.3,7)*0.25;t=Math.max(0,Math.min(1,t+n-0.35));const a=1-t*t*(3-2*t);
    c[i*4]=c[i*4+1]=c[i*4+2]=1;c[i*4+3]=a}g.setAttribute("color",new THREE.BufferAttribute(c,4))}
function worldUV(g,s){const P=g.attributes.position,uv=new Float32Array(P.count*2);for(let i=0;i<P.count;i++){uv[i*2]=P.getX(i)/s;uv[i*2+1]=P.getZ(i)/s}g.setAttribute("uv",new THREE.BufferAttribute(uv,2))}
function edgeRing(x,z,r,w,file,o){o=o||{};const g=new THREE.RingGeometry(r-(o.inside||0.3),r+w,Math.max(64,Math.round(r*10)),6);g.rotateX(-Math.PI/2);g.translate(x,o.y||0.02,z);
  edgeAlpha(g,r+(o.solid||0.2),r+w,(px,py,pz)=>Math.hypot(px-x,pz-z));worldUV(g,o.tile||4);const m=new THREE.Mesh(g,edgeMat(file,o.tint));m.receiveShadow=true;m.renderOrder=1;scene.add(m);return m}
function edgeRect(x0,x1,z0,z1,w,file,o){o=o||{};const W=x1-x0+2*w,D=z1-z0+2*w;const g=new THREE.PlaneGeometry(W,D,Math.max(8,Math.round(W*2)),Math.max(8,Math.round(D*2)));g.rotateX(-Math.PI/2);g.translate((x0+x1)/2,o.y||0.02,(z0+z1)/2);
  edgeAlpha(g,o.solid||0,w,(px,py,pz)=>Math.max(x0-px,px-x1,z0-pz,pz-z1));worldUV(g,o.tile||4);const m=new THREE.Mesh(g,edgeMat(file,o.tint));m.receiveShadow=true;m.renderOrder=1;scene.add(m);return m}
// ---- ARCH: masonry building parts with real depth, for churches, towers and public buildings ----
// Everything is placed through a parent matrix (a THREE.Matrix4 for position/rotation of the face) and goes into the batches
// with B(), so the stone gets world-space UVs and costs one draw call per material.
// Shapes are in the face's local frame: x along the face, y up, +z out of the wall.
const ARCH=(function(){
  const V=(x,y,z)=>new THREE.Vector3(x,y,z);
  function mtx(x,y,z,ry){return new THREE.Matrix4().compose(V(x,y,z),new THREE.Quaternion().setFromEuler(new THREE.Euler(0,ry||0,0)),V(1,1,1))}
  function put(geo,m,bm){B(geo,m,0,0,0,0,0,0,1,1,1,bm)}
  // a round-arched (or flat, or pointed) opening outline, sill at y0, total height h, width w
  function holePath(p,cx,y0,w,h,kind){const r=w/2,spring=y0+h-(kind==="flat"?0:r);p.moveTo(cx-r,y0);p.lineTo(cx-r,spring);
    if(kind==="flat"){p.lineTo(cx+r,spring)}else if(kind==="pointed"){p.quadraticCurveTo(cx-r,spring+r*1.25,cx,spring+r*1.35);p.quadraticCurveTo(cx+r,spring+r*1.25,cx+r,spring)}
    else{for(let i=1;i<=16;i++){const a=Math.PI-i/16*Math.PI;p.lineTo(cx+Math.cos(a)*r,spring+Math.sin(a)*r)}}p.lineTo(cx+r,y0);p.lineTo(cx-r,y0);return p}
  // a wall slab W wide, H high, T thick with openings cut through it; returns the geometry in the face frame (front at z=0, back at z=-T)
  function wall(W,H,T,holes,y0){y0=y0||0;const s=new THREE.Shape();s.moveTo(-W/2,y0);s.lineTo(W/2,y0);s.lineTo(W/2,y0+H);s.lineTo(-W/2,y0+H);s.lineTo(-W/2,y0);
    for(const h of holes||[])s.holes.push(holePath(new THREE.Path(),h.x,h.y,h.w,h.h,h.kind));
    const g=new THREE.ExtrudeGeometry(s,{depth:T,bevelEnabled:false,curveSegments:16});g.translate(0,0,-T);return g}
  // the dark inside of an opening: a recessed back panel (glass or shadow) set d behind the face
  function recess(h,d,m,bm){const p=holePath(new THREE.Shape(),h.x,h.y,h.w,h.h,h.kind);const g=new THREE.ShapeGeometry(p,16);g.translate(0,0,-d);put(g,m,bm)}
  // voussoirs around a round arch: n wedge stones, alternately in two materials, standing out a little from the wall
  function voussoirs(h,o,bm){const r=h.w/2,cx=h.x,cy=h.y+h.h-r,R=r+(o.depth||0.32),n=o.n||13,proud=o.proud||0.08;
    for(let i=0;i<n;i++){const a0=Math.PI*i/n,a1=Math.PI*(i+1)/n,s=new THREE.Shape(),gap=0.012;
      s.moveTo(Math.cos(a0+gap)*r,Math.sin(a0+gap)*r);s.lineTo(Math.cos(a0+gap)*R,Math.sin(a0+gap)*R);s.lineTo(Math.cos(a1-gap)*R,Math.sin(a1-gap)*R);s.lineTo(Math.cos(a1-gap)*r,Math.sin(a1-gap)*r);
      const g=new THREE.ExtrudeGeometry(s,{depth:proud+0.06,bevelEnabled:true,bevelSize:0.012,bevelThickness:0.012,bevelSegments:1});g.translate(cx,cy,-0.06);put(g,(i%2&&o.m2)?o.m2:o.m,bm)}
    // a hood moulding over the arch
    if(o.hood){const t=new THREE.TorusGeometry(R+0.06,0.06,6,24,Math.PI);t.translate(cx,cy,proud);put(t,o.m,bm)}}
  // a colonnette: base, shaft, cushion capital, set in the jamb of an opening
  function colonnette(x,y0,y1,r,m,bm,z){z=z==null?0.05:z;const h=y1-y0;put(new THREE.CylinderGeometry(r*1.5,r*1.7,0.12,12).translate(x,y0+0.06,z),m,bm);
    put(new THREE.CylinderGeometry(r,r*1.05,h-0.36,12).translate(x,y0+0.12+(h-0.36)/2,z),m,bm);
    const cap=new THREE.CylinderGeometry(r*2.2,r*1.1,0.2,4,1);cap.rotateY(Math.PI/4);cap.translate(x,y1-0.14,z);put(cap,m,bm);put(new THREE.BoxGeometry(r*3.4,0.07,r*3.4).translate(x,y1-0.02,z),m,bm)}
  // louvres (abat-sons) inside a belfry opening
  function louvres(h,m,bm){const n=Math.max(3,Math.round((h.h-h.w/2)/0.32));for(let i=0;i<n;i++){const g=new THREE.BoxGeometry(h.w,0.03,0.28);g.rotateX(0.6);g.translate(h.x,h.y+0.2+i*(h.h-h.w/2-0.2)/n,-0.35);put(g,m,bm)}}
  // a moulded string course or cornice: a profile (list of [out,up] points, out from the wall face) run along the face
  function course(W,y,prof,m,bm){const s=new THREE.Shape();s.moveTo(0,0);for(const [o,u] of prof)s.lineTo(o,u);s.lineTo(0,prof[prof.length-1][1]);s.lineTo(0,0);
    const g=new THREE.ExtrudeGeometry(s,{depth:W,bevelEnabled:false});g.rotateY(-Math.PI/2);g.translate(W/2,y,0);
    // ExtrudeGeometry runs along +z; turned by -90° it runs along -x with the profile's "out" along +z
    put(g,m,bm)}
  const P_STRING=[[0.12,0],[0.18,0.06],[0.18,0.14],[0.08,0.22]],P_CORNICE=[[0.08,0],[0.12,0.08],[0.32,0.2],[0.34,0.32],[0,0.38]];
  // a corbel table: little brackets under a cornice
  function corbels(W,y,m,bm,step){step=step||0.55;const n=Math.floor(W/step);for(let i=0;i<n;i++){const x=-W/2+step/2+i*step+(W-n*step)/2;const g=new THREE.BoxGeometry(0.16,0.22,0.2);g.translate(x,y-0.11,0.1);put(g,m,bm)}}
  // a stepped buttress with sloping set-offs, standing out d from the wall, w wide, H tall, stepping back at each level
  function buttress(x,w,d,H,steps,m,bm){let y=0,dd=d;const seg=H/steps;for(let i=0;i<steps;i++){const hh=seg-0.35;put(new THREE.BoxGeometry(w,hh,dd).translate(x,y+hh/2,dd/2),m,bm);
      const s=new THREE.Shape();s.moveTo(0,0);s.lineTo(dd,0);s.lineTo(dd*(i<steps-1?0.7:0),0.35);s.lineTo(0,0.35);const g=new THREE.ExtrudeGeometry(s,{depth:w,bevelEnabled:false});g.rotateY(-Math.PI/2);g.translate(x+w/2,y+hh,0);put(g,m,bm);
      y+=seg;dd*=0.7}}
  // an octagonal spire with ridge rolls, gabled lucarnes on four sides and a finial
  function spire(cx,cy,cz,R,Hs,m,mRidge,mDark,bm0){const bm=bm0||mtx(cx,cy,cz,0);const c=new THREE.ConeGeometry(R,Hs,8,6,true);c.rotateY(Math.PI/8);c.translate(0,Hs/2,0);put(c,m,bm);
    for(let k=0;k<8;k++){const a=Math.PI/8+k*Math.PI/4;const p0=V(Math.cos(a)*R,0,Math.sin(a)*R),p1=V(0,Hs,0);const L=p0.distanceTo(p1);const g=new THREE.CylinderGeometry(0.06,0.08,L,6);
      g.translate(0,L/2,0);const q=new THREE.Quaternion().setFromUnitVectors(V(0,1,0),p1.clone().sub(p0).normalize());g.applyQuaternion(q);g.translate(p0.x,p0.y,p0.z);put(g,mRidge,bm)}
    for(let k=0;k<4;k++){const a=k*Math.PI/2,ry=-a+Math.PI/2;const y=Hs*0.2,r=R*(1-0.2)+0.05;const lm=new THREE.Matrix4().multiplyMatrices(bm,mtx(Math.cos(a)*r,y,Math.sin(a)*r,Math.atan2(Math.cos(a),Math.sin(a))));
      put(new THREE.BoxGeometry(0.9,1.3,0.9).translate(0,0.65,-0.2),m,lm);const roof=new THREE.CylinderGeometry(0.01,0.75,0.7,4,1);roof.rotateY(Math.PI/4);roof.scale(1,1,0.7);roof.translate(0,1.65,-0.2);put(roof,m,lm);
      put(new THREE.PlaneGeometry(0.45,0.8).translate(0,0.6,0.26),mDark,lm)}
    put(new THREE.SphereGeometry(0.22,12,8).translate(0,Hs+0.15,0),mRidge,bm);put(new THREE.CylinderGeometry(0.04,0.04,1.6,6).translate(0,Hs+1.0,0),mDark,bm);put(new THREE.BoxGeometry(0.8,0.06,0.06).translate(0,Hs+1.35,0),mDark,bm)}
  return {mtx,put,wall,recess,voussoirs,colonnette,louvres,course,corbels,buttress,spire,holePath,P_STRING,P_CORNICE}})();
// ---- chimney smoke: soft grey puffs that rise, drift with the wind, swell and fade (eras with ERA.smoke) ----
var CHIMNEYS=[];const SMOKE=[];let SMOKE_TEX=null;
function smokeInit(){if(!ERA.smoke||!CHIMNEYS.length)return;SMOKE_TEX=gradTex([[0,"rgba(255,255,255,0.55)"],[0.45,"rgba(235,235,240,0.3)"],[1,"rgba(220,220,230,0)"]]);
  const pick=CHIMNEYS.filter((c,i)=>i%3===0).slice(0,14);
  for(const c of pick)for(let k=0;k<7;k++){const s=new THREE.Sprite(new THREE.SpriteMaterial({map:SMOKE_TEX,color:0xbfc2c8,transparent:true,depthWrite:false,opacity:0}));s.renderOrder=2;scene.add(s);SMOKE.push({s,c,t:k/7})}}
function smokeTick(dt){if(!SMOKE.length)return;for(const p of SMOKE){p.t+=dt*0.09;if(p.t>1)p.t-=1;const t=p.t;
  p.s.position.set(p.c.x+t*t*5.5,p.c.y+t*6,p.c.z+t*t*1.5);const sc=0.5+t*3.2;p.s.scale.set(sc,sc,1);p.s.material.opacity=Math.min(1,t*6)*(1-t)*0.6}}
const GLB_CACHE={};
function loadGLB(url){if(!GLB_CACHE[url])GLB_CACHE[url]=new Promise((ok,no)=>{const L=new THREE.GLTFLoader();if(typeof MeshoptDecoder!=="undefined")L.setMeshoptDecoder(MeshoptDecoder);L.load(url,g=>ok(g.scene),undefined,no)});return GLB_CACHE[url]}
// leaves for clipped hedges and planted things that arrive after the build: a small extra instanced batch
function leafBlobs(list){if(!list.length)return;const keep=LEAFQ.splice(0);for(const b of list)LEAFQ.push({x:b.x,y:b.y,z:b.z,r:b.r,sy:b.sy||1,sz:1,n:b.n||Math.round(b.r*b.r*520),col:b.col||0x3f6a34});leafPass();LEAFQ.length=0;for(const q of keep)LEAFQ.push(q)}
const GLB_PHOTO={brick_red:["brick",0.45,null],brick_dark:["brick",0.45,null],limestone:["ashlar",0.3,null],stone:["ashlar",0.24,0xf4e8d0],stone_light:["ashlar",0.3,0xfff6e2],zinc:["zinc",0.5,0xffffff],slate:["slate",0.5,0xffffff],brick:["brick",0.45,null],plaster:["plaster",0.35,null],wood:["wood",0.5,null],tiles:["roof",0.45,null],marble:["marble",0.3,0xffffff],marble_shade:["marble",0.3,0xeee6d8],roof:["marble",0.4,0xf2ece0],snow:null,lead:null,shutter:null,shopfront:null,iron:null,water_sheet:null,earth_wall:["earth",0.3,0xe6d2ac],lacquer:null,tiles_grey:["slate",0.4,0xd2c6b4],bronze:null,paint_blue:null,paint_red:null,inside_dark:null,marble_grey:null,marble_pink:null,marble_green:null,paving:["paving",0.4,null]};
const MATC={};function canonMat(mt){if(!(mt.name in GLB_PHOTO)||mt.map)return mt;const k=[mt.name,mt.color.getHex(),mt.roughness,mt.metalness,mt.side,mt.vertexColors,mt.transparent,mt.flatShading,mt.emissive&&mt.emissive.getHex()].join();return MATC[k]||(MATC[k]=mt)}
// place a Blender-built asset: position, rotation, scale (number or [sx,sy,sz]); photo textures by material name; "plant" meshes become leaves
function instGLB(url,list,lod){if(!list.length)return;   // list of [x,y,z,ry,sx,sy,sz]: one draw call per mesh of the asset
  loadGLB(url).then(src=>{const g=src.clone(true);g.updateMatrixWorld(true);const T=new THREE.Matrix4(),Q=new THREE.Quaternion(),S=new THREE.Vector3(),P=new THREE.Vector3(),Y=new THREE.Vector3(0,1,0);
    g.traverse(m=>{if(!m.isMesh)return;if(m.geometry.attributes.color)m.material.vertexColors=true;const mt=m.material=canonMat(m.material),P2=mt._ph?null:GLB_PHOTO[mt.name];mt._ph=1;if(mt.name==="snow")mt.color.set(0xc9d9ec);if(P2)photo(mt,P2[0],{rep:P2[1],tint:P2[2]==null?undefined:P2[2]});
      const im=new THREE.InstancedMesh(m.geometry,mt,list.length);im.receiveShadow=true;im.castShadow=!/_lo\.glb$/.test(url);
      list.forEach((e,i)=>{T.compose(P.set(e[0],e[1],e[2]),Q.setFromAxisAngle(Y,e[3]),S.set(e[4],e[5],e[6]));T.multiply(m.matrixWorld);im.setMatrixAt(i,T)});
      const bb=new THREE.Box3();list.forEach(e=>bb.expandByPoint(P.set(e[0],e[1]+3,e[2])));const gs=new THREE.BufferGeometry();for(const k in m.geometry.attributes)gs.setAttribute(k,m.geometry.attributes[k]);gs.setIndex(m.geometry.index);gs.boundingSphere=bb.getBoundingSphere(new THREE.Sphere());m.geometry.computeBoundingSphere();gs.boundingSphere.radius+=3+(m.geometry.boundingSphere.radius+m.geometry.boundingSphere.center.length())*m.matrixWorld.getMaxScaleOnAxis()*Math.max(...list.map(e=>Math.max(e[4],e[5],e[6])));im.geometry=gs;im.frustumCulled=true;if(lod){im.userData.lod=[lod[0],bb.min.x*.5+bb.max.x*.5,bb.min.z*.5+bb.max.z*.5,Math.hypot(bb.max.x-bb.min.x,bb.max.z-bb.min.z)*.5,lod[1]];im.visible=lod[0]!=="hi"}scene.add(im)})})}
function placeGLB(url,x,y,z,ry,sc,o){o=o||{};const root=new THREE.Group();root.position.set(x,y,z);root.rotation.y=ry||0;if(Array.isArray(sc))root.scale.set(sc[0],sc[1],sc[2]);else root.scale.setScalar(sc||1);scene.add(root);
  loadGLB(url).then(src=>{const g=src.clone(true);const blobs=[],plants=[];g.traverse(m=>{if(!m.isMesh)return;m.castShadow=m.receiveShadow=true;if(m.geometry.attributes.color)m.material.vertexColors=true;const mt=m.material=canonMat(m.material),n=mt.name;
      if(n==="glass"){m.material=GLASS;return}
      if(n.startsWith("plant")){plants.push(m);return}
      const P=mt._ph?null:GLB_PHOTO[n];mt._ph=1;if(mt.name==="snow")mt.color.set(0xc9d9ec);if(P)photo(mt,P[0],{rep:P[1],tint:P[2]==null?undefined:P[2]})});root.add(g);root.updateMatrixWorld(true);
    // each clipped hedge ball in a "plant" mesh becomes a dense blob of leaf cards; vertices are clustered into balls first
    for(const m of plants){m.visible=false;const P=m.geometry.attributes.position,v=new THREE.Vector3(),cl=[];for(let i=0;i<P.count;i+=2){v.fromBufferAttribute(P,i).applyMatrix4(m.matrixWorld);
        let c=cl.find(c=>c.s.distanceTo(v)<0.75*(root.scale.y||1));if(!c){c={s:v.clone(),sum:new THREE.Vector3(),n:0,max:0};cl.push(c)}c.sum.add(v);c.n++}
      for(const c of cl){const ctr=c.sum.multiplyScalar(1/c.n);blobs.push({x:ctr.x,y:ctr.y,z:ctr.z,r:0.4*(root.scale.y||1),n:170,col:0x3a6630})}}
    if(blobs.length)leafBlobs(blobs);if(o.done)o.done(root)});
  return root}
// ---- ILLUSTRATED LOOK: every lit material is drawn like a coloured-pencil / gouache illustration ----
// Not a filter over a finished image: each surface is shaded by its own flat colour (the texture's average, so photos become
// colour fields), the light is reduced to soft value steps, and shadow is drawn as pencil hatching that runs across the
// surface in world space (triplanar), getting denser where it is darker. Lit areas get faint paper-white strokes.
// One uniform switches it on and off without recompiling (ILLUU.value 0/1).

function illuPatch(m){if(m&&m.userData.illu&&m.userData.illuOwn!==m.uuid){m.userData.illu=false;m.userData.illuAvg=null;m.userData.illuMap=undefined}if(!m||m.userData.illu||!(m.isMeshStandardMaterial||m.isMeshPhysicalMaterial))return;m.userData.illu=true;m.userData.illuOwn=m.uuid;
  const prev=m.onBeforeCompile,pk=m.customProgramCacheKey;
  m.userData.illuAvg=m.userData.illuAvg||{value:new THREE.Vector3(-1,0,0)};m.onBeforeCompile=(sh,r)=>{if(prev)prev.call(m,sh,r);sh.uniforms.illuU=ILLUU;sh.uniforms.illuAvg=m.userData.illuAvg;
    sh.vertexShader="varying vec3 vIW;varying vec3 vIN;\n"+sh.vertexShader.replace("#include <project_vertex>",`#include <project_vertex>
 {vec4 iw=vec4(transformed,1.);
 #ifdef USE_INSTANCING
 iw=instanceMatrix*iw;
 #endif
 vIW=(modelMatrix*iw).xyz;vIN=normalize(mat3(modelMatrix)*objectNormal);}`);
    sh.fragmentShader="uniform float illuU;uniform vec3 illuAvg;varying vec3 vIW;varying vec3 vIN;\nfloat ih(vec2 p){return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5453);}\nfloat inz(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(ih(i),ih(i+vec2(1,0)),f.x),mix(ih(i+vec2(0,1)),ih(i+vec2(1,1)),f.x),f.y);}\n"
      +"vec3 dab(vec2 p,float s,float asp,float base,float spread){vec2 g=p/s,i0=floor(g-.5);vec3 R=vec3(.5,0.,.5);float best=-1.;for(int i=0;i<2;i++)for(int j=0;j<2;j++){vec2 c=i0+vec2(float(i),float(j));float h1=ih(c),h2=ih(c+17.3),h3=ih(c+41.7);vec2 q=g-c-.5-(vec2(h1,h2)-.5)*.42;float a=base+(h3-.5)*spread,ca=cos(a),sa=sin(a);q=vec2(ca*q.x+sa*q.y,(-sa*q.x+ca*q.y)/asp)/.72;float e=inz(vec2(q.x*2.2,q.y*7.)+c*7.)-.5;float m=1.-smoothstep(.62,.98,q.x*q.x*q.x*q.x+q.y*q.y+e*.7);if(m>.02&&h2>best){R=mix(R,vec3(h1,m*(.82+.36*e),h3),m);best=h2;}}return R;}\n"
      +sh.fragmentShader.replace("#include <map_fragment>",`#ifdef USE_MAP
 vec4 sampledDiffuseColor=texture2D(map,vUv);if(illuU>0.5)sampledDiffuseColor.rgb=texture2D(map,vUv,illuAvg.y).rgb;diffuseColor*=sampledDiffuseColor;
#endif`).replace("#include <normal_fragment_maps>","if(illuU<0.5){\n#include <normal_fragment_maps>\n}").replace("#include <output_fragment>",`if(illuU>0.5){
   vec3 alb=diffuseColor.rgb;

   alb=clamp(alb,vec3(0.02),vec3(1.5));
   // grass in the painted world is lush: dry straw and olive tones are pulled to lime in the light and deep green below
   if(illuAvg.z>0.5){float gl=dot(alb,vec3(.3,.59,.11));alb=mix(alb,mix(vec3(.07,.22,.07),vec3(.36,.56,.18),smoothstep(0.08,0.45,gl)),0.8);}float la=max(dot(diffuseColor.rgb,vec3(.3,.59,.11)),0.02);
   float s=clamp((dot(outgoingLight,vec3(.3,.59,.11))/la-0.25)/1.7,0.,1.);
   float v=0.42+0.3*smoothstep(0.1,0.32,s)+0.28*smoothstep(0.5,0.78,s);
   vec3 an=abs(vIN);bool up=an.y>max(an.x,an.z);vec2 p=up?vIW.xz:(an.x>an.z?vIW.zy:vIW.xy);float d=length(vViewPosition);
   // brushwork: broad, short, overlapping dabs lying on the surface; each has its own value and hue. Along the course on walls, wandering on the ground
   // each dab is one touch of the brush with its own place and slant: lying along the courses on walls, tumbled on the ground
   vec3 b1=up?dab(p,1.55,.44,.35,2.0):dab(p,.92,.40,.10,.75),b2=up?dab(p+7.7,.86,.46,1.1,2.6):dab(p+7.7,.52,.44,-.12,1.3);
   float px=length(fwidth(p));float fade=(1.-smoothstep(16.,46.,d))*(1.-smoothstep(.06,.22,px))*mix(.55,1.,smoothstep(1.5,6.,d));
   // gouache: big soft blotches, so flat walls read as painted not printed; the ground wanders between peach, ochre and a little rose
   float mot=inz(p*0.32+inz(p*1.1)*0.8)-0.5;vec3 pa=alb*(1.+mot*0.2)+vec3(mot*0.03,0.,-mot*0.04);
   if(up&&illuAvg.z<0.5){float g1=inz(p*.055),g2=inz(p*.11+40.);pa*=mix(vec3(1.),mix(vec3(1.14,.98,.86),vec3(1.05,.93,.97),smoothstep(.35,.65,g2)),smoothstep(.3,.7,g1)*.85);pa*=1.+.16*(g2-.5);}
   float L=dot(pa,vec3(.3,.59,.11));pa=max(mix(vec3(L),pa,1.24),vec3(0.));
   // warm light, cool violet-blue shadow; the edge between them is broken up by the brush
   float vb=v+((b1.x-.5)*.10+(b2.x-.5)*.08*b2.y)*fade;
   vec3 lit=pa*vec3(1.05,1.03,.93)*(0.86+0.42*v)+vec3(.02,.02,.01);vec3 shd=pa*vec3(.56,.64,.98)*0.8+vec3(.015,.025,.07);
   vec3 col=mix(shd,lit,smoothstep(0.40,0.58,vb));
   float sat=max(pa.r,max(pa.g,pa.b))-min(pa.r,min(pa.g,pa.b));float hu=.35+.65*smoothstep(.04,.25,sat);
   vec3 t1=b1.z<.34?vec3(1.12,1.03,.86):(b1.z<.67?vec3(.92,.98,1.13):vec3(1.05,.96,1.05)),t2=b2.z<.4?vec3(1.10,1.06,.9):(b2.z<.75?vec3(.9,1.0,1.12):vec3(1.1,.95,.98));
   col*=mix(vec3(1.),t1*(.92+.17*b1.x),b1.y*fade*hu*(up?.85:1.15));col*=mix(vec3(1.),t2*(.92+.18*b2.x),b2.y*fade*hu*(up?.8:1.05));
   // light seeping through where the strokes do not quite meet
   col=mix(col,col*vec3(1.12,1.09,1.)+vec3(.03,.028,.018),(1.-b1.y)*fade*.5);col*=0.97+0.06*inz(p*2.);
   {float hi=max(col.r,max(col.g,col.b));col*=1./(1.+max(hi-.60,0.)*.62);}outgoingLight=col*1.2+totalEmissiveRadiance;}
#include <output_fragment>`);};
  m.customProgramCacheKey=()=>(pk?pk.call(m):"")+"|illu";m.needsUpdate=true}
// patch every material in the scene now and then (models and figures arrive after the build)
const ILLU_AVG=new WeakMap();function illuAvgOf(t){if(!t||!t.image)return null;if(ILLU_AVG.has(t.image))return ILLU_AVG.get(t.image);const im=t.image;if(!(im.width>0))return null;
  try{const c=document.createElement("canvas");c.width=c.height=16;const g=c.getContext("2d");g.drawImage(im,0,0,16,16);const d=g.getImageData(0,0,16,16).data;let r=0,gg=0,b=0,n=0;for(let i=0;i<d.length;i+=4){if(d[i+3]<128)continue;r+=d[i];gg+=d[i+1];b+=d[i+2];n++}if(!n)n=1;
    const lin=x=>Math.pow(x/n/255,2.2);const v=new THREE.Vector3(lin(r),lin(gg),lin(b));ILLU_AVG.set(im,v);return v}catch(e){return null}}
let ILLU_T=0;function illuTick(dt){if(typeof pskyTick==='function')pskyTick();ILLUU.value=ILLU?1:0;if(scene.fog){if(!scene.userData.fog0)scene.userData.fog0={c:scene.fog.color.clone(),d:scene.fog.density};const f0=scene.userData.fog0;if(ILLU){scene.fog.color.setRGB(.6,.7,.82);scene.fog.density=f0.d*0.75}else{scene.fog.color.copy(f0.c);scene.fog.density=f0.d}}const now=performance.now();if(now<ILLU_T)return;ILLU_T=now+1200;scene.traverse(o=>{if(o.material&&!o.isSkinnedMesh)(Array.isArray(o.material)?o.material:[o.material]).forEach(m=>{illuPatch(m);if(m.userData&&m.userData.illuAvg&&m.userData.illuAvg.value&&m.userData.illuAvg.value.set&&m.userData.illuMap!==m.map){m.userData.illuMap=m.map;const t=m.map;m.userData.illuAvg.value.set(0,t?(t.isPhoto?8:(t.userData&&t.userData.cv)?5:0):0,(m.vertexColors&&m.emissive&&m.emissive.getHex()===0x2a3a08)||m===M.grass?1:0)}})})}
var ILLU=(()=>{try{const q=new URLSearchParams(location.search).get("art");if(q!==null)return +q;const v=localStorage.getItem("tp-art2");return v===null?1:+v}catch(e){return 1}})();
var ILLUU={value:ILLU};function plaster(col,opt){opt=opt||{};const c=new THREE.Color(col);const hx="#"+c.getHexString();
  const cv=cvs(256,(g,S)=>{g.fillStyle=hx;g.fillRect(0,0,S,S);const im=g.getImageData(0,0,S,S);for(let y=0;y<S;y++)for(let x=0;x<S;x++){const n=fbm(x/40,y/40,1.7)*0.09+fbm(x/6,y/6,7.3)*0.035+(opt.streak?Math.max(0,fbm(x/9,y/90,2))*-0.08:0);const i=(y*S+x)*4;for(let k=0;k<3;k++)im.data[i+k]=Math.max(0,Math.min(255,im.data[i+k]*(1+n)))}g.putImageData(im,0,0)});
  const m=mat(0xffffff,0.92,{map:ctex(cv)});m.normalScale=new THREE.Vector2(0.5,0.5);m.userData.tile=opt.tile||4;return photoWall("plaster",m,col)}
function ashlar(col,opt){opt=opt||{};const c=new THREE.Color(col);const rows=opt.rows||6,cols=opt.cols||3;
  const cv=cvs(512,(g,S)=>{g.fillStyle="#"+c.clone().multiplyScalar(0.62).getHexString();g.fillRect(0,0,S,S);const rh=S/rows,cw=S/cols;
    for(let r=0;r<rows;r++)for(let k=-1;k<=cols;k++){const ox=(r%2)*cw/2;const cc=c.clone().offsetHSL(0,rnd(-0.03,0.03),rnd(-0.06,0.05));g.fillStyle="#"+cc.getHexString();const x=k*cw+ox+3,y=r*rh+3,w=cw-6,h=rh-6;g.fillRect(x,y,w,h);
      const gr=g.createLinearGradient(x,y,x,y+h);gr.addColorStop(0,"rgba(255,255,255,.10)");gr.addColorStop(1,"rgba(0,0,0,.10)");g.fillStyle=gr;g.fillRect(x,y,w,h)}
    const im=g.getImageData(0,0,S,S);for(let y=0;y<S;y++)for(let x=0;x<S;x++){const n=fbm(x/14,y/14,4.4)*0.07;const i=(y*S+x)*4;for(let k=0;k<3;k++)im.data[i+k]=Math.max(0,Math.min(255,im.data[i+k]*(1+n)))}g.putImageData(im,0,0)});
  const m=mat(0xffffff,0.9,{map:ctex(cv)});m.normalScale=new THREE.Vector2(1,1);m.userData.tile=opt.tile||3.2;return photoWall("ashlar",m,col)}
function shingles(col,opt){opt=opt||{};const c=new THREE.Color(col);
  const cv=cvs(256,(g,S)=>{g.fillStyle="#"+c.clone().multiplyScalar(0.55).getHexString();g.fillRect(0,0,S,S);const rows=opt.rows||10,cols=opt.cols||8,rh=S/rows,cw=S/cols;
    for(let r=0;r<rows;r++)for(let k=-1;k<=cols;k++){const ox=(r%2)*cw/2;const cc=c.clone().offsetHSL(0,0,rnd(-0.06,0.05));const gr=g.createLinearGradient(0,r*rh,0,r*rh+rh);gr.addColorStop(0,"#"+cc.clone().multiplyScalar(0.8).getHexString());gr.addColorStop(1,"#"+cc.getHexString());g.fillStyle=gr;
      if(opt.round){g.beginPath();g.ellipse(k*cw+ox+cw/2,r*rh+rh*0.55,cw/2-1,rh*0.6,0,0,6.3);g.fill()}else g.fillRect(k*cw+ox+1,r*rh+1,cw-2,rh-2)}});
  const m=mat(0xffffff,opt.r||0.75,{map:ctex(cv)});m.normalScale=new THREE.Vector2(1.2,1.2);m.userData.tile=opt.tile||2.4;return photoWall("roof",m,col)}
function brick(col){const c=new THREE.Color(col);const cv=cvs(256,(g,S)=>{g.fillStyle="#cfc4b4";g.fillRect(0,0,S,S);const rh=S/12,cw=S/4;for(let r=0;r<12;r++)for(let k=-1;k<=4;k++){g.fillStyle="#"+c.clone().offsetHSL(rnd(-.02,.02),0,rnd(-.08,.06)).getHexString();g.fillRect(k*cw+(r%2)*cw/2+2,r*rh+2,cw-4,rh-4)}});
  const m=mat(0xffffff,0.9,{map:ctex(cv)});m.userData.tile=1.2;return photoWall("brick",m,col)}
const GLASS=new THREE.MeshPhysicalMaterial({color:0x131c26,roughness:0.03,metalness:0.0,clearcoat:1,clearcoatRoughness:0.02,reflectivity:0.9,envMapIntensity:1.25});
const GLASS_LIT=new THREE.MeshStandardMaterial({color:0xffd590,roughness:0.3,metalness:0,emissive:0xffb24a,emissiveIntensity:1.3});
const IRON=mat(0x26282c,0.45,{metalness:0.6});GLASS.userData.noCast=GLASS.userData.noReceive=true;GLASS_LIT.userData.noCast=GLASS_LIT.userData.noReceive=true;
function railMat(){const cv=cvs(128,(g,S)=>{g.clearRect(0,0,S,S);g.fillStyle="#fff";g.fillRect(0,0,S,10);g.fillRect(0,S-10,S,10);for(let i=0;i<8;i++){g.fillRect(i*16+6,0,4,S)}g.lineWidth=4;g.strokeStyle="#fff";for(let i=0;i<4;i++){g.beginPath();g.arc(i*32+16,S/2,10,0,6.3);g.stroke()}});
  const t=ctex(cv,null,false);return new THREE.MeshStandardMaterial({color:0x24262a,metalness:0.6,roughness:0.45,alphaMap:t,alphaTest:0.5,side:THREE.DoubleSide,transparent:false})}
const RAIL=railMat();RAIL.userData.keepUV=true;

// ---- geometry batching: hundreds of details, a handful of draw calls ----
const BATCH=new Map();const _bm=new THREE.Matrix4(),_bq=new THREE.Quaternion(),_be=new THREE.Euler(),_bv=new THREE.Vector3(),_bs=new THREE.Vector3();
function B(geo,m,x,y,z,ry,rx,rz,sx,sy,sz,base){let g=geo.index?geo.toNonIndexed():geo.clone();
  _be.set(rx||0,ry||0,rz||0,"YXZ");_bq.setFromEuler(_be);_bm.compose(_bv.set(x,y,z),_bq,_bs.set(sx||1,sy||sx||1,sz||sx||1));if(base)_bm.premultiply(base);g.applyMatrix4(_bm);
  if(!BATCH.has(m))BATCH.set(m,{list:[],cast:true});BATCH.get(m).list.push(g);return g}
function bbox(w,h,d,m,x,y,z,ry,base){return B(new THREE.BoxGeometry(w,h,d),m,x,y,z,ry,0,0,1,1,1,base)}
function worldUV(g,tile){const p=g.attributes.position,n=g.attributes.normal;const uv=new Float32Array(p.count*2);
  for(let i=0;i<p.count;i++){const ax=Math.abs(n.getX(i)),ay=Math.abs(n.getY(i)),az=Math.abs(n.getZ(i));let u,v;
    if(ay>=ax&&ay>=az){u=p.getX(i);v=p.getZ(i)}else if(ax>=az){u=p.getZ(i)*Math.sign(n.getX(i));v=p.getY(i)}else{u=-p.getX(i)*Math.sign(n.getZ(i));v=p.getY(i)}uv[i*2]=u/tile;uv[i*2+1]=v/tile}
  g.setAttribute("uv",new THREE.BufferAttribute(uv,2))}
function bflush(){for(const [m,b] of BATCH){const list=b.list;if(!list.length)continue;let n=0;for(const g of list)n+=g.attributes.position.count;
    const P=new Float32Array(n*3),N=new Float32Array(n*3),U=new Float32Array(n*2);let o=0;
    for(const g of list){if(!m.userData.keepUV)worldUV(g,m.userData.tile||2);else if(!g.attributes.uv)g.setAttribute("uv",new THREE.BufferAttribute(new Float32Array(g.attributes.position.count*2),2));
      P.set(g.attributes.position.array,o*3);N.set(g.attributes.normal.array,o*3);U.set(g.attributes.uv.array,o*2);o+=g.attributes.position.count;g.dispose()}
    const G=new THREE.BufferGeometry();G.setAttribute("position",new THREE.BufferAttribute(P,3));G.setAttribute("normal",new THREE.BufferAttribute(N,3));G.setAttribute("uv",new THREE.BufferAttribute(U,2));G.computeBoundingSphere();
    const me=new THREE.Mesh(G,m);me.castShadow=!m.userData.noCast;me.receiveShadow=!m.userData.noReceive;scene.add(me)}BATCH.clear()}
// lathe helper (profile [[r,y],...])
function lathe(pts,seg){return new THREE.LatheGeometry(pts.map(p=>new THREE.Vector2(p[0],p[1])),seg||16)}
// prism along x from a (z,y) profile, used for roofs and cornices
function prism(profile,len){const s=new THREE.Shape();profile.forEach((p,i)=>i?s.lineTo(p[0],p[1]):s.moveTo(p[0],p[1]));const g=new THREE.ExtrudeGeometry(s,{depth:len,bevelEnabled:false});g.translate(0,0,-len/2);g.rotateY(-Math.PI/2);return g}

// ---- the facade builder ----
const STYLE={
 paris:{wall:()=>plaster(0xeee0c8,{streak:1}),trim:()=>plaster(0xf6eedc),base:()=>ashlar(0xcfc3ad,{rows:4}),roof:"mansard",roofM:()=>shingles(0x5f6d80,{rows:14,cols:10,tile:1.6}),shutter:0x4f7a5e,winW:1.0,winH:1.7,bay:2.3,fh:3.0,gh:3.6,dormer:1},
 haussmann:{wall:()=>ashlar(0xe6dcc6,{rows:7,cols:2,tile:3.6}),trim:()=>plaster(0xf0e8d6),base:()=>ashlar(0xd2c6ae,{rows:4}),roof:"mansard",roofM:()=>shingles(0x6c7888,{rows:16,cols:6,tile:1.4,r:0.45}),balcony:[2,5],winW:1.1,winH:2.0,bay:2.4,fh:3.1,gh:4.2,dormer:1,shops:1},
 jerusalem:{wall:()=>ashlar(0xe8d9b8,{rows:6,cols:3}),trim:()=>ashlar(0xf0e4c8,{rows:3,cols:2}),base:()=>ashlar(0xd8c69e,{rows:3}),roof:"flat",winW:0.9,winH:1.5,bay:2.6,fh:3.2,gh:3.4,arch:1,shutter:0x5f7f96},
 andalus:{wall:()=>plaster(0xf6f1e8,{streak:1,tile:3}),trim:()=>plaster(0xe9dcc6),base:()=>ashlar(0xc9a878,{rows:2,cols:3,tile:1.6}),roofM:()=>shingles(0xb85a36,{rows:8,cols:6,round:1,tile:1.2})},
 hansa:{wall:()=>brick(0x9a4a32),trim:()=>plaster(0xefe6d6),base:()=>ashlar(0x9a958c,{rows:3}),roofM:()=>shingles(0xa8452e,{rows:12,cols:8,round:1,tile:1.3})},
 greek:{wall:()=>plaster(0xf3ece0,{streak:1,tile:3}),trim:()=>plaster(0xe7dccb),base:()=>ashlar(0xc9b89a,{rows:3}),roof:"gable",roofM:()=>shingles(0xc8653e,{rows:8,cols:6,round:1,tile:1.2}),winW:0.7,winH:0.9,bay:2.6,fh:3.0,gh:3.2,shutter:0x3e6fa0},
 modern:{wall:()=>plaster(0xe9e6df,{tile:6}),trim:()=>mat(0x8a9096,0.4,{metalness:0.5}),base:()=>mat(0x4a4e55,0.6),roof:"flat",winW:1.9,winH:2.2,bay:2.2,fh:3.3,gh:4.2,band:1}
};
const SMAT={};function smat(style,k){const key=style+k;if(!SMAT[key])SMAT[key]=STYLE[style][k]();return SMAT[key]}
function wallFor(style,col){const key=style+"w"+col;if(!SMAT[key])SMAT[key]=style==="haussmann"||style==="jerusalem"?ashlar(col,{rows:style==="haussmann"?7:6,cols:style==="haussmann"?2:3,tile:style==="haussmann"?3.6:3.2}):plaster(col,{streak:style!=="modern",tile:style==="modern"?6:4});return SMAT[key]}
SMAT.xbrick=brick(0xa8553a);STYLE.greek.base=()=>ashlar(0xb8a888,{rows:2,cols:3,tile:1.6});SMAT.xtank=mat(0xd8dcdf,0.5,{metalness:0.4});const CLAY=mat(0xb6623e,0.8);
function louvre(col){const c=new THREE.Color(col);const cv=cvs(64,(g,S)=>{for(let i=0;i<8;i++){const gr=g.createLinearGradient(0,i*8,0,i*8+8);gr.addColorStop(0,"#"+c.clone().multiplyScalar(1.15).getHexString());gr.addColorStop(1,"#"+c.clone().multiplyScalar(0.7).getHexString());g.fillStyle=gr;g.fillRect(0,i*8,S,8)}});const m=mat(0xffffff,0.7,{map:ctex(cv)});m.userData.keepUV=true;return m}
const DOORM=[0x3c5a48,0x6a3b2a,0x2e3e5c,0x5a4632].map(c=>{const cv=cvs(128,(g,S)=>{const cc=new THREE.Color(c);g.fillStyle="#"+cc.getHexString();g.fillRect(0,0,S,S);g.strokeStyle="#"+cc.clone().multiplyScalar(0.6).getHexString();g.lineWidth=6;for(const [x,y,w,h] of [[14,12,40,46],[74,12,40,46],[14,70,40,46],[74,70,40,46]])g.strokeRect(x,y,w,h)});const m=mat(0xffffff,0.55,{map:ctex(cv)});m.userData.keepUV=true;m.userData.noReceive=true;return m});
const SIGNS={};
// ---- the facade builder: real openings cut through thick walls, every piece sunk into the wall (no coplanar faces) ----
const PEN=0.015; // how far attached pieces sink into the wall
const SIGNM={};
function signMat(text,bg,fg,font){const k=text+bg+fg;if(SIGNM[k])return SIGNM[k];const c=document.createElement("canvas");c.width=512;c.height=96;const g=c.getContext("2d");g.fillStyle=bg;g.fillRect(0,0,512,96);g.strokeStyle=fg;g.lineWidth=3;g.strokeRect(8,8,496,80);g.fillStyle=fg;g.font=font||"bold 46px Georgia, serif";g.textAlign="center";g.textBaseline="middle";g.fillText(text,256,52);
  const t=new THREE.CanvasTexture(c);t.encoding=THREE.sRGBEncoding;t.anisotropy=8;const m=mat(0xffffff,0.6,{map:t});m.userData.keepUV=true;return SIGNM[k]=m}
function zincMat(){const cv=cvs(256,(g,S)=>{for(let i=0;i<4;i++){const x=i*64;const gr=g.createLinearGradient(x,0,x+64,0);gr.addColorStop(0,"#6f7986");gr.addColorStop(0.5,"#8a94a0");gr.addColorStop(0.93,"#78828e");gr.addColorStop(0.97,"#d0d6dc");gr.addColorStop(1,"#5e6772");g.fillStyle=gr;g.fillRect(x,0,64,S)}
  const im=g.getImageData(0,0,S,S);for(let y=0;y<S;y++)for(let x=0;x<S;x++){const n=fbm(x/30,y/30,8)*0.07;const i=(y*S+x)*4;for(let k=0;k<3;k++)im.data[i+k]*=1+n}g.putImageData(im,0,0)});
  const m=mat(0xffffff,0.42,{map:ctex(cv),metalness:0.35});m.userData.tile=2;return photoWall("zinc",m,0xffffff)}
function woodPaint(col){const c=new THREE.Color(col);const cv=cvs(128,(g,S)=>{g.fillStyle="#"+c.getHexString();g.fillRect(0,0,S,S);for(let i=0;i<40;i++){g.fillStyle="rgba(0,0,0,"+rnd(0.02,0.07)+")";g.fillRect(0,Math.random()*S,S,rnd(1,3))}});const m=mat(0xffffff,0.55,{map:ctex(cv)});m.userData.tile=1;return m}
const STY={
 paris:    {gh:4.0,fh:3.05,bay:2.3,winW:1.05,winH:2.3,sill:0.3,doorW:1.4,doorH:3.1,doorArch:1,surround:0.15,band:1,cornice:"small",roof:"slate",shopP:0.6,balconette:1,gardecorps:1,shopArch:1},
 haussmann:{gh:4.4,fh:3.1,bay:2.4,winW:1.15,winH:2.35,sill:0.12,doorW:2.4,doorH:3.7,doorArch:1,surround:0.16,band:1,cornice:"big",roof:"zinc",balcony:[2,5],rust:1,hood:[1,2],gardecorps:1,shopP:0.7},
 jerusalem:{gh:3.4,fh:3.1,bay:2.7,winW:1.8,winH:1.25,sill:1.0,doorW:1.4,doorH:2.5,surround:0.1,band:1,cornice:"flat",roof:"flat",trisim:1,balconyP:0.3,stair:1,roundBalc:1},
 andalus:  {gh:3.4,fh:3.0,bay:3.0,winW:0.6,winH:0.95,sill:1.5,doorW:1.2,doorH:2.4,doorArch:1,surround:0.12,cornice:"none",roof:"gable",shutter:[0x6a4a2a,0x2f5a7a],lintel:0},
 hansa:    {gh:3.6,fh:3.0,bay:1.9,winW:0.9,winH:1.6,sill:0.9,doorW:1.2,doorH:2.6,doorArch:1,surround:0.12,band:0,cornice:"none",roof:"stepped",shopP:0.35},
 greek:    {gh:3.4,fh:2.9,bay:3.6,winW:0.45,winH:0.55,sill:2.2,doorW:1.1,doorH:2.1,surround:0.0,cornice:"none",roof:"gable",lintel:1},
 modern:   {gh:4.4,fh:3.3,bay:1.6,roof:"flat",cornice:"flat"}
};
const MOLD_SMALL=[[-PEN,0],[0.07,0],[0.09,0.04],[0.09,0.12],[0.05,0.15],[-PEN,0.15]];
const MOLD_BIG=[[-PEN,0],[0.06,0],[0.06,0.12],[0.16,0.18],[0.16,0.3],[0.42,0.4],[0.52,0.55],[0.52,0.66],[-PEN,0.66]];
const MOLD_HOOD=[[-PEN,0],[0.05,0],[0.09,0.05],[0.2,0.12],[0.2,0.2],[-PEN,0.2]];
function holeShape(hl,pad){const s=new THREE.Shape();const x0=hl.x-hl.w/2-pad,x1=hl.x+hl.w/2+pad,y0=hl.y-pad,y1=hl.y+hl.h+pad;
  if(hl.arch){const r=hl.w/2+pad;s.moveTo(x0,y0);s.lineTo(x1,y0);s.lineTo(x1,y1-r);s.absarc(hl.x,y1-r,r,0,Math.PI,false);s.lineTo(x0,y0)}else{s.moveTo(x0,y0);s.lineTo(x1,y0);s.lineTo(x1,y1);s.lineTo(x0,y1);s.lineTo(x0,y0)}return s}
function wallPanel(w,h,TH,holes,m,sb,zf){const s=new THREE.Shape();s.moveTo(-w/2,0);s.lineTo(w/2,0);s.lineTo(w/2,h);s.lineTo(-w/2,h);s.lineTo(-w/2,0);
  for(const hl of holes)s.holes.push(holeShape(hl,0));const g=new THREE.ExtrudeGeometry(s,{depth:TH,bevelEnabled:false,curveSegments:10});g.translate(0,0,zf-TH);B(g,m,0,0,0,0,0,0,1,1,1,sb)}
function pane(hl,m,z,sb,pad){const s=holeShape(hl,pad);const g=new THREE.ExtrudeGeometry(s,{depth:0.02,bevelEnabled:false,curveSegments:10});g.translate(0,0,z-0.01);B(g,m,0,0,0,0,0,0,1,1,1,sb)}
// moulding run along x
function mold(prof,len,m,x,y,z,sb){B(prism(prof,len),m,x,y,z,0,0,0,1,1,1,sb)}
function bldg(o){const st=o.style||"paris",P=STY[st];const w=o.w,d=o.d||8,fl=o.floors||4,gh=P.gh,fh=P.fh,h=gh+(fl-1)*fh,TH=0.38;
  const base=new THREE.Matrix4().compose(new THREE.Vector3(o.x,0,o.z),new THREE.Quaternion().setFromEuler(new THREE.Euler(0,o.rot||0,0)),new THREE.Vector3(1,1,1));
  const W=o.col?wallFor(st,o.col):smat(st,"wall"),T=smat(st,"trim"),BS=smat(st,"base");
  const sides=o.sides===false?[0]:[0,Math.PI];const lit=o.lit||0;
  // the core of the building (its side walls show between neighbours)
  bbox(w,h,d-2*TH+0.02,W,0,h/2,0,0,base);
  const nb=Math.max(1,Math.round(w/P.bay)),bay=w/nb,mid=Math.floor(nb/2);
  for(const side of sides){const sb=new THREE.Matrix4().makeRotationY(side).premultiply(base);const zf=d/2;
    if(st==="modern"){modernFace(o,w,h,fl,gh,fh,zf,sb,side);continue}
    const holes=[];const shutC=P.shutter?P.shutter[Math.floor(Math.random()*P.shutter.length)]:0;
    for(let f=0;f<fl;f++){const y0=f===0?0:gh+(f-1)*fh;
      for(let b=0;b<nb;b++){const x=-w/2+bay*(b+0.5);
        if(f===0&&side===0&&o.door!==false&&b===mid){holes.push({x,y:0.3,w:P.doorW,h:P.doorH,arch:P.doorArch,kind:"door",f});continue}
        if(f===0&&side===0&&P.shopP&&o.shop!==false&&Math.random()<P.shopP){holes.push({x,y:0.55,w:bay-0.55,h:gh-(P.shopArch?0.95:1.45),kind:"shop",f,b,arch:P.shopArch});continue}
        if(P.stair&&side===0&&b===mid&&f>0)continue;
        if(st==="greek"&&f===0&&b!==mid&&Math.random()<0.5)continue;
        let wh=P.winH,wy=y0+P.sill;if(f===0&&st==="haussmann"){wh=gh-1.6;wy=0.9}
        if(st==="haussmann"&&f===fl-1)wh=P.winH-0.35;
        holes.push({x,y:wy,w:P.winW,h:wh,arch:(st==="haussmann"&&f===0)||(st==="jerusalem"&&o.arched&&f===0),kind:"win",f,lit:Math.random()<lit})}}
    if(P.stair&&side===0&&fl>1)holes.push({x:-w/2+bay*(mid+0.5),y:gh+0.35,w:0.75,h:(fl-1)*fh-0.8,kind:"win",f:1,strip:1});
    wallPanel(w,h,TH,holes,W,sb,zf);
    if(P.roundBalc)for(let f=1;f<fl;f++){if(Math.random()<0.4)continue;const y0=gh+(f-1)*fh;for(const sx of[-1,1]){if(Math.random()<0.5)continue;const cx=sx*(w/2-1.1);B(new THREE.CylinderGeometry(1.25,1.25,0.16,28,1,false,sx>0?0:-Math.PI/2,Math.PI/2),T,cx,y0+0.02,zf-0.1,0,0,0,1,1,1,sb);B(new THREE.TorusGeometry(1.22,0.025,6,24,Math.PI/2),IRON,cx,y0+1.0,zf-0.1,sx>0?0:Math.PI/2,Math.PI/2,0,1,1,1,sb);for(let k=0;k<=6;k++){const a=k/6*Math.PI/2+(sx>0?0:Math.PI/2);B(new THREE.CylinderGeometry(0.018,0.018,0.98,5),IRON,cx+Math.cos(a)*1.22,y0+0.55,zf-0.1+Math.sin(a)*1.22,0,0,0,1,1,1,sb)}}}
    // horizontal mouldings between floors
    if(P.band)for(let f=1;f<fl;f++){const y=gh+(f-1)*fh-0.08;if(!(P.balcony&&P.balcony.includes(f)))mold(MOLD_SMALL,w,T,0,y,zf,sb)}
    // rusticated ground floor (Haussmann): stone courses with deep joints, split around openings
    if(P.rust){for(let y=0.05;y<gh-0.3;y+=0.5){const segs=freeSegs(-w/2,w/2,y,y+0.44,holes.filter(hl=>hl.f===0),0.22);for(const [a,b2] of segs)if(b2-a>0.12)bbox(b2-a,0.44,0.06,BS,(a+b2)/2,y+0.22,zf+0.03-PEN,0,sb)}}
    for(const hl of holes)fillHole(hl,st,P,sb,zf,TH,shutC,T,BS);
    // continuous balconies on consoles
    if(P.balcony)for(const f of P.balcony){if(f>=fl)continue;const y0=gh+(f-1)*fh;bbox(w-0.12,0.16,0.82,BS,0,y0+0.03,zf+0.41-PEN,0,sb);mold([[0,0],[0.06,0],[0.06,0.06],[0,0.1]],w-0.12,BS,0,y0-0.05,zf+0.8-PEN,sb);
      for(let k=0;k<=nb;k++){const cx=-w/2+0.3+k*(w-0.6)/nb;B(prism([[-PEN,0],[0.78,0],[0.7,-0.14],[0.3,-0.22],[0.1,-0.5],[-PEN,-0.55]],0.22),BS,cx,y0-0.05,zf,0,0,0,1,1,1,sb)}
      B(new THREE.PlaneGeometry(w-0.2,1.0),RAIL,0,y0+0.61,zf+0.8,0,0,0,1,1,1,sb);bbox(w-0.12,0.05,0.07,IRON,0,y0+1.12,zf+0.8,0,sb)}
    // the cornice
    if(P.cornice==="big"){mold(MOLD_BIG,w+0.02,T,0,h-0.05,zf,sb);for(let x=-w/2+0.3;x<w/2-0.2;x+=0.55)bbox(0.12,0.12,0.3,T,x,h+0.29,zf+0.15,0,sb)}
    else if(P.cornice==="small")mold([[-PEN,0],[0.12,0],[0.18,0.08],[0.3,0.16],[0.3,0.3],[-PEN,0.3]],w+0.02,T,0,h-0.05,zf,sb);
    else if(P.cornice==="flat")bbox(w+0.04,0.35,0.5,T,0,h+0.12,zf-0.1,0,sb)}
  // the back of a terrace is plain, but people live behind it: simple windows, a back door
  if(o.sides===false&&st!=="modern"&&st!=="greek"&&!o.blind){const sb=new THREE.Matrix4().makeRotationY(Math.PI).premultiply(base),zb=d/2-TH+0.01,bn=Math.max(1,Math.round(w/2.3)),bb=w/bn;for(let f=0;f<fl;f++){const y0=f===0?0:gh+(f-1)*fh;for(let b=0;b<bn;b++){const x=-w/2+bb*(b+.5);if(f===0&&b===0){bbox(1.15,2.3,.1,T,x,1.15,zb,0,sb);bbox(.9,2.15,.12,smat("x","wood"),x,1.08,zb+.02,0,sb);continue}const wh=Math.min(P.winH,1.5),yy=y0+P.sill+wh/2;bbox(P.winW+.24,wh+.24,.08,T,x,yy,zb,0,sb);bbox(P.winW,wh,.1,GLASS,x,yy,zb+.02,0,sb);bbox(.06,wh,.12,T,x,yy,zb+.02,0,sb);bbox(P.winW,.06,.12,T,x,yy+wh*.12,zb+.02,0,sb)}}}
  // corner pilasters / quoins where neighbours meet
  if(st==="jerusalem")for(const sx of[-1,1])for(let y=0.2;y<h-0.4;y+=0.62){const big=Math.round(y/0.62)%2===0;bbox(big?0.62:0.4,0.56,0.08,smat(st,"base"),sx*(w/2-(big?0.31:0.2)),y+0.28,d/2+0.04-PEN,0,base)}
  roofOf(st,P,o,w,d,h,fl,base,nb,bay,sides);
  colliders.circ.push([o.x,o.z,Math.max(w,d)*0.5]);return h}
function freeSegs(x0,x1,y0,y1,holes,pad){let segs=[[x0,x1]];for(const hl of holes){if(hl.y-pad>y1||hl.y+hl.h+pad<y0)continue;const a=hl.x-hl.w/2-pad,b=hl.x+hl.w/2+pad;const n=[];for(const [s,e] of segs){if(b<=s||a>=e){n.push([s,e]);continue}if(a>s)n.push([s,a]);if(b<e)n.push([b,e])}segs=n}return segs}
function fillHole(hl,st,P,sb,zf,TH,shutC,T,BS){const hw=hl.w,hh=hl.h,hx=hl.x,hy=hl.y;const rect=hl.arch?hh-hw/2:hh;
  if(hl.kind==="door"){const dm=DOORM[Math.floor(Math.random()*4)];const zr=zf-TH*0.6;
    bbox(hw+0.04,rect+0.02,0.1,dm,hx,hy+rect/2,zr,0,sb);bbox(0.06,rect,0.12,smat("x","wood"),hx,hy+rect/2,zr+0.02,0,sb);
    if(hl.arch){pane({x:hx,y:hy+rect-0.02,w:hw,h:hw/2+0.02,arch:1},GLASS,zr,sb,0.02);for(let k=1;k<4;k++){const a=k/4*Math.PI;B(new THREE.BoxGeometry(0.04,hw/2,0.04),IRON,hx+Math.cos(a)*hw/4,hy+rect+Math.sin(a)*hw/4,zr+0.03,0,0,a-Math.PI/2,1,1,1,sb)}
      B(new THREE.TorusGeometry(hw/2+0.12,0.12,6,20,Math.PI),T,hx,hy+rect,zf+0.04,0,0,0,1,1,1,sb);bbox(0.3,0.42,0.16,T,hx,hy+hh+0.12,zf+0.06,0,sb)}
    else{bbox(hw+0.5,0.24,0.16,T,hx,hy+hh+0.14,zf+0.06,0,sb)}
    for(const sx of[-1,1])bbox(0.22,rect+0.02,0.14,T,hx+sx*(hw/2+0.11+0.012),hy+rect/2,zf+0.055,0,sb);
    bbox(hw+0.9,0.15,0.7,BS,hx,0.075,zf+0.35-PEN,0,sb);bbox(hw+0.5,0.14,0.4,BS,hx,0.215,zf+0.2-PEN,0,sb);return}
  if(hl.kind==="shop"&&hl.arch){const zr=zf-0.16;const wm=smat("x","wood");pane(hl,GLASS,zr-0.03,sb,0.02);const rect=hh-hw/2;bbox(hw+0.03,0.16,0.14,wm,hx,hy+rect*0.72,zr,0,sb);for(let k=0;k<=3;k++)bbox(0.08,rect,0.12,wm,hx-hw/2+0.04+k*(hw-0.08)/3,hy+rect/2,zr,0,sb);bbox(hw+0.03,0.1,0.12,wm,hx,hy+0.05,zr,0,sb);
    B(new THREE.TorusGeometry(hw/2+0.1,0.1,6,20,Math.PI),T,hx,hy+rect,zf+0.03,0,0,0,1,1,1,sb);bbox(0.28,0.4,0.16,T,hx,hy+hh+0.1,zf+0.06,0,sb);for(const sx of[-1,1])bbox(0.2,rect,0.12,T,hx+sx*(hw/2+0.1+0.012),hy+rect/2,zf+0.045,0,sb);
    const names=["LIBRAIRIE","IMPRIMEUR","PERRUQUIER","ÉPICERIE","CHAPELIER","DRAPIER","CAFÉ","BOULANGER"];bbox(hw+0.2,0.42,0.06,signMat(names[Math.floor(Math.random()*names.length)],"#2c2a26","#e2c27a"),hx,hy+hh+0.48,zf+0.03,0,sb);return}
  if(hl.kind==="shop"){const cols=st==="paris"?[0x2f4f3f,0x6a2a2a,0x2a3a5a,0x5a4632]:[0x1f2f2a,0x4a1a22,0x1a2440,0x2a2a2a];const c=cols[(hl.b||0)%4];const wm=SMAT["wp"+c]||(SMAT["wp"+c]=woodPaint(c));const zr=zf-0.14;
    bbox(hw+0.04,hh+0.04,0.03,GLASS,hx,hy+hh/2,zr-0.03,0,sb);bbox(hw+0.03,0.12,0.12,wm,hx,hy+0.06,zr,0,sb);bbox(hw+0.03,0.12,0.12,wm,hx,hy+hh-0.06,zr,0,sb);for(let k=0;k<=3;k++)bbox(0.09,hh,0.12,wm,hx-hw/2+0.03+k*(hw-0.06)/3,hy+hh/2,zr,0,sb);
    bbox(hw+0.03,0.06,0.1,wm,hx,hy+hh*0.72,zr,0,sb);
    // projecting wooden shopfront (devanture) with a painted sign
    const names=st==="paris"?["LIBRAIRIE","IMPRIMEUR","PERRUQUIER","ÉPICERIE","CHAPELIER","DRAPIER"]:["BOULANGERIE","PHARMACIE","TABAC","LIBRAIRIE","MERCERIE","BOUCHERIE","HORLOGERIE"];
    const nm=names[Math.floor(Math.random()*names.length)];bbox(hw+0.5,0.62,0.14,signMat(nm,"#"+new THREE.Color(c).getHexString(),"#e9d9a8"),hx,hy+hh+0.42,zf+0.07-PEN,0,sb);
    mold([[-PEN,0],[0.18,0],[0.22,0.06],[0.22,0.12],[-PEN,0.12]],hw+0.6,wm,hx,hy+hh+0.73,zf,sb);
    for(const sx of[-1,1]){bbox(0.24,hh+0.5,0.16,wm,hx+sx*(hw/2+0.12+0.012),hy+hh/2-0.25,zf+0.08-PEN,0,sb)}
    bbox(hw+0.5,0.5,0.1,wm,hx,0.25,zf+0.05-PEN,0,sb);
    if(st==="haussmann"&&Math.random()<0.6){const aw=new THREE.PlaneGeometry(hw+0.3,1.5);B(aw,SMAT["aw"+(hl.b%3)]||(SMAT["aw"+(hl.b%3)]=awningMat(["#7a1f1f","#1f4a35","#2a3a6a"][hl.b%3])),hx,hy+hh+0.2,zf+0.62,0,-1.0,0,1,1,1,sb)}
    return}
  // windows: recessed glass with real joinery, a surround, a sill, shutters or railings
  const zr=zf-TH*0.55;const g=hl.lit?GLASS_LIT:GLASS;const fm=st==="jerusalem"?SMAT.xsteel:smat("x","frame");
  if(hl.arch)pane(hl,g,zr-0.03,sb,0.02);else bbox(hw+0.04,hh+0.04,0.02,g,hx,hy+hh/2,zr-0.03,0,sb);
  const fw=st==="jerusalem"?0.05:0.07;
  for(const sx of[-1,1])bbox(fw,rect+2*PEN,0.09,fm,hx+sx*(hw/2-fw/2+PEN),hy+rect/2,zr,0,sb);
  bbox(hw+2*PEN,fw,0.09,fm,hx,hy+fw/2-PEN,zr,0,sb);if(!hl.arch)bbox(hw+2*PEN,fw,0.09,fm,hx,hy+hh-fw/2+PEN,zr,0,sb);
  bbox(0.05,rect,0.07,fm,hx,hy+rect/2,zr+0.01,0,sb);
  const nT=st==="jerusalem"?1:(hh>2?3:2);for(let k=1;k<=nT;k++)bbox(hw,0.03,0.05,fm,hx,hy+rect*k/(nT+1),zr+0.01,0,sb);
  if(hl.arch){B(new THREE.TorusGeometry(hw/2-fw/2,fw/2,6,16,Math.PI),fm,hx,hy+rect,zr,0,0,0,1,1,1,sb)}
  // trisim (Jerusalem): a half-lowered slatted metal shutter inside the opening
  if(P.trisim&&Math.random()<0.7){const dn=rnd(0.2,0.6)*hh;bbox(hw+2*PEN,dn,0.04,SMAT["sh0x5f7f96"]||(SMAT["sh0x5f7f96"]=louvre(0x5f7f96)),hx,hy+hh-dn/2,zf-0.08,0,sb)}
  // surround
  const sw=P.surround;if(sw){if(hl.arch){B(new THREE.TorusGeometry(hw/2+sw/2+0.012,sw/2,6,18,Math.PI),T,hx,hy+rect,zf+0.02,0,0,0,1,1,1,sb);bbox(sw*1.6,sw*2.4,0.14,T,hx,hy+hh+sw*0.9,zf+0.05,0,sb)}
    else bbox(hw+2*sw+0.024,sw,0.1,T,hx,hy+hh+sw/2+0.012,zf+0.035,0,sb);
    for(const sx of[-1,1])bbox(sw,rect+(hl.arch?0:sw)+0.012,0.1,T,hx+sx*(hw/2+sw/2+0.012),hy+(rect+(hl.arch?0:sw))/2,zf+0.035,0,sb)}
  if(P.lintel){bbox(hw+0.5,0.16,0.22,smat("x","wood"),hx,hy+hh+0.08,zf+0.07,0,sb)}
  // sill
  if(P.sill>0.3||st==="paris")bbox(hw+0.44,0.09,0.32,BS,hx,hy-0.05,zf+0.14,0,sb);
  // Haussmann window hoods on consoles
  if(P.hood&&P.hood.includes(hl.f)&&!hl.arch){mold(MOLD_HOOD,hw+0.75,T,hx,hy+hh+sw+0.03,zf,sb);for(const sx of[-1,1])bbox(0.14,0.42,0.2,T,hx+sx*(hw/2+sw+0.12),hy+hh+sw-0.15,zf+0.08,0,sb)}
  // railings across French windows / balconettes
  if(P.gardecorps&&hl.f>0&&!(P.balcony&&P.balcony.includes(hl.f))){B(new THREE.PlaneGeometry(hw+0.12,0.9),RAIL,hx,hy+0.5,zf+0.06,0,0,0,1,1,1,sb);bbox(hw+0.16,0.04,0.06,IRON,hx,hy+0.96,zf+0.06,0,sb)}
  if(P.balconette&&hl.f===1){bbox(hw+0.5,0.1,0.5,BS,hx,hy-0.02,zf+0.25-PEN,0,sb);for(const sx of[-1,1])B(prism([[-PEN,0],[0.45,0],[0.08,-0.35],[-PEN,-0.35]],0.12),BS,hx+sx*(hw/2+0.15),hy-0.07,zf,0,0,0,1,1,1,sb);
    B(new THREE.PlaneGeometry(hw+0.48,0.9),RAIL,hx,hy+0.48,zf+0.49,0,0,0,1,1,1,sb);bbox(hw+0.5,0.04,0.05,IRON,hx,hy+0.94,zf+0.49,0,sb)}
  if(st==="jerusalem"&&hl.f>0&&Math.random()<STY.jerusalem.balconyP){bbox(hw+1.0,0.16,1.1,T,hx,hy-0.1,zf+0.55-PEN,0,sb);for(const sx of[-1,1])bbox(0.04,0.95,1.1,IRON,hx+sx*(hw/2+0.48),hy+0.45,zf+0.56,0,sb);bbox(hw+1.0,0.95,0.03,IRON,hx,hy+0.45,zf+1.08,0,sb)}
  // shutters folded back against the wall
  if(P.shutter){const sm=SMAT["sh"+shutC]||(SMAT["sh"+shutC]=louvre(shutC));const lw=hw/2-0.02;for(const sx of[-1,1])bbox(lw,rect+0.06,0.045,sm,hx+sx*(hw/2+(sw||0)+0.03+lw/2),hy+rect/2,zf+0.022-PEN,0,sb)}}
function awningMat(c){const cv=cvs(64,(g,S)=>{for(let i=0;i<8;i++){g.fillStyle=i%2?c:"#efe6d2";g.fillRect(i*S/8,0,S/8,S)}});const t=ctex(cv,[3,1]);const m=mat(0xffffff,0.9,{map:t,side:THREE.DoubleSide});m.userData.keepUV=true;return m}
// glass curtain-wall facade for the modern city
function modernFace(o,w,h,fl,gh,fh,zf,sb,side){const T=smat("modern","trim"),Wm=o.col?wallFor("modern",o.col):smat("modern","wall");const lit=o.lit||0;
  // ground floor: tall shop glazing with a canopy
  bbox(w-0.6,gh-0.8,0.04,GLASS,0,(gh-0.8)/2+0.2,zf+0.03,0,sb);for(let x=-w/2+0.3;x<=w/2-0.3+0.01;x+=(w-0.6)/4)bbox(0.1,gh-0.8,0.14,T,x,(gh-0.8)/2+0.2,zf+0.06-PEN,0,sb);
  bbox(w-0.2,0.2,1.4,T,0,gh-0.4,zf+0.7-PEN,0,sb);if(side===0)bbox(Math.min(5,w*0.5),0.5,0.1,signMat(["CAFÉ","BIKES","BOOKS","MARKET","PHARMACY","BAKERY"][Math.floor(Math.random()*6)],"#20262c","#f2f2f2","bold 52px Helvetica, Arial, sans-serif"),0,gh-0.05,zf+1.4,0,sb);
  const bandy=o.col&&Math.random()<0.5;
  for(let f=1;f<fl;f++){const y0=gh+(f-1)*fh;
    if(bandy){bbox(w+0.02,0.9,0.18,Wm,0,y0+0.45,zf+0.09-PEN,0,sb);}else bbox(w+0.02,0.35,0.18,T,0,y0+0.17,zf+0.09-PEN,0,sb);
    const gy0=y0+(bandy?0.9:0.35),gh2=fh-(bandy?0.9:0.35);const n=Math.max(2,Math.round(w/1.6));
    for(let k=0;k<n;k++){const x=-w/2+(k+0.5)*w/n;bbox(w/n-0.02,gh2,0.03,Math.random()<lit?GLASS_LIT:GLASS,x,gy0+gh2/2,zf+0.03,0,sb)}
    for(let k=0;k<=n;k++)bbox(0.07,gh2,0.16,T,-w/2+k*w/n,gy0+gh2/2,zf+0.08-PEN,0,sb);
    if(o.__ty===undefined)o.__ty=Math.floor(Math.random()*3);
    if(o.__ty===0){// balconies: a slab with a glass balustrade on steel posts, every floor
      bbox(w-0.4,0.16,1.25,T,0,y0+0.08,zf+0.62,0,sb);bbox(w-0.5,0.95,0.03,GLASS,0,y0+0.65,zf+1.22,0,sb);bbox(w-0.45,0.05,0.07,IRON,0,y0+1.14,zf+1.22,0,sb);for(let x=-w/2+0.3;x<=w/2-0.3;x+=1.4)bbox(0.04,1.0,0.04,IRON,x,y0+0.66,zf+1.22,0,sb)}
    else if(o.__ty===1){// vertical fins between the windows
      for(let k=0;k<=n;k++)bbox(0.12,fh,0.55,T,-w/2+k*w/n,y0+fh/2,zf+0.28,0,sb)}
    else{// a sunshade ledge over each window row
      bbox(w,0.08,0.7,T,0,y0+fh-0.1,zf+0.36,0,sb)}}
  bbox(w+0.04,0.8,0.25,T,0,h+0.3,zf+0.1-PEN,0,sb)}
function roofOf(st,P,o,w,d,h,fl,base,nb,bay,sides){
  if(P.roof==="zinc"||P.roof==="slate"){const R=P.roof==="zinc"?(SMAT.zinc||(SMAT.zinc=zincMat())):smat(st,"roofM");const rb=h+(P.cornice==="big"?0.55:0.22);
    bbox(w-0.03,rb-h+0.06,d-0.1,smat(st,"wall"),0,(h+rb+0.06)/2,0,0,base);
    const lo=P.roof==="zinc"?3.0:2.6,hi=P.roof==="zinc"?3.8:4.4,inset=P.roof==="zinc"?0.95:1.1;
    B(prism([[-d/2+0.05,0],[-d/2+inset,lo],[-d/2+inset+1.6,hi],[d/2-inset-1.6,hi],[d/2-inset,lo],[d/2-0.05,0]],w),R,0,rb,0,0,0,0,1,1,1,base);
    if(P.roof==="zinc")for(let x=-w/2+0.5;x<w/2;x+=0.5)B(new THREE.BoxGeometry(0.03,Math.hypot(lo,inset-0.05)+0.02,0.04),R,x,rb+lo/2,d/2-0.05-(inset-0.05)/2+0.02,0,Math.atan2(inset-0.05,lo),0,1,1,1,base);
    B(new THREE.CylinderGeometry(0.09,0.09,w,8,1,true,0,Math.PI),IRON,0,rb+0.02,d/2+0.02,0,0,Math.PI/2,1,1,1,base);
    // dormers
    for(const side of sides){const sb=new THREE.Matrix4().makeRotationY(side).premultiply(base);for(let b=0;b<nb;b++){const x=-w/2+bay*(b+0.5);const dz=d/2-0.4;const T=smat(st,"trim");
      bbox(1.35,2.0,1.6,T,x,rb+1.15,dz-0.8,0,sb);bbox(0.8,1.25,0.02,Math.random()<(o.lit||0)?GLASS_LIT:GLASS,x,rb+1.05,dz-0.05,0,sb);
      for(const sx of[-1,1])bbox(0.12,1.3,0.12,T,x+sx*0.46,rb+1.05,dz+0.02,0,sb);bbox(1.04,0.12,0.12,T,x,rb+1.74,dz+0.02,0,sb);bbox(1.1,0.1,0.25,T,x,rb+0.38,dz+0.06,0,sb);
      bbox(0.05,1.25,0.04,smat("x","frame"),x,rb+1.05,dz-0.02,0,sb);bbox(0.8,0.04,0.04,smat("x","frame"),x,rb+1.25,dz-0.02,0,sb);
      if(b%2===0||P.roof==="slate")B(prism([[-0.82,0],[0,0.62],[0.82,0],[0.82,-0.06],[0,0.52],[-0.82,-0.06]],1.9),R,x,rb+2.15,dz-0.75,Math.PI/2,0,0,1,1,1,sb);
      else B(new THREE.CylinderGeometry(0.78,0.78,1.9,14,1,false,-Math.PI/2,Math.PI),R,x,rb+2.12,dz-0.75,0,Math.PI/2,0,1,1,1,sb)}}
    // chimney stacks on the party walls
    for(const sx of[-1,1]){const cx=sx*(w/2-0.5);bbox(0.95,2.6,2.6,smat("x","brick"),cx,rb+hi+0.6,0,0,base);bbox(1.1,0.14,2.8,smat(st,"trim"),cx,rb+hi+1.95,0,0,base);for(let k=0;k<4;k++){B(lathe([[0.12,0],[0.14,0.05],[0.1,0.4],[0.13,0.5],[0.0,0.5]],8),CLAY,cx,rb+hi+2.0,-0.9+k*0.6,0,0,0,1,1,1,base);if(k===1)CHIMNEYS.push(new THREE.Vector3(cx,rb+hi+2.6,-0.9+k*0.6).applyMatrix4(base))}}}
  else if(P.roof==="stepped"){const R=smat(st,"roofM"),W=smat(st,"wall"),T=smat(st,"trim");const rh=w*0.85;
    B(prism([[-w/2-0.15,-0.12],[0,rh],[w/2+0.15,-0.12],[w/2+0.15,-0.3],[0,rh-0.18],[-w/2-0.15,-0.3]],d-0.4),R,0,h,0,Math.PI/2,0,0,1,1,1,base);
    for(const side of sides){const sb=new THREE.Matrix4().makeRotationY(side).premultiply(base);const n=5;for(let k=0;k<n;k++){const ww=w*(1-k/n),hh=rh/n;bbox(ww,hh+0.05,0.45,W,0,h+k*hh+hh/2,d/2-0.2,0,sb);bbox(ww+0.12,0.1,0.55,T,0,h+(k+1)*hh,d/2-0.2,0,sb)}
      bbox(0.6,0.9,0.05,GLASS,0,h+rh*0.35,d/2+0.035,0,sb);bbox(0.7,0.08,0.12,T,0,h+rh*0.35-0.5,d/2+0.06,0,sb);B(new THREE.CylinderGeometry(0.06,0.06,0.9,6),IRON,0,h+rh+0.45,d/2-0.2,0,0,0,1,1,1,sb)}
    bbox(0.7,1.6,0.7,smat("x","brick"),w/2-0.6,h+rh*0.6,-d/4,0,base)}
  else if(P.roof==="gable"){const R=smat(st,"roofM");B(prism([[-d/2-0.55,-0.12],[0,1.85],[d/2+0.55,-0.12],[d/2+0.55,-0.3],[0,1.67],[-d/2-0.55,-0.3]],w+0.6),R,0,h+0.05,0,0,0,0,1,1,1,base);
    B(prism([[-d/2+0.01,0],[0,1.7],[d/2-0.01,0]],w-0.02),smat(st,"wall"),0,h,0,0,0,0,1,1,1,base);
    B(new THREE.CylinderGeometry(0.13,0.13,w+0.7,10),CLAY,0,h+1.9,0,0,0,Math.PI/2,1,1,1,base);
    for(const side of sides){const sb=new THREE.Matrix4().makeRotationY(side).premultiply(base);for(let x=-w/2;x<=w/2;x+=0.5)bbox(0.09,0.1,0.6,smat("x","wood"),x,h-0.07,d/2+0.28,0,sb);for(let x=-w/2-0.25;x<=w/2+0.25;x+=0.34)bbox(0.16,0.2,0.04,CLAY,x,h-0.1,d/2+0.56,0,sb)}}
  else{// flat roof with a parapet
    const T=smat(st,"trim");for(const sz of[-1,1])bbox(w,0.8,0.25,T,0,h+0.55,sz*(d/2-0.12),0,base);for(const sx of[-1,1])bbox(0.25,0.8,d-0.5,T,sx*(w/2-0.12),h+0.55,0,0,base);
    bbox(w-0.4,0.1,d-0.4,smat(st,"base"),0,h+0.2,0,0,base);
    if(st==="jerusalem"){for(let k=0;k<1+Math.floor(Math.random()*2);k++){const tx=rnd(-w/3,w/3),tz=rnd(-1.2,1.2);B(new THREE.CylinderGeometry(0.45,0.45,1.5,14),SMAT.xtank,tx,h+1.25,tz,0,0,Math.PI/2,1,1,1,base);for(const sx of[-0.6,0.6])bbox(0.06,0.8,0.8,IRON,tx+sx,h+0.6,tz,0,base);
        B(new THREE.BoxGeometry(1.0,0.05,1.7),SMAT.xsolar,tx+1.4,h+0.9,tz,0,-0.6,0,1,1,1,base)}
      if(Math.random()<0.6){B(new THREE.CylinderGeometry(0.02,0.02,2.5,5),IRON,rnd(-w/3,w/3),h+1.5,rnd(-1,1),0,0,0,1,1,1,base)}}
    if(st==="modern"){bbox(w*0.35,2.4,d*0.35,T,rnd(-w/5,w/5),h+1.4,0,0,base);for(let k=0;k<3;k++)bbox(1.2,1.0,1.0,SMAT.xtank,rnd(-w/3,w/3),h+0.7,rnd(-d/4,d/4),0,base)}}}
SMAT.xwood=woodPaint(0x6a4a30);SMAT.xframe=woodPaint(0xefe8da);SMAT.xsteel=mat(0x3c4a40,0.5,{metalness:0.4});SMAT.xsolar=mat(0x1c2a44,0.15,{metalness:0.5});

// ---- organic trees ----
const LEAFM={};function leafMat(col){if(LEAFM[col])return LEAFM[col];const m=new THREE.MeshStandardMaterial({vertexColors:true,roughness:0.85,metalness:0,envMapIntensity:0.4});m.normalMap=noiseN();m.normalScale=new THREE.Vector2(1.4,1.4);m.userData.col=col;return LEAFM[col]=m}
const BLOBS=[];const LEAFC={};function leafCore(col){if(LEAFC[col])return LEAFC[col];const m=leafMat(col).clone();m.color.setScalar(0.42);m.normalMap=null;return LEAFC[col]=m}
function blobGeo(seed,col){const g=new THREE.IcosahedronGeometry(1,3);const p=g.attributes.position;const c=new Float32Array(p.count*3);const base=new THREE.Color(col);const v=new THREE.Vector3();
  for(let i=0;i<p.count;i++){v.fromBufferAttribute(p,i);const n=fbm(v.x*1.6+seed,v.y*1.6,v.z*1.6)*0.28+vnoise(v.x*5+seed,v.y*5,v.z*5)*0.07;v.multiplyScalar(1+n);if(v.y<-0.3)v.y=-0.3+(v.y+0.3)*0.45;p.setXYZ(i,v.x,v.y,v.z);
    const shade=0.55+0.45*Math.min(1,Math.max(0,(v.y+0.4)/1.3))+n*0.6;const cc=base.clone().multiplyScalar(shade).offsetHSL(rnd(-0.01,0.01),0,0);c[i*3]=cc.r;c[i*3+1]=cc.g;c[i*3+2]=cc.b}
  g.setAttribute("color",new THREE.BufferAttribute(c,3));g.computeVertexNormals();return g}
const TREES=[];let BARK=null;
function barkMat(){if(BARK)return BARK;const cv=cvs(128,(g,S)=>{g.fillStyle="#6b5038";g.fillRect(0,0,S,S);for(let i=0;i<60;i++){g.fillStyle=["#5a4230","#7a5c40","#4c3826"][i%3];g.fillRect(Math.random()*S,0,rnd(2,6),S)}});BARK=mat(0xffffff,0.95,{map:ctex(cv)});photo(BARK,"bark",{k:1,tint:0xd8ccbc});BARK.normalScale=new THREE.Vector2(1.5,1.5);BARK.userData.tile=0.8;return BARK}
function organicTree(x,z,s,opt){opt=opt||{};const col=opt.col||ERA.leaf||0x5f9e45;const g=new THREE.Group();g.position.set(x,0,z);g.scale.setScalar(s);g.rotation.y=Math.random()*6.28;scene.add(g);
  const bm=barkMat();const t=new THREE.Mesh(lathe([[0.34,0],[0.24,0.3],[0.2,1.2],[0.17,2.2],[0.05,2.6]],10),bm);t.castShadow=true;t.receiveShadow=true;g.add(t);
  for(let k=0;k<3;k++){const a=k/3*6.28+rnd(-.3,.3);const br=new THREE.Mesh(new THREE.CylinderGeometry(0.05,0.1,1.3,6),bm);br.position.set(Math.cos(a)*0.35,2.0,Math.sin(a)*0.35);br.rotation.set(Math.sin(a)*0.7,0,-Math.cos(a)*0.7);br.castShadow=true;g.add(br)}
  const lm=leafMat(col);const key=col;if(!BLOBS[key])BLOBS[key]=[0,1,2,3].map(i=>blobGeo(i*13.7,col));
  const crown=new THREE.Group();crown.position.y=2.2;g.add(crown);
  const parts=[[0,0.9,0,1.45],[0.9,0.5,0.3,1.0],[-0.8,0.6,-0.4,1.05],[0.2,0.5,-0.95,0.95],[-0.3,0.45,0.9,0.95],[0.1,1.75,0.1,0.95]];
  const core=leafCore(col);for(const [px,py,pz,r0] of parts){const r=r0*0.56;const b=new THREE.Mesh(BLOBS[key][Math.floor(Math.random()*4)],core);b.position.set(px*rnd(.85,1.15),py,pz*rnd(.85,1.15));b.scale.setScalar(r*rnd(0.85,1.1));b.rotation.set(rnd(0,6),rnd(0,6),rnd(0,6));b.castShadow=true;b.receiveShadow=true;crown.add(b)}
  crown.scale.setScalar(0.82);LEAFQ.push({x,y:(2.2+0.95)*s,z,r:1.95*s,sy:0.82,sz:s,n:Math.round(760*s),col:new THREE.Color(col).multiplyScalar(1.15)});
  TREES.push({c:crown,ph:Math.random()*6});colliders.circ.push([x,z,0.45*s]);return g}
function organicCypress(x,z,h){const col=0x3f6b3a;const lm=leafMat(col);if(!BLOBS["c"])BLOBS["c"]=[0,1].map(i=>blobGeo(i*7.1+40,col));
  const g=new THREE.Group();g.position.set(x,0,z);scene.add(g);const t=new THREE.Mesh(new THREE.CylinderGeometry(0.1,0.16,0.8,6),barkMat());t.position.y=0.4;g.add(t);
  const crown=new THREE.Group();g.add(crown);const n=Math.max(3,Math.round(h/1.3));for(let k=0;k<n;k++){const f=k/(n-1);const r=0.95*(1-f*0.75);const b=new THREE.Mesh(BLOBS["c"][k%2],lm);b.position.y=0.9+f*(h-1.4);b.scale.set(r,r*1.25,r);b.rotation.y=k;b.castShadow=true;crown.add(b)}
  crown.scale.set(0.8,1,0.8);LEAFQ.push({x,y:h/2+0.4,z,r:0.95,sy:(h-1)/2/0.95,sz:0.75,n:Math.round(h*95),col:0x46703e});
  TREES.push({c:crown,ph:Math.random()*6,stiff:1});colliders.circ.push([x,z,0.7])}
function bareTree(x,z,s){const bm=barkMat();const base=new THREE.Matrix4().compose(new THREE.Vector3(x,0,z),new THREE.Quaternion().setFromEuler(new THREE.Euler(0,Math.random()*6,0)),new THREE.Vector3(s,s,s));
  function branch(m,len,r,depth){const g=new THREE.CylinderGeometry(r*0.65,r,len,6);g.translate(0,len/2,0);g.applyMatrix4(m);B(g,bm,0,0,0,0,0,0,1,1,1,base);
    if(depth===0)return;const top=new THREE.Matrix4().makeTranslation(0,len,0).premultiply(m);const n=depth>1?3:2;
    for(let i=0;i<n;i++){const a=i/n*6.28+rnd(-.4,.4);const rot=new THREE.Matrix4().makeRotationFromEuler(new THREE.Euler(Math.sin(a)*rnd(0.4,0.75),0,Math.cos(a)*rnd(0.4,0.75)));branch(rot.premultiply(top),len*rnd(0.6,0.75),r*0.6,depth-1)}}
  branch(new THREE.Matrix4(),2.4,0.26,4);colliders.circ.push([x,z,0.4*s])}
// classic street lamp
const LAMPGLOW=new THREE.MeshStandardMaterial({color:0xfff0c8,emissive:0xffc070,emissiveIntensity:2.2,roughness:0.3});
const LAMPS=[];
function lamp(x,z,style){LAMPS.push([x,z,style==="modern"?5.3:3.4]);const base=new THREE.Matrix4().makeTranslation(x,0,z);
  if(style==="modern"){B(new THREE.CylinderGeometry(0.06,0.09,5.5,10),IRON,0,2.75,0,0,0,0,1,1,1,base);bbox(0.9,0.08,0.25,IRON,0.4,5.5,0,0,base);bbox(0.6,0.03,0.18,LAMPGLOW,0.5,5.45,0,0,base)}
  else{B(lathe([[0.22,0],[0.2,0.25],[0.1,0.4],[0.09,0.9],[0.06,1.0],[0.06,3.2],[0.1,3.3],[0.12,3.4],[0,3.4]],12),IRON,0,0,0,0,0,0,1,1,1,base);
    B(lathe([[0.12,0],[0.24,0.05],[0.2,0.6],[0.28,0.7],[0.0,0.95]],4),IRON,0,3.4,0,Math.PI/4,0,0,1,1,1,base);B(new THREE.CylinderGeometry(0.17,0.12,0.5,4),LAMPGLOW,0,3.72,0,Math.PI/4,0,0,1,1,1,base)}
  const gl=new THREE.Sprite(new THREE.SpriteMaterial({map:glowTex,color:0xffb060,blending:THREE.AdditiveBlending,depthWrite:false,transparent:true,opacity:0.35}));gl.position.set(x+(style==="modern"?0.5:0),style==="modern"?5.4:3.75,z);gl.scale.set(1.6,1.6,1);scene.add(gl);
  colliders.circ.push([x,z,0.3])}

// ---- distant terrain so the world doesn't end in a flat edge ----
function hills(col,inner){const g=new THREE.RingGeometry(inner||75,420,96,24);const p=g.attributes.position;const c=new Float32Array(p.count*3);const base=new THREE.Color(col);
  for(let i=0;i<p.count;i++){const x=p.getX(i),y=p.getY(i);const r=Math.hypot(x,y),t=Math.max(0,Math.min(1,(r-(inner||75))/120));const hgt=Math.pow(t,1.4)*(28+fbm(x/60,y/60,2)*26)+fbm(x/18,y/18,5)*3*t;p.setZ(i,hgt);
    const cc=base.clone().multiplyScalar(0.8+0.3*fbm(x/25,y/25,9)+0.15*t);c[i*3]=cc.r;c[i*3+1]=cc.g;c[i*3+2]=cc.b}
  g.setAttribute("color",new THREE.BufferAttribute(c,3));g.computeVertexNormals();const m=new THREE.Mesh(g,new THREE.MeshStandardMaterial({vertexColors:true,roughness:0.95,normalMap:noiseN(),normalScale:new THREE.Vector2(0.6,0.6)}));m.rotation.x=-Math.PI/2;m.position.y=-0.05;m.receiveShadow=true;scene.add(m);try{photoHills(m.material,col)}catch(e){}}

// ---- grass: curved tapered blades with a root-to-tip gradient, wind, and blades that part around the player ----
const WIND={value:0};const PPOS={value:new THREE.Vector3(0,-99,0)};
function bladeTuft(){const P=[],C=[],I=[];let v=0;const nb=8;
  for(let k=0;k<nb;k++){const a=Math.random()*6.283,ox=Math.cos(a)*rnd(0,0.11),oz=Math.sin(a)*rnd(0,0.11),fa=Math.random()*6.283;const h=rnd(0.14,0.32),w0=rnd(0.012,0.02),lean=rnd(0.03,0.1);
    const dx=Math.cos(fa),dz=Math.sin(fa),px=-dz,pz=dx;const S=2;
    for(let s=0;s<=S;s++){const t=s/S;const w=w0*Math.pow(1-t,0.75);const cx=ox+dx*lean*t*t,cz=oz+dz*lean*t*t,cy=h*t*(1-0.08*t);
      const c=[0.10+0.32*t,0.22+0.45*t,0.06+0.16*t];
      if(s<S){P.push(cx-px*w,cy,cz-pz*w,cx+px*w,cy,cz+pz*w);C.push(...c,...c)}else{P.push(cx,cy,cz);C.push(...c)}}
    for(let s=0;s<S-1;s++){const b=v+s*2;I.push(b,b+1,b+2,b+1,b+3,b+2)}const b=v+(S-1)*2;I.push(b,b+1,b+2);v+=S*2+1}
  const g=new THREE.BufferGeometry();g.setAttribute("position",new THREE.Float32BufferAttribute(P,3));g.setAttribute("color",new THREE.Float32BufferAttribute(C,3));g.setIndex(I);
  const n=new Float32Array(P.length);for(let i=0;i<n.length;i+=3){n[i]=0;n[i+1]=1;n[i+2]=0}g.setAttribute("normal",new THREE.BufferAttribute(n,3));return g}
function grassField(){const ground=[];scene.traverse(o=>{if(o.isMesh&&o.material===M.grass)ground.push(o)});if(!ground.length)return;scene.updateMatrixWorld(true);
  const flat=[];scene.traverse(o=>{if(o.isMesh&&!o.isInstancedMesh&&o.geometry){if(!o.geometry.boundingBox)o.geometry.computeBoundingBox();const bb=o.geometry.boundingBox.clone().applyMatrix4(o.matrixWorld);if(bb.max.y<0.25&&bb.max.y-bb.min.y<0.2)flat.push(o)}});
  const mob=matchMedia("(pointer:coarse)").matches;const N=mob?20000:36000;const blade=bladeTuft();
  const gm=new THREE.MeshStandardMaterial({color:0xffffff,vertexColors:true,roughness:0.75,side:THREE.DoubleSide,emissive:0x2a3a08,emissiveIntensity:0.0});
  gm.onBeforeCompile=sh=>{sh.uniforms.wind=WIND;sh.uniforms.ppos=PPOS;sh.vertexShader="uniform float wind;uniform vec3 ppos;varying float vTip;\n"+sh.vertexShader.replace("#include <begin_vertex>",`#include <begin_vertex>
 float hh=clamp(position.y/0.32,0.,1.);vTip=hh;vec4 wp=instanceMatrix*vec4(0.,0.,0.,1.);
 float gust=sin(wind*0.6+wp.x*0.05+wp.z*0.04)*0.5+0.5;
 vec2 sway=vec2(sin(wind*2.1+wp.x*0.7+wp.z*0.3+position.x*4.),cos(wind*1.7+wp.z*0.6+position.z*4.))*(0.03+0.07*gust);
 vec2 dp=wp.xz-ppos.xz;float dd=length(dp);float push=(1.-smoothstep(0.25,1.25,dd));vec2 away=dd>0.001?dp/dd:vec2(0.);
 mat3 im=mat3(instanceMatrix);vec3 wo=vec3(sway.x*0.5+away.x*push*0.3,-push*0.12,sway.y*0.5+away.y*push*0.3)*hh*hh;transformed+=inverse(im)*wo;`);
   sh.fragmentShader="varying float vTip;\n"+sh.fragmentShader.replace("#include <emissivemap_fragment>","#include <emissivemap_fragment>\n totalEmissiveRadiance+=vec3(0.16,0.2,0.04)*vTip*vTip*0.5;")};
  const im=new THREE.InstancedMesh(blade,gm,N);im.receiveShadow=true;im.castShadow=false;im.frustumCulled=false;const ray=new THREE.Raycaster(),dn=new THREE.Vector3(0,-1,0),m4=new THREE.Matrix4(),q=new THREE.Quaternion(),e=new THREE.Euler(),col=new THREE.Color();let k=0,tries=0;
  while(k<N&&tries<N*3){tries++;const r=Math.pow(Math.random(),0.8)*50,a=Math.random()*6.28;const x=Math.cos(a)*r,z=Math.sin(a)*r;
    if(colliders.circ.some(c=>Math.hypot(x-c[0],z-c[1])<c[2]*0.8)||colliders.box.some(b=>x>b[0]&&x<b[1]&&z>b[2]&&z<b[3]))continue;
    ray.set(new THREE.Vector3(x,2,z),dn);const hit=ray.intersectObjects(flat,false)[0];if(!hit||hit.object.material!==M.grass)continue;
    const patch=fbm(x/6,z/6,1);const s=rnd(0.75,1.2)*(0.8+0.5*Math.max(0,patch));const gh=ERA.grassH||1;m4.compose(new THREE.Vector3(x,hit.point.y,z),q.setFromEuler(e.set(0,Math.random()*6.28,0)),new THREE.Vector3(s,s*rnd(0.85,1.25)*gh,s));im.setMatrixAt(k,m4);
    im.setColorAt(k,col.setRGB(0.95+patch*0.2,1.0+patch*0.1,0.85+rnd(-0.1,0.1)));k++}
  im.count=k;scene.add(im);GRASS=im;M.grass.color.setRGB(0.5,0.66,0.36)}
let GRASS=null;

// ---- contact shadows under people ----
const CONTACT=new THREE.MeshBasicMaterial({map:softTex,transparent:true,depthWrite:false,opacity:0.7,color:0x000000});
function contact(g,r){if(g.userData.blob)return;const p=new THREE.Mesh(new THREE.PlaneGeometry(1,1),CONTACT);p.rotation.x=-Math.PI/2;p.position.y=0.025;p.scale.set(r,r,1);p.renderOrder=1;g.add(p);g.userData.blob=p}
// normal maps for every painted surface, noise relief for plain ones
function surfacePass(){const seen=new Set();const doM=m=>{if(!m||seen.has(m)||!m.isMeshStandardMaterial)return;seen.add(m);if(m.normalMap||m.transparent||m.vertexColors||m.alphaMap)return;if(m.emissive&&m.emissive.getHex()!==0)return;
  if(m.map&&m.map.userData&&m.map.userData.cv){m.normalMap=nmFrom(m.map,2.4);if(m.normalScale.x===1)m.normalScale.set(0.85,0.85);m.needsUpdate=true}
};
  scene.traverse(o=>{if(o.isMesh)(Array.isArray(o.material)?o.material:[o.material]).forEach(doM)});Object.values(M).forEach(doM);
  const wn=noiseN().clone();wn.needsUpdate=true;wn.repeat.set(4,4);M.water.normalMap=wn;M.water.normalScale=new THREE.Vector2(0.6,0.6);M.water.roughness=0.04;M.water.envMapIntensity=1.6;M.water.needsUpdate=true;WATERN=wn}
let WATERN=null;
function worldTick(T){WIND.value=T;for(const t of TREES){t.c.rotation.z=Math.sin(T*0.9+t.ph)*(t.stiff?0.012:0.03);t.c.rotation.x=Math.cos(T*0.7+t.ph)*(t.stiff?0.008:0.02)}if(WATERN){WATERN.offset.set(T*0.01,T*0.006)}}
// ---- foliage: one leaf-cluster card, scattered by the hundreds through every crown (same trick as the grass) ----
const LEAFQ=[];
function leafTex(){const c=cvs(256,(g,S)=>{g.clearRect(0,0,S,S);const leaf=(x,y,a,l,w,sh)=>{g.save();g.translate(x,y);g.rotate(a);const gr=g.createLinearGradient(-w,0,w,0);gr.addColorStop(0,`rgb(${Math.round(150*sh)},${Math.round(205*sh)},${Math.round(120*sh)})`);gr.addColorStop(0.5,`rgb(${Math.round(205*sh)},${Math.round(240*sh)},${Math.round(165*sh)})`);gr.addColorStop(1,`rgb(${Math.round(170*sh)},${Math.round(220*sh)},${Math.round(135*sh)})`);
      g.fillStyle=gr;g.beginPath();g.moveTo(0,0);g.quadraticCurveTo(w,-l*0.45,0,-l);g.quadraticCurveTo(-w,-l*0.45,0,0);g.fill();g.strokeStyle="rgba(90,130,70,.55)";g.lineWidth=1;g.beginPath();g.moveTo(0,0);g.lineTo(0,-l*0.92);g.stroke();g.restore()};
    for(let t=0;t<6;t++){const a=t/6*6.283+rnd(-.25,.25),len=rnd(70,108);g.strokeStyle="rgba(96,78,50,.9)";g.lineWidth=2.2;g.beginPath();g.moveTo(S/2,S/2);g.lineTo(S/2+Math.cos(a)*len,S/2+Math.sin(a)*len);g.stroke();
      for(let k=1;k<=6;k++){const f=k/6,x=S/2+Math.cos(a)*len*f,y=S/2+Math.sin(a)*len*f;for(const sd of[-1,1])leaf(x,y,a+Math.PI/2+sd*rnd(0.75,1.2),rnd(26,38)*(1.1-f*0.35),rnd(7,10),rnd(0.72,1))}leaf(S/2+Math.cos(a)*len,S/2+Math.sin(a)*len,a+Math.PI/2,rnd(28,36),9,1)}});
  const t=new THREE.CanvasTexture(c);t.encoding=THREE.sRGBEncoding;t.anisotropy=4;return t}
function leafPass(){if(!LEAFQ.length)return;let N=0;for(const q of LEAFQ)N+=q.n;const geo=new THREE.PlaneGeometry(1,1);const ac=new Float32Array(N*3);
  const m=new THREE.MeshStandardMaterial({map:leafTex(),alphaTest:0.5,side:THREE.DoubleSide,roughness:0.62,envMapIntensity:0.35});
  m.onBeforeCompile=sh=>{sh.uniforms.wind=WIND;sh.vertexShader="attribute vec3 aCenter;uniform float wind;\n"+sh.vertexShader.replace("#include <beginnormal_vertex>",`vec3 wpos0=(instanceMatrix*vec4(position,1.)).xyz;vec3 wn=normalize(wpos0-aCenter+vec3(0.,0.25,0.));vec3 objectNormal=inverse(mat3(instanceMatrix))*wn;`)
     .replace("#include <begin_vertex>",`#include <begin_vertex>
 float sw=sin(wind*1.4+aCenter.x*0.4+aCenter.z*0.3+wpos0.y*1.7);transformed+=inverse(mat3(instanceMatrix))*vec3(sw*0.05,sw*0.015,cos(wind*1.1+aCenter.z+wpos0.x*1.3)*0.04);`);
    sh.fragmentShader=sh.fragmentShader.replace("#include <normal_fragment_begin>","#include <normal_fragment_begin>\n normal=normalize(vNormal);geometryNormal=normal;")};
  const im=new THREE.InstancedMesh(geo,m,N);im.castShadow=true;im.receiveShadow=true;const m4=new THREE.Matrix4(),q=new THREE.Quaternion(),e=new THREE.Euler(),v=new THREE.Vector3(),col=new THREE.Color();let k=0;
  for(const L of LEAFQ){const base=new THREE.Color(L.col);for(let i=0;i<L.n;i++){v.set(rnd(-1,1),rnd(-1,1),rnd(-1,1));if(v.lengthSq()>1||v.lengthSq()<0.01){i--;continue}v.normalize();
      const d=L.r*(0.3+0.72*Math.pow(Math.random(),0.4));const x=L.x+v.x*d,y=L.y+v.y*d*L.sy,z=L.z+v.z*d;const s=rnd(0.8,1.3)*L.sz;
      m4.compose(new THREE.Vector3(x,y,z),q.setFromEuler(e.set(rnd(-1.2,1.2),Math.random()*6.28,rnd(-1.2,1.2))),new THREE.Vector3(s,s,s));im.setMatrixAt(k,m4);
      const sh=(0.42+0.62*(v.y*0.5+0.5))*(0.62+0.38*Math.min(1,d/L.r));col.copy(base).multiplyScalar(sh*rnd(0.85,1.12)).offsetHSL(rnd(-.015,.015),0,0);im.setColorAt(k,col);ac[k*3]=L.x;ac[k*3+1]=L.y;ac[k*3+2]=L.z;k++}}
  geo.setAttribute("aCenter",new THREE.InstancedBufferAttribute(ac,3));im.count=k;scene.add(im)}

// ---- cars built from real dimensions (VW Golf Mk7 2017: 4258 x 1799 x 1452, wheelbase 2620, 225/45 R17; Peugeot 403: 4470 x 1670 x 1510, wheelbase 2660) ----
// The body is a finely resampled side profile, extruded in slices and then bent in plan (narrower nose and tail) and in section (tumblehome), with smoothed normals.
function smoothNormals(g,deg){g=g.index?g.toNonIndexed():g;const P=g.attributes.position,n=P.count;const fn=new Float32Array(n*3);const a=new THREE.Vector3(),b=new THREE.Vector3(),c=new THREE.Vector3(),e=new THREE.Vector3(),f=new THREE.Vector3();
  for(let i=0;i<n;i+=3){a.fromBufferAttribute(P,i);b.fromBufferAttribute(P,i+1);c.fromBufferAttribute(P,i+2);e.subVectors(b,a);f.subVectors(c,a);e.cross(f);const l=e.length()||1;e.divideScalar(l);for(let k=0;k<3;k++){fn[(i+k)*3]=e.x;fn[(i+k)*3+1]=e.y;fn[(i+k)*3+2]=e.z}}
  const key=i=>Math.round(P.getX(i)*2000)+","+Math.round(P.getY(i)*2000)+","+Math.round(P.getZ(i)*2000);const M=new Map();for(let i=0;i<n;i++){const k=key(i);if(!M.has(k))M.set(k,[]);M.get(k).push(i)}
  const cos=Math.cos(deg*Math.PI/180);const N=new Float32Array(n*3);for(const L of M.values())for(const i of L){let x=0,y=0,z=0;for(const j of L){const d=fn[i*3]*fn[j*3]+fn[i*3+1]*fn[j*3+1]+fn[i*3+2]*fn[j*3+2];if(d>=cos){x+=fn[j*3];y+=fn[j*3+1];z+=fn[j*3+2]}}const l=Math.hypot(x,y,z)||1;N[i*3]=x/l;N[i*3+1]=y/l;N[i*3+2]=z/l}
  g.setAttribute("normal",new THREE.BufferAttribute(N,3));return g}
function profileShape(pts,res){const s=new THREE.Shape();s.moveTo(pts[0][0],pts[0][1]);for(let i=1;i<pts.length;i++){const p=pts[i];if(p.arc)s.absarc(p.arc[0],p.arc[1],p.arc[2],0,Math.PI,false);else if(p.q)s.quadraticCurveTo(p.q[0],p.q[1],p.q[2],p.q[3]);else s.lineTo(p[0],p[1])}
  const sp=s.getSpacedPoints(res||220);const o=new THREE.Shape(sp);return o}
function bodyExtrude(pts,W,opt){const bev=opt.bev||0.08;const g=new THREE.ExtrudeGeometry(profileShape(pts,opt.res),{depth:W-2*bev,steps:opt.steps||10,bevelEnabled:true,bevelThickness:bev,bevelSize:bev*0.85,bevelSegments:5,curveSegments:24});g.translate(0,0,-(W-2*bev)/2);
  const P=g.attributes.position;const L2=opt.half;for(let i=0;i<P.count;i++){const x=P.getX(i),y=P.getY(i),z=P.getZ(i);const t=Math.min(1,Math.abs(x-opt.cx)/L2);const plan=1-opt.taper*Math.pow(t,3.2);const sec=1-opt.tumble*Math.pow((y-opt.shoulder)/opt.hspan,2);P.setZ(i,z*plan*Math.max(0.55,sec))}
  return smoothNormals(g,opt.smooth||38)}
// ---- materials: clearcoat paint over metallic flake, see-through tinted glass, chrome, rubber with tread ----
let FLAKE=null;function flakeN(){if(FLAKE)return FLAKE;const c=cvs(256,(g,S)=>{const im=g.createImageData(S,S);for(let i=0;i<S*S;i++){const a=Math.random()*6.28,r=Math.random()*0.5;im.data[i*4]=128+Math.cos(a)*r*127;im.data[i*4+1]=128+Math.sin(a)*r*127;im.data[i*4+2]=255;im.data[i*4+3]=255}g.putImageData(im,0,0)});FLAKE=new THREE.CanvasTexture(c);FLAKE.wrapS=FLAKE.wrapT=THREE.RepeatWrapping;FLAKE.repeat.set(30,30);return FLAKE}
const PAINTM={};function paintMat(c,solid){const k=c+"|"+(solid?1:0);if(PAINTM[k])return PAINTM[k];return PAINTM[k]=new THREE.MeshPhysicalMaterial({color:c,metalness:solid?0.1:0.55,roughness:solid?0.25:0.3,normalMap:solid?null:flakeN(),normalScale:new THREE.Vector2(0.25,0.25),clearcoat:1,clearcoatRoughness:0.02,envMapIntensity:1.9,sheen:0})}
const CHROME=new THREE.MeshStandardMaterial({color:0xe8ecf0,metalness:1,roughness:0.07,envMapIntensity:1.7});
const BLACKTRIM=new THREE.MeshStandardMaterial({color:0x101113,roughness:0.35,metalness:0.2,envMapIntensity:0.9});
const MATBLK=new THREE.MeshStandardMaterial({color:0x151517,roughness:0.85});
const CARGLASS=new THREE.MeshPhysicalMaterial({color:0x22313d,metalness:0.1,roughness:0.0,transparent:true,opacity:0.5,clearcoat:1,clearcoatRoughness:0.0,envMapIntensity:2.4,depthWrite:false,side:THREE.DoubleSide});
const LENS=new THREE.MeshPhysicalMaterial({color:0xffffff,roughness:0.02,transparent:true,opacity:0.22,clearcoat:1,envMapIntensity:2,depthWrite:false});
const LAMPIN=new THREE.MeshStandardMaterial({color:0xffffff,metalness:1,roughness:0.15,emissive:0xfff2dc,emissiveIntensity:0.35});
const TAILM=new THREE.MeshPhysicalMaterial({color:0xa01010,roughness:0.08,transmission:0,transparent:true,opacity:0.92,emissive:0x5a0303,emissiveIntensity:0.8,clearcoat:1});
const SEATM=new THREE.MeshStandardMaterial({color:0x2a2a2e,roughness:0.9});const SEAT403=new THREE.MeshStandardMaterial({color:0x7a5a40,roughness:0.8});
let TREAD=null;function tyreMat(){if(TREAD)return TREAD;const c=cvs(256,(g,S)=>{g.fillStyle="#1a1a1c";g.fillRect(0,0,S,S);g.fillStyle="#0c0c0d";for(let i=0;i<32;i++){const y=i*S/32;g.fillRect(S*0.36,y,S*0.28,3);g.save();g.translate(S*0.2,y);g.rotate(0.6);g.fillRect(0,0,S*0.14,3);g.restore();g.save();g.translate(S*0.8,y);g.rotate(-0.6);g.fillRect(-S*0.14,0,S*0.14,3);g.restore()}
  g.fillRect(S*0.33,0,4,S);g.fillRect(S*0.66,0,4,S)});const t=new THREE.CanvasTexture(c);t.wrapS=t.wrapT=THREE.RepeatWrapping;t.repeat.set(1,4);TREAD=new THREE.MeshStandardMaterial({color:0xffffff,map:t,roughness:0.95});TREAD.normalMap=nmFrom(ctex(c,[1,4],false),3);TREAD.normalScale=new THREE.Vector2(1.2,1.2);return TREAD}
function plateMat(txt,eu){const c=document.createElement("canvas");c.width=256;c.height=56;const g=c.getContext("2d");g.fillStyle=eu?"#f4f4f0":"#f2d34a";g.fillRect(0,0,256,56);if(eu){g.fillStyle="#1f3fa0";g.fillRect(0,0,26,56)}g.strokeStyle="#111";g.lineWidth=3;g.strokeRect(2,2,252,52);g.fillStyle="#111";g.font="bold 36px Arial, sans-serif";g.textAlign="center";g.fillText(txt,eu?140:128,42);const t=new THREE.CanvasTexture(c);t.encoding=THREE.sRGBEncoding;return new THREE.MeshStandardMaterial({map:t,roughness:0.4})}
// ---- the two cars as drawings: side profiles in metres, x = forward ----
const CARSPEC={
 modern:{L:4.258,W:1.799,H:1.452,wb:2.62,R:0.317,fo:0.88,ride:0.15,taper:0.22,tumble:0.16,shoulder:0.86,
  body:[[-2.12,0.34],[-2.15,0.52],[-2.14,0.86],{q:[-2.13,0.98,-2.02,1.02]},[0.62,1.06],{q:[1.3,1.02,1.86,0.92]},{q:[2.12,0.86,2.13,0.62]},[2.12,0.4],[1.92,0.27],[1.67,0.27],{arc:[1.31,0.317,0.37]},[-0.94,0.27],{arc:[-1.31,0.317,0.37]},[-1.94,0.27],[-2.12,0.34]],
  cab:[[-2.0,0.98],{q:[-1.95,1.32,-1.66,1.43]},[-0.1,1.455],{q:[0.42,1.43,0.74,1.24]},[1.02,0.98]],cabW:1.6,
  win:[[-1.72,1.06],{q:[-1.68,1.3,-1.5,1.37]},[-0.12,1.4],{q:[0.36,1.38,0.62,1.2]},[0.86,1.06]],bpil:-0.44,cpil:[-1.72,-1.25]},
 classic:{L:4.47,W:1.67,H:1.51,wb:2.66,R:0.325,fo:0.86,ride:0.18,taper:0.18,tumble:0.2,shoulder:0.82,chrome:1,
  body:[[-2.24,0.4],[-2.27,0.62],[-2.2,0.92],{q:[-2.0,0.98,-1.25,1.0]},[0.65,1.0],{q:[1.6,0.99,2.02,0.92]},{q:[2.24,0.86,2.25,0.6]},[2.2,0.4],[1.98,0.3],[1.73,0.3],{arc:[1.33,0.325,0.4]},[-0.93,0.3],{arc:[-1.33,0.325,0.4]},[-1.95,0.3],[-2.24,0.4]],
  cab:[[-1.38,0.97],{q:[-1.2,1.44,-0.86,1.5]},[0.14,1.51],{q:[0.5,1.48,0.78,0.97]}],cabW:1.42,
  win:[[-1.2,1.04],{q:[-1.06,1.4,-0.86,1.44]},[0.12,1.45],{q:[0.42,1.43,0.6,1.04]}],bpil:-0.36,cpil:[-1.2,-0.86]}};
const CARG={};
function carGeo(style){if(CARG[style])return CARG[style];const S=CARSPEC[style];
  const body=bodyExtrude(S.body,S.W,{bev:0.1,taper:S.taper,tumble:S.tumble,shoulder:S.shoulder,hspan:0.65,cx:0,half:S.L/2,steps:12});
  const cab=bodyExtrude(S.cab,S.cabW,{bev:0.13,taper:0.32,tumble:0.5,shoulder:1.0,hspan:0.8,cx:-0.4,half:1.6,steps:10});
  const win=new THREE.ExtrudeGeometry(profileShape(S.win,120),{depth:0.012,bevelEnabled:false});
  const tyre=lathe([[S.R-0.12,-0.112],[S.R-0.04,-0.115],[S.R-0.012,-0.1],[S.R,-0.07],[S.R,0.07],[S.R-0.012,0.1],[S.R-0.04,0.115],[S.R-0.12,0.112]],40).rotateX(Math.PI/2);
  const sidewall=lathe([[S.R-0.12,0.112],[S.R-0.04,0.118],[S.R-0.04,0.119],[S.R-0.12,0.113]],40).rotateX(Math.PI/2);
  const split=(geo)=>{const P=geo.attributes.position,Nn=geo.attributes.normal;const out={g:[],p:[],b:[]};const belt=S.cab[0][1]+0.05;const roofY=Math.max(...S.cab.map(p=>Array.isArray(p)?p[1]:p.q[3]))-0.05;
    for(let i=0;i<P.count;i+=3){let y=0,x=0,ny=0,nz=0;for(let k=0;k<3;k++){y+=P.getY(i+k)/3;x+=P.getX(i+k)/3;ny+=Nn.getY(i+k)/3;nz+=Nn.getZ(i+k)/3}
      let c="p";if(y>belt&&y<roofY&&ny<0.75){c="g";if(Math.abs(x-S.bpil)<0.05&&Math.abs(nz)>0.5)c="b";if(style==="modern"&&x<S.cpil[1]&&x>S.cpil[0]-0.4&&Math.abs(nz)>0.45)c="p";if(style==="classic"&&x<S.cpil[0]+0.12&&Math.abs(nz)>0.45)c="p"}
      out[c].push(i)}
    const mk=(L)=>{const g=new THREE.BufferGeometry();for(const k of["position","normal","uv"]){const a=geo.attributes[k];if(!a)continue;const arr=new Float32Array(L.length*3*a.itemSize);L.forEach((v,n)=>arr.set(a.array.subarray(v*a.itemSize,(v+3)*a.itemSize),n*3*a.itemSize));g.setAttribute(k,new THREE.BufferAttribute(arr,a.itemSize))}return g};
    return {glass:mk(out.g),paint:mk(out.p),black:mk(out.b)}};
  const cs=split(cab);
  return CARG[style]={body,cab,cs,win,tyre}}
function rimGeo(style,R){const g=[];if(style==="classic"){g.push(lathe([[0.0,0.11],[0.12,0.11],[0.2,0.09],[R-0.13,0.05],[R-0.11,0.03],[R-0.11,-0.02]],32).rotateX(Math.PI/2))}
  else{g.push(lathe([[R-0.115,0.1],[R-0.1,0.085],[R-0.1,-0.04],[R-0.115,-0.05]],40).rotateX(Math.PI/2));g.push(lathe([[0,0.1],[0.06,0.1],[0.075,0.08],[0.075,0.02]],24).rotateX(Math.PI/2));
    for(let k=0;k<5;k++)for(const o of[-0.13,0.13]){const sp=new THREE.Shape();sp.moveTo(-0.022,0.06);sp.lineTo(0.022,0.06);sp.lineTo(0.03,R-0.11);sp.lineTo(-0.03,R-0.11);sp.lineTo(-0.022,0.06);const s=new THREE.ExtrudeGeometry(sp,{depth:0.04,bevelEnabled:true,bevelSize:0.008,bevelThickness:0.008,bevelSegments:2});s.translate(0,0,0.045);s.rotateZ(k*1.2566+o);g.push(s)}}
  return g}
function carModel(color,style){style=style||"modern";const S=CARSPEC[style],G=carGeo(style),pm=paintMat(color,style==="classic");const car=new THREE.Group();const g=new THREE.Group();g.rotation.y=-Math.PI/2;car.add(g);
  const add=(geo,m,x,y,z,rx,ry,rz,sx,sy,sz,noShadow)=>{const o=new THREE.Mesh(geo,m);o.position.set(x||0,y||0,z||0);o.rotation.set(rx||0,ry||0,rz||0);if(sx)o.scale.set(sx,sy||sx,sz||sx);o.castShadow=!noShadow;o.receiveShadow=true;g.add(o);return o};
  const hw=S.W/2,cw=S.cabW/2;add(G.body,pm);add(G.cs.paint,pm);add(G.cs.black,BLACKTRIM);const gl=add(G.cs.glass,CARGLASS,0,0,0,0,0,0,1,1,1,true);gl.renderOrder=3;
  const pBot=style==="modern"?[1.0,1.0]:[0.76,0.99];
  // interior: seats with headrests, dash, steering wheel
  const sm=style==="classic"?SEAT403:SEATM;for(const sx of[-0.95,0.1])for(const sz of(sx>0?[-0.4,0.4]:[0])){const w=sx>0?0.5:1.3;add(rbox(0.55,0.14,w,0.06),sm,sx,0.62,sz,0,0,0,1,1,1,true);add(rbox(0.14,0.62,w*0.95,0.06),sm,sx-0.3,0.92,sz,0,0,-0.18,1,1,1,true);if(style==="modern")add(rbox(0.1,0.17,0.26,0.05),sm,sx-0.38,1.28,sz,0,0,0,1,1,1,true)}
  add(new THREE.BoxGeometry(0.45,0.22,S.cabW-0.2),MATBLK,0.78,0.92,0,0,0,0,1,1,1,true);add(new THREE.TorusGeometry(0.17,0.022,8,24),MATBLK,0.55,1.0,0.38,0,Math.PI/2,0.45,1,1,1,true);
  // lights: housings, chrome reflectors behind clear lenses
  const fx=S.L/2-0.06,rx=-S.L/2+0.05;
  for(const sz of[-1,1]){if(style==="classic"){add(new THREE.CylinderGeometry(0.1,0.1,0.06,24),CHROME,fx-0.02,0.74,sz*0.58,0,0,Math.PI/2);add(new THREE.SphereGeometry(0.085,20,10,0,Math.PI*2,0,Math.PI/2),LAMPIN,fx+0.0,0.74,sz*0.58,0,0,-Math.PI/2);add(new THREE.SphereGeometry(0.09,20,10,0,Math.PI*2,0,Math.PI/3),LENS,fx+0.02,0.74,sz*0.58,0,0,-Math.PI/2,1,1,1,true);
      add(new THREE.BoxGeometry(0.04,0.14,0.07),TAILM,rx,0.86,sz*0.68)}
    else{const hl=add(new THREE.BoxGeometry(0.22,0.11,0.42),BLACKTRIM,fx-0.1,0.79,sz*0.6,0,sz*0.22,0.1);add(new THREE.SphereGeometry(0.05,16,8),LAMPIN,fx-0.02,0.79,sz*0.52,0,0,0,1,1,1,true);add(new THREE.SphereGeometry(0.045,16,8),LAMPIN,fx-0.05,0.79,sz*0.68,0,0,0,1,1,1,true);
      add(new THREE.BoxGeometry(0.02,0.015,0.36),new THREE.MeshStandardMaterial({color:0xffffff,emissive:0xdfe8ff,emissiveIntensity:1.6}),fx+0.015,0.75,sz*0.6,0,sz*0.22,0,1,1,1,true);add(new THREE.BoxGeometry(0.24,0.13,0.44),LENS,fx-0.08,0.795,sz*0.6,0,sz*0.22,0.1,1,1,1,true);
      add(new THREE.BoxGeometry(0.1,0.13,0.38),TAILM,rx+0.02,0.9,sz*0.6,0,-sz*0.15,0);add(new THREE.BoxGeometry(0.02,0.03,0.3),new THREE.MeshStandardMaterial({color:0xff3030,emissive:0xff1010,emissiveIntensity:1.2}),rx-0.02,0.9,sz*0.6)}}
  // grille, bumpers, plates, badge, mirrors, handles, wipers, wheel-arch liners, side skirts
  if(style==="classic"){for(let k=-6;k<=6;k++)add(new THREE.BoxGeometry(0.03,0.2,0.012),CHROME,fx+0.01,0.62,k*0.04);add(new THREE.TorusGeometry(0.29,0.015,6,24,Math.PI),CHROME,fx+0.01,0.52,0,0,Math.PI/2,0);
    for(const bx of[fx+0.06,rx-0.05]){add(new THREE.CapsuleGeometry(0.055,S.W-0.2,6,12),CHROME,bx,0.42,0,Math.PI/2,0,0);for(const sz of[-0.4,0.4])add(new THREE.CapsuleGeometry(0.04,0.14,4,10),CHROME,bx+(bx>0?0.04:-0.04),0.48,sz)}
    for(const sz of[-1,1])add(new THREE.BoxGeometry(3.2,0.025,0.015),CHROME,0.1,0.86,sz*(hw*0.92+0.01));add(new THREE.BoxGeometry(0.02,0.11,0.44),plateMat("12-345",false),rx-0.11,0.55,0)}
  else{add(new THREE.BoxGeometry(0.06,0.12,1.0),BLACKTRIM,fx+0.03,0.52,0);for(let k=0;k<5;k++)add(new THREE.BoxGeometry(0.03,0.012,0.96),CHROME,fx+0.05,0.48+k*0.022,0);add(new THREE.BoxGeometry(0.02,0.11,0.52),plateMat("WOB GF 217",true),fx+0.08,0.45,0);
    add(new THREE.TorusGeometry(0.055,0.01,6,20),CHROME,fx+0.07,0.73,0,0,Math.PI/2,0);add(new THREE.BoxGeometry(0.02,0.11,0.52),plateMat("WOB GF 217",true),rx-0.05,0.68,0);add(new THREE.BoxGeometry(0.12,0.16,S.W-0.15),BLACKTRIM,rx+0.04,0.36,0);
    for(const sz of[-1,1])add(new THREE.BoxGeometry(2.0,0.08,0.05),BLACKTRIM,0,0.3,sz*(hw*0.93));add(new THREE.CylinderGeometry(0.035,0.035,0.08,12),CHROME,rx,0.3,0.5,0,0,Math.PI/2)}
  for(const sz of[-1,1]){const mx=style==="classic"?0.75:0.82;add(new THREE.BoxGeometry(0.1,0.04,0.16),BLACKTRIM,mx,1.03,sz*(cw*0.86+0.06));add(new THREE.SphereGeometry(0.09,16,10),style==="classic"?CHROME:pm,mx-0.02,1.1,sz*(cw*0.86+0.17),0,0,0,0.55,0.75,1.2);
    for(const dx of[S.bpil+0.55,S.bpil-0.85])add(new THREE.BoxGeometry(0.15,0.028,0.02),style==="classic"?CHROME:pm,dx,0.9,sz*(hw*0.9+0.04));add(new THREE.BoxGeometry(0.006,0.62,0.01),BLACKTRIM,S.bpil+0.03,0.64,sz*(hw*0.9+0.03));}
  for(const sz of[-0.3,0.3])add(new THREE.BoxGeometry(0.02,0.015,0.55),BLACKTRIM,pBot[0]-0.06,pBot[1]+0.03,sz,0,0.25*Math.sign(sz),0);
  // wheel-arch liners so you can't see sky through the arches, then wheels with tread, rims and brakes
  const wx=style==="classic"?[1.33,-1.33]:[1.31,-1.31];for(const x of wx)add(new THREE.CylinderGeometry(S.R+0.05,S.R+0.05,S.W-0.12,24,1,true,-Math.PI/2,Math.PI),MATBLK,x,S.R,0,Math.PI/2,0,0,1,1,1,true).material.side=THREE.BackSide;
  const tm=tyreMat();const rg=rimGeo(style,S.R);const rimM=style==="classic"?CHROME:RIM;
  for(const x of wx)for(const sz of[-1,1]){const wz=sz*(hw-0.13);add(G.tyre,tm,x,S.R,wz);
    if(style==="classic")add(new THREE.TorusGeometry(S.R-0.07,0.028,6,32),new THREE.MeshStandardMaterial({color:0xf3f2ec,roughness:0.6}),x,S.R,wz+sz*0.112);
    for(const r of rg){const m=add(r,rimM,x,S.R,wz);if(sz<0)m.rotation.y=Math.PI}
    add(new THREE.CylinderGeometry(S.R-0.13,S.R-0.13,0.025,28),new THREE.MeshStandardMaterial({color:0x6a6d70,metalness:0.85,roughness:0.35}),x,S.R,wz-sz*0.02,Math.PI/2);
    if(style!=="classic")add(new THREE.BoxGeometry(0.1,0.12,0.06),new THREE.MeshStandardMaterial({color:0x2a2c30,metalness:0.4,roughness:0.5}),x+0.12,S.R+0.1,wz-sz*0.01)}
  add(new THREE.BoxGeometry(S.L-0.5,0.1,S.W-0.35),MATBLK,0,S.ride+0.12,0,0,0,0,1,1,1,true);
  const sh=new THREE.Mesh(new THREE.PlaneGeometry(4.9,2.2),CONTACT);sh.rotation.x=-Math.PI/2;sh.rotation.z=Math.PI/2;sh.position.y=0.02;car.add(sh);return car}
const RIM=new THREE.MeshStandardMaterial({color:0xb9bdc2,metalness:0.92,roughness:0.22,envMapIntensity:1.5});

// ---- a Doric stoa built from the order's real parts (crepidoma, fluted shafts with entasis, echinus, abacus, architrave with taenia/regulae/guttae, triglyph-metope frieze, geison with mutules, tiled roof with antefixes), painted as the Greeks painted them ----
let DORIC_COL=null;
function doricShaft(h){if(DORIC_COL&&DORIC_COL.h===h)return DORIC_COL.g;const g=new THREE.CylinderGeometry(1,1,h,80,18,true);const p=g.attributes.position;
  for(let i=0;i<p.count;i++){const x=p.getX(i),y=p.getY(i),z=p.getZ(i);const t=(y+h/2)/h;const a=Math.atan2(z,x);const ent=0.5*(1-0.22*t+0.04*Math.sin(t*Math.PI));const f=(a/(Math.PI*2)*20)%1;const fl=f<0?f+1:f;const flute=1-0.045*Math.sin(Math.PI*fl);
    const r=ent*flute;p.setXYZ(i,Math.cos(a)*r,y,Math.sin(a)*r)}g.computeVertexNormals();DORIC_COL={h,g};return g}
const PAINT={blue:mat(0x2a4f8a,0.6),red:mat(0xa8322a,0.6),ochre:mat(0xc99a4a,0.7)};
function stoa(o){const GB=o.glb?()=>{}:B,GBB=o.glb?()=>{}:bbox;if(o.glb)placeGLB(o.glb,o.x,0,o.z,o.rot||0,1);const {x,z,len,depth,n}=o,h=o.h||4.6,base=0.45;const wallM=o.wall||M.coral;const RY=o.rot||0;const bm=new THREE.Matrix4().makeTranslation(x,0,z).multiply(new THREE.Matrix4().makeRotationY(RY));
  const cR=Math.cos(RY),sR=Math.sin(RY),W=(lx,lz)=>[x+lx*cR+lz*sR,z-lx*sR+lz*cR];
  const lbox=(x0,x1,z0,z1)=>{const P=[W(x0,z0),W(x1,z0),W(x0,z1),W(x1,z1)];return[Math.min(...P.map(p=>p[0])),Math.max(...P.map(p=>p[0])),Math.min(...P.map(p=>p[1])),Math.max(...P.map(p=>p[1]))]};const st=M.marble,stc=M.column;
  const fz=0.35;// column line
  // crepidoma: three steps
  [[len+1.6,depth+1.6,0],[len+1.0,depth+1.0,0.15],[len+0.4,depth+0.4,0.3]].forEach(s=>GBB(s[0],0.15,s[1],st,0,s[2]+0.075,-depth/2+fz,0,bm));
  {const b=lbox(-len/2-0.8,len/2+0.8,-depth-0.5,1.1);floors.push({minx:b[0],maxx:b[1],minz:b[2],maxz:b[3],h:base})}
  const span=(len-1.4)/(n-1);const shaft=doricShaft(h);
  for(let i=0;i<n;i++){const cx=-len/2+0.7+i*span;GB(shaft,stc,cx,base+h/2,fz,0,0,0,1,1,1,bm);
    GB(lathe([[0.39,0],[0.41,0.03],[0.41,0.05],[0.42,0.06],[0.55,0.16],[0.64,0.25],[0.0,0.25]],40),st,cx,base+h,fz,0,0,0,1,1,1,bm);
    GBB(1.32,0.2,1.32,st,cx,base+h+0.35,fz,0,bm);colliders.circ.push([...W(cx,fz),0.55])}
  const top=base+h+0.45;
  // architrave + taenia, with regulae and guttae under every triglyph
  GBB(len+0.6,0.72,1.0,st,0,top+0.36,fz,0,bm);GBB(len+0.66,0.08,1.06,PAINT.red,0,top+0.76,fz,0,bm);
  const tri=[];for(let i=0;i<n;i++){tri.push(-len/2+0.7+i*span);if(i<n-1)tri.push(-len/2+0.7+(i+0.5)*span)}
  for(const tx of tri){GBB(0.48,0.06,0.06,PAINT.blue,tx,top+0.69,fz+0.52,0,bm);for(let k=0;k<6;k++)GB(new THREE.CylinderGeometry(0.025,0.03,0.07,8),st,tx-0.2+k*0.08,top+0.63,fz+0.53,0,0,0,1,1,1,bm)}
  // frieze: metopes set back, triglyphs proud with two glyphs and two half-glyphs
  GBB(len+0.6,0.82,0.92,PAINT.ochre,0,top+1.21,fz-0.02,0,bm);
  for(const tx of tri){for(let k=0;k<3;k++)GBB(0.12,0.82,0.1,PAINT.blue,tx-0.17+k*0.17,top+1.21,fz+0.47,0,bm);GBB(0.5,0.08,0.1,PAINT.blue,tx,top+1.58,fz+0.47,0,bm);for(const sx of[-1,1])GBB(0.04,0.82,0.06,PAINT.blue,tx+sx*0.23,top+1.21,fz+0.46,0,bm)}
  // metope panels (painted reliefs simplified as framed slabs)
  for(let i=0;i<tri.length-1;i++){const mx=(tri[i]+tri[i+1])/2;GBB(Math.abs(tri[i+1]-tri[i])-0.62,0.66,0.06,PAINT.red,mx,top+1.21,fz+0.44,0,bm)}
  // geison (cornice) with mutules and guttae underneath
  GBB(len+1.2,0.32,1.9,st,0,top+1.78,fz+0.1,0,bm);
  for(const tx of tri){GBB(0.48,0.06,0.5,PAINT.blue,tx,top+1.6,fz+0.78,0,bm);for(let r=0;r<3;r++)for(let k=0;k<6;k++)GB(new THREE.CylinderGeometry(0.02,0.025,0.05,6),st,tx-0.2+k*0.08,top+1.55,fz+0.6+r*0.15,0,0,0,1,1,1,bm)}
  GBB(len+1.3,0.2,0.12,PAINT.red,0,top+2.0,fz+1.07,0,bm);
  // tiled shed roof sloping back to the rear wall, cover tiles and antefixes
  const rd=depth+1.6,rise=1.4,ang=Math.atan2(rise,rd);const R=smat("greek","roofM");
  GB(new THREE.BoxGeometry(len+1.3,0.14,Math.hypot(rd,rise)),R,0,top+2.15+rise/2,fz+1.05-rd/2,0,ang,0,1,1,1,bm);
  for(let k=-len/2-0.5;k<=len/2+0.5;k+=0.42){GB(new THREE.CylinderGeometry(0.08,0.08,Math.hypot(rd,rise),8,1,false,0,Math.PI),CLAY,k,top+2.24+rise/2,fz+1.05-rd/2,0,ang+Math.PI/2,0,1,1,1,bm);
    GB(new THREE.CylinderGeometry(0.17,0.17,0.05,10,1,false,0,Math.PI),CLAY,k,top+2.2,fz+1.12,0,Math.PI/2,-Math.PI/2,1,1,1,bm)}
  // back and side walls (painted inside), interior ceiling beams
  GBB(len,h+2.2,0.55,wallM,0,base+(h+2.2)/2,-depth,0,bm);addBox(...lbox(-len/2,len/2,-depth-0.3,-depth+0.3));
  for(const sx of[-1,1]){GBB(0.55,h+2.2,depth+0.3,wallM,sx*len/2,base+(h+2.2)/2,-depth/2+0.1,0,bm);addBox(...lbox(sx*len/2-0.3,sx*len/2+0.3,-depth,0.2))}
  GBB(len-0.6,0.5,0.06,PAINT.red,0,base+0.25,-depth+0.31,0,bm);GBB(len-0.6,0.25,0.06,PAINT.blue,0,base+h+1.4,-depth+0.31,0,bm);
  for(let k=-len/2+1;k<len/2;k+=1.2)GBB(0.22,0.28,depth+0.3,M.wood,k,top+1.2,-depth/2,0,bm);
  GBB(len,0.08,depth,M.cream,0,top+1.0,-depth/2,0,bm)}

try{photoGlobals()}catch(e){console.warn(e)}ERA.build({ARCH,placeGLB,loadGLB,leafBlobs,curbRect,curbRing,curbRun,edgeRing,edgeRect,photo,scene,M,mat,tex,rnd,mesh,rbox,uvScale,stoa,house,stall,stripe,tree,cypress,fire,fires,ampG,colliders,addBox,floors,glowTex,softTex,floorAt,placeModel,bldg,B,bbox,bflush,lamp,bareTree,organicTree,leafBlobs,plaster,ashlar,shingles,brick,GLASS,GLASS_LIT,IRON,RAIL,prism,lathe,ctex,cvs,fbm,LAMPGLOW,CLAY,smat,carModel});
// ---- physical sky + sun (Preetham scattering), drives env reflections and fog colour ----
let SKY=null;
try{if(THREE.Sky){const SP=Object.assign({turb:7,ray:2,mie:0.005,g:0.8},({athens:{turb:6,ray:1.4,mie:0.005,g:0.8},rome:{turb:5,ray:1.5,mie:0.004,g:0.8},paris1791:{turb:9,ray:2.2,mie:0.008,g:0.82},paris1943:{turb:12,ray:3.5,mie:0.012,g:0.85},jerusalem:{turb:4,ray:1,mie:0.004,g:0.8},today:{turb:8,ray:2.6,mie:0.006,g:0.85}})[ERA.key]||{});
  SKY=new THREE.Sky();SKY.scale.setScalar(700);const u=SKY.material.uniforms;u.turbidity.value=SP.turb;u.rayleigh.value=SP.ray;u.mieCoefficient.value=SP.mie;u.mieDirectionalG.value=SP.g;u.sunPosition.value.set(...LP.dir).normalize();
  SKY.material.fog=false;scene.traverse(o=>{if(o.isMesh&&o.material===SKYMAT)o.visible=false});scene.add(SKY);
  const es=new THREE.Scene();const s2=new THREE.Sky();s2.scale.setScalar(50);s2.material.uniforms=u;es.add(s2);const gnd=new THREE.Mesh(new THREE.CircleGeometry(49,24),new THREE.MeshBasicMaterial({color:new THREE.Color(LP.hemi[1]).multiplyScalar(.35)}));gnd.rotation.x=-Math.PI/2;gnd.position.y=-1;es.add(gnd);
  const tm=R.toneMapping;R.toneMapping=THREE.NoToneMapping;const pm=new THREE.PMREMGenerator(R);if(scene.environment)scene.environment.dispose();scene.environment=pm.fromScene(es,0.02).texture;pm.dispose();
  // fog = the sky's own colour at the horizon, looking across the sun
  try{const rt=new THREE.WebGLRenderTarget(4,4,{type:THREE.FloatType});const cam=new THREE.PerspectiveCamera(10,1,0.1,100);const sd=new THREE.Vector3(...LP.dir).normalize();cam.lookAt(new THREE.Vector3(-sd.z,0.06,sd.x));
    R.setRenderTarget(rt);R.render(es,cam);const buf=new Float32Array(4*16);R.readRenderTargetPixels(rt,0,0,4,4,buf);R.setRenderTarget(null);let r=0,g=0,b=0;for(let i=0;i<16;i++){r+=buf[i*4];g+=buf[i*4+1];b+=buf[i*4+2]}
    if(r>0&&isFinite(r)){const c=new THREE.Color(r/16,g/16,b/16);scene.fog.color.copy(c)}rt.dispose()}catch(e){console.warn("fogcol",e)}
  R.toneMapping=tm;
  const fogK=({rome:1,paris1943:0.85,jerusalem:0.8})[ERA.key]||1;scene.fog.density*=fogK}}catch(e){console.warn("sky",e)}
// ---- parallax occlusion mapping: grooves and stones get real depth from the texture's height ----
function pomify(m,depth){if(m.userData.pom)return;m.userData.pom=1;const k=depth;
  m.onBeforeCompile=sh=>{sh.uniforms.pomH={value:k};if(m.userData.hmap)sh.uniforms.pomMap={value:m.userData.hmap};
    sh.fragmentShader=sh.fragmentShader.replace("void main() {",`uniform float pomH;
${m.userData.hmap?"uniform sampler2D pomMap;\nfloat pomh(vec2 uv,vec2 dx,vec2 dy){return 1.0-textureGrad(pomMap,uv,dx,dy).r;}":"float pomh(vec2 uv,vec2 dx,vec2 dy){vec3 c=textureGrad(map,uv,dx,dy).rgb;return 1.0-clamp(dot(c,vec3(.3,.59,.11))*1.6-0.15,0.,1.);}"}
vec2 pomUV(vec2 uv){vec3 q0=dFdx(-vViewPosition),q1=dFdy(-vViewPosition);vec2 s0=dFdx(uv),s1=dFdy(uv);vec3 N=normalize(vNormal);
 vec3 q1p=cross(q1,N),q0p=cross(N,q0);vec3 T=q1p*s0.x+q0p*s1.x;vec3 B=q1p*s0.y+q0p*s1.y;float det=max(dot(T,T),dot(B,B));if(det<=0.)return uv;float sc=inversesqrt(det);T*=sc;B*=sc;
 vec3 V=normalize(vViewPosition);vec3 Vt=vec3(dot(V,T),dot(V,B),dot(V,N));float dist=length(vViewPosition);if(dist>28.)return uv;
 const int NS=10;float ls=1.0/float(NS);vec2 P=Vt.xy/max(Vt.z,0.3)*pomH*(1.0-smoothstep(16.,28.,dist));vec2 d=P*ls;vec2 cu=uv;float cl=0.;float h=pomh(cu,s0,s1);
 for(int i=0;i<NS;i++){if(cl>=h)break;cu-=d;h=pomh(cu,s0,s1);cl+=ls;}
 vec2 pu=cu+d;float af=h-cl;float bf=pomh(pu,s0,s1)-cl+ls;float w=af/(af-bf+1e-5);return mix(cu,pu,clamp(w,0.,1.));}
void main() {
 vec2 pUv=pomUV(vUv);
#define vUv pUv
`)}
  m.customProgramCacheKey=()=>"pom"+k+(m.userData.hmap?"h":"");m.needsUpdate=true}
function pomPass(){const seen=new Set();scene.traverse(o=>{if(!o.isMesh||o.isInstancedMesh)return;(Array.isArray(o.material)?o.material:[o.material]).forEach(m=>{if(!m||seen.has(m)||!m.isMeshStandardMaterial||!m.map||!m.map.userData||!m.map.userData.cv||m.userData.keepUV||m.transparent||m.vertexColors)return;seen.add(m);
  const tile=m.userData.tile||(m.map.repeat.x>1?300/m.map.repeat.x:2);pomify(m,Math.min(0.06,0.035/tile))})})}

bflush();if(ERA.hills!==false)hills(ERA.hills||0x8a9a62,ERA.hillsFrom);try{grassField()}catch(e){console.warn("grass",e)}try{leafPass()}catch(e){console.warn("leaf",e)}surfacePass();try{pomPass()}catch(e){console.warn("pom",e)}try{smokeInit()}catch(e){console.warn("smoke",e)}try{photoAuto()}catch(e){console.warn("photoAuto",e)}
// sparks and floating petals
const EM=fires.length?60:0,ePos=new Float32Array(EM*3),eVel=new Float32Array(EM*3);
function resetE(i,start){const f=fires[i%fires.length].pos;ePos[i*3]=f.x+rnd(-.2,.2);ePos[i*3+1]=f.y+(start?Math.random()*2:0);ePos[i*3+2]=f.z+rnd(-.2,.2);eVel[i*3]=rnd(-.12,.12);eVel[i*3+1]=rnd(.4,1.1);eVel[i*3+2]=rnd(-.12,.12)}
for(let i=0;i<EM;i++)resetE(i,true);
const eGeo=new THREE.BufferGeometry();eGeo.setAttribute("position",new THREE.BufferAttribute(ePos,3));
scene.add(new THREE.Points(eGeo,new THREE.PointsMaterial({color:0xffa040,size:0.06,map:glowTex,transparent:true,blending:THREE.AdditiveBlending,depthWrite:false})));
const DM=120,dPos=new Float32Array(DM*3);for(let i=0;i<DM;i++)dPos.set([rnd(-14,14),rnd(0.3,5),rnd(-14,14)],i*3);
const dGeo=new THREE.BufferGeometry();dGeo.setAttribute("position",new THREE.BufferAttribute(dPos,3));const dust=new THREE.Points(dGeo,new THREE.PointsMaterial({color:ERA.dustColor||0xffc6d9,size:ERA.snow?0.09:0.07,transparent:true,opacity:0.8,depthWrite:false}));scene.add(dust);dust.material.map=cloudTex;dust.material.transparent=true;dust.material.depthWrite=false;dust.material.size=ERA.snow?0.14:0.07;dust.material.needsUpdate=true;if(!ERA.snow)dust.visible=false;

/* ======================= CHIBI PEOPLE (all made in code) ======================= */
const SKIN=["#ffdcc0","#f6c49a","#dca274","#b57b4e","#8c5734","#61391f"];
const HAIRC=["#2b1d14","#6b3e1f","#b8742f","#e8bd5a","#e8e4dc","#3b3f52","#d4553a","#6a8fe0","#e58bb8"];
const CLOTHC=["#f6f1e7","#e8826a","#4c8fd6","#5fb548","#f2c14e","#9a6bd1","#e86a9a","#3d4b6b","#8c6a4a"];
const HAIRS=[["short","Short"],["bob","Bob"],["long","Long"],["bun","Bun"],["curly","Curly"],["bald","Bald"]];
const OUTFITS=[["tunic","Tunic"],["dress","Long dress"],["toga","Cloak"],["robe","Robe"]];
const EXTRAS=[["none","Nothing"],["beard","Beard"],["flower","Flower"],["glasses","Glasses"],["scroll","Scroll"],["laurel","Laurel"]];
const _sph=new THREE.SphereGeometry(1,24,18),_sphLo=new THREE.SphereGeometry(1,14,10);
const _mc={};function cm(c,r=0.65){const k=c+"|"+r;return _mc[k]||(_mc[k]=mat(new THREE.Color(c),r))}
function onHead(head,R0,lat,lon,obj,lift=0){// place obj on the head surface; lat up, lon right (radians)
  const n=new THREE.Vector3(Math.sin(lon)*Math.cos(lat),Math.sin(lat),Math.cos(lon)*Math.cos(lat));obj.position.copy(n).multiplyScalar(R0+lift);obj.lookAt(n.clone().multiplyScalar(R0*3));head.add(obj);return obj}
function chibi(spec){
  const s=Object.assign({skin:SKIN[1],hair:"short",hc:HAIRC[1],out:"tunic",oc:CLOTHC[0],oc2:CLOTHC[2],pants:"#6b4a2e",shoes:"#8a5a32",eye:"#3a2416",beard:null,bc:null,hat:null,acc:null,barefoot:false},spec);
  const root=new THREE.Group(),body=new THREE.Group();root.add(body);const P={};
  const skin=cm(s.skin,0.6),clo=cm(s.oc,0.85),clo2=cm(s.oc2,0.85),hairM=cm(s.hc,0.7);
  const part=(geo,m,x,y,z,sx,sy,sz,parent)=>{const o=new THREE.Mesh(geo,m);o.position.set(x,y,z);if(sx)o.scale.set(sx,sy,sz);o.castShadow=true;(parent||body).add(o);return o};
  // legs
  for(const sd of[-1,1]){const leg=new THREE.Group();leg.position.set(sd*0.085,0.4,0);body.add(leg);
    part(new THREE.CapsuleGeometry(0.07,0.18,4,10),s.out==="dress"||s.out==="robe"?skin:cm(s.pants,0.85),0,-0.16,0,0,0,0,leg);
    part(_sphLo,s.barefoot?skin:cm(s.shoes,0.6),0,-0.34,0.035,0.085,0.065,0.125,leg);P[sd<0?"legL":"legR"]=leg}
  // torso / outfit
  const long=s.out==="dress"||s.out==="robe";
  const prof=(long?[[0.001,0.08],[0.27,0.08],[0.26,0.2],[0.21,0.42],[0.18,0.56],[0.17,0.64],[0.12,0.71],[0.001,0.72]]:[[0.001,0.3],[0.21,0.3],[0.215,0.36],[0.19,0.48],[0.175,0.6],[0.15,0.68],[0.07,0.72],[0.001,0.72]]).map(p=>new THREE.Vector2(p[0],p[1]));
  const torso=part(new THREE.LatheGeometry(prof,24),clo,0,0,0);P.torso=torso;
  if(s.out==="tunic"||s.out==="dress"){const belt=part(new THREE.TorusGeometry(0.19,0.022,6,24),clo2,0,long?0.5:0.48,0);belt.rotation.x=Math.PI/2;belt.scale.set(1,0.9,1)}
  if(s.out==="toga"||s.out==="robe"){const d=part(new THREE.CylinderGeometry(0.2,0.25,0.5,20,1,true,-0.4,Math.PI*1.2),clo2,0,0.47,0.0);d.rotation.set(0.05,0.3,0.45);d.material=cm(s.oc2,0.9);d.material.side=THREE.DoubleSide}
  // arms
  for(const sd of[-1,1]){const arm=new THREE.Group();arm.position.set(sd*0.2,0.66,0);body.add(arm);
    part(new THREE.CapsuleGeometry(0.075,0.06,4,10),clo,0,-0.04,0,0,0,0,arm);
    part(new THREE.CapsuleGeometry(0.058,0.14,4,10),skin,0,-0.15,0,0,0,0,arm);
    part(_sphLo,skin,0,-0.27,0,0.072,0.072,0.072,arm);arm.rotation.z=sd*0.18;P[sd<0?"armL":"armR"]=arm}
  // head
  const head=new THREE.Group();head.position.y=0.98;body.add(head);P.head=head;const HR=0.3;
  part(_sph,skin,0,0,0,HR,HR*0.96,HR*0.94,head);
  for(const sd of[-1,1])part(_sphLo,skin,sd*HR*0.98,-0.02,0,0.06,0.075,0.05,head);
  // face: big shiny eyes, tiny nose, blush, smile
  const eyes=[];for(const sd of[-1,1]){const g=new THREE.Group();onHead(head,HR*0.94,-0.02,sd*0.36,g,0.005);
    const w=new THREE.Mesh(_sphLo,cm("#ffffff",0.3));w.scale.set(0.068,0.082,0.02);g.add(w);
    const ir=new THREE.Mesh(_sphLo,cm(s.eye,0.25));ir.scale.set(0.054,0.066,0.02);ir.position.set(0,-0.004,0.008);g.add(ir);
    const hl=new THREE.Mesh(_sphLo,cm("#ffffff",0.1));hl.scale.set(0.016,0.02,0.01);hl.position.set(sd*-0.015,0.02,0.02);g.add(hl);eyes.push(g)}
  P.eyes=eyes;
  onHead(head,HR*0.94,-0.17,0,new THREE.Mesh(_sphLo,cm(new THREE.Color(s.skin).offsetHSL(0,0.05,-0.08).getStyle(),0.5)),0.0).scale.set(0.03,0.025,0.02);
  for(const sd of[-1,1])onHead(head,HR*0.94,-0.22,sd*0.62,new THREE.Mesh(new THREE.CircleGeometry(0.045,16),new THREE.MeshBasicMaterial({color:0xff8f9a,transparent:true,opacity:0.45,depthWrite:false})),0.006);
  const mouth=new THREE.Mesh(new THREE.TorusGeometry(0.04,0.009,6,16,Math.PI),cm("#7a3a2a",0.5));onHead(head,HR*0.94,-0.3,0,mouth,0.004);mouth.rotateZ(Math.PI);P.mouth=mouth;
  for(const sd of[-1,1]){const b=new THREE.Mesh(new THREE.CapsuleGeometry(0.012,0.04,3,6),cm(s.hc==="#e8e4dc"?"#b9b2a6":s.hc,0.8));onHead(head,HR*0.95,0.22,sd*0.36,b,0.004);b.rotateZ(Math.PI/2+sd*0.15)}
  // hair
  const H=s.hair;
  if(H!=="bald"){const cap=new THREE.Mesh(new THREE.SphereGeometry(HR*1.07,28,16,0,Math.PI*2,0,Math.PI*0.55),hairM);cap.rotation.x=-0.42;cap.position.set(0,0.02,-0.01);cap.castShadow=true;head.add(cap);
    for(let i=-2;i<=2;i++){const f=new THREE.Mesh(_sphLo,hairM);f.scale.set(0.085,0.06,0.05);onHead(head,HR*1.0,0.36,i*0.22,f,0.0)}}
  if(H==="bob"||H==="long"){const back=new THREE.Mesh(_sph,hairM);back.scale.set(HR*1.12,H==="long"?HR*1.25:HR*0.95,HR*0.85);back.position.set(0,H==="long"?-0.12:-0.04,-0.08);head.add(back);back.castShadow=true}
  if(H==="bun"){const bn=new THREE.Mesh(_sph,hairM);bn.scale.setScalar(0.12);bn.position.set(0,0.27,-0.12);head.add(bn)}
  if(H==="curly"){for(let i=0;i<26;i++){const th=Math.random()*Math.PI*2,ph=rnd(0.05,1.2);const c=new THREE.Mesh(_sphLo,hairM);c.scale.setScalar(rnd(0.07,0.1));const n=new THREE.Vector3(Math.sin(th)*Math.sin(ph),Math.cos(ph),Math.cos(th)*Math.sin(ph));if(n.z>0.55&&n.y<0.7)continue;c.position.copy(n.multiplyScalar(HR*1.02));head.add(c)}}
  if(H==="bald"&&s.sides){for(const sd of[-1,1]){const t=new THREE.Mesh(_sphLo,hairM);t.scale.set(0.07,0.1,0.14);t.position.set(sd*0.27,0.02,-0.08);head.add(t)}const bk=new THREE.Mesh(_sphLo,hairM);bk.scale.set(0.2,0.1,0.08);bk.position.set(0,-0.02,-0.25);head.add(bk)}
  // beard
  if(s.beard){const bm=cm(s.bc||s.hc,0.8);if(s.beard==="long"){const b=new THREE.Mesh(_sph,bm);b.scale.set(0.24,0.26,0.17);b.position.set(0,-0.22,0.1);head.add(b);const t=new THREE.Mesh(new THREE.ConeGeometry(0.15,0.25,14),bm);t.rotation.x=Math.PI;t.position.set(0,-0.43,0.12);head.add(t)}
    else{const b=new THREE.Mesh(_sph,bm);b.scale.set(0.25,0.17,0.17);b.position.set(0,-0.17,0.12);head.add(b)}
    const mu=new THREE.Mesh(_sphLo,bm);mu.scale.set(0.09,0.03,0.04);onHead(head,HR*0.95,-0.24,0,mu,0.01);mouth.visible=false}
  // hats and accessories
  if(s.hat==="laurel"||s.acc==="laurel"){const l=new THREE.Mesh(new THREE.TorusGeometry(HR*1.02,0.025,6,28),cm("#5fb548",0.7));l.rotation.x=Math.PI/2-0.25;l.position.y=0.1;head.add(l);for(let i=0;i<14;i++){const lf=new THREE.Mesh(_sphLo,cm("#7ccb55",0.7));lf.scale.set(0.05,0.022,0.028);const a=i/14*Math.PI*2;lf.position.set(Math.cos(a)*HR*1.03,0.1+Math.sin(a)*0.07,Math.sin(a)*HR*1.03);lf.rotation.y=-a;head.add(lf)}}
  if(s.hat==="cone"){const c=new THREE.Mesh(new THREE.ConeGeometry(HR*0.85,0.55,20),cm(s.hatc||"#c9a56a",0.8));c.position.set(0,0.42,-0.04);c.rotation.x=-0.12;head.add(c);c.castShadow=true}
  if(s.hat==="scarf"){const sc=new THREE.Mesh(new THREE.SphereGeometry(HR*1.12,28,18,0,Math.PI*2,0,Math.PI*0.62),cm(s.hatc||"#efe4cf",0.9));sc.rotation.x=-0.55;sc.position.set(0,0.02,-0.03);head.add(sc);const bk=new THREE.Mesh(_sph,cm(s.hatc||"#efe4cf",0.9));bk.scale.set(HR*1.05,HR*1.1,HR*0.8);bk.position.set(0,-0.1,-0.1);head.add(bk)}
  if(s.hat==="helmet"){const hm=new THREE.Mesh(new THREE.SphereGeometry(HR*1.1,24,14,0,Math.PI*2,0,Math.PI*0.5),cm("#b8b8c0",0.35));hm.material.metalness=0.4;hm.rotation.x=-0.25;head.add(hm);const cr=new THREE.Mesh(rbox(0.06,0.18,0.5,0.03),cm("#d4553a",0.8));cr.position.set(0,0.4,-0.04);head.add(cr)}
  if(s.hat==="turban"){for(let i=0;i<3;i++){const t=new THREE.Mesh(new THREE.TorusGeometry(HR*(1.0-i*0.16),0.07,10,28),cm(s.hatc||"#d4553a",0.85));t.rotation.x=Math.PI/2-0.2;t.position.set(0,0.12+i*0.09,-0.02);head.add(t)}}
  if(s.acc==="flower"){const f=new THREE.Mesh(_sphLo,cm("#ff7fa8",0.6));f.scale.setScalar(0.06);onHead(head,HR*1.06,0.3,0.7,f);const c=new THREE.Mesh(_sphLo,cm("#f2c14e",0.5));c.scale.setScalar(0.025);onHead(head,HR*1.06,0.3,0.7,c,0.035)}
  if(s.acc==="glasses"){for(const sd of[-1,1]){const r=new THREE.Mesh(new THREE.TorusGeometry(0.07,0.01,6,20),cm("#2b1d14",0.4));onHead(head,HR*0.94,-0.02,sd*0.36,r,0.03)}}
  if(s.acc==="scroll"||s.acc==="jar"||s.acc==="staff"){const hand=P.armR;let o;
    if(s.acc==="scroll"){o=new THREE.Mesh(new THREE.CylinderGeometry(0.05,0.05,0.3,12),cm("#f3e3bf",0.8));o.rotation.z=Math.PI/2;o.position.set(0,-0.29,0.06)}
    if(s.acc==="jar"){o=new THREE.Mesh(ampG,cm("#2b2523",0.4));o.scale.setScalar(0.5);o.position.set(0.05,-0.5,0.08)}
    if(s.acc==="staff"){o=new THREE.Mesh(new THREE.CylinderGeometry(0.03,0.03,1.4,8),M.wood);o.position.set(0,-0.15,0.06)}
    o.castShadow=true;hand.add(o)}
  const sh=new THREE.Mesh(new THREE.CircleGeometry(0.42,24),new THREE.MeshBasicMaterial({map:softTex,transparent:true,depthWrite:false}));sh.rotation.x=-Math.PI/2;sh.position.y=0.015;root.add(sh);
  root.userData={P,body,blink:rnd(1,4),ph:Math.random()*10};return root}
function animChibi(o,state,dt){const u=o.userData,P=u.P;u.ph+=dt;const t=u.ph;
  let sw=0,bob=0,armA=0,armB=0,headN=0;
  if(state==="walk"||state==="run"){const f=state==="run"?13:8.5,a=state==="run"?0.9:0.6;sw=Math.sin(t*f)*a;bob=Math.abs(Math.sin(t*f))*(state==="run"?0.07:0.04);armA=-sw*0.9;armB=sw*0.9}
  else{bob=Math.sin(t*2)*0.008}
  P.legL.rotation.x=sw;P.legR.rotation.x=-sw;P.armL.rotation.x=armA;P.armR.rotation.x=armB;
  if(state==="talk"){P.armR.rotation.x=-1.1+Math.sin(t*4)*0.25;P.armR.rotation.z=0.4;headN=Math.sin(t*7)*0.06;if(P.mouth)P.mouth.scale.y=1+Math.abs(Math.sin(t*12))*1.2}
  else{P.armR.rotation.z=0.18;P.armL.rotation.z=-0.18;if(P.mouth)P.mouth.scale.y=1}
  if(state==="wave"){P.armR.rotation.x=0;P.armR.rotation.z=2.6+Math.sin(t*8)*0.3}
  u.body.position.y=bob;P.head.rotation.x=headN+Math.sin(t*1.3)*0.02;P.head.rotation.z=Math.sin(t*0.9)*0.04;
  u.blink-=dt;const bl=u.blink<0.12&&u.blink>0;P.eyes.forEach(e=>e.scale.y=bl?0.12:1);if(u.blink<0)u.blink=rnd(2,5)}

// ---------- characters of this chapter ----------
const NPC={};const LOOKS=ERA.looks||{};const CUSTOM=ERA.custom||{};const RIGGED=ERA.rigged||{};
function makeActor(id,look,x,z,rotY){const g=new THREE.Group();const c=chibi(typeof look==="string"?LOOKS[look]:look);g.add(c);g.position.set(x,floorAt(x,z),z);g.rotation.y=rotY||0;scene.add(g);
  const ring=new THREE.Mesh(new THREE.RingGeometry(0.5,0.62,40),new THREE.MeshBasicMaterial({color:0xf2c14e,transparent:true,opacity:0,depthWrite:false}));ring.rotation.x=-Math.PI/2;ring.position.y=0.03;g.add(ring);
  const a={id,g,c,act:{},cur:"idle",h:1.25,ring,walk:null};a.mixer={update:dt=>animChibi(c,a.cur,dt)};return a}
function play(a,name,fade=0.3){if(!a)return;if(a.rig){if(a.cur===name)return;const n=a.act[name]||a.act.idle;if(!n){a.cur=name;return}n.reset().play();if(a.cur&&a.act[a.cur]&&a.act[a.cur]!==n)a.act[a.cur].crossFadeTo(n,fade,false);a.cur=name}else a.cur=name}

// ---------- building pieces (made in code to match) ----------
const PROP={};window.__PROP=PROP;
const PIECES={column:{label:"Column",solid:0.5},wall:{label:"Wall",solid:1.2},roof:{label:"Roof",solid:0},statue:{label:"Statue",solid:0.5},brazier:{label:"Brazier",solid:0.45,fire:1},
  bench:{label:"Bench",solid:0.6},amphora:{label:"Amphora",solid:0.35},tree:{label:"Tree",solid:0.5},flowers:{label:"Flowers",solid:0},steps:{label:"Steps",solid:0},fountain:{label:"Fountain",solid:0.9},lamp:{label:"Lantern",solid:0.3}};
function buildPieces(){const G=()=>new THREE.Group();let g;
  g=G();mesh(new THREE.CylinderGeometry(0.42,0.5,3.4,20),M.column,0,1.9,0,true,true,g);mesh(new THREE.CylinderGeometry(0.62,0.62,0.2,20),M.marble,0,0.1,0,true,true,g);mesh(new THREE.CylinderGeometry(0.66,0.46,0.3,20),M.marble,0,3.75,0,true,true,g);mesh(rbox(1.3,0.24,1.3,0.06),M.marble,0,4.02,0,true,true,g);PROP.column=g;
  g=G();mesh(rbox(2.4,2.2,0.6,0.12),M.cream,0,1.1,0,true,true,g);mesh(rbox(2.5,0.2,0.7,0.08),M.coral,0,2.25,0,true,true,g);PROP.wall=g;
  g=G();const rf=mesh(new THREE.BoxGeometry(3.2,0.2,2.6),M.tile,0,0.4,0,true,true,g);rf.rotation.x=0.2;const rf2=mesh(new THREE.BoxGeometry(3.2,0.2,2.6),M.tile,0,0.4,0,true,true,g);rf2.rotation.x=-0.2;rf.position.z=0.6;rf2.position.z=-0.6;rf.position.y=0.25;rf2.position.y=0.25;PROP.roof=g;
  g=G();mesh(rbox(1.1,1.0,1.1,0.1),M.marble,0,0.5,0,true,true,g);const st=chibi({skin:"#f6f1e7",hc:"#f6f1e7",oc:"#f6f1e7",oc2:"#efe8da",hair:"curly",out:"toga",beard:"long",bc:"#efe8da",pants:"#f6f1e7",shoes:"#f6f1e7",eye:"#f6f1e7"});st.position.y=1.0;st.scale.setScalar(1.25);st.userData.P.armR.rotation.set(-2.4,0,0.3);g.add(st);PROP.statue=g;
  g=G();for(let i=0;i<3;i++){const a=i/3*Math.PI*2;const leg=mesh(new THREE.CylinderGeometry(0.05,0.06,1.35,6),M.bronze,Math.cos(a)*0.2,0.65,Math.sin(a)*0.2,true,true,g);leg.rotation.set(Math.sin(a)*0.18,0,-Math.cos(a)*0.18)}mesh(new THREE.SphereGeometry(0.4,16,8,0,Math.PI*2,Math.PI/2,Math.PI/2),M.bronze,0,1.42,0,true,true,g);PROP.brazier=g;
  g=G();mesh(rbox(2.0,0.16,0.6,0.06),M.marble,0,0.5,0,true,true,g);for(const sx of[-0.8,0.8])mesh(rbox(0.22,0.44,0.5,0.06),M.marble,sx,0.22,0,true,true,g);PROP.bench=g;
  g=G();const am=mesh(ampG,M.clay,0,0,0,true,true,g);am.scale.setScalar(1.3);PROP.amphora=g;
  g=G();mesh(new THREE.CylinderGeometry(0.16,0.22,1.4,8),M.trunk,0,0.7,0,true,true,g);for(let k=0;k<5;k++)mesh(new THREE.IcosahedronGeometry(0.75+k*0.05,1),k%2?M.leaf:M.leaf2,Math.cos(k*1.3)*0.5,1.8+(k%3)*0.3,Math.sin(k*1.3)*0.5,true,true,g);PROP.tree=g;
  g=G();mesh(new THREE.CylinderGeometry(0.9,0.95,0.25,20),M.darkwood,0,0.12,0,true,true,g);for(let i=0;i<22;i++){const a=Math.random()*6.28,r=Math.random()*0.75;mesh(_sphLo,cm(["#ff7fa8","#f2c14e","#ffffff","#9a6bd1","#e8826a"][i%5],0.6),Math.cos(a)*r,0.3,Math.sin(a)*r,false,false,g).scale.setScalar(0.09)}PROP.flowers=g;
  g=G();for(let i=0;i<3;i++)mesh(rbox(2.6,0.25,0.7,0.06),M.marble,0,0.125+i*0.25,(1-i)*0.7,true,true,g);mesh(rbox(2.6,0.75,0.7*2,0.06),M.marble,0,0.375,-0.35,true,true,g);PROP.steps=g;
  g=G();mesh(new THREE.CylinderGeometry(1.1,1.2,0.5,28),M.marble,0,0.25,0,true,true,g);const wt=mesh(new THREE.CircleGeometry(0.95,28),M.water,0,0.51,0,false,true,g);wt.rotation.x=-Math.PI/2;mesh(new THREE.CylinderGeometry(0.15,0.2,1.0,12),M.marble,0,0.8,0,true,true,g);mesh(new THREE.SphereGeometry(0.25,14,10),M.gold,0,1.35,0,true,true,g);PROP.fountain=g;
  g=G();mesh(new THREE.CylinderGeometry(0.06,0.08,1.8,8),M.darkwood,0,0.9,0,true,true,g);mesh(rbox(0.36,0.42,0.36,0.08),mat(0xffe08a,0.3,{emissive:0xffb040,emissiveIntensity:0.9}),0,1.95,0,true,true,g);mesh(new THREE.ConeGeometry(0.3,0.25,4),M.darkwood,0,2.28,0,true,true,g);PROP.lamp=g;
  for(const k in PROP){const b=new THREE.Box3().setFromObject(PROP[k]),s=b.getSize(new THREE.Vector3());PIECES[k].top=s.y;PIECES[k].rad=Math.max(s.x,s.z)/2}}
buildPieces();

// ---------- post: none needed, but keep the old hooks ----------
let comp={render(){if(typeof illuTick==="function")illuTick(1/60);R.render(scene,camera)},setSize(){},setPixelRatio(){}};
try{if(THREE.EffectComposer&&THREE.UnrealBloomPass&&R.capabilities.isWebGL2){const hf=R.extensions.has("EXT_color_buffer_float")||R.extensions.has("EXT_color_buffer_half_float");
  const rt=new THREE.WebGLRenderTarget(4,4,{type:hf?THREE.HalfFloatType:THREE.UnsignedByteType,samples:4});rt.depthTexture=new THREE.DepthTexture(4,4);rt.depthTexture.type=THREE.UnsignedIntType;
  const C=new THREE.EffectComposer(R,rt);C.addPass(new THREE.RenderPass(scene,camera));
  const BL=new THREE.UnrealBloomPass(new THREE.Vector2(256,256),ERA.bloom||0.3,0.4,ILLU?2.4:1.4);if(hf)C.addPass(BL);
  const WARM=({athens:[1.07,1.0,0.9],rome:[0.95,1.0,1.07],paris1791:[1.08,1.0,0.88],paris1943:[0.9,0.97,1.12],jerusalem:[1.05,1.0,0.93],today:[1.08,0.98,0.88]})[ERA.key]||[1,1,1];
  const GP=new THREE.ShaderPass({uniforms:{illu:{value:ILLU},nite:{value:0},ivp:{value:new THREE.Matrix4()},gd:{value:Array.from({length:5},()=>new THREE.Vector4(0,0,0,0))},aoOn:{value:1},tDiffuse:{value:null},tDepth:{value:null},exp:{value:R.toneMappingExposure},t:{value:0},warm:{value:new THREE.Vector3(...WARM)},sunUV:{value:new THREE.Vector2()},sunVis:{value:0},sunCol:{value:new THREE.Color(LP.sun[0])},near:{value:camera.near},far:{value:camera.far},aspect:{value:1}},
   vertexShader:"varying vec2 vUv;void main(){vUv=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}",
   fragmentShader:`uniform sampler2D tDiffuse,tDepth;uniform float illu,aoOn;uniform float exp,t,sunVis,near,far,aspect;uniform vec3 warm,sunCol;uniform float nite;uniform mat4 ivp;uniform vec4 gd[5];uniform vec2 sunUV;varying vec2 vUv;
vec3 RRT(vec3 v){vec3 a=v*(v+0.0245786)-0.000090537;vec3 b=v*(0.983729*v+0.4329510)+0.238081;return a/b;}
vec3 aces(vec3 c){const mat3 I=mat3(vec3(0.59719,0.07600,0.02840),vec3(0.35458,0.90834,0.13383),vec3(0.04823,0.01566,0.83777));const mat3 O=mat3(vec3(1.60475,-0.10208,-0.00327),vec3(-0.53108,1.10813,-0.07276),vec3(-0.07367,-0.00605,1.07602));c*=exp/0.6;c=I*c;c=RRT(c);c=O*c;return clamp(c,0.,1.);}
vec3 srgb(vec3 c){return mix(pow(c,vec3(0.41666))*1.055-0.055,c*12.92,step(c,vec3(0.0031308)));}
float hash(vec2 p){return fract(sin(dot(p,vec2(12.9898,78.233)))*43758.5453);}
vec3 rgb2hsv(vec3 c){vec4 K=vec4(0.,-1./3.,2./3.,-1.);vec4 q=mix(vec4(c.bg,K.wz),vec4(c.gb,K.xy),step(c.b,c.g));vec4 r=mix(vec4(q.xyw,c.r),vec4(c.r,q.yzx),step(q.x,c.r));float d=r.x-min(r.w,r.y);return vec3(abs(r.z+(r.w-r.y)/(6.*d+1e-6)),d/(r.x+1e-6),r.x);}
vec3 hsv2rgb(vec3 c){vec3 p=abs(fract(c.xxx+vec3(1.,2./3.,1./3.))*6.-3.);return c.z*mix(vec3(1.),clamp(p-1.,0.,1.),c.y);}
float lu(vec3 c){return dot(c,vec3(.3,.59,.11));}
float vnoise(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(hash(i),hash(i+vec2(1,0)),f.x),mix(hash(i+vec2(0,1)),hash(i+vec2(1,1)),f.x),f.y);}
vec3 kuwa(vec2 uv,vec2 px){vec3 m[4];vec3 s2[4];for(int k=0;k<4;k++){m[k]=vec3(0.);s2[k]=vec3(0.);}
  for(int j=0;j<=3;j++)for(int i=0;i<=3;i++){vec2 o=vec2(float(i),float(j))*px;
    vec3 a=texture2D(tDiffuse,uv+vec2(-o.x,-o.y)).rgb;m[0]+=a;s2[0]+=a*a;vec3 b=texture2D(tDiffuse,uv+vec2(o.x,-o.y)).rgb;m[1]+=b;s2[1]+=b*b;
    vec3 c2=texture2D(tDiffuse,uv+vec2(-o.x,o.y)).rgb;m[2]+=c2;s2[2]+=c2*c2;vec3 d=texture2D(tDiffuse,uv+o).rgb;m[3]+=d;s2[3]+=d*d;}
  vec3 best=m[0]/16.;float bv=1e9;for(int k=0;k<4;k++){vec3 mu=m[k]/16.;vec3 v=abs(s2[k]/16.-mu*mu);float sv=v.r+v.g+v.b;if(sv<bv){bv=sv;best=mu;}}return best;}
float lin(float d){float z=d*2.-1.;return 2.*near*far/(far+near-z*(far-near));}
void main(){vec3 c=texture2D(tDiffuse,vUv).rgb;float dr=texture2D(tDepth,vUv).r;


 // ambient occlusion from the depth buffer: corners, joints, the foot of walls and the undersides of things darken a little,
 // which is what makes objects sit in the world instead of floating on it
 if(aoOn>0.5&&dr<0.99999){float z0=lin(dr);if(z0<70.){float occ=0.;float rad=0.75/z0;float rr=.4;
   for(int i=0;i<12;i++){float fi=float(i);float a=fi*2.39996+rr;float r=rad*(0.25+0.75*fract(fi*0.618));vec2 o=vec2(cos(a)/aspect,sin(a))*r;
     float zs=lin(texture2D(tDepth,vUv+o).r);float d=z0-zs;occ+=step(0.04,d)*(1.-smoothstep(0.6,2.2,d));}
   float ao=smoothstep(0.08,1.,occ/12.);c*=1.-ao*0.62*(1.-smoothstep(40.,70.,z0));}}
 // pencil contour: where the depth jumps (silhouettes, the edge of a roof against the wall behind) a soft, broken coloured-pencil line
 if(illu>0.5&&dr<0.99999){float z0=lin(dr);float px=0.0013*(0.8+0.5*vnoise(vUv*vec2(40.,70.)));float mx=0.;
   for(int i=0;i<4;i++){float a=float(i)*1.5708;vec2 o=vec2(cos(a)*px,sin(a)*px*aspect);float zs=lin(texture2D(tDepth,vUv+o).r);mx=max(mx,(zs-z0)/z0);}
   float ln=smoothstep(0.05,0.16,mx)*(0.55+0.45*vnoise(vUv*vec2(160.,260.)))*(1.-smoothstep(30.,90.,z0));c=mix(c,c*vec3(.38,.4,.52),ln*0.75);}
 // distance blur (soft depth of field on the far background)
 float bl=illu>0.5?0.:(dr>0.99999?0.6:smoothstep(40.,150.,lin(dr)));if(bl>0.02){vec3 acc=c;for(int i=0;i<8;i++){float a=float(i)*0.785+hash(vUv)*0.5;vec2 o=vec2(cos(a),sin(a)*aspect)*bl*0.0045;acc+=texture2D(tDiffuse,vUv+o).rgb;}c=acc/9.;}
 // sun rays: march toward the sun through sky pixels only, so buildings and trees cut the beams
 if(sunVis>0.01&&illu<0.5){vec2 dl=(vUv-sunUV)/28.;vec2 p=vUv;float il=1.;vec3 ray=vec3(0.);for(int i=0;i<28;i++){p-=dl;if(p.x<0.||p.x>1.||p.y<0.||p.y>1.)break;float sky=step(0.99999,texture2D(tDepth,p).r);ray+=min(texture2D(tDiffuse,p).rgb,vec3(4.))*sky*il;il*=0.95;}
   c+=ray/28.*0.55*sunVis*sunCol;}
 if(illu>0.5){c=c*1.05/(1.+0.32*c);}else{c*=warm;c=aces(c);}float l=dot(c,vec3(.2126,.7152,.0722));c=mix(vec3(l),c,1.18);c=srgb(c);c=clamp((c-0.5)*1.13+0.5,0.,1.);c=mix(c,c*c*(3.-2.*c),0.22);
 if(illu>0.5){float L=dot(c,vec3(.299,.587,.114));c=mix(vec3(L),c,1.22);c=mix(c,c*vec3(.75,.9,1.2)+vec3(0.,.02,.05),(1.-smoothstep(.2,.6,L))*0.4);c+=vec3(.02,.03,-.01)*smoothstep(.55,.95,L);c=0.03+c*0.95;L=dot(c,vec3(.299,.587,.114));c=clamp(mix(vec3(L),c,1.12),0.,1.);c=0.04+c*0.95;
   {vec3 h=rgb2hsv(c);
    float gm=smoothstep(.18,.22,h.x)*(1.-smoothstep(.4,.46,h.x))*smoothstep(.14,.32,h.y);h.x=mix(h.x,mix(.40,.235,smoothstep(.25,.85,h.z)),gm*0.5);h.y=mix(h.y,min(h.y*1.05+.03,.62),gm);h.z=mix(h.z,min(h.z*1.08,1.),gm);
    float om=smoothstep(.062,.09,h.x)*(1.-smoothstep(.15,.18,h.x));h.y=mix(h.y,min(h.y*0.74,0.42),om*0.85);h.z=mix(h.z,min(h.z*1.03+.02,1.),om*0.6);h.x=mix(h.x,0.09,om*0.3);
    float rm=(1.-smoothstep(.05,.085,h.x)+smoothstep(.93,.97,h.x))*smoothstep(.45,.75,h.y);h.y=mix(h.y,h.y*.8,rm);
    float bm=smoothstep(.46,.52,h.x)*(1.-smoothstep(.72,.78,h.x))*smoothstep(.1,.25,h.y);h.y=mix(h.y,min(h.y*1.3+.05,.9),bm);
    float gr=1.-smoothstep(.05,.15,h.y);h.x=mix(h.x,mix(.5,.12,smoothstep(.3,.8,h.z)),gr*.8);h.y=mix(h.y,.12,gr*.6*(1.-smoothstep(.55,.85,h.z)));
    c=hsv2rgb(h);c=pow(c,vec3(1.18));}
   }
 float v=length((vUv-.5)*vec2(1.,1.15));c*=mix(1.,illu>0.5?.86:.72,smoothstep(.45,.95,v));if(illu<0.5)c+=(hash(vUv*913.+fract(t)*37.)-.5)*.018;if(nite>.001){float fr=smoothstep(.5,.7,c.r-c.b)*smoothstep(.40,.52,c.g),L=dot(c,vec3(.3,.59,.11));vec3 nc=vec3(L)*vec3(.26,.38,.74)*.62+c*vec3(.06,.10,.20);nc=nc*nc*.55+nc*.62;float dz=texture2D(tDepth,vUv).r;vec4 wp=ivp*vec4(vUv*2.-1.,dz*2.-1.,1.);wp/=wp.w;float lt=0.;if(dz<.99999)for(int i=0;i<5;i++){float R=abs(gd[i].w);if(R<.1)continue;vec2 d=wp.xz-gd[i].xy;float r=length(d);if(i==4){lt=max(lt,.42*(1.-smoothstep(.5,2.4,r)));continue;}vec2 dr=vec2(sin(gd[i].z),cos(gd[i].z));float a=dot(d/max(r,.01),dr);float k=gd[i].z>50.?(1.-smoothstep(R*.12,R,r)):smoothstep(.835,.885,a)*(1.-smoothstep(R*.86,R,r))*(.62+.38*(1.-r/R));k=max(k,.85*(1.-smoothstep(.5,1.7,r)));lt=max(lt,k*(1.-smoothstep(2.2,4.5,wp.y)));}
  vec3 wc=mix(c,vec3(dot(c,vec3(.3,.59,.11))),.25)*vec3(1.08,.84,.56)+vec3(.03,.012,0.);c=mix(c,mix(mix(nc,wc,fr*.8),wc,clamp(lt,0.,1.)),nite);}gl_FragColor=vec4(c,1.);}`});
  C.addPass(GP);window.__GP=GP;window.__BL=BL;window.__BL0=BL.enabled;window.__lowq=()=>{BL.enabled=false;GP.uniforms.aoOn.value=0};const sv=new THREE.Vector3(),cd=new THREE.Vector3(),sdir=new THREE.Vector3();
  comp={render(){GP.uniforms.t.value=performance.now()/1000%100;R.toneMapping=THREE.NoToneMapping;GP.uniforms.tDepth.value=C.readBuffer.depthTexture;
    sdir.copy(moonPos).normalize();camera.getWorldDirection(cd);const facing=cd.dot(sdir);sv.copy(camera.position).addScaledVector(sdir,400).project(camera);
    GP.uniforms.sunUV.value.set(sv.x*0.5+0.5,sv.y*0.5+0.5);GP.uniforms.sunVis.value=Math.max(0,facing-0.2)/0.8*(sv.z<1?1:0);GP.uniforms.aspect.value=camera.aspect;C.render()},
    setSize(w,h){C.setSize(w,h)},setPixelRatio(p){C.setPixelRatio(p)}};
  if(!C.renderTarget2.depthTexture){C.renderTarget2.depthTexture=new THREE.DepthTexture(4,4);C.renderTarget2.depthTexture.type=THREE.UnsignedIntType}}}catch(e){console.warn("post",e)}

// ---- the painted sky: a real dome in the world (clouds stay put when you turn), blue in every direction, a small warm glow at the sun ----
const PSKY=new THREE.Mesh(new THREE.SphereGeometry(640,40,20),new THREE.ShaderMaterial({side:THREE.BackSide,depthWrite:false,depthTest:true,fog:false,uniforms:{sd:{value:new THREE.Vector3(...LP.dir).normalize()},t:{value:0},top:{value:new THREE.Color().setRGB(...(ERA.skyTop||[.035,.21,.76]))},mid:{value:new THREE.Color().setRGB(...(ERA.skyMid||[.2,.5,.93]))},hor:{value:new THREE.Color().setRGB(...(ERA.skyHor||[.62,.8,.95]))}},
 vertexShader:"varying vec3 vP;void main(){vP=normalize(position);vec4 p=projectionMatrix*modelViewMatrix*vec4(position,1.);gl_Position=p.xyww;}",
 fragmentShader:`uniform vec3 sd,top,mid,hor;uniform float t;varying vec3 vP;float h2(vec2 p){return fract(sin(dot(p,vec2(12.9898,78.233)))*43758.5453);}float vn(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h2(i),h2(i+vec2(1,0)),f.x),mix(h2(i+vec2(0,1)),h2(i+vec2(1,1)),f.x),f.y);}
float vp(vec2 p,float w){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);float a=mod(i.x,w),b=mod(i.x+1.,w);return mix(mix(h2(vec2(a,i.y)),h2(vec2(b,i.y)),f.x),mix(h2(vec2(a,i.y+1.)),h2(vec2(b,i.y+1.)),f.x),f.y);}
// wraps round the horizon: w cells make one full turn
float fb(vec2 p,float w){return vp(p,w)*.5+vp(p*2.+vec2(0.,7.),w*2.)*.27+vp(p*4.+vec2(0.,3.),w*4.)*.14+vp(p*8.+vec2(0.,5.),w*8.)*.09;}
#define TU .15915494
void main(){vec3 d=normalize(vP);float y=max(d.y,0.);vec3 c=mix(hor,mid,smoothstep(0.,.17,y));c=mix(c,top,smoothstep(.12,.75,y));
 // broad washes in the blue, like water left on paper
 float az=atan(d.x,d.z)*TU;c*=.93+.14*fb(vec2(az*22.,y*8.+2.),22.);
 // big heaped clouds low in the sky, thin ones above; flat bases, lit tops
 float a=az+t*.0006;float cl=fb(vec2(a*26.,y*9.5),26.)+.10*vp(vec2(a*104.,y*34.),104.);float band=smoothstep(.04,.13,y)*(1.-smoothstep(.34,.62,y));float m=smoothstep(.57,.63,cl)*band;
 float sh=fb(vec2(a*26.,y*9.5-.42),26.);vec3 cc=mix(vec3(.98,.97,.93),vec3(.68,.76,.90),smoothstep(.02,.26,sh-cl+.16));c=mix(c,cc*.97,m*.96);
 float th=smoothstep(.6,.78,fb(vec2(a*32.,y*3.+20.),32.))*smoothstep(.35,.6,y)*.35;c=mix(c,vec3(.9,.95,1.),th);
 float g=max(dot(d,sd),0.);c+=vec3(1.,.78,.42)*(pow(g,22.)*.16+pow(g,260.)*.55);
 gl_FragColor=vec4(min(c,vec3(1.25)),1.);
 #include <tonemapping_fragment>
 #include <encodings_fragment>
}`}));PSKY.frustumCulled=false;PSKY.renderOrder=-10;PSKY.raycast=()=>{};PSKY.onBeforeRender=()=>{PSKY.material.uniforms.t.value=performance.now()/1000};scene.add(PSKY);
function pskyTick(){PSKY.visible=!!ILLU;PSKY.position.copy(camera.position);if(typeof SKY!=="undefined"&&SKY)SKY.visible=!ILLU}
const grade={uniforms:{t:{value:0}}};let useComp=true;
function resize(){const w=innerWidth,h=innerHeight;R.setPixelRatio(DPR);R.setSize(w,h,false);comp.setPixelRatio(DPR);comp.setSize(w,h);camera.aspect=w/h;camera.fov=w<h?62:50;camera.updateProjectionMatrix()}
addEventListener("resize",resize);resize();

// ---------- hand-made Meshy figures that replace a code chibi when they've loaded ----------
// packed by tools/pack.mjs from blender/src
const GL=THREE.GLTFLoader?new THREE.GLTFLoader():null;
function b64bytes(b){const s=atob(b),u=new Uint8Array(s.length);for(let i=0;i<s.length;i++)u[i]=s.charCodeAt(i);return u}
async function loadModel(n){if(typeof MeshoptDecoder!=="undefined"&&!GL._mo){GL._mo=1;GL.setMeshoptDecoder(MeshoptDecoder)}const r=await fetch("m/"+n+".glb");if(!r.ok)throw new Error("HTTP "+r.status);const b=await r.arrayBuffer();return new Promise((res,rej)=>GL.parse(b,"m/",res,rej))}
function fitModel(o,h){o.traverse(m=>{if(m.isMesh){m.castShadow=true;m.receiveShadow=true;(Array.isArray(m.material)?m.material:[m.material]).forEach(x=>{if(x){x.metalness=0;x.roughness=Math.max(0.55,x.roughness||0.6)}})}});
  const b=new THREE.Box3().setFromObject(o),sz=b.getSize(new THREE.Vector3()),k=h/sz.y;o.scale.setScalar(k);o.position.set(-(b.min.x+b.max.x)/2*k,-b.min.y*k,-(b.min.z+b.max.z)/2*k);const w=new THREE.Group();w.add(o);return w}
function animStatic(a,w,dt){const u=w.userData;u.t=(u.t||Math.random()*9)+dt;const t=u.t;let sy=1+Math.sin(t*2.2)*0.012,y=0,rz=Math.sin(t*0.9)*0.02;
  if(a.cur==="talk"){y=Math.abs(Math.sin(t*7))*0.045;sy=1+Math.sin(t*14)*0.022;rz=Math.sin(t*3.5)*0.05}
  else if(a.cur==="walk"||a.cur==="run"||a.walk){y=Math.abs(Math.sin(t*9))*0.08;rz=Math.sin(t*9)*0.07}
  w.scale.set(2-sy,sy,2-sy);w.position.y=y;w.rotation.z=rz}
function swapModel(id,g){const a=NPC[id];if(!a)return null;const w=fitModel(g.scene,CUSTOM[id].h);if(CUSTOM[id].sink)w.children[0].position.y-=CUSTOM[id].sink*CUSTOM[id].h;a.g.remove(a.c);a.g.add(w);a.c=w;a.mixer={update:dt=>animStatic(a,w,dt)};return w}
// rigged (skeleton + clips) models: realistic people who really walk
const MODELCACHE={};function getModel(n){return MODELCACHE[n]||(MODELCACHE[n]=loadModel(n).then(calmIdle))}
// ---- crowds: new people kitbashed from the Meshy figures (head of one, body of another), clothes re-dyed while skin stays skin ----
const KITTEX=new Map();
function redye(tex,hue,sat){const key=tex.uuid+"|"+hue;if(KITTEX.has(key))return KITTEX.get(key);const im=tex.image;const c=document.createElement("canvas");const W=Math.min(im.width,1024),H=Math.min(im.height,1024);c.width=W;c.height=H;const x=c.getContext("2d",{willReadFrequently:true});x.drawImage(im,0,0,W,H);
  const d=x.getImageData(0,0,W,H),p=d.data;const col=new THREE.Color(),hsl={};
  for(let i=0;i<p.length;i+=4){col.setRGB(p[i]/255,p[i+1]/255,p[i+2]/255);col.getHSL(hsl);const hd=hsl.h*360;
    const skin=(hd<58||hd>330)&&hsl.s>0.06&&hsl.l>0.22&&hsl.l<0.95;const grey=hsl.s<0.12;if(skin||grey)continue;
    col.setHSL(((hsl.h+hue/360)%1+1)%1,Math.min(1,hsl.s*(sat||1)),hsl.l);p[i]=col.r*255;p[i+1]=col.g*255;p[i+2]=col.b*255}
  x.putImageData(d,0,0);const t=new THREE.CanvasTexture(c);t.encoding=THREE.sRGBEncoding;t.flipY=tex.flipY;KITTEX.set(key,t);return t}
function kitPart(gl,top,neck,hue,h){const o=gl.scene;o.updateMatrixWorld(true);const b=new THREE.Box3().setFromObject(o);const grp=new THREE.Group();
  o.traverse(m=>{if(!m.isMesh)return;let g=m.geometry.clone();g.applyMatrix4(m.matrixWorld);if(g.index)g=g.toNonIndexed();const P=g.attributes.position;const keep=[];
    for(let i=0;i<P.count;i+=3){const y=(P.getY(i)+P.getY(i+1)+P.getY(i+2))/3;const t=(y-b.min.y)/(b.max.y-b.min.y);if(top?t>neck:t<=neck)keep.push(i)}
    const ng=new THREE.BufferGeometry();for(const k in g.attributes){const a=g.attributes[k];const arr=new a.array.constructor(keep.length*3*a.itemSize);keep.forEach((v,n)=>arr.set(a.array.subarray(v*a.itemSize,(v+3)*a.itemSize),n*3*a.itemSize));ng.setAttribute(k,new THREE.BufferAttribute(arr,a.itemSize,a.normalized))}
    let mt=m.material.clone();mt.metalness=0;mt.roughness=Math.max(0.6,mt.roughness||0.6);if(hue&&mt.map&&mt.map.image)mt.map=redye(mt.map,hue,1.05);const me=new THREE.Mesh(ng,mt);me.castShadow=true;grp.add(me)});
  grp.position.y=-b.min.y;const w=new THREE.Group();w.add(grp);w.scale.setScalar(h/(b.max.y-b.min.y));return w}
const CROWD=[];
function spawnCrowd(){const list=ERA.crowd;if(!list)return;list.forEach((r,i)=>{Promise.all([getModel(r[0]),getModel(r[1])]).then(([H,Bd])=>{const h=(r[4]||1.42)*rnd(0.94,1.06);const g=new THREE.Group();
    g.add(kitPart(Bd,false,r[3]||0.55,r[2]||0,h));g.add(kitPart(H,true,r[3]||0.55,0,h));const holder=new THREE.Group();holder.add(g);scene.add(holder);contact(holder,0.8);
    const home=r[5]||[rnd(-20,20),rnd(-20,20)];const p={g:holder,inner:g,x:home[0],z:home[1],home,tx:home[0],tz:home[1],wait:rnd(0,4),t:Math.random()*9,spd:rnd(0.7,1.1),stay:r[6]};holder.position.set(p.x,0,p.z);holder.rotation.y=Math.random()*6;CROWD.push(p)}).catch(e=>console.warn("crowd",r,e))})}
function blocked(x,z){return solAt(x,z,.27)||colliders.circ.some(c=>Math.hypot(x-c[0],z-c[1])<c[2]+0.3)||colliders.box.some(b=>x>b[0]-0.3&&x<b[1]+0.3&&z>b[2]-0.3&&z<b[3]+0.3)}
// ======================= CITIZENS =======================
// A living square: rigged Meshy figures (same skeleton, shared clips) who walk between places, stop to chat,
// greet you, and gossip in speech bubbles. What you overhear is the "listen" layer of the game.
// Era config:  citizens:{models:[...], n:12, hues:[...], spots:[[x,z],...] (optional), greet:[...], gossip:[[text,opinion],...]}
// Each citizen carries an opinion in [-1,1] (used by the crowd / trial systems).
const CITS=[];let CITCFG=null,citBubT=0,citGreetT=0;
(function(){const css=document.createElement("style");css.textContent=`
.cbub{position:fixed;left:0;top:0;z-index:5;max-width:210px;padding:7px 11px;border-radius:14px;background:#fffaf0f2;color:#2a1d16;font:14px/1.3 Georgia,serif;box-shadow:0 4px 14px #0005;pointer-events:none;opacity:0;transition:opacity .35s;transform:translate(-50%,-100%);text-align:center}
.cbub:after{content:"";position:absolute;left:50%;bottom:-7px;margin-left:-7px;border:7px solid transparent;border-top-color:#fffaf0f2;border-bottom:0}
.cbub.on{opacity:1}.cbub.emo{font-size:26px;padding:4px 9px;background:#fffaf0}.cbub.pro{border-bottom:3px solid #7fae5a}.cbub.con{border-bottom:3px solid #c8643c}`;document.head.appendChild(css)})();
// c.want is what the person is doing; citPlay is what the legs show. A body that has to turn a long way takes steps to do it
const CITV=.78;   // ground covered per second by the walk as animated
function citPlay(c,name,fade){if(c.cur===name)return;const n=c.acts[name]||c.acts.idle||c.acts.walk;if(!n)return;n.reset().play();const o=c.acts[c.cur];if(o&&o!==n)o.crossFadeTo(n,fade==null?0.3:fade,false);c.cur=name}
function citAct(c,name,fade){c.want=name;if(name==="walk"||!c.step)citPlay(c,name,fade)}
function citLegs(c,dt){const w=c.acts.walk,k=c.o?c.o.scale.x/(c.k0||c.o.scale.x):1;if(!c.moved)c.v=Math.max(0,(c.v||0)-dt*6);const mv=c.moved;c.moved=false;
  const av=Math.abs(c.av||0);if(!mv&&c.want!=="walk"){if(!c.step&&av>1.5)c.step=.3;else if(c.step&&(c.step-=dt)<=0)c.step=av>.7?.12:0;citPlay(c,c.step?"walk":c.want||"idle",.18)}else c.step=0;
  if(w&&c.cur==="walk")w.timeScale=mv?Math.max(.45,(c.v||0)/CITV):.95;if(!c.faced)c.av=0;c.faced=false}
// one step towards a point: turn first, then gather speed; returns how far to move
function citGo(c,x,z,dt,top){const d=citFace(c,x,z,dt,7),want=top*Math.max(0,Math.cos(d));c.v=(c.v||0)+(want-(c.v||0))*Math.min(1,dt*4);c.moved=true;return c.v*dt}
function citSay(c,text,cls,sec){if(!c.bub){c.bub=document.createElement("div");c.bub.className="cbub";document.body.appendChild(c.bub)}c.bub.textContent=text;c.bub.className="cbub on "+(cls||"");c.bubT=sec||4.5}
function citNpc(x,z,r){for(const id in NPC){const p=NPC[id].g.position;if(NPC[id].g.visible!==false&&Math.hypot(p.x-x,p.z-z)<r)return true}return false}
function citTarget(c){const S=CITCFG.spots;for(let k=0;k<10;k++){const s=S[Math.floor(Math.random()*S.length)];if(s===c.spot)continue;const a=Math.random()*6.28,r=rnd(0.6,1.8),x=s[0]+Math.cos(a)*r,z=s[1]+Math.sin(a)*r;if(blocked(x,z)||citNpc(x,z,1.4))continue;c.spot=s;c.tx=x;c.tz=z;c.state="walk";c.stuck=0;return}c.wait=rnd(1,3)}
function spawnCitizens(){const C=ERA.citizens;if(!C||!THREE.SkeletonUtils)return;CITCFG=C;
  // what happened in earlier eras is still talked about here
  if(C.echo&&PROFILE.flags&&!C.echoed){C.echoed=1;for(const k in C.echo){const f=PROFILE.flags[k];if(f)C.gossip.unshift([C.echo[k][f.good?0:1],0])}}
  Promise.all(C.models.map(m=>getModel(m).catch(e=>null))).then(gl=>{gl=gl.filter(Boolean);if(!gl.length)return;const hues=C.hues||[0,35,-25,150,80];// no spots given: people gather where things happen (other figures, posters, activities) and around the middle
    if(!C.spots){C.spots=[[6,0],[-6,0],[0,6],[0,-6],[0,0]];(ERA.npcs||[]).forEach(n=>{if(!n.hidden)C.spots.push([n.x,n.z])});(ERA.claims||[]).forEach(n=>C.spots.push([n.x,n.z]));(ERA.activities||[]).forEach(n=>C.spots.push([n.x,n.z]))}
    C.spots=C.spots.filter(p=>{for(let k=0;k<8;k++)if(!blocked(p[0]+Math.cos(k*0.785)*1.5,p[1]+Math.sin(k*0.785)*1.5))return true;return false});if(!C.spots.length)return;
    for(let i=0;i<C.n;i++){const g=gl[i%gl.length],o=THREE.SkeletonUtils.clone(g.scene),hue=hues[Math.floor(i/gl.length)%hues.length];
      o.traverse(m=>{if(!m.isMesh)return;m.castShadow=true;m.frustumCulled=false;m.material=m.material.clone();m.material.metalness=0;m.material.roughness=0.8;if(hue&&m.material.map&&m.material.map.image)m.material.map=redye(m.material.map,hue,1)});
      const holder=new THREE.Group();o.scale.multiplyScalar((C.scale||1)*rnd(0.93,1.07));holder.add(o);scene.add(holder);contact(holder,0.8);
      const mixer=new THREE.AnimationMixer(o),acts={};g.animations.forEach(k=>acts[k.name]=mixer.clipAction(k));
      const s=C.spots[i%C.spots.length];let a=Math.random()*6.28,r=rnd(0.5,2.2);for(let k=0;k<10&&(blocked(s[0]+Math.cos(a)*r,s[1]+Math.sin(a)*r)||citNpc(s[0]+Math.cos(a)*r,s[1]+Math.sin(a)*r,1.3));k++){a=Math.random()*6.28;r=rnd(1.3,2.4)}
      const c={i,g:holder,o,mixer,acts,cur:null,x:s[0]+Math.cos(a)*r,z:s[1]+Math.sin(a)*r,spot:s,tx:0,tz:0,state:"stand",wait:rnd(0.5,6),spd:rnd(0.85,1.25),op:rnd(-1,1),mate:null,chatT:0,greetT:0,bub:null,bubT:0,stuck:0,head:o.getObjectByName("Head")};
      if(acts.walk)acts.walk.timeScale=c.spd;holder.position.set(c.x,floorAt(c.x,c.z),c.z);holder.rotation.y=Math.random()*6.28;citAct(c,"idle",0);mixer.update(Math.random()*3);CITS.push(c)}
  }).catch(e=>console.warn("citizens",e))}
function citFace(c,x,z,dt,rate){const want=Math.atan2(x-c.x,z-c.z);let d=want-c.g.rotation.y;d=Math.atan2(Math.sin(d),Math.cos(d));const lim=c.moved?4.2:3.4,w=Math.max(-lim,Math.min(lim,d*(rate||5)));c.av=(c.av||0)+(w-(c.av||0))*Math.min(1,dt*10);c.g.rotation.y+=Math.abs(d)<.02?0:c.av*dt;c.faced=true;return d}
const _cv=new THREE.Vector3();
function citizenTick(dt){if(!CITS.length)return;citBubT-=dt;citGreetT-=dt;const walking=mode==="walk";
  for(const c of CITS){const dp=Math.hypot(c.x-st.px,c.z-st.pz);c.greetT-=dt;
    // --- you walk up to someone: they stop, turn and greet you ---
    if(c.state!=="down"&&walking&&dp<2.4+(typeof lifeNotice==="function"?lifeNotice()*0.035:0)&&c.state!=="greet"&&c.state!=="chat"&&c.greetT<=0&&citGreetT<=0&&!(typeof lifeSneak==="function"&&lifeSneak(c))){c.prev=c.state==="chat"?"stand":c.state;c.state="greet";c.gT=3;c.greetT=22;citGreetT=3;if(c.mate){c.mate.mate=null;c.mate.state="stand";c.mate.wait=rnd(1,3);c.mate=null}
      const met=st.met=st.met||{},g=CITCFG.greet[Math.floor(Math.random()*CITCFG.greet.length)],pick=a=>a[Math.floor(Math.random()*a.length)];let line=g;
      if(c.name){if(c.used&&c.op>0.25)line=pick(CITCFG.again||["I keep turning over what you said.","You again! I told my neighbours what you asked me.","I haven’t stopped thinking since we spoke."]);
        else if(c.op<-0.9&&met[c.i]>1)line=pick(["I haven’t changed my mind.","Not you again.","Save your breath."]);
        else if(!met[c.i])line="I’m "+c.name+". "+g;else line=pick(["Back again?","Ah, it’s you.",g])}
      {const m=(st.cit||{})[c.i]||{};if(m.hit&&!m.sorry)line="Stay away from me!";else if(m.wrong&&!m.sorry)line="I’m watching you.";else if(m.gift&&met[c.i])line=pick(["My friend!","Good to see you again.","Sit with me again sometime."]);else if(!met[c.i]&&PROFILE.deeds&&PROFILE.deeds.hit>1&&c.i%3===0)line="They say you settle arguments with your fists."}if(typeof lifeNotice==="function"&&c.name){const f=lifeNotice(),sd=lifeStanding();if(f>=40&&sd>0.25&&!(st.cit&&st.cit[c.i]&&st.cit[c.i].wrong))line=pick(["It’s you! They talk of nothing else.","You’re the one who argues! Come, tell me I’m wrong.","Everyone says to hear you out."]);else if(f>=40&&sd<-0.25){line=pick(["It’s that one. Hold on to your purse.","Keep your distance.","We know about you."]);c.back=1}else if(lifeHooded())line=pick(["Who’s under that hood?","…Do I know you?"])}
      met[c.i]=(met[c.i]||0)+1;citSay(c,line,c.used&&c.op>0.25?"pro":"",3);citAct(c,"talk")}
    if(c.state==="down"){citAct(c,"idle")}
    else if(c.state==="greet"){citFace(c,st.px,st.pz,dt,6);c.gT-=dt;if(c.gT<1.2)citAct(c,"idle");if(c.back&&c.gT<1.6){c.back=0;c.state="stand";c.wait=0;const a=Math.atan2(c.x-st.px,c.z-st.pz),tx=c.x+Math.sin(a)*4,tz=c.z+Math.cos(a)*4;if(!blocked(tx,tz)){c.tx=tx;c.tz=tz;c.state="walk";c.stuck=0}}else if(c.gT<=0||dp>4+(typeof lifeNotice==="function"?lifeNotice()*0.035:0)){c.state=c.prev==="walk"?"walk":"stand";c.wait=rnd(1,4)}}
    else if(c.state==="walk"){const dx=c.tx-c.x,dz=c.tz-c.z,d=Math.hypot(dx,dz);
      if(d<0.25){c.state="stand";c.wait=rnd(4,13);citAct(c,"idle")}
      else{const q=citSteer(c,dx/d,dz/d)||[dx/d,dz/d],s=citGo(c,c.x+q[0]*3,c.z+q[1]*3,dt,Math.min(1.75,c.spd*1.05)),nx=c.x+q[0]*s,nz=c.z+q[1]*s;let stop=blocked(nx,nz)||Math.hypot(nx-st.px,nz-st.pz)<0.75||(citNpc(nx,nz,0.9)&&!citNpc(c.x,c.z,0.9));
        if(!stop)for(const o of CITS)if(o!==c&&Math.hypot(o.x-nx,o.z-nz)<0.65&&(o.x-c.x)*dx+(o.z-c.z)*dz>0){stop=true;break}
        if(stop){c.moved=false;c.v=0;c.stuck+=dt;citAct(c,"idle");if(c.stuck>1.2){c.stuck=0;if(Math.random()<0.5)citTarget(c);else{const a=Math.atan2(dx,dz)+(Math.random()<0.5?1:-1)*1.2;const sx=c.x+Math.sin(a)*1.4,sz=c.z+Math.cos(a)*1.4;if(!blocked(sx,sz)){c.x+=Math.sin(a)*s;c.z+=Math.cos(a)*s}}}}
        else{c.stuck=0;c.x=nx;c.z=nz;citAct(c,"walk",0.25)}}}
    else if(c.state==="watch"){const t=typeof swT!=="undefined"&&swT;if(!t||mode!=="sway"){c.state="stand";c.wait=rnd(2,5);citAct(c,"idle")}
      else{const dx=c.tx-c.x,dz=c.tz-c.z,d=Math.hypot(dx,dz);if(d>0.3&&c.wT>0){c.wT-=dt;const s=citGo(c,c.tx,c.tz,dt,Math.min(1.75,c.spd*1.3)),nx=c.x+dx/d*s,nz=c.z+dz/d*s;if(blocked(nx,nz))c.wT=0;else{c.x=nx;c.z=nz;citAct(c,"walk",0.25)}}
        else{citFace(c,t.x,t.z,dt,5);if(c.cur==="walk")citAct(c,"idle")}}}
    else if(c.state==="stand"){c.wait-=dt;
      if(!c.mate&&c.wait>3)for(const o of CITS)if(o!==c&&o.state==="stand"&&!o.mate&&o.wait>3&&Math.hypot(o.x-c.x,o.z-c.z)<2.6){c.mate=o;o.mate=c;c.state=o.state="chat";c.chatT=0;o.chatT=rnd(2,4);c.wait=o.wait=rnd(8,18);break}
      if(c.wait<=0)citTarget(c)}
    else if(c.state==="chat"){const m=c.mate;if(!m||m.state!=="chat"){c.mate=null;c.state="stand";c.wait=rnd(1,3)}
      else{citFace(c,m.x,m.z,dt,4);c.wait-=dt;c.chatT-=dt;
        if(c.chatT<=0){c.chatT=rnd(5,8);m.chatT=Math.max(m.chatT,rnd(2.5,4));citAct(c,"talk");citAct(m,"idle");
          if(dp<11&&citBubT<=0&&walking){const pool=CITCFG.gossip.filter(l=>l[1]===0||(l[1]>0)===(c.op>0)),l=CITCFG.hot>0?(CITCFG.hot--,CITCFG.gossip[0]):pool[Math.floor(Math.random()*pool.length)];if(l){citSay(c,l[0],l[1]>0?"pro":l[1]<0?"con":"",5);citBubT=rnd(5,9);(st.heard=st.heard||{})[l[0]]=1;if(Object.keys(st.heard).length<=2)updateGoal()}}}
        if(c.wait<=0){m.mate=null;m.state="stand";m.wait=rnd(1,4);citAct(m,"idle");c.mate=null;citTarget(c)}}}
    c.g.position.set(c.x,floorAt(c.x,c.z),c.z);if(c.head)headOff(c,c.head);citLegs(c,dt);if(dp<45)c.mixer.update(dt);
    // a head that follows you when you pass
    if(c.head&&dp<45){let d=0;if(dp<5+(typeof lifeNotice==="function"?lifeNotice()*0.06:0)&&c.state!=="chat"&&c.state!=="down"&&!(typeof lifeSneak==="function"&&dp>1&&lifeSneak(c))){d=Math.atan2(st.px-c.x,st.pz-c.z)-c.g.rotation.y;d=Math.atan2(Math.sin(d),Math.cos(d))}headOn(c,c.head,d,dt)}
    if(c.bub){c.bubT-=dt;if(c.bubT<=0||!(walking||mode==="sway"))c.bub.classList.remove("on");
      if(c.bub.classList.contains("on")){_cv.set(c.x,c.g.position.y+1.62,c.z).project(camera);if(_cv.z>1||dp>16)c.bub.classList.remove("on");else c.bub.style.transform=`translate(${((_cv.x+1)/2*innerWidth).toFixed(0)}px,${((1-_cv.y)/2*innerHeight).toFixed(0)}px) translate(-50%,-100%)`}}}}
// ======================= SWAY =======================
// Ideas as powers, a crowd with opinions, a crisis with a clock.
// Every citizen holds a claim with one weak point. Walk up, pick the idea that fits it: they change their mind, and those
// standing near shift a little too. The wrong idea hardens them. Every attempt costs time; when the clock is empty the
// crisis is decided by the mood you made, and the outcome is stored in PROFILE.flags[era] for later eras to remember.
// Era config:
//  crisis:{title, noun:"jurors", total:501, clock:8, cause:"for Socrates", roles:[...],
//    use:{cardId:{fits:"against …", ask:"your generic line"}},
//    claims:[{t, weak:cardId, you, win}],
//    call:"line when the clock runs out", count:"what is being counted",
//    verdicts:[{min:0.5, flag, title, text}, …] (highest first), history:"what really happened"}
let nearCit=null,SW=null,swT=null,swTold=false;
(function(){const css=document.createElement("style");css.textContent=`
#sway{position:fixed;left:50%;top:calc(env(safe-area-inset-top) + 118px);transform:translateX(-50%);z-index:5;display:flex;align-items:center;gap:10px;background:#120d0bdd;border:1px solid #e9c07066;border-radius:16px;padding:6px 12px;font-size:14px;color:var(--bone);white-space:nowrap}
#sway.hidden,#swayV.hidden,#trialV.hidden{display:none}
#sway b{color:#e9c070;font-size:16px}#sway .pips{display:flex;gap:3px}#sway .pips i{width:9px;height:14px;border-radius:3px;background:#e9a070}#sway .pips i.off{background:#3a2a22}
#sway .bar{width:64px;height:7px;border-radius:4px;background:#5a2d22;overflow:hidden;position:relative}#sway .bar i{position:absolute;left:0;top:0;bottom:0;background:#9fc07a;transition:width .8s}#sway .bar:after{content:"";position:absolute;left:50%;top:0;bottom:0;width:1px;background:#fff8}
.cop{position:fixed;left:0;top:0;z-index:4;width:34px;height:7px;border-radius:4px;background:#000a;border:1px solid #0008;overflow:hidden;pointer-events:none;display:none}
.cop i{display:block;height:100%;transition:width .8s,background .8s}.cop.won{border-color:#f2c14e;box-shadow:0 0 6px #f2c14e}
#swayV{position:fixed;left:10px;right:10px;bottom:calc(env(safe-area-inset-bottom) + 10px);z-index:60;background:#17100cf5;border:1px solid #d0703f77;border-radius:18px;padding:14px 14px 12px;color:var(--bone);font-family:Georgia,serif;box-shadow:0 10px 40px #000a;max-height:56vh;overflow:auto}
#swayV .h small{color:var(--dim);font-family:Georgia,serif;font-size:14px}#swayV .h{display:flex;align-items:center;gap:10px;font-family:Marcellus,serif;font-size:17px;color:var(--clay2)}#swayV .h .cop{position:static;display:block;width:70px;margin-left:auto}
#swayV .claim{background:#f1e6d2;color:#2a1d16;border-radius:12px;padding:10px 12px;margin:10px 0 8px;font-size:17px;line-height:1.35}
#swayV .q{font-size:13px;color:var(--dim);margin:2px 0 6px}
#swayV .cards{display:flex;flex-direction:column;gap:7px}
#swayV .cards button{text-align:left;padding:10px 12px;border-radius:12px;background:#2a1d16;border:1px solid #d0703f66;color:var(--bone);font-size:16px;min-height:48px}
#swayV .cards button small{display:block;color:var(--dim);font-size:12.5px;margin-top:2px}#swayV .cards button:disabled{opacity:.35}
#swayV .out p{margin:8px 0;font-size:16px;line-height:1.35}#swayV .out .you{color:#e9c9a0}#swayV .out .you b,#swayV .out .them b{font-family:Marcellus,serif;font-size:13px;display:block;color:var(--dim)}
#swayV .out .ok{color:#9fc07a}#swayV .out .no{color:#e08a6a}
#swayV .close{margin-top:10px;width:100%;min-height:46px;border-radius:24px;background:var(--clay);color:#1a0f0a;font-size:17px}
#swayV .du{display:flex;align-items:center;gap:8px;margin-top:8px;font-size:14px;color:#e9c070}#swayV .du .pp{margin-left:auto;letter-spacing:1px;font-size:13px}#swayV .du .pp.me{margin-left:6px;color:#e0705a}#swayV .du .pp i{opacity:.22;font-style:normal}
#swayV .cards.stances{flex-direction:row}#swayV .cards.stances button{flex:1;text-align:center;padding:8px 4px;min-height:74px}#swayV .cards.stances button span{display:block;font-size:22px}#swayV .cards.stances button b{font-weight:normal;font-size:14px}
#swayV .cards.ideas button{border-color:#e9c070aa;background:linear-gradient(160deg,#3a2a1a,#2a1d16)}#swayV .cards.ideas button b{font-family:Marcellus,serif;font-weight:normal;color:#f2d28a}
@keyframes swG{0%{transform:scale(1)}30%{transform:scale(1.025)}100%{transform:scale(1)}}@keyframes swB{0%,100%{transform:translateX(0)}20%{transform:translateX(-9px)}40%{transform:translateX(8px)}60%{transform:translateX(-6px)}80%{transform:translateX(4px)}}
#swayV.hitG{animation:swG .35s}#swayV.hitB{animation:swB .4s}
#swFlash{position:fixed;inset:0;z-index:55;pointer-events:none;opacity:0}#swFlash.g{background:radial-gradient(ellipse at 50% 30%,#fff6c888,#fff0 70%)}#swFlash.b{background:radial-gradient(ellipse at 50% 50%,#0000 40%,#a0201888)}@keyframes swF{0%{opacity:1}100%{opacity:0}}#swFlash.on{animation:swF .7s ease-out}
#swWin{position:fixed;left:0;right:0;top:19%;z-index:61;text-align:center;pointer-events:none;opacity:0;font-family:Marcellus,serif;color:#fff3c4;text-shadow:0 2px 12px #000,0 0 26px #e9a030}#swWin b{display:block;font-size:25px;font-weight:normal;padding:0 16px}#swWin span{display:inline-block;margin-top:6px;font-size:19px;color:#b8e08a;background:#0009;border-radius:14px;padding:3px 12px}
@keyframes swW{0%{opacity:0;transform:scale(.6)}18%{opacity:1;transform:scale(1.12)}30%{transform:scale(1)}85%{opacity:1}100%{opacity:0;transform:translateY(-16px)}}#swWin.on{animation:swW 3.2s ease-out forwards}
.cbub.intent{background:#1a120df0;color:#f2d28a;border:1px solid #e9c07088;font-size:22px}.cbub.intent:after{border-top-color:#1a120df0}
#goal.cr{white-space:normal;max-width:90vw;border-radius:14px;line-height:1.2}#goal.cr b{font-weight:normal;color:#f2d28a;font-size:14px}#goal.cr small{display:block;color:var(--dim);font-size:12.5px}
#trialV{position:fixed;inset:0;z-index:210;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:14px;padding:24px;background:radial-gradient(ellipse at 50% 35%,#241812f2,#070504fa);color:var(--bone);font-family:Georgia,serif;text-align:center}
#trialV h2{font-family:Marcellus,serif;color:var(--clay2);font-size:26px;margin:0}#trialV .sub{color:var(--dim);font-size:15px;max-width:330px;line-height:1.4}
#trialV .urns{display:flex;gap:26px;margin:8px 0}#trialV .urn{width:120px}#trialV .urn b{display:block;font-size:44px;font-family:Marcellus,serif}#trialV .urn.a b{color:#9fc07a}#trialV .urn.b b{color:#e08a6a}#trialV .urn span{font-size:13px;color:var(--dim)}
#trialV .v{font-family:Marcellus,serif;font-size:22px;color:#f2c14e;min-height:28px}#trialV .txt{max-width:340px;font-size:16px;line-height:1.45}#trialV .hist{max-width:340px;font-size:13px;color:var(--dim);font-style:italic}
#trialV button{min-height:48px;padding:10px 28px;border-radius:26px;background:var(--clay);color:#1a0f0a;font-size:17px}#trialV button.alt{background:#2a1d16;color:var(--bone);border:1px solid #d0703f66}`;document.head.appendChild(css);
  const mk=(id,html)=>{const e=document.createElement("div");e.id=id;e.className="hidden";e.innerHTML=html;document.body.appendChild(e);return e};
  mk("sway",'<span>⚖</span><span><b id="swN">0</b><span id="swOf"></span></span><span class="bar"><i id="swBar"></i></span><span class="pips" id="swPips"></span>');
  mk("swayV",'<div class="h"><span id="swRole"></span><span class="cop"><i id="swOp"></i></span></div><div class="du"><span id="swMove"></span><span class="pp" id="swConv"></span><span class="pp me" id="swComp"></span></div><div class="claim" id="swClaim"></div><div class="q" id="swQ"></div><div class="cards" id="swCards"></div><div class="out" id="swOut"></div><button class="close" id="swClose">Walk on</button>');
  mk("swFlash","");document.getElementById("swFlash").className="";mk("swWin","");document.getElementById("swWin").className="";
  mk("trialV",'<h2 id="trT"></h2><div class="sub" id="trS"></div><div class="urns"><div class="urn a"><b id="trA">0</b><span id="trAl"></span></div><div class="urn b"><b id="trB">0</b><span id="trBl"></span></div></div><div class="v" id="trV"></div><div class="txt" id="trX"></div><div class="hist" id="trH"></div><div id="trBtns"></div>');
  document.getElementById("sway").onclick=()=>{if(mode==="walk"&&SW&&!SW.verdict)swayTrial(true)};
})();
function swayVotes(){const C=ERA.crisis,m=CITS.reduce((a,c)=>a+c.op,0)/Math.max(1,CITS.length);return Math.round((C.total||501)*Math.max(0.04,Math.min(0.96,0.5+0.3*m)))}
// ?redo=1: live this turning point again (your ideas, coins and school of thought stay; the crowd, the clock and what you did here start over)
let swRedo=/[?&]redo=1/.test(location.search);
function swayInit(){const C=ERA.crisis;if(!C||!CITS.length)return;if(swRedo){swRedo=false;st.deeds={};st.rem={};st.met={};st.fame=null;st.blown=0;st.hood=0;if(PROFILE.flags)delete PROFILE.flags[ERA.key];save();try{history.replaceState(null,"",location.pathname)}catch(e){}setTimeout(()=>flash("↺ The same day, again. Nothing is decided yet."),1500)}
  // a traveller from a timeline where arguments won is listened to a little more readily
  const tl=(()=>{let n=0;const F=PROFILE.flags||{};for(const k in F)if(k!==ERA.key)n+=F[k].good?0.05:-0.02;return n})();if(!st.sway)st.sway={clock:C.clock,ops:{},used:{},verdict:null,seed:(PROFILE.runs=PROFILE.runs||{})[ERA.key]||0};if(st.sway.seed&&st.sway.seed===((PROFILE.runs||{})[ERA.key]||0)){}SW=st.sway;
  CITS.forEach(c=>{if(SW.ops[c.i]==null)SW.ops[c.i]=+((c.i%4===1?rnd(0.3,0.6):rnd(-0.9,-0.3))+tl).toFixed(2);c.op=SW.ops[c.i];c.claim=C.claims[(c.i+(SW.seed||0)*5)%C.claims.length];c.role=C.roles[c.i%C.roles.length];c.name=C.names&&C.names[c.i%C.names.length];c.used=!!SW.used[c.i]});swayHud()}
// the other side is talking to people too: every second conversation they win a few back
function swayFoe(){const F=ERA.crisis.foe;if(!F||SW.verdict||SW.clock<1||SW.clock%2)return;const L=CITS.filter(c=>!(c.used&&c.op>.25)&&c!==swT);if(!L.length)return;const b=swayVotes();L.forEach(c=>{c.op=Math.max(-1,c.op-(F.k||.12));SW.ops[c.i]=c.op});const g=b-swayVotes();SW.lastV=swayVotes();if(DU)DU.before=swayVotes();const line=F.say[(SW.foeN=(SW.foeN||0)+1)%F.say.length];SW.foeMsg="<b>"+F.name+"</b> “"+line+"” <em>−"+g+" "+ERA.crisis.noun+"</em>"}
function swayOn(){return SW&&!SW.verdict&&(st.storyDone||!SW.tut)&&st.cards.some(k=>ERA.crisis.use[k])}
function swayHud(){const C=ERA.crisis,h=$("sway");if(!SW){h.classList.add("hidden");return}const v=swayVotes(),tot=C.total||501;$("swN").textContent=v;{const maj=Math.floor(tot/2)+1;if(SW.lastV!=null&&st.storyDone&&!SW.verdict){if(SW.lastV<maj&&v>=maj&&!SW.maj){SW.maj=1;setTimeout(()=>{flash("⚖ "+maj+". That would be enough, if they still think so at the trial.");Snd.sting("card")},1400)}else if(SW.lastV>=maj&&v<maj&&SW.maj){SW.maj=0;setTimeout(()=>flash("⚖ The majority is gone again."),900)}else if(v<SW.lastV-1&&mode==="walk"){const d=SW.lastV-v;setTimeout(()=>flash("−"+d+" "+C.noun+". People saw that."),500)}}SW.lastV=v}$("swOf").textContent=" of "+tot+" "+C.cause;$("swBar").style.width=(v/tot*100)+"%";
  $("swPips").innerHTML=Array.from({length:C.clock},(_,i)=>`<i class="${i<SW.clock?"":"off"}"></i>`).join("");Snd.tension(SW.verdict?0:SW.clock<=C.clock/2?(1-SW.clock/C.clock)*0.7:0)}
function copStyle(el,op){el.style.width=((op+1)/2*100).toFixed(0)+"%";el.style.background=op>0.2?"#9fc07a":op>-0.3?"#e9c070":"#d0603f"}
// ---------- the duel ----------
// A conversation is a short duel. The citizen makes moves; the move they are about to make shows over their head.
// Tactics (digging in, playing to the crowd, changing the subject, getting personal, wavering) are met with a stance:
// ask, hold the point, give room. The claim itself is met with an idea from your hand. Conviction 3, your composure 3.
const TACT={
 dig:{i:"🛡",n:"Digs in",say:["I’ve said what I’ve said.","It’s true because it’s true.","You won’t move me an inch."],fit:"ask",ok:"…I don’t know what would. That is an odd thing not to know.",why:"When someone digs in, a real question opens more than a push."},
 crowd:{i:"👥",n:"Plays to the crowd",say:["Ask anyone here! They all agree with me.","Everybody knows it. Look around you."],fit:"hold",ok:"…Fine. Leave them out of it.",why:"When someone hides in the crowd, bring it back to the point."},
 dodge:{i:"↩",n:"Changes the subject",say:["And what about the price of bread, eh?","Anyway, that isn’t the real problem.","You people never talk about what matters."],fit:"hold",ok:"You don’t let go, do you. All right.",why:"When someone slips away, hold the point."},
 personal:{i:"😠",n:"Gets personal",say:["And who are you to ask? A stranger!","You talk like one of them.","Easy for you to say.","Take that hood off and say it to my face."],fit:"room",ok:"…That was unfair of me. Go on.",why:"When it gets personal, don’t bite. Give it room and it passes."},
 waver:{i:"…",n:"Wavers",say:["I… hm. Let me think.","That’s not— wait.","Give me a moment."],fit:"room",ok:"All right. I see it.",why:"When someone is thinking, let them. Pushing now hardens them."}};
const STANCE={ask:{i:"❓",n:"Ask",d:"a real question",you:"What would it take to change your mind?",bad:"Another question? Answer mine first."},
 hold:{i:"✊",n:"Hold the point",d:"stay on what was said",you:"We’ll get to that. First: what you just said.",bad:"Stop pushing me!"},
 room:{i:"🤲",n:"Give room",d:"wait, let it pass",you:"(You say nothing, and wait.)",bad:"Nothing to say? Thought so."}};
let DU=null,swD=2.6;
function duPick(a){return a[Math.floor(Math.random()*a.length)]}
const SAID=[];function duLine(k){const P=TACT[k].say,f=P.filter(x=>!SAID.includes(x)),l=duPick(f.length?f:P);SAID.push(l);if(SAID.length>9)SAID.shift();return l}
function duTactic(c,not){let pool=c.op<-0.6?["dig","personal","crowd","dodge"]:["dodge","crowd","dig","personal"];if(st.local&&!lifeHooded())pool=pool.filter(k=>k!=="personal");let k;do{k=duPick(pool)}while(k===not);return k}
function swayOpen(c){const C=ERA.crisis;if(!swayOn()||SW.clock<=0)return;
  if(c.op>0.25&&!c.used){c.used=true;SW.used[c.i]=1;save();citSay(c,C.ally||"I’m already on your side. Go and talk to the others.","pro",4);citAct(c,"talk");return}
  mode="sway";swT=c;swD=2.6;if(innerWidth<innerHeight)camera.setViewOffset(innerWidth,innerHeight,0,innerHeight*0.2,innerWidth,innerHeight);$("buildBtn").classList.add("hidden");$("stickBase").classList.add("hidden");$("act").classList.add("hidden");$("hint").style.opacity=0;input.mx=input.mz=0;walkTo=null;
  c.state="greet";c.prev="stand";c.gT=999;if(c.mate){c.mate.mate=null;c.mate.state="stand";c.mate=null}citAct(c,"talk");if(c.bub)c.bub.classList.remove("on");swayGather(c);
  const mem=(st.cit||{})[c.i]||{};DU={c,conv:Math.min(3,(mem.gift?2:3)-(waySchool().k==="fist"?1:0)-(lifeNotice()>50&&lifeStanding()>0.3?1:0)+(lifeHooded()?1:0)),comp:waySchool().k==="stead"?4:3,move:"claim",line:"",log:"",done:0,hit:0,okS:0,before:swayVotes()};{const ev=evFor(c.claim);if(ev&&(st.seenS||{})[ev.id]){DU.ev=ev;DU.conv=Math.max(2,DU.conv-1)}else if(ev)DU.need=ev}DU.line=c.claim.t;
  $("swRole").innerHTML=c.name?"<b>"+c.name+"</b> <small>· "+c.role.replace(/^An? /,"").toLowerCase()+(TEMPER[(c.i+(SW.seed||0))%5]?" · "+TEMPER[(c.i+(SW.seed||0))%5].h:"")+"</small>":c.role;$("swClose").textContent="Walk away";$("swClose").classList.remove("big2");$("swayV").classList.remove("hidden");Snd.click();save();swayHud();duRender()}
// people are not all alike: the same move can need a different answer, depending on who makes it
const TEMPER=[null,{n:"proud",h:"proud: hates to be pushed",fit:{dig:"room",crowd:"ask"},why:"A proud person digs in deeper when pushed. Give them room, or let them explain."},null,{n:"anxious",h:"anxious: needs to be heard",fit:{personal:"ask",dodge:"ask"},why:"This is fear talking. Ask what they are afraid of."},{n:"weary",h:"weary: short of patience",fit:{dodge:"room",waver:"hold"},why:"They are tired. Don’t chase them, and when they hesitate, help them to the point."}];
function duPaid(){if(DU&&!DU.paid){DU.paid=1;if(st.storyDone){SW.clock--;swayFoe()}else SW.tut=1;save();swayHud()}}
function duRender(){uiShown();copStyle($("swOp"),DU.c.op);const C=ERA.crisis,D=DU,c=D.c,claim=D.move==="claim",T=TACT[D.move];
  $("swConv").innerHTML="🛡".repeat(Math.max(0,D.conv))+'<i>'+"🛡".repeat(3-Math.max(0,D.conv))+'</i>';$("swComp").innerHTML="♥".repeat(Math.max(0,D.comp))+'<i>'+"♥".repeat(Math.max(0,3-Math.max(0,D.comp)))+'</i>';
  $("swMove").innerHTML=claim?"⚔ Makes the claim":T.i+" "+T.n;$("swClaim").textContent="“"+D.line+"”";$("swOut").innerHTML=D.done?D.log:"";
  citSay(c,claim?"⚔":T.i,"emo intent",999);
  if(D.done){$("swCards").innerHTML="";$("swQ").textContent="";return}
  const hand=st.cards.filter(k=>C.use[k]);
  if(claim){$("swQ").innerHTML="Their claim. Which idea answers it?"+(D.ev?"<br><b class=\"ev\">✦ You have seen it yourself: "+D.ev.ev+"</b>":D.need?"<br><small>You would argue this better if you had seen "+D.need.the+".</small>":"");$("swCards").className="cards ideas";$("swCards").innerHTML=hand.map(k=>`<button data-k="${k}" ><b>${CARDS[k].title}</b><small>${C.use[k].fits}${(st.own||{})[k]?"":" · untried"}</small></button>`).join("")}
  else{$("swQ").innerHTML="<b>"+T.n+".</b> That is a move, not an argument. How do you meet it?";$("swCards").className="cards stances";$("swCards").innerHTML=Object.keys(STANCE).map(k=>`<button data-s="${k}"><span>${STANCE[k].i}</span><b>${STANCE[k].n}</b><small>${STANCE[k].d}</small></button>`).join("")}
  $("swCards").querySelectorAll("button").forEach(b=>b.onclick=()=>duPlay(b.dataset.k,b.dataset.s))}
// the idea is only the direction: now say it. One line really answers the claim; the others are the replies people reach for first
function duSay(){const D=DU,cl=D.c.claim,k=D.say,L=[cl.you].concat(cl.alt.filter(x=>!(D.bad||{})[x])).sort(()=>Math.random()-.5);$("swQ").innerHTML="✦ "+CARDS[k].title+". <b>What do you say?</b>"+(D.ev?"<br><b class=\"ev\">You have seen it yourself: "+D.ev.ev+"</b>":"");$("swCards").className="cards";
  $("swCards").innerHTML=L.map((t,i)=>`<button data-i="${i}">“${t}”</button>`).join("");$("swCards").querySelectorAll("button").forEach(b=>b.onclick=()=>{const t=L[+b.dataset.i];if(t===cl.you){duPlay(k);return}(D.bad=D.bad||{})[t]=1;D.comp--;D.say=null;duFx(false);Snd.thud();citAct(D.c,"angry");swayCrowd(D.c,false);D.log=`<p class="you"><b>You</b>${t}</p><p class="them"><b>${D.c.name||D.c.role}</b>${duPick(["That is not what I said.","And how does that answer me?","You are only saying the opposite."])}</p><p class="no">Right idea, wrong words. Does your line touch the exact thing this claim leans on?</p>`;$("swOut").innerHTML=D.log;$("swQ").textContent="";if(D.comp<=0)return duEnd(false);duGo(D)})}
// what you say depends on what they just did, and so does the answer
const YOUS={ask:{dig:"What would it take to change your mind?",crowd:"Which of them have you asked?",dodge:"What is it you would rather not talk about?",personal:"What are you afraid will happen?",waver:"What just crossed your mind?"},hold:{crowd:"I’m not asking them. I’m asking you.",dodge:"We’ll come to that. First: what you just said.",waver:"You were about to say something true. Go on."},room:{dig:"(You nod, and wait.)",personal:"(You let it pass, and wait.)",dodge:"(You let the silence do the work.)",waver:"(You say nothing, and wait.)"}};
const OKS={dig:{ask:"…I don’t know what would. That is an odd thing not to know.",room:"…You’re not going to push? Hm. Then I’ll say it myself: I may have spoken too fast."},crowd:{hold:"…Fine. Leave them out of it.",ask:"Which of them? Well… none, now that you ask."},dodge:{hold:"You don’t let go, do you. All right.",ask:"…My son. He listens to that old man more than to me.",room:"…All right, all right. That wasn’t an answer. I know."},personal:{room:"…That was unfair of me. Go on.",ask:"…That it all comes back. The war. The informers. That is what I’m afraid of."},waver:{room:"All right. I see it.",hold:"…Yes. That it doesn’t quite follow. There, I’ve said it."}};
function duGo(D){$("swCards").innerHTML="";$("swOut").insertAdjacentHTML("beforeend",'<button class="go">Go on ▸</button>');uiShown();$("swOut").querySelector(".go").onclick=()=>{if(DU===D&&!D.done)duRender()}}
function duFx(good){const v=$("swayV");v.classList.remove("hitG","hitB");void v.offsetWidth;v.classList.add(good?"hitG":"hitB");const f=$("swFlash");f.className=good?"g":"b";void f.offsetWidth;f.classList.add("on")}
function duPlay(k,sk){const C=ERA.crisis,D=DU;if(!D||D.done)return;const c=D.c,cl=c.claim;let good;
  if(D.move==="claim"){good=k===cl.weak||k===cl.also;duPaid();if(good&&cl.alt&&!D.say){D.say=k;Snd.click();duSay();return}D.say=null;
    if(good){wayAdd("quest",2);questOwn(k);D.hit=1;D.conv-=D.okS?2:1;D.log=`<p class="you"><b>You · ${CARDS[k].title}</b>${cl.you}</p>`;citSay(c,"💡","emo",2)}
    else{if(waySchool().k==="quest"&&!D.free){D.free=1}else D.comp--;(D.tried=D.tried||{})[k]=1;D.log=`<p class="you"><b>You · ${CARDS[k].title}</b>${C.use[k].ask}</p><p class="them"><b>${c.name||c.role}</b>${cl.miss||C.miss||"That doesn’t answer what I said."}</p><p class="no">That idea works ${C.use[k].fits}. Listen again: what is this claim leaning on?</p>`}
    if(good&&D.conv>0){D.move=Math.random()<.4?"waver":duTactic(c);D.line=duLine(D.move)}else if(!good){D.back=1;D.move=duTactic(c);D.line=duLine(D.move)}}
  else{const T=TACT[D.move],S=STANCE[sk],TM=TEMPER[(c.i+(SW.seed||0))%5];good=((TM&&TM.fit[D.move])||T.fit)===sk;duPaid();
    if(good){wayAdd(sk==="ask"?"quest":"stead",1);D.okS=1;if(D.hit||D.conv>1)D.conv--;D.log=`<p class="you"><b>You · ${S.n}</b>${(YOUS[sk]||{})[D.move]||S.you}</p><p class="them"><b>${c.name||c.role}</b>${(OKS[D.move]||{})[sk]||T.ok}</p>`}
    else{D.okS=0;D.comp--;D.conv=Math.min(3,D.conv+1);D.log=`<p class="you"><b>You · ${S.n}</b>${(YOUS[sk]||{})[D.move]||S.you}</p><p class="them"><b>${c.name||c.role}</b>${S.bad}</p><p class="no">${TM&&TM.fit[D.move]?TM.why:T.why}</p>`}
    if(D.conv>0){if(D.hit){D.move=duTactic(c,D.move);D.line=duLine(D.move)}else{D.move="claim";D.line=cl.t}}}
  duFx(good);swayCrowd(c,good);if(good){Snd.chime(1);citAct(c,"talk")}else{Snd.thud();citAct(c,"angry");citSay(c,"😠","emo",1.5)}
  if(D.conv<=0)return duEnd(true);if(D.comp<=0)return duEnd(false);
  $("swOut").innerHTML=D.log;$("swQ").textContent="";duGo(D);
  $("swConv").innerHTML="🛡".repeat(Math.max(0,D.conv))+'<i>'+"🛡".repeat(3-Math.max(0,D.conv))+'</i>';$("swComp").innerHTML="♥".repeat(Math.max(0,D.comp))+'<i>'+"♥".repeat(Math.max(0,3-Math.max(0,D.comp)))+'</i>'}
function duEnd(won){const C=ERA.crisis,D=DU,c=D.c,cl=c.claim;D.done=1;c.used=true;SW.used[c.i]=1;
  if(won){c.op=Math.min(0.85,Math.max(c.op+0.7,.34));let n=0;CITS.forEach(x=>{if(x!==c&&!x.used&&Math.hypot(x.x-c.x,x.z-c.z)<7+(lifeStanding()>0.2?lifeNotice()*0.06:0)){x.op=Math.min(0.6,x.op+(D.ev?.2:.09));SW.ops[x.i]=x.op;n++}});SW.ops[c.i]=c.op;const gain=swayVotes()-D.before;
    D.line=cl.win;D.log+=`<p class="ok">✦ +${gain} ${C.noun} ${C.cause}${n?" · "+n+" nearby overheard":""}</p>`;swD=1.9;lifeFame(7,true,1);citAct(c,"cheer");citSay(c,"💡","emo",4);Snd.sting("card");try{Snd.crowd(1)}catch(e){}
    const w=$("swWin");w.innerHTML=`<b>${c.name||c.role} changes ${/w$/.test(c.model||"")?"her":"their"} mind</b><span>+${gain} ${C.noun}</span>`;w.className="";void w.offsetWidth;w.className="on";CITS.forEach((x,j)=>{if(x.state==="watch"&&x.op>-0.5)setTimeout(()=>{citAct(x,"cheer");citSay(x,"👏","emo",2.5)},200+j*150)});$("swClose").textContent="Walk on";$("swClose").classList.add("big2")}
  else{c.op=Math.max(-1,c.op-0.4);SW.ops[c.i]=c.op;D.line=duPick(["We’re done here.","Enough. I know what I know.","Go and bother someone else."]);D.log+=`<p class="no">You lost your footing. ${c.name||"They"} walks away surer than before.</p>`;Snd.sting("lose");$("swClose").textContent="Walk away"}
  $("swMove").innerHTML=won?"💡 Changes mind":"🚶 Has had enough";$("swClaim").textContent="“"+D.line+"”";$("swOut").innerHTML=D.log;$("swCards").innerHTML="";$("swQ").textContent="";copStyle($("swOp"),c.op);
  $("swConv").innerHTML='<i>🛡🛡🛡</i>'.slice(0,won?99:0)||"🛡".repeat(D.conv);if(c.bub)c.bubT=won?3:0.1;if(SW.clock<=0)$("swClose").textContent=C.callBtn||"Time is up…";save();swayHud()}
function swayGather(c){let n=0;const base=Math.atan2(st.px-c.x,st.pz-c.z);CITS.filter(x=>x!==c&&x.state!=="watch"&&Math.hypot(x.x-c.x,x.z-c.z)<9).sort((a,b)=>Math.hypot(a.x-c.x,a.z-c.z)-Math.hypot(b.x-c.x,b.z-c.z)).slice(0,3).forEach(x=>{
    const a=base+[1.9,-1.9,2.7][n++],tx=c.x+Math.sin(a)*1.7,tz=c.z+Math.cos(a)*1.7;if(blocked(tx,tz))return;if(x.mate){x.mate.mate=null;x.mate.state="stand";x.mate=null}x.state="watch";x.tx=tx;x.tz=tz;x.wT=6})}
function swayCrowd(c,good){CITS.forEach((x,j)=>{if(x.state!=="watch")return;const agree=good?x.op>-0.5:x.op<0;setTimeout(()=>{if(x.state!=="watch")return;citSay(x,good?(agree?["👏","🤔","💡"][j%3]:"😒"):(agree?"😏":"😬"),"emo",2.4);citAct(x,good&&agree?"cheer":"talk")},300+j*180)})}
function swayClose(){if(SW&&SW.tut&&!st.storyDone&&!SW.tutSaid){SW.tutSaid=1;setTimeout(()=>flash("One mind at a time. The rest must wait: "+(ERA.goalText(st)||"follow the arrow")+"."),900)}const c=swT;swT=null;DU=null;$("swWin").className="";if(c&&c.bub)c.bubT=0;if(player)player.g.visible=true;camera.clearViewOffset();$("swayV").classList.add("hidden");if(c){c.gT=1.3}mode="walk";$("buildBtn").classList.remove("hidden");$("stickBase").classList.remove("hidden");updateGoal();if(SW&&SW.clock<=0&&!SW.verdict)setTimeout(()=>swayTrial(false),500);else if(SW&&SW.foeMsg){const m=SW.foeMsg;SW.foeMsg=null;setTimeout(()=>{const v=$("voice");v.innerHTML=m;v.style.top="30%";v.classList.add("on");Snd.thud();clearTimeout(voiceT);voiceT=setTimeout(()=>v.classList.remove("on"),6500);swayHud()},900)}}
document.getElementById("swClose").onclick=swayClose;
function swayTrial(ask){const C=ERA.crisis;if(!SW||SW.verdict||mode!=="walk")return;
  if(!st.storyDone){flash(C.wait||"Time is up out here, but the story is not done. Follow the arrow first.");return}
  if(ask){$("court").classList.remove("hidden");mode="court";$("court").innerHTML='<div class="sheet card"><h2>'+C.title+'</h2><p class="q">'+(C.early||"Call it now?")+' You still have '+SW.clock+' '+(SW.clock===1?"conversation":"conversations")+' left.</p><button class="big" id="coY">'+(C.callBtn||"Call it now")+'</button><button class="ghost" id="coN">Not yet</button></div>';$("coY").onclick=courtOpen;$("coN").onclick=()=>{$("court").classList.add("hidden");mode="walk"};return}
  courtOpen()}
let swZero=0,swGoal=null;
function swayTick(){if(!ERA.crisis||!CITS.length)return;if(st.sway!==SW||!SW){SW=null;swayInit();if(!SW)return}
  const on=swayOn(),walking=mode==="walk";$("sway").classList.toggle("hidden",!(on&&walking));document.body.classList.toggle("swayOn",!!on);
  if(on&&!swTold&&walking&&!SW.told){swTold=true;SW.told=1;swayHud();setTimeout(()=>flash(ERA.crisis.intro||"New: change minds. Walk up to someone and use an idea."),1200)}
  if(walking&&st.storyDone&&SW.clock<=0&&!SW.verdict&&!st.ended){swZero=(swZero||0)+1;if(swZero>40){swZero=0;swayTrial(false);return}}else swZero=0;
  if(SW&&swGoal!==SW){swGoal=SW;setTimeout(updateGoal,60)}
  nearCit=null;let best=2.3;
  for(const c of CITS){const dp=Math.hypot(c.x-st.px,c.z-st.pz);if(walking&&dp<best){best=dp;nearCit=c}
    const show=on&&walking&&dp<11;if(show||c.cop){if(!c.cop){c.cop=document.createElement("div");c.cop.className="cop";c.cop.innerHTML="<i></i>";document.body.appendChild(c.cop)}
      if(show){_cv.set(c.x,c.g.position.y+1.5,c.z).project(camera);if(_cv.z<1){c.cop.style.display="block";c.cop.style.transform=`translate(${((_cv.x+1)/2*innerWidth-17).toFixed(0)}px,${((1-_cv.y)/2*innerHeight).toFixed(0)}px)`;if(c.copV!==c.op){c.copV=c.op;copStyle(c.cop.firstChild,c.op);c.cop.classList.toggle("won",c.used&&c.op>0.25)}}else c.cop.style.display="none"}else c.cop.style.display="none"}}}
// ?class=1: the classroom version. Only talking and arguing: no hitting, stealing, bribing, dice or wine. ?class=0 turns it off again
const CLASSROOM=(()=>{try{const m=/[?&]class=([01])/.exec(location.search);if(m){PROFILE.class=+m[1];save()}}catch(e){}return !!PROFILE.class})();
// ======================= LIFE =======================
// Everything you can do to a person besides argue: chat, buy, sit down for a drink, give, slip them coins, push, steal,
// hit, apologise. Each deed changes what that person thinks of you, what those who saw it think, and so the crisis.
// The person remembers it (st.cit), the era counts it (st.deeds), your profile carries it on (PROFILE.deeds),
// and the idea of the era speaks up as an inner voice. Era config: life:{coin, goods:[[name,price,kind]], voice:{…}, voiceName, local}
(function(){const css=document.createElement("style");css.textContent=`
#purse{position:fixed;left:12px;top:calc(env(safe-area-inset-top) + 132px);z-index:5;background:#120d0bcc;border:1px solid #e9c07044;border-radius:14px;padding:4px 10px;font-size:13.5px;color:var(--bone);pointer-events:none}
#purse.hidden,#verbV.hidden{display:none}
#verbV{position:fixed;left:10px;right:10px;bottom:calc(env(safe-area-inset-bottom) + 10px);z-index:60;background:#17100cf5;border:1px solid #d0703f77;border-radius:18px;padding:12px;color:var(--bone);font-family:Georgia,serif;box-shadow:0 10px 40px #000a}
#verbV .h{display:flex;align-items:center;gap:10px;font-family:Marcellus,serif;font-size:17px;color:var(--clay2);margin-bottom:4px}#verbV .h small{color:var(--dim);font-family:Georgia,serif;font-size:14px}#verbV .h .cop{position:static;display:block;width:70px;margin-left:auto}
#verbV .say{font-size:15px;color:#e9d9c0;min-height:20px;margin:4px 0 8px;font-style:italic}
#verbV .g{display:grid;grid-template-columns:1fr 1fr;gap:7px}
#verbV .g button{min-height:48px;padding:7px 9px;border-radius:12px;background:#2a1d16;border:1px solid #d0703f55;color:var(--bone);font-size:15px;text-align:left;line-height:1.15}
#verbV .g button.main{grid-column:1/3;background:var(--clay);color:#1a0f0a;font-size:17px;text-align:center}#verbV .g button.dark{border-color:#a0403055;color:#e8b0a0}#verbV .g button small{display:block;font-size:11.5px;opacity:.7}
#verbV .x{margin-top:8px;width:100%;min-height:42px;border-radius:22px;background:#0000;border:1px solid #fff2;color:var(--dim);font-size:15px}
#voice{position:fixed;left:8%;right:8%;top:30%;z-index:62;text-align:center;pointer-events:none;opacity:0;transition:opacity .6s;font:italic 18px/1.4 Georgia,serif;color:#f4ead8;text-shadow:0 2px 10px #000,0 0 22px #000}#voice b{display:block;font:normal 12px Marcellus,serif;letter-spacing:2px;text-transform:uppercase;color:#e9c070;margin-bottom:5px}#voice.on{opacity:1}
#sitV{position:fixed;inset:0;z-index:58;background:#000;opacity:0;pointer-events:none;transition:opacity .8s}#sitV.on{opacity:.82}`;document.head.appendChild(css);
  const mk=(id,html,cls)=>{const e=document.createElement("div");e.id=id;e.className=cls||"";e.innerHTML=html;document.body.appendChild(e)};
  mk("purse","","hidden");mk("verbV",'<div class="h"><span id="vbWho"></span><span class="cop"><i id="vbOp"></i></span></div><div class="say" id="vbSay"></div><div class="g" id="vbG"></div><button class="x" id="vbX">Walk on</button>',"hidden");mk("voice","");mk("sitV","")})();
let voiceT=null;
function lifeMem(c){st.cit=st.cit||{};return st.cit[c.i]=st.cit[c.i]||{}}
function lifePurse(){const L=ERA.life;if(!L)return;if(st.coins==null){st.coins=8;st.items=[]}const p=$("purse");p.classList.toggle("hidden",mode!=="walk");$("goal").style.visibility=mode==="sway"?"hidden":"";const w=waySchool();p.innerHTML="🪙 "+st.coins+(st.items.length?"  🎒 "+st.items.length:"")+(st.local?"  👕":"");{const ex=(w.k?"<br><b>"+WAYS[w.k].i+" "+WAYS[w.k].n.replace("The ","")+" "+w.lv+"</b>":"")+(st.fame>=5?"<br><span style='color:"+(lifeStanding()<-0.2?"#e08a6a":lifeStanding()>0.2?"#b8e08a":"#e9d9c0")+"'>"+(lifeHooded()?"🧥 unknown":"★ "+(st.fame>=75?"famous":st.fame>=50?"well known":st.fame>=25?"known":"noticed")+(lifeStanding()<-0.2?" · feared":lifeStanding()>0.2?" · liked":""))+"</span>":"");let q=$("menuWay");if(!q&&$("menuL")){q=document.createElement("div");q.id="menuWay";$("menuL").appendChild(q)}if(q)q.innerHTML=(ex||"").replace(/^<br>/,"")}const hb=$("hoodBtn");hb.classList.toggle("hidden",!(st.cloak&&mode==="walk"));hb.textContent=st.hood&&!st.blown?"🧥 Hood down":"🧥 Hood up"}
function lifeVoice(kind){const L=ERA.life;if(!L||!L.voice[kind])return;const v=$("voice");v.innerHTML="<b>"+L.voiceName+"</b>"+L.voice[kind];v.style.top=mode==="sway"?"7%":"30%";v.classList.add("on");clearTimeout(voiceT);voiceT=setTimeout(()=>v.classList.remove("on"),5200)}
// what you did becomes what people say: the next few gossip bubbles are about you
const TALK={hit:["Did you see? The stranger struck {n}.","{n} was beaten in broad daylight. By the newcomer.","Keep away from the stranger. Quick with the fists."],steal:["Purses are going missing since that stranger came.","Count your coins when the newcomer is near."],bribe:["I saw coins change hands. {n} can be bought, it seems.","The stranger is paying for voices."],give:["The stranger gave {n} a gift. For nothing.","Generous, that newcomer."],sorry:["The stranger went back and begged {n}’s pardon. Imagine.","It takes something to say sorry in front of everyone."],push:["Shoving people about, that one."],play:["{n} lost at the table to the stranger.","The newcomer plays. Sit down with them if you dare."]};
function lifeTalk(k,c){const t=TALK[k];if(!t||!CITCFG)return;const line=t[Math.floor(Math.random()*t.length)].replace("{n}",(c&&c.name)||"someone");CITCFG.gossip.unshift([line,k==="give"||k==="sorry"?1:k==="play"?0:-1]);CITCFG.hot=2;st.talk=(st.talk||[]).concat([line]).slice(-4)}
function lifeDeed(k,c){try{lifeTalk(k,c)}catch(e){}st.deeds=st.deeds||{};st.deeds[k]=(st.deeds[k]||0)+1;PROFILE.deeds=PROFILE.deeds||{};PROFILE.deeds[k]=(PROFILE.deeds[k]||0)+1}
function lifeOp(c,d,cap){c.op=Math.max(-1,Math.min(cap==null?0.85:Math.max(cap,c.op),c.op+d));if(SW)SW.ops[c.i]=c.op}
function lifeSeen(c,d,r,emo){let n=0;CITS.forEach((x,j)=>{if(x===c||Math.hypot(x.x-c.x,x.z-c.z)>r)return;n++;lifeOp(x,d);if(emo)setTimeout(()=>{citSay(x,emo,"emo",2.6);citFace(x,c.x,c.z,1,9);if(emo==="😱"&&x.state!=="down")citKnock(x,Math.atan2(x.x-c.x,x.z-c.z),1.6,false)},150+j*90)});return n}
function lifeGoods(c){if(c.sell)return c.sell.g;const g=ERA.life.goods;return g[c.i%g.length]}
function verbOpen(c){if(!ERA.life)return swayOpen(c);lifePurse();mode="sway";swT=c;swD=2.9;if(innerWidth<innerHeight)camera.setViewOffset(innerWidth,innerHeight,0,innerHeight*0.2,innerWidth,innerHeight);
  $("buildBtn").classList.add("hidden");$("stickBase").classList.add("hidden");$("act").classList.add("hidden");$("hint").style.opacity=0;input.mx=input.mz=0;walkTo=null;
  c.state="greet";c.prev="stand";c.gT=999;if(c.mate){c.mate.mate=null;c.mate.state="stand";c.mate=null}if(c.bub)c.bub.classList.remove("on");
  $("vbWho").innerHTML=(c.name?"<b>"+c.name+"</b> <small>· "+c.role.replace(/^An? /,"").toLowerCase()+"</small>":c.role||"");{const m=lifeMem(c),pool=CITCFG.gossip.filter(x=>x[1]===0||(x[1]>0)===(c.op>0)),g=(pool.filter(x=>!(st.said||{})[x[0]])[0]||pool[Math.floor(Math.random()*pool.length)]),hi=m.hit?"You again. Keep your hands where I can see them.":(c.used&&c.op>0.25)?"I keep thinking about what you said.":g?g[0]:"Yes?";verbSay(c,hi);if(g&&hi===g[0]){(st.said=st.said||{})[g[0]]=1;(st.heard=st.heard||{})[g[0]]=1;updateGoal()}}c.dark=0;verbDraw(c);$("verbV").classList.remove("hidden");Snd.click()}
function verbDraw(c,keep){uiShown();const L=ERA.life,m=lifeMem(c),g=lifeGoods(c),B=[],can=typeof swayOn==="function"&&swayOn()&&!c.used&&SW.clock>0;copStyle($("vbOp"),c.op);lifePurse();
  const want=lifeWant(c);if(want&&!m.fav&&!m.hit){const have=st.items.indexOf(want);B.push(["fav",have>=0?"🤝 “You found "+want+"!”":"🙋 “Could you find me "+want+"?”",have>=0?"hand it over":"a favour"])}
  if(m.hit&&!m.sorry){B.push(["sorry","🙏 Apologise","","main"])}
  else{if(can)B.push(["argue","⚔ Argue with "+(c.name||"them"),"","main"]);
    B.push(["chat","💬 Chat","what’s the talk?"]);if(L.game&&c.i%2===0)B.push(["game","🎲 Play "+L.game,"stake 2 "+L.coin]);
    if(g[2]==="d")B.push(["sit","☕ Sit down together",g[0]+" · "+lifePrice(g[1])+" "+L.coin]);else if(!(g[2]==="w"&&st.local)&&!(g[2]==="c"&&st.cloak))B.push(["buy","🛒 Buy "+g[0],lifePrice(g[1])+" "+(lifePrice(g[1])===1?L.coin.replace(/s$/,""):L.coin)+(g[2]==="w"?" · wear it":g[2]==="c"?" · hides your face":"")]);
    if(st.items.length)B.push(["give","🎁 Give "+st.items[st.items.length-1],"a gift"]);
    if(st.coins>=3)B.push(["bribe","🪙 Slip them 3 "+L.coin,"…for their voice","dark"]);
    if(m.wrong&&!m.sorry)B.push(["sorry","🙏 Apologise",""]);
    B.push(["push","✋ Push","","dark"]);B.push(["steal","🫳 Pick their purse","","dark"]);B.push(["hit","👊 Hit","","dark"])}
  if(CLASSROOM)for(let i=B.length-1;i>=0;i--)if(B[i][3]==="dark"||B[i][0]==="game"||B[i][0]==="sit")B.splice(i,1);
  
  $("vbG").innerHTML=B.map(b=>`<button data-v="${b[0]}" class="${b[3]||""}">${b[1]}${b[2]?"<small>"+b[2]+"</small>":""}</button>`).join("");
  $("vbG").querySelectorAll("button").forEach(b=>b.onclick=()=>verbDo(c,b.dataset.v))}
// every third person is short of something that somebody else here sells
function lifeWant(c){if(c.i%3!==1)return null;const g=ERA.life.goods.filter(x=>x[2]===""),own=lifeGoods(c)[0];const w=g[(c.i*7+3)%g.length][0];return w===own?g[(c.i*7+4)%g.length][0]:w}
function verbClose(){const c=swT;$("verbV").classList.add("hidden");if(DU)return;swT=null;camera.clearViewOffset();if(player)player.g.visible=true;if(c&&c.state==="greet")c.gT=1;mode="walk";$("buildBtn").classList.remove("hidden");$("stickBase").classList.remove("hidden");save();if(SW)swayHud();updateGoal()}
function verbSay(c,t,cls){$("vbSay").textContent=(c.name||"They")+": “"+t+"”";citAct(c,cls==="con"?"angry":"talk")}
function lifeWear(){GARB&&(GARB.for=null)}
function verbDo(c,v){const L=ERA.life,m=lifeMem(c),g=lifeGoods(c),pick=a=>a[Math.floor(Math.random()*a.length)];let close=false;
  if(v==="dark"){c.dark=1;verbDraw(c);return}
  if(v==="game"){gameOpen(c);return}
  if(v==="fav"){const want=lifeWant(c),k=st.items.indexOf(want);if(k<0){verbSay(c,"If you come across "+want+", think of me. I’d be in your debt.");m.asked=1;save();return}
    st.items.splice(k,1);m.fav=1;m.gift=1;lifeOp(c,0.45,0.5);lifeDeed("give",c);wayAdd("bene",3);lifeFame(5,true,1);st.coins+=2;verbSay(c,"You remembered! Here, take this for your trouble. And if anyone asks, I’ll speak for you.");citSay(c,"💛","emo",3);Snd.sting("card");lifeVoice("give");save();if(SW)swayHud();verbDraw(c);return}
  if(v==="argue"){$("verbV").classList.add("hidden");mode="walk";swayOpen(c);return}
  if(v==="chat"){const pool=CITCFG.gossip.filter(l=>l[1]===0||(l[1]>0)===(c.op>0)),l=pick(pool);verbSay(c,l?l[0]:"Nothing new.");if(l)(st.heard=st.heard||{})[l[0]]=1;if(!m.chat){m.chat=1;lifeOp(c,0.05)}}
  else if(v==="buy"||v==="sit"){{const pr=lifePrice(g[1]);if(st.coins<pr){verbSay(c,pr>g[1]?"For you? "+pr+". And I’ll see the coins first.":"You can’t pay for that, friend.");return}st.coins-=pr}if(!m.cust){m.cust=1;lifeOp(c,0.05)}Snd.chime(0);
    if(v==="sit"){wayAdd("bene",1);const s=$("sitV");s.classList.add("on");setTimeout(()=>s.classList.remove("on"),2600);const l=pick(CITCFG.gossip);(st.heard=st.heard||{})[l[0]]=1;m.gift=1;lifeOp(c,0.12,0.2);
      $("vbSay").textContent="You sit down with "+(c.name||"them")+" over "+g[0]+". No hurry. After a while: “"+l[0]+"”";flash("☕ "+(c.name||"They")+" will hear you out next time")}
    else if(g[2]==="c"){st.cloak=1;st.hood=0;lifeWear();verbSay(c,"Pull the hood up and your own mother would walk past you.");flash("🧥 A hooded cloak: tap “Hood up” to go unrecognised")}
    else if(g[2]==="w"){st.local=1;lifeWear();verbSay(c,"It suits you. Now you look like you belong here.");flash("👕 Dressed like a local: nobody calls you a stranger")}
    else{st.items.push(g[0]);verbSay(c,pick(["A pleasure.","Good choice.","Come again."]))}}
  else if(v==="give"){plAct("give",Math.atan2(c.x-st.px,c.z-st.pz));const it=st.items.pop();m.gift=1;lifeOp(c,waySchool().k==="bene"?0.3:0.15,0.3);lifeDeed("give",c);wayAdd("bene",2);lifeFame(3,true,1);verbSay(c,"For me? "+it[0].toUpperCase()+it.slice(1)+"… thank you.");citSay(c,"💛","emo",3);Snd.chime(1);lifeVoice("give")}
  else if(v==="bribe"){plAct("reach",Math.atan2(c.x-st.px,c.z-st.pz));st.coins-=3;lifeDeed("bribe",c);wayAdd("merch",2);m.bribed=1;lifeOp(c,0.95,0.7);const n=lifeSeen(c,-0.04,7,"🤨");lifeFame(5,false,n);verbSay(c,"…I didn’t see you, and you didn’t see me.");lifeVoice("bribe");if(n)flash(n+" saw the coins change hands")}
  else if(v==="sorry"){wayAdd("bene",2);m.sorry=1;m.hit=0;m.hits=0;m.wrong=0;lifeOp(c,0.3,0);lifeDeed("sorry",c);lifeFame(3,true,1);verbSay(c,"…All right. It took something to say that.");lifeVoice("sorry");Snd.chime(0)}
  else if(v==="push"){wayAdd("fist",1);m.wrong=1;lifeDeed("push",c);lifeOp(c,-0.25);lifeSeen(c,-0.05,6,"😯");const a=Math.atan2(c.x-st.px,c.z-st.pz);setTimeout(()=>{plAct("push",a);setTimeout(()=>citKnock(c,a,4.2,false),160)},380);citSay(c,"Hey!","con",2.5);citAct(c,"angry");Snd.thud();lifeVoice("push");close=true}
  else if(v==="steal"){if(m.robbed){$("vbSay").textContent="Their purse is already light.";return}let d=Math.atan2(st.px-c.x,st.pz-c.z)-c.g.rotation.y;d=Math.abs(Math.atan2(Math.sin(d),Math.cos(d)));const seen=CITS.some(x=>x!==c&&Math.hypot(x.x-c.x,x.z-c.z)<5);
    lifeDeed("steal",null);wayAdd("shadow",1);if(Math.random()<(seen?0.6:0.3)){m.wrong=1;lifeOp(c,-0.6);lifeSeen(c,-0.2,8,"😠");citSay(c,"Thief! My purse!","con",3);citAct(c,"angry");Snd.thud();flash("Caught.");lifeFame(8,false,1)}
    else{m.robbed=1;st.coins+=3;flash("+3 "+L.coin+". Nobody saw.")}lifeVoice("steal");close=true}
  else if(v==="hit"){verbClose();lifeHit(c);return}
  save();if(SW)swayHud();if(close)setTimeout(verbClose,350);else verbDraw(c)}
document.getElementById("vbX").onclick=verbClose;
function lifeTick(){if(!ERA.life||!CITS.length)return;{const now=performance.now(),dt=Math.min(0.05,(now-(lifeTick.l||now))/1000);lifeTick.l=now;plActTick(dt);citBodyTick(dt)}{const d=Math.hypot(st.px-lpx,st.pz-lpz);plMove+=((d>0.0005?plSp:0)-plMove)*0.2;lpx=st.px;lpz=st.pz}bumpT-=0.016;
  sneakCit=null;if(mode==="walk")for(const c of CITS){const dp=Math.hypot(c.x-st.px,c.z-st.pz);
    // walk into someone and they give way; run into them and it is a shove
    if(dp<0.62&&dp>0.01&&plMove>0.5){const nx=st.px+(c.x-st.px)/dp*0.64,nz=st.pz+(c.z-st.pz)/dp*0.64;if(!blocked(nx,nz)){c.x=nx;c.z=nz}
      if(bumpT<=0&&c.state!=="greet"){bumpT=1.6;if(plMove>3.5){citKnock(c,Math.atan2(c.x-st.px,c.z-st.pz),3.4,false);plAct("push",Math.atan2(c.x-st.px,c.z-st.pz));const m=lifeMem(c);m.wrong=1;lifeDeed("push",c);wayAdd("fist",1);lifeOp(c,-0.15);lifeSeen(c,-0.04,6,"😯");citSay(c,["Hey! Watch it!","Oof!","Are you blind?"][c.i%3],"con",2.2);citAct(c,"angry");Snd.thud();c.state="greet";c.prev="stand";c.gT=1.6;if(!st.toldBump){st.toldBump=1;lifeVoice("push")}save();if(SW)swayHud()}else citSay(c,["Careful.","Mind yourself.","Easy, friend."][c.i%3],"",1.6)}}
    if(dp<1.7&&c.state!=="greet"&&lifeSneak(c)&&!lifeMem(c).robbed&&(!sneakCit||dp<sneakCit._d)){c._d=dp;sneakCit=c}}
  {const b=$("pickB");b.classList.toggle("hidden",!sneakCit);if(sneakCit)b.textContent="🫳 Pick "+(sneakCit.name||"their")+(sneakCit.name?"’s":"")+" pocket"}if(st.coins==null)lifePurse();const p=$("purse"),show=mode==="walk";if(p.classList.contains("hidden")===show)lifePurse();lifeGarbTick();if(performance.now()-(lifeTick.t||0)>900){lifeTick.t=performance.now();lifeNotice();lifePurse();const al=$("also");if(al)al.style.visibility=$("goal").classList.contains("cr")?"hidden":""}}
// ---------- touch: bump, double-tap, sneak ----------
let plSp=0,plVx=0,plVz=0,lifeTapT=0,lifeTapC=null,lifeTapTimer=null,sneakCit=null,bumpT=0,lpx=0,lpz=0,plMove=0;
(function(){const b=document.createElement("button");b.id="pickB";b.className="hidden";b.style.cssText="position:fixed;left:50%;bottom:calc(env(safe-area-inset-bottom) + 222px);transform:translateX(-50%);z-index:6;min-height:44px;padding:8px 20px;border-radius:24px;background:#2a1d16;border:1px solid #e9c07088;color:#f2d28a;font-size:16px";document.body.appendChild(b);
  const c=document.createElement("style");c.textContent="#pickB.hidden,#gameV.hidden{display:none}#purse b{color:#f2d28a;font-weight:normal}";document.head.appendChild(c);
  b.onclick=()=>{if(sneakCit&&mode==="walk")lifePick(sneakCit)}})();
function lifeBehind(c){let d=Math.atan2(st.px-c.x,st.pz-c.z)-c.g.rotation.y;return Math.abs(Math.atan2(Math.sin(d),Math.cos(d)))>2.0}
function lifeSneak(c){return lifeBehind(c)&&plMove<2.6&&lifeNotice()<35}
function lifePick(c){const L=ERA.life,m=lifeMem(c);plAct("reach",Math.atan2(c.x-st.px,c.z-st.pz));if(m.robbed){flash("Their purse is already light.");return}const seen=CITS.some(x=>x!==c&&Math.hypot(x.x-c.x,x.z-c.z)<4&&!lifeBehind(x));lifeDeed("steal",null);wayAdd("shadow",1);
  if(Math.random()<(waySchool().k==="shadow"?0.05:0.12)+(seen?0.3:0)){m.wrong=1;lifeOp(c,-0.6);lifeSeen(c,-0.2,8,"😠");c.state="greet";c.prev="stand";c.gT=3;citSay(c,"Thief! My purse!","con",3);citAct(c,"angry");Snd.thud();flash(seen?"Someone saw your hand.":"Caught.");lifeFame(8,false,1)}
  else{m.robbed=1;const n=2+Math.floor(Math.random()*4);st.coins+=n;Snd.chime(0);flash("+"+n+" "+L.coin+". They never felt it.")}lifeVoice("steal");save();if(SW)swayHud();lifePurse()}
function lifeHit(c){const m=lifeMem(c),first=!m.hit;m.hit=(m.hits=(m.hits||0)+1);m.wrong=1;m.sorry=0;lifeDeed("hit",c);wayAdd("fist",2);c.op=Math.max(-1,c.op-0.5);if(SW){SW.ops[c.i]=c.op;if(first&&swayOn()&&SW.clock>0)SW.clock--}
  const a=Math.atan2(c.x-st.px,c.z-st.pz);plAct("punch",a);setTimeout(()=>citKnock(c,a,m.hits>=3?5:3.2,m.hits>=3),110);
  const n=lifeSeen(c,m.hits>=3?-0.25:-0.15,m.hits>=3?14:9,"😱");lifeFame(10,false,n);if(m.hits<3){c.state="greet";c.prev="stand";c.gT=1.2}citSay(c,["Aah!","Stop it!","Help! Help!"][Math.min(2,m.hits-1)],"con",2);citAct(c,"angry");Snd.thud();const f=$("swFlash");f.className="b";void f.offsetWidth;f.classList.add("on");
  if(first)lifeVoice("hit");if(m.hits===3)flash("The whole square saw it.");else if(first)flash(n?n+" people saw you do it":"Nobody saw. You did.");
  if(m.hits>=2)setTimeout(()=>{if(c.state==="down")return setTimeout(()=>{c.spd=2.2;if(c.acts.walk)c.acts.walk.timeScale=2;citTarget(c)},2600);c.state="stand";c.wait=0;c.spd=2.2;if(c.acts.walk)c.acts.walk.timeScale=2;citTarget(c)},500);save();if(SW)swayHud();updateGoal()}
function emotePl(){try{player.g.position.y+=0.0}catch(e){}}
// a tap on someone beside you: once = turn to them (menu), twice quickly = strike
function lifeTap(x,y){if(!ERA.life||!CITS.length)return false;let best=null,bd=46;for(const c of CITS){const dp=Math.hypot(c.x-st.px,c.z-st.pz);if(dp>2.6)continue;_cv.set(c.x,c.g.position.y+0.75,c.z).project(camera);if(_cv.z>1)continue;const d=Math.hypot((_cv.x+1)/2*innerWidth-x,(1-_cv.y)/2*innerHeight-y);if(d<bd){bd=d;best=c}}
  if(!best)return false;const now=performance.now();clearTimeout(lifeTapTimer);
  if(lifeTapC===best&&now-lifeTapT<420)return true;   // a second quick tap is impatience, not a punch
  lifeTapC=best;lifeTapT=now;lifeTapTimer=setTimeout(()=>{if(mode==="walk"&&performance.now()-lifeTapT>=400&&Math.hypot(best.x-st.px,best.z-st.pz)<3)verbOpen(best)},430);return true}
// ---------- school of thought: what you do most is who you become ----------
const WAYS={quest:{n:"The Questioner",i:"❓",perk:"your first wrong idea in a duel costs nothing"},stead:{n:"The Steadfast",i:"🗿",perk:"a fourth heart in every duel"},bene:{n:"The Benefactor",i:"💛",perk:"gifts open people twice as far"},
 merch:{n:"The Merchant",i:"⚖",perk:"you win one coin more at the table"},fist:{n:"The Fist",i:"👊",perk:"people start afraid: one shield less, and fewer listen"},shadow:{n:"The Shadow",i:"🫳",perk:"from behind, your hand is almost never felt"}};
function waySchool(){const w=PROFILE.ways||{};let k=null,v=0;for(const q in WAYS)if((w[q]||0)>v){v=w[q];k=q}const lv=Math.floor(Math.sqrt(v/2));return {k:lv>=1?k:null,lv,v}}
function wayAdd(k,n){const b=waySchool();PROFILE.ways=PROFILE.ways||{};PROFILE.ways[k]=(PROFILE.ways[k]||0)+(n||1);const a=waySchool();if(a.k&&(a.k!==b.k||a.lv>b.lv)){const W=WAYS[a.k];setTimeout(()=>{const v=$("voice");v.innerHTML="<b>Your school of thought</b>"+W.i+" "+W.n+" · level "+a.lv+"<br><small>"+W.perk+"</small>";v.style.top=mode==="sway"?"7%":"30%";v.classList.add("on");clearTimeout(voiceT);voiceT=setTimeout(()=>v.classList.remove("on"),5200);Snd.sting("card")},1800)}try{lifePurse()}catch(e){}}
// ---------- a game of the time, for money ----------
// (the game itself is in _dice.js) Three rounds of two dice. You may throw again once per round (and must keep the second throw). Best of three takes the pot.
// ---------- fame and disguise ----------
// Deeds that are seen make you known here (st.fame 0..100) and well or ill spoken of (st.good / st.bad).
// Known faces are noticed from farther off and cannot sneak. A hood hides the face: fame counts as zero while it is up.
function lifeHooded(){return !!(st.cloak&&st.hood&&!st.blown)}
function lifeNotice(){if(st.fame==null){st.fame=Math.min(30,Math.round((PROFILE.fame||0)*0.2));st.good=st.bad=0}return lifeHooded()?0:st.fame}
function lifeStanding(){return ((st.good||0)-(st.bad||0))/((st.good||0)+(st.bad||0)+6)}
function lifeFame(n,good,seen){lifeNotice();if(seen===0)n=Math.ceil(n/4);if(lifeHooded()){if(good)return;if(seen){st.blown=1;setTimeout(()=>flash("Your hood is pulled back. Everyone here knows your face now."),900);lifeGarb()}else return}
  const b=st.fame;st.fame=Math.min(100,st.fame+n);if(good)st.good+=n;else st.bad+=n;PROFILE.fame=(PROFILE.fame||0)+n*0.25;if(Math.floor(b/25)!==Math.floor(st.fame/25)&&st.fame>=25)setTimeout(()=>flash(["","People here have begun to know your face.","Half the town knows who you are.","Everyone knows who you are.","You are the talk of the whole city."][Math.floor(st.fame/25)]),2600);lifePurse()}
function lifePrice(p){const f=lifeNotice(),s=lifeStanding();return f>40&&s<-0.2?p*2:f>55&&s>0.3?Math.max(1,p-1):p}
// ---------- what you wear shows on you ----------
// hat of the place (local clothes), a cloak down the back, a hood when it is up; all built in code and pinned to the bones each frame
const HATS={athens:[0xd9c489,"brim"],liang:[0xc9b070,"cone"],rome:[0x8a5a3a,"cap"],cordoba:[0xf2efe6,"turban"],konigsberg:[0x1d1a18,"tricorn"],paris1791:[0xb0231c,"phrygian"],paris1943:[0x23252b,"beret"],jerusalem:[0xb9a06a,"cone"],today:[0x2f6f8a,"cap"]};
const CLOAKC={athens:0x302115,liang:0x1b2128,rome:0x361510,cordoba:0x1a1724,konigsberg:0x121316,paris1791:0x1a120f,paris1943:0x17191c,jerusalem:0x28251f,today:0x13171c};
let GARB=null;
function lifeGarb(){if(!player||!player.c)return;const o=player.c,head=o.getObjectByName("Head"),top=o.getObjectByName("head_end"),sp=o.getObjectByName("Spine02")||o.getObjectByName("Spine01");if(!head||!top||!sp)return;
  if(GARB){GARB.hat.parent&&GARB.hat.parent.remove(GARB.hat)}const mk=(c,r)=>new THREE.MeshStandardMaterial({color:c,roughness:1,metalness:0,envMapIntensity:0.05,side:THREE.DoubleSide});
  const hat=new THREE.Group(),H=HATS[ERA.key]||[0x886644,"cap"],hm=mk(H[0]),add=(g,x,y,z,rx)=>{const m=new THREE.Mesh(g,hm);m.position.set(x||0,y||0,z||0);if(rx)m.rotation.x=rx;m.castShadow=true;hat.add(m);return m};
  // unit: 1 = head radius
  if(H[1]==="brim"){add(new THREE.CylinderGeometry(1.5,1.55,0.08,28),0,0.55);add(new THREE.SphereGeometry(0.72,20,10,0,6.3,0,1.6),0,0.5)}
  else if(H[1]==="cone"){add(new THREE.ConeGeometry(1.45,0.75,28,1,true),0,0.95)}
  else if(H[1]==="turban"){add(new THREE.SphereGeometry(1.02,22,12,0,6.3,0,1.5),0,0.25).scale.y=0.8;add(new THREE.TorusGeometry(0.92,0.3,10,26),0,0.35,0,Math.PI/2)}
  else if(H[1]==="tricorn"){add(new THREE.CylinderGeometry(1.5,1.5,0.14,3),0,0.62).rotation.y=Math.PI;add(new THREE.SphereGeometry(0.8,18,10,0,6.3,0,1.6),0,0.5).scale.y=0.7}
  else if(H[1]==="phrygian"){add(new THREE.SphereGeometry(1.0,20,12,0,6.3,0,1.6),0,0.3);add(new THREE.ConeGeometry(0.6,0.9,16),0,1.15,0.35,0.9)}
  else if(H[1]==="beret"){const b=add(new THREE.SphereGeometry(1.15,22,12),0.2,0.78);b.scale.y=0.3;b.rotation.z=-0.25}
  else{add(new THREE.SphereGeometry(1.02,22,12,0,6.3,0,1.55),0,0.25);add(new THREE.CylinderGeometry(0.5,0.5,0.06,20,1,false,-1,2),0,0.4,0.85)}
  player.g.add(hat);GARB={hat,head,top,sp,v:new THREE.Vector3(),w:new THREE.Vector3(),sway:0}}
function lifeGarbTick(){if(!player)return;if(!GARB||GARB.for!==player.c){if(!st.local)return;lifeGarb();if(!GARB)return;GARB.for=player.c}const G=GARB,g=player.g;g.updateMatrixWorld(true);
  G.head.getWorldPosition(G.v);G.top.getWorldPosition(G.w);const R=Math.max(0.12,G.v.distanceTo(G.w)*0.62);g.worldToLocal(G.w);g.worldToLocal(G.v);const hooded=!!(st.cloak&&st.hood);
  G.hat.visible=!!st.local&&!hooded;G.hat.position.copy(G.v).lerp(G.w,0.50);G.hat.scale.setScalar(R);G.hat.rotation.y=G.head.rotation.y*0.6;
}
(function(){const b=document.createElement("button");b.id="hoodBtn";b.className="hidden";b.style.cssText="position:fixed;left:12px;top:calc(env(safe-area-inset-top) + 204px);z-index:6;min-height:36px;padding:5px 12px;border-radius:18px;background:#120d0bdd;border:1px solid #e9c07066;color:#f2d28a;font-size:14px";document.body.appendChild(b);
  const c=document.createElement("style");c.textContent="#hoodBtn.hidden{display:none}";document.head.appendChild(c);
  b.onclick=()=>{if(st.blown){flash("They know your face here now. The hood fools nobody.");return}st.hood=st.hood?0:1;save();Snd.click();flash(st.hood?"🧥 Hood up: nobody knows who you are. Nobody trusts a hood, either.":"Hood down: you are yourself again.");lifePurse()}})();
// ---------- bodies: deeds are seen, not announced ----------
// The player's arms are aimed in world space (no clip needed): a punch, a shove, a reach for a purse or a gift.
// People who are hit stagger back and lean; hit hard enough they go down, lie there, and get up again.
let PA=null;const _pa=new THREE.Vector3(),_pb=new THREE.Vector3(),_pd=new THREE.Vector3(),_pq=new THREE.Quaternion(),_pq2=new THREE.Quaternion(),_pq3=new THREE.Quaternion(),PSAVE=[];
function plAct(k,ang){PA={k,t:0,d:({punch:0.42,push:0.5,reach:0.9,give:1.1})[k]||0.5,ang:ang==null?facing:ang};if(ang!=null)facing=ang;if((k==="punch"||k==="push")&&!LF.h&&player&&player.c&&ANI.lib&&aniRig(player.c)){PA=null;const n=k==="push"?"hit_push":Math.random()<.6?"hit_jab":"hit_hay";aniOnce(player.c,n,{t:.07,t0:.07,fi:.04,pl:1,m:Math.random()<.5,sp:1.25})}}
function plAim(bone,child,dir,w){if(!bone||!child||w<=0)return;bone.updateWorldMatrix(true,false);child.updateWorldMatrix(true,false);bone.getWorldPosition(_pa);child.getWorldPosition(_pb);_pb.sub(_pa).normalize();
  _pq.setFromUnitVectors(_pb,dir);_pq2.identity().slerp(_pq,w);bone.getWorldQuaternion(_pq3);_pq2.multiply(_pq3);bone.parent.getWorldQuaternion(_pq3).invert();PSAVE.push([bone,bone.quaternion.clone()]);bone.quaternion.copy(_pq3.multiply(_pq2));bone._set=bone.quaternion.clone()}
function plActTick(dt){// put back what we changed last frame, unless the mixer has already written a fresh pose
  for(const [b,q] of PSAVE){if(b._set&&b.quaternion.equals(b._set))b.quaternion.copy(q);b._set=null}PSAVE.length=0;if(!PA||!player||!player.c)return;PA.t+=dt;const u=PA.t/PA.d;if(u>=1){PA=null;return}
  const o=player.c,k=PA.k,w=k==="punch"?(u<0.25?u/0.25:u<0.45?1:1-(u-0.45)/0.55):Math.sin(Math.PI*Math.min(1,u*1.15))**0.7,fx=Math.sin(PA.ang),fz=Math.cos(PA.ang);
  const arm=(s,up,side)=>{const A=o.getObjectByName(s+"Arm"),F=o.getObjectByName(s+"ForeArm"),H=o.getObjectByName(s+"Hand");_pd.set(fx+fz*side,up,fz-fx*side).normalize();plAim(A,F,_pd.clone(),w);plAim(F,H,_pd.clone(),w)};
  if(k==="punch"){arm("Right",0.12,0);const l=Math.sin(Math.PI*Math.min(1,u*1.6))*0.22;player.g.position.x+=fx*l;player.g.position.z+=fz*l}
  else if(k==="push"){arm("Right",0.1,-0.12);arm("Left",0.1,0.12);const l=Math.sin(Math.PI*u)*0.16;player.g.position.x+=fx*l;player.g.position.z+=fz*l}
  else if(k==="reach"){arm("Right",-0.45,-0.1)}else if(k==="give"){arm("Right",0.0,-0.05);arm("Left",0.0,0.05)}}
// a citizen is knocked: slides back, leans away from the blow; down=true puts them on the ground for a while
function citKnock(c,ang,force,down){c.kx=Math.sin(ang)*force;c.kz=Math.cos(ang)*force;c.kA=ang;c.tilt=c.tilt||0;c.tiltV=down?9:5.5;if(down){c.down=2.6;c.fall=null;if(ANI.lib&&c.o&&aniRig(c.o)){const rel=Math.cos(ang-c.g.rotation.y);c.fall=rel>.3?"down_front":"down_back";c.fd=rel>.3?ang:ang+Math.PI;c.fz=0;c.down=99;const n=c.fall;aniOnce(c.o,n,{m:Math.random()<.5,sp:.95+Math.random()*.25,fi:.13,fo:.15,on(){const up=floorAt(c.x,c.z)+.012-aniLow(this.r);if(up>0)c.g.position.y+=up},end(){c.down=0;c.fall=null;c.tilt=c.tiltV=0;if(c.state==="down"){c.state="stand";c.wait=.4}const z=(n==="down_front"?.05:.32)*c.o._ani.K,x=c.x+Math.sin(c.fd)*z,y=c.z+Math.cos(c.fd)*z;if(!blocked(x,y)){c.x=x;c.z=y}}})}c.state="down";if(c.bub)c.bubT=1.2}c.g.rotation.order="YXZ"}
function citBodyTick(dt){for(const c of CITS){if(c.kx||c.kz){const nx=c.x+c.kx*dt,nz=c.z+c.kz*dt;if(!blocked(nx,nz)){c.x=nx;c.z=nz}const f=Math.pow(0.004,dt);c.kx*=f;c.kz*=f;if(Math.hypot(c.kx,c.kz)<0.05)c.kx=c.kz=0}
    if(c.fall){let d=c.fd-c.g.rotation.y;d=Math.atan2(Math.sin(d),Math.cos(d));c.g.rotation.x=c.g.rotation.z=0;c.g.rotation.y+=d*Math.min(1,dt*12);continue}
    if(c.tilt||c.tiltV||c.down){const target=c.down>0?1.45:0;if(c.down>0){c.down-=dt;c.tilt+=(target-c.tilt)*Math.min(1,dt*9);if(c.down<=0){c.state="stand";c.wait=0.4;c.tiltV=0}}else{c.tiltV+=(-c.tilt*60-c.tiltV*9)*dt;c.tilt+=c.tiltV*dt;if(Math.abs(c.tilt)<0.004&&Math.abs(c.tiltV)<0.05){c.tilt=0;c.tiltV=0}}
      const rel=(c.kA||0)-c.g.rotation.y;c.g.rotation.x=Math.cos(rel)*c.tilt;c.g.rotation.z=-Math.sin(rel)*c.tilt;if(c.down>0)c.g.position.y=floorAt(c.x,c.z)+0.12*Math.min(1,c.tilt)}}}
const CHDIM=.92;   // see charPatch: a soft shoulder keeps white cloth and beards from burning out
function charPatch(m){if(m.userData.cp===m.uuid)return;m.userData.cp=m.uuid;const pv=m.onBeforeCompile,pk=m.customProgramCacheKey;m.onBeforeCompile=(sh,r)=>{if(pv)pv.call(m,sh,r);sh.fragmentShader=sh.fragmentShader.replace('#include <output_fragment>','{vec3 o=outgoingLight*vec3(.98,.95,.92);float L=max(o.r,max(o.g,o.b));float k=.40,n=L<k?L:k+(L-k)/(1.+(L-k)*1.9);outgoingLight=o*(n/max(L,.0001));}\n#include <output_fragment>')};m.customProgramCacheKey=()=>(pk?pk.call(m):'')+'|cp';m.needsUpdate=true}
// ---- draw less: skip what is too small on screen to see, and let only things near the player cast shadows ----
let CSK=[],CULL=[],cullT=-1e9,cullN=0,cullF=0;const CULLK=matchMedia("(pointer:coarse)").matches?0.011:0.007,CULLV=new THREE.Vector3();
function cullTick(){btTick();warmTick();R.shadowMap.autoUpdate=false;if(cullF++%GQ.shadow===0)R.shadowMap.needsUpdate=true;
  const now=performance.now();if(now-cullT<350)return;cullT=now;
  if(cullN--<=0){cullN=14;CULL.length=0;CSK.length=0;scene.traverse(o=>{if(o.isSkinnedMesh){if(o.userData.cs===undefined)o.userData.cs=o.castShadow;if(o.userData.cs)CSK.push(o)}if(o.isSkinnedMesh&&o.material&&o.material.color&&o.material.userData.dim!==o.material.uuid){o.material.userData.dim=o.material.uuid;o.material.color.multiplyScalar(CHDIM);charPatch(o.material)}if(!o.isMesh||o.userData.bt||o.isSkinnedMesh||!o.geometry||(o.isInstancedMesh&&!o.frustumCulled)||o.renderOrder)return;const m=o.material;if(m&&m.depthTest===false)return;if(!o.geometry.boundingSphere)o.geometry.computeBoundingSphere();if(o.userData.cs===undefined)o.userData.cs=o.castShadow;CULL.push(o)})}
  const cp=camera.position;for(const o of CSK){const e=o.matrixWorld.elements;o.castShadow=Math.hypot(e[12]-cp.x,e[14]-cp.z)<17}for(const o of CULL){const s=o.geometry.boundingSphere;if(!s)continue;const r=s.radius*o.matrixWorld.getMaxScaleOnAxis(),d=CULLV.copy(s.center).applyMatrix4(o.matrixWorld).distanceTo(cp);
    const rm=o.userData.mr||r,dd=o.userData.mr?Math.max(1,d-r):d;const LD=o.userData.lod;if(LD){const nr=Math.hypot(LD[1]-cp.x,LD[2]-cp.z)-LD[3]<LD[4];o.visible=nr===(LD[0]==="hi")}if(rm<dd*CULLK&&!(d>150&&r>1.5))o.layers.disable(0);else o.layers.enable(0);if(o.userData.cs)o.castShadow=d-r<34&&rm>dd*0.012}}
// ======================= SMOOTH =======================
// 1. Things that never move and share a material are drawn together. The originals stay in the scene, unseen; if one of them moves or hides, its bundle is undone.
const BT={L:[],q:[],n:0,next:5,runs:0,chk:0},_btv=new THREE.Vector3(),_btn=new THREE.Vector3(),_btm=new THREE.Matrix3();
function btStatic(o){if(!o.isMesh||o.isSkinnedMesh||o.isInstancedMesh||o.userData.bt||o.userData.noBatch||o.renderOrder||!o.visible||!o.geometry||Array.isArray(o.material)||o.morphTargetInfluences||o.onBeforeRender!==THREE.Object3D.prototype.onBeforeRender)return false;const m=o.material;if(!m||m.transparent||m.isShaderMaterial||m.depthTest===false||m.displacementMap)return false;const g=o.geometry,n=g.index?g.index.count:g.attributes.position.count;if(n>15000||g.groups.length>1||g.isInstancedBufferGeometry||g.drawRange.start||g.drawRange.count!==Infinity)return false;for(let p=o.parent;p&&p!==scene;p=p.parent)if(!p.visible||p.userData.noBatch)return false;return true}
function btScan(){const skip=new Set();const no=g=>{if(g)skip.add(g)};for(const k in NPC)no(NPC[k].g);CITS.forEach(c=>no(c.g));if(player)no(player.g);if(preview)no(preview.g);placed.forEach(p=>no(p.o));LF.things.forEach(t=>no(t.g));MS.A.forEach(a=>no(a.g));(MS.things||[]).forEach(no);if(typeof GHOSTS!=="undefined")GHOSTS.forEach(no);
  const G=new Map();scene.updateMatrixWorld(true);const walk=o=>{if(skip.has(o)||o.userData.noBatch)return;let sk=0;for(const c of o.children)if(c.isSkinnedMesh||c.isBone)sk=1;if(sk)return;if(btStatic(o)){if(!o.geometry.boundingSphere)o.geometry.computeBoundingSphere();_btv.copy(o.geometry.boundingSphere.center).applyMatrix4(o.matrixWorld);const a=o.geometry.attributes,k=o.material.uuid+(o.castShadow||o.userData.cs?1:0)+(o.receiveShadow?1:0)+(a.color?1:0)+(a.uv?1:0)+(a.uv2?1:0)+Object.keys(a).filter(k=>!/^(position|normal|uv|uv2|color)$/.test(k)).join()+"|"+Math.round(Math.log2(Math.max(.02,o.geometry.boundingSphere.radius*o.matrixWorld.getMaxScaleOnAxis())))+"|"+Math.floor(_btv.x/30)+"_"+Math.floor(_btv.z/30);let L=G.get(k);if(!L)G.set(k,L=[]);L.push([o,o.matrixWorld.clone()])}for(const c of o.children)walk(c)};walk(scene);
  for(const L of G.values())if(L.length>2&&!Object.keys(L[0][0].geometry.attributes).some(k=>!/^(position|normal|uv|uv2|color)$/.test(k)))BT.q.push(L)}
const btSame=(a,b)=>{const x=a.elements,y=b.elements;for(let i=0;i<16;i++)if(Math.abs(x[i]-y[i])>1e-5)return false;return true};
function btMake(L){L=L.filter(([o,m])=>btStatic(o)&&o.parent&&btSame(o.matrixWorld,m));if(L.length<3)return;let nv=0,ni=0;for(const[o]of L){const g=o.geometry;nv+=g.attributes.position.count;ni+=g.index?g.index.count:g.attributes.position.count}const f=L[0][0],A=f.geometry.attributes,P=new Float32Array(nv*3),N=new Int8Array(nv*4),U=A.uv?new Float32Array(nv*2):null,U2=A.uv2?new Float32Array(nv*2):null,C=A.color?new Float32Array(nv*3):null,I=nv>65535?new Uint32Array(ni):new Uint16Array(ni);let v=0,i=0;
  for(const[o,M]of L){const g=o.geometry,p=g.attributes.position,n=g.attributes.normal,u=g.attributes.uv,u2=g.attributes.uv2,c=g.attributes.color,flip=M.determinant()<0;_btm.getNormalMatrix(M);for(let k=0;k<p.count;k++){_btv.fromBufferAttribute(p,k).applyMatrix4(M);P[(v+k)*3]=_btv.x;P[(v+k)*3+1]=_btv.y;P[(v+k)*3+2]=_btv.z;if(n){_btn.fromBufferAttribute(n,k).applyMatrix3(_btm).normalize();N[(v+k)*4]=_btn.x*127;N[(v+k)*4+1]=_btn.y*127;N[(v+k)*4+2]=_btn.z*127}if(U){U[(v+k)*2]=u.getX(k);U[(v+k)*2+1]=u.getY(k)}if(U2){U2[(v+k)*2]=u2.getX(k);U2[(v+k)*2+1]=u2.getY(k)}if(C){C[(v+k)*3]=c.getX(k);C[(v+k)*3+1]=c.getY(k);C[(v+k)*3+2]=c.getZ(k)}}
    const m=g.index?g.index.count:p.count;for(let k=0;k<m;k++){const q=flip?(k%3===1?k+1:k%3===2?k-1:k):k;I[i+k]=v+(g.index?g.index.getX(q):q)}v+=p.count;i+=m}
  const g=new THREE.BufferGeometry();g.setAttribute("position",new THREE.BufferAttribute(P,3));g.setAttribute("normal",new THREE.BufferAttribute(N,4,true));if(U)g.setAttribute("uv",new THREE.BufferAttribute(U,2));if(U2)g.setAttribute("uv2",new THREE.BufferAttribute(U2,2));if(C)g.setAttribute("color",new THREE.BufferAttribute(C,3));g.setIndex(new THREE.BufferAttribute(I,1));g.computeBoundingSphere();
  const b=new THREE.Mesh(g,f.material);b.castShadow=f.userData.cs||f.castShadow;b.receiveShadow=f.receiveShadow;b.matrixAutoUpdate=false;b.raycast=()=>{};b.userData.noBatch=1;b.name="bundle";b.userData.mr=Math.max(...L.map(([o,M])=>o.geometry.boundingSphere.radius*M.getMaxScaleOnAxis()));scene.add(b);const S=L.map(([o,M])=>{o.userData.bt=1;const s=[o,o.position.clone(),o.quaternion.clone(),o.parent,o.parent.matrixWorld.clone(),o.castShadow,o.material];o.layers.set(5);o.castShadow=false;return s});BT.L.push({b,S});BT.n+=L.length-1}
function btUndo(B){scene.remove(B.b);B.b.geometry.dispose();for(const s of B.S){const o=s[0];o.userData.bt=0;o.userData.noBatch=1;o.layers.set(0);o.castShadow=s[5]}B.S=null;cullN=0}
function btTick(){if(BT.q.length){const t=performance.now();while(BT.q.length&&performance.now()-t<(mode==="walk"?3:12))btMake(BT.q.pop());if(!BT.q.length)cullN=0;return}
  if(T>BT.next&&BT.runs<4&&(SOL.b||T>16)){BT.runs++;BT.next=T+[9,16,40,1e9][BT.runs-1];btScan();return}
  // look at a few bundles every frame
  for(let k=0;k<3&&BT.L.length;k++){BT.chk=(BT.chk+1)%BT.L.length;const B=BT.L[BT.chk];for(const s of B.S){const o=s[0];let bad=!o.visible||o.parent!==s[3]||o.material!==s[6]||!o.position.equals(s[1])||!o.quaternion.equals(s[2]);if(!bad&&s[3]!==scene)bad=!s[3].visible||!btSame(s[3].matrixWorld,s[4]);if(bad){btUndo(B);BT.L.splice(BT.chk,1);break}}}}
// 2. Everything is shown to the graphics chip once before you start walking: no stutter the first time you turn round
const WU={k:0,t:0,rt:null,cam:null,tx:null};
function warmTick(){if(WU.k>=20||T<2.5)return;if(mode==="walk"&&WU.k>=8)return;if(T<WU.t)return;WU.t=T+(WU.k<8?.25:1.2);if(!WU.rt){WU.rt=new THREE.WebGLRenderTarget(48,48);WU.cam=new THREE.PerspectiveCamera(95,1,.1,camera.far)}const c=WU.cam;const x=mode==="walk"?st.px:ERA.start[0],z=mode==="walk"?st.pz:ERA.start[1];c.position.set(x,floorAt(x,z)+1.7,z);c.rotation.set(0,WU.k*Math.PI/2,0);c.updateMatrixWorld();const o=R.getRenderTarget(),au=R.shadowMap.autoUpdate,nu=R.shadowMap.needsUpdate;R.shadowMap.autoUpdate=false;R.shadowMap.needsUpdate=false;try{R.setRenderTarget(WU.rt);R.render(scene,c)}catch(e){}R.setRenderTarget(o);R.shadowMap.autoUpdate=au;R.shadowMap.needsUpdate=nu;WU.k++}
// 3. The picture adapts to the phone all the time, not once: finer when there is room, simpler when frames run late
const GQ={q:0,F:[],t:0,wait:4,base:null,lock:0,good:0,tries:0,last:0,shadow:2};
const GQL=[{d:1,ao:1,bl:1,sh:2,g:1},{d:.86,ao:1,bl:1,sh:2,g:.8},{d:.74,ao:0,bl:0,sh:3,g:.6},{d:.62,ao:0,bl:0,sh:4,g:.4},{d:.5,ao:0,bl:0,sh:6,g:.25}];
try{GQ.q=Math.min(GQL.length-1,Math.max(0,+(localStorage.getItem("tp-q")||0)))}catch(e){}
const DPR0=DPR;function gqSet(q){GQ.q=q;const L=GQL[q];DPR=Math.max(.6,DPR0*L.d);if(window.__GP){__GP.uniforms.aoOn.value=L.ao;if(window.__BL)__BL.enabled=!!L.bl&&window.__BL0!==false}GQ.shadow=L.sh;if(typeof GRASS!=="undefined"&&GRASS){GRASS.userData.n0=GRASS.userData.n0||GRASS.count;GRASS.count=Math.floor(GRASS.userData.n0*L.g)}resize();GQ.F.length=0;GQ.wait=1.2;try{localStorage.setItem("tp-q",q)}catch(e){}}
function gqTick(now){const d=now-GQ.last;GQ.last=now;if(!GQ.on){if(mode==="walk"&&T>3){GQ.on=1;if(GQ.q)gqSet(GQ.q)}return}if(mode!=="walk"||document.hidden||d>400||BT.q.length){GQ.F.length=0;return}if(GQ.wait>0){GQ.wait-=d/1000;return}GQ.F.push(d);if(GQ.F.length<75)return;const s=GQ.F.slice().sort((a,b)=>a-b),m=s[48];GQ.F.length=0;GQ.ms=m;
  if(GQ.lock)return;
  if(m>25&&GQ.q<GQL.length-1){// did the last step help at all? a phone held at 30 by its battery saver gains nothing from a poorer picture
    if(GQ.from&&GQ.from[1]/m<1.06){GQ.no=(GQ.no||0)+1;if(GQ.no>1){GQ.lock=1;gqSet(GQ.from0);return}}else GQ.no=0;if(!GQ.no)GQ.from0=GQ.q;GQ.from=[GQ.q,m];GQ.good=0;gqSet(m>45?Math.min(GQL.length-1,GQ.q+2):GQ.q+1)}
  else if(m<17.6&&GQ.q>0&&GQ.tries<2){if(++GQ.good>6){GQ.good=0;GQ.tries++;GQ.from=null;gqSet(GQ.q-1)}}}
// ======================= THRONG =======================
// The rest of the town: dozens of background people, one draw call per kind. Every figure is a table of positions baked from the rigged
// citizens (blender/vat.py): walk, idle, talk, run. The vertex shader blends two rows of it, so they move smoothly at any frame rate,
// and the walk is driven by the ground covered, so a foot that is down stays put.
// Era config (optional): throng:{n, models:["man","woman"], knots:[[x,z],...], paths:[[[x,z],...],...], runs:[{path,n}]}
const THR={m:[],p:[],t:0,M:new THREE.Matrix4(),Q:new THREE.Quaternion(),P:new THREE.Vector3(),S:new THREE.Vector3(),Y:new THREE.Vector3(0,1,0),C:new THREE.Color()};
function vatPatch(m,u,normals){m.onBeforeCompile=sh=>{Object.assign(sh.uniforms,u);
  sh.vertexShader="uniform highp sampler2D vatT;uniform vec3 vatLo;uniform float vatS;attribute float aV;attribute vec3 iF;\nvec4 vatA;vec4 vatB;void vatGet(){vatA=texelFetch(vatT,ivec2(int(aV+.5),int(iF.x+.5)),0);vatB=texelFetch(vatT,ivec2(int(aV+.5),int(iF.y+.5)),0);}\nvec3 vatN(float w){float x=floor(w/65536.),y=floor((w-x*65536.)/256.);return (vec3(x,y,w-x*65536.-y*256.)-128.)/127.;}\n"
   +sh.vertexShader.replace("#include <beginnormal_vertex>","vatGet();vec3 objectNormal=normalize(mix(vatN(vatA.w),vatN(vatB.w),iF.z)+vec3(0.,1e-5,0.));").replace("#include <begin_vertex>",(normals?"":"vatGet();")+"vec3 transformed=mix(vatA.xyz,vatB.xyz,iF.z)*vatS+vatLo;")};
  m.customProgramCacheKey=()=>"vat"+(normals?1:0);return m}
async function vatLoad(n){const r=await fetch("m/va_"+n+".bin");if(!r.ok)throw new Error("va_"+n);const b=await r.arrayBuffer(),L=new DataView(b).getUint32(0,true),h=JSON.parse(new TextDecoder().decode(new Uint8Array(b,4,L)));let o=4+L+(-L&3);const V=h.v,F=h.f;
  const U=new Uint16Array(b,o,V*2);o+=V*4;const I=new Uint16Array(b,o,h.i);o+=h.i*2+(-h.i*2&3);const P=new Uint16Array(b,o,F*V*3);o+=P.byteLength+(-P.byteLength&3);const N=new Int8Array(b,o,F*V*3);
  const D=new Float32Array(F*V*4);for(let i=0;i<F*V;i++){D[i*4]=P[i*3]/65535;D[i*4+1]=P[i*3+1]/65535;D[i*4+2]=P[i*3+2]/65535;D[i*4+3]=(N[i*3]+128)*65536+(N[i*3+1]+128)*256+N[i*3+2]+128}
  const t=new THREE.DataTexture(D,V,F,THREE.RGBAFormat,THREE.FloatType);t.minFilter=t.magFilter=THREE.NearestFilter;t.generateMipmaps=false;t.needsUpdate=true;
  const g=new THREE.BufferGeometry(),p0=new Float32Array(V*3),u2=new Float32Array(V*2),a=new Float32Array(V);for(let i=0;i<V;i++){a[i]=i;for(let k=0;k<3;k++)p0[i*3+k]=P[i*3+k]/65535*h.s+h.lo[k];u2[i*2]=U[i*2]/65535;u2[i*2+1]=U[i*2+1]/65535}
  g.setAttribute("position",new THREE.BufferAttribute(p0,3));g.setAttribute("normal",new THREE.BufferAttribute(new Float32Array(V*3),3));g.setAttribute("uv",new THREE.BufferAttribute(u2,2));g.setAttribute("aV",new THREE.BufferAttribute(a,1));g.setIndex(new THREE.BufferAttribute(I.slice(),1));
  const map=await new Promise((ok,no)=>new THREE.TextureLoader().load("m/va_"+n+".webp",ok,null,no));map.encoding=THREE.sRGBEncoding;
  return{g,map,h,u:{vatT:{value:t},vatLo:{value:new THREE.Vector3(...h.lo)},vatS:{value:h.s}}}}
function spawnThrong(){const T=ERA.throng;if(!T)return;const mob=matchMedia("(pointer:coarse)").matches,N=Math.round(T.n*(mob?0.8:1));
  Promise.all(T.models.map(n=>vatLoad(n).catch(e=>(console.warn(e),null)))).then(gl=>{const names=T.models.filter((_,i)=>gl[i]);gl=gl.filter(Boolean);if(!gl.length)return;const cap=N+20;THR.names=names;
    gl.forEach((v,gi)=>{const mt=vatPatch(new THREE.MeshStandardMaterial({map:v.map,metalness:0,roughness:.85}),v.u,true);mt.color.setScalar(names[gi]==='elder'?.72:.84);
      const im=new THREE.InstancedMesh(v.g,mt,cap);im.customDepthMaterial=vatPatch(new THREE.MeshDepthMaterial({depthPacking:THREE.RGBADepthPacking}),v.u,false);v.f=new THREE.InstancedBufferAttribute(new Float32Array(cap*3),3);v.f.setUsage(THREE.DynamicDrawUsage);v.g.setAttribute("iF",v.f);
      im.count=0;im.castShadow=true;im.frustumCulled=false;im.raycast=()=>{};im.setColorAt(0,THR.C.set(0xffffff));scene.add(im);THR.m.push({im,f:v.f,c:v.h.clips})});
    const tint=[0xffffff,0xf4e2c8,0xdfe8f2,0xf0d6c4,0xe6efd6,0xf6ecd0],free=(x,z)=>!blocked(x,z),nk=T.knots||[],pt=T.paths||[],who=(p,q)=>Object.assign({m:0,h:1,c:0xffffff,ph:Math.random(),ox:0,oz:0,v:0,clip:"idle",bl:1,row:0},p,q);
    for(let i=0;i<N;i++){const p=who({m:i%gl.length,h:rnd(.94,1.07),c:tint[Math.floor(Math.random()*tint.length)],sp:rnd(.72,1.12)});
      if(pt.length&&i%5<3){p.path=pt[i%pt.length];p.i=Math.floor(Math.random()*(p.path.length-1));p.u=Math.random();p.d=Math.random()<.5?1:-1;p.off=rnd(.25,1.7);const a=p.path[p.i],b=p.path[p.i+1];p.x=a[0]+(b[0]-a[0])*p.u;p.z=a[1]+(b[1]-a[1])*p.u;p.r=Math.atan2((b[0]-a[0])*p.d,(b[1]-a[1])*p.d)}
      else{const g=Math.floor(i/3),k=nk[g%nk.length];if(!k)continue;const a=(i%3)*2.1+g*1.3,R=rnd(.75,1.05);p.x=k[0]+Math.cos(a)*R;p.z=k[1]+Math.sin(a)*R;if(!free(p.x,p.z))continue;p.r=Math.atan2(k[0]-p.x,k[1]-p.z)+rnd(-.3,.3);p.g=g;p.gi=i%3;p.hx=p.x;p.hz=p.z}
      THR.p.push(p)}
    // runners at practice on the track
    let ri=0;const mi=Math.max(0,names.indexOf('man'));(T.runs||[]).forEach(r=>{for(let i=0;i<r.n;i++){const a=r.path[0],b=r.path[1],u=i/r.n;THR.p.push(who({m:mi,h:rnd(.95,1.05),c:0xf0c8a4,sp:rnd(2.5,3.0),run:1,path:r.path,i:0,u,d:ri++%2?1:-1,off:rnd(.1,.6),x:a[0]+(b[0]-a[0])*u,z:a[1]+(b[1]-a[1])*u,r:0}))}})})}
// which two rows to blend, and how much
function vatRows(F,p,clip,dt){const C=F.c[clip]?clip:clip==="run"?"walk":"idle";if(C!==p.clip){p.from=p.row;p.bl=0;p.clip=C;if(C==="walk"||C==="run")p.ph=Math.random()<.5?0:.5}
  const [r0,k,dur,sp]=F.c[C];p.ph=(p.ph+(sp?p.v*dt/(sp*dur*p.h):dt/dur*(p.q||(p.q=rnd(.85,1.15)))))%1;const f=p.ph*k,i=f|0;let a=r0+i%k,b=r0+(i+1)%k,m=f-i;p.row=m<.5?a:b;
  if(p.bl<1){p.bl=Math.min(1,p.bl+dt/.22);const e=p.bl*p.bl*(3-2*p.bl);if(p.bl<1){a=p.from;b=p.row;m=e;if(e<.5)p.row=p.from}}return[a,b,m]}
function throngTick(dt){if(!THR.p.length)return;dt=Math.min(dt,.1);THR.t+=dt;const T=THR.t,cx=camera.position.x,cz=camera.position.z;{const e=camera.matrixWorld.elements,l=Math.hypot(e[8],e[10])||1;THR.fx=-e[8]/l;THR.fz=-e[10]/l;THR.fc=l<.6?-1:Math.cos(Math.min(1.5,Math.atan(Math.tan(camera.fov*Math.PI/360)*camera.aspect)+.42))}for(const F of THR.m)F.n=0;
  let ci=0;const G=THR.court,near=mode==="creator"?5:mode==="title"?3.4:1.7;THR.k=(THR.k||0)+1;
  for(let j=0;j<(THR.hide?0:THR.p.length);j++){const p=THR.p[j];let clip="idle";if(G&&(G.no||[]).includes(THR.names[p.m]))continue;if(p.air){p.v=0;p.ox=p.oz=0;p.x=p.air[0];p.z=p.air[2];if(p.hid)continue}
    if(G){const i=ci++,ring=i<18?0:i<44?1:i<78?2:3,n=[18,26,34,60][ring],q=i-[0,18,44,78][ring],a=G.a+(q/n-.5)*5.0+(ring%2)*.09,rr=3.1+ring*1.25+((i*7)%5)*.11;if(p.sx===undefined){p.sx=p.x;p.sz=p.z;p.x=G.x+Math.sin(a)*rr;p.z=G.z+Math.cos(a)*rr;p.fy=null}p.ox=p.oz=0;p.r=Math.atan2(G.x-p.x,G.z-p.z)+Math.sin(i*3.7)*.22;clip=(i*13+(T*.25|0))%9===0?"talk":"idle"}
    else{if(p.sx!==undefined){p.x=p.sx;p.z=p.sz;p.sx=undefined;p.fy=null}
      if(p.air)clip="talk";
      else if(p.away){let tx=p.hx,tz=p.hz;if(p.path){const a=p.path[p.i],b=p.path[p.i+1];tx=a[0]+(b[0]-a[0])*p.u;tz=a[1]+(b[1]-a[1])*p.u}const dx=tx-p.x,dz=tz-p.z,d=Math.hypot(dx,dz);if(d<.35)p.away=0;else{let w=Math.atan2(dx,dz)-p.r;w=Math.atan2(Math.sin(w),Math.cos(w));p.r+=Math.max(-3.4,Math.min(3.4,w*5))*dt;p.v+=(1.25*Math.max(0,Math.cos(w))-p.v)*Math.min(1,dt*4);const q=solPush(p.x+Math.sin(p.r)*p.v*dt,p.z+Math.cos(p.r)*p.v*dt,.22);p.x=q[0];p.z=q[1];clip=p.v>.1?"walk":"idle"}}
      else if(p.path){const P=p.path,a=P[p.i],b=P[p.i+1],L=Math.hypot(b[0]-a[0],b[1]-a[1])||1,ux=(b[0]-a[0])/L*p.d,uz=(b[1]-a[1])/L*p.d;
        let w=Math.atan2(ux,uz)-p.r;w=Math.atan2(Math.sin(w),Math.cos(w));   // turn first, then set off; everyone keeps to the right
        if(p.stop>0){p.stop-=dt;p.v=Math.max(0,p.v-dt*3);if(p.stop<=0&&p.flip){p.d=-p.d;p.flip=0}}
        else{const want=p.sp*Math.max(.12,Math.cos(w));p.v+=(want-p.v)*Math.min(1,dt*3.5);p.r+=Math.max(-2.8,Math.min(2.8,w*4))*dt;p.u+=p.d*p.v*Math.max(0,Math.cos(w))*dt/L}
        if(p.u>1){if(p.i<P.length-2){p.i++;p.u=0}else{p.u=1;if(!p.flip){p.flip=1;p.stop=p.run?.35:rnd(1.5,6)}}}else if(p.u<0){if(p.i>0){p.i--;p.u=1}else{p.u=0;if(!p.flip){p.flip=1;p.stop=p.run?.35:rnd(1.5,6)}}}
        const A=P[p.i],B=P[p.i+1],l2=Math.hypot(B[0]-A[0],B[1]-A[1])||1,sx=(B[0]-A[0])/l2*p.d,sz=(B[1]-A[1])/l2*p.d,tx=A[0]+(B[0]-A[0])*p.u-sz*p.off,tz=A[1]+(B[1]-A[1])*p.u+sx*p.off,dx=tx-p.x,dz=tz-p.z,dd=Math.hypot(dx,dz),mx=Math.max(p.v*1.25,.02)*dt;   // never faster than the legs
        if(dd>4){p.x=tx;p.z=tz}else if(dd>1e-4){const f=Math.min(1,mx/dd);p.x+=dx*f;p.z+=dz*f}
        clip=p.v>.12?(p.run?"run":"walk"):"idle"}
      else clip=((T+p.g*2.3)/5.5|0)%3===p.gi?"talk":"idle";
      // step aside for the player
      const dx=p.x+p.ox-st.px,dz=p.z+p.oz-st.pz,d=Math.hypot(dx,dz);if(d<1){const f=(1-d)*Math.min(1,dt*6);p.ox+=dx/(d||1)*f;p.oz+=dz/(d||1)*f}else{const f=1-Math.min(1,dt*.6);p.ox*=f;p.oz*=f}}
    const F=THR.m[p.m],R3=vatRows(F,p,clip,dt),x=p.x+p.ox,z=p.z+p.oz,vx=x-cx,vz=z-cz,vd=Math.hypot(vx,vz);if(vd<near||vd>115||vd>7&&(vx*THR.fx+vz*THR.fz)/vd<THR.fc)continue;
    if(p.fy==null)p.fy=p.fl=floorAt(x,z);else if((j+THR.k)%6===0)p.fl=floorAt(x,z);p.fy+=(p.fl-p.fy)*Math.min(1,dt*10);
    if(p.air){p.r=p.air[3];THR.Q.setFromEuler(new THREE.Euler(p.air[4],p.air[3],0,"YXZ"))}else THR.Q.setFromAxisAngle(THR.Y,p.r);THR.M.compose(THR.P.set(x,p.air?p.air[1]:p.fy,z),THR.Q,THR.S.set(p.h,p.h,p.h));F.im.setMatrixAt(F.n,THR.M);F.im.setColorAt(F.n,THR.C.setHex(p.c));F.f.setXYZ(F.n,R3[0],R3[1],R3[2]);F.n++}
  for(const F of THR.m){F.im.count=F.n;F.im.visible=F.n>0;if(F.n){F.im.instanceMatrix.needsUpdate=true;F.f.needsUpdate=true;if(F.im.instanceColor)F.im.instanceColor.needsUpdate=true}}}
// ======================= DRAMA =======================
// The arc of a chapter: a filmed opening with stakes, sights that become evidence, the trial as the climax, and an ending that follows YOUR verdict.
// Era config (all optional): prologue:[{cam,look,to,lookTo,t,d}], sights:[{id,x,z,r,name,t,ev}], crisis.closing:{q,say:{cardId:line}}, crisis.shot:[cam,look,to]
let CINE=null,cineT=0,cineI=0,cineDone=null;
(function(){const css=document.createElement("style");css.textContent=`
#cine{position:fixed;inset:0;z-index:140;pointer-events:none;opacity:0;transition:opacity .5s}#cine.on{opacity:1;pointer-events:auto}
#cine:before,#cine:after{content:"";position:absolute;left:0;right:0;height:5.5%;background:#17140f}#cine:before{top:0}#cine:after{bottom:0}
#cine u{position:absolute;left:0;right:0;bottom:5.5%;height:40%;background:linear-gradient(#17140f00,#17140fcc)}#cine p{position:absolute;left:7%;right:7%;bottom:10%;margin:0;text-align:center;font:500 23px/1.38 Alegreya,Georgia,serif;color:#fffaf0;text-shadow:0 2px 6px #000,0 0 26px #000,0 0 50px #000c;opacity:0;transform:translateY(10px);transition:opacity .7s,transform .7s}#cine p.on{opacity:1;transform:none}
#cine i{position:absolute;right:16px;bottom:1.6%;font:14px Marcellus,serif;color:#fffaf0cc;font-style:normal}
#sight{position:fixed;left:14px;right:14px;top:calc(env(safe-area-inset-top) + 178px);z-index:7;padding:12px 16px;opacity:0;transform:translateY(-14px) scale(.97);transition:all .5s cubic-bezier(.2,1.3,.4,1);pointer-events:none}#sight.on{opacity:1;transform:none}
#sight b{display:block;font:20px Marcellus,serif;color:var(--leaf)}#sight span{display:block;font:16px/1.4 Alegreya,Georgia,serif;margin-top:3px}#sight em{display:block;margin-top:6px;font:14px Marcellus,serif;font-style:normal;color:var(--sky)}
#menuB{min-width:46px}#menuL{position:fixed;right:10px;top:calc(env(safe-area-inset-top) + 62px);z-index:9;display:flex;flex-direction:column;gap:8px;padding:12px;min-width:170px}#menuL.hidden{display:none}
#menuL button{min-height:46px;text-align:left;padding:8px 16px;border-radius:16px;font-size:16px}
#court{position:fixed;inset:0;z-index:205;display:flex;flex-direction:column;justify-content:flex-end;padding:0 12px calc(env(safe-area-inset-bottom) + 12px);pointer-events:none}#court.hidden{display:none}
#court .sheet{pointer-events:auto;padding:16px 16px 14px;text-align:center;font-family:Alegreya,Georgia,serif}#court h2{margin:0 0 4px;font:25px Marcellus,serif;color:var(--ink)}#court .q{font-size:17.5px;line-height:1.4;margin:0 0 10px}
#court .op{display:grid;gap:8px}#court .op button{padding:11px 14px;border-radius:14px;text-align:left;font:16.5px/1.32 Alegreya,Georgia,serif;background:var(--paper);border:1.5px solid #2b3a2f66;color:var(--ink)}#court .op small{display:block;font:12.5px Marcellus,serif;color:var(--sky);margin-bottom:2px}
#court .ur{display:grid;grid-template-columns:1fr 1fr;gap:8px;margin:2px 0 6px}#court canvas{width:100%;height:210px;display:block}#court .n{font:44px/1 Marcellus,serif}#court .n.a{color:#2f7d49}#court .n.b{color:#b0472f}#court .l{font-size:14px;color:var(--dim)}
#court .v{font:24px/1.2 Marcellus,serif;color:var(--ink);min-height:30px;margin:4px 0}#court .x{font-size:17px;line-height:1.42;margin:4px 0 8px}#court .h{font-size:14.5px;color:var(--dim);font-style:italic;margin:0 0 10px}`;document.head.appendChild(css);
 const mk=(id,html,c)=>{const e=document.createElement("div");e.id=id;e.className=c||"";e.innerHTML=html;document.body.appendChild(e);return e};
 mk("cine","<u></u><p></p><i>tap ▸</i>").addEventListener("click",()=>cineNext());mk("sight","","card");mk("court","","hidden");
 // one menu button instead of a row of settings over the sky
 setTimeout(()=>{const top=$("top"),m=mk("menuL","","card hidden"),b=document.createElement("button");b.id="menuB";b.textContent="☰";b.setAttribute("aria-label","Menu");const mv=()=>["erasBtn","snd","artBtn"].forEach(id=>{const e=$(id);if(e&&e.parentNode!==m)m.appendChild(e)});mv();setTimeout(mv,1500);setTimeout(mv,6000);top.appendChild(b);b.onclick=()=>{mv();m.classList.toggle("hidden");Snd.click()};document.addEventListener("pointerdown",e=>{if(!e.target.closest("#menuL,#menuB"))m.classList.add("hidden")});m.addEventListener("click",e=>{if(e.target.id==="erasBtn")m.classList.add("hidden")})},0)})();
// ---- filmed shots: the camera glides from cam to `to`, one line of text each, tap to go on ----
function cine(shots,done){CINE=shots;cineI=-1;cineDone=done;$("cine").classList.add("on");document.body.classList.add("film");mode="cine";cineNext()}
function cineNext(){if(!CINE)return;const p=$("cine").querySelector("p");cineI++;cineT=0;p.classList.remove("on");if(cineI>=CINE.length){CINE=null;$("cine").classList.remove("on");document.body.classList.remove("film");if(player)player.g.visible=true;mode="walk";const d=cineDone;cineDone=null;if(d)d();return}
  const t=CINE[cineI].t;setTimeout(()=>{p.innerHTML=t||"";p.classList.add("on")},cineI?260:500);if(CINE[cineI].s)try{Snd.sting(CINE[cineI].s)}catch(e){}}
function cineTick(dt){if(!CINE)return;const s=CINE[cineI];if(!s)return;cineT+=dt;if(player&&mode==="cine")player.g.visible=!!s.p;const d=s.d||6,u=Math.min(1,cineT/d),e=u*u*(3-2*u),L=(a,b)=>b?a.map((v,i)=>v+(b[i]-v)*e):a,c=L(s.cam,s.to),l=L(s.look,s.lookTo);camera.position.set(c[0],c[1],c[2]);camera.lookAt(l[0],l[1],l[2]);if(cineT>d+1.2&&mode==="cine")cineNext()}
// ---- sights: come close and you have seen it; what you have seen is evidence in an argument ----
let sightT=0;
let hintW=0,goalK="",goalT0=0;function hintTick(dt){{const g=$("goalT"),k=g?g.textContent:"";if(k!==goalK){goalK=k;goalT0=T;document.body.classList.remove("goalMin")}else if(T-goalT0>6)document.body.classList.add("goalMin")}if(hintW<0||mode!=="walk")return;if(plMove>.8)hintW+=dt;if(hintW>2.2){hintW=-1;$("hint").style.transition="opacity .8s";$("hint").style.opacity=0}}
function sightTick(){const S=ERA.sights;if(!S||mode!=="walk"||MS.cur)return;const n=performance.now();if(n-sightT<260)return;sightT=n;st.seenS=st.seenS||{};for(const s of S)if(!st.seenS[s.id]&&Math.hypot(s.x-st.px,s.z-st.pz)<(s.r||9)){st.seenS[s.id]=1;PROFILE.insight=(PROFILE.insight||0)+1;try{updInsight()}catch(e){}save();sightShow(s);break}}
function sightShow(s){const v=$("sight"),k=Object.keys(st.seenS).length;v.innerHTML="<b>"+s.name+"</b><span>"+s.t+"</span><em>"+(s.ev?"✦ Evidence: "+s.ev:"✦ Seen")+" · "+k+" of "+ERA.sights.length+"</em>";v.classList.add("on");Snd.sting("card");buzz(18);clearTimeout(sightShow.t);sightShow.t=setTimeout(()=>v.classList.remove("on"),9000)}
function evFor(cl){const S=ERA.sights;return S&&cl&&cl.ev?S.find(s=>s.id===cl.ev):null}
function buzz(ms){try{navigator.vibrate&&navigator.vibrate(ms)}catch(e){}}
// ---- after the last scene of the story: not the end yet, the crowd decides ----
function dramaHold(){if(!ERA.crisis||!CITS.length||!SW||SW.verdict)return false;st.storyDone=1;st.stage=ERA.endStage||2;save();endTalk();
  setTimeout(()=>{if(SW.clock<=0){swayTrial(false);return}const C=ERA.crisis;$("sight").innerHTML="<b>"+(C.afterT||C.title)+"</b><span>"+(C.after||"Now it is up to the people here. Talk to those who are still against, and change their minds before time runs out.")+"</span><em>⚖ "+SW.clock+" conversations left</em>";$("sight").classList.add("on");Snd.sting("objection");clearTimeout(sightShow.t);sightShow.t=setTimeout(()=>$("sight").classList.remove("on"),11000);updateGoal()},900);return true}
function dramaTarget(){if(!SW||SW.verdict)return null;if(!st.storyDone){const r=questRaw();return r.length&&SW.clock>0&&swayOn()?weakFor(r[0]):null}const raw=questRaw();if(raw.length){const w=weakFor(raw[0]);if(w)return w}let b=null,bd=1e9;for(const c of CITS){if(c.used||c.op>0.25)continue;const d=Math.hypot(c.x-st.px,c.z-st.pz);if(d<bd){bd=d;b=c}}return b}
// ---- the climax: a last word, then the pebbles fall ----
let bribeHit=0;function courtOpen(){const C=ERA.crisis,V=$("court"),tot=C.total||501,ideas=st.cards.filter(k=>C.use[k]);mode="court";["act","buildBtn","stickBase","sway"].forEach(id=>$(id).classList.add("hidden"));document.body.classList.add("film");$("sight").classList.remove("on");
  if(C.court){THR.court=C.court;const n=NPC[C.court.who];if(n){n._cp=[n.g.position.x,n.g.position.z,n.g.rotation.y];n.g.visible=true;n.walk=null;n.g.position.set(C.court.x,floorAt(C.court.x,C.court.z),C.court.z);n.g.rotation.y=C.court.a}CITS.forEach(c=>c.g.visible=false)}if(C.shot){CINE=[{cam:C.shot[0],look:C.shot[1],to:C.shot[2],d:26}];cineI=0;cineT=0}if(player)player.g.visible=!C.shot;V.classList.remove("hidden");
  const K=C.closing;let bonus=0,said="";bribeHit=0;CITS.forEach(c=>{const m=(st.cit||{})[c.i];if(m&&m.bribed&&Math.random()<.35)bribeHit+=25});
  const count=()=>{const a=Math.max(8,Math.min(tot-8,swayVotes()+bonus-bribeHit));courtCount(a,tot,said)};
  if(!K||!ideas.length){V.innerHTML='<div class="sheet card"><h2>'+C.title+'</h2><p class="q">'+C.call+'</p><button class="big" id="coGo">Watch the count</button></div>';$("coGo").onclick=count;return}
  if(K.open&&!courtOpen.o){courtOpen.o=1;V.innerHTML='<div class="sheet card"><h2>'+C.title+'</h2><p class="q">'+K.open+'</p><button class="big" id="coSp">Speak</button></div>';$("coSp").onclick=()=>courtOpen();return}courtOpen.o=0;
  V.innerHTML='<div class="sheet card"><h2>'+C.title+'</h2><p class="q">'+K.q+'</p>'+(()=>{const H=holdouts();return H.length?'<div class="hold">'+H.map(c=>'<div><b>'+c.name+'</b> “'+c.claim.t+'”</div>').join('')+'</div>':''})()+'<div class="op">'+ideas.map(k=>'<button data-k="'+k+'"><small>✦ '+CARDS[k].title+'</small>“'+(K.say[k]||C.use[k].ask)+'”</button>').join("")+'</div></div>';
  uiShown();if(st.closed&&ideas.includes(st.closed)){const sh=0;courtCount(Math.max(8,Math.min(tot-8,swayVotes()+(st.closeB||0)-bribeHit)),tot,"");return}V.querySelectorAll("[data-k]").forEach(b=>b.onclick=()=>{const k=b.dataset.k,left=holdouts(),share=left.length?left.filter(c=>c.claim&&c.claim.weak===k).length/left.length:0.4;bonus=share>.42?Math.round(tot*.03):share>.2?Math.round(tot*.016):0;said=k;st.closed=k;st.closeB=bonus;save();Snd.chime(1);buzz(25);
    V.innerHTML='<div class="sheet card"><h2>'+(share>0.42?"That reached them":share>0.2?"Some of them lean in":"Few of them were asking that")+'</h2><p class="q">'+(share>0.42?"It answers what most of those still against were thinking. "+bonus+" "+C.noun+" change their minds as they stand up.":share>0.2?"It speaks to a part of them: "+bonus+" "+C.noun+" change their minds.":"Those still against had other reasons. Nobody moves.")+'</p><button class="big" id="coGo">Watch the count</button></div>';$("coGo").onclick=count})}
function courtCount(a,tot,said){const C=ERA.crisis,V=$("court"),b=tot-a;V.innerHTML='<div class="sheet card"><p class="q" id="coQ">'+C.count+'</p><div class="ur"><div><div class="n a" id="coA">0</div><div class="l">'+C.cause+'</div></div><div><div class="n b" id="coB">0</div><div class="l">'+(C.against||"against")+'</div></div></div><canvas width="720" height="420"></canvas><div class="v" id="coV"></div><div class="x" id="coX"></div><div class="h" id="coH"></div><div id="coBt"></div></div>';
  const cv=V.querySelector("canvas"),g=cv.getContext("2d"),P=[],pile=[0,0],T0=performance.now();
  // the order the pebbles come out: shuffled, so the lead changes hands; the last nine drop one at a time
  const ord=[];for(let i=0;i<a;i++)ord.push(0);for(let i=0;i<b;i++)ord.push(1);for(let i=ord.length-1;i>0;i--){const j=Math.floor(Math.random()*(i+1));[ord[i],ord[j]]=[ord[j],ord[i]]}
  let n=0,A=0,B=0,acc=0,last=T0,done=false;const urn=(x,col)=>{g.fillStyle=col;g.beginPath();g.moveTo(x-84,190);g.bezierCurveTo(x-120,250,x-110,370,x-58,404);g.lineTo(x+58,404);g.bezierCurveTo(x+110,370,x+120,250,x+84,190);g.closePath();g.fill();g.fillStyle="#0003";g.beginPath();g.ellipse(x,190,84,17,0,0,6.3);g.fill();g.strokeStyle="#fff6";g.lineWidth=5;g.beginPath();g.moveTo(x-96,262);g.lineTo(x+96,262);g.moveTo(x-103,286);g.lineTo(x+103,286);g.stroke()};
  const step=now=>{const dt=Math.min(.05,(now-last)/1000);last=now;const el=(now-T0)/1000,rem=ord.length-n;acc+=dt*(rem>120?70+el*38:rem>9?46:rem>0?1.7:0);while(acc>=1&&n<ord.length){acc--;const s=ord[n++];s?B++:A++;P.push({x:(s?540:180)+(Math.random()-.5)*60,y:-20-Math.random()*40,v:180,s});if(n%3===0||rem<=9){Snd.tick()}if(rem<=9){Snd.thud();buzz(12)}}
    $("coA").textContent=A;$("coB").textContent=B;g.clearRect(0,0,720,420);for(const p of P){p.v+=1500*dt;p.y+=p.v*dt;g.fillStyle=p.s?"#8a5a30":"#b98a4a";g.beginPath();g.ellipse(p.x,p.y,10,8,0,0,6.3);g.fill()}for(let i=P.length-1;i>=0;i--)if(P[i].y>188)P.splice(i,1);urn(180,"#3f8a5a");urn(540,"#a8563c");
    if(n<ord.length||P.length){if(!$("court").classList.contains("hidden"))requestAnimationFrame(step);return}if(!done){done=true;setTimeout(()=>courtEnd(a,tot),700)}};requestAnimationFrame(step);cv.onclick=()=>{while(ord.length-n>9){ord[n++]?B++:A++}}}
function courtEnd(a,tot){const C=ERA.crisis,b=tot-a,r=C.verdicts.find(x=>a/tot>=x.min)||C.verdicts[C.verdicts.length-1];SW.verdict=r.flag;SW.votes=a;PROFILE.runs=PROFILE.runs||{};PROFILE.runs[ERA.key]=(PROFILE.runs[ERA.key]||0)+1;PROFILE.flags=PROFILE.flags||{};PROFILE.flags[ERA.key]={flag:r.flag,title:r.title,good:r.good?1:0,votes:a,total:tot};
  const gain=r.insight==null?1:r.insight;PROFILE.insight=(PROFILE.insight||0)+gain;homeStones(4+gain);try{updInsight()}catch(e){}save();Snd.tension(0);Snd.sting(r.good?"win":"lose");buzz(r.good?[30,60,30,60,90]:[160]);CITS.forEach(c=>{c.state="greet";c.prev="stand";c.gT=7;citAct(c,(c.op>0)===!!r.good?"cheer":"angry")});
  $("court").querySelector("canvas").style.display="none";$("coQ").textContent="";$("coV").textContent=r.title;$("coX").textContent=r.text.replace("{a}",a).replace("{b}",b);const d=st.deeds||{},w=[];if(d.hit)w.push("struck "+d.hit);if(d.steal)w.push("picked "+d.steal+(d.steal>1?" purses":" purse"));if(d.bribe)w.push("paid for "+d.bribe+(d.bribe>1?" voices":" voice"));if(d.give)w.push("gave "+d.give+(d.give>1?" gifts":" gift"));
  {const P=[];const lo=CITS.filter(c=>c.op<.25&&c.name&&c.claim).sort((x,y)=>y.op-x.op).slice(0,2);if(SW.clock>=3&&!r.good)P.push("You left "+SW.clock+" conversations unused.");if(bribeHit)P.push("Someone shouted that votes had been bought. It cost you "+bribeHit+".");lo.forEach(c=>P.push("<b>"+c.name+"</b> stayed against: “"+c.claim.t+"” “"+(CARDS[c.claim.weak]||{}).title+"” might have reached them."));$("coX").innerHTML+=(P.length?"<br><span class=\"why\">"+P.join("<br>")+"</span>":"")}$("coH").textContent=(w.length?"On the way here you "+w.join(", ")+". ":"")+(C.history||"");$("coBt").innerHTML='<button class="big" id="coOk">'+(st.storyDone?"What happened next":"Continue")+'</button>';$("coOk").onclick=()=>{CINE=null;$("court").classList.add("hidden");if(C.court){THR.court=null;const n=NPC[C.court.who];if(n&&n._cp){n.g.position.set(n._cp[0],0,n._cp[1]);n.g.rotation.y=n._cp[2]}CITS.forEach(c=>c.g.visible=true)}document.body.classList.remove("film");if(player)player.g.visible=true;mode="walk";$("buildBtn").classList.remove("hidden");$("stickBase").classList.remove("hidden");updateGoal();const E=C.fin&&(r.good?C.fin.good:C.fin.bad);if(st.storyDone&&!st.ended){if(E){if(C.fin.at){const n=NPC[C.court.who];n.walk=null;n.g.visible=true;n.g.position.set(C.fin.at[0],floorAt(C.fin.at[0],C.fin.at[1]),C.fin.at[1]);n.g.rotation.y=C.fin.at[2]}cine(E,()=>endGame())}else endGame()}}}
function dramaEndItems(){const f=(PROFILE.flags||{})[ERA.key],C=ERA.crisis;if(!f||!C)return ERA.endItems;const r=C.verdicts.find(v=>v.flag===f.flag);return [["In your "+(ERA.place||"telling"),"<b>"+f.title+".</b> "+(r?r.text.replace("{a}",f.votes).replace("{b}",f.total-f.votes):"")]].concat([["<b style='color:var(--sky)'>In the history books</b>",""]],ERA.endItems)}
// nobody may stand with the back of their head in the lens while others talk
function occTick(){if(nearCit&&(nearClaim||(typeof nearAct!=='undefined'&&nearAct))){const k=nearClaim?Math.hypot(nearClaim.front.x-st.px,nearClaim.front.z-st.pz):1.2;if(k<1.7&&Math.hypot(nearCit.x-st.px,nearCit.z-st.pz)>1.25)nearCit=null}const on=!window.__camO&&(mode==="talk"||mode==="sway"||mode==="court"||mode==="creator"||mode==="title"),R=mode==="creator"?4.6:mode==="title"?1.7:1.35,cp=camera.position;const f=(n,g,x,z)=>{const d=Math.hypot(cp.x-x,cp.z-z);if(on&&d<R&&n!==focus&&!(DUEL&&n===duelNpc())&&g.visible){g.visible=false;n._occ=1}else if(n._occ&&(!on||d>R+.2)){g.visible=true;n._occ=0}};for(const id in NPC)f(NPC[id],NPC[id].g,NPC[id].g.position.x,NPC[id].g.position.z);for(const c of CITS)if(c!==swT)f(c,c.g,c.x,c.z)}
// ---- a floating mark over sights you have not seen, so exploring has something to walk toward ----
let SMK=null;function sightMarks(){const S=ERA.sights;if(!S)return;if(!SMK){const c=document.createElement("canvas");c.width=c.height=128;const g=c.getContext("2d");g.fillStyle="#fbf6e9";g.strokeStyle="#2b3a2f";g.lineWidth=6;g.beginPath();g.arc(64,64,48,0,6.3);g.fill();g.stroke();g.fillStyle="#3a78b8";g.beginPath();for(let i=0;i<8;i++){const a=i*Math.PI/4-Math.PI/2,r=i%2?11:36;g.lineTo(64+Math.cos(a)*r,64+Math.sin(a)*r)}g.closePath();g.fill();const t=new THREE.CanvasTexture(c);t.encoding=THREE.sRGBEncoding;
    SMK=S.map(s=>{const m=new THREE.Sprite(new THREE.SpriteMaterial({map:t,transparent:true,depthWrite:false,fog:false,toneMapped:false}));m.position.set(s.x,floorAt(s.x,s.z)+3.4,s.z);m.raycast=()=>{};scene.add(m);return [m,s]})}
  for(const [m,s] of SMK){const d=Math.hypot(s.x-st.px,s.z-st.pz),on=mode==="walk"&&!(st.seenS||{})[s.id]&&d<75;m.visible=on;if(on){const k=Math.min(2.4,.7+d*.024);m.scale.set(k,k,1);m.position.y=floorAt(s.x,s.z)+3+Math.sin(T*2+s.x)*.18+d*.02;m.material.opacity=Math.min(1,(76-d)/14)}}}
// which open mind fits the idea you have not tried yet
function weakFor(k){let b=null,bd=1e9;for(const c of CITS){if(c.used||c.op>.25||!c.claim||c.claim.weak!==k)continue;const d=Math.hypot(c.x-st.px,c.z-st.pz);if(d<bd){bd=d;b=c}}return b}
// panels ignore the tail of the tap that opened them
let UIT=0;function uiShown(){UIT=performance.now()}
document.addEventListener("click",e=>{if(performance.now()-UIT<330&&e.isTrusted&&e.target.closest&&e.target.closest("#verbV,#swayV,#duel,#court")){e.stopPropagation();e.preventDefault()}},true);
// a duel in the open is heard by the whole square
function duelSwing(k){if(!SW||SW.verdict||!CITS.length)return "✦ +3 insight · duel won";const b=swayVotes();CITS.forEach(c=>{c.op=Math.max(-1,Math.min(.6,c.op+k));SW.ops[c.i]=c.op});swayHud();save();const g=swayVotes()-b;return "✦ The crowd heard that: +"+g+" "+ERA.crisis.noun+" · +3 insight"}
// the last question gets an answer from you, and an answer back
function endAsk(){const q=$("endV").querySelector(".q");if(!q||!ERA.endA||q.dataset.on)return;q.dataset.on=1;const b=document.createElement("div");b.className="endA";b.innerHTML=ERA.endA.map((a,i)=>'<button data-i="'+i+'">'+a[0]+'</button>').join("");q.after(b);
  b.querySelectorAll("button").forEach(x=>x.onclick=()=>{const a=ERA.endA[+x.dataset.i];PROFILE.answers=PROFILE.answers||{};PROFILE.answers[ERA.key]=a[0];save();b.innerHTML="<p><b>You:</b> "+a[0]+".</p><p>"+a[1]+"</p>"})}
// the five who are most set against you: shown before you speak, and the ones your speech is measured on
function holdouts(){return CITS.filter(c=>c.op<.25&&c.claim&&c.name).sort((a,b)=>a.op-b.op).slice(0,5)}
// ======================= PROPS =======================
// Meshy-made trees, houses and vehicles, scattered where the hand-built scene leaves room.
// Era config (optional override): props:[[model,height,count,radius,zone]]  zone: "edge" (houses) | "any"
const PROPSETS={athens:[["p_house_greek",5,3,2.6,"edge"],["p_house_greek",8.5,7,2.6,"far"],["p_olive",4.2,4,0.7,"any"],["p_cypress",6.5,3,0.6,"edge"],["p_cart",1.7,1,1.3,"any"]],
 liang:[["p_house_liang",8.84,9,2.8,"far"],["p_pine_cn",5.5,4,0.7,"any"],["p_cart",1.7,1,1.3,"any"]],
 rome:[["p_tent_roman",3.2,4,2.2,"edge"],["p_cypress",6.5,2,0.6,"edge"],["p_oak",5.5,2,0.8,"edge"],["p_cart",1.7,2,1.3,"any"]],
 cordoba:[["p_house_cordoba",9.35,9,2.7,"far"],["p_palm",6.5,4,0.5,"any"],["p_olive",4,2,0.7,"any"],["p_cart",1.7,1,1.3,"any"]],
 konigsberg:[["p_house_konig",11.049999999999999,9,2.7,"far"],["p_oak",5.5,4,0.8,"any"],["p_carriage",2.4,1,1.6,"any"]],
 paris1791:[["p_house_paris",12.75,9,2.4,"far"],["p_oak",5.5,3,0.8,"any"],["p_carriage",2.4,2,1.6,"any"],["p_cart",1.7,1,1.3,"any"]],
 paris1943:[["p_house_paris",12.75,9,2.4,"far"],["p_car_1943",1.6,2,1.7,"any"]],
 jerusalem:[["p_house_jeru",9.35,9,2.7,"far"],["p_palm",6.5,2,0.5,"any"],["p_cypress",6.5,2,0.6,"edge"],["p_olive",4,1,0.7,"any"],["p_car_1961",1.45,2,1.6,"any"]],
 today:[["p_house_today",11.9,9,2.8,"far"],["p_oak",5.5,4,0.8,"any"],["p_car_today",1.5,3,1.6,"any"]]};
const PROPS=[];
function spawnProps(){const list=ERA.props||PROPSETS[ERA.key];if(!list)return;let seed=7+ERA.key.length*131;const R=()=>(seed=(seed*16807)%2147483647)/2147483647;
  const keep=[[ERA.start[0],ERA.start[1],5]];(ERA.npcs||[]).forEach(n=>keep.push([n.x,n.z,3.5]));(ERA.claims||[]).forEach(n=>keep.push([n.x,n.z,3]));(ERA.activities||[]).forEach(n=>keep.push([n.x,n.z,3]));((ERA.citizens||{}).spots||[]).forEach(p=>keep.push([p[0],p[1],2.2]));
  const free=(x,z,r)=>{if(keep.some(k=>Math.hypot(x-k[0],z-k[1])<k[2]+r))return false;if(floorAt(x,z)!==0)return false;for(let a=0;a<6.28;a+=0.52)for(const q of [r,r*0.5])if(blocked(x+Math.cos(a)*q,z+Math.sin(a)*q)||floorAt(x+Math.cos(a)*q,z+Math.sin(a)*q)!==0)return false;return !blocked(x,z)};
  const spots=[];list.forEach(([m,h,n,r,zone])=>{for(let i=0;i<n;i++){let ok=null;for(let t=0;t<60&&!ok;t++){let x,z;if(zone==="far"){const a=(i+R()*0.6)/n*6.283,d=46+R()*16;ok=[Math.cos(a)*d,Math.sin(a)*d];break}if(zone==="edge"){const a=R()*6.283,d=19+R()*7;x=Math.cos(a)*d;z=Math.sin(a)*d*0.95}else{x=(R()*2-1)*17;z=(R()*2-1)*17}if(free(x,z,r))ok=[x,z]}
      if(!ok)continue;if(zone!=="far"){keep.push([ok[0],ok[1],r+0.8]);colliders.circ.push([ok[0],ok[1],r*0.8])}spots.push([m,h,ok[0],ok[1],zone!=="any"?Math.atan2(-ok[0],-ok[1])+(R()-0.5)*0.4:R()*6.283,r])}});
  spots.forEach(([m,h,x,z,ry,r])=>getModel(m).then(g=>{const o=g.scene.clone(true),bb=new THREE.Box3().setFromObject(o),s=h/Math.max(0.01,bb.max.y-bb.min.y),hold=new THREE.Group();
    o.scale.multiplyScalar(s);o.position.set(-(bb.min.x+bb.max.x)/2*s,-bb.min.y*s,-(bb.min.z+bb.max.z)/2*s);o.traverse(q=>{if(q.isMesh){q.castShadow=true;q.receiveShadow=true;if(q.material){q.material.metalness=0;q.material.roughness=0.85}}});
    hold.add(o);hold.position.set(x,0,z);hold.rotation.y=ry;scene.add(hold);PROPS.push({m,g:hold,x,z,r})}).catch(e=>console.warn("prop",m,e)))}
// ======================= SOLID GROUND PLAN =======================
// m/col_<era>.json is a map of everything solid between knee and chest height, measured from the world's own geometry (tools/bake_col.py).
// It is used on top of the hand-set colliders, for the player, the townspeople and the crowd.
const SOL={b:null,x:0,z:0,n:0,m:0,s:.2};
function solLoad(){if(window.__nocol)return;fetch("m/col_"+ERA.key+".json").then(r=>r.ok?r.json():null).then(j=>{if(!j)return;const dec=d=>{const t=atob(d),b=new Uint8Array(j.n*j.m);let o=0,v=0,i=0;while(i<t.length){let k=0,sh=0,c;do{c=t.charCodeAt(i++);k|=(c&127)<<sh;sh+=7}while(c&128);if(v)b.fill(1,o,o+k);o+=k;v^=1}return b};Object.assign(SOL,j,{b:dec(j.d),h:j.h?dec(j.h):null,d:0})}).catch(()=>{})}
function solAt(x,z,r){const S=SOL;if(!S.b)return false;const s=S.s,i0=Math.max(0,Math.floor((x-r-S.x)/s)),i1=Math.min(S.n-1,Math.floor((x+r-S.x)/s)),j0=Math.max(0,Math.floor((z-r-S.z)/s)),j1=Math.min(S.m-1,Math.floor((z+r-S.z)/s));
  for(let j=j0;j<=j1;j++)for(let i=i0;i<=i1;i++)if(S.b[j*S.n+i]){const cx=S.x+i*s,cz=S.z+j*s,dx=x-Math.max(cx,Math.min(x,cx+s)),dz=z-Math.max(cz,Math.min(z,cz+s));if(dx*dx+dz*dz<r*r)return true}return false}
function solPush(x,z,r){const S=SOL;if(!S.b)return[x,z];const s=S.s;
  if(solAt(x,z,.001)){for(let R=s;R<1.6;R+=s)for(let a=0;a<16;a++){const X=x+Math.cos(a*.3927)*R,Z=z+Math.sin(a*.3927)*R;if(!solAt(X,Z,.06)){x=X;z=Z;R=9;break}}}
  for(let k=0;k<5;k++){const i0=Math.max(0,Math.floor((x-r-S.x)/s)),i1=Math.min(S.n-1,Math.floor((x+r-S.x)/s)),j0=Math.max(0,Math.floor((z-r-S.z)/s)),j1=Math.min(S.m-1,Math.floor((z+r-S.z)/s));let best=r,bx=0,bz=0;
    for(let j=j0;j<=j1;j++)for(let i=i0;i<=i1;i++)if(S.b[j*S.n+i]){const cx=S.x+i*s,cz=S.z+j*s,dx=x-Math.max(cx,Math.min(x,cx+s)),dz=z-Math.max(cz,Math.min(z,cz+s)),d=Math.hypot(dx,dz);if(d<best&&d>1e-4){best=d;bx=dx/d;bz=dz/d}}
    if(best>=r)break;x+=bx*(r-best);z+=bz*(r-best)}return[x,z]}
// a step towards a target that goes round things and people instead of into them; returns a direction, or null when there is no way
function citSteer(c,ux,uz){const free=(x,z)=>{if(blocked(x,z)||Math.hypot(x-st.px,z-st.pz)<.7||(citNpc(x,z,.75)&&!citNpc(c.x,c.z,.75)))return false;for(const o of CITS)if(o!==c&&Math.hypot(o.x-x,o.z-z)<.62&&Math.hypot(o.x-c.x,o.z-c.z)>Math.hypot(o.x-x,o.z-z))return false;return true};
  const sd=c.sd||(c.sd=c.i%2?1:-1);for(const a of [0,.45*sd,.9*sd,-.45*sd,-.9*sd,1.4*sd,-1.4*sd]){const s=Math.sin(a),k=Math.cos(a),x=ux*k-uz*s,z=uz*k+ux*s;if(free(c.x+x*.3,c.z+z*.3)&&free(c.x+x*.65,c.z+z*.65)){if(a*sd<0)c.sd=-sd;return[x,z]}}return null}
// nobody stands inside anybody else: overlapping people are eased apart
function apartTick(dt){const L=[],k=Math.min(1,dt*7);for(const c of CITS)if(c.state!=="down"&&c.state!=="held")L.push([c.x,c.z,.31,1,c]);const nc=L.length;
  for(const id in NPC){const n=NPC[id];if(n&&n.g.visible)L.push([n.g.position.x,n.g.position.z,.34,0,n])}
  if(!THR.court)for(const p of THR.p)if(p.x!==undefined&&!p.run&&!p.air&&!p.away)L.push([p.x+p.ox,p.z+p.oz,.27,2,p]);
  L.push([st.px,st.pz,.3,0,null]);
  for(let i=0;i<L.length;i++){const a=L[i];for(let j=i+1;j<L.length;j++){const b=L[j];if(!a[3]&&!b[3])continue;const dx=a[0]-b[0],dz=a[1]-b[1],m=a[2]+b[2];if(Math.abs(dx)>m||Math.abs(dz)>m)continue;const d=Math.hypot(dx,dz)||.01;if(d>=m)continue;
    const f=(m-d)*k/(a[3]&&b[3]?2:1);if(a[3]){a[0]+=dx/d*f;a[1]+=dz/d*f;a[5]=1}if(b[3]){b[0]-=dx/d*f;b[1]-=dz/d*f;b[5]=1}}}
  for(const a of L){if(!a[3])continue;if(a[3]===2&&!a[5]&&!solAt(a[0],a[1],.2))continue;if(a[3]===1&&!a[5])continue;const q=solPush(a[0],a[1],.22);
    if(a[3]===1){a[4].x=q[0];a[4].z=q[1]}else{const p=a[4];p.ox+=Math.max(-.06,Math.min(.06,q[0]-p.x-p.ox));p.oz+=Math.max(-.06,Math.min(.06,q[1]-p.z-p.oz))}}}
// the shared standing clip looks round with the whole neck (130 degrees each way in four seconds); a quarter of that is a person at ease
function calmIdle(g){(g.animations||[]).forEach(c=>{if(c.calm||c.name!=="idle")return;c.calm=1;const a=new THREE.Quaternion(),b=new THREE.Quaternion();c.tracks.forEach(t=>{if(/\.position$/.test(t.name)){const v=t.values,n=v.length/3;for(let k=0;k<3;k++){let m=0;for(let i=0;i<n;i++)m+=v[i*3+k]/n;for(let i=0;i<n;i++)v[i*3+k]=m+(v[i*3+k]-m)*.2}return}if(!/\.quaternion$/.test(t.name))return;const v=t.values;let x=0,y=0,z=0,w=0;for(let i=0;i<v.length;i+=4){const s=v[i]*v[0]+v[i+1]*v[1]+v[i+2]*v[2]+v[i+3]*v[3]<0?-1:1;x+=v[i]*s;y+=v[i+1]*s;z+=v[i+2]*s;w+=v[i+3]*s}a.set(x,y,z,w).normalize();
  for(let i=0;i<v.length;i+=4){b.set(v[i],v[i+1],v[i+2],v[i+3]);const q=a.clone().slerp(b,.2);v[i]=q.x;v[i+1]=q.y;v[i+2]=q.z;v[i+3]=q.w}})});return g}
// ---------- a head turned towards you: added after the clip, taken off again before the next frame, and never faster than a neck ----------
function headOff(n,h){if(n.hq){h.quaternion.copy(n.hq);n.hq=null}}
function headOn(n,h,want,dt){if(Math.abs(want)>1.9)want=0;want=Math.max(-.65,Math.min(.65,want));let d=(want-(n.lk||0))*Math.min(1,dt*3.5);d=Math.max(-1.8*dt,Math.min(1.8*dt,d));n.lk=(n.lk||0)+d;if(Math.abs(n.lk)>.01){n.hq=h.quaternion.clone();h.rotateY(n.lk)}}
// ---------- hands: push and hit whoever is in front of you ----------
let HB=null;
function handTarget(all){let b=null,bd=1.9;const f=(x,z,c,k)=>{const dx=x-st.px,dz=z-st.pz,d=Math.hypot(dx,dz);if(d>=bd)return;if(d>.6&&(dx*Math.sin(facing)+dz*Math.cos(facing))/d<.1)return;bd=d;b={c,k,x,z}};
  for(const c of CITS)if(c.state!=="down"&&c.state!=="held")f(c.x,c.z,c,0);if(all)for(const id in NPC){const n=NPC[id];if(n&&n.g.visible&&!n.walk&&!n.sell)f(n.g.position.x,n.g.position.z,n,3)}for(const p of THR.p)if(p.x!==undefined&&!p.air)f(p.x+p.ox,p.z+p.oz,p,1);if(all){for(const o of LF.things)if(o.g.visible)f(o.x,o.z,o,5);for(const a of MS.A)if(a.can&&!a.air)f(a.x,a.z,a,6)}if(typeof MS!=="undefined"&&MS.th)f(MS.th.x,MS.th.z,MS.th,4);if(typeof MP!=="undefined")for(const q in MP.all)f(MP.all[q].x,MP.all[q].z,MP.all[q],2);return b}
function handDo(hit){if(LF.h){liftThrow(0);return}const t=handTarget(),a=t?Math.atan2(t.x-st.px,t.z-st.pz):facing;if(!t){plAct(hit?"punch":"push",a);return}
  if(t.k>=5){plAct(hit?"punch":"push",a);Snd.thud();if(t.k===5){const o={k:5,c:t.c,X:t.c.x,Y:t.c.g.position.y+.1,Z:t.c.z,R:0,T:0,hard:1,vx:Math.sin(a)*2.6,vz:Math.cos(a)*2.6,vy:1.4,t:0};LF.fly.push(o)}return}
  if(!t.k){if(hit)lifeHit(t.c);else{verbDo(t.c,"push")}return}
  if(t.k===4){plAct(hit?"punch":"push",a);Snd.thud();t.c.stun=1.3;t.c.v=0;msSay(t.c,"Ow!",1.2);return}
  if(t.k===2){plAct(hit?"punch":"push",a);Snd.thud();mpSend({k:"kn",to:t.c.id,h:hit?1:0,a:+a.toFixed(2)});return}
  plAct(hit?"punch":"push",a);const p=t.c,f=hit?2.6:3.4;setTimeout(()=>{p.kx=Math.sin(a)*f;p.kz=Math.cos(a)*f;Snd.thud()},140);if(ERA.life){wayAdd("fist",1);lifeFame(hit?5:2,false,1)}
  const s=hit?["Aah!","Help!","What did I do?"]:["Hey!","Watch it!","No need to push!"];if(performance.now()-(handDo.t||0)>1500){handDo.t=performance.now();flash("“"+s[Math.floor(Math.random()*3)]+"”")}}
function handTick(dt){for(const p of THR.p)if(p.kx||p.kz){p.ox+=p.kx*dt;p.oz+=p.kz*dt;const q=1-Math.min(1,dt*6);p.kx*=q;p.kz*=q;if(Math.hypot(p.kx,p.kz)<.05)p.kx=p.kz=0}
  if(!HB){HB=document.createElement("div");HB.id="handB";HB.innerHTML='<button id="liftB" aria-label="Lift">🙌</button><button id="hitB" aria-label="Hit">👊</button><button id="pushB" aria-label="Push">✋</button>';document.body.appendChild(HB);
    const go=(id,h)=>document.getElementById(id).addEventListener("pointerdown",e=>{e.preventDefault();e.stopPropagation();if(mode==="walk")handDo(h)});go("hitB",1);go("pushB",0);$("liftB").addEventListener("pointerdown",e=>{e.preventDefault();e.stopPropagation();liftDo()});addEventListener("keydown",e=>{if(mode!=="walk"||e.repeat||/INPUT|TEXTAREA/.test(e.target.tagName))return;if(e.key==="f"||e.key==="F")handDo(1);if(e.key==="g"||e.key==="G")handDo(0);if(e.key==="r"||e.key==="R")liftDo()})}
  if(!ERA.life)plActTick(dt);liftTick(dt);
  handTick.k=((handTick.k||0)+1)%6;if(!handTick.k){const on=mode==="walk"&&!CLASSROOM&&(!!LF.h||!!handTarget(1));if(on!==HB.on){HB.on=on;HB.classList.toggle("on",on)}}
  const s=player&&player.g.userData.blob;if(s){s.position.y=.025-JMP.y;const k=1/(1+JMP.y*.7),b=s.userData.r||(s.userData.r=s.scale.x);s.scale.set(b*k,b*k,1)}}
// the far hills stay outside the town: any big terrain mesh is pressed flat under the walkable area
function flatHills(){const B=ERA.walkBox;if(!B)return;scene.updateMatrixWorld(true);const v=new THREE.Vector3(),I=new THREE.Matrix4();scene.traverse(m=>{if(!m.isMesh||m.userData.flat||m.isInstancedMesh)return;const g=m.geometry,P=g.attributes.position;if(!P||P.count<1500||P.count>60000)return;if(!g.boundingBox)g.computeBoundingBox();const b=g.boundingBox;if([b.max.x-b.min.x,b.max.y-b.min.y,b.max.z-b.min.z].filter(q=>q>500).length!==2||ERA.key==="athens")return;m.userData.flat=1;I.copy(m.matrixWorld).invert();let n=0;
  for(let i=0;i<P.count;i++){v.fromBufferAttribute(P,i).applyMatrix4(m.matrixWorld);const dx=Math.max(B[0]-14-v.x,v.x-B[1]-14,0),dz=Math.max(B[2]-14-v.z,v.z-B[3]-14,0),t=Math.min(1,Math.hypot(dx,dz)/80),k=t*t*(3-2*t);if(k<1&&v.y>-.12){v.y=-.12+(v.y+.12)*k;v.applyMatrix4(I);P.setXYZ(i,v.x,v.y,v.z);n++}}
  if(n){P.needsUpdate=true;g.computeVertexNormals();g.computeBoundingBox();g.computeBoundingSphere()}})}
solLoad();flatHills();setTimeout(flatHills,1500);

// the camera stays on this side of the wall: walk from the player towards it through the map of what stands at eye height
let camK=1;function camClear(x,y,z,p){const H=SOL.h;let k=1;if(H){const dx=p.x-x,dz=p.z-z,L=Math.hypot(dx,dz),n=Math.ceil(L/.12);let hit=0;for(let i=3;i<=n;i++){const u=i/n,c=Math.floor((x+dx*u-SOL.x)/SOL.s),r=Math.floor((z+dz*u-SOL.z)/SOL.s);if(c>=0&&r>=0&&c<SOL.n&&r<SOL.m&&H[r*SOL.n+c]){if(++hit>1){k=Math.max(.28,(i-3)/n);break}}else hit=0}}camK+=(k-camK)*(k<camK?.35:.045);if(camK<.995){p.x=x+(p.x-x)*camK;p.z=z+(p.z-z)*camK;p.y=y+(p.y-y)*(camK*.55+.45)}}
// ======================= PLAY TOGETHER =======================
// Up to six phones in one room. The phones talk to each other directly (WebRTC); the free public PeerJS service only introduces them.
// One player opens the room and passes the others' messages on. There is no free text: people wave, point and use ready-made lines.
// Shared: where everyone is, jumping, pushing and hitting, what is built, and who in the town has been won over.
const MP={peer:null,host:false,code:null,me:null,all:{},conns:{},up:null,t:0,ops:{},on:false,guest:false,try:0};
const MPN=["Owl","Fox","Heron","Otter","Hare","Lynx","Finch","Bear","Swift","Crane"],MPA=["Curious","Bold","Quiet","Clever","Merry","Stubborn","Gentle","Swift","Honest","Dreamy"],MPL=["👋 Hello!","👉 Come with me","⚔ Let’s argue with them","🏛 Let’s build here","👏 Well done!","🤔 Hmm…","😂","❤️"],MPC=["#d0503f","#2f7fb8","#3f9a55","#b8860b","#8a4fb0","#d0709a"];
const mpNum=(v,a,b)=>typeof v==="number"&&isFinite(v)?Math.max(a,Math.min(b,v)):0,mpStr=(v,n)=>String(v==null?"":v).replace(/[^\p{L}\p{N} ’'-]/gu,"").slice(0,n);
function mpNick(){if(!PROFILE.nick){PROFILE.nick=MPA[Math.random()*MPA.length|0]+" "+MPN[Math.random()*MPN.length|0];save()}return PROFILE.nick}
function mpLib(){return window.Peer?Promise.resolve():new Promise((ok,no)=>{const s=document.createElement("script");s.src="vendor/peerjs/peerjs.min.js";s.onload=ok;s.onerror=()=>no(new Error("lib"));document.head.appendChild(s)})}
function mpOpt(){return Object.assign({debug:0},window.__peer||{})}
function mpSay(t){const s=$("mpS");if(s)s.textContent=t}
function mpNewCode(){const A="ABCDEFGHJKLMNPQRSTUVWXYZ23456789",r=crypto.getRandomValues(new Uint8Array(6));return[...r].map(v=>A[v%32]).join("")}
async function mpHost(code,n){mpStop();MP.host=true;MP.code=code||mpNewCode();MP.me="h";mpSay("Opening a room…");try{await mpLib()}catch(e){mpSay("Could not load. Check your connection.");return}
  const p=MP.peer=new Peer("tturning-"+MP.code,mpOpt());p.on("open",()=>{MP.on=true;mpKeep();mpDraw()});
  p.on("connection",c=>{if(Object.keys(MP.conns).length>=5){c.on("open",()=>{c.send({k:"full"});setTimeout(()=>c.close(),400)});return}const id="g"+(MP.n=(MP.n||0)+1);
    c.on("open",()=>{MP.conns[id]=c;c.send({k:"hi",id,page:mpPage(),b:placed.slice(0,400).map(mpPack),ops:MP.ops});mpHello(c);for(const q in MP.all){const a=MP.all[q];c.send({k:"who",f:q,n:a.n,m:a.m,l:a.l})}});
    c.on("data",d=>{if(!d||typeof d!=="object"||!MP.conns[id])return;const now=performance.now();if(now-(c._t||0)>1000){c._t=now;c._n=0}if(++c._n>80)return;d.f=id;mpGot(d);for(const q in MP.conns)if(q!==id)mpTo(MP.conns[q],d)});
    c.on("close",()=>{delete MP.conns[id];mpGone(id);for(const q in MP.conns)mpTo(MP.conns[q],{k:"bye",f:id})})});
  p.on("error",e=>{if(e.type==="unavailable-id"){if((n||0)<10&&code){mpSay("Opening the room again…");setTimeout(()=>mpHost(code,(n||0)+1),1500)}else mpHost()}else if(!MP.on)mpSay("No contact with the meeting service. Try again in a moment.")});p.on("disconnected",()=>{if(MP.peer===p&&!p.destroyed)setTimeout(()=>{try{p.reconnect()}catch(e){}},2000)})}
async function mpJoin(code){code=String(code||"").toUpperCase().replace(/[^A-Z0-9]/g,"").slice(0,6);if(code.length!==6){mpSay("The code has six characters.");return}const t=MP.try;mpStop();MP.try=t;MP.code=code;MP.host=false;mpSay("Looking for room "+code+"…");try{await mpLib()}catch(e){mpSay("Could not load. Check your connection.");return}
  const p=MP.peer=new Peer(undefined,mpOpt());let ok=false;const fail=m=>{if(ok||MP.peer!==p)return;if(MP.try++<4&&MP.back){setTimeout(()=>mpJoin(code),1800);return}mpStop();mpDraw();mpSay(m)};
  p.on("open",()=>{const c=MP.up=p.connect("tturning-"+code,{reliable:true});c.on("open",()=>{ok=true;MP.on=true;MP.guest=true;MP.try=0;MP.back=true});
    c.on("data",d=>{if(d&&typeof d==="object")mpGot(d)});c.on("close",()=>{if(MP.peer!==p)return;const back=MP.back;mpStop();if(back){MP.back=true;flash("Lost contact. Trying again…");MP.try=1;setTimeout(()=>mpJoin(code),1500)}mpDraw()})});
  p.on("error",e=>fail(e.type==="peer-unavailable"?"No room with that code is open right now.":"No contact. Some networks block direct play; try another Wi-Fi or mobile data."));setTimeout(()=>fail("No answer from the room. Some networks block direct play; try another Wi-Fi or mobile data."),14000)}
function mpStop(){const p=MP.peer,g=MP.guest;for(const q in MP.all)mpGone(q,1);Object.assign(MP,{peer:null,on:false,conns:{},up:null,all:{},host:false,guest:false,ops:{},n:0,back:false});if(p)try{p.destroy()}catch(e){}
  if(g){placed.slice().forEach(removePiece);(st.builds||[]).forEach(b=>{if(PROP[b[0]])addPiece(b[0],b[1],b[2],b[3],b[4],true)})}mpKeep();mpBar()}
function mpKeep(){try{if(MP.on&&MP.code)sessionStorage.setItem("tp-room",(MP.host?"h":"g")+MP.code);else if(!MP.peer)sessionStorage.removeItem("tp-room")}catch(e){}}
function mpPage(){return location.pathname.split("/").pop()||"index.html"}
function mpTo(c,d){try{if(c&&c.open)c.send(d)}catch(e){}}
function mpSend(d){if(!MP.on)return;if(MP.host){d.f="h";for(const q in MP.conns)mpTo(MP.conns[q],d)}else mpTo(MP.up,d)}
function mpHello(c){const d={k:"who",f:MP.me,n:mpNick(),m:PROFILE.char||"pl_boy",l:lookClean(PROFILE.look)};if(c)mpTo(c,d);else mpSend(d)}
const mpPack=p=>[p.t,+p.x.toFixed(2),+p.z.toFixed(2),+p.y.toFixed(2),+p.r.toFixed(2)];
function mpPiece(b){if(!Array.isArray(b)||typeof b[0]!=="string"||!Object.prototype.hasOwnProperty.call(PIECES,b[0])||!PROP[b[0]]||placed.length>=400)return;addPiece(b[0],mpNum(b[1],-200,200),mpNum(b[2],-200,200),mpNum(b[3],-5,40),mpNum(b[4],-99,99),true)}
function mpGot(d){const f=typeof d.f==="string"?d.f.slice(0,6):"h";
  if(d.k==="hi"&&!MP.host){MP.me=mpStr(d.id,6);const pg=String(d.page||"");if(/^[a-z0-9]+\.html$/.test(pg)&&pg!==mpPage()){mpGo(pg);return}placed.slice().forEach(removePiece);(Array.isArray(d.b)?d.b:[]).slice(0,400).forEach(mpPiece);if(d.ops&&typeof d.ops==="object")for(const i in d.ops)mpOp(+i,d.ops[i]);mpHello();mpKeep();mpDraw();flash("👥 You are in. Say hello!");return}
  if(d.k==="full"){MP.back=false;mpStop();mpDraw();mpSay("That room is full (six players).");return}
  if(d.k==="go"&&!MP.host&&f==="h"){const pg=String(d.page||"");if(/^[a-z0-9]+\.html$/.test(pg)){flash("👥 The others are travelling on…");setTimeout(()=>mpGo(pg),2500)}return}
  if(d.k==="bye"){mpGone(f);return}
  if(d.k==="who"){mpActor(f,mpStr(d.n,24)||"Someone",/^pl_(boy|girl)$/.test(d.m)?d.m:"pl_boy",lookClean(d.l));return}
  const a=MP.all[f];if(!a&&d.k!=="b"&&d.k!=="op")return;
  if(d.k==="s"){const s={t:performance.now(),x:mpNum(d.p&&d.p[0],-300,300),z:mpNum(d.p&&d.p[1],-300,300),j:mpNum(d.p&&d.p[2],0,3),r:mpNum(d.p&&d.p[3],-99,99)};if(!a.q.length)Object.assign(a,{x:s.x,z:s.z});a.q.push(s);if(a.q.length>12)a.q.shift();a.busy=d.p[4]===1?1:0;a.pose=d.p[4]===2?2:0}
  else if(d.k==="lf"){if(d.to===MP.me&&!MP.held&&!(performance.now()<MP.safe)&&mode==="walk"){MP.held=f;MP.ht0=0;MP.air=0;if(LF.h)liftThrow(0);flash("🙌 "+a.n+" lifted you! Jump to get free");buzz(40)}}
  else if(d.k==="th"){if(d.to===MP.me&&MP.held===f){const q=mpNum(d.a,-9,9),v=d.h?6.2:.8;MP.held=null;MP.air=1;MP.ax=Math.sin(q)*v;MP.az=Math.cos(q)*v;JMP.y=1.36;JMP.v=d.h?4.4:.3;MP.safe=performance.now()+2500;MP.lie=d.h?1.5:0}}
  else if(d.k==="e"){const i=mpNum(d.i,0,MPL.length-1)|0;mpBub(a,MPL[i]);Snd.chime(0)}
  else if(d.k==="kn"){mpArm(a,d.h);if(d.to===MP.me){MP.kx=Math.sin(mpNum(d.a,-9,9))*(d.h?2.8:4.2);MP.kz=Math.cos(mpNum(d.a,-9,9))*(d.h?2.8:4.2);Snd.thud();buzz(30);flash((d.h?"👊 ":"✋ ")+a.n+(d.h?" hit you":" pushed you"))}}
  else if(d.k==="b"){if(d.b)mpPiece(d.b);else if(Array.isArray(d.x)){const p=placed.find(p=>Math.hypot(p.x-d.x[1],p.z-d.x[2])<.05&&Math.abs(p.y-d.x[3])<.05&&p.t===d.x[0]);if(p)removePiece(p)}if(MP.host)saveBuilds();if(a&&d.b)mpNote(a.n+" built something",6000)}
  else if(d.k==="op"){const c=CITS[d.i|0],o=mpNum(d.o,-1,1);if(c){const b=c.op;mpOp(d.i|0,o);if(a&&b<=.2&&o>.2)flash("👥 "+a.n+" won over "+(c.name||"someone"))}}}
function mpOp(i,o){const c=CITS[i];o=mpNum(o,-1,1);MP.ops[i]=o;if(!c)return;c.op=o;c.mop=o;if(typeof SW!=="undefined"&&SW&&SW.ops)SW.ops[i]=o;try{if(typeof SW!=="undefined"&&SW)swayHud()}catch(e){}}
let mpNoteT=0;function mpNote(t,gap){if(performance.now()-mpNoteT<gap)return;mpNoteT=performance.now();flash("👥 "+t)}
function mpGo(pg){const c=MP.code;MP.leaving=1;location.href=pg+"?room="+c}
function mpActor(id,n,m,l){if(id===MP.me)return;const old=MP.all[id];if(old){if(old.m===m){old.n=n;old.tag.textContent=n;old.l=l;if(old.act.rig)lookOn(old.act.c,m,mpTint(l,old.k));return}mpGone(id,1)}
  const g=makeActor("mp_"+id,{},st.px,st.pz,0),k=Object.keys(MP.all).length,a={id,n,m,l,k,g:g.g,act:g,q:[],x:st.px,z:st.pz,r:0,j:0,v:0,col:MPC[k%6]};g.c.visible=false;g.g.visible=false;MP.all[id]=a;
  const t=a.tag=document.createElement("div");t.className="mpT";t.textContent=n;t.style.borderColor=a.col;document.body.appendChild(t);const b=a.bub=document.createElement("div");b.className="cbub";document.body.appendChild(b);
  getModel(m).then(s=>{if(MP.all[id]===a){const o=THREE.SkeletonUtils.clone(s.scene);attachRig(g,{scene:o,animations:s.animations},1);lookOn(o,m,mpTint(l,k))}}).catch(()=>{g.c.visible=true});if(!old&&MP.on)mpNote(n+" is here",0);mpBar();mpDraw()}
function mpGone(id,quiet){const a=MP.all[id];if(!a)return;delete MP.all[id];scene.remove(a.g);a.tag.remove();a.bub.remove();if(!quiet)flash("👥 "+a.n+" left");mpBar();mpDraw()}
function mpBub(a,t){a.bub.textContent=t;a.bub.className="cbub on";a.bT=3.5}
function mpArm(a,h){a.hit={t:0,h}}
// two friends who both kept the drawn clothes still get different tops
function mpTint(l,k){l=lookClean(l);if(!l[3])l[3]=[2,6,5,7,3][k%5];return l}
const _mv=new THREE.Vector3();
function mpTick(dt){if(MP.kx||MP.kz){[st.px,st.pz]=collide(st.px+MP.kx*dt,st.pz+MP.kz*dt,.3);const k=1-Math.min(1,dt*5);MP.kx*=k;MP.kz*=k;if(Math.hypot(MP.kx,MP.kz)<.05)MP.kx=MP.kz=0}
  if(!MP.on||!player)return;const now=performance.now(),ids=Object.keys(MP.all);
  if(ids.length&&now-MP.t>90){MP.t=now;const s=[+st.px.toFixed(2),+st.pz.toFixed(2),+JMP.y.toFixed(2),+(facing%6.2832).toFixed(2),MP.lie>.6?2:mode==="walk"||mode==="build"?0:1],h=s.join();if(h!==MP.h||now-(MP.ht||0)>2000){MP.h=h;MP.ht=now;mpSend({k:"s",p:s})}}
  if(now-(MP.ot||0)>700){MP.ot=now;CITS.forEach((c,i)=>{if(c.mop===undefined){c.mop=c.op;if(MP.ops[i]!==undefined&&MP.ops[i]!==c.op)mpOp(i,MP.ops[i]);return}if(Math.abs(c.op-c.mop)>.02){c.mop=c.op;MP.ops[i]=+c.op.toFixed(2);mpSend({k:"op",i,o:MP.ops[i]})}})}
  for(const id of ids){const a=MP.all[id],q=a.q,t=now-160;if(!q.length)continue;a.g.visible=true;while(q.length>2&&q[1].t<t)q.shift();const p=q[0],n=q[1]||p,u=n===p?1:Math.max(0,Math.min(1,(t-p.t)/Math.max(1,n.t-p.t))),X=p.x+(n.x-p.x)*u,Z=p.z+(n.z-p.z)*u,ox=a.x,oz=a.z;
    if(Math.hypot(X-a.x,Z-a.z)>5){a.x=X;a.z=Z}else{const k=Math.min(1,dt*14);a.x+=(X-a.x)*k;a.z+=(Z-a.z)*k}const v=Math.hypot(a.x-ox,a.z-oz)/Math.max(dt,.001);a.v+=(Math.min(6,v)-a.v)*Math.min(1,dt*9);let d=n.r-a.r;d=Math.atan2(Math.sin(d),Math.cos(d));a.r+=d*Math.min(1,dt*12);a.j+=((p.j+(n.j-p.j)*u)-a.j)*Math.min(1,dt*20);
    const A=a.act,cl=a.v>2.7?"run":a.v>.25?"walk":a.busy?"talk":"idle";play(A,A.act[cl]?cl:"walk",.2);if(A.act.walk)A.act.walk.timeScale=Math.max(.5,a.v/.78);if(A.act.run)A.act.run.timeScale=Math.max(.7,Math.min(1.65,a.v/2.6));
    {const fy=floorAt(a.x,a.z);a.g.position.set(a.x,fy+a.j-watWalk(a,a.x,a.z,fy,a.j,a.v,Math.sin(a.r)*a.v,Math.cos(a.r)*a.v,dt),a.z)}a.g.rotation.order="YXZ";a.tl=(a.tl||0)+((a.pose===2?1.5:0)-(a.tl||0))*Math.min(1,dt*9);a.g.rotation.set(a.tl,a.r,0);const bl=a.g.userData.blob;if(bl)bl.position.y=.025-a.j;A.mixer.update(dt);
    if(a.hit){a.hit.t+=dt;const w=Math.sin(Math.min(1,a.hit.t/.42)*Math.PI);if(a.hit.t>=.42)a.hit=null;else{const o=A.c,fx=Math.sin(a.r),fz=Math.cos(a.r);for(const s of a.hit.h?["Right"]:["Right","Left"]){_pd.set(fx,.1,fz).normalize();plAim(o.getObjectByName(s+"Arm"),o.getObjectByName(s+"ForeArm"),_pd.clone(),w);plAim(o.getObjectByName(s+"ForeArm"),o.getObjectByName(s+"Hand"),_pd.clone(),w)}}}
    _mv.set(a.x,a.g.position.y+1.72,a.z).project(camera);const show=_mv.z<1&&(mode==="walk"||mode==="build"),px=(_mv.x+1)/2*innerWidth,py=(1-_mv.y)/2*innerHeight,off=!show||px<0||px>innerWidth||py<0||py>innerHeight;
    a.tag.style.opacity=off?0:1;if(!off)a.tag.style.transform=`translate(${px.toFixed(0)}px,${py.toFixed(0)}px) translate(-50%,-100%)`;if(a.bT>0){a.bT-=dt;if(a.bT<=0||off)a.bub.classList.remove("on");else{a.bub.classList.add("on");a.bub.style.transform=`translate(${px.toFixed(0)}px,${(py-24).toFixed(0)}px) translate(-50%,-100%)`}}}
  mpEdge()}
// where are the others? a coloured dot at the edge of the screen
function mpEdge(){let h="";for(const id in MP.all){const a=MP.all[id];if(a.tag.style.opacity!=="0"||mode!=="walk")continue;const d=Math.hypot(a.x-st.px,a.z-st.pz);let w=Math.atan2(-(a.x-st.px),-(a.z-st.pz))-st.yaw;w=Math.atan2(Math.sin(w),Math.cos(w));const s=w>0?"left:6px":"right:6px",y=Math.min(62,34+Math.abs(w)*9);h+=`<i style="${s};top:${y.toFixed(0)}%;background:${a.col}">${w>0?"‹ ":""}${Math.round(d/.8)} m${w>0?"":" ›"}</i>`}if(h!==MP.eh){MP.eh=h;let e=$("mpE");if(!e){e=document.createElement("div");e.id="mpE";document.body.appendChild(e)}e.innerHTML=h}}
function mpBar(){let b=$("mpB");const n=Object.keys(MP.all).length;if(!b){if(!MP.on)return;b=document.createElement("div");b.id="mpB";b.innerHTML='<button id="mpO" aria-label="Say something">👋</button><div id="mpM" class="hidden">'+MPL.map((l,i)=>`<button data-e="${i}">${l}</button>`).join("")+"</div>";document.body.appendChild(b);
    b.addEventListener("click",e=>{const q=e.target.closest("button");if(!q)return;if(q.id==="mpO"){$("mpM").classList.toggle("hidden");return}const i=+q.dataset.e;$("mpM").classList.add("hidden");mpSend({k:"e",i});flash(MPL[i]);Snd.click()})}b.classList.toggle("on",MP.on&&n>0)}
function mpOpen(){let v=$("mpV");if(!v){v=document.createElement("div");v.id="mpV";v.className="veil hidden";v.style.zIndex=155;document.body.appendChild(v)}v.classList.remove("hidden");mpDraw();const c=/[?&]room=([A-Za-z0-9]{6})/.exec(location.search);if(c&&!MP.on&&$("mpC"))$("mpC").value=c[1].toUpperCase()}
function mpLink(){return location.origin+location.pathname+"?room="+MP.code}
function mpDraw(){const v=$("mpV");if(!v||v.classList.contains("hidden"))return;const L=[mpNick()+" (you)"].concat(Object.values(MP.all).map(a=>a.n));
  v.innerHTML=`<div class="card"><h2>Play together</h2>`+(MP.on?`<p>${MP.host?"Your room is open. Give the others this code:":"You are in room"}</p><div class="mpCode">${MP.code}</div><p class="mpL"></p>${MP.host?'<button class="big" id="mpSh">Share the link</button>':""}<button class="ghost" id="mpQ">${MP.host?"Close the room":"Leave the room"}</button><p class="mpI">You see each other, build at the same place, and everyone who is won over counts for all of you.</p>`
    :`<p>Up to six friends in the same city, at the same time. Free, and no account needed.</p><button class="big" id="mpH">Open a room</button><p class="mpOr">or join one</p><div class="mpRow"><input id="mpC" maxlength="6" autocomplete="off" autocapitalize="characters" spellcheck="false" placeholder="CODE" aria-label="Room code"><button id="mpJ">Join</button></div><p class="mpI">You are <b></b> <button id="mpR" aria-label="Another name">↻</button><br>The phones connect directly to each other, so the others’ phones learn your internet address. Play with people you know.</p>`)+`<p id="mpS" role="status"></p><button class="ghost" id="mpX">Back to the game</button></div>`;
  const l=v.querySelector(".mpL");if(l)l.textContent=L.join(" · ");const n=v.querySelector(".mpI b");if(n)n.textContent=mpNick();const on=(i,f)=>{const e=$(i);if(e)e.onclick=f};
  on("mpH",()=>mpHost());on("mpJ",()=>{MP.try=9;mpJoin($("mpC").value)});on("mpX",()=>v.classList.add("hidden"));on("mpQ",()=>{MP.back=false;mpStop();mpDraw()});on("mpR",()=>{delete PROFILE.nick;mpDraw()});
  on("mpSh",async()=>{try{if(navigator.share)await navigator.share({title:"The Turning Points",text:"Come and argue with Socrates. Code: "+MP.code,url:mpLink()});else{await navigator.clipboard.writeText(mpLink());mpSay("The link is copied.")}}catch(e){if(e.name!=="AbortError")mpSay(mpLink())}})}
(function(){if(CLASSROOM)return;const css=document.createElement("style");css.textContent=`
.mpT{position:fixed;left:0;top:0;z-index:4;padding:2px 9px;border-radius:11px;border:2px solid;background:#fff8e8ee;color:#2a1d16;font:600 12.5px Georgia,serif;pointer-events:none;white-space:nowrap}
#mpB{position:fixed;left:12px;top:calc(env(safe-area-inset-top) + 252px);z-index:7;display:none}#mpB.on{display:block}body.film #mpB,body.film .mpT,body.film #mpE{display:none}
#mpB>button{width:48px;height:48px;border-radius:50%;font-size:22px;padding:0;background:#fff8e8;border:2px solid #8a5a2a}#mpM{position:absolute;left:0;top:54px;display:flex;flex-direction:column;gap:6px;background:#fff8e8;border:2px solid #8a5a2a;border-radius:16px;padding:8px}#mpM.hidden{display:none}#mpM button{white-space:nowrap;text-align:left;min-height:42px;padding:6px 14px;border-radius:12px;background:#f3e3c2;color:#2a1d16;border:0;font:16px Georgia,serif}
#mpE i{position:fixed;z-index:4;color:#fff;font:600 12px Georgia,serif;padding:3px 8px;border-radius:10px;pointer-events:none}
#mpV .mpCode{font:700 38px/1.3 ui-monospace,Menlo,monospace;letter-spacing:.14em;text-align:center;margin:6px 0;color:#a8431f;user-select:all;-webkit-user-select:all}#mpV .mpOr{text-align:center;margin:12px 0 6px}#mpV .mpI{font-size:14px;line-height:1.45}#mpV .mpRow{display:flex;gap:8px}#mpV input{flex:1;min-width:0;font:700 22px ui-monospace,Menlo,monospace;letter-spacing:.12em;text-transform:uppercase;padding:10px 12px;border-radius:14px;border:2px solid #8a5a2a;background:#fffdf6;color:#2a1d16}#mpV .mpRow button{min-width:90px;border-radius:14px;background:#2f7a4a;color:#fff;font-size:17px}#mpR{padding:4px 12px;min-height:36px;border-radius:12px}#mpS{min-height:1.4em;font-weight:600}`;document.head.appendChild(css);
  const add=()=>{const m=$("menuL");if(!m){setTimeout(add,500);return}if($("mpBtn"))return;const b=document.createElement("button");b.id="mpBtn";b.textContent="👥 Play together";b.onclick=()=>{m.classList.add("hidden");mpOpen()};m.insertBefore(b,m.firstChild)};setTimeout(add,300);
  // came with a link, or travelled on from another era together
  let k=null;try{k=sessionStorage.getItem("tp-room")}catch(e){}const l=/[?&]room=([A-Za-z0-9]{6})/.exec(location.search),go=()=>{if(!player||mode==="cine"||mode==="title"||mode==="creator"){setTimeout(go,600);return}if(k&&k[0]==="h"&&!(l&&l[1].toUpperCase()!==k.slice(1)))mpHost(k.slice(1));else if(l){MP.back=true;MP.try=0;if(!k)mpOpen();mpJoin(l[1])}};if(k&&k[0]==="h"||l)setTimeout(go,900);
  document.addEventListener("click",e=>{const a=e.target.closest&&e.target.closest("a[href]");if(a&&MP.on&&MP.host){const h=(a.getAttribute("href")||"").split("?")[0];if(/^[a-z0-9]+\.html$/.test(h))mpSend({k:"go",page:h})}},true);
  addEventListener("pagehide",()=>{if(MP.peer)try{MP.peer.destroy()}catch(e){}})})();
// ======================= WATER =======================
// One painted water for every river, channel, basin and falling sheet. It runs (along the longest side of a river), glitters, throws rings
// where somebody steps, and splashes. Falling sheets are recognised by their upright faces.
const WAT={m:[],tri:[],r:[],k:0,p:[],in:0,t:0};
const WATU={t:{value:0},rg:{value:Array.from({length:12},()=>new THREE.Vector4(0,0,-99,0))},sun:{value:new THREE.Vector3(.5,.6,.5)}};
function watMat(src,flow,round){const tint=src.color?src.color.clone():new THREE.Color(0x5fc3e8);const m=new THREE.ShaderMaterial({fog:true,transparent:true,side:THREE.DoubleSide,uniforms:Object.assign(THREE.UniformsUtils.clone(THREE.UniformsLib.fog),{wT:WATU.t,rg:WATU.rg,sun:WATU.sun,fl:{value:flow},rd:{value:round||new THREE.Vector4(0,0,0,0)},ti:{value:tint}}),
 vertexShader:`varying vec3 vW;varying vec3 vNw;
#include <fog_pars_vertex>
void main(){vec4 q=vec4(position,1.);vec3 nn=normal;
#ifdef USE_INSTANCING
q=instanceMatrix*q;nn=mat3(instanceMatrix)*nn;
#endif
vec4 w=modelMatrix*q;vW=w.xyz;vNw=normalize(mat3(modelMatrix)*nn);vec4 mvPosition=viewMatrix*w;gl_Position=projectionMatrix*mvPosition;
#include <fog_vertex>
}`,
 fragmentShader:`uniform float wT;uniform vec4 rg[12];uniform vec3 sun;uniform vec3 fl;uniform vec4 rd;uniform vec3 ti;varying vec3 vW;varying vec3 vNw;
#include <common>
#include <fog_pars_fragment>
float h2(vec2 p){p=fract(p*vec2(123.34,345.45));p+=dot(p,p+34.35);return fract(p.x*p.y);}
float ns(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h2(i),h2(i+vec2(1,0)),f.x),mix(h2(i+vec2(0,1)),h2(i+vec2(1,1)),f.x),f.y);}
float fb(vec2 p){return ns(p)*.6+ns(p*2.1+7.)*.28+ns(p*4.3+3.)*.12;}
void main(){vec3 V=normalize(cameraPosition-vW);float lum=dot(ti,vec3(.3,.59,.11));vec3 deep=mix(vec3(.03,.22,.36),ti*.55,lum<.12?.55:.12),shal=mix(vec3(.16,.58,.70),ti*1.5,lum<.12?.35:.1),col;float al=1.;
 if(abs(vNw.y)<.55){vec2 s=normalize(vec2(-vNw.z,vNw.x)+1e-4);float x=dot(vW.xz,s),y=vW.y+wT*2.6;float a=ns(vec2(x*11.,y*1.1)),b=ns(vec2(x*23.+5.,y*2.3+9.)),k=smoothstep(.42,.72,a*.6+b*.4);col=mix(mix(deep,shal,.7+.3*a),vec3(.92,.98,1.),k);al=.78+.22*k;}
 else{vec2 F=fl.xy,N=vec2(-F.y,F.x);vec2 p=length(F)>.1?vec2(dot(vW.xz,F)*.42-wT*fl.z*.42,dot(vW.xz,N)):vW.xz+vec2(sin(wT*.21),cos(wT*.17))*.35;
  vec2 wb=vec2(fb(p*.8+wT*.05),fb(p*.8+31.-wT*.04))-.5;float a=fb(p*1.5+wb*1.6),b=fb(p*1.9-wb*1.3+vec2(-wT*.10,wT*.13)+17.);
  col=mix(deep,shal,smoothstep(.28,.75,a));float fw=max(fwidth(vW.x)+fwidth(vW.z),.001),far=clamp(1.-fw*2.2,0.,1.);
  float ln=(1.-smoothstep(.012,.05+fw*.3,abs(a-b)))*far;col=mix(col,vec3(.55,.86,.93),ln*.55);
  float ring=0.;vec2 sl=(vec2(a,b)-.5)*.5;for(int i=0;i<12;i++){float ag=wT-rg[i].z;if(ag<0.||ag>2.2)continue;vec2 d=vW.xz-rg[i].xy;float r=length(d)+(a-.5)*.09;float am=rg[i].w*(1.-ag/2.2);for(int j=0;j<2;j++){float q=r-(ag-.22*float(j))*.95;ring+=am*exp(-q*q*420.)*(j==0?1.:.6)*step(.0,ag-.22*float(j));}}
  if(rd.w>0.){float r=length(vW.xz-rd.xy)/rd.z;ring+=.42*smoothstep(.86,1.,sin(r*17.-wT*4.+(a-.5)*3.))*(1.-r*.8);}
  col=mix(col,vec3(.90,.98,1.),clamp(ring,0.,1.)*.9);
  vec3 nn=normalize(vec3(sl.x,1.,sl.y));float fr=pow(1.-max(dot(nn,V),0.),3.);col=mix(col,vec3(.46,.70,.92),fr*.75);
  vec3 H=normalize(V+normalize(sun));float g=pow(max(dot(normalize(vec3(sl.x*1.7,1.,sl.y*1.7)),H),0.),160.);col+=vec3(1.,.93,.75)*smoothstep(.25,.7,g)*.9;}
 gl_FragColor=vec4(col,al);
 #include <tonemapping_fragment>
 #include <encodings_fragment>
 #include <fog_fragment>
}`});m.name="water_painted";m.userData.wat=1;return m}
function watScan(){scene.updateMatrixWorld(true);const v=[new THREE.Vector3(),new THREE.Vector3(),new THREE.Vector3()],bb=new THREE.Box3();scene.traverse(o=>{if(!o.isMesh||Array.isArray(o.material))return;const m=o.material;if(m.userData.wat||!(m===M.water||m.userData.isWater||/^water/.test(m.name)))return;
  bb.setFromObject(o);const w=bb.max.x-bb.min.x,d=bb.max.z-bb.min.z,big=Math.max(w,d),flat=bb.max.y-bb.min.y<.3,f=new THREE.Vector3();let rd=null;
  if(flat&&big>7){const n=fl=>f.set(w>d?1:0,w>d?0:1,fl);n(ERA.key==="konigsberg"?.55:.8)}else if(flat){rd=new THREE.Vector4((bb.min.x+bb.max.x)/2,(bb.min.z+bb.max.z)/2,big/2,1)}
  o.material=watMat(m,f,rd);o.castShadow=false;WAT.m.push(o);
  const P=o.geometry.attributes.position,I=o.geometry.index,N=(I?I.count:P.count)/3;if(o.isInstancedMesh||N>6000)return;for(let t=0;t<N;t++){for(let k=0;k<3;k++)v[k].fromBufferAttribute(P,I?I.getX(t*3+k):t*3+k).applyMatrix4(o.matrixWorld);const y=Math.max(v[0].y,v[1].y,v[2].y);if(y-Math.min(v[0].y,v[1].y,v[2].y)>.06)continue;
    WAT.tri.push([v[0].x,v[0].z,v[1].x,v[1].z,v[2].x,v[2].z,y,Math.min(v[0].x,v[1].x,v[2].x),Math.max(v[0].x,v[1].x,v[2].x),Math.min(v[0].z,v[1].z,v[2].z),Math.max(v[0].z,v[1].z,v[2].z)])}})}
function watAt(x,z){let h=null;for(const t of WAT.tri){if(x<t[7]||x>t[8]||z<t[9]||z>t[10])continue;const s=(a,b,c,d)=>(x-c)*(b-d)-(a-c)*(z-d),d1=s(t[0],t[1],t[2],t[3]),d2=s(t[2],t[3],t[4],t[5]),d3=s(t[4],t[5],t[0],t[1]);if(!((d1<0||d2<0||d3<0)&&(d1>0||d2>0||d3>0))&&(h===null||t[6]>h))h=t[6]}return h}
function watRing(x,z,a){const r=WATU.rg.value[WAT.k=(WAT.k+1)%12];r.set(x,z,WATU.t.value,a)}
let WSP=null;function watDrops(){const g=new THREE.IcosahedronGeometry(.024,1);WSP=new THREE.InstancedMesh(g,new THREE.MeshBasicMaterial({color:0xe4f7ff,transparent:true,opacity:.92}),140);WSP.frustumCulled=false;WSP.count=0;WSP.userData.soft=1;scene.add(WSP)}
function watSplash(x,y,z,n,f,vx,vz){if(!WSP)watDrops();for(let i=0;i<n&&WAT.p.length<140;i++){const a=Math.random()*6.283,s=(.35+Math.random()*.9)*f;WAT.p.push({x:x+Math.cos(a)*.13,y:y+.02,z:z+Math.sin(a)*.13,u:Math.cos(a)*s+(vx||0)*.35,w:Math.sin(a)*s+(vz||0)*.35,v:(1.1+Math.random()*1.7)*Math.sqrt(f),k:.6+Math.random()*.9,b:y})}}
// how deep does a body stand in the water here, and does it make a splash? o keeps the state of one walker
function watWalk(o,x,z,fy,air,v,vx,vz,dt){const w=WAT.tri.length?watAt(x,z):null,on=w!==null&&fy<w+.03&&air<.05;o.wd=(o.wd||0)+((on?.17:0)-(o.wd||0))*Math.min(1,dt*9);
  if(on){if(!o.wIn){o.wIn=1;const big=o.wAir>.1;watSplash(x,w,z,big?34:14,big?1.5:1,vx,vz);watRing(x,z,1);o===WAT?watSnd(big?.9:.5):0}o.wC=(o.wC||0)-dt*(v>.3?v:.25);if(o.wC<=0){o.wC=v>.3?.55:.45;watRing(x+(Math.random()-.5)*.2,z+(Math.random()-.5)*.2,v>.3?.95:.35);if(v>.3){watSplash(x,w,z,v>2.7?13:5,v>2.7?1.15:.65,vx,vz);if(o===WAT)watSnd(v>2.7?.5:.25)}}}else o.wIn=0;o.wAir=air;return o.wd}
function watSnd(v){try{if(Snd.splash)Snd.splash(v)}catch(e){}}
const _wm=new THREE.Matrix4();let watN=0;
function waterTick(dt){WATU.t.value+=dt;const T=WATU.t.value;if(T>watN){watN=T+(T<12?1.5:6);watScan();if(LP&&LP.dir)WATU.sun.value.set(...LP.dir)}
  if(WAT.p.length||WSP&&WSP.count){let n=0;for(let i=WAT.p.length-1;i>=0;i--){const p=WAT.p[i];p.v-=9*dt;p.x+=p.u*dt;p.y+=p.v*dt;p.z+=p.w*dt;if(p.y<p.b-.02){if(Math.random()<.12)watRing(p.x,p.z,.3);WAT.p.splice(i,1);continue}const s=p.k;_wm.makeScale(s,s*(1+Math.min(.9,Math.abs(p.v)*.3)),s);_wm.setPosition(p.x,p.y,p.z);WSP.setMatrixAt(n++,_wm)}WSP.count=n;WSP.instanceMatrix.needsUpdate=true}}
// ======================= YOUR LOOK =======================
// Skin, hair, eyes and clothes are recoloured in the texture itself. m/<model>_part.png (tools/bake_skin.py) says which part each texel belongs to.
const LKP={sk:["Skin",1,[0,0xffe3d0,0xf3c7a5,0xe0a67e,0xc58557,0x9c6239,0x74452a,0x4a2b1c]],ha:["Hair",2,[0,0x17120f,0x5a3018,0x9a5a28,0xe2b659,0xc4471c,0xb9b4ae,0x2f62b8,0xd2559a,0x3d9a5b]],ey:["Eyes",3,[0,0x3f7fd0,0x3f9a55,0x8a5a2a,0x9a9aa6,0x7a4fc0,0xd99a2a]],
 to:["Top",4,[0,0xfaf6ea,0xd8412f,0xef8a2b,0xf4c63a,0x4fa858,0x2f78c4,0x7a4bb0,0xe67aa8,0x34343c]],tr:["Trousers",5,[0,0xefe6d2,0x8a3b2a,0xb98a3a,0x3f6b45,0x2b4f86,0x5a3a7a,0x2b2b30,0x9aa0a8]]};
const LKK=Object.keys(LKP),LKT={},LKM={};
function lookClean(l){return LKK.map((k,i)=>{const v=Array.isArray(l)?l[i]|0:0;return v>0&&v<LKP[k][2].length?v:0})}
function lookPart(n){return LKM[n]||(LKM[n]=new Promise((ok,no)=>{const i=new Image();i.onload=()=>ok(i);i.onerror=no;i.src="m/"+n+"_part.png"}))}
function lookPaint(im,part,look){const W=im.width,H=im.height,c=document.createElement("canvas");c.width=W;c.height=H;const x=c.getContext("2d",{willReadFrequently:true});x.imageSmoothingEnabled=false;x.drawImage(part,0,0,W,H);const M=x.getImageData(0,0,W,H).data;x.clearRect(0,0,W,H);x.drawImage(im,0,0,W,H);const D=x.getImageData(0,0,W,H),p=D.data;
  const T=[];LKK.forEach((k,i)=>{const q=LKP[k];if(look[i]){const v=q[2][look[i]];T[q[1]]=[v>>16&255,v>>8&255,v&255]}});const S=[],lum=(a,b,c)=>a*.3+b*.59+c*.11;for(let i=0;i<p.length;i+=16){const k=Math.round(M[i]/40);if(!T[k])continue;const s=S[k]||(S[k]=[0,0,0,0]);s[0]+=p[i];s[1]+=p[i+1];s[2]+=p[i+2];s[3]++}
  const R=S.map(s=>s&&[s[0]/s[3],s[1]/s[3],s[2]/s[3]]);
  for(let i=0;i<p.length;i+=4){const k=Math.round(M[i]/40),t=T[k],r=R[k];if(!t||!r)continue;if(k===1){for(let q=0;q<3;q++)p[i+q]=Math.min(255,t[q]*Math.min(1.3,p[i+q]/r[q]))}
    else{const f=lum(p[i],p[i+1],p[i+2])/Math.max(6,lum(r[0],r[1],r[2])),g=k===2?Math.max(.78,Math.min(1.3,f)):k===3?Math.max(.45,Math.min(1.7,f)):Math.max(.5,Math.min(1.25,f));for(let q=0;q<3;q++)p[i+q]=Math.min(255,t[q]*g)}}
  x.putImageData(D,0,0);return c}
// colour one figure (its own copy of the materials)
function lookOn(o,n,look){look=lookClean(look);const key=n+look.join();return lookPart(n).then(part=>{o.traverse(m=>{if(!m.isMesh||!m.material||!m.material.map&&!m.userData.map0)return;const m0=m.userData.map0||(m.userData.map0=m.material.map);if(!m.userData.own){m.userData.own=1;m.material=m.material.clone()}
    if(!look.some(v=>v)){m.material.map=m0}else{const kk=key+m0.uuid;if(!LKT[kk]){const t=new THREE.CanvasTexture(lookPaint(m0.image,part,look));for(const k of['wrapS','wrapT','magFilter','minFilter','flipY','encoding','anisotropy'])t[k]=m0[k];t.needsUpdate=true;LKT[kk]=t}m.material.map=LKT[kk]}
    if(m.material.userData){m.material.userData.illuAvg=null;m.material.userData.illu=false}m.material.needsUpdate=true})}).catch(()=>{})}
function lookMine(a){const n=PROFILE.char||PLAYERS[0][0];return a&&a.c?lookOn(a.c,n,PROFILE.look):null}
function lookRows(){const L=lookClean(PROFILE.look);return LKK.map((k,i)=>`<div class="lkR"><span>${LKP[k][0]}</span><div>${LKP[k][2].map((c,j)=>`<button data-lk="${i}" data-v="${j}" class="${L[i]===j?"on":""}" aria-label="${LKP[k][0]} ${j?j:"as drawn"}" style="background:${j?"#"+c.toString(16).padStart(6,"0"):"conic-gradient(#d8c3a5 25%,#8a6a4a 0 50%,#d8c3a5 0 75%,#8a6a4a 0)"}"></button>`).join("")}</div></div>`).join("")+'<button class="lkD" data-lkr="1">🎲 Surprise me</button>'}
function lookClick(e,redraw){const b=e.target.closest("[data-lk],[data-lkr]");if(!b)return;const L=lookClean(PROFILE.look);if(b.dataset.lkr)LKK.forEach((k,i)=>L[i]=1+Math.random()*(LKP[k][2].length-1)|0);else L[+b.dataset.lk]=+b.dataset.v;PROFILE.look=L;save();Snd.click();redraw();if(typeof MP!=="undefined"&&MP.on)mpHello()}
function lookOpen(){let v=$("lookV");if(!v){v=document.createElement("div");v.id="lookV";document.body.appendChild(v);v.addEventListener("click",e=>{const q=e.target.closest("[data-ch]");if(q){PROFILE.char=PLAYERS[+q.dataset.ch][0];save();getModel(PROFILE.char).then(g=>{attachRig(player,{scene:THREE.SkeletonUtils.clone(g.scene),animations:g.animations},1);lookMine(player);if(MP.on)mpHello()});Snd.click();draw();return}if(e.target.id==="lkX"){v.classList.remove("on");document.body.classList.remove("looking");return}lookClick(e,()=>{lookMine(player);draw()})})}
  const draw=()=>{v.innerHTML=`<div class="lkH"><b>Your look</b>${PLAYERS.map((p,i)=>`<button data-ch="${i}" class="${(PROFILE.char||PLAYERS[0][0])===p[0]?"on":""}">${p[1]}</button>`).join("")}<button id="lkX">Done</button></div>`+lookRows()};draw();v.classList.add("on");document.body.classList.add("looking");facing=st.yaw;for(let k=0;k<16;k++){const q=st.yaw+(k%2?1:-1)*Math.ceil(k/2)*.39;let ok=1;for(let d=.6;d<4.6;d+=.4)if(solAt(st.px+Math.sin(q)*d,st.pz+Math.cos(q)*d,.35))ok=0;if(ok){facing=q;break}}}
(function(){const c=document.createElement("style");c.textContent=`.lkR{display:flex;align-items:center;gap:8px;margin:5px 0}.lkR>span{width:66px;flex:none;font:15px Georgia,serif;color:#5a3a22;text-align:left}.lkR>div{display:flex;gap:7px;overflow-x:auto;padding:4px;scrollbar-width:none;touch-action:pan-x}.lkR button{flex:none;width:36px;height:36px;min-height:0;padding:0;border-radius:50%;border:2px solid #fff;box-shadow:0 0 0 1px #8a5a2a88}.lkR button.on{box-shadow:0 0 0 3px #2f7a4a}.lkD{display:block;margin:6px auto 0;min-height:40px;padding:6px 18px;border-radius:20px;background:#fff8e8;border:2px solid #8a5a2a;color:#3a2616;font:15px Georgia,serif}
#lookV{position:fixed;left:0;right:0;bottom:0;z-index:30;background:#fff8e8f5;border-top:2px solid #8a5a2a;border-radius:20px 20px 0 0;padding:12px 14px calc(env(safe-area-inset-bottom) + 14px);display:none}#lookV.on{display:block}.lkH{display:flex;gap:8px;align-items:center;margin-bottom:4px}.lkH b{flex:1;font:20px Marcellus,serif;color:#3a2616}.lkH button{min-height:40px;padding:6px 14px;border-radius:20px;border:2px solid #8a5a2a;background:#fff;color:#3a2616;font:15px Georgia,serif}.lkH button.on{background:#e9c07a}#lkX{background:#2f7a4a!important;color:#fff!important}
#creator h2{position:fixed;left:0;right:0;top:calc(env(safe-area-inset-top) + 26px);text-align:center;margin:0}#creator .cbox>p{position:fixed;left:20px;right:20px;top:calc(env(safe-area-inset-top) + 68px);margin:0!important;color:#4a2f1c!important;text-shadow:0 0 12px #fff}
body.carry #act,body.carry #act2{display:none!important}
body.looking #stickBase,body.looking #buildBtn,body.looking #jumpBtn,body.looking #handB,body.looking #act,body.looking #hint{display:none!important}`;document.head.appendChild(c);
  const add=()=>{const m=$("menuL");if(!m){setTimeout(add,500);return}if($("lkBtn"))return;const b=document.createElement("button");b.id="lkBtn";b.textContent="🎨 Your look";b.onclick=()=>{m.classList.add("hidden");if(mode==="walk")lookOpen()};m.insertBefore(b,m.firstChild)};setTimeout(add,350)})();
// ======================= CLOAK =======================
// A real piece of cloth: 15 x 14 points hung from the shoulders, pulled by gravity and wind, kept outside body, arms and legs.
// The collar and the hood are sewn shapes that follow the skeleton. Units below: 1 = the height of the figure, feet at 0.
const CK={N:15,M:14,on:false,o:null};
const CKT={athens:[0x521713,0xd8bf86],liang:[0x2d4a5e,0xc9b88a],rome:[0x5e1512,0xc9a24a],cordoba:[0x2f5f58,0xe6cf8a],konigsberg:[0x2f3a52,0x8a93a8],paris1791:[0x3b4f7a,0xd8d2c0],paris1943:[0x4a4238,0x6b6152],jerusalem:[0x7a6a48,0xe8dcc0],today:[0x2f6a72,0xe8a24a],school:[0x521713,0xd8bf86]};
function ckMat(){const m=new THREE.MeshStandardMaterial({color:0xffffff,vertexColors:true,roughness:1,metalness:0,envMapIntensity:.05,side:THREE.DoubleSide});return m}
function ckGrid(nu,nv,f,col,close){const P=[],C=[],I=[],c=new THREE.Color();for(let j=0;j<nv;j++)for(let i=0;i<nu;i++){const p=f(i/(close?nu:nu-1),j/(nv-1));P.push(...p);c.set(col(i/(nu-1),j/(nv-1)));C.push(c.r,c.g,c.b)}
  for(let j=0;j<nv-1;j++)for(let i=0;i<(close?nu:nu-1);i++){const a=j*nu+i,b=j*nu+(i+1)%nu;I.push(a,a+nu,b,b,a+nu,b+nu)}const g=new THREE.BufferGeometry();g.setAttribute("position",new THREE.Float32BufferAttribute(P,3));g.setAttribute("color",new THREE.Float32BufferAttribute(C,3));g.setIndex(I);g.computeVertexNormals();return g}
const ckS=(a,b,x)=>{x=Math.max(0,Math.min(1,(x-a)/(b-a)));return x*x*(3-2*x)};
function ckBuild(){ckGone();const o=player.c,q=n=>o.getObjectByName(n);let sk=null;o.traverse(m=>{if(m.isSkinnedMesh&&!sk)sk=m});const sp=q("Spine02")||q("Spine01"),hd=q("Head");if(!sk||!sp||!hd)return;
  const inv=b=>{const i=sk.skeleton.bones.indexOf(b);return i<0?null:sk.skeleton.boneInverses[i].clone().multiply(sk.bindMatrix).multiply(new THREE.Matrix4().set(2,0,0,0, 0,2,0,-1, 0,0,2,0, 0,0,0,1))};
  const [main,trim]=CKT[ERA.key]||CKT.athens,girl=(PROFILE.char||"")==="pl_girl",sh=girl?.515:.578,hy=girl?.755:.80,hz=girl?.005:0;const m=ckMat(),grp=new THREE.Group();scene.add(grp);
  const dark=new THREE.Color(main).multiplyScalar(.62).getHex();
  // the collar: folds of cloth lying round the neck, deeper in front, pinned on the right shoulder
  const pr=[[.060,.030],[.082,.034],[.108,.020],[.128,-.008],[.136,-.040],[.130,-.066]];
  const collar=new THREE.Mesh(ckGrid(44,6,(u,v)=>{const a=u*6.2832,k=v*5,i=Math.min(4,k|0),t=k-i,r=pr[i][0]+(pr[i+1][0]-pr[i][0])*t,y=pr[i][1]+(pr[i+1][1]-pr[i][1])*t,fr=Math.max(0,Math.cos(a)),w=(Math.sin(a*9+v*2)*.004+Math.sin(a*5-v*3)*.005)*ckS(.1,.6,v);return[Math.sin(a)*(r+w)*(1.12+.34*Math.abs(Math.sin(a))*v),sh+y-fr*fr*.030*v+w*.6,Math.cos(a)*(r+w)*.92+(girl?.045:.008)-.004]},(u,v)=>v>.85?trim:main,true),m);
  const pin=new THREE.Mesh(new THREE.SphereGeometry(.017,14,10),new THREE.MeshStandardMaterial({color:0xe2b04a,metalness:.4,roughness:.4}));pin.position.set(-.085,sh-.004,.082+(girl?.03:0));pin.scale.z=.6;
  // hood down: it lies in a soft fold behind the neck
  const down=new THREE.Mesh(ckGrid(26,12,(u,v)=>{const a=(u-.5)*2.9,b=v*3.1416,r=.050+.016*Math.cos(a*1.3),x=Math.sin(a)*(.098+Math.sin(b)*r*.75),z=-Math.cos(a)*(.082+Math.sin(b)*r*1.15),y=sh+.012+Math.cos(b)*.040*(1-.35*Math.abs(a)/1.45)-.034*ckS(.3,1,v)*Math.cos(a)+Math.sin(a*6+v*4)*.004;return[x,y,z+(girl?.03:0)]},(u,v)=>v<.12?trim:main),m);
  // hood up: cloth laid over the head, open round the face, a soft point behind, falling on to the shoulders
  const HX=girl?.196:.203,HY=girl?.205:.212,HZ=.212;
  const up=new THREE.Mesh(ckGrid(40,15,(u,v)=>{const span=2.42,p=(u-.5)*2*span,up=Math.cos(p),sd=Math.sin(p),lip=v<.07,al=(lip?1.10:1.02+(v-.07)/.93*2.12),low=ckS(.15,-.9,up);let s=Math.sin(al),c=Math.cos(al),R=lip?.95:1.0;const fold=(Math.sin(p*7+v*5)*.006+Math.sin(p*4-v*7)*.006)*ckS(.1,.5,v)*(1-ckS(.8,1,v));R+=fold*4;
    let x=sd*s*HX*R,y=up*s*HY*R,z=c*HZ*R+(1-v)*.030*ckS(0,1,up);const bk=ckS(1.9,3.1,al);z-=bk*.085;y-=bk*.075;y-=low*(.072+.03*v);x*=1+low*.04;return[x,hy+y,z+hz]},(u,v)=>v<.12?trim:v<.2?main:main),m);
  const inner=new THREE.Mesh(up.geometry.clone(),new THREE.MeshStandardMaterial({color:dark,roughness:1,side:THREE.BackSide}));inner.geometry.deleteAttribute("color");inner.scale.setScalar(1);
  for(const x of[collar,pin,down,up])Object.assign(x,{castShadow:true,matrixAutoUpdate:false,frustumCulled:false});inner.matrixAutoUpdate=false;inner.frustumCulled=false;pin.updateMatrix();const pinM=pin.matrix.clone();grp.add(collar,pin,down,up);
  // the cloth
  const N=CK.N,M=CK.M,rest=[],col=new THREE.Color(),C=[],I=[];for(let j=0;j<M;j++)for(let i=0;i<N;i++){const e=i===0||i===N-1||j>=M-1;col.set(e?trim:main).multiplyScalar(e?1:(.80+.20*Math.cos(i*2.09))*(1-.12*(j/(M-1))));C.push(col.r,col.g,col.b);if(j<M-1&&i<N-1){const a=j*N+i;I.push(a,a+N,a+1,a+1,a+N,a+N+1)}
    const a=(i/(N-1)-.5)*2*2.05,t=j/(M-1),f=ckS(0,.22,t),rx=.126+.054*f+.095*t,rz=.080+.030*f+.105*t;const pl=1+.10*Math.cos(i*2.09)*ckS(.12,.6,t);rest.push([Math.sin(a)*rx*pl,sh-.012-.050*f-t*(sh-.17),-Math.cos(a)*rz*pl+(girl?.03:0)])}
  const g=new THREE.BufferGeometry();g.setAttribute("position",new THREE.Float32BufferAttribute(new Float32Array(N*M*3),3));g.setAttribute("color",new THREE.Float32BufferAttribute(C,3));g.setIndex(I);const cloth=new THREE.Mesh(g,m);cloth.castShadow=true;cloth.receiveShadow=true;cloth.frustumCulled=false;grp.add(cloth);
  const L=[];const d=(a,b)=>Math.hypot(rest[a][0]-rest[b][0],rest[a][1]-rest[b][1],rest[a][2]-rest[b][2]),ad=(a,b,s)=>L.push([a,b,d(a,b),s]);for(let j=0;j<M;j++)for(let i=0;i<N;i++){const a=j*N+i;if(j>1){ad(a-N,a,1)}if(j>0&&i<N-1)ad(a,a+1,.9);if(j>1&&i<N-1){ad(a-N,a+1,.35);ad(a-N+1,a,.35)}if(j>2)ad(a-2*N,a,.18);if(j>0&&i<N-2)ad(a,a+2,.22)}
  CK.o={for:player.c,grp,collar,pin,pinM,down,up,cloth,rest,L,sp,hd,is:inv(sp),ih:inv(hd),arms:["Left","Right"].map(s=>[q(s+"Arm"),q(s+"ForeArm"),q(s+"Hand")]),legs:["Left","Right"].map(s=>[q(s+"UpLeg"),q(s+"Leg"),q(s+"Foot")]),X:new Float32Array(N*M*3),O:new Float32Array(N*M*3),t:0,hood:0}}
function ckGone(){if(CK.o){scene.remove(CK.o.grp);CK.o.grp.traverse(m=>{if(m.geometry)m.geometry.dispose()});CK.o=null}}
const _cm=new THREE.Matrix4(),_cg=new THREE.Matrix4(),_c1=new THREE.Vector3(),_c2=new THREE.Vector3(),_c3=new THREE.Vector3();
function cloakTick(dt){const want=!!st.cloak&&!!player&&player.rig&&mode!=="title";if(!want){if(CK.o)ckGone();return}if(!CK.o||CK.o.for!==player.c){ckBuild();if(!CK.o)return}const o=CK.o,N=CK.N,M=CK.M,X=o.X,O=o.O;o.grp.visible=player.g.visible;if(!o.grp.visible)return;
  player.g.updateMatrixWorld(true);_cm.multiplyMatrices(o.sp.matrixWorld,o.is);o.collar.matrix.copy(_cm);o.down.matrix.copy(_cm);o.pin.matrix.multiplyMatrices(_cm,o.pinM);const k=_c1.setFromMatrixColumn(_cm,1).length();
  const hood=!!st.hood;o.up.visible=hood;o.down.visible=!hood;if(hood)o.up.matrix.multiplyMatrices(o.hd.matrixWorld,o.ih);
  // pins move with the shoulders
  const pin=[];for(let i=0;i<N*2;i++){const r=o.rest[i];pin.push(_c1.set(r[0],r[1],r[2]).applyMatrix4(_cm).toArray())}
  const mv=o.last?Math.hypot(pin[7][0]-o.last[0],pin[7][1]-o.last[1],pin[7][2]-o.last[2]):9;o.last=pin[7];if(mv>.9){for(let i=0;i<N*M;i++){const r=o.rest[i];_c1.set(r[0],r[1],r[2]).applyMatrix4(_cm);X[i*3]=O[i*3]=_c1.x;X[i*3+1]=O[i*3+1]=_c1.y;X[i*3+2]=O[i*3+2]=_c1.z}}
  const caps=[];const cap=(a,b,ra,rb)=>{if(!a||!b)return;a.getWorldPosition(_c1);b.getWorldPosition(_c2);caps.push([_c1.x,_c1.y,_c1.z,_c2.x-_c1.x,_c2.y-_c1.y,_c2.z-_c1.z,ra*k,rb*k])};
  for(const a of o.arms){cap(a[0],a[1],.058,.050);cap(a[1],a[2],.050,.044)}for(const a of o.legs){cap(a[0],a[1],.085,.070);cap(a[1],a[2],.070,.058)}
  _c1.set(0,.56,0).applyMatrix4(_cm);_c2.set(0,.30,.0).applyMatrix4(_cm);const T0=[_c1.x,_c1.y,_c1.z,_c2.x-_c1.x,_c2.y-_c1.y,_c2.z-_c1.z],fy=floorAt(st.px,st.pz)+.03,cy=Math.cos(player.g.rotation.y),sy=Math.sin(player.g.rotation.y);
  o.t+=dt;const n=Math.max(1,Math.min(3,Math.round(dt*60))),h=Math.min(1/40,dt/n);for(let s=0;s<n;s++){const f=(s+1)/n,tt=o.t+s*h,wx=Math.sin(tt*1.3)*.5+Math.sin(tt*3.1)*.25,wz=Math.cos(tt*1.1)*.45;
    for(let i=0;i<N*2;i++)for(let c=0;c<3;c++){const p=X[i*3+c];X[i*3+c]=O[i*3+c]=p+(pin[i][c]-p)*(1/(n-s))}
    for(let i=N*2;i<N*M;i++){const j=i*3,w=.6+.4*Math.sin(i*1.7+tt*2.3);for(let c=0;c<3;c++){const p=X[j+c],v=(p-O[j+c])*.955;O[j+c]=p;X[j+c]=p+v+(c===1?-7.5:c===0?wx*w:wz*w)*h*h}}
    for(let q=0;q<5;q++){for(const l of o.L){const a=l[0]*3,b=l[1]*3,dx=X[b]-X[a],dy=X[b+1]-X[a+1],dz=X[b+2]-X[a+2],d=Math.hypot(dx,dy,dz)||1e-6,r=l[2]*k,e=(d-r)/d*l[3]*(d<r?.35:1),A=l[0]<N*2?0:l[1]<N*2?1:.5,B=l[1]<N*2?0:l[0]<N*2?1:.5;X[a]+=dx*e*A;X[a+1]+=dy*e*A;X[a+2]+=dz*e*A;X[b]-=dx*e*B;X[b+1]-=dy*e*B;X[b+2]-=dz*e*B}
      if(q%2===0)for(let i=N*2;i<N*M;i++){const j=i*3;
        // the trunk is wider than it is deep
        {let t=((X[j]-T0[0])*T0[3]+(X[j+1]-T0[1])*T0[4]+(X[j+2]-T0[2])*T0[5])/(T0[3]**2+T0[4]**2+T0[5]**2);if(t>-.1&&t<1.25){const dx=X[j]-T0[0]-T0[3]*t,dz=X[j+2]-T0[2]-T0[5]*t,lx=dx*cy-dz*sy,lz=dx*sy+dz*cy,rx=(.142+.02*t)*k,rz=(.105+.012*t)*k,e=Math.hypot(lx/rx,lz/rz);if(e<1&&e>1e-3){const nx=lx/e,nz=lz/e;X[j]+=(nx-lx)*cy+(nz-lz)*sy;X[j+2]+=-(nx-lx)*sy+(nz-lz)*cy}}}
        for(const c of caps){const L2=c[3]**2+c[4]**2+c[5]**2||1e-6;let t=((X[j]-c[0])*c[3]+(X[j+1]-c[1])*c[4]+(X[j+2]-c[2])*c[5])/L2;t=t<0?0:t>1?1:t;const dx=X[j]-c[0]-c[3]*t,dy=X[j+1]-c[1]-c[4]*t,dz=X[j+2]-c[2]-c[5]*t,d=Math.hypot(dx,dy,dz),r=c[6]+(c[7]-c[6])*t;if(d<r&&d>1e-4){const e=(r-d)/d*.8;X[j]+=dx*e;X[j+1]+=dy*e*.3;X[j+2]+=dz*e}}
        if(X[j+1]<fy)X[j+1]=fy}}}
  o.cloth.geometry.attributes.position.array.set(X);o.cloth.geometry.attributes.position.needsUpdate=true;o.cloth.geometry.computeVertexNormals()}
// ======================= FOCUS =======================
// When something matters the camera says so: it leans in, looks at the thing, the edges darken, bystanders fall silent, and time can slow.
const FO={w:0,p:new THREE.Vector3(),l:new THREE.Vector3(),q:new THREE.Vector3(),on:0,fov:0,shots:null,slow:1,sT:0};
function focusOn(p,l,fov,speed){FO.on=1;FO.tp=p;FO.tl=l;FO.tf=fov||0;FO.sp=speed||4}
function focusSlow(k,sec){FO.slow=k;FO.sT=sec}
// put a hand exactly where it should be: shoulder, elbow and wrist solved together; p = which way the elbow points
const _ia=new THREE.Vector3(),_ib=new THREE.Vector3(),_ic=new THREE.Vector3(),_id=new THREE.Vector3(),_ie=new THREE.Vector3();
function armTo(o,s,t,p,w){const A=o.getObjectByName(s+"Arm"),F=o.getObjectByName(s+"ForeArm"),H=o.getObjectByName(s+"Hand");if(!A||!F||!H)return null;A.getWorldPosition(_ia);F.getWorldPosition(_ib);H.getWorldPosition(_ic);const a=_ia.distanceTo(_ib),b=_ib.distanceTo(_ic);_id.copy(t).sub(_ia);const d=Math.max(Math.abs(a-b)+.004,Math.min(a+b-.004,_id.length()));_id.normalize();const c=(a*a+d*d-b*b)/(2*a*d),x=a*Math.max(-1,Math.min(1,c)),y=Math.sqrt(Math.max(0,a*a-x*x));_ie.copy(p).addScaledVector(_id,-p.dot(_id)).normalize();const e=_ia.clone().addScaledVector(_id,x).addScaledVector(_ie,y),h=_ia.clone().addScaledVector(_id,d);plAim(A,F,e.clone().sub(_ia).normalize(),w);F.getWorldPosition(_ib);plAim(F,H,h.sub(_ib).normalize(),w);return H}
function focusTint(c){let g=$("foG");if(!g){g=document.createElement("div");g.id="foG";g.style.cssText="position:fixed;inset:0;z-index:3;pointer-events:none;opacity:0;transition:opacity .7s";document.body.appendChild(g)}if(c){g.style.background="radial-gradient(ellipse at 50% 46%,transparent 42%,"+c+" 118%)";g.style.opacity=1}else g.style.opacity=0}
// a short filmed opening: [[camera],[look at],seconds,text]
function focusShots(L,done){FO.shots=L;FO.i=0;FO.t=0;FO.done=done;mode="mission";document.body.classList.add("msdlg","shots");input.mx=input.mz=0;focusText(L[0][3])}
function focusText(t){let e=$("foT");if(!e){e=document.createElement("div");e.id="foT";document.body.appendChild(e);e.parentNode.addEventListener("pointerdown",()=>{if(FO.shots&&FO.t>.5)FO.t=99},true)}e.innerHTML=t||"";e.classList.remove("on");void e.offsetWidth;if(t)e.classList.add("on")}
(function(){const c=document.createElement("style");c.textContent=`#foT{position:fixed;left:18px;right:18px;bottom:calc(env(safe-area-inset-bottom) + 92px);z-index:160;color:#fffaf0;font:27px/1.2 Marcellus,serif;text-align:center;text-shadow:0 2px 6px #000b,0 0 24px #0009;opacity:0;pointer-events:none}#foT.on{animation:foT .5s forwards}@keyframes foT{from{opacity:0;transform:translateY(8px)}to{opacity:1;transform:none}}body::before,body::after{content:"";position:fixed;left:0;right:0;height:0;background:#120b06;z-index:20;transition:height .45s;pointer-events:none}body::before{top:0}body::after{bottom:0}body.shots::before,body.shots::after{height:8.5vh}body.shots #top,body.shots #msH,body.shots #msA,body.shots #msE,body.shots #purse,body.shots .mpT,body.shots #mpB,body.shots .cop,body.onms .cbub:not(.ms),body.onms .cop,body.dicing .cbub,body.dicing #top,body.dicing #purse,body.dicing .cop,body.dicing #hint,body.dicing #sway,body.dicing #goal{visibility:hidden!important}`;document.head.appendChild(c)})();
function focusCam(dt){if(FO.shots){const s=FO.shots[FO.i];FO.t+=dt;if(MS.cur&&MS.cur.shotTick)MS.cur.shotTick(dt,FO.i);const u=Math.min(1,FO.t/s[2]),e=u*u*(3-2*u);const p=s[0](e),l=s[1](e);if(FO.qs!==s){FO.qs=s;FO.qa=shotTurn(p,l)}if(FO.qa){const c=Math.cos(FO.qa),n=Math.sin(FO.qa),x=p[0]-l[0],z=p[2]-l[2];p[0]=l[0]+x*c-z*n;p[2]=l[2]+z*c+x*n}focusOn(p,l,s[4]||0,99);FO.w=1;if(FO.t>s[2]){FO.i++;FO.t=0;if(FO.i>=FO.shots.length){const d=FO.done;FO.shots=null;FO.cut=1;focusText("");document.body.classList.remove("msdlg","shots");if(mode==="mission")mode="walk";d&&d()}else focusText(FO.shots[FO.i][3])}}
  if(FO.cut){FO.cut=0;FO.w=0;FO.on=0}
  const b=camera.aspect<1?62:50;if(FO.on){const k=Math.min(1,dt*FO.sp);if(FO.w<.02){FO.p.copy(camPos);FO.l.copy(camLook)}FO.p.x+=(FO.tp[0]-FO.p.x)*k;FO.p.y+=(FO.tp[1]-FO.p.y)*k;FO.p.z+=(FO.tp[2]-FO.p.z)*k;FO.l.x+=(FO.tl[0]-FO.l.x)*k;FO.l.y+=(FO.tl[1]-FO.l.y)*k;FO.l.z+=(FO.tl[2]-FO.l.z)*k;FO.w+=(1-FO.w)*Math.min(1,dt*FO.sp)}else FO.w*=1-Math.min(1,dt*3.2);
  if(FO.w>.01){const w=FO.w;camera.position.lerpVectors(camPos,FO.p,w);FO.q.lerpVectors(camLook,FO.l,w);camera.lookAt(FO.q)}else FO.w=0;const f=b+((FO.on&&FO.tf?FO.tf:b)-b)*FO.w;if(Math.abs(camera.fov-f)>.05){camera.fov+=(f-camera.fov)*Math.min(1,dt*6);camera.updateProjectionMatrix()}FO.on=0;if(window.__camO){camera.position.fromArray(window.__camO[0]);camera.lookAt(window.__camO[1][0],window.__camO[1][1],window.__camO[1][2]);camera.updateMatrixWorld()}}
function focusCut(p,l){FO.p.fromArray(p);FO.l.fromArray(l);FO.w=1}   // a clean cut instead of a sweep
// lean on the walking camera: nearer by k, turned a little towards something
function focusLean(k,x,y,z,bias,fov){// the look may lean, but never so far that you yourself leave the picture
  const p=player.g.position,h=p.y+1.05;{const dx=(x-camLook.x)*bias,dz=(z-camLook.z)*bias,cx=camPos.x-p.x,cz=camPos.z-p.z,L=Math.hypot(cx,cz)||1,m=Math.max(.35,L*k*Math.tan(camera.fov*Math.PI/360)*camera.aspect*.42),sd=(dx*cz-dz*cx)/L,fw=-(dx*cx+dz*cz)/L,s=Math.max(-m,Math.min(m,sd)),f=Math.max(-.3,Math.min(2.5,fw));x=camLook.x+cz/L*s-cx/L*f;z=camLook.z-cx/L*s-cz/L*f;y=camLook.y+(y-camLook.y)*bias*.6;bias=1}focusOn([p.x+(camPos.x-p.x)*k,h+(camPos.y-h)*k,p.z+(camPos.z-p.z)*k],[camLook.x+(x-camLook.x)*bias,camLook.y+(y-camLook.y)*bias,camLook.z+(z-camLook.z)*bias],fov,5)}
function focusFace(a,side){const x=a.g.position.x,y=a.g.position.y,z=a.g.position.z,r=a.g.rotation.y+(side||.35);focusOn([x+Math.sin(r)*1.75,y+1.28,z+Math.cos(r)*1.75],[x,y+(document.body.classList.contains("msdlg")?.18:.78),z],52,3.4)}

// a set shot must never sit behind a wall: turn it round what it looks at until the line is free
function shotTurn(p,l){if(!SOL.b)return 0;const x=p[0]-l[0],z=p[2]-l[2],L=Math.hypot(x,z);if(L<.5)return 0;let B=0,bf=-1;for(const a of[0,.4,-.4,.8,-.8,1.3,-1.3,1.9,-1.9,2.5,-2.5,3.14]){const c=Math.cos(a),n=Math.sin(a),dx=(x*c-z*n)/L,dz=(z*c+x*n)/L;let f=L+.5;for(let q=.7;q<L+.5;q+=.25)if(solAt(l[0]+dx*q,l[2]+dz*q,.12)&&(!SOL.h||solTall(l[0]+dx*q,l[2]+dz*q))){f=q;break}if(f>=L+.5)return a;if(f>bf){bf=f;B=a}}return B}
function solTall(x,z){const c=Math.floor((x-SOL.x)/SOL.s),r=Math.floor((z-SOL.z)/SOL.s);return !(c>=0&&r>=0&&c<SOL.n&&r<SOL.m)||!!SOL.h[r*SOL.n+c]}
// someone who walks between you and your own eyes steps out of the picture
const NH=new Set();function nearHide(){const cx=camera.position.x,cz=camera.position.z,ok=mode==="walk"&&player;const dx=st.px-cx,dz=st.pz-cz,L=Math.hypot(dx,dz)||1;const f=(g,x,z)=>{const u=((x-cx)*dx+(z-cz)*dz)/L,w=Math.abs((x-cx)*dz-(z-cz)*dx)/L,d=Math.hypot(x-cx,z-cz);if(ok&&(d<1.15||u<L-.6&&d<2.1||u>0&&u<L-.75&&w<.42)){if(g.visible){g.visible=false;NH.add(g)}}else if(NH.has(g)){g.visible=true;NH.delete(g)}};if(!ok){for(const g of NH)g.visible=true;NH.clear();return}for(const c of CITS)if(!(LF.h&&LF.h.c===c))f(c.g,c.x,c.z);if(MS.A)for(const a of MS.A)if(a.g&&!(LF.h&&LF.h.c===a))f(a.g,a.x,a.z)}
// ======================= DICE =======================
// Real dice on a board between you and the other: hold them, shake, let go. They fall, roll and knock against each other;
// what lies up is what counts (nothing is decided beforehand).
const DC={on:null,s:.098,W:.35,D:.33};
const DF=[[0,1,0,1],[0,-1,0,6],[1,0,0,2],[-1,0,0,5],[0,0,1,3],[0,0,-1,4]];
function dcMake(dark){const s=DC.s,G=new THREE.Group();const bg=rbox(s,s,s,s*.16);bg.computeBoundingBox();{const e=bg.boundingBox,k=s/(e.max.x-e.min.x);bg.translate(-(e.max.x+e.min.x)/2,-(e.max.y+e.min.y)/2,-(e.max.z+e.min.z)/2);bg.scale(k,s/(e.max.y-e.min.y),s/(e.max.z-e.min.z))}// body and pips in one mesh, coloured by vertex
  const P={1:[[0,0]],2:[[-1,-1],[1,1]],3:[[-1,-1],[0,0],[1,1]],4:[[-1,-1],[1,1],[-1,1],[1,-1]],5:[[-1,-1],[1,1],[-1,1],[1,-1],[0,0]],6:[[-1,-1],[-1,0],[-1,1],[1,-1],[1,0],[1,1]]},n=new THREE.Vector3(),z=new THREE.Vector3(0,0,1),V=[],N=[],C=[],put=(g,c,q,t)=>{const a=g.index?g.toNonIndexed():g,p=a.attributes.position,m=a.attributes.normal,k=new THREE.Color(c).convertSRGBToLinear();for(let i=0;i<p.count;i++){n.fromBufferAttribute(p,i);if(t){n.add(t).applyQuaternion(q)}V.push(n.x,n.y,n.z);n.fromBufferAttribute(m,i);if(t)n.applyQuaternion(q);N.push(n.x,n.y,n.z);C.push(k.r,k.g,k.b)}};
  put(bg,dark?0x8f2f1e:0xf7eeda);const pg=new THREE.CircleGeometry(s*.092,16),nn=new THREE.Vector3(),t=new THREE.Vector3();for(const f of DF){nn.set(f[0],f[1],f[2]);const q=new THREE.Quaternion().setFromUnitVectors(z,nn);for(const p of P[f[3]])put(pg,dark?0xfff2d0:0x140a06,q,t.set(p[0]*s*.27,p[1]*s*.27,s*.507))}
  const g=new THREE.BufferGeometry();g.setAttribute("position",new THREE.Float32BufferAttribute(V,3));g.setAttribute("normal",new THREE.Float32BufferAttribute(N,3));g.setAttribute("color",new THREE.Float32BufferAttribute(C,3));const b=new THREE.Mesh(g,new THREE.MeshStandardMaterial({color:0xffffff,vertexColors:true,roughness:.5}));b.castShadow=true;b.receiveShadow=true;b.renderOrder=1;G.add(b);return{G,p:new THREE.Vector3(),q:new THREE.Quaternion().setFromEuler(new THREE.Euler(Math.random()*6,Math.random()*6,Math.random()*6)),v:new THREE.Vector3(),w:new THREE.Vector3(),still:0}}
const _d1=new THREE.Vector3(),_d2=new THREE.Vector3(),_d3=new THREE.Vector3(),_d4=new THREE.Vector3(),_dq=new THREE.Quaternion();
function dcHit(b,r,n,dep,e,mu){const Ii=6/(DC.s*DC.s);_d2.copy(b.w).cross(r).add(b.v);const vn=_d2.dot(n);b.p.addScaledVector(n,dep*.5);if(vn>=0)return 0;_d3.copy(r).cross(n);const j=-(1+(vn<-.35?e:0))*vn/(1+Ii*_d3.lengthSq());b.v.addScaledVector(n,j);b.w.addScaledVector(_d3,j*Ii);_d4.copy(_d2).addScaledVector(n,-vn);const vt=_d4.length();if(vt>1e-4){_d4.multiplyScalar(-1/vt);_d3.copy(r).cross(_d4);const jt=Math.min(mu*j,vt/(1+Ii*_d3.lengthSq()));b.v.addScaledVector(_d4,jt);b.w.addScaledVector(_d3,jt*Ii)}return-vn}
const DN=[[new THREE.Vector3(0,1,0),0],[new THREE.Vector3(1,0,0),1],[new THREE.Vector3(-1,0,0),1],[new THREE.Vector3(0,0,1),2],[new THREE.Vector3(0,0,-1),2]];
function dcStep(L,h){const s=DC.s/2;let hit=0;for(const b of L){if(b.held||b.done)continue;b.v.y-=9.8*h;b.p.addScaledVector(b.v,h);const wl=b.w.length();if(wl>1e-5){_dq.setFromAxisAngle(_d1.copy(b.w).multiplyScalar(1/wl),wl*h);b.q.premultiply(_dq).normalize()}
    for(const[n,k]of DN)for(let i=0;i<8;i++){_d1.set(i&1?s:-s,i&2?s:-s,i&4?s:-s).applyQuaternion(b.q);const d=(k===0?0:k===1?-DC.W:-DC.D)-(b.p.dot(n)+_d1.dot(n));if(d>0&&(k===0||b.p.y<.34))hit=Math.max(hit,dcHit(b,_d1.clone(),n,d,k?.5:.38,.42))}}
  for(let i=0;i<L.length;i++)for(let j=i+1;j<L.length;j++){const a=L[i],b=L[j];if(a.held||b.held)continue;_d1.copy(b.p).sub(a.p);const d=_d1.length(),m=DC.s*1.16;if(d<m&&d>1e-4){_d1.multiplyScalar(1/d);if(!a.done)a.p.addScaledVector(_d1,-(m-d)/2);if(!b.done)b.p.addScaledVector(_d1,(m-d)/2);const v=(b.v.x-a.v.x)*_d1.x+(b.v.y-a.v.y)*_d1.y+(b.v.z-a.v.z)*_d1.z;if(v<0){const u=v*.75;if(!a.done)a.v.addScaledVector(_d1,u);if(!b.done)b.v.addScaledVector(_d1,-u);a.w.x+=u*6*Math.random();b.w.z-=u*6*Math.random();hit=Math.max(hit,-v)}}}
  for(const b of L){if(b.held||b.done)continue;const e=b.v.lengthSq()+b.w.lengthSq()*.004;const k=e<.03?.965:.9985;b.w.multiplyScalar(k);b.v.x*=k;b.v.z*=k;b.still=e<.012&&b.p.y<DC.s*.95?b.still+h:0}return hit}
function dcUp(b){let m=-9,r=1,n=null;for(const f of DF){_d1.set(f[0],f[1],f[2]).applyQuaternion(b.q);if(_d1.y>m){m=_d1.y;r=f[3];n=f}}return{v:r,up:m,n}}
// ---------- the cup: the dice are loose inside it, thrown about by how it is moved ----------
const CUPR=.098,CUPH=.20,CUPS=.80;
function cupMake(){const G=new THREE.Group(),r=CUPR,h=CUPH,L=[[0,-.008],[r*.82,-.008],[r*.9,.01],[r*1.0,h*.5],[r*1.1,h],[r*1.18,h+.006],[r*1.16,h-.012],[r*1.02,h-.02],[r*.94,h*.5],[r*.84,.014],[0,.012]].map(p=>new THREE.Vector2(p[0],p[1])),b=new THREE.Mesh(new THREE.LatheGeometry(L,30),new THREE.MeshStandardMaterial({color:0x3d1d0d,roughness:.85,side:THREE.DoubleSide}));b.castShadow=b.receiveShadow=true;b.renderOrder=1;G.add(b);for(const y of[.045,.165]){const t=new THREE.Mesh(new THREE.TorusGeometry(r*(y<.1?.97:1.09),.007,8,30),new THREE.MeshStandardMaterial({color:0xa8742a,roughness:.6}));t.rotation.x=Math.PI/2;t.position.y=y;t.renderOrder=1;G.add(t)}
  return{G,p:new THREE.Vector3(),v:new THREE.Vector3(),q:new THREE.Quaternion(),a:new THREE.Vector3(),pv:new THREE.Vector3()}}
function cupLoad(c,L){L.forEach((d,i)=>{d.held=1;d.done=0;d.cup=c;d.l=new THREE.Vector3(i?.03:-.03,.05+i*.08,i?.01:-.01);d.lv=new THREE.Vector3();d.w.set(0,0,0)});c.L=L}
function cupMove(c,x,y,z,k,dt){const n=Math.max(1,Math.round(dt*240)),h=dt/n;for(let i=0;i<n;i++){const ax=(x-c.p.x)*k-c.v.x*2*Math.sqrt(k)*.62,ay=(y-c.p.y)*k-c.v.y*2*Math.sqrt(k)*.62,az=(z-c.p.z)*k-c.v.z*2*Math.sqrt(k)*.62;c.v.x+=ax*h;c.v.y+=ay*h;c.v.z+=az*h;c.p.addScaledVector(c.v,h);cupRattle(c,ax,ay,az,h)}}
function cupRattle(c,ax,ay,az,h){if(!c.L)return;const iq=_dq.copy(c.q).invert(),f=_d1.set(-ax,-9.8-ay,-az).applyQuaternion(iq),R=CUPR*.88-DC.s*CUPS*.66,r=DC.s*CUPS*.62;let m=f.length();if(m>70)f.multiplyScalar(70/m);const kick=(d,n,j)=>{if(j<.12)return;d.w.x+=(n.z*d.lv.y-n.y*d.lv.z)*9+(Math.random()-.5)*j*14;d.w.y+=(n.x*d.lv.z-n.z*d.lv.x)*9+(Math.random()-.5)*j*14;d.w.z+=(n.y*d.lv.x-n.x*d.lv.y)*9+(Math.random()-.5)*j*14;c.hit=Math.max(c.hit||0,j)};
  for(const d of c.L){if(d.cup!==c)continue;const l=d.l,v=d.lv;v.addScaledVector(f,h);l.addScaledVector(v,h);const N=_d2;if(l.y<r*.86){l.y=r*.86;if(v.y<0){kick(d,N.set(0,1,0),-v.y);v.y*=-.42;v.x*=.93;v.z*=.93}}const top=CUPH*1.02;if(l.y>top){l.y=top;if(v.y>0){kick(d,N.set(0,-1,0),v.y);v.y*=-.35}}const q=Math.hypot(l.x,l.z);if(q>R){const nx=l.x/q,nz=l.z/q,vn=v.x*nx+v.z*nz;l.x=nx*R;l.z=nz*R;if(vn>0){kick(d,N.set(-nx,0,-nz),vn);v.x-=nx*vn*1.45;v.z-=nz*vn*1.45}}}
  const[a,b]=c.L;if(a&&b&&a.cup===c&&b.cup===c){_d3.copy(b.l).sub(a.l);let q=_d3.length();const m2=DC.s*CUPS*1.15;if(q<m2){if(q<1e-4){_d3.set(0,1,0);q=1}_d3.multiplyScalar(1/q);a.l.addScaledVector(_d3,-(m2-q)/2);b.l.addScaledVector(_d3,(m2-q)/2);const v=(b.lv.x-a.lv.x)*_d3.x+(b.lv.y-a.lv.y)*_d3.y+(b.lv.z-a.lv.z)*_d3.z;if(v<0){a.lv.addScaledVector(_d3,v*.7);b.lv.addScaledVector(_d3,-v*.7);kick(a,_d3,-v);kick(b,_d3,-v)}}}
  for(const d of c.L){if(d.cup!==c)continue;const wl=d.w.length();if(wl>26)d.w.multiplyScalar(26/wl);d.w.multiplyScalar(1-3.2*h);if(wl>1e-3){_dq.setFromAxisAngle(_d1.copy(d.w).normalize(),d.w.length()*h);d.q.premultiply(_dq).normalize()}}}
function cupShow(c){c.G.position.copy(c.p);c.G.quaternion.copy(c.q);for(const d of c.L||[])if(d.cup===c)d.p.copy(d.l).applyQuaternion(c.q).add(c.p);if((c.hit||0)>.3&&performance.now()-(c.sn||0)>38){c.sn=performance.now();try{Snd.tick()}catch(e){}if(c.mine&&c.hit>.9)buzz(6)}c.hit=0}
function cupLean(c,x,z,k){_d1.set(z,0,-x);const l=_d1.length();if(l<1e-4)_dq.identity();else _dq.setFromAxisAngle(_d1.multiplyScalar(1/l),l);c.q.slerp(_dq,k)}
function cupPour(c,L,vx,vy,vz){for(const d of L){d.cup=null;d.p.copy(d.l).applyQuaternion(c.q).add(c.p);d.p.x=Math.max(-DC.W*.8,Math.min(DC.W*.8,d.p.x));d.p.y=Math.max(.12,Math.min(.32,d.p.y));d.p.z=Math.max(-DC.D*.82,Math.min(DC.D*.82,d.p.z))}if(Math.abs(L[0].p.x-L[1].p.x)<.11&&Math.abs(L[0].p.z-L[1].p.z)<.11){L[0].p.x-=.056;L[1].p.x+=.056}dcThrow(L,vx,vy,vz)}
// ---------- the game ----------
function gameOpen(c){const L=ERA.life,stake=2;if(st.coins<stake){verbSay(c,"Come back when you have "+stake+" "+L.coin+" to put down.");return}st.coins-=stake;lifePurse();
  $("verbV").classList.add("hidden");mode="dice";document.body.classList.add("dicing","msdlg");c.state="dice";c.wait=1e4;citAct(c,"idle");
  const a=Math.atan2(st.px-c.x,st.pz-c.z),mx=c.x+Math.sin(a)*.60,mz=c.z+Math.cos(a)*.60,G=new THREE.Group();G.position.set(mx,floorAt(mx,mz)+.40,mz);G.rotation.y=a;scene.add(G);const wd=new THREE.MeshStandardMaterial({color:0x6e4424,roughness:.8}),fl=new THREE.MeshStandardMaterial({color:0x5a2f22,roughness:1}),W=DC.W,D=DC.D;
  const bx=(w,h,d,x,y,z,m)=>{const o=new THREE.Mesh(new THREE.BoxGeometry(w,h,d),m);o.position.set(x,y,z);o.castShadow=o.receiveShadow=true;G.add(o)};bx(W*2,.03,D*2,0,-.015,0,fl);for(const s of[-1,1]){bx(.05,.13,D*2+.1,s*(W+.025),.045,0,wd);bx(W*2,.13,.05,0,.045,s*(D+.025),wd)}bx(W*1.5,.34,D*1.4,0,-.2,0,wd);
  const mk=(n,dk)=>Array.from({length:n},()=>{const d=dcMake(dk);G.add(d.G);d.held=1;return d});
  DC.on={c,G,a,stake,me:0,them:0,r:0,mine:mk(2,0),his:mk(2,1),cu:cupMake(),ch:cupMake(),ph:"",hx:0,hz:.2,hv:[0,0],tr:[]};player.g.visible=false;c.g.rotation.y=a;{const p=G.position;focusCut([p.x+Math.sin(a)*1.25,p.y+1.0,p.z+Math.cos(a)*1.25],[c.x+(p.x-c.x)*.25,p.y+.36,c.z+(p.z-c.z)*.25])}focusTint("#1a0f08b8");uiShown();dcRound()}
function dcRound(){const g=DC.on;g.r++;g.re=0;g.th=null;g.roll=null;if(!g.cu.G.parent){g.G.add(g.cu.G,g.ch.G);g.cu.mine=1;g.cu.p.set(0,.012,DC.D+.165);g.ch.p.set(-.12,.3,-DC.D-.12)}cupLoad(g.cu,g.mine);cupLoad(g.ch,g.his);g.ph="his";g.t=0;dcUI("<b>"+(g.c.name||"They")+"</b> shakes the cup…")}
function dcThrow(L,vx,vy,vz){L.forEach((d,i)=>{d.held=0;d.done=0;d.still=0;d.v.set(vx+(Math.random()-.5)*.35,vy+Math.random()*.25,vz+(Math.random()-.5)*.35);d.w.set((Math.random()-.5)*46,(Math.random()-.5)*30,(Math.random()-.5)*46)});try{Snd.tick()}catch(e){}}
function dcUI(t,b){const v=$("dcV");v.classList.add("on");const g=DC.on;v.innerHTML='<div class="sc"><span>You <b>'+g.me+"</b></span><i>"+ERA.life.game+" · round "+g.r+" of 3</i><span><b>"+g.them+"</b> "+(g.c.name||"Them")+'</span></div><p>'+t+"</p>"+(b?'<div class="bt">'+b.map((x,i)=>'<button data-i="'+i+'" class="'+(i?"":"m")+'">'+x[0]+"</button>").join("")+"</div>":"");if(b)v.querySelectorAll("button").forEach(e=>e.onclick=()=>{Snd.click();b[+e.dataset.i][1]()})}
(function(){const c=document.createElement("style");c.textContent=`#dcV{position:fixed;left:0;right:0;bottom:0;z-index:12;display:none;padding:12px 16px calc(env(safe-area-inset-bottom) + 18px);text-align:center;color:#2a1d16;font:18px/1.35 Georgia,serif;background:#fff8e8f4;border-top:2px solid #8a5a2a;border-radius:20px 20px 0 0}#dcV.on{display:block}#dcV p{margin:8px 0;min-height:26px}#dcV .sc{display:flex;justify-content:space-between;align-items:center;font-size:17px}#dcV .sc b{font:28px Marcellus,serif;color:#a8431f}#dcV .sc i{font-style:normal;font-size:14px;opacity:.75}#dcV .bt{display:flex;gap:10px;justify-content:center}#dcV .bt button{flex:1;min-height:52px;border-radius:26px;border:2px solid #8a5a2a;background:#fff;color:#2a1d16;font:17px Georgia,serif}#dcV .bt button.m{background:#2f7a4a;border-color:#2f7a4a;color:#fff}#dcP{position:fixed;inset:0;z-index:11;display:none;touch-action:none}body.dicing #dcP{display:block}`;document.head.appendChild(c);const v=document.createElement("div");v.id="dcV";const p=document.createElement("div");p.id="dcP";document.body.append(p,v);
  const w=new THREE.Vector3(),at=e=>{const g=DC.on;ray.setFromCamera({x:e.clientX/innerWidth*2-1,y:-(e.clientY/innerHeight)*2+1},camera);const y=g.G.position.y+.2,k=(y-ray.ray.origin.y)/(ray.ray.direction.y||-1e-3);w.copy(ray.ray.origin).addScaledVector(ray.ray.direction,k);g.G.worldToLocal(w);return[Math.max(-DC.W*.8,Math.min(DC.W*.8,w.x)),Math.max(-DC.D*.7,Math.min(DC.D*1.6,w.z))]};
  p.addEventListener("pointerdown",e=>{const g=DC.on;if(!g||g.ph!=="mine")return;p.setPointerCapture(e.pointerId);g.drag=1;g.shk=0;const q=at(e);g.hx=q[0];g.hz=q[1];g.tr=[[performance.now(),...q]]});
  p.addEventListener("pointermove",e=>{const g=DC.on;if(!g||!g.drag)return;const q=at(e),n=performance.now();g.hx=q[0];g.hz=q[1];g.tr.push([n,...q]);while(g.tr.length>2&&n-g.tr[0][0]>110)g.tr.shift();});
  const up=()=>{const g=DC.on;if(!g||!g.drag)return;g.drag=0;const a=g.tr[0],b=g.tr[g.tr.length-1],t=Math.max(.03,(b[0]-a[0])/1000);let vx=(b[1]-a[1])/t,vz=(b[2]-a[2])/t;const s=Math.hypot(vx,vz);if(s<.5){vx=(Math.random()-.5)*.5;vz=-1.5}else if(s>3.2){vx*=3.2/s;vz*=3.2/s}g.ph="tip";g.t=0;g.fl=[vx,vz];dcUI("…")};p.addEventListener("pointerup",up);p.addEventListener("pointercancel",up)})();
function dcTick(dt){const g=DC.on;if(!g)return;if(DC.drv)DC.drv();g.t+=dt;const c=g.c;citFace(c,st.px,st.pz,dt,5);
  const a=g.a,p=g.G.position,look=g.ph==="his"&&g.t<1.3||g.ph==="end";// first the face across the board, then the board
  if(look)focusOn([p.x+Math.sin(a)*1.25,p.y+1.0,p.z+Math.cos(a)*1.25],[c.x+(p.x-c.x)*.25,p.y+.34,c.z+(p.z-c.z)*.25],54,4);else focusOn([p.x+Math.sin(a)*.72,p.y+1.42,p.z+Math.cos(a)*.72],[p.x+Math.sin(a)*.17,p.y-.1,p.z+Math.cos(a)*.17],52,4);
  const U=g.cu,H=g.ch,sa=Math.sin(a),ca=Math.cos(a);
  // the other one: the cup in the right hand, the left laid over it; shaken by the ear, then tipped out on to the board
  if(g.ph==="his"&&!g.thr){const o=c.o,t=g.t,sh=ckS(.25,.5,t)*(1-ckS(1.4,1.5,t)),ph=T*22,tip=ckS(1.48,1.76,t),up=ckS(0,.3,t),B=Math.sin(ph)*.055*sh,S=Math.cos(ph*.5+.6)*.022*sh;
    // where the cup is: held before the chest, then carried out over the edge
    const lx=-.02-.05*tip+S,ly=.17+B+.10*up+.10*tip,lz=-.60+.225+.18*tip;_d4.set(lx,ly,lz);cupMove(H,lx,ly-CUPH*.5,lz,5200,dt);cupLean(H,Math.sin(ph*.5)*.12*sh,tip*2.0,Math.min(1,dt*30));
    const W=(x,y,z)=>g.G.localToWorld(new THREE.Vector3(x,y,z)),out=q=>new THREE.Vector3(ca*q,-.75,-sa*q).addScaledVector(new THREE.Vector3(sa,0,ca),-.35).normalize(),cx=H.p.x,cy=H.p.y+CUPH*.42,cz=H.p.z,k=CUPR+.028;
    armTo(o,"Right",W(cx-k,cy,cz-.005),out(-1),up);armTo(o,"Left",W(cx+k,cy+.01,cz-.005),out(1),up*(1-tip));
    if(t>1.74){g.thr=1;cupPour(H,g.his,(Math.random()-.5)*.6,.15,1.2+Math.random()*.6);citAct(c,"talk")}}
  else if(g.thr||g.ph!=="his"){cupLean(H,0,0,Math.min(1,dt*9));cupMove(H,-DC.W-.17,.0,-DC.D*.5,90,dt)}
  // you: the cup follows the finger; let go in a flick and it tips over in that direction
  if(g.ph==="mine"){const y=g.drag?.17+Math.min(.07,Math.hypot(U.v.x,U.v.z)*.02):.012;cupMove(U,g.drag?g.hx:0,y,g.drag?g.hz:DC.D+.165,g.drag?900:120,dt);cupLean(U,Math.max(-.5,Math.min(.5,U.v.x*.16)),Math.max(-.5,Math.min(.5,U.v.z*.16)),Math.min(1,dt*14));g.shk=(g.shk||0)+(g.drag?Math.hypot(U.v.x,U.v.z)*dt:0)}
  else if(g.ph==="tip"){const l=Math.hypot(g.fl[0],g.fl[1])||1,u=Math.min(1,g.t/.2);cupMove(U,Math.max(-DC.W*.6,Math.min(DC.W*.6,g.hx+g.fl[0]/l*.05)),.20,Math.max(-.05,Math.min(DC.D*.9,g.hz+g.fl[1]/l*.05)),500,dt);cupLean(U,g.fl[0]/l*2*u,g.fl[1]/l*2*u,Math.min(1,dt*30));if(g.t>.17){cupPour(U,g.mine,g.fl[0],.25,g.fl[1]);g.ph="roll";g.t=0}}
  else if(g.ph!=="his"){cupLean(U,0,0,Math.min(1,dt*9));cupMove(U,DC.W+.17,.0,DC.D*.5,90,dt)}else cupMove(U,0,.012,DC.D+.165,90,dt);
  cupShow(U);cupShow(H);
  const A=g.his.concat(g.mine),n=Math.max(1,Math.min(14,Math.round(dt*300)));let hit=0;for(let i=0;i<n;i++)hit=Math.max(hit,dcStep(A,Math.min(.004,dt/n)));if(hit>.45&&performance.now()-(g.sn||0)>45){g.sn=performance.now();try{Snd.tick()}catch(e){}if(hit>1.4)buzz(8)}
  for(const d of A){if(!d.held&&!d.done&&(d.still>.22||g.t>7)){const u=dcUp(d);if(u.up>.985||g.t>7){d.done=1;d.val=u.v;_d1.set(u.n[0],u.n[1],u.n[2]).applyQuaternion(d.q);_dq.setFromUnitVectors(_d1,_d2.set(0,1,0));d.q.premultiply(_dq);d.p.y=DC.s/2;d.v.set(0,0,0);d.w.set(0,0,0)}else{d.w.x+=(Math.random()-.5)*9;d.w.z+=(Math.random()-.5)*9;d.v.y+=.35;d.still=0}}{const k=d.cup?CUPS:1;d.gs=(d.gs||k)+(k-(d.gs||k))*Math.min(1,dt*20);if(d.cup)d.gs=k;d.G.scale.setScalar(d.gs)}d.G.position.copy(d.p);d.G.quaternion.copy(d.q)}
  const ok=L=>L.every(d=>d.done),sum=L=>L[0].val+L[1].val;
  if(g.ph==="his"&&g.thr&&ok(g.his)){g.thr=0;g.th=sum(g.his);if(g.th<6&&!g.hr){g.hr=1;g.t=0;g.thr=0;cupLoad(g.ch,g.his);dcUI((c.name||"They")+" throws "+g.th+". “No. Again.”");return}g.hr=0;g.ph="mine";g.hx=0;g.hz=.18;dcUI((c.name||"They")+" has <b>"+g.th+"</b>. Your turn: hold the cup, <b>shake it</b>, and flick the dice out.")}
  if(g.ph==="roll"&&ok(g.mine)){g.roll=sum(g.mine);g.ph="ask";if(g.re||g.roll>g.th&&g.roll>=11){dcEnd();return}dcUI("You have <b>"+g.roll+"</b> against "+g.th+".",[["Keep "+g.roll,()=>dcEnd()],["Throw again",()=>{g.re=1;g.ph="mine";cupLoad(g.cu,g.mine);dcUI("Once more. This one you must keep.")}]])}
  if(g.ph==="wait"&&g.t>1.9){if(g.me>=2||g.them>=2||g.r>=3)dcOver();else dcRound()}}
function dcEnd(){const g=DC.on,a=g.roll,b=g.th;if(a>b){g.me++;Snd.chime(1);citAct(g.c,"angry")}else if(b>a){g.them++;Snd.thud();citAct(g.c,"cheer")}g.ph="wait";g.t=0;dcUI("<b>"+a+"</b> against <b>"+b+"</b>. "+(a>b?"Your round.":b>a?"Their round.":"A tie."))}
function dcOver(){const g=DC.on,c=g.c,L=ERA.life,won=g.me>g.them,tie=g.me===g.them,m=lifeMem(c);g.ph="end";let gain=0;if(won){lifeFame(2,true,1);gain=g.stake*2+(waySchool().k==="merch"?1:0);st.coins+=gain;wayAdd("merch",2);Snd.sting("card");citAct(c,"angry")}else if(tie){st.coins+=g.stake;citAct(c,"talk")}else{Snd.thud();citAct(c,"cheer")}if(!m.played){m.played=1;lifeOp(c,.08,.2)}lifeDeed("play",c);lifePurse();save();
  dcUI(won?"You win <b>"+gain+"</b> "+L.coin+". “Beginner’s luck.”":tie?"Honours even. You take your stake back.":"You lose your "+g.stake+" "+L.coin+". “Ha! Sit down again whenever you like.”",[["Thank them",()=>dcShut()],["Another game",()=>{const k=g.c;dcShut();gameOpen(k)}]])}
function dcShut(){const g=DC.on;if(!g)return;scene.remove(g.G);DC.on=null;$("dcV").classList.remove("on");document.body.classList.remove("dicing","msdlg");focusTint(null);player.g.visible=true;g.c.state="stand";g.c.wait=2;citAct(g.c,"idle");swT=g.c;verbClose()}
// ======================= MISSIONS =======================
// Things to do with your body and your eyes, not with an argument: chase, put out, race, sneak, find out.
// An era lists them in MISSIONS[era]; each has a marker in the world, start(), tick(dt) and ends with msEnd(). One at a time.
const MS={cur:null,L:[],top:0,track:null,A:[],marks:[],t:0};
const msRnd=(a,b)=>a+Math.random()*(b-a),msDist=(x,z)=>Math.hypot(x-st.px,z-st.pz);
function msFree(x,z,r){r=r||.6;if(!blocked(x,z)&&!solAt(x,z,r))return[x,z];for(let R=.8;R<14;R+=.8)for(let k=0;k<16;k++){const X=x+Math.cos(k*.3927)*R,Z=z+Math.sin(k*.3927)*R;if(!blocked(X,Z)&&!solAt(X,Z,r)&&floorAt(X,Z)<.1)return[X,Z]}return[x,z]}
// ---------- people who act in a mission: the townspeople's bodies with the runner's stride ----------
function msActor(model,hue,x,z,done){const a={x,z,g:new THREE.Group(),r:0,v:0,cur:null,acts:{},ms:1,stun:0};a.g.position.set(x,floorAt(x,z),z);scene.add(a.g);contact(a.g,.8);MS.A.push(a);
  Promise.all([getModel(model),getModel("pl_boy")]).then(([g,p])=>{const o=THREE.SkeletonUtils.clone(g.scene);o.traverse(m=>{if(!m.isMesh)return;m.castShadow=true;m.frustumCulled=false;m.material=m.material.clone();m.material.metalness=0;m.material.roughness=.8;if(hue&&!Array.isArray(hue)&&m.material.map)m.material.map=redye(m.material.map,hue,1)});if(Array.isArray(hue))lookOn(o,model,hue);a.g.add(o);a.o=o;a.mixer=new THREE.AnimationMixer(o);g.animations.forEach(c=>a.acts[c.name]=a.mixer.clipAction(c));const r=/^rg_/.test(model)?null:p.animations.find(c=>c.name==="run");if(r)a.acts.run=a.mixer.clipAction(r);msPlay(a,"idle");done&&done(a)}).catch(e=>console.warn("actor",e));return a}
function msPlay(a,n){const c=a.acts[n]||a.acts.idle;if(!c||a.cur===n)return;c.reset().fadeIn(.18).play();if(a.act)a.act.fadeOut(.18);a.act=c;a.cur=n}
function msGo(a,tx,tz,spd,dt){let dx=tx-a.x,dz=tz-a.z;const d=Math.hypot(dx,dz)||1;dx/=d;dz/=d;let best=null;for(const q of[0,.5,-.5,1,-1,1.5,-1.5,2.1,-2.1]){const s=Math.sin(q),c=Math.cos(q),x=dx*c-dz*s,z=dz*c+dx*s;if(!blocked(a.x+x*.6,a.z+z*.6)&&!blocked(a.x+x*1.3,a.z+z*1.3)){best=[x,z];break}}if(!best)best=[dx,dz];
  a.v+=(spd-a.v)*Math.min(1,dt*4);let w=Math.atan2(best[0],best[1])-a.r;w=Math.atan2(Math.sin(w),Math.cos(w));a.r+=Math.max(-7*dt,Math.min(7*dt,w*9*dt));const k=Math.max(.25,Math.cos(w));const p=solPush(a.x+Math.sin(a.r)*a.v*k*dt,a.z+Math.cos(a.r)*a.v*k*dt,.24);a.x=p[0];a.z=p[1];msPlay(a,a.v>2.4&&a.acts.run?"run":a.v>.15?"walk":"idle");if(a.acts.walk)a.acts.walk.timeScale=Math.max(.6,a.v/.78);if(a.acts.run)a.acts.run.timeScale=Math.max(.8,Math.min(1.7,a.v/2.6));return d}
function msClear(){if(LF.h&&LF.h.k===6){LF.h=null;handLabel()}LF.fly=LF.fly.filter(f=>f.k!==6);LF.down=LF.down.filter(f=>f.k!==6);MS.A.forEach(a=>{scene.remove(a.g);if(a.bub)a.bub.remove()});MS.A=[];(MS.things||[]).forEach(o=>scene.remove(o));MS.things=[];MS.top=0;MS.th=null;msBeam(null);MS.carryJar=0}
function msAdd(o){(MS.things=MS.things||[]).push(o);scene.add(o);return o}
// a pillar of light where you are going
function msBeam(x,z){if(x==null){if(MS.bm)MS.bm.visible=false;return}if(!MS.bm){MS.bm=new THREE.Mesh(new THREE.CylinderGeometry(.75,.75,8,24,1,true),new THREE.MeshBasicMaterial({color:0xffc850,transparent:true,opacity:.26,side:THREE.DoubleSide,depthWrite:false,blending:THREE.AdditiveBlending,fog:false}));scene.add(MS.bm)}MS.bm.visible=true;MS.bm.position.set(x,floorAt(x,z)+4,z);MS.bm.material.opacity=.2+Math.sin(T*3)*.07}
function msFace(x,z){st.yaw=Math.atan2(-(x-st.px),-(z-st.pz));facing=Math.atan2(x-st.px,z-st.pz);const d=4.6;camPos.set(st.px+Math.sin(st.yaw)*d,floorAt(st.px,st.pz)+2.2,st.pz+Math.cos(st.yaw)*d);camLook.set(st.px,1.2,st.pz)}
function msSay(a,t,s){if(!a.bub){a.bub=document.createElement("div");document.body.appendChild(a.bub)}a.bub.textContent=t;a.bub.className="cbub ms on";a.bT=s||3}
// ---------- on screen ----------
(function(){const c=document.createElement("style");c.textContent=`#msH{position:fixed;left:50%;top:calc(env(safe-area-inset-top) + 64px);transform:translateX(-50%);z-index:7;width:min(92vw,400px);background:#fff8e8f2;border:2px solid #8a5a2a;border-radius:18px;padding:8px 14px;color:#2a1d16;font:16px/1.3 Georgia,serif;text-align:center;display:none}#msH.on{display:block}#msH b{font:19px Marcellus,serif}#msH .bar{height:9px;border-radius:5px;background:#e6d3ae;margin-top:6px;overflow:hidden}#msH .bar i{display:block;height:100%;background:#2f7a4a}
#msA{position:fixed;left:50%;bottom:calc(env(safe-area-inset-bottom) + 176px);transform:translateX(-50%);z-index:8;min-height:54px;padding:12px 26px;border-radius:28px;background:#d8632a;border:2px solid #fff3dc;color:#fff;font:600 18px Georgia,serif;box-shadow:0 5px 18px #0005;display:none;white-space:nowrap}#msA.on{display:block}
#msV{position:fixed;inset:0;z-index:158;display:none;align-items:flex-end;justify-content:center;background:linear-gradient(#0000 30%,#1a0f0899);padding:0 10px calc(env(safe-area-inset-bottom) + 12px)}#msV.on{display:flex}#msV .p{width:min(100%,460px);max-height:78vh;overflow:auto;background:#fff8e8;border:2px solid #8a5a2a;border-radius:22px;padding:18px;color:#2a1d16;font:17px/1.42 Georgia,serif}#msV.fc .p{max-height:56vh}#msV.fc{background:linear-gradient(#0000 45%,#1a0f0866)}#msV h2{font:26px Marcellus,serif;margin:0 0 6px;color:#2a1d16}#msV p{margin:0 0 12px}#msV button{display:block;width:100%;min-height:50px;margin-top:8px;padding:10px 16px;border-radius:16px;border:2px solid #8a5a2a;background:#fff;color:#2a1d16;font:17px/1.3 Georgia,serif;text-align:left}#msV button.m{background:#2f7a4a;color:#fff;border-color:#2f7a4a;text-align:center}#msV button small{display:block;opacity:.75;font-size:14px}#msV .w{display:flex;flex-wrap:wrap;gap:7px;margin:6px 0 10px}#msV .w button{width:auto;min-height:44px;margin:0;border-radius:22px;padding:8px 14px}#msV .w button.on{background:#e9c07a}#msV .s{font-size:19px;line-height:1.7;background:#f3e3c2;border-radius:14px;padding:12px}#msV .s u{text-decoration:none;border-bottom:2px solid #8a5a2a;padding:0 6px;color:#a8431f}
#msE{position:fixed;z-index:7;font:600 14px Georgia,serif;color:#fff;background:#d8632a;padding:4px 10px;border-radius:12px;pointer-events:none;display:none}#msR{position:fixed;left:0;right:0;bottom:calc(env(safe-area-inset-bottom) + 30px);z-index:9;display:none;justify-content:space-between;padding:0 22px}#msR.on{display:flex}#msR button{width:118px;height:118px;border-radius:50%;font-size:46px;background:#fff8e8;border:4px solid #d8632a;touch-action:none}#msR button.hit{background:#ffd24a}
body.onms #goal,body.onms #sway,body.onms #act,body.onms #act2:not(.x),body.onms #buildBtn,body.onms #also,body.onms #pickB,body.onms #hint,body.onms #purse,body.msrace #stickBase,body.msrace #jumpBtn,body.msrace #handB,body.msdlg #stickBase,body.msdlg #jumpBtn,body.msdlg #handB,body.msdlg #act,body.msdlg #goal,body.msdlg #buildBtn,body.film #msH,body.film #msA,body.building #msA,body.film #msE,body.shots #msR{display:none!important}`;document.head.appendChild(c);
  for(const [t,i] of[["div","msH"],["button","msA"],["div","msV"],["div","msE"],["div","msR"]]){const e=document.createElement(t);e.id=i;document.body.appendChild(e)}$("msR").innerHTML='<button data-f="0" aria-label="Left foot">🦶</button><button data-f="1" aria-label="Right foot">🦶</button>';$("msR").lastChild.style.transform="scaleX(-1)";
  $("msR").addEventListener("pointerdown",e=>{const b=e.target.closest("button");if(!b)return;e.preventDefault();if(MS.cur&&MS.cur.foot)MS.cur.foot(+b.dataset.f)});addEventListener("keydown",e=>{if(e.repeat||!MS.cur||!MS.cur.foot)return;if(e.key==="ArrowLeft"||e.key==="a")MS.cur.foot(0);if(e.key==="ArrowRight"||e.key==="d")MS.cur.foot(1)});
  $("msA").addEventListener("click",()=>{const f=MS.act;if(f&&mode==="walk"){Snd.click();f()}});addEventListener("keydown",e=>{if((e.key==="e"||e.key==="Enter")&&$("msA").classList.contains("on")&&mode==="walk"&&MS.act){e.stopImmediatePropagation();MS.act()}},true)})();
function msHud(t,f){const h=$("msH");if(t==null){h.classList.remove("on");return}const s=t+(f!=null?'<div class="bar"><i style="width:'+Math.round(Math.max(0,Math.min(1,f))*100)+'%;background:'+(f<.3?"#c23a22":"#2f7a4a")+'"></i></div>':"");if(MS.hs!==s){MS.hs=s;h.innerHTML=s}h.classList.add("on")}
function msAct(t,f){const a=$("msA");MS.act=f||null;a.classList.toggle("on",!!t);if(t&&MS.at!==t){a.textContent=MS.at=t}if(!t)MS.at=null}
// a sheet with text and choices: [[label, small, fn, main]]
function msTell(h,p,ch){if(mode==="walk")mode="mission";document.body.classList.add("msdlg");input.mx=input.mz=0;walkTo=null;const v=$("msV");focusText("");v.classList.toggle("fc",!!MS.face);v.innerHTML='<div class="p"><h2></h2><p></p></div>';v.querySelector("h2").textContent=h;v.querySelector("p").innerHTML=p;const b=v.firstChild;for(const c of ch){const e=document.createElement("button");e.innerHTML=c[0]+(c[1]?"<small>"+c[1]+"</small>":"");if(c[3])e.className="m";e.onclick=()=>{if(performance.now()-MS.vt<350)return;Snd.click();msShut();c[2]&&c[2]()};b.appendChild(e)}MS.vt=performance.now();v.classList.add("on")}
function msShut(){$("msV").classList.remove("on");document.body.classList.remove("msdlg");if(mode==="mission")mode="walk";MS.face=null;if(MS.hid&&player){player.g.visible=true;MS.hid=0}}
function msBegin(m){MS.cur=m;MS.at=null;msAct(null);m.t=0;document.body.classList.add("onms");if(LF.h)liftThrow(0);m.start();focusTint(m.tint||"#1a0f08b0");if(m.shots)focusShots(m.shots(),null)}
function msStop(){const m=MS.cur;MS.cur=null;if(m&&m.lis){m.lis=null;$("msV").classList.remove("on");document.body.classList.remove("msdlg")}msClear();msNight(0);focusTint(null);FO.slow=1;MS.face=null;msHud(null);msAct(null);document.body.classList.remove("onms","msrace");$("msR").classList.remove("on");$("msE").style.display="none";input.mx=input.mz=0;if(m&&m.off)m.off();setTimeout(()=>{try{updateGoal()}catch(e){}},50)}
// what a finished mission is worth: the town talks about it, and some people lean your way
function msEnd(m,o){st.ms=st.ms||{};const first=!st.ms[m.id];if(o.win)st.ms[m.id]=Object.assign(st.ms[m.id]||{},{d:1,k:o.k||(st.ms[m.id]||{}).k,b:o.best!=null?Math.min(o.best,(st.ms[m.id]||{}).b||1e9):(st.ms[m.id]||{}).b});msStop();const R=[];if(o.win&&first){if(o.lean&&CITS.length){const b=swayVotes?swayVotes():0,L=CITS.filter(c=>c.op<.25).sort((a,b)=>b.op-a.op).slice(0,o.lean);L.forEach(c=>{c.op=Math.min(1,c.op+.42);if(SW&&SW.ops)SW.ops[c.i]=c.op});const n=swayVotes()-b;if(n>0)R.push("⚖ "+n+" more jurors lean your way")}if(o.coins){st.coins=(st.coins||0)+o.coins;R.push("🪙 +"+o.coins+" "+ERA.life.coin)}if(o.fame){lifeFame(o.fame,true,1);R.push("★ The town talks about you")}homeStones(3);PROFILE.insight=(PROFILE.insight||0)+1;try{updInsight()}catch(e){}R.push("✦ +1 insight","🧱 +3 stones for your school")}
  save();try{swayHud();lifePurse()}catch(e){}Snd.chime(o.win?2:0);if(o.win)buzz(40);msTell(o.h,o.p+(R.length?"<br><br><b>"+R.join("<br>")+"</b>":""),[["Back to the city","",null,1]].concat(o.again?[["Try again","",()=>msBegin(m)]]:[]))}
function msNight(v){MS.nt=v;const u=window.__GP&&__GP.uniforms.nite;if(u)MS.nv=u;if(!v&&MS.cs){MS.cs.forEach(([c,x,z])=>{c.x=x;c.z=z;c.g.visible=true;c.state="stand";c.wait=1});MS.cs=null;THR.hide=0}if(v&&!MS.cs){MS.cs=CITS.map(c=>[c,c.x,c.z]);CITS.forEach(c=>{c.x+=900;c.state="stand";c.wait=1e4;c.g.visible=false;if(c.bub)c.bub.classList.remove("on")});THR.hide=1}}
function msMarks(){const c=document.createElement("canvas");c.width=c.height=128;const g=c.getContext("2d");g.fillStyle="#d8632a";g.strokeStyle="#fff8e8";g.lineWidth=9;g.beginPath();g.arc(64,64,54,0,6.3);g.fill();g.stroke();g.fillStyle="#fff8e8";g.font="bold 84px Georgia";g.textAlign="center";g.textBaseline="middle";g.fillText("!",64,68);const t=new THREE.CanvasTexture(c);t.encoding=THREE.sRGBEncoding;for(const m of MS.L){const p=msFree(m.x,m.z,.9);m.x=p[0];m.z=p[1];const s=new THREE.Sprite(new THREE.SpriteMaterial({map:t,transparent:true,depthWrite:false,fog:false,toneMapped:false}));s.raycast=()=>{};scene.add(s);m.mark=s}}
function msEdge(x,z,label){const e=$("msE");_mv.set(x,1.6,z).project(camera);const on=_mv.z<1&&Math.abs(_mv.x)<.94&&Math.abs(_mv.y)<.9,d=msDist(x,z);if(on||mode!=="walk"){e.style.display="none";return}let w=Math.atan2(-(x-st.px),-(z-st.pz))-st.yaw;w=Math.atan2(Math.sin(w),Math.cos(w));const l=w>0;e.style.display="block";e.style.left=l?"6px":"auto";e.style.right=l?"auto":"6px";e.style.top=Math.min(60,32+Math.abs(w)*9)+"%";e.textContent=(l?"‹ ":"")+(label||"")+" "+Math.round(d/.8)+" m"+(l?"":" ›")}
function msTick(dt){if(!MS.L.length)return;if(!MS.L[0].mark){if(!SOL.b&&T<14)return;msMarks()}
  if(MS.nv){const u=MS.nv,w=MS.nt?1:0;u.value+=(w-u.value)*Math.min(1,dt*2);if(u.value>.001)__GP.uniforms.ivp.value.multiplyMatrices(camera.matrixWorld,camera.projectionMatrixInverse)}
  for(const a of MS.A){if(a.stun>0)a.stun-=dt;a.g.position.set(a.x,floorAt(a.x,a.z)+(a.lift||0),a.z);if(a.air){a.g.rotation.order="YXZ";a.g.position.set(a.air[0],a.air[1],a.air[2]);a.g.rotation.set(a.air[4],a.air[3],0);if(a.air[5])a.g.quaternion.copy(a.air[5])}else a.g.rotation.set(0,a.r,0);if(a.mixer)a.mixer.update(dt);if(a.after&&a.o)a.after();if(a.bag&&a.hand){a.hand.getWorldPosition(_mv);a.g.worldToLocal(_mv);a.bag.position.copy(_mv)}if(a.bT>0){a.bT-=dt;_mv.set(a.x,a.g.position.y+1.62,a.z).project(camera);if(a.bT<=0||_mv.z>1||mode!=="walk")a.bub.classList.remove("on");else a.bub.style.transform=`translate(${((_mv.x+1)/2*innerWidth).toFixed(0)}px,${Math.max(MS.cur?182:120,(1-_mv.y)/2*innerHeight).toFixed(0)}px) translate(-50%,-100%)`}}
  const m=MS.cur;for(const q of MS.L){const d=msDist(q.x,q.z),on=!m&&mode==="walk"&&d<110&&(!q.need||q.need());q.mark.visible=on;if(on){const k=Math.min(2.6,.75+d*.024),dn=(st.ms||{})[q.id];q.mark.scale.set(k,k,1);q.mark.position.set(q.x,floorAt(q.x,q.z)+2.6+Math.sin(T*2.4+q.x)*.16+d*.02,q.z);q.mark.material.opacity=dn?.35:1}}
  if(m){if(m.lis){if(mode==="mission"&&!FO.shots)m.lis(dt);return}if(mode==="walk"){m.t+=dt;m.tick(dt);if(MS.cur===m&&m.view)m.view(dt)}else if(MS.face&&mode==="mission"&&!FO.shots){if(MS.face.g&&player){player.g.visible=false;MS.hid=1}if(MS.face.g)focusFace(MS.face,.4);else focusOn(MS.face[0],MS.face[1],46,3)}return}
  if(mode!=="walk"){if(MS.at)msAct(null);return}
  let b=null,bd=2.3;for(const q of MS.L){const d=msDist(q.x,q.z);if(d<bd&&(!q.need||q.need())){bd=d;b=q}}document.body.classList.toggle("msnear",!!b);if(b)msAct(b.icon+" "+b.title,()=>msBrief(b));else if(MS.at)msAct(null);
  if(MS.track){const q=MS.track;if(msDist(q.x,q.z)<3)MS.track=null,$("msE").style.display="none";else msEdge(q.x,q.z,q.icon)}}
function msBrief(m){const d=(st.ms||{})[m.id];msTell(m.icon+" "+m.title,m.brief+(d&&d.b&&d.b<1e8?"<br><br>Your best: "+d.b.toFixed(1)+" s":d?"<br><br>You have done this once.":""),[[m.go||"Let’s go","",()=>msBegin(m),1],["Not now","",null]])}
function msList(){msTell("Things to do here","Not everything in a city is an argument.",MS.L.filter(m=>!m.need||m.need()).map(m=>[(((st.ms||{})[m.id])?"✓ ":"")+m.icon+" "+m.title,m.kind+" · "+Math.round(msDist(m.x,m.z)/.8)+" m away",()=>{MS.track=m;flash("Follow the orange arrow")}]).concat([["Close","",null]]))}
setTimeout(function add(){const m=$("menuL");if(!m){setTimeout(add,500);return}if(!MS.L.length||$("msBtn"))return;const b=document.createElement("button");b.id="msBtn";b.textContent="❗ Things to do";b.onclick=()=>{m.classList.add("hidden");if(mode==="walk"&&!MS.cur)msList();else if(MS.cur)msTell(MS.cur.title,"Give this up for now?",[["Keep going","",null,1],["Give up","",()=>msStop()]])};m.insertBefore(b,m.firstChild)},400);
// ======================= HOME =======================
// The school between the eras is a place that is yours: it keeps real time, the people who moved in remember what you did to them,
// something is different every day, and three buildings grow from a tent, a chest and a rug under a tree. PROFILE.home keeps it.
const HM={on:0,B:{},R:[],t:0,say:[],act:null},HBLD={h:{x:-14.4,z:1.5,r:Math.PI/2,n:"House",l:["Leather tent","House with a vine","House round a courtyard","House with a gallery"]},l:{x:14.4,z:1.5,r:-Math.PI/2,n:"Library",l:["A chest of books","The book cupboard","The reading room","The Tower of the Winds"]},t:{x:0,z:-15.5,r:0,n:"Teaching place",l:["Rugs under a tree","Benches under sailcloth","The stoa","The odeion"]}},HCOST=[0,4,9,16],HHELP=[0,1,2,4],HTELL={h:["","A real roof. Rain is now a topic of conversation, not an emergency.","A courtyard: a place that is outside and yours at the same time. More visitors will come.","A gallery upstairs. From there you can hear every quarrel in the garden."],l:["","Books in order. People stop asking you things and look them up. Then they come and ask you.","Four columns and a door. Two statues look down on whoever comes in without a question.","Eight winds, eight walls, one door for each kind of doubt."],t:["","Shade for eighteen. Nobody falls asleep any more. Almost nobody.","A stoa. A whole school of thought was once named after a porch like this.","Seven rows in a half circle: whoever speaks can be heard, and seen to be wrong."]};
const hday=d=>{d=d||new Date();return d.getFullYear()+"-"+String(d.getMonth()+1).padStart(2,"0")+"-"+String(d.getDate()).padStart(2,"0")},hHour=()=>{if(window.__hour!=null)return window.__hour;const d=new Date();return d.getHours()+d.getMinutes()/60};
function home(){const H=PROFILE.home=PROFILE.home||{};H.lv=H.lv||{h:1,l:1,t:1};H.s=H.s==null?2:H.s;H.m=H.m||{};H.born=H.born||hday();H.log=H.log||[];return H}
const hSeed=s=>{let h=2166136261;for(const c of s){h^=c.charCodeAt(0);h=Math.imul(h,16777619)}return(h>>>0)/4294967296},hDays=()=>Math.max(0,Math.round((new Date(hday())-new Date(home().born))/864e5));
// stones: what you bring home from the eras
function homeStones(n,why){const H=home();H.s+=n;save();const t="🧱 +"+n+" stone"+(n===1?"":"s")+" for your school"+(why?" · "+why:"");setTimeout(()=>flash(t),ERA.key==="school"?0:1400);homePurse()}
function homeMem(id){const m=home().m;return m[id]=m[id]||{}}
function homeNote(id,k){if(ERA.key!=="school")return;const m=homeMem(id);m[k]=(m[k]||0)+1;m.last=k;m.day=hday();if(k==="throw")m.like=(m.like||0)-1;if(k==="fountain")m.like=(m.like||0)-1;save()}
// ---------- what they say ----------
const HWISH={socrates:["bench","a bench. People think longer sitting down, and I have more time to ask"],plato:["statue","a statue. Not for itself. For what it is trying to look like"],mengzi:["flowers","flowers. Goodness needs tending; I would like something to practise on"],zhuangzi:["tree","one more useless tree. The useless ones live longest"],bai:["amphora","a jar with a lid. A state begins with knowing what is in the jars"],marcus:["bench","a plain bench, facing the evening"],ibnrushd:["brazier","a fire to read by. I once read every night but two"],abubakr:["fountain","running water. It is easier to disagree politely beside it"],kant:["lamp","a lantern by the path, so that I can take my walk at the same time in winter too"],hamann:["brazier","a fire. Nobody ever told the truth in front of a stove"],galen:["flowers","herbs, or failing that, flowers. I shall find out what they cure"],gouges:["column","a column with room for a poster"],condorcet:["bench","benches. As many as there are children"],beauvoir:["brazier","a warm corner. I have written whole books in cafés because my room was cold"],sartre:["bench","a bench where I can be seen, so that I can complain about being seen"],camus:["fountain","water and light. The rest we can carry ourselves"],arendt:["bench","two seats turned towards each other. That is where politics begins"],buber:["bench","somewhere two people can sit without a table between them"],leguin:["amphora","a container. You would be surprised what fits in one"],latour:["statue","a statue. I want to ask it who else was in the room"],haraway:["flowers","flowers, and whatever comes to eat them"]};
const HDAY={socrates:["I stood here all night. I was nearly finished with one word.","I asked the fountain what courage is. It said the same thing as everybody else, but for longer.","I went barefoot to the edge of the garden and back. Nothing is missing that I need."],plato:["I dreamed of a perfect bed. Then I had to get up out of the other one.","I have drawn a line on the ground and divided it. Nobody has asked me about it."],mengzi:["I pulled at nothing today. A farmer once pulled his rice to help it grow.","Somebody left bread out for the sparrows. You see? It is there from the start."],zhuangzi:["I slept as myself, I think.","Two people asked me the way today. I sent them both the same way. They will thank me separately.","The crooked tree is doing well. Nobody wants it."],bai:["We have more jars than lids. I have written it down.","I counted the residents. Then I counted again, in case one of them had moved."],marcus:["At dawn I did not want to get up. I am up.","A man was rude to me. I said to myself: he and I have a share in the same mind. It helped a little."],ibnrushd:["I found a mistake in my own commentary. A fine morning.","They burned some of my books once. Everybody has read those."],abubakr:["I read the whole of it, this time. I still disagree, but in the right places."],kant:["It is exactly what time it is.","I went for my walk. Two people set their clocks by me and one asked me why. The third is the one to talk to."],hamann:["Kant has been perfectly reasonable since breakfast. I am worried about him."],galen:["Everyone here is healthy. It is very bad for research.","I have looked at the water. Then I looked at it again with that thing Latour gave me."],gouges:["I have put up a poster. If it is torn down, I shall put up a longer one."],condorcet:["If nine of us vote, and each is right a little more often than wrong, the majority is nearly always right. I have the figures. Nobody has asked for them."],beauvoir:["I wrote for three hours. Then somebody asked me whose wife I was. I wrote for three more."],sartre:["I am late. That was a choice.","The coffee here is a fact. I refuse to interpret it."],camus:["The sun came up. I consider that a good argument.","I pushed the door open again this morning. One must imagine me happy."],arendt:["I am thinking. It looks like doing nothing. That is its great advantage.","Someone said ‘I was only following the path’. We had a long talk."],buber:["I met a cat this morning. Really met it."],leguin:["I collected eleven things today. None of them was an arrow.","A good story has room in it. So has a good bag."],latour:["Do you know how many things it takes to boil one egg here? I have a list.","The door is on strike. I mean that seriously."],haraway:["I have been following an ant. It knows where it is going and I do not. We are both fine."]};
// a, b, what about, a's line, b's line, agree with a, agree with b, neither
const HQ=[["socrates","marcus","whether to get up early","I was still thinking when the sun rose. Going to bed would have interrupted it.","A man gets up and does the work of a man. He can think while he sweeps.","Let him finish the thought","The leaves need sweeping","You are both already up"],["socrates","kant","what time it is","He asked me what time is. He did not want to know the time. He wanted to know what it IS.","I told him: half past three. It is the only answer that is any use at half past three.","Good question, Socrates","It is half past three","Neither of you owns a clock"],["plato","leguin","who the story is about","A city needs a story with one clear hero that everybody can look up to.","I have a bag with forty people in it, and none of them is in charge.","One hero is easier to remember","The bag","Ask the forty people"],["mengzi","sartre","whether children are born kind","Show anyone a child about to fall into a well. Their heart jumps. That is where it starts.","Their heart jumps. Then they decide. I am interested in the second part.","The jump comes first","The choice is what counts","A heart that jumps and a hand that moves"],["zhuangzi","bai","the crooked tree","Bai wants to cut down the crooked tree. He says it is useless. That is why it is still here.","It gives no planks and no fruit and it stands exactly where the cart has to turn.","The tree stays","Make room for the cart","Move the road"],["kant","hamann","whether anyone can be purely reasonable","I ask only that a rule should hold for everyone. That is not coldness. That is respect.","He says that in German, in Königsberg, with a cold. And he calls it pure.","A rule for everyone","Nobody thinks from nowhere","You are describing the same man"],["galen","latour","what makes people ill","Bad air. Swamps. I have the case notes from thirty cities.","Bad air! And who carried the water, and in what, and from where, and who paid?","Case notes beat theories","Follow the water","Send them both to the well"],["gouges","condorcet","how fast things may change","He wants a committee. By the time his committee has a chairman, I shall have been dead for two years.","She wants it on Tuesday. I want it to be still true the Tuesday after.","On Tuesday","So that it lasts","Start on Tuesday and form the committee on the way"],["beauvoir","sartre","the washing-up","He is condemned to be free. I notice that the plates are condemned to be mine.","I did not say I would not do it. I said that not doing it would also be an act.","Give him the cloth","It is a kind of argument","The plates are free too"],["sartre","camus","whether to forgive an old quarrel","He was wrong in 1952 and he is wrong now, but he is the only one here who laughs at the right places.","I said no idea is worth killing for. He said I was naive. I still have the letter.","Sartre, say it to him","Camus, burn the letter","Play football instead"],["arendt","buber","whether a guilty man should be spared","I want him judged as someone who could have done otherwise. Anything less is an insult to everyone who did.","I do not ask for mercy because he deserves it. I ask what becomes of us.","Judge him","Spare him","Keep asking both questions"],["leguin","haraway","what to do about the ants","I would write them a small kingdom at the bottom of the page and leave it unfinished.","I would move over. They were here first and they are better organised.","Write about them","Move over","Give them the crumbs from the symposium"],["ibnrushd","abubakr","which books to put on the top shelf","Aristotle, where anyone can reach him with a ladder. Whoever fetches the ladder wants to read.","Then let us at least write on the ladder: ‘may cause disagreement’.","No label","A label is honest","Put the ladder in the middle of the room"],["marcus","camus","why one should carry on","The world is one living thing and I am a part of it. A part does its work.","The world says nothing at all. I carry on to annoy it.","Because you belong","To annoy it","You both carry on"],["socrates","arendt","whether one can be alone and in company","When I come home there is someone waiting who asks me awkward questions. He is me.","And whoever never goes home to that fellow can do anything at all. That is the danger.","Two in one","Invite him to dinner","He should pay rent"],["kant","zhuangzi","whether lying is ever allowed","Never. Not even to a murderer at the door.","I would tell the murderer that I am a butterfly. It may well be true.","Never","The butterfly","Do not open the door"]];
const HVIS=[["A man in a barrel","cit_elder","He says his name is Diogenes, that he owns one cloak and no opinions, and that you are standing in his sun.",[["Step aside.","“Thank you. Alexander took much longer.” He leaves behind the only cup he owned: he has seen a child drink from its hands.",{s:3}],["Ask what he is looking for with a lamp in daylight.","“A human being.” He holds the lamp up to your face for a long time. “Hm. Perhaps.”",{s:2,i:1}],["Offer him a room.","He laughs so hard that Zhuangzi wakes up. “And who would sweep it?”",{s:2}]]],
 ["A pedlar with a pack","cit_man","He has walked for a month and sells three things: a bell with no clapper, a map of a town that has burned down, and good honest nails.",[["The nails.","Good nails. They go straight into the next building.",{s:3}],["The map.","Somebody lived in every one of those houses. The library takes it.",{s:1,i:1}],["The bell.","It makes no sound at all. Zhuangzi is delighted with it.",{s:2}]]],
 ["A girl with one question","cit_woman","She has come a long way to ask who decided that she should not go to school.",[["“Nobody. That is the trouble: everybody thinks somebody else did.”","She writes it down. “Then nobody has to be asked for permission,” she says, and goes and sits in the front row.",{s:3}],["“What do you think?”","It takes an hour and four thinkers, and at the end she has a better question than the one she came with.",{s:2,i:1}]]],
 ["A tax collector from Lu","cit_man","He wants to know what this garden produces. He has a form.",[["“Doubts. About forty a day.”","He looks for the column. There is no column. He leaves the form behind, and a very good pen.",{s:3}],["Show him the olive tree.","He notes: one tree, growing. He is so relieved to be able to write something that he helps you carry stone all afternoon.",{s:4}]]],
 ["Two brothers who do not speak","cit_man","Their father left them one field. Each has come alone, each saw the other, and both have sat down with their backs to each other.",[["Let one divide the field and the other choose.","The first one measures for three hours. It is the most exact field anyone has ever seen.",{s:3}],["Give them one spade.","They have to talk about who digs. By evening they are quarrelling properly, which they have not done for nine years.",{s:3}]]],
 ["An old teacher","cit_elder","She says nothing. She walks round everything you have built, slowly, and touches the walls.",[["Wait.","“Mine was a tent as well,” she says finally. She leaves you a stone from a school that no longer exists.",{s:4}],["Ask her what is missing.","“Someone who disagrees with you,” she says. “Never let them all agree.”",{s:2,i:1}]]],
 ["A soldier on leave","cit_man","He has four days. He does not want to talk about it. He asks if there is anything heavy that needs moving.",[["There is always something heavy.","He moves it. All of it. At sunset he sits down by the fire and talks after all, to Marcus, about the cold.",{s:5}],["“Sit down first.”","He sits for a whole hour without anyone asking him anything. “This is the best school I have been to,” he says.",{s:2,i:1}]]]];
const HBD={"01-09":["beauvoir","Simone de Beauvoir","1908"],"02-08":["buber","Martin Buber","1878"],"04-14":["ibnrushd","Ibn Rushd","1126"],"04-22":["kant","Immanuel Kant","1724"],"04-26":["marcus","Marcus Aurelius","121"],"05-07":["gouges","Olympe de Gouges","1748"],"06-21":["sartre","Jean-Paul Sartre","1905"],"06-22":["latour","Bruno Latour","1947"],"08-27":["hamann","Johann Georg Hamann","1730"],"09-06":["haraway","Donna Haraway","1944"],"09-17":["condorcet","Condorcet","1743"],"10-14":["arendt","Hannah Arendt","1906"],"10-21":["leguin","Ursula K. Le Guin","1929"],"11-07":["camus","Albert Camus","1913"]};
const hName=id=>(ERA.names&&ERA.names[id])||id,hShort=id=>({ibnrushd:"Ibn Rushd",abubakr:"Abu Bakr",leguin:"Le Guin",bai:"Bai"})[id]||hName(id).split(" ").pop().replace("Aurelius","Marcus");
// ---------- today ----------
function homeToday(){const H=home(),d=hday();if(H.d&&H.d.day===d)return H.d;const here=ERA.npcs.map(n=>n.id),pairs=HQ.filter(q=>here.includes(q[0])&&here.includes(q[1])),r=hSeed(d+"q"),n=pairs.length?pairs[Math.floor(r*pairs.length)]:null,last=H.d;H.n=(H.n||0)+1;
  H.d={day:d,q:n?HQ.indexOf(n):-1,v:(Math.floor(hSeed(H.born)*HVIS.length)+(H.n||0))%HVIS.length,qd:0,vd:0,od:0,gap:last?Math.round((new Date(d)-new Date(last.day))/864e5):0};H.s+=1;save();return H.d}
function homeNews(){const H=home(),D=homeToday(),L=[],md=hday().slice(5),dt=new Date();if(D.told)return;D.told=1;const n=hDays();const T=["Sunday","Monday","Tuesday","Wednesday","Thursday","Friday","Saturday"][dt.getDay()]+", "+dt.getDate()+" "+["January","February","March","April","May","June","July","August","September","October","November","December"][dt.getMonth()];
  if(HBD[md]&&NPC[HBD[md][0]]){L.push("🎂 "+HBD[md][1]+" was born on this day in "+HBD[md][2]+". There is honey cake.");H.s+=3}
  if(md>="12-17"&&md<="12-31"){L.push("🕯 It is Saturnalia: masters serve, servants give orders, and everybody gets a present. Yours is by the door: 3 stones.");H.s+=3}else if(dt.getMonth()===10&&dt.getDay()===4&&dt.getDate()>14&&dt.getDate()<22){L.push("🦉 World Philosophy Day. They have agreed to argue about nothing at all today. It lasted eleven minutes.");H.s+=2}
  L.push(n===0?"🌱 You have planted an olive stone between the paths. Come back tomorrow and look.":n<7?"🌿 The olive tree is "+(n===1?"one day":n+" days")+" old, and taller than yesterday.":"🫒 There are olives on the tree.");
  if(D.q>=0){const q=HQ[D.q];L.push("💢 "+hShort(q[0])+" and "+hShort(q[1])+" are not speaking. Something about "+q[2]+".")}else L.push("🚶 Socrates has nobody to argue with but himself. Bring someone home from the eras.");
  L.push("🚪 A visitor: "+HVIS[D.v][0][0].toLowerCase()+HVIS[D.v][0].slice(1)+".");L.push("🧱 You have <b>"+H.s+" stone"+(H.s===1?"":"s")+"</b>. "+(Object.values(H.lv).every(v=>v>3)?"Everything is built.":"You earn more in the eras."));
  save();msTell(D.gap>2?"You were missed · "+T:T,(D.gap>2?"“Ah,” says Socrates, as if you had been gone for an hour. “Where were we?”<br><br>":"")+L.join("<br><br>"),[["Go and see","",()=>{homePurse()},1]])}
// ---------- people ----------
function homeSay(n,t,s){let e=HM.say.find(q=>q.n===n);if(!e){e={n,el:document.createElement("div")};document.body.appendChild(e.el);HM.say.push(e)}e.el.textContent=t;e.el.className="cbub on";e.t=s||4}
const hClear=(a,b,c,d)=>{const L=Math.hypot(c-a,d-b),n=Math.ceil(L/.3);for(let i=1;i<=n;i++){const x=a+(c-a)*i/n,z=b+(d-b)*i/n;if(blocked(x,z)||solAt(x,z,.25))return false}return true};
function homePath(n,x,z){const p=n.g.position,W=[];if(hClear(p.x,p.z,x,z))return[[x,z]];for(let k=0;k<12;k++)for(const r of[5,8.5,12.5]){const X=Math.cos(k*.5236)*r,Z=Math.sin(k*.5236)*r;if(!blocked(X,Z))W.push([X,Z])}let best=null,bd=1e9;const A=W.filter(w=>hClear(p.x,p.z,w[0],w[1])),B=W.filter(w=>hClear(w[0],w[1],x,z));for(const a of A)for(const b of B){const d=Math.hypot(a[0]-p.x,a[1]-p.z)+Math.hypot(a[0]-b[0],a[1]-b[1])+Math.hypot(b[0]-x,b[1]-z);if(d<bd&&(a===b||hClear(a[0],a[1],b[0],b[1]))){bd=d;best=a===b?[a,[x,z]]:[a,b,[x,z]]}}return best}
function homeGo(n,x,z,then){const s=msFree(x,z,.35),P=homePath(n,s[0],s[1]);if(!P)return false;n.walk={pts:P,i:0};n.hm.then=then||null;n.hm.going=1;return true}
const HSPOT={morning:[[-11,5],[-10,-1],[3,3],[-4,6],[4,7]],day:[[-3,-10],[3,-10],[0,-9],[10,3],[10,0],[-5,5.4],[5,5.4],[7,-5]],evening:[[-10,5.6],[-9.4,3.2],[-11.6,6.6],[-3,2],[3,2],[-8.6,5.2]],night:[[-9.6,7.4],[-7,9],[8.6,8.2],[9.6,-4.6],[-8.4,-6.2],[6.4,10.4],[-4.6,10.2]]};
const hPart=()=>{const h=hHour();return h<5.5||h>=22.5?"night":h<10?"morning":h<17.5?"day":"evening"};
function homePeople(dt){const part=hPart(),wake=id=>part!=="night"||id==="socrates"||(home().n+id.length)%5===0;HM.R=ERA.npcs.map(q=>NPC[q.id]).filter(Boolean);
  for(const n of HM.R){const h=n.hm=n.hm||{t:Math.random()*8,st:"idle"};if(LF.h&&LF.h.c===n||LF.fly.some(f=>f.c===n)||LF.down.some(f=>f.c===n)){h.st="held";n.walk=null;h.going=0;h.lie=0;continue}if(h.st==="held"){h.st="idle";h.t=6;n.g.rotation.set(0,n.g.rotation.y,0)}
    if(HM.site&&HM.site.team.includes(n))continue;if(mode==="talk"&&(talkNpc===n||focus===n))continue;if(h.going){if(!n.walk){h.going=0;const f=h.then;h.then=null;f&&f()}continue}
    // asleep in the grass, on the back, breathing
    if(h.lie){if(wake(n.id)||msDist(n.g.position.x,n.g.position.z)<1.1&&plMove>1){h.lie=0;const r=n.c&&aniRig(n.c);r&&aniRest(r);n.g.position.y=floorAt(n.g.position.x,n.g.position.z);homeSay(n,part==="night"?"Hm? Is it morning?":"Good morning.",3);h.t=5}else{const r=n.c&&aniRig(n.c);if(r){aniRest(r);aniPose(r,"down_back",.9+Math.sin(T*.9+h.t)*.02,1);if(h.ly==null){h.ly=0;const u=floorAt(n.g.position.x,n.g.position.z)+.015-aniLow(r);h.ly=u}n.g.position.y=floorAt(n.g.position.x,n.g.position.z)+h.ly;h.z=(h.z||0)-dt;if(h.z<0&&msDist(n.g.position.x,n.g.position.z)<14){h.z=5+Math.random()*7;homeSay(n,"💤",2.5)}}}continue}
    h.t-=dt;if(h.face){const w=Math.atan2(h.face[0]-n.g.position.x,h.face[1]-n.g.position.z);let d=w-n.g.rotation.y;d=Math.atan2(Math.sin(d),Math.cos(d));if(msDist(n.g.position.x,n.g.position.z)>6)n.g.rotation.y+=d*Math.min(1,dt*3)}
    if(h.t>0)continue;if(h.st==="talk"){play(n,"idle");h.st="idle";h.t=3+Math.random()*6;continue}h.face=null;h.t=14+Math.random()*22;
    if(!wake(n.id)){const S=HSPOT.night,k=ERA.npcs.findIndex(q=>q.id===n.id),s=S[k%S.length],a=k*1.9;if(n.rig&&!n.pup&&!homeGo(n,s[0]+Math.cos(a)*1.3,s[1]+Math.sin(a)*1.3,()=>{h.lie=1;h.ly=null}))h.t=4;continue}
    // walk over to somebody who is free and have a word
    const o=HM.R.filter(q=>q!==n&&q.hm&&!q.hm.going&&!q.hm.lie&&q.hm.st!=="talk"&&!q.walk)[Math.floor(Math.random()*4)];if(o&&Math.random()<.55){const p=o.g.position,a=Math.random()*6.28;homeGo(n,p.x+Math.cos(a)*1.25,p.z+Math.sin(a)*1.25,()=>homeWord(n,o))}
    else{const S=HSPOT[part],s=S[Math.floor(Math.random()*S.length)];homeGo(n,s[0]+Math.random()*1.6-.8,s[1]+Math.random()*1.6-.8,()=>{h.face=part==="evening"?[-9.8,4.6]:[0,-2];if(Math.random()<.4&&msDist(n.g.position.x,n.g.position.z)<13){const L=HDAY[n.id];L&&homeSay(n,L[Math.floor(Math.random()*L.length)],5)}})}}
  for(let i=HM.say.length-1;i>=0;i--){const e=HM.say[i],p=e.n.g.position;e.t-=dt;_mv.set(p.x,p.y+(e.n.hm&&e.n.hm.lie?.8:1.66),p.z).project(camera);if(e.t<=0||_mv.z>1||mode!=="walk"||msDist(p.x,p.z)>18){e.el.classList.remove("on");if(e.t<=-1){e.el.remove();HM.say.splice(i,1)}}else{e.el.classList.add("on");e.el.style.transform=`translate(${Math.max(80,Math.min(innerWidth-80,(_mv.x+1)/2*innerWidth)).toFixed(0)}px,${Math.max(120,(1-_mv.y)/2*innerHeight).toFixed(0)}px) translate(-50%,-100%)`}}}
const HWORD=["And what do you mean by that?","You said the opposite yesterday.","I did. I was wrong yesterday.","Say that again, slowly.","No. But go on.","That is the best mistake I have heard today.","Have you eaten?","Who told you that?","Then we agree. How disappointing.","I shall think about it. Don’t wait up."];
function homeWord(a,b){if(!b.hm||b.hm.going||b.hm.lie)return;const p=a.g.position,q=b.g.position;a.hm.face=[q.x,q.z];b.hm.face=[p.x,p.z];a.hm.st=b.hm.st="talk";a.hm.t=6;b.hm.t=8;play(a,"talk");const H=HQ.find(k=>k[0]===a.id&&k[1]===b.id||k[1]===a.id&&k[0]===b.id);const near=msDist(p.x,p.z)<14;if(near)homeSay(a,H&&Math.random()<.5?H[a.id===H[0]?3:4]:HWORD[Math.floor(Math.random()*HWORD.length)],4);setTimeout(()=>{if(b.hm.st!=="talk")return;play(b,"talk");play(a,"idle");if(near)homeSay(b,H&&Math.random()<.5?H[b.id===H[0]?3:4]:HWORD[Math.floor(Math.random()*HWORD.length)],4)},3200)}
// what someone who lives here says to you, after the first conversation
function homeTalk(n){if(ERA.key!=="school"||!n||!(st.talked||{})[n.id])return false;const m=homeMem(n.id),D=homeToday(),W=HWISH[n.id],id=n.id,H=home();if(n.hm){n.hm.lie=0;n.walk=null;n.hm.going=0;n.hm.t=8}n.g.rotation.y=Math.atan2(st.px-n.g.position.x,st.pz-n.g.position.z);
  const q=D.q>=0&&!D.qd?HQ[D.q]:null,inQ=q&&(q[0]===id||q[1]===id);let hi;
  if(m.last==="fountain")hi="I am still damp. I have decided to regard it as a baptism of the mind. Do not do it again.";else if(m.last==="throw")hi=(m.throw||0)>2?"That is "+m.throw+" times now. I have started to see my life from above.":"You threw me. In front of everybody. I have thought about it, and I would like to know what you think it proved.";else if(m.last==="put")hi="You carried me about like a sack of barley. My feet have never been so rested.";else if(m.last==="side")hi="You took my side. I hope you had reasons.";else if(m.last==="against")hi="You think I was wrong. Good. Tell me where.";else if(m.last==="wish")hi="I use it every day. Every single day.";else{const L=HDAY[id]||["Hm."];hi=L[(H.n+id.length)%L.length]}
  if(inQ)hi=q[id===q[0]?3:4];m.last=null;m.n=(m.n||0)+1;save();const C=[];
  if(inQ)C.push(["About "+hShort(id===q[0]?q[1]:q[0])+"…","settle today’s quarrel",()=>homeQuarrel()]);
  if(W&&!m.wish){const ok=placed.some(p=>p.t===W[0]);C.push(ok?["“I built you something.”","",()=>{m.wish=1;m.last="wish";m.like=(m.like||0)+2;homeStones(2);play(n,"talk");msTell(hShort(id),"“For me?” There is a long pause. “Then I shall have to stay.”<br><br><b>🧱 +2 stones · "+hShort(id)+" feels at home here</b>",[["Good.","",null,1]])},1]:["“What do you miss here?”","",()=>msTell(hShort(id),"“I should like "+W[1]+".”<br><br><small>Build: "+(PIECES[W[0]]?PIECES[W[0]].label:W[0])+"</small>",[["I’ll see what I can do","",null,1]])])}
  C.push(["Ask me something.","",()=>{const Q=HASK[Math.floor(Math.random()*HASK.length)];msTell(hShort(id),"“"+Q[0]+"”",Q[1].map((a,i)=>[a,"",()=>{m.like=(m.like||0)+1;save();msTell(hShort(id),Q[2][i],[["…","",null,1]])}]))}]);C.push(["Good to see you.","",null,1]);MS.face=null;msTell(hName(id),"“"+hi+"”",C);HM.face=n;play(n,"talk");return true}
const HASK=[["Would you want to know the day you die?",["Yes","No","Only the month"],["“Then you would plan. And what would you put off until the day after?”","“So there is something you would rather not know. That is worth knowing.”","“A compromise! You would have made an excellent civil servant.”"]],["If nobody ever found out, would you still do it?",["Yes","No","Depends what it is"],["“Honest, at least. Though now I have found out.”","“Then who is it that you are afraid would see?”","“It always does. And who decides that?”"]],["What have you changed your mind about this year?",["Something big","Something small","Nothing"],["“Good. Did it hurt? It should, a little.”","“The small ones are the hinges.”","“Then either you were right about everything, or it has been a very quiet year.”"]],["Is a friend someone who agrees with you?",["Mostly","No","I have no idea"],["“Then a mirror would do, and it eats less.”","“Then you must have some excellent friends.”","“Excellent. Sit down. We shall find out.”"]],["What would you save from a burning house?",["A person","A book","The fire"],["“Of course. And which one, if there were two?”","“Somebody had to write it once. I understand.”","“Somebody in Paris once said that. We all wished we had.”"]],["Are you the same person as when you were six?",["Yes","No","My name is"],["“Then the six-year-old is responsible for a great deal.”","“So who is it that remembers the summer?”","“Ah. And if I called you something else?”"]]];
function homeQuarrel(){const D=homeToday(),q=HQ[D.q],a=NPC[q[0]],b=NPC[q[1]];const fin=(k,t)=>{D.qd=1;const A=homeMem(q[0]),B=homeMem(q[1]);if(k===0){A.last="side";B.last="against";A.like=(A.like||0)+1}else if(k===1){B.last="side";A.last="against";B.like=(B.like||0)+1}else{A.like=(A.like||0)+1;B.like=(B.like||0)+1}homeStones(2);home().log.unshift([hday(),hShort(q[0])+" and "+hShort(q[1])+": "+q[5+k]]);home().log.length=Math.min(30,home().log.length);save();msTell(q[5+k],t+"<br><br><b>🧱 +2 stones</b><br><small>They will remember.</small>",[["Leave them to it","",null,1]])};
  msTell("About "+q[2],"<b>"+hShort(q[0])+":</b> “"+q[3]+"”<br><br><b>"+hShort(q[1])+":</b> “"+q[4]+"”",[[q[5],"with "+hShort(q[0]),()=>fin(0,hShort(q[1])+" nods, slowly, in the way of someone who is going to come back tomorrow with a better argument.")],[q[6],"with "+hShort(q[1]),()=>fin(1,hShort(q[0])+" looks at you for a while. “Interesting,” is all you get. It will not be all.")],[q[7],"with neither",()=>fin(2,"They both turn to you. For the first time today they agree about something: that you have not understood the problem. They walk off together to explain it to each other.")]])}
// ---------- the buildings ----------
const HF={h1:[[0,0,1.7,1.8]],h2:[[0,-.5,2.6,2.2]],h3:[[0,-2.15,3.6,1.3],[-2.55,1,1.05,1.9],[-.7,2.7,.85,.25],[2.7,2.7,.95,.25],[3.4,.8,.25,1.8]],h4:[[0,-1.45,3.6,2.1]],l1:[[0,-1,1.6,.15],[-.5,-.45,.65,.4],[.15,.55,.7,.3]],l2:[[0,-.95,2,.45],[0,.45,.75,.3]],l3:[[0,-1.5,3.6,2]],l4:[[0,0,3.9,3.9]],t1:[],t2:[[-2.9,.3,1,.2],[0,.3,1,.2],[2.9,.3,1,.2],[-2.9,1.65,1,.2],[0,1.65,1,.2],[2.9,1.65,1,.2],[0,-1.6,.8,.35]],t3:[[0,-2.3,6.6,.3],[-6.3,0,.3,2.3],[6.3,0,.3,2.3]],t4:[[0,-4.4,5.4,.4],[0,-3.6,5.4,1.1]]};
function homeSolid(k,l){const b=HBLD[k];if(b.col)b.col.forEach(c=>{const A=c.length===3?colliders.circ:colliders.box,i=A.indexOf(c);if(i>=0)A.splice(i,1)});if(b.fl){const i=floors.indexOf(b.fl);if(i>=0)floors.splice(i,1);b.fl=null}b.col=[];const s=.8,c=Math.cos(b.r),n=Math.sin(b.r);for(const[x,z,w,d]of HF[k+l]||[]){const X=b.x+(x*c+z*n)*s,Z=b.z+(-x*n+z*c)*s,W=(Math.abs(c)*w+Math.abs(n)*d)*s,D=(Math.abs(n)*w+Math.abs(c)*d)*s,q=[X-W,X+W,Z-D,Z+D];colliders.box.push(q);b.col.push(q)}
  const ring=(x,z,r)=>{const q=[b.x+x*s,b.z+z*s,r*s];colliders.circ.push(q);b.col.push(q)};if(k==="t"&&l===4)for(let i=0;i<=10;i++){const a=Math.PI*i/10;ring(Math.cos(a)*4.5,-1.2+Math.sin(a)*4.5,1.35)}if(k==="t"&&l===3){for(let i=0;i<6;i++)ring(-6.1+i*2.44,2.15,.42);b.fl={minx:b.x-6.6*s,maxx:b.x+6.6*s,minz:b.z-2.6*s,maxz:b.z+2.6*s,h:.51*s};floors.push(b.fl)}}
function homePut(k,l,done){const b=HBLD[k];loadGLB("m/home_"+k+l+".glb").then(src=>{const g=new THREE.Group();g.add(src.clone(true));g.position.set(b.x,0,b.z);g.rotation.y=b.r;g.scale.setScalar(.8);g.userData.noBatch=1;g.name="home";const vines=[];g.traverse(m=>{if(!m.isMesh)return;m.castShadow=m.receiveShadow=true;if(m.geometry.attributes.color)m.material.vertexColors=true;const n=m.material.name;if(n==='plant_vine'){vines.push(m);return}const C={leather:0x9a6b42,canvas:0xe8d6ac,clay:0xb9683a,paper:0xeedfb4,bronze:0xc08a3a,paint_red:0xc0402c,paint_blue:0x2f62b0,iron:0x33302e};m.material=canonMat(m.material);const P=m.material._ph?null:GLB_PHOTO[m.material.name];m.material._ph=1;if(P)photo(m.material,P[0],{rep:P[1],tint:P[2]==null?undefined:P[2]});if(C[n]&&!m.material._c){m.material._c=1;m.material.color.setHex(C[n])}});for(const v of vines){v.visible=false;const P=v.geometry.attributes.position,N=Math.min(420,Math.floor(P.count*.8)),im=new THREE.InstancedMesh(new THREE.PlaneGeometry(.34,.34),HM.lf=HM.lf||new THREE.MeshStandardMaterial({map:leafTex(),alphaTest:.5,side:THREE.DoubleSide,roughness:.7,color:0xa8c878}),N),M4=new THREE.Matrix4(),q=new THREE.Quaternion(),e=new THREE.Euler(),p=new THREE.Vector3();v.updateMatrix();for(let i=0;i<N;i++){p.fromBufferAttribute(P,Math.floor(Math.random()*P.count)).applyMatrix4(v.matrix);p.x+=msRnd(-.12,.12);p.y+=msRnd(-.16,.06);p.z+=msRnd(-.12,.12);q.setFromEuler(e.set(msRnd(-1.4,.2),msRnd(0,6.3),msRnd(-.5,.5)));const k=msRnd(.7,1.35);im.setMatrixAt(i,M4.compose(p,q,new THREE.Vector3(k,k,k)))}im.castShadow=true;im.frustumCulled=false;v.parent.add(im)}scene.add(g);if(b.g&&!done)scene.remove(b.g);if(!done)b.g=g;cullN=0;done&&done(g)}).catch(e=>console.warn("home",e))}
function homeOlive(){HM.ol=[5.6,8.4]}
function homePurse(){if(ERA.key!=="school"||!HM.on)return;let e=$("homeP");if(!e){e=document.createElement("div");e.id="homeP";document.body.appendChild(e);const c=document.createElement("style");c.textContent="#homeP{position:fixed;right:14px;top:calc(env(safe-area-inset-top) + 14px);z-index:5;background:#fff8e8ee;border:2px solid #8a5a2a55;border-radius:18px;padding:6px 14px;font:18px Marcellus,serif;color:#2a1d16}body.film #homeP,body.building #homeP,body.msdlg #homeP{display:none}body.hsite #stickBase,body.hsite #jumpBtn,body.hsite #handB,body.hsite #buildBtn,body.hsite #goal,body.hsite #act,body.hsite #hint,body.hsite #msA{display:none!important}";document.head.appendChild(c)}e.textContent="🧱 "+home().s}
// ---------- building it ----------
function homeOffer(k){const H=home(),l=H.lv[k],b=HBLD[k];if(l>3)return msTell(b.l[3],HTELL[k][3],[["Yes.","",null,1]]);const c=HCOST[l],p=HHELP[l],have=HM.R.length,ok=H.s>=c&&have>=p;
  msTell("Next: "+b.l[l].toLowerCase(),(H.s>=c?"✓":"✗")+" 🧱 "+c+" stones <small>(you have "+H.s+")</small><br>"+(have>=p?"✓":"✗")+" 🙋 "+p+" "+(p===1?"pair":"pairs")+" of hands <small>("+have+" live"+(have===1?"s":"")+" here)</small>"+(ok?"":"<br><br>"+(H.s<c?"You bring stones home from the eras: from missions, from the end of a story, and from helping people in the street.":"More people have to move in first. Win thinkers over in the eras.")),ok?[["🔨 Build it","",()=>homeBuild(k),1],["Not now","",null]]:[["All right","",null,1]])}
function homePuff(x,y,z,s){const m=new THREE.Sprite(new THREE.SpriteMaterial({map:softTex,color:0xe6d6b4,transparent:true,opacity:.6,depthWrite:false}));m.position.set(x,y,z);m.scale.setScalar(s||.6);m.userData.p=[s||.6,0,Math.random()*.6-.3,Math.random()*.6-.3];scene.add(m);(HM.pf=HM.pf||[]).push(m)}
function homeBuild(k){const H=home(),l=H.lv[k]+1,b=HBLD[k];H.s-=HCOST[l-1];H.lv[k]=l;H.log.unshift([hday(),"Built: "+b.l[l-1]]);save();homePurse();R.localClippingEnabled=true;mode="mission";document.body.classList.add("hsite");input.mx=input.mz=0;
  const team=HM.R.slice().sort((p,q)=>Math.hypot(p.g.position.x-b.x,p.g.position.z-b.z)-Math.hypot(q.g.position.x-b.x,q.g.position.z-b.z)).slice(0,4),S=HM.site={k,l,b,t:0,team,old:b.g,ph:0,st:[],wood:[],n:0};const fx=Math.sin(b.r),fz=Math.cos(b.r);S.f=[fx,fz];S.pile=[b.x+fx*6.6+fz*3.4,b.z+fz*6.6-fx*3.4];team.forEach((n,i)=>{const a=(i-(team.length-1)/2)*1.1;if(n.hm)n.hm.lie=0;n.walk=null;n.g.position.set(S.pile[0]+fz*a*.8,0,S.pile[1]-fx*a*.8);n.w0=i*.9;n.leg=0});
  // out of the way
  const q=msFree(b.x+fx*9,b.z+fz*9);st.px=q[0];st.pz=q[1];facing=Math.atan2(b.x-q[0],b.z-q[1]);
  homePut(k,l,g=>{S.g=g;g.visible=false;const bb=new THREE.Box3().setFromObject(g);S.h=bb.max.y;S.bb=bb;S.pl=new THREE.Plane(new THREE.Vector3(0,-1,0),0);const M=new Map();g.traverse(m=>{if(m.isMesh){let c=M.get(m.material);if(!c){c=m.material.clone();c.clippingPlanes=[S.pl];c.clipShadows=true;M.set(m.material,c)}m.userData.mt=m.material;m.material=c}});
    // scaffolding as it was: poles, ledgers, planks, lashed together
    const W=(bb.max.x-bb.min.x)/2+.5,D=(bb.max.z-bb.min.z)/2+.5,cx=(bb.max.x+bb.min.x)/2,cz=(bb.max.z+bb.min.z)/2,wood=new THREE.MeshStandardMaterial({color:0xa97a48,roughness:1}),pole=(x0,y0,z0,x1,y1,z1,r)=>{const A=new THREE.Vector3(x0,y0,z0),B=new THREE.Vector3(x1,y1,z1),o=new THREE.Mesh(new THREE.CylinderGeometry(r||.045,r||.05,A.distanceTo(B),7),wood);o.position.copy(A).add(B).multiplyScalar(.5);o.quaternion.setFromUnitVectors(new THREE.Vector3(0,1,0),B.clone().sub(A).normalize());o.castShadow=true;o.renderOrder=1;o.visible=false;o.userData.y=o.position.y;scene.add(o);S.wood.push(o)},Hh=Math.max(1.6,S.h*.94),nx=Math.max(2,Math.round(W/1.1)),nz=Math.max(2,Math.round(D/1.1));
    for(let i=0;i<=nx;i++)for(const s of[-1,1])pole(cx-W+2*W*i/nx,0,cz+s*D,cx-W+2*W*i/nx,Hh+.3,cz+s*D);for(let i=1;i<nz;i++)for(const s of[-1,1])pole(cx+s*W,0,cz-D+2*D*i/nz,cx+s*W,Hh+.3,cz-D+2*D*i/nz);for(let y=1.35;y<Hh+.2;y+=1.35){for(const s of[-1,1]){pole(cx-W-.2,y,cz+s*D,cx+W+.2,y,cz+s*D,.035);pole(cx+s*W,y,cz-D-.2,cx+s*W,y,cz+D+.2,.035)}const p=new THREE.Mesh(new THREE.BoxGeometry(2*W,.05,.34),wood);p.position.set(cx,y+.05,cz+(Math.abs(fz)>.5?Math.sign(fz)*D:D));p.renderOrder=1;p.visible=false;p.userData.y=y;p.castShadow=true;scene.add(p);S.wood.push(p)}S.wood.sort((p,q)=>p.userData.y-q.userData.y);S.ready=1})}
const HSTONE={};function homeStone(){if(!HSTONE.g){HSTONE.g=new THREE.BoxGeometry(.34,.22,.24,2,2,2);const p=HSTONE.g.attributes.position;for(let i=0;i<p.count;i++){const v=[p.getX(i),p.getY(i),p.getZ(i)];const e=v.map((q,j)=>Math.abs(q)>[.168,.108,.118][j]?1:0).reduce((a,c)=>a+c,0);if(e>1)p.setXYZ(i,v[0]*.93,v[1]*.92,v[2]*.93)}HSTONE.g.computeVertexNormals();HSTONE.m=new THREE.MeshStandardMaterial({color:0xe2d2b0,roughness:.95})}const o=new THREE.Mesh(HSTONE.g,HSTONE.m);o.castShadow=true;o.renderOrder=1;scene.add(o);return o}
function homeSiteTick(dt){const S=HM.site,b=S.b;if(!S.ready){S.t=0}S.t+=dt;const t=S.t,D1=1.6,D2=3.4,D3=11.5,D4=13.2,D5=15.6;
  // the camera walks round
  {const a=b.r+(-.75+t*.085),d=7.4+(S.h||3)*1.05-Math.min(1,t/12)*.8;focusOn([b.x+Math.sin(a)*d,1.7+(S.h||3)*.42+t*.05,b.z+Math.cos(a)*d],[b.x,(S.h||3)*.36,b.z],innerWidth<innerHeight?62:48,t<.1?99:4);FO.w=1}
  if(S.old&&t<D1&&S.ready){const u=t/D1;S.old.position.y=-u*u*(S.h0=S.h0||new THREE.Box3().setFromObject(S.old).max.y)*1.05;S.old.rotation.z=Math.sin(t*30)*.008;if(Math.random()<dt*22)homePuff(b.x+msRnd(-2.4,2.4),.3,b.z+msRnd(-2.4,2.4),.9)}
  if(S.old&&t>=D1){scene.remove(S.old);S.old=null;Snd.thud()}
  if(S.ready){S.wood.forEach((o,i)=>{const s=D1*.7+(D2-D1*.7)*i/S.wood.length,e=D4+.9*(1-i/S.wood.length);if(!o.visible&&t>s&&t<e){o.visible=true;if(i%5===0)Snd.tick&&Snd.tick()}if(o.visible){const u=Math.min(1,(t-s)/.22);o.position.y=o.userData.y-(1-u)*(1-u)*.7;if(t>e){o.position.y-=(t-e)*(t-e)*6;if(o.position.y<-3)o.visible=false}}})}
  if(S.g&&t>D2){const u=Math.min(1,(t-D2)/(D3-D2));S.g.visible=true;S.y=u*(S.h+.1);S.pl.constant=S.y;
    // stones come up over the scaffold and settle on the wall
    if(u<.96&&(S.nx=(S.nx||0)-dt)<0){S.nx=.16;const o=homeStone(),B=S.bb;const e=Math.random()<.5;o.userData.a=[S.pile[0]+msRnd(-.5,.5),.3,S.pile[1]+msRnd(-.5,.5)];o.userData.b=e?[msRnd(B.min.x,B.max.x),S.y+.1,Math.random()<.5?B.min.z+.3:B.max.z-.3]:[Math.random()<.5?B.min.x+.3:B.max.x-.3,S.y+.1,msRnd(B.min.z,B.max.z)];o.userData.t=0;o.rotation.y=Math.random()*6;S.st.push(o)}
    for(let i=S.st.length-1;i>=0;i--){const o=S.st[i],q=o.userData;q.t+=dt*1.5;const v=Math.min(1,q.t),h=Math.max(q.a[1],q.b[1])+1.3;o.position.set(q.a[0]+(q.b[0]-q.a[0])*v,q.a[1]*(1-v)*(1-v)+2*h*v*(1-v)+q.b[1]*v*v,q.a[2]+(q.b[2]-q.a[2])*v);o.rotation.x=v*5;if(v>=1){homePuff(q.b[0],q.b[1],q.b[2],.45);if(i%2)Snd.step();scene.remove(o);S.st.splice(i,1)}}}
  // the people carry: to the wall with a stone, back without
  const [fx,fz]=S.f;S.team.forEach((n,i)=>{const r=n.c&&aniRig(n.c);if(t<D3+.4&&S.ready&&t>.6){const L=4.2,c=((t+n.w0*1.3)%L)/L,go=c<.5,u=go?c*2:2-c*2,ox=fz*(i-1.5)*.95,oz=-fx*(i-1.5)*.95,A=[S.pile[0]+ox*.6,S.pile[1]+oz*.6],F=S.bb?Math.max(Math.abs(fx)*(S.bb.max.x-S.bb.min.x)/2,Math.abs(fz)*(S.bb.max.z-S.bb.min.z)/2)+.9:3,B=[b.x+fx*F+ox,b.z+fz*F+oz],x=A[0]+(B[0]-A[0])*u,z=A[1]+(B[1]-A[1])*u;n.g.position.set(x,floorAt(x,z),z);const w=Math.atan2((B[0]-A[0])*(go?1:-1),(B[1]-A[1])*(go?1:-1));let d=w-n.g.rotation.y;d=Math.atan2(Math.sin(d),Math.cos(d));n.g.rotation.y+=d*Math.min(1,dt*9);n.v=Math.hypot(B[0]-A[0],B[1]-A[1])*2/L;play(n,"walk",.2);if(n.act&&n.act.walk)n.act.walk.timeScale=Math.max(.7,Math.min(2.4,n.v/.78));if(!n.stone)n.stone=homeStone();n.stone.visible=go;if(r){aniRest(r);if(go)aniPose(r,"carry_hug",t+i,1,{up:1});const K=r.K,s=Math.sin(n.g.rotation.y),k=Math.cos(n.g.rotation.y);n.stone.position.set(x+s*.3*K,n.g.position.y+.58*K,z+k*.3*K)}else n.stone.position.set(x+Math.sin(n.g.rotation.y)*.34,.62,z+Math.cos(n.g.rotation.y)*.34);n.stone.rotation.set(0,n.g.rotation.y,0)}
    else{if(n.stone){scene.remove(n.stone);n.stone=null;r&&aniRest(r)}n.v=0;if(t>D3){const w=Math.atan2(b.x-n.g.position.x,b.z-n.g.position.z);let d=w-n.g.rotation.y;d=Math.atan2(Math.sin(d),Math.cos(d));n.g.rotation.y+=d*Math.min(1,dt*5);play(n,t>D4?(n.act&&n.act.cheer?"cheer":"talk"):"idle",.25)}}});
  if(!S.fin&&t>D3){S.fin=1;S.g.traverse(m=>{if(m.isMesh&&m.userData.mt){m.material.dispose();m.material=m.userData.mt}});b.g=S.g;homeSolid(S.k,S.l);cullN=0;Snd.chime(2);buzz(50)}
  if(t>D5){S.wood.forEach(o=>{scene.remove(o);o.geometry.dispose()});S.st.forEach(o=>scene.remove(o));S.team.forEach(n=>{play(n,"idle");if(n.hm){n.hm.st="idle";n.hm.t=2+Math.random()*6}});HM.site=null;FO.w=0;document.body.classList.remove("hsite");mode="walk";msTell(b.l[S.l-1],HTELL[S.k][S.l-1],[["It is good.","",null,1]])}}
// ---------- light by the clock ----------
function homeLight(dt){const h=hHour(),G=window.__GP;const s=(a,b,x)=>{x=Math.max(0,Math.min(1,(x-a)/(b-a)));return x*x*(3-2*x)};const night=h>12?s(18.6,21,h):1-s(5,7.4,h),low=Math.max(s(16,19,h)*(1-s(20,22,h)),1-s(6,9.5,h)*1);HM.night=night;
  if(!HM.sun)HM.sun=[moonL.color.clone(),moonL.intensity];const a=(Math.max(6,Math.min(20,h))-13)/7;moonPos.set(-a*.95,.28+.62*(1-a*a),.55).multiplyScalar(30);moonL.color.copy(HM.sun[0]).lerp(_hc.setHex(0xff9a50),low*.55*(1-night));moonL.intensity=HM.sun[1]*(1-.35*low)*(1-.3*night);
  if(G){G.uniforms.nite.value+=(night*.82-G.uniforms.nite.value)*Math.min(1,HM.lit?dt*.8:1);HM.lit=1;if(night>.02){G.uniforms.ivp.value.multiplyMatrices(camera.matrixWorld,camera.projectionMatrixInverse);const F=[[-9.8,4.6,7.5],[-10,-10,5],[10,-10,5],[0,-2,3.4]];const k=.93+Math.sin(T*9)*.04+Math.sin(T*23)*.03;F.forEach((f,i)=>G.uniforms.gd.value[i].set(f[0],f[1],99,f[2]*k));G.uniforms.gd.value[4].set(st.px,st.pz,0,0)}}}
const _hc=new THREE.Color();
// ---------- every frame ----------
function homeTick(dt){if(ERA.key!=="school")return;const H=home();if(!HM.on){if(!player||T<.5)return;HM.on=1;H.v=(H.v||0)+1;for(const k in HBLD){homePut(k,H.lv[k]);homeSolid(k,H.lv[k])}homeOlive();homePurse();
    save()}
  homeLight(dt);if(HM.pf)for(let i=HM.pf.length-1;i>=0;i--){const m=HM.pf[i],p=m.userData.p;p[1]+=dt;m.position.x+=p[2]*dt;m.position.z+=p[3]*dt;m.position.y+=dt*.35;m.scale.setScalar(p[0]*(1+p[1]*1.6));m.material.opacity=.55*(1-p[1]/.9);if(p[1]>.9){scene.remove(m);m.material.dispose();HM.pf.splice(i,1)}}
  if(HM.site){homeSiteTick(dt);return}homePeople(dt);
  if(HM.face){if(mode==="mission"){const p=HM.face.g.position,a=Math.atan2(st.px-p.x,st.pz-p.z)+.35;if(player)player.g.visible=false;focusOn([p.x+Math.sin(a)*1.75,p.y+1.3,p.z+Math.cos(a)*1.75],[p.x,p.y+.72,p.z],46,5)}else{play(HM.face,"idle");HM.face=null;if(player)player.g.visible=true}}
  if(mode!=="walk"){if(MS.at)msAct(null);return}
  if(!homeToday().told&&!HM.told&&T>2.5&&Object.keys(st.talked||{}).length>0){HM.told=1;homeNews();return}
  // the visitor waits by the entrance
  const D=homeToday();if(!D.vd&&!HM.vis&&T>3){const v=HVIS[D.v],p=msFree(2.6,12.2);HM.vis=msActor(v[1],(D.v*70)%360-180,p[0],p[1]);HM.vis.r=Math.PI}if(HM.vis){const a=HM.vis;if(HM.vgo){if(msGo(a,1,32,1.1,dt)<1.5){a.x=999;HM.vis=null}}else if(msDist(a.x,a.z)<4){const w=Math.atan2(st.px-a.x,st.pz-a.z);let d=w-a.r;d=Math.atan2(Math.sin(d),Math.cos(d));a.r+=d*Math.min(1,dt*4)}a.g.position.set(a.x,0,a.z);a.g.rotation.set(0,a.r,0);a.mixer&&a.mixer.update(dt)}
  let A=null;if(HM.vis&&!HM.vgo&&msDist(HM.vis.x,HM.vis.z)<2)A=["🚪 "+HVIS[D.v][0],()=>homeVisit()];
  else if(HM.ol&&hDays()>=7&&!D.od&&msDist(HM.ol[0],HM.ol[1])<1.9)A=["🫒 Pick the olives",()=>{D.od=1;plAct("reach",Math.atan2(HM.ol[0]-st.px,HM.ol[1]-st.pz));homeStones(2,"olives sold");save()}];
  else for(const k in HBLD){const b=HBLD[k],f=k==="t"?(H.lv.t>3?5.2:H.lv.t>2?3.4:2.6):k==="l"&&H.lv.l>3?4.9:3.6,x=b.x+Math.sin(b.r)*f,z=b.z+Math.cos(b.r)*f;if(msDist(x,z)<2.7){A=[(H.lv[k]>3?"✓ "+b.l[3]:"🔨 "+b.n+": what next?"),()=>homeOffer(k)];break}}
  if(nearNpc&&A&&A[0][0]!=="🚪")A=null;if(A)msAct(A[0],A[1]);else if(MS.at)msAct(null)}
function homeVisit(){const D=homeToday(),v=HVIS[D.v];msTell(v[0],v[2],v[3].map(c=>[c[0],"",()=>{D.vd=1;HM.vgo=1;if(c[2].i){PROFILE.insight=(PROFILE.insight||0)+c[2].i;try{updInsight()}catch(e){}}homeStones(c[2].s);save();msTell(v[0],c[1]+"<br><br><b>🧱 +"+c[2].s+" stones"+(c[2].i?" · ✦ +"+c[2].i+" insight":"")+"</b>",[["Goodbye, then","",null,1]])}]))}
// ---------- the way home, and a copy of everything ----------
const HKEYS=()=>{const o={};for(let i=0;i<localStorage.length;i++){const k=localStorage.key(i);if(/^tp-/.test(k)&&k!=="tp-q")o[k]=localStorage.getItem(k)}return o};
async function homePack(o){const s=new TextEncoder().encode(JSON.stringify(o));let b=s,z=0;if(typeof CompressionStream!=="undefined"){b=new Uint8Array(await new Response(new Blob([s]).stream().pipeThrough(new CompressionStream("deflate-raw"))).arrayBuffer());z=1}let t="";for(let i=0;i<b.length;i+=8192)t+=String.fromCharCode(...b.subarray(i,i+8192));return"TP"+z+btoa(t)}
async function homeUnpack(c){c=c.replace(/\s/g,"");if(!/^TP[01]/.test(c))throw 0;const t=atob(c.slice(3)),b=new Uint8Array(t.length);for(let i=0;i<t.length;i++)b[i]=t.charCodeAt(i);const s=c[2]==="1"?await new Response(new Blob([b]).stream().pipeThrough(new DecompressionStream("deflate-raw"))).text():new TextDecoder().decode(b),o=JSON.parse(s);for(const k in o)if(!/^tp-/.test(k)||typeof o[k]!=="string")throw 0;return o}
async function homeCopy(){save();const code=await homePack(HKEYS());msTell("Keep a copy","This code is your whole game: every era, your school, everyone in it. Paste it into a note. On another phone, or if this one forgets, paste it back here.<textarea id='hcode' style='width:100%;height:92px;margin-top:10px;border-radius:12px;border:2px solid #8a5a2a;padding:8px;font:12px monospace;background:#fff;color:#2a1d16;box-sizing:border-box' spellcheck='false'></textarea>",[["Copy the code","",()=>{const f=()=>flash("Copied. Paste it somewhere safe.");navigator.clipboard?navigator.clipboard.writeText(code).then(f,()=>flash("Could not copy: select the text yourself")):flash("Select the text and copy it")},1],["Use a code I have pasted","replaces what is on this phone",()=>{const v=HM.code;homeUnpack(v||"").then(o=>{msTell("Replace everything on this phone?","The copy holds "+Object.keys(o).length+" parts.",[["Yes, replace it","",()=>{Object.keys(HKEYS()).forEach(k=>localStorage.removeItem(k));for(const k in o)localStorage.setItem(k,o[k]);window.__nosave=1;location.reload()}],["No","",null,1]])}).catch(()=>msTell("That is not a code","It should begin with TP and be copied whole.",[["All right","",null,1]]))}],["Close","",null]]);const e=$("hcode");if(e){e.value=code;HM.code=code;e.oninput=()=>HM.code=e.value;e.onclick=()=>{e.select()}}}
setTimeout(function add(){const m=$("menuL");if(!m){setTimeout(add,500);return}if($("homeBtn"))return;const c=document.createElement("button");c.id="copyBtn";c.textContent="💾 Keep a copy";c.onclick=()=>{m.classList.add("hidden");if(mode==="walk"&&!MS.cur)homeCopy()};m.appendChild(c);const b=document.createElement("button");b.id="homeBtn";b.textContent=ERA.key==="school"?"📜 What happened here":"🏡 Go home";b.onclick=()=>{m.classList.add("hidden");if(ERA.key!=="school"){save();location.href="school.html";return}if(mode!=="walk")return;const L=home().log;msTell("The school diary",L.length?L.slice(0,12).map(e=>"<small>"+e[0]+"</small><br>"+e[1]).join("<br><br>"):"Nothing has happened yet. That will not last.",[["Close","",null,1]])};m.insertBefore(b,m.firstChild)},450);
// ======================= WAYS TO PLAY =======================
// What the missions in the later eras are made of: sneaking past people with lamps, a pile you must not drop, an animal with a will of its own,
// people who need carrying, a clock to keep in step with, traces, throwing, listening.
const MKT={};
MKT.edge=(x,z,i)=>msEdge(x,z,i);
MKT.open=(x,z,R)=>{for(const r of[R||3,2.2,1.5,.7]){for(let q=0;q<13;q+=1)for(let k=0;k<12;k++){const X=x+Math.cos(k*.5236)*q,Z=z+Math.sin(k*.5236)*q;if(!blocked(X,Z)&&!solAt(X,Z,r)&&floorAt(X,Z)<.1)return[X,Z]}}return msFree(x,z)};
MKT.glowT=null;MKT.glint=(x,z,y,c)=>{if(!MKT.glowT){const k=document.createElement("canvas");k.width=k.height=64;const g=k.getContext("2d"),q=g.createRadialGradient(32,32,2,32,32,30);q.addColorStop(0,"#fff");q.addColorStop(.3,"#ffe9a0cc");q.addColorStop(1,"#ffd04000");g.fillStyle=q;g.fillRect(0,0,64,64);MKT.glowT=new THREE.CanvasTexture(k)}const s=msAdd(new THREE.Sprite(new THREE.SpriteMaterial({map:MKT.glowT,color:c||0xffffff,transparent:true,depthWrite:false,fog:false})));s.position.set(x,floorAt(x,z)+(y||.5),z);s.scale.setScalar(.7);return s};
MKT.ring=(x,z,r,c)=>{const m=msAdd(new THREE.Mesh(new THREE.RingGeometry((r||1)*.86,r||1,40),new THREE.MeshBasicMaterial({color:c||0xffc040,transparent:true,opacity:.75,depthWrite:false,side:THREE.DoubleSide,fog:false,toneMapped:false})));m.rotation.x=-Math.PI/2;m.position.set(x,floorAt(x,z)+.05,z);m.renderOrder=3;return m};
MKT.pose=(n,w)=>{const r=player&&player.c&&aniRig(player.c);if(!r||LF.h)return null;aniRest(r);aniPose(r,n,T,w==null?1:w,{up:1});return r};
MKT.unpose=()=>{const r=player&&player.c&&aniRig(player.c);r&&aniRest(r)};
MKT.end=(m,k,h,p,o)=>msEnd(m,Object.assign({win:1,k,h,p,lean:2},o||{}));MKT.fail=(m,h,p)=>msEnd(m,{h,p,again:1});
MKT.face=(x,z)=>msFace(x,z);
// ---------- lamps and watchers ----------
MKT.lamp=(a,kind)=>{const t=new THREE.Group(),k=new THREE.MeshStandardMaterial({color:0x2a2420,roughness:.7}),gl=new THREE.MeshBasicMaterial({color:kind==="flash"?0xfff6d8:0xffc060,fog:false,toneMapped:false});if(kind==="flash"){const b=new THREE.Mesh(new THREE.CylinderGeometry(.035,.03,.2,12),k),f=new THREE.Mesh(new THREE.CylinderGeometry(.05,.05,.03,14),gl);b.rotation.x=f.rotation.x=Math.PI/2;f.position.z=.11;t.add(b,f)}else{const b=new THREE.Mesh(new THREE.CylinderGeometry(.06,.07,.13,8),gl),c=new THREE.Mesh(new THREE.ConeGeometry(.09,.08,8),k),d=new THREE.Mesh(new THREE.CylinderGeometry(.08,.08,.03,8),k),h=new THREE.Mesh(new THREE.TorusGeometry(.06,.008,6,14),k);b.position.y=-.16;c.position.y=-.06;d.position.y=-.24;h.position.y=-.02;t.add(b,c,d,h)}t.traverse(m=>{if(m.isMesh)m.renderOrder=1});a.g.add(t);
  const H=a.o.getObjectByName("RightHand"),A=a.o.getObjectByName("RightArm"),v=new THREE.Vector3();if(!H)return;a.after=()=>{const s=Math.sin(a.r),c=Math.cos(a.r);A.getWorldPosition(v);v.x+=s*.27-c*.07;v.z+=c*.27+s*.07;v.y+=kind==="flash"?-.04:.05;armTo(a.o,"Right",v.clone(),new THREE.Vector3(-c*.7,-.8,s*.7).normalize(),1);H.getWorldPosition(v);a.g.worldToLocal(v);t.position.set(v.x,v.y,v.z+.05)}};
MKT.watch=(paths,o)=>{o=Object.assign({model:"cit_man",hue:0,kind:"lamp",R:6.6},o||{});return paths.map((p,i)=>{const a=p.map(q=>msFree(q[0],q[1])),g=msActor(o.model,typeof o.hue==="function"?o.hue(i):o.hue,a[0][0],a[0][1],o.kit||(q=>MKT.lamp(q,o.kind)));g.P=a;g.k=1;g.wait=0;const N=16,V=[0,0,0],I=[],H=.5;for(let j=0;j<=N;j++){const q=-H+2*H*j/N;V.push(Math.sin(q),0,Math.cos(q));if(j<N)I.push(0,j+1,j+2)}const G=new THREE.BufferGeometry();G.setAttribute("position",new THREE.Float32BufferAttribute(V,3));G.setIndex(I);g.cone=msAdd(new THREE.Mesh(G,new THREE.MeshBasicMaterial({color:0xffb020,transparent:true,opacity:.13,depthWrite:false,side:THREE.DoubleSide,fog:false,toneMapped:false})));g.cone.renderOrder=3;g.R=o.R;return g})};
// returns how much you are seen right now; keeps m.al (0..1)
MKT.sneak=(m,G,dt,o)=>{o=o||{};const hood=!!(st.cloak&&st.hood),run=plMove>2.6;let see=0;for(const g of G){if(g.go){if(msGo(g,g.go[0],g.go[1],2.1,dt)<1.3||(g.gt-=dt)<0){g.go=null;g.wait=4.5}}else if(g.wait>0){g.wait-=dt;g.v*=1-Math.min(1,dt*6);msPlay(g,"idle");g.r+=Math.sin(m.t*1.6+g.P[0][0])*dt*.7}else if(msGo(g,g.P[g.k][0],g.P[g.k][1],o.spd||1.15,dt)<.6){g.k=(g.k+1)%g.P.length;g.wait=msRnd(1,2.6)}
    const dx=st.px-g.x,dz=st.pz-g.z,d=Math.hypot(dx,dz),R=hood?g.R*.65:g.R;g.cone.position.set(g.x,floorAt(g.x,g.z)+.07,g.z);g.cone.rotation.y=g.r;g.cone.scale.setScalar(R);let w=Math.atan2(dx,dz)-g.r;w=Math.atan2(Math.sin(w),Math.cos(w));let s=0;if(d<R&&Math.abs(w)<.52){s=1;for(let q=.6;q<d-.3;q+=.3)if(solAt(g.x+dx/d*q,g.z+dz/d*q,.05)){s=0;break}}if(s)see=Math.max(see,1.6-d/R);else if(run&&d<5){g.r+=w*Math.min(1,dt*2.5);see=Math.max(see,.25)}g.cone.material.color.setHex(s?0xff3a10:0xffb020)}
  if(window.__GP&&MS.nt){const u=__GP.uniforms;for(let i=0;i<4;i++){const g=G[i];g?u.gd.value[i].set(g.x,g.z,g.r,g.R):u.gd.value[i].set(0,0,0,0)}u.gd.value[4].set(st.px,st.pz,0,2.6)}m.al=Math.max(0,Math.min(1,(m.al||0)+(see?see*dt*1.1:-dt*.4)));if(m.al>.5&&!m.hb){m.hb=1;buzz(60);Snd.thud()}if(m.al<.2)m.hb=0;return m.al};
MKT.noise=(G,x,z,t)=>{let n=0;for(const g of G)if(Math.hypot(g.x-x,g.z-z)<17){g.go=[x,z];g.gt=9;g.wait=0;n++;msSay(g,t||"What was that?",2)}if(n)flash(n+(n===1?" goes":" go")+" to look")};
// ---------- a pile in your arms ----------
MKT.pile=(make,h)=>({n:0,L:[],w:0,v:0,h,add(){const o=make(this.n);o.traverse?o.traverse(m=>{if(m.isMesh){m.renderOrder=1;m.castShadow=true}}):0;msAdd(o);this.L.push(o);this.n++;this.v+=.15;Snd.step()},take(){const o=this.L.pop();if(o){this.n--;scene.remove(o)}return o},
  tick(dt){let d=facing-(this.f==null?facing:this.f);d=Math.atan2(Math.sin(d),Math.cos(d));this.f=facing;const load=Math.max(0,this.n-1)/6;this.v+=(plMove>2.6?.95:plMove>1.5?.18:0)*load*dt+Math.abs(d)*load*.16;this.v=Math.max(0,this.v-dt*(plMove<.3?.55:.2));this.w+=dt*(3+this.v*5);const r=MKT.pose("carry_hug",this.n?1:0);if(!this.n)return 0;const K=r?r.K:.95,s=Math.sin(facing),c=Math.cos(facing),p=player.g.position,b=Math.sin(this.w)*this.v*.34;this.L.forEach((o,i)=>{const y=i*this.h,k=(i/Math.max(3,this.n))**1.4,x=b*k*(1+this.n*.1);o.position.set(p.x+s*.33*K+c*x,p.y+.45*K+y,p.z+c*.33*K-s*x);o.rotation.set(0,facing+(i*37%11-5)*.05,-b*k*.6);o.visible=player.g.visible});return this.v},
  drop(k){const out=[];for(let i=0;i<k&&this.L.length;i++){const o=this.L.pop();this.n--;out.push(o)}this.v=.25;Snd.thud();buzz(50);return out}});
MKT.fall=(m,o,dt)=>{// a dropped thing tumbles to the ground and lies there
  o.userData.f=o.userData.f||{x:msRnd(-1.4,1.4),z:msRnd(-1.4,1.4),y:1.5};const f=o.userData.f;if(f.done)return true;f.y-=9*dt;o.position.x+=f.x*dt;o.position.z+=f.z*dt;o.position.y+=f.y*dt;o.rotation.x+=dt*5;o.rotation.z+=dt*4;const g=floorAt(o.position.x,o.position.z)+.05;if(o.position.y<g){o.position.y=g;o.rotation.set(0,o.rotation.y,0);const q=msFree(o.position.x,o.position.z,.3);o.position.x=q[0];o.position.z=q[1];f.done=1;Snd.step()}return !!f.done};
// ---------- four legs ----------
// one mesh from Meshy, given bones here: four legs, a neck, a tail end, from where the vertices are
MKT.beast=(file,h,x,z,done)=>{const a={x,z,r:0,v:0,g:new THREE.Group(),t:Math.random()*9,mood:0};a.g.position.set(x,floorAt(x,z),z);scene.add(a.g);contact(a.g,1.2);(MS.things=MS.things||[]).push(a.g);loadGLB("m/"+file+".glb").then(src=>{let M=null;src.updateMatrixWorld(true);src.traverse(m=>{if(m.isMesh&&!M)M=m});const g=new THREE.BufferGeometry();{const G=M.geometry,q=G.attributes;g.setIndex(G.index);if(q.uv)g.setAttribute("uv",q.uv);for(const[n,b]of[["position",q.position],["normal",q.normal]]){const F=new Float32Array(b.count*3),k=b.normalized&&!THREE.MathUtils.denormalize?(n==="position"?1/32767:1/127):1;for(let i=0;i<b.count;i++){F[i*3]=b.getX(i)*k;F[i*3+1]=b.getY(i)*k;F[i*3+2]=b.getZ(i)*k}g.setAttribute(n,new THREE.BufferAttribute(F,3))}g.applyMatrix4(M.matrixWorld)}g.computeBoundingBox();const b=g.boundingBox,S=h/(b.max.y-b.min.y);g.translate(-(b.min.x+b.max.x)/2,-b.min.y,-(b.min.z+b.max.z)/2);g.scale(S,S,S);g.computeBoundingBox();const B=g.boundingBox,L=B.max.z-B.min.z,W=B.max.x-B.min.x,H=B.max.y,P=g.attributes.position;
    // where the belly is: the lowest height at which the middle of the body is filled
    let belly=H*.32;{const c=new Array(20).fill(0);for(let i=0;i<P.count;i++)if(Math.abs(P.getX(i))<W*.1&&Math.abs(P.getZ(i))<L*.12){const k=Math.floor(P.getY(i)/H*20);if(k>=0&&k<20)c[k]++}for(let k=1;k<12;k++)if(c[k]>2){belly=k/20*H;break}}
    const zf=[],zb=[];for(let i=0;i<P.count;i++)if(P.getY(i)<belly*.6)(P.getZ(i)>0?zf:zb).push(P.getZ(i));const av=q=>q.length?q.reduce((p,c)=>p+c,0)/q.length:0,Zf=av(zf)||L*.25,Zb=av(zb)||-L*.3,X=W*.22,bone=(n,x,y,z,p)=>{const o=new THREE.Bone();o.name=n;o.position.set(x,y,z);p&&p.add(o);return o},root=bone("body",0,0,0),top=belly*1.05,neck=bone("neck",0,H*.52,Zf+.04*L,root),legs=[bone("fl",X,top,Zf,root),bone("fr",-X,top,Zf,root),bone("bl",X,top,Zb,root),bone("br",-X,top,Zb,root)],K=[root,neck,...legs],SI=new Uint16Array(P.count*4),SW=new Float32Array(P.count*4),ss=(e0,e1,v)=>{const t=Math.max(0,Math.min(1,(v-e0)/(e1-e0)));return t*t*(3-2*t)};
    for(let i=0;i<P.count;i++){const x=P.getX(i),y=P.getY(i),z=P.getZ(i),l=1-ss(belly*.72,belly*1.2,y),n=(1-l)*ss(Zf-.02*L,Zf+.14*L,z)*ss(H*.34,H*.52,y),k=2+(z>(Zf+Zb)/2?0:2)+(x>0?0:1);SI[i*4]=0;SI[i*4+1]=1;SI[i*4+2]=k;SW[i*4]=Math.max(0,1-l-n);SW[i*4+1]=n;SW[i*4+2]=l}g.setAttribute("skinIndex",new THREE.BufferAttribute(SI,4));g.setAttribute("skinWeight",new THREE.BufferAttribute(SW,4));const m=M.material.clone();m.metalness=0;m.roughness=.85;const sm=new THREE.SkinnedMesh(g,m);sm.castShadow=true;sm.receiveShadow=true;sm.frustumCulled=false;const o=new THREE.Group();o.add(root);o.add(sm);o.updateMatrixWorld(true);sm.bind(new THREE.Skeleton(K));a.g.add(o);a.o=o;a.K=K;a.L=L;a.h=h;cullN=0;done&&done(a)}).catch(e=>console.warn("beast",e));return a};
MKT.beastTick=(a,dt)=>{a.g.position.set(a.x,floorAt(a.x,a.z),a.z);a.g.rotation.y=a.r;if(!a.K)return;a.t+=dt;const run=a.v>2.6,f=a.v*(run?3.1:4.6)/a.h;a.ph=(a.ph||0)+f*dt*1.1;const A=Math.min(.62,a.v*.42),P=a.ph,q=run?[0,.5,3.3,3.8]:[0,3.14,1.57,4.71];for(let i=0;i<4;i++)a.K[2+i].rotation.x=Math.sin(P+q[i])*A;a.K[0].position.y=Math.abs(Math.sin(P*(run?1:2)))*A*.05*a.h;a.K[0].rotation.x=run?Math.sin(P)*.07:0;a.K[0].rotation.z=Math.sin(P)*A*.05;const e=a.eat?.75:0;a.nk=(a.nk||0)+(e-(a.nk||0))*Math.min(1,dt*2);a.K[1].rotation.x=a.nk+Math.sin(P*2)*A*.12+Math.sin(a.t*.9)*.05;a.K[1].rotation.y=Math.sin(a.t*.47)*.28*(a.v<.3?1:.2)};
MKT.beastGo=(a,tx,tz,spd,dt)=>{let dx=tx-a.x,dz=tz-a.z;const d=Math.hypot(dx,dz)||1;dx/=d;dz/=d;let B=null;for(const q of[0,.5,-.5,1,-1,1.6,-1.6,2.3,-2.3]){const s=Math.sin(q),c=Math.cos(q),x=dx*c-dz*s,z=dz*c+dx*s;if(!blocked(a.x+x*.9,a.z+z*.9)&&!solAt(a.x+x*.9,a.z+z*.9,.5)&&!blocked(a.x+x*1.9,a.z+z*1.9)){B=[x,z];break}}if(!B)B=[-dx,-dz];a.v+=(spd-a.v)*Math.min(1,dt*3);let w=Math.atan2(B[0],B[1])-a.r;w=Math.atan2(Math.sin(w),Math.cos(w));a.r+=Math.max(-4*dt,Math.min(4*dt,w*5*dt));const k=Math.max(.15,Math.cos(w)),p=solPush(a.x+Math.sin(a.r)*a.v*k*dt,a.z+Math.cos(a.r)*a.v*k*dt,.5);if(!blocked(p[0],p[1])){a.x=p[0];a.z=p[1]}return d};
// it goes where you are not: walk behind it to move it, run and it bolts
MKT.herd=(a,dt,o)=>{o=o||{};const dx=a.x-st.px,dz=a.z-st.pz,d=Math.hypot(dx,dz)||1;a.bolt=Math.max(0,(a.bolt||0)-dt);if(plMove>2.8&&d<4.6&&a.bolt<=0&&!LF.h){a.bolt=1.7;a.ba=Math.atan2(dx,dz)+msRnd(-.7,.7);Snd.thud();o.say&&flash(o.say)}a.eat=0;if(a.bolt>0)MKT.beastGo(a,a.x+Math.sin(a.ba)*6,a.z+Math.cos(a.ba)*6,4.4,dt);else if(d<3.6)MKT.beastGo(a,a.x+dx/d*5,a.z+dz/d*5,.55+(3.6-d)*.75,dt);else{a.v*=1-Math.min(1,dt*2);a.eat=d>5;if((a.wn=(a.wn||4)-dt)<0){a.wn=msRnd(3,7);a.wa=Math.random()*6.28}if(a.wn<1.2)MKT.beastGo(a,a.x+Math.sin(a.wa)*4,a.z+Math.cos(a.wa)*4,.6,dt)}{const e=.75;if(d<e){const p=collide(a.x-dx/d*e,a.z-dz/d*e,.3);st.px=p[0];st.pz=p[1]}}return d};
// ---------- listening ----------
// lines go by; you tap while a line is on the screen if it is of the kind asked for. L: [[text, 1|0, why], ...]
MKT.listen=(m,title,ask,btn,L,done)=>{let i=-1,hit=0,miss=0,wrong=0,t=0,tap=false,cur=null;const v=$("msV"),D=4.1;mode="mission";document.body.classList.add("msdlg");v.innerHTML='<div class="p"><h2></h2><p class="ask"></p><div class="s" style="min-height:104px;display:flex;align-items:center"></div><div style="height:8px;border-radius:4px;background:#e6d3ae;margin:8px 0;overflow:hidden"><i style="display:block;height:100%;background:#d8632a;width:100%"></i></div><p class="fb" style="min-height:48px;font-size:15px;margin:6px 0"></p><button class="m"></button></div>';const q=s=>v.querySelector(s);q("h2").textContent=title;q(".ask").innerHTML=ask;q(".m").textContent=btn;v.classList.add("on");
  const judge=()=>{if(!cur)return;const ok=tap===!!cur[1],f=q(".fb");if(ok){hit++;f.innerHTML=cur[1]?"✓ <b>Yes.</b> "+(cur[2]||""):"✓ Rightly left alone."}else{cur[1]?miss++:wrong++;f.innerHTML=(cur[1]?"✗ <b>That one.</b> ":"✗ <b>No.</b> ")+(cur[2]||"")}f.style.color=ok?"#2f7a4a":"#a8431f";Snd[ok?"chime":"thud"](0)};
  const next=()=>{if(i>=0)judge();i++;tap=false;if(i>=L.length){m.lis=null;v.classList.remove("on");document.body.classList.remove("msdlg");mode="walk";done(hit,L.length,{miss,wrong});return}cur=L[i];t=D+cur[0].length*.018;m.lt=t;q(".s").textContent="“"+cur[0]+"”";q(".m").disabled=false;q(".m").style.opacity=1};
  q(".m").onclick=()=>{if(tap||!cur)return;tap=true;q(".m").style.opacity=.45;Snd.click();t=Math.min(t,.55)};m.lis=dt=>{if(i<0)return next();t-=dt;q("i").style.width=Math.max(0,t/m.lt*100)+"%";if(t<=0)next()};next()};
// ---------- traces and a verdict in three words ----------
MKT.traces=(m,C,W,need,finish)=>{m.got={};m.pick={};m.C=C;m.W=W;m.ned=need;m.finish=finish;m.K=C.map(k=>MKT.glint(k.x,k.z,k.y))};
MKT.traceTick=(m,dt,word)=>{const n=Object.keys(m.got).length;let b=null,bd=1.8,far=null,fd=1e9;m.C.forEach((k,i)=>{if(k.who){k.x=k.who.x;k.z=k.who.z;k.who.r=Math.atan2(st.px-k.x,st.pz-k.z)}const s=m.K[i],d=msDist(k.x,k.z);s.visible=!m.got[i];const z=.6+Math.sin(T*4+i)*.16;s.scale.set(z,z,1);s.position.set(k.x,floorAt(k.x,k.z)+(k.who?1.95:k.y||.5),k.z);if(!m.got[i]){if(d<bd){bd=d;b=i}if(d<fd){fd=d;far=k}}});msHud("<b>"+(word||"Traces")+" "+n+" of "+m.C.length+"</b>");if(far&&!b&&fd>6)msEdge(far.x,far.z,"🔎");else $("msE").style.display="none";
  if(b!=null){const k=m.C[b];msAct(k.act||(k.who?"💬 Ask":"🔎 Look"),()=>{m.got[b]=1;Snd.chime(0);if(k.who){msPlay(k.who,"talk");MS.face=k.who}else MS.face=[[k.x+.7,floorAt(k.x,k.z)+(k.y||.4)+.8,k.z+1.1],[k.x,floorAt(k.x,k.z)+(k.y||.1),k.z]];msTell(k.h||"A trace",k.t,[["Hm.","",Object.keys(m.got).length>=m.C.length?()=>setTimeout(()=>MKT.verdict(m),60):null,1]])})}else if(n>=m.ned)msAct("⚖ Say what happened",()=>MKT.verdict(m));else msAct(null)};
MKT.verdict=(m,msg)=>{const W=m.W,P=m.pick;if(mode==="walk")mode="mission";document.body.classList.add("msdlg");const v=$("msV"),dr=()=>{v.innerHTML='<div class="p"><h2>'+(m.vh||"What happened here?")+'</h2><div class="s">'+W.map((w,i)=>w[0]+" <u>"+(P[i]!=null?w[1][P[i]]:"…")+"</u>").join(" ")+".</div>"+(msg?'<p style="color:#a8431f;margin-top:10px"><b>'+msg+"</b></p>":"")+W.map((w,i)=>'<div class="w">'+w[1].map((t,j)=>`<button data-w="${i}" data-j="${j}" class="${P[i]===j?"on":""}">${t}</button>`).join("")+"</div>").join("")+'<button class="m" data-ok="1">That is it</button><button data-no="1">Look around some more</button></div>'};dr();v.classList.add("on");MS.vt=performance.now();v.onclick=e=>{const b=e.target.closest("button");if(!b||!v.contains(b)||performance.now()-MS.vt<300)return;if(b.dataset.w){P[b.dataset.w]=+b.dataset.j;Snd.click();dr()}else if(b.dataset.no){v.onclick=null;msShut()}else if(b.dataset.ok){if(W.some((w,i)=>P[i]==null))return;const k=W.filter((w,i)=>P[i]===w[2]).length;v.onclick=null;msShut();if(k===W.length)m.finish();else{Snd.thud();setTimeout(()=>MKT.verdict(m,k?k+" of "+W.length+(k===1?" is":" are")+" right.":"None of it fits."),350)}}}};
// little things to carry, made here
MKT.box=(w,h,d,c,r)=>new THREE.Mesh(rbox(w,h,d,Math.min(w,h,d)*.12),new THREE.MeshStandardMaterial({color:c,roughness:r||.85}));
MKT.book=i=>{const g=new THREE.Group(),c=[0x5e2a1e,0x34463a,0x3a4050,0x6e5a34,0x44343a][i%5],a=MKT.box(.34,.075,.26,c),b=MKT.box(.315,.055,.245,0xefe2c0);b.position.x=.02;g.add(a,b);return g};
// ======================= ATHENS: FIVE MISSIONS =======================
  const flame=(x,y,z)=>{const G=new THREE.Group();G.position.set(x,y,z);const S=[];for(let i=0;i<7;i++){const s=new THREE.Sprite(new THREE.SpriteMaterial({map:flameTex,color:i%3?0xff8a2a:0xffd060,opacity:.85,blending:THREE.AdditiveBlending,depthWrite:false,transparent:true}));s.position.set((i%3-1)*.42,.4+(i%2)*.3,((i*5)%3-1)*.3);G.add(s);S.push(s)}const L=new THREE.PointLight(0xff8a30,2,14,1.6);L.position.y=1.2;G.add(L);const k=[];for(let i=0;i<5;i++){const s=new THREE.Sprite(new THREE.SpriteMaterial({map:flameTex,color:0x55504a,opacity:.4,depthWrite:false,transparent:true}));G.add(s);k.push(s)}msAdd(G);return{G,S,L,k,I:.45,x,z}};
  const burn=(f,dt)=>{const I=Math.max(0,f.I);f.L.intensity=I*2.6*(.85+Math.random()*.3);f.S.forEach((s,i)=>{const q=T*(5+i)+i*2;s.visible=I>.03;s.scale.set((.7+Math.sin(q)*.12)*(.4+I*1.5),(1.2+Math.sin(q*1.3)*.25)*(.4+I*1.9),1);s.position.y=.3+I*.6+(i%2)*.3*I});f.k.forEach((s,i)=>{const u=(T*.35+i/5)%1;s.visible=I>.02;s.position.set(Math.sin(i*2+T)*.3+u*.8,1.2+u*4.5,Math.cos(i*3)*.3);const z=.8+u*2.6;s.scale.set(z,z,1);s.material.opacity=.38*(1-u)*Math.min(1,.3+I)})};
  // the city police: a pointed felt cap, and a torch held up in the right hand
  const guardKit=a=>{const h=a.o.getObjectByName("Head"),A=a.o.getObjectByName("RightArm"),F=a.o.getObjectByName("RightForeArm"),H=a.o.getObjectByName("RightHand"),felt=new THREE.MeshStandardMaterial({color:0xb89a6a,roughness:1}),band=new THREE.MeshStandardMaterial({color:0x9a2f22,roughness:1}),cap=new THREE.Group();const L=[[.318,-.05],[.322,.01],[.296,.11],[.226,.24],[.118,.39],[.04,.49],[0,.505]].map(p=>new THREE.Vector2(p[0],p[1])),c1=new THREE.Mesh(new THREE.LatheGeometry(L,26),felt),c2=new THREE.Mesh(new THREE.TorusGeometry(.320,.024,8,28),band);c2.rotation.x=Math.PI/2;c1.castShadow=true;cap.add(c1,c2);for(const m of[c1,c2])m.renderOrder=1;a.g.add(cap);
    const t=new THREE.Group(),st1=new THREE.Mesh(new THREE.CylinderGeometry(.021,.027,.62,10),new THREE.MeshStandardMaterial({color:0x5a3a20,roughness:1})),w1=new THREE.Mesh(new THREE.CylinderGeometry(.052,.034,.15,12),new THREE.MeshStandardMaterial({color:0x2c1d12,roughness:1}));st1.position.y=.12;w1.position.y=.46;st1.castShadow=true;for(const m of[st1,w1])m.renderOrder=1;t.add(st1,w1);const S=[];for(let i=0;i<3;i++){const P=[[0,-.05],[.045,-.035],[.075,.01],[.082,.06],[.066,.13],[.040,.21],[.016,.29],[0,.34]].map(p=>new THREE.Vector2(p[0],p[1])),s=new THREE.Mesh(new THREE.LatheGeometry(P,14),new THREE.MeshBasicMaterial({color:[0xff6a10,0xffb020,0xfff0a0][i],fog:false,toneMapped:false,transparent:i<2,opacity:i<2?.86:1,depthWrite:i===0}));s.renderOrder=2+i;s.userData.b=s.geometry.attributes.position.array.slice();t.add(s);S.push(s)}a.g.add(t);const v=new THREE.Vector3(),q0=h&&(()=>{let sk=null;a.o.traverse(m=>{if(m.isSkinnedMesh&&!sk)sk=m});let top=0;return sk})();
    a.after=()=>{const s=Math.sin(a.r),c=Math.cos(a.r),D=(f,u,o)=>new THREE.Vector3(s*f+c*o,u,c*f-s*o).normalize(),b=Math.sin(T*6+a.x)*.02;A.getWorldPosition(v);v.x+=s*.27-c*.10;v.z+=c*.27+s*.10;v.y+=.06+b;armTo(a.o,"Right",v.clone(),new THREE.Vector3(-c*.7,-.8,s*.7).normalize(),1);H.getWorldPosition(v);a.g.worldToLocal(v);t.position.set(v.x+.005,v.y+.0,v.z+.055);t.rotation.set(.20,0,.06+b);S.forEach((p,i)=>{const q=[1,.70,.40][i],A=p.geometry.attributes.position,B=p.userData.b;for(let n=0;n<A.count;n++){const y=B[n*3+1],k=Math.max(0,y)*1.0;A.array[n*3]=B[n*3]*(1+.10*Math.sin(T*17+y*30+i))+Math.sin(T*11-y*13+a.x+i*.6)*k*.17;A.array[n*3+2]=B[n*3+2]*(1+.10*Math.sin(T*15+y*26))+Math.cos(T*9-y*11+i)*k*.10-k*.12;A.array[n*3+1]=y*(1+.12*Math.sin(T*13+i*2)*(y>0?1:0))}A.needsUpdate=true;p.position.set(0,.555,0);p.scale.setScalar(q*1.15)});h.getWorldPosition(v);a.g.worldToLocal(v);cap.position.set(v.x,v.y+.285,v.z-.015);cap.rotation.set(-.10,0,0)}};
const MISSIONS={athens(){const at=(px,py)=>[(px-628)*.8/2.85,(py-375)*.8/2.85];
  // ---- 1. the chase ----
  const thief={id:"thief",icon:"🏃",title:"Stop, thief!",kind:"Chase",x:20,z:-9,brief:"“My purse! That boy there, the one who’s running! Somebody stop him!” The seller is hopping with rage behind her stall.<br><br>Run after him. When you are close: ✋ to trip him, 🙌 to pick him up. Then carry him back here.",go:"After him!",
    tint:"#3a1206b8",shotTick(dt){const a=this.a;if(msGo(a,this.to[0],this.to[1],4.5,dt)<1.6)this.pick()},shots(){const a=this.a;return[[e=>{const s=Math.sin(a.r),c=Math.cos(a.r);return[a.x+s*(2.7-e*1.0)+c*(1.0+e*.8),.95,a.z+c*(2.7-e*1.0)-s*(1.0+e*.8)]},()=>[a.x,.82,a.z],2.3,"Stop, thief!",50]]},view(){const a=this.a,d=msDist(a.x,a.z);if(this.got){focusLean(.8,this.x,1,this.z,.1,64);return}focusLean(d<4?.74:.88,a.x,.9,a.z,.38,d<4?66:71)},
    start(){this.got=0;this.aim=0;const p=msFree(this.x+1.5,this.z+1);const a=this.a=msActor("pl_boy",[5,1,3,3,6],p[0],p[1],b=>{b.o.scale.setScalar(.88);const h=b.o.getObjectByName("RightHand");if(h){const m=new THREE.Mesh(new THREE.SphereGeometry(.075,12,9),new THREE.MeshStandardMaterial({color:0x8a4a22,roughness:.9}));m.castShadow=true;b.g.add(m);b.bag=m;b.hand=h}});MS.th=a;this.W=[[-4,8],[24,12],[32,-2],[10,24],[-10,24],[26,28],[4,38],[-14,8],[36,14],[14,8],[-2,20]];this.w=0;this.far=0;this.t0=65;this.lead=0;this.dash=0;a.v=4.2;this.pick();a.r=Math.atan2(this.to[0]-a.x,this.to[1]-a.z);setTimeout(()=>{if(MS.cur===this&&!this.got)msSay(a,"You’ll never catch me!",2)},3600)},
    pick(){const a=this.a;let b=null,bs=-1e9;for(const q of this.W){const d=Math.hypot(q[0]-a.x,q[1]-a.z);if(d<6)continue;const A=Math.atan2(q[0]-a.x,q[1]-a.z),B=Math.atan2(a.x-st.px,a.z-st.pz),s=Math.cos(A-B)*8+msRnd(0,5)-d*.05;if(s>bs){bs=s;b=q}}this.to=msFree(b[0],b[1])},
    tick(dt){const a=this.a,d=msDist(a.x,a.z);if(this.got){const b=msDist(this.x,this.z);msEdge(this.x,this.z,"🧺");msBeam(this.x,this.z);if(a.air){msPlay(a,"run");if(a.acts.run)a.acts.run.timeScale=1.15}msHud("<b>Carry him back to the stall</b> · "+Math.round(b/.8)+" m");if(!LF.h&&!a.air){if(!a.can){a.can=1}if(a.put){a.put=0;this.got=0;MS.th=a;a.can=0;msSay(a,"Ha!",1.5);a.stun=.5;this.t=Math.max(0,this.t-15);this.pick()}return}if(!a.bT||a.bT<=0){if(Math.random()<dt*.5)msSay(a,["Let me go!","It isn’t what you think!","I’ll bite!","My mother’s ill, all right?"][Math.random()*4|0],2.2)}if(b<2.6){this.got=0;if(LF.h){LF.h=null;handLabel()}a.air=null;a.x=st.px+Math.sin(facing)*1.1;a.z=st.pz+Math.cos(facing)*1.1;this.judge()}return}
      if(!this.aim){this.aim=1;const q=msFree(a.x-Math.sin(a.r)*5.2,a.z-Math.cos(a.r)*5.2);st.px=q[0];st.pz=q[1];msFace(a.x,a.z)}this.dash-=dt;if(a.stun>0){a.v*=1-Math.min(1,dt*8);msPlay(a,"angry")}else{const tired=Math.min(.75,this.t*.016),sp=(d<3.2&&this.dash<-3.5?(this.dash=1.1,5.4):this.dash>0?5.4:4.35)-tired;if(msGo(a,this.to[0],this.to[1],sp,dt)<1.6)this.pick()}
      msEdge(a.x,a.z,"🏃");msHud("<b>Stop, thief!</b> "+Math.ceil(this.t0-this.t)+" s",1-this.t/this.t0);if(d<1.35)msAct("🙌 Grab him!",()=>this.grab());else msAct(null);if(this.t>this.t0){msEnd(this,{h:"He is gone",p:"He slipped into the lanes behind the stoa. The seller sits down on an empty basket. You could try again: he will be back tomorrow, they always are.",again:1})}},
    grab(){const a=this.a;MS.th=null;msAct(null);$("msE").style.display="none";a.v=0;msPlay(a,"talk");buzz(50);a.can=1;a.put=0;this.got=1;focusSlow(.35,.5);LF.t=0;LF.h={k:6,c:a,t:0,y0:floorAt(a.x,a.z),x0:a.x,z0:a.z};Snd.thud();handLabel();msSay(a,"Put me DOWN!",2)},
    judge(){const a=this.a;msBeam(null);msPlay(a,"idle");a.r=Math.atan2(st.px-a.x,st.pz-a.z);MS.face=a;focusSlow(.3,.7);const fin=(k,h,p,o)=>msEnd(this,Object.assign({win:1,k,h,p},o));msTell("You have him","He is about twelve. The purse is open, and what he has bought with it so far is not wine or dice: it is willow bark and honey, for a fever.<br><br>“My mother can’t stand up. The doctor wants two obols just to come in at the door.”<br><br>What is the just thing to do?",[
      ["Take him to the guard","The law is the law, for everyone.",()=>fin("law","The law","The Scythian takes him by the ear. The seller gets her purse and thanks you loudly. An old man says: “Good. Without the law we are wolves.” A woman beside him says nothing, and looks at you a long time.",{fame:6,lean:1})],
      ["Give back the purse and pay for the medicine yourself","2 obols",()=>{st.coins=Math.max(0,(st.coins||0)-2);lifeDeed("give",null);wayAdd("bene",3);fin("pay","What is owed","The seller counts her coins twice. The boy stares at yours. “Why?” he says. You notice that you have no short answer to that, and that Socrates, across the square, has begun to smile.",{fame:9,lean:2})}],
      ["Make him go back and tell her himself","He owes her more than coins.",()=>{wayAdd("quest",2);fin("own","He goes himself","It takes him three tries to begin. When he is done the seller shouts for a while, and then asks what the mother’s name is. She sends him home with barley. Nobody was forced to anything.",{fame:7,lean:2})}],
      ["Let him go. With the purse.","She has more than he has.",()=>{lifeDeed("steal",null);wayAdd("shadow",2);fin("free","He runs","He is gone before you have finished nodding. The seller has seen everything. “So who decides who may be robbed? You?” It is a good question, and half the market heard it.",{lean:0})}]])}};
  // ---- 2. the fire ----
  const fire={id:"fire",icon:"🔥",title:"Fire in the market",kind:"Rescue",x:15,z:-25,brief:"A lamp has fallen into the awnings. Three stalls stand in a row, and the wind is from the north.<br><br>Fill the jar in the stream by the Painted Stoa, run back, throw. And there is an old man lying behind the middle stall who has not got up: <b>carry him out</b>.<br><br>Anyone you have won over in an argument will come and help.",go:"Fetch water!",
    tint:"#5a1a04c8",shots(){const f=this.F;return[[e=>[13+e*2,3.4-e*.8,-13.5],()=>[23,1.4,-17],2.2,"Fire in the market!"],[e=>{const w=this.wp();return[w[0]-3+e,1.5,w[1]+4]},()=>{const w=this.wp();return[w[0],.2,w[1]]},1.7,"Water is here."]]},wp(){if(!this._w){const t=WAT.tri.filter(t=>t[6]<.2).map(t=>[(t[7]+t[8])/2,(t[9]+t[10])/2]).sort((p,q)=>Math.hypot(p[0]-20,p[1]+20)-Math.hypot(q[0]-20,q[1]+20))[0];this._w=t||[0,-40]}return this._w},view(){const O=this.old;if(!this.safe&&!LF.h&&msDist(O.x,O.z)<6){focusLean(.78,O.x,.3,O.z,.35,60);return}if(LF.h){focusLean(.85,O.x,1,O.z,0,64);return}const f=this.F.filter(f=>f.I>0).sort((a,b)=>msDist(a.x,a.z)-msDist(b.x,b.z))[0];if(!f)return;const d=msDist(f.x,f.z);focusLean(d<5&&this.jar?.66:.86,f.x,1.3,f.z,d<9?.3:.08,66)},
    start(){this.F=[[18,-20],[24,-16.5],[30,-13]].map(p=>flame(p[0],1.0,p[1]));this.F[0].I=.6;this.F[1].I=.35;this.F[2].I=.12;this.jar=0;this.safe=0;this.aim=0;{const p=msFree(26.6,-19.6),o=this.old=msActor("cit_elder",0,p[0],p[1]);o.air=[p[0],floorAt(p[0],p[1])+.14,p[1],.8,-1.5];o.lying=1;o.can=1;setTimeout(()=>msSay(o,"My leg… I can’t…",4),4500)}this.help=CITS.filter(c=>c.op>.25);const o=this.J=jarMake();o.traverse(m=>{if(m.isMesh)m.castShadow=true});o.scale.setScalar(.8);msAdd(o);if(this.help.length)setTimeout(()=>flash("👥 "+this.help.length+" "+(this.help.length===1?"person comes":"people come")+" running to help"),1500);Snd.sting("objection")},
    tick(dt){if(!this.aim){this.aim=1;const w=this.wp();msFace(this.F[1].x,this.F[1].z)}let s=0,al=0;const n=this.help.length;for(const f of this.F){if(f.I>0){f.I=Math.min(1.05,f.I+dt*(.011+.008*f.I)-dt*n*.0032);al++}burn(f,dt);s+=Math.max(0,f.I)}
      this.help.slice(0,5).forEach((c,i)=>{if(c.state==="stand"||c.state==="chat"){const f=this.F[i%3];if(Math.hypot(c.x-f.x,c.z-f.z)>3.4){c.mate=null;c.state="walk";c.tx=f.x+Math.cos(i*2.1)*2.4;c.tz=f.z+2.2+Math.sin(i)*.6;c.stuck=0;c.spd=1.6}else citAct(c,"cheer")}});
      const O=this.old,F2=this.F[1];if(O.lying&&msDist(O.x,O.z)<1.9&&!LF.h&&!this.jar)O.air[1]=floorAt(O.x,O.z)+.14;if(LF.h&&LF.h.c===O){O.lying=0;if(Math.hypot(O.x-F2.x,O.z-F2.z)>9.5&&!this.safe){this.safe=1;msSay(O,"The gods bless you. Go, go!",3);Snd.chime(1);flash("🙌 He is safe. Put him down.")}}if(this.safe===1&&!LF.h&&!O.air){this.safe=2;O.can=0;msPlay(O,"cheer")}
      const w=watAt(st.px,st.pz),near=w!==null||WAT.tri.some(t=>t[6]<.2&&st.px>t[7]-1.6&&st.px<t[8]+1.6&&st.pz>t[9]-1.6&&st.pz<t[10]+1.6);let b=null,bd=3.1;for(const f of this.F)if(f.I>0){const d=msDist(f.x,f.z);if(d<bd){bd=d;b=f}}
      if(!this.safe&&!LF.h&&msDist(O.x,O.z)<1.8)msAct("🙌 Lift him",()=>{this.jar=0;O.air=null;LF.t=0;LF.h={k:6,c:O,t:0,y0:floorAt(O.x,O.z),x0:O.x,z0:O.z};lfBegin(LF.h);handLabel();msSay(O,"Mind the leg!",2)});else if(LF.h)msAct(this.safe?"⬇️ Put him down":null,()=>liftThrow(0));else if(near&&this.jar<2)msAct("🏺 Fill the jar",()=>{this.jar=2;watSplash(st.px,(w||0)+.1,st.pz,22,1,0,0);watSnd(.8)});else if(b&&this.jar>0)msAct("💦 Throw the water",()=>{this.jar--;plAct("push",Math.atan2(b.x-st.px,b.z-st.pz));watSnd(1);const q=b;for(let i=0;i<3;i++)setTimeout(()=>watSplash(q.x+msRnd(-.5,.5),1.1,q.z+msRnd(-.5,.5),16,1.1,0,0),120+i*90);setTimeout(()=>{q.I-=.42;if(q.I<=.04){q.I=0;Snd.chime(1);flash("One fire out!")}},260)});else msAct(null);
      if(!this.jar){const t=WAT.tri.filter(t=>t[6]<.2).map(t=>[(t[7]+t[8])/2,(t[9]+t[10])/2]).sort((p,q)=>msDist(p[0],p[1])-msDist(q[0],q[1]))[0];if(t)msEdge(t[0],t[1],"💧")}else{const f=this.F.filter(f=>f.I>0).sort((p,q)=>q.I-p.I)[0];if(f)msEdge(f.x,f.z,"🔥")}
      const p=player.g.position,k=this.jar?1.62:.9;this.J.visible=player.g.visible&&!LF.h;if(this.jar){this.J.position.set(p.x,p.y+1.42,p.z);this.J.rotation.set(0,0,Math.sin(T*7)*.04);const c=player.c;for(const s of["Right","Left"]){const q=s==="Right"?-1:1;plAim(c.getObjectByName(s+"Arm"),c.getObjectByName(s+"ForeArm"),new THREE.Vector3(Math.cos(facing)*.45*q,1,-Math.sin(facing)*.45*q).normalize(),1);plAim(c.getObjectByName(s+"ForeArm"),c.getObjectByName(s+"Hand"),new THREE.Vector3(-Math.cos(facing)*.15*q,1,Math.sin(facing)*.15*q).normalize(),1)}}else{this.J.position.set(p.x+Math.cos(facing)*-.3,p.y+.42,p.z+Math.sin(facing)*.3);this.J.rotation.set(0,0,.3)}
      msHud("<b>Fire!</b> "+al+" burning · jar "+"💧".repeat(this.jar)+(this.jar?"":"empty")+(n?" · "+n+" helping":"")+(this.safe?"":"<br>🙌 An old man is trapped"),1-s/2.6);
      if(!this.safe&&!al&&!LF.h)msEdge(O.x,O.z,"🙌");if(!al&&this.safe)msEnd(this,{win:1,h:"The fire is out",p:"Black awnings, wet feet, and nobody hurt. The stallholders argue about whose lamp it was, and agree about one thing: who came running."+(n?"":" “Next time bring friends,” says the smith."),lean:3,fame:10,coins:4,best:this.t,again:0});else if(s>2.55)msEnd(this,{h:"The stalls are lost",p:"They pull the last awning down to save the rest of the row. Nobody blames you. "+(n?"":"But you were alone with one jar. People you have won over would have come."),again:1})}};
  // ---- 3. the race ----
  const race={id:"race",icon:"🏛",title:"The footrace",kind:"Race",x:12.5,z:-1.5,brief:"One straight, barefoot, as at Olympia. Three others are already stretching.<br><br>Tap the two feet in turn: left, right, left, right. The quicker the rhythm, the faster you run. The same foot twice, and you stumble. Wait for the call: <i>Ápite!</i>",go:"To the line",
    start(){const A=at(681,372),B=at(731,858),L=Math.hypot(B[0]-A[0],B[1]-A[1]);this.d=[(B[0]-A[0])/L,(B[1]-A[1])/L];this.A=A;const n=[-this.d[1],this.d[0]];this.n=n;this.R=[-3.6,-1.4,3.2].map((o,i)=>{const a=msActor(i===1?"cit_elder":"cit_man",[0,0,200][i],A[0]+n[0]*o,A[1]+n[1]*o);a.o0=o;a.s=0;a.sp=[5.35,4.75,5.75][i];a.w=msRnd(.05,.4);a.r=Math.atan2(this.d[0],this.d[1]);return a});this.o0=.9;st.px=A[0]+n[0]*this.o0;st.pz=A[1]+n[1]*this.o0;st.yaw=Math.atan2(-this.d[0],-this.d[1]);facing=Math.atan2(this.d[0],this.d[1]);this.go=0;this.sl=0;this.v=0;this.last=-1;this.lt=0;this.len=74;this.c=0;document.body.classList.add("msrace");$("msR").classList.add("on");
      const l=msAdd(new THREE.Mesh(new THREE.PlaneGeometry(12,.35),new THREE.MeshBasicMaterial({color:0xffffff})));l.rotation.set(-Math.PI/2,0,Math.atan2(this.d[0],this.d[1]));l.position.set(A[0]+this.d[0]*this.len,.06,A[1]+this.d[1]*this.len);for(const s of[-1,1]){const p=msAdd(new THREE.Mesh(new THREE.CylinderGeometry(.07,.09,2.6,10),M.wood));p.position.set(A[0]+this.d[0]*this.len+n[0]*5.6*s,1.3,A[1]+this.d[1]*this.len+n[1]*5.6*s)}},
    tint:"#1a0f08b0",shots(){const A=this.A,d=this.d,n=this.n;return[[e=>[A[0]+d[0]*(4.2-e)-n[0]*(5-e*7),.95,A[1]+d[1]*(4.2-e)-n[1]*(5-e*7)],e=>[A[0]-n[0]*(2-e*3),.85,A[1]-n[1]*(2-e*3)],2.6,"One stadion. No second place.",46]]},view(dt){const D=this.d,n=this.n,p=player.g.position,s=(p.x-this.A[0])*D[0]+(p.z-this.A[1])*D[1];if(s>this.len-9){const k=this.len+2.5;focusOn([this.A[0]+D[0]*k+n[0]*3.8,.8,this.A[1]+D[1]*k+n[1]*3.8],[p.x,.95,p.z],46,3.5);if(!this.sl&&s>this.len-2.6){this.sl=1;focusSlow(.4,.9)}}else{const f=this.v/6.9;focusOn([p.x-D[0]*(2.9-f*.5)+n[0]*.75,1.18-f*.25,p.z-D[1]*(2.9-f*.5)+n[1]*.75],[p.x+D[0]*3,.85,p.z+D[1]*3],62+f*16,7)}},
    foot(f){const b=$("msR").children[f];b.classList.add("hit");setTimeout(()=>b.classList.remove("hit"),90);if(!this.go){if(this.t>.4){this.fs=1;flash("Too soon! In Olympia they whip you for that.");this.v=0;this.t=-.6}return}const n=performance.now();if(f===this.last){this.v*=.62;Snd.thud();buzz(20)}else{const g=(n-this.lt)/1000;this.v=Math.min(6.9,this.v+(g<.09?.1:.62));Snd.step()}this.last=f;this.lt=n},
    tick(dt){const D=this.d;if(!this.go){MS.top=.001;input.mz=0;const k=3-Math.floor(Math.max(0,this.t)/.8);msHud("<b>"+(k>0?["","Set…","Feet on the line","Ready"][k]:"Ápite!")+"</b>");if(k<=0){this.go=1;this.t=0;Snd.sting("objection");flash("Ápite!")}else{for(const a of this.R)msPlay(a,"idle")}return}
      this.v=Math.max(0,this.v-dt*(1.5+this.v*.16));MS.top=Math.max(.001,this.v);input.mz=this.v>.25?-1:0;input.mx=0;st.yaw=Math.atan2(-D[0],-D[1]);const s=(st.px-this.A[0])*D[0]+(st.pz-this.A[1])*D[1],off=(st.px-this.A[0])*this.n[0]+(st.pz-this.A[1])*this.n[1];st.px+=this.n[0]*(this.o0-off)*Math.min(1,dt*3);st.pz+=this.n[1]*(this.o0-off)*Math.min(1,dt*3);
      let pos=1;for(const a of this.R){if(this.t>a.w){const w=a.sp*(1+Math.sin(this.t*1.1+a.o0)*.06)*(a.s>this.len*.7&&a.s<s?1.05:1);a.v+=(w-a.v)*Math.min(1,dt*2.2);a.s+=a.v*dt}a.x=this.A[0]+D[0]*a.s+this.n[0]*a.o0;a.z=this.A[1]+D[1]*a.s+this.n[1]*a.o0;msPlay(a,a.v>1?"run":"idle");if(a.acts.run)a.acts.run.timeScale=Math.min(1.8,a.v/2.7);if(a.s>s)pos++;if(a.s>=this.len&&!a.f)a.f=this.t}
      const N=["","1st","2nd","3rd","4th"];msHud("<b>"+N[pos]+"</b> · "+Math.max(0,Math.round((this.len-s)/.8))+" m left",s/this.len);
      if(s>=this.len||this.t>40){const t=this.t,w=pos===1&&s>=this.len;if(w)st.crown=1;msEnd(this,w?{win:1,h:"First over the line",p:"Somebody has bent a twig of wild olive into a ring, and it goes on your head. It is worth nothing at all, and every man in the square would give his house for it.<br><br>“You see,” says Socrates later, “they would never do that for someone who was only <i>right</i>.”",best:t,lean:2,fame:12,again:1}:{h:N[pos]+" place",p:"“You run like someone thinking about something,” says the old man who came in just behind the winner. Keep the beat: left, right, left, right. "+(this.fs?"And wait for the call.":""),again:1})}}};
  // ---- 4. the night ----
  const night={id:"night",icon:"🌙",title:"Crito’s plan",kind:"Sneak",x:-13,z:7,brief:"An old man pulls you behind a statue. “I’m Crito, his oldest friend. The jailer can be bought. There is a boat. I only need this silver carried to the prison tonight, and I am watched.”<br><br>Stay out of the torchlight. Walk, don’t run: they have ears. Columns and walls hide you, and so does a <b>hood</b>. Throw a jar, and they will go and look where it broke.",go:"Wait for nightfall",
    tint:"#02040ce0",shots(){const S=this.S,E=this.E;return[[e=>[S[0]+2,7-e*2,S[1]-6],()=>[-20,0,30],2.4,"Four guards."],[e=>[E[0]+7-e*2,3,E[1]-8+e],()=>[E[0],1.2,E[1]],2.0,"The prison is over there."]]},view(){const g=this.G.slice().sort((a,b)=>msDist(a.x,a.z)-msDist(b.x,b.z))[0],d=msDist(g.x,g.z);focusLean(d<8?.68:.8,g.x,1,g.z,d<9?.22:0,this.al>.4?52:60)},
    start(){msNight(1);this.S=msFree(-12,8);this.E=msFree(-24,70,1);this.tries=0;this.al=0;this.aim=0;this.jr=[[-13,11],[-15,27],[-22,41],[-14,50],[-27,54]].map(p=>thingAdd(p[0],p[1],.62));st.px=this.S[0];st.pz=this.S[1];const P=[[[-28,20],[-6,20]],[[-8,32],[-30,36]],[[-32,48],[-8,46]],[[-16,56],[-34,60]],[[-20,26],[-20,44]]];this.G=P.map((p,i)=>{const a=p.map(q=>msFree(q[0],q[1])),g=msActor("cit_man",i%2?205:150,a[0][0],a[0][1],guardKit);g.P=a;g.k=1;g.wait=0;
        const N=16,V=[0,0,0],I=[],R=7,H=.52;for(let j=0;j<=N;j++){const q=-H+2*H*j/N;V.push(Math.sin(q)*R,0,Math.cos(q)*R);if(j<N)I.push(0,j+1,j+2)}const G=new THREE.BufferGeometry();G.setAttribute("position",new THREE.Float32BufferAttribute(V,3));G.setIndex(I);g.cone=msAdd(new THREE.Mesh(G,new THREE.MeshBasicMaterial({color:0xffb020,transparent:true,opacity:.10,depthWrite:false,side:THREE.DoubleSide,fog:false,toneMapped:false})));g.cone.renderOrder=3;g.cone.userData.keep=1;return g});
      const b=msAdd(new THREE.Mesh(new THREE.CylinderGeometry(.9,.9,9,24,1,true),new THREE.MeshBasicMaterial({color:0xffc040,transparent:true,opacity:.22,side:THREE.DoubleSide,depthWrite:false,blending:THREE.AdditiveBlending,fog:false})));b.position.set(this.E[0],4.5,this.E[1]);flash(st.cloak?"🌙 Night. Put your hood up.":"🌙 Night. A hooded cloak would help.")},
    tick(dt){if(!this.aim){this.aim=1;msFace(this.E[0],this.E[1])}const hood=!!(st.cloak&&st.hood),run=plMove>2.6;let see=0;for(const g of this.G){if(g.go){if(msGo(g,g.go[0],g.go[1],2.1,dt)<1.3||(g.gt-=dt)<0){g.go=null;g.wait=4.5}}else if(g.wait>0){g.wait-=dt;g.v*=1-Math.min(1,dt*6);msPlay(g,"idle");g.r+=Math.sin(this.t*1.6+g.P[0][0])*dt*.7}else if(msGo(g,g.P[g.k][0],g.P[g.k][1],1.15,dt)<.6){g.k=1-g.k;g.wait=msRnd(1,2.6)}
        const dx=st.px-g.x,dz=st.pz-g.z,d=Math.hypot(dx,dz),R=hood?4.4:7;g.cone.position.set(g.x,floorAt(g.x,g.z)+.07,g.z);g.cone.rotation.y=g.r;g.cone.scale.setScalar(R/7);let w=Math.atan2(dx,dz)-g.r;w=Math.atan2(Math.sin(w),Math.cos(w));let s=0;if(d<R&&Math.abs(w)<.55){s=1;for(let q=.6;q<d-.3;q+=.3)if(solAt(g.x+dx/d*q,g.z+dz/d*q,.05)){s=0;break}}if(s)see=Math.max(see,1.6-d/R);else if(run&&d<5.5){g.r+=w*Math.min(1,dt*2.5);see=Math.max(see,.25)}g.cone.material.color.setHex(s?0xff3a10:0xffb020)}
      if(window.__GP){const u=__GP.uniforms;this.G.forEach((g,i)=>u.gd.value[i].set(g.x,g.z,g.r,hood?4.4:7));u.gd.value[4].set(st.px,st.pz,0,2.6)}
      this.al=Math.max(0,Math.min(1,this.al+(see?see*dt*1.15:-dt*.4)));const d=msDist(this.E[0],this.E[1]);msEdge(this.E[0],this.E[1],"🌙");msHud("<b>"+(this.al>.6?"They have seen something!":this.al>.05?"Careful…":"To the prison")+"</b> · "+Math.round(d/.8)+" m",1-this.al);if(this.al>.5&&!this.hb){this.hb=1;buzz(60);Snd.thud()}if(this.al<.2)this.hb=0;
      if(this.al>=1){this.tries++;this.al=0;Snd.sting("objection");if(this.tries>=4){msEnd(this,{h:"Too many eyes",p:"The guard walks you back to the square himself. “Go home. I never saw you.” He weighs the bag in his hand, and gives it back. “And tell the old man’s friends to stop.”",again:1});return}st.px=this.S[0];st.pz=this.S[1];flash("“Halt!” You run, and circle back. ("+(4-this.tries)+" left)");return}
      if(d<1.8){{const so=NPC.socrates;if(so&&so.c){const o=so.g,b=[o.position.x,o.position.z,o.rotation.y];this.bk=()=>{o.position.set(b[0],floorAt(b[0],b[1]),b[1]);o.rotation.y=b[2]};o.position.set(this.E[0],floorAt(this.E[0],this.E[1]),this.E[1]);o.rotation.y=Math.atan2(st.px-this.E[0],st.pz-this.E[1]);MS.face=so}}const fin=(k,p)=>msEnd(this,{win:1,k,h:"The cell",p,lean:2,fame:0,coins:3});msTell("The cell","He is awake. He listens to all of it: the boat, the silver, the friends in Thessaly. Then he says no.<br><br>“All my life I have lived under these laws and told people to be just. If I run tonight because the laws hurt <i>me</i>, what was all that talk?”",[["“They are going to kill you for nothing!”","Beg him to run",()=>fin("run","“Crito said that too, and he cried. It is a good reason to be sad. It is not a good reason to do wrong.” He asks you to carry the silver back. It is heavier on the way home.")],["“Is a law still a law when it is used unjustly?”","Push the question",()=>fin("law","He sits up. “Now <i>that</i> is worth staying awake for.” You talk until the sky goes grey. You do not agree. When you leave he says: “Ask the ones out there. They are the ones who have to answer it.”")],["“Then I’ll stay a while.”","Say nothing more",()=>fin("stay","You sit down against the wall. After a while he begins to hum something. The guard brings two cups. Nobody was persuaded of anything, and it is one of the best nights you have had.")]])}},
    noise(x,z){let n=0;for(const g of this.G)if(Math.hypot(g.x-x,g.z-z)<17){g.go=[x,z];g.gt=9;g.wait=0;n++;msSay(g,"What was that?",2)}if(n)flash(n+(n===1?" guard goes":" guards go")+" to look")},
    off(){(this.jr||[]).forEach(o=>{scene.remove(o.g);const i=LF.things.indexOf(o);if(i>=0)LF.things.splice(i,1)});this.jr=null;if(this.bk){this.bk();this.bk=null}}};
  // ---- 5. the broken herm ----
  const herm={id:"herm",icon:"🔎",title:"Who broke the herm?",kind:"Find out",x:-8,z:-15,brief:"In the night somebody knocked the head off the Hermes that guards this corner. By breakfast everyone knew who: “The young ones. The ones who follow Socrates. They laugh at the gods.”<br><br>Nobody has actually <i>looked</i>. Find five traces around the statue, then say what happened.",go:"Look closer",
    tint:"#20140ac0",shots(){const o=this.o;return[[e=>[o[0]+4.6-e*1.7,1.9-e*.7,o[1]+4.0-e*1.2],()=>[o[0]+.6,.55,o[1]+.3],2.4,"Who broke the herm?",44]]},view(){const o=this.o;if(this.nb)focusLean(.56,this.nb[1],.3,this.nb[2],.75,46);else focusLean(.78,o[0],.7,o[1],.2,56)},
    start(){const o=this.o=msFree(this.x+2.5,this.z+1,1.2),mb=M.marble;this.got={};this.pick={};this.aim=0;const pl=msAdd(new THREE.Mesh(rbox(.5,1.5,.44,.04),mb));pl.position.set(o[0],.75,o[1]);pl.castShadow=true;const base=msAdd(new THREE.Mesh(rbox(.95,.22,.85,.04),mb));base.position.set(o[0],.11,o[1]);const hd=msAdd(new THREE.Mesh(new THREE.SphereGeometry(.24,18,14),mb));hd.scale.set(.9,1.1,1);hd.position.set(o[0]+1.0,.2,o[1]+.6);hd.rotation.z=1.2;const br=msAdd(new THREE.Mesh(new THREE.ConeGeometry(.17,.3,12),mb));br.position.set(o[0]+1.25,.16,o[1]+.62);br.rotation.z=-1.9;
      const dk=new THREE.MeshStandardMaterial({color:0x5a4632,roughness:1});for(const s of[-.42,.42])for(let i=0;i<9;i++){const p=msAdd(new THREE.Mesh(new THREE.PlaneGeometry(.17,.95),dk)),a=i*.17;p.rotation.set(-Math.PI/2,0,-a);p.position.set(o[0]+.9+s+i*i*.06,.035,o[1]-1+i*.85-3)}
      for(let i=0;i<34;i++){const g=msAdd(new THREE.Mesh(new THREE.SphereGeometry(.028,6,4),new THREE.MeshStandardMaterial({color:0xe0b34a})));g.position.set(o[0]-1.6+msRnd(-.6,.6),.03,o[1]+2.6+msRnd(-.5,.5))}const cup=msAdd(new THREE.Mesh(new THREE.CylinderGeometry(.16,.08,.1,14,1,true),M.clay));cup.position.set(o[0]-3.6,.06,o[1]-1.4);cup.rotation.x=1.2;
      this.w=msActor("cit_woman",60,...msFree(o[0]+4.6,o[1]+3.4));this.C=[["ruts",o[0]+1.2,o[1]-2.4,"Wheel tracks, fresh, cut deep at the corner. They swing too wide, and end at the base of the statue."],["scar",o[0]-.1,o[1]+.9,"The mark on the pillar is low, at the height of your hip, and there is black grease in it. Nobody swings a hammer at a hip. The head broke when it <i>fell</i>."],["grain",o[0]-1.6,o[1]+2.6,"Barley, spilled in a long line, leading away towards the mills. The birds have not found it yet: it is from this morning."],["cup",o[0]-3.6,o[1]-1.4,"Half a wine cup! …with a spider living in it, and last year’s leaf. It has lain here for months."],["wit",0,0,"“I sleep up there. I heard no singing and no boys. I heard a donkey scream, before first light, and then a man saying ‘oh no, oh no, oh no’.”"]];
      const c=document.createElement("canvas");c.width=c.height=64;const g=c.getContext("2d"),q=g.createRadialGradient(32,32,2,32,32,30);q.addColorStop(0,"#fff");q.addColorStop(.3,"#ffe9a0cc");q.addColorStop(1,"#ffd04000");g.fillStyle=q;g.fillRect(0,0,64,64);const t=new THREE.CanvasTexture(c);this.K=this.C.map(k=>{const s=msAdd(new THREE.Sprite(new THREE.SpriteMaterial({map:t,transparent:true,depthWrite:false,fog:false})));s.position.set(k[1],.5,k[2]);return s})},
    tick(dt){if(!this.aim){this.aim=1;msFace(this.o[0],this.o[1])}const n=Object.keys(this.got).length;this.C[4][1]=this.w.x;this.C[4][2]=this.w.z;this.w.r=Math.atan2(st.px-this.w.x,st.pz-this.w.z);let b=null,bd=1.7;this.C.forEach((k,i)=>{const s=this.K[i],d=msDist(k[1],k[2]);s.visible=!this.got[k[0]];const z=.55+Math.sin(T*4+i)*.15;s.scale.set(z,z,1);s.position.set(k[1],i===4?1.9:.45,k[2]);if(!this.got[k[0]]&&d<bd){bd=d;b=k}});
      this.nb=b;msHud("<b>Traces "+n+" of 5</b>"+(n<5?" · look for the glints":""));if(b)msAct(b[0]==="wit"?"💬 Ask her":"🔎 Look",()=>{this.got[b[0]]=1;Snd.chime(0);if(b[0]==="wit"){msPlay(this.w,"talk");MS.face=this.w}else MS.face=[[b[1]+.55,floorAt(b[1],b[2])+1.0,b[2]+.95],[b[1],.1,b[2]]];msTell(b[0]==="wit"?"The woman upstairs":"A trace",b[3],[["Hm.","",Object.keys(this.got).length>=5?()=>setTimeout(()=>this.solve(),50):null,1]])});else if(n>=3)msAct("⚖ Say what happened",()=>this.solve());else msAct(null)},
    solve(msg){const W=[["who","The herm was broken by",["drunken young men","a stonemason","a carter with a load of barley"],2],["how","with",["a hammer","the hub of his wheel","their bare hands"],1],["why","because",["they laugh at the gods","somebody paid for it","he took the corner too fast in the dark"],2]],P=this.pick;if(mode==="walk")mode="mission";document.body.classList.add("msdlg");const v=$("msV"),dr=()=>{v.innerHTML='<div class="p"><h2>What happened here?</h2><div class="s">'+W.map(w=>w[1]+" <u>"+(P[w[0]]!=null?w[2][P[w[0]]]:"…")+"</u>").join(" ")+".</div>"+(msg?'<p style="color:#a8431f;margin-top:10px"><b>'+msg+"</b></p>":"")+W.map((w,i)=>'<div class="w">'+w[2].map((t,j)=>`<button data-w="${w[0]}" data-j="${j}" class="${P[w[0]]===j?"on":""}">${t}</button>`).join("")+"</div>").join("")+'<button class="m" data-ok="1">That is what happened</button><button data-no="1">Look around some more</button></div>'};dr();v.classList.add("on");MS.vt=performance.now();v.onclick=e=>{const b=e.target.closest("button");if(!b||!v.contains(b)||performance.now()-MS.vt<300)return;if(b.dataset.w){P[b.dataset.w]=+b.dataset.j;Snd.click();dr()}else if(b.dataset.no){v.onclick=null;msShut()}else if(b.dataset.ok){if(W.some(w=>P[w[0]]==null))return;const k=W.filter(w=>P[w[0]]===w[3]).length;v.onclick=null;msShut();if(k===3)msEnd(this,{win:1,h:"An accident",p:"You find him at the mills, grey in the face. “I meant to say. And then everyone was already so <i>sure</i>.” He will pay for a new head.<br><br>The square is very quiet when you tell them. They had been ready to bring charges. An old juror clears his throat: “What else are we sure of?”",lean:4,fame:8});else{Snd.thud();msg=k?k+" of the three "+(k===1?"is":"are")+" right.":"None of it fits the traces.";setTimeout(()=>this.solve(msg),350)}}}}};
  return[thief,fire,race,night,herm]}};
// ======================= TWO MISSIONS FOR EVERY OTHER AGE =======================
Object.assign(MISSIONS,{
liang(){setTimeout(()=>loadGLB("m/ox.glb"),6000);
  const well=()=>{const g=new THREE.Group(),s=new THREE.MeshStandardMaterial({color:0xb9ab92,roughness:.95}),w=new THREE.MeshStandardMaterial({color:0x6a4a2c,roughness:1});for(let i=0;i<12;i++){const a=i/12*6.283,b=new THREE.Mesh(rbox(.42,.34,.3,.05),s);b.position.set(Math.cos(a)*.75,.17,Math.sin(a)*.75);b.rotation.y=-a+1.57;b.castShadow=true;g.add(b)}const d=new THREE.Mesh(new THREE.CircleGeometry(.66,24),new THREE.MeshBasicMaterial({color:0x0c0a08}));d.rotation.x=-1.57;d.position.y=.05;g.add(d);for(const q of[-1,1]){const p=new THREE.Mesh(new THREE.CylinderGeometry(.05,.06,1.9,8),w);p.position.set(q*.95,.95,0);p.castShadow=true;g.add(p)}const r=new THREE.Mesh(new THREE.CylinderGeometry(.07,.07,2.1,10),w);r.rotation.z=1.57;r.position.y=1.8;g.add(r);return g};
  const child={id:"child",icon:"🧒",title:"The child at the well",kind:"Run",x:-7,z:1,brief:"“Suppose,” says Master Meng, “that you suddenly see a small child about to fall into a well.” He points.<br><br>And there, on the other side of the square, there <i>is</i> a small child. Laughing, chasing a dragonfly, looking up. The well has no lid.",go:"Suppose…",tint:"#2a3a4cb0",
    shots(){const c=this.c,W=this.W;return[[e=>[W[0]+2.4-e,2.4-e*.6,W[1]+2.6],()=>[W[0],.2,W[1]],1.8,"A well without a lid."],[e=>[c.x+1.6,.9,c.z+2.2-e*.4],()=>[c.x,.5,c.z],1.6,"A child, looking up."]]},view(){const c=this.c;focusLean(.8,c.x,.6,c.z,.25,64)},
    start(){this.round=1;this.set()},set(){msClear();this.over=0;this.aim=0;const W=this.W=msFree(this.x+(this.round>1?-9:7),this.z-(this.round>1?4:12),1.4),g=msAdd(well());g.position.set(W[0],0,W[1]);const a=msRnd(0,6.3);let c=null;for(let k=0;k<16&&!c;k++){const q=[W[0]+Math.cos(a+k*.39)*12,W[1]+Math.sin(a+k*.39)*12];if(!blocked(q[0],q[1])&&!solAt(q[0],q[1],.5))c=q}c=c||msFree(W[0]+10,W[1]);this.c=msActor("pl_girl",[5,1,3,4,6],c[0],c[1],b=>b.o.scale.setScalar(.6));this.c.v=.6;const far=this.round>1?15:12.5;let p=null;for(let k=0;k<24&&!p;k++){const q=[W[0]-(c[0]-W[0])/12*far*Math.cos(k*.26)+(c[1]-W[1])/12*far*Math.sin(k*.26),W[1]-(c[1]-W[1])/12*far*Math.cos(k*.26)-(c[0]-W[0])/12*far*Math.sin(k*.26)];if(!blocked(q[0],q[1])&&!solAt(q[0],q[1],.5))p=q}p=p||msFree(W[0]-10,W[1]);st.px=p[0];st.pz=p[1];this.t=0;
      if(this.round>1){const m=msFree((p[0]*2+W[0])/3+2.6,(p[1]*2+W[1])/3+2.6,.4);this.purse=m;this.pg=MKT.glint(m[0],m[1],.35,0xffd040);const b=msAdd(new THREE.Mesh(new THREE.SphereGeometry(.13,14,10),new THREE.MeshStandardMaterial({color:0x7a4426,roughness:.9})));b.position.set(m[0],.12,m[1]);b.scale.y=.85;this.pb=b}else this.purse=null},
    tick(dt){const c=this.c,W=this.W;if(!this.aim){this.aim=1;msFace(c.x,c.z)}if(this.over)return;const d=Math.hypot(c.x-W[0],c.z-W[1]),me=msDist(c.x,c.z);msGo(c,W[0]+Math.sin(this.t*2.3)*Math.min(2.2,d*.35),W[1]+Math.cos(this.t*2.3)*Math.min(2.2,d*.35),this.round>1?1.5:1.35,dt);msEdge(c.x,c.z,"🧒");msHud("<b>The child!</b>",Math.max(0,(d-.9)/11));if(d<4&&!this.s4){this.s4=1;focusSlow(.55,.8);Snd.thud();buzz(60)}
      if(this.purse&&msDist(this.purse[0],this.purse[1])<1.2){this.purse=null;this.pg.visible=this.pb.visible=false;this.took=1;st.coins=(st.coins||0)+5;flash("+5 "+ERA.life.coin+". You stopped.");Snd.chime(0)}
      if(me<1.15){this.over=1;this.s4=0;c.v=0;msAct(null);$("msE").style.display="none";focusSlow(.3,.6);LF.next="cradle";LF.t=0;LF.h={k:6,c,t:0,y0:floorAt(c.x,c.z),x0:c.x,z0:c.z};lfBegin(LF.h);handLabel();Snd.chime(2);msSay(c,"Dragonfly!",2.5);setTimeout(()=>{if(MS.cur===this)this.ask()},2100)}
      else if(d<1){this.over=1;this.s4=0;focusSlow(.12,1);Snd.sting("objection");setTimeout(()=>{if(MS.cur!==this)return;msTell("“Now stop,” says Master Meng","The square is empty. There was no child. There was only the word ‘suppose’.<br><br>“But your heart jumped,” he says. “I saw it. Before you had counted the steps, before you had thought about who would thank you. That was real.”",[["Suppose it again","",()=>{this.set();focusTint("#2a3a4cb0")},1],["Enough","",()=>MKT.fail(this,"Too late","It was only a thought. Your hands are shaking all the same.")]])},700)}},
    ask(){const go=k=>{this.why=this.why||k;if(this.round===1){this.round=2;msTell("“Good,” he says. “Again.”","“Suppose now that nobody is watching. Suppose it is the child of a man who has cheated you. And suppose,” and he drops something in the grass, “that there is money lying on the way.”",[["Suppose…","",()=>{if(LF.h){LF.h.an=0;LF.h=null;handLabel()}this.set()},1]])}else{const t=this.took;if(LF.h){LF.h.an=0;LF.h=null;handLabel()}MKT.end(this,this.why,"The first sprout",(t?"“You picked up the purse,” he says, “and you still ran. Did you notice how much faster you ran afterwards?”<br><br>":"“You ran straight past it. Did you even see it?”<br><br>")+({pure:"“You say there was no reason. That is the best answer I know. Whoever has no such heart is not human. It is a small thing, a sprout. Kings have it too. They only forget to water it.”",praise:"“For the thanks? But you did not look round to see who was there. You only thought of that now. Never mind: the sprout grows even in people who are ashamed of it.”",cry:"“Because you cannot bear the sound? Then you would have covered your ears. You used your legs.”",duty:"“Because one must? Perhaps. But the rule was still putting on its shoes when you were already half way.”"})[this.why],{fame:4,coins:0})}};
      msTell("“Tell me why you ran.”","The child is heavy and warm and wants to go back to the dragonfly.",[["I don’t know. I just ran.","",()=>go("pure")],["Its parents would thank me.","",()=>go("praise")],["I couldn’t bear to hear it scream.","",()=>go("cry")],["Because it is one’s duty.","",()=>go("duty")]])}};
  const ox={id:"ox",icon:"🐂",title:"The king’s ox",kind:"Herd",x:9,z:2,brief:"An ox is being led past the hall to be killed: its blood is to consecrate the new bell. King Hui’s neighbour, the king of Qi, once saw such an ox tremble and said: “Let it go. I cannot bear its frightened look.”<br><br>Nobody has said it today. The rope has slipped out of the boy’s hand. The meadow by the water is that way.<br><br>Walk <b>behind</b> it to move it. If you run, it bolts.",go:"Gently, now",tint:"#3a2a10b0",
    shots(){const a=this.a;return[[e=>[a.x+2.6-e*.6,1.1,a.z+2.8],()=>[a.x,.8,a.z],2.4,"It is trembling."]]},view(){const a=this.a,d=msDist(a.x,a.z);focusLean(.86,a.x,.9,a.z,d<8?.3:.1,66)},
    start(){this.aim=0;this.t0=150;this.near=0;const s=msFree(this.x+2,this.z-3,1.3);this.a=MKT.beast("ox",1.35,s[0],s[1]);let E=null;for(const q of[[-30,30],[30,30],[-30,14],[30,14],[-24,-22],[24,-22]]){const f=msFree(q[0],q[1],1.6);if(!E||Math.abs(Math.hypot(f[0]-s[0],f[1]-s[1])-30)<Math.abs(Math.hypot(E[0]-s[0],E[1]-s[1])-30))E=f}this.E=E;this.ring=MKT.ring(E[0],E[1],3,0x7fd060);const p=msFree(s[0]+2.4,s[1]+3.2);st.px=p[0];st.pz=p[1];this.S=[msActor("cit_liang_m",150,...msFree(s[0]-5,s[1]-3)),msActor("cit_liang_m",20,...msFree(s[0]+6,s[1]-4))];setTimeout(()=>{if(MS.cur===this)msSay(this.S[0],"The bell needs blood! Bring it back!",3.5)},2600)},
    tick(dt){const a=this.a,E=this.E;if(!this.aim){this.aim=1;msFace(a.x,a.z)}MKT.herd(a,dt,{say:"Too fast: it bolts!"});MKT.beastTick(a,dt);const e=Math.hypot(a.x-E[0],a.z-E[1]);if(!this.e0)this.e0=e;
      this.S.forEach((s,i)=>{const d=Math.hypot(s.x-a.x,s.z-a.z);if(d>2.6)msGo(s,a.x+(i?2:-2),a.z+1,.85,dt);else{s.v=0;msPlay(s,"angry");s.r=Math.atan2(a.x-s.x,a.z-s.z);if(a.bolt<=0&&d<2.2&&!s.cd){s.cd=6;a.bolt=.9;a.ba=Math.atan2(a.x-s.x,a.z-s.z)}}s.cd=Math.max(0,(s.cd||0)-dt)});
      msBeam(E[0],E[1]);msDist(a.x,a.z)>9?msEdge(a.x,a.z,"🐂"):msEdge(E[0],E[1],"🌿");msHud("<b>To the meadow</b> · "+Math.round(e/.8)+" m · "+Math.ceil(this.t0-this.t)+" s",1-e/this.e0);
      if(e<2.6){a.eat=1;MS.face=[[a.x+2.6,1.4,a.z+3],[a.x,.8,a.z]];const fin=(k,p)=>MKT.end(this,k,"It puts its head down and eats",p,{fame:6,coins:2});msTell("“And the bell?”","Minister Bai has followed you, out of breath. “The bell must have its sacrifice. The king says: take a sheep instead.”",[["“Is the sheep not innocent too?”","",()=>fin("sheep","He opens his mouth, and closes it. “The king has seen the ox,” he says at last. “He has not seen the sheep.” Mengzi, when you tell him, claps his hands: “That is it! That is exactly how kindness begins. And exactly where it stops.”")],["“Good. At least the ox was spared.”","",()=>fin("ox","“People say the king grudged an ox and paid with a sheep,” says Mengzi afterwards. “I say he has a heart. Now he should carry it on to what he does not see: the sheep, and then the hungry in the next district.”")],["“A bell can be rung without blood.”","",()=>fin("bell","They try it. It rings. It sounds like a bell. Bai listens for a long time, and then asks what other things in the kingdom are done only because they have always been done.")]])}
      else if(this.t>this.t0)MKT.fail(this,"They have caught it","Two men and a rope. It does not struggle; that is the worst part. Tomorrow there will be another ox, and another bell.")}};
  return[child,ox]},
rome(){
  const sick={id:"sick",icon:"🩺",title:"Who first?",kind:"Rescue",x:-38,z:-2,brief:"Three men are lying in the snow between the barracks, and there are no bearers left. Galen shouts from the door of the hospital: “One at a time! And <b>think</b> before you lift!”<br><br>The one who screams is not always the one who is dying.",go:"Which one?",tint:"#14202cc0",
    shots(){return this.P.map((p,i)=>[e=>[p.a.x+1.4-e*.3,1.5,p.a.z+1.7],()=>[p.a.x,.2,p.a.z],1.5,["“My ankle! AAAH, my ankle!”","“So cold…”","He says nothing at all."][i]])},view(){const p=this.P.filter(p=>!p.done).sort((a,b)=>msDist(a.a.x,a.a.z)-msDist(b.a.x,b.a.z))[0];if(LF.h)focusLean(.85,this.E[0],1,this.E[1],0,64);else if(p&&msDist(p.a.x,p.a.z)<6)focusLean(.8,p.a.x,.3,p.a.z,.3,60)},
    start(){this.aim=0;this.E=msFree(-50,2.5,.9);const D=[["ankle",[-31,-6],220,"The loudest one",999],["fever",[-34,6],20,"Burning, and shivering",95],["quiet",[-28,1],-40,"Very pale. The snow under him is dark.",48]];this.P=D.map(d=>{const q=msFree(d[1][0],d[1][1]),a=msActor("cit_rome_m",d[2],q[0],q[1]);a.air=[q[0],floorAt(q[0],q[1])+.14,q[1],msRnd(0,6),-1.5];a.lying=1;return{k:d[0],a,t:d[4],T:d[4],n:d[3]}});this.ord=[];const p=msFree(-30,-.5);st.px=p[0];st.pz=p[1]},
    tick(dt){if(!this.aim){this.aim=1;msFace(this.P[1].a.x,this.P[1].a.z)}let cur=null;for(const p of this.P){const a=p.a;if(p.done){if(!LF.h&&!a.air){a.lying=0;msPlay(a,"idle")}continue}if(LF.h&&LF.h.c===a)cur=p;else if(a.lying)a.air[1]=floorAt(a.x,a.z)+.14;p.t-=dt;if(p.k==="ankle"&&(p.s=(p.s||3)-dt)<0){p.s=5;msSay(a,["AAAH!","Over here! ME!","Don’t you know who my father is?","I can hear my own bones!"][Math.random()*4|0],2.6)}if(p.k==="fever"&&(p.s=(p.s||5)-dt)<0){p.s=9;msSay(a,"Mother?",2)}if(p.t<0&&!p.late){p.late=1;Snd.thud();flash(p.k==="quiet"?"He has stopped shivering.":"The fever has taken his mind.")}}
      const E=this.E,left=this.P.filter(p=>!p.done);msBeam(E[0],E[1]);if(cur){msEdge(E[0],E[1],"🏥");if(msDist(E[0],E[1])<2.7)msAct("⬇️ Put him down",()=>{cur.done=1;this.ord.push(cur.k);liftThrow(0);Snd.chime(1);setTimeout(()=>{const a=cur.a;if(MS.cur===this){a.air=null;a.x=E[0]+(this.ord.length-2)*.9;a.z=E[1]-.8}},900)});else msAct(null)}else{const n=left.slice().sort((a,b)=>msDist(a.a.x,a.a.z)-msDist(b.a.x,b.a.z))[0];if(n){msDist(n.a.x,n.a.z)<1.9?msAct("🙌 "+n.n,()=>{const a=n.a;a.air=null;LF.next="cradle";LF.t=0;LF.h={k:6,c:a,t:0,y0:floorAt(a.x,a.z),x0:a.x,z0:a.z};lfBegin(LF.h);handLabel()}):msAct(null);msEdge(n.a.x,n.a.z,"🩺")}}
      const w=left.filter(p=>p.T<500).sort((a,b)=>a.t/a.T-b.t/b.T)[0];msHud("<b>Carried in: "+this.ord.length+" of 3</b>",w?Math.max(0,w.t/w.T):1);
      if(!left.length&&!LF.h&&!this.fin){this.fin=1;setTimeout(()=>{if(MS.cur!==this)return;const q=this.P.find(p=>p.k==="quiet"),f=this.P.find(p=>p.k==="fever"),first=this.ord[0];const t=(q.late?"The quiet one lives, but he will not hold a sword again. ":"The quiet one had been bleeding under his cloak. Another quarter of an hour, says Galen. ")+(f.late?"The one with the fever does not know his own name yet. ":"The one with the fever is asleep. ")+"The ankle is sprained.";const fin=(k,p)=>MKT.end(this,k,first==="quiet"?"You looked before you listened":"All three are inside",t+"<br><br>"+p,{lean:q.late?1:3,fame:6,coins:2});msTell("Galen washes his hands","“Tell me how you chose.”",[["“I looked for the one who made no sound.”","",()=>fin("look","“Good. Pain shouts. Death is polite.” He writes it down. He writes everything down.")],["“I took the nearest.”","",()=>fin("near","“An honest answer. It is what most people do, and they call it fate afterwards.”")],["“I couldn’t stand the screaming.”","",()=>fin("loud","“So he chose, and not you.” He says it quite kindly. “It happens to emperors too.”")]])},1000)}},off(){this.fin=0}};
  const letter={id:"letter",icon:"📜",title:"A page to himself",kind:"Sneak",x:4,z:9,brief:"A sheet of papyrus is lying in the slush. Greek, in a tired hand, addressed to nobody: a man telling himself how to get up in the morning. You know the hand. If the wrong person finds it, the whole camp will know that the emperor is afraid too.<br><br>Put it back in his tent tonight, without being seen. Walk; do not run.",go:"Wait for nightfall",tint:"#02040ce0",
    shots(){const E=this.E;return[[e=>[E[0]+7-e*2,4,E[1]-9],()=>[E[0],1,E[1]],2.4,"The emperor’s quarters."]]},view(){const g=this.G.slice().sort((a,b)=>msDist(a.x,a.z)-msDist(b.x,b.z))[0],d=msDist(g.x,g.z);focusLean(d<8?.7:.82,g.x,1,g.z,d<9?.2:0,this.al>.4?54:61)},
    start(){msNight(1);this.al=0;this.tries=0;this.aim=0;this.S=MKT.open(2,12,3);this.E=msFree(13,45,.9);st.px=this.S[0];st.pz=this.S[1];this.G=MKT.watch([[[-8,17],[16,17]],[[20,25],[-4,27]],[[-2,35],[20,35]],[[6,41],[20,42]]],{model:"cit_rome_m",hue:i=>i*40,R:6.2});MKT.ring(this.E[0],this.E[1],1.4,0xffd060)},
    tick(dt){if(!this.aim){this.aim=1;msFace(this.E[0],this.E[1])}const al=MKT.sneak(this,this.G,dt),d=msDist(this.E[0],this.E[1]);msEdge(this.E[0],this.E[1],"📜");msHud("<b>"+(al>.6?"“Who goes there?”":al>.05?"Careful…":"To his tent")+"</b> · "+Math.round(d/.8)+" m",1-al);
      if(al>=1){this.tries++;this.al=0;Snd.sting("objection");if(this.tries>=4){MKT.fail(this,"“Password?”","You have none. They search you, find the page, and the centurion reads it. All of it. Then he folds it very small. “I never saw this,” he says. “I get up in the morning the same way.”");return}st.px=this.S[0];st.pz=this.S[1];flash("“Halt!” You slip away. ("+(4-this.tries)+" left)");return}
      if(d<1.7){const fin=(k,p)=>MKT.end(this,k,"The lamp is still burning",p,{lean:3,fame:0,coins:3});msTell("Inside","He is asleep at the table with his cheek on the wax tablets. Next to him is a whole pile of such pages. You have the one from the snow in your hand.",[["Read it first","",()=>fin("read","“At dawn, when you do not want to rise, have this ready: I am getting up to do the work of a human being.” You put it down. You think of it the next morning, and the one after that.")],["Put it back unread","",()=>fin("unread","You lay it on top, face down. In the morning he sees that it is damp, and dry again, and that nobody has said anything. He looks out over the camp for a long time.")],["Add a line","",()=>fin("line","You write under it: <i>So are the rest of us.</i> Nobody ever mentions it. But later, among the pages that were kept, scholars will wonder about one line in a different hand.")]])}},noise(x,z){MKT.noise(this.G,x,z)}};
  return[sick,letter]},
cordoba(){
  const books={id:"books",icon:"📚",title:"Out of the fire",kind:"Rescue",x:-3,z:-6,brief:"They have carried the philosophers’ books into the square, and somebody has brought a torch. The pile is smoking at one end.<br><br>Pick up as many as you dare, and take them to the bookbinder’s door. The higher the pile, the slower you must walk: <b>run, and it falls</b>.",go:"As many as I can carry",tint:"#5a1a04c0",
    shots(){const F=this.F;return[[e=>[F[0]+4-e,2.2,F[1]+4.4],()=>[F[0],.6,F[1]],2.2,"Aristotle burns like anything else."]]},view(){focusLean(.88,(this.p.n?this.E:this.F)[0],1,(this.p.n?this.E:this.F)[1],.1,66)},
    start(){this.aim=0;this.saved=0;this.t0=95;this.dr=[];const F=this.F=msFree(this.x+2,this.z-4,1.6);let E=null;for(const q of[[-19,8],[18,12],[-18,-14],[20,4],[0,22]]){const f=msFree(q[0],q[1],.8);if(!E||Math.abs(Math.hypot(f[0]-F[0],f[1]-F[1])-17)<Math.abs(Math.hypot(E[0]-F[0],E[1]-F[1])-17))E=f}this.E=E;this.fl=flame(F[0],.1,F[1]);this.fl.I=.35;this.p=MKT.pile(MKT.book,.085);this.B=[];for(let i=0;i<14;i++){const a=i*2.4,r=.6+(i%5)*.32,b=msAdd(MKT.book(i));b.position.set(F[0]+Math.cos(a)*r,floorAt(F[0],F[1])+.06+(i%3)*.07,F[1]+Math.sin(a)*r);b.rotation.y=a*1.7;b.traverse(m=>{if(m.isMesh)m.renderOrder=1});this.B.push({b,t:26+i*5.2})}MKT.ring(E[0],E[1],1.5,0x7fd060);const s=msFree(F[0]+4.5,F[1]+4.5);st.px=s[0];st.pz=s[1];this.C=[0,1,2].map(i=>msActor("cit_cordoba_m",i*70,...msFree(F[0]+Math.cos(i*2.1)*4.4,F[1]+Math.sin(i*2.1)*4.4)))},
    tick(dt){if(!this.aim){this.aim=1;msFace(this.F[0],this.F[1])}const F=this.F,E=this.E;this.fl.I=Math.min(1,.3+this.t/this.t0*.8);burn(this.fl,dt);this.C.forEach((c,i)=>{c.r=Math.atan2(F[0]-c.x,F[1]-c.z);if((c.s=(c.s||i*3+2)-dt)<0){c.s=9;msPlay(c,"angry");msSay(c,["Into the fire with it!","He says the world is eternal!","I can’t read, but I know what it says.","My son copied that one…"][Math.random()*4|0],2.6)}});
      for(const q of this.B)if(!q.g){q.t-=dt;if(q.t<0){q.g=1;q.b.traverse(m=>{if(m.isMesh){m.material=m.material.clone();m.material.color.setHex(0x1c1512)}});this.lost=(this.lost||0)+1}}for(const o of this.dr)MKT.fall(this,o,dt);const v=this.p.tick(dt);if(v>1&&this.p.n){const L=this.p.drop(Math.min(3,Math.ceil(this.p.n/2)));this.dr.push(...L);flash("The pile slips!")}
      const near=this.B.filter(q=>!q.g&&msDist(q.b.position.x,q.b.position.z)<2.2).sort((a,b)=>a.t-b.t)[0],d2=this.dr.find(o=>o.userData.f&&o.userData.f.done&&msDist(o.position.x,o.position.z)<1.5),at=msDist(E[0],E[1])<1.9;
      if(at&&this.p.n){this.saved+=this.p.n;while(this.p.n)this.p.take();Snd.chime(1);flash("📚 "+this.saved+" saved")}else if(d2)msAct("📖 Pick it up again",()=>{scene.remove(d2);this.dr.splice(this.dr.indexOf(d2),1);this.p.add()});else if(near&&this.p.n<9)msAct("📖 Take one more ("+this.p.n+")",()=>{near.g=1;scene.remove(near.b);this.p.add();plAct("reach",Math.atan2(F[0]-st.px,F[1]-st.pz))});else msAct(null);
      this.p.n?msEdge(E[0],E[1],"🚪"):msEdge(F[0],F[1],"🔥");msHud("<b>Saved "+this.saved+"</b> · in your arms "+this.p.n+" · "+Math.ceil(this.t0-this.t)+" s",this.p.n?Math.max(0,1-this.p.v):1-this.t/this.t0);
      if(this.t>this.t0||!this.B.some(q=>!q.g)&&!this.p.n&&!this.dr.length){const n=this.saved;if(n<3){MKT.fail(this,"Ash","It smells of glue and leather. A man beside you says: “They will write new ones.” The bookbinder, behind him, says nothing: he knows how long one takes.");return}const fin=(k,p)=>MKT.end(this,k,n+" books",p,{lean:n>8?4:n>5?3:2,fame:6,coins:2,best:null});msTell("Behind the bookbinder’s door","There are "+n+" of them. “I can hide all but one,” he whispers. “If they search, they must find <i>something</i>. Which one do we leave on the table?”",[["The book on medicine","",()=>fin("med","“They will not dare to burn that,” he says. He is right. They need it. It is copied in Latin before the year is over.")],["The one that attacks philosophy","",()=>fin("inco","al-Ghazali’s own book against the philosophers. He begins to laugh so hard that he has to sit down on Aristotle.")],["Mine. The one I was going to read tonight.","",()=>fin("mine","He looks at you. “Then you had better remember it.” You spend the night learning it by heart, and find that you have argued with every page.")]])}},off(){MKT.unpose();this.lost=0}};
  const copy={id:"copy",icon:"🖋",title:"The false copy",kind:"Find out",x:-13,z:0,brief:"A sentence by Ibn Rushd is going round the city, and people want him banished for it. He swears that he never wrote it.<br><br>Three scribes made copies of the same page. One of them has changed something. Read all three, and look at what is lying about.",go:"Let me see them",tint:"#2a2014b0",
    start(){this.aim=0;const o=msFree(this.x,this.z,1),A=(i,h)=>msActor(i===1?"cit_cordoba_w":"cit_cordoba_m",h,...msFree(o[0]+[-5,1,6][i],o[1]+[3,-5,3][i])),a=A(0,40),b=A(1,200),c=A(2,-70),ink=msAdd(MKT.box(.2,.14,.2,0x1a1620)),kn=msAdd(MKT.box(.05,.02,.32,0xc8ccd0,.3)),p1=msFree(c.x+1.6,c.z+1.2,.3),p2=msFree(b.x-1.7,b.z+1,.3);ink.position.set(p2[0],.08,p2[1]);kn.position.set(p1[0],.03,p1[1]);
      MKT.traces(this,[{who:a,h:"Yahya’s copy",t:"“Truth does not oppose truth. It agrees with it, and bears witness to it. Where the text and a proof seem to differ, <i>the text is to be interpreted</i>.”<br><br>Even, slow letters. Two small corrections in the margin, both of spelling."},{who:b,h:"Lubna’s copy",t:"“Truth does not oppose truth. It agrees with it, and bears witness to it. Where the text and a proof seem to differ, <i>the text is to be interpreted</i>.”<br><br>Fast and clean. Her fingers are black to the second joint: she has copied since before sunrise."},{who:c,h:"Ishaq’s copy",t:"“Truth does not oppose truth. It agrees with it, and bears witness to it. Where the text and a proof seem to differ, <i>the text is to be put aside</i>.”<br><br>Beautiful work. “It is the best copy,” he says before you have asked."},{x:p1[0],z:p1[1],y:.3,h:"A scraping knife",t:"The kind used to scrape a word off parchment so that another can be written over it. There is fresh dust on the blade. It is lying under Ishaq’s table."},{x:p2[0],z:p2[1],y:.3,h:"An inkpot",t:"Oak gall and soot, the same as everybody’s. It has frozen, thawed and been refilled so often that it has no secrets left."}],
      [["The false copy is",["Yahya’s","Lubna’s","Ishaq’s"],2],["The word ‘interpreted’ was",["misspelled","scraped off and replaced by ‘put aside’","never there"],1],["That turns a call to read more carefully into",["an attack on scripture","a joke","a love poem"],0]],4,()=>{const fin=(k,p)=>MKT.end(this,k,"One word",p,{lean:4,fame:5,coins:2});msTell("“I was paid,” says Ishaq","“Ten dirhams. By a man who had never read it either.” He is not proud, and he has four children. What do you do with him?",[["Bring him before the judge","",()=>fin("judge","The judge has the word restored, and Ishaq’s name read aloud in the mosque. The rumour goes on for weeks all the same. A lie has fast horses.")],["Let him make a new copy: a hundred of them","",()=>fin("hundred","It takes him until spring. By the seventieth he knows it by heart, and by the ninetieth he has begun to agree with it.")],["Ask who paid","",()=>fin("paid","He tells you a name. It is a much greater name than you had hoped. Ibn Rushd only sighs: “I taught him logic.”")]])});this.vh="Whose copy is false?"},
    tick(dt){if(!this.aim){this.aim=1;msFace(this.C[1].who.x,this.C[1].who.z)}MKT.traceTick(this,dt,"Read")}};
  return[books,copy]},
konigsberg(){
  // the seven bridges where they stand: x, z, runs along x?
  const BR=[["Krämer",31,-24,0],["Schmiede",9,-24,0],["Holz",-75,-24,0],["Grüne",31,-91,0],["Köttel",9,-91,0],["Hohe",-75,-91,0],["Honig",-59,-60,1]];
  const bridges={id:"bridges7",icon:"🌉",title:"Seven bridges, once each",kind:"Puzzle",x:12,z:-10,brief:"Every Sunday the people of Königsberg try it: take a walk that crosses each of the seven bridges <b>once, and only once</b>. Everybody’s uncle has done it. Nobody can show you how.<br><br>Go on, then. Walk it. You may begin wherever you like, and you are quick on your feet today.",go:"I’ll find it",tint:"#1a2a3ab0",
    start(){this.aim=0;this.done=[];this.on=null;this.tries=0;MS.top=8.4;this.M=BR.map(b=>MKT.ring(b[1],b[2],2,0xffc040))},
    map(){const X=x=>((x+95)*.96).toFixed(0),Y=z=>((z+112)*.62).toFixed(0);return'<svg viewBox="0 0 150 78" style="width:min(300px,74vw);display:block;margin:6px auto 0"><rect width="150" height="78" rx="8" fill="#cfe0b0"/><path d="M0 '+(+Y(-24)-4)+'H150v8H0zM0 '+(+Y(-91)-4)+'H150v8H0zM'+(+X(-59)-4)+' '+Y(-24)+'V'+Y(-91)+'h8V'+Y(-24)+'z" fill="#7fb4dc"/>'+BR.map((b,i)=>{const k=this.done.includes(i),x=+X(b[1]),y=+Y(b[2]);return'<rect x="'+(x-(b[3]?6:2.5))+'" y="'+(y-(b[3]?2.5:6))+'" width="'+(b[3]?12:5)+'" height="'+(b[3]?5:12)+'" rx="1" fill="'+(k?"#2f7a4a":"#a8431f")+'"/>'}).join("")+'<circle cx="'+X(st.px)+'" cy="'+Y(st.pz)+'" r="3.4" fill="#fff" stroke="#2a1d16" stroke-width="1.4"/></svg>'},
    tick(dt){if(!this.aim){this.aim=1;msFace(BR[1][1],BR[1][2])}
      BR.forEach((b,i)=>{const u=b[3]?st.px-b[1]:st.pz-b[2],w=b[3]?st.pz-b[2]:st.px-b[1];if(Math.abs(w)<2.4&&Math.abs(u)<6){if(!this.on){this.on={i,s:Math.sign(u)}}else if(this.on.i===i&&Math.sign(u)!==this.on.s&&Math.abs(u)>3.6){this.on.x=1}}else if(this.on&&this.on.i===i){if(this.on.x){if(this.done.includes(i)){this.again=1;Snd.thud();buzz(50);flash("You have already crossed that one.")}else{this.done.push(i);Snd.chime(this.done.length%3);this.M[i].material.color.setHex(0x50b060);flash("🌉 "+b[0]+" bridge · "+this.done.length+" of 7")}}this.on=null}});
      if(this.again){this.again=0;this.tries++;const n=this.done.length;msTell(n+" of 7",n>=6?"Six. One bridge left, and it is on the wrong side of the river. It is <i>always</i> on the wrong side of the river.":"You have been here before.",[["Start the walk again from here","",()=>{this.done=[];this.M.forEach(m=>m.material.color.setHex(0xffc040))},1],["What if it can’t be done?","",()=>this.prove()]]);return}
      msHud("<b>"+this.done.length+" of 7</b>"+(this.done.length>4?" · how many ways lead on from here?":"")+this.map());if(this.done.length>=6||this.tries||this.t>60)msAct("💡 It can’t be done",()=>this.prove());else msAct(null);if(this.done.length===7)this.prove()},
    prove(){const ok=()=>MKT.end(this,"euler","Euler, 1736","“Every time you walk through a piece of land you use up two bridges: one in, one out. So wherever you neither start nor stop, the number of bridges must be <b>even</b>. Here all four pieces of land have an odd number. It has nothing to do with being clever or quick.”<br><br>Everybody in town had been looking for the walk. One man asked what a walk <i>is</i>. Without knowing it he had begun a new science.",{lean:4,fame:6,coins:3});const no=t=>()=>msTell("Hm.",t,[["Think again","",()=>setTimeout(()=>this.prove(),50),1],["Walk on","",null]]);msTell("Why not?","You stand on the bank. The brown water goes round the island as if it knew.",[["The bridges are too far apart","",no("If they were nearer, would it help? You would only be stuck sooner.")],["You go in by one bridge and out by another, and here the numbers are odd","",ok],["Nobody has tried every route yet","",no("There are thousands. You could try them all your life. Is there no way to <i>know</i>?")]])},off(){MS.top=0}};
  const walk={id:"walk",icon:"🕞",title:"Half past three",kind:"In step",x:-9,z:-1,brief:"Kant’s old servant has a cold, and somebody must walk with the professor. “It is quite simple,” sniffs Lampe. “The town sets its clocks by him. He must be at every corner at the <b>exact second</b>. Not late. And for heaven’s sake <b>not early</b>.”",go:"Take the umbrella",tint:"#22304ab0",
    shots(){const k=this.k;return[[e=>[k.x+1.9-e*.4,1.5,k.z+2.4],()=>[k.x,.95,k.z],2.2,"Half past three."]]},view(){const p=this.R[Math.min(this.i,this.R.length-1)];focusLean(.86,p[0],1,p[1],.12,64)},
    start(){this.aim=0;this.i=0;this.err=[];const s=msFree(this.x,this.z);st.px=s[0]+1;st.pz=s[1];const W=[[-2,4],[8,8],[14,0],[4,-6],[-6,-10],[-14,-2],[-9,4]];let px=s[0],pz=s[1],t=1.5;this.R=W.map((w,i)=>{const q=msFree(w[0],w[1],.6),d=Math.hypot(q[0]-px,q[1]-pz)*1.12,v=[1.5,2.6,1.5,3.1,1.35,2.4,1.7][i];t+=d/v+.6;px=q[0];pz=q[1];return[q[0],q[1],t]});this.rg=this.R.map(r=>MKT.ring(r[0],r[1],1.15,0xffc040));this.rg.forEach((r,i)=>r.visible=i===0);const kc=(ERA.custom||{}).kant||{};this.k=msActor("cit_konig_m",255,...msFree(s[0]-.8,s[1]+.6));this.hid=NPC.kant;if(this.hid)this.hid.g.visible=false},
    tick(dt){if(!this.aim){this.aim=1;msFace(this.R[0][0],this.R[0][1])}const k=this.k,d=msDist(k.x,k.z);if(d>1.25)msGo(k,st.px-Math.sin(facing)*.2+Math.cos(facing)*.9,st.pz-Math.cos(facing)*.2-Math.sin(facing)*.9,Math.min(4.4,1+d*1.1),dt);else{k.v*=1-Math.min(1,dt*6);msPlay(k,"idle");k.r+=Math.atan2(Math.sin(facing-k.r),Math.cos(facing-k.r))*Math.min(1,dt*4)}
      const r=this.R[this.i],left=r[2]-this.t,e=msDist(r[0],r[1]),s=Math.max(0,Math.floor(15*60*60+30*60+this.t));const hh="3:"+String(30+Math.floor(this.t/60)).padStart(2,"0")+":"+String(Math.floor(this.t%60)).padStart(2,"0");msEdge(r[0],r[1],"🕞");msHud("<b style='font-size:24px'>"+hh+"</b><br>"+(left>0?"Be on the ring in <b>"+left.toFixed(1)+" s</b>":"<b style='color:#c23a22'>"+(-left).toFixed(1)+" s late</b>")+" · "+Math.round(e/.8)+" m",Math.max(0,Math.min(1,left/6)));this.rg[this.i].material.color.setHex(Math.abs(left)<1.2?0x50d060:0xffc040);this.rg[this.i].scale.setScalar(1+Math.max(0,Math.min(1.6,left*.35)));
      if(e<1.1&&!this.in){this.in=1;if(left>1.2){flash("Early. "+left.toFixed(1)+" seconds. Somebody will miss a boat.");}}if(e>1.4)this.in=0;const hit=e<1.1&&Math.abs(left)<=.6||left<-.6&&e<1.1||left<-5;
      if(hit){const er=left<-5?5:Math.abs(Math.min(0,left+.0));this.err.push(er);er<1.2?Snd.chime(2):Snd.thud();flash(er<.7?"✓ To the second. A window opens and a clock is set.":er>=5?"The corner has given up on you.":"+"+er.toFixed(1)+" s");this.rg[this.i].visible=false;this.i++;this.in=0;if(this.i<this.R.length)this.rg[this.i].visible=true;
        if(this.i===5){msTell("He stops","At the bookstall. He has opened a book by a Frenchman, on how to bring up a child. He is reading. He is <i>standing still</i>. Behind you a whole street of people are looking at their clocks.",[["“Professor, the time!”","",()=>{this.ch="time"}],["Let him read.","",()=>{this.ch="read";this.R.slice(5).forEach(q=>q[2]+=9);this.R.forEach(q=>0)}]])}
        else if(this.i>=this.R.length){const S=this.err.reduce((a,b)=>a+b,0);if(S>9&&this.ch!=="read"){MKT.fail(this,"The town clock is wrong",S.toFixed(1)+" seconds, all told. The baker has burned a batch, the ferry has gone, and Lampe has turned his face to the wall.");return}MKT.end(this,this.ch||"time",this.ch==="read"?"The day he was late":"To the second",this.ch==="read"?"They say it happened only once in his life: that the professor missed his walk, because he could not put Rousseau down. People ran out to ask if he was ill. “I used to look down on people who know nothing,” he says on the way home. “This man has set me right.”":"Seven corners, "+S.toFixed(1)+" seconds. “You are wondering whether I am a clock,” he says at the door. “A clock cannot decide to be on time. That is the whole difference.”",{lean:3,fame:5,coins:2,best:S})}}},off(){if(this.hid)this.hid.g.visible=true}};
  return[bridges,walk]},
paris1791(){
  const post={id:"post",icon:"📰",title:"Woman, wake up",kind:"Sneak",x:-4,z:-1,brief:"Olympe has printed six posters with her own money. They begin: “Woman, wake up!” The Guard has orders to take the pot of paste from anyone who puts them up.<br><br>There are six boards in the market. Stand still while you paste. Keep out of sight. She will do the rest herself: she always does.",go:"Give me the paste",tint:"#3a1a10b0",
    shots(){const b=this.B[0];return[[e=>[b.x+2.4-e*.5,1.6,b.z+3],()=>[b.x,1.1,b.z],2,"Six boards."]]},view(){const g=this.G.slice().sort((a,b)=>msDist(a.x,a.z)-msDist(b.x,b.z))[0],d=msDist(g.x,g.z);if(d<9)focusLean(.76,g.x,1,g.z,.18,62)},
    start(){this.aim=0;this.al=0;this.tries=0;this.n=0;this.h=0;const c=document.createElement("canvas");c.width=256;c.height=340;const x=c.getContext("2d");x.fillStyle="#f3e8cc";x.fillRect(0,0,256,340);x.fillStyle="#1c1410";x.textAlign="center";x.font="700 34px Georgia";x.fillText("DÉCLARATION",128,54);x.font="26px Georgia";x.fillText("DES DROITS",128,90);x.fillText("DE LA FEMME",128,122);x.fillRect(40,138,176,3);x.font="italic 24px Georgia";x.fillText("Femme,",128,176);x.fillText("réveille-toi !",128,206);for(let i=0;i<9;i++)x.fillRect(34,226+i*11,188-(i%3)*22,3);const t=new THREE.CanvasTexture(c);t.encoding=THREE.sRGBEncoding;
      const wood=new THREE.MeshStandardMaterial({color:0x8a6238,roughness:1});this.B=[[-14,10],[14,12],[17,-6],[3,-14],[-16,-9],[1,8]].map((q,i)=>{const p=msFree(q[0],q[1],.9),g=msAdd(new THREE.Group());for(const s of[-.52,.52]){const o=new THREE.Mesh(new THREE.CylinderGeometry(.045,.055,1.9,8),wood);o.position.set(s,.95,0);g.add(o)}const b=new THREE.Mesh(rbox(1.12,1.2,.06,.02),wood);b.position.y=1.2;g.add(b);const s=new THREE.Mesh(new THREE.PlaneGeometry(.7,.94),new THREE.MeshStandardMaterial({map:t,roughness:.95}));s.position.set(0,1.2,.036);s.visible=false;g.add(s);{const b=s.clone();b.visible=true;b.position.z=-.072;b.rotation.y=Math.PI;b.position.y=0;b.position.x=0;s.add(b)}g.traverse(m=>{if(m.isMesh){m.castShadow=true;m.renderOrder=1}});g.position.set(p[0],0,p[1]);g.rotation.y=Math.atan2(-p[0],-p[1]);return{x:p[0],z:p[1],s,g,gl:MKT.glint(p[0],p[1],2.3)}});
      this.G=MKT.watch([[[-10,6],[8,8]],[[14,4],[14,-12]],[[-4,-12],[-16,-3]],[[4,-4],[-6,3],[4,14]]],{model:"cit_p1791_m",hue:i=>210+i*12,R:5.6,kit:()=>{}})},
    tick(dt){if(!this.aim){this.aim=1;msFace(this.B[5].x,this.B[5].z)}const al=MKT.sneak(this,this.G,dt,{spd:1.05});let b=null,bd=1.7,far=null,fd=1e9;for(const q of this.B){q.gl.visible=!q.ok;if(q.ok)continue;const d=msDist(q.x,q.z);if(d<bd){bd=d;b=q}if(d<fd){fd=d;far=q}}if(b&&plMove<.3){this.h+=dt;if(!this.sn){this.sn=1;plAct("reach",Math.atan2(b.x-st.px,b.z-st.pz))}if(this.h>1.9){b.ok=1;b.s.visible=true;this.n++;this.h=0;this.sn=0;Snd.chime(this.n%3);flash("📰 "+this.n+" of 6")}}else{this.h=0;this.sn=0}if(far)msEdge(far.x,far.z,"📰");msHud("<b>"+(b&&plMove<.3?"Pasting…":al>.5?"They are looking!":"Posters "+this.n+" of 6")+"</b>",b&&this.h?this.h/1.9:1-al);
      if(al>=1){this.tries++;this.al=0;Snd.sting("objection");if(this.tries>=4){MKT.fail(this,"The paste is gone","“By order of the Commune,” says the Guard, and looks at the pot as if it might go off. Behind him an old woman has begun to read aloud from the poster he has not noticed.");return}const s=msFree(0,18);st.px=s[0];st.pz=s[1];flash("“You there!” You duck away. ("+(4-this.tries)+" left)")}
      if(this.n>=6){const fin=(k,p)=>MKT.end(this,k,"Six posters",p,{lean:4,fame:8,coins:2});msTell("In front of the last one","A small crowd. A laundress is spelling it out, letter by letter: “‘Woman is born free…’” A man says: “They have rights already. They have <i>us</i>.”",[["“Read on,” you say to the laundress.","",()=>fin("read","She reads on. It takes a quarter of an hour. When she comes to ‘and has the right to mount the scaffold; she must also have the right to mount the speaker’s platform’, nobody is laughing.")],["“Which of your rights would you give up first?”","",()=>fin("ask","He thinks about it, honestly, which you had not expected. “None,” he says. His wife says: “There you are, then.”")],["Pull your cap down and go.","",()=>fin("go","Two years later she is dead for a poster like this one. The city forgets her for a hundred and fifty years. But somebody that day tore one down, folded it, and kept it in a drawer.")]])}},noise(x,z){MKT.noise(this.G,x,z)},off(){}};
  const bread={id:"bread",icon:"🥖",title:"Twelve loaves",kind:"Throw",x:8,z:3,brief:"The baker has twelve loaves and a street full of people. “I cannot do it,” she says. “If I open the door they will have it off its hinges. <b>You</b> do it. From up here.”<br><br>Tap whoever holds up a hand, and throw. Remember who has had one: some will ask twice.",go:"One each!",tint:"#4a2a10b0",
    start(){this.left=12;this.fly=[];this.mis=0;this.t0=62;this.ang=0;const o=this.o=msFree(this.x,this.z,1.8);st.px=o[0];st.pz=o[1];facing=Math.PI;this.C=[];for(let i=0;i<9;i++){const w=Math.floor(i/3),x=o[0]+[(i%3-1)*1.25,(i%3-1)*1.7+.35,(i%3-1)*2-.4][w],z=o[1]-[3.1,4.9,6.8][w],a=Math.atan2(x-o[0],z-o[1]);const c=msActor(i%2?"cit_p1791_m":"cit_p1791_w",(i*67)%360-180,x,z);c.r=a+Math.PI;c.wants=1;c.w=2+i*.8;c.hand=0;c.id=i;this.C.push(c)}const b=this.bx=msAdd(new THREE.Mesh(rbox(1.3,.42,1,.05),new THREE.MeshStandardMaterial({color:0x8a6238,roughness:1})));b.position.set(o[0],.21,o[1]);b.renderOrder=1;const K=this.K=msAdd(new THREE.Group());for(let i=0;i<12;i++){const l=this.loaf();l.position.set(o[0]+.95+(i%3)*.17-.1,.12+Math.floor(i/6)*.13,o[1]-.35+(i%6)*.13);l.rotation.y=1.57;K.add(l)}
      mode="mission";document.body.classList.add("msdlg");this.lis=dt=>this.run(dt);this.tapF=e=>{if(this.lis&&!e.target.closest("button,.p"))this.tap(e.clientX,e.clientY)};document.addEventListener("pointerdown",this.tapF,true)},
    loaf(){if(!this.lg){this.lg=new THREE.SphereGeometry(1,14,10);this.lm=new THREE.MeshStandardMaterial({color:0xc98a45,roughness:.9})}const g=new THREE.Mesh(this.lg,this.lm);g.scale.set(.075,.06,.19);g.renderOrder=1;g.castShadow=true;return g},
    tap(x,y){let b=null,bd=80;for(const c of this.C){_mv.set(c.x,1.0,c.z).project(camera);const d=Math.hypot((_mv.x+1)/2*innerWidth-x,(1-_mv.y)/2*innerHeight-y);if(d<bd){bd=d;b=c}}if(!b||this.left<=0||this.cd>0)return;this.cd=.32;this.left--;const k=this.K.children[this.K.children.length-1];if(k)this.K.remove(k);facing=Math.atan2(b.x-st.px,b.z-st.pz);player.g.rotation.y=facing;aniOnce(player.c,"throw_head",{t:.2,t0:.2,sp:1.7,fi:.05,m:Math.random()<.5});const l=msAdd(this.loaf());this.fly.push({l,c:b,t:-.14,a:[st.px+.2,1.55,st.pz],ok:b.wants>0&&b.hand>0});Snd.step()},
    run(dt){this.t+=dt;this.cd=Math.max(0,(this.cd||0)-dt);const o=this.o;player.g.position.set(o[0],.42,o[1]);player.g.rotation.y=facing;focusOn([o[0],3.5,o[1]+3.9],[o[0],.7,o[1]-3.6],innerWidth<innerHeight?64:48,5);FO.w=1;
      for(const c of this.C){c.w-=dt;if(c.hand>0){c.hand-=dt;if(c.hand<=0){msPlay(c,"idle");c.w=msRnd(1.5,4)}}else if(c.w<=0&&(c.wants>0||Math.random()<.5)){c.hand=3.6;c.w=msRnd(3,6);msPlay(c,"cheer");msSay(c,c.wants>0?["🥖 Here!","🥖 Please!","🥖 For my children!","🥖 Over here!"][Math.random()*4|0]:["🥖 And one for my sister?","🥖 I never got any!","🥖 Me! Me!"][Math.random()*3|0],3.4)}else if(c.w<=0)c.w=msRnd(2,5)}
      for(let i=this.fly.length-1;i>=0;i--){const f=this.fly[i];f.t+=dt*1.7;const u=Math.max(0,Math.min(1,f.t));f.l.position.set(f.a[0]+(f.c.x-f.a[0])*u,f.a[1]*(1-u)+1.0*u+Math.sin(u*Math.PI)*1.1,f.a[2]+(f.c.z-f.a[2])*u);f.l.rotation.x=u*9;if(u>=1){this.fly.splice(i,1);if(f.c.wants>0){f.c.wants=0;f.c.hand=0;msPlay(f.c,"cheer");msSay(f.c,"💛 Thank you!",1.8);Snd.chime(1);f.l.position.y=.95}else{this.mis++;msSay(f.c,"…Well, if you insist.",2);const n=this.C.find(q=>q.wants>0);if(n)setTimeout(()=>msSay(n,"Hey! That one has HAD one!",2.2),500);Snd.thud()}setTimeout(()=>scene.remove(f.l),500)}}
      const n=this.C.filter(c=>c.wants>0).length;msHud("<b>🥖 "+this.left+"</b> loaves · <b>"+n+"</b> still hungry",1-this.t/this.t0);if(!n||this.left<=0&&!this.fly.length||this.t>this.t0)this.fin(n)},
    fin(n){this.lis=null;document.body.classList.remove("msdlg");mode="walk";FO.w=0;if(n>2){MKT.fail(this,n+" go home without",this.mis?"“You gave to those who shouted twice,” says the baker. She is not angry. She sees it every day.":"The door is shut. They stay there for a while, in case it opens again.");return}const L=this.left,end=(k,p)=>MKT.end(this,k,n?"Nearly everyone":"One each",p,{lean:3,fame:7,coins:1});msTell(L?L+" left over":"The basket is empty",L?"“And those?” says the baker. “I could sell them. Or…”":"“Equality,” says the baker, brushing flour off her arms. “It is a lovely word. Did you see how much <i>looking</i> it takes?”",L?[["To whoever has the most children","",()=>end("need","A woman with four gets them. Two people grumble: the same for each, you said! You begin to see that ‘the same’ can mean two different things.")],["Cut them in nine","",()=>end("same","It comes to a slice each. It takes longer to divide than to eat. Everyone stays to watch that it is done properly.")],["Sell them, and buy flour for tomorrow","",()=>end("sell","“Now you are thinking like a baker,” she says. “Or like a minister. God help us.”")]]:[["It does.","",()=>end("look","She writes a line on the shutter in chalk before she closes it: <i>Tomorrow, twelve.</i>")]])},
    tick(){},off(){this.lis=null;document.removeEventListener("pointerdown",this.tapF,true);document.body.classList.remove("msdlg")}};
  return[post,bread]},
paris1943(){
  const leaf={id:"leaf",icon:"✉️",title:"After curfew",kind:"Sneak",x:2,z:9.5,brief:"The waiter puts a folded newspaper next to your cup. It is much thicker than it ought to be. “Five letterboxes,” he says, wiping the table. “After curfew. If you hear boots, stand still. If you see a torch, do not be there.”",go:"After curfew",tint:"#02040ce0",
    shots(){return[[e=>[8-e*4,3.4,16],()=>[-6,.8,8],2.4,"Ten past eleven. Nobody is allowed to be here."]]},view(){const g=this.G.slice().sort((a,b)=>msDist(a.x,a.z)-msDist(b.x,b.z))[0],d=msDist(g.x,g.z);focusLean(d<8?.7:.84,g.x,1,g.z,d<9?.2:0,this.al>.4?54:62)},
    start(){msNight(1);this.al=0;this.tries=0;this.n=0;this.aim=0;this.S=msFree(0,14);st.px=this.S[0];st.pz=this.S[1];const blue=new THREE.MeshStandardMaterial({color:0x2a4a78,roughness:.5,metalness:.1});this.B=[[-24,7],[-11,16],[12,7],[24,15],[36,7]].map(q=>{const p=msFree(q[0],q[1],.6),g=msAdd(new THREE.Group()),a=new THREE.Mesh(rbox(.42,.62,.26,.04),blue),l=new THREE.Mesh(rbox(.26,.03,.02,.005),new THREE.MeshBasicMaterial({color:0x0a0c10})),b=new THREE.Mesh(new THREE.CylinderGeometry(.04,.05,.9,10),blue);a.position.y=1.15;l.position.set(0,1.28,.135);b.position.y=.45;g.add(a,l,b);g.traverse(m=>{m.renderOrder=1});g.position.set(p[0],floorAt(p[0],p[1]),p[1]);return{x:p[0],z:p[1],gl:MKT.glint(p[0],p[1],1.9,0xa8d0ff)}});this.G=MKT.watch([[[-30,11],[-6,10]],[[4,15],[20,9]],[[16,12],[34,12]],[[40,8],[24,9]]],{model:"cit_p1943_m",hue:i=>200+i*9,kind:"flash",R:7})},
    tick(dt){if(!this.aim){this.aim=1;msFace(this.B[1].x,this.B[1].z)}const al=MKT.sneak(this,this.G,dt,{spd:1.25});let b=null,bd=1.5,f=null,fd=1e9;for(const q of this.B){q.gl.visible=!q.ok;if(q.ok)continue;const d=msDist(q.x,q.z);if(d<bd){bd=d;b=q}if(d<fd){fd=d;f=q}}if(b)msAct("✉️ Slip it in",()=>{b.ok=1;this.n++;plAct("reach",Math.atan2(b.x-st.px,b.z-st.pz));Snd.chime(this.n%3);flash("✉️ "+this.n+" of 5")});else msAct(null);if(f)msEdge(f.x,f.z,"✉️");msHud("<b>"+(al>.6?"“Halt!”":al>.05?"Stand still…":"Letterboxes "+this.n+" of 5")+"</b>",1-al);
      if(al>=1){this.tries++;this.al=0;Snd.sting("objection");if(this.tries>=3){MKT.fail(this,"“Papiere!”","You have papers. They are even real. He shines the torch on them, on you, on the empty street, and lets you go with a slap. The newspaper is lying in a drain. Somebody will have to print it again.");return}st.px=this.S[0];st.pz=this.S[1];flash("You throw yourself into a doorway. ("+(3-this.tries)+" left)");return}
      if(this.n>=5){const fin=(k,p)=>MKT.end(this,k,"Five boxes",p,{lean:4,fame:0,coins:3});msTell("Home","The waiter is still up. “You could have been shot for a piece of paper,” he says. “Did you read it, at least?”",[["“It says that we are not alone.”","",()=>fin("alone","“Is that news?” he says. He thinks about it. “Yes. All right. That is news.”")],["“No. If I had been taken, I’d have had nothing to tell.”","",()=>fin("no","He nods slowly. “That is what the good ones say.” He does not say what became of the good ones.")],["“Why don’t you do it yourself?”","",()=>fin("why","He pulls up his trouser leg. You had taken it for a limp. “I did,” he says. “Coffee?”")]])}},noise(x,z){MKT.noise(this.G,x,z,"Wer da?")}};
  const contact={id:"contact",icon:"🗞",title:"The right stranger",kind:"Find out",x:-13,z:8,brief:"Somebody in the café is waiting for the envelope inside your coat. You have never met. You know three things: the person will say that <b>the snow is early this year</b>. Will <b>not</b> ask your name. And will be <b>left-handed</b>.<br><br>There are others who would like that envelope very much.",go:"Look around",tint:"#1a2028b8",
    start(){this.aim=0;this.run=0;const o=msFree(this.x,this.z,.8),A=(i,m,h,dx,dz)=>msActor(m,h,...msFree(o[0]+dx,o[1]+dz)),L=[["cit_p1943_m",20,-4,0,"The man with the newspaper","“Snow’s early this year,” he says at once, loudly. “And you are…? What was the name?” He stirs his coffee with his right hand."],["cit_p1943_w",200,0,-1.5,"The woman in grey","“If you are selling something, I have nothing.” She writes a shopping list, left-handed. It has one word on it: <i>turnips</i>."],["cit_p1943_w",80,4,.5,"The woman by the stove","She does not look up. She is winding a watch, with her left hand. “They say it will be a long winter,” she says. “The snow is early this year.” Nothing more."],["cit_p1943_m",-60,8,0,"The student","“The snow is early this year!” He has practised it. He smiles too much. He holds his cigarette in the right hand, and there is no smoke."],["cit_p1943_m",140,-8,1,"The old man","“Snow? In my day there was snow.” He pushes a chess piece forward with his left hand, and wins against himself."]];this.P=L.map(l=>A(0,l[0],l[1],l[2],l[3]));MKT.traces(this,L.map((l,i)=>({who:this.P[i],h:l[4],t:l[5]})),[["I give the envelope to",["the man with the newspaper","the woman in grey","the woman by the stove","the student","the old man"],2]],3,()=>{this.run=1;this.t=0;msTell("She puts the watch in her pocket","The envelope is gone; you did not even see her take it. “Don’t turn round,” she says pleasantly. “The one with the newspaper has just stood up. Can you run?”",[["Yes.","",()=>{this.K.forEach(s=>s.visible=false);const b=this.P[0];b.v=0;let E=null;for(const q of[[24,12],[30,9],[18,16]]){const f=msFree(q[0],q[1],.8);if(!E)E=f}this.E=E;MKT.ring(E[0],E[1],1.5,0x7fd060);flash("🏃 To the Métro!");msSay(b,"Stop! You!",2)},1]])});this.vh="Who is it?"},
    tick(dt){if(!this.aim){this.aim=1;msFace(this.P[1].x,this.P[1].z)}if(!this.run){MKT.traceTick(this,dt,"Spoken to");return}const b=this.P[0],E=this.E,d=msDist(b.x,b.z),e=msDist(E[0],E[1]);msAct(null);if(b.stun>0)b.v*=1-Math.min(1,dt*8);else if(this.t>1)msGo(b,st.px,st.pz,4.25,dt);MS.th=b;msBeam(E[0],E[1]);msEdge(E[0],E[1],"🚇");msHud("<b>To the Métro!</b> · "+Math.round(e/.8)+" m",Math.min(1,d/9));if(d<.85&&this.t>1.5&&!(b.stun>0)){MKT.fail(this,"A hand on your collar","“Your coat is very thin for the season,” he says. There is nothing in it any more, and that is all that matters. He finds that out after three hours.")}else if(e<1.8){const fin=(k,p)=>MKT.end(this,k,"The doors close",p,{lean:4,fame:0,coins:3});msTell("On the train","You see him on the platform, bent over, his hands on his knees. He is hardly older than you. He looks up as the train starts to move.",[["Look away","",()=>fin("away","You think about his face for years. That, too, is part of what they took.")],["Look back at him","",()=>fin("look","For one second he is just a boy who has run too fast. Then the tunnel comes. Beauvoir says afterwards: “He chose. So can he, tomorrow.”")]])}}};
  return[leaf,contact]},
jerusalem(){
  const who={id:"who",icon:"🎧",title:"Who did it?",kind:"Listen",x:-5,z:2,brief:"The interpreters’ booth, with a spare pair of headphones. The man in the glass box talks for hours, in the language of offices. Arendt has asked you to listen for one thing only: the sentences in which <b>nobody does anything</b>.<br><br>When a sentence hides the person who acted, press the button. If someone is there, let it pass.",go:"Put on the headphones",tint:"#0a0c10c8",
    start(){setTimeout(()=>{if(MS.cur===this)MKT.listen(this,"In the booth","Is there <b>somebody</b> in this sentence who does it?","🚫 Nobody is there",[["It was decided to proceed with the transports.",1,"Who decided?"],["I signed the list on the fourteenth.",0,"‘I signed’: there he is."],["One had to follow the regulations.",1,"‘One’ is nobody’s name."],["The matter was passed on to the department.",1,"By whom? A matter does not pass itself on."],["I gave the order to the railway office.",0,"He gave it. He says so."],["Mistakes were undoubtedly made.",1,"The oldest sentence of all."],["My superior told me, and I agreed.",0,"Two people, and both of them act."],["It was simply not my responsibility.",1,"Then whose? Listen how it slides away."],["Things took their course.",1,"Things have no course."],["I could have asked to be transferred. I did not.",0,"The first sentence today with a person in it."],["There was a certain pressure of circumstances.",1,"Circumstances did not sign anything."],["We knew where the trains were going.",0,"‘We knew.’ Write that down."],["The figures had to be met.",1,"Figures demand nothing. People do."],["Nobody asked me to, but I hid one family.",0,"A witness, not the accused. You can hear the difference at once."]],(h,n,o)=>this.fin(h,n))},450)},
    fin(h,n){if(h<9){MKT.fail(this,h+" of "+n,"It rolls over you like gravel. That is what it is for, says Arendt: after an hour no one can hear it any more, not even he himself.");return}const end=(k,p)=>MKT.end(this,k,h+" of "+n,p,{lean:4,fame:3,coins:2});msTell("You take the headphones off","Your ears are warm. Arendt has filled two pages. “It is not that he lies,” she says. “It is that he has no other language. And whoever cannot say ‘I did it’ cannot think it either.”",[["“I talk like that too, sometimes.”","",()=>end("me","“Everyone does,” she says. “‘It got late.’ ‘It broke.’ Start there. It is good practice.”")],["“So it is the language that is guilty?”","",()=>end("lang","“No,” she says sharply. “That would be one more sentence without a person in it.”")],["“Will the judges hear it?”","",()=>end("judge","“They are three men who are trying to ask a question of someone who is not at home,” she says. “They do it with great patience. I admire them.”")]])},tick(){}};
  const reel={id:"reel",icon:"🎞",title:"Before the last flight",kind:"Carry",x:6,z:6,brief:"Dan has filmed the whole session: five cans. If they are on tonight’s plane, the world sees it tomorrow. The car cannot get through, it is waiting down by the road, and the driver leaves <b>on the minute</b>.<br><br>All five at once, or you will never make it. Don’t run with a full pile. And don’t stand still either.",go:"Pile them on",tint:"#241a10b0",
    start(){this.aim=0;this.t0=58;this.dr=[];const s=msFree(this.x-3,this.z-6);st.px=s[0];st.pz=s[1];let E=null;for(const q of[[-34,30],[34,32],[36,18],[-36,20],[0,40]]){const f=msFree(q[0],q[1],.9);if(!E||Math.abs(Math.hypot(f[0]-s[0],f[1]-s[1])-36)<Math.abs(Math.hypot(E[0]-s[0],E[1]-s[1])-36))E=f}this.E=E;const gm=new THREE.MeshStandardMaterial({color:0x9aa0a4,roughness:.35,metalness:.5}),lb=new THREE.MeshStandardMaterial({color:0xf0e6cc,roughness:.9});this.p=MKT.pile(()=>{const g=new THREE.Group(),a=new THREE.Mesh(new THREE.CylinderGeometry(.21,.21,.075,28),gm),b=new THREE.Mesh(new THREE.CylinderGeometry(.215,.215,.02,28),gm),l=new THREE.Mesh(new THREE.BoxGeometry(.18,.05,.01),lb);b.position.y=.03;l.position.z=.21;g.add(a,b,l);return g},.088);for(let i=0;i<5;i++)this.p.add();this.p.v=0;MKT.ring(E[0],E[1],1.8,0x7fd060)},view(){focusLean(.88,this.E[0],1,this.E[1],.08,66)},
    tick(dt){if(!this.aim){this.aim=1;msFace(this.E[0],this.E[1])}const E=this.E,d=msDist(E[0],E[1]);for(const o of this.dr)MKT.fall(this,o,dt);const v=this.p.tick(dt);if(v>1&&this.p.n){this.dr.push(...this.p.drop(Math.min(2,this.p.n)));flash("🎞 The cans go rolling!")}const q=this.dr.find(o=>o.userData.f&&o.userData.f.done&&msDist(o.position.x,o.position.z)<1.5);if(q)msAct("🎞 Pick it up",()=>{scene.remove(q);this.dr.splice(this.dr.indexOf(q),1);this.p.add()});else msAct(null);if(this.dr.length&&!q){const o=this.dr[0];msEdge(o.position.x,o.position.z,"🎞")}else msEdge(E[0],E[1],"🚗");msBeam(E[0],E[1]);msHud("<b>"+this.p.n+" of 5 cans</b> · "+Math.ceil(this.t0-this.t)+" s · "+Math.round(d/.8)+" m",Math.max(0,1-v));
      if(d<2&&this.p.n){const n=this.p.n;while(this.p.n)this.p.take();const fin=(k,p)=>MKT.end(this,k,n===5?"All five":n+" of five",p,{lean:n>3?3:2,fame:5,coins:2});msTell("The driver has the engine running","“What is on them?” he asks through the window. “My mother will not look at the television these days. Should she?”",[["“Yes. The witnesses.”","",()=>fin("wit","He nods. A week later Dan gets a postcard: <i>She watched all of it. Then she told us her sister’s name. We had not known that there was a sister.</i>")],["“Only if she wants to.”","",()=>fin("want","“She will never say that she wants to,” he says. He puts the cans on the front seat, where one puts a guest.")],["“I don’t know.”","",()=>fin("dont","“No,” he says. “Nor do I.” He drives off very carefully.")]])}else if(this.t>this.t0)MKT.fail(this,"A pair of tail lights","The dust settles slowly. “Tomorrow, then,” says Dan. But tomorrow is another day in court, and another five cans.")},off(){MKT.unpose()}};
  return[who,reel]},
today(){
  const round={id:"round",icon:"🛵",title:"Kai’s round",kind:"Carry",x:3,z:9,brief:"Kai’s wrist is sprained, and if he drops out tonight, the app drops him tomorrow. Four dinners, four doors.<br><br>The app counts in seconds. The pile counts in centimetres: <b>run with four and you will be wearing one</b>.",go:"Accept order",tint:"#101a2ab0",
    start(){this.aim=0;this.n=0;this.t0=100;this.dr=[];this.sp=0;const s=msFree(this.x,this.z);st.px=s[0];st.pz=s[1];this.p=MKT.pile(i=>{const g=new THREE.Group(),c=[0xe8564a,0xf2b63c,0x4aa86a,0x4a7ac8][i%4],a=MKT.box(.4,.17,.4,0xf4efe4),b=MKT.box(.42,.05,.42,c);b.position.y=.1;g.add(a,b);return g},.215);for(let i=0;i<4;i++)this.p.add();this.p.v=0;this.D=[[-18,12],[-14,-14],[18,-12],[20,10]].map(q=>{const p=msFree(q[0],q[1],.8);return{x:p[0],z:p[1],r:MKT.ring(p[0],p[1],1.4,0x7fd060),c:msActor(Math.random()<.5?"cit_today_m":"cit_today_w",Math.random()*300,...msFree(p[0]+.9,p[1]-.9))}})},view(){const q=this.D.filter(q=>!q.ok).sort((a,b)=>msDist(a.x,a.z)-msDist(b.x,b.z))[0];if(q)focusLean(.88,q.x,1,q.z,.08,66)},
    tick(dt){if(!this.aim){this.aim=1;msFace(this.D[0].x,this.D[0].z)}for(const o of this.dr)MKT.fall(this,o,dt);const v=this.p.tick(dt);if(v>1&&this.p.n){this.dr.push(...this.p.drop(1));flash("🍜 Oh no.");this.sp++}const o=this.dr.find(o=>o.userData.f&&o.userData.f.done&&msDist(o.position.x,o.position.z)<1.5);let far=null,fd=1e9;for(const q of this.D){q.r.visible=!q.ok;q.c.r=Math.atan2(st.px-q.c.x,st.pz-q.c.z);if(q.ok)continue;const d=msDist(q.x,q.z);if(d<fd){fd=d;far=q}}
      if(far&&fd<1.7&&this.p.n){far.ok=1;this.p.take();this.n++;this.p.v*=.4;Snd.chime(this.n%3);msPlay(far.c,"cheer");msSay(far.c,["You’re late.","Oh! Thank you!","I ordered that? Right.","Keep the… well. Bye."][this.n%4],2.6);if(this.n===2)setTimeout(()=>flash("📱 “You are 12 seconds behind other partners.”"),900)}else if(o)msAct("🍜 Pick it up",()=>{scene.remove(o);this.dr.splice(this.dr.indexOf(o),1);this.p.add()});else msAct(null);if(!this.p.n&&this.dr.length)msEdge(this.dr[0].position.x,this.dr[0].position.z,"🍜");else if(far)msEdge(far.x,far.z,"🛵");msHud("<b>📱 Delivered "+this.n+" of 4</b> · "+Math.ceil(this.t0-this.t)+" s",Math.max(0,1-v));
      if(this.n>=4){const fin=(k,p)=>MKT.end(this,k,"Four dinners",p,{lean:3,fame:5,coins:3});const pay=this.sp?"3.10":"4.40";msTell("📱 You earned "+pay,"Kai looks at the figure. So do you. “Minus the bag deposit,” he says. “Who do I complain to?” There is a button. It opens a chat. The chat is called Molly, and Molly is very sorry.",[["“Who wrote Molly?”","",()=>fin("who","It takes Latour an afternoon and a whole wall of string: Molly, a contractor in another country, a spreadsheet, a bonus, a man called Greg. “There!” he says. “Now we have somebody to talk to.”")],["“How many of you are there?”","",()=>fin("many","“In this town? Forty. We have never met.” By Friday they have met. There is soup. Nobody delivers it.")],["“Then don’t do it.”","",()=>fin("dont","“And the rent?” he says. It is not a reproach. It is just the next question, and he has clearly asked it before.")]])}
      else if(this.t>this.t0)MKT.fail(this,"📱 Order reassigned","The screen goes grey. The food is still warm. You eat it with Kai on the kerb, and it is not bad at all.")},off(){MKT.unpose()}};
  const hog=()=>{const g=new THREE.Group(),b=new THREE.Mesh(new THREE.SphereGeometry(.17,18,14),new THREE.MeshStandardMaterial({color:0x6a5138,roughness:1}));b.scale.set(.86,.78,1.12);b.position.y=.13;g.add(b);const f=new THREE.Mesh(new THREE.SphereGeometry(.09,14,10),new THREE.MeshStandardMaterial({color:0xc9a57c,roughness:1}));f.scale.set(.9,.8,1.25);f.position.set(0,.1,.17);g.add(f);const n=new THREE.Mesh(new THREE.SphereGeometry(.022,10,8),new THREE.MeshStandardMaterial({color:0x16110e,roughness:.4}));n.position.set(0,.115,.285);g.add(n);for(const s of[-1,1]){const e=n.clone();e.scale.setScalar(.72);e.position.set(s*.045,.155,.235);g.add(e)}const S=new THREE.InstancedMesh(new THREE.ConeGeometry(.012,.09,5),new THREE.MeshStandardMaterial({color:0x4a3826,roughness:1}),190),m=new THREE.Matrix4(),q=new THREE.Quaternion(),u=new THREE.Vector3(0,1,0);for(let i=0;i<190;i++){const y=1-(i+.5)/190*1.25,r=Math.sqrt(Math.max(0,1-y*y)),a=i*2.39996,v=new THREE.Vector3(Math.cos(a)*r,y,Math.sin(a)*r);if(v.z>.62&&v.y<.7)v.set(0,1,-.1).normalize();q.setFromUnitVectors(u,v.clone().add(new THREE.Vector3(0,0,-.35)).normalize());m.compose(new THREE.Vector3(v.x*.15,.13+v.y*.135,v.z*.19),q,new THREE.Vector3(1,1,1));S.setMatrixAt(i,m)}g.add(S);g.traverse(o=>{if(o.isMesh){o.castShadow=true;o.renderOrder=1}});return g};
  const garden={id:"garden",icon:"🦔",title:"Six o’clock",kind:"Herd",x:-8,z:2,brief:"The robot mowers start at six. Nobody asked who sleeps in the long grass: <b>five hedgehogs</b>, it turns out, and they do not know about the decision.<br><br>They walk away from you. Get behind them, slowly, and send them through to the hedge. If you frighten one, it rolls up, and then you will have to wait.",go:"Shoo. Softly.",tint:"#14281ab0",
    shots(){const h=this.H[0];return[[e=>[h.x+1.1-e*.3,.55,h.z+1.2],()=>[h.x,.15,h.z],2.4,"They have lived here longer than the office blocks."]]},view(){},
    start(){this.aim=0;this.t0=85;this.home=0;const o=MKT.open(this.x,this.z,2.4);let E=null;for(const q of[[-26,6],[-20,-16],[-22,18],[22,-18]]){const f=msFree(q[0],q[1],1.4);if(!E||Math.abs(Math.hypot(f[0]-o[0],f[1]-o[1])-15)<Math.abs(Math.hypot(E[0]-o[0],E[1]-o[1])-15))E=f}this.E=E;MKT.ring(E[0],E[1],2.4,0x7fd060);this.H=[0,1,2,3,4].map(i=>{const p=msFree(o[0]+Math.cos(i*1.26)*1.9,o[1]+Math.sin(i*1.26)*1.9,.3),g=msAdd(hog());return{x:p[0],z:p[1],r:msRnd(0,6),v:0,g,ball:0}});this.H.forEach(h=>h.g.position.set(h.x,floorAt(h.x,h.z),h.z));const a=Math.atan2(o[0]-E[0],o[1]-E[1]),s=msFree(o[0]+Math.sin(a)*4.6,o[1]+Math.cos(a)*4.6);st.px=s[0];st.pz=s[1];const mk=()=>{const g=msAdd(new THREE.Group()),b=new THREE.Mesh(rbox(.62,.24,.8,.1),new THREE.MeshStandardMaterial({color:0x3a3f44,roughness:.4})),t=new THREE.Mesh(rbox(.5,.08,.6,.04),new THREE.MeshStandardMaterial({color:0xe86a2a,roughness:.4})),l=new THREE.Mesh(new THREE.SphereGeometry(.03,8,8),new THREE.MeshBasicMaterial({color:0x60ff80}));b.position.y=.19;t.position.y=.33;l.position.set(0,.4,.2);g.add(b,t,l);for(const s of[-1,1]){const w=new THREE.Mesh(new THREE.CylinderGeometry(.13,.13,.09,18),new THREE.MeshStandardMaterial({color:0x15171a}));w.rotation.z=1.57;w.position.set(s*.33,.13,-.2);g.add(w)}g.traverse(m=>{if(m.isMesh){m.castShadow=true;m.renderOrder=1}});return g};this.R=[0,1].map(i=>{const p=msFree(o[0]+(i?7:-6),o[1]+(i?6:-7),.6),g=mk();g.position.set(p[0],floorAt(p[0],p[1]),p[1]);return{g,x:p[0],z:p[1],a:i*3}})},
    tick(dt){if(!this.aim){this.aim=1;msFace(this.E[0],this.E[1])}const E=this.E,live=this.t>28;if(live&&!this.on){this.on=1;Snd.sting("objection");flash("🤖 Six o’clock. The mowers wake up.")}
      this.R.forEach(r=>{if(!live)return;const nx=r.x+Math.sin(r.a)*1.0*dt*1.1,nz=r.z+Math.cos(r.a)*dt*1.1;if(blocked(nx+Math.sin(r.a)*.6,nz+Math.cos(r.a)*.6)||solAt(nx,nz,.5)||Math.hypot(nx-this.x,nz-this.z)>15)r.a+=2.1+Math.random();else{r.x=nx;r.z=nz}r.g.position.set(r.x,floorAt(r.x,r.z),r.z);let w=r.a-r.g.rotation.y;w=Math.atan2(Math.sin(w),Math.cos(w));r.g.rotation.y+=w*Math.min(1,dt*4);if(msDist(r.x,r.z)<.75){const d=msDist(r.x,r.z)||1;r.a=Math.atan2(r.x-st.px,r.z-st.pz)}});
      for(const h of this.H){if(h.in)continue;const dx=h.x-st.px,dz=h.z-st.pz,d=Math.hypot(dx,dz)||1;if(plMove>2.6&&d<2.6&&h.ball<=0){h.ball=4;Snd.step()}for(const r of this.R)if(live&&Math.hypot(r.x-h.x,r.z-h.z)<.9&&h.ball<=0){h.ball=3;r.a+=1.6;this.hit=(this.hit||0)+1}
        if(h.ball>0){h.ball-=dt;h.v=0;h.g.scale.set(1.1,1.12,.86);h.g.children[1].visible=h.g.children[2].visible=false}else{h.g.scale.set(1,1,1);h.g.children[1].visible=h.g.children[2].visible=true;let vx=0,vz=0;if(d<2.7){vx=dx/d*(2.9-d)*.62;vz=dz/d*(2.9-d)*.62}for(const q of this.H)if(q!==h&&!q.in){const a=h.x-q.x,b=h.z-q.z,e=Math.hypot(a,b)||1;if(e<.5){vx+=a/e*.4;vz+=b/e*.4}else if(e<3&&d<4){vx-=a/e*.12;vz-=b/e*.12}}const s=Math.hypot(vx,vz);if(s>.05){let w=Math.atan2(vx,vz)-h.r;w=Math.atan2(Math.sin(w),Math.cos(w));h.r+=w*Math.min(1,dt*6);for(const t of[0,.6,-.6,1.2,-1.2,1.8,-1.8]){const c=Math.cos(t),n=Math.sin(t),ax=vx*c-vz*n,az=vz*c+vx*n,l=Math.hypot(ax,az)||1;if(t&&(blocked(h.x+ax/l*.35,h.z+az/l*.35)||solAt(h.x+ax/l*.35,h.z+az/l*.35,.15)))continue;const q=solPush(h.x+ax*dt,h.z+az*dt,.2);if(!blocked(q[0],q[1])&&Math.hypot(q[0]-h.x,q[1]-h.z)>s*dt*.5){h.x=q[0];h.z=q[1];break}}}h.v=s}
        h.g.position.set(h.x,floorAt(h.x,h.z)+Math.abs(Math.sin(this.t*14+h.r))*.02*Math.min(1,h.v),h.z);h.g.rotation.set(0,h.r,Math.sin(this.t*14)*.06*Math.min(1,h.v));if(Math.hypot(h.x-E[0],h.z-E[1])<2.3){h.in=1;this.home++;Snd.chime(this.home%3);flash("🦔 "+this.home+" of 5 in the hedge");h.g.visible=false}}
      msBeam(E[0],E[1]);const f=this.H.filter(h=>!h.in).sort((a,b)=>msDist(b.x,b.z)-msDist(a.x,a.z))[0];if(f&&msDist(f.x,f.z)>7)msEdge(f.x,f.z,"🦔");else msEdge(E[0],E[1],"🌿");msHud("<b>🦔 "+this.home+" of 5</b> · "+Math.ceil(this.t0-this.t)+" s",1-this.t/this.t0);
      if(this.home>=5||this.t>this.t0){if(this.home<3){MKT.fail(this,"The grass is very short","All five are alive: they roll up, and the machines bump into them and turn away. But there is nowhere left to go to. One of them walks slowly across the asphalt.");return}const fin=(k,p)=>MKT.end(this,k,this.home+" in the hedge",p,{lean:3,fame:5,coins:2});msTell("“Whose garden is it?”","A woman from the property company has come down with a coffee. She is not unfriendly. “There was a meeting,” she says. “Everyone concerned was invited.”",[["“They weren’t.”","Point at the hedge",()=>fin("they","She laughs, and then stops. Haraway has already drawn up a chair for the next meeting. On it stands a card: <i>Erinaceus europaeus</i>. It is minuted as ‘absent, with apologies’.")],["“Can the mowers start at noon?”","",()=>fin("noon","She looks it up on her phone. It is one setting. It has always been one setting. Nobody had ever asked.")],["“What does it cost to leave a corner?”","",()=>fin("corner","“Nothing,” she says after a while. “It saves us forty a month.” Le Guin writes that down for a story in which nobody wins and everybody has somewhere to live.")]])}},off(){this.on=0}};
  return[round,garden]}
});

if(MISSIONS[ERA.key])MS.L=MISSIONS[ERA.key]();
// the olive crown stays on
let CRW=null;function crownTick(){const w=!!st.crown&&player&&player.rig&&!(st.cloak&&st.hood)&&!st.local;if(!w){if(CRW)CRW.visible=false;return}if(!CRW||CRW.for!==player.c){if(CRW)scene.remove(CRW);const o=player.c,h=o.getObjectByName("Head");let sk=null;o.traverse(m=>{if(m.isSkinnedMesh&&!sk)sk=m});const i=sk.skeleton.bones.indexOf(h);CRW=new THREE.Group();CRW.for=o;CRW.h=h;CRW.ih=sk.skeleton.boneInverses[i].clone().multiply(sk.bindMatrix).multiply(new THREE.Matrix4().set(2,0,0,0, 0,2,0,-1, 0,0,2,0, 0,0,0,1));const g=new THREE.SphereGeometry(1,8,6),m=new THREE.MeshStandardMaterial({color:0x7f9a4a,roughness:.8}),y=PROFILE.char==="pl_girl"?.80:.865;for(let k=0;k<30;k++){const a=.25+k/29*5.78,l=new THREE.Mesh(g,m);l.scale.set(.012,.007,.034);l.position.set(Math.sin(a)*.182,y+(k%2)*.014-Math.cos(a)*.012,Math.cos(a)*.188);l.rotation.set(k%2?.5:-.35,a+Math.PI/2,0,"YXZ");l.castShadow=true;CRW.add(l)}CRW.matrixAutoUpdate=false;scene.add(CRW)}CRW.visible=player.g.visible;CRW.h.updateWorldMatrix(true,false);CRW.matrix.multiplyMatrices(CRW.h.matrixWorld,CRW.ih)}
// ======================= PLACES =======================
// What you build matters when it adds up: pieces that stand together become a place, and a place does something.
const PLK=[["stoa","A stoa","🏛",[["column",2],["roof",1]],"People stop here to argue in the shade. +2 talks before the trial.",5],
 ["stoa","A stoa","🏛",[["column",4]],"People stop here to argue in the shade. +2 talks before the trial.",5],
 ["garden","A garden to think in","🌳",[["tree",1],["bench",1],["flowers",1]],"Whoever sits here for a while begins to doubt what they were sure of.",4.5],
 ["symp","A symposium","🔥",[["brazier",1],["bench",1],["amphora",1]],"Guests bring something. A few coins now and then.",4.5],
 ["square","A square","⛲",[["fountain",1],["statue",1]],"Everybody meets by the water. You are well known here, and well spoken of.",5.5]];
const PL={t:0,on:[]};
function placeFind(){const out=[];for(const k of PLK){if(out.some(o=>o.k[0]===k[0]))continue;for(const p of placed){if(p.t!==k[3][0][0])continue;const near=placed.filter(q=>Math.hypot(q.x-p.x,q.z-p.z)<k[5]);if(k[3].every(([t,n])=>near.filter(q=>q.t===t).length>=n)){const L=near.filter(q=>k[3].some(e=>e[0]===q.t));out.push({k,x:L.reduce((a,q)=>a+q.x,0)/L.length,z:L.reduce((a,q)=>a+q.z,0)/L.length});break}}}return out}
function placeTick(dt){PL.t+=dt;if(PL.t<1||MS.cur)return;const h=PL.t;PL.t=0;const on=placeFind();st.pl=st.pl||{};
  for(const o of on){const id=o.k[0];if(!PL.on.some(q=>q.k[0]===id)){const s=msFree(o.x+1.2,o.z+1.2,.4);if(CITCFG&&CITCFG.spots)for(let i=0;i<3;i++){const q=[s[0],s[1]];q.pl=id;CITCFG.spots.push(q)}
      if(!st.pl[id]){st.pl[id]=1;Snd.chime(2);buzz(40);const v=$("sight");v.innerHTML="<b>"+o.k[2]+" "+o.k[1]+"</b><span>"+o.k[4]+"</span><em>Built by you · "+Object.keys(st.pl).length+" of 4 places</em>";v.classList.add("on");clearTimeout(sightShow.t);sightShow.t=setTimeout(()=>v.classList.remove("on"),8000);if(id==="stoa"&&SW&&!SW.verdict){SW.clock+=2;swayHud()}if(id==="square"&&ERA.life)lifeFame(14,true,1);save()}}}
  if(CITCFG&&CITCFG.spots)for(const o of PL.on)if(!on.some(q=>q.k[0]===o.k[0]))CITCFG.spots=CITCFG.spots.filter(s=>s.pl!==o.k[0]);PL.on=on;
  // a bench on its own is already a reason to sit down
  if(!PL.b||PL.bn!==placed.length){PL.bn=placed.length;PL.b=1;if(CITCFG&&CITCFG.spots){CITCFG.spots=CITCFG.spots.filter(s=>s.pl!=="b");placed.filter(p=>p.t==="bench"||p.t==="brazier"||p.t==="fountain").slice(0,6).forEach(p=>{const s=msFree(p.x+.9,p.z+.9,.35);s.pl="b";CITCFG.spots.push(s)})}}
  for(const o of on){const id=o.k[0],L=CITS.filter(c=>Math.hypot(c.x-o.x,c.z-o.z)<4.6&&c.state!=="held"&&c.state!=="down");if(id==="garden")for(const c of L)if(c.op<.3){const b=c.op;c.op=Math.min(.3,c.op+.011*h);if(SW&&SW.ops)SW.ops[c.i]=c.op;if(b<0&&c.op>=0||b<.29&&c.op>=.29){citSay(c,c.op>=.29?"I have changed my mind, I think. Nobody told me to.":"Hm. Perhaps it is not so simple.","pro",3.5);swayHud();save()}}
    if(id==="symp"&&L.length&&ERA.life){PL.c=(PL.c||0)+h*L.length;if(PL.c>70){PL.c=0;st.coins=(st.coins||0)+1;flash("🪙 Somebody left a coin by the fire");lifePurse();save()}}
    if(id==="stoa")for(const c of L)if(c.state==="stand"&&Math.random()<.05)citSay(c,["If that is so, then what about…","No, no. Start again from the beginning.","You did not answer what I asked!","Who built this? It’s pleasant here."][Math.random()*4|0],"",3)}}
function placeHint(){const n=placed.reduce((a,p)=>(a[p.t]=(a[p.t]||0)+1,a),{}),L=PLK.filter(k=>!(st.pl||{})[k[0]]&&k[0]!=="stoa"||k===PLK[0]&&!(st.pl||{}).stoa);let h=$("plH");if(!h){h=document.createElement("div");h.id="plH";h.style.cssText="max-width:94vw;background:#fff8e8f0;border:1.5px solid #8a5a2a;border-radius:14px;padding:6px 12px;font:14px/1.35 Georgia,serif;color:#2a1d16;text-align:center";$("buildUI").insertBefore(h,$("buildUI").firstChild)}
  const s=L.length?L.slice(0,2).map(k=>"<b>"+k[2]+" "+k[1]+"</b>: "+k[3].map(([t,c])=>(Math.min(c,n[t]||0)>=c?"✓ ":"")+(c>1?c+" × ":"")+PIECES[t].label.toLowerCase()).join(" + ")).join("<br>")+"<br><small>Close together</small>":"You have built all four places.";if(PL.hs!==s){PL.hs=s;h.innerHTML=s}}
// ======================= MOVES MADE IN BLENDER =======================
// blender/anim.py keys the moves on one skeleton and stores how far every bone turns from rest. Here they are laid on top of any figure's own
// walking and standing: whole body or from the waist up, mirrored or not, faded in and out. A figure with other proportions still points its limbs the same way.
const ANI={lib:null,q:[0,0,0,0].map(()=>new THREE.Quaternion()),v:new THREE.Vector3(),w:new THREE.Vector3(),m:new THREE.Matrix4(),D:[],W:[]};
fetch("m/anim.json").then(r=>r.json()).then(j=>{for(const n in j.clips){const c=j.clips[n],s=atob(c.q),b=new Uint8Array(s.length);for(let i=0;i<s.length;i++)b[i]=s.charCodeAt(i);c.q=new Int16Array(b.buffer)}
  const B=j.bones,sw=n=>n.startsWith("Left")?"Right"+n.slice(4):n.startsWith("Right")?"Left"+n.slice(5):n;j.mir=B.map(n=>B.indexOf(sw(n)));j.leg=B.map(n=>n==="Hips"||/Leg|Foot|Toe/.test(n));B.forEach((_,i)=>{ANI.D[i]=new THREE.Quaternion();ANI.W[i]=new THREE.Quaternion()});ANI.lib=j}).catch(e=>console.warn("anim",e));
function aniRig(o){if(o._ani)return o._ani;const L=ANI.lib;if(!L)return null;let sk=null;o.traverse(m=>{if(m.isSkinnedMesh&&!sk)sk=m.skeleton});if(!sk)return null;const P={},R={},r={o,b:[],R:[],A:[],sv:new Map(),st:0},sc=new THREE.Vector3();
  sk.bones.forEach((b,i)=>{const p=new THREE.Vector3(),q=new THREE.Quaternion();ANI.m.copy(sk.boneInverses[i]).invert().decompose(p,q,sc);P[b.name]=p;R[b.name]=q;r[b.name]=b});if(!P.Hips||!P.LeftLeg)return null;
  o.updateWorldMatrix(true,true);const a=r.LeftUpLeg.getWorldPosition(new THREE.Vector3()),c=r.LeftLeg.getWorldPosition(new THREE.Vector3());r.bw=a.distanceTo(c)/P.LeftUpLeg.distanceTo(P.LeftLeg);r.kk=(P.Hips.y-(P.LeftFoot.y+P.RightFoot.y)/2)/(L.hip-.08);r.K=r.bw*r.kk;
  const kid={LeftArm:"LeftForeArm",LeftForeArm:"LeftHand",RightArm:"RightForeArm",RightForeArm:"RightHand",LeftUpLeg:"LeftLeg",LeftLeg:"LeftFoot",RightUpLeg:"RightLeg",RightLeg:"RightFoot"};
  L.bones.forEach((n,i)=>{r.b[i]=r[n]||null;r.R[i]=R[n]||new THREE.Quaternion();const q=new THREE.Quaternion();if(kid[n]&&P[kid[n]])q.setFromUnitVectors(P[kid[n]].clone().sub(P[n]).normalize(),new THREE.Vector3(...L.dir[n]));r.A[i]=q.multiply(r.R[i])});for(const s of["Left","Right"]){const h=L.bones.indexOf(s+"Hand"),f=L.bones.indexOf(s+"ForeArm");if(P[s+"Hand"])r.A[h]=r.A[f].clone().multiply(r.R[f].clone().invert()).multiply(r.R[h])}
  const hp=r.Hips.parent,wo=o.getWorldQuaternion(new THREE.Quaternion());r.pq=wo.clone().invert().multiply(hp.getWorldQuaternion(new THREE.Quaternion()));const os=o.getWorldScale(sc).x;r.hipO=P.Hips.clone().multiplyScalar(r.bw/os);r.hipO.y=r.K*L.hip/os;r.hip0=hp.worldToLocal(o.localToWorld(r.hipO.clone()));r.hipK=r.K/hp.getWorldScale(sc).x;r.rq=r.R[0];
  for(const n of["LeftForeArm","LeftHand","RightForeArm","RightHand"])r[n].p0=r[n].position.clone();return o._ani=r}
// how far the hips stand from the figure's own origin, in the world's size
function aniHip(r,g,out){return out.copy(r.hipO).applyQuaternion(r.o.quaternion).multiplyScalar(r.o.scale.x).add(r.o.position).multiplyScalar(g.scale.x)}
function aniRest(r){if(!r.sv.size)return;for(const[b,s]of r.sv){if(b.quaternion.equals(s.s))b.quaternion.copy(s.q);if(s.p&&b.position.equals(s.ps))b.position.copy(s.p)}r.sv.clear();if(r.st){r.st=0;for(const n of["LeftForeArm","LeftHand","RightForeArm","RightHand"])r[n].position.copy(r[n].p0)}}
function aniFrame(c,t){const f=c.loop?((t*ANI.lib.fps)%c.n+c.n)%c.n:Math.max(0,Math.min(c.n-1,t*ANI.lib.fps)),i=Math.floor(f);return[i,c.loop?(i+1)%c.n:Math.min(c.n-1,i+1),f-i]}
const aniLen=n=>{const c=ANI.lib&&ANI.lib.clips[n];return c?(c.loop?c.n:c.n-1)/ANI.lib.fps:0};
function aniPose(r,name,t,w,o){const L=ANI.lib,c=L&&L.clips[name];if(!c||w<=0)return;const[i,j,u]=aniFrame(c,t),N=L.bones.length,mir=o&&o.m,up=o&&o.up,lo=1/9999,q0=ANI.q[0],q1=ANI.q[1];
  for(let b=0;b<N;b++){const s=mir?L.mir[b]:b,p=(i*N+s)*4,k=(j*N+s)*4,D=ANI.D[b];q0.set(c.q[p]*lo,c.q[p+1]*lo,c.q[p+2]*lo,c.q[p+3]*lo);q1.set(c.q[k]*lo,c.q[k+1]*lo,c.q[k+2]*lo,c.q[k+3]*lo);D.copy(q0).slerp(q1.normalize(),u).normalize();if(mir)D.set(D.x,-D.y,-D.z,D.w);
    const W=ANI.W[b].copy(D).multiply(r.A[b]),B=r.b[b];if(!B||up&&L.leg[b])continue;q0.copy(L.par[b]<0?r.pq:ANI.W[L.par[b]]).invert().multiply(W);let s0=r.sv.get(B);if(!s0)r.sv.set(B,s0={q:B.quaternion.clone(),s:new THREE.Quaternion()});B.quaternion.slerp(q0,w);s0.s.copy(B.quaternion);
    if(b===0){const h=c.h,v=ANI.v.set((h[i*3]*(1-u)+h[j*3]*u)*(mir?-1:1),h[i*3+1]*(1-u)+h[j*3+1]*u,h[i*3+2]*(1-u)+h[j*3+2]*u).multiplyScalar(r.hipK).applyQuaternion(q1.copy(r.pq).invert()).add(r.hip0);if(!s0.p)s0.p=B.position.clone();B.position.lerp(v,w);s0.ps=(s0.ps||new THREE.Vector3()).copy(B.position)}}
  if(c.st){const s=1+(c.st[i]*(1-u)+c.st[j]*u-1)*w;if(s>1.005||r.st){r.st=1;for(const n of["LeftForeArm","LeftHand","RightForeArm","RightHand"])r[n].position.copy(r[n].p0).multiplyScalar(s)}}}
// where the carried body's hips are and how it lies, in the lifter's own space
function aniObj(name,t,mir,p,q){const c=ANI.lib.clips[name],[i,j,u]=aniFrame(c,t),a=i*7,b=j*7,O=c.o;p.set(O[a]*(1-u)+O[b]*u,O[a+1]*(1-u)+O[b+1]*u,O[a+2]*(1-u)+O[b+2]*u);q.set(O[a+3],O[a+4],O[a+5],O[a+6]);const k=ANI.q[2].set(O[b+3],O[b+4],O[b+5],O[b+6]);q.slerp(k,u);if(mir){p.x*=-1;q.set(q.x,-q.y,-q.z,q.w)}}
// a move by itself on top of a figure: blows, falls. Fades at both ends; the legs give way to walking as soon as the figure walks
const AONE=[];
function aniOnce(o,name,opt){const r=o&&aniRig(o);if(!r)return null;for(let i=AONE.length-1;i>=0;i--)if(AONE[i].r===r)AONE.splice(i,1);const a=Object.assign({r,name,t:0,sp:1,fi:.07,fo:.18},opt||{});AONE.push(a);return a}
function aniTick(dt){for(const a of AONE)aniRest(a.r);for(let i=AONE.length-1;i>=0;i--){const a=AONE[i],L=aniLen(a.name);a.t+=dt*a.sp;if(a.t>=L||a.back&&a.t<=0){AONE.splice(i,1);a.end&&a.end();continue}const w=Math.min(1,(a.t-(a.t0||0))/(a.fi||.001),a.back?a.t/.12:(L-a.t)/a.fo);const mv=a.pl?Math.min(1,plMove/1.2):0;if(mv<1)aniPose(a.r,a.name,a.t,w*(1-mv),{m:a.m});if(mv>0)aniPose(a.r,a.name,a.t,w*mv,{m:a.m,up:1});a.on&&a.on(a.t,w)}}
// ======================= LIFT AND THROW =======================
// Pick anybody up over your head, carry them (slowly), put them down or throw them. Townspeople, the crowd, the thinkers and other players.
const LF={h:null,fly:[],down:[],t:0,things:[],bits:[]};
const lfPos=(o,x,y,z,r,tilt)=>{o.X=x;o.Y=y;o.Z=z;o.R=r;o.T=tilt};
function lfSet(o){const c=o.c;if(o.k===0){c.x=o.X;c.z=o.Z;c.g.rotation.order="YXZ";c.g.position.set(o.X,o.Y,o.Z);c.g.rotation.set(o.T,o.R,0)}else if(o.k===1){c.air=[o.X,o.Y,o.Z,o.R,o.T]}else if(o.k===5){c.x=o.X;c.z=o.Z;c.g.position.set(o.X,o.Y,o.Z);c.g.rotation.set(o.T*.25,o.R,0)}else if(o.k===6){c.x=o.X;c.z=o.Z;c.air=[o.X,o.Y,o.Z,o.R,o.T,o.q||null]}else if(o.k===3){c.g.rotation.order="YXZ";c.g.position.set(o.X,o.Y,o.Z);c.g.rotation.set(o.T,o.R,0);c.v=0}}
function liftDo(){if(LF.h){liftThrow(1);return}if(mode!=="walk"||performance.now()<LF.t||LF.lock>0)return;const t=handTarget(1);if(!t){flash("Nobody close enough to lift");return}if(t.k===4){MS.cur.grab();return}const o={k:t.k,c:t.c,t:0,y0:floorAt(t.x,t.z),x0:t.x,z0:t.z};if(t.k===2){if(t.c.pose===2)return;mpSend({k:"lf",to:t.c.id})}
  if(t.k===0){const c=t.c;if(c.mate){c.mate.mate=null;c.mate.state="stand";c.mate.wait=2;c.mate=null}c.state="held";citAct(c,ANI.lib?"idle":"walk");if(!ANI.lib&&c.acts.walk)c.acts.walk.timeScale=2.4;citSay(c,["Hey! Put me down!","What are you doing?!","I am not a sack of grain!"][c.i%3],"con",2.6);if(ERA.life){const m=lifeMem(c);m.wrong=1;lifeDeed("push",c);lifeOp(c,-.2);lifeSeen(c,-.04,7,"😯")}}
  if(t.k===3){const n=t.c;if(!n.home)n.home=[n.g.position.x,n.g.position.z,n.g.rotation.y];n.walk=null;play(n,"talk",.2);flash("“"+({socrates:"Ah. So this is what it is to be carried away by an argument.",euthyphro:"Unhand me! This is impious!",guard:"You are so arrested."}[n.id]||"Put me down, please.")+"”")}
  if(t.k===6){c0(t.c)}
  LF.h=o;lfBegin(o);buzz(20);if(ERA.life&&t.k<4)wayAdd("fist",1);handLabel()}
// ---- which way to carry: by what it is, by what they think of you, and never the same twice running ----
const LFS={over:["ride_over_swim","ride_over_stiff","ride_over_super"],pig:["ride_pig_hug","ride_pig_point","ride_pig_sleep","ride_pig_gallop"],shoulder:["ride_shoulder_beat","ride_shoulder_limp","ride_shoulder_bored"],cradle:["ride_cradle_cross","ride_cradle_hug","ride_cradle_kick"],under:["ride_under_run","ride_under_droop","ride_under_chin"]};
const LFG=/super|wave|hug|chin|bored/,LFB=/swim|beat|kick|run/;   // rides for somebody who likes you, and for somebody who does not
const lfRnd=a=>a[Math.random()*a.length|0];
function lfPick(o){const L=o.k===5?["hug","jsh","head"]:o.old?["cradle","cradle","pig"]:o.op>.2?["cradle","pig","over","pig","shoulder"]:o.op<-.1?["under","shoulder","over","under"]:["over","shoulder","pig","under","cradle"];let n=LF.next||lfRnd(L);for(let i=0;i<6&&n===LF.last&&!LF.next;i++)n=lfRnd(L);LF.next=null;return LF.last=n}
function lfRide(o){const L=LFS[o.st];if(!L)return null;const liked=o.op>.2,G=L.filter(n=>(liked?LFG:LFB).test(n)),P=G.length&&Math.random()<.65?G:L;let n=lfRnd(P);for(let i=0;i<5&&n===o.ride;i++)n=lfRnd(L);return n}
function lfBody(o){const c=o.c;return o.k===0?c.o:o.k===3?c.c:o.k===6?c.o:o.k===1&&o.a?o.a.o:null}
function lfBegin(o){o.an=0;if(!ANI.lib||o.k===2||!aniRig(player.c)){Snd.thud();return}const c=o.c;o.op=o.k===0?c.op||0:o.k===3?.1:Math.random()*.8-.4;o.old=/elder/.test((c.model||c.n||"")+"")||o.k===6&&c.lying!==undefined;
  if(o.k===1){o.a=msActor("cit_"+THR.names[c.m],0,c.x+c.ox,c.z+c.oz,a=>{a.g.scale.setScalar(c.h);a.o.traverse(m=>{if(m.isMesh)m.material.color.setHex(c.c)})});o.a.crowd=1;MS.A.pop();LF.guest.push(o.a);if(THR.names[c.m]==="elder")o.old=1}
  o.an=1;o.st=lfPick(o);o.m=Math.random()<.5;o.sp=.92+Math.random()*.22;if(o.old)o.sp=.8;o.ph="lift";o.pt=0;o.ride=null;o.rt=0;o.rs=1;o.w0=Math.random()*3;aniOnce.cur=null;for(let i=AONE.length-1;i>=0;i--)if(AONE[i].pl)AONE.splice(i,1);
  facing=Math.atan2(o.x0-st.px,o.z0-st.pz);{const d=Math.hypot(o.x0-st.px,o.z0-st.pz);o.go=Math.max(0,d-.7)}const g=o.k===5?o.c.g:null;if(g){const b=new THREE.Box3().setFromObject(g);o.hh=(b.max.y-b.min.y)/2;o.q0=g.quaternion.clone()}LF.lock=9}
function liftThrow(hard){const o=LF.h;if(!o)return;if(o.an){if(o.ph==="throw"||o.ph==="put"||o.ph==="lift"&&o.pt<.5&&hard)return;if(o.ph==="lift"&&hard){o.wait=1;return}o.ph=hard?"throw":"put";o.pt=hard?0:Math.min(o.ph2||.84,.84);LF.lock=9;if(hard&&o.k===0)setTimeout(()=>citSay(o.c,lfRnd(o.op>.2?["Higher! Higher!","Wheeee!","For Athenaaa!".replace("Athena",ERA.life?"Athena":"wisdom")]:["Aaaaah!","Not agaaain!","I will remember thiiis!","Nooooo!"]),"con",1.6),380);return}
  LF.h=null;LF.t=performance.now()+350;const a=facing,v=hard?5.6:.9,vy=hard?4.3:.4;if(o.k===2)mpSend({k:"th",to:o.c.id,a:+a.toFixed(2),h:hard?1:0});else{Object.assign(o,{vx:Math.sin(a)*v,vz:Math.cos(a)*v,vy,hard,t:0});LF.fly.push(o)}
  if(hard){plAct("push",a);Snd.step();if(o.k===0)citSay(o.c,"Aaaaah!","con",1.6)}handLabel()}
// ---- one frame of the pair: the lifter's clip says where the other body is ----
const _lp=new THREE.Vector3(),_lq=new THREE.Quaternion(),_lh=new THREE.Vector3(),_lf=new THREE.Quaternion(),_lY=new THREE.Vector3(0,1,0),_l1=new THREE.Vector3(),_l2=new THREE.Quaternion(),_l3=new THREE.Quaternion(),lfS=u=>{u=Math.max(0,Math.min(1,u));return u*u*(3-2*u)};
function lfGrp(o){return o.k===0||o.k===3||o.k===5||o.k===6?o.c.g:o.a&&o.a.o?o.a.g:null}
function lfPlace(o,p,q){const g=lfGrp(o);o.q=(o.q&&o.q.isQuaternion?o.q:new THREE.Quaternion()).copy(q);const r=g&&o.k!==5&&lfBody(o)&&aniRig(lfBody(o));if(r)aniHip(r,g,_lh);else _lh.set(0,o.k===5?0:.7,0);_lh.applyQuaternion(q);o.X=p.x-_lh.x;o.Y=p.y-_lh.y;o.Z=p.z-_lh.z;o.px=p.x;o.py=p.y;o.pz=p.z;lfShow(o)}
function lfShow(o){o.T=0;const g=lfGrp(o);if(o.k===1){o.c.air=[o.X,o.Y,o.Z,o.R||0,0];o.c.hid=g?1:0;if(g){o.a.x=o.X;o.a.z=o.Z}}else if(o.k===0||o.k===5||o.k===6){o.c.x=o.k===5?o.X:o.px;o.c.z=o.k===5?o.Z:o.pz;if(o.k===6)o.c.air=[o.X,o.Y,o.Z,0,0,o.q]}if(g){g.position.set(o.X,o.Y,o.Z);g.quaternion.copy(o.q)}if(o.k===3)o.c.v=0}
function lfRideTick(o,dt,k){const b=lfBody(o),r=b&&aniRig(b);if(!r)return;aniRest(r);if(!o.ride){o.ride=LF.nr||lfRide(o);LF.nr=null;o.rn=null;o.rs=.9+Math.random()*.25;o.rm=Math.random()<.5}o.rt+=dt*o.rs;o.ch=(o.ch==null?2.5+Math.random()*3:o.ch)-dt;if(o.ch<0&&k>=1){o.rp=o.ride;o.ride=lfRide(o);o.rx=0;o.ch=3+Math.random()*4;if(o.k===0&&Math.random()<.5&&o.c.bubT<=0)citSay(o.c,lfRnd(o.op>.2?["I can see the harbour!","Left here, please.","This is the life."]:["My arms are asleep.","People are staring.","Is this philosophy?","I had plans today."]),"con",2.4)}
  if(k<1)aniPose(r,"ride_grab",o.pt,1);if(o.rp&&o.rx<1){o.rx+=dt*2.5;aniPose(r,o.rp,o.rt,1,{m:o.rm});aniPose(r,o.ride,o.rt,lfS(o.rx),{m:o.rm})}else aniPose(r,o.ride,o.rt,k,{m:o.rm})}
// ---- the hands take hold of the body itself, whoever it is: bones between which to hold, how thick it is there, from which side ----
const LFH={over:{Left:[["Spine","neck"],.11,[0,-1,0]],Right:[["LeftLeg","RightLeg","LeftUpLeg","RightUpLeg"],.075,[0,-1,0]]},shoulder:{Left:[["LeftLeg","RightLeg"],.06,[.5,-.6,.6]],Right:[["LeftLeg","RightLeg","LeftUpLeg","RightUpLeg"],.075,[0,-.35,1]]},cradle:{Left:[["Spine","Spine01"],.11,[0,-1,.3]],Right:[["LeftLeg","RightLeg","LeftUpLeg","RightUpLeg"],.075,[0,-1,.2]]},under:{Right:[["Spine02","Hips"],.1,[0,-1,.1]]},pig:{Left:[["LeftUpLeg","LeftLeg"],.07,[.3,-1,0]],Right:[["RightUpLeg","RightLeg"],.07,[-.3,-1,0]]}},_g1=new THREE.Vector3(),_g2=new THREE.Vector3(),_g3=new THREE.Vector3();
function lfGrip(o,R,w){const G=LFH[o.st],b=lfBody(o),r=b&&aniRig(b);o.grip=0;if(!G||!r||w<=0)return;b.updateWorldMatrix(true,true);player.c.updateWorldMatrix(true,true);const both=G.Left&&G.Right;
  for(const s in G){const H=o.m&&o.st!=="pig"?(s==="Left"?"Right":"Left"):s,g=G[s],d=g[2],mx=o.m&&o.st!=="pig"?-1:1;_g1.set(0,0,0);for(const n of g[0])_g1.addScaledVector(r[n].getWorldPosition(_g2),1/g[0].length);_g3.set(d[0]*mx,d[1],d[2]).normalize().applyQuaternion(_lf.setFromAxisAngle(_lY,facing));_g1.addScaledVector(_g3,g[1]*r.K);
    const A=R[H+"Arm"],F=R[H+"ForeArm"],N=R[H+"Hand"];A.getWorldPosition(_g2);const D=_g2.distanceTo(_g1),L=_g2.distanceTo(F.getWorldPosition(_g3))+_g3.distanceTo(N.getWorldPosition(_g2)),k=Math.min(1.5,D*1.03/L);if(k>1){const q=1+(k-1)*w;F.position.multiplyScalar(q);N.position.multiplyScalar(q);R.st=1;A.updateWorldMatrix(false,true)}
    const e=H==="Left"?1:-1;_g3.set(e*(o.st==="pig"?.9:1),o.st==="over"?.1:-.7,o.st==="pig"?-.7:-.2).applyQuaternion(_lf);armTo(player.c,H,_g1,_g3,w);if(w>.99)o.grip=Math.max(o.grip,N.getWorldPosition(_g2).distanceTo(_g1))}}
// ---- nobody lies in the ground: the lowest point of the skin rests on it ----
const _lo=new THREE.Vector3();
function aniLow(r){if(!r.lo){r.lo=[];r.o.traverse(m=>{if(!m.isSkinnedMesh)return;const n=m.geometry.attributes.position.count,s=Math.max(1,n/420|0),L=[];for(let i=0;i<n;i+=s)L.push(i);r.lo.push([m,L])})}r.o.updateWorldMatrix(true,false);r.o.updateMatrixWorld(true);let y=1e9;for(const[m,L]of r.lo){const P=m.geometry.attributes.position;for(const i of L){_lo.fromBufferAttribute(P,i);m.boneTransform(i,_lo);_lo.applyMatrix4(m.matrixWorld);if(_lo.y<y)y=_lo.y}}return y}
function lfPair(o,dt){const R=aniRig(player.c),C=ANI.lib.clips,g=player.g,lift="lift_"+o.st,car="carry_"+o.st,thr="throw_"+o.st,up=C[lift].up,gr=C[lift].grab;aniRest(R);let nm=lift,t;const M={m:o.m};
  if(o.ph==="lift"&&o.go>0){const k=Math.min(o.go,dt*4.2);o.go-=k;const q=collide(st.px+Math.sin(facing)*k,st.pz+Math.cos(facing)*k,.3);st.px=q[0];st.pz=q[1];g.position.x=q[0];g.position.z=q[1];if(o.go>.25)dt*=.35}
  if(o.ph==="lift"){const v=o.pt<gr?1.15:o.pt<.44?.9:1;const b=o.pt;o.pt+=dt*o.sp*v;if(b<gr&&o.pt>=gr){Snd.step();buzz(12)}if(b<up&&o.pt>=up){Snd.thud();buzz(25)}t=o.pt;aniPose(R,lift,t,Math.min(1,t/.08),M);if(t>up+.06)LF.lock=0;if(t>=aniLen(lift)){o.ph="carry";o.pt=0;if(o.wait){liftThrow(1)}}}
  if(o.ph==="carry"){o.pt+=dt;t=o.pt;nm=car;const mv=Math.min(1,plMove/1.1);if(mv<1)aniPose(R,car,t,1-mv,M);aniPose(R,car,t,1,{m:o.m,up:1})}
  if(o.ph==="put"){o.pt-=dt*1.15;t=Math.max(0,o.pt);nm=lift;aniPose(R,lift,t,1,M);if(t<=gr+.02){lfPutDone(o);aniOnce(player.c,lift,{t:gr,sp:-1,pl:1,m:o.m,fi:.001,fo:.001,back:1});return}}
  if(o.ph==="throw"){o.pt+=dt*(o.st==="cradle"?1.08:1);t=o.pt;nm=thr;aniPose(R,thr,t,1,M);if(t>=C[thr].rel){aniObj(thr,C[thr].rel,o.m,_lp,_lq);lfFrame(o,R,g,0);lfPlace(o,_lp,_lq);lfGo(o);aniOnce(player.c,thr,{t:C[thr].rel,t0:-1,pl:1,m:o.m,fi:.001,fo:.25,sp:.95});return}}
  aniObj(nm,t,o.m,_lp,_lq);
  if(o.ph==="carry"){// the load follows the hips through every step, a little late
    R.Hips.getWorldQuaternion(_l2);g.getWorldQuaternion(_l3).invert();_l2.premultiply(_l3).multiply(_l3.copy(R.rq).invert());const y=(R.Hips.getWorldPosition(_l1).y-g.position.y)/R.K-(ANI.lib.hip+ -.02),mv=Math.min(1,plMove/1.1);o.sy=(o.sy||0)+(y*mv-(o.sy||0))*Math.min(1,dt*16);o.sq=o.sq||new THREE.Quaternion();o.sq.slerp(_l3.identity().slerp(_l2,mv),Math.min(1,dt*12));_lp.y-=ANI.lib.hip;_lp.applyQuaternion(o.sq);_lp.y+=ANI.lib.hip+o.sy;_lq.premultiply(o.sq)}
  if(o.ph==="put")_lp.z+=.3*(1-lfS((t-.3)/.3));if(o.st==="over"&&o.ph!=="lift"){if(o.ph!=="put"){if(o.grip>.02)o.dy=Math.min(.12,(o.dy||0)+dt*.25);_lp.y-=o.dy||0}else if(o.dy)_lp.y-=o.dy*lfS((t-.6)/.25)}const early=o.ph==="lift"||o.ph==="put"?1-lfS((t-.42)/.2):0;lfFrame(o,R,g,early);
  if(o.ph==="lift"&&t<gr+.02&&!o.lay){// they are turned to face you and pulled in
    const u=lfS(t/gr),G=lfGrp(o);if(o.k===5){_lp.lerp(_l1.set(o.x0,o.y0,o.z0),1-u);_lq.slerp(_l2.copy(o.q0),1-u)}else{const b=lfBody(o),r=b&&aniRig(b);if(!o.gq){o.gq=G?G.quaternion.clone():new THREE.Quaternion();if(o.k===1)o.gq.setFromAxisAngle(_lY,o.c.r||0);o.gp=new THREE.Vector3();(r&&G?aniHip(r,G,o.gp):o.gp.set(0,.7,0)).applyQuaternion(o.gq);o.gp.x+=o.x0;o.gp.z+=o.z0;o.gp.y+=o.k===6&&G?G.position.y:o.y0}_l2.copy(o.gq);_l1.copy(o.gp);_lp.lerp(_l1,1-u);_lq.slerp(_l2,1-u)}}
  if(o.k===5&&o.st!=="head"){_l1.set(0,-o.hh*(1-early),0).applyQuaternion(_lq);_lp.add(_l1)}
  lfPlace(o,_lp,_lq);o.R=facing;if(o.k!==5)lfRideTick(o,dt,o.ph==="lift"?lfS((t-.4)/.3):o.ph==="put"?lfS((t-.35)/.25):1);{const w=o.ph==="lift"||o.ph==="put"?lfS((t-.62)/.2):o.ph==="throw"?1-lfS((t-C[thr].rel+.14)/.12):1;o.k===5?lfGripJar(o,R,w):lfGrip(o,R,w)}}
// from the lifter's space to the world; early on the other one stands at their own height
function lfFrame(o,R,g,early){_lf.setFromAxisAngle(_lY,facing);_lp.multiplyScalar(R.K);if(o.k!==5){const G=lfGrp(o),b=lfBody(o),r=b&&aniRig(b);if(r&&G&&early>0)_lp.y+=(aniHip(r,G,_lh).y-.56*R.K)*early;else if(r&&G&&(o.st==="over"))_lp.y+=.0}_lp.applyQuaternion(_lf).add(g.position);_lq.premultiply(_lf)}
function lfPutDone(o){LF.h=null;LF.t=performance.now()+350;LF.lock=.12;o.hard=0;o.T=0;const b=lfBody(o),r=b&&aniRig(b);if(r)aniRest(r);o.X=o.px;o.Z=o.pz;if(o.k===5){o.X=o.c.x;o.Z=o.c.z}o.R=facing+Math.PI;o.q=null;o.Y=floorAt(o.X,o.Z);lfEnd(o);if(o.k===0&&o.op>.2)citSay(o.c,"Thank you, I suppose.","pro",2);handLabel()}
function lfEnd(o){const c=o.c,y=floorAt(o.X,o.Z);if(o.k===0){c.x=o.X;c.z=o.Z;c.g.rotation.order="YXZ";c.g.rotation.set(0,o.R,0);c.g.position.set(o.X,y,o.Z);c.state="stand";c.wait=o.hard?.6:1}else if(o.k===1){c.air=null;c.hid=0;lfAway(c,o);if(o.a){const i=LF.guest.indexOf(o.a);if(i>=0)LF.guest.splice(i,1);scene.remove(o.a.g);if(o.a.bub)o.a.bub.remove()}}else if(o.k===5){c.x=o.X;c.z=o.Z;c.g.rotation.set(0,o.R,0);c.g.position.set(o.X,y,o.Z)}else if(o.k===6){c.x=o.X;c.z=o.Z;c.air=null;c.r=o.R;c.put=1;c.g.rotation.order="XYZ"}else{c.g.rotation.order="YXZ";c.g.rotation.set(0,o.R,0);lfHome(c,o);if(c.id&&ERA.key==="school")homeNote(c.id,o.hard?(Math.hypot(o.X,o.Z+2)<3.2?"fountain":"throw"):"put")}}
// ---- let go: a flight of its own for each throw ----
function lfGo(o){LF.h=null;LF.t=performance.now()+450;LF.lock=.22;const a=facing,S={over:[5.4,4.2],pig:[4.3,3.2],shoulder:[4.2,4.6],cradle:[3.4,6],under:[6.6,3.2],hug:[4,4.6],jsh:[6.4,4],head:[6.2,3.8]}[o.st],k=.92+Math.random()*.16;Object.assign(o,{vx:Math.sin(a)*S[0]*k,vz:Math.cos(a)*S[0]*k,vy:S[1]*k,hard:1,t:0,dir:a});
  o.fl=o.k===5?null:o.st==="under"?lfRnd(["fly_super","fly_super","fly_flail"]):lfRnd(["fly_flail","fly_flail","fly_ball","fly_super"]);o.fm=Math.random()<.5;const sd=Math.random()<.5?-1:1;o.spin=o.fl==="fly_ball"?[9+Math.random()*3,0]:o.fl==="fly_super"?[0,0]:[(Math.random()*4-1.2),sd*(1.5+Math.random()*3.5)];LF.fly.push(o);Snd.step();watSndSafe(.25);buzz(30);handLabel()}
const watSndSafe=v=>{try{Snd.whoosh?Snd.whoosh():Snd.tick()}catch(e){}};
function lfFly(f,dt){f.t+=dt;f.vy-=12*dt;let nx=f.px+f.vx*dt,nz=f.pz+f.vz*dt;if(solAt(nx,nz,.2)||colliders.box.some(b=>nx>b[0]&&nx<b[1]&&nz>b[2]&&nz<b[3])){f.vx*=-.25;f.vz*=-.25;nx=f.px;nz=f.pz;if(!f.bump){f.bump=1;Snd.thud()}}
  _lp.set(nx,f.py+f.vy*dt,nz);_lq.copy(f.q);const c=Math.cos(f.dir),s=Math.sin(f.dir);
  if(f.fl==="fly_super"){_l3.setFromEuler(new THREE.Euler(Math.PI/2-Math.atan2(f.vy,Math.hypot(f.vx,f.vz)),f.dir,0,"YXZ"));_lq.slerp(_l3,Math.min(1,dt*9))}else{const sp=f.spin||[7,2];_l3.setFromAxisAngle(_l1.set(c,0,-s),sp[0]*dt);_lq.premultiply(_l3);_l3.setFromAxisAngle(_lY,sp[1]*dt);_lq.premultiply(_l3)}
  lfPlace(f,_lp,_lq);const b=f.k!==5&&lfBody(f),r=b&&aniRig(b);if(r){aniRest(r);f.rt+=dt;const u=lfS(f.t/.16);if(u<1&&f.ride)aniPose(r,f.ride,f.rt,1,{m:f.rm});aniPose(r,f.fl,f.t+f.w0,u,{m:f.fm})}
  if(!f.hit)for(const q of CITS)if(q!==f.c&&q.state!=="down"&&q.state!=="held"&&Math.hypot(q.x-nx,q.z-nz)<.6&&f.py<floorAt(nx,nz)+1.5){f.hit=1;citKnock(q,Math.atan2(f.vx,f.vz),4.5,true);citSay(q,"Oof!","con",1.5);Snd.thud();f.vx*=.6;f.vz*=.6;break}
  return f.py<=floorAt(nx,nz)+(f.k===5?.04:.2)&&f.vy<0}
const LFD={fly_super:["down_front","down_front","down_roll"],fly_flail:["down_back","down_front","down_back"],fly_ball:["down_roll","down_roll","down_back"]};
function lfDown(f){f.dn=LF.nd||lfRnd(LFD[f.fl]||["down_back"]);f.t=0;f.ds=.9+Math.random()*.25;f.qa=f.q.clone();f.dm=Math.random()<.5;f.sl=1;LF.down.push(f);const n=6;if(typeof dustAt==="function")for(let i=0;i<n;i++)dustAt(f.px,f.pz)}
function lfDownTick(f,dt){const L=aniLen(f.dn),b=lfBody(f),r=b&&aniRig(b),g=lfGrp(f);f.t+=dt*f.ds;const k=f.dn==="down_roll"?2.2:5;f.vx*=1-Math.min(1,dt*k);f.vz*=1-Math.min(1,dt*k);let qx=f.px+f.vx*dt*.6,qz=f.pz+f.vz*dt*.6;{const dx=qx-st.px,dz=qz-st.pz,d=Math.hypot(dx,dz)||.01;if(d<.85){const k=Math.min(.85-d,dt*2.4)/d;qx+=dx*k;qz+=dz*k}}const q=solPush(qx,qz,.22);const u=lfS(f.t/.11);_lq.copy(f.qa).slerp(_l2.setFromAxisAngle(_lY,f.dir),u);
  const w=watAt(q[0],q[1]);let hy=.7;if(r&&g)hy=aniHip(r,g,_lh).y;_lp.set(q[0],floorAt(q[0],q[1])+.2+(hy-.2)*u,q[1]);lfPlace(f,_lp,_lq);if(r){aniRest(r);if(u<1)aniPose(r,f.fl,f.w0,1,{m:f.fm});aniPose(r,f.dn,f.t,u*Math.min(1,(L-f.t)/.15),{m:f.dm});f.kz=r.K;const up=floorAt(q[0],q[1])+.012-aniLow(r);if(up>0){const g=lfGrp(f);g.position.y+=up;f.Y+=up;if(f.k===1)f.c.air[1]=f.Y;else if(f.k===6)f.c.air[1]=f.Y}}
  if(f.t>=L){if(r)aniRest(r);const z={down_front:.05,down_back:.32,down_roll:.8}[f.dn]*(f.kz||1);const e=solPush(q[0]+Math.sin(f.dir)*z,q[1]+Math.cos(f.dir)*z,.22);f.X=e[0];f.Z=e[1];f.R=f.dir;lfEnd(f);if(f.k===0)citSay(f.c,lfRnd(f.dn==="down_roll"?["Did everyone see that?!","Again!","And I land on my feet!"]:f.op>.2?["Ha! Again tomorrow?","My hat! Do I have a hat?","The view was good."]:["My back!","I felt like Icarus.","Do that again and I call the guard.","I taste sand.","Philosophers…"]),"con",2.4);return true}return false}
LF.guest=[];LF.lock=0;
function liftLand(o){const c=o.c;if(o.k===5)o.c.g.rotation.set(0,o.R||0,0);const w=watAt(o.X,o.Z);if(MS.cur&&MS.cur.noise&&o.hard)MS.cur.noise(o.X,o.Z);if(o.k===5&&o.hard&&w===null){thingBreak(c,o);return}if(w!==null){watSplash(o.X,w,o.Z,40,1.7,0,0);watRing(o.X,o.Z,1);watSnd(1)}else Snd.thud();
  if(o.an&&o.k!==5){lfDown(o);return}
  if(!o.hard){o.T=0;lfSet(o);if(o.k===0){c.g.rotation.x=0;c.state="stand";c.wait=1}else if(o.k===1){c.air=null;lfAway(c,o)}else if(o.k===5){c.g.rotation.x=0;c.g.position.y=floorAt(o.X,o.Z)}else if(o.k===6){c.air=null;c.r=o.R;c.put=1}else lfHome(c,o);return}
  o.t=0;o.y1=floorAt(o.X,o.Z);LF.down.push(o)}
function lfAway(p,o){p.x=o.X;p.z=o.Z;p.ox=p.oz=0;p.fy=null;p.r=o.R;p.away=1}
function lfHome(n,o){n.g.rotation.x=0;n.g.position.y=floorAt(o.X,o.Z);if(!n.home)return;if(Math.hypot(n.home[0]-o.X,n.home[1]-o.Z)>.4)n.walk={pts:[[n.home[0],n.home[1]]],i:0}}
function c0(a){a.put=0;if(a.onLift)a.onLift()}
// ---------- things: jars stand about the square; carry them, put them down, throw them and they break ----------
// a wine jar as they were: foot, belly, shoulder, neck, lip, two handles, black glaze with a meander left in the clay
function jarMake(){if(!LF.jar){const P=[[0,0],[.085,0],[.09,.018],[.05,.045],[.075,.09],[.135,.17],[.175,.27],[.188,.36],[.178,.44],[.14,.505],[.085,.55],[.062,.585],[.058,.66],[.066,.7],[.088,.715],[.092,.74],[.08,.752],[.055,.74],[.045,.69]].map(p=>new THREE.Vector2(p[0],p[1])),g=new THREE.LatheGeometry(P,28);
  const c=document.createElement("canvas");c.width=512;c.height=512;const x=c.getContext("2d");x.fillStyle="#c9713a";x.fillRect(0,0,512,512);for(let i=0;i<900;i++){x.fillStyle=`rgba(${Math.random()<.5?"255,190,120":"120,50,20"},${Math.random()*.09})`;x.fillRect(Math.random()*512,Math.random()*512,8+Math.random()*70,2+Math.random()*6)}
  // v runs by point along the outline, so bands are placed by height
  const V=h=>{let i=0;while(i<P.length-2&&P[i+1].y<h)i++;const a=P[i],b=P[i+1];return 512*(1-(i+(h-a.y)/Math.max(.001,b.y-a.y))/(P.length-1))},band=(a,b,k)=>{x.fillStyle=k||"#241612";x.fillRect(0,V(b),512,V(a)-V(b))};band(0,.045);band(.05,.13);band(.15,.165);band(.225,.24);band(.42,.435);band(.49,.66);band(.7,.74);
  const y0=V(.40),y1=V(.27),h=y1-y0,n=12,w=512/n;x.strokeStyle="#241612";x.lineWidth=5;for(let i=0;i<n;i++){const X=i*w;x.beginPath();x.moveTo(X,y1-4);x.lineTo(X,y0+4);x.lineTo(X+w*.78,y0+4);x.lineTo(X+w*.78,y1-h*.3);x.lineTo(X+w*.4,y1-h*.3);x.lineTo(X+w*.4,y0+h*.42);x.moveTo(X,y1-4);x.lineTo(X+w,y1-4);x.stroke()}
  const t=new THREE.CanvasTexture(c);t.encoding=THREE.sRGBEncoding;t.wrapS=THREE.RepeatWrapping;const m=new THREE.MeshStandardMaterial({map:t,roughness:.55,side:THREE.DoubleSide}),k=new THREE.MeshStandardMaterial({color:0x241612,roughness:.5}),G=new THREE.Group();G.add(new THREE.Mesh(g,m));for(const s of[1,-1])G.add(new THREE.Mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3([[.06,.68],[.115,.69],[.15,.64],[.15,.56],[.13,.5]].map(p=>new THREE.Vector3(p[0]*s,p[1],0))),16,.0135,8),k));G.traverse(q=>{if(q.isMesh){q.castShadow=true;q.receiveShadow=true;q.renderOrder=1}});LF.jar=G}return LF.jar.clone(true)}
function lfGripJar(o,R,w){const g=o.c.g,s=g.scale.x,P=o.st==="hug"?{Left:[.185,.3,.02],Right:[-.185,.22,.02]}:o.st==="jsh"?{Left:[.1,.1,.13],Right:[-.12,.5,.05]}:{Right:[-.17,.24,.03]};if(w<=0)return;_lf.setFromAxisAngle(_lY,facing);for(const n in P){const H=o.m?(n==="Left"?"Right":"Left"):n,p=P[n];_g1.set(p[0]*(o.m?-1:1)*s,p[1]*s,p[2]*s).applyQuaternion(_lf).add(g.position);lfReach(R,H,_g1,o.st==="head"?.2:-.6,-.2,w)}}
function lfReach(R,H,t,ey,ez,w){const A=R[H+"Arm"],F=R[H+"ForeArm"],N=R[H+"Hand"];player.c.updateWorldMatrix(true,true);A.getWorldPosition(_g2);const D=_g2.distanceTo(t),L=_g2.distanceTo(F.getWorldPosition(_g3))+_g3.distanceTo(N.getWorldPosition(_g2)),k=Math.min(1.5,D*1.03/L);if(k>1){const q=1+(k-1)*w;F.position.multiplyScalar(q);N.position.multiplyScalar(q);R.st=1;A.updateWorldMatrix(false,true)}_g3.set(H==="Left"?1:-1,ey,ez).applyQuaternion(_lf);armTo(player.c,H,t,_g3,w)}
function thingAdd(x,z,s){const p=msFree(x,z,.3),g=jarMake();g.scale.setScalar((s||.8)*.95);g.position.set(p[0],floorAt(p[0],p[1]),p[1]);g.rotation.y=x*3;scene.add(g);const o={g,x:p[0],z:p[1],hx:p[0],hz:p[1],s:s||.8};LF.things.push(o);return o}
function thingBreak(c,o){c.g.visible=false;c.gone=22;Snd.thud();setTimeout(()=>Snd.tick(),40);setTimeout(()=>Snd.tick(),110);const g=LF.sg||(LF.sg=new THREE.TetrahedronGeometry(.09)),m=LF.sm||(LF.sm=new THREE.MeshStandardMaterial({color:0xc8743c,roughness:.8,side:THREE.DoubleSide}));for(let i=0;i<13;i++){const q=new THREE.Mesh(g,m),a=Math.random()*6.28,v=.6+Math.random()*1.9;q.scale.set(1+Math.random(),.35,.7+Math.random());q.position.set(o.X,floorAt(o.X,o.Z)+.25,o.Z);q.castShadow=true;scene.add(q);LF.bits.push({q,vx:Math.cos(a)*v+(o.vx||0)*.3,vz:Math.sin(a)*v+(o.vz||0)*.3,vy:1+Math.random()*2,t:0,y:floorAt(o.X,o.Z)+.03})}
  if(ERA.life&&!MS.cur)for(const c of CITS)if(Math.hypot(c.x-o.X,c.z-o.Z)<5&&c.state!=="down"){citSay(c,["That was a good jar!","Are you mad?","My ears!"][Math.random()*3|0],"con",2);break}}
function thingTick(dt){for(let i=LF.bits.length-1;i>=0;i--){const b=LF.bits[i];b.t+=dt;if(b.q.position.y>b.y||b.vy>0){b.vy-=11*dt;b.q.position.x+=b.vx*dt;b.q.position.z+=b.vz*dt;b.q.position.y=Math.max(b.y,b.q.position.y+b.vy*dt);b.q.rotation.x+=dt*9;b.q.rotation.z+=dt*7}if(b.t>9){scene.remove(b.q);LF.bits.splice(i,1)}}for(const c of LF.things)if(c.gone>0){c.gone-=dt;if(c.gone<=0&&msDist(c.hx,c.hz)>9){c.x=c.hx;c.z=c.hz;c.g.position.set(c.x,floorAt(c.x,c.z),c.z);c.g.rotation.set(0,c.hx,0);c.g.visible=true}else if(c.gone<=0)c.gone=2}
  if(!LF.set&&T>6&&PROP.amphora&&ERA.jars){LF.set=1;ERA.jars.forEach(p=>thingAdd(p[0],p[1],p[2]))}}
function liftTick(dt){thingTick(dt);if(LF.lock>0&&!(LF.h&&LF.h.an&&LF.h.ph!=="carry"))LF.lock=Math.max(0,LF.lock-dt);aniTick(dt);for(const a of LF.guest)if(a.mixer)a.mixer.update(dt);const o=LF.h;
  if(o){o.t+=dt;const gone=o.k===2&&!MP.all[o.c.id]||mode!=="walk";if(gone||o.k===2&&o.t>7){if(o.k===2)LF.h=null,handLabel();else if(o.an){LF.lock=0;lfPutDone(o)}else liftThrow(0)}
    else if(o.an)lfPair(o,dt);else{const u=Math.min(1,o.t/.35),e=u*u*(3-2*u),y=player.g.position.y,k=Math.sin(o.t*11)*.05+Math.sin(o.t*6.3)*.03,hx=Math.cos(facing)*.68,hz=-Math.sin(facing)*.68;if(o.k!==2){lfPos(o,o.x0+(st.px-hx-o.x0)*e,o.y0+(y+1.36-o.y0)*e+k,o.z0+(st.pz-hz-o.z0)*e,facing-Math.PI/2,0);o.R=facing+Math.PI/2;o.T=1.5*e+k;if(o.k===5){o.X=o.x0+(st.px-o.x0)*e;o.Z=o.z0+(st.pz-o.z0)*e;o.T=0;o.Y-=.1}lfSet(o)}
      const c=player.c;_pd.set(0,1,0);for(const s of["Right","Left"]){const q=s==="Right"?-1:1,d=new THREE.Vector3(Math.cos(facing)*.22*q,1,-Math.sin(facing)*.22*q).normalize();plAim(c.getObjectByName(s+"Arm"),c.getObjectByName(s+"ForeArm"),d,e);plAim(c.getObjectByName(s+"ForeArm"),c.getObjectByName(s+"Hand"),new THREE.Vector3(0,1,0),e)}}}
  for(let i=LF.fly.length-1;i>=0;i--){const f=LF.fly[i];if(f.an){if(lfFly(f,dt)){LF.fly.splice(i,1);liftLand(f)}continue}f.t+=dt;f.vy-=12*dt;let nx=f.X+f.vx*dt,nz=f.Z+f.vz*dt;if(solAt(nx,nz,.2)||colliders.box.some(b=>nx>b[0]&&nx<b[1]&&nz>b[2]&&nz<b[3])){f.vx*=-.25;f.vz*=-.25;nx=f.X;nz=f.Z}f.X=nx;f.Z=nz;f.Y+=f.vy*dt;if(f.hard)f.R+=dt*5;
    if(f.hard)for(const c of CITS)if(c!==f.c&&c.state!=="down"&&c.state!=="held"&&Math.hypot(c.x-f.X,c.z-f.Z)<.6&&f.Y<floorAt(f.X,f.Z)+1.1&&!f.hit){f.hit=1;citKnock(c,Math.atan2(f.vx,f.vz),4.5,true);citSay(c,"Oof!","con",1.5);Snd.thud()}
    const g=floorAt(f.X,f.Z);if(!f.hard)f.T*=1-Math.min(1,dt*7);if(f.Y<=g+(f.hard?.12:0)&&f.vy<0){f.Y=g+(f.hard?.12:0);LF.fly.splice(i,1);liftLand(f)}else lfSet(f)}
  // they lie there for a moment, get up, and go back to what they were doing
  for(let i=LF.down.length-1;i>=0;i--){const f=LF.down[i];if(f.dn){if(lfDownTick(f,dt))LF.down.splice(i,1);continue}f.t+=dt;const u=Math.max(0,Math.min(1,(f.t-1.7)/.8)),e=u*u*(3-2*u);f.vx*=1-Math.min(1,dt*6);f.vz*=1-Math.min(1,dt*6);const q=solPush(f.X+f.vx*dt,f.Z+f.vz*dt,.22);f.X=q[0];f.Z=q[1];f.T=1.5*(1-e);f.Y=f.y1+.12*(1-e);lfSet(f);if(u>=1){LF.down.splice(i,1);const c=f.c;if(f.k===0){c.g.rotation.x=0;c.state="stand";c.wait=.6;citSay(c,["My back!","I felt like Icarus.","Do that again and I call the guard."][c.i%3],"con",2.4)}else if(f.k===1){c.air=null;lfAway(c,f)}else if(f.k===5)c.g.rotation.x=0;else if(f.k===6){c.air=null;c.r=f.R;c.put=1}else lfHome(c,f)}}
  // you yourself are being carried or thrown
  const M=MP;if(M.held){const a=M.all[M.held];M.ht0=(M.ht0||0)+dt;if(!a||M.ht0>7||JMP.v>0){M.held=null;JMP.y=1.2;JMP.v=1.5;M.safe=performance.now()+2500}else{const s=Math.cos(a.r)*.68,c=-Math.sin(a.r)*.68;st.px=a.x-s;st.pz=a.z-c;JMP.y=1.36;JMP.v=0;facing=a.r+Math.PI/2;player.g.position.set(st.px,floorAt(a.x,a.z)+1.36+a.j+Math.sin(T*11)*.05,st.pz);player.g.rotation.y=facing;M.lie=1.5;const r=player.c&&aniRig(player.c);if(r){aniRest(r);aniPose(r,"ride_over_swim",M.ht0,Math.min(1,M.ht0*5))}}}
  else if(M.air){const r=player.c&&aniRig(player.c);if(r){aniRest(r);aniPose(r,"fly_flail",T,1)}const q=collide(st.px+M.ax*dt,st.pz+M.az*dt,.3);st.px=q[0];st.pz=q[1];if(JMP.y<=0&&JMP.v===0){M.air=0;M.lieT=1.1;Snd.thud();buzz(50);const w=watAt(st.px,st.pz);if(w!==null)watSplash(st.px,w,st.pz,40,1.6,0,0)}}
  else if(M.lieT>0)M.lieT-=dt;else M.lie=Math.max(0,(M.lie||0)-dt*4);if(player&&(M.lie||player.g.rotation.x)){player.g.rotation.order="YXZ";player.g.rotation.x=M.lie||0}}
function handLabel(){const h=$("hitB"),p=$("pushB"),l=$("liftB");if(!h)return;const c=!!LF.h;document.body.classList.toggle('carry',c);h.style.display=c?"none":"";p.textContent=c?"⬇️":"✋";p.setAttribute("aria-label",c?"Put down":"Push");l.textContent=c?"🚀":"🙌";l.setAttribute("aria-label",c?"Throw":"Lift");l.classList.toggle("thr",c)}
// ======================= QUEST =======================
// The headline goal is what the systems ask of you (listen, make an idea yours, win the crowd); the story step is the small line.
// An idea you were handed is only half understood until you have used it rightly once on someone: then it is internalised.
// And the era's thinker has heard what you did, and says so when you next meet.
function questRaw(){const C=ERA.crisis;if(!C)return [];st.own=st.own||{};return st.cards.filter(k=>C.use[k]&&!st.own[k])}
function questText(){const C=ERA.crisis;if(!C||!CITS.length)return null;if(SW&&SW.verdict)return null;const heard=Object.keys(st.heard||{}).length;
  if(!st.cards.some(k=>C.use[k])){return heard<2?"👂 Listen in on people talking ("+heard+"/2)":null}
  const raw=questRaw();if(raw.length&&SW&&SW.clock>0&&swayOn()){const w=weakFor(raw[0]);return "💭 Try “"+CARDS[raw[0]].title+"” on "+(w&&w.name||"someone")}
  return SW?st.storyDone?"⚖ Win over the "+C.noun+" · "+SW.clock+" talks left":null:null}
function questOwn(k){st.own=st.own||{};if(st.own[k])return;st.own[k]=1;PROFILE.insight=(PROFILE.insight||0)+1;try{updInsight()}catch(e){}setTimeout(()=>{const v=$("voice");v.innerHTML="<b>Internalised</b>“"+CARDS[k].title+"” is yours now.<br><small>You have used it, not just heard it. +1 insight</small>";v.style.top=mode==="sway"?"7%":"30%";v.classList.add("on");clearTimeout(voiceT);voiceT=setTimeout(()=>v.classList.remove("on"),5000)},2400);save()}
function questRemark(n,s){try{const who=Object.keys(NPCOF)[0];if(NPCOF[who]!==n.id||!NODES[s])return s;st.rem=st.rem||{};const d=st.deeds||{},R=[];
    if(SW&&SW.verdict&&!st.rem.v){const f=(PROFILE.flags||{})[ERA.key]||{};R.push(["v",f.good?"So it went our way. They tell me that was your doing. You changed minds one at a time; there is no other way it is ever done.":"I heard how it ended. You tried to change minds one at a time. That it was not enough does not make it wrong."])}
    if(d.hit&&!st.rem.hit)R.push(["hit","They tell me you struck someone out there. Tell me honestly: did it prove your point?"]);
    if(d.bribe&&!st.rem.bribe)R.push(["bribe","Coins for voices, I hear. Then whose mind did you change? Not theirs."]);
    if(d.steal&&!st.rem.steal)R.push(["steal","A purse went missing near you. I ask nothing. Ask yourself."]);
    if((d.sorry||d.give)&&!st.rem.kind)R.push(["kind",d.sorry?"I heard you went back and asked someone’s pardon. That is rarer than cleverness.":"You have been generous out there, I hear. Good. People listen to those who have fed them."]);
    if((st.fame||0)>=50&&!st.rem.fame)R.push(["fame","They know your name here now. Take care what it comes to mean."]);
    if(!st.rem.past){const P=PROFILE.flags||{},ks=Object.keys(P).filter(k=>k!==ERA.key);if(ks.length){const g=ks.filter(k=>P[k].good).length;R.push(["past",g===ks.length?"You carry yourself like someone who has seen arguments won. Good. You will need that here.":g===0?"You look like someone who has watched things end badly before. Then you know what is at stake.":"You have seen it go both ways before, I think. Then you know nothing here is decided yet."])}}
    if(!R.length)return s;const r=R[0];st.rem[r[0]]=1;NODES.__rem={who,t:r[1],next:s};return "__rem"}catch(e){return s}}
// ===== discussions you can sit in on: two people arguing at a table (or a stall, or a well). You hear both sides and may put an idea in.
// No clock cost: listening is how you learn what an idea is good against. Backing someone makes a friend, and the one you beat remembers.
let TBL=null,tblNear=null;
function tableInit(){const b=document.createElement("button");b.id="act3";b.className="hidden";b.style.cssText="position:fixed;left:50%;bottom:calc(env(safe-area-inset-bottom) + 270px);transform:translateX(-50%);z-index:30;padding:10px 18px;border-radius:22px;border:1px solid #c9a24a;background:rgba(28,22,16,.92);color:#f2d28a;font:16px Marcellus,Georgia,serif";b.onclick=()=>tblNear&&tableOpen(tblNear);document.body.appendChild(b);
  const p=document.createElement("div");p.id="tblV";p.className="hidden";p.style.cssText="position:fixed;left:8px;right:8px;bottom:calc(env(safe-area-inset-bottom) + 8px);z-index:45;background:rgba(24,19,14,.96);border:1px solid #6b5630;border-radius:16px;padding:14px;color:#efe6d2;font:15px/1.4 Georgia,serif;max-height:62vh;overflow:auto";document.body.appendChild(p);
  const c=document.createElement("style");c.textContent="#act3.hidden,#tblV.hidden{display:none}#tblV .ln{margin:6px 0;padding:8px 10px;border-radius:10px;background:rgba(255,255,255,.06)}#tblV .ln b{color:#f2d28a;font-weight:normal;display:block;font-size:12px;letter-spacing:.04em}#tblV button{display:block;width:100%;margin-top:8px;padding:11px;border-radius:12px;border:1px solid #6b5630;background:#2a2118;color:#efe6d2;font:15px Georgia,serif;text-align:left}#tblV button small{display:block;color:#b8a988}";document.head.appendChild(c)}
function tableTick(){if(!$("act3"))tableInit();let near=null;if(mode==="walk"&&!TBL&&ERA.crisis&&ERA.crisis.claims)for(const c of CITS){if(c.state!=="chat"||!c.mate||c.mate.state!=="chat")continue;st.tbl=st.tbl||{};const k=Math.min(c.i,c.mate.i)+"_"+Math.max(c.i,c.mate.i);if(st.tbl[k])continue;const mx=(c.x+c.mate.x)/2,mz=(c.z+c.mate.z)/2;if(Math.hypot(mx-st.px,mz-st.pz)<2.7){near=c;break}}
  tblNear=near;const b=$("act3");b.classList.toggle("hidden",!near);if(near)b.textContent="💬 Join "+(near.name||"them")+" & "+(near.mate.name||"friend");
  if(TBL){TBL.a.wait=TBL.b.wait=20;if(Math.hypot(TBL.a.x-st.px,TBL.a.z-st.pz)>5)tableClose()}}
function tableOpen(a){const b=a.mate,C=ERA.crisis,cl=C.claims[(a.i+b.i)%C.claims.length],u=C.use[cl.weak]||{};TBL={a,b,cl};
  citSay(a,"💬","emo",6);citSay(b,"🤔","emo",6);citFace(a,st.px,st.pz,1,9);
  const held=st.cards.filter(k=>C.use[k]);let h="<div class='ln'><b>"+(a.name||"One").toUpperCase()+"</b>"+cl.t+"</div><div class='ln'><b>"+(b.name||"The other").toUpperCase()+"</b>"+(u.ask||"I’m not sure that holds.")+"</div>";
  if(!held.length)h+="<div class='ln'><b>YOU</b>You have nothing to add yet. But you hear what the question does to the claim.</div>";
  held.forEach(k=>{h+="<button data-k='"+k+"'>Back "+(b.name||"them")+" with “"+CARDS[k].title+"”<small>"+(C.use[k].fits||"")+"</small></button>"});
  h+="<button data-k='__a'>Take "+(a.name||"the first one")+"’s side<small>agree, and make a friend the easy way</small></button><button data-k='__l'>Just listen<small>and remember what was said</small></button>";
  const p=$("tblV");p.innerHTML=h;p.classList.remove("hidden");$("act3").classList.add("hidden");p.querySelectorAll("button").forEach(x=>x.onclick=()=>tablePlay(x.dataset.k))}
function tablePlay(k){const T=TBL;if(!T)return;const {a,b,cl}=T,C=ERA.crisis,key=Math.min(a.i,b.i)+"_"+Math.max(a.i,b.i);st.tbl[key]=1;(st.heard=st.heard||{})["tbl"+key]=1;let out;
  if(k==="__l"){out="You listen. Neither gives way, but you know now what “"+((CARDS[cl.weak]||{}).title||"that idea")+"” is good against.";citSay(a,"…","emo",2)}
  else if(k==="__a"){lifeOp(a,0.25);lifeOp(b,-0.15);citSay(a,"🙂","emo",3);citSay(b,"🙄","emo",3);out=(a.name||"They")+" is pleased to have you on their side. "+(b.name||"The other")+" is not. Nobody learned anything.";try{wayAdd("bene",1)}catch(e){}}
  else if(k===cl.weak){lifeOp(b,0.45);lifeOp(a,0.3);citSay(a,"💡","emo",3.5);citSay(b,"👏","emo",3.5);try{citAct(b,"cheer")}catch(e){}lifeSeen(a,0.06,7,"👀");try{questOwn(k)}catch(e){}try{lifeFame(4,true,1)}catch(e){}try{wayAdd("quest",1)}catch(e){}try{Snd.win&&Snd.win()}catch(e){}
    out="<b style='color:#f2d28a'>YOU</b> "+cl.you+"<div class='ln'><b>"+(a.name||"").toUpperCase()+"</b>"+cl.win+"</div>The tables nearby have gone quiet to listen."}
  else{lifeOp(a,-0.1);lifeOp(b,-0.1);citSay(a,"🤨","emo",3);citSay(b,"🤨","emo",3);out="They both look at you. “"+((C.use[k]||{}).fits||"That")+"” — that is not what they are arguing about. "+(b.name||"The other")+" had it nearer: "+((C.use[cl.weak]||{}).ask||"")}
  save();try{updateGoal()}catch(e){}const p=$("tblV");p.innerHTML="<div class='ln'>"+out+"</div><button>Leave them to it</button>";p.querySelector("button").onclick=tableClose}
function tableClose(){if(TBL){TBL.a.wait=TBL.b.wait=rnd(3,6)}TBL=null;$("tblV").classList.add("hidden")}
// ---- the market: citizens who keep a stall stand behind it, call out their wares and sell you what is on the table ----
// Every stall() records itself in STALLS. Once the citizens have spawned, the nearest ones are given a stall (about one in three),
// walk to the back of it and stay there. Their goods are the era's life.goods that are not drinks, one kind per stall.
const MK={done:false,t:0,callT:4,sellers:[]};
function marketAssign(){MK.done=true;const L=ERA.life;if(!L||!L.goods||!STALLS.length)return;
  const goods=L.goods.filter(g=>g[2]==="").sort((a,b)=>/fig|fruit|olive|date|orange|apple/i.test(b[0])-/fig|fruit|olive|date|orange|apple/i.test(a[0]));if(!goods.length)return;const n=Math.min(STALLS.length,Math.max(1,Math.floor(CITS.length/3)));const free=CITS.slice();
  STALLS.slice(0,n).forEach((s,k)=>{const [x,z,r]=s,bx=x-Math.sin(r)*1.25,bz=z-Math.cos(r)*1.25;let best=null,bd=1e9;
    for(const c of free){const d=Math.hypot(c.x-bx,c.z-bz);if(d<bd){bd=d;best=c}}if(!best)return;free.splice(free.indexOf(best),1);
    best.sell={x:bx,z:bz,r,g:goods[k%goods.length]};if(best.mate){best.mate.mate=null;best.mate.state="stand";best.mate=null}
    // a seller starts at the stall, not across the square
    best.x=bx;best.z=bz;best.g.position.set(bx,floorAt(bx,bz),bz);best.g.rotation.y=r;best.state="sell";citAct(best,"idle",0);MK.sellers.push(best)})}
function marketCall(c){const g=c.sell.g[0],L=ERA.life,p=c.sell.g[1]+" "+(L.coin||"coins");
  const lines=(L.calls||["Come and see! "+g[0].toUpperCase()+g.slice(1)+"!",g[0].toUpperCase()+g.slice(1)+", only "+p+"!","You there! You look like you need "+g+".","Best in the city. Ask anyone."]);
  return lines[Math.floor(Math.random()*lines.length)]}
function marketTick(dt){if(!CITS.length)return;if(!MK.done){if(!MK.t)MK.t=performance.now();if(performance.now()-MK.t>1200)marketAssign();return}
  for(const c of MK.sellers){const S=c.sell;if(c.state==="down"||c.state==="greet"||c.state==="watch")continue;
    if(c.mate){c.mate.mate=null;c.mate.state="stand";c.mate.wait=rnd(1,3);c.mate=null}
    const d=Math.hypot(c.x-S.x,c.z-S.z);
    if(d>0.35){if(c.state!=="walk"||Math.hypot(c.tx-S.x,c.tz-S.z)>0.1){c.tx=S.x;c.tz=S.z;c.state="walk";citAct(c,"walk")}}
    else if(c.state!=="sell"){c.state="sell";citAct(c,"idle")}
    if(c.state==="sell"){let a=S.r-c.g.rotation.y;a=Math.atan2(Math.sin(a),Math.cos(a));c.g.rotation.y+=a*Math.min(1,dt*3)}}
  if(mode!=="walk")return;MK.callT-=dt;if(MK.callT>0)return;MK.callT=rnd(5,9);
  const near=MK.sellers.filter(c=>c.state==="sell"&&Math.hypot(c.x-st.px,c.z-st.pz)<9);if(!near.length)return;
  const c=near[Math.floor(Math.random()*near.length)];citSay(c,marketCall(c),"",3.2);citAct(c,"talk");setTimeout(()=>{if(c.state==="sell")citAct(c,"idle")},1800)}
function crowdTick(dt){for(const p of CROWD){p.t+=dt;const g=p.inner;
    if(p.wait>0){p.wait-=dt;g.position.y=0;g.rotation.z=Math.sin(p.t*0.9)*0.02;g.scale.y=1+Math.sin(p.t*2.1)*0.01;
      if(p.wait<=0&&!p.stay){for(let k=0;k<8;k++){const a=Math.random()*6.28,r=rnd(2,9);const tx=p.home[0]+Math.cos(a)*r,tz=p.home[1]+Math.sin(a)*r;if(!blocked(tx,tz)&&Math.hypot(tx,tz)<30){p.tx=tx;p.tz=tz;break}}}continue}
    const dx=p.tx-p.x,dz=p.tz-p.z,d=Math.hypot(dx,dz);if(d<0.2){p.wait=rnd(2,7);continue}
    const sx=dx/d*p.spd*dt,sz=dz/d*p.spd*dt;if(blocked(p.x+sx,p.z+sz)||Math.hypot(p.x+sx-st.px,p.z+sz-st.pz)<0.8){p.wait=rnd(0.5,2);continue}
    p.x+=sx;p.z+=sz;p.g.position.set(p.x,0,p.z);const yaw=Math.atan2(dx,dz);let dy=yaw-p.g.rotation.y;dy=Math.atan2(Math.sin(dy),Math.cos(dy));p.g.rotation.y+=dy*Math.min(1,dt*6);
    const ph=p.t*p.spd*7;g.position.y=Math.abs(Math.sin(ph))*0.05;g.rotation.z=Math.sin(ph)*0.06;g.rotation.x=0.05}}

function attachRig(a,g,scale){const o=g.scene;o.traverse(m=>{if(m.isMesh){m.castShadow=true;m.receiveShadow=true;if(m.isSkinnedMesh)m.frustumCulled=false;(Array.isArray(m.material)?m.material:[m.material]).forEach(x=>{if(x){x.metalness=0;x.roughness=Math.max(0.7,x.roughness||0.7)}})}});
  o.scale.setScalar(scale||1);a.g.remove(a.c);a.g.add(o);a.c=o;const mixer=new THREE.AnimationMixer(o);a.act={};g.animations.forEach(c=>a.act[c.name]=mixer.clipAction(c));if(!a.act.idle&&a.act.walk){const wc=g.animations.find(c=>c.name==="walk");a.act.idle=mixer.clipAction(THREE.AnimationUtils.subclip(wc,"idle",8,9,30))}if(!a.act.talk&&a.act.idle)a.act.talk=a.act.idle;a.rig=true;a.cur=null;a.mixer=mixer;{const hb=o.getObjectByName("Head"),sb=o.getObjectByName("Spine01");if(hb&&sb){let tt=Math.random()*9,qh=null,qs=null;a.mixer={update(dt){if(qh){hb.quaternion.copy(qh);sb.quaternion.copy(qs);qh=null}mixer.update(dt);tt+=dt;if(a.cur==="idle"||a.cur==="talk"){sb.scale.setScalar(1+Math.sin(tt*1.8)*0.012);qh=hb.quaternion.clone();qs=sb.quaternion.clone();sb.rotateX(Math.sin(tt*1.8)*0.02);hb.rotateY(Math.sin(tt*0.6)*0.2*Math.sin(tt*0.23));hb.rotateX(Math.sin(tt*0.9)*0.03)}else sb.scale.setScalar(1)}}}}play(a,"idle",0)}
function loadRigged(){for(const id in RIGGED){const r=RIGGED[id];getModel(r.file).then(g=>{if(NPC[id])attachRig(NPC[id],g,r.scale)}).catch(e=>console.warn("rigged",id,e))}}
// ======================= PUPPETS =======================
// The Meshy chibi figures are single unrigged meshes in a closed pose (arms against the body, some on a base plate, some
// holding props), so an auto-rigger has little to hold on to. Instead we skin them ourselves when they load:
// five bones (body, torso, head, two feet), with weights from the figure's own silhouette.
// The head is 40% of a chibi, so a head that turns, nods and tilts carries most of the acting.
function puppetize(a,w,c){try{
  if(!a||!w||a.c!==w)return;w.updateMatrixWorld(true);const inv=new THREE.Matrix4().copy(w.matrixWorld).invert(),meshes=[];w.traverse(m=>{if(m.isMesh&&!m.isSkinnedMesh)meshes.push(m)});if(!meshes.length)return;
  const geos=meshes.map(m=>{const g=m.geometry.clone();g.applyMatrix4(new THREE.Matrix4().multiplyMatrices(inv,m.matrixWorld));return g});
  let top=-1e9,minY=1e9,N=0;geos.forEach(g=>{const P=g.attributes.position;N+=P.count;for(let i=0;i<P.count;i++){const y=P.getY(i);if(y>top)top=y;if(y<minY)minY=y}});const h=top-minY;
  const each=f=>geos.forEach(g=>{const P=g.attributes.position;for(let i=0;i<P.count;i++)f(P.getX(i),(P.getY(i)-minY)/h,P.getZ(i))});
  const pct=(arr,q)=>{arr.sort((p,q)=>p-q);return arr.length?arr[Math.min(arr.length-1,Math.floor(arr.length*q))]:0};
  // neck: the narrowest slice between chest and crown
  let neck=c&&c.neck;if(!neck){const S=13,xs=[],zs=[];for(let i=0;i<S;i++){xs.push([]);zs.push([])}each((x,y,z)=>{const i=Math.floor((y-0.45)/0.025);if(i>=0&&i<S){xs[i].push(x);zs[i].push(z)}});
    let best=1e9;neck=0.6;for(let i=0;i<S;i++){if(xs[i].length<20)continue;const ar=(pct(xs[i],0.95)-pct(xs[i],0.05))*(pct(zs[i],0.95)-pct(zs[i],0.05));if(ar<best){best=ar;neck=0.45+(i+0.5)*0.025}}}
  // head axis and radius (so a spear or a jar that passes the head stays with the body)
  const hx_=[],hz_=[],bx_=[];each((x,y,z)=>{if(y>neck+0.06){hx_.push(x);hz_.push(z)}else bx_.push(x)});const hx=pct(hx_,0.5),hz=pct(hz_,0.5),cx=pct(bx_,0.5);
  const rr=[];each((x,y,z)=>{if(y>neck+0.06)rr.push(Math.hypot(x-hx,z-hz))});const hr=pct(rr,0.95)*1.12;
  // feet: is there a gap between them at the ground, and how far up does it go?
  let legTop=0;{const S=13,cnt=new Array(S).fill(0),mid=new Array(S).fill(0);each((x,y)=>{const i=Math.floor(y/0.02);if(i>=0&&i<S){cnt[i]++;if(Math.abs(x-cx)<0.022*h)mid[i]++}});
    let i=0;while(i<S&&cnt[i]>10&&mid[i]<cnt[i]*0.012)i++;legTop=Math.max(.05,i*0.02)}
  const legs=true,ss=(e0,e1,v)=>{const t=Math.max(0,Math.min(1,(v-e0)/(e1-e0)));return t*t*(3-2*t)};
  const bone=(x,y,z,par)=>{const b=new THREE.Bone();b.position.set(x,y,z);if(par)par.add(b);return b};
  const tY=minY+0.22*h,nY=minY+neck*h,lY=minY+(legTop+0.02)*h;
  const body=bone(0,0,0),torso=bone(cx,tY,0,body),head=bone(hx-cx,nY-tY,hz,torso),legL=bone(cx-0.07*h,lY,0,body),legR=bone(cx+0.07*h,lY,0,body);head.rotation.order="YXZ";
  const skel=new THREE.Skeleton([body,torso,head,legL,legR]);const old=w.children.slice();old.forEach(o=>w.remove(o));w.add(body);w.updateMatrixWorld(true);
  meshes.forEach((m,mi)=>{const g=geos[mi],P=g.attributes.position,SI=new Uint16Array(P.count*4),SW=new Float32Array(P.count*4);
    for(let i=0;i<P.count;i++){const x=P.getX(i),y=(P.getY(i)-minY)/h,z=P.getZ(i);
      const wH=ss(neck-0.035,neck+0.035,y)*(1-ss(hr,hr*1.22,Math.hypot(x-hx,z-hz))),wL=legs?(1-ss(legTop-0.03,legTop+0.03,y)):0,rest=Math.max(0,1-wH-wL),wT=rest*ss(0.1,0.3,y),wB0=rest-wT,hem=wB0*.62*(1-ss(legTop,.26,y)),wB=wB0-hem;   // the hem of the robe follows the nearest foot
      
      SI[i*4]=0;SI[i*4+1]=1;SI[i*4+2]=2;SI[i*4+3]=x<cx?3:4;SW[i*4]=wB;SW[i*4+1]=wT;SW[i*4+2]=wH;SW[i*4+3]=wL+hem}
    g.setAttribute("skinIndex",new THREE.BufferAttribute(SI,4));g.setAttribute("skinWeight",new THREE.BufferAttribute(SW,4));
    const sm=new THREE.SkinnedMesh(g,m.material);sm.castShadow=true;sm.receiveShadow=m.receiveShadow;sm.frustumCulled=false;w.add(sm);sm.bind(skel)});
  w.scale.set(1,1,1);w.position.y=0;w.rotation.z=0;
  a.pup={body,torso,head,legL,legR,legs,lY,t:Math.random()*9,v:[0,0,0,0,0,0,0,0],gT:rnd(1,5),gY:0,em:null,neck,legTop};a.mixer={update:dt=>animPuppet(a,dt)}
}catch(e){console.warn("puppet",a&&a.id,e)}}
function animPuppet(a,dt){const p=a.pup;p.t+=dt;const t=p.t,s=a.walk?"walk":a.cur;
  // body y, body roll, torso pitch, torso roll, head yaw, head pitch, head roll, torso yaw
  let by=0,brz=0,trx=0,trz=0,hy=0,hx=0,hz=0,ty=0;const wob=(f,o)=>Math.sin(t*f+o)*.6+Math.sin(t*f*1.73+o*2.1)*.4;   // never quite repeats
  if(s==="walk"||s==="run"){const v=a.walk?Math.max(.35,a.v||0):.55;p.gp=(p.gp||0)+v*dt/(4*STEPL)*6.283;const ph=p.gp;by=-Math.cos(ph*2)*.012;brz=Math.sin(ph)*.028;trx=.03+v*.03;ty=Math.sin(ph+1.57)*.10;hz=-Math.sin(ph)*.022;hx=-.02;p.gw=Math.min(1,(p.gw||0)+dt*5)}
  else{p.gw=Math.max(0,(p.gw||0)-dt*5);
   if(s==="talk"){// speech comes in phrases: lean in and nod on the stress, then a breath
     p.bT=(p.bT||0)-dt;if(p.bT<=0){p.bT=rnd(.55,1.5);p.bA=Math.random()<.3?0:rnd(.05,.12);p.bY=rnd(-.16,.16);p.bZ=rnd(-.07,.07)}
     const u=Math.max(0,1-p.bT/.55);hx=.02+Math.sin(Math.min(1,u)*3.14)*p.bA;hy=p.bY;hz=p.bZ;trx=.035+wob(.9,1)*.025;trz=wob(.7,2)*.022;ty=p.bY*.35}
   else{trz=wob(.5,0)*.012;ty=wob(.33,4)*.03;hx=wob(.55,1)*.022;hz=wob(.4,3)*.022;
    if(a.listen){hz+=.06;p.nT=(p.nT==null?rnd(1,3):p.nT)-dt;if(p.nT<-.7)p.nT=rnd(1.8,4.5);if(p.nT<0)hx+=Math.sin(-p.nT/.7*6.283)*.09+.03}
    else if(a.lookD==null){p.gT-=dt;if(p.gT<=0){p.gT=rnd(2.5,7);p.gY=Math.random()<0.6?rnd(-0.5,0.5):0}hy+=p.gY}}}
  if(a.lookD!=null)hy+=a.lookD;
  const tg=[by,brz,trx,trz,hy,hx,hz,ty],v=p.v,k=Math.min(1,dt*(s==="walk"?16:6));for(let i=0;i<8;i++)v[i]+=(tg[i]-v[i])*(i===4?Math.min(1,dt*4):k);
  let ey=0,ehy=0,ehx=0,ehz=0,etx=0;
  if(p.em){const e=p.em;e.t+=dt;const u=Math.min(1,e.t/e.d),dec=1-u;
    if(e.k==="nod")ehx=Math.sin(e.t*13)*0.26*dec;else if(e.k==="no")ehy=Math.sin(e.t*12)*0.38*dec;else if(e.k==="jump")ey=Math.sin(u*Math.PI)*0.2;
    else if(e.k==="tilt")ehz=Math.sin(u*Math.PI)*0.2;else if(e.k==="recoil"){etx=-0.32*dec*dec;ehx=-0.3*dec;ey=Math.sin(u*Math.PI)*0.06}
    else if(e.k==="cheer"){ey=Math.abs(Math.sin(e.t*9))*0.16*dec;ehx=-0.2*dec}
    if(u>=1)p.em=null}
  p.body.position.y=v[0]+ey;p.body.rotation.z=v[1];p.torso.rotation.set(v[2]+etx,v[7],v[3]);p.torso.scale.y=1+Math.sin(t*1.9)*0.012;
  p.head.rotation.set(v[5]+ehx-v[2]*.7,v[4]+ehy-v[7]*.8,v[6]+ehz-v[1]-v[3]*.6);
  // feet: flat on the ground and still while they carry the body, then up and over
  const turn=!a.walk&&s==="walk"?.35:1;for(const [L,o] of [[p.legL,0],[p.legR,.5]]){const c=(((p.gp||0)/6.283+o)%1+1)%1,sw=c<.5?0:Math.sin((c-.5)*6.283),z=c<.5?STEPL*(1-c*4):STEPL*(1-Math.cos((c-.5)*6.283))-STEPL;L.position.z=z*p.gw*turn;L.position.y=p.lY+sw*.055*p.gw;L.rotation.x=(c<.5?0:Math.sin((c-.5)*12.566)*.45)*p.gw}}
const STEPL=.13;
function emote(id,kind,d){const a=typeof id==="string"?NPC[id]:id;if(a&&a.pup)a.pup.em={k:kind,t:0,d:d||0.9}}
// small acting cues read straight from the line being spoken
function autoEmote(n,text){const id=NPCOF[n.who];if(!id||!text)return;
  const k=n.emo||(/^(No[,.! ]|Never|Nonsense|Not )/.test(text)?"no":/^(Yes|Exactly|Good|True|Indeed|Right|Closer|A fine)/.test(text)?"nod":/!/.test(text.slice(0,45))?"jump":/\?\s*$/.test(text)?"tilt":null);
  if(k)emote(id,k,k==="jump"?0.45:0.9)}
// ======================= DRESS: the named people wear their own time =======================
// custom:{id:{file:"cit_*",rig:true,h,who,hue}}
// figures that have a skeleton of their own now: they walk, gesture, can be carried
{const RG={socrates_chibi:"rg_socrates",euthyphro_chibi:"rg_euthyphro",c_marcus:"rg_marcus",c_galen:"rg_galen",c_journalist:"rg_journalist",gouges_chibi:"rg_gouges",beauvoir_chibi:"rg_beauvoir",latour_chibi:"rg_latour",arendt_chibi:"rg_arendt",leguin_chibi:"rg_leguin",c_waiter:"rg_waiter",c_courier:"rg_courier",c_lucius:"rg_lucius",guard_chibi:"rg_guard",woman_chibi:"rg_woman"};for(const id in CUSTOM){const c=CUSTOM[id];if(RG[c.file]&&!c.rig){c.file=RG[c.file];c.rig=true;c.fit=c.h||1.45}}}
const rigFit=(g,h)=>{let t=0,b=0;g.scene.traverse(m=>{if(m.isSkinnedMesh){m.geometry.computeBoundingBox();const q=m.geometry.boundingBox;t=Math.max(t,q.max.y);b=Math.min(b,q.min.y)}});return t>b?h/(t-b):1};
function rigCustom(id,c){return getModel(c.file).then(g=>{const a=NPC[id];if(!a)return;const o=THREE.SkeletonUtils.clone(g.scene);if(c.hue)o.traverse(m=>{if(m.isMesh&&m.material&&m.material.map){m.material=m.material.clone();m.material.map=redye(m.material.map,c.hue,1)}});
  attachRig(a,{scene:o,animations:g.animations},c.fit?rigFit(g,c.fit):c.scale||1);a.mixer.update(.01);cullN=0;
  {const pr=THREE.SkeletonUtils.clone(o);const f=portraitOf(pr,1.42);if(f)FACE[c.who]=f}}).catch(e=>console.warn("rig custom",id,e))}
function loadCustoms(){loadRigged();if(!GL)return;for(const id in CUSTOM){const c=CUSTOM[id];if(c.rig){rigCustom(id,c);continue}loadModel(c.file).then(g=>{const w=swapModel(id,g);if(w&&c.hue)w.traverse(m=>{if(m.isMesh&&m.material&&m.material.map){m.material=m.material.clone();m.material.map=redye(m.material.map,c.hue,1)}});if(w){const f=portraitOf(w.clone(true),c.h);if(f)FACE[c.who]=f}if(w){puppetize(NPC[id],w,c);cullN=0}}).catch(e=>console.warn("custom model",id,e))}}
// ---------- portraits for the dialogue box, rendered once from the chibi heads ----------
function portraitOf(obj,h){try{const pr=new THREE.WebGLRenderer({antialias:true,alpha:true,preserveDrawingBuffer:true});pr.setSize(160,160);pr.outputEncoding=THREE.sRGBEncoding;
  const sc=new THREE.Scene();sc.add(new THREE.HemisphereLight(0xffffff,0xb09070,1.1));const d=new THREE.DirectionalLight(0xffffff,0.7);d.position.set(1,2,3);sc.add(d);sc.add(obj);
  const cam=new THREE.PerspectiveCamera(30,1,0.05,10);cam.position.set(0,h*0.74,h*1.05);cam.lookAt(0,h*0.7,0);pr.render(sc,cam);const url=pr.domElement.toDataURL();pr.dispose();pr.forceContextLoss&&pr.forceContextLoss();return url}catch(e){return null}}
function portrait(look){try{const pr=new THREE.WebGLRenderer({antialias:true,alpha:true,preserveDrawingBuffer:true});pr.setSize(160,160);pr.outputEncoding=THREE.sRGBEncoding;
  const sc=new THREE.Scene();sc.add(new THREE.HemisphereLight(0xffffff,0xb09070,1.2));const d=new THREE.DirectionalLight(0xffffff,0.8);d.position.set(1,2,3);sc.add(d);
  const c=chibi(look);sc.add(c);const cam=new THREE.PerspectiveCamera(30,1,0.1,10);cam.position.set(0,1.0,1.6);cam.lookAt(0,0.92,0);pr.render(sc,cam);const url=pr.domElement.toDataURL();pr.dispose();pr.forceContextLoss&&pr.forceContextLoss();return url}catch(e){return null}}

/* ======================= CONTROLS ======================= */
const input={mx:0,mz:0,keys:{}};let look={id:null,x:0,y:0},stick={id:null,x:0,y:0};
let pitch=-0.18,mode="title",talkNpc=null;
canvas.addEventListener("pointerdown",e=>{if(e.pointerType==="touch")return;if(mode!=="walk"&&mode!=="build")return;canvas.setPointerCapture(e.pointerId);
  if(look.id===null){look={id:e.pointerId,x:e.clientX,y:e.clientY,sx:e.clientX,sy:e.clientY,t0:performance.now()}}});
canvas.addEventListener("pointermove",e=>{
  if(e.pointerId===stick.id){let dx=e.clientX-stick.x,dy=e.clientY-stick.y;const l=Math.hypot(dx,dy),mx=48;if(l>mx){dx*=mx/l;dy*=mx/l}$("knob").style.transform=`translate(${dx}px,${dy}px)`;input.mx=dx/mx;input.mz=dy/mx}
  else if(e.pointerId===look.id){st.yaw-=(e.clientX-look.x)*0.0042;pitch=Math.max(-0.8,Math.min(0.3,pitch+(e.clientY-look.y)*0.0035));look.x=e.clientX;look.y=e.clientY;hideHint()}});
function endPtr(e){if(e.pointerId===look.id){maybeTap(e.clientX,e.clientY);look.id=null}}
// the on-screen joystick (works with touch, pen and mouse)
const sb=$("stickBase");
function stickMove(cx,cy){const r=sb.getBoundingClientRect();let dx=cx-(r.left+r.width/2),dy=cy-(r.top+r.height/2);const l=Math.hypot(dx,dy),mx=50;if(l>mx){dx*=mx/l;dy*=mx/l}$("sKnob").style.transform=`translate(${dx}px,${dy}px)`;input.mx=dx/mx;input.mz=dy/mx;walkTo=null}
function stickEnd(){stick.id=null;input.mx=input.mz=0;$("sKnob").style.transform=""}
sb.addEventListener("pointerdown",e=>{if(e.pointerType==="touch")return;if(mode!=="walk"&&mode!=="build")return;e.preventDefault();try{sb.setPointerCapture(e.pointerId)}catch(_){}stick.id=e.pointerId;stickMove(e.clientX,e.clientY);hideHint();Snd.start()});
sb.addEventListener("pointermove",e=>{if(e.pointerType!=="touch"&&e.pointerId===stick.id){e.preventDefault();stickMove(e.clientX,e.clientY)}});
sb.addEventListener("pointerup",e=>{if(e.pointerType!=="touch")stickEnd()});sb.addEventListener("pointercancel",e=>{if(e.pointerType!=="touch")stickEnd()});
// touch path for the stick: the same kind of events the camera drag uses
let stickTouch=null,stickHold=0,nMoves=0;
sb.addEventListener("touchstart",e=>{e.preventDefault();if(mode!=="walk"&&mode!=="build")return;const t=e.changedTouches[0];stickTouch=t.identifier;stick.id="t";stickHold=performance.now();nMoves=0;stickMove(t.clientX,t.clientY);hideHint();Snd.start();},{passive:false});
sb.addEventListener("touchmove",e=>{e.preventDefault();for(const t of e.changedTouches)if(t.identifier===stickTouch){nMoves++;stickMove(t.clientX,t.clientY)}},{passive:false});
function stickTouchEnd(e){for(const t of e.changedTouches)if(t.identifier===stickTouch){stickTouch=null;stickEnd()}}
sb.addEventListener("touchend",stickTouchEnd);sb.addEventListener("touchcancel",stickTouchEnd);
// also track the stick finger if it slides off the ring
document.addEventListener("touchmove",e=>{if(stickTouch===null)return;for(const t of e.changedTouches)if(t.identifier===stickTouch){nMoves++;stickMove(t.clientX,t.clientY)}},{passive:false});
document.addEventListener("touchend",stickTouchEnd);document.addEventListener("touchcancel",stickTouchEnd);
// tap the ground to walk there
let walkTo=null;const ray=new THREE.Raycaster(),gPlane=new THREE.Plane(new THREE.Vector3(0,1,0),0),hitP=new THREE.Vector3();
function maybeTap(x,y){if(mode==="walk"&&typeof lifeTap==="function"&&lifeTap(x,y))return;if(!look||look.sx===undefined)return;if(Math.hypot(x-look.sx,y-look.sy)>10||performance.now()-look.t0>350)return;if(mode!=="walk"&&mode!=="build")return;
  ray.setFromCamera({x:x/innerWidth*2-1,y:-(y/innerHeight)*2+1},camera);if(ray.ray.intersectPlane(gPlane,hitP)){const d=Math.hypot(hitP.x-st.px,hitP.z-st.pz);if(d>0.3&&d<40){walkTo={x:hitP.x,z:hitP.z,stuck:0};showMarker(hitP.x,hitP.z)}}}
const marker=new THREE.Mesh(new THREE.RingGeometry(0.25,0.36,32),new THREE.MeshBasicMaterial({color:0xe9a070,transparent:true,opacity:0,depthWrite:false}));marker.rotation.x=-Math.PI/2;scene.add(marker);
function showMarker(x,z){marker.position.set(x,floorAt(x,z)+0.04,z);marker.material.opacity=0.9}
canvas.addEventListener("pointerup",endPtr);canvas.addEventListener("pointercancel",endPtr);
addEventListener("keydown",e=>{input.keys[e.key.toLowerCase()]=true;if(e.key===" "&&!e.repeat){jump()};
  if(mode==="walk"&&(e.key==="e"||e.key==="E"||e.key==="Enter")&&!$("act").classList.contains("hidden")){startTalk(nearNpc)}
  else if(mode==="talk"&&(e.key===" "||e.key==="Enter")&&$("cardV").classList.contains("hidden")){e.preventDefault();advance()}});
addEventListener("keyup",e=>{input.keys[e.key.toLowerCase()]=false});
// touch controls: handled directly so the host app can't steal the swipe
function tStart(e){if(mode!=="walk"&&mode!=="build")return;e.preventDefault();
  for(const t of e.changedTouches){
    if(look.id===null){look={id:t.identifier,x:t.clientX,y:t.clientY,sx:t.clientX,sy:t.clientY,t0:performance.now()}}}}
function tMove(e){e.preventDefault();
  for(const t of e.changedTouches){
    if(t.identifier===stick.id){let dx=t.clientX-stick.x,dy=t.clientY-stick.y;const l=Math.hypot(dx,dy),mx=48;if(l>mx){dx*=mx/l;dy*=mx/l}$("knob").style.transform=`translate(${dx}px,${dy}px)`;input.mx=dx/mx;input.mz=dy/mx}
    else if(t.identifier===look.id){st.yaw-=(t.clientX-look.x)*0.0048;pitch=Math.max(-0.8,Math.min(0.3,pitch+(t.clientY-look.y)*0.0035));look.x=t.clientX;look.y=t.clientY;hideHint()}}}
function tEnd(e){for(const t of e.changedTouches){if(t.identifier===look.id){maybeTap(t.clientX,t.clientY);look.id=null}}}
canvas.addEventListener("touchstart",tStart,{passive:false});canvas.addEventListener("touchmove",tMove,{passive:false});
canvas.addEventListener("touchend",tEnd);canvas.addEventListener("touchcancel",tEnd);
document.addEventListener("touchmove",e=>{if((mode==="walk"||mode==="build")&&!(e.target.closest&&e.target.closest("#pal,#menuL,#eraMenu,.veil")))e.preventDefault()},{passive:false});
let hintT=null;function hideHint(){if(hintT)return;hintT=setTimeout(()=>$("hint").style.opacity=0,2500)}

function collide(x,z,r){
  for(const [cx,cz,cr] of colliders.circ){const dx=x-cx,dz=z-cz,d=Math.hypot(dx,dz),m=cr+r;if(d<m&&d>1e-4){x=cx+dx/d*m;z=cz+dz/d*m}}
  for(const [x0,x1,z0,z1] of colliders.box){const nx=Math.max(x0,Math.min(x,x1)),nz=Math.max(z0,Math.min(z,z1));const dx=x-nx,dz=z-nz,d=Math.hypot(dx,dz);
    if(d<r){if(d>1e-4){x=nx+dx/d*r;z=nz+dz/d*r}else{const o=[x-x0,x1-x,z-z0,z1-z],k=o.indexOf(Math.min(...o));if(k===0)x=x0-r;else if(k===1)x=x1+r;else if(k===2)z=z0-r;else z=z1+r}}}
  for(const id in NPC){const n=NPC[id];if(!n.g.visible)continue;const dx=x-n.g.position.x,dz=z-n.g.position.z,d=Math.hypot(dx,dz);if(d<0.55&&d>1e-4){x=n.g.position.x+dx/d*0.55;z=n.g.position.z+dz/d*0.55}}
  if(typeof CITS!=="undefined")for(const c of CITS){if(c.state==="down"||c.state==="held"||LF.fly.some(f=>f.c===c))continue;const dx=x-c.x,dz=z-c.z,d=Math.hypot(dx,dz);if(d<.46&&d>1e-4){x=c.x+dx/d*.46;z=c.z+dz/d*.46}}for(const q in MP.all){const c=MP.all[q],dx=x-c.x,dz=z-c.z,d=Math.hypot(dx,dz);if(d<.44&&d>1e-4){x=c.x+dx/d*.44;z=c.z+dz/d*.44}}[x,z]=solPush(x,z,Math.min(r,.3));
  if(ERA.walkBox){const B=ERA.walkBox;x=Math.max(B[0],Math.min(B[1],x));z=Math.max(B[2],Math.min(B[3],z))}else{const rr=Math.hypot(x,z);if(rr>33){x*=33/rr;z*=33/rr}}
  return[x,z]}

/* ======================= DIALOGUE ======================= */
let typing=null,full="",shown=0,cur=null,curId=null,focus=null;const visited=new Set();
function setMeter(){$("meter").classList.toggle("hidden",!st.meter);$("goal").classList.toggle("hidden",st.meter||!goalText()||mode!=="walk");[...$("meter").querySelectorAll("b")].forEach((b,i)=>b.classList.toggle("off",i>=st.pat))}
// ======================= THE DEBATE DUEL (elenchus) =======================
// Your opponent states a claim. Ask questions to draw out what else they believe (each answer becomes a card on the table).
// Win a round by linking two of THEIR OWN cards that contradict each other. A wrong link costs you standing with the crowd.
(function(){const css=document.createElement("style");css.textContent=`
#duel{position:fixed;inset:0;z-index:200;display:flex;flex-direction:column;gap:10px;padding:calc(env(safe-area-inset-top) + 12px) 14px calc(env(safe-area-inset-bottom) + 14px);background:radial-gradient(ellipse at 50% 30%,#1d1410e8,#070504f5);color:var(--bone);font-family:Georgia,serif;overflow:auto}
#duel.hidden{display:none}
#duel .dh{display:flex;align-items:center;gap:12px}
#duel .df{width:58px;height:58px;border-radius:50%;background:#2a1d16 center/cover;border:2px solid var(--clay);flex:none}
#duel .dn{font-family:Marcellus,serif;font-size:18px;color:var(--clay2)}
#duel .bar{display:flex;gap:4px;margin-top:4px}#duel .bar i{width:34px;height:7px;border-radius:4px;background:#d0703f}#duel .bar i.off{background:#3a2a22}
#duel .lau{margin-left:auto;text-align:right;font-size:12px;color:var(--dim)}#duel .lau b{font-size:20px;color:#9fc07a;letter-spacing:2px;display:block}
#duel .claim{background:#f1e6d2;color:#2a1d16;border-radius:14px;padding:12px 14px;font-size:17px;line-height:1.35;position:relative;box-shadow:0 6px 20px #0008}
#duel .claim small{display:block;font-family:Marcellus,serif;font-size:12px;color:#8a5a3a;letter-spacing:.06em;margin-bottom:4px}
#duel .say{font-style:italic;color:var(--dim);min-height:20px;font-size:15px}
#duel .cards{display:grid;grid-template-columns:1fr 1fr;gap:8px}
#duel .card{background:#241a15;border:1.5px solid #5a4030;border-radius:12px;padding:10px;font-size:14px;line-height:1.3;cursor:pointer;transition:transform .15s,border-color .15s,background .15s;animation:din .35s ease}
#duel .card.sel{border-color:#e9a070;background:#3a2516;transform:translateY(-3px)}#duel .card.thesis{border-color:#d0703f}
#duel .card .k{font-family:Marcellus,serif;font-size:11px;color:var(--dim);display:block;margin-bottom:3px;letter-spacing:.05em}
#duel .card.crack{animation:crack .6s ease}#duel .card.bad{animation:shake .4s ease}
#duel .qs{display:flex;flex-direction:column;gap:6px}#duel .qs button{background:#120d0b;border:1px solid #d0703f66;color:var(--bone);border-radius:22px;padding:10px 14px;font:15px Georgia,serif;text-align:left}
#duel .qs .lbl,#duel .lbl{font-family:Marcellus,serif;font-size:12px;color:var(--dim);letter-spacing:.06em}
#duel .go{background:linear-gradient(#e08a55,#c25f2e);border:0;color:#fff;border-radius:26px;padding:14px;font:600 16px Georgia,serif;box-shadow:0 6px 18px #c25f2e55}#duel .go:disabled{opacity:.35;box-shadow:none}
#duel .tip{background:#1a2a14;border:1px solid #9fc07a66;color:#dfeccd;border-radius:12px;padding:10px 12px;font-size:14px}#duel .tip.hidden{display:none}
#duel .learn{position:fixed;left:50%;top:40%;transform:translate(-50%,-50%) scale(.9);background:#f1e6d2;color:#2a1d16;border-radius:16px;padding:16px 18px;max-width:84vw;text-align:center;box-shadow:0 10px 40px #000a;opacity:0;pointer-events:none;transition:all .35s}
#duel .learn.on{opacity:1;transform:translate(-50%,-50%) scale(1)}#duel .learn b{display:block;font-family:Marcellus,serif;color:#a04a20;margin-bottom:4px}
@keyframes din{from{opacity:0;transform:translateY(8px)}to{opacity:1}}@keyframes shake{25%{transform:translateX(-6px)}50%{transform:translateX(6px)}75%{transform:translateX(-4px)}}
@keyframes crack{0%{transform:scale(1)}40%{transform:scale(1.06) rotate(-1deg);background:#5a2a16}100%{transform:scale(.96);opacity:.5}}`;document.head.appendChild(css);
 const el=document.createElement("div");el.id="duel";el.className="hidden";document.body.appendChild(el)})();
let DUEL=null;
function startDuel(def,win,lose){const el=document.getElementById("duel");$("box").classList.add("hidden");$("meter").classList.add("hidden");
  DUEL={def,round:Math.min((st.duRound||{})[def.name]||0,def.rounds.length-1),cards:[],sel:[],asked:new Set(),win,lose,why:false};el.classList.remove("hidden");document.body.classList.add("duelOn");camera.setViewOffset(innerWidth,innerHeight,0,innerHeight*0.25,innerWidth,innerHeight);duelRound()}
function duelNpc(){const D=DUEL,id=D&&NPCOF[D.def.who];return id&&NPC[id]}
function duelReact(k){try{const n=duelNpc();if(n)emote(n,k)}catch(e){}}
function duelDone(){document.body.classList.remove("duelOn");camera.clearViewOffset()}
function duelRound(){const D=DUEL,r=D.def.rounds[D.round];D.cards=[{id:r.claim.id,t:r.claim.t,k:"Their claim",thesis:1},...(r.given||[]).map(g=>({id:g.id,t:g.t,k:"They agreed"}))];D.sel=[];D.asked=new Set();D.say=r.open||"";D.tip="";D.pat=D.def.patience||(r.qs.length+2);D.patMax=D.pat;D.why=false;duelDraw()}
function duelDraw(){if(!DUEL)return;uiShown();{const n=duelNpc();if(n)focus=n}const D=DUEL,def=D.def,r=def.rounds[D.round],el=document.getElementById("duel");const face=FACE[def.who]||"";
  el.innerHTML=`<div class="dh"><div class="df" style="background-image:url('${face}')"></div><div><div class="dn">${def.name}</div><div class="bar">${def.rounds.map((_,i)=>`<i class="${i<D.round?"off":""}"></i>`).join("")}</div></div>
   <div class="lau">${def.who==="none"?"The crowd’s":def.name.split(" ")[0]+"’s"} patience<b>${"●".repeat(Math.max(0,D.pat))}<span style="opacity:.25">${"●".repeat(Math.max(0,D.patMax-D.pat))}</span></b></div></div>
   <div class="claim"><small>ROUND ${D.round+1} OF ${def.rounds.length} · ${def.name.toUpperCase()} CLAIMS</small>“${r.claim.t}”</div>
   <div class="say">${D.say||""}</div>
   <div class="lbl">${D.why?"":!r.pairs.some(p=>p.every(id=>D.cards.some(c=>c.id===id)))?(D.round?"Ask, or tap two that can’t both be true":"Nothing clashes yet. Ask more."):(D.round?"Ask, or tap two that can’t both be true":"Tap the two that can’t both be true")}</div>
   <div class="cards">${D.cards.map(c=>`<div class="card ${c.thesis?"thesis":""} ${D.sel.includes(c.id)?"sel":""}" data-id="${c.id}"><span class="k">${c.k}</span>${c.t}</div>`).join("")}</div>
   <button class="go" ${D.sel.length===2?"":"disabled"}>⚡ Expose the contradiction</button>
   <div class="tip ${D.tip?"":"hidden"}"><b>Socrates:</b> ${D.tip}</div>
   <div class="qs"><span class="lbl">ASK</span>${r.qs.filter((q,i)=>!D.asked.has(i)).map(q=>`<button data-q="${r.qs.indexOf(q)}">${q.q}</button>`).join("")||`<span class="say">You’ve asked everything. Find the two that clash.</span>`}</div>
   <div class="learn"></div>`;
  el.classList.toggle('ask',!D.why&&!r.pairs.some(p=>p.every(id=>D.cards.some(c=>c.id===id))));el.querySelectorAll(".card").forEach(c=>c.onclick=()=>{const id=c.dataset.id;const i=D.sel.indexOf(id);if(i>=0)D.sel.splice(i,1);else{if(D.sel.length>=2)D.sel.shift();D.sel.push(id)}Snd.click();duelDraw()});
  if(D.why){const W=D.why;el.querySelector(".qs").innerHTML=`<span class="lbl">WHY CAN’T BOTH BE TRUE?</span>`+W.opts.map((o,i)=>`<button data-w="${i}" ${(W.no||[]).includes(o)?"disabled":""}>${o}</button>`).join("");el.querySelector(".go").style.display="none";el.querySelectorAll(".cards .card:not(.sel)").forEach(c=>c.style.display="none");{const cl=el.querySelector(".claim");if(cl)cl.style.display="none"}el.scrollTop=0;
    el.querySelectorAll("[data-w]").forEach(b=>b.onclick=()=>{if(W.opts[+b.dataset.w]===W.right){duelCrack()}else{if(DUEL!==D)return;D.pat--;(W.no=W.no||[]).push(W.opts[+b.dataset.w]);Snd.thud();b.disabled=true;b.style.opacity=.35;D.tip="Not quite. Look at exactly what each card says.";if(D.pat<=0)return duelLose();duelDraw()}});return}
  el.querySelectorAll(".qs button").forEach(b=>b.onclick=()=>{const qi=+b.dataset.q,q=r.qs[qi];D.asked.add(qi);D.pat--;if(D.pat<=0&&!(r.pairs.some(p=>p.every(id=>D.cards.some(c=>c.id===id)||id===q.a.id)))){D.cards.push({id:q.a.id,t:q.a.t,k:"They admit"});return duelLose()}D.cards.push({id:q.a.id,t:q.a.t,k:"They admit"});D.say=q.say?`${def.name}: “${q.say}”`:"";Snd.tick();duelDraw()});
  el.querySelector(".go").onclick=()=>duelExpose()}
function duelExpose(){if(!DUEL)return;if(performance.now()-(DUEL.xT||0)<700)return;DUEL.xT=performance.now();const D=DUEL,r=D.def.rounds[D.round],el=document.getElementById("duel");const ok=r.pairs.some(p=>p.includes(D.sel[0])&&p.includes(D.sel[1]));
  const sels=[...el.querySelectorAll(".card.sel")];
  if(ok){sels.forEach(c=>c.classList.add("crack"));duelReact("jump");buzz(30);try{Snd.crowd(1)}catch(e){}Snd.chime(1);const why=r.why||[r.learn[1],"Because one of the two statements is simply a lie.","Because the two cards are about different topics."];const opts=why.slice().sort(()=>Math.random()-0.5);D.why={right:why[0],opts,no:[]};D.tip="";D.say="Those two don’t fit. Why not?";setTimeout(()=>{const k=D.sel.slice();duelDraw();D.sel=k},500)}
  else{sels.forEach(c=>c.classList.add("bad"));duelReact("no");buzz(90);Snd.thud();D.pat-=2;D.sel=[];
    const hasBoth=r.pairs.some(p=>p.every(id=>D.cards.some(c=>c.id===id)));D.tip=hasBoth?r.hint:(r.hint0||"You don’t have both pieces yet. Ask more questions.");D.say=`${D.def.name}: “${r.scoff||"Those don’t contradict each other at all."}”`;
    if(D.pat<=0)return setTimeout(duelLose,500);setTimeout(duelDraw,420)}}
function duelCrack(){if(DUEL.cr===DUEL.round+1)return;DUEL.cr=DUEL.round+1;const D=DUEL,r=D.def.rounds[D.round],el=document.getElementById("duel");const L=el.querySelector(".learn");L.innerHTML=`<b>${r.learn[0]}</b>${r.learn[1]}`;L.innerHTML+='<button class="go">Go on ▸</button>';L.classList.add("on");Snd.chime(2);duelReact("tilt");
  let nx=0;const next=()=>{if(nx||DUEL!==D)return;nx=1;L.classList.remove("on");D.round++;st.duRound=st.duRound||{};st.duRound[D.def.name]=D.round>=D.def.rounds.length?0:D.round;save();if(D.round>=D.def.rounds.length){el.classList.add("hidden");duelDone();$("box").classList.remove("hidden");$("meter").classList.remove("hidden");DUEL=null;D.win();return}
    duelRound();DUEL.say=r.crack?`${D.def.name}: “${r.crack}”`:"";duelDraw()};L.querySelector('.go').onclick=e=>{e.stopPropagation();next()}}
function duelLose(){const D=DUEL,el=document.getElementById("duel");D.say=`${D.def.name} has lost patience with you.`;D.tip="";duelDraw();setTimeout(()=>{el.classList.add("hidden");duelDone();$("box").classList.remove("hidden");$("meter").classList.remove("hidden");const l=D.lose;DUEL=null;l()},1400)}

// ======================= CLAIMS IN THE WORLD =======================
// Inscriptions, posters, headlines and adverts that make a claim. Walk up, question the people around, expose the contradiction: +1 insight.
const CLAIMS=[];let nearClaim=null;function updInsight(){let e=$("insightN");if(!e){e=document.createElement("span");e.id="insightN";e.style.cssText="color:#e9c070;margin-left:8px";$("top").querySelector(".where").appendChild(e)}e.textContent="✦ "+(PROFILE.insight||0)}
function claimTex(c){const cv=document.createElement("canvas");cv.width=512;cv.height=384;const g=cv.getContext("2d");const k=c.kind;
  const pal={stele:["#e9e2d2","#5a4a3a","bold 34px Georgia, serif"],poster:["#efe2c0","#2a1d16","bold 34px Georgia, serif"],paper:["#f3f0e6","#111","bold 40px Georgia, serif"],board:["#1e2a36","#f2f2f2","bold 38px Helvetica, Arial, sans-serif"]}[k]||["#eee","#111","bold 34px Georgia"];
  g.fillStyle=pal[0];g.fillRect(0,0,512,384);if(k==="stele"){const im=g.getImageData(0,0,512,384);for(let i=0;i<im.data.length;i+=4){const n=(Math.random()-0.5)*18;im.data[i]+=n;im.data[i+1]+=n;im.data[i+2]+=n}g.putImageData(im,0,0)}
  if(k==="paper"){g.fillStyle="#111";g.font="bold 22px Georgia";g.textAlign="center";g.fillText(c.masthead||"THE DAILY",256,34);g.fillRect(20,44,472,3)}
  if(k==="poster"){g.strokeStyle="#8a2a1a";g.lineWidth=10;g.strokeRect(14,14,484,356)}
  g.fillStyle=pal[1];g.font=pal[2];g.textAlign="center";const words=c.text.split(" ");const lines=[];let ln="";for(const w of words){const t=ln?ln+" "+w:w;if(g.measureText(t).width>440){lines.push(ln);ln=w}else ln=t}lines.push(ln);
  const y0=192-(lines.length-1)*24+(k==="paper"?18:0);lines.forEach((l,i)=>g.fillText(k==="stele"?l.toUpperCase():l,256,y0+i*48));
  const t=new THREE.CanvasTexture(cv);t.encoding=THREE.sRGBEncoding;t.anisotropy=8;return t}
function spawnClaims(){if(!ERA.claims)return;st.claimsDone=st.claimsDone||{};
  ERA.claims.forEach((c,i)=>{const g=new THREE.Group();g.position.set(c.x,0,c.z);g.rotation.y=c.rot||0;scene.add(g);const face=new THREE.MeshStandardMaterial({map:claimTex(c),roughness:0.8});
    if(c.kind==="stele"){const b=new THREE.Mesh(new THREE.BoxGeometry(1.1,1.7,0.22),[M.marble,M.marble,M.marble,M.marble,face,M.marble]);b.position.y=1.0;b.castShadow=true;g.add(b);const base=new THREE.Mesh(new THREE.BoxGeometry(1.4,0.2,0.5),M.marble);base.position.y=0.1;g.add(base);const top=new THREE.Mesh(new THREE.CylinderGeometry(0.6,0.6,0.22,16,1,false,0,Math.PI),M.marble);top.rotation.z=Math.PI/2;top.rotation.y=Math.PI/2;top.position.y=1.85;g.add(top)}
    else if(c.kind==="board"){for(const sx of[-1.1,1.1]){const p=new THREE.Mesh(new THREE.CylinderGeometry(0.06,0.06,3.2,8),IRON);p.position.set(sx,1.6,-0.05);g.add(p)}const b=new THREE.Mesh(new THREE.BoxGeometry(2.6,1.9,0.12),[IRON,IRON,IRON,IRON,face,IRON]);b.position.y=2.5;b.castShadow=true;g.add(b)}
    else{const p=new THREE.Mesh(new THREE.BoxGeometry(1.4,1.05,0.06),[M.wood,M.wood,M.wood,M.wood,face,M.wood]);p.position.y=1.55;p.castShadow=true;g.add(p);const post=new THREE.Mesh(new THREE.CylinderGeometry(0.05,0.06,1.6,8),M.wood);post.position.set(0,0.8,-0.06);g.add(post)}
    const ring=new THREE.Mesh(new THREE.TorusGeometry(0.85,0.03,8,40),new THREE.MeshBasicMaterial({color:0xffc070,transparent:true,opacity:0.7}));ring.rotation.x=Math.PI/2;ring.position.set(0,0.04,0.9);g.add(ring);
    const sp=new THREE.Sprite(new THREE.SpriteMaterial({map:glowTex,color:0xffb050,transparent:true,depthWrite:false,blending:THREE.AdditiveBlending,opacity:0.8}));sp.position.set(0,c.kind==="board"?3.8:2.4,0);sp.scale.set(0.6,0.6,1);g.add(sp);
    colliders.circ.push([c.x,c.z,0.7]);CLAIMS.push({i,c,g,ring,sp,front:new THREE.Vector3(Math.sin(c.rot||0)*1.1,0,Math.cos(c.rot||0)*1.1).add(g.position)})})}
let ALSO_T=0;function alsoTick(T){if(T-ALSO_T<0.7)return;ALSO_T=T;let e=$("also");if(!e){e=document.createElement("div");e.id="also";e.style.cssText="position:fixed;left:50%;transform:translateX(-50%);top:calc(env(safe-area-inset-top) + 92px);z-index:5;font:12px Georgia,serif;color:#e9d9b8;background:#120d0b99;border-radius:12px;padding:3px 10px;white-space:nowrap;pointer-events:none";document.body.appendChild(e)}
  const c=(ERA.claims||[]).length-Object.keys(st.claimsDone||{}).length,a=(ERA.activities||[]).length-Object.keys(st.actsDone||{}).length,t=(ERA.side||[]).filter(s=>!(st.followers||[]).includes(s.id)).length;const parts=[];if(c>0)parts.push(c+" claim"+(c>1?"s":"")+" to challenge");if(a>0)parts.push(a+" activit"+(a>1?"ies":"y"));if(t>0)parts.push(t+" more thinker"+(t>1?"s":""));
  e.textContent=parts.length?"Also here: "+parts.join(" · "):"";e.style.display=(mode==="walk"&&parts.length&&!$("goal").classList.contains("hidden"))?"block":"none"}
function claimTick(T){nearClaim=null;alsoTick(T);let best=2.4;for(const k of CLAIMS){const done=st.claimsDone&&st.claimsDone[k.i];k.ring.visible=k.sp.visible=!done;if(!done){k.ring.scale.setScalar(1+Math.sin(T*3+k.i)*0.06);k.sp.material.opacity=0.55+Math.sin(T*2.4+k.i)*0.25}
    if(done||mode!=="walk")continue;const d=Math.hypot(k.front.x-st.px,k.front.z-st.pz);if(d<best){best=d;nearClaim=k}}}
function challengeClaim(k){if(mode!=="walk")return;mode="talk";walkTo=null;$("buildBtn").classList.add("hidden");$("stickBase").classList.add("hidden");$("act").classList.add("hidden");
  const back=()=>{mode="walk";$("buildBtn").classList.remove("hidden");$("stickBase").classList.remove("hidden");$("box").classList.add("hidden")};
  startDuel({who:"none",name:k.c.label,lives:2,rounds:[k.c.round]},()=>{st.claimsDone=st.claimsDone||{};st.claimsDone[k.i]=1;st.insight=(st.insight||0)+1;PROFILE.insight=(PROFILE.insight||0)+1;save();updInsight();back();{let g="";if(SW&&!SW.verdict&&CITS.length){const b=swayVotes();CITS.forEach(c=>{const near=Math.hypot(c.x-st.px,c.z-st.pz)<16;c.op=Math.min(.6,c.op+(near?.16:.05));SW.ops[c.i]=c.op});g=" · +"+(swayVotes()-b)+" "+ERA.crisis.noun;swayHud()}flash("✦ Claim exposed, and people heard it"+g+" · +1 insight ("+Object.keys(st.claimsDone).length+" of "+ERA.claims.length+")")}Snd.chime(2)},
    ()=>{back();flash("You’ll need better questions. Try again.")})}

// ======================= ERA ACTIVITIES =======================
// "sort": items arrive one by one; swipe/tap them into the right lane before the timer runs out (Rome: what is in your power?)
// "pick": choose the N strongest arguments; weak ones (fallacies) are punished by the crowd (Paris 1791: the pamphlet)
(function(){const css=document.createElement("style");css.textContent=`
#act2{position:fixed;inset:0;z-index:210;display:flex;flex-direction:column;gap:12px;padding:calc(env(safe-area-inset-top) + 14px) 14px calc(env(safe-area-inset-bottom) + 16px);background:radial-gradient(ellipse at 50% 30%,#1d1410f0,#070504f8);color:#f1e6d2;font-family:Georgia,serif;overflow:auto}
#act2.hidden{display:none}#act2 h2{font-family:Marcellus,serif;color:#e9a070;margin:0;font-size:22px}#act2 .sub{color:#b9a88f;font-size:14px;margin:0}
#act2 .item{background:#f1e6d2;color:#2a1d16;border-radius:16px;padding:18px;font-size:19px;line-height:1.35;text-align:center;min-height:90px;display:flex;align-items:center;justify-content:center;box-shadow:0 8px 24px #000a;transition:transform .25s,opacity .25s}
#act2 .timer{height:6px;border-radius:3px;background:#3a2a22;overflow:hidden}#act2 .timer i{display:block;height:100%;background:#d0703f;width:100%}
#act2 .lanes{display:grid;grid-template-columns:1fr 1fr;gap:10px}#act2 .lanes button{padding:18px 10px;border-radius:16px;font:600 16px Georgia,serif;border:0;color:#fff}
#act2 .l1{background:linear-gradient(#7fa35a,#5a7f3a)}#act2 .l2{background:linear-gradient(#6a6f8a,#4a4f6a)}
#act2 .fb{min-height:44px;font-size:15px;color:#dfeccd;text-align:center}#act2 .score{font-family:Marcellus,serif;color:#b9a88f;text-align:center}
#act2 .opts{display:flex;flex-direction:column;gap:8px}#act2 .opts button{background:#241a15;border:1.5px solid #5a4030;border-radius:14px;padding:12px;color:#f1e6d2;font:15px Georgia,serif;text-align:left}
#act2 .opts button.on{border-color:#e9a070;background:#3a2516}#act2 .go{background:linear-gradient(#e08a55,#c25f2e);border:0;color:#fff;border-radius:26px;padding:14px;font:600 16px Georgia,serif}#act2 .go:disabled{opacity:.35}
#act2 .crowd{display:flex;gap:3px;flex-wrap:wrap;justify-content:center;font-size:22px;min-height:30px}`;document.head.appendChild(css);
 const el=document.createElement("div");el.id="act2";el.className="hidden";document.body.appendChild(el)})();
function runActivity(a,done){const el=document.getElementById("act2");el.classList.remove("hidden");const end=(ok,msg)=>{setTimeout(()=>{el.classList.add("hidden");done(ok,msg)},ok?2600:2000)};
  if(a.type==="sort"){const items=a.items.slice().sort(()=>Math.random()-0.5);let i=0,score=0,timer=null,t0=0;const T=a.seconds||7;
    let slow=false;const leave=()=>{clearInterval(timer);el.classList.add("hidden");done(false)};
    const intro=()=>{el.innerHTML=`<h2>${a.title}</h2><p class="sub">${a.sub}</p><div class="item">${items.length} to sort. You need ${a.need} right.</div><div class="lanes"><button class="l1">Start<small style="display:block;font-size:14px;opacity:.8">${T} seconds each</small></button><button class="l2">Take my time<small style="display:block;font-size:14px;opacity:.8">no clock</small></button></div><button class="lv" style="margin-top:14px;min-height:46px;padding:8px 20px;border-radius:22px;border:1.5px solid #2b3a2f66;color:inherit">Not now</button>`;el.querySelector(".l1").onclick=()=>next();el.querySelector(".l2").onclick=()=>{slow=true;next()};el.querySelector(".lv").onclick=leave};
    const next=()=>{if(i>=items.length){const ok=score>=a.need;el.innerHTML=`<h2>${ok?a.winTitle:"Not yet"}</h2><p class="sub">${score} of ${items.length} sorted correctly.</p><div class="item">${ok?a.winText:a.loseText}</div>`;Snd.chime(ok?2:0);return end(ok)}
      const it=items[i];el.innerHTML=`<h2>${a.title}</h2><p class="sub">${a.sub}</p><div class="score">${i+1} / ${items.length} · ${score} right</div><div class="timer"><i></i></div><div class="item">${it.t}</div><div class="lanes"><button class="l1">${a.lanes[0]}</button><button class="l2">${a.lanes[1]}</button></div><div class="fb"></div>`;
      const bar=el.querySelector(".timer i");t0=performance.now();clearInterval(timer);if(slow)bar.style.width="100%";else timer=setInterval(()=>{const f=1-(performance.now()-t0)/1000/T;bar.style.width=Math.max(0,f*100)+"%";if(f<=0){clearInterval(timer);answer(-1)}},50);
      const answer=(lane)=>{clearInterval(timer);const right=lane===it.lane;if(right){score++;Snd.chime(1)}else Snd.thud();el.querySelectorAll(".lanes button").forEach(b=>b.disabled=true);
        el.querySelector(".fb").innerHTML=(lane<0?"Too slow. ":right?"✓ ":"✗ ")+it.why;el.querySelector(".item").style.transform=`translateX(${(lane===0?-1:1)*30}px)`;el.querySelector(".item").style.opacity=.5;i++;setTimeout(next,lane<0||!right?2600:1500)};
      el.querySelector(".l1").onclick=()=>answer(0);el.querySelector(".l2").onclick=()=>answer(1)};intro();return}
  if(a.type==="boss"){let ri=st.bossRound||0,pat=a.patience||6;const owned=()=>Object.keys(CARDS).filter(k=>(PROFILE.cards||[]).includes(k)||(st.cards||[]).includes(k));
    const draw=(msg)=>{const r=a.rounds[ri];const mine=owned();const have=r.accept.filter(k=>mine.includes(k));
      el.innerHTML=`<h2>${a.title}</h2><p class="sub">Round ${ri+1} of ${a.rounds.length} · ${a.foe}’s patience ${"●".repeat(Math.max(0,pat))}</p><div class="item" style="font-size:17px">“${r.claim}”</div><div class="fb">${msg||"Answer with one of the ideas you’ve gathered."}</div>
        <div class="opts">${mine.length?mine.map(k=>`<button data-c="${k}"><b style="font-family:Marcellus,serif;color:#e9a070">${CARDS[k].title}</b><br><span style="font-size:13px;color:#b9a88f">${CARDS[k].tag}</span></button>`).join(""):`<p class="sub">You haven’t gathered any ideas yet. Travel the eras first.</p>`}</div>
        ${have.length?"":`<p class="sub" style="color:#e9c070">None of your ideas answers this yet. ${r.where}</p><button class="go" id="bossLeave">Leave and travel</button>`}`;
      el.querySelectorAll("[data-c]").forEach(b=>b.onclick=()=>{const k=b.dataset.c;if(r.accept.includes(k)){Snd.chime(2);el.innerHTML=`<h2>${a.foe} falters</h2><div class="item" style="font-size:16px">${r.reply[k]||r.replyDefault}</div><div class="fb">${r.learn}</div>`;ri++;st.bossRound=ri;save();
          setTimeout(()=>{if(ri>=a.rounds.length){el.innerHTML=`<h2>${a.winTitle}</h2><div class="item">${a.winText}</div>`;Snd.chime(2);st.bossRound=0;end(true)}else draw()},4200)}
        else{pat--;Snd.thud();if(pat<=0){el.innerHTML=`<h2>${a.foe} laughs you out</h2><div class="item">${a.loseText}</div>`;st.bossRound=ri;save();return end(false)}draw(`${a.foe}: “${r.scoff}” That idea doesn’t answer this claim.`)}});
      const lv=el.querySelector("#bossLeave");if(lv)lv.onclick=()=>{el.classList.add("hidden");done(false)}};draw();return}
  if(a.type==="bridges"){const L={A:[170,40],B:[170,225],C:[150,132],D:[300,132]};const BR=[["A","C",118,100,0],["A","C",182,100,0],["B","C",118,165,0],["B","C",182,165,0],["A","D",300,100,0],["B","D",300,165,0],["C","D",232,132,1]];
    let at=null,used=new Set(),tries=0,path=[];
    const draw=(msg)=>{const svg=`<svg viewBox="0 0 360 260" style="width:100%;max-width:420px;margin:auto;display:block;background:#cfc3a6;border-radius:16px">
      <rect x="0" y="92" width="360" height="80" fill="#6f9fb8"/><ellipse cx="150" cy="132" rx="70" ry="22" fill="#cfc3a6"/><ellipse cx="300" cy="132" rx="40" ry="22" fill="#cfc3a6"/>
      <text x="16" y="30" font-size="13" fill="#4a3a2a">North bank</text><text x="16" y="245" font-size="13" fill="#4a3a2a">South bank</text><text x="120" y="136" font-size="11" fill="#4a3a2a">Kneiphof</text><text x="282" y="136" font-size="11" fill="#4a3a2a">Lomse</text>
      ${BR.map((b,i)=>{const on=used.has(i),can=!on&&(at===null||b[0]===at||b[1]===at);return `<rect data-b="${i}" x="${b[4]?b[2]-22:b[2]-9}" y="${b[4]?b[3]-9:b[3]-14}" width="${b[4]?44:18}" height="${b[4]?18:28}" rx="4" fill="${on?"#6a4a2a":can?"#e9a070":"#a08a6a"}" stroke="#3a2a1a" stroke-width="1.5"/>`}).join("")}
      ${at?`<circle cx="${L[at][0]}" cy="${L[at][1]}" r="9" fill="#c0392b" stroke="#fff" stroke-width="2"/>`:""}</svg>`;
      el.innerHTML=`<h2>${a.title}</h2><p class="sub">${a.sub}</p>${svg}<div class="score">Bridges crossed: ${used.size} / 7 · attempts: ${tries}</div><div class="fb">${msg||(at?"Tap the next bridge from where you stand.":"Tap any bridge to start.")}</div>
        <div class="opts">${tries>=2?`<button id="bQ">Wait. Is this even possible?</button>`:""}<button id="bR">Start again</button></div>`;
      el.querySelectorAll("[data-b]").forEach(r=>r.addEventListener("click",()=>{const i=+r.dataset.b,b=BR[i];if(used.has(i))return;if(at!==null&&b[0]!==at&&b[1]!==at){Snd.thud();return draw("You can only cross a bridge that starts where you are.")}
        if(at===null)at=b[0];used.add(i);at=b[0]===at?b[1]:b[0];Snd.click();if(used.size===7){Snd.chime(2);return draw("…You did it? Check again.")}
        const any=BR.some((x,k)=>!used.has(k)&&(x[0]===at||x[1]===at));if(!any){tries++;Snd.thud();const left=7-used.size;draw(`Stuck! No unused bridge leaves this bank, and ${left} bridge${left>1?"s are":" is"} still uncrossed.`)}else draw()}));
      el.querySelector("#bR").onclick=()=>{if(used.size&&used.size<7)tries++;used.clear();at=null;draw()};const q=el.querySelector("#bQ");if(q)q.onclick=()=>ask()};
    const ask=()=>{const opts=[["No. Each walk enters and leaves a piece of land in pairs, so every land you pass through needs an even number of bridges. Here all four have an odd number, so it can’t be done.",1],["Yes, I just haven’t found the right order yet.",0],["Only if you swim across once.",0]].sort(()=>Math.random()-0.5);
      el.innerHTML=`<h2>Is it possible?</h2><p class="sub">Count the bridges touching each piece of land: North bank 3, South bank 3, Kneiphof 5, Lomse 3.</p><div class="opts">${opts.map((o,i)=>`<button data-o="${i}">${o[0]}</button>`).join("")}</div><div class="fb"></div>`;
      el.querySelectorAll("[data-o]").forEach(b=>b.onclick=()=>{const o=opts[+b.dataset.o];if(o[1]){el.innerHTML=`<h2>${a.winTitle}</h2><div class="item" style="font-size:16px">${a.winText}</div>`;Snd.chime(2);end(true)}else{Snd.thud();b.disabled=true;b.style.opacity=.4;el.querySelector(".fb").textContent="Think about what happens every time you walk through a piece of land: one bridge in, one bridge out."}})};
    draw();return}
  if(a.type==="pick"){const opts=a.opts.slice().sort(()=>Math.random()-0.5);const sel=new Set();
    const draw=()=>{el.innerHTML=`<h2>${a.title}</h2><p class="sub">${a.sub}</p><div class="opts">${opts.map((o,k)=>`<button class="${sel.has(k)?"on":""}" data-k="${k}">${o.t}</button>`).join("")}</div><button class="go" ${sel.size===a.n?"":"disabled"}>${a.goLabel||"Print it"}</button>`;
      el.querySelectorAll("[data-k]").forEach(b=>b.onclick=()=>{const k=+b.dataset.k;if(sel.has(k))sel.delete(k);else if(sel.size<a.n)sel.add(k);Snd.click();draw()});
      el.querySelector(".go").onclick=()=>{const chosen=[...sel].map(k=>opts[k]);const good=chosen.filter(o=>o.good).length;const ok=good===a.n;
        el.innerHTML=`<h2>${ok?a.winTitle:"The crowd isn’t convinced"}</h2><p class="sub">${good} of ${a.n} arguments held up.</p><div class="crowd">${"🙂".repeat(good*4)}${"😠".repeat((a.n-good)*4)}</div><div class="opts">${chosen.map(o=>`<div style="background:${o.good?"#1a2a14":"#2a1414"};border:1px solid ${o.good?"#9fc07a66":"#d0703f66"};border-radius:12px;padding:10px;font-size:14px"><b>${o.good?"✓ Holds up":"✗ "+o.fallacy}</b><br>${o.why}</div>`).join("")}</div>`;
        Snd.chime(ok?2:0);setTimeout(()=>{el.classList.add("hidden");done(ok)},ok?6500:7000)}};draw();return}}
const ACTS=[];let nearAct=null;
function spawnActivities(){if(!ERA.activities)return;st.actsDone=st.actsDone||{};ERA.activities.forEach((a,i)=>{const g=new THREE.Group();g.position.set(a.x,0,a.z);scene.add(g);
    const ring=new THREE.Mesh(new THREE.TorusGeometry(1.1,0.04,8,40),new THREE.MeshBasicMaterial({color:0x9fe07a,transparent:true,opacity:0.75}));ring.rotation.x=Math.PI/2;ring.position.y=0.05;g.add(ring);
    const sp=new THREE.Sprite(new THREE.SpriteMaterial({map:glowTex,color:0x9fe07a,transparent:true,depthWrite:false,blending:THREE.AdditiveBlending}));sp.position.y=2.4;sp.scale.set(0.7,0.7,1);g.add(sp);ACTS.push({i,a,g,ring,sp})})}
function activityTick(T){nearAct=null;let best=2.2;for(const k of ACTS){const done=st.actsDone&&st.actsDone[k.i];k.ring.visible=k.sp.visible=!done;if(!done){k.ring.scale.setScalar(1+Math.sin(T*3)*0.07);k.sp.position.y=2.4+Math.sin(T*2)*0.1}
    if(done||mode!=="walk")continue;const d=Math.hypot(k.a.x-st.px,k.a.z-st.pz);if(d<best){best=d;nearAct=k}}}
function startActivity(k){if(mode!=="walk")return;mode="talk";walkTo=null;$("buildBtn").classList.add("hidden");$("stickBase").classList.add("hidden");$("act").classList.add("hidden");
  runActivity(k.a,(ok)=>{mode="walk";$("buildBtn").classList.remove("hidden");$("stickBase").classList.remove("hidden");if(ok){st.actsDone[k.i]=1;st.insight=(st.insight||0)+2;PROFILE.insight=(PROFILE.insight||0)+2;save();updInsight();flash("✦ +2 insight · "+k.a.label)}else flash("Try again when you’re ready.")})}

function show(id){
  const n=NODES[id];cur=n;curId=id;
  if(n.duel&&ERA.duels&&ERA.duels[n.duel]){if((st.duelsWon||{})[n.duel]){show(n.win);return}startDuel(ERA.duels[n.duel],()=>{st.duelsWon=st.duelsWon||{};if(!st.duelsWon[n.duel]){st.duelsWon[n.duel]=1;PROFILE.insight=(PROFILE.insight||0)+3;save();updInsight();flash(duelSwing(.06))}show(n.win)},()=>{duelSwing(-.08);show(n.lose)});return}
  if(n.refill){st.pat=3;visited.clear()}
  st.retry=!!(n.retry&&visited.has(id));visited.add(id);
  if(n.meter!==undefined)st.meter=n.meter;
  if(n.act)doAct(n.act);
  setMeter();save();
  if(NPCOF[n.who])focus=NPC[NPCOF[n.who]];
  $("who").textContent=WHO[n.who];$("line").className=n.who==="N"?"narr":"";
  const f=FACE[n.who];$("face").classList.toggle("hidden",!f);if(f)$("face").style.backgroundImage=`url("${f}")`;
  $("choices").innerHTML="";$("more").classList.add("hidden");
  full=st.retry?n.retry:n.t;shown=0;clearInterval(typing);
  speaking=NPCOF[n.who]||null;autoEmote(n,full);
  typing=setInterval(()=>{shown=Math.min(full.length,shown+2);$("line").textContent=full.slice(0,shown);Snd.tick(n.who==="N"?"":WHO[n.who]);if(shown>=full.length)doneTyping()},26);
}
function doneTyping(){clearInterval(typing);typing=null;$("line").textContent=full;speaking=null;
  if(cur.choices)$("choices").innerHTML=cur.choices.map((c,i)=>{const own=c[3]&&CARDS[c[3]]&&(st.cards.includes(c[3])||PROFILE.cards.includes(c[3]));return `<button data-i="${i}"${own?' style="border-color:#e9a070"':""}>${own?"✦ ":""}${c[0]}</button>`}).join("");else $("more").classList.remove("hidden")}
function advance(){
  if(typing){shown=full.length;doneTyping();return}
  if(!cur||cur.choices)return;const n=cur;
  const go=()=>{if(n.final){endGame();return}if(n.exit){endTalk();return}show(n.next)};
  if(n.card&&!st.cards.includes(n.card)){showCard(n.card,go);return}
  go();
}
function choose(i){const c=cur.choices[i];Snd.click();
  if(c[2]===1){st.pat--;setMeter();$("meter").classList.remove("shake");void $("meter").offsetWidth;$("meter").classList.add("shake");Snd.thud();if(st.pat<=0){show(ERA.storm||"storm");return}}
  if(c[3])flashUsed(c[3]);show(c[1])}
function flashUsed(k){if(!CARDS[k]||!(st.cards.includes(k)||PROFILE.cards.includes(k)))return;const u=$("used");u.textContent="✦ You used: "+CARDS[k].title;u.classList.add("on");Snd.chime(1);setTimeout(()=>u.classList.remove("on"),2600)}
function showCard(k,then){const c=CARDS[k];st.cards.push(k);$("ideaCount").textContent=st.cards.length;save();
  $("cTitle").textContent=c.title;$("cTag").textContent=c.tag;$("cBody").textContent=c.body;$("cardGlyph").innerHTML=c.glyph;$("cardV").classList.remove("hidden");Snd.chime(0);
  $("keep").onclick=()=>{$("cardV").classList.add("hidden");then()}}
function ideasHTML(){return st.cards.length?st.cards.map(k=>`<div class="mini"><h3>${CARDS[k].title}</h3><p>${CARDS[k].body}</p></div>`).join(""):'<p style="color:var(--dim)">No ideas yet. You earn them by talking to people.</p>'}
$("tap").addEventListener("click",advance);
$("choices").addEventListener("click",e=>{const b=e.target.closest("button");if(b)choose(+b.dataset.i)});
$("ideasBtn").onclick=()=>{$("ideasList").innerHTML=ideasHTML();$("ideasV").classList.remove("hidden")};
$("closeIdeas").onclick=()=>$("ideasV").classList.add("hidden");
$("snd").onclick=()=>{$("snd").textContent=Snd.toggle()?"Sound on":"Sound off"};{const b=document.getElementById("artBtn");if(b){const lab=()=>b.textContent=ILLU?"Painted":"Real";lab();b.onclick=()=>{ILLU=ILLU?0:1;try{localStorage.setItem("tp-art2",ILLU)}catch(e){}if(window.__GP)window.__GP.uniforms.illu.value=ILLU;ILLUU.value=ILLU;lab()}}}

function startNode(id){const sd=(ERA.side||[]).find(x=>x.id===id);if(sd)return (st.followers||[]).includes(id)?sd.after:sd.start;return ERA.startNode(id,st,NPC)}

let nearNpc=null,speaking=null;
function startTalk(n){const s=startNode(n.id);if(!s||mode!=="walk")return;$("hint").style.opacity=0;walkTo=null;$("buildBtn").classList.add("hidden");$("stickBase").classList.add("hidden");st.seen[n.id]=true;mode="talk";talkNpc=n;focus=n;
  input.mx=input.mz=0;stick.id=null;$("stick").classList.add("hidden");$("act").classList.add("hidden");
  $("box").classList.remove("hidden");setMeter();show(questRemark(n,s))}
function endTalk(){mode="walk";$("buildBtn").classList.remove("hidden");$("stickBase").classList.remove("hidden");$("box").classList.add("hidden");speaking=null;focus=null;talkNpc=null;setMeter();updateGoal();save()}
$("act").onclick=()=>{if(nearNpc)startTalk(nearNpc);else if(nearCit)verbOpen(nearCit);else if(nearClaim)challengeClaim(nearClaim);else if(nearAct)startActivity(nearAct)};
function doAct(a){
  if(!a.startsWith("follow:")&&ERA.act)ERA.act(a,st,NPC);
  if(a.startsWith("follow:")){const id=a.slice(7);st.followers=st.followers||[];if(!st.followers.includes(id)){st.followers.push(id);setTimeout(()=>{Snd.chime(0);flash("✦ "+(ERA.names[id]||id)+" joined your school")},600);regroup(false)}}
}
// your school: followers gather around what you've built (or the empty plot)
const PLOT=ERA.plot;
function schoolCentre(){if(!placed.length)return PLOT;let x=0,z=0;placed.forEach(p=>{x+=p.x;z+=p.z});return{x:x/placed.length,z:z/placed.length}}
function regroup(instant){const c=schoolCentre(),F=st.followers||[];F.forEach((id,i)=>{const n=NPC[id];if(!n)return;const a=i/Math.max(3,F.length)*Math.PI*2+0.6,r=3;const tx=c.x+Math.cos(a)*r,tz=c.z+Math.sin(a)*r;
  if(instant){n.walk=null;n.g.position.set(tx,floorAt(tx,tz),tz);n.g.rotation.y=Math.atan2(c.x-tx,c.z-tz)}else n.walk={pts:[[tx,tz]],i:0}});$("fol").textContent=F.length?"· school "+F.length:""}
function goalText(){return ERA.goalText(st,NPC)}

function updateGoal(){{const q=typeof questText==="function"?questText():null;$("goal").classList.toggle("cr",!!q);if(q)$("goalT").innerHTML="<b>"+q+"</b><small>"+(goalText()||"")+"</small>";else $("goalT").textContent=goalText()||""}setMeter();if(st.ended&&(st.followers||[]).length>=(ERA.need||3)&&!st.toldTravel){st.toldTravel=true;save();setTimeout(()=>$("travelV").classList.remove("hidden"),900)}}
function goalTarget(){return (typeof dramaTarget==="function"&&dramaTarget())||ERA.goalTarget(st,NPC)}

function endGame(){if(!st.ended&&typeof dramaHold==="function"&&dramaHold())return;try{setTexts();endAsk()}catch(e){}st.stage=ERA.endStage||2;st.ended=true;save();mode="end";$("buildBtn").classList.add("hidden");$("stickBase").classList.add("hidden");$("box").classList.add("hidden");$("top").classList.add("hidden");$("goal").classList.add("hidden");$("meter").classList.add("hidden");
  $("endIdeas").innerHTML=ideasHTML();$("endV").classList.remove("hidden");$("endV").scrollTop=0;Snd.chime(0)}

/* ======================= BUILDING ======================= */
let buildSel="column",buildRot=0,ghost=null,ghostType=null;const placed=[];
function ghostFor(t){if(ghost)scene.remove(ghost);ghost=PROP[t].clone(true);ghost.traverse(m=>{if(m.isMesh){m.material=m.material.clone();m.material.transparent=true;m.material.opacity=0.55;m.material.emissive=new THREE.Color(0x4a3a10);m.castShadow=false}});scene.add(ghost);ghostType=t}
function topAt(x,z,skip){let y=floorAt(x,z);for(const p of placed){if(p===skip)continue;const d=PIECES[p.t];if(Math.hypot(p.x-x,p.z-z)<Math.max(0.6,d.rad*0.8))y=Math.max(y,p.y+d.top*(p.t==="roof"?0.4:0.98))}return y}
function addPiece(t,x,z,y,r,quiet){const o=PROP[t].clone(true);o.position.set(x,y,z);o.rotation.y=r;scene.add(o);const p={t,x,z,y,r,o,col:null};const d=PIECES[t];
  if(d.solid&&y<1.2){p.col=[x,z,d.solid];colliders.circ.push(p.col)}
  if(d.fire){const f=new THREE.PointLight(0xff9a50,0,9,1.8);f.position.set(0,1.9,0);o.add(f);const s=new THREE.Sprite(new THREE.SpriteMaterial({map:flameTex,color:0xffa050,opacity:0.7,blending:THREE.AdditiveBlending,depthWrite:false,transparent:true}));s.position.set(0,1.75,0);s.scale.set(0.5,0.9,1);o.add(s);p.fl={L:f,s}}
  placed.push(p);if(!quiet){Snd.step();Snd.click()}return p}
function removePiece(p){scene.remove(p.o);if(p.col){const i=colliders.circ.indexOf(p.col);if(i>=0)colliders.circ.splice(i,1)}placed.splice(placed.indexOf(p),1)}
function saveBuilds(){if(MP.guest)return;st.builds=placed.map(p=>[p.t,+p.x.toFixed(2),+p.z.toFixed(2),+p.y.toFixed(2),+p.r.toFixed(2)]);save()}
function buildSpot(){const fx=-Math.sin(st.yaw),fz=-Math.cos(st.yaw);const x=Math.round((st.px+fx*3.2)*2)/2,z=Math.round((st.pz+fz*3.2)*2)/2;return[x,z]}
function targetPiece(){const fx=-Math.sin(st.yaw),fz=-Math.cos(st.yaw);let best=null,bd=4;for(const p of placed){const dx=p.x-st.px,dz=p.z-st.pz,d=Math.hypot(dx,dz);if(d<bd&&(dx*fx+dz*fz)/Math.max(d,0.01)>0.5){bd=d;best=p}}return best}
function enterBuild(){document.body.classList.add("building");if(mode!=="walk")return;mode="build";document.body.classList.add("building");$("buildUI").classList.remove("hidden");$("act").classList.add("hidden");$("goal").classList.add("hidden");$("buildBtn").textContent="Done";renderPalette();ghostFor(buildSel)}
function exitBuild(){document.body.classList.remove("building");mode="walk";setTimeout(()=>regroup(false),50);document.body.classList.remove("building");$("buildUI").classList.add("hidden");$("buildBtn").textContent="Build";if(ghost){scene.remove(ghost);ghost=null}setMeter();saveBuilds()}
const UNLOCK={amphora:2,tree:3,brazier:4,lamp:5,statue:7,fountain:10};function totalInsight(){return PROFILE.insight||0}function locked(k){return (UNLOCK[k]||0)>totalInsight()}
function renderPalette(){$("pal").innerHTML=Object.entries(PIECES).map(([k,d])=>locked(k)?`<button data-k="${k}" style="opacity:.45">🔒 ${d.label} · ${UNLOCK[k]}✦</button>`:`<button data-k="${k}" class="${k===buildSel?"on":""}">${d.label}</button>`).join("")}
$("pal").addEventListener("click",e=>{const b=e.target.closest("button");if(!b)return;if(locked(b.dataset.k)){flash("Earn "+UNLOCK[b.dataset.k]+" insight to unlock this. Expose claims and finish activities.");return}buildSel=b.dataset.k;renderPalette();ghostFor(buildSel);Snd.click()});
$("bRot").onclick=()=>{buildRot+=Math.PI/4;Snd.click()};
$("bPlace").onclick=()=>{const [x,z]=buildSpot();if(Math.hypot(x,z)>32){flash("Too close to the houses");return}{const _p=addPiece(buildSel,x,z,topAt(x,z),buildRot);mpSend({k:"b",b:mpPack(_p)})}saveBuilds()};
$("bDel").onclick=()=>{const p=targetPiece();if(p){removePiece(p);mpSend({k:"b",x:mpPack(p)});saveBuilds();Snd.thud()}else flash("Face a piece you built to remove it")};
$("buildBtn").onclick=()=>{mode==="build"?exitBuild():enterBuild()};
function flash(t){const u=$("used");u.textContent=t;u.classList.add("on");setTimeout(()=>u.classList.remove("on"),2000)}

/* ======================= LOOP ======================= */
let last=performance.now(),T=0,frames=0,fpsT=0,checked=false,stepPhase=0,player=null,preview=null;
const tmp=new THREE.Vector3(),tmp2=new THREE.Vector3(),camPos=new THREE.Vector3(2,3,26),camLook=new THREE.Vector3(0,1.5,0);
let plV=0;let facing=0,gyS=0;const JMP={y:0,v:0,shown:null};function jump(){if(mode!=="walk"&&mode!=="build")return;if(MP.held){MP.held=null;MP.safe=performance.now()+2500;JMP.v=3;return}if(JMP.y>0.02||JMP.v>0)return;JMP.v=5.6;try{Snd.step()}catch(e){}}
function jumpTick(dt){if(JMP.v!==0||JMP.y>0){JMP.v-=16*dt;JMP.y+=JMP.v*dt;if(JMP.y<=0){JMP.y=0;JMP.v=0;try{Snd.step()}catch(e){}}}
  const show=(mode==="walk"||mode==="build");if(show!==JMP.shown){JMP.shown=show;const b=document.getElementById("jumpBtn");if(b)b.style.display=show?"":"none"}}
{const b=document.getElementById("jumpBtn");if(b){const go=e=>{e.preventDefault();e.stopPropagation();jump()};b.addEventListener("pointerdown",go);b.addEventListener("touchstart",go,{passive:false})}}

let STEP=0;   // tests: run one tick of the game without drawing it
function frame(now){
  const dt=Math.max(0,Math.min(0.05,(now-last)/1000))*FO.slow;if(FO.sT>0){FO.sT-=dt/FO.slow;if(FO.sT<=0)FO.slow=1}last=now;T+=dt;
  let mx=input.mx,mz=input.mz;const k=input.keys;
  if(k["w"]||k["arrowup"])mz=-1;if(k["s"]||k["arrowdown"])mz=1;if(k["a"]||k["arrowleft"])mx=-1;if(k["d"]||k["arrowright"])mx=1;
  if(stick.id==="t"&&Math.hypot(input.mx,input.mz)<0.15&&performance.now()-stickHold>350){mz=-1;mx=0}
  let autoV=null;
  if(walkTo&&!mx&&!mz&&(mode==="walk"||mode==="build")){const dx=walkTo.x-st.px,dz=walkTo.z-st.pz,d=Math.hypot(dx,dz);if(d<0.35||walkTo.stuck>0.6){walkTo=null}else autoV=[dx/d,dz/d,d]}
  if(mx||mz)walkTo=null;
  marker.material.opacity=walkTo?0.5+Math.sin(T*6)*0.3:Math.max(0,marker.material.opacity-dt*2);
  const mag=autoV?1:Math.min(1,Math.hypot(mx,mz));let moving=false;
  if((mode==="walk"||mode==="build")&&mag>0.08&&!(LF.lock>0)){const run=!LF.h&&(autoV?autoV[2]>6:(mag>0.9||k["shift"]));const top=MS.top?MS.top:run?4.6:Math.max(.7,1.75*Math.min(1,mag/.9));plV+=(top-plV)*Math.min(1,dt*(top>plV?7:9));const sp=plV;
    const fx=-Math.sin(st.yaw),fz=-Math.cos(st.yaw),rx=Math.cos(st.yaw),rz=-Math.sin(st.yaw);
    const mg=Math.max(Math.hypot(mx,mz),.001);let vx=(fx*-mz+rx*mx)/mg,vz=(fz*-mz+rz*mx)/mg;
    if(autoV){vx=autoV[0];vz=autoV[1]}
    const ox=st.px,oz=st.pz;[st.px,st.pz]=collide(st.px+vx*sp*dt,st.pz+vz*sp*dt,0.35);moving=true;plSp=sp;plVx=vx;plVz=vz;
    if(autoV){const prog=Math.hypot(st.px-ox,st.pz-oz);if(prog<sp*dt*0.3)walkTo.stuck+=dt;else walkTo.stuck=0}
    const want=Math.atan2(vx,vz);let d=want-facing;d=Math.atan2(Math.sin(d),Math.cos(d));facing+=d*Math.min(1,dt*10);
    if(player){play(player,run?"run":"walk",0.22);if(player.act.walk)player.act.walk.timeScale=Math.max(.6,sp/.78);if(player.act.run)player.act.run.timeScale=Math.max(.7,Math.min(1.65,sp/2.6))}
    const A=player&&player.act[run?"run":"walk"],ph=A?Math.floor(A.time/A.getClip().duration*2):Math.floor(T*3);if(ph!==stepPhase){stepPhase=ph;Snd.step()}}
  else{plV=0;if(player)play(player,"idle",0.3)}
  const gyT=floorAt(st.px,st.pz);gyS+=(gyT-gyS)*Math.min(1,dt*14);const gy=gyS;jumpTick(dt);
  if(player){const _wd=watWalk(WAT,st.px,st.pz,gyT,JMP.y,moving?plV:0,moving?plVx*plV:0,moving?plVz*plV:0,dt);player.g.position.set(st.px,gy+JMP.y-_wd,st.pz);player.g.rotation.y=facing;player.mixer.update(dt)}
  // --- camera ---
  if(mode==="creator"&&preview){preview.g.rotation.y=Math.sin(T*0.6)*0.6;preview.mixer.update(dt);const p=preview.g.position,por=innerWidth<innerHeight;if(ERA.pickAt){p.x=ERA.pickAt[0];p.z=ERA.pickAt[1]}p.y=floorAt(p.x,p.z);tmp.set(p.x,p.y+(por?-0.62:0.6),p.z);camPos.lerp(tmp2.set(p.x,p.y+1.15,p.z+(por?4.3:3.2)),Math.min(1,dt*4));camLook.lerp(tmp,Math.min(1,dt*4))}
  else if(player&&document.body.classList.contains("looking")){const p=player.g.position,fx=Math.sin(facing),fz=Math.cos(facing);tmp.set(p.x,p.y-.5,p.z);camPos.lerp(tmp2.set(p.x+fx*4.1,p.y+1.0,p.z+fz*4.1),Math.min(1,dt*4));camLook.lerp(tmp,Math.min(1,dt*4))}
  else if(mode==="title"){const q=ERA.titleCam||(ERA.prologue&&[ERA.prologue[0].cam,ERA.prologue[0].look]),a=T*0.05;if(q){camPos.set(q[0][0]+Math.sin(a*2)*.8,q[0][1]+Math.sin(a*.7)*.25,q[0][2]+Math.cos(a*2)*.8);camLook.set(q[1][0],q[1][1],q[1][2])}else{camPos.set(4+Math.sin(a)*6,4.2,26+Math.cos(a)*2);camLook.set(-6,1.2,-8)}}
  else if(mode==="talk"&&typeof DUEL!=="undefined"&&DUEL&&!$("duel").classList.contains("hidden")&&duelNpc()&&player){   // a duel is face to face: chest-up, the opponent fills the top half
    const f=duelNpc().g,p=f.position,a=f.rotation.y;const k=1.85;tmp2.set(p.x+Math.sin(a+.24)*k,p.y+1.36,p.z+Math.cos(a+.24)*k);camPos.lerp(tmp2,Math.min(1,dt*3));camLook.lerp(tmp.set(p.x,p.y+.80,p.z),Math.min(1,dt*3.4))}
  else if(((mode==="talk"&&focus)||(mode==="sway"&&swT))&&player){const fp=(mode==="sway"?swT:focus).g.position,swm=mode==="sway";tmp.set(fp.x-st.px,0,fp.z-st.pz);const dist=Math.max(0.5,tmp.length());tmp.normalize();
    const rx=-tmp.z,rz=tmp.x;if(swm)tmp2.set(fp.x-tmp.x*swD+rx*swD*0.3,gy+(swT.sell?2.05:1.35),fp.z-tmp.z*swD+rz*swD*0.3);else tmp2.set(st.px-tmp.x*1.45+rx*1.3,gy+(swm&&swT&&swT.sell?1.95:1.28),st.pz-tmp.z*1.45+rz*1.3);camPos.lerp(tmp2,Math.min(1,dt*(swm?6:2.5)));player.g.visible=!swm||Math.hypot(camPos.x-st.px,camPos.z-st.pz)>1.25;
    camLook.lerp(tmp2.set(fp.x,fp.y+(swm?1.22:innerWidth<innerHeight?0.55:0.8),fp.z),Math.min(1,dt*(swm?7:3)));
    const want=Math.atan2(tmp.x,tmp.z);let d=want-facing;d=Math.atan2(Math.sin(d),Math.cos(d));facing+=d*Math.min(1,dt*5);st.yaw=Math.atan2(-tmp.x,-tmp.z)}
  else{const dist=innerWidth<innerHeight?5.2:4.4,ly=innerWidth<innerHeight?1.38:.9;const cp=Math.cos(pitch);tmp.set(st.px,gy+ly,st.pz);
    tmp2.set(st.px+Math.sin(st.yaw)*cp*dist,gy+ly-Math.sin(pitch)*dist,st.pz+Math.cos(st.yaw)*cp*dist);tmp2.y=Math.max(gy+0.4,tmp2.y);
    {let k=1;if(SOL.h)camClear(st.px,gy+ly,st.pz,tmp2);else for(let q=0.12;q<=1.0;q+=0.04){const x=st.px+(tmp2.x-st.px)*q,z=st.pz+(tmp2.z-st.pz)*q;if(colliders.circ.some(c=>c[2]>0.35&&Math.hypot(x-c[0],z-c[1])<c[2]+0.2)||colliders.box.some(b=>x>b[0]-0.2&&x<b[1]+0.2&&z>b[2]-0.2&&z<b[3]+0.2)){k=Math.max(0.28,q-0.06);break}}if(k<1){tmp2.x=st.px+(tmp2.x-st.px)*k;tmp2.z=st.pz+(tmp2.z-st.pz)*k;tmp2.y=gy+0.9+(tmp2.y-gy-0.9)*k+0.35*(1-k)}}
    camPos.lerp(tmp2,Math.min(1,dt*8));camLook.lerp(tmp,Math.min(1,dt*10))}
  camera.position.copy(camPos);camera.lookAt(camLook);if(window.__camO){camera.position.fromArray(window.__camO[0]);camera.lookAt(window.__camO[1][0],window.__camO[1][1],window.__camO[1][2])}focusCam(dt);
  // --- fires ---
  let nearFire=0;
  const allF=fires.concat(placed.filter(p=>p.fl).map(p=>p.fl));
  for(const f of fires){f.ph+=dt;const kf=0.82+Math.sin(f.ph*9.1)*0.08+Math.sin(f.ph*23.3)*0.06+Math.random()*0.06;if(f.L)f.L.intensity=f.base*kf;f.halo.material.opacity=0.12+kf*0.1;
    f.fl.forEach((s,i)=>{const q=f.ph*(5+i*1.7)+i;s.scale.set((0.45+Math.sin(q)*0.08)*f.sc,(0.85+Math.sin(q*1.3)*0.2+i*0.05)*f.sc,1);s.position.y=f.top+0.3*f.sc+Math.sin(q*0.8)*0.04;s.material.rotation=Math.sin(q*0.6)*0.15});
    nearFire=Math.max(nearFire,1-Math.hypot(f.pos.x-st.px,f.pos.z-st.pz)/8)}
  placed.forEach((p,i)=>{if(p.fl){const kf=0.8+Math.sin(T*9+i)*0.1+Math.random()*0.08;p.fl.L.intensity=1.1*kf;p.fl.s.scale.set(0.5,0.8+kf*0.2,1);nearFire=Math.max(nearFire,1-Math.hypot(p.x-st.px,p.z-st.pz)/8)}});
  Snd.fire(Math.max(0,nearFire));
  for(let i=0;i<EM;i++){ePos[i*3]+=eVel[i*3]*dt+Math.sin(T*2+i)*0.002;ePos[i*3+1]+=eVel[i*3+1]*dt;ePos[i*3+2]+=eVel[i*3+2]*dt;if(ePos[i*3+1]>fires[i%fires.length].pos.y+2.6+Math.random())resetE(i,false)}eGeo.attributes.position.needsUpdate=true;
  dust.position.set(st.px,0,st.pz);for(let i=0;i<DM;i++){dPos[i*3]+=Math.sin(T*0.3+i)*0.002;dPos[i*3+1]+=ERA.snow?-dt*0.9:Math.cos(T*0.2+i*1.3)*0.0015;if(dPos[i*3+1]<0)dPos[i*3+1]=6}dGeo.attributes.position.needsUpdate=true;
  // --- NPCs ---
  nearNpc=null;let best=2.6;const tgt=goalTarget();
  for(const id in NPC){const n=NPC[id];if(!n||!n.g.visible)continue;
    if(n.walk){const p=n.walk.pts[n.walk.i];const dx=p[0]-n.g.position.x,dz=p[1]-n.g.position.z,d=Math.hypot(dx,dz);
      if(d<0.1){n.walk.i++;if(n.walk.i>=n.walk.pts.length){if(n.walk.hide)n.g.visible=false;n.walk=null;play(n,"idle")}}
      else{let e=Math.atan2(dx,dz)-n.g.rotation.y;e=Math.atan2(Math.sin(e),Math.cos(e));n.g.rotation.y+=Math.max(-3.6,Math.min(3.6,e*6))*dt;const end=n.walk.i===n.walk.pts.length-1&&!n.walk.hide?Math.min(1,d*1.6+.25):1,top=Math.min(1.5,(n.ws||1)*1.7)*Math.max(0,Math.cos(e))*end;n.v=(n.v||0)+(top-(n.v||0))*Math.min(1,dt*4);const s=Math.min(d,n.v*dt);n.g.position.x+=dx/d*s;n.g.position.z+=dz/d*s;play(n,"walk",0.25);if(n.act&&n.act.walk)n.act.walk.timeScale=Math.max(.5,n.v/(n.ws||.78))}
      n.g.position.y=floorAt(n.g.position.x,n.g.position.z)}
    else{n.v=0;const talking=speaking===id;
      const near=Math.hypot(n.g.position.x-st.px,n.g.position.z-st.pz)<6;
      let lookAt=null;if(mode==="talk"&&focus&&talkNpc&&(n===talkNpc||n===focus||(id==="socrates"&&talkNpc.id==="euthyphro")))lookAt=(speaking&&speaking!==id&&NPC[speaking])?NPC[speaking].g.position:tmp.set(st.px,0,st.pz);
      else if(near)lookAt=tmp.set(st.px,0,st.pz);
      n.listen=mode==="talk"&&n===talkNpc&&!talking;if(lookAt){const want=Math.atan2(lookAt.x-n.g.position.x,lookAt.z-n.g.position.z);let d=want-n.g.rotation.y;d=Math.atan2(Math.sin(d),Math.cos(d));const lim=mode==="talk"?.22:.95;if(Math.abs(d)>(n.trn?.12:lim))n.trn=1;else n.trn=0;n.av=(n.av||0)+((n.trn?Math.max(-2.4,Math.min(2.4,d*3.5)):0)-(n.av||0))*Math.min(1,dt*7);n.g.rotation.y+=n.av*dt;n.lookD=d}else{n.lookD=null;n.trn=0;n.av=0}const shuf=n.trn&&Math.abs(n.av)>.9;play(n,shuf?"walk":talking?"talk":"idle",shuf?.18:.35);if(shuf&&n.act&&n.act.walk)n.act.walk.timeScale=.95}
    if(n.rig&&!n.pup&&(n.hd===undefined||n.hdc!==n.c)){n.hdc=n.c;n.hq=null;n.hd=n.c.getObjectByName("Head")||null}if(n.hd)headOff(n,n.hd);n.mixer.update(dt);if(n.hd&&n.rig&&!n.pup)headOn(n,n.hd,n.lookD||0,dt);
    n.ring.material.opacity=(n===tgt&&mode==="walk")?0.35+Math.sin(T*3)*0.25:0;
    const d=Math.hypot(n.g.position.x-st.px,n.g.position.z-st.pz);if(mode==="walk"&&d<best&&startNode(id)){best=d;nearNpc=n}}
  if(nearNpc&&nearCit&&Math.hypot(nearCit.x-st.px,nearCit.z-st.pz)<Math.hypot(nearNpc.g.position.x-st.px,nearNpc.g.position.z-st.pz)-0.8)nearNpc=null;if(mode==="walk"){const a=$("act");if(nearNpc){a.textContent="Talk to "+((ERA.names&&ERA.names[nearNpc.id])||({socrates:"Socrates",euthyphro:"Euthyphro",guard:"the guard",woman:"the water-carrier"})[nearNpc.id]||"them");a.classList.remove("hidden")}else if(nearCit){a.textContent="Talk to "+(nearCit.name||nearCit.role.replace(/^An? /,m=>m.toLowerCase()));a.classList.remove("hidden")}else if(nearClaim){a.textContent="Challenge: “"+nearClaim.c.label+"”";a.classList.remove("hidden")}else if(nearAct){a.textContent=nearAct.a.label;a.classList.remove("hidden")}else a.classList.add("hidden");
    if(tgt){const ang=Math.atan2(-(tgt.g.position.x-st.px),-(tgt.g.position.z-st.pz));let d=ang-st.yaw;d=Math.atan2(Math.sin(d),Math.cos(d));$("arrow").style.transform=`rotate(${-d}rad)`}}
  if(mode==="build"&&ghost){const [x,z]=buildSpot();ghost.position.set(x,topAt(x,z)+0.02,z);ghost.rotation.y=buildRot;const tp=targetPiece();placed.forEach(p=>p.o.traverse(m=>{if(m.isMesh&&m.material.emissive)m.material.emissive.setHex(p===tp?0x401808:0)}))}
  if(ERA.tick)ERA.tick(dt,T);worldTick(T);PPOS.value.set(st.px,0,st.pz);crowdTick(dt);citizenTick(dt);apartTick(dt);marketTick(dt);illuTick(dt);smokeTick(dt);swayTick();lifeTick();tableTick();claimTick(T);activityTick(T);if(player)contact(player.g,0.9);for(const id in NPC)contact(NPC[id].g,0.9);moonL.target.position.set(st.px,0,st.pz);moonL.position.copy(moonL.target.position).add(tmp.copy(moonPos).normalize().multiplyScalar(60));
  sightTick();sightMarks();hintTick(dt);throngTick(dt);handTick(dt);mpTick(dt);waterTick(dt);cloakTick(dt);msTick(dt);crownTick();dcTick(dt);placeTick(dt);homeTick(dt);if(mode==='build')placeHint();cineTick(dt);occTick();if(STEP){STEP=0;return}if(window.__lazy){if(window.__lazy>1)window.__lazy--;else{setTimeout(()=>requestAnimationFrame(frameS),30);return}}
  nearHide();cullTick();grade.uniforms.t.value=T%10;
  if(useComp)comp.render();else{R.toneMapping=THREE.ACESFilmicToneMapping;R.render(scene,camera)}
  gqTick(now);
  requestAnimationFrame(frameS);
}
let frameErr=0;function frameS(now){try{frame(now)}catch(e){if(frameErr++<5)console.error("frame",e);requestAnimationFrame(frameS)}}   // one bad thing may not stop the game
requestAnimationFrame(frameS);

/* ======================= BOOT ======================= */
const ERA_LIST=[["athens","index.html","I · Athens, 399 BC"],["liang","liang.html","II · Daliang, 320 BC"],["rome","rome.html","III · Carnuntum, 171"],["cordoba","cordoba.html","IV · Córdoba, 1180"],["konigsberg","konigsberg.html","V · Königsberg, 1784"],["paris1791","paris1791.html","VI · Paris, 1791"],["paris1943","paris1943.html","VII · Paris, 1943"],["jerusalem","jerusalem.html","VIII · Jerusalem, 1961"],["today","today.html","IX · Today"],["school","school.html","✦ Your School"]];
const PLAYERS=[["pl_boy","Boy"],["pl_girl","Girl"]];
if(PROFILE.char&&!PROFILE.char.startsWith("pl_"))delete PROFILE.char;
let saved=null,choice=Math.max(0,PLAYERS.findIndex(p=>p[0]===PROFILE.char));
// the plot for your school
{const P=ERA.plot,g=new THREE.Group();g.position.set(P.x,0,P.z);scene.add(g);
 for(const [x,z,w,d] of [[0,-4,8,0.3],[0,4,8,0.3],[-4,0,0.3,8],[4,0,0.3,8]])mesh(rbox(w,0.16,d,0.06),M.marble,x,0.08,z,false,true,g);
 const c=document.createElement("canvas");c.width=256;c.height=96;const x=c.getContext("2d");x.fillStyle="#fff4dc";x.fillRect(0,0,256,96);x.strokeStyle="#e8826a";x.lineWidth=8;x.strokeRect(4,4,248,88);x.fillStyle="#5a3a22";x.font="bold 30px Marcellus, Georgia, serif";x.textAlign="center";x.fillText("Your school",128,60);
 const t=new THREE.CanvasTexture(c);t.encoding=THREE.sRGBEncoding;mesh(new THREE.PlaneGeometry(1.5,0.56),mat(0xffffff,0.8,{map:t,side:THREE.DoubleSide}),0,1.4,-4.2,false,false,g);
 mesh(new THREE.CylinderGeometry(0.06,0.06,1.4,6),M.wood,0,0.7,-4.25,true,true,g)}
function setTexts(){document.title="The Turning Points · "+ERA.short;
  $("title").querySelector(".ch").textContent=ERA.chapter;$("title").querySelector(".sub").textContent=ERA.sub;
  $("top").querySelector(".where").firstChild.textContent=ERA.where+" ";
  $("endV").querySelector("ol").innerHTML=(ERA.claims?[["Claims you exposed",Object.keys(st.claimsDone||{}).length+" of "+ERA.claims.length+(Object.keys(st.claimsDone||{}).length<ERA.claims.length?". There are still claims out there; keep exploring before you travel on.":". You questioned everything.")]]:[]).concat(typeof dramaEndItems==="function"?dramaEndItems():ERA.endItems).map(([a,b])=>`<li><span>${a}</span><div>${b}</div></li>`).join("");
  $("endV").querySelector(".q").textContent=ERA.endQ;$("endV").querySelector(".next").innerHTML=ERA.nextHTML;$("endV").querySelector(".small").innerHTML=ERA.credits;
  $("travelV").querySelector("h2").textContent=ERA.travelTitle;$("travelV").querySelector("p").textContent=ERA.travelText;if(ERA.next&&!$("goNext")){const n=document.createElement("button");n.id="goNext";n.className="big";n.textContent="Next chapter ▸";n.onclick=()=>location.href=ERA.next;const r=$("roam");r.parentNode.insertBefore(n,r);r.className="ghost"}$("travelOk").textContent=ERA.next?"Travel on":"Keep building";$("meter").firstChild.textContent=(ERA.meterLabel||"Patience")+" ";$("meter").firstChild.textContent=(ERA.meterLabel||"Patience")+" ";
  const i=ERA_LIST.findIndex(e=>e[0]===ERA.key);const list=ERA_LIST;
  if(!$("hook")){const h=document.createElement("p");h.id="hook";h.innerHTML=ERA.hook||"";$("title").insertBefore(h,$("title").querySelector(".ch").nextSibling.nextSibling)}
  let ch=$("chapters");if(!ch){ch=document.createElement("div");ch.id="chapters";ch.className="hidden";const o=document.createElement("button");o.id="eraOpen";o.textContent="Choose another era";o.onclick=()=>{ch.classList.toggle("hidden");o.textContent=ch.classList.contains("hidden")?"Choose another era":"Close"};$("title").appendChild(o);$("title").appendChild(ch)}
  ch.innerHTML=list.map(e=>`<a href="${e[1]}" ${e[0]===ERA.key?"data-cur":""}>${PROFILE.done[e[0]]?"✓ ":""}${e[2]}</a>`).join("");
  // in-game travel menu: jump between eras at any time
  if(!$("erasBtn")){const b=document.createElement("button");b.id="erasBtn";b.textContent="Eras";$("top").insertBefore(b,$("snd"));
    const m=document.createElement("div");m.id="eraMenu";m.className="veil hidden";m.style.cssText="z-index:150";m.innerHTML=`<div class="card" style="max-width:420px;margin:auto;background:#1a120e;border:1px solid #d0703f66;border-radius:18px;padding:18px;color:#f1e6d2;font-family:Georgia,serif"><h2 style="font-family:Marcellus,serif;margin:0 0 4px;color:#e9a070">Travel through time</h2><p style="color:#b9a88f;margin:0 0 12px;font-size:14px">Your ideas and your school come with you. Progress in each era is kept.</p><div id="eraList" style="display:flex;flex-direction:column;gap:8px"></div><button id="eraClose" style="margin-top:12px;width:100%;padding:12px;border-radius:22px;border:1px solid #d0703f88;background:#120d0b;color:#f1e6d2;font:15px Georgia,serif">Stay here</button></div>`;document.body.appendChild(m);
    b.onclick=()=>{const FL=PROFILE.flags||{},ch=Object.keys(FL).filter(k=>FL[k].good).length,dn=Object.keys(FL).length;
      m.querySelector("h2").textContent="Your timeline";m.querySelector("p").innerHTML=dn?(ch?"<b style='color:#f2d28a'>"+ch+" of "+dn+"</b> turning points went differently in your telling than in the history books. People in later eras have heard.":"So far your timeline runs as history did. Any era can be played again."):"Your ideas and your school come with you. What you decide in each era is written here.";
      $("eraList").innerHTML=ERA_LIST.map(e=>{const f=FL[e[0]],here=e[0]===ERA.key;return `<div style="border-radius:14px;${here?"background:#d0703f;color:#fff":"background:#241a15;color:#f1e6d2;border:1px solid "+(f&&f.good?"#e9c070":"#5a4030")}"><a href="${e[1]}" style="display:block;padding:11px 14px ${f?"2px":"11px"};text-decoration:none;color:inherit;font:16px Marcellus,serif">${e[2]}${PROFILE.done[e[0]]?" <span style=\"color:#9fc07a\">✓</span>":""}${here?" · you are here":""}</a>${f?`<div style="padding:0 14px 10px;font:13.5px Georgia,serif;color:${here?"#fff":f.good?"#f2d28a":"#b9a88f"}">${f.good?"✦ In your timeline: ":"As it went: "}${f.title||f.flag}${f.votes?" ("+f.votes+" of "+f.total+")":""} · <a href="${e[1]}?redo=1" style="color:inherit">↺ live it again</a></div>`:""}</div>`}).join("");m.classList.remove("hidden")};
    $("eraClose").onclick=()=>m.classList.add("hidden")}}
function ready(){
  for(const n of ERA.npcs){NPC[n.id]=makeActor(n.id,LOOKS[n.id]?n.id:{},n.x,n.z,n.rot||0);if(n.hidden)NPC[n.id].g.visible=false;if(LOOKS[n.id])FACE[n.who]=portrait(LOOKS[n.id])}
  loadCustoms();try{spawnCrowd()}catch(e){console.warn(e)}try{lampLights()}catch(e){console.warn(e)}try{spawnProps()}catch(e){console.warn(e)}try{spawnCitizens()}catch(e){console.warn(e)}try{spawnClaims();updInsight()}catch(e){console.warn("claims",e)}try{spawnActivities()}catch(e){console.warn("acts",e)}setTimeout(()=>{try{spawnThrong()}catch(e){console.warn('throng',e)}},600);PLACE_Q.forEach(f=>f());setTexts();
  $("bar").firstElementChild.style.width="100%";$("begin").disabled=false;$("note").textContent=ERA.note;
  try{saved=JSON.parse(localStorage.getItem("tp-"+ERA.key)||"null")}catch(e){}
  if(saved&&/[?&]redo=1/.test(location.search)){const o=saved;saved=Object.assign(freshState(),{started:true,builds:o.builds||[],coins:o.coins,items:o.items});if(PROFILE.flags)delete PROFILE.flags[ERA.key]}
  if(saved&&saved.started){$("cont").classList.remove("hidden");$("cont").className="big";$("begin").className="ghost";$("begin").textContent="Start again";$("begin").parentNode.style.cssText="display:flex;flex-direction:column-reverse;align-items:center"}
  getModel(PROFILE.char||PLAYERS[0][0]).catch(()=>{});
}
function showCreator(){mode="creator";$("title").classList.add("hidden");$("creator").classList.remove("hidden");
  $("creator").querySelector(".cbox").innerHTML=`<h2>Who are you?</h2><p style="text-align:center;margin:0 0 10px;color:#8a6a4a">You’ll carry this person through every era.</p><div class="chips" style="flex-wrap:wrap;justify-content:center">${PLAYERS.map((p,i)=>`<button data-i="${i}" class="${i===choice?"on":""}">${p[1]}</button>`).join("")}</div><div id="cLook"></div><div class="cbtns"><button class="big" id="cGo">${ERA.stepIn}</button></div>`;
  const cl=$("cLook");cl.innerHTML=lookRows();cl.onclick=e=>lookClick(e,()=>{cl.innerHTML=lookRows();if(preview&&preview.rig)lookOn(preview.c,PLAYERS[choice][0],PROFILE.look)});setPreview(choice)}
function setPreview(i){choice=i;[...$("creator").querySelectorAll("button[data-i]")].forEach(b=>b.classList.toggle("on",+b.dataset.i===i));
  if(!preview){preview=makeActor("preview",{},2,ERA.start[1]-0.2,0);preview.g.position.x=ERA.start[0]}
  preview.c.visible=false;getModel(PLAYERS[i][0]).then(g=>{if(choice!==i||!preview)return;attachRig(preview,{scene:THREE.SkeletonUtils.clone(g.scene),animations:g.animations},1);lookOn(preview.c,PLAYERS[i][0],PROFILE.look)}).catch(()=>{})}
$("creator").addEventListener("click",e=>{const b=e.target.closest("button");if(!b)return;if(b.dataset.i!==undefined){setPreview(+b.dataset.i);Snd.click()}
  if(b.id==="cGo"){PROFILE.char=PLAYERS[choice][0];st=freshState();$("creator").classList.add("hidden");start()}});
function start(){
  Snd.start();visited.clear();
  if(preview){scene.remove(preview.g);preview=null}
  if(player)scene.remove(player.g);player=makeActor("player",{},st.px,st.pz,0);player.c.visible=false;
  getModel(PROFILE.char||PLAYERS[0][0]).then(g=>{attachRig(player,{scene:THREE.SkeletonUtils.clone(g.scene),animations:g.animations},1);lookMine(player)}).catch(()=>{player.c.visible=true});
  facing=Math.PI+(st.yaw||0);
  placed.slice().forEach(removePiece);(st.builds||[]).forEach(b=>{if(PROP[b[0]])addPiece(b[0],b[1],b[2],b[3],b[4],true)});
  if(ERA.restore)ERA.restore(st,NPC);
  st.followers=st.followers||[];regroup(true);
  $("title").classList.add("hidden");$("endV").classList.add("hidden");$("top").classList.remove("hidden");$("buildBtn").classList.remove("hidden");$("stickBase").classList.remove("hidden");$("hint").classList.remove("hidden");$("hint").style.opacity=1;$("ideaCount").textContent=st.cards.length;
  st.claimsDone=st.claimsDone||{};st.actsDone=st.actsDone||{};st.meter=false;pitch=-0.2;mode="walk";updateGoal();save();if(!st.ended&&st.storyDone)setTimeout(()=>{if(mode!=="walk"||!SW)return;if(SW.verdict)endGame();else if(SW.clock<=0||st.closed)courtOpen()},1500);
  if(ERA.prologue&&!st.seen.__pro){st.seen.__pro=true;save();cine(ERA.prologue,()=>{if(ERA.intro&&!st.seen.__intro){st.seen.__intro=true;startScript(ERA.intro)}})}else if(ERA.intro&&!st.seen.__intro){st.seen.__intro=true;setTimeout(()=>{mode="walk";startScript(ERA.intro)},700)}}
function startScript(id){mode="talk";talkNpc=null;focus=null;$("buildBtn").classList.add("hidden");$("stickBase").classList.add("hidden");$("act").classList.add("hidden");$("box").classList.remove("hidden");setMeter();show(id)}
$("begin").onclick=()=>{Snd.start();if(saved&&saved.started&&!$("begin").dataset.sure){if($("sureV"))return;const v=document.createElement("div");v.id="sureV";v.className="veil";v.style.zIndex=160;v.innerHTML='<div class="card"><h2>Start this chapter again?</h2><p>What you did in '+(ERA.place||"this era")+' is erased. Your ideas and your school stay.</p><button class="big" id="sureN">Keep my progress</button><button class="ghost" id="sureY">Erase and start again</button></div>';document.body.appendChild(v);$("sureN").onclick=()=>v.remove();setTimeout(()=>{const y=$("sureY");if(y)y.onclick=()=>{v.remove();$("begin").dataset.sure=1;$("begin").click()}},500);return}if(PROFILE.char){st=freshState();start()}else showCreator()};
$("cont").onclick=()=>{Snd.start();st=Object.assign(freshState(),saved);start()};
$("again").onclick=()=>{const b=st.builds;st=freshState();st.builds=b;start()};
$("travelOk").onclick=()=>{$("travelV").classList.add("hidden");if(ERA.next)location.href=ERA.next};
$("roam").onclick=()=>{$("endV").classList.add("hidden");$("top").classList.remove("hidden");$("buildBtn").classList.remove("hidden");$("stickBase").classList.remove("hidden");mode="walk";updateGoal()};
if(hot&&hot.ready)hot.ready(()=>{});
ready();
window.__dbg={Snd,emote,CITS,MK,PROPS,CK,msStop,dcThrow,dcShut,DC,dcUp,gameOpen,FO,MS,msBegin,msFree,placeFind,PL,mpGot,BT,WU,GQ,gqSet,btTick,warmTick,cullTick,HM,home,homeBuild,homeTalk,homeQuarrel,homePack,homeUnpack,homeStones,hDays,LF,ANI,aniRig,floorAt,knock:(c,a,f)=>citKnock(c,a,f,true),AONE,liftDo,liftThrow,lookOpen,PROFILE,WAT,watAt,MP,mpHost,mpJoin,mpSend,mpOpen,addPiece,colliders,placed,SOL,THR,solAt,solPush,blocked,collide,ERA,handDo,jump,JMP,swayVotes,TACT,lifeTap,lifeHit,waySchool,floorAt,plAct,pa:()=>PA,du:()=>DU,sw:()=>SW,pl:()=>player,R,moonL,scene,camera,carModel,CROWD,setPitch:(p)=>{pitch=p},info:()=>JSON.stringify(R.info.render),gt:()=>{const t=goalTarget();return t?t.id:null},gs:()=>{const t=ERA.goalTarget(st,NPC);return t?t.id:null},charFix:()=>{cullN=0},input,step:dt=>{const l=last;STEP=1;frame(l+dt*1000);last=performance.now()},dbgTap:(x,y)=>{ray.setFromCamera({x:x/innerWidth*2-1,y:-(y/innerHeight)*2+1},camera);const h=ray.ray.intersectPlane(gPlane,hitP);return JSON.stringify({h,o:ray.ray.origin,d:ray.ray.direction,mode,look})},walk:()=>walkTo,tapT:(x,y)=>{look={id:null,x,y,sx:x,sy:y,t0:performance.now()};maybeTap(x,y);return walkTo},st:()=>st,NPC,startTalk,advance,choose,tp:(x,z,y)=>{st.px=x;st.pz=z;st.yaw=y},mode:()=>mode,cur:()=>curId,placed,addPiece,enterBuild,exitBuild,pl:()=>player};
}