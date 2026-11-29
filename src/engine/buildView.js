import * as T from 'three';

export function createBuildView(canvas, action) {
  const camera = new T.PerspectiveCamera(72,1,.04,300);
  camera.rotation.order='YXZ';
  const keys=new Set(), move=new T.Vector3(), axis=new T.Vector3(0,1,0);
  let enabled=false, held=null,rightStart=null;
  canvas.tabIndex=0;
  function reset(player) {
    camera.position.fromArray(player?.position || [0,0,0]);
    camera.position.y+=1.55;
    camera.rotation.set(-.32,.55,0);
    camera.updateMatrixWorld();
  }
  function stop() {
    keys.clear(); held=null;rightStart=null;
    if(document.pointerLockElement===canvas) document.exitPointerLock();
  }
  function key(e) {
    if(!enabled || !['KeyW','KeyA','KeyS','KeyD','Space','ShiftLeft','ShiftRight'].includes(e.code))return;
    e.preventDefault();e.stopPropagation();
    if(e.type==='keydown')keys.add(e.code);else keys.delete(e.code);
  }
  function down(e) {
    if(!enabled)return;
    canvas.focus({preventScroll:true});
    if(e.pointerType==='mouse' && e.button===2){rightStart=performance.now();canvas.setPointerCapture(e.pointerId);return}
    if(e.pointerType==='mouse' && document.pointerLockElement===canvas){action(e.button);return}
    held={id:e.pointerId,x:e.clientX,y:e.clientY,moved:false};
    canvas.setPointerCapture(e.pointerId);
    if(e.pointerType==='mouse' && e.button===0)canvas.requestPointerLock?.()?.catch(()=>{});
  }
  function look(e) {
    if(!enabled || (!held && document.pointerLockElement!==canvas))return;
    if(held && Math.hypot(e.clientX-held.x,e.clientY-held.y)>4)held.moved=true;
    camera.rotation.y-=e.movementX*.004;
    camera.rotation.x=T.MathUtils.clamp(camera.rotation.x-e.movementY*.004,-1.52,1.52);
    camera.updateMatrixWorld();
  }
  function up(e) {
    if(e.type==='pointercancel'){rightStart=null;held=null;return}
    if(enabled && e.button===2 && rightStart!==null){const large=performance.now()-rightStart>=350;rightStart=null;action(2,large);return}
    if(enabled && held && !held.moved && document.pointerLockElement!==canvas && e.pointerType==='mouse')action(e.button);
    held=null;
  }
  function lockChange(){held=null;if(document.pointerLockElement!==canvas)keys.clear()}
  const events=[[canvas,'keydown',key],[canvas,'keyup',key],[canvas,'pointerdown',down],[canvas,'pointermove',look],[canvas,'pointerup',up],[canvas,'pointercancel',up],[canvas,'blur',stop],[window,'blur',stop],[document,'pointerlockchange',lockChange]];
  events.forEach(([el,type,fn])=>el.addEventListener(type,fn));
  return {camera,reset,stop,keys,action,get preview(){return enabled&&rightStart!==null&&performance.now()-rightStart>=350},
    enable(value){enabled=value;if(!value)stop()},
    step(dt){move.set(+keys.has('KeyD')-keys.has('KeyA'),+keys.has('Space')-Number(keys.has('ShiftLeft')||keys.has('ShiftRight')),+keys.has('KeyS')-keys.has('KeyW'));move.normalize().applyAxisAngle(axis,camera.rotation.y);camera.position.addScaledVector(move,dt*5);camera.updateMatrixWorld()},
    dispose(){stop();events.forEach(([el,type,fn])=>el.removeEventListener(type,fn))}
  };
}
