"""An update while the old keeper of files is still in charge: the new engine must get the new movements. python3 test/update.py OLD_SW.js OLD_ANIM.json"""
import asyncio, sys, os, glob, threading, http.server, functools
from playwright.async_api import async_playwright
H = os.path.dirname(os.path.abspath(__file__)); ROOT = os.path.dirname(H); T3 = H + "/node_modules/three/"; st = {"old": True}; osw, oan = sys.argv[1:3]
class Q(http.server.SimpleHTTPRequestHandler):
    def log_message(s, *a): pass
    def do_GET(s):
        p = s.path.split("?")[0]
        f = {"/sw.js": osw, "/m/anim.json": oan}.get(p) if st["old"] else None
        if f:
            b = open(f, "rb").read(); s.send_response(200); s.send_header("Content-Type", "application/javascript" if f == osw else "application/json"); s.send_header("Content-Length", str(len(b))); s.end_headers(); s.wfile.write(b); return
        try: super().do_GET()
        except BrokenPipeError: pass
srv = http.server.ThreadingHTTPServer(("", 0), functools.partial(Q, directory=ROOT)); P = srv.server_port; threading.Thread(target=srv.serve_forever, daemon=True).start()
CH = next(iter(sorted(glob.glob("/opt/pw-browsers/chromium-*/chrome-linux*/chrome"))), None)
async def main():
    async with async_playwright() as p:
        b = await p.chromium.launch(args=["--use-gl=angle", "--use-angle=swiftshader", "--enable-unsafe-swiftshader", "--ignore-gpu-blocklist"], **(dict(executable_path=CH) if CH else {})); c = await b.new_context(viewport=dict(width=300, height=500)); await c.add_init_script("window.__sw=1")
        async def r(q):
            u = q.request.url
            if "cdn.jsdelivr.net/npm/three@0.147.0/" in u: await q.fulfill(path=T3 + u.split("three@0.147.0/")[1], content_type="application/javascript")
            elif "localhost" not in u: await q.abort()
            else: await q.continue_()
        await c.route("**/*", r); g = await c.new_page(); g.set_default_timeout(200000)
        look = "async()=>{for(let i=0;i<400&&!(window.__dbg&&__dbg.ANI&&__dbg.ANI.lib);i++)await new Promise(r=>setTimeout(r,250));return[!!navigator.serviceWorker.controller,window.__dbg&&__dbg.ANI.lib?!!__dbg.ANI.lib.clips.swim:null]}"
        await g.goto(f"http://localhost:{P}/school.html"); print("first visit", await g.evaluate(look)); await g.wait_for_timeout(3000)
        await g.goto(f"http://localhost:{P}/school.html"); print("again, old keeper", await g.evaluate(look))
        st["old"] = False; await g.goto(f"http://localhost:{P}/school.html"); print("after the update", await g.evaluate(look)); await b.close()
asyncio.run(main())
