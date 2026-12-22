import asyncio,glob,os
from playwright.async_api import async_playwright
H=os.path.dirname(os.path.abspath(__file__))
async def m():
    async with async_playwright() as p:
        b=await p.chromium.launch(executable_path=sorted(glob.glob("/opt/pw-browsers/chromium-*/chrome-linux*/chrome"))[0])
        for n in (512,192,180):
            g=await b.new_page(viewport={"width":n,"height":n});await g.set_content(f"<body style='margin:0'>{open(H+'/icon.svg').read().replace('<svg ',f'<svg width={n} height={n} ')}");await g.screenshot(path=f"{H}/icon-{n}.png")
        await b.close()
asyncio.run(m())
