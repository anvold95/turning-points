"""Two players in one room, through a PeerJS server on this machine.
Needs: npm i --no-save peer   (PEER=path to node_modules/peer/dist/bin/peerjs.js)"""
import asyncio, functools, http.server, os, subprocess, sys, threading, time
from playwright.async_api import async_playwright
R=os.path.dirname(os.path.dirname(os.path.abspath(__file__)));PG=sys.argv[1] if len(sys.argv)>1 else "index.html"
class H(http.server.SimpleHTTPRequestHandler):
    def log_message(self,*a):pass
srv=http.server.ThreadingHTTPServer(("127.0.0.1",0),functools.partial(H,directory=R));threading.Thread(target=srv.serve_forever,daemon=True).start()
ps=subprocess.Popen(["node",os.environ["PEER"],"--port","9017","--path","/","--host","127.0.0.1"],stdout=subprocess.DEVNULL)
INIT='window.__peer={host:"127.0.0.1",port:9017,path:"/",secure:false,config:{iceServers:[]}};window.__lazy=0;'
START='''async()=>{const w=ms=>new Promise(r=>setTimeout(r,ms));for(let i=0;i<200&&!(window.__dbg&&__dbg.pl());i++){const b=[...document.querySelectorAll('button')].find(b=>/Begin|Step into/.test(b.textContent)&&b.offsetParent);if(b)b.click();await w(300)}
 for(let i=0;i<60&&__dbg.mode()!=="walk";i++){const c=document.getElementById('cine');if(__dbg.mode()==='cine')c.click();else __dbg.advance();await w(150)}const R=__dbg.R;if(!R.__r){R.__r=R.render;R.render=function(){if(window.__draw)R.__r.apply(R,arguments)}}return __dbg.mode()}'''
async def shot(q,p):
    await q.evaluate('()=>{window.__draw=1}');await asyncio.sleep(9);await q.screenshot(path=p);await q.evaluate('()=>{window.__draw=0}')
async def main():
    async with async_playwright() as p:
        b=await p.chromium.launch(args=["--use-gl=angle","--use-angle=swiftshader","--enable-unsafe-swiftshader","--ignore-gpu-blocklist","--disable-features=WebRtcHideLocalIpsWithMdns","--disable-background-timer-throttling","--disable-renderer-backgrounding","--disable-backgrounding-occluded-windows"])
        P=[]
        for i in range(2):
            c=await b.new_context(viewport=dict(width=390,height=720),has_touch=True);q=await c.new_page();q.set_default_timeout(300000);await q.add_init_script(INIT);q.on("pageerror",lambda e,i=i:print("ERR",i,str(e)[:300]));await q.goto(f"http://127.0.0.1:{srv.server_port}/{PG}");print(i,await q.evaluate(START));P.append(q)
        A,B=P
        await A.evaluate("()=>{__dbg.mpOpen();__dbg.mpHost()}")
        await A.wait_for_function("()=>__dbg.MP.on");code=await A.evaluate("()=>__dbg.MP.code");print("room",code);await shot(A,"/tmp/mpA0.png")
        await B.evaluate("()=>__dbg.mpOpen()");await asyncio.sleep(1);await shot(B,"/tmp/mpB0.png");await B.evaluate("c=>__dbg.mpJoin(c)",code)
        await B.wait_for_function("()=>__dbg.MP.on&&Object.keys(__dbg.MP.all).length");await A.wait_for_function("()=>Object.keys(__dbg.MP.all).length");print("joined")
        for q in P: await q.evaluate("()=>document.getElementById('mpV').classList.add('hidden')")
        await A.evaluate("()=>{__dbg.tp(-6,-8,0)}");await B.evaluate("()=>{__dbg.tp(-6,-11,3.14)}");await asyncio.sleep(9)
        pos="()=>{const a=Object.values(__dbg.MP.all)[0],p=__dbg.pl().g.position;return[a.n,+a.x.toFixed(1),+a.z.toFixed(1),+p.x.toFixed(1),+p.z.toFixed(1)]}";print("A sees",await A.evaluate(pos),"B sees",await B.evaluate(pos))
        await B.evaluate("()=>__dbg.mpSend({k:'e',i:2})");await asyncio.sleep(3);await shot(A,"/tmp/mpA1.png")
        await B.evaluate("()=>{const p=__dbg.addPiece('statue',-8,-10,0,0);__dbg.mpSend({k:'b',b:['statue',-8,-10,0,0]});const c=__dbg.CITS[3];c.op=.8}")
        n0=await A.evaluate("()=>__dbg.placed.length");await asyncio.sleep(4);print("pieces at A",await A.evaluate("()=>[__dbg.placed.length,__dbg.CITS[3].op]"))
        await A.evaluate("()=>{const a=Object.values(__dbg.MP.all)[0];__dbg.tp(a.x,a.z+1,0)}");await asyncio.sleep(2);z0=await B.evaluate("()=>__dbg.pl().g.position.z")
        print("A hand");await A.evaluate("()=>__dbg.handDo(0)");await asyncio.sleep(3);print("B pushed from",z0,"to",await B.evaluate("()=>__dbg.pl().g.position.z"));await shot(A,"/tmp/mpA2.png");await shot(B,"/tmp/mpB2.png")
        await A.evaluate("()=>{__dbg.tp(-6,-5,0);__dbg.THR.p.length=0;__dbg.CITS.forEach(c=>{c.x+=60;c.state='stand';c.wait=99})}");await B.evaluate("()=>{__dbg.PROFILE.look=[6,4,1,3,5];__dbg.tp(-6,-6,3.14);__dbg.mpSend({k:'who',f:__dbg.MP.me,n:'Honest Bear',m:'pl_girl',l:[6,4,1,3,5]})}");await asyncio.sleep(5)
        await A.evaluate("()=>{const a=Object.values(__dbg.MP.all)[0];__dbg.tp(a.x,a.z+.8,0);setTimeout(()=>__dbg.liftDo(),700)}");await asyncio.sleep(3);print("B held by",await B.evaluate("()=>[__dbg.MP.held,__dbg.pl().g.position.y.toFixed(2)]"),"A knows B as",await A.evaluate("()=>{const a=Object.values(__dbg.MP.all)[0];return[a.n,a.m,a.l,a.pose,a.g.rotation.x.toFixed(2)]}"));p0=await B.evaluate("()=>{const p=__dbg.pl().g.position;return[p.x,p.z]}");await A.evaluate("()=>__dbg.liftThrow(1)");await asyncio.sleep(.6);print("in the air",await B.evaluate("()=>{const p=__dbg.pl().g.position;return[p.y,__dbg.MP.air]}"));await asyncio.sleep(5);p1=await B.evaluate("()=>{const p=__dbg.pl().g.position;return[p.x,p.z,p.y,__dbg.pl().g.rotation.x,__dbg.MP.held]}");await A.evaluate("()=>{const a=Object.values(__dbg.MP.all)[0];__dbg.tp(a.x,a.z+3,0)}");await shot(A,"/tmp/mpL1.png");print("B thrown",((p1[0]-p0[0])**2+(p1[1]-p0[1])**2)**.5,p1)
        await A.evaluate("()=>{const a=document.createElement('a');a.href='rome.html';document.body.appendChild(a);a.click()}");await asyncio.sleep(12);print("urls",A.url.split('/')[-1],B.url.split('/')[-1])
        for q in P: print(await q.evaluate(START))
        for i in range(40):
            await asyncio.sleep(1)
            if await A.evaluate("()=>Object.keys(__dbg.MP.all).length") and await B.evaluate("()=>Object.keys(__dbg.MP.all).length"):print("together again after",i,"s");break
        else:print("NOT together",await A.evaluate("()=>[__dbg.MP.on,__dbg.MP.code]"),await B.evaluate("()=>[__dbg.MP.on,__dbg.MP.code]"))
        await b.close()
try:asyncio.run(main())
finally:ps.terminate()
