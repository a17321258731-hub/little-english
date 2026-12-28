function launch(course){
'use strict'
let part=0,batch=0
function setupStory(){
  const caption=document.createElement('span')
  caption.textContent='卡片点读'
  caption.className='voiceLabel'
  $('.settings').prepend(caption)
  const tab=document.createElement('button')
  tab.textContent='听故事'
  tab.id='storyTab'
  $('nav').append(tab)
  const banner=$('section')
  banner.classList.add('storyHero')
  banner.querySelector('small').textContent=lesson.story.label
  banner.querySelector('svg').outerHTML=`<svg aria-hidden="true" viewBox="0 0 340 170">
  <path d="M24 134Q80 59 155 142T340 77V170H0Z" fill="#8ad7bd"/>
  <circle cx="283" cy="57" r="28" fill="#ffce62"/>
  <path d="M34 62q-3-16 16-17 18-36 40 0 19 0 21 17Z" fill="white"/>
  <g stroke="#17564e" stroke-width="7" stroke-linecap="round">
  <path d="M154 131l-11 20m77-20 11 20M184 37V20m-9 0h18"/>
  <path fill="#ffb859" d="M118 62a29 29 0 0 1 48-33ZM205 29a29 29 0 0 1 48 33Z"/>
  <circle cx="185" cy="91" r="56" fill="#fff9df"/>
  <path d="M185 48v5m42 38h-5m-37 42v-5m-42-37h5M185 62v29l-21 12" fill="none"/>
  </g><circle cx="185" cy="91" r="7" fill="#ef6550"/></svg>`
  const bar=$('#soundtrack'), audio=$('#original')
  bar.insertAdjacentHTML('afterbegin','<b>课本原声</b>')
  bar.insertAdjacentHTML('beforeend','<select aria-label="原声速度" id="tempo"><option value="1">原速</option><option value="0.85">慢速</option><option value="0.7">更慢</option></select><button id="again">重听 5 秒</button><span id="audioError" role="status"></span>')
  $('#tempo').onchange=()=>audio.playbackRate=Number($('#tempo').value)
  $('#again').onclick=()=>{
    audio.currentTime=Math.max(0,audio.currentTime-5)
    playOriginal()
  }
  for(const type of ['timeupdate','seeking','seeked']) audio.addEventListener(type,syncStory)
  audio.onplay=()=>{if(!audio.paused) stop(true)}
  audio.onerror=()=>$('#audioError').textContent='无法播放原声，请用 Chrome 或 Edge 重新打开。'
}
function playOriginal(){
  const audio=$('#original')
  $('#audioError').textContent=''
  audio.play().catch(e=>{
    if(e.name==='AbortError')return
    if(audio.error) audio.onerror()
    else $('#audioError').textContent='请点播放器左侧的播放键，继续听故事。'
  })
}
function startStory(){
  const audio=$('#original')
  if(audio.ended) audio.currentTime=0
  if(studyUI)studyUI.resume()
  syncStory()
  playOriginal()
}
function syncStory(){
  if(group!==storyIndex||!$('#passage')||!lesson.story.sections[0].frame) return
  const t=$('#original').currentTime
  const next=lesson.story.sections.findLastIndex(s=>s.frame.start<=t)
  if(next>=0&&part!==next) displayPart(next)
}
function displayPart(index){
  const sections=lesson.story.sections,item=sections[index]
  part=index
  $('#jump').value=part
  $('#english').textContent=item.en
  $('#passage p').textContent=item.zh
  $('#ask').textContent='想一想 · '+item.question
  $('#model').textContent=item.answer
  $('#prev').disabled=part===0
  $('#forward').textContent=part===sections.length-1?'回开头':'下一段 ›'
  document.querySelectorAll('#passage details').forEach(d=>d.open=false)
  const frame=item.frame
  if(!frame) return
  const viewport=$('#storyPicture')
  // Give the viewport height even on devices without CSS aspect-ratio.
  viewport.style.height='0'
  viewport.style.paddingTop=(100*frame.height/frame.width)+'%'
  const photo=new Image()
  photo.alt=frame.alt
  photo.loading='eager'
  const panel=studyUI?.panel(index)
  const original=$('#pages img[data-page="'+frame.image+'"]').src
  function pageCrop(){
    // Coordinates use a 740-unit wide page. Keep the original JPEG unchanged.
    photo.style.width=(74000/frame.width)+'%'
    photo.style.height='auto'
    photo.style.left=(-100*frame.left/frame.width)+'%'
    photo.style.top=(-100*frame.top/frame.height)+'%'
    photo.src=original
  }
  if(panel){
    Object.assign(photo.style,{width:'100%',height:'100%',left:'0',top:'0'})
    photo.onerror=()=>{photo.onerror=null;pageCrop()}
    photo.src=panel
  }else pageCrop()
  viewport.replaceChildren(photo)
  $('#listenPart').textContent='↻ 重听本段'
  studyUI?.paint(index)
}
function readStory(){
  const sections=lesson.story.sections
  const root=$('#cards')
  root.innerHTML=`<article id="passage">
    <div class="turn"><button id="prev">‹ 上一段</button><select id="jump" aria-label="选择阅读段落"></select><button id="forward">下一段 ›</button></div>
    <div class="pictureText">
      <div id="artSide"><div id="storyPicture"></div><button id="listenPart">↻ 重听本段</button></div>
      <div id="english" lang="en"></div>
    </div>
    <details><summary>看中文</summary><p></p></details>
    <details><summary id="ask"></summary><p id="model" lang="en"></p></details>
    <div class="readTip"></div>
  </article>`
  sections.forEach((s,i)=>$('#jump').add(new Option((i+1)+' / '+sections.length+'　'+s.icon+' '+s.name,i)))
  const timed=!!sections[0].frame
  $('#artSide').hidden=!timed
  $('.pictureText').classList.toggle('illustrated',timed)
  $('.readTip').textContent=timed?'图片和课文跟着原声自动翻段。点“重听本段”，从这一段开始听。':'播放时可以手动翻段。'
  function turn(n){
    displayPart(n)
    if(timed){
      if(studyUI)return studyUI.jump(n)
      $('#original').currentTime=sections[n].frame.start
      playOriginal()
    }
  }
  $('#jump').onchange=()=>turn(Number($('#jump').value))
  $('#prev').onclick=()=>turn(Math.max(0,part-1))
  $('#forward').onclick=()=>turn((part+1)%sections.length)
  $('#listenPart').onclick=()=>turn(part)
  displayPart(part)
}
function phraseSet(){
  const menu=document.createElement('div')
  menu.id='sets'
  $('.bar').after(menu)
  const sets=[]
  let pos=0
  for(const g of lesson.story.groups){
    const pages=Math.ceil(g.count/6), start=pos
    for(let j=0;j<pages;j++){
      const end=start+Math.ceil((j+1)*g.count/pages)
      const btn=document.createElement('button'), i=sets.length
      btn.textContent=g.name+' '+(pos+1)+'–'+end
      btn.setAttribute('aria-pressed',i===batch)
      btn.onclick=()=>{batch=i;render();$('#sets').children[i].focus({preventScroll:true})}
      menu.append(btn)
      sets.push(lesson.phrases.slice(pos,end))
      pos=end
    }
  }
  return sets[batch]
}
let coverScene=0, coverWord=0
function showCover(){
  const root=$('#cards')
  const scenes=lesson.cover.scenes
  root.innerHTML=`<article class="coverPage">
    <div class="chapterBar"></div>
    <div class="panorama"><div class="artwork"></div></div>
    <div id="wordRow"></div>
    <div class="example">
      <button id="wordSound" aria-label="听单词">▶ <strong lang="en"></strong></button>
      <div class="sample"><button id="sentenceSound" lang="en"></button>
      <details id="meaning"><summary>看中文</summary><span></span></details></div>
      <button id="goNext"></button>
    </div>
  </article>`
  const img=$('#coverArt').content.firstElementChild.cloneNode(true)
  img.alt=lesson.cover.alt
  $('.artwork').style.setProperty('--panorama-width',scenes.length*100+'%')
  $('.artwork').append(img)
  function make(parent,label,action){
    const btn=document.createElement('button')
    btn.textContent=label
    btn.onclick=action
    $(parent).append(btn)
    return btn
  }
  scenes.forEach((scene,i)=>{
    make('.chapterBar',(i+1)+'　'+scene.name,()=>select(i,0,false))
    scene.items.forEach((item,j)=>{
      if(!item.x) return
      const dot=make('.artwork',j+1,()=>select(i,j,true))
      dot.dataset.scene=i
      dot.dataset.word=j
      dot.setAttribute('aria-label',scene.name+' · '+item.word)
      dot.style.left=item.x+'%'
      dot.style.top=item.y+'%'
    })
  })
  function select(i,j,speak){
    stop()
    coverScene=i
    coverWord=j
    const scene=scenes[i],entry=scene.items[j]
    const card=lesson.words.find(w=>w.en===entry.word)
    $('.artwork').style.setProperty('--shift',(-i*100/scenes.length)+'%')
    Array.from($('.chapterBar').children).forEach((btn,k)=>btn.setAttribute('aria-pressed',i===k))
    document.querySelectorAll('.artwork button').forEach(btn=>{
      const here=Number(btn.dataset.scene)===i
      btn.classList.toggle('here',here)
      btn.setAttribute('aria-pressed',here&&Number(btn.dataset.word)===j)
    })
    if($('#wordRow').dataset.scene!==String(i)){
      $('#wordRow').replaceChildren()
      $('#wordRow').dataset.scene=i
      scene.items.forEach((obj,k)=>{
        make('#wordRow',obj.x?(k+1)+' · '+obj.word:obj.prompt,()=>select(i,k,true))
      })
    }
    Array.from($('#wordRow').children).forEach((btn,k)=>btn.setAttribute('aria-pressed',j===k))
    $('#wordSound strong').textContent=entry.word
    $('#sentenceSound').textContent='▶  '+entry.en
    $('#meaning').open=false
    $('#meaning span').textContent=card.zh+' · '+entry.zh
    $('#wordSound').onclick=()=>play(card,$('#wordSound'))
    $('#sentenceSound').onclick=()=>play(entry,$('#sentenceSound'))
    const more=j+1<scene.items.length, final=!more&&i===scenes.length-1
    $('#goNext').textContent=final?'听故事 →':more?'下一个 →':'下一幕 →'
    $('#goNext').onclick=()=>{
      if(final&&studyUI) studyUI.changeReading(0,0,true)
      else if(final) $('#storyTab').click()
      else select(more?i:i+1,more?j+1:0,true)
    }
    if(speak) $('#wordSound').click()
  }
  select(coverScene,coverWord,false)
}
'use strict'
const $ = selector => document.querySelector(selector)
const lesson = JSON.parse($('#data').textContent)
let studyUI
const modules = ['words','phrases','sentences']
if(lesson.scene){
  const tab=document.createElement('button')
  tab.textContent='看图说'
  $('nav').append(tab)
}
const practiceIndex=$('nav').children.length
if(lesson.practice){
  const tab=document.createElement('button')
  tab.textContent='练一练'
  tab.id='practice'
  $('nav').append(tab)
}
const storyIndex=$('nav').children.length
if(lesson.story) setupStory()
const coverIndex=$('nav').children.length
if(lesson.cover){
  const tab=document.createElement('button')
  tab.id='coverTab'
  tab.textContent='看图学'
  $('nav').append(tab)
  $('nav').classList.add('hasCover')
}
const tabs = [...document.querySelectorAll('nav button')]
const synth = window.speechSynthesis
const voice = $('#voice')
let voices = [], active = null, group = lesson.cover?coverIndex:lesson.story?storyIndex:lesson.scene?3:0, chinese = false
const message = text => $('#status').textContent = text
const supported = synth && window.SpeechSynthesisUtterance
const missing = '没有找到英语声音。请检查设备的英语语音包，再刷新页面。'
const speed=$('#speed')
const prefsKey='little-english.voice.v1'
let preferred=''
try{
  const prefs=JSON.parse(localStorage.getItem(prefsKey))
  if(prefs?.voice) preferred=prefs.voice
  if(['.65','.82','1'].includes(prefs?.rate)) speed.value=prefs.rate
}catch{}
function saveSound(){
  try{localStorage.setItem(prefsKey,JSON.stringify({voice:preferred,rate:speed.value}))}catch{}
}
voice.onchange=()=>{preferred=voice.value;saveSound()}
speed.onchange=saveSound
const effects=/^(Albert|Bad News|Bahh|Bells|Boing|Bubbles|Cellos|Wobble|Fred|Good News|Jester|Organ|Whisper|Zarvox|Trinoids|Junior|Superstar|Kathy|Ralph|Bruce|Hysterical|Deranged|Princess|Pipe Organ)(?:$|[ (])/i
function loadVoices(){
  const rank=v=>(/^en[-_]GB$/i.test(v.lang)?0:/^en[-_]US$/i.test(v.lang)?3:6)
    +(/premium|高级/i.test(v.name)?0:/enhanced|natural|增强|自然/i.test(v.name)?1:2)
  const all=supported?synth.getVoices().filter(v=>/^en([-_]|$)/i.test(v.lang)):[]
  const normal=all.filter(v=>!effects.test(v.name))
  const key=v=>v.voiceURI||v.lang+'|'+v.name
  voices=[...new Map((normal.length?normal:all).map(v=>[key(v),v])).values()].sort((a,b)=>rank(a)-rank(b))
  const labels=new Map()
  voice.replaceChildren(...voices.map(v=>{
    const label=v.lang+' · '+v.name
    const n=(labels.get(label)||0)+1
    labels.set(label,n)
    return new Option(label+(n>1?' ('+n+')':''),key(v))
  }))
  if(voices.length){
    if(voices.some(v=>key(v)===preferred)) voice.value=preferred
    message(normal.length?'':'仅找到特殊音色，请安装常规英语语音。')
  }else{
    voice.add(new Option('暂无英语声音'))
    message(supported?missing:'浏览器不支持朗读，请换用支持语音的浏览器。')
  }
  voice.disabled = !voices.length
}
if(supported) synth.addEventListener('voiceschanged',loadVoices)
loadVoices()
function playing(button,on){
  if(button.closest('.example')){
    button.setAttribute('aria-busy',String(on))
  }else{
    if(on)button.dataset.idle=button.lastChild.textContent
    button.lastChild.textContent=on?'朗读中…':button.dataset.idle||'听一听'
  }
}
// Decode once, without moving the story player's playhead.
let clipContext, currentClip
const decoded=new Map()
function readClipBytes(extra){return audioBytes(course,extra)}
function stopClip(){
  const old=currentClip
  currentClip=null
  if(!old) return
  old.reset()
  if(old.source) old.source.stop()
}
function recording(card){
  return studyUI?.supplement.get(card.en)??lesson.story?.clips?.find(c=>c.en===card.en)
}
function appendOriginal(box,card,before=null){
  const clip=recording(card)
  if(!clip)return
  const b=document.createElement('button')
  b.className='clip'
  b.textContent=clip.context?'听课文原句':'听原声'
  b.onclick=()=>currentClip?.button===b?stopClip():playClip(clip,b)
  box.insertBefore(b,before)
  if(clip.context){
    const note=document.createElement('small')
    note.className='excerpt'
    note.lang='en'
    note.textContent=clip.context
    note.hidden=true
    b.addEventListener('click',()=>{note.hidden=false})
    box.insertBefore(note,before)
  }
}
async function playClip(clip,button,finished){
  stop()
  const label=button.textContent
  const preserve=button.closest('.example')
  const reset=()=>{
    if(!preserve)button.textContent=label
    button.removeAttribute('aria-busy')
  }
  const request=currentClip={button,clip,reset}
  button.setAttribute('aria-busy','true')
  if(!preserve)button.textContent='准备中…'
  message('')
  try{
    clipContext??=new (window.AudioContext||window.webkitAudioContext)()
    await clipContext.resume()
    if(currentClip!==request)return
    const extra=!!clip.extra
    if(!decoded.has(extra)){
      decoded.set(extra,readClipBytes(extra).then(buf=>clipContext.decodeAudioData(buf))
        .catch(error=>{decoded.delete(extra);throw error}))
    }
    const buffer=await decoded.get(extra)
    if(currentClip!==request)return
    if(clip.end>buffer.duration) throw Error()
    const source=clipContext.createBufferSource()
    source.buffer=buffer
    source.connect(clipContext.destination)
    source.onended=()=>{
      if(currentClip===request){currentClip=null;reset();finished?.()}
    }
    const stamp=clipContext.currentTime
    source.start(stamp,clip.start,clip.end-clip.start)
    studyUI?.trackClip(request,stamp)
    request.source=source
    if(!preserve)button.textContent=button.classList.contains('clip')?'停止原声':'播放中…'
  }catch{
    if(currentClip===request){
      stopClip()
      message('原声播放失败。请重试，或选择设备朗读。')
      if(!button.classList.contains('clip')){button.dataset.device='1';if(!preserve)button.textContent='设备朗读'}
    }
  }
}
window.addEventListener('pagehide',()=>stop())
function stop(keepMusic=false){
  studyUI?.stop(keepMusic)
  stopClip()
  if(lesson.story&&!keepMusic) $("#original").pause()
  const old=active
  active=null
  if(old){
    clearTimeout(old.timer)
    playing(old.button,false)
    synth.cancel()
  }
}
function play(card,button,finished){
  const clip=recording(card)
  if(clip&&!clip.context&&!button.dataset.device)return playClip(clip,button,finished)
  speakDevice(card,button,finished)
}
function speakDevice(card,button,finished){
  stop()
  if(!voices.length) loadVoices()
  if(!voices.length) return
  message('')
  const failure='播放失败，请换一个英语声音，检查网络和音量后重试。'
  try{
    const u=new SpeechSynthesisUtterance(card.en)
    if(studyUI)u.onboundary=e=>{if(active?.u===u)studyUI.spoken(button,card,e.charIndex)}
    u.voice=voices[voice.selectedIndex]
    u.lang=u.voice.lang
    u.rate=Number($('#speed').value)
    active={u,button}
    playing(button,true)
    u.onstart=()=>{
      if(active?.u!==u) return
      clearTimeout(active.timer)
      active.timer=setTimeout(()=>{
        if(active?.u===u){stop();message('朗读中断了，请再听一次或换个声音。')}
      },Math.max(30000,card.en.length*500))
    }
    u.onend=()=>{
      if(active?.u!==u) return
      clearTimeout(active.timer)
      active=null
      playing(button,false)
      studyUI?.clearCard()
      finished?.()
    }
    u.onerror=()=>{
      if(active?.u!==u) return
      finished=null
      u.onend()
      message(failure)
    }
    active.timer=setTimeout(()=>{if(active?.u===u){stop();message(failure)}},10000)
    synth.speak(u)
  }catch{stop();message(failure)}
}
let spotIndex=0, lineIndex=0
function sceneView(){
  const scene=lesson.scene, spot=scene.spots[spotIndex]
  const root=$('#cards')
  root.innerHTML='<div class="picture"></div><article class="talk"><b id="role"></b><button class="face"><strong></strong><span class="answer"></span></button><button class="play">▶ 听一听</button><button id="next"></button></article>'
  const picture=$('.picture'), img=$('#art').content.firstElementChild.cloneNode()
  img.alt=scene.description
  picture.append(img)
  scene.spots.forEach((item,i)=>{
    const dot=document.createElement('button')
    dot.textContent=i+1
    dot.className='dot'
    dot.style.left=item.x+'%'
    dot.style.top=item.y+'%'
    dot.setAttribute('aria-label',(i+1)+' '+item.label)
    dot.onclick=()=>{stop();spotIndex=i;lineIndex=0;sceneView();$('.dot[aria-pressed=true]').focus({preventScroll:true})}
    dot.setAttribute('aria-pressed',i===spotIndex)
    picture.append(dot)
  })
  const line=spot.lines[lineIndex]
  $('#role').textContent=line.speaker+' · '+(lineIndex+1)+' / '+spot.lines.length
  const face=$('.face'), label=$('.face strong'), answer=$('.answer')
  label.lang=chinese?'zh-CN':'en'
  label.textContent=chinese?line.zh:line.en
  function show(open){
    face.setAttribute('aria-expanded',open)
    answer.textContent=open?(chinese?line.en:line.zh):(chinese?'点击看英文':'点击看中文')
    answer.lang=open&&chinese?'en':'zh-CN'
  }
  show(false)
  face.onclick=()=>show(face.getAttribute('aria-expanded')==='false')
  const listen=$('.play')
  listen.onclick=()=>play(line,listen)
  const last=lineIndex===spot.lines.length-1
  $('#next').textContent=last?'再练一次 ↺':lineIndex===0?'先说一说，再看回答 →':'下一句 →'
  $('#next').onclick=()=>{stop();lineIndex=last?0:lineIndex+1;sceneView();$('#next').focus({preventScroll:true})}
}
function render(){
  stop()
  tabs.forEach((tab,i)=>tab.setAttribute('aria-pressed',i===group))
  const practicing=!!lesson.practice&&group===practiceIndex
  const reading=!!lesson.story&&group===storyIndex
  const opening=!!lesson.cover&&group===coverIndex
  $('section').classList.toggle('coverHeading',opening||reading)
  $('#cards').classList.toggle('opening',opening)
  $('.bar').hidden=practicing||reading||opening
  $('#cards').classList.toggle('reading',reading)
  $('#soundtrack').hidden=!reading
  $('#sets')?.remove()
  $('#cards').classList.toggle('training',practicing)
  $('#hint').textContent=chinese?'看中文，试着说英文':'看英文，猜猜意思'
  $('#switch').textContent=chinese?'⇄ 英文优先':'⇄ 中文优先'
  $('#cards').classList.toggle('scene',!!lesson.scene&&group===3)
  $('section').classList.toggle('compact',group===3||practicing)
  if(studyUI?.render(group))return
  if(opening) return showCover()
  if(reading) return readStory()
  if(practicing) return practiceMenu()
  if(group===3){
    $('#hint').textContent='点数字，和伙伴练对话'
    return sceneView()
  }
  const list=lesson.story&&group===1?phraseSet():lesson[modules[group]]
  $('#cards').replaceChildren(...list.map(card=>{
    const box=document.createElement('article')
    box.innerHTML='<button class="face"><i aria-hidden="true"></i><strong></strong><span class="answer"></span></button><button class="play"><svg aria-hidden="true" width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M3 9h4l5-4v14l-5-4H3Z M16 9q3 3 0 6 M19 6q6 6 0 12"/></svg>听一听</button>'
    const face=box.firstChild, button=box.lastChild, answer=face.lastChild
    // Legacy named icons can contain the answer. Never show it in recall mode.
    if(card.icon==='🧶') face.firstChild.className='plaid'
    else if(!card.en.toLowerCase().includes(card.icon.toLowerCase())) face.firstChild.textContent=card.icon
    const label=face.querySelector('strong')
    label.textContent=chinese?card.zh:card.en
    label.lang=chinese?'zh-CN':'en'
    function reveal(show){
      face.setAttribute('aria-expanded',show)
      answer.lang=show&&chinese?'en':'zh-CN'
      answer.textContent=show?(chinese?card.en:card.zh):(chinese?'点击看英文':'点击看中文')
    }
    reveal(false)
    face.onclick=()=>reveal(face.getAttribute('aria-expanded')==='false')
    if(recording(card)) button.lastChild.textContent=recording(card).context?'听卡片英文':'设备朗读'
    button.onclick=()=>speakDevice(card,button)
    appendOriginal(box,card,button)
    return box
  }))
}
tabs.forEach((tab,i)=>tab.onclick=()=>{group=i;render();if(lesson.story&&i===storyIndex) startStory()})
$('#switch').onclick=()=>{chinese=!chinese;render()}
if(!lesson.scene&&!lesson.story){
  $('section svg').remove()
  $('section').classList.add('plain')
}
$('h1').textContent=lesson.title
document.title=lesson.title
$('#sub').textContent=lesson.subtitle
if(!$('#guideData'))render()

const roundSize=lesson.roundSize??3
const activities=[
  ['✏️','拼一拼','看中文，写单词'],
  ['🎧','听一听','听英语，选意思'],
  ['🎯','小测验','中英文互相找朋友']
]
function shuffled(items){
  const result=[...items]
  for(let i=result.length-1;i>0;i--){
    const j=Math.floor(Math.random()*(i+1))
    ;[result[i],result[j]]=[result[j],result[i]]
  }
  return result
}
function practiceMenu(){
  stop()
  const root=$('#cards')
  root.innerHTML='<h2>选一项练习，每次 '+roundSize+' 题</h2>'
  reviewPanel(root)
  activities.forEach(([icon,title,desc],mode)=>{
    const btn=document.createElement('button')
    btn.className='activity'
    btn.innerHTML='<i>'+icon+'</i><strong>'+title+'</strong><span>'+desc+'</span><b>开始 →</b>'
    btn.onclick=()=>startRound(mode)
    root.append(btn)
  })
}
function makeRound(mode){
  const order=roundSize===10?[0,1,2,1,1,0,2,1,2,1]:[0,1,2]
  const pools=modules.map(key=>shuffled(lesson[key]))
  const spelling=shuffled(lesson.words.filter(c=>/^[a-z]+$/i.test(c.en)))
  return order.map(k=>{
    const kind=mode===0?0:k
    const card=mode===0?spelling.pop():pools[kind].pop()
    const id=JSON.stringify([mode,modules[kind],card.en,card.zh])
    if(mode===0) return {mode,kind,card,id}
    const others=shuffled(lesson[modules[kind]].filter(c=>c!==card))
    return {mode,kind,card,id,options:shuffled([card,...others.slice(0,2)])}
  })
}
function startRound(activity,reviewQuestions){
  const reviewing=!!reviewQuestions
  const questions=reviewQuestions??makeRound(activity)
  const root=$('#cards')
  const missed=[]
  let index=0, score=0
  function draw(){
    stop()
    root.innerHTML='<article class="quiz"><div class="counter"><button id="back">‹ 选练习</button><b></b></div><h2 tabindex="-1"></h2><div id="task"></div><div role="status" id="feedback"></div><div id="actions"></div></article>'
    $('#back').onclick=practiceMenu
    const heading=$('.quiz h2'),task=$('#task'),reply=$('#feedback'),actions=$('#actions')
    function button(parent,id,label,fn){
      const b=document.createElement('button')
      if(id) b.id=id
      b.textContent=label
      b.onclick=fn
      parent.append(b)
      return b
    }
    if(index===questions.length){
      const perfect=score===questions.length
      heading.textContent=perfect?'你真棒！':'完成啦！'
      task.textContent='首次独立答对 '+score+' / '+questions.length+' 题'
      if(perfect){
        const thumb=document.createElement('div')
        thumb.className='thumb'
        thumb.textContent='👍'
        heading.before(thumb)
        reply.textContent='全部答对啦！'
      }else{
        reply.textContent='本轮有 '+missed.length+' 题答错过或用过提示。'
        button(actions,'roundBook','查看本轮错题',()=>showBook('round',missed))
      }
      const due=dueItems().length
      if(reviewing&&perfect&&!due){
        const first=sortedItems()[0]
        reply.textContent+=first?' 下次复习 '+first.due:' 错题本已清空！'
      }
      button(actions,'advance',due?'查看今日复习（'+due+'）':'返回练习',due?()=>showBook('due'):practiceMenu)
      heading.focus()
      return
    }
    const question=questions[index]
    const {card,options,mode,kind}=question
    const spelling=mode===0, listening=mode===1
    const reverse=mode===2&&kind===1
    const key=reverse?'en':'zh'
    let independent=true, done=false
    $('.counter b').textContent=(reviewing?'复习 · ':'')+activities[mode][1]+' · '+(index+1)+' / '+questions.length
    heading.textContent=listening?'听完后，选出中文意思':spelling?card.zh:card[reverse?'zh':'en']
    if(listening&&recording(card)?.context)heading.textContent='听课文原句，选出相关词组的意思'
    heading.lang=mode===2&&!reverse?'en':'zh-CN'
    function judge(correct){
      if(done) return
      if(!correct){
        if(independent) recordAttempt(question,'miss',reviewing)
        independent=false
        reply.textContent=spelling?'再看看字母的顺序，试一次吧。':'再想想，换一个试试。'
        return
      }
      done=true
      stop()
      if(independent){
        score++
        recordAttempt(question,null,reviewing)
      }
      task.querySelectorAll('button,input').forEach(el=>el.disabled=true)
      reply.textContent='答对啦！ '+card.en+' · '+card.zh
      if(!independent){missed.push(reviewItems.get(question.id));reply.textContent+=' · 已加入今日复习'}
      else if(reviewing){
        const next=reviewItems.get(question.id)
        reply.textContent+=next?' · 下次复习 '+next.due:' · 已完成全部复习'
      }
      reply.className='right'
      actions.replaceChildren()
      const clip=recording(card)
      const replay=button(actions,'replay',clip?.context?'听课文原句':'再听一遍',()=>{
        if(clip&&!replay.dataset.device)playClip(clip,replay)
        else play(card,replay)
      })
      if(clip?.context){
        reply.textContent+=' · 原句选段 '+clip.context
        const exact=button(actions,'exactSound','听卡片英文',()=>speakDevice(card,exact))
      }
      button(actions,'advance',index===questions.length-1?'看结果':'下一题 →',()=>{index++;draw()}).focus()
    }
    if(spelling){
      task.innerHTML='<form><input type="text" aria-label="输入英文单词" placeholder="输入英文单词" autocomplete="off" autocapitalize="off" spellcheck="false" autocorrect="off" lang="en"><button>检查</button></form>'
      const input=$('#task input')
      $('#task form').onsubmit=e=>{
        e.preventDefault()
        if(!input.value.trim()){reply.textContent='先写一个单词吧。';input.focus();return}
        judge(input.value.trim().toLowerCase()===card.en.toLowerCase())
        if(!done) input.focus()
      }
      const sound=button(actions,'spellSound','再听一遍',()=>play(card,sound))
      button(actions,'clue','提示首字母',()=>{
        if(independent) recordAttempt(question,'hint',reviewing)
        independent=false
        reply.textContent='首字母是 '+card.en[0]
        play(card,sound)
        input.focus()
      })
      input.focus()
    }else{
      const choices=document.createElement('div')
      choices.className='choices'
      if(listening){
        const listen=button(task,'listen',recording(card)?.context?'听课文原句':recording(card)?'听原声':'听一听',()=>{
          const unlock=()=>{
            if(!done)choices.querySelectorAll('button').forEach(b=>{if(!b.dataset.tried)b.disabled=false})
          }
          const clip=recording(card)
          if(clip&&!listen.dataset.device)playClip(clip,listen,unlock)
          else play(card,listen,unlock)
        })
      }
      task.append(choices)
      options.forEach(item=>{
        const choice=button(choices,'',item[key],()=>{
          choice.dataset.tried='1'
          choice.disabled=true
          judge(item===card)
        })
        choice.lang=key==='en'?'en':'zh-CN'
        choice.disabled=listening
      })
      heading.focus()
    }
  }
  draw()
}

// Read Phase 4 reviews on first use. Keep the legacy key untouched.
const reviewKey='english-review-v1:'+location.pathname+':'+course.id+':'+(course.previousTitle||lesson.title)
const intervals=[1,3,7]
const reviewBank=new Map()
for(const [kind,key] of modules.entries()){
  for(const card of lesson[key]){
    for(const mode of [0,1,2]){
      if(mode===0&&(kind!==0||!/^[a-z]+$/i.test(card.en))) continue
      const id=JSON.stringify([mode,key,card.en,card.zh])
      reviewBank.set(id,{id,card,kind,mode})
    }
  }
}
let reviewItems=new Map(), storageWarning=''
function day(offset=0){
  const date=new Date()
  date.setDate(date.getDate()+offset)
  return [date.getFullYear(),String(date.getMonth()+1).padStart(2,'0'),String(date.getDate()).padStart(2,'0')].join('-')
}
function warnStorage(){
  storageWarning='浏览器无法保存学习记录。本次仍可练习，刷新或关闭后新记录会丢失。'
  if($('#storageNote')) $('#storageNote').textContent=storageWarning
}
const progressKey='progress-v2:'+reviewKey
let attempts=[]
try{
  const raw=localStorage.getItem(progressKey)
  const state=raw===null?null:JSON.parse(raw)
  if(raw!==null) validateBackup(state,true)
  const saved=raw===null?JSON.parse(localStorage.getItem(reviewKey)??'[]'):state.reviews
  attempts=state?.attempts??[]
  if(!Array.isArray(saved)) throw Error()
  for(const item of saved){
    if(!item||!Number.isInteger(item.step)||item.step<0||item.step>3||
      !/^\d{4}-\d{2}-\d{2}$/.test(item.due)||!['hint','miss'].includes(item.reason)) throw Error()
    if(reviewBank.has(item.id)) reviewItems.set(item.id,item)
  }
}catch{warnStorage()}
function recordAttempt(question,reason,reviewing){
  attempts.push({date:day(),id:question.id,result:reason||'correct',reviewing})
  if(reason||reviewing) updateReview(question,reason)
  if(!storageWarning){
    try{localStorage.setItem(progressKey,JSON.stringify(snapshot()))}
    catch{warnStorage()}
  }
}
function updateReview(question,reason){
  const {id}=question
  const old=reviewItems.get(id)
  reviewItems.delete(id)
  if(reason){
    reviewItems.set(id,{id,due:day(),step:0,reason})
  }else if(old){
    if(old.due>day()) reviewItems.set(id,old)
    else if(old.step<intervals.length){
      reviewItems.set(id,{...old,due:day(intervals[old.step]),step:old.step+1})
    }
  }

}
function sortedItems(){
  return [...reviewItems.values()].sort((a,b)=>a.due.localeCompare(b.due))
}
function dueItems(){
  return sortedItems().filter(item=>item.due<=day())
}
function reviewPanel(root){
  const panel=document.createElement('div')
  panel.className='reviewPanel'
  panel.innerHTML='<div><strong></strong><div class="schedule"></div></div><button id="book">错题本</button>'
  const due=dueItems(), first=sortedItems()[0]
  panel.querySelector('strong').textContent='今日复习 · '+due.length+' 题'
  panel.querySelector('.schedule').textContent=due.length?'每次最多练 '+roundSize+' 题':first?'下次复习 '+first.due:'答错或用过提示的题会收在这里'
  panel.querySelector('#book').onclick=()=>showBook()
  if(due.length){
    const view=document.createElement('button')
    view.id='dueList'
    view.textContent='查看这 '+due.length+' 题'
    view.onclick=()=>showBook('due')
    panel.append(view)
    const start=document.createElement('button')
    start.id='reviewNow'
    start.textContent='开始复习 →'
    start.onclick=reviewRound
    panel.append(start)
  }
  root.append(panel)
}
let bookView='all',roundItems=[]
function showBook(view='all',items=[]){
  bookView=view
  roundItems=items
  stop()
  const root=$('#cards')
  root.replaceChildren()
  reviewPanel(root)
  $('#book').textContent='返回练习'
  $('#book').onclick=practiceMenu
  const list=document.createElement('article')
  list.className='bookList'
  const entries=view==='round'?items:view==='due'?dueItems():sortedItems()
  list.innerHTML='<h2 tabindex="-1"></h2>'
  list.firstChild.textContent=(view==='round'?'本轮错题和提示':view==='due'?'今日待复习':'我的错题本')+' · '+entries.length+' 题'
  if(!entries.length) list.append('现在没有要复习的题。')
  if(view==='due') $('#dueList')?.remove()
  for(const item of entries){
    const {card,mode}=reviewBank.get(item.id)
    const row=document.createElement('details')
    const summary=document.createElement('summary')
    summary.textContent=[activities[mode][1],card.zh,item.reason==='hint'?'用过提示':'答错过',item.due<=day()?'今天练习':item.due].join(' · ')
    const text=document.createElement('b')
    text.lang='en'
    text.textContent=card.en
    const audio=document.createElement('button')
    audio.textContent=recording(card)?'设备朗读':'听一听'
    audio.onclick=()=>speakDevice(card,audio)
    row.open=view!=='all'
    row.append(summary,text)
    appendOriginal(row,card)
    row.append(audio)
    list.append(row)
  }
  root.append(list)
  list.firstChild.focus()
}
document.addEventListener('visibilitychange',()=>{
  if(!document.hidden && $('#book')){
    if($('.bookList')) showBook(bookView,roundItems)
    else practiceMenu()
  }
})
function reviewRound(){
  const questions=dueItems().slice(0,roundSize).map(({id})=>{
    const q=reviewBank.get(id)
    const others=lesson[modules[q.kind]].filter(c=>c!==q.card)
    return {...q,options:shuffled([q.card,...shuffled(others).slice(0,2)])}
  })
  if(!questions.length) return practiceMenu()
  startRound(null,questions)
}

// One local snapshot per lesson. Only the first response to each question is logged.
function snapshot(){
  return {format:'english-progress-1',title:lesson.title,bank:[...reviewBank.keys()],
    attempts,reviews:[...reviewItems.values()]}
}
function validateBackup(data,requireMatch=false){
  const valid=condition=>{if(!condition) throw Error('invalid backup')}
  function date(value){
    return typeof value==='string' && /^\d{4}-\d\d-\d\d$/.test(value) &&
      new Date(value+'T00:00:00Z').toISOString().slice(0,10)===value
  }
  valid(data?.format==='english-progress-1' && typeof data.title==='string' && data.title.trim())
  valid(Array.isArray(data.bank) && data.bank.length && Array.isArray(data.attempts) && Array.isArray(data.reviews))
  const bank=new Set(data.bank)
  valid(bank.size===data.bank.length)
  for(const id of bank){
    valid(typeof id==='string')
    const parts=JSON.parse(id)
    valid(Array.isArray(parts)&&parts.length===4&&[0,1,2].includes(parts[0])&&modules.includes(parts[1])&&
      parts.slice(2).every(t=>typeof t==='string'&&t.trim()))
  }
  const match=(data.title===lesson.title||data.title===course.previousTitle) && [...bank].every(id=>reviewBank.has(id))
  if(requireMatch) valid(match)
  for(const a of data.attempts){
    valid(bank.has(a.id)&&date(a.date)&&['correct','hint','miss'].includes(a.result)&&typeof a.reviewing==='boolean')
  }
  const seen=new Set()
  for(const r of data.reviews){
    valid(bank.has(r.id)&&!seen.has(r.id)&&date(r.due)&&[0,1,2,3].includes(r.step)&&['miss','hint'].includes(r.reason))
    seen.add(r.id)
  }
  return match
}
function summarize(state){
  const list=state.attempts
  const correct=list.filter(a=>a.result==='correct').length
  const days=[...new Set(list.map(a=>a.date))].sort().reverse()
  return {title:state.title,days,total:list.length,correct,
    rate:list.length?Math.round(100*correct/list.length)+'%':'暂无',
    due:state.reviews.filter(r=>r.due<=day()).length}
}
const family=document.createElement('button')
family.id='family'
family.textContent='家长查看'
$('header strong').after(family)
const panel=document.createElement('dialog')
panel.id='dashboard'
panel.setAttribute('aria-label','学习记录')
document.body.append(panel)
const comparisons=new Map()
family.onclick=()=>{
  stop()
  showProgress()
  panel.showModal()
  panel.scrollTop=0
}
function showProgress(){
  panel.innerHTML=`<div class="counter"><h2>学习记录</h2><button id="dismiss">关闭</button></div>
    <b id="course"></b><div class="metrics"></div>
    <div id="dueDetails" hidden></div><h3>各项练习</h3><div id="skills"></div>
    <p>每题只记第一次作答。用提示或答错后改对，不计入独立答对。覆盖数按不同题目计算。</p>
    <details><summary>按日期查看</summary><div id="history"></div></details>
    <h3>备份与跨课对照</h3>
    <div class="tools"><button id="saveFile">导出本课备份</button><button id="pickFile">读取备份</button></div>
    <p>选本课备份可恢复记录，选其他课备份可在此对照。文件只在本机读取。</p>
    <div id="compare"></div><div id="notice" role="status"></div><div id="confirmArea"></div>`
  $('#dismiss').onclick=()=>panel.close()
  $('#course').textContent=lesson.title+' · '+lesson.subtitle
  function line(parent,text,tag='div'){
    const el=document.createElement(tag)
    el.textContent=text
    parent.append(el)
    return el
  }
  const state=snapshot(), stats=summarize(state)
  for(const [name,value] of [['练习天数',stats.days.length],['累计答题',stats.total],['独立答对率',stats.rate],['今日待复习',stats.due]]){
    const box=line($('.metrics'),name)
    line(box,String(value),'strong')
    if(name==='今日待复习'&&value){
      const toggle=line(box,'查看明细','button')
      toggle.id='showDue'
      const details=$('#dueDetails')
      toggle.setAttribute('aria-expanded','false')
      toggle.setAttribute('aria-controls','dueDetails')
      box.onclick=()=>{
        details.hidden=!details.hidden
        toggle.setAttribute('aria-expanded',String(!details.hidden))
        toggle.textContent=details.hidden?'查看明细':'收起明细'
        details.replaceChildren()
        if(!details.hidden) for(const item of dueItems()){
          const {mode,card}=reviewBank.get(item.id)
          line(details,[activities[mode][1],card.en,card.zh,item.reason==='hint'?'用过提示':'答错过'].join(' · '))
        }
      }
    }
  }
  activities.forEach(([,title],index)=>{
    const match=id=>reviewBank.get(id).mode===index
    const rows=attempts.filter(a=>match(a.id))
    const covered=new Set(rows.map(a=>a.id)).size
    const total=state.bank.filter(match).length
    const right=rows.filter(a=>a.result==='correct').length
    const row=line($('#skills'),'')
    line(row,title,'b')
    line(row,'独立答对 '+right+' / '+rows.length+'　覆盖 '+covered+' / '+total,'span')
    const bar=document.createElement('progress')
    bar.max=total
    bar.value=covered
    bar.setAttribute('aria-label',title+'覆盖数')
    row.append(bar)
  })
  const suggestion=stats.due?'点“今日待复习”看明细，去“练一练”开始复习。':
    stats.total?'建议从覆盖数较少的练习中选一项，再练 '+roundSize+' 题。':'先到“练一练”完成一轮，再来查看记录。'
  const tip=document.createElement('p')
  tip.textContent=suggestion
  $('#course').after(tip)
  const daily=new Map()
  for(const a of attempts){
    if(!daily.has(a.date)) daily.set(a.date,{correct:0,hint:0,miss:0,review:0})
    const counts=daily.get(a.date)
    counts[a.result]++
    if(a.reviewing) counts.review++
  }
  if(!daily.size) line($('#history'),'开始练习后，这里会记录每天的答题情况。')
  for(const d of stats.days){
    const c=daily.get(d)
    line($('#history'),d+'　独立答对 '+c.correct+' · 提示 '+c.hint+' · 答错 '+c.miss+' · 其中复习 '+c.review)
  }
  function compare(){
    $('#compare').replaceChildren()
    if(comparisons.size) for(const s of [stats,...comparisons.values()]){
      line($('#compare'),s.title+' · '+s.total+' 题 · 独立答对 '+s.rate+' · 最近练习 '+(s.days[0]||'暂无'))
    }
  }
  compare()
  $('#saveFile').onclick=()=>{
    const url=URL.createObjectURL(new Blob([JSON.stringify(snapshot())],{type:'application/json'}))
    const a=document.createElement('a')
    a.href=url
    a.download='英语记录-'+lesson.title.replace(/[^a-z0-9一-龥]+/gi,'-')+'-'+day()+'.json'
    a.click()
    setTimeout(()=>URL.revokeObjectURL(url),30000)
    $('#notice').textContent='已请求下载，请检查浏览器下载列表。'
  }
  const input=document.createElement('input')
  input.type='file'
  input.accept='.json'
  input.hidden=true
  input.id='backupFile'
  panel.append(input)
  $('#pickFile').onclick=()=>{input.value='';input.click()}
  input.onchange=async()=>{
    const file=input.files[0]
    if(!file) return
    const notice=panel.querySelector('#notice'), area=panel.querySelector('#confirmArea')
    area.replaceChildren()
    try{
      const data=JSON.parse(await file.text())
      if(!input.isConnected||!panel.open||input.files[0]!==file) return
      const match=validateBackup(data)
      const other=summarize(data)
      if(!match){
        if((data.title===lesson.title||data.title===course.previousTitle)) throw Error()
        comparisons.set(data.title,other)
        compare()
        notice.textContent='已加入只读对照，刷新后移除。本课记录未改变。'
        return
      }
      notice.textContent='备份含 '+other.total+' 次答题、'+data.reviews.length+' 道待复习题。恢复将替换本课现有记录并退出当前练习，建议先导出备份。'
      const restore=line(area,'确认替换本课记录','button')
      restore.id='restore'
      restore.onclick=()=>{
        try{
          localStorage.setItem(progressKey,JSON.stringify(data))
        }catch{
          notice.textContent='本次恢复未保存，原记录未改变。请检查浏览器存储设置。'
          return
        }
        attempts=data.attempts
        reviewItems=new Map(data.reviews.map(r=>[r.id,r]))
        storageWarning=''
        $('#storageNote').textContent=''
        render()
        showProgress()
        $('#notice').textContent='已恢复本课记录。'
      }
      line(area,'取消','button').onclick=()=>{area.replaceChildren();notice.textContent='已取消，原记录未改变。'}
    }catch{
      notice.textContent='无法读取备份。请检查文件格式和课程版本。原记录未改变。'
    }
  }
}

if(course.study){
// Optional desktop reader. The story clock also drives read-along at slower speeds.
;(()=>{
  const info=JSON.parse($('#guideData').textContent)
  let {lines}=info
  const {pages}=info, story=$('#original'), nav=$('nav'), root=$('#cards')
  const clipSrc=story.src
  const supplement=new Map((info.supplement?.clips||[]).map(c=>[c.en,{...c,extra:true}]))
  function panel(i){return current===0?$('#pages img[data-panel="'+i+'"]')?.src:null}
  const readings=[{name:info.mainName,sections:lesson.story.sections,lines},...(info.readings||[])]
  let current=0
  $('#pages').append(...document.querySelectorAll('#localPages img'))
  function changeReading(n,section=0,autoplay=false){
    stop()
    if(n!==current){
      current=n
      lines=readings[n].lines
      lesson.story.sections=readings[n].sections
      story.src=n?$('#localPages audio[data-track="'+n+'"]').src:clipSrc
      story.defaultPlaybackRate=story.playbackRate=Number($('#tempo').value)
    }
    group=storyIndex
    part=section
    story.currentTime=toPart(section)
    render()
    if(autoplay)playOriginal()
    else player.textContent='▶ 开始跟读'
  }
  const el=(parent,tag,cls,label)=>{
    const node=document.createElement(tag)
    if(cls)node.className=cls
    if(label!=null)node.textContent=label
    parent.append(node)
    return node
  }
  function btn(parent,cls,label,run){
    const button=el(parent,'button',cls,label)
    button.onclick=run
    return button
  }
  document.body.classList.add('study')
  $('#storyTab').textContent='跟读课文'
  const extra=(id,label)=>{
    const k=tabs.length
    const tab=btn(nav,'',label,()=>{group=k;render()})
    tab.id=id
    tabs.push(tab)
    return k
  }
  const book=extra('bookTab','看课本'), movie=extra('movieTab','看动画')
  let page=info.openPage, film=info.openMovie, limit=null, raf=0, clipFrame=0
  let selectedLine=null, selectedWord=null, cardState=null
  const toPart=n=>Math.max(lesson.story.sections[n].frame.start,lines[n][0].start-.15)
  const player=btn($('#soundtrack'),'mainPlay','▶ 开始跟读',()=>{
    if(!story.paused)return story.pause()
    if(story.ended||story.currentTime>=lines.at(-1).at(-1).end)story.currentTime=0
    resume()
    playOriginal()
  })
  $('#soundtrack').prepend(player)
  function resume(){
    if(story.currentTime<toPart(0))story.currentTime=toPart(0)
  }
  // Cue the first spoken line on load, including the native audio controls.
  const cue=()=>{if(!story.currentTime&&story.paused)resume()}
  if(story.readyState>=1)cue()
  else story.addEventListener('loadedmetadata',cue,{once:true})
  function jump(n){
    stop()
    displayPart(n)
    story.currentTime=toPart(n)
    playOriginal()
  }
  function listen(i,j){
    stop()
    const line=lines[i][j]
    limit={i,j,start:line.start,end:line.end}
    story.currentTime=line.start
    playOriginal()
  }
  function split(container,str){
    const words=[]
    container.replaceChildren()
    let last=0
    for(const m of str.matchAll(/[a-z]+(?:['’][a-z]+)*/gi)){
      container.append(str.slice(last,m.index))
      words.push(el(container,'span','syllable',m[0]))
      last=m.index+m[0].length
    }
    container.append(str.slice(last))
    return words
  }
  function paint(i){
    if(readings.length>1&&!$('#readingPicker')){
      const pick=el($('#passage'),'div','pageTabs')
      pick.id='readingPicker'
      $('#passage').prepend(pick)
      readings.forEach((r,n)=>{
        const b=btn(pick,'',r.name,()=>changeReading(n))
        b.setAttribute('aria-pressed',n===current)
      })
    }
    const text=$('#english')
    selectedLine=selectedWord=null
    text.replaceChildren()
    lines[i].forEach((line,j)=>{
      const row=btn(text,'line','',()=>listen(i,j))
      row.setAttribute('aria-label','听这一句 '+line.en)
      const label=el(row,'span','words')
      split(label,line.en)
    })
    $('#listenPart').textContent='↻ 从这一格听'
    $('.readTip').textContent='点英文句子，只听这一句。点「从这一格听」，故事会接着播放。'
    if(!$('#followNote')){
      const note=el($('#artSide'),'div','note','点右边的英文，听一句，跟一句。')
      note.id='followNote'
      const actions=el($('#artSide'),'div','storyLinks')
      btn(actions,'','看整页',()=>{page=pages.find(p=>p.image===lesson.story.sections[part].frame.image)?.number??info.openPage;tabs[book].click()})
      const linked=pages.find(p=>p.image===lesson.story.sections[i].frame.image&&p.video)
      btn(actions,'',linked?'看动画':'单元视频',()=>{film=linked?.number??info.openMovie;tabs[movie].click()})
    }
    $('#followNote').textContent='点英文听单句，或按上方播放键连听。'
    tick()
  }
  function highlight(t){
    if(group!==storyIndex||!$('#passage'))return
    const block=lines[part],index=block.findIndex(l=>t>=l.start&&t<l.end)
    const line=index>=0?$('#english').children[index]:null
    if(selectedLine!==line){
      selectedLine?.classList.remove('now')
      line?.classList.add('now')
      selectedLine=line
      if(line&&!story.paused){
        const r=line.getBoundingClientRect()
        if(r.bottom>innerHeight-8||r.top<(innerWidth<=700?$('#soundtrack').offsetHeight:0)+8)line.scrollIntoView({block:'center'})
      }
    }
    let word=null
    if(line){
      const times=block[index].times,k=times.findLastIndex(time=>time<=t)
      if(k>=0&&t-times[k]<1.13)word=line.querySelectorAll('.syllable')[k]
    }
    if(word!==selectedWord){
      selectedWord?.classList.remove('lit')
      word?.classList.add('lit')
      selectedWord=word
    }
  }
  function tick(){
    const t=story.currentTime
    if(limit&&t>=limit.end&&!story.seeking){
      const last=limit;limit=null
      story.pause()
      highlight(last.end-.04)
      if($('#followNote'))$('#followNote').textContent='轮到你啦！跟着读一遍。'
      return
    }
    highlight(t)
  }
  function animate(){
    cancelAnimationFrame(raf)
    if(group!==storyIndex||story.paused)return
    syncStory()
    tick()
    if(!story.paused)raf=requestAnimationFrame(animate)
  }
  story.addEventListener('play',()=>{
    player.textContent='Ⅱ 暂停'
    if($('#followNote'))$('#followNote').textContent=limit?'听完这句就停，轮到你读。':'跟着黄色单词读。'
    animate()
  })
  story.addEventListener('pause',()=>{
    cancelAnimationFrame(raf)
    player.textContent=story.ended?'▶ 从头听':'▶ 继续听'
  })
  story.addEventListener('seeking',()=>{
    if(limit&&(story.currentTime<limit.start-.02||story.currentTime>limit.end+.03))limit=null
    tick()
  })
  story.addEventListener('timeupdate',tick)
  story.addEventListener('seeked',tick)
  story.addEventListener('ended',()=>{player.textContent='▶ 从头听'})
  function clearCard(){
    cancelAnimationFrame(clipFrame)
    if(cardState){
      const {target,txt}=cardState
      if(target.isConnected)target.textContent=txt
      cardState=null
    }
  }
  function markCard(button,txt,k,context){
    const a=button.closest('#cards article')
    if(!a||!a.querySelector('.face'))return
    const target=context?a.querySelector('.excerpt'):[...a.querySelectorAll('.face strong,.answer')].find(v=>v.textContent===txt)
    if(!target||target.textContent!==txt)return
    if(cardState?.target!==target){
      clearCard()
      cardState={target,txt,words:split(target,txt)}
    }
    cardState.words.forEach((w,i)=>w.classList.toggle('lit',i===k))
  }
  function trackClip(req,stamp){
    const c=req.clip, txt=c.context||c.en
    const times=c.times??info.lines.flat().flatMap(l=>l.times).filter(t=>t>=c.start-.065&&t<c.end-.06)
    const tokens=txt.match(/[a-z]+(?:['’][a-z]+)*/gi)||[]
    const step=()=>{
      if(currentClip!==req)return clearCard()
      const delta=clipContext.currentTime-stamp
      const k=times.length===tokens.length?times.findLastIndex(t=>t<=c.start+delta):Math.floor(tokens.length*delta/(c.end-c.start))
      markCard(req.button,txt,Math.max(0,k),c.context)
      clipFrame=requestAnimationFrame(step)
    }
    step()
  }
  function spoken(button,card,pos){
    const matches=[...card.en.matchAll(/[a-z]+(?:['’][a-z]+)*/gi)]
    markCard(button,card.en,matches.findLastIndex(w=>w.index<=pos))
  }
  function stopOther(keep){
    clearCard()
    if(!keep)limit=null
    const v=$('#cards video')
    if(v&&!v.paused)v.pause()
  }
  function pageTabs(panel,isMovie){
    const row=el(panel,'div','pageTabs')
    pages.filter(p=>!isMovie||p.video).forEach(p=>{
      const button=btn(row,'',isMovie?p.movie:'P.'+p.number,()=>{
        if(isMovie)film=p.number
        else page=p.number
        render()
      })
      button.setAttribute('aria-pressed',p.number===(isMovie?film:page))
    })
  }
  function showBook(panel){
    pageTabs(panel,false)
    const p=pages.find(v=>v.number===page)
    const body=el(panel,'div','spread'), paper=el(body,'div','paper')
    const pic=new Image()
    pic.loading='eager'
    pic.src=$('#pages img[data-page="'+p.image+'"]').src
    pic.alt=p.title+' 第 '+p.number+' 页'
    paper.append(pic)
    const aside=el(body,'div','vocab')
    el(aside,'small','','PAGE  '+p.number)
    el(aside,'h2','',p.title)
    el(aside,'p','',p.guide)
    const display=el(aside,'div','pronounce')
    const keys=el(aside,'div','wordButtons')
    const choose=(j,sound)=>{
      stop()
      const word=p.points[j]
      if(word.part){
        changeReading(p.reading??0,word.part-1,true)
        return
      }
      for(const row of [paper,keys]){
        row.querySelectorAll('button').forEach((btn,k)=>btn.setAttribute('aria-pressed',j===k))
      }
      display.replaceChildren()
      const en=btn(display,'','▶ '+word.en,()=>choose(j,true))
      en.lang='en'
      const hint=btn(display,'translation','看中文',()=>{hint.textContent=hint.textContent===word.zh?'看中文':word.zh})
      if(sound){
        const clip=recording(word)
        if(clip&&!clip.context)playClip(clip,en)
        else speakDevice(word,en)
      }
    }
    p.points.forEach((v,j)=>{
      const label=v.en||readings[p.reading??0].sections[v.part-1].name
      const dot=btn(paper,'pin',j+1,()=>choose(j,true))
      dot.style.left=v.x+'%';dot.style.top=v.y+'%'
      dot.setAttribute('aria-label',label)
      btn(keys,'',(j+1)+' · '+label,()=>choose(j,true))
    })
    if(p.points[0].part){display.hidden=true;keys.classList.add('parts')}
    else choose(0,false)
    const options=el(aside,'div','studyActions')
    btn(options,'','放大原页',()=>{
      stop()
      const d=el(document.body,'dialog','zoomPage')
      btn(d,'','× 关闭',()=>d.close())
      const zoom=btn(d,'','放大',()=>{zoom.textContent=d.classList.toggle('zoomed')?'还原':'放大'})
      d.append(pic.cloneNode())
      d.onclose=()=>d.remove()
      d.showModal()
    })
    if(p.video)btn(options,'mainPlay','▶ '+p.movie,()=>{film=page;tabs[movie].click()})
    if(p.points[0].part)btn(options,'mainPlay','去跟读 →',()=>changeReading(p.reading??0,p.points[0].part-1,true))
  }
  function showMovie(panel){
    pageTabs(panel,true)
    const p=pages.find(v=>v.number===film)
    const v=$('video[data-movie="'+film+'"]').cloneNode()
    v.setAttribute('aria-label',p.movie)
    v.preload='metadata'
    v.onerror=()=>{if(v.isConnected)message('视频未能播放，请用支持 MP4 的 Chrome 或 Edge 打开。')}
    panel.append(v)
    const actions=el(panel,'div','studyActions')
    btn(actions,'','看课本 P.'+film,()=>{page=film;tabs[book].click()})
    const rate=el(actions,'select')
    rate.setAttribute('aria-label','视频速度')
    for(const n of [1,.85,.7])rate.add(new Option(n===1?'原速':n+' 倍',n))
    rate.onchange=()=>v.playbackRate=Number(rate.value)
    btn(actions,'mainPlay','去跟读 →',()=>changeReading(p.reading??0,0,true))
  }
  function extraView(k){
    if(k!==book&&k!==movie)return false
    $('.bar').hidden=true
    root.classList.add('reading')
    root.replaceChildren()
    const panel=el(root,'article',k===book?'pagePanel':'moviePanel')
    if(k===book)showBook(panel)
    else showMovie(panel)
    return true
  }
  studyUI={supplement,panel,clipSrc,changeReading,jump,resume,paint,trackClip,spoken,clearCard,stop:stopOther,render:extraView}
  group=storyIndex
  render()
})()


}
// The shelf can open the selected lesson directly at its own review or parent screen.
const target=location.hash.split('/')[1]
if(target==='due'||target==='book'){
  $('#practice').click()
  showBook(target==='due'?'due':'all')
}else if(target==='family')$('#family').click()
window.addEventListener('pagehide',()=>{stop();$('#cards video')?.pause()})

}