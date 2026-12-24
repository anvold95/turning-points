// ======================= TRAFFIC =======================
// Everything on wheels keeps to one set of manners. Drivers brake for whoever is in the road, but they need a moment and a few metres, so running out in front of one is a bad idea.
// People look before they cross: nobody steps out in front of something that is about to be there. And nobody, on foot or on wheels, goes through anybody.
const TF={L:[],hit:0,cd:0,hn:0};
// c = {g (group), x,z, fx,fz (heading), v, hl, hw (half length, half width)}
function trfReg(c){if(!TF.L.includes(c))TF.L.push(c)}
function trfDanger(x,z,s){if(!TF.L.length)return false;for(const c of TF.L){const dx=x-c.x,dz=z-c.z;if(dx*dx+dz*dz>260)continue;const f=dx*c.fx+dz*c.fz,q=Math.abs(dx*c.fz-dz*c.fx);if(q<c.hw+.55&&f>-c.hl-.45&&f<c.hl+.6+Math.max(0,c.v)*(s||1.7))return true}return false}
// may somebody at (x,z) step to (nx,nz)? Whoever is already in the road carries on and gets out of it
const trfStop=(nx,nz,x,z)=>TF.L.length>0&&trfDanger(nx,nz)&&!trfDanger(x,z,.35);
// how much room is there in front of this one? (metres from its nose to the nearest person)
let _tfP=[],_tfT=-1;function trfPeople(){if(_tfT===T)return _tfP;_tfT=T;const L=_tfP=[];for(const p of THR.p)if(!p.air&&p.x!==undefined&&!p.sx)L.push([p.x+p.ox,p.z+p.oz]);for(const c of CITS)if(c.g.visible!==false)L.push([c.x,c.z]);for(const k in NPC){const n=NPC[k];if(n&&n.g&&n.g.visible)L.push([n.g.position.x,n.g.position.z])}for(const k in MP.all){const a=MP.all[k];L.push([a.x,a.z])}for(const a of MS.A||[])L.push([a.x,a.z]);return L}
function trfRoom(c,dt){let g=99;const look=(x,z)=>{const dx=x-c.x,dz=z-c.z,f=dx*c.fx+dz*c.fz;if(f<c.hl*.2||f>c.hl+9)return 99;return Math.abs(dx*c.fz-dz*c.fx)<c.hw+.42?Math.max(0,f-c.hl):99};for(const p of trfPeople()){const r=look(p[0],p[1]);if(r<g)g=r}
  const me=JMP.y>1.5||IN.on?99:look(st.px,st.pz);if(me<9){c.see=(c.see||0)+dt;if(c.see>.42){if(me<g)g=me;if(c.see<.6&&c.v>1.6&&TF.hn<=0){TF.hn=2.2;try{NYC_HONK(c)}catch(e){}}}}else c.see=0;return g}
function NYC_HONK(c){if(window.NYC&&NYC.honk&&c.car)NYC.honk(c.x,c.z);else Snd.chime&&Snd.chime(0)}
const TFW=[["“I’m driving here!”","The cab driver has got out. He is not hurt, he explains, and he explains it for a long time."],["“Look up, professor!”","Latour would point out that the car, the road, the light and your shoes all had a part in this."],["“You all right, honey?”","Somebody hands you your things. In this city that counts as a declaration of love."]];
function trfTick(dt){TF.cd-=dt;TF.hn-=dt;if(!TF.L.length||IN.on||!player)return;if(TF.down>0){TF.down-=dt;MP.lie=TF.down>.35?1.5:0}
  for(const c of TF.L){const dx=st.px-c.x,dz=st.pz-c.z;if(dx*dx+dz*dz>40)continue;const f=dx*c.fx+dz*c.fz,s=dx*c.fz-dz*c.fx,L=c.hl+.3,W=c.hw+.3;if(Math.abs(f)>=L||Math.abs(s)>=W||JMP.y>(c.top||1.25))continue;
    if(c.v>1.5&&f>c.hl*.25&&TF.cd<=0&&(mode==="walk"||mode==="build")&&!MP.held){// hit
      TF.cd=3.2;TF.n=(TF.n||0)+1;const k=Math.min(1.5,c.v/4.4),q=(s>=0?1:-1)*1.7;walkTo=null;try{useEnd()}catch(e){}if(LF.h)liftThrow(0);launch(c.fx*4.6*k+c.fz*q,c.fz*4.6*k-c.fx*q,4.2+1.9*k);TF.down=1.9;c.v*=.15;c.hold=2.6;Snd.thud();buzz([80,40,120]);try{NYC_HONK(c)}catch(e){}if(typeof shake==="function")shake(.4);const w=c.bike?["“Attention!”","A bicycle taxi, a basket of leeks, and you. The leeks came off worst."]:TFW[TF.n%TFW.length];const lost=ERA.life&&st.coins>2?1+(Math.random()*2|0):0;if(lost){st.coins-=lost;try{lifePurse()}catch(e){}}setTimeout(()=>usSight("💥 "+w[0],w[1],lost?"🪙 −"+lost+", rolled down a drain":"Nothing broken",6),900);save();return}
    // otherwise it is simply solid: slide round it
    const pf=L-Math.abs(f),ps=W-Math.abs(s);if(ps<pf){const u=Math.sign(s||1)*ps;st.px+=c.fz*u;st.pz-=c.fx*u}else{const u=Math.sign(f||1)*pf;st.px+=c.fx*u;st.pz+=c.fz*u}}
  for(const c of CITS){for(const v of TF.L){const dx=c.x-v.x,dz=c.z-v.z;if(dx*dx+dz*dz>16)continue;const f=dx*v.fx+dz*v.fz,s=dx*v.fz-dz*v.fx,L=v.hl+.22,W=v.hw+.22;if(Math.abs(f)<L&&Math.abs(s)<W){const u=Math.sign(s||1)*Math.min(W-Math.abs(s),dt*3);c.x+=v.fz*u;c.z-=v.fx*u}}}}
