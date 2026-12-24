import sys,hashlib,re,json
V=lambda f:'?v='+hashlib.md5(open(f,'rb').read()).hexdigest()[:8]
head=open('_shell_head.html').read();tail=open('_shell_tail.html').read();theme=open('_theme.html').read()
# what you read while the world is being built: how to play, and something true about the place
G=["Some doors can be opened. Look for the lamp beside them.","👁 Focus shows doors, clues and people who know something.","🔨 Build anywhere. What you build stays."]
TIPS=dict(athens=["In 399 BC a jury of 501 citizens is drawn by lot.","The river in front of you is the Eridanos. It is still there, under the metro."],liang=["The king has lost a war, land and a son. Then a wise man comes to see him.","Books are strips of bamboo, tied with cord."],rome=["The emperor writes to himself at night. In Greek.","The Danube has frozen over."],cordoba=["This city has libraries, street lamps and forty years of arguments.","He is a judge. He says truth cannot quarrel with truth."],konigsberg=["The professor goes for his walk at half past three.","The question was asked in a footnote."],paris1791=["All men are born free, it says. She has read it closely.","Bread costs too much, and everybody has an opinion."],paris1943=["The city is occupied. The café has a stove.","Everything worth reading is printed at night."],jerusalem=["The man sits in a glass booth. The world has come to look.","She writes down how he talks."],today=["A road was once planned straight through this park.","Somebody stood here with a pram, and said no."],school=["What you bring home from the ages is kept here.","Socrates has moved in. He has questions."])
def q(t,k,d=''):
    m=re.search(k+r'\s*:\s*"((?:[^"\\]|\\.)*)"',t);return m.group(1).replace('\\"','"') if m else d
for era,page in [a.split('=') for a in sys.argv[1:]]:
    t=open(era+'.js').read();pg=page[:-5];h=head.replace('@@PG@@',pg+'.webp'+V('m/load_'+pg+'.webp') if 0 else pg).replace('@@CH@@',q(t,'chapter')).replace('@@SUB@@',q(t,'\\bsub')).replace('@@TIPS@@',','.join(json.dumps(x,ensure_ascii=False) for x in sum(zip(TIPS[era],G),())+tuple(G[2:])))
    h=h.replace('<meta name="theme-color"','<link rel="preload" as="image" href="m/load_'+pg+'.webp" fetchpriority="high"><meta name="theme-color"',1)
    open(page,'w').write(h+theme+'\n<script src="'+era+'.js'+V(era+'.js')+'"></script>\n<script>__ld(30)</script>\n<script src="engine.js'+V('engine.js')+'"></script>\n'+tail)
    print('wrote',page)
