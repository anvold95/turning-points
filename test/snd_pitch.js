// checks that every instrument is in tune: plays three A notes and reads the strongest FFT bin.
// The strongest bin is often an overtone, so the error is folded to the nearest octave. "silent" = the slow headless run missed the note.
(async()=>{const S=__dbg.Snd,D=S._dbg();await D.ctx.resume();const an=D.ctx.createAnalyser();an.fftSize=32768;D.musG.connect(an);const b=new Float32Array(an.frequencyBinCount),out={};
 for(const i of ["lyre","harp","guqin","oud","harpsi","piano","epiano"]){for(const m of [57,69,81]){D.note(i,m,D.ctx.currentTime+0.05,1);await new Promise(r=>setTimeout(r,900));an.getFloatFrequencyData(b);let k=0;for(let j=1;j<b.length;j++)if(b[j]>b[k])k=j;
   // parabolic interpolation
   const y0=b[k-1],y1=b[k],y2=b[k+1],d=0.5*(y0-y2)/(y0-2*y1+y2),f=(k+d)*D.ctx.sampleRate/an.fftSize,want=440*Math.pow(2,(m-69)/12);{const c=1200*Math.log2(f/want);out[i+m]=isFinite(c)?(((c+600)%1200+1200)%1200-600).toFixed(0)+"c":"silent"};await new Promise(r=>setTimeout(r,2500))}}
 return JSON.stringify(out)})()
