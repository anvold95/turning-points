import asyncio,subprocess,time
from playwright.async_api import async_playwright
ROOT='/home/claude/test/node_modules/three/'
srv=subprocess.Popen(['python3','-m','http.server','8769','-d','/home/claude/game3'],stdout=subprocess.DEVNULL,stderr=subprocess.DEVNULL);time.sleep(1)
async def main():
  async with async_playwright() as p:
    b=await p.chromium.launch(executable_path='/usr/bin/google-chrome',args=['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist'])
    ctx=await b.new_context(viewport={'width':390,'height':780},is_mobile=True,has_touch=True,device_scale_factor=2)
    pg=await ctx.new_page()
    logs=[];pg.on('pageerror',lambda e:logs.append('PAGEERR '+str(e)));pg.on('console',lambda m:logs.append(m.text) if m.type=='error' else None)
    async def route(r):
      u=r.request.url
      if 'cdn.jsdelivr.net/npm/three@0.147.0/' in u: await r.fulfill(path=ROOT+u.split('three@0.147.0/')[1],content_type='application/javascript')
      elif 'fonts.g' in u: await r.abort()
      else: await r.continue_()
    await pg.route('**/*',route)
    await pg.goto('http://localhost:8769/index.html')
    await pg.wait_for_function('!document.getElementById("begin").disabled',timeout=120000)
    await pg.tap('#begin');await pg.wait_for_timeout(800);await pg.tap('#cGo');await pg.wait_for_timeout(1500)
    cdp=await ctx.new_cdp_session(pg)
    p0=await pg.evaluate('[__dbg.st().px,__dbg.st().pz]')
    async def touch(t,pts):await cdp.send('Input.dispatchTouchEvent',{'type':t,'touchPoints':[{'x':x,'y':y,'id':1} for x,y in pts]})
    await touch('touchStart',[(90,600)])
    for i in range(1,10): await touch('touchMove',[(90,600-i*6)]);await pg.wait_for_timeout(30)
    await pg.wait_for_timeout(1500)
    print('mode',await pg.evaluate('__dbg.mode()'),'stick',await pg.evaluate('document.getElementById("stick").className'))
    await touch('touchEnd',[])
    p1=await pg.evaluate('[__dbg.st().px,__dbg.st().pz]');print('moved',p0,p1)
    await pg.tap('#buildBtn');await pg.wait_for_timeout(500);print('mode after build tap',await pg.evaluate('__dbg.mode()'))
    await pg.tap('#bPlace');await pg.wait_for_timeout(500);print('placed',await pg.evaluate('__dbg.placed.length'))
    el=await pg.evaluate('(()=>{const e=document.elementFromPoint(90,600);return e.id+"/"+e.tagName+"/"+e.className})()');print('element at joystick spot:',el)
    el=await pg.evaluate('(()=>{const e=document.elementFromPoint(195,40);return e.id+"/"+e.tagName})()');print('element at top:',el)
    await pg.wait_for_timeout(1500);await pg.screenshot(path='/home/claude/test/z1.png');print('\n'.join(logs))
    await b.close()
asyncio.run(main());srv.terminate()
