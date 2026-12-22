"""Play the game by hand from the shell. A persistent phone-sized browser; real touches.
  start :  python3 test/play.py serve 7801 index.html &        (one port per player)
  then  :  python3 test/play.py 7801 shot a.png                 screenshot -> test/shots/a.png
           python3 test/play.py 7801 tap 195 600                touch
           python3 test/play.py 7801 text "Keep it"             tap the visible button containing that text
           python3 test/play.py 7801 stick 0 -1 4               push the stick (x right, y down) for 4 GAME seconds
           python3 test/play.py 7801 goto socrates | goto 12 -30    walk there (game time, real collisions, no teleport)
           python3 test/play.py 7801 see                        what is on screen: mode, goal, line, buttons, who is near
           python3 test/play.py 7801 wait 3 | js "expr" | reload
The machine has no GPU, so game time is stepped faster than the picture: ignore frame rate, judge everything else."""
import asyncio, sys, os, json, glob, subprocess, time, socket
HERE = os.path.dirname(os.path.abspath(__file__)); ROOT = os.path.dirname(HERE); SH = os.path.join(HERE, "shots")
if sys.argv[1] != "serve":
    for _ in range(120):
        try: s = socket.create_connection(("127.0.0.1", int(sys.argv[1]))); break
        except OSError: time.sleep(1)
    s.sendall((json.dumps(sys.argv[2:]) + "\n").encode()); s.settimeout(400); b = b""
    while True:
        c = s.recv(65536)
        if not c: break
        b += c
    print(b.decode()); sys.exit()
from playwright.async_api import async_playwright
PORT, PAGE = int(sys.argv[2]), sys.argv[3]; THREE = os.path.join(HERE, "node_modules", "three") + "/"
CH = next(iter(sorted(glob.glob("/opt/pw-browsers/chromium-*/chrome-linux*/chrome"))), None)
SEE = """(()=>{const D=__dbg,vis=e=>{if(!e.offsetParent&&getComputedStyle(e).position!=='fixed')return false;const r=e.getBoundingClientRect(),c=getComputedStyle(e);return r.width>4&&r.height>4&&c.visibility!=='hidden'&&+c.opacity>.05&&r.bottom>0&&r.top<innerHeight};
const B=[...document.querySelectorAll('button')].filter(vis).filter(b=>{const r=b.getBoundingClientRect(),t=document.elementFromPoint(r.x+r.width/2,r.y+r.height/2);return t&&(t===b||b.contains(t))}).map(b=>b.textContent.trim().slice(0,110)).filter(Boolean);
const st=D.st(),T=[...document.querySelectorAll('div,p,h1,h2,h3')].filter(e=>vis(e)&&e.children.length===0&&e.textContent.trim().length>2).map(e=>e.textContent.trim().slice(0,260));
const near=[...Object.entries(D.NPC).map(([k,n])=>[k,n.g.position.x,n.g.position.z]),...D.CITS.map(c=>[(c.name||c.role||'?')+(c.sell?' (seller)':''),c.x,c.z])].map(([k,x,z])=>[k,Math.hypot(x-st.px,z-st.pz)]).sort((a,b)=>a[1]-b[1]).slice(0,6).map(e=>e[0]+' '+e[1].toFixed(1)+'m');
return JSON.stringify({mode:D.mode(),pos:[+st.px.toFixed(1),+st.pz.toFixed(1)],stage:st.stage,coins:st.coins,cards:st.cards,followers:st.followers,buttons:[...new Set(B)],text:[...new Set(T)].slice(0,24),near},null,1)})()"""
async def main():
    async with async_playwright() as p:
        b = await p.chromium.launch(executable_path=CH, args=["--use-gl=angle", "--use-angle=swiftshader", "--enable-unsafe-swiftshader", "--ignore-gpu-blocklist", "--autoplay-policy=no-user-gesture-required"])
        ctx = await b.new_context(viewport={"width": 390, "height": 780}, has_touch=True, is_mobile=True, device_scale_factor=1)
        pg = await ctx.new_page(); pg.set_default_timeout(300000); logs = []
        pg.on("pageerror", lambda e: logs.append("PAGEERR " + str(e))); pg.on("console", lambda m: logs.append(m.text) if m.type == "error" and "ERR_FAILED" not in m.text else None)
        async def route(r):
            u = r.request.url
            if "three@0.147.0/" in u: await r.fulfill(path=THREE + u.split("three@0.147.0/")[1], content_type="application/javascript")
            elif "localhost" not in u: await r.abort()
            else: await r.continue_()
        await pg.route("**/*", route)
        s = socket.socket(); s.bind(("", 0)); hp = s.getsockname()[1]; s.close()
        subprocess.Popen(["python3", "-m", "http.server", str(hp), "-d", ROOT], stdout=subprocess.DEVNULL, stderr=subprocess.DEVNULL); await asyncio.sleep(1)
        await pg.goto(f"http://localhost:{hp}/{PAGE}"); await pg.wait_for_timeout(6000); await pg.evaluate("window.__lazy=1")
        async def stick(x, y, sec):          # drive the game's own input for a number of game seconds
            await pg.evaluate("""([x,y,s])=>new Promise(res=>{const D=__dbg,I=D.input;let t=0;const f=()=>{if(D.mode()!=='walk'||t>=s){I.mx=I.mz=0;return res(1)}I.mx=x;I.mz=y;t+=.05;D.step(.05);if(Math.random()<.04)setTimeout(f,0);else f()};f()})""", [x, y, sec])
        async def go(a):
            return await pg.evaluate("""(a)=>new Promise(res=>{const D=__dbg,I=D.input,st=D.st();const T=()=>{if(a.length>1)return[+a[0],+a[1]];const n=D.NPC[a[0]];if(n)return[n.g.position.x,n.g.position.z];const c=D.CITS.find(c=>(c.name||'').toLowerCase()===a[0].toLowerCase());return c?[c.x,c.z]:null};
 let best=1e9,stuck=0,k=0,side=1,det=0;const f=()=>{const t=T();if(!t)return res('no such target');if(D.mode()!=='walk'){I.mx=I.mz=0;return res('stopped: mode '+D.mode())}const dx=t[0]-st.px,dz=t[1]-st.pz,d=Math.hypot(dx,dz);if(d<1.7){I.mx=I.mz=0;return res('arrived after '+(k*.05).toFixed(1)+' s of walking')}
 if(d<best-.15){best=d;stuck=0}else stuck++;if(stuck>24){stuck=0;det=34;side=-side;best=d+4}let w=Math.atan2(-dx,-dz);if(det-->0)w+=side*1.5;st.yaw=w;I.mx=0;I.mz=-1;D.step(.05);k++;if(k>4000){I.mx=I.mz=0;return res('gave up '+d.toFixed(1)+' m away')}k%25?f():setTimeout(f,0)};f()})""", a)
        async def handle(rd, wr):
            try:
                a = json.loads(await rd.readline()); c = a[0]; out = "ok"
                if c == "shot": await pg.evaluate("window.__lazy=5"); await pg.wait_for_function("window.__lazy<=1", timeout=120000); await pg.wait_for_timeout(150); await pg.screenshot(path=os.path.join(SH, a[1])); out = "test/shots/" + a[1]
                elif c == "tap": await pg.touchscreen.tap(float(a[1]), float(a[2])); await pg.wait_for_timeout(700)
                elif c == "text":
                    h = await pg.evaluate("""t=>{const b=[...document.querySelectorAll('button'),...document.querySelectorAll('.card')].filter(b=>{const r=b.getBoundingClientRect();if(r.width<4||r.bottom<0||r.top>innerHeight)return false;const e=document.elementFromPoint(r.x+r.width/2,r.y+r.height/2);return e&&(e===b||b.contains(e))&&b.textContent.toLowerCase().includes(t.toLowerCase())})[0];if(!b)return null;const r=b.getBoundingClientRect();return[r.x+r.width/2,r.y+r.height/2]}""", a[1])
                    if h: await pg.touchscreen.tap(*h); await pg.wait_for_timeout(900)
                    else: out = "no visible button with that text (it may be off screen: scroll or look at a shot)"
                elif c == "scroll": await pg.evaluate("n=>{for(const e of document.querySelectorAll('*'))if(e.scrollHeight>e.clientHeight+8&&getComputedStyle(e).overflowY!='visible')e.scrollTop+=n}", float(a[1]))
                elif c == "stick": await stick(float(a[1]), float(a[2]), float(a[3]))
                elif c == "goto": out = await go(a[1:])
                elif c == "wait": await pg.wait_for_timeout(int(float(a[1]) * 1000))
                elif c == "see": out = await pg.evaluate(SEE)
                elif c == "js": out = str(await pg.evaluate(a[1]))
                elif c == "reload": await pg.reload(); await pg.wait_for_timeout(6000); await pg.evaluate("window.__lazy=1")
                if logs: out += "\nERRORS: " + " | ".join(logs[-4:]); logs.clear()
            except Exception as e: out = "ERR " + str(e)[:400]
            wr.write(str(out).encode()); await wr.drain(); wr.close()
        srv = await asyncio.start_server(handle, "127.0.0.1", PORT)
        async with srv: await srv.serve_forever()
asyncio.run(main())
