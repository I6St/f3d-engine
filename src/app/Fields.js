'use client';
import {useState} from 'react';
import {TexturePicker,readImage} from './TextureStudio';
import {faceNames} from '../engine/materials';
export function IdField({value,accept}){
 return <label className="formRow">ID<input key={value} aria-label="ID" defaultValue={value} onKeyDown={e=>{if(e.key==='Enter')e.target.blur()}} onBlur={e=>{const v=e.target.value.trim();if(!v||!accept(v))e.target.value=value}}/></label>
}
export function TextureField({object,update,library}){
 const [slot,select]=useState('all'),[error,fail]=useState('');
 const names=faceNames(object.type);
 return <div className="surface"><label>贴图范围<select value={slot} onChange={e=>select(e.target.value)}><option value="all">所有面共用</option>{names.map((name,i)=><option key={i} value={i}>{name}</option>)}</select></label><TexturePicker library={library} apply={url=>update({...object.textures,[slot]:url})}/><label className="textureUpload">上传图片<input key={slot} type="file" accept="image/png,image/jpeg,image/webp,image/svg+xml" onChange={async e=>{const f=e.target.files?.[0];e.target.value='';if(!f)return;try{const data=await readImage(f);update({...object.textures,[slot]:data});fail('')}catch{fail('请选择有效的 SVG、PNG、JPEG 或 WebP 图片')}}}/></label>{object.textures?.[slot]&&<button onClick={()=>{const t={...object.textures};delete t[slot];update(t)}}>清除此贴图</button>}{error&&<small role="alert">{error}</small>}</div>
}
