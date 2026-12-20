function validate(c){
  const ensure=ok=>{if(!ok)throw Error('课程包格式不正确')}
  ensure(c.format==='little-english-1'&&typeof c.id==='string'&&/^[a-z0-9-]{1,90}$/.test(c.id))
  const d=c.data
  check(schema,d,'lesson')
  ensure(d.practice&&d.words.filter(w=>/^[a-z]+$/i.test(w.en)).length>=(d.roundSize||3))
  for(const list of [d.words,d.phrases,d.sentences]){
    ensure(list.length>=3)
    for(const lang of ['en','zh'])ensure(new Set(list.map(x=>x[lang].trim().toLowerCase())).size===list.length)
  }
  if(d.roundSize)ensure(d.phrases.length>=5)
  const media=(src,type)=>ensure(typeof src==='string'&&src.startsWith('data:'+type+';base64,')&&src.length>100)
  if(d.scene)media(c.picture,'image/svg+xml')
  if(d.cover){
    media(c.cover,'image/jpeg')
    ensure(d.story&&d.cover.scenes.length===3&&d.cover.scenes.every(s=>s.items.every(x=>d.words.some(w=>w.en===x.word))))
  }
  if(d.story){
    media(c.audio,'audio/mpeg')
    ensure(d.story.groups.reduce((a,g)=>a+g.count,0)===d.phrases.length)
    for(const p of c.pages)media(p.src,'image/jpeg')
    if(d.story.sections.some(s=>s.frame)){
      let last=-1
      for(const {frame} of d.story.sections){
        ensure(frame&&frame.start>last&&(last!==-1||frame.start===0)&&/^[a-z0-9-]+\.jpg$/i.test(frame.image)&&c.pages.some(p=>p.name===frame.image))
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
function saveCourse(c){
  const {id,data:d}=c
  return transaction(true,(store,index)=>{
    index.put({id,title:d.title,subtitle:d.subtitle,count:d.words.length,story:!!d.story,label:d.story?.label||'ENGLISH TIME',added:Date.now()})
    return store.put(c)
  })
}