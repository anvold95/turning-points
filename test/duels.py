import json
D={
'rome':('c1','L','Lucius','c6',"Lucius shoves you back. “Talk sense or get out of my way.” Breathe. Ask before you argue.",[
 {"claim":{"id":"x1","t":"His people killed my brother. Making him pay will make it right."},"open":"His hand is on his sword. The prisoners watch.",
  "qs":[{"q":"Was this man at the river when your brother died?","a":{"id":"y1","t":"No. He’s a messenger. He wasn’t at the river."},"say":"…No. He came later, with a message."},
        {"q":"Can anything you do tonight undo your brother’s death?","a":{"id":"y2","t":"Nothing can bring him back."},"say":"Nothing. Nothing ever will."},
        {"q":"How did your brother die?","a":{"id":"y3","t":"He held the line until the ice broke."},"say":"Holding the line. Like a Roman."}],
  "pairs":[["x1","y2"],["x1","y1"]],"learn":["What is in your power","The past isn’t. Your brother’s death can’t be made right by anything you do now. What you do next is yours."],
  "hint":"He wants to ‘make it right’. Can he?","hint0":"Ask whether anything he does tonight can change what happened.","scoff":"Words! Greek words!","crack":"Then… then I have no choice. The anger won’t let me go."},
 {"claim":{"id":"x2","t":"I have no choice. My anger makes me do it."},
  "qs":[{"q":"Yesterday, when the emperor told you to stand down, what did you do?","a":{"id":"z1","t":"I held back. I put my sword away when he ordered it."},"say":"I obeyed. Of course I did."},
        {"q":"What is it that keeps the anger burning? Him, or what you tell yourself about him?","a":{"id":"z2","t":"What I keep telling myself: someone has to pay."},"say":"I keep saying it over and over: someone has to pay."},
        {"q":"Do you hate all of them?","a":{"id":"z3","t":"Every one of them across that river."},"say":"Every last one."}],
  "pairs":[["x2","z1"],["x2","z2"]],"learn":["Judgement","It isn’t things that upset us but our judgements about them. Lucius has put his anger down before, so it doesn’t rule him."],
  "hint":"He says he has no choice. Has he ever chosen differently?","hint0":"Ask what he did when the emperor ordered him to stand down.","scoff":"You weren’t there!"}]),
'paris1791':('f10','F','Marie','f12',"Marie turns her back on you. “Come back when you’ve something worth hearing.” Ask first, then show her.",[
 {"claim":{"id":"x1","t":"Politics? That’s men’s business. Women don’t do politics."},"open":"She guts a fish without looking up.",
  "qs":[{"q":"What did the women of Paris do in October 1789?","a":{"id":"y1","t":"Six thousand of us marched to Versailles in the rain and brought the king back to Paris."},"say":"We marched to Versailles. In the rain."},
        {"q":"Who decides how much a loaf of bread costs?","a":{"id":"y2","t":"The Assembly fixes the price of bread."},"say":"The gentlemen of the Assembly."},
        {"q":"Is your fish fresh?","a":{"id":"y3","t":"Caught at dawn. Smell it."},"say":"Fresher than you."}],
  "pairs":[["x1","y1"]],"learn":["Counterexample","‘Women don’t do politics.’ But they marched on Versailles and moved a king. One case breaks the rule."],
  "hint":"She says women don’t do politics. What did she do in October ’89?","hint0":"Ask her what the women of Paris did in October 1789.","scoff":"That’s got nothing to do with anything.","crack":"…Fine. But we need bread, not paper."},
 {"claim":{"id":"x2","t":"We need bread, not paper. Rights won’t feed anyone."},
  "qs":[{"q":"Who sets the price of the bread you buy?","a":{"id":"z1","t":"A law the Assembly writes on paper sets the price."},"say":"The Assembly. With a law."},
        {"q":"Did anyone ask you, or any woman, about that law?","a":{"id":"z2","t":"Nobody ever asked a fishwife anything."},"say":"Ask us? Ha!"},
        {"q":"How much did bread cost two years ago?","a":{"id":"z3","t":"Nine sous. Now it’s fourteen."},"say":"Nine sous. Now fourteen."}],
  "pairs":[["x2","z1"],["z1","z2"]],"learn":["Consent of the governed","The ‘paper’ is what sets her bread price, and nobody asked her. A rule over people who had no say in it."],
  "hint":"She says paper won’t feed her. What decides the price of her bread?","hint0":"Ask who sets the price of bread.","scoff":"You talk like a lawyer."}]),
'paris1943':('w10','W','Gaston','w12',"Gaston bows politely and goes back to his glasses. You pushed too hard. Ask him about himself first.",[
 {"claim":{"id":"x1","t":"I don’t choose anything. I’m a waiter. I bring coffee."},"open":"He polishes the same glass again.",
  "qs":[{"q":"How did you get here this morning?","a":{"id":"y1","t":"I walked here. Nobody dragged me."},"say":"I walked, like every day."},
        {"q":"Could you work anywhere else?","a":{"id":"y2","t":"My cousin keeps asking me to work in his bakery."},"say":"My cousin’s bakery is always asking."},
        {"q":"Do you like the regulars?","a":{"id":"y3","t":"Madame de Beauvoir tips well."},"say":"Some of them. She tips well."}],
  "pairs":[["x1","y1"],["x1","y2"]],"learn":["Bad faith","Saying ‘I have no choice’ while choosing every morning. Gaston walked here and turned down other work. He chooses."],
  "hint":"He says he chooses nothing. What did he do this morning?","hint0":"Ask how he came to be here today.","scoff":"That’s not choosing, that’s just… life.","crack":"Well. A waiter is what I am. Like a coffee pot is a coffee pot."},
 {"claim":{"id":"x2","t":"A waiter is what I am, the way a coffee pot is a coffee pot."},
  "qs":[{"q":"What did you want to be as a boy?","a":{"id":"z1","t":"I wanted to draw. I still sketch the customers on napkins."},"say":"Draw. I still do, on napkins."},
        {"q":"Does a coffee pot ever wish it were something else?","a":{"id":"z2","t":"A coffee pot doesn’t wish anything."},"say":"Of course not. It’s a pot."},
        {"q":"How long have you worked here?","a":{"id":"z3","t":"Eleven years in May."},"say":"Eleven years."}],
  "pairs":[["x2","z1"],["z1","z2"]],"learn":["Existence before essence","A coffee pot is made for a purpose. A person exists first and makes himself. Gaston wishes and draws; no pot does."],
  "hint":"Put what he wanted as a boy next to what a coffee pot can want.","hint0":"Ask him what he wanted to be.","scoff":"Don’t be silly, monsieur."}]),
'jerusalem':('j10','J','Dan','j12',"Dan snaps his notebook shut. “I’ve got a deadline.” Ask him what he actually saw.",[
 {"claim":{"id":"x1","t":"He’s a monster. That’s the headline."},"open":"His pencil hovers over the notebook.",
  "qs":[{"q":"What did he talk about in court today?","a":{"id":"y1","t":"Train timetables, forms, signatures. Office work."},"say":"Timetables. Forms. Hours of it."},
        {"q":"What does he seem like?","a":{"id":"y2","t":"Polite, dull, ordinary. A clerk."},"say":"A polite, balding clerk. That’s the strange part."},
        {"q":"How long is the trial?","a":{"id":"y3","t":"Months. April to December."},"say":"Months."}],
  "pairs":[["x1","y2"],["x1","y1"]],"learn":["The banality of evil","No monster in the booth: an ordinary man who never stopped to think about what his paperwork did."],
  "hint":"He says ‘monster’. What did the man actually seem like?","hint0":"Ask what he seemed like in court.","scoff":"Readers don’t want nuance.","crack":"Fine. But my readers would never do anything like that."},
 {"claim":{"id":"x2","t":"Ordinary people like my readers would never take part in something like that."},
  "qs":[{"q":"How many people did it take to run the deportations?","a":{"id":"z1","t":"Thousands: clerks, drivers, railwaymen, police."},"say":"Thousands. Every train needed a timetable."},
        {"q":"Were they all monsters?","a":{"id":"z2","t":"No. Most were ordinary men doing their jobs."},"say":"No… most were just doing their jobs."},
        {"q":"Which paper do you write for?","a":{"id":"z3","t":"A New York daily."},"say":"A New York daily."}],
  "pairs":[["x2","z2"],["x2","z1"]],"learn":["Obeying is supporting","It took thousands of ordinary people just doing their jobs. Calling one man a monster lets everyone else off the hook."],
  "hint":"He says ordinary people wouldn’t. Who actually ran it?","hint0":"Ask how many people it took.","scoff":"That’s different."}]),
'today':('k10','K','Kai','k12',"Kai shrugs and rides off for another delivery. Ask about how the app works first.",[
 {"claim":{"id":"x1","t":"The app is just a program. It can’t do anything. It’s my own fault I’m slow."},"open":"He stares at his phone.",
  "qs":[{"q":"Who decides what counts as ‘too slow’?","a":{"id":"y1","t":"The app sets a target time for every delivery."},"say":"The app does. Every order has a timer."},
        {"q":"What happens when you miss the target?","a":{"id":"y2","t":"It docks my pay automatically."},"say":"Pay goes down. Automatically."},
        {"q":"How long have you done this?","a":{"id":"y3","t":"Two years, since college."},"say":"Two years."}],
  "pairs":[["x1","y1"],["x1","y2"]],"learn":["Things act too","‘It can’t do anything.’ But it sets his speed and cuts his pay. Programs, bumps and rules act on us."],
  "hint":"He says the app can’t do anything. What does it actually do to him?","hint0":"Ask who decides what ‘too slow’ means.","scoff":"It’s just code, man.","crack":"OK. But it’s just me against a machine."},
 {"claim":{"id":"x2","t":"There’s nothing I can do. It’s just me against a machine."},
  "qs":[{"q":"Do other couriers get docked too?","a":{"id":"z1","t":"All twenty of us in this district are getting docked."},"say":"Everyone. All twenty of us."},
        {"q":"Who wrote the app’s rules?","a":{"id":"z2","t":"People at a company office decided them."},"say":"Some people in an office somewhere."},
        {"q":"What bike do you ride?","a":{"id":"z3","t":"A second-hand e-bike."},"say":"Second-hand e-bike."}],
  "pairs":[["x2","z1"],["x2","z2"]],"learn":["Follow the network","It’s not one courier against one machine: twenty couriers, an office, its rules, phones. Change starts by tracing the network."],
  "hint":"He says he’s alone against a machine. Is he alone? Is it only a machine?","hint0":"Ask whether the others have the same problem.","scoff":"You don’t get it."}])}
for era,(node,who,name,win,lose,rounds) in D.items():
  f='/home/claude/tp/'+era+'.js';s=open(f).read()
  a=' '+node+':{'
  assert s.count(a)==1,(era,node)
  s=s.replace(a,' '+node+':{who:"'+who+'",duel:"main",win:"'+win+'",lose:"'+node+'L"},\n '+node+'L:{who:"N",t:'+json.dumps(lose,ensure_ascii=False)+',next:"'+node+'"},\n '+node+'old:{',1)
  duel='duels:{main:'+json.dumps({"who":who,"name":name,"lives":3,"rounds":rounds},ensure_ascii=False)+'},'
  a2=' cards:CARDS,'
  assert s.count(a2)==1,era
  s=s.replace(a2,' '+duel+'\n cards:CARDS,')
  open(f,'w').write(s);print(era,'ok')
