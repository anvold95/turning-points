import asyncio,functools,http.server,threading
from playwright.async_api import async_playwright
class H(http.server.SimpleHTTPRequestHandler):
    def log_message(self,*a):pass
srv=http.server.ThreadingHTTPServer(("127.0.0.1",0),functools.partial(H,directory="."));threading.Thread(target=srv.serve_forever,daemon=True).start()
async def main():
    async with async_playwright() as p:
        b=await p.chromium.launch(args=["--use-gl=angle","--use-angle=swiftshader","--enable-unsafe-swiftshader","--ignore-gpu-blocklist"]);c=await b.new_context(viewport=dict(width=390,height=780),has_touch=True);q=await c.new_page();q.set_default_timeout(200000)
        q.on("pageerror",lambda e:print("ERR",str(e)[:300]));await q.goto(f"http://127.0.0.1:{srv.server_port}/index.html");await q.wait_for_function("()=>window.__dbg&&!document.getElementById('begin').disabled");await q.evaluate("()=>document.getElementById('begin').click()");await asyncio.sleep(12);await q.screenshot(path="/tmp/k0.png")
        await q.evaluate("()=>{for(const [i,v] of [[0,6],[1,4],[2,1],[3,2],[4,5]])document.querySelector(`#cLook [data-lk='${i}'][data-v='${v}']`).click()}");await asyncio.sleep(9);await q.screenshot(path="/tmp/k1.png")
        await q.evaluate("()=>{document.querySelector('#creator [data-i=\"1\"]').click();for(const [i,v] of [[0,2],[1,5],[2,2],[3,6],[4,1]])document.querySelector(`#cLook [data-lk='${i}'][data-v='${v}']`).click()}");await asyncio.sleep(12);await q.screenshot(path="/tmp/k2.png")
        await q.evaluate("()=>document.getElementById('cGo').click()");await asyncio.sleep(3)
        await q.evaluate("""async()=>{const w=ms=>new Promise(r=>setTimeout(r,ms));for(let i=0;i<60&&__dbg.mode()!=="walk";i++){const c=document.getElementById('cine');if(__dbg.mode()==='cine')c.click();else __dbg.advance();await w(150)}__dbg.tp(-6,-6,0);await w(2500);__dbg.lookOpen()}""");await asyncio.sleep(14);await q.screenshot(path="/tmp/k3.png");await b.close()
asyncio.run(main())
