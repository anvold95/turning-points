const JMP={y:0,v:0,shown:null};function jump(){if(mode!=="walk"&&mode!=="build")return;if(MP.held){MP.held=null;MP.safe=performance.now()+2500;JMP.v=3;return}if(US){useJump();return}if(JMP.y>0.02||JMP.v>0)return;JMP.v=5.6;try{Snd.step()}catch(e){}}
function jumpTick(dt){if(JMP.v!==0||JMP.y>0){JMP.v-=16*dt;JMP.y+=JMP.v*dt;if(JMP.y<=0){JMP.y=0;JMP.v=0;try{Snd.step()}catch(e){}}}
  const show=(mode==="walk"||mode==="build");if(show!==JMP.shown){JMP.shown=show;const b=document.getElementById("jumpBtn");if(b)b.style.display=show?"":"none"}}
{const b=document.getElementById("jumpBtn");if(b){const go=e=>{e.preventDefault();e.stopPropagation();jump()};b.addEventListener("pointerdown",go);b.addEventListener("touchstart",go,{passive:false})}}
