import asyncio,subprocess,time,sys,base64,json
from playwright.async_api import async_playwright
ROOT='/home/claude/test/node_modules/three/'
srv=subprocess.Popen(['python3','-m','http.server','8782','-d','/home/claude/tp'],stdout=subprocess.DEVNULL,stderr=subprocess.DEVNULL);time.sleep(1)
async def main():
  async with async_playwright() as p:
    b=await p.chromium.launch(executable_path='/usr/bin/google-chrome',args=['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist'])
    for name in sys.argv[1:]:
      pg=await b.new_page()
      async def route(r):
        u=r.request.url
        if 'cdn.jsdelivr.net/npm/three@0.147.0/' in u: await r.fulfill(path=ROOT+u.split('three@0.147.0/')[1],content_type='application/javascript')
        else: await r.continue_()
      await pg.route('**/*',route)
      t0=time.time();await pg.goto('http://localhost:8782/wrap.html#'+name);await pg.wait_for_function('document.title==="READY"',timeout=900000)
      R=await pg.evaluate('window.RESULT')
      if 'err' in R: print(name,'ERR',R['err'][:500]);continue
      open(f'/home/claude/tp/m/w_{name}.bin','wb').write(base64.b64decode(R['pos']))
      open(f'/home/claude/tp/m/w_{name}.jpg','wb').write(base64.b64decode(R['tex'].split(',')[1]))
      meta=json.load(open('/home/claude/tp/m/w_meta.json')) if __import__('os').path.exists('/home/claude/tp/m/w_meta.json') else {};meta[name]=R['angle'];json.dump(meta,open('/home/claude/tp/m/w_meta.json','w'));print(name,'angle',round(R['angle'],2),'score',round(R['score'],4),'%.0fs'%(time.time()-t0),flush=True);await pg.close()
    await b.close()
asyncio.run(main());srv.terminate()
