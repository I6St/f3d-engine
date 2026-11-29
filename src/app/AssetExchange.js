'use client';
import {useRef,useState} from 'react';
import {assets,item,sounds,uid} from '../engine/world';
import {object} from '../engine/projectFile';

export default function AssetExchange({project,change,notify}){
 const input=useRef(),[selection,select]=useState('builtin:cube');
 const entries=[...assets.map(([id,name])=>({kind:'builtin',id,name})),...project.models.map(m=>({...m,kind:'model'})),...(project.items||[]).map(i=>({...i,kind:'item'})),...sounds.map(id=>({kind:'sound',id,name:id}))];
 function download(){
   const entry=entries.find(e=>e.kind+':'+e.id===selection);if(!entry)return;
   const {kind,...asset}=entry;
   const models=kind==='item'?project.models.filter(m=>m.id===asset.model):[];
   const url=URL.createObjectURL(new Blob([JSON.stringify({format:'F3D Asset',version:1,kind,asset,models},null,2)],{type:'application/json'}));
   const link=document.createElement('a');link.href=url;link.download=(entry.name||'asset')+'.f3d-asset.json';link.click();setTimeout(()=>URL.revokeObjectURL(url),5000);
 }
 async function upload(e){
   const f=e.target.files?.[0];e.target.value='';if(!f)return;
   try{
     const {format,version,kind,asset,models=[]}=JSON.parse(await f.text());
     const named=a=>a&&typeof a.id==='string'&&!!a.id&&typeof a.name==='string';
     const model=a=>named(a)&&Array.isArray(a.children)&&a.children.length&&a.children.every(object);
     if(format!=='F3D Asset'||version!==1||!named(asset))throw Error();
     if(kind==='sound'){if(!sounds.includes(asset.id))throw Error();notify('该预制音效已在音效库中');return}
     if(kind==='model'&&!model(asset)||kind==='builtin'&&!assets.some(a=>a[0]===asset.id)||kind==='item'&&(!Array.isArray(models)||!models.every(model)||!['script','model','icon'].every(k=>typeof asset[k]==='string')||asset.model&&!models.some(m=>m.id===asset.model))||!['model','item','builtin'].includes(kind))throw Error();
     change(v=>{
       function merge(list,a){const existing=list.find(b=>b.id===a.id);if(existing&&JSON.stringify(existing)===JSON.stringify(a))return existing.id;const copy={...a,id:existing?uid():a.id};list.push(copy);return copy.id}
       if(kind==='model')merge(v.models,asset);
       if(kind==='builtin')merge(v.models,{id:uid(),name:asset.name,children:[item(asset.id,asset.name)]});
       if(kind==='item'){const dep=models.find(m=>m.id===asset.model);merge(v.items||=[],{...asset,model:dep?merge(v.models,dep):''})}
     });notify(kind==='item'?'已导入物品库':'已导入我的模型');
   }catch{notify('无法导入，请选择有效的 F3D 资产文件')}
 }
 return <div className="dialogBody"><label className="formRow">选择资产<select value={selection} onChange={e=>select(e.target.value)}>{entries.map(e=><option key={e.kind+':'+e.id} value={e.kind+':'+e.id}>{({model:'模型',builtin:'预制体',item:'物品',sound:'音效'})[e.kind]} · {e.name}</option>)}</select></label><div className="projectFiles"><button onClick={download}>导出所选资产</button><button onClick={()=>input.current.click()}>导入资产文件</button></div><input hidden type="file" accept=".json" ref={input} onChange={upload}/></div>
}
