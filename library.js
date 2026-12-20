const el=id=>document.getElementById(id)
const say=text=>el('notice').textContent=text
async function refresh(){
  const list=(await titles()).sort((a,b)=>b.added-a.added)
  const shelf=el('shelf')
  shelf.replaceChildren()
  if(!list.length)shelf.innerHTML='<div id="empty"><b>还没有课程</b><p>点“导入课程”，从本机选择一个课程包。</p></div>'
  for(const item of list){
    const a=document.createElement('a')
    a.href='reader.html#'+item.id
    for(const [tag,text] of [['small',item.label],['b',item.title],['span',item.subtitle],['em',(item.story?'听故事 · ':'')+item.count+' 个单词　进入课程 →']]){
      const node=document.createElement(tag)
      node.textContent=text
      a.append(node)
    }
    shelf.append(a)
  }
}
const pick=el('package')
el('import').onclick=()=>{pick.value='';pick.click()}
pick.onchange=async()=>{
  const file=pick.files[0]
  if(!file)return
  el('import').disabled=true
  try{
    say('正在检查课程包…')
    if(file.size>64000000) return say('课程包超过 64 MB，请拆分为更小的单元。')
    if(!file.size)return say('文件是空的，请重新保存课程包到“我的 iPad”。')
    let text,c
    try{text=await file.text()}catch{return say('读不到文件。请先把课程包保存到“我的 iPad”，再从这里导入。')}
    try{c=JSON.parse(text.replace(/^\uFEFF/,''))}catch{return say('文件内容不完整或不是 JSON。请重新传送完整的课程包。')}
    if(c?.format!=='little-english-1')return say('无法导入。请选择 .course.json 课程包。学习记录备份请在课内恢复。')
    try{validate(c)}catch(error){
      const field=error.message?.match(/^数据格式错误 (lesson[.a-zA-Z0-9_\[\]]*)$/)?.[1]
      return say('课程校验未通过'+(field?'（'+field+'）':'（课程内容或媒体）')+'。请核对课程包和程序版本。')
    }
    const old=await loadCourse(c.id)
    if(old){
      if(old.data.title!==c.data.title)return say('课程编号冲突，已保留原课程。')
      const compatible=['words','phrases','sentences'].every(key=>old.data[key].every(a=>c.data[key].some(b=>b.en===a.en&&b.zh===a.zh)))
      if(!compatible)return say('新版移除了旧题，请使用新的课程编号，原课和记录已保留。')
      if(!confirm('要更新《'+c.data.title+'》吗？若题目有变动，请先导出旧记录。'))return say('已取消更新。')
    }
    try{await saveCourse(c)}catch{return say('无法保存，请检查可用空间和浏览器的存储权限。')}
    await refresh()
    say('已存入本机 · '+c.data.title)
  }catch{say('无法读取本机课程库。请关闭后重开，保留现有课程和网站数据。')}
  finally{pick.value='';el('import').disabled=false}
}
refresh().catch(()=>say('无法打开本地课程库，请检查浏览器存储设置。'))
async function offline(){
  if(!window.isSecureContext||!navigator.serviceWorker||location.protocol==='file:')throw Error()
  if(navigator.serviceWorker.controller){
    navigator.serviceWorker.addEventListener('controllerchange',()=>{
      el('offline').textContent='新版已就绪，请重新打开小小英语屋'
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
offline().catch(()=>el('offline').textContent='离线未就绪 · 请联网从 HTTPS 打开')