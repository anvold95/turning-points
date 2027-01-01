// The Turning Points as a Windows program: the same game, read straight from the disk.
const { app, BrowserWindow, protocol, net, shell, Menu } = require("electron");
const path = require("path"), { pathToFileURL } = require("url");
const MISSING = new Set();
const ROOT = path.join(__dirname, "game");
protocol.registerSchemesAsPrivileged([{ scheme: "game", privileges: { standard: true, secure: true, supportFetchAPI: true, corsEnabled: true, stream: true } }]);
app.commandLine.appendSwitch("force_high_performance_gpu");
app.commandLine.appendSwitch("ignore-gpu-blocklist");
app.commandLine.appendSwitch("autoplay-policy", "no-user-gesture-required");
if (!app.requestSingleInstanceLock()) app.quit();
app.whenReady().then(() => {
  protocol.handle("game", q => {
    const f = path.normalize(path.join(ROOT, decodeURIComponent(new URL(q.url).pathname)));
    if (f !== ROOT && !f.startsWith(ROOT + path.sep)) return new Response("", { status: 403 });
    return net.fetch(pathToFileURL(f).toString(), { headers: q.headers }).catch(() => { MISSING.add(path.relative(ROOT, f)); return new Response("", { status: 404 }); });
  });
  Menu.setApplicationMenu(null);
  const w = new BrowserWindow({ width: process.argv.includes("--selftest") ? 420 : 1280, height: process.argv.includes("--selftest") ? 300 : 800, fullscreen: !process.argv.includes("--window"), backgroundColor: "#0b1626", icon: path.join(ROOT, "press/icon-512.png"), webPreferences: { backgroundThrottling: false, contextIsolation: true, nodeIntegration: false, sandbox: true } });
  w.loadURL("game://turningpoints/menu.html");
  // F11 or Alt+Enter: window or whole screen
  w.webContents.on("before-input-event", (e, i) => { if (i.type === "keyDown" && (i.key === "F11" || i.key === "Enter" && i.alt)) { e.preventDefault(); w.setFullScreen(!w.isFullScreen()); } });
  w.webContents.setWindowOpenHandler(({ url }) => { if (/^https:/.test(url)) shell.openExternal(url); return { action: "deny" }; });
  w.webContents.on("will-navigate", (e, url) => { if (!url.startsWith("game://turningpoints/")) { e.preventDefault(); if (/^https:/.test(url)) shell.openExternal(url); } });
  app.on("second-instance", () => { if (w.isMinimized()) w.restore(); w.focus(); });
  if (process.argv.includes("--selftest")) selftest(w);
});
app.on("window-all-closed", () => app.quit());

// every place is opened and walked into, as a player would: does it start, does anything go wrong, is any file missing?
async function selftest(w) {
  const wait = ms => new Promise(r => setTimeout(r, ms)), js = c => Promise.race([w.webContents.executeJavaScript(c).catch(e => "ERR " + e.message), wait(60000).then(() => "no answer")]), bad = []; let fails = 0;
  w.webContents.on("console-message", (e, l, m) => { const t = e && e.message || m, v = e && e.level || l; if ((v === "error" || v === 3) && !/Failed to load resource|GPU stall|navigator\.vibrate/.test(t)) bad.push(String(t).slice(0, 160)); });
  w.webContents.on("render-process-gone", (e, d) => bad.push("GONE " + d.reason));
  const only = (process.argv.find(a => a.startsWith("--pages=")) || "").slice(8);
  for (const p of only ? only.split(",") : ["menu", "index", "liang", "rome", "cordoba", "konigsberg", "paris1791", "paris1943", "jerusalem", "today", "school", "room", "lesson"]) {
    bad.length = 0; MISSING.clear(); const t0 = Date.now(); await w.loadURL("game://turningpoints/" + p + ".html").catch(e => bad.push(String(e))); let r = "";
    for (let i = 0; i < 90; i++) { await wait(2000); r = await js("typeof __dbg==='undefined'?'page '+document.title+' '+document.querySelectorAll('button').length+' buttons':(()=>{const D=__dbg;if(!window.__r0){window.__r0=D.R.render;D.R.render=()=>{}}const c=document.getElementById('cine');const k=document.getElementById('opnS');if(k)k.click();if(D.mode()==='cine'&&c)c.click();else if(D.mode()!=='walk'){D.advance&&D.advance();const b=[...document.querySelectorAll('button')].find(b=>/Begin|Step into|Start/.test(b.textContent)&&b.offsetParent);b&&b.click()}return D.mode()+(D.mode()==='walk'&&D.pl&&D.pl()?' ready, '+D.CITS.length+' people':'')})()"); if (/ready|^page/.test(r) && i > 3) break; }
    await js("window.__r0&&(__dbg.R.render=window.__r0,0)"); await wait(9000); const ok = /ready|^page/.test(r) && !bad.length && !MISSING.size; if (!ok) fails++;
    console.log("SELFTEST " + (ok ? "OK   " : "FAIL ") + p + ": " + r + " in " + Math.round((Date.now() - t0) / 1000) + " s" + (bad.length ? " | errors: " + [...new Set(bad)].slice(0, 4).join(" ; ") : "") + (MISSING.size ? " | missing: " + [...MISSING].slice(0, 8).join(", ") : ""));
  }
  console.log("SELFTEST " + (fails ? fails + " places fail" : "all places start")); app.quit();
}
