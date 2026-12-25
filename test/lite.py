# an Xbox gets the light version by itself, and so does any device where the page went down while starting
import asyncio,sys,http.server,threading,functools,os
from playwright.async_api import async_playwright
os.chdir(os.path.dirname(os.path.dirname(os.path.abspath(__file__))))
class H(http.server.SimpleHTTPRequestHandler):
    def log_message(s,*a):pass
S=http.server.ThreadingHTTPServer(("127.0.0.1",0),H);threading.Thread(target=S.serve_forever,daemon=True).start();U=f"http://127.0.0.1:{S.server_port}/school.html"
async def go():
    async with async_playwright() as p:
        b=await p.chromium.launch(args=["--use-gl=angle","--use-angle=swiftshader","--enable-unsafe-swiftshader"])
        async def L(ua=None,boot=False):
            c=await b.new_context(**({"user_agent":ua} if ua else {}))
            if boot:await c.add_init_script("if(!sessionStorage.x){sessionStorage.x=1;localStorage.setItem('tp-boot','1')}")
            g=await c.new_page();await g.goto(U);await g.wait_for_function("window.__dbg",timeout=60000);r=await g.evaluate("__dbg.LITE");await c.close();return r
        print("plain",await L(),"| xbox",await L("Mozilla/5.0 (Windows NT 10.0; Win64; x64; Xbox; Xbox Series X) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/130 Safari/537.36 Edge/44.18363.8131"),"| after a crash",await L(None,True));await b.close()
asyncio.run(go())
