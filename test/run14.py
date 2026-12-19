import asyncio,subprocess,time
from playwright.async_api import async_playwright
ROOT='/home/claude/test/node_modules/three/'
srv=subprocess.Popen(['python3','-m','http.server','8777','-d','/home/claude/game3'],stdout=subprocess.DEVNULL,stderr=subprocess.DEVNULL);time.sleep(1)
async def main():
  async with async_playwright() as p:
    b=await p.chromium.launch(executable_path='/usr/bin/google-chrome',args=['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist'])
    ctx=await b.new_context(viewport={'width':390,'height':780},is_mobile=True,has_touch=True)
    pg=await ctx.new_page();logs=[];pg.on('pageerror',lambda e:logs.append('PAGEERR '+str(e)));pg.on('console',lambda m:logs.append(m.text) if m.type in('error','warning') and 'GL' not in m.text else None)
    async def route(r):
      u=r.request.url
      if 'cdn.jsdelivr.net/npm/three@0.147.0/' in u: await r.fulfill(path=ROOT+u.split('three@0.147.0/')[1],content_type='application/javascript')
      elif 'fonts.g' in u: await r.abort()
      else: await r.continue_()
    await pg.route('**/*',route)
    await pg.goto('http://localhost:8777/csp.html')
    for _ in range(120):
      if await pg.is_enabled('#begin'):break
      await pg.wait_for_timeout(500)
    await pg.wait_for_timeout(5000);await pg.tap('#begin');await pg.wait_for_timeout(800);await pg.tap('#cGo');await pg.wait_for_timeout(1000)
    for i,(n,y) in enumerate([('guard',0),('woman',0)]):
      x=await pg.evaluate(f'[__dbg.NPC["{n}"].g.position.x,__dbg.NPC["{n}"].g.position.z]')
      await pg.evaluate(f'__dbg.tp({x[0]},{x[1]+3.2},0)');await pg.wait_for_timeout(2500);await pg.screenshot(path=f'/home/claude/test/g{i}.png')
    await pg.evaluate('__dbg.st().stage=1;(()=>{const e=__dbg.NPC.euthyphro;e.g.visible=true;e.g.position.set(-8.4,0,-10.8)})()');await pg.evaluate('__dbg.tp(-7,-7.6,0.5)');await pg.wait_for_timeout(2500);await pg.screenshot(path='/home/claude/test/g2.png')
    print('\n'.join(logs[:8]));await b.close()
asyncio.run(main());srv.terminate()
