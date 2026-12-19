import asyncio,subprocess,time
from playwright.async_api import async_playwright
ROOT='/home/claude/test/node_modules/three/'
srv=subprocess.Popen(['python3','-m','http.server','8771','-d','/home/claude/game3'],stdout=subprocess.DEVNULL,stderr=subprocess.DEVNULL);time.sleep(1)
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
    await pg.goto('http://localhost:8771/index.html')
    await pg.wait_for_function('!document.getElementById("begin").disabled',timeout=120000)
    await pg.click('#begin');await pg.wait_for_timeout(600);await pg.click('#cGo');await pg.wait_for_timeout(1500)
    print('elem',await pg.evaluate('(()=>{const e=document.elementFromPoint(250,560);return e.id||e.tagName})()'))
    print('dbg',await pg.evaluate('__dbg.dbgTap(250,560)'));print('direct',await pg.evaluate('JSON.stringify(__dbg.tapT(250,560))'))
    await pg.wait_for_timeout(100);print('after frame',await pg.evaluate('JSON.stringify(__dbg.walk())'))
    await b.close()
asyncio.run(main());srv.terminate()
