"""Everything the game needs, and nothing else, into one folder (used for the PC and Xbox versions): python3 tools/stage.py OUT"""
import json, os, re, shutil, sys
R = os.path.dirname(os.path.dirname(os.path.abspath(__file__))); O = os.path.abspath(sys.argv[1]); s = open(os.path.join(R, "sw.js"), encoding="utf-8").read()
M = json.JSONDecoder().raw_decode(s[s.index("M={") + 2:])[0]; P = json.JSONDecoder().raw_decode(s[s.index(",P=") + 3:])[0]; n = 0
for f in list(M) + P + ["m/hi/" + q for q in os.listdir(os.path.join(R, "m/hi")) if q != "lo"] + ["room/" + q for q in os.listdir(os.path.join(R, "room"))] + ["fonts/" + q for q in os.listdir(os.path.join(R, "fonts"))] + ["m/scan/" + q for q in os.listdir(os.path.join(R, "m/scan"))] + ["film/" + q for q in os.listdir(os.path.join(R, "film")) if q.endswith(".mp4")]:
    a, b = os.path.join(R, f), os.path.join(O, f)
    if os.path.exists(a): os.makedirs(os.path.dirname(b), exist_ok=True); shutil.copyfile(a, b); n += 1
print(n, "files to", O)
