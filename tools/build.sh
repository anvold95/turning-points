python3 mk_engine.py|tail -1; python3 mkpage.py athens=index.html liang=liang.html rome=rome.html cordoba=cordoba.html konigsberg=konigsberg.html paris1791=paris1791.html paris1943=paris1943.html jerusalem=jerusalem.html today=today.html school=school.html >/dev/null
node --check engine.js && echo SYNTAX OK || { echo "SYNTAX ERROR"; exit 1; }
