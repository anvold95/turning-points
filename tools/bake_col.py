"""Measure what is solid in every era and write m/col_<era>.json.   python3 tools/bake_col.py [page.html ...] [--png DIR]"""
import asyncio, base64, functools, http.server, json, os, sys, threading
from playwright.async_api import async_playwright
R = os.path.dirname(os.path.dirname(os.path.abspath(__file__))); A = sys.argv[1:]; png = None
if "--png" in A: i = A.index("--png"); png = A[i + 1]; del A[i:i + 2]
A = A or [p + ".html" for p in "index liang rome cordoba konigsberg paris1791 paris1943 jerusalem today school".split()]
class H(http.server.SimpleHTTPRequestHandler):
    def log_message(self, *a): pass
srv = http.server.ThreadingHTTPServer(("127.0.0.1", 0), functools.partial(H, directory=R)); threading.Thread(target=srv.serve_forever, daemon=True).start()
JS = open(R + "/tools/bake_col.js").read().replace("WAIT", os.environ.get("WAIT", "9000"))
JS = JS[JS.index("async()"):]
async def main():
    async with async_playwright() as p:
        b = await p.chromium.launch(args=["--use-gl=angle", "--use-angle=swiftshader", "--enable-unsafe-swiftshader", "--ignore-gpu-blocklist"])
        for pg in A:
            c = await b.new_context(viewport=dict(width=200, height=200)); q = await c.new_page(); q.set_default_timeout(600000)
            await q.add_init_script("window.__nocol=1;window.__REG="+os.environ.get("REG","null")); q.on("console",lambda m: "state" in m.text and print("  ",m.text)); q.on("pageerror", lambda e: print("  ERR", str(e)[:200]))
            await q.goto(f"http://127.0.0.1:{srv.server_port}/{pg}" + ("?pro=1" if os.environ.get("PRO") else "")); j = json.loads(await q.evaluate(JS)); await c.close()
            json.dump(j["col"], open(f"{R}/m/col_{j['key']}{'_pro' if os.environ.get('PRO') else ''}.json", "w"), separators=(",", ":"))
            print(f"\n== {j['key']}: solid cells {j['solid']}, could be walked through before {j['ghost']} ({100*j['ghost']/max(1,j['solid']):.0f} %), reachable {j['area'][0]} -> {j['area'][1]}, file {len(j['col']['d'])//1024} kB")
            print("  no longer reachable:", j["lost"]); print("  crowd paths through solids:", j["paths"]); print("  from:", j["who"]); j["reg"] and print("  region:", j["reg"]); print("  soft:", j["skipped"], flush=True)
            if png:
                import numpy as np, cv2
                d = base64.b64decode(j["col"]["d"]); n, m = j["col"]["n"], j["col"]["m"]; g = np.zeros(n * m, np.uint8); o = v = i = 0
                while i < len(d):
                    k = sh = 0
                    while True:
                        t = d[i]; i += 1; k |= (t & 127) << sh; sh += 7
                        if t < 128: break
                    if v: g[o:o + k] = 255
                    o += k; v ^= 1
                cv2.imwrite(f"{png}/col_{j['key']}.png", 255 - g.reshape(m, n))
        await b.close()
asyncio.run(main())
