import sys,hashlib
V=lambda f:'?v='+hashlib.md5(open(f,'rb').read()).hexdigest()[:8]
head=open('_shell_head.html').read();tail=open('_shell_tail.html').read()+open('_theme.html').read()
for era,page in [a.split('=') for a in sys.argv[1:]]:
    open(page,'w').write(head+'\n<script src="'+era+'.js'+V(era+'.js')+'"></script>\n<script src="engine.js'+V('engine.js')+'"></script>\n'+tail)
    print('wrote',page)
