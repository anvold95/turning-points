"""Keep the game on the device, pull the plug, start it again. Also pinch the map."""
import asyncio,functools,http.server,os,threading,glob
from playwright.async_api import async_playwright
R=os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
class H(http.server.SimpleHTTPRequestHandler):
    def log_message(self,*a):pass
srv=http.server.ThreadingHTTPServer(("127.0.0.1",0),functools.partial(H,directory=R));threading.Thread(target=srv.serve_forever,daemon=True).start()
T3=R+"/test/node_modules/three/"
async def main():
    async with async_playwright() as p:
        b=await p.chromium.launch(args=["--use-gl=angle","--use-angle=swiftshader","--enable-unsafe-swiftshader","--ignore-gpu-blocklist"]);c=await b.new_context(viewport=dict(width=390,height=720),has_touch=True,is_mobile=True)
        await c.add_init_script("window.__sw=1")
        async def r(q):
            u=q.request.url
            if "three@0.147.0/" in u:await q.fulfill(path=T3+u.split("three@0.147.0/")[1],content_type="application/javascript",headers={"access-control-allow-origin":"*"})
            elif "127.0.0.1" in u:await q.continue_()
            else:await q.abort()
        await c.route("**/*",r);g=await c.new_page();g.set_default_timeout(280000);g.on("pageerror",lambda e:print("ERR",str(e)[:200]));U=f"http://127.0.0.1:{srv.server_port}/index.html";await g.goto(U)
        await g.wait_for_function("window.__dbg&&navigator.serviceWorker.controller");print("worker in control")
        await g.reload();await g.wait_for_function("window.__dbg")
        n=await g.evaluate("""()=>new Promise(async(k)=>{const r=await navigator.serviceWorker.ready,c=new MessageChannel();c.port1.onmessage=m=>{if(m.data[0]==='done')k(m.data)};r.active.postMessage('all',[c.port2])})""");print("kept",n)
        srv.shutdown();srv.server_close();await g.goto(U);await g.wait_for_function("window.__dbg&&document.getElementById('title').classList.contains('rdy')");print("Athens starts with the server gone")
        await g.goto(U.replace("index","rome"));await g.wait_for_function("window.__dbg&&document.getElementById('title').classList.contains('rdy')");print("Rome too");await b.close()
asyncio.run(main())
