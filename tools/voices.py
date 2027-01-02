"""Record the lines of the game:  python3 tools/voices.py era [era ...]      Needs kokoro-onnx and its two files (MODEL=dir). Writes m/v/<key>.mp3 and m/v/index.json {key: seconds}.
The key is the same as voKey() in _face.js: who + "|" + the line."""
import json, os, re, subprocess, sys, numpy as np
R = os.path.dirname(os.path.dirname(os.path.abspath(__file__))); V = os.path.join(R, "m", "v"); os.makedirs(V, exist_ok=True); MD = os.environ.get("MODEL", "/tmp/tts")
# who speaks how: voice, pace, pitch is left to the voice
WHO = dict(konigsberg=dict(N=("bm_daniel", .94), C=("bm_lewis", 1.0), K=("bm_george", .93), J=("bm_fable", 1.04), H=("am_onyx", .98)),
 athens=dict(N=("bm_daniel", .94), S=("bm_george", .95), E=("bm_fable", 1.02), A=("am_fenrir", .96), W=("bf_emma", 1.0)),
 liang=dict(O=("bm_lewis", 1.0), M=("bm_george", .94), R=("am_onyx", .98)), cordoba=dict(Y=("bm_fable", 1.0), I=("bm_george", .95), Q=("am_fenrir", .96)),
 paris1791=dict(O=("bf_emma", .98), F=("af_bella", 1.04)), paris1943=dict(B=("bf_isabella", .97), W=("bm_lewis", 1.02)), jerusalem=dict(H=("bf_alice", .96), J=("am_michael", 1.03)),
 today=dict(U=("af_sarah", .96), T=("bm_daniel", 1.0), K=("am_puck", 1.05)), rome=dict(M=("bm_george", .92), G=("bm_lewis", 1.0), L=("bm_fable", 1.04), V=("am_onyx", .94)))
SAY = {"Sapere aude": "Sahpereh owdeh", "Pregel": "Praygel", "Königsberg": "Kernigsberg", "Herr Professor": "Hair Professor", "…": ", ", "Lampe": "Lahmpeh", "Johann": "Yohahn", "Kneiphof": "Knyphoff"}
def key(w, t):
    h = 2166136261
    for c in (w + "|" + t).encode("utf-16-le")[::2] and [ord(x) for x in w + "|" + t]: h = ((h ^ c) * 16777619) & 0xffffffff
    s = ""; d = "0123456789abcdefghijklmnopqrstuvwxyz"
    while h: s = d[h % 36] + s; h //= 36
    return s or "0"
from kokoro_onnx import Kokoro
import soundfile as sf
K = Kokoro(MD + "/kokoro-v1.0.int8.onnx", MD + "/voices-v1.0.bin"); ix = os.path.join(V, "index.json"); I = json.load(open(ix)) if os.path.exists(ix) else {}
for era in sys.argv[1:]:
    L = json.loads(subprocess.check_output(["node", "-e", """global.window=global;const S=x=>x;require(process.argv[1]);const E=window.ERA,o=[];const add=n=>{for(const k in n||{}){const q=n[k];if(q&&q.t&&q.who)o.push([q.who,q.t]);if(q&&q.retry)o.push([q.who,q.retry])}};add(E.nodes);for(const s of E.side||[])add(s.nodes);console.log(JSON.stringify(o))""", os.path.join(R, era + ".js")]))
    W = WHO.get(era, {}); F = ["am_michael", "bm_lewis", "am_puck", "bm_fable", "am_eric"]
    for w, t in L:
        k = key(w, t); f = os.path.join(V, k + ".mp3")
        if k in I and os.path.exists(f): continue
        v, sp = W.get(w) or (F[sum(map(ord, w)) % 5], 1.0); q = re.sub(r"[‘’]", "'", re.sub(r"[“”]", '"', re.sub("<[^>]+>", "", t)))
        for a, b in SAY.items(): q = q.replace(a, b)
        a, sr = K.create(q, voice=v, speed=sp, lang="en-gb" if v[0] == "b" else "en-us"); a = a / max(1e-3, np.abs(a).max()) * .82; sf.write("/tmp/_v.wav", a, sr)
        subprocess.run(["ffmpeg", "-y", "-loglevel", "error", "-i", "/tmp/_v.wav", "-af", "silenceremove=start_periods=1:start_threshold=-45dB", "-ac", "1", "-b:a", "40k", f], check=True)
        I[k] = round(len(a) / sr, 2); json.dump(I, open(ix, "w"), separators=(",", ":")); print(era, w, I[k], t[:60], flush=True)
