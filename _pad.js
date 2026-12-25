// ======================= CONTROLLER, KEYBOARD, BIG SCREEN =======================
// Any standard controller (Xbox, PlayStation, a Bluetooth one on the phone): sticks to walk and look, buttons to act; in menus the stick moves from button to button.
// Keys: WASD walk, mouse drag look, Space jump, E use, F hit, G push, R lift, Q focus, B build, I bag, M map, 1-9 choose an answer, Esc menu/back.
const PD={on:0,b:[],nav:0,f:null,t:0,mv:0};
const pdSeen=e=>{if(!e||e.disabled)return false;const r=e.getBoundingClientRect();if(r.width<8||r.height<8||r.bottom<0||r.top>innerHeight||r.right<0||r.left>innerWidth)return false;const x=Math.max(2,Math.min(innerWidth-2,r.left+r.width/2)),y=Math.max(2,Math.min(innerHeight-2,r.top+r.height/2)),h=document.elementFromPoint(x,y);return !!h&&(h===e||e.contains(h))};
const PDH="#goal,#jumpBtn,#buildBtn,#hitB,#pushB,#liftB,#snB,#act,#menuB,#mpO,#hoodBtn,#pickB,#bagB,#mapB";
function pdPanel(){const b=document.body.classList;if(b.contains("looking2")||b.contains("menuOn")||b.contains("looking")||b.contains("chatting")||b.contains("wheelOn")||b.contains("msdlg"))return true;if([...document.querySelectorAll(".veil")].some(v=>!v.classList.contains("hidden")&&v.offsetParent!==null||getComputedStyle(v).position==="fixed"&&!v.classList.contains("hidden")&&getComputedStyle(v).display!=="none"&&getComputedStyle(v).visibility!=="hidden"))return true;return !["walk","build"].includes(mode)}
function pdList(){return [...document.querySelectorAll("button,a[href],input,[role=button]")].filter(e=>!e.matches(PDH)&&pdSeen(e))}
function pdFocus(e){if(PD.f===e)return;if(PD.f)PD.f.classList.remove("pf");PD.f=e||null;if(e){e.classList.add("pf");e.scrollIntoView&&e.scrollIntoView({block:"nearest",inline:"nearest"})}}
// the nearest button in the direction the stick was pushed
function pdMove(dx,dy){const L=pdList();if(!L.length)return;if(!PD.f||!L.includes(PD.f)){pdFocus(L.find(e=>/\b(big|main)\b/.test(e.className))||L[0]);return}const c=e=>{const r=e.getBoundingClientRect();return[r.left+r.width/2,r.top+r.height/2]},[x,y]=c(PD.f);let b=null,bd=1e9;for(const e of L){if(e===PD.f)continue;const[u,v]=c(e),ax=(u-x)*dx+(v-y)*dy,off=Math.abs((u-x)*dy)+Math.abs((v-y)*dx);if(ax<6)continue;const d=ax+off*2.4;if(d<bd){bd=d;b=e}}
  if(b)pdFocus(b);else if(dy){let s=PD.f.parentElement;while(s&&s.scrollHeight<=s.clientHeight+4)s=s.parentElement;s&&s.scrollBy({top:dy*140,behavior:"smooth"})}}
function pdBack(){if(typeof invShut==="function"&&document.body.classList.contains("wheelOn")){invShut();return}const m=$("menuL");if(m&&!m.classList.contains("hidden")){m.classList.add("hidden");return}const L=pdList(),b=L.find(e=>/^(✕|×)$/.test(e.textContent.trim()))||L.find(e=>/^(back|close|walk on|leave|not now|back to the game|cancel|no thanks|stop)/i.test(e.textContent.trim()));if(b)b.click()}
const pdKey=(k,t)=>dispatchEvent(new KeyboardEvent(t||"keydown",{key:k,bubbles:true}));
const pdTap=id=>{const e=$(id);if(e&&pdSeen(e)){e.dispatchEvent(new PointerEvent("pointerdown",{bubbles:true,cancelable:true}));e.click()}};
function pdClick(e){if(!e)return;e.dispatchEvent(new PointerEvent("pointerdown",{bubbles:true,cancelable:true}));e.dispatchEvent(new PointerEvent("pointerup",{bubbles:true,cancelable:true}));e.click()}
function pdUse(){const a=$("msA");if(a&&a.classList.contains("on")&&mode==="walk"&&MS.act){MS.act();return true}const q=$("act");if(q&&!q.classList.contains("hidden")){q.click();return true}const p=$("pickB");if(p&&pdSeen(p)){pdClick(p);return true}return false}
function pdMode(k){const b=document.body.classList;if(b.contains("pad")!==(k==="pad"))b.toggle("pad",k==="pad");if(b.contains("kb")!==(k==="kb"))b.toggle("kb",k==="kb");if(k!=="pad")pdFocus(null)}
// the Xbox app hands the controller over itself (native/xbox/MainPage.xaml.cs)
let PDX=null;try{window.chrome&&chrome.webview&&chrome.webview.addEventListener("message",e=>{const s=String(e.data);if(!s.startsWith("pad:"))return;const v=s.slice(4).split(",").map(Number);PDX={connected:true,mapping:"standard",axes:v.slice(0,4),buttons:v.slice(4,20).map(x=>({value:x,pressed:x>.5})),t:performance.now()}})}catch(e){}
function padTick(dt){let g=null;try{const L=navigator.getGamepads?navigator.getGamepads():[];for(const q of L)if(q&&q.connected&&q.buttons.length>=10&&(!g||q.mapping==="standard"))g=q}catch(e){}if(!g&&PDX&&performance.now()-PDX.t<1500)g=PDX;
  if(!g){if(PD.mv){input.mx=input.mz=0;PD.mv=0}return}const D=v=>Math.abs(v)<.18?0:(v-Math.sign(v)*.18)/.82,lx=D(g.axes[0]||0),ly=D(g.axes[1]||0),rx=D(g.axes[2]||0),ry=D(g.axes[3]||0),B=g.buttons.map(b=>b.pressed||b.value>.5),hit=i=>B[i]&&!PD.b[i];
  if(lx||ly||rx||ry||B.some(Boolean)){if(!PD.on){PD.on=1;flash("🎮 Controller ready. Menu shows the buttons")}pdMode("pad");hideHint()}
  const pan=pdPanel();document.body.classList.toggle("ps",/playstation|dualsense|dualshock|054c|sony/i.test(g.id||""));if(PD.pan!==pan){PD.pan=pan;PD.t=.15;pdFocus(null)}
  if(PD.t>0)PD.t-=dt;
  if(pan){if(PD.mv){input.mx=input.mz=0;PD.mv=0}
    const wheel=document.body.classList.contains("wheelOn")&&typeof invAim==="function";
    if(wheel){if(Math.hypot(lx,ly)>.35)invAim(Math.atan2(lx,-ly));if(hit(0)){invPick();}if(hit(1)||hit(3))invShut();if(hit(4))invPage(-1);if(hit(5))invPage(1)}
    else{const dx=B[15]?1:B[14]?-1:Math.abs(lx)>.55?Math.sign(lx):0,dy=B[13]?1:B[12]?-1:Math.abs(ly)>.55?Math.sign(ly):0;if((dx||dy)&&(!PD.h||(PD.r-=dt)<=0)){pdMove(Math.abs(lx)>Math.abs(ly)||!dy?dx:0,dy&&!(Math.abs(lx)>Math.abs(ly))?dy:0);PD.r=PD.h?.13:.36;PD.h=1}if(!dx&&!dy)PD.h=0;
      if(ry){const s=PD.f&&(function f(e){return !e?null:e.scrollHeight>e.clientHeight+4&&/auto|scroll/.test(getComputedStyle(e).overflowY)?e:f(e.parentElement)})(PD.f);s&&(s.scrollTop+=ry*dt*900)}
      if(hit(0)&&PD.t<=0){const L=pdList();if(PD.f&&L.includes(PD.f))pdClick(PD.f);else if(mode==="talk"&&$("cardV").classList.contains("hidden")&&!$("choices").children.length)advance();else if(mode==="cine")$("cine")&&$("cine").click();else pdMove(0,1)}
      if(hit(1)){if(typeof CR!=="undefined"&&CR.on){craftShut();PD.b=B;return}pdBack()}if(hit(9)){const m=$("menuL");m&&m.classList.add("hidden")}
      if(MS.cur&&MS.cur.foot){if(hit(4)||hit(6))MS.cur.foot(0);if(hit(5)||hit(7))MS.cur.foot(1)}}}
  else{input.mx=lx;input.mz=ly;PD.mv=1;if(rx||ry){st.yaw-=rx*dt*2.7;pitch=Math.max(-.8,Math.min(.3,pitch-ry*dt*1.5))}
    if(typeof shPad==="function"&&shPad(B,hit,dt)){}else if(mode==="build"){if(hit(0))pdTap("bPlace");if(hit(2))pdTap("bRot");if(hit(1))$("buildBtn").click();if(hit(3))pdTap("bDel");const s=hit(5)||hit(15)?1:hit(4)||hit(14)?-1:0;if(s){const L=[...document.querySelectorAll("#pal button")],i=L.findIndex(e=>e.classList.contains("on"));const e=L[(i+s+L.length)%L.length];if(e){e.click();e.scrollIntoView({inline:"center",block:"nearest"})}}if(hit(12)||hit(13)){const L=[...document.querySelectorAll("#bTabs button")],i=L.findIndex(e=>e.classList.contains("on"));L.length&&L[(i+(B[13]?1:-1)+L.length)%L.length].click()}}
    else{if(hit(0)&&!(MS.cur&&MS.cur.foot))jump();if(hit(2)||hit(0)&&US)pdUse();if(hit(3)&&typeof invOpen==="function")invOpen();if(hit(7))handDo(1);if(hit(6))handDo(0);if(hit(5))liftDo();if(hit(4))senseGo();if(hit(1))useEnd();if(hit(13))$("buildBtn").click();if(hit(12)||hit(8))typeof mapOpen==="function"&&mapOpen();if(MS.cur&&MS.cur.foot){if(hit(14))MS.cur.foot(0);if(hit(15))MS.cur.foot(1)}}
    if(hit(9))$("menuB")&&$("menuB").click()}
  PD.b=B}
addEventListener("keydown",e=>{if(/INPUT|TEXTAREA/.test(e.target.tagName)||e.metaKey||e.ctrlKey||e.altKey||!e.isTrusted&&!window.__keys)return;pdMode("kb");if(e.repeat)return;const k=e.key.toLowerCase();
  if(k==="escape"){e.preventDefault();if(pdPanel())pdBack();else if(mode==="build")$("buildBtn").click();else $("menuB")&&$("menuB").click();return}
  if(document.body.classList.contains("wheelOn")){if(k==="i"||k==="tab"){e.preventDefault();invShut()}else if(/^[1-9]$/.test(k)){invSel(+k-1);invPick()}return}
  if(/^[1-9]$/.test(k)&&pdPanel()){const L=[...document.querySelectorAll("#choices button,#vbG button,.opts button,.qs button,.cards button")].filter(pdSeen);if(L[+k-1])L[+k-1].click();return}
  if(pdPanel())return;if(k==="b"){$("buildBtn").click()}else if(LAND.on&&mode==="build"&&/^(r|enter|delete|backspace)$/.test(k)){if(k==="r")pdTap("bRot");if(k==="enter")bPlaceNow()}else if((k==="i"||k==="tab")&&mode==="walk"){e.preventDefault();typeof invOpen==="function"&&invOpen()}else if(k==="m"&&mode==="walk"){typeof mapOpen==="function"&&mapOpen()}else if(mode==="build"){if(k==="enter")pdTap("bPlace");if(k==="r")pdTap("bRot");if(k==="delete"||k==="backspace")pdTap("bDel")}});
addEventListener("pointerdown",e=>{if(e.isTrusted&&e.pointerType==="touch")pdMode("")},true);addEventListener("blur",()=>{input.keys={}});
// with a mouse: the wheel tilts the view a little
addEventListener("wheel",e=>{if((mode==="walk"||mode==="build")&&!pdPanel()&&(e.target===canvas))pitch=Math.max(-.8,Math.min(.3,pitch-Math.sign(e.deltaY)*.05))},{passive:true});
{let l=0;(function f(t){const dt=Math.min(.05,(t-l)/1000||0);l=t;try{padTick(dt)}catch(e){console.warn("pad",e)}requestAnimationFrame(f)})(0)}
