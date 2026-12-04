import {docs,signatures} from '../../engine/scriptApi';
import Link from 'next/link';
import {Box, ArrowLeft} from 'lucide-react';
export const metadata={title:'使用教程 · F3D Engine'};
const chapters=[
  ['scene','布置第一个场景',['打开编辑器，在场景层级中选中 Player。将移动速度设为 6，然后点击「运行预览」，用 WASD 走到木桥上，按空格跳跃。','回到设计模式，从资源库拖一棵松树到岛上。点击场景画布后，用 WASD 沿地面移动视角。要移动物体，点击工具栏的移动按钮，再拖动坐标轴。用 E 旋转、R 缩放，Ctrl+Z 可以撤销。']],
  ['build','第一人称搭建',['切换到「搭建模式」，视角会移到当前场景的玩家出生点。点击画面控制鼠标，用 WASD 平移，空格上升，Shift 下降。按 Esc 释放鼠标。','把中央准星对准地面，右键放置、左键移除。搭建工具使用半格尺寸，可选择方块、球体或三棱锥。「退出搭建」返回场景。','在触屏上拖动画面调整朝向，用方向键移动，并用「放置」和「移除」操作准星指向的位置。']],
  ['camera','试玩与切换视角',['在「项目设置 → 游戏初始视角」选择第一人称，打开预览并开始游戏。用鼠标环顾，触屏可拖动视图。游戏中按 V 或点击右上角的视角按钮切换。','暂停游戏后选择「保存进度」。下次回到主菜单，选择「继续游戏」即可回到存档的位置和视角。']],
  ['content','添加模型、脚本与界面',['在「我的模型」中点击「创建组合模型」，勾选两个或更多物体并命名。点击生成的模型，就能在场景中放置一个组合实例。','选中一个物体，在属性检查器中打开它的 .js 文件。输入 api.move(0, dt * 0.2, 0)，运行预览后观察它缓慢上升。','从左侧「游戏 UI」添加文本并拖动定位。打开「项目设置」可修改主菜单标题、开始按钮和闪屏。']],
  ['events','物体 ID 与事件',['在属性检查器中设置场景内唯一的 ID。例如把金币命名为 coin，然后在玩家脚本中输入 api.onCollision("coin", other => { api.sound("coin"); other.hide(); })。接触时播放音效，并隐藏金币。','左侧「游戏主循环」打开 main.js。它在新游戏或读档开始时执行一次；顶层变量和函数可供物体、物品脚本使用。需要循环时写 api.onFrame(dt => update(dt))，dt 为秒。输入 api. 可查看方法补全。']],
  ['templates','模型与贴图',['打开「我的模型 → 模型编辑器」，新建模型并设置 ID。选择部件可调整位置、旋转、缩放和表面贴图。选择「所有面共用」上传底图，再选择某个面上传覆盖图。','假设模型 ID 为 crate，在 main.js 输入 if (!api.object("box1")) api.spawn("crate", "box1", 2, 0, 1)。随后可通过 api.object("box1").move(dt, 0, 0) 移动实例。']],
  ['play','交互与物品',['在物体属性中启用「交互功能」，设置提示文本和距离。在物体脚本中用 api.onInteract 注册回调。玩家靠近后按 E，触屏玩家可点提示。','打开左侧「物品库」，新建物品、上传图标、选取手持模型并编辑使用脚本。游戏中点击物品栏切换物品，左键或右键均可使用。物品脚本中的 mouseButton 为 "left" 或 "right"；触屏「使用」对应 "right"。','在搭建模式的尺寸栏输入 X、Y、Z 缩放倍数。长按右键查看半透明预览，松开后放置。短按仍使用半格大小。']],
  ['project','保存工程与发布游戏',['要换电脑继续制作，打开「项目设置 → 导出工程」，保存 .f3d.json 文件。在另一台电脑打开编辑器，选择「加载工程」并选取该文件。场景、模型、行为脚本、菜单和 UI 会一起恢复。','要把游戏交给玩家，点击右上角「导出游戏」。解压 ZIP 后打开 index.html 即可游玩。玩家的单槽位存档保存在游玩设备的浏览器中。']]
];
export default async function Tutorial({searchParams}){const embedded=(await searchParams)?.embedded==='1';return <main className="guide"><header><div className="brand"><span className="brandIcon"><Box size={22}/></span>F3D Engine</div>{!embedded&&<Link href="/"><ArrowLeft size={15}/>返回编辑器</Link>}</header><div className="guideBody"><nav aria-label="教程目录"><strong>教程目录</strong>{chapters.map(([id,title])=><a href={'#'+id} key={id}>{title}</a>)}<a href="#api">脚本 API 参考</a></nav><article><h1>使用教程</h1>{chapters.map(([id,title,steps])=><section id={id} key={id}><h2>{title}</h2><ol>{steps.map(s=><li key={s}>{s}</li>)}</ol></section>)}<section id="api"><h2>脚本 API 参考</h2><p>api.x、api.y、api.z 可直接读写物体坐标。api.direction 是绕 Y 轴的朝向角（弧度）。api.id 是当前物体 ID，api.state 用于保留跨帧状态。dt 是帧间隔秒数。主循环和物品使用脚本以玩家为当前物体，物品使用事件中的 dt 为 0。</p>{Object.entries(signatures).map(([name,sig])=><section key={name}><h3><code>api.{name}</code></h3><code>{name+sig}</code><p>{docs[name][0]}</p><pre>{docs[name][1]}</pre></section>)}</section></article></div></main>}
