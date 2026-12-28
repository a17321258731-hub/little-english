async function audioBytes(c,extra){
  if(extra)return c.media[c.study.supplement.track].arrayBuffer()
  if(c.study)return c.media[c.data.story.track].arrayBuffer()
  const raw=atob(c.audio.split(',')[1])
  return Uint8Array.from(raw,x=>x.charCodeAt(0)).buffer
}
async function openCourse(){
  const c=await loadCourse(location.hash.slice(1).split('/')[0])
  validate(c)
  const urls=new Map()
  function url(name){
    if(!urls.has(name))urls.set(name,URL.createObjectURL(c.media[name]))
    return urls.get(name)
  }
  window.addEventListener('pagehide',e=>{
    if(!e.persisted)for(const value of urls.values())URL.revokeObjectURL(value)
  })
  const get=id=>document.getElementById(id)
  get('data').textContent=JSON.stringify(c.data)
  if(c.data.cover)get('coverArt').content.firstElementChild.src=c.study?url(c.data.cover.image):c.cover
  if(c.data.scene)get('art').content.firstElementChild.src=c.picture
  if(c.data.story){
    const bar=get('soundtrack')
    const pages=document.createElement('div')
    pages.hidden=true
    pages.id='pages'
    const images=c.study?[...new Set(c.study.pages.map(p=>p.image))].map(name=>({name,src:url(name)})):c.pages
    for(const p of images){
      const img=new Image()
      img.dataset.page=p.name
      img.loading='lazy'
      img.src=p.src
      pages.append(img)
    }
    const audio=document.createElement('audio')
    audio.id='original'
    audio.controls=true
    audio.setAttribute('aria-label','课本原声')
    audio.preload='metadata'
    audio.src=c.study?url(c.data.story.track):c.audio
    bar.append(pages,audio)
    if(c.study){
      for(const [index,name] of (c.study.panels||[]).entries()){
        const pic=new Image()
        pic.dataset.panel=index
        pic.loading='lazy'
        pic.src=url(name)
        pages.append(pic)
      }
      const local=document.createElement('div')
      local.hidden=true
      local.id='localPages'
      for(const p of c.study.pages.filter(p=>p.video)){
        const film=document.createElement('video')
        film.controls=film.playsInline=true
        film.preload='none'
        film.dataset.movie=p.number
        film.src=url(p.video)
        local.append(film)
      }
      for(const [i,r] of (c.study.readings||[]).entries()){
        const track=document.createElement('audio')
        track.dataset.track=i+1
        track.preload='none'
        track.src=url(r.track)
        local.append(track)
      }
      const guide=document.createElement('script')
      guide.id='guideData'
      guide.type='application/json'
      guide.textContent=JSON.stringify(c.study)
      bar.append(local,guide)
    }
  }
  launch(c)
}
openCourse().catch(e=>{console.error(e);document.querySelector('main').textContent='没有读到课程。请返回课程页，检查课程包和程序版本。'})
