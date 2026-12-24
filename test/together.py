"""Two phones: ask to travel, agree, arrive in the same room; swap a thing; visit a school. PEER as in multi.py"""
import re,os
s=open(os.path.join(os.path.dirname(os.path.abspath(__file__)),"multi.py")).read()
i=s.index('        await A.evaluate("()=>{__dbg.tp(-6,-8,0)}")');j=s.index('        await b.close()')
body='''
        V="()=>{const v=document.getElementById('tvV');return v&&!v.classList.contains('hidden')?v.innerText.replace(/\\\\s+/g,' '):''}"
        await A.evaluate("()=>{__dbg.bagAdd('vase',1,1);__dbg.home0().s=5}");await B.evaluate("()=>{__dbg.bagAdd('camera',1,1)}")
        await B.evaluate("()=>{const a=Object.keys(__dbg.MP.all)[0];__dbg.tpAsk(a)}");await asyncio.sleep(2);print("A asked:",await A.evaluate(V));await A.evaluate("()=>document.querySelector('#tvV .y').click()");await asyncio.sleep(2)
        await A.evaluate("()=>document.querySelector('#tpV [data-k=vase]').click()");await A.evaluate("()=>document.querySelector('#tpV [data-a=\\\\\\"+\\\\\\"]').click()");await B.evaluate("()=>document.querySelector('#tpV [data-k=camera]').click()");await asyncio.sleep(2);await shot(A,"/tmp/tgA.png")
        await A.evaluate("()=>document.querySelector('#tpV [data-a=ok]').click()");await asyncio.sleep(1.5);await B.evaluate("()=>document.querySelector('#tpV [data-a=ok]').click()");await asyncio.sleep(2)
        for n,q in zip("AB",P):print(n,"bag",await q.evaluate("()=>JSON.stringify(__dbg.PROFILE.bag)+' stones '+__dbg.home0().s"))
        async def trip(who,oth,pg,yes):
            await who.evaluate("p=>__dbg.travelTo(p)",pg);await asyncio.sleep(2.5);print("asked:",await oth.evaluate(V));await shot(oth,"/tmp/tgQ.png")
            await oth.evaluate("()=>document.querySelector('#tvV .%s').click()"%("y" if yes else "n"));await asyncio.sleep(3)
            if not yes:print("asker sees:",await who.evaluate(V));await who.evaluate("()=>document.querySelector('#tvV .big').click()");await asyncio.sleep(1);return
            await asyncio.sleep(9);print("urls",[q.url.split('/')[-1] for q in P])
            for q in P: print(await q.evaluate(START))
            for i in range(60):
                await asyncio.sleep(1)
                if await A.evaluate("()=>Object.keys(__dbg.MP.all).length") and await B.evaluate("()=>Object.keys(__dbg.MP.all).length"):print("together after",i,"s, code",await A.evaluate("()=>__dbg.MP.code"),await B.evaluate("()=>__dbg.MP.code"));break
            else:print("NOT together")
        await trip(B,A,"rome.html",False);await trip(B,A,"rome.html",True)
        await A.evaluate("()=>{__dbg.home0().lv={h:3,l:2,t:2};localStorage.setItem('tp-athens',JSON.stringify({followers:['plato']}))}")
        await trip(A,B,"school.html",True)
        for n,q in zip("AB",P):print(n,"school",await q.evaluate("()=>JSON.stringify([__dbg.home().lv,__dbg.ERA.npcs.map(n=>n.id),!!__dbg.VISIT,__dbg.home0().lv])"))
        await shot(B,"/tmp/tgV.png")
'''
exec(compile(s[:i]+body.lstrip("\n")+s[j:],"together","exec"))
