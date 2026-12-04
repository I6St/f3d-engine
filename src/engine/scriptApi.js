export const signatures={
 setPlayerModel:'(modelId:string):boolean',lookAt:'(targetId:string):boolean',forcePerspective:'(mode:"first"|"third"|"free"):boolean',sleep:'(ms:number):Promise<void>',
 setFontSize:'(id:string,size:number):boolean',setColor:'(id:string,color:string):boolean',setDevice:'(id:string,device:"all"|"mobile"|"desktop"):boolean',
 onKey:'(code:string,callback:(code:string)=>void,phase?:"down"|"up"):()=>void',onMouse:'(button:number,callback:(button:number)=>void,phase?:"down"|"up"):()=>void',
 onJump:'(callback:(player:F3D)=>void):()=>void',setSaveEnabled:'(enabled:boolean):void',isSaveEnabled:'():boolean',onFrame:'(callback:(dt:number)=>void):()=>void',move:'(x:number, y:number, z:number):void',scale:'(x:number, y?:number, z?:number):void',
 position:'(x:number, y:number, z:number):void',rotate:'(x:number, y:number, z:number):void',
 show:'():void',hide:'():void',camera:'(x:number, y:number, z:number):void',follow:'():void',
 scene:'(id:string):void',sound:'(name:"jump"|"coin"|"click"|"portal"):void',save:'():boolean',
 object:'(id:string):F3D | null',spawn:'(modelId:string, instanceId:string, x?:number, y?:number, z?:number):F3D',
 getText:'(id:string):string | null',setText:'(id:string, text:string):boolean',clicked:'(id:string):boolean',showMenu:'(title:string, controls:Array<{id:string,type:"button"|"input"|"select",label?:string,value?:string,options?:string[]}>):Promise<{action:string|null,values:Record<string,string>}>',
 toast:'(text:string, durationMs?:number):void',dialog:'(text:string):void',die:'(reason?:string):void',onDeath:'(callback:(reason:string)=>void):void',
 giveItem:'(id:string, count?:number):number',removeItem:'(id:string, count?:number):number',itemCount:'(id:string):number',setBackpackSize:'(slots:number):boolean',
 onInteract:'(callback:(player:F3D)=>void):void',equip:'(itemId:string):boolean',
 onCollision:'(targetId:string, callback:(other:F3D)=>void):void'
};
export const docs={
 setPlayerModel:['按模型 ID 更换玩家外观；空字符串恢复默认玩家。','api.setPlayerModel("hero")'],
 lookAt:['让当前物体的本地正 Z 轴指向目标物体。目标不存在时返回 false。','api.lookAt("door")'],
 forcePerspective:['锁定第一或第三人称；free 解除锁定。','api.forcePerspective("first")'],
 sleep:['返回等待指定毫秒后完成的 Promise。在 async 函数中可用 await。','async function hint(){ await api.sleep(500); api.toast("开始") }'],
 setFontSize:['按 UI ID 设置字号，单位像素。','api.setFontSize("score", 22)'],
 setColor:['按 UI ID 设置文字颜色，接受 CSS 颜色。','api.setColor("score", "#ffcc66")'],
 setDevice:['设置 UI 显示范围：all、mobile 或 desktop。','api.setDevice("jumpHint","mobile")'],
 onKey:['监听游戏中的键盘按键，使用 KeyboardEvent.code。默认按下，可选 up；返回取消监听函数。','api.onKey("KeyF", () => api.toast("F"))'],
 onMouse:['监听视口鼠标按键。0 左键、1 中键、2 右键；可选 up。返回取消监听函数。','api.onMouse(0, () => api.sound("click"))'],
 onJump:['玩家成功起跳时触发一次，返回取消监听函数。默认静音，可自行播放音效。','api.onJump(() => api.sound("jump"))'],setSaveEnabled:['启用或禁用本局存档写入。禁用时隐藏暂停菜单的保存按钮，已有存档可继续读取。','api.setSaveEnabled(false)'],isSaveEnabled:['查询当前是否允许写入存档。','api.isSaveEnabled()'],onFrame:['注册逐帧回调，dt 以秒为单位。游戏暂停时停止，返回函数可取消注册。','api.onFrame(dt => update(dt))'],move:['按三个轴的增量移动物体。每帧移动时乘以 dt 可保持速度一致。','api.move(dt * 2, 0, 0)'],
 scale:['设置各轴缩放倍数。省略 y、z 时使用 x 的值。','api.scale(2)'],
 position:['设置物体在场景中的坐标。','api.position(3, 0, 1)'],
 rotate:['设置各轴的绝对旋转角度，单位为弧度。','api.rotate(0, Math.PI / 2, 0)'],
 show:['显示当前物体。','api.show()'],hide:['隐藏物体，同时停止其碰撞和交互检测。','api.hide()'],
 camera:['将摄像机固定在指定坐标并朝向玩家。','api.camera(2, 4, 6)'],
 follow:['恢复当前第一人称或第三人称玩家摄像机。','api.follow()'],
 scene:['按场景 ID 或名称请求在本帧结束时切换场景。','api.scene("大厅")'],
 sound:['播放一种预制音效，可选 jump、coin、click 或 portal。','api.sound("coin")'],
 save:['把当前场景、物体变换、可见性、视角和手持物品保存到唯一存档槽。','api.save()'],
 object:['按 ID 查找当前场景物体。找到时返回操作句柄，否则返回 null。','api.object("door")?.hide()'],
 spawn:['从模型 ID 创建实例并返回句柄。实例 ID 必须唯一，坐标默认均为 0。模型不存在或实例 ID 重复时抛出错误。','if (!api.object("box1")) api.spawn("crate", "box1", 2, 0, 1)'],
 onCollision:['订阅与目标 ID 的包围盒接触事件。首次接触时调用回调，分离后可再次触发。','api.onCollision("coin", other => other.hide())'],
 getText:['读取游戏 UI 文本或按钮标题。找不到 ID 时返回 null。','api.getText("score")'],setText:['修改游戏 UI 元素文字，成功返回 true。','api.setText("score", "10")'],clicked:['消费一次指定按钮的点击，主循环可逐帧查询。','if (api.clicked("start")) api.sound("click")'],showMenu:['显示表单并暂停游戏，返回 Promise。action 是点击的按钮 ID，取消时为 null；values 按字段 ID 保存输入与选择。','if (api.clicked("settings")) api.showMenu("设置", [{id:"name",type:"input",label:"昵称"},{id:"ok",type:"button",label:"确定"}]).then(r => { if(r.action === "ok") api.setText("playerName", r.values.name) })'],
 toast:['显示非阻塞消息。持续时间以毫秒计，默认 2800。','api.toast("获得钥匙")'],
 dialog:['显示消息对话框，确认后继续游戏。','api.dialog("任务完成")'],
 die:['使玩家回到出生点并触发死亡事件。默认原因为 script。','api.die("trap")'],
 onDeath:['监听玩家死亡。跌出场景时原因为 fall，脚本可传入自定义原因。','api.onDeath(reason => api.toast("已重生：" + reason))'],
 giveItem:['发放物品，返回实际放入数量。容量不足时只放入能装下的部分。','api.giveItem("coin", 5)'],removeItem:['扣除指定数量，返回实际扣除数量。','api.removeItem("coin", 2)'],itemCount:['查询快捷栏与背包中该物品的总数量。','api.itemCount("coin")'],setBackpackSize:['调整额外背包容量（0 至 4096 格）。空间不足时返回 false，库存保持原状。','api.setBackpackSize(30)'],
 onInteract:['为当前物体注册交互回调。开启交互后，玩家在范围内按 E 或点击提示即可触发；回调收到玩家句柄。','api.onInteract(player => { api.sound("click"); api.hide() })'],
 equip:['按物品 ID 切换手持物品。成功返回 true，未找到返回 false。','api.equip("lantern")']
};
export const apiDeclarations='interface F3D { readonly id:string; x:number; y:number; z:number; direction:number; state:Record<string,any>; '+Object.entries(signatures).map(([k,v])=>'\n/** '+docs[k][0]+' */\n'+k+v+';').join(' ')+' } declare const api:F3D; declare const dt:number;';
export function registerCompletions(monaco){
 const ts=monaco.languages.typescript||monaco.typescript;
 const lib=ts?.javascriptDefaults?.addExtraLib(apiDeclarations,'f3d-api.d.ts');
 const provider=monaco.languages.registerCompletionItemProvider('javascript',{triggerCharacters:['.'],provideCompletionItems(model,pos){
   const prefix=model.getLineContent(pos.lineNumber).slice(0,pos.column-1);
   if(!/\.\w*$/.test(prefix))return {suggestions:[]};
   const word=model.getWordUntilPosition(pos);
   return {suggestions:Object.entries(signatures).map(([name,sig])=>({label:name,detail:name+sig,documentation:{value:docs[name][0]+'\n\n'+docs[name][1]},kind:monaco.languages.CompletionItemKind.Method,insertText:name+'($0)',insertTextRules:monaco.languages.CompletionItemInsertTextRule.InsertAsSnippet,range:{startLineNumber:pos.lineNumber,endLineNumber:pos.lineNumber,startColumn:word.startColumn,endColumn:pos.column}}))};
 }});
 return ()=>{lib?.dispose();provider.dispose()};
}
