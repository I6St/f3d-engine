import {applySurface} from './materials';
import * as T from 'three';
import {mergeGeometries} from 'three/addons/utils/BufferGeometryUtils.js';

export const assets = [
 ['cube','方块','Primitive'],['sphere','球体','Primitive'],['pyramid','三棱锥','Primitive'],
 ['pine','松树','Nature'],['rock','岩石','Nature'],['crystal','水晶','Nature'],
 ['cabin','林间木屋','Structure'],['bridge','木桥','Structure'],['island','浮空岛','Terrain']
];
export const uid=()=>crypto.randomUUID();
export function item(type,name,pos=[0,0,0],extra={}) {
 return {id:uid(),type,name,position:pos,rotation:[0,0,0],scale:[1,1,1],visible:true,script:'',...extra};
}
export function emptyProject(name='未命名工程'){
 return {id:uid(),name,scenes:[{id:uid(),name:'场景 1',objects:[]}],models:[],items:[],ui:[],menu:{title:name,start:'开始游戏',resume:'继续游戏',splash:true}};
}
export function newProject(){
 const objects=[item('player','Player',[1,0.05,2],{speed:5,jump:2,gravity:16}),item('island','Floating Island'),item('cabin','Forest Cabin',[-2.4,0,0.1],{rotation:[0,-0.16,0]}),item('bridge','Wooden Bridge',[1,0.12,0.2])];
 [[-4,-2,1.55],[-2.7,-3.6,1.2],[-0.7,-3.7,1.45],[2.8,-3,1.6],[4.1,-1.8,1.1],[4.5,0.3,.85],[-4.9,0.2,.85],[-3.9,2.3,.68]].forEach(([x,z,s],i)=>objects.push(item('pine','Pine '+String(i+1).padStart(2,'0'),[x,0,z],{scale:[s,s,s]})));
 [[3,1.5],[-1,2.7],[3.7,-.2],[-4,1.5]].forEach(([x,z],i)=>objects.push(item('rock','Stone '+(i+1),[x,0,z])));
 objects.push(item('crystal','Violet Crystal',[2.8,0,2.6]));
 return {id:uid(),name:'浮岛营地',scenes:[{id:'island',name:'浮岛营地',objects}],models:[],menu:{title:'浮岛营地',start:'开始游戏',resume:'继续游戏',splash:true},ui:[{id:'scene',text:'浮岛营地',x:4,y:5,color:'#ffffff',size:19}]};
}
export function makeMesh(o){
 const g=new T.Group();let seed=87;const rand=()=>((seed=seed*16807%2147483647)/2147483647);
 function mesh(geo,color,x,y,z){const m=new T.Mesh(geo,new T.MeshStandardMaterial({color,flatShading:true,roughness:.94}));m.position.set(x,y,z);g.add(m);return m}
 const box=(w,h,d,c,x,y,z)=>mesh(new T.BoxGeometry(w,h,d),c,x,y,z);
 const cone=(r,h,n,c,x,y,z)=>mesh(new T.ConeGeometry(r,h,n),c,x,y,z);
 const pick=a=>a[Math.floor(rand()*a.length)];
 if(o.type==='text'){
   const canvas=document.createElement('canvas'),ctx=canvas.getContext('2d'),text=o.text??'文字',font='96px '+(o.fontFamily||'sans-serif');
   ctx.font=font;const width=Math.max(1,Math.ceil(ctx.measureText(text).width)+16);canvas.width=Math.min(4096,width);canvas.height=144;
   ctx.font=font;ctx.fillStyle=o.color||'#ffffff';ctx.textBaseline='middle';ctx.fillText(text,8,72,canvas.width-12);
   const map=new T.CanvasTexture(canvas);map.colorSpace=T.SRGBColorSpace;
   const height=(o.fontSize||32)/32;const plane=new T.Mesh(new T.PlaneGeometry(height*canvas.width/144,height),new T.MeshBasicMaterial({map,transparent:true,depthWrite:false,side:T.DoubleSide}));plane.position.y=height/2;g.add(plane);
 }else if(o.children){for(const child of o.children)g.add(makeMesh(child))}
 else if(o.type==='island'){
 for(let x=-6;x<=6;x++)for(let z=-4;z<=4;z++){
 const edge=(x/6.15)**2+(z/4.65)**2;if(edge>1.06+rand()*.07)continue;
 const river=x===1 || (z>=2&&x===2);const h=.72+(1-edge)*1.8+rand()*.65;
 box(.999,h,1,pick(['#705866','#736170','#66576b','#887274','#7d6969']),x,-.6-h/2,z);
 box(1,.46,1,pick(['#9b7757','#82674e','#a3855f']),x,-.37,z);
 box(1.005,.19,1.005,river?pick(['#56cadd','#66d6dd','#70dfe2']):pick(['#94b957','#a5c566','#89ad4c','#b1cf72','#9dc363']),x,-.095,z);
 if(river){box(.085,.016,.38,'#c0f6ec',x+rand()*.7-.35,.008,z+rand()*.3);if(z===4){const l=3+rand()*1.5;box(.99,l,.2,'#53c9d9',x,-l/2,z+.45);for(let j=0;j<3;j++)box(.065,l*(.5+rand()*.46),.05,'#98efee',x+(j-1)*.27,-l*.43,z+.57)}}else if(rand()<.28){for(let k=0;k<3;k++)cone(.06,.14+rand()*.15,3,'#6b963b',x+rand()*.55,.08,z+rand()*.55)}
 if(edge>.65&&rand()<.33)box(.2,.17,.18,'#a99386',x+.46,-.85-rand()*.5,z+.46);
 }
 }else if(o.type==='pine'){
 box(.29,1.35,.29,'#79563d',0,.62,0);
 for(let i=0;i<4;i++){const m=cone(1.02-i*.18,1.42-i*.12,5,['#285844','#347052','#48845a','#659758'][i],0,1.15+i*.49,0);m.rotation.y=i*.34}
 }else if(o.type==='cabin'){
 box(2.25,1.47,1.95,'#aa7650',0,.74,0);
 for(let i=0;i<6;i++)box(2.34,.16,2.02,i%2?'#a77950':'#ba8b59',0,.16+i*.235,0);
 for(const s of [-1,1]){const m=box(1.69,.24,2.48,'#bd6841',s*.63,2,0);m.rotation.z=-s*.59;
 for(let j=0;j<5;j++){const r=box(1.72,.07,.05,'#925239',s*.63,2.15,-1.12+j*.54);r.rotation.z=-s*.59}}
 const roof=cone(1.57,1.03,4,'#9d704f',0,1.97,0);roof.rotation.y=Math.PI/4;
 box(.56,1,.09,'#513d35',-.53,.5,1.03);box(.58,.54,.12,'#5c4740',.52,.84,1.04);box(.43,.39,.14,'#ffca6b',.52,.84,1.05);box(.055,.43,.04,'#866343',.52,.84,1.14);box(.48,.05,.04,'#866343',.52,.84,1.14);
 box(.38,.84,.4,'#817878',.73,2.3,-.6);box(.48,.12,.49,'#665f63',.73,2.74,-.6);
 }else if(o.type==='bridge'){
 for(let i=0;i<9;i++)box(.26,.15,1.05,'#bb9060',-1.12+i*.28,.13,0);
 for(const z of [-.53,.53]){for(const x of [-1.12,1.12])box(.14,.72,.14,'#846345',x,.38,z);box(2.36,.09,.1,'#ab8353',0,.61,z)}
 }else if(o.type==='rock'){for(let i=0;i<3;i++){const m=mesh(new T.DodecahedronGeometry(.48-i*.07),['#9195a3','#a8a8ae','#797f90'][i],i*.36-.25,.22-i*.03,i%2*.31);m.scale.set(1,.74,1);m.rotation.set(i*.4,i*.7,0)}}
 else if(o.type==='crystal'){for(let i=0;i<3;i++){const m=mesh(new T.OctahedronGeometry(.43),['#a78ae9','#c4a1ff','#8b75d7'][i],i*.31-.31,.39+i%2*.23,0);m.scale.set(.64,1.4+i%2*.48,.69);m.rotation.z=(1-i)*.23}}
 else if(o.type==='player'){box(.4,.61,.26,'#e4a045',0,.72,0);box(.37,.36,.34,'#f3cc93',0,1.22,0);box(.4,.13,.36,'#655046',0,1.41,0);for(const s of [-1,1]){box(.16,.48,.21,'#424d61',s*.11,.24,0);box(.13,.47,.19,'#d69343',s*.27,.72,0)}}
 else if(o.type==='sphere')mesh(new T.IcosahedronGeometry(.55,1),o.color||'#87c3cc',0,.55,0);
 else if(o.type==='pyramid')cone(.64,1,3,o.color||'#dea75c',0,.5,0);
 else box(1,1,1,o.color||'#af9adb',0,.5,0);
 // Batch each prefab into vertex-colored geometry for a single draw call.
 if(!o.children && Object.values(o.textures||{}).some(Boolean)){g.children.forEach(m=>applySurface(m,o))}
 else if(!o.children && o.type!=='text'){const parts=g.children.map(m=>{m.updateMatrix();const geo=m.geometry.index?m.geometry.toNonIndexed():m.geometry.clone();geo.applyMatrix4(m.matrix);geo.deleteAttribute('uv');const colors=new Float32Array(geo.attributes.position.count*3);for(let i=0;i<colors.length;i+=3)m.material.color.toArray(colors,i);geo.setAttribute('color',new T.BufferAttribute(colors,3));m.geometry.dispose();m.material.dispose();return geo});g.clear();const combined=mergeGeometries(parts);parts.forEach(p=>p.dispose());const m=new T.Mesh(combined,new T.MeshStandardMaterial({vertexColors:true,flatShading:true}));m.castShadow=m.receiveShadow=true;g.add(m)}
 if(o.opacity!==undefined&&o.opacity<1){const seen=new Set();g.traverse(node=>{for(const mat of [node.material].flat()){if(!mat||seen.has(mat))continue;seen.add(mat);mat.opacity*=Math.max(0,o.opacity);mat.transparent=true;mat.depthWrite=false}})}
 g.position.fromArray(o.position);g.rotation.set(...o.rotation);g.scale.fromArray(o.scale);g.visible=o.visible;g.userData.id=o.id;return g;
}
export function lighting(scene){scene.add(new T.HemisphereLight(0xfff4e7,0xc1adc7,2.1));const sun=new T.DirectionalLight(0xffebcd,2.15);sun.position.set(-7,14,8);sun.castShadow=true;Object.assign(sun.shadow.camera,{left:-12,right:12,top:12,bottom:-12});sun.shadow.mapSize.set(1024,1024);sun.shadow.bias=-.001;sun.shadow.normalBias=.025;scene.add(sun)}
export function dispose(root){root.traverse(o=>{o.geometry?.dispose();for(const m of new Set([o.material].flat().filter(Boolean))){m.map?.dispose();m.dispose()}})}
export const sounds=['jump','coin','click','portal'];
export function sound(name){const a=new AudioContext(),osc=a.createOscillator(),gain=a.createGain();const f={jump:[230,620],coin:[790,1320],click:[320,180],portal:[150,900]}[name]||[300,450];osc.type=name==='coin'?'sine':'triangle';osc.frequency.setValueAtTime(f[0],a.currentTime);osc.frequency.exponentialRampToValueAtTime(f[1],a.currentTime+.16);gain.gain.setValueAtTime(.12,a.currentTime);gain.gain.exponentialRampToValueAtTime(.001,a.currentTime+.23);osc.connect(gain).connect(a.destination);osc.start();osc.stop(a.currentTime+.25);osc.onended=()=>a.close()}
