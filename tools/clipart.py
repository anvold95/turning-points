"""Start pictures for the film clips of the open world, taken in the game: python3 tools/clipart.py [race mine village forge] -> film/src/<name>.jpg"""
import sys, os
src0 = open(os.path.join(os.path.dirname(os.path.abspath(__file__)), "keyart.py")).read(); exec(src0[:src0.index("\nasync def main(keys)")])
W = "const w=t=>new Promise(r=>setTimeout(r,t));for(let i=0;i<200&&!LANDT();i++)await w(250);D.home0().free=true;D.PROFILE.dev=1;D.home0().ck={h:%s,t0:Date.now(),m:'still'};"
A = "const add=(t,x,z,r,m,dy,y)=>D.addPiece(t,x,z,(y===undefined?D.landH(x,z):y)+(dy||0),r||0,true,m);"
S = {
 "race": W % 11 + "D.landJump(92,-14,'x');step(1);await w(2500);step(1);const P=[];for(let a=0;a<6.4;a+=.2)P.push([92+Math.sin(a)*(17+4*Math.sin(a*2)),-30+Math.cos(a)*(15+3*Math.cos(a*3))]);const r=D.rdBuild(P,'racing',3.4);step(1);" + A +
   "const Q=r.p,N=Q.length,V=[['sport',3,-.7,'#c22f2a'],['mini',8,.8,'#e8743b'],['sport',12,-.6,'#2f6fb5'],['truck',17,.6,'#3f8a4a']];for(const[k,i,o,c]of V){const a=Q[i],b=Q[i+1],h=Math.atan2(b[0]-a[0],b[1]-a[1]);const v=D.vhNew(k,a[0]+Math.cos(h)*o,a[1]-Math.sin(h)*o,h,{p:c});D.VH.L.includes(v)||D.VH.L.push(v)}step(1.2);const a=Q[0],b=Q[2],h=Math.atan2(b[0]-a[0],b[1]-a[1]);for(const s of[-1,1])add('lamp',a[0]+Math.cos(h)*s*3.4,a[1]-Math.sin(h)*s*3.4);step(1);const z=Q[N-6],c=[z[0],r.p[N-6][2]+2.5,z[1]];const t=Q[14];return[c,[t[0],D.landH(t[0],t[1])+.6,t[1]],0]",
 "village": W % 17 + "D.landJump(104,168,'x');step(1);await w(3500);step(2);await w(2500);step(1);const c=[104,0,170];c[1]=D.landH(104,170)+3.4;return[c,[119,D.landH(119,146)+1.2,146],1]",
 "mine": W % 12 + "D.landJump(-256,30,'x');step(1);await w(3500);step(2);const f=(x,z,y)=>D.vxFloorT(x,z,y);const y=f(-268,30,3);for(const[x,z]of[[-270,26],[-272,33],[-280,22]])add0(x,z);function add0(x,z){D.addPiece('torch',x,z,f(x,z,3),0,true)}step(1.5);D.st().px=-265;D.st().pz=30;return[[-261.5,f(-262,30,4)+1.7,30],[-275,f(-272,29,3)+.9,28],1]",
}
async def go(keys):
    import json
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
                await g.route("**/*", r); await g.goto(f"http://localhost:{port}/school.html"); await g.evaluate(GO); await g.wait_for_timeout(2500)
                try: cam = await g.evaluate("async()=>{" + S[k] + "}")
                except Exception as e: print(k, str(e)[:400]); await b.close(); continue
                await g.evaluate(SETUP); await g.set_viewport_size(dict(width=720, height=1280)); await g.wait_for_timeout(300)
                await g.evaluate("([c,l,me])=>{if(me)shot(c,l,{d:4.6,s:.8});else{shot(c,l,{d:4.6});D.pl().g.visible=false;D.st().px=c[0]-40;window.__camO=[c,l];step(.05);D.pl().g.visible=false}draw()}", cam); png = await g.screenshot(); Image.open(io.BytesIO(png)).convert("RGB").save(f"{ROOT}/film/src/{k}.jpg", quality=92); print(k, cam, flush=True); await b.close()
    finally: srv.kill()
asyncio.run(go(sys.argv[1:] or list(S)))
