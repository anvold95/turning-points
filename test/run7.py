import asyncio,subprocess,time
from playwright.async_api import async_playwright
ROOT='/home/claude/test/node_modules/three/'
srv=subprocess.Popen(['python3','-m','http.server','8768','-d','/home/claude/game3'],stdout=subprocess.DEVNULL,stderr=subprocess.DEVNULL);time.sleep(1)
async def main():
  async with async_playwright() as p:
    b=await p.chromium.launch(executable_path='/usr/bin/google-chrome',args=['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist'])
    pg=await b.new_page(viewport={'width':390,'height':780})
    logs=[];pg.on('pageerror',lambda e:logs.append('PAGEERR '+str(e)));pg.on('console',lambda m:logs.append(m.text) if m.type=='error' else None)
    async def route(r):
      u=r.request.url
      if 'cdn.jsdelivr.net/npm/three@0.147.0/' in u: await r.fulfill(path=ROOT+u.split('three@0.147.0/')[1],content_type='application/javascript')
      elif 'fonts.g' in u: await r.abort()
      else: await r.continue_()
    await pg.route('**/*',route)
    await pg.goto('http://localhost:8768/index.html')
    await pg.wait_for_function('!document.getElementById("begin").disabled',timeout=120000)
    await pg.click('#begin');await pg.wait_for_timeout(500);await pg.click('#cGo');await pg.wait_for_timeout(800)
    await pg.evaluate('__dbg.tp(-11,-6,0.5)');await pg.click('#buildBtn');await pg.click('#pal button[data-k="statue"]');await pg.click('#bPlace');await pg.wait_for_timeout(2500)
    await pg.screenshot(path='/home/claude/test/y1.png')
    print('npcs',await pg.evaluate('Object.keys(__dbg.NPC).length'),'placed',await pg.evaluate('__dbg.placed.length'));print('\n'.join(logs))
    await b.close()
asyncio.run(main());srv.terminate()
