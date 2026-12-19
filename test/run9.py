import asyncio,subprocess,time
from playwright.async_api import async_playwright
ROOT='/home/claude/test/node_modules/three/'
srv=subprocess.Popen(['python3','-m','http.server','8770','-d','/home/claude/game3'],stdout=subprocess.DEVNULL,stderr=subprocess.DEVNULL);time.sleep(1)
async def main():
  async with async_playwright() as p:
    b=await p.chromium.launch(executable_path='/usr/bin/google-chrome',args=['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist'])
    for mobile in [True,False]:
      ctx=await b.new_context(viewport={'width':390,'height':780},is_mobile=mobile,has_touch=mobile)
      pg=await ctx.new_page()
      logs=[];pg.on('pageerror',lambda e:logs.append('PAGEERR '+str(e)))
      async def route(r):
        u=r.request.url
        if 'cdn.jsdelivr.net/npm/three@0.147.0/' in u: await r.fulfill(path=ROOT+u.split('three@0.147.0/')[1],content_type='application/javascript')
        elif 'fonts.g' in u: await r.abort()
        else: await r.continue_()
      await pg.route('**/*',route)
      await pg.goto('http://localhost:8770/index.html')
      await pg.wait_for_function('!document.getElementById("begin").disabled',timeout=120000)
      await pg.click('#begin');await pg.wait_for_timeout(600);await pg.click('#cGo');await pg.wait_for_timeout(1200)
      pos=lambda: pg.evaluate('[+__dbg.st().px.toFixed(2),+__dbg.st().pz.toFixed(2)]')
      box=await pg.evaluate('(()=>{const r=document.getElementById("stickBase").getBoundingClientRect();return [r.left+r.width/2,r.top+r.height/2]})()')
      p0=await pos()
      if mobile:
        cdp=await ctx.new_cdp_session(pg)
        async def touch(t,pts):await cdp.send('Input.dispatchTouchEvent',{'type':t,'touchPoints':[{'x':x,'y':y,'id':1} for x,y in pts]})
        await touch('touchStart',[box])
        for i in range(1,8): await touch('touchMove',[(box[0],box[1]-i*6)]);await pg.wait_for_timeout(30)
        await pg.wait_for_timeout(1500);await touch('touchEnd',[])
      else:
        await pg.mouse.move(*box);await pg.mouse.down();await pg.mouse.move(box[0],box[1]-40,steps=5);await pg.wait_for_timeout(1500);await pg.mouse.up()
      p1=await pos();print('mobile' if mobile else 'mouse','stick walk',p0,'->',p1)
      # tap ground ahead (center lower-ish)
      if mobile: await pg.touchscreen.tap(250,430)
      else: await pg.mouse.click(250,430)
      await pg.wait_for_timeout(2500);p2=await pos();print('  tap walk',p1,'->',p2)
      # drag right side to look
      y0=await pg.evaluate('__dbg.st().yaw')
      if mobile:
        await touch('touchStart',[(300,300)])
        for i in range(1,8): await touch('touchMove',[(300-i*10,300)]);await pg.wait_for_timeout(20)
        await touch('touchEnd',[])
      else:
        await pg.mouse.move(300,300);await pg.mouse.down();await pg.mouse.move(230,300,steps=5);await pg.mouse.up()
      print('  look yaw',round(y0,2),'->',round(await pg.evaluate('__dbg.st().yaw'),2))
      if mobile: await pg.screenshot(path='/home/claude/test/z2.png')
      print('\n'.join(logs));await ctx.close()
    await b.close()
asyncio.run(main());srv.terminate()
