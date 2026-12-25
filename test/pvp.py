"""Two players on one piece of land who may fight: arms and clothes are seen, shots hit, whoever is out is carried home. PEER as in multi.py"""
import os
s=open(os.path.join(os.path.dirname(os.path.abspath(__file__)),"multi.py")).read().replace('"index.html"','"school.html"').replace('/Begin|Step into/','/Begin|Step into|Enter/')
i=s.index('        await A.evaluate("()=>{__dbg.mpOpen();__dbg.mpHost()}")');j=s.index('        await b.close()')
body='''
        for q in P: await q.wait_for_function("()=>window.LANDT&&LANDT()")
        await A.evaluate("()=>{const D=__dbg,H=D.home0();window.__hour=13;H.sv=false;H.pvp=true;H.wp={club:1,pistol:1,sword:1};H.mat=H.mat||{};D.matAdd('shot',30);D.bagAdd('kettle',1,1);D.bagAdd('cuirass',1,1);const W=D.wear();W.head='kettle';W.body='cuirass';D.bagShow();D.mpOpen();D.mpHost()}")
        await A.wait_for_function("()=>__dbg.MP.on");code=await A.evaluate("()=>__dbg.MP.code");await B.evaluate("()=>{window.__hour=13;__dbg.home0().wp={club:1,bow:1};__dbg.save&&__dbg.save()}")
        await B.evaluate("c=>__dbg.mpJoin(c)",code);await asyncio.sleep(14);await B.evaluate("()=>{const b=document.getElementById('begin'),c=document.getElementById('cont');(c&&!c.classList.contains('hidden')?c:b).click()}");await asyncio.sleep(3);print("B",await B.evaluate(START))
        for k in range(40):
            await asyncio.sleep(1)
            if await B.evaluate("()=>window.LANDT&&LANDT()&&__dbg.MP.on&&Object.keys(__dbg.MP.all).length>0"):break
        await B.evaluate("()=>{window.__hour=13}")
        for q in P: await q.evaluate("()=>{const v=document.getElementById('mpV');v&&v.classList.add('hidden')}")
        await A.evaluate("()=>{const s=__dbg.st();__dbg.landJump(70,70,'x')}");await B.evaluate("()=>{__dbg.landJump(70,78,'x')}");await asyncio.sleep(12)
        ST="()=>JSON.stringify([__dbg.svOn(),__dbg.SV.cfg,__dbg.GR.hp,__dbg.GR.mx,__dbg.wpCur(),Object.values(__dbg.MP.all).map(a=>[a.n,a.w,+a.x.toFixed(1),+a.z.toFixed(1),+a.g.position.y.toFixed(1),a.g.visible]),__dbg.svTargets(1).map(t=>t[3])])"
        for q in P: await q.evaluate("async()=>{const w=ms=>new Promise(r=>setTimeout(r,ms));for(let i=0;i<60&&__dbg.mode()!=='walk';i++){__dbg.advance();await w(150)}}")
        await asyncio.sleep(2)
        for n,q in zip("AB",P):print(n,await q.evaluate(ST))
        await A.evaluate("()=>{const D=__dbg;D.SV.w='pistol';D.amSet(1);window.sh=()=>{const s=D.st(),a=Object.values(D.MP.all)[0],y=(a.g.position.y+.8)-(D.LAND.gy+1.2);s.yaw=D.AM.y=Math.atan2(-(a.x-s.px),-(a.z-s.pz));D.AM.p=Math.atan2(y,Math.hypot(a.x-s.px,a.z-s.pz))};window.IV=setInterval(()=>{sh()},50)}");await asyncio.sleep(3);await shot(A,"/tmp/pvA.png");await shot(B,"/tmp/pvB.png")
        for k in range(7):
            await A.evaluate("()=>{sh();__dbg.SV.cd=0;window.LS=[__dbg.svAttack(),__dbg.amRay(90).d,__dbg.R.xr?1:0]}");await asyncio.sleep(2.2);print("B hearts",await B.evaluate("()=>[__dbg.GR.hp,__dbg.GR.st]"),await A.evaluate("()=>JSON.stringify([__dbg.AM.on,__dbg.AM.hot&&__dbg.AM.hot[3],__dbg.SV.P.length,__dbg.AM.mg,window.LS,__dbg.mode()])"))
        print("A sees",await A.evaluate("()=>document.getElementById('used').textContent"))
        await asyncio.sleep(5);print("B after",await B.evaluate("()=>[__dbg.GR.hp,__dbg.st().px,__dbg.st().pz]"))
'''
exec(compile(s[:i]+body.lstrip("\\n")+s[j:],"pvp","exec"))
