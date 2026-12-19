import asyncio, sys, os
from playwright.async_api import async_playwright
ROOT='/home/claude/test/node_modules/three/'
async def main():
    async with async_playwright() as p:
        b=await p.chromium.launch(executable_path='/usr/bin/google-chrome',args=['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist'])
        pg=await b.new_page(viewport={'width':390,'height':780},device_scale_factor=1)
        logs=[]
        pg.on('console',lambda m:logs.append(m.type+': '+m.text))
        pg.on('pageerror',lambda e:logs.append('PAGEERR '+str(e)))
        async def route(r):
            u=r.request.url
            if 'cdn.jsdelivr.net/npm/three@0.147.0/' in u:
                f=ROOT+u.split('three@0.147.0/')[1]
                await r.fulfill(path=f,content_type='application/javascript')
            elif 'fonts.g' in u: await r.abort()
            else: await r.continue_()
        await pg.route('**/*',route)
        await pg.goto('file:///home/claude/game/index.html')
        await pg.wait_for_timeout(4000)
        await pg.screenshot(path='/home/claude/test/s0.png')
        await pg.click('#begin'); 
        shots={'a1':'s1','a4':'s2','c4':'s3','d3':'s4','b7':'s5'}
        for i in range(200):
            node=await pg.evaluate('JSON.parse(localStorage.getItem("tp1")).node')
            if node in shots:
                await pg.wait_for_timeout(2500); await pg.keyboard.press('Space'); await pg.wait_for_timeout(300)
                await pg.screenshot(path=f'/home/claude/test/{shots.pop(node)}.png')
            if await pg.is_visible('#cardV') :
                if node=='b4': await pg.screenshot(path='/home/claude/test/card.png')
                await pg.click('#keep'); await pg.wait_for_timeout(200); continue
            if await pg.is_visible('#endV'): break
            btns=await pg.query_selector_all('#choices button')
            if btns:
                # pick wrong once at d2 to test patience, else first good-ish
                n=node
                idx={'d2':1 if 'tested' not in logs else 0,'d4':1}.get(n,0)
                if n=='d2' and 'tested' not in logs: logs.append('tested')
                await btns[idx].click(); await pg.wait_for_timeout(150); continue
            await pg.keyboard.press('Space'); await pg.wait_for_timeout(60); await pg.keyboard.press('Space'); await pg.wait_for_timeout(80)
        await pg.wait_for_timeout(600)
        await pg.screenshot(path='/home/claude/test/end.png')
        print('final node',node, 'fps-ish T', await pg.evaluate('window.__scene&&__scene.T()'))
        print('\n'.join(l for l in logs if 'tested'!=l)[:3000])
        await b.close()
asyncio.run(main())
