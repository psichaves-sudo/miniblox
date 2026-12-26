// Somente o criador da sala executa as regras. O token de retorno nunca entra no placar.
window.roomLink=function(E,host,code,state,receive,opened,failed){
 'use strict';
 const protocol=1, name='mbx-ilha-'+code.toLowerCase(),key='mbx-ilha-'+code;
 const channels=new Map(),tokens=new Map();
 const options={debug:0,pingInterval:5000,config:{iceServers:[
   {urls:'stun:stun.cloudflare.com:3478'},{urls:'stun:stun.l.google.com:19302'}]}};
 const peer=host?new Peer(name,options):new Peer(options);
 let closed=false,ready=false,client,last=Date.now(),lastPing=0;
 const launch=setTimeout(()=>fail('A conexão demorou. Confira o código e se o criador está com a sala aberta. Tente a mesma rede Wi-Fi.'),17000);
 function fail(reason){if(!closed){close();failed(reason)}}
 function close(){
   if(closed)return;
   closed=true;clearTimeout(launch);clearInterval(watch);
   if(client)send(client,{kind:'leave'});
   peer.destroy();
 }
 function send(c,data){
   if(c?.open&&!(c.dataChannel?.bufferedAmount>131072)){
     try{c.send(data)}catch(_){}
   }
 }
 function broadcast(){
   if(!host||closed)return;
   for(const [c,entry] of channels)if(entry.id!=null)send(c,{kind:'frame',state});
 }
 function drop(c){
   const entry=channels.get(c);channels.delete(c);
   if(entry?.id!=null&&!closed){E.disconnect(state,entry.id);broadcast()}
   if(c.open)c.close();
 }
 function admit(c,entry,msg){
   let id;
   if(msg.version!==protocol)return reject('Versões diferentes. Atualize o jogo nos dois aparelhos.');
   if(state.phase==='lobby')id=E.connect(state)?.id;
   else if(typeof msg.token==='string'){
     for(const [i,t] of tokens)if(t===msg.token){
       const previous=Array.from(channels).find(([conn,item])=>conn!==c&&item.id===i);
       if(previous)drop(previous[0]);
       if(E.resumePlayer(state,i))id=i;
       break;
     }
   }
   if(!id)return reject(state.phase==='lobby'?'Sala lotada. O limite é de quatro jogadores.':'A corrida já começou ou o prazo de retorno acabou.');
   entry.id=id;
   const token=Array.from(crypto.getRandomValues(new Uint32Array(4)),x=>x.toString(16).padStart(8,'0')).join('');
   tokens.set(id,token);
   send(c,{kind:'joined',id,token,state});broadcast();
   function reject(message){
     entry.rejected=true;send(c,{kind:'reject',message});setTimeout(()=>drop(c),350);
   }
 }
 function incoming(c){
   if(channels.size>=8){c.close();return}
   const entry={t:Date.now(),budget:40,reset:Date.now()+1000};channels.set(c,entry);
   c.on('close',()=>drop(c));c.on('error',()=>drop(c));
   c.on('data',msg=>{
     if(closed||entry.rejected||!channels.has(c)||!msg||typeof msg!=='object')return;
     const now=Date.now();entry.t=now;
     if(now>=entry.reset){entry.reset=now+1000;entry.budget=40}
     if(--entry.budget<0)return;
     if(entry.id==null){
       if(msg.kind==='hello')admit(c,entry,msg);
       return;
     }
     if(msg.kind==='leave')return drop(c);
     if(msg.kind==='act'){
       E.command(state,entry.id,msg);
       if(msg.a!=='move')broadcast();
     }
   });
 }
 function join(){
   const c=client=peer.connect(name,{reliable:true,serialization:'json'});
   c.on('open',()=>{
     let token='';try{token=sessionStorage.getItem(key)||''}catch(_){}
     send(c,{kind:'hello',version:protocol,token});
   });
   c.on('data',msg=>{
     if(!msg||closed)return;
     last=Date.now();
     if(msg.kind==='reject')return fail(String(msg.message).slice(0,120));
     if(msg.kind==='joined'&&!ready){
       try{sessionStorage.setItem(key,String(msg.token))}catch(_){}
       clearTimeout(launch);ready=true;opened();receive(msg.state,msg.id);
     }else if(msg.kind==='frame'&&ready)receive(msg.state);
   });
   c.on('close',()=>fail('O criador saiu ou a conexão caiu. Se a sala continua aberta, tente voltar em até 90 s.'));
   c.on('error',()=>fail('Falha na conexão direta. Tente usar o mesmo Wi-Fi do criador.'));
 }
 const watch=setInterval(()=>{
   if(closed)return;
   const now=Date.now();
   if(peer.disconnected&&!peer.destroyed){try{peer.reconnect()}catch(_){}}
   if(!ready)return;
   if(host){
     for(const [c,entry] of channels)if(now-entry.t>12000)drop(c);
   }else{
     if(now-last>14000)return fail('Sem resposta da sala. Se o criador ainda estiver conectado, tente voltar em até 90 s.');
     if(now-lastPing>1500){lastPing=now;send(client,{kind:'ping'})}
   }
 },1000);
 if(host)peer.on('connection',incoming);
 peer.on('open',()=>{
   if(ready||client||closed)return;
   if(!host)return join();
   clearTimeout(launch);ready=true;opened();
 });
 peer.on('error',error=>{
   if(ready)return;
   const note={'peer-unavailable':'Sala não encontrada. Confira se os dois abriram Competição e se o código está certo.',
     'unavailable-id':'Este código já está em uso. Tente criar outra sala.'};
   fail(note[error.type]||'O serviço de salas não respondeu. Confira a internet ou tente outra rede.');
 });
 return {close,broadcast,act:m=>send(client,{...m,kind:'act'})};
};
