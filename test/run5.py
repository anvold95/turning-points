import asyncio,subprocess,time
from playwright.async_api import async_playwright
ROOT='/home/claude/test/node_modules/three/'
srv=subprocess.Popen(['python3','-m','http.server','8767','-d','/home/claude/game3'],stdout=subprocess.DEVNULL,stderr=subprocess.DEVNULL);time.sleep(1)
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
    await pg.goto('http://localhost:8767/index.html')
    await pg.wait_for_function('!document.getElementById("begin").disabled',timeout=120000)
    await pg.wait_for_timeout(1500);await pg.screenshot(path='/home/claude/test/w0.png')
    await pg.click('#begin');await pg.wait_for_timeout(2500);await pg.screenshot(path='/home/claude/test/w1.png')
    await pg.click('#cList button[data-i="1"]');await pg.wait_for_timeout(2000);await pg.screenshot(path='/home/claude/test/w2.png')
    await pg.click('#cGo');await pg.wait_for_timeout(2500);await pg.screenshot(path='/home/claude/test/w3.png')
    await pg.keyboard.down('w');await pg.wait_for_timeout(1200);await pg.screenshot(path='/home/claude/test/w4.png');await pg.keyboard.up('w')
    await pg.evaluate('__dbg.tp(-12.4,-9.3,0.4)');await pg.wait_for_timeout(2500);await pg.screenshot(path='/home/claude/test/w5.png')
    await pg.click('#act');await pg.wait_for_timeout(1500)
    for i in range(6): await pg.keyboard.press('Space');await pg.wait_for_timeout(150)
    await pg.wait_for_timeout(2500);await pg.screenshot(path='/home/claude/test/w6.png')
    for i in range(80):
      if await pg.is_visible('#cardV'): await pg.click('#keep');continue
      if await pg.evaluate('__dbg.mode()')!='talk':break
      btn=await pg.query_selector_all('#choices button')
      if btn: await btn[0].click()
      else: await pg.keyboard.press('Space');await pg.wait_for_timeout(50);await pg.keyboard.press('Space')
      await pg.wait_for_timeout(120)
    await pg.evaluate('__dbg.tp(-4,-9.5,1.4)');await pg.wait_for_timeout(9000);await pg.screenshot(path='/home/claude/test/w7.png')
    # build
    await pg.evaluate('__dbg.tp(4,14,0)');await pg.wait_for_timeout(800)
    await pg.click('#buildBtn');await pg.wait_for_timeout(500)
    for k,dx in [('column',-2),('column',2),('wall',0),('statue',0),('brazier',0),('olive',0)]:
      await pg.click(f'#pal button[data-k="{k}"]')
      await pg.evaluate(f'__dbg.tp(4+{dx},14+{ {"wall":-3,"statue":3,"brazier":1.5,"olive":5}.get(k,0) },0)')
      await pg.wait_for_timeout(300);await pg.click('#bPlace');await pg.wait_for_timeout(300)
    await pg.click('#pal button[data-k="roof"]');await pg.evaluate('__dbg.tp(4,14-3+3.2,0)');await pg.wait_for_timeout(300);await pg.click('#bPlace')
    await pg.evaluate('__dbg.tp(5,20,0.3)');await pg.wait_for_timeout(2500);await pg.screenshot(path='/home/claude/test/w8.png')
    print('placed',await pg.evaluate('__dbg.placed.length'))
    print('\n'.join(logs[:15]))
    await b.close()
asyncio.run(main());srv.terminate()
