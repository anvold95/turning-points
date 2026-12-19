import asyncio,subprocess,time,sys
from playwright.async_api import async_playwright
ROOT='/home/claude/test/node_modules/three/'
srv=subprocess.Popen(['python3','-m','http.server','8776','-d','/home/claude/game3'],stdout=subprocess.DEVNULL,stderr=subprocess.DEVNULL);time.sleep(1)
async def main():
  async with async_playwright() as p:
    b=await p.chromium.launch(executable_path='/usr/bin/google-chrome',args=['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist'])
    pg=await b.new_page(viewport={'width':800,'height':800})
    async def route(r):
      u=r.request.url
      if 'cdn.jsdelivr.net/npm/three@0.147.0/' in u: await r.fulfill(path=ROOT+u.split('three@0.147.0/')[1],content_type='application/javascript')
      else: await r.continue_()
    await pg.route('**/*',route)
    await pg.goto('http://localhost:8776/view2.html#'+sys.argv[1]);await pg.wait_for_function('document.title==="READY"',timeout=120000)
    print(await pg.evaluate('window.INFO'));await pg.screenshot(path='/home/claude/test/'+sys.argv[2])
    await b.close()
asyncio.run(main());srv.terminate()
