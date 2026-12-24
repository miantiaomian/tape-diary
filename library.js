'use strict'
// 完整歌曲只读用户手动选择的文件。这里与手记、照片和公开发布的数据完全隔离。
let audioRevision=0,dbMusic
function musicStore(id,items){
 if(!dbMusic)dbMusic=new Promise((ok,fail)=>{
  const opening=indexedDB.open('miantiaomian.local-tracks',1)
  opening.onupgradeneeded=()=>opening.result.createObjectStore('tapes')
  opening.onsuccess=()=>ok(opening.result)
  opening.onerror=()=>fail(opening.error)
 }).catch(e=>{dbMusic=null;throw e})
 return dbMusic.then(db=>new Promise((ok,fail)=>{
  const tx=db.transaction('tapes',items?'readwrite':'readonly')
  const store=tx.objectStore('tapes')
  const req=!items?store.get(id):items.length?store.put(items,id):store.delete(id)
  tx.oncomplete=()=>ok(req.result||[])
  tx.onabort=()=>fail(tx.error)
 }))
}
function attachMusic(batch){
 stop();release()
 files=batch.map(f=>[f.name.replace(/\.[^.]+$/,''),URL.createObjectURL(f)])
 notify(provider())
 redrawTrack()
}
async function restoreMusic(play){
 if(tape<0)return
 const rev=++audioRevision
 if(!files.length){
  const saved=await musicStore(tape).catch(()=>[])
  if(rev!==audioRevision||by('page').hidden||loadingSource())return
  if(saved.length)attachMusic(saved)
 }
 if(play)start(0)
}
async function importMusic(e){
 const chosen=Array.from(e.target.files).sort((a,b)=>a.name.localeCompare(b.name,'zh',{numeric:true}))
 e.target.value=''
 if(!chosen.length||tape<0)return
 if(list.open)list.close()
 const target=tape
 if(files.length&&!confirm('用所选文件替换这盒磁带原来的本机歌曲？不会改动电脑上的原文件。'))return
 attachMusic(chosen);start(0)
 try{
  await musicStore(target,chosen)
  if(target===tape)notify('本机已保存 · '+chosen.length+' 首')
 }catch{
  if(target===tape)notify('浏览器无法保存音频，本次仍可播放。',true)
 }
}
async function removeMusic(){
 if(!files.length||!confirm('从此浏览器移除这盒磁带的音频副本？电脑原文件会保留。'))return
 const target=tape
 try{
  await musicStore(target,[])
  if(tape!==target)return
  list.close();clearAlbum();redrawTrack();notify(provider())
 }catch{list.close();notify('未能移除本机副本。',true)}
}
