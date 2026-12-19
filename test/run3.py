import asyncio,subprocess,time
from playwright.async_api import async_playwright
ROOT='/home/claude/test/node_modules/three/'
srv=subprocess.Popen(['python3','-m','http.server','8765','-d','/home/claude/agora'],stdout=subprocess.DEVNULL,stderr=subprocess.DEVNULL);time.sleep(1)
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
    await pg.goto('http://localhost:8765/index.html');await pg.wait_for_timeout(5000)
    await pg.click('#begin');await pg.wait_for_timeout(1000)
    async def shot(n,wait=2500):
      await pg.wait_for_timeout(wait);await pg.screenshot(path=f'/home/claude/test/{n}.png')
    # view toward royal stoa from mid square
    await pg.evaluate('__dbg.tp(-6,-2,0.75)');await shot('u1')
    # near guard
    await pg.evaluate('__dbg.tp(8.2,10,0)');await shot('u2',2000)
    vis=await pg.is_visible('#act');print('act visible near guard',vis, await pg.inner_text('#act'))
    # acropolis view
    await pg.evaluate('__dbg.tp(10,14,-2.4)');await shot('u3')
    # talk to socrates
    await pg.evaluate('__dbg.tp(-12.4,-8.8,0.3)');await pg.wait_for_timeout(800)
    print('near socrates act', await pg.is_visible('#act'), await pg.inner_text('#act'))
    await pg.click('#act');await shot('u4',2500)
    # auto play through socrates convo
    for i in range(60):
      if await pg.is_visible('#cardV'): await pg.click('#keep');continue
      if await pg.evaluate('__dbg.mode()')!='talk':break
      btn=await pg.query_selector_all('#choices button')
      if btn: await btn[0].click()
      else: await pg.keyboard.press('Space');await pg.wait_for_timeout(50);await pg.keyboard.press('Space')
      await pg.wait_for_timeout(120)
    print('after socrates stage',await pg.evaluate('__dbg.st().stage'),await pg.evaluate('__dbg.mode()'))
    await shot('u5',6000)
    await pg.evaluate('__dbg.tp(-6.8,-9.5,1.45)');await pg.wait_for_timeout(5000)
    print('near euth act', await pg.is_visible('#act'))
    await pg.click('#act');await shot('u6',2500)
    for i in range(120):
      if await pg.is_visible('#cardV'): await pg.click('#keep');continue
      if await pg.is_visible('#endV'):break
      btn=await pg.query_selector_all('#choices button')
      if btn:
        c=await pg.evaluate('__dbg.cur()')
        idx={'d4':1}.get(c,0)
        await btn[idx].click()
      else: await pg.keyboard.press('Space');await pg.wait_for_timeout(50);await pg.keyboard.press('Space')
      await pg.wait_for_timeout(120)
    print('end visible',await pg.is_visible('#endV'),'cards',await pg.evaluate('__dbg.st().cards'))
    print('\n'.join(logs[:10]))
    await b.close()
asyncio.run(main());srv.terminate()
