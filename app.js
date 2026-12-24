'use strict'
const by=id=>document.getElementById(id)
const pad=n=>String(n).padStart(2,'0')
const hashFor=i=>records[i]?.city?'#city-'+records[i].city:'#album-'+pad(i+1)
const small=matchMedia('(max-width:760px)'),reduced=matchMedia('(prefers-reduced-motion: reduce)')
const media=by('audio'),seek=by('seek'),vol=by('volume'),statusText=by('playstate'),list=by('playlist')
const time=s=>Number.isFinite(s)?Math.floor(s/60)+':'+pad(Math.floor(s%60)):'–:––'
const root=document.documentElement
let index=13,num=0,files=[],token=0,phase='idle',launched=false,alt=false
let place=null
function tapeFor(i){
 if(!records[i].city)return i
 let id=records[i].album||''
 try{id=localStorage.getItem(noteKey(i)+'.album')??id}catch{}
 return id && +id>0 && +id<=tapeCount ? Number(id)-1 : -1
}
let tape=13
function current(){return records[tape]||records[0]}
const selectTape=by('linkedTape')
records.slice(0,tapeCount).forEach((r,i)=>selectTape.add(new Option(pad(i+1)+' · '+r.artist+' / '+r.title,pad(i+1))))
function playlist(){return files.length?files:current().tracks}
function song(){return playlist()[num]}
function provider(){return files.length?'本地音频':alt?'Apple Music 试听':current().provider}
function icon(name){return '<svg class="ico"><use href="#i'+name+'"/></svg>'}
function loadingSource(){return media.hasAttribute('src')}
function notify(text,err=false){
 statusText.textContent=text;statusText.classList.toggle('error',err)
}
function refreshButtons(){
 document.body.classList.toggle('loaded',loadingSource())
 const active=!media.paused&&!media.ended&&!media.error
 const action=active?'暂停':'播放'
 document.body.classList.toggle('playing',phase==='playing'&&active&&launched)
 document.querySelectorAll('.toggle').forEach(btn=>{
  if(btn.id==='power'||btn.id==='miniPlay')btn.innerHTML=icon(active?'Pause':'Play')
  btn.title=action+' · '+song()[0]
  btn.setAttribute('aria-label',btn.title)
  btn.setAttribute('aria-pressed',String(active))
 })
 const selected=by('tracks').querySelector('[aria-current]')
 if(selected)selected.lastElementChild.innerHTML=icon(active?'Pause':'Play')
}
function progress(){
 const total=Number.isFinite(media.duration)&&loadingSource()?media.duration:(files.length?NaN:song()[3]||30)
 const sec=loadingSource()?media.currentTime:0
 const ratio=total?Math.min(1,sec/total):0
 seek.value=String(Math.round(ratio*1000))
 seek.style.setProperty('--pos',ratio*100+'%')
 by('elapsed').textContent=time(sec);by('duration').textContent=time(Math.round(total))
 seek.setAttribute('aria-valuetext',time(sec)+' / '+time(Math.round(total)))
}
function linkText(){return current().provider.startsWith('Apple')?'Apple Music ↗':'网易云音乐 ↗'}
function mediaInfo(){
 if(!('mediaSession' in navigator)||!window.MediaMetadata)return
 try{
  const r=current()
  navigator.mediaSession.metadata=new MediaMetadata({title:song()[0],artist:r.artist,album:r.title,artwork:[{src:new URL(r.src,location.href).href}]})
 }catch{}
}
if('mediaSession' in navigator){
 const keys={play:()=>{if(media.paused)toggle()},pause:()=>media.pause(),previoustrack:()=>start(num-1),nexttrack:()=>start(num+1),seekto:d=>{if(Number.isFinite(media.duration))media.currentTime=Math.max(0,Math.min(d.seekTime,media.duration))}}
 for(const [event,fn] of Object.entries(keys)){try{navigator.mediaSession.setActionHandler(event,fn)}catch{}}
}
function redrawTrack(){
 const r=current()
 by('track').textContent=song()[0]
 by('number').textContent=pad(num+1)+' / '+pad(playlist().length)
 by('miniText').textContent=song()[0]+' · '+r.artist
 by('nowTitle').title=by('page').hidden?'打开 '+r.title:'查看曲目'
 by('albumName').textContent=r.title
 by('sourceName').textContent=provider()+'  ·  '+playlist().length+' 首'
 by('reset').hidden=!files.length
 by('tracks').replaceChildren(...playlist().map(([name],i)=>{
   const li=document.createElement('li'),button=document.createElement('button')
   const no=document.createElement('span'),mark=document.createElement('b')
   no.textContent=pad(i+1)
   if(num===i){button.setAttribute('aria-current','true');mark.innerHTML=icon('Play')}
   button.append(no,document.createTextNode(name),mark)
   button.onclick=()=>{list.close();if(num===i)toggle();else start(i)}
   li.append(button);return li
 }))
 refreshButtons();progress()
}
function cover(el,r){
 el.style.cssText=r.style;el.src=r.src
}
// 每张磁带独立保存。草稿只在当前浏览器读取，公开原文始终保留。
const editor=by('editor'),input=by('noteInput'),noteError=by('noteError')
const noteKey=i=>'miantiaomian.tapes.note.v1.'+hashFor(i)
let editIndex=null,initialAlbum='',initialText=''
function loadNote(i){
 try{return localStorage.getItem(noteKey(i))??records[i].note??''}
 catch{return records[i].note||''}
}
function paintNote(){
 const text=loadNote(index)
 by('unwritten').hidden=!(records[index].city&&!text)
 clearTimeout(paintNote.timer)
 by('readNote').textContent='手记 ↓'
 by('readNote').hidden=!text
 by('story').hidden=!text
 by('story').textContent=text
 by('page').classList.toggle('hasNote',!!text)
}
function closeNote(){
 if(writing)return
 if((input.value!==initialText||initialAlbum!==selectTape.value||photoChanged||processing)&&!confirm('放弃这次未保存的修改？'))return
 editor.close()
}
by('editNote').onclick=()=>{
 editIndex=index
 preparePublish()
 openPhotos()
 const record=records[editIndex]
 by('linkRow').hidden=!record.city
 selectTape.value=initialAlbum=record.city&&tape>=0?pad(tape+1):''
 by('noteAlbum').textContent=record.city?record.artist+' · 旅行手记':record.artist+' · 《'+record.title+'》'
 input.placeholder=record.city?'写下你在'+record.artist+'的故事……':'写下你听这张专辑时的感受……'
 initialText=loadNote(index)
 input.value=initialText
 by('revertNote').hidden=initialText===(record.note||'')&&initialAlbum===(record.album||'')
 by('revertNote').textContent=record.note?'恢复原文':'清空手记'
 noteError.hidden=true
 editor.showModal()
 input.focus()
 input.setSelectionRange(input.value.length,input.value.length)
}
by('closeEditor').onclick=closeNote
editor.oncancel=e=>{e.preventDefault();closeNote()}
by('revertNote').onclick=()=>{
 input.value=records[editIndex].note||'';selectTape.value=records[editIndex].album||''
 input.focus()
}
by('noteForm').onsubmit=async e=>{
 e.preventDefault()
 if(processing||writing)return
 const text=input.value.trim(),i=editIndex,changed=photoChanged
 const session=editSession
 writing=true
 by('saveNote').disabled=true
 let previous,previousAlbum
 try{
  previous=localStorage.getItem(noteKey(i))
  previousAlbum=localStorage.getItem(noteKey(i)+'.album')
  if(records[i].city){
   if(selectTape.value===(records[i].album||''))localStorage.removeItem(noteKey(i)+'.album')
   else localStorage.setItem(noteKey(i)+'.album',selectTape.value)
  }
  if(text===(records[i].note||''))localStorage.removeItem(noteKey(i))
  else localStorage.setItem(noteKey(i),text)
  if(changed)await albumPhotos(i,draft)
 }catch{
  try{
   if(previousAlbum===null)localStorage.removeItem(noteKey(i)+'.album')
   else if(previousAlbum!==undefined)localStorage.setItem(noteKey(i)+'.album',previousAlbum)
   if(previous===null)localStorage.removeItem(noteKey(i))
   else if(previous!==undefined)localStorage.setItem(noteKey(i),previous)
  }catch{}
  noteError.textContent='保存失败，请检查浏览器的可用空间或减少照片数量。'
  noteError.hidden=false
  return
 }finally{
  writing=false
  by('saveNote').disabled=false
 }
 if(session===editSession)editor.close()
 if(index===i){
  updateNote()
  listDrafts()
  if(changed)showPhotos(i)
  by('readNote').hidden=false
  by('readNote').textContent='草稿已保存 ✓'
  clearTimeout(paintNote.timer)
  paintNote.timer=setTimeout(()=>{by('readNote').textContent='手记 ↓';by('readNote').hidden=by('story').hidden},1600)
 }
}
input.onkeydown=e=>{
 if((e.ctrlKey||e.metaKey)&&e.key==='Enter'&&!e.isComposing){e.preventDefault();by('noteForm').requestSubmit()}
}
by('downloadNote').onclick=()=>{
 const rec=records[editIndex],a=document.createElement('a')
 const blob=new Blob(['\ufeff',rec.artist+' · 《'+rec.title+'》\n\n',input.value],{type:'text/plain;charset=utf-8'})
 a.download=rec.title.replace(/[\\/:*?"<>|]/g,'-')+'-手记.txt'
 a.href=URL.createObjectURL(blob)
 a.click()
 setTimeout(()=>URL.revokeObjectURL(a.href),10000)
}
window.addEventListener('storage',e=>{if(!editor.open&&(!e.key||e.key===noteKey(index)))paintNote()})
window.addEventListener('beforeunload',e=>{if(editor.open&&(input.value!==initialText||initialAlbum!==selectTape.value||photoChanged||writing)){e.preventDefault();e.returnValue=''}})


function updateNote(){
 if(tapeFor(index)!==tape){clearAlbum();render();if(!by('page').hidden)restoreMusic(false)}
 else paintNote()
}
function neighbor(d){
 return place?'#city-'+cities[(cities.indexOf(place)+d+cities.length)%cities.length][1]:hashFor((index+d+tapeCount)%tapeCount)
}
function showLocation(){
 by('placeTitle').hidden=!place
 by('placeTitle').textContent=place?place[0]+'  /  '+place[1].toUpperCase():''
 by('count').textContent=place?place[0]+' · '+pad(cities.indexOf(place)+1)+' / 07':pad(index+1)+' / '+pad(tapeCount)
 by('prev').href=neighbor(-1)
 by('next').href=neighbor(1)
 for(const [key,dir] of [['prev','上一'],['next','下一']])by(key).setAttribute('aria-label',dir+(place?'座城市':'盒磁带'))
 document.querySelector('.back').lastChild.textContent=' 返回桌面'
}
function render(){
 by('publication').hidden=true
 tape=tapeFor(index)
 const blank=tape<0,r=blank?records[index]:current()
 by('page').classList.toggle('blank',blank)
 by('player').hidden=blank||by('page').hidden
 markPins()
 by('mechanism').innerHTML=blank?drawing(index,'main',r.artist+' · 旅行手记'):drawing(tape,'main')
 document.querySelector('#slip .info').hidden=blank
 showLocation()
 if(blank){
  showPhotos(index);paintNote();refreshButtons()
  return
 }
 showPhotos(index)
 by('band').textContent=r.artist
 by('band').classList.toggle('long',r.artist.length>12)
 by('song').textContent='《'+r.title+'》'
 by('style').textContent=r.genre||r.year
 by('readNote').textContent='手记 ↓'
 paintNote()
 cover(by('cover'),r)
 by('cover').alt=r.title+' 封面';cover(by('miniImg'),r)
 by('stack').querySelectorAll('a').forEach((a,i)=>{if(i===tape)a.setAttribute('aria-current','true');else a.removeAttribute('aria-current')})
 for(let el of [by('outside'),by('toMusic')]){el.href=r.link;el.textContent=linkText()}
 by('extra').hidden=!r.extra
 if(r.extra){by('extra').textContent=r.extra[0]+' ↗';by('extra').href=r.extra[1]}
 else by('extra').removeAttribute('href')
 notify(provider())
 redrawTrack()
}
function release(){
 files.forEach(t=>URL.revokeObjectURL(t[1]))
 files=[]
}
function stop(){
 if('mediaSession' in navigator){try{navigator.mediaSession.metadata=null}catch{}}
 token++;media.pause();phase='idle';alt=false
 if(loadingSource()){media.removeAttribute('src');media.load()}
 num=0
}
function clearAlbum(){++audioRevision;stop();release()}
function failed(){
 if(!loadingSource())return
 if(!alt&&song()[2]){
  alt=true
  playUrl(song()[2])
  return
 }
 phase='error';refreshButtons()
 notify(files.length?'无法播放此文件，试试下一首':'暂时无法播放，可重试或打开音乐平台',true)
}
async function playUrl(url){
 let id=++token
 setTimeout(()=>{
  if(token===id&&phase==='loading')notify('加载较慢，可打开曲目列表前往音乐平台')
 },8500)
 if(url){media.src=url;redrawTrack()}
 phase='loading'
 notify('正在加载…')
 try{
  await media.play()
  if(id===token){refreshButtons();progress()}
 }catch(err){
  if(id!==token||err.name==='AbortError')return
  if(err.name==='NotAllowedError'){phase='paused';refreshButtons();notify('轻点播放继续')}
  else if(phase!=='error')failed()
 }
}
function start(n=0){
 ++audioRevision
 if(tape<0)return
 num=(n+playlist().length)%playlist().length;alt=false
 playUrl(song()[1])
}
function toggle(){
 if(tape<0)return
 if(!loadingSource()||media.error||phase==='error'){start(num);return}
 if(media.ended){start(0);return}
 if(media.paused){playUrl();return}
 token++;media.pause()
}
media.onplay=refreshButtons
media.onplaying=()=>{
 if(media.paused)return
 phase='playing';notify(provider());mediaInfo();refreshButtons();progress()
}
media.onwaiting=()=>{if(!media.paused){phase='loading';refreshButtons();notify('正在缓冲…')}}
media.onpause=()=>{
 if(!media.paused||!loadingSource()||media.error||media.ended)return
 phase='paused';notify(provider());refreshButtons()
}
media.onended=()=>{
 if(num+1<playlist().length)start(num+1)
 else{phase='ended';refreshButtons();notify('播放完毕')}
}
media.onerror=()=>{if(media.error&&phase!=='error')failed()}
media.onloadedmetadata=media.ontimeupdate=media.ondurationchange=progress
seek.oninput=()=>{
 if(Number.isFinite(media.duration)){media.currentTime=media.duration*seek.value/1000;progress()}
 else if(!loadingSource()){
  const at=+seek.value/1000
  const target=song()
  start(num)
  media.addEventListener('loadedmetadata',()=>{if(target===song()&&Number.isFinite(media.duration))media.currentTime=media.duration*at},{once:true})
 }
}
vol.oninput=()=>{media.volume=Number(vol.value)/100;vol.title='音量 '+vol.value+'%'}
vol.oninput()
document.querySelectorAll('.toggle').forEach(b=>b.onclick=toggle)
by('miniPrev').onclick=by('prevSong').onclick=()=>start(num-1)
by('miniNext').onclick=by('nextSong').onclick=()=>start(num+1)
function openList(){
 list.showModal()
 by('tracks').querySelector('[aria-current]')?.scrollIntoView({block:'nearest'})
}
by('showList').onclick=openList
by('closeList').onclick=()=>list.close()
list.onclick=e=>{if(e.target===list){const r=list.getBoundingClientRect();if(e.clientX<r.left||e.clientX>r.right||e.clientY<r.top||e.clientY>r.bottom)list.close()}}
document.querySelectorAll('.localAudio').forEach(el=>el.onclick=()=>by('local').click())
by('local').onchange=importMusic
by('reset').onclick=removeMusic
// 点击后将原画从架上移到阅读位置，纸条从磁带下方滑出。
let moves=[]
function clearMotion(){
 for(const a of moves)a.cancel()
 moves=[]

}
function tween(el,frames,duration,delay=0,easing='cubic-bezier(.24,.72,.26,1)'){
 const a=el.animate(frames,{duration,delay,easing,fill:'backwards'})
 moves.push(a)
 return a
}
function takeSnapshot(button){
 return !button||reduced.matches?null:button.getBoundingClientRect()
}
function unfold(snapshot){
 if(reduced.matches)return
 const face=by('cassette'),dest=face.getBoundingClientRect()
 const delay=snapshot?510:260
 if(snapshot){
  const x=snapshot.x+snapshot.width/2-dest.x-dest.width/2
  const y=snapshot.y+snapshot.height/2-dest.y-dest.height/2
  tween(face,[{transform:'translate('+x+'px,'+y+'px) scale('+snapshot.width/dest.width+')'},
    {transform:'translate('+x*.85+'px,'+y*.88+'px) rotate(-3deg) scale(.7,.25)',offset:.23},{transform:'translate('+x*.42+'px,'+y*.34+'px) rotate(-5deg) scale(.82,.72)',offset:.56},
    {transform:'rotate(-2deg)'}],565)
 }else tween(face,[{opacity:0,transform:'translateY(-8%) rotate(-3deg)'},{opacity:1,transform:'none'}],310)
 tween(by('slip'),[{transform:'translateY(-102%)'},{transform:'translateY(-97%)',offset:.09},{transform:'translateY(0)'}],by('story').hidden?680:940,delay,'cubic-bezier(.3,.05,.16,1)')
 for(const el of document.querySelectorAll('#page nav,.noteTools,#player')){
  const nav=el.tagName==='NAV'
  tween(el,[{opacity:0},{opacity:1}],320,nav?delay*.65:delay+385)
 }
}
function showView(detail,snapshot){
 const book=document.querySelector('.places'),bounds=book.getBoundingClientRect()
 const change=document.body.classList.contains('detail')!==detail
 clearMotion()
 document.body.classList.toggle('detail',detail)
 by('library').hidden=detail
 by('page').hidden=!detail
 by('player').hidden=!detail||tape<0
 markPins()
 by('hint').hidden=true
 by('nowTitle').title=detail?'查看曲目':'打开 '+current().title
 document.title=detail?(place?place[0]+' · 旅行手记':current().artist+' · '+current().title)+' | 面条面的磁带手记':'面条面的磁带手记'
 window.scrollTo({top:0,behavior:'instant'})
 if(change&&!reduced.matches){
  const after=book.getBoundingClientRect()
  const dx=bounds.x-after.x+(bounds.width-after.width)/2,dy=bounds.y-after.y+(bounds.height-after.height)/2
  tween(book,[{transform:'translate('+dx+'px,'+dy+'px) scale('+bounds.width/after.width+') rotate('+(detail?-1:0)+'deg)'},{transform:'rotate('+(detail?0:-1)+'deg)'}],550)
 }
 if(detail)unfold(snapshot)
}
function pick(i,button){
 place=null
 const snap=takeSnapshot(button)
 const fresh=i!==index
 if(fresh){clearAlbum();index=i;render()}else showLocation()
 if(location.hash!==hashFor(i))history.pushState(null,'',hashFor(i))
 showView(true,snap)
 if(!loadingSource())restoreMusic(true)
 else if(media.paused)toggle()
}


function route(){
 if(editor.open)editor.close()
 if(list.open)list.close()
 const m=/^#album-(\d+)$/.exec(location.hash)
 place=cities.find(c=>location.hash==='#city-'+c[1])||null
 const i=place?place[4]:m&&+m[1]<=tapeCount?Number(m[1])-1:-1
 const detail=!!records[i]
 if(detail&&i!==index){clearAlbum();index=i;render()}
 else if(detail)showLocation()
 const source=detail&&place&&tape>=0&&!by('library').hidden?document.querySelector('.tape[data-album="'+tape+'"]'):null
 showView(detail,takeSnapshot(source))
 if(detail&&!loadingSource())restoreMusic(false)
}
for(const [key,d] of [['prev',-1],['next',1]])by(key).onclick=e=>{
 if(!place&&!e.ctrlKey&&!e.metaKey&&!e.shiftKey){e.preventDefault();pick((index+d+tapeCount)%tapeCount)}
}
by('readNote').onclick=e=>{e.preventDefault();by('story').scrollIntoView({behavior:reduced.matches?'instant':'smooth',block:'center'})}
function openDeck(){location.hash=hashFor(index)}
by('openDeck').onclick=openDeck
by('nowTitle').onclick=()=>by('page').hidden?openDeck():openList()
window.addEventListener('hashchange',route)
window.addEventListener('pagehide',()=>media.pause())
window.addEventListener('keydown',e=>{
 if(e.target.closest('#atlas')||e.defaultPrevented||editor.open||list.open||e.metaKey||e.ctrlKey||e.altKey||e.target.tagName==='INPUT')return
 if(e.code==='Space'&&!/BUTTON|A/.test(e.target.tagName)){e.preventDefault();if(!e.repeat)toggle()}
 if(e.key==='Escape'&&!by('page').hidden)location.hash='wall'
 if(tape>=0&&!by('page').hidden&&(e.key==='ArrowRight'||e.key==='ArrowLeft')){e.preventDefault();start(num+(e.key==='ArrowRight'?1:-1))}
})
// 轻微的纸张与塑料颗粒，整页共用一小块纹理。
function grain(){
 const c=document.createElement('canvas');c.width=c.height=160
 const g=c.getContext('2d'),px=g.createImageData(160,160)
 for(let j=0;j<px.data.length;j+=4){px.data[j]=px.data[j+1]=px.data[j+2]=Math.random()*255;px.data[j+3]=100}
 g.putImageData(px,0,0)
 const url=c.toDataURL()

 by('paperGrain').setAttribute('href',url)
 root.style.setProperty('--noise','url('+url+')')
}
grain()
makeCases()
launched=true
const initial=/^#album-(\d+)$/.exec(location.hash)
if(initial&&+initial[1]<=tapeCount&&records[+initial[1]-1])index=+initial[1]-1
render()
route()
readPublic()

function mountGallery(photos){
const gallery=by('gallery'),strip=by('strip')
const track=document.createElement('div')
track.className='photoTrack'
strip.append(track)
strip.tabIndex=0
strip.setAttribute('role','group')
strip.setAttribute('aria-label','手记照片，可横向拖动或用左右方向键切换')
const countPhotos=photos.length
const reducedMotion=matchMedia('(prefers-reduced-motion: reduce)')
let slide=0,position=0,cycle=0,offsets=[],animation=0,drag=null,wheelTimer=0
const mod=(v,n)=>((v%n)+n)%n
// 三组相同的照片构成连续的轨道，移动时只改变轨道位置。
for(let copy=0;copy<3;copy++){
 const set=document.createElement('div')
 set.className='photoSet'
 if(copy!==1)set.setAttribute('aria-hidden','true')
 for(const [src,caption,width,height] of photos){
  const img=document.createElement('img')
  img.alt=caption
  img.width=width
  img.height=height
  img.className='photo'
  img.draggable=false
  img.src=src
  set.append(img)
 }
 track.append(set)
}
function offset(index){
 return Math.floor(index/countPhotos)*cycle+offsets[mod(index,countPhotos)]
}
function nearest(px){
 let base=Math.floor(px/cycle)*countPhotos,best=base
 for(let i=1;i<=countPhotos;i++){
  if(Math.abs(offset(base+i)-px)<Math.abs(offset(best)-px))best=base+i
 }
 return best
}
function render(px){
 position=px
 const x=cycle+mod(px,cycle)
 track.style.transform='translate3d('+(-x)+'px,0,0)'
}
function stopMotion(){
 cancelAnimationFrame(animation)
 animation=0
 clearTimeout(wheelTimer)
}
function paint(){
 if(!strip.clientWidth)return
 gallery.classList.remove('shortRoll')
 stopMotion()
 drag=null
 strip.classList.remove('dragging')
 const set=track.children[1],box=set.getBoundingClientRect()
 cycle=box.width
 const fits=cycle-5<=strip.clientWidth+1||countPhotos===1
 gallery.classList.toggle('shortRoll',fits)
 gallery.querySelectorAll('button').forEach(b=>b.hidden=fits)
 strip.tabIndex=fits?-1:0
 if(fits){track.style.transform='none';cycle=0;return}
 offsets=Array.from(set.children,img=>img.getBoundingClientRect().left-box.left)
 slide=mod(slide,countPhotos)
 render(offset(slide))
}
const observer=new ResizeObserver(paint)
observer.observe(strip)
paint()
function settle(target){
 if(!cycle||gallery.hidden)return
 stopMotion()
 slide=target
 const from=position,to=offset(slide),start=performance.now()
 const duration=Math.min(520,255+Math.abs(to-from)*.62)
 function finish(){
  slide=mod(slide,countPhotos)
  render(offset(slide))
  animation=0
 }
 if(reducedMotion.matches||Math.abs(to-from)<.5){finish();return}
 function frame(now){
  const p=Math.min(1,Math.max(0,(now-start)/duration))
  if(p>=1){finish();return}
  render(from+(to-from)*(1-Math.pow(1-p,3)))
  animation=requestAnimationFrame(frame)
 }
 animation=requestAnimationFrame(frame)
}
function move(step){if(!drag)settle(slide+step)}
gallery.querySelector('.goLeft').onclick=()=>move(-1)
gallery.querySelector('.goRight').onclick=()=>move(1)
gallery.addEventListener('keydown',e=>{
 if(e.key==='ArrowLeft'||e.key==='ArrowRight'){
  e.preventDefault()
  move(e.key==='ArrowLeft'?-1:1)
 }
})
strip.addEventListener('pointerdown',e=>{
 if(!cycle||!e.isPrimary||e.button!==0||drag)return
 stopMotion()
 drag={id:e.pointerId,x:e.clientX,from:position,at:performance.now(),last:e.clientX,v:0}
 strip.setPointerCapture(e.pointerId)
 strip.classList.add('dragging')
})
strip.addEventListener('pointermove',e=>{
 if(!drag||e.pointerId!==drag.id)return
 const now=performance.now(),dt=now-drag.at
 if(dt>0){
  drag.v=drag.v*.3+.7*(drag.last-e.clientX)/Math.max(8,dt)
  drag.last=e.clientX
  drag.at=now
 }
 render(drag.from+drag.x-e.clientX)
})
function finishPhotoDrag(e){
 if(!drag||e.pointerId!==drag.id)return
 const d=drag
 drag=null
 strip.classList.remove('dragging')
 const distance=position-d.from
 const momentum=e.type==='pointerup'&&performance.now()-d.at<95?Math.max(-130,Math.min(130,d.v*90)):0
 const first=nearest(d.from)
 let goal=nearest(position+momentum)
 if(goal===first && Math.abs(distance)>Math.min(46,strip.clientWidth*.12))goal+=Math.sign(distance)
 settle(goal)
}
for(const event of ['pointerup','pointercancel','lostpointercapture'])strip.addEventListener(event,finishPhotoDrag)
strip.addEventListener('wheel',e=>{
 if(drag||e.ctrlKey||!cycle)return
 const change=e.shiftKey&&!e.deltaX?e.deltaY:e.deltaX
 if(!change||(!e.shiftKey&&Math.abs(change)<=Math.abs(e.deltaY)))return
 e.preventDefault()
 stopMotion()
 render(position+change*(e.deltaMode?16:1))
 slide=nearest(position)
 wheelTimer=setTimeout(()=>settle(slide),145)
},{passive:false})

return ()=>{
 stopMotion()
 observer.disconnect()
 const clean=gallery.cloneNode(false)
 clean.classList.remove('shortRoll')
 for(const el of gallery.children)clean.append(el.cloneNode(el!==strip))
 clean.querySelector('#strip').classList.remove('dragging')
 gallery.replaceWith(clean)
}
}
