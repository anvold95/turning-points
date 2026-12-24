# every page starts, walks, opens build mode and the menu without an error
cd "$(dirname "$0")/.."; echo '[["s","step(3);D.enterBuild();step(1);D.exitBuild();document.querySelector(\"#menuB\").click();return D.CITS.length+\" people, mode \"+D.mode()+\", calls ok\"",800]]' > /tmp/smoke.json
for p in ${@:-index liang rome cordoba konigsberg paris1791 paris1943 jerusalem today school}; do echo "$p: $(W=200 H=300 timeout 200 python3 test/shots.py $p.html /tmp/smoke.json /tmp/smoke/$p 2>&1 | grep -v "^  \|google\|proxy\|If a host\|llowed\|Use the" | head -3 | cut -c1-200)"; done
