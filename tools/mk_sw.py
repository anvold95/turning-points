"""sw.js: keeps the whole game on the device. Pictures and models are stored under the hash of their contents, so only what changed is fetched again."""
import hashlib, json, os, glob
R = os.path.dirname(os.path.dirname(os.path.abspath(__file__))); os.chdir(R)
h = lambda f: hashlib.md5(open(f, "rb").read()).hexdigest()[:8]
A = sorted(f for d in ("m", "t", "vendor") for f in glob.glob(d + "/**/*", recursive=True) if os.path.isfile(f) and not f.endswith((".txt", ".md")) and not f.startswith(("m/hi/", "m/scan/")))
P = sorted(glob.glob("*.html")) + ["engine.js"] + [f[:-5] + ".js" for f in sorted(glob.glob("*.html")) if os.path.exists(f[:-5] + ".js")] + ["athens.js", "press/icon-180.png", "press/icon-192.png", "press/icon-512.png", "manifest.webmanifest"]
P = [p for p in dict.fromkeys(P) if os.path.exists(p)]
M = {f: h(f) for f in A}; mb = sum(os.path.getsize(f) for f in A + P) / 1e6
V = hashlib.md5(json.dumps(M).encode()).hexdigest()[:10]
e = open("engine.js").read(); assert e.count("@@ASSETS@@") == 1; open("engine.js", "w").write(e.replace("@@ASSETS@@", V))
open("sw.js", "w").write("const V=" + json.dumps(V) + ",M=" + json.dumps(M, separators=(",", ":")) + ",P=" + json.dumps(P) + ",MB=" + str(round(mb)) + r''';
const C="tp-files-1",root=self.registration?self.registration.scope:"./";
self.addEventListener("install",e=>self.skipWaiting());
self.addEventListener("activate",e=>e.waitUntil((async()=>{const c=await caches.open(C);for(const r of await c.keys()){const u=new URL(r.url);if(!u.href.startsWith(root))continue;const p=decodeURI(u.href.slice(root.length)).split("?")[0],v=u.searchParams.get("v");if(v&&M[p]!==v)await c.delete(r)}await self.clients.claim()})()));
const get=async(p)=>{const c=await caches.open(C),k=root+p+"?v="+M[p],h=await c.match(k);if(h)return h;const r=await fetch(k);if(r.ok)c.put(k,r.clone()).catch(()=>{});return r};
const page=async(req,p)=>{const c=await caches.open(C),k=root+p;const n=fetch(k,{cache:"no-cache"}).then(r=>{if(r.ok)c.put(k,r.clone()).catch(()=>{});return r});const old=await c.match(k);if(!old)return n;return Promise.race([n.catch(()=>old),new Promise(r=>setTimeout(()=>r(old),4000))])};
self.addEventListener("fetch",e=>{const q=e.request;if(q.method!=="GET")return;const u=new URL(q.url);if(u.hostname==="cdn.jsdelivr.net"||u.hostname==="fonts.gstatic.com"||u.hostname==="fonts.googleapis.com"){e.respondWith((async()=>{const c=await caches.open(C),h=await c.match(q.url);if(h)return h;const r=await fetch(q);if(r.ok||r.type==="opaque")c.put(q.url,r.clone()).catch(()=>{});return r})());return}
 if(!u.href.startsWith(root))return;let p=decodeURI(u.href.slice(root.length)).split(/[?#]/)[0];if(p==="")p="index.html";if(M[p]&&!q.headers.has("range")){e.respondWith(get(p));return}if(P.includes(p))e.respondWith(page(q,p))});
self.addEventListener("message",e=>{if(e.data==="v"){e.ports[0]&&e.ports[0].postMessage(V);return}if(e.data!=="all")return;const port=e.ports[0];e.waitUntil((async()=>{const L=Object.keys(M).map(p=>()=>get(p)).concat(P.map(p=>async()=>{const c=await caches.open(C),r=await fetch(root+p,{cache:"no-cache"});if(r.ok)await c.put(root+p,r)}));let n=0,bad=0;const run=async()=>{while(L.length){const f=L.shift();try{await f()}catch(x){bad++}n++;port.postMessage([n,Object.keys(M).length+P.length,bad])}};await Promise.all([run(),run(),run(),run()]);port.postMessage(["done",bad,MB])})())});
''')
print("sw.js", len(M), "files", round(mb), "MB")
