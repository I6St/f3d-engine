'use client';
import {useState} from 'react';
import {faceNames} from '../engine/materials';
export function IdField({value,accept}){
 return <label className="formRow">ID<input key={value} aria-label="ID" defaultValue={value} onKeyDown={e=>{if(e.key==='Enter')e.target.blur()}} onBlur={e=>{const v=e.target.value.trim();if(!v||!accept(v))e.target.value=value}}/></label>
}
export function TextureField({object,update}){
 const [slot,select]=useState('all'),[error,fail]=useState('');
 const names=faceNames(object.type);
 return <div className="surface"><label>贴图范围<select value={slot} onChange={e=>select(e.target.value)}><option value="all">所有面共用</option>{names.map((name,i)=><option key={i} value={i}>{name}</option>)}</select></label><label className="textureUpload">上传图片<input key={slot} type="file" accept="image/png,image/jpeg,image/webp" onChange={async e=>{const f=e.target.files?.[0];e.target.value='';if(!f)return;try{const bitmap=await createImageBitmap(f);bitmap.close();if(!['image/png','image/jpeg','image/webp'].includes(f.type))throw Error();const data=await new Promise((ok,bad)=>{const reader=new FileReader();reader.onload=()=>ok(reader.result);reader.onerror=bad;reader.readAsDataURL(f)});update({...object.textures,[slot]:data});fail('')}catch{fail('请选择有效的 PNG、JPEG 或 WebP 图片')}}}/></label>{object.textures?.[slot]&&<button onClick={()=>{const t={...object.textures};delete t[slot];update(t)}}>清除此贴图</button>}{error&&<small role="alert">{error}</small>}</div>
}
