const format = 'F3D Project';
const string = value => typeof value === 'string';
const named = value => value && string(value.name) && string(value.id) && value.id.length > 0;
const vector = value => Array.isArray(value) && value.length === 3 && value.every(Number.isFinite);
function collection(values, validate) {
  return Array.isArray(values) && values.every(validate) && new Set(values.map(v => v.id)).size === values.length;
}
export function object(o) {
  return named(o) && string(o.type) && string(o.script) && typeof o.visible === 'boolean'
    && [o.position,o.scale,o.rotation].every(vector)
    && (o.type !== 'player' || [o.speed,o.jump,o.gravity].every(Number.isFinite))
    && (o.children === undefined || collection(o.children,object));
}
export function readProject(text) {
  const file = JSON.parse(text);
  if (file?.format !== format || file.version !== 1) throw Error('请选择版本 1 的 F3D 工程文件');
  const p = file.project;
  if (!named(p) || !p.scenes?.length || !collection(p.scenes,s => named(s) && collection(s.objects,object) && s.objects.filter(o => o.type === 'player').length <= 1)
    || !collection(p.models,m => named(m) && collection(m.children,object))
    || !collection(p.ui,u => u && string(u.id) && string(u.text) && string(u.color) && [u.x,u.y,u.size].every(Number.isFinite))
    || !p.menu || ![p.menu.title,p.menu.start,p.menu.resume].every(string) || typeof p.menu.splash !== 'boolean') throw Error('工程数据不完整，无法加载');
  return p;
}
export function downloadProject(project) {
  const blob = new Blob([JSON.stringify({format,version:1,project},null,2)],{type:'application/json'});
  const url = URL.createObjectURL(blob), link = document.createElement('a');
  link.href = url; link.download = (project.name || '游戏项目') + '.f3d.json'; link.click();
  setTimeout(() => URL.revokeObjectURL(url),5000);
}
