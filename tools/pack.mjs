// Figures and props as they are sent to the phone: fewer triangles where nobody sees them, short numbers, meshopt. Sources stay in blender/src.
// usage: NODE_PATH=... node tools/pack.mjs   (needs @gltf-transform/core functions extensions, meshoptimizer)
import {createRequire} from "module";const rq=createRequire(process.env.GT||"/tmp/gt/");
const {NodeIO}=await import(rq.resolve("@gltf-transform/core"));const F=await import(rq.resolve("@gltf-transform/functions"));const X=await import(rq.resolve("@gltf-transform/extensions"));const M=await import(rq.resolve("meshoptimizer"));
import fs from "fs";import path from "path";
await M.MeshoptEncoder.ready;await M.MeshoptSimplifier.ready;
const S="blender/src/",O="m/",io=new NodeIO().registerExtensions(X.ALL_EXTENSIONS).registerDependencies({"meshopt.encoder":M.MeshoptEncoder,"meshopt.decoder":M.MeshoptDecoder});
let a=0,b=0;const only=process.argv.slice(2);
for(const f of fs.readdirSync(S).filter(f=>f.endsWith(".json")&&(!only.length||only.includes(f.slice(0,-5))))){const n=f.slice(0,-5),j=JSON.parse(fs.readFileSync(S+f));const uris=(j.images||[]).map(i=>i.uri);
  // images stay outside: a 1x1 stand-in while we work
  const px="data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mNk+M9QDwADhgGAWjR9awAAAABJRU5ErkJggg==";(j.images||[]).forEach((i,k)=>{i.name=uris[k];i.uri=px;i.mimeType="image/png"});
  const bin=Buffer.from(j.buffers[0].uri.split(",")[1],"base64");delete j.buffers[0].uri;const js=Buffer.from(JSON.stringify(j).padEnd(Math.ceil(Buffer.byteLength(JSON.stringify(j))/4)*4," ")),pb=Buffer.concat([bin,Buffer.alloc((4-bin.length%4)%4)]),h=Buffer.alloc(20),h2=Buffer.alloc(8);h.writeUInt32LE(0x46546C67,0);h.writeUInt32LE(2,4);h.writeUInt32LE(28+js.length+pb.length,8);h.writeUInt32LE(js.length,12);h.writeUInt32LE(0x4E4F534A,16);h2.writeUInt32LE(pb.length,0);h2.writeUInt32LE(0x004E4942,4);
  j.buffers[0].byteLength=bin.length;const d=await io.readBinary(new Uint8Array(Buffer.concat([h,js,h2,pb])));
  let t=0;for(const m of d.getRoot().listMeshes())for(const p of m.listPrimitives())t+=(p.getIndices()?p.getIndices().getCount():p.getAttribute("POSITION").getCount())/3;
  const want=/^(rg_|c_|cit_)|chibi$/.test(n)?1e9:   // people are never thinned out: they are what you look at
   /^p_(oak|olive|pine|palm|cypress)/.test(n)?6000:/^p_/.test(n)?9000:1e9,T=[F.dedup({propertyTypes:["Accessor","Mesh"]}),F.unpartition(),F.prune({keepAttributes:true,keepSolidTextures:true}),F.weld({tolerance:1e-5}),F.resample({tolerance:3e-4})];
  if(t>want*1.15)T.push(F.simplify({simplifier:M.MeshoptSimplifier,ratio:want/t,error:.004}));
  T.push(F.reorder({encoder:M.MeshoptEncoder}),F.quantize({pattern:/^(NORMAL|TEXCOORD_\d|JOINTS_\d|WEIGHTS_\d)$/,quantizeNormal:8,quantizeTexcoord:14}));await d.transform(...T);
  d.createExtension(X.EXTMeshoptCompression).setRequired(true).setEncoderOptions({method:X.EXTMeshoptCompression.EncoderMethod.QUANTIZE});
  let t2=0;for(const m of d.getRoot().listMeshes())for(const p of m.listPrimitives())t2+=p.getIndices().getCount()/3;
  // put the picture names back
  const g=Buffer.from(await io.writeBinary(d)),L=g.readUInt32LE(12),k=JSON.parse(g.subarray(20,20+L));(k.images||[]).forEach(i=>{const u=i.name;delete i.bufferView;delete i.mimeType;i.uri=u.replace(/\.(jpg|png)$/,".webp")});
  let q=JSON.stringify(k);q=q.padEnd(q.length+(4-Buffer.byteLength(q)%4)%4," ");const qb=Buffer.from(q),rest=g.subarray(20+L),H=Buffer.from(g.subarray(0,20));H.writeUInt32LE(20+qb.length+rest.length,8);H.writeUInt32LE(qb.length,12);const out=Buffer.concat([H,qb,rest]);fs.writeFileSync(O+n+".glb",out);
  a+=fs.statSync(S+f).size;b+=out.length;console.log(n.padEnd(18),(fs.statSync(S+f).size/1e3|0)+"k ->",(out.length/1e3|0)+"k","tri",t|0,"->",t2|0)}
console.log("SUM",(a/1e6).toFixed(1),"->",(b/1e6).toFixed(1))
