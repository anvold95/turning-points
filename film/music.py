"""Trailer music, synthesised: plucked lyre (Karplus-Strong), frame drum, low strings, a wooden flute. 100 bpm, D dorian. Cuts fall on bars of 2.4 s.
   Bar 0 lyre alone · 1-2 pulse · 3-7 the arguments (the turn at 5, the contradiction at 7) · 8-11 the journey, one bar per era · 12-14 the trial, near silence · 15-17 the answer"""
import numpy as np, sys
from scipy.signal import lfilter, butter, fftconvolve
SR=44100;B=.6;BAR=2.4;N=int(SR*BAR*18);L=np.zeros(N);R=np.zeros(N);rng=np.random.default_rng(3)
f=lambda m:440*2**((m-69)/12)
def add(x,t,g=1,pan=0):
    i=int(t*SR);n=min(len(x),N-i)
    if n<=0:return
    L[i:i+n]+=x[:n]*g*np.sqrt((1-pan)/2);R[i:i+n]+=x[:n]*g*np.sqrt((1+pan)/2)
def pluck(m,d=2.6,br=.5):
    P=SR/f(m);p=int(P);n=int(d*SR);e=np.zeros(n);e[:p]=lfilter([1-br],[1,-br],rng.uniform(-1,1,p));a=np.zeros(p+2);a[0]=1;g=.9965 if m<62 else .994;fr=P-p;a[p]=-g*(1-fr)*.5-g*.5*(1-fr);a[p+1]=-g*fr
    y=lfilter([1],a,e);b_,a_=butter(2,min(.9,min(6500,f(m)*13)/22050));y=lfilter(b_,a_,y);return y/np.max(np.abs(y))*np.minimum(1,np.arange(n)/60)*np.linspace(1,0,n)**.4
def drum(fr=78,d=.5,s=1.):
    t=np.arange(int(d*SR))/SR;b,a=butter(2,[300/22050,2600/22050],'band');return s*(np.sin(2*np.pi*(fr*t+16*(1-np.exp(-t*26))/26*3))*np.exp(-t*8)+.35*lfilter(b,a,rng.normal(0,1,len(t)))*np.exp(-t*46))
def tick():
    t=np.arange(int(.09*SR))/SR;b,a=butter(2,[1800/22050,6000/22050],'band');return lfilter(b,a,rng.normal(0,1,len(t)))*np.exp(-t*60)
def pad(ms,d,cut=1400,atk=.7):
    t=np.arange(int(d*SR))/SR;y=np.zeros(len(t))
    for m in ms:
        for dt in(-.06,.0,.07):
            ph=np.cumsum(np.full(len(t),f(m+dt))*(1+.0022*np.sin(2*np.pi*4.8*t+m)))/SR;y+=2*(ph%1)-1
    b,a=butter(2,cut/22050);y=lfilter(b,a,y)/len(ms)/3;return y*np.minimum(1,t/atk)*np.minimum(1,(d-t)/.8).clip(0)
def flute(m,d):
    t=np.arange(int(d*SR))/SR;v=1+.006*np.sin(2*np.pi*5.1*t)*np.minimum(1,t/.35);ph=2*np.pi*np.cumsum(f(m)*v)/SR;y=np.sin(ph)+.32*np.sin(2*ph)+.12*np.sin(3*ph);b,a=butter(1,[f(m)*.9/22050,min(.9,f(m)*2.4/22050)],'band');y+=.22*lfilter(b,a,rng.normal(0,1,len(t)));return y*np.minimum(1,t/.07)*np.minimum(1,(d-t)/.12).clip(0)*.5
Dm,C,G,Am,Bb,F=[50,57,62,65],[48,55,60,64],[43,55,59,62],[45,57,60,64],[46,58,62,65],[41,57,60,65]
prog=[Dm,Dm,C,Dm,Am,F,C,G]+[Dm,Bb,C,Am]+[Dm,Dm,Dm]+[G,Dm,Dm]
arp=[0,2,3,2,1,3,2,3];mel={5:[(77,1.5),(81,2.5)],7:[(79,2),(83,2)],8:[(74,2),(77,1),(76,1)],9:[(77,2),(74,2)],10:[(76,1),(79,1),(84,2)],11:[(81,4)],15:[(79,2),(74,1),(76,1)],16:[(74,4)]}
for b,ch in enumerate(prog):
    t=b*BAR
    if b<12 or b>=15:
        for k in range(8):
            if b<1 and k%2:continue
            m=ch[arp[k]]+(12 if b>=8 and k%4==3 else 0);add(pluck(m,2.4,.45),t+k*B/2+rng.uniform(-.006,.006),(.34 if k%4==0 else .22)*(.8+.05*min(b,6)),-.35+.1*k)
        add(pluck(ch[0]-12+ (12 if ch[0]<45 else 0),3,.75),t,.42,0)
    if 1<=b<12:
        for q,g,fr in [(0,1,70),(1.5,.5,96),(2,.8,72),(3,.5,96),(3.5,.62,100)]:add(drum(fr),t+q*B,g*(.16 if b<3 else .3 if b<8 else .5),.08)
        for q in range(8):add(tick(),t+q*B/2,.05+.05*(q%2)+(.03 if b>=8 else 0),.4)
    if b>=3 and b<12:add(pad([ch[0],ch[1],ch[2]],BAR+.8,700+130*b),t-.2,.14+.03*b)
    if b>=8 and b<12:add(pad([ch[3]+12],BAR+.6,2400,.3),t-.1,.10,.3)
    for m,d in []:pass
    q=0
    for m,d in mel.get(b,[]):add(flute(m,d*B*1.02),t+q*B,.17 if b<15 else .13,-.12);q+=d
# the trial: a held low string, a heart, and pebbles falling into the urns
add(pad([38,50],BAR*3+.6,420,.5),12*BAR,.55)
for k in range(9):add(drum(56,.6),12*BAR+k*.8,.30+.02*k)
for k in range(26):
    tt=12*BAR+.5+6.1*(k/26)**.86;add(tick(),tt,.55,-.5 if k%2 else .5);add(np.sin(2*np.pi*(2100+rng.uniform(-300,500))*np.arange(1500)/SR)*np.exp(-np.arange(1500)/210),tt,.09,-.5 if k%2 else .5)
add(drum(48,1.4,1.2),15*BAR,.95);add(drum(52,1.1,1.1),5*BAR,.6);add(drum(52,1.1,1.1),7*BAR,.6);add(pad([38,50,57,62,65],BAR*3,1500,.1),15*BAR,.5)
for k,m in enumerate([62,65,69,74,77]):add(pluck(m,3,.4),17*BAR+k*.07,.3,-.3+.15*k)
# a stone room
t=np.arange(int(1.9*SR))/SR;
def rev(x,s):
    h=np.random.default_rng(s).normal(0,1,len(t))*np.exp(-t*3.4);b,a=butter(1,[250/22050,5200/22050],'band');h=lfilter(b,a,h);h/=np.sqrt(np.sum(h**2));return x+.20*fftconvolve(x,h)[:N]
L,R=rev(L,1),rev(R,2);m=max(np.abs(L).max(),np.abs(R).max());S=np.stack([L,R],1)/m;S=np.tanh(S*1.7)/np.tanh(1.7)*.9;n=int(.9*SR);S[-n:]*=np.linspace(1,0,n)[:,None]
import wave;w=wave.open(sys.argv[1],"wb");w.setnchannels(2);w.setsampwidth(2);w.setframerate(SR);w.writeframes((S*32767).astype("<i2").tobytes());w.close();print(N/SR,"s")
