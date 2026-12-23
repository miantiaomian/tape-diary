'use strict'
// 每盒磁带一组本地照片。只把浏览器生成的小图存进 IndexedDB，原文件留在设备上。
let database, photoRevision=0, viewerURLs=[], previewURLs=[], draft=[], photoChanged=false
let editSession=0, processing=false, writing=false, removeSlider=()=>{}
const photoControl=id=>document.getElementById(id)
function openAlbumDB(){
 if(!database)database=new Promise((resolve,reject)=>{
  const req=indexedDB.open('miantiaomian.tape-diary',1)
  req.onupgradeneeded=()=>req.result.createObjectStore('photos')
  req.onsuccess=()=>resolve(req.result)
  req.onerror=()=>reject(req.error)
 }).catch(e=>{database=null;throw e})
 return database
}
async function albumPhotos(i,update){
 const db=await openAlbumDB()
 const key=hashFor(i)
 return new Promise((resolve,reject)=>{
  const tx=db.transaction('photos',update?'readwrite':'readonly')
  const store=tx.objectStore('photos')
  const req=update?(update.length?store.put(update,key):store.delete(key)):store.get(key)
  tx.oncomplete=()=>resolve(update||req.result||[])
  tx.onabort=()=>reject(tx.error)
 })
}
function releasePhotos(urls){
 urls.forEach(url=>URL.revokeObjectURL(url))
 urls.length=0
}
function makeLocalURL(blob,urls){
 const url=URL.createObjectURL(blob)
 urls.push(url)
 return url
}
async function showPhotos(i){
 const revision=++photoRevision
 removeSlider()
 releasePhotos(viewerURLs)
 const gallery=by('gallery'), defaults=records[i].photos||[]
 gallery.hidden=true
 gallery.setAttribute('aria-label',records[i].title+' · 手记照片')
 const extra=await albumPhotos(i).catch(()=>[])
 if(index!==i||revision!==photoRevision)return
 const photos=defaults.concat(extra.map(({blob,w,h},n)=>[makeLocalURL(blob,viewerURLs),'手记照片 '+(n+1),w,h]))
 if(!photos.length)return
 gallery.hidden=false
 removeSlider=mountGallery(photos)
}
async function smallPhoto(file){
 if(!file.type.startsWith('image/')||file.type==='image/svg+xml')throw Error()
 const url=URL.createObjectURL(file)
 try{
  const img=new Image()
  img.src=url
  await img.decode()
  const scale=Math.min(1,1440/Math.max(img.naturalWidth,img.naturalHeight))
  const canvas=document.createElement('canvas')
  const w=canvas.width=Math.max(1,Math.round(img.naturalWidth*scale))
  const h=canvas.height=Math.max(1,Math.round(img.naturalHeight*scale))
  const ctx=canvas.getContext('2d')
  ctx.drawImage(img,0,0,w,h)
  const blob=await new Promise(r=>canvas.toBlob(r,'image/webp',.86))
  if(!blob)throw Error()
  return {blob,w,h}
 }finally{URL.revokeObjectURL(url)}
}
function preview(){
 releasePhotos(previewURLs)
 const tray=by('photoTray')
 tray.replaceChildren()
 draft.forEach((photo,n)=>{
  const tile=document.createElement('span'),img=new Image(),remove=document.createElement('button')
  img.src=makeLocalURL(photo.blob,previewURLs)
  img.alt='本地照片 '+(n+1)
  remove.type='button'
  remove.setAttribute('aria-label','移除第 '+(n+1)+' 张照片')
  remove.textContent='×'
  remove.onclick=()=>{
   if(processing||writing)return
   draft.splice(n,1)
   photoChanged=true
   preview()
  }
  tile.append(img,remove)
  tray.append(tile)
 })
 by('photoCount').textContent=draft.length?'已选 '+draft.length+' 张':'可多选'
}
function photoBusy(busy){
 processing=busy
 by('addPhoto').disabled=busy
 by('saveNote').disabled=busy
 by('publish').disabled=busy
}
async function openPhotos(){
 const session=++editSession
 photoChanged=false
 draft=[]
 preview()
 photoBusy(true)
 try{
  const saved=await albumPhotos(editIndex)
  if(session!==editSession)return
  draft=saved
  preview()
  photoBusy(false)
 }catch{
  if(session!==editSession)return
  photoBusy(false)
  by('addPhoto').disabled=true
  by('photoCount').textContent='当前浏览器无法保存照片'
 }
}
photoControl('addPhoto').onclick=()=>by('photoFiles').click()
photoControl('photoFiles').onchange=async e=>{
 const batch=Array.from(e.target.files)
 e.target.value=''
 if(!batch.length||processing||writing)return
 const session=editSession
 photoBusy(true)
 noteError.hidden=true
 let failed=0
 for(const file of batch){
  try{
   const item=await smallPhoto(file)
   if(session!==editSession)return
   draft.push(item)
   photoChanged=true
  }catch{failed++}
  if(session!==editSession)return
 }
 preview()
 by('photoTray').scrollLeft=by('photoTray').scrollWidth
 if(failed){
  noteError.textContent=failed+' 张照片无法读取，请改用 JPG、PNG 或 WebP。'
  noteError.hidden=false
 }
 photoBusy(false)
}
photoControl('editor').addEventListener('close',()=>{
 if(photoControl('editor').open)return
 ++editSession
 releasePhotos(previewURLs)
 draft=[]
 photoControl('photoTray').replaceChildren()
})

