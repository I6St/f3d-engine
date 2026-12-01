'use client';
import {useState,useRef} from 'react';
import {Pencil,Square,Circle,Undo2,Download,Save} from 'lucide-react';

export async function readImage(file){
 if(!file||!['image/png','image/jpeg','image/webp','image/svg+xml'].includes(file.type))throw Error('不支持的图片格式');
 const url=await new Promise((ok,fail)=>{const reader=new FileReader();reader.onload=()=>ok(reader.result);reader.onerror=fail;reader.readAsDataURL(file)});
 const image=new Image();image.src=url;await image.decode();return url;
}
export function TexturePicker({library=[],apply}){
 if(!library.length)return null;
 return <select aria-label="从贴图库选择" value="" onChange={e=>apply(library.find(t=>t.id===e.target.value).url)}><option value="" disabled>从贴图库选择</option>{library.map(t=><option key={t.id} value={t.id}>{t.name}</option>)}</select>
}
export default function TextureStudio({library,save,notify}){
 const [id,Id]=useState(''),[name,Name]=useState('新贴图'),[tool,Tool]=useState('pencil'),[color,Color]=useState('#a892da'),[shapes,Shapes]=useState([]),[draft,Draft]=useState(null);
 const canvas=useRef(),stroke=useRef(null);
 function point(e){const p=new DOMPoint(e.clientX,e.clientY).matrixTransform(canvas.current.getScreenCTM().inverse());return [Math.round(p.x),Math.round(p.y)]}
 function render(s,i){const [x,y]=s.points[0],[a,b]=s.points.at(-1);if(s.tool==='base')return <image key={i} href={s.url} width="256" height="256"/>;if(s.tool==='pencil')return <polyline key={i} points={s.points.map(p=>p.join(',')).join(' ')} stroke={s.color} strokeWidth="5" strokeLinecap="round" strokeLinejoin="round" fill="none"/>;if(s.tool==='rect')return <rect key={i} x={Math.min(x,a)} y={Math.min(y,b)} width={Math.abs(a-x)} height={Math.abs(b-y)} fill={s.color}/>;return <ellipse key={i} cx={(x+a)/2} cy={(y+b)/2} rx={Math.abs(a-x)/2} ry={Math.abs(b-y)/2} fill={s.color}/>}
 function blob(){const root=canvas.current.cloneNode(true);root.removeAttribute('class');root.setAttribute('width','256');root.setAttribute('height','256');return new Blob([new XMLSerializer().serializeToString(root)],{type:'image/svg+xml'})}
 return <div className="dialogBody"><div className="texTools"><select aria-label="编辑贴图" value={id} onChange={e=>{const t=library.find(t=>t.id===e.target.value);Id(t?.id||'');Name(t?.name||'新贴图');Shapes(t?.shapes||[])}}><option value="">新贴图</option>{library.map(t=><option key={t.id} value={t.id}>{t.name}</option>)}</select><input aria-label="贴图名称" value={name} onChange={e=>Name(e.target.value)}/>{[['pencil',Pencil,'画笔'],['rect',Square,'矩形'],['ellipse',Circle,'椭圆']].map(([k,I,t])=><button key={k} title={t} aria-pressed={tool===k} onClick={()=>Tool(k)}><I size={17}/></button>)}<input type="color" aria-label="画笔颜色" value={color} onChange={e=>Color(e.target.value)}/><button title="撤销笔画" disabled={!shapes.length} onClick={()=>Shapes(shapes.slice(0,-1))}><Undo2 size={16}/></button></div>
 <svg ref={canvas} viewBox="0 0 256 256" className="texCanvas" onPointerDown={e=>{e.currentTarget.setPointerCapture(e.pointerId);const p=point(e);stroke.current={tool,color,points:[p,p]};Draft(stroke.current)}} onPointerMove={e=>{const s=stroke.current;if(!s)return;stroke.current={...s,points:s.tool==='pencil'?[...s.points,point(e)]:[s.points[0],point(e)]};Draft(stroke.current)}} onPointerUp={()=>{if(stroke.current){const s=stroke.current;Shapes(prev=>[...prev,s]);stroke.current=null;Draft(null)}}} onPointerCancel={()=>{stroke.current=null;Draft(null)}}>{shapes.map(render)}{draft&&render(draft,'draft')}</svg>
 <div className="texTools"><input aria-label="导入底图" type="file" accept="image/svg+xml,image/png,image/jpeg,image/webp" onChange={async e=>{try{const url=await readImage(e.target.files[0]);Shapes(s=>[...s,{tool:'base',points:[[0,0]],url}])}catch{notify('无法读取图片')}}}/><button onClick={async()=>{const file=new File([blob()],'texture.svg',{type:'image/svg+xml'});try{const url=await readImage(file);const key=id||crypto.randomUUID();save({id:key,name:name.trim()||'贴图',url,shapes});Id(key);notify('已保存贴图')}catch{notify('贴图保存失败')}}}><Save size={15}/>保存贴图</button><button onClick={()=>{const a=document.createElement('a');a.href=URL.createObjectURL(blob());a.download=(name||'贴图')+'.svg';a.click();setTimeout(()=>URL.revokeObjectURL(a.href),1000)}}><Download size={15}/>导出 SVG</button></div></div>
}
