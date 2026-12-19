// measures the sound: RMS and peak of the master bus over ~10 s (we cannot listen in a headless test)
(async()=>{const D=(window.Snd=__dbg.Snd)._dbg();if(!D.ctx)return"no ctx";await D.ctx.resume();const an=D.ctx.createAnalyser();an.fftSize=2048;D.bus.connect(an);const b=new Float32Array(2048);let peak=0,sum=0,n=0,out=[];
 for(let i=0;i<80;i++){await new Promise(r=>setTimeout(r,125));an.getFloatTimeDomainData(b);let s=0;for(const v of b){s+=v*v;peak=Math.max(peak,Math.abs(v))}s=Math.sqrt(s/b.length);sum+=s;n++;if(i%8===7){out.push(s.toFixed(3))}
  if(i===20)Snd.chime();if(i===30)for(let k=0;k<12;k++)setTimeout(()=>Snd.tick("Socrates"),k*90);if(i===45)Snd.sting("win");if(i===60){Snd.step();Snd.tension(1)}}
 return JSON.stringify({era:ERA.key,state:D.ctx.state,t:D.ctx.currentTime.toFixed(1),meanRms:(sum/n).toFixed(4),peak:peak.toFixed(3),rms:out})})()
