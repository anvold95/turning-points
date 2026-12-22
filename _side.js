// ---- extra philosophers: merged into the era before anything else reads it ----
(function(){for(const s of ERA.side||[]){ERA.npcs.push({id:s.id,who:s.who,x:s.x,z:s.z,rot:s.rot||0});(ERA.custom=ERA.custom||{})[s.id]={file:s.file,h:s.h||1.45,who:s.who,hue:s.hue,sink:s.sink,rig:s.rig,wear:s.wear,scale:s.scale};
  ERA.who=ERA.who||{};ERA.who[s.who]=s.name;ERA.npcof=ERA.npcof||{};ERA.npcof[s.who]=s.id;(ERA.names=ERA.names||{})[s.id]=s.name;Object.assign(ERA.nodes,s.nodes);ERA.cards=Object.assign(ERA.cards||{},s.cards||{})}})();
