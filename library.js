const el=id=>document.getElementById(id)
const say=text=>el('notice').textContent=text
const node=(tag,parent,label,cls)=>{
  const n=document.createElement(tag)
  if(label!=null)n.textContent=label
  if(cls)n.className=cls
  parent.append(n)
  return n
}
const icon=(parent,path)=>parent.insertAdjacentHTML('beforeend','<svg aria-hidden="true" viewBox="0 0 24 24"><path d="'+path+'"/></svg>')
let courses=[]
function stats(item){
  const key='progress-v2:english-review-v1:'+new URL('reader.html',location.href).pathname+':'+item.id+':'+(item.previousTitle||item.title)
  const date=new Date()
  const day=[date.getFullYear(),String(date.getMonth()+1).padStart(2,'0'),String(date.getDate()).padStart(2,'0')].join('-')
  try{
    const rows=JSON.parse(localStorage.getItem(key))?.reviews||[]
    return {due:rows.filter(r=>r.due<=day).length,book:rows.length}
  }catch{return {due:0,book:0}}
}
async function refresh(){
  const list=await titles()
  const sort=new Intl.Collator('en',{numeric:true})
  courses=list.sort((a,b)=>a.pages&&b.pages?sort.compare(a.label.replace(/\s+/g,' '),b.label.replace(/\s+/g,' ')):Number(!!b.pages)-Number(!!a.pages)||b.added-a.added)
  const shelf=el('shelf')
  shelf.replaceChildren()
  el('count').textContent=list.length+' 个单元'
  if(!list.length)shelf.innerHTML='<div id="empty"><b>添加第一课</b><p>点「导入课程」，选择保存在本机的 .course.json 文件。</p></div>'
  for(const item of courses){
    Object.assign(item,stats(item))
    const a=node('a',shelf)
    a.href='reader.html#'+item.id
    const picture=node('div',a,null,'photo')
    if(item.photo){
      const cover=node('img',picture)
      cover.alt=''
      cover.loading='lazy'
      cover.src=item.photo
    }else node('i',picture,item.story?'📖':'✏️')
    const unit=item.label.match(/unit\s+(\d+)/i)
    if(unit)node('span',picture,'Unit '+unit[1],'badge')
    const copy=node('div',a,null,'copy')
    const info=node('div',copy)
    node('span',info,item.label.split(/\s*(?:\/|·|•)\s*/)[0],'kicker')
    node('b',info,item.title).lang='en'
    const meta=node('div',info,null,'meta')
    icon(meta,'M12 6Q7 3 2 5v15q5-2 10 1 5-3 10-1V5q-5-2-10 1v15')
    meta.append(item.pages?item.pages+' 页课本':item.count+' 个单词')
    if(item.movies){
      icon(meta,'M3 5h12v14H3zM15 10l6-4v12l-6-4')
      meta.append(item.movies+' 个视频')
    }
    const arrow=node('span',copy,null,'go')
    icon(arrow,'M4 12h16M13 5l7 7-7 7')
  }
  for(const k of ['due','book'])el(k).querySelector('b').textContent=list.reduce((n,c)=>n+c[k],0)
}
for(const [id,title] of [['due','今日复习'],['book','错题本'],['parent','家长中心']]){
  el(id).onclick=()=>{
    el('heading').textContent=title
    el('guide').hidden=id!=='parent'
    const opts=el('options')
    opts.replaceChildren()
    const rows=courses.filter(c=>id==='parent'||c[id])
    if(!rows.length&&id!=='parent')node('p',opts,id==='due'?'今天没有到期的题目。':'练习时答错或使用提示的题目，会收在这里。')
    for(const c of rows){
      const link=node('a',opts,c.title)
      link.href='reader.html#'+c.id+'/'+(id==='parent'?'family':id)
      node('span',link,(id==='parent'?'查看与备份':c[id]+' 题')+' ›')
    }
    el('panel').showModal()
  }
}
el('close').onclick=()=>el('panel').close()
async function importCourse(file){
  say('正在检查课程包…')
  const c=await unpack(file,(i,n)=>say('正在读取图片和录音 '+i+' / '+n))
  try{validate(c)}catch{throw Error('课程校验未通过，请检查文件内容和程序版本。')}
  const old=await loadCourse(c.id)
  if(old){
    if(old.data.title!==c.data.title&&old.data.title!==c.previousTitle||
       (old.previousTitle||old.data.title)!==(c.previousTitle||c.data.title)||old.study&&!c.study)
      throw Error('课程编号冲突，已保留原课程。')
    const compatible=['words','phrases','sentences'].every(key=>old.data[key].every(a=>c.data[key].some(b=>b.en===a.en&&b.zh===a.zh)))
    if(!compatible)throw Error('新版移除了旧题，原课和记录已保留。')
    if(!confirm('更新《'+old.data.title+'》为《'+c.data.title+'》？已有学习记录会保留。建议先在家长中心导出备份。'))return '已取消更新。'
  }
  try{await saveCourse(c)}catch{throw Error('无法保存。请检查课程图片、本机可用空间和存储权限。')}
  return '已存入本机 · '+c.data.title
}
const pick=el('package')
el('import').onclick=()=>{pick.value='';pick.click()}
pick.onchange=async()=>{
  if(!pick.files.length)return
  el('import').disabled=true
  const results=[]
  try{
    for(const file of pick.files){
      try{results.push(await importCourse(file))}catch(e){results.push(e.message)}
    }
    await refresh()
    say(results.join('　'))
  }catch{say('无法读取本机课程库。请关闭后重开，保留现有课程和网站数据。')}
  finally{pick.value='';el('import').disabled=false}
}
pick.multiple=true
window.addEventListener('pageshow',e=>{if(e.persisted){el('panel').close();refresh()}})
refresh().catch(()=>say('无法打开本地课程库，请检查浏览器存储设置。'))
async function offline(){
  if(!window.isSecureContext||!navigator.serviceWorker||location.protocol==='file:')throw Error()
  if(navigator.serviceWorker.controller){
    navigator.serviceWorker.addEventListener('controllerchange',()=>{
      el('offline').textContent='新版已就绪，请重新打开 PU加油站'
    },{once:true})
  }
  const reg=await navigator.serviceWorker.register('./sw.js',{updateViaCache:'none'})
  reg.update().catch(()=>{})
  await navigator.serviceWorker.ready
  const installed=await caches.keys()
  if(!installed.includes('english-shell-'+version))throw Error()
  const cache=await caches.open('english-shell-'+version)
  if(!(await Promise.all(files.map(f=>cache.match(f)))).every(Boolean))throw Error()
  el('offline').textContent='✓ 离线程序已就绪'
}
offline().catch(()=>el('offline').textContent='离线未就绪 · 请联网重试')