import asyncio,subprocess,time,sys
from playwright.async_api import async_playwright
ROOT='/home/claude/test/node_modules/three/'
srv=subprocess.Popen(['python3','-m','http.server','8780','-d','/home/claude/tp'],stdout=subprocess.DEVNULL,stderr=subprocess.DEVNULL);time.sleep(1)
async def main():
  async with async_playwright() as p:
    b=await p.chromium.launch(executable_path='/usr/bin/google-chrome',args=['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist'])
    pg=await b.new_page(viewport={'width':390,'height':780});logs=[]
    pg.on('pageerror',lambda e:logs.append('PAGEERR '+str(e)+' '+(e.stack or '')[:300]));pg.on('console',lambda m:logs.append(m.type+': '+m.text) if m.type in('error','warning') else None)
    async def route(r):
      u=r.request.url
      if 'cdn.jsdelivr.net/npm/three@0.147.0/' in u: await r.fulfill(path=ROOT+u.split('three@0.147.0/')[1],content_type='application/javascript')
      elif 'fonts.g' in u: await r.abort()
      else: await r.continue_()
    await pg.route('**/*',route)
    await pg.goto('http://localhost:8780/'+sys.argv[1]);await pg.wait_for_timeout(6000)
    print('begin enabled',await pg.is_enabled('#begin'))
    if len(sys.argv)>2 and await pg.is_enabled('#begin'):
      await pg.click('#begin');await pg.wait_for_timeout(2000)
      if await pg.is_visible('#cGo'): await pg.click('#cGo')
      await pg.wait_for_timeout(4000);await pg.screenshot(path='/home/claude/test/idle.png');await pg.keyboard.down('w');await pg.wait_for_timeout(700);await pg.screenshot(path='/home/claude/test/'+sys.argv[2]);await pg.keyboard.up('w')
    print('\n'.join(l for l in logs if 'GL Driver' not in l and 'GPU stall' not in l)[:2000]);await b.close()
asyncio.run(main());srv.terminate()
