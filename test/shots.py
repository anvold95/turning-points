"""One page, many moments: python3 test/shots.py PAGE.html steps.json OUTDIR [--init setup.js]
steps: [[name, "js run before (may be async; D = __dbg, step(sec) moves the game without drawing)", wait_ms], ...]  -> OUTDIR/<name>.jpg + a sheet"""
import asyncio, sys, os, json, glob, subprocess, socket, time
from playwright.async_api import async_playwright
H = os.path.dirname(os.path.abspath(__file__)); ROOT = os.path.dirname(H); page, steps, out = sys.argv[1:4]; init = sys.argv[sys.argv.index("--init") + 1] if "--init" in sys.argv else None
os.makedirs(out, exist_ok=True); s = socket.socket(); s.bind(("", 0)); P = s.getsockname()[1]; s.close(); srv = subprocess.Popen(["python3", "-m", "http.server", str(P), "-d", ROOT], stdout=-3, stderr=-3); time.sleep(.8); T3 = H + "/node_modules/three/"
CH = next(iter(sorted(glob.glob("/opt/pw-browsers/chromium-*/chrome-linux*/chrome"))), None)
GO = """async()=>{const w=ms=>new Promise(r=>setTimeout(r,ms));for(let i=0;i<300&&!(window.__dbg&&__dbg.pl()&&__dbg.pl().rig&&(__dbg.ERA.key==='school'||__dbg.CITS.length));i++){for(const q of ['begin','cGo']){const e=document.getElementById(q);if(e&&e.offsetParent&&!e.disabled)e.click()}await w(250)}for(let i=0;i<90&&__dbg.mode()!=='walk';i++){const c=document.getElementById('cine');if(__dbg.mode()==='cine')c.click();else __dbg.advance();await w(80)}
window.D=__dbg;window.RR=D.R.render;window.step=(s,h)=>{D.R.render=()=>{};for(let i=0;i<s*(h||30);i++)D.step(1/(h||30));D.R.render=RR}}"""
VP = dict(width=int(os.environ.get("W", 390)), height=int(os.environ.get("H", 780))); VP0 = VP if os.environ.get("MOB") or VP["width"] < 400 else dict(width=256, height=int(256 * VP["height"] / VP["width"]))  # the town loads in a small window, the pictures are taken in a large one
async def main():
    async with async_playwright() as p:
        kw = dict(executable_path=CH) if CH else {}; b = await p.chromium.launch(args=["--use-gl=angle", "--use-angle=swiftshader", "--enable-unsafe-swiftshader", "--ignore-gpu-blocklist"], **kw)
        g = await b.new_page(viewport=VP0, **(dict(has_touch=True, is_mobile=True, device_scale_factor=3) if os.environ.get("MOB") else {})); g.set_default_timeout(300000); g.on("pageerror", lambda e: print("PAGEERR", str(e)[:300])); g.on("console", lambda m: m.type == "error" and "ERR_" not in m.text and print("ERR", m.text[:9000]))
        async def r(q):
            u = q.request.url
            if "cdn.jsdelivr.net/npm/three@0.147.0/" in u: await q.fulfill(path=T3 + u.split("three@0.147.0/")[1], content_type="application/javascript")
            elif "localhost" not in u: await q.abort()
            else: await q.continue_()
        await g.route("**/*", r); init and await g.add_init_script(open(init).read()); await g.goto(f"http://localhost:{P}/{page}"); await g.evaluate(GO); N = []
        for n, js, w in json.load(open(steps)):
            v = await g.evaluate("async()=>{" + js + "}"); v is not None and print(n, v)
            if VP0 is not VP and n != "z": await g.set_viewport_size(VP)
            await g.wait_for_timeout(w); await g.screenshot(path=f"{out}/{n}.jpg", type="jpeg", quality=90, timeout=280000); N.append(n)
            if VP0 is not VP: await g.set_viewport_size(VP0)
        await b.close()
    from PIL import Image
    I = [Image.open(f"{out}/{n}.jpg") for n in N]; I = [i for i in I if i.width == I[-1].width]; c = min(len(I), 6 if I[0].height > I[0].width else 3); k = min(1, 1900 / (c * I[0].width)); w, h = int(I[0].width * k), int(I[0].height * k); S = Image.new("RGB", (c * w, -(-len(I) // c) * h)); [S.paste(i.resize((w, h)), (q % c * w, q // c * h)) for q, i in enumerate(I)]; S.save(out + "/sheet.jpg", quality=86)
try: asyncio.run(main())
finally: srv.kill()
