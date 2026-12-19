(async()=>{const D=window.__dbg,p=D.pl();let out={acts:Object.keys(p.act),cur:p.cur,rig:p.rig};let arm=null;p.c.traverse(o=>{if(o.isBone&&/LeftArm$|Left_?Arm|LeftUpperArm|upperarm_l/i.test(o.name)&&!arm)arm=o});out.arm=arm&&arm.name;
const bones=[];p.c.traverse(o=>{if(o.isBone)bones.push(o.name)});out.bones=bones.slice(0,30).join(',');
const q1=arm?arm.quaternion.toArray().map(v=>v.toFixed(2)):null;await new Promise(r=>setTimeout(r,400));const q2=arm?arm.quaternion.toArray().map(v=>v.toFixed(2)):null;out.q1=q1;out.q2=q2;
const c=p.act.walk.getClip();out.walkDur=c.duration;out.tracks=c.tracks.slice(0,4).map(t=>t.name);return JSON.stringify(out)})()
