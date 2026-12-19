import asyncio,subprocess,time
from playwright.async_api import async_playwright
ROOT='/home/claude/test/node_modules/three/'
srv=subprocess.Popen(['python3','-m','http.server','8767','-d','/home/claude/game3'],stdout=subprocess.DEVNULL,stderr=subprocess.DEVNULL);time.sleep(1)
async def main():
  async with async_playwright() as p:
    b=await p.chromium.launch(executable_path='/usr/bin/google-chrome',args=['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist'])
    pg=await b.new_page(viewport={'width':390,'height':780})
    logs=[];pg.on('pageerror',lambda e:logs.append('PAGEERR '+str(e)))
    async def route(r):
      u=r.request.url
      if 'cdn.jsdelivr.net/npm/three@0.147.0/' in u: await r.fulfill(path=ROOT+u.split('three@0.147.0/')[1],content_type='application/javascript')
      elif 'fonts.g' in u: await r.abort()
      else: await r.continue_()
    await pg.route('**/*',route)
    await pg.goto('http://localhost:8767/index.html')
    await pg.wait_for_function('!document.getElementById("begin").disabled',timeout=120000)
    await pg.click('#begin');await pg.wait_for_timeout(500);await pg.click('#cGo');await pg.wait_for_timeout(800)
    await pg.evaluate('__dbg.tp(-12.4,-9.3,0.4)');await pg.wait_for_timeout(1500)
    await pg.click('#act');await pg.wait_for_timeout(500)
    for i in range(4): await pg.keyboard.press('Space');await pg.wait_for_timeout(150)
    await pg.wait_for_timeout(3000);await pg.screenshot(path='/home/claude/test/x1.png')
    for i in range(80):
      if await pg.is_visible('#cardV'): await pg.click('#keep');continue
      if await pg.evaluate('__dbg.mode()')!='talk':break
      btn=await pg.query_selector_all('#choices button')
      if btn: await btn[0].click()
      else: await pg.keyboard.press('Space');await pg.wait_for_timeout(50);await pg.keyboard.press('Space')
      await pg.wait_for_timeout(120)
    await pg.wait_for_timeout(13000)
    await pg.evaluate('__dbg.tp(-6.6,-9.6,1.4)');await pg.wait_for_timeout(1500)
    await pg.click('#act');await pg.wait_for_timeout(500)
    for i in range(6): await pg.keyboard.press('Space');await pg.wait_for_timeout(150)
    await pg.wait_for_timeout(3000);await pg.screenshot(path='/home/claude/test/x2.png')
    print('\n'.join(logs))
    await b.close()
asyncio.run(main());srv.terminate()
