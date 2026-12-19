def ed(f,pairs):
  s=open(f).read()
  for p in pairs:
    if callable(p): s=p(s); continue
    a,b=p
    assert s.count(a)==1,(f,a[:80],s.count(a)); s=s.replace(a,b)
  open(f,'w').write(s)
def between(start,end,new):
  def f(s):
    i=s.index(start);j=s.index(end,i)+len(end);return s[:i]+new+s[j:]
  return f
