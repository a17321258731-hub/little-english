async function openCourse(){
  const c=await loadCourse(location.hash.slice(1))
  validate(c)
  const get=id=>document.getElementById(id)
  get('data').textContent=JSON.stringify(c.data)
  if(c.data.cover)get('coverArt').content.firstElementChild.src=c.cover
  if(c.data.scene)get('art').content.firstElementChild.src=c.picture
  if(c.data.story){
    const bar=get('soundtrack')
    const pages=document.createElement('div')
    pages.hidden=true
    pages.id='pages'
    for(const p of c.pages){
      const img=new Image()
      img.dataset.page=p.name
      img.src=p.src
      pages.append(img)
    }
    const audio=document.createElement('audio')
    audio.id='original'
    audio.controls=true
    audio.preload='metadata'
    audio.src=c.audio
    bar.append(pages,audio)
  }
  launch(c)
  window.addEventListener('pagehide',()=>{
    get('original')?.pause()
    window.speechSynthesis?.cancel()
  })
}
openCourse().catch(()=>{document.querySelector('main').textContent='本机没有可用的课程数据，请返回课程页重新导入。'})