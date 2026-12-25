"""Two players on one piece of land: a visitor gets the shape of it, and sees what is dug and built as it happens. PEER as in multi.py"""
import os
s=open(os.path.join(os.path.dirname(os.path.abspath(__file__)),"multi.py")).read().replace('"index.html"','"school.html"').replace('/Begin|Step into/','/Begin|Step into|Enter/')
i=s.index('        await A.evaluate("()=>{__dbg.mpOpen();__dbg.mpHost()}")');j=s.index('        await b.close()')
body='''
        ST="()=>JSON.stringify([!!__dbg.VISIT,__dbg.LAND.ed.size,__dbg.VX.ed.size,__dbg.placed.length,+__dbg.landH(80,80).toFixed(2),+__dbg.vxFloor(60,100,30).toFixed(2)])"
        for q in P: await q.wait_for_function("()=>window.LANDT&&LANDT()")
        await A.evaluate("()=>{const D=__dbg;D.home().free=1;D.landPad(80,80,5,9);D.vxBall(60,D.landH(60,100),100,2.5);const y=D.landH(80,80);for(let k=0;k<4;k++)D.addPiece('block',78.5+k,80.5,y,0,true,'marble');D.landSave()}")
        print("A",await A.evaluate(ST));await A.evaluate("()=>{__dbg.mpOpen();__dbg.mpHost()}");await A.wait_for_function("()=>__dbg.MP.on");code=await A.evaluate("()=>__dbg.MP.code")
        await B.evaluate("c=>__dbg.mpJoin(c)",code);await asyncio.sleep(14);print('B now',B.url,await B.evaluate("()=>JSON.stringify([(sessionStorage.getItem('tp-visit')||'').length,window.__dbg&&!!__dbg.VISIT,window.__dbg&&__dbg.mode()])"));await B.evaluate("()=>{const b=document.getElementById('begin'),c=document.getElementById('cont');(c&&!c.classList.contains('hidden')?c:b).click()}");await asyncio.sleep(3);print("B",await B.evaluate(START))
        for k in range(40):
            await asyncio.sleep(1)
            if await B.evaluate("()=>window.LANDT&&LANDT()&&__dbg.MP.on&&__dbg.placed.length>3"):break
        print("B",await B.evaluate(ST))
        await B.evaluate("()=>{__dbg.vxBall(60,__dbg.vxFloor(60,100,30)-1,100,2.5);__dbg.LBR.f=3;for(let i=0;i<10;i++)__dbg.landBrush('up',120,60,.05,3)}");await asyncio.sleep(4)
        for n,q in zip("AB",P):print(n,await q.evaluate("()=>JSON.stringify([+__dbg.vxFloor(60,100,30).toFixed(2),+__dbg.landH(120,60).toFixed(2),__dbg.home0().s!==undefined,(localStorage.getItem('tp-land')||'').length])"))
'''
exec(compile(s[:i]+body.lstrip("\\n")+s[j:],"land_together","exec"))
