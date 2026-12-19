import json,re
W={
"Piety is what I’m doing now":["If piety were just ‘prosecuting wrongdoers’, prayer and sacrifice couldn’t be pious. But he says they are. An example isn’t a definition.","Because prosecuting your own father is obviously wrong.","Because Zeus also punished his father, so it’s only one story."],
"Piety is what is dear to the gods.":["The gods disagree about what is good, so one act can be loved by one god and hated by another. It would be pious and impious at once.","Because nobody can know what the gods love.","Because Euthyphro honours all the gods, so he can’t pick sides."],
"Piety is what all the gods love.":["If the gods love it because it is pious, their love can’t be what makes it pious. So he still hasn’t said what piety is.","Because gods can’t love anything.","Because sacrifices cost money, so piety can’t be about the gods."],
"His people killed my brother.":["Nothing done tonight can undo the past, so revenge can’t ‘make it right’. Only what you do next is in your power.","Because revenge is always illegal in the army.","Because his brother died bravely, so there’s nothing to avenge."],
"I have no choice. My anger":["He has put his anger down before when he judged it right. So the anger doesn’t decide; his judgement does.","Because the emperor will punish him anyway.","Because anger is just a feeling and feelings don’t exist."],
"Politics? That’s men’s business.":["Women marched on Versailles and moved a king, which was politics. One clear case breaks ‘women don’t do politics’.","Because Marie is a fishwife and doesn’t know anything.","Because the march happened in the rain."],
"We need bread, not paper.":["The price of her bread is set by a law, a piece of paper she had no say in. Paper decides bread.","Because rights are more important than food.","Because the price of bread went up from nine to fourteen sous."],
"I don’t choose anything. I’m a waiter.":["He says he chooses nothing, yet he chose to come today and turned down other work. Denying your own choices is bad faith.","Because waiters are badly paid.","Because his cousin owns a bakery, so he must be rich."],
"A waiter is what I am":["A coffee pot is made for one purpose and can’t want anything else. Gaston wishes and draws. A person isn’t fixed by a purpose.","Because coffee pots and waiters both serve coffee.","Because he has worked here for eleven years, so it is his nature."],
"He’s a monster. That’s the headline.":["What people saw was a dull, ordinary official doing paperwork, not a monster. The horror is that ordinary people can do this.","Because newspapers shouldn’t use strong words.","Because the trial lasted for months."],
"Ordinary people like my readers would never":["It took thousands of ordinary people doing their jobs. ‘Ordinary people wouldn’t’ is exactly what the facts disprove.","Because New York readers weren’t in Europe.","Because only Eichmann signed anything."],
"The app is just a program.":["The ‘mere program’ sets his deadlines and cuts his pay. Things act on us too.","Because programs are always badly written.","Because he’s only done the job for two years."],
"There’s nothing I can do.":["He isn’t alone and it isn’t only a machine. Twenty couriers and a company’s rules form a network that can be traced and changed.","Because machines always win.","Because his e-bike is second-hand."],
"The gods punish every wrongdoer":["‘Every’ is broken by a single wrongdoer who lived well and died in peace.","Because the stele was paid for by the temple.","Because Aristides was poor."],
"Everyone who uses Phaidon’s":["One customer who used it and died young breaks ‘everyone’. And the claim comes from the seller.","Because olive oil is bad for you.","Because Phaidon grows his own trees."],
"The plague is punishment":["If neglect caused it, the great sacrifices should have stopped it. Instead it spread tent by tent, like a disease passed between people.","Because Jupiter isn’t real.","Because soldiers never pray."],
"A real emperor never doubts":["The emperor questions his own judgement every night and is still the emperor. Doubt is self-examination, not weakness.","Because the graffiti was written by a bored soldier.","Because he held the Danube."],
"The king rules us by nature":["Children grow up and leave their father’s rule, and nobody asked the people to consent. The ‘natural’ comparison fails.","Because the king lives in the Tuileries.","Because fathers are always kind."],
"All citizens are equal before the law.":["‘All are equal’, yet only tax-paying men may vote. The universal word hides who is left out.","Because the Assembly wrote it.","Because voting isn’t important."],
"Work, Family, Fatherland":["Women want many different lives, and a government is deciding their ‘nature’ for them. No nature fixes what a person must be.","Because posters are propaganda.","Because the poster went up last spring."],
"Nothing we do matters while the war":["The baker’s choice saved a family’s lives. What we do matters, even under occupation.","Because the war will end eventually.","Because a student wrote it."],
"THE BEAST IN THE GLASS BOOTH":["What the court sees is a dull official and hours of timetables, not a beast. Ordinary paperwork made the crime possible.","Because Tel Aviv papers exaggerate.","Because he wears glasses."],
"Orders are orders.":["Some men refused and survived. So obeying was a choice, and choices carry responsibility.","Because soldiers must always be obeyed.","Because the bench is always crowded."],
"Our app does it all.":["An algorithm decides what you see and you can’t change it. That isn’t total control; the app acts on you.","Because apps with adverts are bad.","Because it is free."],
"One hero can save the planet.":["Emissions and change both come from many people and things together. Change looks like a carrier bag, not one hero’s spear.","Because heroes don’t exist.","Because an agency made the poster."]}
import glob
for f in ['athens','rome','paris1791','paris1943','jerusalem','today']:
  p='/home/claude/tp/'+f+'.js';s=open(p).read();n=0
  for k,v in W.items():
    for m in re.finditer(r'(\{\s*"?claim"?\s*:\s*\{\s*"?id"?\s*:\s*"[^"]+"\s*,\s*"?t"?\s*:\s*")'+re.escape(k),s):
      start=m.start();ins='"why":'+json.dumps(v,ensure_ascii=False)+','
      s=s[:start+1]+ins+s[start+1:];n+=1;break
  open(p,'w').write(s);print(f,n)
