// ======================= DOWN IN THE GROUND =======================
// In the open the camera stands behind you. Where there is no room for it, in a tunnel, a shaft or a small house, it goes into your own eyes instead of into the rock: you look freely up and down, and the pick bites where you look.
const CF={on:0,w:0,t:0,off:0,hd:null,free:9};
const pLim=v=>Math.max(CF.on?-1.4:-.8,Math.min(CF.on?1.3:.3,v));
const cvIn=(x,y,z)=>vxIn(x,z)?vxAt(x,y,z)>-.12:landH(x,z)+.1>y||amIn(x,y,z);
function cvFree(x,y,z,dx,dy,dz,R){for(let d=.3;d<=R;d+=.22)if(cvIn(x+dx*d,y+dy*d,z+dz*d))return d-.22;return R}
function caveCam(dt){const x=st.px,z=st.pz,y=gyS+JMP.y+1.12,ok=LAND.on&&!IN.on&&!US&&!AM.on&&AM.k<.01&&!skOn()&&!RL.cl&&!(LF.h)&&GR.st<=0&&!window.__camO&&(mode==="walk"||mode==="build")&&player&&!FO.on&&!CAR_ON();
  if(ok&&(CF.t-=dt)<0){CF.t=.1;const cp=Math.cos(Math.max(-.8,Math.min(.3,pitch))),sp=Math.sin(Math.max(-.8,Math.min(.3,pitch))),bx=Math.sin(st.yaw)*cp,bz=Math.cos(st.yaw)*cp,b=cvFree(x,y,z,bx,-sp+.12,bz,3.2);let up=9;for(let d=.35;d<3.6;d+=.25)if(cvIn(x,y+d,z)){up=d;break}let w=0;const hole=vxIn(x,z)&&landH(x,z)>LAND.gy+.9;for(let i=0;i<8;i++){const a=i*.785;if(cvFree(x,y-.35,z,Math.sin(a),0,Math.cos(a),1.9)<1.75)w++}CF.free=b;const tight=(up<3.6||hole)&&(b<1.7||w>=6)||up<3.6&&w>=4&&b<2.4,loose=!(up<3.6&&w>=3)&&!(hole&&w>=4)&&b>2.3;
    if(!CF.on){if(tight){if((CF.a=(CF.a||0)+.1)>.15){CF.on=1;CF.off=0}}else CF.a=0}else if(loose){if((CF.off+=.1)>.7){CF.on=0;CF.a=0}}else CF.off=0}
  if(!ok&&CF.on&&(mode!=="walk"&&mode!=="build"||IN.on||!LAND.on||US))CF.on=0;const want=CF.on&&ok?1:0;CF.w+=(want-CF.w)*Math.min(1,dt*(want?11:7));if(CF.w<.004)CF.w=0;
  if(!CF.on&&(pitch<-.8||pitch>.3))pitch+=(Math.max(-.78,Math.min(.28,pitch))-pitch)*Math.min(1,dt*6);
  const H=player&&player.c&&(CF.hf===player.c?CF.hd:(CF.hf=player.c,CF.hd=player.c.getObjectByName("Head")));if(H){const s=CF.w>.45&&want?.001:1;if(CF.hs!==s){CF.hs=s;H.scale.setScalar(s)}}
  document.body.classList.toggle("cave",CF.w>.5&&mode==="walk");
  const nr=CF.w>.02?.05:.22;if(camera.near!==nr){camera.near=nr;camera.updateProjectionMatrix()}
  if(CF.w>0){const u=CF.w*CF.w*(3-2*CF.w),p=pitch,cp=Math.cos(p),dx=-Math.sin(st.yaw)*cp,dy=Math.sin(p),dz=-Math.cos(st.yaw)*cp,o=camera.position,f=_we;camera.getWorldDirection(f);let ex=x,ey=y,ez=z;// keep a hand's breadth from the rock
    for(let k=0;k<3;k++)for(const[a,b,c]of[[.16,0,0],[-.16,0,0],[0,.16,0],[0,0,.16],[0,0,-.16]])if(landSolid(ex+a,ey+b,ez+c)){ex-=a*.35;ey-=b*.6;ez-=c*.35}
    const bob=Math.min(1,plMove/3)*.02*Math.sin(T*9);o.lerp(_wq.set(ex,ey+bob,ez),u);f.lerp(_wq.set(dx,dy,dz),u).normalize();camera.lookAt(o.x+f.x,o.y+f.y,o.z+f.z);const b=camera.aspect<1?62:50,F=b+(camera.aspect<1?14:20)*u;if(Math.abs(camera.fov-F)>.05){camera.fov=F;camera.updateProjectionMatrix()}CF.fv=1;facing=mode==="walk"&&CF.on?st.yaw+Math.PI:facing;camera.updateMatrixWorld()}else if(CF.fv){CF.fv=0;camera.fov=camera.aspect<1?62:50;camera.updateProjectionMatrix()}
  // up over an edge: forward in the jump pulls you up as far as your arms reach
  if(LAND.on&&mode==="walk"&&!RL.cl){if(JMP.y<=.02)CF.mt=0;else if(!CF.mt&&JMP.v<2.4&&JMP.v>-3&&plMoveWant()){const fx=Math.sin(facing),fz=Math.cos(facing),fy=LAND.gy+JMP.y,X=x+fx*.62,Z=z+fz*.62;if(landSolid(X,fy+.15,Z)){const g=landFloor(X,Z,fy+.85);if(g>fy+.05&&g<fy+1.25&&!landSolid(X,g+.25,Z)&&!landSolid(X,g+1,Z)&&!landSolid(x,g+1.05,z)){CF.mt=1;JMP.v=Math.max(JMP.v,Math.sqrt(2*16*(g-fy+.22)));Snd.step();aniOnce(player.c,"climb",{fi:.05,fo:.15,sp:1.6})}}}}}
const plMoveWant=()=>Math.hypot(input.mx,input.mz)>.3||input.keys.w||input.keys.a||input.keys.s||input.keys.d||input.keys.arrowup;
let CAR_ON=()=>false;
// the pick bites where you look
{const f=gaFind;gaFind=function(){if(CF.on&&CF.w>.5&&mode==="walk"&&!US&&!LF.h){const x=st.px,z=st.pz,y=gyS+JMP.y+1.12,p=pitch,cp=Math.cos(p),dx=-Math.sin(st.yaw)*cp,dy=Math.sin(p),dz=-Math.cos(st.yaw)*cp;if(Math.hypot(x,z)>49.5)for(let d=.2;d<2.5;d+=.12){const X=x+dx*d,Y=y+dy*d,Z=z+dz*d;if(landSolid(X,Y,Z)&&!skSolid(X,Y,Z))return{k:"g",x:X,y:Y,z:Z,t:vxMat(X+dx*.2,Y+dy*.2,Z+dz*.2)}}const r=f();return r&&r.k==="g"?null:r}return f()}}
// ---------- grass only where there is still turf ----------
const GRC={s:new Set(),d:0,t:0};const grasDirty=()=>{GRC.d=1};
function grasMap(){const S=GRC.s;S.clear();for(const p of placed){if(msDist(p.x,p.z)>32)continue;const d=PIECES[p.t];if(!(d.flr||d.fn||d.solid)||p.y>landH(p.x,p.z)+.6)continue;const[a,b]=bhalf(p.t,p.r);for(let x=p.x-a;x<=p.x+a;x+=.4)for(let z=p.z-b;z<=p.z+b;z+=.4)S.add(Math.floor(x*2)+","+Math.floor(z*2))}}
const grasBare=(x,z,h)=>{if(vxIn(x,z)&&(vxAt(x,h-.28,z)<=0||vxAt(x,h+.35,z)>0))return true;if(GRC.s.has(Math.floor(x*2)+","+Math.floor(z*2)))return true;for(const m of RL.S)if(Math.hypot(m.position.x-x,m.position.z-z)<m.scale.x*.92)return true;return false};
{const b=vxBall;vxBall=function(...a){grasDirty();return b(...a)};const l=landBrush;landBrush=function(...a){grasDirty();return l(...a)};const p=landPad;landPad=function(...a){grasDirty();return p(...a)};const s=rScorch;rScorch=function(...a){grasDirty();return s(...a)};const A=addPiece;addPiece=function(...a){grasDirty();return A(...a)};const R=removePiece;removePiece=function(...a){grasDirty();return R(...a)};
 const t=landTick;landTick=function(dt){t(dt);if(GRC.d&&(GRC.t-=dt)<0&&LAND.on&&LAND.gr&&LAND.gr.visible){GRC.t=.35;GRC.d=0;grasMap();landGrassGo(1)}}}
