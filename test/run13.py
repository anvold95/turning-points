import asyncio,subprocess,time
from playwright.async_api import async_playwright
ROOT='/home/claude/test/node_modules/three/'
srv=subprocess.Popen(['python3','-m','http.server','8774','-d','/home/claude/game3'],stdout=subprocess.DEVNULL,stderr=subprocess.DEVNULL);time.sleep(1)
async def main():
  async with async_playwright() as p:
    b=await p.chromium.launch(executable_path='/usr/bin/google-chrome',args=['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist'])
    ctx=await b.new_context(viewport={'width':390,'height':780},is_mobile=True,has_touch=True)
    pg=await ctx.new_page()
    logs=[];pg.on('pageerror',lambda e:logs.append('PAGEERR '+str(e)));pg.on('console',lambda m:logs.append(m.text) if m.type=='error' else None)
    async def route(r):
      u=r.request.url
      if 'cdn.jsdelivr.net/npm/three@0.147.0/' in u: await r.fulfill(path=ROOT+u.split('three@0.147.0/')[1],content_type='application/javascript')
      elif 'fonts.g' in u: await r.abort()
      else: await r.continue_()
    await pg.route('**/*',route)
    await pg.goto('http://localhost:8774/csp.html')
    for _ in range(120):
      if await pg.is_enabled('#begin'):break
      await pg.wait_for_timeout(500)
    await pg.wait_for_timeout(4000);await pg.screenshot(path='/home/claude/test/c0.png')
    await pg.tap('#begin');await pg.wait_for_timeout(2500);await pg.screenshot(path='/home/claude/test/c1.png')
    await pg.tap('#cRand');await pg.wait_for_timeout(1500);await pg.screenshot(path='/home/claude/test/c2.png')
    await pg.tap('#cGo');await pg.wait_for_timeout(2500);await pg.screenshot(path='/home/claude/test/c3.png')
    await pg.evaluate('__dbg.tp(-11.6,-8.0,0.45)');await pg.wait_for_timeout(2500);await pg.screenshot(path='/home/claude/test/c4.png')
    await pg.evaluate('__dbg.startTalk(__dbg.NPC.socrates)');await pg.wait_for_timeout(500)
    for i in range(4): await pg.keyboard.press('Space');await pg.wait_for_timeout(120)
    await pg.wait_for_timeout(2500);await pg.screenshot(path='/home/claude/test/c5.png')
    print('\n'.join(logs[:10]))
    await b.close()
asyncio.run(main());srv.terminate()
