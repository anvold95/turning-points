"""Start pictures for the trailer with the game's own figures, close: python3 tools/clipfig.py [ibn plan hill sky] -> film/src/<name>.jpg"""
import sys, os
src0 = open(os.path.join(os.path.dirname(os.path.abspath(__file__)), "keyart.py")).read(); exec(src0[:src0.index("\nasync def main(keys)")])
HM = "const w=t=>new Promise(r=>setTimeout(r,t));for(let i=0;i<200&&!LANDT();i++)await w(250);D.home0().free=true;D.home0().md=1;D.home0().jp=1;D.home0().arm1=1;D.PROFILE.dev=1;D.home0().ck={h:%s,t0:Date.now(),m:'still'};"
S = {
 "ibn": ("cordoba", "const w=t=>new Promise(r=>setTimeout(r,t));step(9);const H=await new Promise(r=>D.stFigure((h,o)=>r([h,o])));const[h,o]=H;const X=-14,Z=-74,Y=17;const T3=D.THREE_||window.THREE;const b=new T3.Mesh(new T3.BoxGeometry(5,Y,5),new T3.MeshStandardMaterial({color:0xd9b98a,roughness:.9}));b.position.set(X,Y/2,Z-1.2);D.scene_().add(b);h.position.set(X,Y,Z+.75);h.rotation.y=0;D.STd.keep=h;const W={};D.wdDress(W,o,{back:[2,'#f3e9d0','#c9a05a',100]});step(.5);await w(1500);step(.2);return [[X-1.5,Y+1.6,Z-2.3],[X-.1,Y+.62,Z+2.2],0]"),
 "plan": ("cordoba", "const w=t=>new Promise(r=>setTimeout(r,t));for(let i=0;i<60&&!D.PLT.p;i++){step(1);await w(120)}await w(1500);const p=D.PLT.p,s=Math.sin(p[2]),c=Math.cos(p[2]);return [[p[0]+s*1.5+c*1.9,1.5,p[1]+c*1.5-s*1.9],[p[0]+s*.35,.85,p[1]+c*.35],0,[p[0]+s*.75,p[1]+c*.75,p[2]+Math.PI]]"),
 "hill": ("school", HM % 9.5 + "D.landJump(92,170,'x');step(1);await w(3500);D.wngWear();step(2);await w(2000);step(1);return [[89.8,D.landH(92,172)+1.75,173.6],[101,D.landH(92,170)+1.0,160],0,[92,170,2.4]]"),
 "sky": ("school", HM % 17.2 + "D.landJump(104,168,'x');step(1);await w(3500);D.wngWear();step(2);await w(2500);step(1);const y=D.landH(104,160)+9;return [[101.6,y+1.9,163.2],[109,y-2.2,150],0,[104,160,2.6,9]]"),
}
async def go(keys):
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
                await g.route("**/*", r); await g.goto(f"http://localhost:{port}/{S[k][0]}.html"); await g.evaluate(GO); await g.wait_for_timeout(2500)
                try: cam = await g.evaluate("async()=>{" + S[k][1] + "}")
                except Exception as e: print(k, str(e)[:400]); await b.close(); continue
                await g.evaluate(SETUP); await g.set_viewport_size(dict(width=720, height=1280)); await g.wait_for_timeout(300)
                await g.evaluate("""([c,l,q,me])=>{window.__camO=[c,l];const s=D.st();if(me){s.px=me[0];s.pz=me[1];D.facing_&&D.facing_(me[2])}else{s.px=c[0]-60;s.pz=c[2]-30}step(.4);if(me){s.px=me[0];s.pz=me[1]}if(me&&me[3]){D.JMP.y=me[3];D.JMP.v=0}step(.03);D.scene_().traverse(m=>{if(m.isSprite||m.geometry&&/Ring/.test(m.geometry.type))m.visible=false});if(me)D.pl().g.rotation.y=me[2];draw()}""", cam)
                png = await g.screenshot(); Image.open(io.BytesIO(png)).convert("RGB").save(f"{ROOT}/film/src/{k}.jpg", quality=92); print(k, "ok", flush=True); await b.close()
    finally: srv.kill()
asyncio.run(go(sys.argv[1:] or list(S)))
