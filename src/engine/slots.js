const amount=n=>Number.isSafeInteger(n)&&n>0?n:0;
export class Slots {
 constructor(items,hotbar=5,backpack=20){
   this.items=new Map(items.map(i=>[i.id,i]));
   this.hotbar=Math.min(10,Math.max(1,Math.floor(hotbar)||5));
   this.cells=Array(this.hotbar+backpack).fill(null);
   this.selected=0;
 }
 count(id){return this.cells.reduce((n,s)=>n+(s?.id===id?s.count:0),0)}
 give(id,n=1){
   const item=this.items.get(id);if(!item||!amount(n))return 0;
   const limit=amount(item.maxStack)||Number.MAX_SAFE_INTEGER;
   let left=Math.min(n,Number.MAX_SAFE_INTEGER-this.count(id)),available=left;
   for(const slot of this.cells){if(!left)break;if(slot?.id!==id)continue;const add=Math.min(left,limit-slot.count);slot.count+=add;left-=add}
   for(let i=0;i<this.cells.length&&left;i++){if(this.cells[i])continue;const add=Math.min(left,limit);this.cells[i]={id,count:add};left-=add}
   return available-left;
 }
 take(id,n=1){
   if(!amount(n))return 0;
   let left=n;
   for(let i=this.cells.length-1;i>=0&&left;i--){const slot=this.cells[i];if(slot?.id!==id)continue;const removed=Math.min(left,slot.count);left-=removed;slot.count-=removed;if(!slot.count)this.cells[i]=null}
   return n-left;
 }
 resize(n){
   if(!Number.isSafeInteger(n)||n<0||n>4096)return false;
   const length=n+this.hotbar,occupied=this.cells.slice(length).filter(Boolean);
   const next=this.cells.slice(0,length);while(next.length<length)next.push(null);
   const original=this.cells;this.cells=next.map(s=>s?{...s}:null);
   for(const s of occupied)if(this.give(s.id,s.count)!==s.count){this.cells=original;return false}
   return true;
 }
}
