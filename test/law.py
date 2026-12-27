import asyncio,subprocess,glob,sys,os
from playwright.async_api import async_playwright
R="/home/claude/turning-points";T3=R+"/test/node_modules/three/";O="/tmp/ec";os.makedirs(O,exist_ok=True)
for f in glob.glob(O+"/*.jpg"): os.remove(f)
STEP="""(s)=>{const D=window.__dbg;if(!window.__rr){window.__rr=D.R.render}D.R.render=()=>{};for(let i=0;i<s*30;i++)D.step(1/30);D.R.render=window.__rr;const L=window.__cbs||[];window.__cbs=[];for(const f of L)f(performance.now());return D.R.domElement.toDataURL('image/jpeg',.8)}"""
async def main():
    port="8794";srv=subprocess.Popen(["python3","-m","http.server",port,"-d",R],stdout=-3,stderr=-3);await asyncio.sleep(1)
    ch=sorted(glob.glob("/opt/pw-browsers/chromium-*/chrome-linux*/chrome"))[0]
    try:
        async with async_playwright() as p:
            b=await p.chromium.launch(executable_path=ch,args=["--use-gl=angle","--use-angle=swiftshader","--enable-unsafe-swiftshader","--ignore-gpu-blocklist"])
            x=await b.new_context(viewport=dict(width=390,height=760),has_touch=True,is_mobile=True);g=await x.new_page();g.set_default_timeout(120000)
            await g.add_init_script("Object.defineProperty(navigator,'webdriver',{get:()=>false});const _r=window.requestAnimationFrame;window.requestAnimationFrame=f=>{if(window.__hold){(window.__cbs=window.__cbs||[]).push(f);return 0}return _r(f)}")
            async def r(q):
                u=q.request.url
                if "three@0.147.0/" in u: await q.fulfill(path=T3+u.split("three@0.147.0/")[1],content_type="application/javascript")
                elif "localhost" not in u or u.endswith(".mp4"): await q.abort()
                else: await q.continue_()
            await g.route("**/*",r);g.on("pageerror",lambda e:print("PAGEERR",str(e)[:300],flush=True));g.on("console",lambda m:m.type in("warning","error") and "open" in m.text[:8] and print("WARN",m.text[:400],flush=True))
            await g.goto(f"http://localhost:{port}/konigsberg.html");await g.wait_for_function("window.__dbg&&__dbg.PROFILE&&document.getElementById('begin')&&document.getElementById('begin').offsetParent",timeout=100000);await g.evaluate("__dbg.PROFILE.pln={athens:1};__dbg.PROFILE.fly1=2;__dbg.PROFILE.char='pl_boy'");await g.wait_for_timeout(500);await g.evaluate("document.getElementById('begin').click()")
            await g.wait_for_function("window.__dbg&&__dbg.ECH&&__dbg.ECH.on===1",timeout=100000);await g.evaluate("window.__hold=1");print("flying",flush=True)
            n=0
            W="()=>{const D=__dbg,E=D.ECH,s=D.st();if(E.on===1&&E.ph===3){const dx=9-s.px,dz=(s.pz>-16?-16.5:-30)-s.pz;s.yaw=Math.atan2(s.pz>-14&&Math.abs(dx)>.4?dx:dx*.5,dz)+Math.PI;D.input.mz=-1}else D.input.mz=0}"
            async def shot(sec,js=None):
                nonlocal n
                if js: await g.evaluate(js)
                k=max(1,int(sec/.25))
                for _ in range(k):
                    await g.evaluate(W);J=await g.evaluate(STEP,sec/k)
                n+=1;i=await g.evaluate("()=>{const D=__dbg,E=D.ECH,s=D.st();return[D.mode(),E.on,E.ph,E.A.length,E.F&&E.F.length,E.j,[s.px,s.pz].map(v=>+v.toFixed(1)),s.sc,s.stage,(D.goalTxt||'')]}");print(n,i,flush=True)
                import base64;open(O+"/%02d.jpg"%n,"wb").write(base64.b64decode(J.split(",")[1]))
            await shot(1);await shot(2.2);await shot(.6,"document.getElementById('ecB').click()");await shot(.7);await shot(1.2);await shot(2.8)
            await shot(.35,"__dbg.jump()");await shot(.4);await shot(1.2);await shot(.45,"__dbg.jump()");await shot(1);await shot(.4,"__dbg.jump()");await shot(2.6)
            await shot(1.5);await shot(2);await shot(2.5);await shot(1.5);await shot(.6);await shot(.6);await shot(.7);await shot(1);await shot(2);await shot(2);await shot(5)
            await g.evaluate("()=>{const D=__dbg;window.__dbg.ECH.mn=.001}");await shot(1.5);await shot(1);await shot(1);await shot(1);await shot(3)
            await b.close()
    finally: srv.kill()
asyncio.run(main())
