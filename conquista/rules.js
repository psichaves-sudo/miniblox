// Simulação do anfitrião. Os clientes enviam intenções, nunca posição, saldo ou pontuação.
(function (root) {
'use strict';
const R = 210, TAU = Math.PI*2, CAMP = {x:0,z:0,name:'Acampamento'};
const NAMES=['Jade','Aurora','Cedro','Duna','Coral','Neve','Íris'];
const COLORS=['#26b8ff','#ff6b57','#b48aff','#ffcc33'];
const NICKS=['Azul','Coral','Violeta','Ouro'];
const COST=6, RANGE=4.6, TIME=300, BREAK=30;
const villages=NAMES.map((name,i)=>({name,x:R*Math.sin(i*TAU/7),z:-R*Math.cos(i*TAU/7),i}));
const dist=(a,b)=>Math.hypot(a.x-b.x,a.z-b.z);
const clamp=(x,a,b)=>Math.max(a,Math.min(b,x));
const townAt=p=>villages.find(v=>dist(p,v)<=RANGE);
const stops=[CAMP,...villages];
const safe=p=>stops.some(v=>dist(p,v)<=8);
const score=(s,id)=>s.owners.filter(o=>o===id).length;
const road=(a,b,t)=>({x:a.x+(b.x-a.x)*t,z:a.z+(b.z-a.z)*t});
const crates=[],tracks=[];
for (const [i,v] of villages.entries()){
  const w=villages[(i+1)%7];
  for(const [a,b,n] of [[CAMP,v,5],[v,w,4]]){
    tracks.push([a,b]);
    for(let j=1;j<=n;j++)crates.push(road(a,b,j/(n+1)));
  }
}
const assets=[
  {name:'Botas',desc:'Corra 18% mais rápido.'},
  {name:'Ímã',desc:'Pegue caixas a até 10 m.'},
  {name:'Chave',desc:'Instale faróis em 3 s, em vez de 5 s.'}
];
const talents=[
  {name:'Passo leve',desc:'Ganhe 8% de velocidade.'},
  {name:'Coleta',desc:'Cada caixa rende uma peça extra.'},
  {name:'Engenharia',desc:'Cada farol custa uma peça a menos.'}
];
const price=p=>COST-Number(p.skills.includes(2));
const rate=p=>(6.3*(p.gear===0?1.18:1)*(p.skills.includes(0)?1.08:1)*(p.boost>0?1.6:1));
const installTime=p=>p.gear===2?3:5;
const count=s=>s.owners.filter(n=>n!==null).length;
const connected=s=>s.players.filter(p=>p.online);
const party=s=>connected(s).filter(p=>!p.refuge);
const player=(id,bot=false)=>({id,bot,online:true,ready:bot,refuge:false,home:-1,
 x:0,z:0,dir:0,moving:false,way:-1,gear:0,style:0,parts:8,xp:0,
 skills:[],pending:0,boost:0,found:0,pickups:{},job:null,notice:'',noteTime:0});
function create(practice=false){
  const s={phase:'lobby',practice,players:[player(0)],owners:Array(7).fill(null),pads:[],
    time:0,timer:0,meeting:TIME,vote:null,cooldown:0,log:'',logTime:0,winners:[],round:1};
  if(practice)s.players.push(player(1,true));
  return s;
}
const tell=(p,m)=>{p.notice=m;p.noteTime=3};
const say=(s,m)=>{s.log=m;s.logTime=3.6};
const controls=new WeakMap();
function stop(p,clear=true){
  controls.delete(p); p.moving=false;
  if(clear)p.way=-1;
}
function rest(p) {
  stop(p);p.refuge=true;p.planPad=false;p.onPad=false;p.job=null;p.ready=false;p.boost=0;
  const v=villages[p.home]||CAMP;p.x=v.x;p.z=v.z;
}
function grant(p,n){
  if(p.refuge||!p.online)return;
  const last=Math.floor(p.xp/4);p.xp+=n;
  if(Math.floor(p.xp/4)>last&&p.pending+p.skills.length<talents.length)p.pending++;
}
function connect(s){
  if(s.phase!=='lobby'||s.players.length>=4)return null;
  const id=[1,2,3].find(i=>!s.players.some(p=>p.id===i));
  if(id==null)return null;
  const p=player(id);s.players.push(p);return p;
}
function disconnect(s,id){
  const p=s.players.find(p=>p.id===id);
  if(!p)return;
  if(s.phase==='lobby'){s.players=s.players.filter(q=>q.id!==id);return}
  if(s.phase==='done')return;
  p.online=false;rest(p);p.absent=0;s.vote=null;
  say(s,NICKS[id]+' perdeu a conexão. Há 90 s para voltar.');
}
function resumePlayer(s,id){
  const p=s.players.find(x=>x.id===id);
  if(!p||p.online||p.absent>=90||s.phase==='done')return false;
  p.online=true;p.absent=0;s.vote=null;say(s,NICKS[id]+' voltou ao refúgio.');return true;
}
function finish(s,reason){
  s.phase='done';s.vote=null;s.result=reason;
  const best=Math.max(...s.players.map(p=>score(s,p.id)));
  s.winners=s.players.filter(p=>score(s,p.id)===best).map(p=>p.id);
  for(const p of s.players){stop(p);p.job=null}
}
function council(s){
  s.phase='council';s.timer=BREAK;s.vote=null;s.meeting=TIME;
  for(const p of s.players){p.ready=p.bot;stop(p,false)}
}
function countdown(s,seconds){
  s.phase='countdown';s.timer=seconds;s.vote=null;
  for(const p of s.players){p.ready=false;stop(p,false)}
}
function settleVote(s){
  if(s.vote&&connected(s).every(p=>s.vote.yes.includes(p.id))){
    s.phase='paused';s.vote=null;
    for(const p of s.players)stop(p,false);
  }
}
function command(s,id,m){
  const p=s.players.find(p=>p.id===id);
  if(!p||!p.online||s.phase==='done'||!m||typeof m!=='object')return;
  const a=m.a,n=m.n,valid=Number.isInteger(n),play=s.phase==='run',plan=s.phase==='council';
  if(s.phase==='lobby'){
    if(a==='ready'&&p.id!==0)p.ready=!p.ready;
    if(a==='start'&&id===0&&s.players.length>=2&&s.players.every(x=>x.online&&(x.id===0||x.ready)))countdown(s,3);
    return;
  }
  if(a==='finish'&&s.alone&&p.id===0){finish(s,'Os demais jogadores saíram.');return}
  if(a==='practiceCouncil'&&s.practice&&play&&!p.refuge){council(s);return}
  if(a==='rest'&&!p.refuge&&s.phase!=='paused'){
    rest(p);tell(p,'Você está no refúgio.');return;
  }
  if(a==='resume'&&s.phase==='paused'){countdown(s,3);return}
  if(a==='vote'&&play&&s.vote&&typeof n==='boolean'){
    if(!n){s.vote=null;say(s,'Pausa recusada. A corrida continua.');return}
    if(!s.vote.yes.includes(id))s.vote.yes.push(id);
    settleVote(s);return;
  }
  if(a==='return'&&p.refuge&&(play||plan)){
    p.refuge=false;p.ready=false;tell(p,'De volta a '+(villages[p.home]||CAMP).name);return;
  }
  if(p.refuge)return;
  if(a==='request'&&play&&!s.vote&&!s.cooldown&&connected(s).length>=2){
    s.vote={by:id,yes:[id],ttl:15};s.cooldown=60;return;
  }
  if(a==='ready'&&plan){
    p.ready=!p.ready;
    if(party(s).length&&party(s).every(q=>q.ready))countdown(s,3);
    return;
  }
  if(!play&&!plan)return;
  if(a==='gear'&&valid&&assets[n]&&!p.job){p.gear=n;return}
  if(a==='skill'&&valid&&talents[n]&&p.pending>0&&!p.skills.includes(n)){
    p.skills.push(n);p.pending--;tell(p,talents[n].name+' ativado');return;
  }
  if(a==='route'&&valid&&n>=-1&&n<7){
    stop(p);p.way=n;if(plan)p.ready=false;
    if(!plan&&n>=0&&p.job&&p.job.i!==n)p.job=null;
    return;
  }
  if(plan&&a==='planPad'&&!p.job){p.planPad=!p.planPad;p.ready=false;return}
  if(!play)return;
  if(a==='move'&&Number.isFinite(m.x)&&Number.isFinite(m.z)){
    const l=Math.hypot(m.x,m.z);
    if(l<.05){controls.delete(p);return}
    if(!Number.isFinite(l))return;
    controls.set(p,{x:m.x/Math.max(1,l),z:m.z/Math.max(1,l),ttl:.48});
    p.way=-1;p.job=null;return;
  }
  if(a==='style'&&valid&&n>=0&&n<3&&safe(p)){p.style=n;return}
  if(a==='cancel'){p.job=null;stop(p);return}
  if(a==='install'&&!p.job){
    const v=townAt(p);
    if(!v||s.owners[v.i]!==null)return tell(p,'Escolha uma praça livre.');
    const cost=price(p);
    if(p.parts<cost)return tell(p,'Faltam '+(cost-p.parts)+' peças. Procure caixas douradas.');
    stop(p);p.job={i:v.i,left:installTime(p),total:installTime(p),cost};return;
  }
  if(a==='build'&&!p.job){
    if(p.parts<2)return tell(p,'Você precisa de 2 peças.');
    if(s.pads.some(x=>dist(x,p)<6))return tell(p,'Afaste-se 6 m da outra pista.');
    if(s.pads.filter(x=>x.by===p.id).length>=5)return tell(p,'Limite de 5 pistas atingido.');
    p.parts-=2;s.pads.push({x:p.x,z:p.z,by:p.id});
    p.boost=5;tell(p,'Pista montada! Impulso de 5 s para quem passar.');return;
  }
}
function advance(s,p,dt){
  const move=controls.get(p),v=p.job?null:villages[p.way];
  let x=0,z=0;
  if(move){
    move.ttl-=dt;x=move.x;z=move.z;
    if(move.ttl<=0)controls.delete(p);
  }else if(v){
    const d=dist(v,p);
    if(d<2.15){p.way=-1;tell(p,s.owners[v.i]===null?'Praça livre · Instale seu farol':'Esta vila já tem farol.')}
    else{x=(v.x-p.x)/d;z=(v.z-p.z)/d}
  }
  p.moving=!!(x||z);
  if(p.moving){
    p.dir=Math.atan2(x,z);const step=dt*rate(p);
    p.x+=x*step;p.z+=z*step;
    const r=Math.hypot(p.x,p.z);
    if(r>R+23){p.x*=(R+23)/r;p.z*=(R+23)/r}
  }
  if(p.boost>0)p.boost=Math.max(0,p.boost-dt);
  if(!p.onPad&&s.pads.some(t=>dist(p,t)<2.6)){p.boost=5;p.onPad=true}
  if(p.onPad&&!s.pads.some(t=>dist(p,t)<4))p.onPad=false;
  for(let i=0;i<crates.length;i++){
    if(p.pickups[i]>s.time||dist(p,crates[i])>(p.gear===1?10:3.5))continue;
    p.pickups[i]=s.time+75;const n=p.skills.includes(1)?3:2;
    p.parts+=n;p.found++;grant(p,1);tell(p,'+'+n+' peças · +1 XP');
  }
  const town=townAt(p);
  if(town&&s.owners[town.i]===p.id)p.home=town.i;
}
function bot(s,p){
  if(p.job||p.way!==-1||p.refuge)return;
  const here=townAt(p);
  if(here&&s.owners[here.i]===null&&p.parts>=price(p)){command(s,p.id,{a:'install'});return}
  const list=villages.filter(v=>s.owners[v.i]===null).sort((a,b)=>dist(a,p)-dist(b,p));
  if(list.length)p.way=s.time<1?3:list[0].i;
}
function tick(s,dt){
  if(s.phase==='done'||s.phase==='lobby')return;
  for(const p of s.players)if(!p.online)p.absent+=dt;
  if(connected(s).length===1&&!s.players.some(p=>!p.online&&p.absent<90)) {
    // The remaining player may finish the map or close with the actual score.
    s.alone=true;
  } else s.alone=false;
  if(s.phase==='paused')return;
  if(s.phase==='council'&&party(s).length&&party(s).every(q=>q.ready)){countdown(s,3);return}
  if(s.phase==='countdown'||s.phase==='council'){
    s.timer=Math.max(0,s.timer-dt);
    if(s.timer<=1e-7){
      if(s.phase==='council')countdown(s,3);
      else{s.phase='run';s.timer=0;say(s,'Corrida valendo!')}
    }
    return;
  }
  s.time+=dt;s.meeting-=dt;
  s.cooldown=Math.max(0,s.cooldown-dt);
  s.logTime=Math.max(0,s.logTime-dt);
  if(s.vote){
    s.vote.ttl-=dt;
    if(s.vote.ttl<1e-7){s.vote=null;say(s,'Sem unanimidade. A corrida continua.')}
    else if(s.practice&&s.vote.ttl<=13){s.vote.yes.push(1);settleVote(s);if(s.phase==='paused')return}
  }
  for(const p of s.players){
    p.noteTime=Math.max(0,p.noteTime-dt);
    if(p.refuge||!p.online)continue;
    if(p.planPad){p.planPad=false;command(s,p.id,{a:'build'})}
    if(p.bot)bot(s,p);
    advance(s,p,dt);
    if(p.job)p.job.left-=dt;
  }
  const claims=s.players.filter(p=>p.job&&p.job.left<1e-7).sort((a,b)=>a.job.left-b.job.left);
  for (const p of claims){
    const job=p.job;
    if(!job||p.refuge||s.owners[job.i]!==null)continue;
    const ties=claims.filter(q=>q.job?.i===job.i&&Math.abs(q.job.left-job.left)<1e-7);
    if(ties.length>1){for(const q of ties){q.job=null;tell(q,'Chegada simultânea! Instale de novo.')}continue}
    if(p.parts>=job.cost&&dist(p,villages[job.i])<=RANGE){
      s.owners[job.i]=p.id;p.home=job.i;p.parts-=job.cost;grant(p,4);
      say(s,(p.bot?'Lume':NICKS[p.id])+' conquistou '+villages[job.i].name+'!');
      for(const q of s.players)if(q.job?.i===job.i)q.job=null;
    }
  }
  if(count(s)===7)finish(s,'As sete vilas têm faróis.');
  else if(s.meeting<=1e-7)council(s);
}
root.Expedition={create,connect,disconnect,resumePlayer,tick,command,finish,player,
 villages,tracks,crates,assets,talents,CAMP,R,price,rate,installTime,dist,townAt,safe,score,count,party,connected,COLORS,NICKS};
})(typeof window==='undefined'?module.exports:window);
