'use strict'
// 浏览器不接触 GitHub 凭据。本机入口打开时启用作者界面，真正的提交需在本机复核。
const localReview='http://127.0.0.1:41783'
const pairingKey='tape-diary.publisher.v1'
let publisher='',publicReady=false,dialogVersion='',reviewWindow=null,submission=null
const marker=/^#writer-([a-f0-9]{40})$/.exec(location.hash)
if(marker){
 publisher=marker[1]
 history.replaceState(null,'',location.pathname)
 try{localStorage.setItem(pairingKey,publisher)}catch{}
}else try{publisher=localStorage.getItem(pairingKey)||''}catch{}
const activated=()=>!!publisher&&location.origin==='https://miantiaomian.github.io'
const idOf=i=>String(i+1).padStart(2,'0')
const oldImages=records.map(r=>r.photos||[])
const byID=id=>document.getElementById(id)
const setError=msg=>{byID('noteError').textContent=msg;byID('noteError').hidden=!msg}
function applyPublic(i,entry){
 if(!entry||typeof entry.text!=='string'||!Array.isArray(entry.images))return
 records[i].note=entry.text
 records[i].photos=entry.images
 records[i].album=entry.album||''
 records[i].version=entry.version
}
async function readPublic(){
 if(location.protocol==='file:')return
 try{
  const response=await fetch('entries.json?t='+Math.floor(Date.now()/30000),{cache:'no-store',signal:AbortSignal.timeout(16000)})
  if(!response.ok)throw Error()
  const all=await response.json()
  records.forEach((r,i)=>applyPublic(i,all[idOf(i)]))
  publicReady=true
  if(!editor.open){
   updateNote()
   showPhotos(index)
  }
 }catch{publicReady=false}
 if(activated())listDrafts()
}
async function listDrafts(){
 const drafts=byID('myDrafts')
 if(!activated())return
 const keys=await openAlbumDB().then(db=>new Promise((resolve,reject)=>{
  const req=db.transaction('photos').objectStore('photos').getAllKeys()
  req.onsuccess=()=>resolve(req.result)
  req.onerror=()=>reject(req.error)
 })).catch(()=>[])
 drafts.replaceChildren()
 records.forEach((r,i)=>{
  if(loadNote(i)===(r.note||'')&&!keys.includes(hashFor(i))&&(!r.city||tapeFor(i)===(r.album?+r.album-1:-1)))return
  const link=document.createElement('a')
  link.href=hashFor(i)
  link.textContent='草稿 · '+(r.city?r.artist:r.title)
  drafts.append(link)
 })
}
function writerUI(){
 const active=activated()
 byID('publish').hidden=!active
 byID('noteForm').classList.toggle('owner',active)
 byID('noteHelp').textContent=active?'公开发布会更新正文并添加所选照片。保存草稿仅自己可见。':'这份草稿只保存在当前浏览器。'
 byID('saveNote').textContent='保存草稿'
 byID('writerMark').hidden=!active
}
function preparePublish(){
 dialogVersion=records[editIndex].version||''
 writerUI()
}
function reviewNote(){
 if(processing||writing||!activated())return
 if(!publicReady){
  setError('还没读到最新公开版，请保存草稿后刷新。')
  return
 }
 if(!input.value.trim()&&!draft.length&&!selectTape.value&&!(records[editIndex].photos||[]).length){setError('请先写点文字或选择照片。');return}
 const popup=window.open(localReview+'/review','_blank','popup,width=580,height=720')
 if(!popup){setError('请允许本站打开发布确认窗口。');return}
 if(reviewWindow&&!reviewWindow.closed)reviewWindow.close()
 reviewWindow=popup
 const pending=submission={i:editIndex,session:editSession,text:input.value.trim(),album:selectTape.value,photos:draft.map(p=>p.blob),version:dialogVersion}
 setError('')
 setTimeout(()=>{
  if(submission===pending&&!pending.ready&&editor.open)setError('未连接到发布版。请双击桌面的「磁带手记 · 发布版」，在新打开的页面继续。')
 },4500)
}
window.addEventListener('message',async e=>{
 if(!submission||!reviewWindow||e.source!==reviewWindow||e.origin!==localReview)return
 const pending=submission,id=idOf(pending.i)
 if(e.data?.type==='diary-ready'){
  if(e.data.proof!==publisher){
   setError('发布版已重新启动，请刷新页面后重试。')
   return
  }
  pending.ready=true
  reviewWindow.postMessage({type:'diary-review',id,text:pending.text,album:pending.album,version:pending.version,photos:pending.photos},localReview)
  return
 }
 if(e.data?.type!=='diary-published'||!pending.ready||e.data.id!==id)return
 submission=null
 const {i,photos}=pending,entry=e.data.entry
 applyPublic(i,entry)
 const same=editSession===pending.session&&editor.open&&input.value.trim()===pending.text&&selectTape.value===pending.album&&draft.length===photos.length&&draft.every((p,k)=>p.blob===photos[k])
 if(same){
  try{
   localStorage.removeItem(noteKey(i))
   localStorage.removeItem(noteKey(i)+'.album')
   await albumPhotos(i,[])
  }catch{}
  editor.close()
 }else if(editor.open&&editIndex===i){
  dialogVersion=entry.version
  setError('上一版已提交，当前修改还没有发布。')
 }
 if(index===i){
  updateNote()
  showPhotos(i)
  byID('publication').textContent='已提交到 GitHub，正在更新公开页面…'
  byID('publication').hidden=false
 }
 listDrafts()
 // 在 Pages 更新完成前，界面不会误报已经上线。
 for(let n=0;n<22;n++){
  await new Promise(r=>setTimeout(r,5500))
  if(records[i].version!==entry.version)break
  try{
   const result=await fetch('entries.json?v='+Date.now(),{cache:'no-store'})
   if((await result.json())[id]?.version===entry.version){
    if(index===i){
     byID('publication').textContent='已公开 ✓'
     showPhotos(i)
    }
    return
   }
  }catch{}
 }
 if(index===i&&records[i].version===entry.version)byID('publication').textContent='已提交，请稍后刷新查看上线状态。'
})
window.addEventListener('storage',e=>{
 if(e.key===pairingKey){publisher=e.newValue||'';writerUI()}
})
byID('publish').onclick=reviewNote
writerUI()

