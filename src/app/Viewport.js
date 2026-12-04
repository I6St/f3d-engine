'use client';
import {useEffect,useRef} from 'react';
import {createBuildView} from '../engine/buildView';
import * as T from 'three';
import {OrbitControls} from 'three/addons/controls/OrbitControls.js';
import {TransformControls} from 'three/addons/controls/TransformControls.js';
import {makeMesh,lighting,dispose,assets,item} from '../engine/world';

export default function Viewport(props){
 const host=useRef(null),engine=useRef(null),latest=useRef(props);latest.current=props;
 useEffect(()=>{
 const h=host.current;const r=new T.WebGLRenderer({antialias:true,alpha:true,preserveDrawingBuffer:true});r.setPixelRatio(Math.min(devicePixelRatio,1.7));r.shadowMap.enabled=true;r.shadowMap.type=T.PCFSoftShadowMap;h.append(r.domElement);
 const s=new T.Scene();lighting(s);const root=new T.Group();s.add(root);
 const grid=new T.GridHelper(140,140,0x535663,0x424650);grid.position.y=-3.8;grid.material.transparent=true;grid.material.opacity=.62;s.add(grid);s.fog=new T.FogExp2('#2c2f37',.012);
 const c=new T.OrthographicCamera(-10,10,8,-8,.1,300);const orbit=new OrbitControls(c,r.domElement);orbit.enableDamping=true;orbit.minZoom=.28;orbit.maxZoom=8;orbit.maxPolarAngle=Math.PI*.87;
 const transform=new TransformControls(c,r.domElement);s.add(transform.getHelper());transform.setSize(.76);let dragging=false;
 transform.addEventListener('dragging-changed',e=>{orbit.enabled=!e.value;dragging=e.value;if(!dragging&&transform.object){const m=transform.object;latest.current.edit(m.userData.id,{position:m.position.toArray(),rotation:m.rotation.toArray().slice(0,3),scale:m.scale.toArray()})}});
 const outline=new T.BoxHelper(undefined,0xb7ee79);outline.visible=false;s.add(outline);
 function reset(){c.position.set(12.5,11.2,17.5);orbit.target.set(0,.05,0);c.zoom=1;c.updateProjectionMatrix();orbit.update()}
 let ghost=null,ghostType='';function placement(hit,size){const type=latest.current.buildType||'cube';if(ghostType!==type){if(ghost){s.remove(ghost);dispose(ghost)}ghost=makeMesh(item(type,type));ghost.traverse(m=>{if(m.material){m.material.transparent=true;m.material.opacity=.48;m.material.color.set('#aceccc');m.material.depthWrite=false;m.castShadow=false}});s.add(ghost);ghostType=type}ghost.scale.fromArray(size);ghost.position.set(0,0,0);const bounds=new T.Box3().setFromObject(ghost);const half=bounds.getSize(new T.Vector3()).multiplyScalar(.5),normal=hit.face.normal.clone().transformDirection(hit.object.matrixWorld);const offset=Math.abs(normal.x)*half.x+Math.abs(normal.y)*half.y+Math.abs(normal.z)*half.z;const pos=hit.point.clone().addScaledVector(normal,offset).sub(bounds.getCenter(new T.Vector3()));ghost.position.copy(pos);return pos.toArray()}
 const build=createBuildView(r.domElement,(button,large)=>{if(latest.current.mode!=='build')return;const a=hit(null);if(!a)return;let m=a.object;while(m.parent!==root)m=m.parent;if(button===2){const size=large?latest.current.buildSize:[.5,.5,.5];latest.current.add(latest.current.buildType||'cube',large?placement(a,size):target(null),size);if(ghost)ghost.visible=false;}else if(button===0)latest.current.remove(m.userData.id,true)});
 function resize(){const w=h.clientWidth,hh=h.clientHeight;if(!w||!hh)return;r.setSize(w,hh);build.camera.aspect=w/hh;build.camera.updateProjectionMatrix();const height=Math.max(14.2,17.6*hh/w);c.top=height/2;c.bottom=-height/2;c.left=-height*w/hh/2;c.right=-c.left;c.updateProjectionMatrix()}
 const ray=new T.Raycaster();function hit(e){const b=h.getBoundingClientRect();const first=latest.current.mode==='build';ray.setFromCamera(first?new T.Vector2():new T.Vector2((e.clientX-b.left)/b.width*2-1,1-(e.clientY-b.top)/b.height*2),first?build.camera:c);return ray.intersectObjects(root.children.filter(m=>m.visible),true)[0]}
 function target(e){const a=hit(e);if(a){const n=a.face.normal.clone().transformDirection(a.object.matrixWorld);if(latest.current.mode==='build')return a.point.clone().addScaledVector(n,.24999).toArray().map((v,i)=>Math.round((v-(i===1?.25:0))*2)/2);return a.point.clone().addScaledVector(n,.49).toArray().map((n,i)=>i===1?Math.round(n-.5):Math.round(n))}const p=new T.Vector3();return ray.ray.intersectPlane(new T.Plane(new T.Vector3(0,1,0),0),p)?p.toArray().map(Math.round):[0,0,0]}
 let start=null;const down=e=>{start=[e.clientX,e.clientY,!!transform.axis]};const up=e=>{if(latest.current.mode==='build'||!start||start[2]||dragging||Math.hypot(e.clientX-start[0],e.clientY-start[1])>4)return;const p=latest.current,a=hit(e);let m=a?.object;while(m&&m.parent!==root)m=m.parent;if(p.mode==='build'){if(e.button===2){if(m)p.remove(m.userData.id,true)}else if(e.button===0)p.add('cube',target(e))}else if(e.button===0&&m)p.select(m.userData.id)};
 const canvas=r.domElement, navigation=new Set(), forward=new T.Vector3(), right=new T.Vector3(), shift=new T.Vector3();
 const focusCanvas=()=>canvas.focus({preventScroll:true});
 const clearNavigation=()=>navigation.clear();
 function navigateKey(e){
   if(latest.current.mode!=='design'||!['KeyW','KeyA','KeyS','KeyD'].includes(e.code))return;
   if(e.type==='keyup')navigation.delete(e.code);
   if(e.ctrlKey||e.metaKey||e.altKey)return;
   e.preventDefault();e.stopPropagation();
   if(e.type==='keydown')navigation.add(e.code);
 }
 function panScene(dt){
   if(navigation.size&&!dragging){
     const angle=orbit.getAzimuthalAngle();
     forward.set(-Math.sin(angle),0,-Math.cos(angle));
     right.set(Math.cos(angle),0,-Math.sin(angle));
     shift.copy(forward).multiplyScalar(Number(navigation.has('KeyW'))-Number(navigation.has('KeyS')))
       .addScaledVector(right,Number(navigation.has('KeyD'))-Number(navigation.has('KeyA')))
       .normalize().multiplyScalar(7*dt/c.zoom);
     c.position.add(shift);orbit.target.add(shift);
   }
   orbit.update();
 }
 canvas.addEventListener('pointerdown',focusCanvas);
 canvas.addEventListener('keydown',navigateKey);canvas.addEventListener('keyup',navigateKey);
 canvas.addEventListener('blur',clearNavigation);window.addEventListener('blur',clearNavigation);
 r.domElement.addEventListener('pointerdown',down);r.domElement.addEventListener('pointerup',up);
 const ro=new ResizeObserver(resize);ro.observe(h);resize();reset();
 const cache=new Map();engine.current={root,grid,transform,outline,reset,c,orbit,cache,target,build};
 let frames=0,last=performance.now();let tick=performance.now();r.setAnimationLoop(now=>{const first=latest.current.mode==='build';if(first)build.step(Math.min(.05,(now-tick)/1000));else panScene(Math.min(.05,(now-tick)/1000));tick=now;if(ghost)ghost.visible=false;if(first&&build.preview){const a=hit(null);if(a){placement(a,latest.current.buildSize);ghost.visible=true}}r.render(s,first?build.camera:c);frames++;if(now-last>1000){latest.current.fps(Math.round(frames*1000/(now-last)));frames=0;last=now}});
 // Generate library previews using the same geometry and materials as the scene.
 const thumb=new T.WebGLRenderer({antialias:true,alpha:true,preserveDrawingBuffer:true});thumb.setSize(150,108);const ts=new T.Scene();lighting(ts);const tc=new T.OrthographicCamera(-1.4,1.4,1,-1,.01,150);const imgs={};
 for(const [type] of assets){const m=makeMesh(item(type,type));ts.add(m);const b=new T.Box3().setFromObject(m),center=b.getCenter(new T.Vector3()),size=b.getSize(new T.Vector3());const k=Math.max(size.y*.68,Math.max(size.x,size.z)*.68);tc.position.copy(center).add(new T.Vector3(3,2.2,4).multiplyScalar(k));tc.lookAt(center);tc.zoom=.95/k;tc.updateProjectionMatrix();thumb.render(ts,tc);imgs[type]=thumb.domElement.toDataURL();ts.remove(m);dispose(m)}latest.current.thumbnails(imgs);thumb.dispose();thumb.forceContextLoss();
 return()=>{canvas.removeEventListener('pointerdown',focusCanvas);canvas.removeEventListener('keydown',navigateKey);canvas.removeEventListener('keyup',navigateKey);canvas.removeEventListener('blur',clearNavigation);window.removeEventListener('blur',clearNavigation);build.dispose();ro.disconnect();r.setAnimationLoop(null);transform.detach();transform.dispose();orbit.dispose();dispose(s);r.dispose();r.forceContextLoss();r.domElement.remove();engine.current=null}
 },[]);
 useEffect(()=>{const e=engine.current;if(!e)return;const ids=new Set(props.objects.map(o=>o.id));e.transform.detach();
 for(const [id,v] of e.cache)if(!ids.has(id)){e.root.remove(v.m);dispose(v.m);e.cache.delete(id)}
 for(const o of props.objects){const children=o.type==='player'?props.models?.find(m=>m.id===o.playerModel)?.children:o.children;const shape=JSON.stringify([o.type,o.color,o.opacity,o.text,o.fontSize,o.fontFamily,o.textures,children]);let entry=e.cache.get(o.id);if(!entry||entry.shape!==shape){if(entry){e.root.remove(entry.m);dispose(entry.m)}const m=makeMesh({...o,children});entry={m,shape};e.cache.set(o.id,entry);e.root.add(m)}const m=entry.m;m.position.fromArray(o.position);m.rotation.set(...o.rotation);m.scale.fromArray(o.scale);m.visible=o.visible&&!(props.mode==='build'&&o.type==='player')}
 const m=e.cache.get(props.selected)?.m;e.outline.visible=!!m&&m.visible&&props.mode==='design';if(m){e.outline.setFromObject(m);if(props.mode==='design'&&props.tool!=='select'&&m.visible){e.transform.setMode(props.tool);e.transform.attach(m)}}e.grid.visible=props.grid;
 },[props.objects,props.models,props.selected,props.tool,props.grid,props.mode]);
 useEffect(()=>{const e=engine.current;if(!e)return;const first=props.mode==='build';e.orbit.enabled=!first;e.build.enable(first);if(first)e.build.reset(latest.current.objects.find(o=>o.type==='player'));else e.reset()},[props.reset,props.sceneId,props.mode]);
 return <><div className="canvas" ref={host} onContextMenu={e=>e.preventDefault()} onDragOver={e=>e.preventDefault()} onDrop={e=>{e.preventDefault();const type=e.dataTransfer.getData('f3d');if(type)props.add(type,engine.current.target(e))}}/>{props.mode==='build'&&<><span className="reticle" aria-hidden="true">+</span><div className="buildPad">{[['←','KeyA'],['↑','KeyW'],['↓','KeyS'],['→','KeyD'],['升','Space'],['降','ShiftLeft']].map(([t,k])=><button key={k} onPointerDown={e=>{e.currentTarget.setPointerCapture(e.pointerId);engine.current.build.keys.add(k)}} onLostPointerCapture={()=>engine.current.build.keys.delete(k)}>{t}</button>)}<button onClick={()=>engine.current.build.action(2)}>放置</button><button onClick={()=>engine.current.build.action(0)}>移除</button></div></>}</>;
}
