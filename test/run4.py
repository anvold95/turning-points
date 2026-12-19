import asyncio,subprocess,time
from playwright.async_api import async_playwright
ROOT='/home/claude/test/node_modules/three/'
srv=subprocess.Popen(['python3','-m','http.server','8765','-d','/home/claude/agora'],stdout=subprocess.DEVNULL,stderr=subprocess.DEVNULL);time.sleep(1)
async def main():
  async with async_playwright() as p:
    b=await p.chromium.launch(executable_path='/usr/bin/google-chrome',args=['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist'])
    pg=await b.new_page(viewport={'width':390,'height':780})
    async def route(r):
      u=r.request.url
      if 'cdn.jsdelivr.net/npm/three@0.147.0/' in u: await r.fulfill(path=ROOT+u.split('three@0.147.0/')[1],content_type='application/javascript')
      elif 'fonts.g' in u: await r.abort()
      else: await r.continue_()
    await pg.route('**/*',route)
    await pg.goto('http://localhost:8765/index.html');await pg.wait_for_timeout(5000)
    await pg.click('#begin');await pg.wait_for_timeout(800)
    await pg.evaluate('__dbg.tp(10,14,-2.4)');await pg.wait_for_timeout(2500);await pg.screenshot(path='v1.png')
    await pg.evaluate('__dbg.tp(-11.8,-5,0.25)');await pg.wait_for_timeout(2500);await pg.screenshot(path='v2.png')
    await b.close()
asyncio.run(main());srv.terminate()
