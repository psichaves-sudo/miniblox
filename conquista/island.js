// A ilha é montada com blocos agrupados por região e renderizados em instâncias.
window.createIsland=function(canvas,E){
 const T=THREE,pi=Math.PI,ta=2*pi,scene=new T.Scene(),cam=new T.PerspectiveCamera(44,1,.2,150);
 const renderer=new T.WebGLRenderer({canvas,antialias:true,powerPreference:'high-performance'});
 renderer.outputEncoding=T.sRGBEncoding;
 scene.background=new T.Color('#b8eaff');scene.fog=new T.Fog('#ace4f1',36,104);
 scene.add(new T.HemisphereLight(0xfffbed,0xafb5d6,.77));
 const sun=new T.DirectionalLight(0xfff1db,.62);sun.position.set(-22,50,27);scene.add(sun);
 for(const node of scene.children)if(node.isLight)node.layers.enable(1);
 renderer.autoClear=false;
 const mat=new T.MeshLambertMaterial(),unit=new T.BoxGeometry(1,1,1),stud=new T.CylinderGeometry(.5,.5,1,12);
 const basic=new T.MeshBasicMaterial();
 const shadow=new T.MeshBasicMaterial({color:0x152443,opacity:.20,transparent:true,depthWrite:false});
 const disc=new T.CircleGeometry(1,16);disc.rotateX(-pi/2);
 const lump=new T.Object3D(),ink=new T.Color(),tmp=new T.Vector3();
 const groups=new Map(),batches=new Map();
 const tower=[],chests=[],people=new Map(),pads=[];
 let seed=83,zoom=1,initialized=false;
 const rnd=()=>((seed=Math.imul(1664525,seed)+1013904223>>>0)/4294967296);
 function box(x,y,z,w,h,d,c,rotation=0,type=0){
   const key=Math.floor(x/34)+','+Math.floor(z/34)+'/'+type;
   if(!batches.has(key))batches.set(key,{type,list:[],x:Math.floor(x/34)*34+17,z:Math.floor(z/34)*34+17});
   batches.get(key).list.push([x,y,z,w,h,d,c,rotation]);
 }
 function pack(){
   for(const [key,b] of batches){
     const inst=new T.InstancedMesh([unit,stud,disc,unit][b.type],[mat,mat,shadow,basic][b.type],b.list.length);
     b.list.forEach(([x,y,z,w,h,d,c,r],i)=>{
       lump.position.set(x,y,z);lump.rotation.y=r;lump.scale.set(w,h,d);lump.updateMatrix();
       inst.setMatrixAt(i,lump.matrix);if(b.type!==2)inst.setColorAt(i,ink.set(c).convertSRGBToLinear());
     });
     inst.frustumCulled=false;scene.add(inst);groups.set(key,{obj:inst,x:b.x,z:b.z,type:b.type});
   }
   batches.clear();
 }
 const matMap=new Map();
 function part(g,x,y,z,w,h,d,color,kind=0){
   const key=kind+color;
   if(!matMap.has(key))matMap.set(key,kind===2?shadow:kind===3?new T.MeshBasicMaterial({color:new T.Color(color).convertSRGBToLinear()}):new T.MeshLambertMaterial({color:new T.Color(color).convertSRGBToLinear()}));
   const piece=new T.Mesh([unit,stud,disc,unit][kind],matMap.get(key));
   piece.position.set(x,y,z);piece.scale.set(w,h,d);g.add(piece);return piece;
 }
 function group(x,z,y=0){
   const g=new T.Group();scene.add(g);g.position.set(x,y,z);return g;
 }
 function baseTexture(){
   const a=document.createElement('canvas');a.width=a.height=256;
   const ctx=a.getContext('2d');ctx.fillStyle='#82c85c';ctx.fillRect(0,0,256,256);
   for(let y=16;y<256;y+=32)for(let x=16;x<256;x+=32){
     ctx.fillStyle='rgba(32,80,46,.32)';ctx.beginPath();ctx.arc(x+1,y+2,7,0,ta);ctx.fill();
     ctx.fillStyle='#a2df72';ctx.beginPath();ctx.arc(x-1,y-1,7,0,ta);ctx.fill();
     ctx.fillStyle='#86ca5e';ctx.beginPath();ctx.arc(x,y,7,0,ta);ctx.fill();
   }
   const t=new T.CanvasTexture(a);t.wrapS=t.wrapT=T.RepeatWrapping;t.repeat.set(62,62);t.encoding=T.sRGBEncoding;
   const ground=new T.Mesh(new T.CircleGeometry(E.R+26,144),new T.MeshLambertMaterial({map:t}));
   ground.rotation.x=-pi/2;scene.add(ground);
   const sea=new T.Mesh(new T.PlaneGeometry(1000,1000),new T.MeshLambertMaterial({color:0x1896ad}));
   sea.position.y=-1;sea.rotation.x=-pi/2;scene.add(sea);
 }
 baseTexture();
 for(let i=0;i<164;i++){
   const a=i*ta/164;box(235*Math.sin(a),-1.7,235*Math.cos(a),11,3,5,'#ba8560',a);
   const r=241+rnd()*18;box(r*Math.sin(a),-.96,r*Math.cos(a),rnd()*5+1,.12,.3,'#99effa',a);
 }
 for(const [a,b] of E.tracks){
   const yaw=Math.atan2(b.x-a.x,b.z-a.z),len=E.dist(a,b),n=Math.ceil(len/3),u=Math.cos(yaw),v=-Math.sin(yaw);
   for(let i=0;i<n;i++){
     const x=a.x+(b.x-a.x)*(i+.5)/n,z=a.z+(b.z-a.z)*(i+.5)/n;
     box(x,.012,z,5.2,.065,len/n+.04,i%3===0?'#efbb71':'#e9af69',yaw);
     for(const side of [-1,1]){
       const k=2.78*side;box(x+k*u,.04,z+k*v,.36,.13,len/n,'#f9d88a',yaw);
       if(i%3===1)box(x+k*1.25*u,.23,z+k*1.25*v,.54,.45,.54,'#e9e2be');
     }
     if(i%2===0)box(x,.059,z,.34,.04,.55,'#fff0b9',yaw);
   }
 }
 function house(x,z,yaw,roof,variant){
   function block(u,y,v,w,h,d,c,kind=0){
     box(x+u*Math.cos(yaw)+v*Math.sin(yaw),y,z-u*Math.sin(yaw)+v*Math.cos(yaw),w,h,d,c,yaw,kind);
   }
   block(.38,.07,-.42,3.75,1,3.05,'',2);
   block(0,1.6,0,4.8,3.2,4.1,variant?'#ffe6b4':'#fff7dc');
   block(0,.32,0,5,.64,4.25,'#a6745e');
   for(const side of [-1,1]){
     block(2.25*side,1.9,2.08,.35,3,.3,'#90604c');
     block(1.4*side,1.85,2.13,1.03,1.16,.16,'#485577');
     block(1.4*side,1.85,2.27,.73,.89,.15,'#ffdc6d',3);
     block(1.4*side,1.22,2.31,1.19,.18,.39,'#95513a');
   }
   block(0,1.17,2.18,1.3,2.34,.22,'#774233');block(.34,1.14,2.32,.16,.16,.12,'#f1cf38');
   block(0,3.2,0,5.6,.34,4.9,'#724437');
   for(let k=0;k<5;k++)block(0,3.56+k*.38,0,5.54-k*.98,.43,4.66,roof);
   block(-1.3,5.02,-1,.62,1.85,.65,'#84575a');block(-1.3,6,-1,.82,.25,.85,'#ffecd3');
   if(variant)for(let k=-3;k<=3;k++)block(k*.69,2.67,2.62,.7,.27,1.1,k%2?'#fff6d4':roof);
 }
 const tones=['#209a84','#df6042','#518946','#e48736','#ef596d','#4088cd','#8967e5'];
 function light(x,z){
   box(x,1.4,z,.24,2.8,.24,'#513b51');
   box(x,2.77,z,.73,.85,.73,'#fff5ac',0,3);
   box(x,3.26,z,.93,.17,.93,'#3b3762');
   box(x,2.32,z,.74,.16,.74,'#3b3762');
 }
 function beacon(v){
   const g=group(v.x,v.z,.29);
   part(g,0,1.81,0,1.3,3.6,1.3,'#fbf4da');part(g,0,3.05,0,2.1,.38,2.1,'#343554');
   const cap=part(g,0,3.78,0,1.52,1.06,1.52,'#fff',3);
   const band=part(g,0,2.35,0,1.49,.76,1.49,'#fff');
   part(g,0,4.48,0,2.13,.35,2.13,'#343554');part(g,0,4.88,0,1.4,.47,1.4,'#ffce4d');
   const shaft=part(g,0,13,0,.22,17,.22,'#fff',3);
   const marker=part(g,0,1.63,0,.7,.7,.7,'#fff09b',3);marker.rotation.z=pi/4;
   tower.push({g,cap,band,shaft,marker,id:-2,all:g.children.slice(0,-1)});
 }
 for(const [i,v] of E.villages.entries()){
   for(let j=-3;j<=3;j++)box(v.x+j*1.54,.093,v.z,1.53,.12,Math.abs(j)>2?7.6:10.65,j%2?'#ffdda2':'#ffe6b8');
   for(let k=0;k<3;k++)box(v.x,.22+k*.15,v.z,3.55-k*.6,.22,3.55-k*.6,k===1?tones[i]:'#fff2c0');
   for(const k of [-1,1]){
     house(v.x+k*8.7,v.z-7.5,-k*.52,tones[i],k===1);
     house(v.x+k*10,v.z+6.5,-k*1.8,tones[(i+1)%7],k===-1);
     light(v.x+k*4.75,v.z+4);light(v.x+k*4.75,v.z-4);
   }
   beacon(v);
 }
 for(let i=0;i<7;i++){
   const a=ta*(i+.5)/7;light(7.4*Math.sin(a),-7.4*Math.cos(a));
   const x=13.5*Math.sin(a),z=-13.5*Math.cos(a);
   if(i!==3)house(x,z,-a,'#447fd5',i%2);
 }
 for(let k=-4;k<=4;k++)box(k*1.25,.08,0,1.24,.1,Math.abs(k)>3?6.2:10.7,k%2?'#fbc576':'#ffe29e');
 for(const c of E.crates){
   const g=group(c.x,c.z,.2);
   part(g,0,.54,0,1.25,1.04,1.05,'#cd6d17');part(g,0,1,0,1.41,.4,1.16,'#ffcf30');
   part(g,0,.65,0,.3,1.21,1.25,'#fff4a8',3);
   for(const k of [-1,1])part(g,k*.4,1.29,0,.31,.19,.31,'#ffd740',1);
   part(g,0,-.11,0,1,1,.75,'',2);chests.push(g);
 }
 function tree(x,z,large=false){
   const h=(large?1.55:.76)+rnd()*.73;
   const foliage=['#3c9951','#2d935e','#59a33d','#6bb939','#31887e'][Math.floor(rnd()*5)];
   box(x+.48,.057,z-.3,h*1.95,1,h*1.57,'',0,2);
   box(x,1.31*h,z,.75*h,2.62*h,.75*h,'#89553b');
   box(x,2.8*h,z,3*h,1.55*h,3*h,foliage);
   box(x,4*h,z,2*h,1.04*h,2*h,foliage);
   box(x,4.64*h,z,.92*h,.29*h,.92*h,'#91cf61');
 }
 function onRoad(x,z){
   for(const [a,b] of E.tracks){
     const dx=b.x-a.x,dz=b.z-a.z;
     const f=Math.min(1,Math.max(0,((x-a.x)*dx+(z-a.z)*dz)/(dx*dx+dz*dz)));
     if((a.x+dx*f-x)**2+(a.z+dz*f-z)**2<23)return true;
   }return false;
 }
 for(let i=0;i<3400;i++){
   const a=rnd()*ta,r=Math.sqrt(rnd())*233,x=r*Math.sin(a),z=r*Math.cos(a);
   if(r<17||onRoad(x,z)||E.villages.some(v=>Math.hypot(x-v.x,z-v.z)<15))continue;
   if(i%4===0){
     const h=rnd()+.25;box(x,h*.44,z,h*2,h,h*1.25,'#8d9c97',a);
     box(x,h,z,h*1.34,h*.44,h*.82,'#bac2b5',a);
   }else tree(x,z,i%10===0);
 }
 for(let i=0;i<6400;i++){
   const a=rnd()*ta,r=Math.sqrt(rnd())*235,x=r*Math.sin(a),z=r*Math.cos(a);
   if(r<8||onRoad(x,z)||E.villages.some(v=>Math.hypot(x-v.x,z-v.z)<7))continue;
   box(x,.17,z,.24,.35,.25,i%6?'#4a9e46':i%5?'#ffda44':'#ff8597',a);
 }
 pack();
 function runner(id,style){
   const color=E.COLORS[id],g=group(0,0);
   const body=new T.Group();g.add(body);
   part(g,.13,.19,-.07,.71,1,.54,'',2);
   const legs=[],arms=[];
   for(const k of [-1,1]){
     const leg=new T.Group();leg.position.set(k*.217,.99,0);body.add(leg);
     part(leg,0,-.34,0,.4,.69,.47,'#313b75');part(leg,0,-.64,.08,.43,.21,.61,'#20284a');legs.push(leg);
     const arm=new T.Group();arm.position.set(k*.601,1.68,0);body.add(arm);
     part(arm,0,-.26,0,.32,.66,.49,color);part(arm,0,-.72,.04,.32,.34,.38,'#ffd46c');arms.push(arm);
   }
   part(body,0,1.405,0,.92,.94,.59,color);
   part(body,0,1.31,-.36,.72,.76,.27,'#684530');part(body,0,1.55,-.52,.73,.19,.09,'#edb956');
   part(body,0,1.5,.31,.25,.23,.08,'#fff5b6',3);
   part(body,0,2.19,0,.83,.74,.72,'#ffcd61');
   for(const k of [-1,1])part(body,k*.18,2.22,.372,.077,.12,.04,'#312535');
   part(body,0,2.05,.372,.19,.047,.04,'#743d30');
   const hat=['#ffc627','#faf0dd','#523879'][style];
   part(body,0,2.61,0,.94,.31,.82,hat);part(body,0,2.48,.09,1,.12,.98,hat);
   if(style===2)part(body,0,2.99,0,.7,.49,.7,hat);
   else part(body,0,2.81,0,.41,.16,.41,hat,1);
   part(body,0,2.57,0,.98,.11,.86,color);
   return {g,body,legs,arms,style};
 }
 const ring=new T.Mesh(new T.RingGeometry(.88,1.03,28),new T.MeshBasicMaterial({color:0xfff7b3,side:T.DoubleSide}));
 ring.rotation.x=-pi/2;scene.add(ring);
 const camAt=new T.Vector3(),look=new T.Vector3();
 function size(){
   const w=innerWidth,h=innerHeight;cam.aspect=w/h;cam.updateProjectionMatrix();
   renderer.setPixelRatio(Math.min(devicePixelRatio||1,w<920?1.35:1.6));renderer.setSize(w,h,false);
 }
 addEventListener('resize',size);size();
 function render(s,me,t,dt,home,still){
   const focus=home?{x:E.villages[0].x+3,z:E.villages[0].z-1}:me;
   const f=1-Math.exp(-dt*13);
   if(!initialized||home||Math.hypot(camAt.x-focus.x,camAt.z-focus.z)>14)camAt.set(focus.x,0,focus.z);
   else camAt.lerp(tmp.set(focus.x,0,focus.z),f);
   initialized=!home;
   if(home){
     const offset=innerWidth>790?Math.min(3.15,innerWidth/innerHeight*1.8):0;
     cam.position.set(camAt.x+4,10,camAt.z+19);look.set(camAt.x+offset,1.1,camAt.z);
   }else{
     const v=zoom*(cam.aspect<.88?1.1:1);
     cam.position.set(camAt.x,18*v,camAt.z+13*v);look.set(camAt.x,0,camAt.z-1.4);
   }
   cam.lookAt(look);cam.updateMatrixWorld();
   for(const b of groups.values()){
     b.obj.visible=Math.abs(b.x-camAt.x)<(home?80:60*zoom)&&Math.abs(b.z-camAt.z)<(home?90:56*zoom);
   }
   chests.forEach((g,i)=>{
     g.visible=!home&&E.dist(g.position,me)<48&&!(me.pickups[i]>s.time);
   });
   tower.forEach((v,i)=>{
     v.g.visible=E.dist(v.g.position,focus)<75;
     if(!v.g.visible)return;
     const id=home?0:s.owners[i];
     if(v.id!==id){
       v.id=id;for(const piece of v.all)piece.visible=id!==null;
       v.marker.visible=id===null;
       if(id!==null){
         const c=E.COLORS[id];
         for(const piece of [v.cap,v.band,v.shaft]){if(!piece.userData.unique){piece.material=piece.material.clone();piece.userData.unique=true}piece.material.color.set(c).convertSRGBToLinear()}
       }
     }
     v.marker.rotation.y=t*1.8;v.marker.position.y=1.76+Math.sin(t*2)*.22;
   });
   s.pads.forEach((pad,i)=>{
     if(!pads[i]){
       const g=group(pad.x,pad.z,.22);
       part(g,0,0,0,3,.21,3,'#38345f');
       for(const d of [-1,0,1])part(g,0,.13,d*.78,2.56,.06,.39,E.COLORS[pad.by],3);
       pads.push(g);
     }
   });
   const active=new Set();
   for(const p of s.players){
     active.add(p.id);
     let o=people.get(p.id);
     if(!o||o.style!==p.style){
       if(o)scene.remove(o.g);o=runner(p.id,p.style);people.set(p.id,o);o.fresh=true;
     }
     const hero=home&&p.id===0;
     o.g.visible=hero||(!home&&!p.refuge&&p.online&&E.dist(p,me)<48&&(p.id===me.id||E.dist(p,me)>1.1));
     if(!o.g.visible)continue;
     const layer=!home&&me.id===p.id?1:0;
     if(o.layer!==layer){o.g.traverse(node=>node.layers.set(layer));o.layer=layer}
     const x=hero?-1.55:p.x,z=hero?focus.z+5:p.z;
     if(o.fresh||home||E.dist({x,z},o.g.position)>9)o.g.position.set(x,0,z);
     else if(!still)o.g.position.lerp(tmp.set(x,0,z),1-Math.exp(-dt*22));
     o.fresh=home;
     const a=hero?.28:p.dir;
     o.body.rotation.y+=Math.atan2(Math.sin(a-o.body.rotation.y),Math.cos(a-o.body.rotation.y))*(home?1:f);
     const sw=p.moving&&!home?Math.sin(t*15)*.76:0;
     o.legs[0].rotation.x=sw;o.legs[1].rotation.x=-sw;
     o.arms[0].rotation.x=p.job?-1.32+.4*Math.sin(t*12):-sw;
     o.arms[1].rotation.x=p.job?-1.28:sw;
     o.body.position.y=.04+Math.abs(sw)*.15;
     if(p.id===me.id)ring.position.set(o.g.position.x,.27,o.g.position.z);
   }
   for(const [id,o] of people)if(!active.has(id))o.g.visible=false;
   ring.visible=!home&&!me.refuge;
   renderer.clear();
   cam.layers.set(0);renderer.render(scene,cam);
   if(!home&&!me.refuge){
     const bg=scene.background;scene.background=null;
     renderer.clearDepth();cam.layers.set(1);renderer.render(scene,cam);
     scene.background=bg;cam.layers.set(0);
   }
 }
 return {render,toggleZoom(){zoom=zoom>1?1:1.65},project(x,z,y=3.5){
   tmp.set(x,y,z).project(cam);return {x:(tmp.x+1)*innerWidth/2,y:(1-tmp.y)*innerHeight/2,ok:tmp.z<1&&tmp.z>-1};
 }};
};
