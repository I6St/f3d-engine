import * as T from 'three';

export const primitiveTypes=['cube','sphere','pyramid'];
export function faceNames(type){
 if(type==='cube')return ['右','左','上','下','前','后'];
 if(type==='pyramid')return ['侧面 1','侧面 2','侧面 3','底面'];
 if(type==='sphere')return Array.from({length:80},(_,i)=>'面 '+(i+1));
 return [];
}
export function applySurface(mesh,source){
 const slots=source.textures||{};
 if(!Object.values(slots).some(Boolean))return;
 const cache=new Map();
 function material(url){
   if(cache.has(url))return cache.get(url);
   const map=url?new T.TextureLoader().load(url):null;
   if(map)map.colorSpace=T.SRGBColorSpace;
   const m=new T.MeshStandardMaterial({map,transparent:!!map,alphaTest:map?.001:0,depthWrite:!map,color:map?0xffffff:mesh.material.color,flatShading:true});
   cache.set(url,m);return m;
 }
 const geo=mesh.geometry;
 if(source.type==='sphere'||source.type==='pyramid'){
   geo.clearGroups();
   const count=geo.index?.count??geo.attributes.position.count;
   for(let i=0;i<count;i+=3){const face=i/3;geo.addGroup(i,3,source.type==='pyramid'?Math.min(3,face):face)}
 }
 const previous=mesh.material;
 mesh.material=geo.groups.length?Array.from({length:Math.max(...geo.groups.map(g=>g.materialIndex))+1},(_,i)=>material(slots[i]||slots.all)):material(slots.all);
 previous.dispose();mesh.castShadow=mesh.receiveShadow=true;
}
export function packTextures(project,zip){
 const seen=new Map();
 function visit(o){
   for(const url of Object.values(o.textures||{})){
     if(!url||seen.has(url))continue;
     const match=/^data:image\/(png|jpeg|webp|svg\+xml);base64,(.+)$/.exec(url);
     if(!match)continue;
     const path='textures/'+(seen.size+1)+'.'+(match[1]==='svg+xml'?'svg':match[1]);
     zip.file(path,match[2],{base64:true});seen.set(url,path);
   }
   o.children?.forEach(visit);
 }
 project.scenes.forEach(s=>s.objects.forEach(visit));project.models.forEach(visit);
}
