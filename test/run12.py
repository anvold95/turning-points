import asyncio,subprocess,time
from playwright.async_api import async_playwright
ROOT='/home/claude/test/node_modules/three/'
srv=subprocess.Popen(['python3','-m','http.server','8775','-d','/home/claude/game3'],stdout=subprocess.DEVNULL,stderr=subprocess.DEVNULL);time.sleep(1)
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
    await pg.goto('http://localhost:8775/index.html')
    for _ in range(240):
      if await pg.is_enabled('#begin'):break
      await pg.wait_for_timeout(500)
    await pg.click('#begin');await pg.wait_for_timeout(500);await pg.click('#cGo');await pg.wait_for_timeout(800)
    PICK={'d4':1,'w20':1,'g20':1}
    async def talk(npc):
      await pg.evaluate(f'__dbg.startTalk(__dbg.NPC["{npc}"])');await pg.wait_for_timeout(200)
      for i in range(150):
        if await pg.is_visible('#cardV'): await pg.click('#keep');continue
        if await pg.is_visible('#endV'): await pg.click('#roam');await pg.wait_for_timeout(200);return 'end'
        if await pg.evaluate('__dbg.mode()')!='talk':return 'done'
        btn=await pg.query_selector_all('#choices button')
        if btn: await btn[PICK.get(await pg.evaluate('__dbg.cur()'),0)].click()
        else: await pg.keyboard.press('Space');await pg.wait_for_timeout(40);await pg.keyboard.press('Space')
        await pg.wait_for_timeout(90)
    await pg.evaluate('__dbg.tp(-12.4,-9.3,0.4)');print('soc',await talk('socrates'))
    await pg.wait_for_timeout(15000);await pg.evaluate('(()=>{const e=__dbg.NPC.euthyphro;e.walk=null;e.g.position.set(-8.4,0,-10.8)})()');await pg.evaluate('__dbg.tp(-6.6,-9.6,1.4)');await pg.wait_for_timeout(500)
    print('euth state',await pg.evaluate('JSON.stringify({w:__dbg.NPC.euthyphro.walk,p:__dbg.NPC.euthyphro.g.position,v:__dbg.NPC.euthyphro.g.visible,stage:__dbg.st().stage,mode:__dbg.mode()})'));print('euth',await talk('euthyphro'))
    for n in ['woman','guard']:
      x=await pg.evaluate(f'[__dbg.NPC["{n}"].g.position.x,__dbg.NPC["{n}"].g.position.z]');await pg.evaluate(f'__dbg.tp({x[0]},{x[1]+2},0)')
      print(n,await talk(n),await talk(n))
    await pg.evaluate('__dbg.tp(-12.4,-9.3,0.4)');print('soc2',await talk('socrates'))
    print('followers',await pg.evaluate('__dbg.st().followers'),'goal:',await pg.inner_text('#goalT'))
    await pg.wait_for_timeout(1500);print('travel overlay',await pg.is_visible('#travelV'))
    if await pg.is_visible('#travelV'): await pg.click('#travelOk')
    await pg.evaluate('__dbg.tp(-3,31,0)');await pg.wait_for_timeout(25000);await pg.screenshot(path='/home/claude/test/s_school.png')
    print('\n'.join(logs))
    await b.close()
asyncio.run(main());srv.terminate()
