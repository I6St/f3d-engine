export function createGameUi(definitions, hud, releaseControls) {
  const elements = new Map();
  const clicks = new Map();
  const panel = document.createElement('dialog');
  panel.className = 'script-menu';
  document.body.append(panel);
  for (const definition of definitions) {
    const button = definition.type === 'button';
    const node = document.createElement(button ? 'button' : 'span');
    node.dataset.uiId = definition.id;
    Object.assign(node.style, {
      position:'absolute', left:definition.x+'%', top:definition.y+'%',
      fontSize:definition.size+'px', color:definition.color
    });
    node.textContent = definition.text;
    if (button) {
      node.type = 'button';
      node.style.pointerEvents = 'auto';
      node.onclick = () => clicks.set(definition.id,(clicks.get(definition.id)||0)+1);
    }
    elements.set(definition.id,node);
    hud.append(node);
  }
  const device=matchMedia('(pointer:coarse)');
  function setDevice(id,mode){const node=elements.get(id);if(!node||!['all','mobile','desktop'].includes(mode))return false;node.dataset.device=mode;node.hidden=mode==='mobile'&&!device.matches||mode==='desktop'&&device.matches;return true}
  function refresh(){for(const [id,node] of elements)setDevice(id,node.dataset.device||'all')}
  for(const u of definitions)setDevice(u.id,u.device||'all');
  device.addEventListener('change',refresh);
  function showMenu(title, controls) {
    if(panel.open)throw Error('已有菜单打开');
    if(!Array.isArray(controls))throw Error('菜单控件必须是数组');
    const ids=new Set(), fields=new Map();
    const heading=document.createElement('h2');heading.textContent=title;
    panel.replaceChildren(heading);
    let action=null;
    for(const control of controls){
      if(!control || typeof control.id!=='string'||!control.id.trim()||ids.has(control.id))throw Error('菜单控件需要唯一 ID');
      ids.add(control.id);
      if(control.type==='button'){
        const button=document.createElement('button');button.type='button';button.textContent=control.label||control.id;
        button.dataset.uiId=control.id;button.onclick=()=>{action=control.id;panel.close()};panel.append(button);continue;
      }
      if(!['input','select'].includes(control.type))throw Error('未知的菜单控件类型');
      const label=document.createElement('label');label.append(control.label||control.id);
      const field=document.createElement(control.type);field.dataset.uiId=control.id;
      if(control.type==='select'){
        for(const value of control.options||[]){const option=document.createElement('option');option.value=option.textContent=String(value);field.append(option)}
      }
      if(control.value!==undefined)field.value=String(control.value);
      fields.set(control.id,field);label.append(field);panel.append(label);
    }
    const cancel=document.createElement('button');cancel.textContent='取消';cancel.onclick=()=>panel.close();panel.append(cancel);
    releaseControls();panel.showModal();
    return new Promise(resolve=>panel.addEventListener('close',()=>resolve({action,values:Object.fromEntries([...fields].map(([id,field])=>[id,field.value]))}),{once:true}));
  }
  return {
    panel, reset(){clicks.clear();if(panel.open)panel.close();for(const u of definitions){const n=elements.get(u.id);n.textContent=u.text;n.style.fontSize=u.size+'px';n.style.color=u.color;setDevice(u.id,u.device||'all')}},
    api:{
      setDevice,setFontSize(id,size){const n=elements.get(id);if(!n||!Number.isFinite(size)||size<=0)return false;n.style.fontSize=size+'px';return true},setColor(id,color){const n=elements.get(id);if(!n||!CSS.supports('color',color))return false;n.style.color=color;return true},
      getText:id=>elements.get(id)?.textContent??null,
      setText(id,text){const node=elements.get(id);if(!node)return false;node.textContent=String(text);return true},
      clicked(id){const count=clicks.get(id)||0;if(!count)return false;clicks.set(id,count-1);return true},
      showMenu
    }
  };
}
