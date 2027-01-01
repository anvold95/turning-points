# a brand-new player, from the menu to the first flight, with taps on what is on the screen. Prints what happens and when (game seconds)
import asyncio,subprocess,glob,sys,os,time
from playwright.async_api import async_playwright
R="/home/claude/turning-points";T3=R+"/test/node_modules/three/";O="/tmp/e2e";os.makedirs(O,exist_ok=True)
for f in glob.glob(O+"/*.jpg"): os.remove(f)
STEP="""(s)=>{const D=window.__dbg;if(!D)return null;if(!window.__rr){window.__rr=D.R.render;D.R.render=()=>{}}try{for(let i=0;i<s*25;i++)D.step(1/25)}finally{}window.__gt=(window.__gt||0)+s}"""
LOOK="""()=>{const D=window.__dbg,v=e=>e&&e.getClientRects().length>0&&getComputedStyle(e).visibility!=='hidden'&&+getComputedStyle(e).opacity>.05,B=[...document.querySelectorAll('button')].filter(v);const t=q=>B.find(b=>q.test(b.innerText));if(!D||!D.mode)return{k:'load'};const m=D.mode(),s=D.st()||{};
 const ms=[...document.querySelectorAll('#msV button')].filter(v);const ch=[...document.querySelectorAll('#choices button')].filter(v);const o={m,stage:s.stage,px:s.px,pz:s.pz,gt:Math.round(window.__gt||0),goal:(document.getElementById('goalT')||{}).textContent};
 if(m==='cine'){o.k='cine';return o}
 if(document.querySelector('#sight.on')&&!window.__sg){window.__sg=1;o.sight=document.querySelector('#sight').innerText}
 {const b=t(/^(step into|that.s me)/i);if(b){o.k='enter';o.pick=b.innerText;b.click();return o}}
 if(ms.length&&v(document.getElementById('msV'))){o.k='ms';o.q=document.querySelector('#msV').innerText.slice(0,160);const b=ms.find(b=>/Knowledge|Take it home|Next turning|does people any good|becomes the thing that drives|Truth does not contradict|^Kant|really means everybody|always the one who chooses|a person signed it|All of them together/.test(b.innerText))||ms[0];o.pick=b.innerText;if(/Next turning/.test(b.innerText)||window.__only&&/Take it home/.test(b.innerText)){o.k='END';return o}b.click();return o}
 if(ch.length){o.k='choice';o.pick=ch[0].innerText;ch[0].click();return o}
 if(m==='dialogue'||m==='talk'&&v(document.getElementById('box'))){o.k='line';o.t=(document.getElementById('line')||{}).innerText;document.getElementById('tap').click();return o}
 const pu=document.getElementById('planU');if(v(pu)){pu.click();o.k='plan';return o}
 const veil=[...document.querySelectorAll('.veil:not(.hidden)')].filter(v)[0];if(veil&&veil.id!=='msV'){const b=[...veil.querySelectorAll('button')].filter(v);o.k='veil';o.id=veil.id;o.q=veil.innerText.slice(0,120);const g=b.find(x=>/step into|begin|close|got it|not now|later|stay/i.test(x.innerText))||b[b.length-1];o.pick=g&&g.innerText;g?g.click():veil.click();return o}
 const act=document.getElementById('act');const G=D.ERA.goalTarget?D.ERA.goalTarget(s,D.NPC||{}):null;if(act&&!act.classList.contains('hidden')&&v(act)&&/socrates|euthy/i.test(act.innerText)&&((window.__ac=window.__ac||{})[act.innerText+s.stage]=(window.__ac[act.innerText+s.stage]||0)+1)<4){o.k='act';o.t=act.innerText;act.click();return o}
 {const g=D.plGoal&&D.plGoal();if(act&&v(act)&&g&&g[2]==='hall'&&Math.hypot(g[0]-s.px,g[1]-s.pz)<2.6){o.k='act';o.t='HALL '+act.innerText;act.click();return o}}
 if(D.MS&&D.MS.cur){window.__mt=(window.__mt||0)+1;if(window.__mt>20){window.__mt=0;D.msEnd(D.MS.cur,{win:1,h:'ok',p:''})}}
 if(D.DSK&&D.DSK.on>0){D.dkStamp();const b=document.querySelectorAll('#chC button');D.DSK.q&&b[2]&&b[2].click()}if(D.LTE&&D.LTE.on>0&&D.LTE.tap)D.LTE.tap();if(D.BKR&&D.BKR.on===1)D.bqJump(); if(D.ICE&&D.ICE.on>0&&D.ICE.ask)D.ICE.go();if(D.COA&&D.COA.on===2&&D.COA.ask)D.COA.pay();
 if(D.ECH&&D.ECH.on===1){const E=D.ECH;o.k='walk';o.goal='LAW '+E.ph;if(E.ph===1&&!E.ta){const b=document.getElementById('ecB');b&&b.click()}if(E.ph===2&&D.JMP.y<.02&&Math.random()<.4)D.jump();o.tg=E.ph===3?[9,s.pz>-14&&Math.abs(s.px-9)>.5?-15:-29,'law']:null;o.near=false;return o}
 o.k='walk';const W=D.PLT&&D.PLT.g,R=D.PLY&&D.PLY.R.find(r=>r.l&&r.l[1]&&!r.no),g=D.plGoal&&D.plGoal(),pd=/drawing|wings back/i.test(o.goal||'')&&W;o.tg=R?[R.x,R.z,'ring']:pd?[W.position.x,W.position.z,'plan']:g?[g[0],g[1],g[2]]:G&&G.g?[G.g.position.x,G.g.position.z,G.id]:null;if(o.tg&&!R){let P=null;try{P=D.WY.f&&D.wyTrace(o.tg[0],o.tg[1])}catch(e){}if(P&&P.length>1){let q=P.find(p=>Math.hypot(p[0]-s.px,p[1]-s.pz)>1.3);if(q)o.via=q}o.d=Math.hypot(o.tg[0]-s.px,o.tg[1]-s.pz)}o.near=o.tg&&Math.hypot(o.tg[0]-s.px,o.tg[1]-s.pz)<(R||o.tg[2]==='t'||o.tg[2]==='hall'?.25:pd?.8:2.2);return o}"""
async def main():
    port="8793";srv=subprocess.Popen(["python3","-m","http.server",port,"-d",R],stdout=-3,stderr=-3);await asyncio.sleep(1)
    ch=sorted(glob.glob("/opt/pw-browsers/chromium-*/chrome-linux*/chrome"))[0]
    try:
        async with async_playwright() as p:
            b=await p.chromium.launch(executable_path=ch,args=["--use-gl=angle","--use-angle=swiftshader","--enable-unsafe-swiftshader","--ignore-gpu-blocklist"])
            x=await b.new_context(viewport=dict(width=390,height=760),has_touch=True,is_mobile=True);g=await x.new_page();g.set_default_timeout(120000)
            await g.add_init_script("Object.defineProperty(navigator,'webdriver',{get:()=>false})")
            async def r(q):
                u=q.request.url
                if "three@0.147.0/" in u: await q.fulfill(path=T3+u.split("three@0.147.0/")[1],content_type="application/javascript")
                elif "localhost" not in u or u.endswith(".mp4"): await q.abort()
                else: await q.continue_()
            await g.route("**/*",r);g.on("pageerror",lambda e:print("  PAGEERR",str(e)[:200],flush=True))
            ERA=sys.argv[2] if len(sys.argv)>2 else ""
            if ERA:
                await g.goto(f"http://localhost:{port}/{ERA}.html");await g.wait_for_function("window.__dbg&&__dbg.PROFILE",timeout=120000);await g.evaluate("()=>{const P=__dbg.PROFILE;P.pln={athens:1};P.fly1=2}")
            else:
                await g.goto(f"http://localhost:{port}/menu.html");await g.wait_for_timeout(1500);await g.evaluate("[...document.querySelectorAll('.go')][0].click()")
            last="";n=0;t0=time.time();same=0
            while time.time()-t0<float(sys.argv[1]):
                try:
                    o=await g.evaluate(LOOK)
                except Exception as e:
                    if str(e)[:120]!=last: print('  LOOKERR',str(e)[:300],flush=True);last=str(e)[:120]
                    await g.wait_for_timeout(700);continue
                k=o.get("k");d=k+"|"+str(o.get("t") or o.get("q") or o.get("goal") or "")[:150]+"|"+str(o.get("pick") or "")[:50]
                if o.get("sight"): print("  SIGHT",o["sight"].replace("\n"," / ")[:200],flush=True)
                if d!=last:
                    print(round(time.time()-t0),g.url.split("/")[-1].split("?")[0],"t=%s"%o.get("gt"),d.replace("\n"," / "),flush=True);last=d;same=0
                    if k in("enter","ms","veil","plan","END") or n<3 or k=="walk":
                        n+=1
                        try:
                            await g.evaluate("()=>{const D=window.__dbg;if(D&&window.__rr)D.R.render=window.__rr}");await g.wait_for_timeout(500);await g.screenshot(path=O+"/%02d_%s.jpg"%(n,k),type="jpeg",quality=70,timeout=60000);await g.evaluate("()=>{const D=window.__dbg;if(D&&window.__rr)D.R.render=()=>{}}")
                        except Exception: pass
                else:
                    same+=1
                    if same==250: break
                    if same%100==0: print('   ..',same,o.get('px'),o.get('pz'),o.get('tg'),o.get('d'),o.get('via'),await g.evaluate('()=>{const D=__dbg,W=D.WY;return JSON.stringify({on:W.on,f:!!W.f,t:W.t,k:W.k,inp:D.input.mz,b:D.PLY.b&&D.PLY.b[0],i:D.PLY.i,cur:!!D.MS.cur})}'),flush=True)
                if k=="END": break
                try:
                    if k=="load": await g.wait_for_timeout(800)
                    elif k=="cine": await g.evaluate("document.getElementById('cine').click()");await g.evaluate(STEP,.4)
                    elif k=="walk":
                        if "school" in g.url:
                            await g.evaluate("""()=>{const D=__dbg,r=D.RGS&&D.RGS.L[D.RGS.i],s=D.st();if(r){const dx=r.position.x-s.px,dz=r.position.z-s.pz;s.yaw=Math.atan2(dx,dz)+Math.PI;const y=D.JMP.y+.8+(D.LAND.gy||0);D.input.keys[' ']=y<r.position.y+.3?1:0;if(D.JMP.y<.02)D.jump();D.input.mz=Math.hypot(dx,dz)>1&&y>r.position.y-2?-1:-.2}else D.input.mz=0}""");await g.evaluate(STEP,.08)
                        elif o.get("tg"):
                            await g.evaluate("""([x,z,st])=>{const D=__dbg,s=D.st(),dx=x-s.px,dz=z-s.pz;s.yaw=Math.atan2(dx,dz)+Math.PI+(st?(Math.random()-.5)*3.6:0);D.input.mz=st===2?0:-1}""",[*(o.get("via") or o["tg"])[:2],2 if o["near"] else (same>150 and same%20<6)]);await g.evaluate(STEP,.12 if o["tg"][2]=="ring" else .5);await g.evaluate("__dbg.input.mz=0")
                        else: await g.evaluate(STEP,.5)
                    else: await g.evaluate(STEP,.5)
                except Exception as e: print('  STEPERR',str(e)[:300],flush=True);await g.wait_for_timeout(500)
                await g.wait_for_timeout(40)
            print("DONE",round(time.time()-t0),flush=True);await b.close()
    finally: srv.kill()
asyncio.run(main())
