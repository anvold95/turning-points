"""Films the real game: the page's clock is stepped frame by frame, each frame is rendered by the game and saved as JPEG straight into ffmpeg.
   python3 film/film.py PAGE.html shots.json OUTDIR [--dpr 2] [--stills]   shots: [{name, pre:"js", sec, cam:[[pos],[look],[pos2],[look2]], ui:bool, at:[[t,"js"],...], tap:[[t,"text"],...]}]"""
import asyncio, sys, os, json, glob, subprocess, time, socket
HERE=os.path.dirname(os.path.abspath(__file__));ROOT=os.path.dirname(HERE);from playwright.async_api import async_playwright
PAGE,SHOTS,OUT=sys.argv[1],json.load(open(sys.argv[2])),sys.argv[3];DPR=float(sys.argv[sys.argv.index("--dpr")+1]) if "--dpr" in sys.argv else 2;STILL="--stills" in sys.argv
ONLY=sys.argv[sys.argv.index("--only")+1].split(",") if "--only" in sys.argv else None
THREE=os.path.join(ROOT,"test","node_modules","three")+"/";CH=sorted(glob.glob("/opt/pw-browsers/chromium-*/chrome-linux*/chrome"))[0];FPS=25
INIT="""(()=>{let vt=null;const pn=performance.now.bind(performance),raf=window.requestAnimationFrame.bind(window),dn=Date.now.bind(Date);const Q=[];
performance.now=()=>vt===null?pn():vt;window.requestAnimationFrame=f=>{if(vt===null)return raf(f);Q.push(f);return Q.length};
window.__film={on(){vt=pn();},off(){vt=null;const q=Q.splice(0);q.forEach(f=>raf(f))},tick(ms){vt+=ms;const q=Q.splice(0);q.forEach(f=>f(vt))},n:()=>Q.length}})()"""
HIDE="document.body.classList.add('fhide')"
SHOW="document.body.classList.remove('fhide')"
async def main():
    os.makedirs(OUT,exist_ok=True)
    async with async_playwright() as p:
        b=await p.chromium.launch(executable_path=CH,args=["--use-gl=angle","--use-angle=swiftshader","--enable-unsafe-swiftshader","--ignore-gpu-blocklist"])
        ctx=await b.new_context(viewport={"width":int(os.environ.get("W",360)),"height":int(os.environ.get("H",640))},has_touch=True,is_mobile=True,device_scale_factor=DPR);pg=await ctx.new_page();pg.set_default_timeout(400000);await pg.add_init_script(INIT)
        pg.on("pageerror",lambda e:print("PAGEERR",e,flush=True))
        async def route(r):
            u=r.request.url
            if "three@0.147.0/" in u:await r.fulfill(path=THREE+u.split("three@0.147.0/")[1],content_type="application/javascript")
            elif "localhost" not in u:await r.abort()
            else:await r.continue_()
        await pg.route("**/*",route);s=socket.socket();s.bind(("",0));hp=s.getsockname()[1];s.close();srv=subprocess.Popen(["python3","-m","http.server",str(hp),"-d",ROOT],stdout=subprocess.DEVNULL,stderr=subprocess.DEVNULL);await asyncio.sleep(1)
        await pg.goto(f"http://localhost:{hp}/{PAGE}");await pg.wait_for_timeout(3000);await pg.evaluate("window.__lazy=1")
        await pg.wait_for_timeout(16000)
        async def tap(t):
            h=await pg.evaluate("""t=>{const b=[...document.querySelectorAll('button,.card')].filter(b=>{const r=b.getBoundingClientRect();return r.width>4&&r.height>4&&b.offsetParent!==null&&b.textContent.includes(t)})[0];if(!b)return 0;b.click();return 1}""",t)
            if not h:print("no button",t,flush=True)
        async def start(fast=True):
            await tap("Begin");await pg.wait_for_timeout(500);await tap("Step into");await pg.wait_for_timeout(900);
            for _ in range(8):
                if await pg.evaluate("__dbg.mode()")!="cine":break
                await pg.evaluate("document.getElementById('cine').click()");await pg.wait_for_timeout(300)
            for _ in range(12):
                if await pg.evaluate("__dbg.mode()")!="talk":break
                await pg.evaluate("(()=>{const D=__dbg;D.advance&&D.advance()})()");await pg.wait_for_timeout(260)
        if SHOTS and not SHOTS[0].get("title"):await start()
        await pg.evaluate('''()=>{const c=document.createElement('div');c.id='cap';document.body.appendChild(c);const s=document.createElement('style');s.textContent=`body.fclean #top,body.fclean #voice,body.fclean #sight,body.fclean #purse,body.fclean .cbub,body.fclean #used,body.fclean .cop{display:none!important}body.fhide>*:not(canvas):not(#cap),body.fhide>*:not(canvas):not(#cap) *{visibility:hidden!important}#cap{position:fixed;inset:0;z-index:9999;pointer-events:none;color:#fffaf0;font-family:Marcellus,'TeX Gyre Bonum',Palatino,Georgia,serif;text-align:center}
#cap b,#cap span{color:#fffaf0!important;opacity:1!important}#cap div{color:#fffaf0;position:absolute;left:18px;right:18px;opacity:0;text-shadow:0 2px 5px #000a,0 0 22px #0009}#cap .cb{font-size:33px;line-height:1.16}#cap .era{bottom:74px}#cap .era b{display:block;font-weight:400;font-size:31px}#cap .era span{display:block;font:italic 20px/1.25 Alegreya,Georgia,serif;margin-top:5px}#cap .mid{top:41%}#cap .top{top:88px}#cap .top3{top:150px}#cap .low{bottom:92px}
#cap .vg{inset:0;left:0;right:0;background:linear-gradient(#0000 55%,#0b1626c0)}#cap .dim{inset:0;left:0;right:0;background:linear-gradient(#0a2c58b8,#0a2c5866 50%,#0b1626c8)}#cap .ttl{top:150px;font-size:52px;line-height:1.08}#cap .sub{top:292px;font:500 24px/1.35 Alegreya,serif}#cap .tap{width:46px;height:46px;right:auto;border-radius:50%;background:#fffaf0b0;border:3px solid #2c7043;margin:-23px 0 0 -23px}#cap .url{bottom:76px;font-size:21px}#cap .full{inset:0;left:0;right:0;background:#0b1626}`;document.head.appendChild(s)}''')
        await pg.evaluate("window.__film.on()")
        async def tick(ms,draw):
            await pg.evaluate("([ms,d])=>{window.__lazy=d?0:1;window.__film.tick(ms);if(!window.__film.n()&&!d)0}",[ms,draw]) if draw else await pg.evaluate("ms=>{window.__film.off();window.__lazy=1;__dbg.step(ms/1000);window.__film.on();window.__lazy=0}",ms)
        for S in SHOTS:
            if ONLY and S["name"] not in ONLY:continue
            t0=time.time();await pg.evaluate("window.__film.off();window.__lazy=1")
            if S.get("pre"):await pg.evaluate(S["pre"])
            await pg.evaluate("c=>document.body.classList.toggle('fclean',c)",bool(S.get("clean")))
            for x in S.get("prewait",[]):
                if isinstance(x,(int,float)):await pg.wait_for_timeout(int(x*1000))
                elif x.startswith("js:"):print(await pg.evaluate(x[3:]),flush=True)
                else:await tap(x)
            await pg.evaluate(SHOW if S.get("ui") else HIDE);await pg.evaluate("window.__lazy=0;__dbg.charFix&&__dbg.charFix()");await pg.wait_for_timeout(1500);await pg.evaluate("window.__film.on()")
            n=int(S["sec"]*FPS);idx=[int(n*k/3) for k in range(3)]+[n-1] if STILL else range(n);at=sorted(S.get("at",[]));f=None;tmp=f"{OUT}/{S['name']}.tmp.mp4"
            if not STILL:f=subprocess.Popen(["ffmpeg","-y","-loglevel","error","-f","image2pipe","-framerate",str(FPS),"-c:v","mjpeg","-i","-","-vf","format=yuv420p","-c:v","libx264","-crf","16","-preset","veryfast","-r",str(FPS),tmp],stdin=subprocess.PIPE)
            for k in (range(n)):
                T=k/FPS;C=S.get("cam")
                if C:
                    u=T/S["sec"];u=u*u*(3-2*u)*.5+u*.5 if S.get("ease",1) else u;A=C[0:2];B2=C[2:4] if len(C)>2 else A;L=lambda a,b2:[a[i]+(b2[i]-a[i])*u for i in range(3)];await pg.evaluate("c=>{window.__camO=c}",[L(A[0],B2[0]),L(A[1],B2[1])])
                elif not S.get("keep"):await pg.evaluate("window.__camO=null")
                while at and at[0][0]<=T:
                    j=at.pop(0)[1]
                    if j.startswith("tap:"):await tap(j[4:])
                    else:await pg.evaluate(j)
                await pg.evaluate("([C,T])=>{const c=document.getElementById('cap');if(c._s!==C){c._s=C;c.innerHTML=C.map(x=>'<div class=\"'+x[2]+'\">'+x[3]+'</div>').join('')}C=[...c.children];}",[json.dumps(S.get("cap",[])),T]) if False else await pg.evaluate("([C,T])=>{const c=document.getElementById('cap'),k=JSON.stringify(C);if(c._s!==k){c._s=k;c.innerHTML=C.map(x=>'<div class=\"'+x[2]+'\">'+x[3]+'</div>').join('')}C.forEach((x,i)=>{const e=c.children[i],f=x[4]==null?.35:x[4],a=f?Math.max(0,Math.min(1,(T-x[0])/f,(x[1]-T)/f)):(T>=x[0]&&T<x[1]?1:0);e.style.opacity=a;if(!/vg|full|dim/.test(x[2]))e.style.transform='translateY('+((1-Math.min(1,(T-x[0])/.5))*8)+'px)'})}",[S.get("cap",[]),T])
                if S.get("follow"):await pg.evaluate("e=>{const p=eval(e);window.__camO=[[p[0]+p[3],p[1]+1.0,p[2]+p[4]],[p[0],p[1]+.7,p[2]]]}",S["follow"])
                draw=(k in idx);await pg.evaluate("d=>{window.__lazy=d?0:1;window.__film.tick(1000/25)}",draw)
                if draw:
                    im=await pg.screenshot(type="jpeg",quality=92)
                    if STILL:open(f"{OUT}/{S['name']}_{k:03d}.jpg","wb").write(im)
                    else:f.stdin.write(im)
            if f:
                f.stdin.close()
                if f.wait()==0:os.replace(tmp,f"{OUT}/{S['name']}.mp4")
            print(S["name"],n,"frames",round(time.time()-t0),"s",flush=True)
        await b.close();srv.terminate()
asyncio.run(main())
