import {createGameUi} from './gameUi';
import {inventory} from './inventory';
import * as T from 'three';
import {makeMesh,lighting,dispose,sound} from './world';
const el=id=>document.getElementById(id);
function boot(project){
 document.title=project.menu.title;
 const r=new T.WebGLRenderer({antialias:true});r.setPixelRatio(Math.min(devicePixelRatio,2));r.shadowMap.enabled=true;el('view').append(r.domElement);
 const world=new T.Scene();world.background=new T.Color('#404756');lighting(world);
 const camera=new T.PerspectiveCamera(50,1,.05,180),root=new T.Group();world.add(root);
 let active,player,props,objects=[],updates=[],running=false,vy=0,ground=false,yaw=.5,pitch=.52,customCamera=false,pendingScene=null;
 let locked=!!project.lockPerspective;
 let firstPerson=project.viewMode==='first';
 const keys={},stick={x:0,y:0},saveKey='f3d.slot.'+project.id,touch=matchMedia('(pointer:coarse)').matches;
 let messageTimer;const msg=(text,ms=2800)=>{clearTimeout(messageTimer);el('message').textContent=String(text);messageTimer=setTimeout(()=>el('message').textContent='',Math.max(0,ms))};
 const popup=document.createElement('dialog'),body=document.createElement('p'),ok=document.createElement('button');ok.textContent='确定';popup.append(body,ok);document.body.append(popup);
 function dialog(text){if(popup.open)return;body.textContent=String(text);popup.showModal();for(const k in keys)keys[k]=false;stick.x=stick.y=0;if(document.pointerLockElement)document.exitPointerLock();ok.focus()}
 const gameUi=createGameUi(project.ui,el('hud'),()=>{for(const k in keys)keys[k]=false;stick.x=stick.y=0;if(document.pointerLockElement)document.exitPointerLock()});
 ok.onclick=()=>popup.close();
 let savingEnabled=true;const jumps=new Map();
 const deaths=new Map();let dying=false;
 function die(reason='script'){if(!running||!player||dying)return;dying=true;player.position.fromArray(props.position);vy=0;ground=false;for(const fn of deaths.values()){try{fn(reason)}catch(e){msg(e.message)}}dying=false}
 let contacts=new Map(),handles=new Map(),mainState={};
 let compileScript=null;
 const frameCallbacks=new Set();
 function onFrame(callback){frameCallbacks.add(callback);return ()=>frameCallbacks.delete(callback)}
 function startScripts(){
   mainState={};scripts.clear();frameCallbacks.clear();
   const api=new Proxy({}, {get:(_,key)=>key==='state'?mainState:handle(player)[key],set:(_,key,value)=>Reflect.set(handle(player),key,value)});
   // Direct eval keeps object and item functions in this game's main lexical scope.
   const compiler="return source => eval('(function(api, dt, mouseButton){' + source + '\\n})')";
   try{compileScript=new Function('api', (project.mainScript||'')+'\n;'+compiler)(api)}
   catch(e){msg('main.js · '+e.message);compileScript=null}
   if(typeof compileScript!=='function')compileScript=(source)=>new Function('api','dt','mouseButton',source);
   bindScripts();
 }
 function bindScripts(){
   updates=[];if(!compileScript)return;
   for(const o of active.objects.filter(o=>o.script?.trim())){
     const api=handle(objects.find(m=>m.userData.id===o.id));
     try{const script=compileScript(o.script);updates.push({name:o.name,fn:dt=>script(api,dt)})}catch(e){msg(o.name+' · '+e.message)}
   }
 }
 const listeners=new Map(),interact=el('interact'),scripts=new Map();let nearby=null;
 const bag=inventory(project,camera,world,(entry,mouseButton)=>{if(!running)return;try{if(!scripts.has(entry.id))scripts.set(entry.id,compileScript(entry.script||''));scripts.get(entry.id)(handle(player),0,mouseButton)}catch(e){msg(entry.name+' · '+e.message)}});
 function nearest(){let closest=null,best=Infinity;const box=new T.Box3();for(const m of objects){const cfg=m.userData.interaction;if(!cfg?.enabled||!m.visible||m===player)continue;const distance=box.setFromObject(m).distanceToPoint(player.position);if(distance<=cfg.range&&distance<best){closest=m;best=distance}}return closest}
 function activate(){if(!running)return;const m=nearest();try{if(m)listeners.get(m)?.(handle(player))}catch(e){msg(e.message)}}
 interact.onclick=activate;
 const bindings=new Map();let sceneGeneration=0;
 function listen(owner,type,code,callback){const key=JSON.stringify([owner,type,code]);bindings.set(key,callback);return ()=>{if(bindings.get(key)===callback)bindings.delete(key)}}
 function dispatch(type,code){if(!running||bag.opened||popup.open||gameUi.panel.open)return;for(const [key,callback] of [...bindings]){const [,event,button]=JSON.parse(key);if(event===type&&button===code){try{callback(code)}catch(e){msg(e.message)}}}}
 function changePlayerModel(id){
   const model=project.models.find(o=>o.id===id);if(id&&!model)return false;
   const fresh=makeMesh({...props,children:model?.children});dispose(player);player.clear();player.add(...[...fresh.children]);player.traverse(part=>part.layers.set(1));player.userData.skin=id;return true;
 }
 function forcePerspective(mode){if(!['first','third','free'].includes(mode))return false;locked=mode!=='free';if(locked){firstPerson=mode==='first';customCamera=false;pitch=firstPerson?0:.52}el('perspective').hidden=locked||!running;el('perspective').textContent=firstPerson?'第一人称':'第三人称';return true}
 function handle(m){
   if(handles.has(m))return handles.get(m);
   const id=m.userData.id;
   const api={id,state:{},get x(){return m.position.x},set x(v){m.position.x=v},get y(){return m.position.y},set y(v){m.position.y=v},get z(){return m.position.z},set z(v){m.position.z=v},get direction(){return m.rotation.y},set direction(v){m.rotation.y=v},lookAt:id=>{const target=objects.find(o=>o.userData.id===id);if(!target||target===m)return false;m.lookAt(target.position);return true},setPlayerModel:changePlayerModel,forcePerspective,sleep:ms=>new Promise(resolve=>setTimeout(resolve,Math.max(0,ms))),onKey:(key,fn,phase='down')=>listen(id,'key'+phase,key,fn),onMouse:(button,fn,phase='down')=>listen(id,'mouse'+phase,button,fn),move:(x,y,z)=>m.position.add(new T.Vector3(x,y,z)),scale:(x,y=x,z=x)=>m.scale.set(x,y,z),position:(x,y,z)=>m.position.set(x,y,z),rotate:(x,y,z)=>m.rotation.set(x,y,z),show:()=>m.visible=true,hide:()=>m.visible=false,camera:(x,y,z)=>{customCamera=true;camera.position.set(x,y,z);camera.lookAt(player.position)},follow:()=>customCamera=false,scene:id=>pendingScene=id,sound,save,
     ...gameUi.api,onFrame,onJump:fn=>{jumps.set(m,fn);return ()=>{if(jumps.get(m)===fn)jumps.delete(m)}},setSaveEnabled:enabled=>{savingEnabled=!!enabled},isSaveEnabled:()=>savingEnabled,toast:msg,dialog,die,onDeath:fn=>deaths.set(m,fn),...bag.api,onInteract:callback=>listeners.set(m,callback),
     object:id=>{const target=objects.find(o=>o.userData.id===id);return target?handle(target):null},
     spawn:(modelId,instanceId,x=0,y=0,z=0)=>{const model=project.models.find(o=>o.id===modelId);if(!model||!instanceId||api.object(instanceId))throw Error('模型 ID 不存在或实例 ID 已占用');const obj=makeMesh({id:instanceId,children:model.children,position:[x,y,z],rotation:[0,0,0],scale:[1,1,1],visible:true});obj.userData.modelId=modelId;root.add(obj);objects.push(obj);return handle(obj)},
     onCollision:(target,callback)=>{const key=JSON.stringify([id,target]);const entry=contacts.get(key)||{m,target,inside:false};entry.callback=callback;contacts.set(key,entry)}
   };handles.set(m,api);return api;
 }
 function runContacts(){const bounds=new Map();function box(o){if(!bounds.has(o))bounds.set(o,new T.Box3().setFromObject(o).expandByScalar(.12));return bounds.get(o)}
   for(const e of contacts.values()){const other=objects.find(o=>o.userData.id===e.target);const inside=!!other&&other!==e.m&&e.m.visible&&other.visible&&box(e.m).intersectsBox(box(other));if(inside&&!e.inside){try{e.callback(handle(other))}catch(err){msg(err.message)}}e.inside=inside}
 }
 const snapshot=()=>({scene:active.id,inventory:bag.snapshot(),item:bag.id(),objects:objects.map(m=>({id:m.userData.id,modelId:m.userData.modelId,position:m.position.toArray(),rotation:m.rotation.toArray().slice(0,3),scale:m.scale.toArray(),visible:m.visible})),yaw,pitch,firstPerson,locked,skin:player.userData.skin});
 function save(){if(!savingEnabled)return false;try{localStorage.setItem(saveKey,JSON.stringify(snapshot()));msg('已保存到槽位 1');return true}catch{msg('浏览器存储不可用');return false}}
 function setup(id,saved){
 const next=project.scenes.find(s=>s.id===id||s.name===id)||project.scenes[0];if(!next.objects.some(o=>o.type==='player')){if(running)menu(true);msg('此场景没有玩家，请在编辑器中添加玩家');return false}active=next;jumps.clear();deaths.clear();bindings.clear();dispose(root);root.clear();updates=[];objects=[];contacts.clear();handles.clear();listeners.clear();nearby=null;customCamera=false;
 for(const o of active.objects){const m=makeMesh(o);m.userData.interaction=o.interaction;root.add(m);objects.push(m);const v=saved?.objects.find(p=>p.id===o.id);if(v){m.position.fromArray(v.position);m.rotation.set(...v.rotation);m.scale.fromArray(v.scale);m.visible=v.visible}if(o.type==='player'){player=m;props=o;m.traverse(part=>part.layers.set(1))}}
 changePlayerModel(saved?.skin??props.playerModel??'');if(saved)locked=saved.locked??!!project.lockPerspective;
 for(const v of saved?.objects||[]){if(!v.modelId||!project.models.some(m=>m.id===v.modelId))continue;const h=handle(player).spawn(v.modelId,v.id,...v.position);h.scale(...v.scale);h.rotate(...v.rotation);if(!v.visible)h.hide()}
 bindScripts();
 if(saved)bag.reset(props,saved.inventory,saved.item);
 vy=0;ground=false;firstPerson=saved?.firstPerson??firstPerson;yaw=saved?.yaw??.5;pitch=saved?.pitch??(firstPerson?.05:.52);camera.layers.enable(1);
 camera.position.set(12,10,16);camera.lookAt(0,0,0);return true;
 }
 function menu(paused=false){running=false;if(document.pointerLockElement===r.domElement)document.exitPointerLock();el('perspective').hidden=true;for(const k in keys)keys[k]=false;stick.x=stick.y=0;el('touch').hidden=el('pause').hidden=el('hud').hidden=true;const m=el('menu');m.hidden=false;m.replaceChildren();const h=document.createElement('h1');h.textContent=project.menu.title;m.append(h);
 const btn=(t,fn)=>{const b=document.createElement('button');b.textContent=t;b.onclick=fn;m.append(b)};
 if(paused){btn('返回游戏',play);if(savingEnabled)btn('保存进度',save);btn('主菜单',()=>menu())}else{btn(project.menu.start,()=>{locked=!!project.lockPerspective;firstPerson=project.viewMode==='first';mainState={};savingEnabled=true;gameUi.reset();if(setup(project.scenes[0].id)){bag.reset(props);play();startScripts()}});let slot;try{slot=JSON.parse(localStorage.getItem(saveKey))}catch{}if(slot)btn(project.menu.resume,()=>{savingEnabled=true;if(setup(slot.scene,slot)){play();startScripts()}})}}
 function switchView(){if(locked)return;firstPerson=!firstPerson;customCamera=false;pitch=firstPerson?0:.52;el('perspective').textContent=firstPerson?'第一人称':'第三人称';if(!firstPerson&&document.pointerLockElement===r.domElement)document.exitPointerLock()}
 el('perspective').onclick=switchView;
 function play(){el('perspective').hidden=locked;el('perspective').textContent=firstPerson?'第一人称':'第三人称';el('menu').hidden=true;el('pause').hidden=el('hud').hidden=false;el('touch').hidden=!touch;running=true;window.focus()}

 function jump(){if(running&&ground){vy=Math.sqrt(2*(props.gravity||16)*(props.jump??2));ground=false;for(const fn of jumps.values()){try{fn(handle(player))}catch(e){msg(e.message)}}}}
 onkeydown=e=>{if(popup.open||gameUi.panel.open)return;if(running&&!e.repeat&&e.code==='KeyB'){bag.toggle();for(const k in keys)keys[k]=false;return}if(bag.opened)return;if(running&&/^Digit[0-9]$/.test(e.code)){bag.select((Number(e.code.slice(-1))+9)%10);return}if(!e.repeat)dispatch('keydown',e.code);keys[e.code]=true;if(running&&!e.repeat&&e.code==='KeyE')activate();if(e.code==='KeyV'&&!e.repeat&&running)switchView();if(e.code==='Space'){e.preventDefault();jump()}if(e.code==='Escape'&&running)menu(true)};onkeyup=e=>{keys[e.code]=false;dispatch('keyup',e.code)};onblur=()=>{if(running)menu(true)};
 el('pause').onclick=()=>menu(true);el('jump').onpointerdown=jump;
 const pad=el('stick');function joy(e){const b=pad.getBoundingClientRect();let x=(e.clientX-b.left-50)/40,y=(e.clientY-b.top-50)/40;const l=Math.max(1,Math.hypot(x,y));stick.x=x/l;stick.y=y/l;pad.firstChild.style.transform='translate('+stick.x*30+'px,'+stick.y*30+'px)'}
 pad.onpointerdown=e=>{pad.setPointerCapture(e.pointerId);joy(e)};pad.onpointermove=e=>{if(pad.hasPointerCapture(e.pointerId))joy(e)};pad.onlostpointercapture=()=>{stick.x=stick.y=0;pad.firstChild.style.transform=''};
 r.domElement.addEventListener('wheel',e=>{if(running&&!bag.opened&&!popup.open&&!gameUi.panel.open){e.preventDefault();bag.cycle(e.deltaY)}},{passive:false});
 r.domElement.onpointerup=e=>{if(e.pointerType==='mouse')dispatch('mouseup',e.button)};r.domElement.oncontextmenu=e=>e.preventDefault();r.domElement.onpointerdown=e=>{if(e.pointerType==='mouse')dispatch('mousedown',e.button);if(e.pointerType==='mouse'&&(e.button===0||e.button===2))bag.use(e.button===0?'left':'right');if(e.button===2)return;r.domElement.setPointerCapture(e.pointerId);if(running&&firstPerson&&e.pointerType==='mouse')r.domElement.requestPointerLock?.()?.catch(()=>{})};r.domElement.onpointermove=e=>{if(running&&(r.domElement.hasPointerCapture(e.pointerId)||document.pointerLockElement===r.domElement)){yaw-=e.movementX*.009;pitch=T.MathUtils.clamp(pitch+e.movementY*.006,firstPerson?-1.48:.18,firstPerson?1.48:1.22)}};
 function resize(){r.setSize(innerWidth,innerHeight);camera.aspect=innerWidth/innerHeight;camera.updateProjectionMatrix()}onresize=resize;resize();
 setup(project.scenes[0].id);el('touch').hidden=true;
 if(project.menu.splash){el('menu').textContent='made with F3D engine';setTimeout(()=>menu(),900)}else menu();
 let last=performance.now();const ray=new T.Raycaster(),down=new T.Vector3(0,-1,0);
 r.setAnimationLoop(now=>{const dt=Math.min(.04,(now-last)/1000);last=now;if(running&&!bag.opened&&!popup.open&&!gameUi.panel.open){
 const x=(Number(!!keys.KeyD)-Number(!!keys.KeyA)+stick.x),z=(Number(!!keys.KeyS)-Number(!!keys.KeyW)+stick.y);const v=new T.Vector3(x,0,z);if(v.length()>1)v.normalize();v.applyAxisAngle(new T.Vector3(0,1,0),yaw);const solids=objects.filter(m=>m!==player&&m.visible);
 if(v.lengthSq()){ray.set(player.position.clone().add(new T.Vector3(0,.55,0)),v.clone().normalize());ray.far=.2+props.speed*dt;if(!ray.intersectObjects(solids,true).length)player.position.addScaledVector(v,props.speed*dt);player.rotation.y=Math.atan2(v.x,v.z)}
 ray.far=100;ray.set(player.position.clone().add(new T.Vector3(0,.28,0)),down);const floor=ray.intersectObjects(solids,true)[0]?.point.y??-100;vy-=(props.gravity||16)*dt;player.position.y+=vy*dt;if(vy<=0&&player.position.y<=floor){player.position.y=floor;vy=0;ground=true}else ground=false;if(player.position.y< -12)die('fall');
 if(firstPerson&&!customCamera){camera.layers.disable(1);camera.position.copy(player.position);camera.position.y+=1.32*player.scale.y;camera.rotation.order='YXZ';camera.rotation.set(-pitch,yaw,0)}else camera.layers.enable(1);
 if(!customCamera&&!firstPerson){const p=player.position;camera.position.set(p.x+Math.sin(yaw)*7*Math.cos(pitch),p.y+1+7*Math.sin(pitch),p.z+Math.cos(yaw)*7*Math.cos(pitch));camera.lookAt(p.x,p.y+.9,p.z)}
 for(const cb of [...frameCallbacks]){try{cb(dt)}catch(e){msg('onFrame · '+e.message);frameCallbacks.delete(cb)}}
 for(const u of updates){try{u.fn(dt)}catch(e){msg(u.name+' · '+e.message);u.fn=()=>{}}}runContacts();if(pendingScene){const id=pendingScene;pendingScene=null;setup(id)}
 }nearby=running?nearest():null;interact.hidden=!nearby;if(nearby)interact.textContent='E · '+(nearby.userData.interaction.prompt||'交互');if(player)bag.frame(player,firstPerson&&!customCamera,running&&!popup.open&&!gameUi.panel.open);r.render(world,camera)});
}
if(window.F3D_PROJECT)boot(window.F3D_PROJECT);else if(parent!==window){window.addEventListener('message',function receive(e){if(e.source===parent&&e.data?.f3d){window.removeEventListener('message',receive);boot(e.data.f3d)}});parent.postMessage('f3d-ready','*')}
