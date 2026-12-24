"""real fingers on the build menu: open, drag the ghost, place, tap a piece, move, recolour, turn, remove, undo, done, reload"""
import asyncio,sys,re,functools
print=functools.partial(print,flush=True)
src=open('/home/claude/turning-points/test/shots.py').read()
H='/home/claude/turning-points'
import subprocess,socket,glob,os
from playwright.async_api import async_playwright
exec(re.search(r"^CH = .*$",src,re.M).group(0));exec(re.search(r'GO = """.*?"""',src,re.S).group(0))
T3=eval(re.search(r"T3 = (.*?)(;|\n)",src).group(1)) if "T3 = " in src else None
s=socket.socket();s.bind(("",0));P=s.getsockname()[1];s.close();srv=subprocess.Popen(["python3","-m","http.server",str(P),"-d",H],stdout=-3,stderr=-3)
async def main():
    async with async_playwright() as p:
        b=await p.chromium.launch(executable_path=CH,args=["--use-gl=angle","--use-angle=swiftshader","--enable-unsafe-swiftshader","--ignore-gpu-blocklist"])
        c=await b.new_context(viewport=dict(width=390,height=760),has_touch=True,is_mobile=True);g=await c.new_page();g.set_default_timeout(120000);g.on("pageerror",lambda e:print("PAGEERR",str(e)[:200]))
        async def r(q):
            u=q.request.url
            if "cdn.jsdelivr.net/npm/three@0.147.0/" in u: await q.fulfill(path=T3+u.split("three@0.147.0/")[1],content_type="application/javascript")
            elif "localhost" not in u: await q.abort()
            else: await q.continue_()
        await g.route("**/*",r);await g.goto(f"http://localhost:{P}/{sys.argv[1]}");await g.evaluate(GO)
        J=lambda e:g.evaluate(e)
        N="__dbg.placed.length+' '+__dbg.placed.map(p=>[p.t,p.x,p.z,+(p.r/1.5708).toFixed(1),p.m||'-'].join(':')).slice(-3).join(' ')"
        pr="(x,z)=>{const v=new THREE.Vector3(x,.1,z).project(__dbg.camera);return[(v.x+1)/2*innerWidth,(1-v.y)/2*innerHeight]}"
        async def st(s): await J(f"step({s});__dbg.R.render=()=>{{}};0");await g.wait_for_timeout(250)
        async def shot(n): await J("__dbg.R.render=RR;0");await g.wait_for_timeout(2500);await g.screenshot(path=f"/tmp/bt_{n}.jpg",type="jpeg",quality=80);await J("__dbg.R.render=()=>{};0")
        await J("__dbg.PROFILE.insight=30;const q=__dbg.ERA.start;__dbg.tp(%s)"%(sys.argv[2] if len(sys.argv)>2 else "3,38,0"));await st(1)
        await g.tap("#buildBtn");await st(1.5);await g.wait_for_timeout(5000);print("open",await J("__dbg.mode()"),await J("[__dbg.BL.x,__dbg.BL.z,__dbg.bCheck()].join()"));await shot(1)
        await g.tap('[data-c=wall]');await g.tap('[data-k=wall]');await st(.8)
        a=await J(f"({pr})(__dbg.BL.x,__dbg.BL.z)");cdp=await c.new_cdp_session(g)
        async def drag(x0,y0,x1,y1):
            await cdp.send("Input.dispatchTouchEvent",dict(type="touchStart",touchPoints=[dict(x=x0,y=y0)]))
            for i in range(1,9): await cdp.send("Input.dispatchTouchEvent",dict(type="touchMove",touchPoints=[dict(x=x0+(x1-x0)*i/8,y=y0+(y1-y0)*i/8)]))
            await cdp.send("Input.dispatchTouchEvent",dict(type="touchEnd",touchPoints=[]))
        b0=await J("[__dbg.BL.x,__dbg.BL.z].join()");await drag(a[0],a[1],a[0]-70,a[1]-60);print("drag ghost",b0,"->",await J("[__dbg.BL.x,__dbg.BL.z].join()"));await st(.8)
        y0=await J("__dbg.st().yaw");await drag(330,120,250,120);print("drag view yaw",round(await J("__dbg.st().yaw")-y0,2));await st(.8)
        for _ in range(2): await g.tap("#bPlace");await st(.5)
        await g.tap("#bRot");await g.tap("#bPlace");await st(.8);print("3 walls",await J(N));await shot(2)
        q=await J("[__dbg.placed.at(-1).x,__dbg.placed.at(-1).z]");a=await J(f"(()=>{{const v=new THREE.Vector3({q[0]},1.3,{q[1]}).project(__dbg.camera);return[(v.x+1)/2*innerWidth,(1-v.y)/2*innerHeight]}})()")
        await g.touchscreen.tap(*a);await st(.4);print("selected",await J("__dbg.BL.sel&&__dbg.BL.sel.t"),a);await shot(3)
        await g.tap("[data-m=ochre]");await g.tap("#bRot");await st(.3);print("ochre+turn",await J(N));await g.tap("#bPlace");await st(.5);print("moving",await J("!!__dbg.BL.mv"));await g.touchscreen.tap(200,300);await st(.3);await g.tap("#bPlace");await st(.5);print("moved",await J(N))
        await g.tap("#bDel");await st(.3);print("removed",await J(N));await g.tap("#bUndo");await st(.3);print("undo",await J(N))
        await g.tap("#buildBtn");await st(2);print("done",await J("__dbg.mode()"),await J("__dbg.PLB.on.length"));await shot(4)
        n=await J("__dbg.placed.length");await g.reload();await g.evaluate(GO);print("after reload",n,await J("__dbg.placed.length"));await b.close()
try: asyncio.run(main())
finally: srv.kill()
