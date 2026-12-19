"""Everyday life per era: money, things to buy (d = a drink you sit down with, w = clothes you can wear), and the
inner voice that speaks when you do something to someone. Writes one ` life:{…},` line into each era file. Re-runnable."""
import json,re,os
R=os.path.join(os.path.dirname(os.path.abspath(__file__)),'..')
L={
'athens':dict(game="knucklebones",coin="drachmas",voiceName="The Socratic question",local="a chiton like theirs",
 goods=[["a loaf of barley bread",1,""],["a cup of watered wine",1,"d"],["a handful of figs",1,""],["a plain Athenian chiton",4,"w"],["a little jar of olive oil",2,""],["a clay cup",2,""]],
 voice=dict(hit="Is it worse to suffer a wrong, or to do one? You just answered.",steal="If you would be ashamed for the whole agora to see it, what does that tell you it is?",bribe="A juror you bought has not been persuaded. So what exactly have you won?",give="A gift asks for nothing back. Did yours?",push="Was that an argument? It felt like the opposite of one.",sorry="To know you were wrong, and say so. That is where it starts.")),
'liang':dict(game="liubo",coin="bronze coins",voiceName="The sprouts",local="a hemp robe like theirs",
 goods=[["a bowl of millet",1,""],["a cup of hot tea",1,"d"],["a hemp robe",4,"w"],["a bundle of silk thread",3,""],["a roasted sweet potato",1,""]],
 voice=dict(hit="The sprout of compassion was there. You stepped on it.",steal="‘What profits me?’ That was the king’s question too.",bribe="Buy a minister and you have taught him to ask: what profits me?",give="That was the sprout. Tend it.",push="Even a small cruelty is practice.",sorry="Shame at a wrong is one of the four sprouts. It is growing.")),
'rome':dict(game="dice",coin="sesterces",voiceName="The inner citadel",local="a soldier’s cloak",
 goods=[["a hard biscuit",1,""],["a cup of sour wine",1,"d"],["a soldier’s wool cloak",4,"w"],["a strip of clean linen",2,""],["a handful of olives",1,""]],
 voice=dict(hit="He did not hurt you. Your judgement did, and then your hand.",steal="What is not good for the hive is not good for the bee.",bribe="A bought loyalty holds until the next purse.",give="Do it, and don’t look round to see who noticed.",push="You were made to work with him, like two hands.",sorry="The best revenge is not to be like that. Start with yourself.")),
'cordoba':dict(game="tables (nard)",coin="dirhams",voiceName="Reason",local="a Córdoban robe",
 goods=[["a honey pastry",1,""],["a glass of mint tea",1,"d"],["a Córdoban robe",4,"w"],["a sheet of fine paper",2,""],["a pomegranate",1,""]],
 voice=dict(hit="A blow proves nothing. It is not even a bad argument.",steal="You know what the law says about this, and what reason says. They agree.",bribe="Persuasion you paid for is rhetoric at its cheapest.",give="Generosity needs no proof.",push="Force is what is left when you have run out of premises.",sorry="To correct an error is the whole use of reason.")),
'konigsberg':dict(game="dice at the coffee house",coin="groschen",voiceName="The moral law",local="a Prussian coat",
 goods=[["a rye roll",1,""],["a cup of coffee",1,"d"],["a plain Prussian coat",4,"w"],["a pinch of snuff",2,""],["a marzipan sweet",1,""]],
 voice=dict(hit="You used a person as a thing that was in your way.",steal="Could you will a world where everyone takes what they please? There would be nothing left to own.",bribe="You treated his judgement as something with a price, not a dignity.",give="From duty, or to be seen? Only you can know.",push="Would you make that a law for everyone? Including for those bigger than you?",sorry="You owed that. It was not a kindness, it was his due.")),
'paris1791':dict(game="dice at the wine shop",coin="sous",voiceName="Rights for all",local="a tricolour cockade and jacket",
 goods=[["a heel of bread",1,""],["a cup of chocolate",1,"d"],["a jacket with a tricolour cockade",4,"w"],["a printed pamphlet",2,""],["an apple",1,""]],
 voice=dict(hit="If they may be struck for speaking, so may you.",steal="Rights for all means hers too. Including the right to her own purse.",bribe="The old regime bought voices as well.",give="Equality can look like this.",push="The strong pushing the weak. Wasn’t that what the revolution was against?",sorry="A citizen can say: I was wrong.")),
'paris1943':dict(game="dice under the table",coin="francs",voiceName="Freedom",local="a grey Paris coat",
 goods=[["a slice of grey bread",1,""],["a cup of ersatz coffee",1,"d"],["a worn grey coat",4,"w"],["a cigarette",2,""],["a boiled turnip",1,""]],
 voice=dict(hit="Nobody made you. That was you, choosing.",steal="‘Times are hard’ is an excuse, and you picked it yourself.",bribe="You made his freedom into a thing you could buy.",give="You chose that too. Remember it.",push="No nature did that. You did.",sorry="You own it. That is the opposite of bad faith.")),
'jerusalem':dict(game="shesh-besh",coin="lirot",voiceName="Stop and think",local="a white shirt like the locals",
 goods=[["a sesame bagel",1,""],["a glass of black coffee",1,"d"],["a white short-sleeved shirt",4,"w"],["today’s newspaper",2,""],["an orange",1,""]],
 voice=dict(hit="Stop, and think what you are doing. That is all of it.",steal="Could you live with the one who did that? You will have to.",bribe="‘Everyone does it’ is how it always starts.",give="A small thing, done with thought.",push="Thoughtlessness has a way of using elbows.",sorry="You stopped and thought. Late, but you did.")),
'today':dict(game="dice",coin="coins",voiceName="Who pays?",local="a second-hand jacket",
 goods=[["a cinnamon bun",1,""],["a flat white",1,"d"],["a second-hand jacket",4,"w"],["a bike light",2,""],["an apple",1,""]],
 voice=dict(hit="Someone always pays for the easy way. This time you saw their face.",steal="Somebody’s comfort, somebody else’s cost. Whose was this?",bribe="A meeting you bought is not a town deciding.",give="Small, real, and nobody had to pay for it.",push="Count everyone in the room. Even the ones in your way.",sorry="Repair counts. It always did.")),
}
for k,v in L.items():
    v['goods']=[g for g in v['goods'] if g[2]!='c']+[['a hooded cloak',5,'c']]
    p=os.path.join(R,k+'.js');s=open(p).read();line=' life:'+json.dumps(v,ensure_ascii=False,separators=(',',':'))+',\n'
    if re.search(r'^ life:\{.*\},\n',s,flags=re.M):s=re.sub(r'^ life:\{.*\},\n',lambda m:line,s,flags=re.M)
    else:
        a=' citizens:{';assert s.count(a)==1,(k,s.count(a));s=s.replace(a,line+a)
    open(p,'w').write(s);print(k,'life ok')
