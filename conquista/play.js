(function(){
'use strict';
const $=id=>document.getElementById(id),E=window.Expedition,query=new URLSearchParams(location.search);
const lan=!!window.MBX_LOCAL,local=location.protocol==='file:';
const hostLAN=lan&&query.has('criar')&&location.hash;
const code4=x=>String(x||'').toUpperCase().replace(/[^A-Z0-9]/g,'').slice(0,4);
const startCode=code4(query.get('sala'));
let island,s=E.create(),id=0,net=null,host=false,room='',stage='home',panel='',lastView='',scroll=0;
let now=performance.now(),sent=now,drawn=0,needsPaint=true,keys=new Set(),drag,wasMoving=false;
const me=()=>s.players.find(p=>p.id===id),nick=i=>s.players.find(p=>p.id===i)?.bot?'Lume':E.NICKS[i];
const home=p=>(E.villages[p.home]||E.CAMP).name;
const dot=i=>'<i class="dot" style="background:'+E.COLORS[i]+'"></i> ';
const clock=t=>Math.floor(Math.ceil(t)/60)+':'+String(Math.ceil(t)%60).padStart(2,'0');
const btn=(a,title,cl='',n='',disabled=false)=>'<button class="'+cl+'" data-act="'+a+'" data-n="'+n+'" '+(disabled?'disabled':'')+'>'+title+'</button>';
const line=(l,r)=>'<div class="between"><span>'+l+'</span>'+r+'</div>';
const action=(...buttons)=>'<div class="actions">'+buttons.join('')+'</div>';
const title=(heading,over='')=>(over?'<div class="eyebrow">'+over+'</div>':'')+'<h2>'+heading+'</h2>';
const txt=(element,str)=>{const el=$(element);if(el&&el.textContent!==String(str))el.textContent=str};
function html(name,str){
 const el=$(name);
 if(el.prev===str)return;
 el.prev=str;el.innerHTML=str;
}
function setStage(next){
 stage=next;
 for(const box of ['home','waiting','lobby'])$(box).hidden=box!==stage;
 $('shade').hidden=stage==='game';needsPaint=true;
}
function setPanel(next){
 if(panel!==next){resetInput();panel=next;needsPaint=true}
}
function command(a,n,x,z){
 if(stage!=='game'&&stage!=='lobby')return;
 const m={a,n,x,z};
 if(host){E.command(s,id,m);if(a!=='move')net?.broadcast()}
 else net?.act(m);
 needsPaint=true;
}
function roomCode(){
 const alphabet='ABCDEFGHJKMNPQRSTUVWXYZ23456789';
 return Array.from(crypto.getRandomValues(new Uint8Array(4)),n=>alphabet[n%alphabet.length]).join('');
}
function validFrame(frame,mine){
 const integer=(n,min,max)=>Number.isInteger(n)&&n>=min&&n<=max;
 const index=n=>integer(n,0,3);
 if(!frame||!index(mine)||!['lobby','countdown','run','paused','council','done'].includes(frame.phase))return false;
 const {players,owners,pads,winners,vote}=frame;
 if(!Array.isArray(players)||players.length>4||!players.some(p=>p?.id===mine))return false;
 if(!Array.isArray(owners)||owners.length!==7||!owners.every(o=>o===null||index(o)))return false;
 if(!Array.isArray(winners)||!winners.every(index)||!Array.isArray(pads)||pads.length>20||
   !pads.every(p=>p&&index(p.by)&&Number.isFinite(p.x)&&Number.isFinite(p.z)))return false;
 if(vote&&(!index(vote.by)||!Array.isArray(vote.yes)||!vote.yes.every(index)))return false;
 return players.every(p=>p&&index(p.id)&&integer(p.home,-1,6)&&integer(p.way,-1,6)&&
   integer(p.gear,0,2)&&integer(p.style,0,2)&&integer(p.pending,0,3)&&
   Number.isSafeInteger(p.xp)&&Number.isSafeInteger(p.parts)&&
   [p.x,p.z,p.dir,p.boost].every(Number.isFinite)&&Array.isArray(p.skills)&&p.pickups);
}
function begin(mode,code){
 if(!island)return;
 if(mode==='join'&&code.length!==4){$('error').hidden=false;txt('error','Digite as quatro letras ou números da sala.');$('code').focus();return}
 resetInput();net?.close();net=null;host=mode!=='join';id=0;
 const practice=mode==='practice';
 s=E.create(practice);panel='';now=performance.now();
 if(practice){
   room='';setStage('game');command('start');return;
 }
 room=host&&!lan?roomCode():code;
 if(!host&&!local)history.replaceState(null,'',location.pathname+'?sala='+room);
 setStage('waiting');$('retry').hidden=true;
 txt('status',host?'Criando sala…':'Entrando na sala '+room+'…');
 txt('details',lan?'Conectando pela rede local.':'Mantenha a aba aberta. Se não houver resposta em 17 s, você poderá tentar outra vez.');
 function failed(reason){
   if(stage==='game'&&s.phase==='done')return;
   resetInput();setStage('waiting');txt('status','Conexão interrompida');txt('details',reason);$('retry').hidden=false;
 }
 function receive(state,mine=id){
   if(!validFrame(state,mine))return;
   id=mine;s=state;needsPaint=true;
   if(stage==='lobby'&&s.phase!=='lobby')setStage('game');
 }
 try{
   net=roomLink(E,host,room,s,receive,()=>setStage('lobby'),failed);
 }catch(_){failed('Este navegador não conseguiu abrir a sala. Tente o Chrome ou o Edge atualizado.')}
}
function exit(){
 const link=net;net=null;setStage('home');link?.close();
 if(hostLAN){location.replace(location.origin+'/');return}
 if(!local||location.search)history.replaceState(null,'',location.pathname);
 location.reload();
}
function roster(){
 return s.players.map(p=>'<div class="squad"><span>'+dot(p.id)+nick(p.id)+(id===p.id?' · você':'')+'</span><span>'+
 (s.phase==='lobby'?p.id===0?'Criador':p.ready?'Pronto':'Aguardando':(!p.online?'Desconectado · ':p.refuge?'Refúgio · ':'')+E.score(s,p.id)+' / 7')+'</span></div>').join('');
}
function lobby(){
 const ready=s.players.length>1&&s.players.slice(1).every(p=>p.ready);
 const qr=hostLAN?'<div class="row"><img src="/qr/'+encodeURIComponent(location.hash.slice(1))+'" alt="Convite da sala"><small>Leia o QR no celular ou abra '+location.origin+' na mesma rede Wi-Fi.</small></div>':'';
 html('room',title('Sala de competição',lan?'WI-FI LOCAL':'SETE VILAS')+
 '<div class="between"><strong class="code">'+room+'</strong>'+btn('copy','Copiar convite','flat')+'</div>'+qr+
 roster()+'<p>Todos começam com 8 peças. Escolha uma vila no mapa e instale o farol na praça. O criador precisa manter a sala aberta.</p>'+
 action(btn('exit','Sair'),host?btn('start','Começar','primary','',!ready):btn('ready',me().ready?'Cancelar pronto':'Estou pronto','mint'))+
 '<p class="sub" id="copied">Compartilhe o código só com seus amigos. A entrada fecha na largada.</p>');
}
async function copyInvite(){
 const base=lan?location.origin+'/':local?'https://psichaves-sudo.github.io/miniblox/conquista/':location.origin+location.pathname;
 const url=base+'?sala='+room;
 try{await navigator.clipboard.writeText(url);txt('copied','Convite copiado.')}
 catch(_){const field=$('copied');field.style.userSelect='text';field.style.overflowWrap='anywhere';field.textContent=url}
}
const pos=v=>[100+v.x*77/E.R,100+v.z*77/E.R];
const point=(v,r,color,stroke='#252444')=>{
 const [x,y]=pos(v);return '<circle cx="'+x+'" cy="'+y+'" r="'+r+'" fill="'+color+'" stroke="'+stroke+'" stroke-width="2"/>';
};
function map(large){
 let lines='',marks='';
 for(const [a,b] of E.tracks){
   const [x,y]=pos(a),[u,v]=pos(b);
   lines+='<path d="M'+x+' '+y+'L'+u+' '+v+'" stroke="#bfa86b" stroke-width="3"/>';
 }
 for(const v of E.villages){
   const owner=s.owners[v.i],[x,y]=pos(v),color=owner===null?'#fff1c8':E.COLORS[owner];
   marks+=(large?'<g style="cursor:pointer" data-act="route" data-n="'+v.i+'">':'<g>')+point(v,large?13:9,color,me().way===v.i?'#63f1d8':'#252444')+
     (large?'<text x="'+x+'" y="'+(y+4.8)+'" text-anchor="middle" font-size="14" font-weight="900" fill="#19132f">'+(v.i+1)+'</text>':'')+'</g>';
 }
 const players=s.players.filter(p=>!p.refuge&&p.online&&p.id!==id).map(p=>point(p,5,E.COLORS[p.id])).join('');
 return '<svg viewBox="0 0 200 200" aria-hidden="true" xmlns="http://www.w3.org/2000/svg"><circle cx="100" cy="100" r="94" fill="#306558"/>'+lines+point(E.CAMP,8,'#efd477')+marks+players+(me().refuge?'':point(me(),5,E.COLORS[id],'white'))+'</svg>';
}
function routes(p,plan){
 const list=E.villages.map(v=>{
   const o=s.owners[v.i];
   return btn('route','<span>'+(v.i+1)+' · '+v.name+'</span><span class="badge">'+(o===null?'Livre':dot(o)+nick(o))+' · <span id="dist'+v.i+'"></span></span>','between'+(p.way===v.i?' sel':''),v.i);
 }).join('');
 return '<div class="route"><div class="mapbox" id="atlas"></div><div class="list">'+list+'</div></div>'+
 '<small>'+(plan?'A rota começa quando o Conselho acabar.':'Toque em uma vila para ir até lá. Mova-se para cancelar a rota.')+' As caixas douradas das estradas dão peças e XP.</small>';
}
function equipment(p){
 return '<div class="section"><h3>Equipamento · Q</h3><div class="group">'+E.assets.map((item,i)=>btn('gear',item.name+'<span class="desc">'+item.desc+'</span>','tab'+(i===p.gear?' sel':''),i,!!p.job)).join('')+'</div></div>';
}
function talents(p){
 return '<div class="section"><h3>Habilidades · '+p.pending+' guardada'+(p.pending===1?'':'s')+'</h3><div class="group">'+E.talents.map((item,i)=>btn('skill',item.name+'<span class="desc">'+item.desc+'</span>','tab'+(p.skills.includes(i)?' sel':''),i,!p.pending||p.skills.includes(i))).join('')+'</div></div><small>Escolha agora ou depois. Ganhe uma a cada 4 XP, até três.</small>';
}
function menu(p){
 return line(title('Menu rápido','A CORRIDA CONTINUA'),btn('close','Voltar','flat'))+
 '<div class="stack">'+btn('rest','Entrar no Refúgio','mint')+
 '<small>Só você para. Sua obra em andamento é cancelada. Ponto de retorno · '+home(p)+' com seus itens e vilas.</small>'+
 btn('request',s.cooldown?'Nova votação em <span id="cool"></span>':'Pedir pausa para todos','','',!!s.cooldown||!!s.vote||E.connected(s).length<2)+
 '<small>Todos precisam aceitar em 15 s. Um novo pedido fica disponível após 1 min de corrida.</small>'+
 (s.practice?btn('practiceCouncil','Testar Conselho agora'):'')+'</div>'+
 action(btn('build','Pista · 2 peças','','',!!p.job),btn('zoom','Mudar câmera'))+
 '<small>Qualquer jogador que passar pela pista ganha 5 s de impulso. Até 5 pistas por pessoa.</small>'+
 equipment(p)+talents(p)+
 '<div class="section"><h3>Capacete</h3><div class="group">'+['Sol','Neve','Copa'].map((name,i)=>btn('style',name,p.style===i?'sel':'',i,!E.safe(p))).join('')+'</div><small>Personalize nas praças ou no acampamento.</small></div>'+
 '<div class="section"><h3>Placar · '+(s.practice?'Treino':room)+'</h3>'+roster()+'</div>'+
 '<p class="sub">Mova com as setas ou arraste na ilha. M abre o mapa, E instala o farol e B constrói uma pista. Cada conquista é definitiva. Ganha quem tiver mais vilas.</p>'+
 (host&&s.alone?btn('finish','Encerrar com o placar atual','wide'):'')+
 btn('leave','Sair da corrida','flat wide');
}
function overlay(view,p){
 switch(view){
 case 'menu':return menu(p);
 case 'skills':return line(title('Escolha rápida','A CORRIDA CONTINUA'),btn('close','Guardar'))+talents(p);
 case 'map':return line(title('Mapa das vilas','A CORRIDA CONTINUA'),btn('close','Voltar','flat'))+routes(p,false)+
   (p.way>=0?btn('cancel','Parar de andar','wide'):'');
 case 'council':{
   const team=E.party(s),ready=team.filter(q=>q.ready).length;
   return line(title('Conselho dos Construtores','CORRIDA CONGELADA'),'<b class="gold" id="remain"></b>')+
   routes(p,true)+equipment(p)+(p.pending?talents(p):'')+
   '<div class="stack">'+btn('planPad',p.planPad?'Cancelar pista na retomada':'Planejar pista na retomada · 2 peças',p.planPad?'sel':'','',!!p.job||p.parts<2)+
   (p.way>=0?btn('route','Cancelar rota para '+E.villages[p.way].name,'flat',-1):'')+'</div>'+
   action(btn('rest','Refúgio'),btn('ready',(p.ready?'Rever plano':'Estou pronto')+' · '+ready+'/'+team.length,'primary'));
 }
 case 'refuge':return title('Refúgio do Construtor',s.phase==='council'?'CONSELHO · <span id="remain"></span>':'SÓ VOCÊ PAROU')+
   '<div id="refStatus"><div id="refMap"></div><p>Você mantém suas vilas e seus itens. Enquanto estiver aqui, não pode construir nem ganhar peças ou XP.</p></div><small>'+E.count(s)+' de 7 vilas conquistadas · '+(s.phase==='council'?'A corrida está congelada.':'Os outros continuam na ilha.')+'</small>'+
   roster()+'<p>Ponto de retorno · <b class="gold">'+home(p)+'</b> · '+p.parts+' peças · '+p.xp+' XP</p>'+
   action(btn('leave','Sair'),btn('return',s.phase==='council'?'Ir ao Conselho':'Voltar à corrida','mint'));
 case 'paused':return title('Pausa para todos','APROVADA POR UNANIMIDADE')+
   '<p>O relógio, as obras e todos os jogadores estão parados. Qualquer participante pode retomar a partida com uma contagem de 3 segundos.</p>'+
   action(btn('leave','Sair'),btn('resume','Retomar','primary'));
 case 'countdown':return title('<span id="remain"></span>',dot(id)+nick(id)+' · '+(s.time?'RETOMADA':'LARGADA'));
 case 'done':return title(s.winners.length>1?'Empate!':s.winners[0]===id?'Você venceu!':nick(s.winners[0])+' venceu!',s.practice?'FIM DO TREINO':'FIM DA CORRIDA')+
   '<p id="result"></p>'+roster()+'<div class="stack">'+(s.practice?btn('practice','Treinar de novo','primary'):'')+btn('exit','Voltar ao início')+'</div>';
 case 'leave':return title('Sair da corrida?')+'<p>'+(host&&!s.practice?'Como você criou a sala, sair desconecta todos.':'Se precisar de um tempo, você pode usar o Refúgio.')+'</p>'+
   action(btn('close','Voltar'),btn('exit','Sim, sair','danger'));
 default:return '';
 }
}
function viewNow(p){
 if(s.phase==='done'||s.phase==='countdown')return s.phase;
 if(panel==='leave')return panel;
 if(s.phase==='paused')return 'paused';
 if(p.refuge)return 'refuge';
 if(s.phase==='council')return 'council';
 return panel;
}
function paint(){
 needsPaint=false;
 if(stage==='lobby'&&s.phase!=='lobby')setStage('game');
 if(stage!=='game'){
   for(const field of ['vote','hud','modal','labels'])$(field).hidden=true;
   if(stage==='lobby')lobby();
   return;
 }
 const p=me(),v=E.townAt(p);
 if(s.phase!=='run'||p.refuge){if(panel!=='leave')panel=''}
 const view=viewNow(p),plain=!view,side=view==='menu'||view==='skills';
 if(lastView!==view){scroll=0;lastView=view;resetInput()}
 $('hud').hidden=!plain;$('labels').hidden=!plain;
 if(plain){
   html('scores',s.players.map(q=>'<span>'+dot(q.id)+E.score(s,q.id)+'</span>').join('')+'<span class="total">'+E.count(s)+'/7</span>');
   html('stats','<span class="gold">'+p.parts+' peças</span><span class="xp">'+p.xp+' XP</span>'+(p.boost?' ⚡ '+Math.ceil(p.boost)+'s':''));
   txt('clock','Conselho em '+clock(s.meeting));
   html('radar',map(false));
   txt('notice',s.logTime>0?s.log:p.noteTime>0?p.notice:'');
   let task='';
   if(p.job)task=btn('cancel','Instalando · <span id="left"></span> s · Cancelar','primary');
   else if(v&&s.owners[v.i]===null)task=btn('install','Instalar farol em '+v.name+' · '+E.price(p)+' peças (E)','primary');
   else if(p.way>=0)task=btn('cancel',E.villages[p.way].name+' · <span id="metres"></span> m · Parar');
   else if(v)task=btn('map',v.name+' · '+nick(s.owners[v.i])+' · Próxima vila','primary');
   else task=btn('map',!E.count(s)&&p.found===0?'Escolha sua primeira vila':'Escolher destino','primary');
   html('task',task);
   if(p.job)txt('left',Math.max(0,p.job.left).toFixed(1).replace('.',','));
   if(p.way>=0)txt('metres',Math.ceil(E.dist(p,E.villages[p.way])));
   html('quick',btn('cycle',E.assets[p.gear].name,'','',!!p.job)+(p.pending?btn('skills','Habilidades +'+p.pending,'mint'):''));
 }
 $('vote').hidden=!s.vote;
 if(s.vote){
   const yes=s.vote.yes.includes(id);
   html('vote',nick(s.vote.by)+' pediu pausa · <span id="ttl"></span> s<br>'+s.vote.yes.length+'/'+E.connected(s).length+' aprovaram'+
     (yes?'<div class="row">'+btn('no','Cancelar voto')+'</div>':'<div class="row">'+btn('yes','Aceitar','mint')+btn('no','Recusar')+'</div>'));
   txt('ttl',Math.ceil(s.vote.ttl));
 }
 $('modal').hidden=!view;
 if(!view)return;
 const prev=$('modal').firstElementChild;
 if(prev&&prev.dataset.view===view)scroll=prev.scrollTop;
 $('modal').className=side?'side':view;
 html('modal','<section class="card" data-view="'+view+'">'+overlay(view,p)+'</section>');
 if(prev!==$('modal').firstElementChild)$('modal').firstElementChild.scrollTop=scroll;
 if($('refMap'))html('refMap',map(false));
 if($('atlas')){
   html('atlas',map(true));
   for(const v of E.villages)txt('dist'+v.i,Math.round(E.dist(v,p))+' m');
 }
 txt('remain',Math.max(1,Math.ceil(s.timer))+(s.phase==='council'?' s':''));
 txt('cool',Math.ceil(s.cooldown)+' s');
 txt('result',s.result||'');
}
function labels(p){
 if($('labels').hidden)return;
 let markup='';
 for(const q of s.players){
   if(q.id===p.id||!q.online||q.refuge||E.dist(q,p)<1.1)continue;
   const pt=island.project(q.x,q.z);
   if(pt.ok)markup+='<span class="tag" style="left:'+Math.round(pt.x)+'px;top:'+Math.round(pt.y)+'px">'+dot(q.id)+nick(q.id)+'</span>';
 }
 html('labels',markup);
}
function act(a,n){
 switch(a){
 case 'create':case 'practice':return begin(a,startCode);
 case 'retry':return begin(host?'create':'join',room);
 case 'copy':return copyInvite();
 case 'exit':return exit();
 case 'close':return setPanel('');
 case 'map':case 'menu':case 'skills':case 'leave':return setPanel(panel===a?'':a);
 case 'zoom':island.toggleZoom();return setPanel('');
 case 'yes':case 'no':return command('vote',a==='yes');
 case 'cycle':return command('gear',(me().gear+1)%3);
 case 'route':case 'cancel':case 'request':case 'build':case 'rest':case 'practiceCouncil':case 'install':
   setPanel('');break;
 case 'skill':if(panel==='skills')setPanel('');break;
 }
 command(a,n);
}
$('join').onsubmit=e=>{e.preventDefault();begin('join',code4($('code').value))};
$('code').oninput=e=>{e.target.value=code4(e.target.value)};
document.addEventListener('click',e=>{
 const b=e.target.closest('[data-act]');
 if(!b||b.disabled)return;
 const button=b.closest('#radar')||b;
 act(button.dataset.act,Number(button.dataset.n));paint();
});
function resetInput(){
 keys.clear();drag=null;$('stick').hidden=true;
 if(wasMoving){wasMoving=false;command('move',0,0,0)}
}
function movement(){
 if(stage!=='game'||s.phase!=='run'||me()?.refuge||panel)return;
 const x=(drag?.x||0)+Number(keys.has('d')||keys.has('arrowright'))-Number(keys.has('a')||keys.has('arrowleft'));
 const z=(drag?.z||0)+Number(keys.has('s')||keys.has('arrowdown'))-Number(keys.has('w')||keys.has('arrowup'));
 const moving=!!(x||z);
 if(moving||wasMoving)command('move',0,x,z);
 wasMoving=moving;
}
document.addEventListener('keydown',e=>{
 if(stage!=='game'||e.ctrlKey||e.altKey||e.metaKey)return;
 const k=e.key.toLowerCase(),view=viewNow(me());
 if(k==='escape'&&!e.repeat){if(panel||!view)setPanel(panel?'':'menu');return}
 if(view&&view!=='map'&&view!=='council')return;
 if(!view&&['w','s','a','d','arrowup','arrowdown','arrowleft','arrowright'].includes(k)){
   e.preventDefault();if(!e.repeat){keys.add(k);movement()}return;
 }
 if(e.repeat)return;
 if(/^[1-7]$/.test(k))act('route',+k-1);
 else if(k==='m'&&view!=='council')act('map');
 else if(k==='q')act('cycle');
 else if(!view&&k==='e')act('install');
 else if(!view&&k==='b')act('build');
});
document.addEventListener('keyup',e=>{if(keys.delete(e.key.toLowerCase()))movement()});
const canvas=$('world');
canvas.onpointerdown=e=>{
 if(stage!=='game'||drag)return;
 if(panel){setPanel('');return}
 if(viewNow(me()))return;
 canvas.setPointerCapture(e.pointerId);
 drag={id:e.pointerId,startX:e.clientX,startY:e.clientY,x:0,z:0};
 $('stick').hidden=false;$('stick').style.left=e.clientX-45+'px';$('stick').style.top=e.clientY-45+'px';
 $('stick').firstElementChild.style.transform='none';
};
canvas.onpointermove=e=>{
 if(!drag||drag.id!==e.pointerId)return;
 const x=e.clientX-drag.startX,z=e.clientY-drag.startY,d=Math.hypot(x,z),f=d<6?0:1/Math.max(30,d);
 drag.x=x*f;drag.z=z*f;$('stick').firstElementChild.style.transform='translate('+drag.x*26+'px,'+drag.z*26+'px)';
};
canvas.onlostpointercapture=()=>{drag=null;$('stick').hidden=true;movement()};
addEventListener('blur',resetInput);
document.addEventListener('visibilitychange',()=>{
 resetInput();
 if(document.hidden&&stage==='game'&&s.phase==='run'&&!me().refuge)command('rest');
});
addEventListener('pagehide',()=>net?.close());
function step(){
 const t=performance.now();let d=Math.min(1.5,(t-now)/1000);now=t;
 if(stage==='game'&&host){
   while(d>0){const delta=Math.min(.05,d);E.tick(s,delta);d-=delta}
 }
 if(t-sent>=90){
   sent=t;
   if(host&&(stage==='game'||stage==='lobby'))net?.broadcast();
   needsPaint=true;
 }
}
function frame(t){
 if(needsPaint)paint();
 const home=stage!=='game',frozen=s.phase!=='run';
 if(t-drawn>(home?66:frozen?49:15)){
   const dt=Math.min(.1,(t-drawn)/1000);drawn=t;
   island.render(s,me(),home?t/1000:s.time,dt,home,frozen);
   if(!home)labels(me());
 }
 requestAnimationFrame(frame);
}
if(!lan&&!local&&'serviceWorker' in navigator)navigator.serviceWorker.register('../sw.js').catch(()=>{});
if(lan){
 $('create').hidden=!hostLAN;$('classic').hidden=true;txt('network','Somente na mesma rede Wi-Fi');
}
if(local)$('classic').href='https://psichaves-sudo.github.io/miniblox/';
try{island=createIsland(canvas,E)}
catch(err){console.error(err);$('error').hidden=false;txt('error','Não foi possível iniciar o cenário 3D. Ative a aceleração gráfica do navegador e recarregue.');return}
setInterval(step,25);setInterval(movement,95);requestAnimationFrame(frame);
if(hostLAN)begin('create',startCode);
else if(startCode.length===4){$('code').value=startCode;begin('join',startCode)}
else if(query.get('treino')==='1')begin('practice');
})();