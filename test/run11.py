import asyncio,subprocess,time
from playwright.async_api import async_playwright
ROOT='/home/claude/test/node_modules/three/'
srv=subprocess.Popen(['python3','-m','http.server','8772','-d','/home/claude/game3'],stdout=subprocess.DEVNULL,stderr=subprocess.DEVNULL);time.sleep(1)
UA_IOS='Mozilla/5.0 (iPhone; CPU iPhone OS 18_0 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Mobile/15E148'
async def main():
  async with async_playwright() as p:
    b=await p.chromium.launch(executable_path='/usr/bin/google-chrome',args=['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist'])
    for ua in [None,UA_IOS]:
      ctx=await b.new_context(viewport={'width':390,'height':780},is_mobile=True,has_touch=True,user_agent=ua) if ua else await b.new_context(viewport={'width':390,'height':780},is_mobile=True,has_touch=True)
      pg=await ctx.new_page();logs=[]
      pg.on('console',lambda m:logs.append(m.text) if 'Content Security' in m.text or m.type=='error' else None)
      async def route(r):
        u=r.request.url
        if 'cdn.jsdelivr.net/npm/three@0.147.0/' in u: await r.fulfill(path=ROOT+u.split('three@0.147.0/')[1],content_type='application/javascript')
        elif 'fonts.g' in u: await r.abort()
        else: await r.continue_()
      await pg.route('**/*',route)
      await pg.goto('http://localhost:8772/csp.html')
      print('data: fetch under this policy ->',await pg.evaluate('fetch("data:text/plain,hi").then(()=>"allowed").catch(e=>"BLOCKED")'))
      for _ in range(240):
        if await pg.is_enabled('#begin'):break
        await pg.wait_for_timeout(500)
      await pg.tap('#begin');await pg.wait_for_timeout(800);await pg.tap('#cGo');await pg.wait_for_timeout(1500)
      print('ios' if ua else 'android','label:',await pg.inner_text('#ver'),'| props',await pg.evaluate('Object.keys(__dbg).length>0'))
      cdp=await ctx.new_cdp_session(pg)
      box=await pg.evaluate('(()=>{const r=document.getElementById("stickBase").getBoundingClientRect();return [r.left+r.width/2,r.top+r.height/2]})()')
      async def touch(t,pts):await cdp.send('Input.dispatchTouchEvent',{'type':t,'touchPoints':[{'x':x,'y':y,'id':1} for x,y in pts]})
      p0=await pg.evaluate('__dbg.st().pz');await touch('touchStart',[box])
      for i in range(1,8): await touch('touchMove',[(box[0],box[1]-i*6)]);await pg.wait_for_timeout(30)
      await pg.wait_for_timeout(1200);await touch('touchEnd',[]);print('  moved',p0,'->',round(await pg.evaluate('__dbg.st().pz'),2))
      await pg.screenshot(path=f'/home/claude/test/csp_{"ios" if ua else "and"}.png')
      print('  errors:',logs[:3]);await ctx.close()
    await b.close()
asyncio.run(main());srv.terminate()
