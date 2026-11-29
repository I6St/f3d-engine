import Link from 'next/link';
import {Box, ArrowLeft} from 'lucide-react';
export const metadata={title:'使用教程 · F3D Engine'};
const chapters=[
  ['scene','布置第一个场景',['打开编辑器，在场景层级中选中 Player。将移动速度设为 6，然后点击「运行预览」，用 WASD 走到木桥上，按空格跳跃。','回到设计模式，从资源库拖一棵松树到岛上。按 W 选择移动工具，拖动坐标轴调整位置。用 E 旋转、R 缩放，Ctrl+Z 可以撤销。']],
  ['build','第一人称搭建',['切换到「搭建模式」，视角会移到当前场景的玩家出生点。点击画面控制鼠标，用 WASD 平移，空格上升，Shift 下降。按 Esc 释放鼠标。','把中央准星对准地面，左键放置方块。对准刚放好的方块再点一次，可以堆出第二层。右键移除瞄准的方块。','在触屏上拖动画面调整朝向，用方向键移动，并用「放置」和「移除」操作准星指向的位置。']],
  ['camera','试玩与切换视角',['在「项目设置 → 游戏初始视角」选择第一人称，打开预览并开始游戏。用鼠标环顾，触屏可拖动视图。游戏中按 V 或点击右上角的视角按钮切换。','暂停游戏后选择「保存进度」。下次回到主菜单，选择「继续游戏」即可回到存档的位置和视角。']],
  ['content','添加模型、脚本与界面',['在「我的模型」中点击「创建组合模型」，勾选两个或更多物体并命名。点击生成的模型，就能在场景中放置一个组合实例。','选中一个物体，在属性检查器中打开它的 .js 文件。输入 api.move(0, dt * 0.2, 0)，运行预览后观察它缓慢上升。','从左侧「游戏 UI」添加文本并拖动定位。打开「项目设置」可修改主菜单标题、开始按钮和闪屏。']],
  ['project','保存工程与发布游戏',['要换电脑继续制作，打开「项目设置 → 导出工程」，保存 .f3d.json 文件。在另一台电脑打开编辑器，选择「加载工程」并选取该文件。场景、模型、行为脚本、菜单和 UI 会一起恢复。','要把游戏交给玩家，点击右上角「导出游戏」。解压 ZIP 后打开 index.html 即可游玩。玩家的单槽位存档保存在游玩设备的浏览器中。']]
];
export default function Tutorial(){return <main className="guide"><header><div className="brand"><span className="brandIcon"><Box size={22}/></span>F3D Engine</div><Link href="/"><ArrowLeft size={15}/>返回编辑器</Link></header><div className="guideBody"><nav aria-label="教程目录"><strong>教程目录</strong>{chapters.map(([id,title])=><a href={'#'+id} key={id}>{title}</a>)}</nav><article><h1>使用教程</h1>{chapters.map(([id,title,steps])=><section id={id} key={id}><h2>{title}</h2><ol>{steps.map(s=><li key={s}>{s}</li>)}</ol></section>)}</article></div></main>}
