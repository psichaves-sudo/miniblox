const assert=require('node:assert/strict')
const E=require('./rules.js').Expedition
const time=(s,t)=>{for(let i=0;i<Math.round(t*20);i++)E.tick(s,.05)}
const act=(s,id,a,n)=>E.command(s,id,{a,n})
function race(players=2){
 const s=E.create()
 for(let i=1;i<players;i++){E.connect(s);act(s,i,'ready')}
 act(s,0,'start');time(s,3)
 assert.equal(s.phase,'run')
 return s
}
{
 const s=race(4)
 assert.equal(E.connect(s),null)
 assert.equal(new Set(s.players.map(p=>p.parts)).size,1)
 assert.ok(E.villages.every(v=>Math.abs(E.dist(v,E.CAMP)-E.R)<.01))
 act(s,1,'route',0);act(s,2,'route',1);time(s,30)
 act(s,1,'install');time(s,2);act(s,1,'rest')
 const p=s.players[1],before=[p.parts,p.xp,p.pending,p.x,p.z]
 act(s,2,'install');time(s,5)
 assert.equal(s.owners[1],2);assert.equal(s.owners[0],null)
 for(const a of ['build','skill','route','install','gear','style'])act(s,1,a,1)
 time(s,85)
 assert.deepEqual(before,[p.parts,p.xp,p.pending,p.x,p.z])
 const q=s.players[2]
 assert.equal(q.home,1)
 act(s,2,'style',2);assert.equal(q.style,2)
 act(s,2,'route',3);time(s,6);act(s,2,'rest');act(s,2,'return')
 assert.equal(E.dist(q,E.villages[1]),0)
 assert.equal(s.owners[1],2)
 assert.equal(p.x,0)
 console.log('Refúgio e retomada OK')
}
{
 const s=race(3)
 act(s,0,'request');act(s,1,'vote',true);time(s,1)
 assert.equal(s.phase,'run')
 act(s,2,'vote',false);assert.equal(s.vote,null)
 act(s,1,'request');assert.equal(s.vote,null)
 time(s,61);act(s,2,'request');time(s,16);assert.equal(s.phase,'run')
 assert.equal(s.vote,null);time(s,46)
 act(s,0,'request');act(s,1,'vote',true);act(s,2,'vote',true)
 assert.equal(s.phase,'paused')
 const at=s.time;time(s,30);assert.equal(s.time,at)
 act(s,1,'resume');time(s,3);assert.equal(s.phase,'run')
 console.log('Votação, recusa, prazo, unanimidade OK')
}
{
 const s=race(3)
 act(s,1,'rest');time(s,299);assert.equal(s.phase,'run')
 time(s,1);assert.equal(s.phase,'council')
 act(s,0,'route',2);act(s,2,'gear',2)
 time(s,29);assert.equal(s.phase,'council')
 assert.equal(s.players[0].x,0)
 time(s,1);assert.equal(s.phase,'countdown')
 time(s,4);assert.equal(s.phase,'run')
 assert.notEqual(s.players[0].x,0)
 time(s,299);assert.equal(s.phase,'council')
 act(s,2,'ready');assert.equal(s.phase,'council');act(s,0,'ready')
 assert.equal(s.phase,'countdown')
 console.log('Conselho aos 300 e 600 s, 30 s e todos prontos OK')
}
{
 const s=race(2)
 act(s,0,'route',1);act(s,1,'route',1);time(s,31)
 act(s,0,'install');act(s,1,'install');time(s,6)
 assert.equal(s.owners[1],null)
 act(s,1,'gear',2);act(s,0,'install');act(s,1,'install');time(s,4)
 assert.equal(s.owners[1],1)
 act(s,0,'install');time(s,6);assert.equal(s.owners[1],1)
 E.disconnect(s,1);assert.ok(E.resumePlayer(s,1))
 assert.equal(s.players[1].refuge,true);act(s,1,'return')
 act(s,0,'build');assert.ok(s.pads.length>0)
 act(s,0,'skill',2);assert.equal(E.price(s.players[0]),5)
 console.log('Empates, ferramentas, habilidades, reconexão e construção OK')
}
{
 const s=race(2)
 for(let i=0;i<7;i++){
   const id=i<4?0:1
   act(s,id,'route',i);time(s,37);act(s,id,'install');time(s,5)
   assert.equal(s.owners[i],id)
 }
 assert.deepEqual(s.winners,[0]);assert.equal(s.phase,'done')
 console.log('Placar final e sete conquistas OK')
}
{
 const s=race(4)
 const p=s.players[0]
 act(s,0,'route',4);time(s,30);act(s,0,'install');time(s,1)
 const left=p.job.left
 act(s,3,'rest');act(s,1,'request');act(s,0,'vote',true);act(s,2,'vote',true)
 assert.equal(s.phase,'run')
 act(s,3,'vote',true);assert.equal(s.phase,'paused')
 time(s,100);assert.equal(p.job.left,left)
 act(s,0,'rest');assert.equal(p.refuge,false)
 act(s,2,'resume');time(s,3)
 s.meeting=.05;time(s,.05);assert.equal(s.phase,'council')
 act(s,0,'route',5);act(s,2,'planPad');act(s,2,'route',6)
 time(s,12);assert.equal(s.pads.length,0);assert.equal(p.job.left,left-.05)
 for(const i of [0,1,2])act(s,i,'ready')
 time(s,3.1);assert.equal(s.pads.length,1);assert.equal(s.players[2].parts,6)
 time(s,4.9);assert.equal(s.owners[4],0)
 assert.equal(p.way,5);assert.equal(s.players[2].parts,8);assert.equal(s.players[2].found,1)
 console.log('Obra protegida na pausa e no Conselho, pista preparada e retomada OK')
}
{
 const s=race()
 E.disconnect(s,1);time(s,91)
 assert.equal(E.resumePlayer(s,1),false);assert.equal(s.alone,true)
 act(s,0,'finish');assert.deepEqual(s.winners,[0,1])
 const t=E.create(true)
 act(t,0,'start');time(t,3);act(t,0,'rest')
 time(t,360);assert.equal(t.phase,'done')
 assert.deepEqual(t.winners,[1])
 console.log('Prazo de reconexão, empate final e treino completo do Lume OK')
}
