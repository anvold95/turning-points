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
  let gen=0,lp=null,an=null,vol=1,mend=0,zero=0,tagA=null,sink="";const setTimeout=(f,ms)=>{const g=gen;return window.setTimeout(()=>{if(g===gen)f()},ms)},setInterval=(f,ms)=>{const g=gen,i=window.setInterval(()=>{if(g===gen)f();else clearInterval(i)},ms);return i};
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
  // a call, another app or a locked screen stops the sound; a phone only lets it start again when a finger is lifted, so every such touch asks
  let wT=0,wC=-1,tries=0;const wake=()=>{try{const p=ctx.resume();p&&p.catch&&p.catch(()=>{})}catch(e){}},LV=()=>on?.9*vol:0;
  const IOS=/iP(hone|ad|od)/.test(navigator.userAgent)||/Mac/.test(navigator.platform||"")&&navigator.maxTouchPoints>1;
  // an iPhone lets the ring switch silence a web page unless it plays a recording: so it plays one, of nothing at all
  function hush(){if(!IOS)return;try{if(!tagA){const n=8000,b=new Uint8Array(44+n),v=new DataView(b.buffer),w=(o,t)=>{for(let i=0;i<t.length;i++)b[o+i]=t.charCodeAt(i)};w(0,"RIFF");v.setUint32(4,36+n,true);w(8,"WAVEfmt ");v.setUint32(16,16,true);v.setUint16(20,1,true);v.setUint16(22,1,true);v.setUint32(24,8000,true);v.setUint32(28,8000,true);v.setUint16(32,1,true);v.setUint16(34,8,true);w(36,"data");v.setUint32(40,n,true);b.fill(128,44);
    tagA=new Audio(URL.createObjectURL(new Blob([b],{type:"audio/wav"})));tagA.loop=true;tagA.setAttribute("playsinline","")}if(tagA.paused){const p=tagA.play();p&&p.catch&&p.catch(()=>{})}}catch(e){}}
  // everything is thrown away and made anew: the one cure that works whatever is wrong
  function anew(why){const o=ctx;console.warn("sound made anew",why||"");mend++;gen++;ctx=null;an=null;zero=0;tries=0;wC=-1;for(const k in cache)delete cache[k];try{window.SND_FIX&&SND_FIX()}catch(e){}try{o&&o.close&&o.close().catch(()=>{})}catch(e){}start()}
  const again=()=>{if(!ctx){if(typeof mode!=="undefined"&&mode!=="title"&&document.hidden===false)start();return}if(document.hidden)return;hush();if(ctx.state!=="running"){const n=performance.now();if(n-wT>700){wT=n;if(++tries>3){anew("would not wake");return}}wake();return}tries=0;
    // it says it is running, but its clock stands still
    const n=performance.now();if(n-wT>1500){if(wC===ctx.currentTime){wT=n;anew("clock stands still");return}wT=n;wC=ctx.currentTime}};
  for(const e of["pointerup","touchend","click","keydown"])addEventListener(e,again,{capture:true,passive:true});
  document.addEventListener("visibilitychange",()=>{if(!ctx)return;if(document.hidden){ctx.suspend();if(tagA)tagA.pause()}else{wake();hush()}});addEventListener("pageshow",()=>{if(ctx)wake()});addEventListener("focus",()=>{if(ctx&&ctx.state!=="running")wake()});
  // somebody listens at the very end of the line: a bad number that has got stuck, or a silence where there should be wind and birds, and the sound is made anew
  const EB=new Float32Array(2048);function peak(){if(!an)return 0;an.getFloatTimeDomainData(EB);let p=0;for(let i=0;i<2048;i+=2){const v=Math.abs(EB[i]);if(!(v<1e6))return NaN;if(v>p)p=v}return p}
  window.setInterval(()=>{if(!ctx||document.hidden)return;if(ctx.state!=="running"){if(navigator.userActivation&&navigator.userActivation.hasBeenActive)wake();return}const p=peak();if(p!==p){anew("bad number");return}if(on&&vol>0&&p<1e-7&&ctx.currentTime>4){if(++zero>4&&mend<6)anew("silence")}else zero=0},1500);
  function start(){
    // the ring switch on the side of an iPhone silences web pages; a game is heard all the same, as in an app
    try{if(navigator.audioSession)navigator.audioSession.type="playback"}catch(e){}hush();
    if(ctx){if(ctx.state!=="running"&&!document.hidden)wake();return}
    try{ctx=new (window.AudioContext||window.webkitAudioContext)()}catch(e){ctx=null;return}if(ctx.state!=="running")wake();if(sink&&ctx.setSinkId)ctx.setSinkId(sink).catch(()=>{});
    sr=ctx.sampleRate;master=ctx.createGain();master.gain.value=LV();lp=ctx.createBiquadFilter();lp.type="lowpass";lp.Q.value=.4;lp.frequency.value=Math.min(2e4,sr*.45);an=ctx.createAnalyser();an.fftSize=2048;master.connect(lp);lp.connect(an);an.connect(ctx.destination);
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
  }
  function hash(s){let h=7;for(let i=0;i<s.length;i++)h=(h*31+s.charCodeAt(i))>>>0;return h}
  const STEP={stone:[650,0.09,0.09],wood:[300,0.11,0.12],gravel:[1500,0.07,0.13],grass:[900,0.05,0.1]};
  return{start,
    fire(a){fireAmt=a},
    toggle(){on=!on;if(ctx&&master)master.gain.setTargetAtTime(LV(),ctx.currentTime,0.1);return on},
    volume(v){if(v!==undefined){vol=Math.max(0,Math.min(1.6,v));if(ctx&&master)master.gain.setTargetAtTime(LV(),ctx.currentTime,.05)}return vol},isOn(){return on},anew,peak,
    // under water everything is dull
    muffle(u){if(ctx&&lp)lp.frequency.setTargetAtTime(u?700:Math.min(2e4,sr*.45),ctx.currentTime,u?.05:.09)},
    async sinkTo(id){sink=id;if(ctx&&ctx.setSinkId)try{await ctx.setSinkId(id);return true}catch(e){}return false},state(){return{state:ctx?ctx.state:"none",sr,mend,ios:IOS,t:ctx?ctx.currentTime:0}},
    tension(a){tense=Math.max(0,Math.min(1,a||0))},
    crowd(a){crowdAmt=a;if(murG)murG.gain.setTargetAtTime(murG._v*a,ctx.currentTime,0.4)},
    // a voice made of one sliding tone: beasts, and what flies through the air
    slide(f0,f1,d,v,type,vib){if(!ctx)return;const t=ctx.currentTime,o=ctx.createOscillator(),g=G(0,sfxG),l=F('lowpass',Math.max(f0,f1)*3,.8,g);o.type=type||'sine';o.frequency.setValueAtTime(f0,t);o.frequency.exponentialRampToValueAtTime(f1,t+d);if(vib){const m=ctx.createOscillator(),k=ctx.createGain();m.frequency.value=vib;k.gain.value=f0*.05;m.connect(k);k.connect(o.frequency);m.start(t);m.stop(t+d)}g.gain.setValueAtTime(.0001,t);g.gain.linearRampToValueAtTime(v,t+d*.2);g.gain.exponentialRampToValueAtTime(.0005,t+d);o.connect(l);o.start(t);o.stop(t+d+.03)},
    tickHit(h){this.slide(h?1500:1050,h?1900:1000,.07,.12,"square")},
    howl(){for(let i=0;i<3;i++)setTimeout(()=>{this.slide(R(250,300),R(400,480),.7,.05,'triangle',5);setTimeout(()=>this.slide(R(430,470),R(230,280),1.6,.05,'triangle',5),620)},i*R(500,900))},
    growl(){this.slide(R(95,120),R(60,75),.5,.16,'sawtooth',28)},
    whoosh(){if(!ctx)return;const t=ctx.currentTime,g=G(0,sfxG),b=F('bandpass',500,1.2,g),s=src(wl,false,b);b.frequency.setValueAtTime(400,t);b.frequency.exponentialRampToValueAtTime(1900,t+.16);g.gain.setValueAtTime(.0001,t);g.gain.linearRampToValueAtTime(.16,t+.07);g.gain.exponentialRampToValueAtTime(.001,t+.24);s.start(t,Math.random());s.stop(t+.3)},
    bang(v){if(!ctx)return;const t=ctx.currentTime;[[180,.7,.32,.75],[1400,.6,.12,.5]].forEach(([f,q,d,a])=>{const g=G(0,sfxG),b=F('lowpass',f*2,q,g),s=src(wl,false,b);g.gain.setValueAtTime(a*Math.min(1,.6+v*.25),t);g.gain.exponentialRampToValueAtTime(.001,t+d*(1+v*.3));s.start(t,Math.random());s.stop(t+1)});this.slide(140,42,.28,.4,'sine')},
    beast(k){k==="hen"?[0,120,260].forEach((d,i)=>setTimeout(()=>this.slide(R(620,720),R(420,500),.09+.05*i,.035,'square'),d)):k==="goat"?this.slide(R(420,470),R(330,370),.55,.05,'sawtooth',11):this.slide(R(300,340),R(240,270),.7,.05,'sawtooth',8)},
    sizzle(){if(!ctx)return;const t=ctx.currentTime,g=G(0,sfxG),s=src(wl,false,F("highpass",2400,.7,g));g.gain.setValueAtTime(.3,t);g.gain.exponentialRampToValueAtTime(.001,t+.9);s.start(t,Math.random());s.stop(t+1);this.slide(300,90,.3,.2,"triangle")},
    jet(){if(!ctx)return;const t=ctx.currentTime,g=G(0,sfxG),s=src(wl,false,F('bandpass',620,.6,g));g.gain.setValueAtTime(.0001,t);g.gain.linearRampToValueAtTime(.12,t+.06);g.gain.setValueAtTime(.12,t+.16);g.gain.linearRampToValueAtTime(.0001,t+.3);s.start(t,Math.random()*2);s.stop(t+.32)},
    pick(){this.slide(520+Math.random()*90,880,.09,.07,"sine")},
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
    bell(){if(!ctx)return;const t=ctx.currentTime;[[.5,.22,5],[1,.3,4],[1.19,.18,3],[1.5,.12,2.4],[2,.16,2],[2.74,.08,1.2],[4.1,.05,.7]].forEach(([r,a,d])=>{const o=ctx.createOscillator(),g=G(0,sfxG);o.frequency.value=392*r;o.connect(g);g.gain.setValueAtTime(.0001,t);g.gain.linearRampToValueAtTime(a*.5,t+.006);g.gain.exponentialRampToValueAtTime(.0001,t+d);o.start(t);o.stop(t+d+.1)})},
    hum(v){if(!ctx)return;const t=ctx.currentTime;[[96,.3],[192,.16],[288.5,.1],[770,.05]].forEach(([f,a],i)=>{const o=ctx.createOscillator(),g=G(0,sfxG);o.type=i?"sine":"triangle";o.frequency.setValueAtTime(f*1.25,t);o.frequency.exponentialRampToValueAtTime(f*.8,t+.7);o.connect(g);g.gain.setValueAtTime(.0001,t);g.gain.linearRampToValueAtTime(a*v,t+.02);g.gain.exponentialRampToValueAtTime(.0001,t+.8);o.start(t);o.stop(t+.85)})},
    drum(v){if(!ctx)return;const t=ctx.currentTime,o=ctx.createOscillator(),g=G(0,sfxG);o.frequency.setValueAtTime(150,t);o.frequency.exponentialRampToValueAtTime(58,t+.16);o.connect(g);g.gain.setValueAtTime(.6*(v||1),t);g.gain.exponentialRampToValueAtTime(.0001,t+.42);o.start(t);o.stop(t+.45)},
    chime(small){if(!ctx)return;const t=ctx.currentTime,n=E.mode.length;(small?[4%n+(n===5?-1:0),n]:[0,2,n===5?3:4,n]).forEach((d,i)=>note(E.inst==="horn"?"lyre":E.inst,E.root+sn(d),t+i*0.12,0.8,0,sfxG))},
    sting(kind){if(!ctx)return;const t=ctx.currentTime,n=E.mode.length,I=E.inst==="horn"?"lyre":E.inst,fifth=n===5?3:4;
      if(kind==="lose"){[fifth,2,0].forEach((d,i)=>note(I,E.root-12+sn(d),t+i*0.22,0.8,0,sfxG));drum(t+0.66,0.2);return}
      if(kind==="objection"){drum(t,0.3);drum(t+0.02,0.2,1);[0,fifth,n].forEach(d=>note(I,E.root+sn(d),t+0.03,0.9,0,sfxG));return}
      const up=kind==="win"?[0,2,fifth,n,n+2,n+fifth]:[0,fifth,n];up.forEach((d,i)=>note(I,E.root+sn(d),t+i*0.085,0.85,0,sfxG));if(kind==="win"){drum(t+up.length*0.085,0.22);[0,fifth,n].forEach(d=>note(I,E.root+sn(d),t+up.length*0.085,0.9,0,sfxG))}},
    _dbg(){return{ctx,master,bus,E,note,musG}}
  };
})();

