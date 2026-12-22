#!/bin/sh
# auto.sh PORT N : click through N steps of a conversation, last choice each time, printing what is said
P="python3 $(dirname $0)/play.py $1"
for i in $(seq 1 $2); do o=$($P see); echo "$o" | python3 -c "
import sys,json
t=sys.stdin.read();d=json.loads(t.split('ERRORS')[0]);skip=('Eras','Sound on','Painted','Build','Jump','☰')
B=[x for x in d['buttons'] if x not in skip and not x.startswith('Ideas')];open('/tmp/au_$1','w').write((d['mode']+'\n'+(B[-1] if B else '')))
print(d['mode'],B[:6],'|',' / '.join(x for x in d['text'][:4] if x!='tap ▸')[:330]);print(t.split('ERRORS')[1] if 'ERRORS' in t else '',end='')"
m=$(head -1 /tmp/au_$1); b=$(sed -n 2p /tmp/au_$1); [ "$m" = walk ] && break; [ "$m" = duel ] && break; if [ -n "$b" ]; then $P text "$b" >/dev/null; else $P tap 195 700 >/dev/null; $P tap 195 700 >/dev/null; fi; done
