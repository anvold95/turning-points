"""The paint match with a friend: invitation, sides, places, shots, hits, barrel, a friend who leaves. PEER as in multi.py"""
import os
s=open(os.path.join(os.path.dirname(os.path.abspath(__file__)),"multi.py")).read().replace('"index.html"','"school.html"').replace('/Begin|Step into/','/Begin|Step into|Enter/').replace("asyncio.sleep(9);await q.screenshot","asyncio.sleep(6);await q.screenshot")
i=s.index('        await A.evaluate("()=>{__dbg.mpOpen();__dbg.mpHost()}")');j=s.index('        await b.close()')
SIDE=os.environ.get("SIDE","1")
body='''
        for q in P: await q.wait_for_function("()=>window.LANDT&&LANDT()")
        await A.evaluate("()=>{const D=__dbg;D.home0().sv=false;D.mpOpen();D.mpHost()}")
        await A.wait_for_function("()=>__dbg.MP.on");code=await A.evaluate("()=>__dbg.MP.code")
        await B.evaluate("c=>__dbg.mpJoin(c)",code);await asyncio.sleep(14);await B.evaluate("()=>{const b=document.getElementById('begin'),c=document.getElementById('cont');(c&&!c.classList.contains('hidden')?c:b).click()}");await asyncio.sleep(3);print("B",await B.evaluate(START))
        await B.wait_for_function("()=>window.LANDT&&LANDT()&&__dbg.MP.on&&Object.keys(__dbg.MP.all).length>0")
        for q in P: await q.evaluate("async()=>{const v=document.getElementById('mpV');v&&v.classList.add('hidden');const w=ms=>new Promise(r=>setTimeout(r,ms));for(let i=0;i<60&&__dbg.mode()!=='walk';i++){__dbg.advance();await w(150)}}")
        await A.evaluate("()=>__dbg.skLobbyOpen(0)");await B.wait_for_function("()=>{const v=document.getElementById('skW');return v&&!v.classList.contains('hidden')}",timeout=20000);await shot(B,"/tmp/mtB0.png")
        await B.evaluate("()=>document.querySelector('#skW [data-k=t%s]').click()");await asyncio.sleep(2);await shot(A,"/tmp/mtA0.png");print("lobby A",await A.evaluate("()=>document.getElementById('skW').innerText"))
        await A.evaluate("()=>document.querySelector('#skW [data-k=go]').click()")
        await B.wait_for_function("()=>__dbg.SK.on&&__dbg.SK.B.length===7&&__dbg.SK.B.every(b=>b.o)",timeout=120000)
        ST="()=>{const S=__dbg.SK,s=__dbg.st();return JSON.stringify([S.net,S.ph,+S.t.toFixed(1),'rd'+S.rd,'att'+S.att,S.sc,'car',S.car==='me'?'me':S.car&&S.car.sid,S.bd,'my'+S.my,[s.px.toFixed(1),s.pz.toFixed(1)],S.me,S.B.map(b=>[b.sid,b.tm,b.n,b.rem?'human':'pc',+b.x.toFixed(1),+b.z.toFixed(1),b.hp,b.w].join(' '))])}"
        for n,q in zip("AB",P):print(n,await q.evaluate(ST))
        await A.evaluate("()=>{window.FZ=setInterval(()=>{for(const b of __dbg.SK.B)if(!b.rem){b.ck=1e9;b.tg=null;b.wt=1e9}},30)}")
        await B.evaluate("()=>{document.querySelector('#skV [data-k=bow]').click();document.querySelector('#skV [data-k=vest]').click()}");await shot(B,"/tmp/mtB1.png")
        await A.evaluate("()=>{__dbg.SK.t=.1}");await asyncio.sleep(3)
        await A.evaluate("()=>{const D=__dbg,s=D.st(),K=D.SK;s.px=-280+1;s.pz=220+1;}");await asyncio.sleep(1)
        print("after buy");
        for n,q in zip("AB",P):print(n,await q.evaluate(ST))
        FR="()=>{const S=__dbg.SK;for(let r=8;r<14;r++)for(let c=6;c<22;c++)if('.....'===[0,1,2,3,4].map(i=>S&&window.__AT(r,c+i)).join(''))return[r,c]}"
        for q in P: await q.evaluate("()=>{window.__AT=__dbg.skAt}")
        rc=await A.evaluate(FR);print("open street",rc)
        X="(c)=>-280+(c-%%d/2)*2+1"
        await A.evaluate("([r,c])=>{const D=__dbg,s=D.st(),q=D.skXZ(r,c);s.px=q[0];s.pz=q[1]}",rc);await B.evaluate("([r,c])=>{const D=__dbg,s=D.st(),q=D.skXZ(r,c+4);s.px=q[0];s.pz=q[1]}",rc);await asyncio.sleep(2.5)
        AIM="()=>{const D=__dbg,H=D.SK.B.find(b=>b.rem||D.MP.guest&&b.sid===0),s=D.st();s.yaw=D.AM.y=Math.atan2(-(H.x-s.px),-(H.z-s.pz));D.AM.p=-.03}"
        for q in P: await q.evaluate(AIM)
        await asyncio.sleep(.5);await shot(A,"/tmp/mtA2.png");await shot(B,"/tmp/mtB2.png")
        for k in range(5):
            await A.evaluate(AIM);await asyncio.sleep(.25);r=await A.evaluate("()=>{__dbg.SV.cd=0;return[__dbg.svAttack(),__dbg.AM.hot&&__dbg.AM.hot[3]]}");await asyncio.sleep(2);print("A shot",r,"B hearts",await B.evaluate("()=>[__dbg.SK.me.hp,__dbg.SK.dead?1:0,__dbg.SK.ph]"),"A thinks",await A.evaluate("()=>{const b=__dbg.SK.B.find(b=>b.rem);return[b.hp,b.dn?1:0]}"))
        await shot(B,"/tmp/mtB3.png")
        for n,q in zip("AB",P):print(n,await q.evaluate(ST))
        # B fights back next round
        await A.evaluate("()=>{const S=__dbg.SK;if(S.ph!=='buy'){S.ph='live';S.t=.05}}");await asyncio.sleep(9);print("next round")
        for n,q in zip("AB",P):print(n,await q.evaluate(ST))
        await A.evaluate("()=>{if(__dbg.SK.ph==='buy')__dbg.SK.t=.1}");await asyncio.sleep(2)
        if "%s"=="1":
            await A.evaluate("([r,c])=>{const D=__dbg,s=D.st(),q=D.skXZ(r,c);s.px=q[0];s.pz=q[1]}",rc);await B.evaluate("([r,c])=>{const D=__dbg,s=D.st(),q=D.skXZ(r,c+4);s.px=q[0];s.pz=q[1]}",rc);await asyncio.sleep(2)
            for k in range(3):
                await B.evaluate(AIM);await asyncio.sleep(.25);await B.evaluate("()=>{__dbg.SV.cd=0;__dbg.svAttack()}");await asyncio.sleep(2);print("B shot; A hearts",await A.evaluate("()=>[__dbg.SK.me.hp,__dbg.SK.dead?1:0]"))
        # the barrel: B's side attacks, B plants
        await A.evaluate("()=>{const S=__dbg.SK;window.HR=S.B.find(b=>b.rem);S.att=HR.tm;S.ph='end';S.t=.05;S.rd=1;S.sc=[0,0]}");await asyncio.sleep(3);await A.evaluate("()=>{const S=__dbg.SK;S.car=S.B.find(b=>b.rem);S.t=.1}");await asyncio.sleep(2.5);print("barrel",await B.evaluate("()=>[__dbg.SK.car==='me',__dbg.SK.att,__dbg.SK.ph]"))
        await B.evaluate("()=>{const D=__dbg,s=D.st(),q=D.skSite('A');s.px=q[0];s.pz=q[1];D.LAND.gy=null}");await asyncio.sleep(1.5);await B.evaluate("()=>{window.HI=setInterval(()=>{__dbg.SK.hold=1},30)}");await asyncio.sleep(8);await B.evaluate("()=>{clearInterval(HI);__dbg.SK.hold=0}")
        for n,q in zip("AB",P):print("fuse",n,await q.evaluate(ST))
        await shot(B,"/tmp/mtB4.png");await A.evaluate("()=>{if(__dbg.SK.ph==='fuse')__dbg.SK.t=.2}");await asyncio.sleep(2)
        for n,q in zip("AB",P):print("boom",n,await q.evaluate(ST))
        await B.evaluate("()=>__dbg.skStop()");await asyncio.sleep(3)
        for n,q in zip("AB",P):print("B left",n,await q.evaluate(ST))
''' % (SIDE,SIDE)
body=body.replace("%%d","%d")
if os.environ.get("LATE"):  # the match is running when the friend says yes: in from the next round, on the host's side
    k=body.index("        await B.evaluate(\"()=>document.querySelector('#skW [data-k=t");e=body.index('        ST="()=>');f=body.index('        for n,q in zip("AB",P):print(n,await q.evaluate(ST))',e)
    body=body[:k]+"""        await A.evaluate("()=>document.querySelector('#skW [data-k=go]').click()");await A.wait_for_function("()=>__dbg.SK.ph==='buy'",timeout=120000);await A.evaluate("()=>{__dbg.SK.t=.1;window.FZ=setInterval(()=>{for(const b of __dbg.SK.B)if(!b.rem){b.ck=1e9;b.tg=null;b.wt=1e9}},30)}");await asyncio.sleep(2);print("B on",await B.evaluate("()=>[!!__dbg.SK.on,document.getElementById('skW').innerText]"))
        await B.evaluate("()=>document.querySelector('#skW [data-k=t0]').click()");await asyncio.sleep(2);print(await B.evaluate("()=>document.getElementById('skW').innerText"));await A.evaluate("()=>{__dbg.SK.t=.05}");await B.wait_for_function("()=>__dbg.SK.on&&__dbg.SK.B.length===7&&__dbg.SK.B.every(b=>b.o)",timeout=120000)
"""+body[e:f]+"""        for n,q in zip("AB",P):print(n,await q.evaluate(ST))
        await A.evaluate("()=>{__dbg.SK.t=.1}");await asyncio.sleep(2.5);await A.evaluate("()=>{const D=__dbg,q=D.skXZ(10,10),s=D.st();s.px=q[0];s.pz=q[1]}");await B.evaluate("()=>{const D=__dbg,q=D.skXZ(10,13),s=D.st();s.px=q[0];s.pz=q[1];}");await asyncio.sleep(2.5);await A.evaluate("()=>{const D=__dbg,H=D.SK.B.find(b=>b.rem),s=D.st();s.yaw=D.AM.y=Math.atan2(-(H.x-s.px),-(H.z-s.pz))}");await asyncio.sleep(1);await shot(A,"/tmp/mtL.png");await A.evaluate("()=>{__dbg.SV.cd=0;__dbg.svAttack()}");await asyncio.sleep(2);print("friend unharmed",await B.evaluate("()=>__dbg.SK.me.hp"))
        await A.evaluate("()=>{__dbg.SK.sc=[4,0];__dbg.SK.ph='live';__dbg.SK.B.forEach(b=>{if(b.tm===1){b.hp=0;b.dn=1}})}");await asyncio.sleep(9);await shot(B,"/tmp/mtO.png");print("end",await B.evaluate("()=>[__dbg.SK.ph,document.getElementById('skV').innerText]"));await A.evaluate("()=>__dbg.skStop()");await asyncio.sleep(3);print("host stopped; B on:",await B.evaluate("()=>[__dbg.SK.on,__dbg.mode(),document.body.className]"))
"""
exec(compile(s[:i]+body.lstrip("\\n")+s[j:],"match","exec"))
