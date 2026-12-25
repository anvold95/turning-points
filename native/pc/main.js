// The Turning Points as a Windows program: the same game, read straight from the disk.
const { app, BrowserWindow, protocol, net, shell, Menu } = require("electron");
const path = require("path"), { pathToFileURL } = require("url");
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
    return net.fetch(pathToFileURL(f).toString(), { headers: q.headers }).catch(() => new Response("", { status: 404 }));
  });
  Menu.setApplicationMenu(null);
  const w = new BrowserWindow({ width: 1280, height: 800, fullscreen: !process.argv.includes("--window"), backgroundColor: "#0b1626", icon: path.join(ROOT, "press/icon-512.png"), webPreferences: { backgroundThrottling: false, contextIsolation: true, nodeIntegration: false, sandbox: true } });
  w.loadURL("game://turningpoints/index.html");
  // F11 or Alt+Enter: window or whole screen
  w.webContents.on("before-input-event", (e, i) => { if (i.type === "keyDown" && (i.key === "F11" || i.key === "Enter" && i.alt)) { e.preventDefault(); w.setFullScreen(!w.isFullScreen()); } });
  w.webContents.setWindowOpenHandler(({ url }) => { if (/^https:/.test(url)) shell.openExternal(url); return { action: "deny" }; });
  w.webContents.on("will-navigate", (e, url) => { if (!url.startsWith("game://turningpoints/")) { e.preventDefault(); if (/^https:/.test(url)) shell.openExternal(url); } });
  app.on("second-instance", () => { if (w.isMinimized()) w.restore(); w.focus(); });
  if (process.argv.includes("--selftest")) setTimeout(async () => { let r = "?"; try { r = await w.webContents.executeJavaScript("JSON.stringify([typeof __dbg,__dbg&&__dbg.mode(),__dbg&&__dbg.R.info.render.frame,navigator.getGamepads().length,location.href,NATIVE])"); } catch (e) { r = String(e); } console.log("SELFTEST " + r); app.quit(); }, 45000);
});
app.on("window-all-closed", () => app.quit());
