import * as T from 'three';
import {makeMesh,dispose} from './world';
import {Slots} from './slots';

export function inventory(project,camera,world,onUse){
 const entries=project.items||[],bar=document.getElementById('inventory'),use=document.getElementById('useItem');
 const hand=new T.Group();world.add(camera);let current=null,held=null,slots=new Slots(entries),playing=false;
 const panel=document.createElement('dialog'),open=document.createElement('button');
 panel.className='packPanel';open.id='openPack';open.textContent='背包 (B)';open.hidden=true;document.body.append(open,panel);
 function select(index){if(index<0||index>=slots.hotbar)return;slots.selected=index;render()}
 function equip(id){const i=slots.cells.findIndex(s=>s?.id===id);if(i<0)return false;if(i>=slots.hotbar){const j=slots.selected;[slots.cells[i],slots.cells[j]]=[slots.cells[j],slots.cells[i]]}select(i<slots.hotbar?i:slots.selected);return true}
 function updateHand(entry){
   if(current===entry)return;current=entry;if(held){hand.remove(held);dispose(held);held=null}if(!entry)return;
   const model=project.models.find(m=>m.id===entry.model);
   held=makeMesh({type:'cube',children:model?.children,id:entry.id,position:[0,0,0],scale:[1,1,1],rotation:[0,0,0],visible:true});
   const box=new T.Box3().setFromObject(held),size=box.getSize(new T.Vector3()),s=.35/Math.max(.01,size.x,size.y,size.z);
   held.scale.setScalar(s);held.position.copy(box.getCenter(new T.Vector3())).multiplyScalar(-s);hand.add(held);

 }
 const label=document.createElement('output');label.id='heldName';bar.before(label);
 function render(){
   bar.replaceChildren();panel.replaceChildren();const title=document.createElement('h3');title.textContent='背包 · '+(slots.cells.length-slots.hotbar)+' 格';panel.append(title);
   slots.cells.forEach((s,i)=>{const entry=s&&slots.items.get(s.id),b=document.createElement('button');b.type='button';b.className='itemSlot';b.title=entry?.name||'空槽';b.setAttribute('aria-label',b.title);if(i<slots.hotbar){const key=document.createElement('small');key.textContent=(i+1)%10;b.append(key)}if(entry){const img=document.createElement('img');img.src=entry.icon||'data:image/svg+xml,%3Csvg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 32 32"%3E%3Cpath d="M16 2 29 9 16 17 3 9Z" fill="%23cfb2f3"/%3E%3Cpath d="M3 10 15 18v13L3 23Z" fill="%23917bab"/%3E%3Cpath d="m17 18 12-8v13l-12 8Z" fill="%23ac93cd"/%3E%3C/svg%3E';img.alt='';b.append(img);const count=document.createElement('b');count.textContent=s.count;b.append(count)}
     if(i<slots.hotbar){b.setAttribute('aria-pressed',String(i===slots.selected));b.onclick=()=>select(i);bar.append(b)}
     else{b.onclick=()=>{const j=slots.selected;[slots.cells[i],slots.cells[j]]=[slots.cells[j],slots.cells[i]];render()};panel.append(b)}
   });
   const close=document.createElement('button');close.textContent='关闭';close.onclick=()=>panel.close();panel.append(close);
   updateHand(slots.items.get(slots.cells[slots.selected]?.id)||null);label.textContent=current?.name||'';
 }
 function toggle(){if(panel.open){panel.close();return}if(!playing)return;if(document.pointerLockElement)document.exitPointerLock();panel.showModal()}
 open.onclick=toggle;
 function useCurrent(mouseButton='right'){if(playing&&!panel.open&&current)onUse(current,mouseButton)}
 use.onclick=()=>useCurrent('right');
 function reset(player={},save,legacy){
   const pack=Number.isSafeInteger(save?.capacity)?save.capacity:player.backpackSize??20;
   slots=new Slots(entries,player.hotbarSize??5,Math.min(4096,Math.max(0,Math.floor(pack)||0)));
   if(Array.isArray(save?.cells)){const overflow=[];for(const [i,s] of save.cells.entries()){if(!s||!slots.items.has(s.id)||!Number.isSafeInteger(s.count)||s.count<1)continue;
     const max=slots.items.get(s.id).maxStack||Number.MAX_SAFE_INTEGER;
     if(i>=slots.cells.length){overflow.push(s);continue}slots.cells[i]={id:s.id,count:Math.min(s.count,max)};if(s.count>max)overflow.push({id:s.id,count:s.count-max})}
     overflow.forEach(s=>slots.give(s.id,s.count));slots.selected=Math.max(0,Math.min(slots.hotbar-1,save.selected||0));
   }else if(legacy)slots.give(legacy,1);
   render();
 }
 const api={giveItem:(id,n)=>{const changed=slots.give(id,n);if(changed)render();return changed},removeItem:(id,n)=>{const changed=slots.take(id,n);if(changed)render();return changed},itemCount:id=>slots.count(id),setBackpackSize:n=>{const ok=slots.resize(n);if(ok)render();return ok},equip};
 return {api,equip,select,toggle,get opened(){return panel.open},cycle:delta=>select((slots.selected+Math.sign(delta)+slots.hotbar)%slots.hotbar),use:useCurrent,id:()=>current?.id,reset,snapshot:()=>({capacity:slots.cells.length-slots.hotbar,cells:slots.cells,selected:slots.selected}),
   frame(player,first,active){playing=active;label.hidden=!active||!current;hand.visible=active&&!!current;bar.hidden=!active;open.hidden=!active;use.hidden=!active||!current||!matchMedia('(pointer:coarse)').matches;
     if(!current)return;
     if(first){camera.add(hand);hand.position.set(.22,-.18,-.55);hand.rotation.set(.1,-.4,0)}
     else{world.add(hand);const offset=new T.Vector3(.32,.72,.13).applyQuaternion(player.quaternion);hand.position.copy(player.position).add(offset);hand.quaternion.copy(player.quaternion)}
   }
 };
}
