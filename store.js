function validateStudy(data,info){
  if(!data.story||data.scene)throw Error('检查跟读课')
  check(studySchema,info,'study')
  if(info.panels&&info.panels.length!==data.story.sections.length)throw Error('检查独立插图数量')
  if(info.supplement){
    const cards=new Set([...data.words,...data.phrases,...data.sentences,...info.pages.flatMap(p=>p.points)].map(c=>c.en))
    for(const c of info.supplement.clips){
      if(!cards.delete(c.en)||c.start>=c.end||c.times[0]<c.start||c.times.at(-1)>=c.end||
         c.times.some((t,i)=>i&&t<=c.times[i-1])||
         c.times.length!==(c.context||c.en).match(/[a-z]+(?:['’][a-z]+)*/gi)?.length)throw Error('检查补充原声 '+c.en)
    }
  }
  const readings=[{sections:data.story.sections,lines:info.lines},...(info.readings||[])]
  if(info.readings&&!info.mainName) throw Error('需要指定第一篇课文名')
  for(const {lines:rows,sections} of readings){
    let previous=0
    if(rows.length!==sections.length)throw Error('跟读段数不符')
    rows.forEach((lines,i)=>{
      const s=sections[i]
      if(!s.frame||(!i&&s.frame.start!==0)||(i&&s.frame.start<=sections[i-1].frame.start)||
        lines.map(l=>l.en).join('\n')!==s.en) throw Error('检查跟读图文 '+i)
      for(const l of lines){
        if(l.en.match(/[a-z]+(?:['’][a-z]+)*/gi)?.length!==l.times.length ||
          l.start<previous || l.start<s.frame.start || l.end>(sections[i+1]?.frame.start??Infinity) ||
          l.start>l.times[0] || l.times.at(-1)>=l.end || l.times.some((t,j)=>j>0&&t<=l.times[j-1]))throw Error('跟读时间错误 '+l.en)
        previous=l.end
      }
    })
  }
  const ids=new Set(info.pages.map(p=>p.number))
  if(ids.size!==info.pages.length||!ids.has(info.openPage)||!info.pages.some(p=>p.number===info.openMovie&&p.video))throw Error('检查教材页码')
  const files=new Set([data.story.track])
  for(const image of info.panels||[])files.add(image)
  if(info.supplement)files.add(info.supplement.track)
  if(data.cover)files.add(data.cover.image)
  for(const r of info.readings||[])files.add(r.track)
  for(const p of info.pages){
    const s=readings[p.reading??0]?.sections
    if(!s||!Number.isInteger(p.number)||!Number.isInteger(p.reading??0)||!!p.movie!==!!p.video||
       !/^[a-z0-9-]+\.jpg$/.test(p.image)||p.video&&!/^[a-z0-9-]+\.mp4$/.test(p.video))throw Error('页码错误')
    for(const dot of p.points)if(dot.part?(!Number.isInteger(dot.part)||!s[dot.part-1]||dot.en||dot.zh):(!dot.en||!dot.zh))throw Error('点位错误')
    files.add(p.image)
    if(p.video)files.add(p.video)
  }
  if(info.shelfFrame&&!files.has(info.shelfFrame.image))throw Error("检查书架图片")
  for(const r of readings)for(const s of r.sections)if(!files.has(s.frame.image))throw Error('缺少图片')
  return files
}
const mime=file=>({jpg:'image/jpeg',mp3:'audio/mpeg',mp4:'video/mp4',wav:'audio/wav'})[file.slice(-3)]
function validate(c){
  const ensure=ok=>{if(!ok)throw Error('课程包格式不正确')}
  const study=c.format==='little-english-2'
  ensure((study||c.format==='little-english-1')&&typeof c.id==='string'&&/^[a-z0-9-]{1,90}$/.test(c.id))
  const d=c.data
  check(schema,d,'lesson')
  ensure(d.practice&&d.words.filter(w=>/^[a-z]+$/i.test(w.en)).length>=(d.roundSize||3))
  for(const list of [d.words,d.phrases,d.sentences]){
    ensure(list.length>=3)
    for(const lang of ['en','zh'])ensure(new Set(list.map(x=>x[lang].trim().toLowerCase())).size===list.length)
  }
  if(d.roundSize)ensure(d.phrases.length>=5)
  if(study){
    const needed=validateStudy(d,c.study)
    ensure(!c.previousTitle||typeof c.previousTitle==='string')
    ensure(c.assets.length===needed.size)
    for(const a of c.assets){
      ensure(needed.delete(a.file)&&/^[a-z0-9-]+\.(jpg|mp3|mp4|wav)$/.test(a.file))
      const blob=c.media[a.file]
      ensure(blob instanceof Blob&&blob.type===mime(a.file)&&blob.size===a.size)
    }
  }else ensure(!c.study&&!c.previousTitle&&!c.media)
  const media=(src,type)=>ensure(typeof src==='string'&&src.startsWith('data:'+type+';base64,')&&src.length>100)
  if(d.scene)media(c.picture,'image/svg+xml')
  if(d.cover){
    if(!study)media(c.cover,'image/jpeg')
    const items=d.cover.scenes.flatMap(s=>s.items)
    ensure(d.story&&items.length===d.words.length&&items.every(i=>i.x||i.prompt)&&d.words.every(w=>items.some(i=>i.word===w.en)))
  }
  if(d.story){
    if(!study)media(c.audio,'audio/mpeg')
    ensure(d.story.groups.every(g=>Number.isInteger(g.count))&&d.story.groups.reduce((a,g)=>a+g.count,0)===d.phrases.length)
    if(!study)for(const p of c.pages)media(p.src,'image/jpeg')
    if(d.story.sections.some(s=>s.frame)){
      let last=-1
      for(const {frame} of d.story.sections){
        ensure(frame&&frame.start>last&&(last!==-1||frame.start===0)&&/^[a-z0-9-]+\.jpg$/i.test(frame.image)&&(study||c.pages.some(p=>p.name===frame.image)))
        last=frame.start
      }
    }
  }
}
const library=new Promise((ok,fail)=>{
  const req=indexedDB.open('little-english-library',1)
  req.onupgradeneeded=()=>{for(const store of ['courses','titles'])req.result.createObjectStore(store,{keyPath:'id'})}
  req.onsuccess=()=>ok(req.result)
  req.onerror=()=>fail(req.error)
})
async function transaction(write,fn){
  const db=await library
  return new Promise((ok,fail)=>{
    const tx=db.transaction(['courses','titles'],write?'readwrite':'readonly')
    const result=fn(tx.objectStore('courses'),tx.objectStore('titles'))
    tx.oncomplete=()=>ok(result.result)
    tx.onabort=()=>fail(tx.error)
  })
}
const loadCourse=id=>transaction(false,store=>store.get(id))
const titles=()=>transaction(false,(_,store)=>store.getAll())
async function saveCourse(c){
  const {id,data:d,study}=c
  const info={id,title:d.title,previousTitle:c.previousTitle,subtitle:d.subtitle,hasPanels:!!study?.panels,count:d.words.length,story:!!d.story,
    label:d.story?.label||'ENGLISH TIME',added:Date.now(),pages:study?.pages.length,movies:study?.pages.filter(p=>p.video).length}
  if(study){
    const frame=study.shelfFrame||d.story.sections[0].frame
    const url=URL.createObjectURL(c.media[frame.image])
    try{
      const img=new Image()
      img.src=url
      await img.decode()
      const k=img.naturalWidth/740
      const canvas=document.createElement('canvas')
      canvas.width=880
      canvas.height=Math.round(880*frame.height/frame.width)
      canvas.getContext('2d').drawImage(img,k*frame.left,k*frame.top,k*frame.width,k*frame.height,0,0,canvas.width,canvas.height)
      info.photo=canvas.toDataURL('image/jpeg',.88)
      canvas.width=canvas.height=0
    }finally{URL.revokeObjectURL(url)}
  }
  return transaction(true,(store,index)=>{index.put(info);return store.put(c)})
}
// v8 is valid JSON. Read only the metadata and one media resource at a time.
async function unpack(file,progress){
  if(file.size>268435456)throw Error('单个课程包超过 256 MB，请拆成较小的课程。')
  if(!file.size)throw Error('文件是空的，请重新保存课程包到“我的 iPad”。')
  const head=new Uint8Array(await file.slice(0,1048576).arrayBuffer())
  const end=head.indexOf(10)
  const line=new TextDecoder().decode(head.subarray(0,end<0?head.length:end))
  if(!line.endsWith(',"payload":[')){
    if(file.size>64000000)throw Error('请选择新版 .course.json 课程包。')
    let c
    try{c=JSON.parse((await file.text()).replace(/^\uFEFF/,''))}catch{throw Error('文件内容不完整或不是 JSON。')}
    if(c?.format!=='little-english-1')throw Error('无法导入。请选择 .course.json 课程包。')
    return c
  }
  const bad=()=>{throw Error('课程包不完整，请重新传送原文件。')}
  const c=JSON.parse(line.slice(0,-12)+'}')
  if(end<0||c.format!=='little-english-2'||!Array.isArray(c.assets)||!c.assets.length||c.assets.length>500)bad()
  c.media={}
  let offset=end+1
  for(const [i,a] of c.assets.entries()){
    if(!/^[a-z0-9-]+\.(jpg|mp3|mp4|wav)$/.test(a.file)||!Number.isSafeInteger(a.size)||a.size<128||a.size>file.size)bad()
    progress(i+1,c.assets.length)
    const length=4*Math.ceil(a.size/3)
    const after=offset+1+length
    if(await file.slice(offset,offset+1).text()!=='"'||await file.slice(after,after+3).text()!==(i===c.assets.length-1?'"]}':'",\n'))bad()
    const bytes=new Uint8Array(a.size)
    let k=0
    for(let n=offset+1;n<after;n+=1048576){
      const str=atob(await file.slice(n,Math.min(n+1048576,after)).text())
      for(let j=0;j<str.length;j++)bytes[k++]=str.charCodeAt(j)
    }
    const hash=await crypto.subtle.digest('SHA-256',bytes)
    if(k!==a.size||[...new Uint8Array(hash)].map(x=>x.toString(16).padStart(2,'0')).join('')!==a.sha256)bad()
    c.media[a.file]=new Blob([bytes],{type:mime(a.file)})
    offset=after+3
  }
  if(offset!==file.size)bad()
  return c
}
