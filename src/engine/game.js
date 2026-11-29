import * as T from 'three';
import {makeMesh,lighting,dispose,sound} from './world';
const el=id=>document.getElementById(id);
function boot(project){
 document.title=project.menu.title;
 const r=new T.WebGLRenderer({antialias:true});r.setPixelRatio(Math.min(devicePixelRatio,2));r.shadowMap.enabled=true;el('view').append(r.domElement);
 const world=new T.Scene();world.background=new T.Color('#404756');lighting(world);
 const camera=new T.PerspectiveCamera(50,1,.05,180),root=new T.Group();world.add(root);
 let active,player,props,objects=[],updates=[],running=false,vy=0,ground=false,yaw=.5,pitch=.52,customCamera=false,pendingScene=null;
 let firstPerson=project.viewMode==='first';
 const keys={},stick={x:0,y:0},saveKey='f3d.slot.'+project.id,touch=matchMedia('(pointer:coarse)').matches;
 const msg=t=>{el('message').textContent=t;setTimeout(()=>el('message').textContent='',2800)};
 const snapshot=()=>({scene:active.id,objects:objects.map(m=>({id:m.userData.id,position:m.position.toArray(),rotation:m.rotation.toArray().slice(0,3),scale:m.scale.toArray(),visible:m.visible})),yaw,pitch,firstPerson});
 function save(){try{localStorage.setItem(saveKey,JSON.stringify(snapshot()));msg('已保存到槽位 1')}catch{msg('浏览器存储不可用')}}
 function setup(id,saved){
 active=project.scenes.find(s=>s.id===id||s.name===id)||project.scenes[0];dispose(root);root.clear();updates=[];objects=[];customCamera=false;
 for(const o of active.objects){const m=makeMesh(o);root.add(m);objects.push(m);const v=saved?.objects.find(p=>p.id===o.id);if(v){m.position.fromArray(v.position);m.rotation.set(...v.rotation);m.scale.fromArray(v.scale);m.visible=v.visible}if(o.type==='player'){player=m;props=o;m.traverse(part=>part.layers.set(1))}}
 for(const o of active.objects.filter(o=>o.script?.trim())){const m=objects.find(m=>m.userData.id===o.id);
 const api={move:(x,y,z)=>m.position.add(new T.Vector3(x,y,z)),scale:(x,y=x,z=x)=>m.scale.set(x,y,z),show:()=>m.visible=true,hide:()=>m.visible=false,camera:(x,y,z)=>{customCamera=true;camera.position.set(x,y,z);camera.lookAt(player.position)},follow:()=>customCamera=false,scene:id=>pendingScene=id,sound,save};
 try{const fn=new Function('api','return (dt)=>{'+o.script+'\n}')(api);updates.push({fn,name:o.name})}catch(e){msg(o.name+' · '+e.message)}}
 vy=0;ground=false;firstPerson=saved?.firstPerson??firstPerson;yaw=saved?.yaw??.5;pitch=saved?.pitch??(firstPerson?.05:.52);camera.layers.enable(1);
 camera.position.set(12,10,16);camera.lookAt(0,0,0);
 }
 function menu(paused=false){running=false;if(document.pointerLockElement===r.domElement)document.exitPointerLock();el('perspective').hidden=true;for(const k in keys)keys[k]=false;stick.x=stick.y=0;el('touch').hidden=el('pause').hidden=el('hud').hidden=true;const m=el('menu');m.hidden=false;m.replaceChildren();const h=document.createElement('h1');h.textContent=project.menu.title;m.append(h);
 const btn=(t,fn)=>{const b=document.createElement('button');b.textContent=t;b.onclick=fn;m.append(b)};
 if(paused){btn('返回游戏',play);btn('保存进度',save);btn('主菜单',()=>menu())}else{btn(project.menu.start,()=>{firstPerson=project.viewMode==='first';setup(project.scenes[0].id);play()});let slot;try{slot=JSON.parse(localStorage.getItem(saveKey))}catch{}if(slot)btn(project.menu.resume,()=>{setup(slot.scene,slot);play()})}}
 function switchView(){firstPerson=!firstPerson;customCamera=false;pitch=firstPerson?0:.52;el('perspective').textContent=firstPerson?'第一人称':'第三人称';if(!firstPerson&&document.pointerLockElement===r.domElement)document.exitPointerLock()}
 el('perspective').onclick=switchView;
 function play(){el('perspective').hidden=false;el('perspective').textContent=firstPerson?'第一人称':'第三人称';el('menu').hidden=true;el('pause').hidden=el('hud').hidden=false;el('touch').hidden=!touch;running=true;window.focus()}
 for(const u of project.ui){const s=document.createElement('span');s.textContent=u.text;Object.assign(s.style,{left:u.x+'%',top:u.y+'%',fontSize:u.size+'px',color:u.color});el('hud').append(s)}
 function jump(){if(running&&ground){vy=Math.sqrt(2*(props.gravity||16)*(props.jump??2));ground=false;sound('jump')}}
 onkeydown=e=>{keys[e.code]=true;if(e.code==='KeyV'&&!e.repeat&&running)switchView();if(e.code==='Space'){e.preventDefault();jump()}if(e.code==='Escape'&&running)menu(true)};onkeyup=e=>keys[e.code]=false;onblur=()=>{if(running)menu(true)};
 el('pause').onclick=()=>menu(true);el('jump').onpointerdown=jump;
 const pad=el('stick');function joy(e){const b=pad.getBoundingClientRect();let x=(e.clientX-b.left-50)/40,y=(e.clientY-b.top-50)/40;const l=Math.max(1,Math.hypot(x,y));stick.x=x/l;stick.y=y/l;pad.firstChild.style.transform='translate('+stick.x*30+'px,'+stick.y*30+'px)'}
 pad.onpointerdown=e=>{pad.setPointerCapture(e.pointerId);joy(e)};pad.onpointermove=e=>{if(pad.hasPointerCapture(e.pointerId))joy(e)};pad.onlostpointercapture=()=>{stick.x=stick.y=0;pad.firstChild.style.transform=''};
 r.domElement.onpointerdown=e=>{r.domElement.setPointerCapture(e.pointerId);if(running&&firstPerson&&e.pointerType==='mouse')r.domElement.requestPointerLock?.()?.catch(()=>{})};r.domElement.onpointermove=e=>{if(running&&(r.domElement.hasPointerCapture(e.pointerId)||document.pointerLockElement===r.domElement)){yaw-=e.movementX*.009;pitch=T.MathUtils.clamp(pitch+e.movementY*.006,firstPerson?-1.48:.18,firstPerson?1.48:1.22)}};
 function resize(){r.setSize(innerWidth,innerHeight);camera.aspect=innerWidth/innerHeight;camera.updateProjectionMatrix()}onresize=resize;resize();
 setup(project.scenes[0].id);el('touch').hidden=true;
 if(project.menu.splash){el('menu').textContent='made with F3D engine';setTimeout(()=>menu(),900)}else menu();
 let last=performance.now();const ray=new T.Raycaster(),down=new T.Vector3(0,-1,0);
 r.setAnimationLoop(now=>{const dt=Math.min(.04,(now-last)/1000);last=now;if(running){
 const x=(Number(!!keys.KeyD)-Number(!!keys.KeyA)+stick.x),z=(Number(!!keys.KeyS)-Number(!!keys.KeyW)+stick.y);const v=new T.Vector3(x,0,z);if(v.length()>1)v.normalize();v.applyAxisAngle(new T.Vector3(0,1,0),yaw);const solids=objects.filter(m=>m!==player&&m.visible);
 if(v.lengthSq()){ray.set(player.position.clone().add(new T.Vector3(0,.55,0)),v.clone().normalize());ray.far=.2+props.speed*dt;if(!ray.intersectObjects(solids,true).length)player.position.addScaledVector(v,props.speed*dt);player.rotation.y=Math.atan2(v.x,v.z)}
 ray.far=100;ray.set(player.position.clone().add(new T.Vector3(0,.28,0)),down);const floor=ray.intersectObjects(solids,true)[0]?.point.y??-100;vy-=(props.gravity||16)*dt;player.position.y+=vy*dt;if(vy<=0&&player.position.y<=floor){player.position.y=floor;vy=0;ground=true}else ground=false;if(player.position.y< -12){player.position.fromArray(props.position);vy=0}
 if(firstPerson&&!customCamera){camera.layers.disable(1);camera.position.copy(player.position);camera.position.y+=1.32*player.scale.y;camera.rotation.order='YXZ';camera.rotation.set(-pitch,yaw,0)}else camera.layers.enable(1);
 if(!customCamera&&!firstPerson){const p=player.position;camera.position.set(p.x+Math.sin(yaw)*7*Math.cos(pitch),p.y+1+7*Math.sin(pitch),p.z+Math.cos(yaw)*7*Math.cos(pitch));camera.lookAt(p.x,p.y+.9,p.z)}
 for(const u of updates){try{u.fn(dt)}catch(e){msg(u.name+' · '+e.message);u.fn=()=>{}}}if(pendingScene){const id=pendingScene;pendingScene=null;setup(id)}
 }r.render(world,camera)});
}
if(window.F3D_PROJECT)boot(window.F3D_PROJECT);else if(parent!==window){window.addEventListener('message',function receive(e){if(e.source===parent&&e.data?.f3d){window.removeEventListener('message',receive);boot(e.data.f3d)}});parent.postMessage('f3d-ready','*')}
