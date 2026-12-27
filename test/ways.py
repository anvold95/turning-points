# can every person, claim, mission and the hidden drawing be reached on foot by the light trail?  python3 test/ways.py
import json,subprocess,os
js="""const RR=D.R.render;D.R.render=()=>{};for(let i=0;i<70;i++){step(.15);await new Promise(r=>setTimeout(r,60))}
const G=D.IN.K||null,E=D.ERA,out=[],t0=performance.now();if(!G){console.error('WAY no grid')}else{const {K,N,h,cs,sx,sz}=G;let n=0;for(const k of K)n+=k===1;
const FD=D.wyField(sx,sz);const T=[];for(const id in D.NPC)T.push(['npc '+id,D.NPC[id].g.position.x,D.NPC[id].g.position.z]);for(const m of D.MS.L)if(m.x!=null)T.push(['ms '+m.id,m.x,m.z]);for(const c of E.claims||[])T.push(['claim '+(c.id||''),c.x,c.z]);if(D.PLT.g)T.push(['plan',D.PLT.g.position.x,D.PLT.g.position.z]);
for(const[q,x,z]of T){let b=99;const i=Math.round((x-sx)/cs)+h,j=Math.round((z-sz)/cs)+h;for(let v=-8;v<=8;v++)for(let u=-8;u<=8;u++){const o=(j+v)*N+i+u;if(i+u>=0&&i+u<N&&K[o]===1&&FD[o]<1e11)b=Math.min(b,Math.hypot(u,v)*cs)}if(b>2)out.push(q+' '+x.toFixed(0)+','+z.toFixed(0)+' off '+b.toFixed(1))}
D.R.render=RR;console.error('WAY '+E.key+' cells '+n+' of '+T.length+' targets; not reached: '+(out.join(' | ')||'none')+' doors '+D.IN.doors.length)}"""
json.dump([["w",js,100]],open('/tmp/ways.json','w'))
for p in "index liang rome cordoba konigsberg paris1791 paris1943 jerusalem today".split():
    r=subprocess.run(["timeout","110","python3","test/shots.py",p+".html","/tmp/ways.json","/tmp/ways_"+p],capture_output=True,text=True,env={**os.environ,"W":"200","H":"200"});L=[l for l in (r.stdout+r.stderr).split("\n") if "WAY" in l or "PAGEERR" in l];print(p,L or r.stdout[-200:],flush=True)
