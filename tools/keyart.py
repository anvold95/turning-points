"""The pictures on the menu and the loading screens, taken in the game itself: python3 tools/keyart.py [key ...]
Your traveller stands with their back to us in front of the place, tall and wide -> m/key_<page>.webp and m/key_<page>_w.webp"""
import asyncio, sys, os, glob, subprocess, socket, time, io, re
from playwright.async_api import async_playwright
from PIL import Image
ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__))); T3 = ROOT + "/test/node_modules/three/"
src = open(ROOT + "/test/shots.py").read(); GO = src[src.index('GO = """') + 8:src.index('"""\nasync def main')]
P = {'index': "[9,1.7,-26],[-6,6.4,-54]", 'liang': "[4,1.9,-26],[0,4.2,8]", 'rome': "[0,1.8,-14],[0,5,14]", 'cordoba': "D.ERA.prologue[1].cam,D.ERA.prologue[1].look", 'konigsberg': "[2,1.8,13],[-8,8,-20]", 'paris1791': "[4,1.7,22],[0,6.6,0]", 'paris1943': "[0,1.7,14],[6,6,-10]", 'jerusalem': "[1,1.7,16],[0,5.4,-18]", 'today': "[0,1.7,22],[0,7,-16]"}
SETUP = """()=>{window.requestAnimationFrame=f=>{window.__cb=f;return 0};const h=document.createElement('style');h.textContent='body>*:not(#gl){display:none!important}';document.head.appendChild(h);window.draw=()=>{for(let i=0;i<2;i++){const f=window.__cb;window.__cb=null;f&&f(performance.now())}};
window.shot=(c,l,o)=>{o=o||{};const dx=l[0]-c[0],dz=l[2]-c[2],L=Math.hypot(dx,dz),ux=dx/L,uz=dz/L,d=o.d||4.4,s=o.s===undefined?.75:o.s;const put=()=>{D.st().px=c[0]+ux*d-uz*s;D.st().pz=c[2]+uz*d+ux*s;D.st().yaw=Math.atan2(-ux,-uz)};put();window.__camO=[c,l];if(D.WY){D.WY.t=1e9;D.WY.P=[]}step(1.6);D.input.keys={w:true};step(.12);D.input.keys={};step(.3);put();step(.05);D.scene_().traverse(m=>{if(m.isSprite||m.geometry&&/Ring/.test(m.geometry.type)||m.isInstancedMesh&&m.material&&m.material.isShaderMaterial&&m.count<400)m.layers.mask=0})}}"""
SCHOOL = """async()=>{const w=t=>new Promise(r=>setTimeout(r,t));for(let i=0;i<200&&!LANDT();i++)await w(250);D.home0().free=true;D.PROFILE.dev=1;D.home0().ck={h:10.5,t0:Date.now(),m:'still'};D.landJump(104,164,'x');step(1);await w(3500);step(2);await w(2500);
const X=113.5,Z=152,y=D.landH(X,Z)+.1,add=(t,x,z,r,m,dy)=>D.addPiece(t,X+x,Z+z,y+(dy||0),(r||0)*Math.PI/2,true,m);
for(const[a,b]of[[-1,-1],[1,-1],[-1,1],[1,1]])add('floor',a,b);for(const q of[['wall',-1,-2,2],['window',1,-2,2],['window',-2,-1,3],['wall',-2,1,3],['wall',2,-1,1],['window',2,1,1],['door',-1,2,0],['window',1,2,0],['gable',-2,0,0,null,2.4],['gable',2,0,0,null,2.4],['roof',-1,0,0,null,2.4],['roof',1,0,0,null,2.4]])add(...q);
const g=(t,x,z,r)=>D.addPiece(t,x,z,D.landH(x,z),r||0,true);g('lamp',109,154);g('flowers',115.6,153.4);g('flowers',108.5,152);g('bench',107.5,156.5,2.2);g('campfire',109.6,158.4);g('well',117.6,156.2);
const S=D.AN_.L.filter(a=>a.k==='sheep').slice(0,4),H=D.AN_.L.filter(a=>a.k==='hen').slice(0,2);[...S,...H].forEach((a,i)=>{a.x=[101.5,103.4,99.8,116.8,106.6,107.6][i];a.z=[155,152.6,150,159,160.4,161][i];a.y=undefined;a.v=0;a.st='graze';a.t=99;a.r=i*1.3});
step(2);const c=[103.5,0,167.5];c[1]=D.landH(c[0],c[2])+2.5;const l=[111.5,D.landH(111,151)+2.2,150];return[c,l]}"""
async def main(keys):
    s = socket.socket(); s.bind(("", 0)); port = s.getsockname()[1]; s.close(); srv = subprocess.Popen(["python3", "-m", "http.server", str(port), "-d", ROOT], stdout=-3, stderr=-3); time.sleep(.8)
    ch = next(iter(sorted(glob.glob("/opt/pw-browsers/chromium-*/chrome-linux*/chrome"))), None)
    try:
        async with async_playwright() as p:
            for k in keys:
                b = await p.chromium.launch(executable_path=ch, args=["--use-gl=angle", "--use-angle=swiftshader", "--enable-unsafe-swiftshader", "--ignore-gpu-blocklist"]); g = await b.new_page(viewport=dict(width=160, height=280)); g.set_default_timeout(280000)
                async def r(q):
                    u = q.request.url
                    if "cdn.jsdelivr.net/npm/three@0.147.0/" in u: await q.fulfill(path=T3 + u.split("three@0.147.0/")[1], content_type="application/javascript")
                    elif "localhost" not in u: await q.abort()
                    else: await q.continue_()
                await g.route("**/*", r); t = time.time(); await g.goto(f"http://localhost:{port}/{k}.html"); await g.evaluate(GO); await g.wait_for_timeout(2500)
                cam = await g.evaluate(SCHOOL) if k == "school" else None
                await g.evaluate(SETUP); import json
                for suf, (w, h) in dict(_w=(1280, 720)).items() if "--wide" in sys.argv else {"": (720, 1280), "_w": (1280, 720)}.items():
                    await g.set_viewport_size(dict(width=w, height=h)); await g.wait_for_timeout(300); d = 6.4 if suf else 4.8; await g.evaluate("()=>{" + ("shot(%s,%s,{d:%s,s:%s})" % (*map(json.dumps, cam), d, 1.5 if suf else .9) if cam else "shot(%s,{d:%s,s:%s})" % (P[k], d, 1.3 if suf else .8)) + ";draw()}"); png = await g.screenshot(); Image.open(io.BytesIO(png)).convert("RGB").save(f"{ROOT}/m/key_{k}{suf}.webp", quality=82, method=6)
                await b.close(); print(k, round(time.time() - t), flush=True)
    finally: srv.kill()
asyncio.run(main([a for a in sys.argv[1:] if a[0] != "-"] or list(P) + ["school"]))
