"""Load a page, run a script in it, save a screenshot.

usage: python3 test/probe.py <page> <script.js> [out.png] [--scale 2] [--wait ms] [--init setup.js]

Paths are relative to the repo; override with env:
  TP_ROOT   game directory served over http (default: repo root)
  TP_THREE  three@0.147.0 package dir (default: test/node_modules/three; `cd test && npm i --no-save three@0.147.0`)
  TP_CHROME chromium binary (default: Playwright's own, or /opt/pw-browsers/... if present)
  TP_OUT    directory for screenshots (default: test/shots)
"""
import asyncio, subprocess, time, sys, os, glob, socket
from playwright.async_api import async_playwright

HERE = os.path.dirname(os.path.abspath(__file__))
ROOT = os.environ.get('TP_ROOT', os.path.dirname(HERE))
THREE = os.environ.get('TP_THREE', os.path.join(HERE, 'node_modules', 'three')) + '/'
OUT = os.environ.get('TP_OUT', os.path.join(HERE, 'shots'))
CHROME = os.environ.get('TP_CHROME') or next(iter(sorted(glob.glob('/opt/pw-browsers/chromium-*/chrome-linux*/chrome'))), None)

args = [a for a in sys.argv[1:] if not a.startswith('--')]
opt = {sys.argv[i][2:]: sys.argv[i + 1] for i in range(1, len(sys.argv) - 1) if sys.argv[i].startswith('--')}
args = [a for a in args if a not in opt.values()]
page, script = args[0], args[1]
shot = args[2] if len(args) > 2 else None
scale = float(opt.get('scale', 1))
wait = int(opt.get('wait', 4000))

def free_port():
    s = socket.socket(); s.bind(('', 0)); p = s.getsockname()[1]; s.close(); return p

PORT = free_port()
srv = subprocess.Popen(['python3', '-m', 'http.server', str(PORT), '-d', ROOT], stdout=subprocess.DEVNULL, stderr=subprocess.DEVNULL)
time.sleep(1)
JS = open(script).read()

async def main():
    async with async_playwright() as p:
        kw = dict(args=['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist', '--autoplay-policy=no-user-gesture-required'])
        if CHROME: kw['executable_path'] = CHROME
        b = await p.chromium.launch(**kw)
        pg_timeout = 600000
        pg = await b.new_page(viewport={'width': 390, 'height': 780}, device_scale_factor=scale)
        logs = []
        pg.set_default_timeout(pg_timeout)
        pg.on('pageerror', lambda e: logs.append('PAGEERR ' + str(e)))
        pg.on('console', lambda m: logs.append(m.type + ': ' + m.text) if m.type in ('error', 'warning', 'log') else None)

        async def route(r):
            u = r.request.url
            if 'cdn.jsdelivr.net/npm/three@0.147.0/' in u:
                await r.fulfill(path=THREE + u.split('three@0.147.0/')[1], content_type='application/javascript')
            elif 'localhost' not in u and '127.0.0.1' not in u:
                await r.abort()  # fonts etc.: no network in tests
            else:
                await r.continue_()
        await pg.route('**/*', route)
        if opt.get('init'):
            await pg.add_init_script(open(opt['init']).read())
        await pg.goto(f'http://localhost:{PORT}/' + page)
        await pg.wait_for_timeout(5000)
        if opt.get('noclick'): await pg.wait_for_timeout(int(opt.get('noclick')))
        elif await pg.is_visible('#begin'):
            await pg.click('#begin', no_wait_after=True, timeout=180000); await pg.wait_for_timeout(1500)
        if not opt.get('noclick') and await pg.is_visible('#cGo'):
            await pg.click('#cGo', no_wait_after=True, timeout=180000)
        await pg.wait_for_timeout(wait)
        r = await pg.evaluate(JS)
        print(r)
        if shot:
            path = shot if os.path.isabs(shot) else os.path.join(OUT, shot)
            os.makedirs(os.path.dirname(path), exist_ok=True)
            await pg.screenshot(path=path)
            for i in range(int(opt.get('shots', 1)) - 1):
                await pg.wait_for_timeout(int(opt.get('gap', 400)))
                await pg.screenshot(path=path.replace('.png', f'_{i+1}.png'))
        print('\n'.join(l for l in logs if 'GL Driver' not in l and 'GPU stall' not in l and 'ERR_FAILED' not in l)[:3000])
        await b.close()

try:
    asyncio.run(main())
finally:
    srv.terminate()
