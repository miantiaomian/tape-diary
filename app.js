'use strict'
const by=id=>document.getElementById(id)
const pad=n=>String(n).padStart(2,'0')
const hashFor=i=>'#album-'+pad(i+1)
const small=matchMedia('(max-width:760px)'),reduced=matchMedia('(prefers-reduced-motion: reduce)')
const media=by('audio'),seek=by('seek'),vol=by('volume'),statusText=by('playstate'),list=by('playlist')
const time=s=>Number.isFinite(s)?Math.floor(s/60)+':'+pad(Math.floor(s%60)):'–:––'
const root=document.documentElement
let index=13,num=0,files=[],token=0,phase='idle',launched=false,alt=false,flight,transitionTag=0
function current(){return records[index]}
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
let editIndex=null,initialText=''
function loadNote(i){
 try{return localStorage.getItem(noteKey(i))??records[i].note??''}
 catch{return records[i].note||''}
}
function paintNote(){
 const text=loadNote(index)
 by('readNote').hidden=!text
 by('story').hidden=!text
 by('story').textContent=text
 by('page').classList.toggle('hasNote',!!text)
}
function closeNote(){
 if(writing)return
 if((input.value!==initialText||photoChanged||processing)&&!confirm('放弃这次未保存的修改？'))return
 editor.close()
}
by('editNote').onclick=()=>{
 editIndex=index
 preparePublish()
 openPhotos()
 by('noteAlbum').textContent=current().artist+' · 《'+current().title+'》'
 initialText=loadNote(index)
 input.value=initialText
 by('revertNote').hidden=initialText===(current().note||'')
 by('revertNote').textContent=current().note?'恢复原文':'清空手记'
 noteError.hidden=true
 editor.showModal()
 input.focus()
 input.setSelectionRange(input.value.length,input.value.length)
}
by('closeEditor').onclick=closeNote
editor.oncancel=e=>{e.preventDefault();closeNote()}
by('revertNote').onclick=()=>{
 input.value=records[editIndex].note||''
 input.focus()
}
by('noteForm').onsubmit=async e=>{
 e.preventDefault()
 if(processing||writing)return
 const text=input.value.trim(),i=editIndex,changed=photoChanged
 const session=editSession
 writing=true
 by('saveNote').disabled=true
 let previous
 try{
  previous=localStorage.getItem(noteKey(i))
  if(text===(records[i].note||''))localStorage.removeItem(noteKey(i))
  else localStorage.setItem(noteKey(i),text)
  if(changed)await albumPhotos(i,draft)
 }catch{
  try{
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
  paintNote()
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
window.addEventListener('beforeunload',e=>{if(editor.open&&(input.value!==initialText||photoChanged||writing)){e.preventDefault();e.returnValue=''}})


// 外壳色、边缘高光、面纸色、油墨、饰带和模具圆角，按唱片逐一设定。
const molds=[
 ['#41517f','#aecbff','#f0abc0','#182d62','#709ade',17],
 ['#197d91','#9de5f4','#9adadc','#151c22','#f7f1db',8],
 ['#796b5d','#f6e6d5','#f7f3e5','#232320','#9f4132',22],
 ['#2e2d39','#ccc8e3','#181722','#fcf6ed','#ef203c',10],
 ['#497b95','#c6edff','#f8f2e2','#192533','#ef431c',28],
 ['#ad3c23','#ffb190','#f4e5d1','#201f1d','#cb2517',7],
 ['#414838','#cad5c2','#202823','#eee3c8','#c1c9a4',15],
 ['#681738','#ffa1b1','#70112d','#ffeccf','#ffcc9d',24],
 ['#706597','#f5c8e7','#efe6d8','#2c2425','#ef6855',11],
 ['#4f556b','#bccae3','#faf5e4','#16275b','#dab457',20],
 ['#1456a0','#80d1ff','#1a609b','#e3f3ff','#100e28',6],
 ['#562d34','#df7379','#171619','#fae9df','#e52335',12],
 ['#b5193c','#fc7785','#f6e2c9','#141111','#c00d27',18],
 ['#465b78','#cfdeed','#efe4cc','#142b48','#d52d1e',12]
]
function shell(i,pre){
 const [base,light,stock,pen,trim,R]=molds[i],r=records[i]
 const u=id=>'url(#'+pre+id+')'
 const stops=colors=>colors.split(' ').map((v,j,a)=>'<stop offset="'+j/(a.length-1)+'" stop-color="'+v+'"/>').join('')
 const lin=(id,colors,dir='x2="0" y2="1"')=>'<linearGradient id="'+pre+id+'" '+dir+'>'+stops(colors)+'</linearGradient>'
 const radial=(id,colors)=>'<radialGradient id="'+pre+id+'">'+stops(colors)+'</radialGradient>'
 const p=(d,c='none',s='none',w=1)=>'<path d="'+d+'" fill="'+c+'" stroke="'+s+'" stroke-width="'+w+'"/>'
 const circle=(x,y,a,c,s='none',w=1)=>'<circle cx="'+x+'" cy="'+y+'" r="'+a+'" fill="'+c+'" stroke="'+s+'" stroke-width="'+w+'"/>'
 const frame=(x,y,w,h,rad,fill,stroke,weight=1)=>'<rect x="'+x+'" y="'+y+'" width="'+w+'" height="'+h+'" rx="'+rad+'" fill="'+fill+'" stroke="'+stroke+'" stroke-width="'+weight+'"/>'
 const repeat=(n,f)=>Array.from({length:n},(_,j)=>f(j)).join('')
 const group=(x,y,str)=>'<g transform="translate('+x+' '+y+')">'+str+'</g>'
 const brass=[2,7,9,13].includes(i),metal=u('metal')
 const screw=(x,y)=>group(x,y,circle(0,0,13,'#10121b99','#fff7',1.3)+circle(0,0,10,metal,'#07090d',1.5)+'<g transform="rotate('+(x+y+i*17)%90+')">'+p('M-6 0H6M0 -6V6','none','#19181b',3.6)+p('M-6 -2H-2V-6M2 -6V-2H6','none','#fff8',.9)+'</g>')
 const palette=brass?'#564632 #fff2b4 #a78552 #4c422e #c6aa6e':'#252831 #e1e5e5 #9ea7b1 #303138 #aeb0bc'
 const hard=[1,3,5,9,12].includes(i),frost=[0,4,8,10].includes(i)
 const outline=hard?'M18 2H582L598 18V366L580 384H20L2 366V18Z':
  i===7||i===4?'M44 2H556Q598 2 598 44V362Q598 384 576 384H24Q2 384 2 362V44Q2 2 44 2Z':
  i===11||i===6?'M13 2H587Q598 2 598 13V93L591 103V265L598 277V373Q598 384 587 384H13Q2 384 2 373V277L9 265V103L2 93V13Q2 2 13 2Z':''
 const defs='<clipPath id="'+pre+'mold">'+(outline?p(outline,'white'):box(0,0,600,386,'white',R))+'</clipPath>'+
 lin('milky',light+'33 '+light+'94 '+base+'92 '+base+'cd '+light+'24','x2="1" y2=".54"')+
 lin('chrome','#171921 #c5c5cf #292c34 #abaeb3 #363b43 #0a0b11','x2=".25" y2="1"')+
 lin('gleam','#ffffff00 #fff0 #fff2 #fff0 #fff0 #ffffff24 #fff0','x2="1" y2=".42"')+
 '<pattern id="'+pre+'ribs" width="3" height="3" patternUnits="userSpaceOnUse"><path d="M0 1H3" stroke="#ffffff42" stroke-width=".8"/></pattern>'+
 lin('edge','#ffffff '+light+' #090e19 '+base+' '+light+' #080b14','x1="0" y1=".1" x2=".96" y2=".75"')+
 lin('metal',palette,'x2=".45" y2="1"')+lin('abs',base+' '+light+' '+base+' '+base+' '+light)+
 lin('glare','#ffffff61 #ffffff08 #ffffff00 #ffffff2a #ffffff00 #ffffff10 #ffffff00','x2="1" y2=".25"')+
 radial('hub','#232533 #403d3e #f5f4e5 #b2aca2 #767475')+
 radial('film','#080608 #17100f #201518 #392623 #0b090b')+
 '<pattern id="'+pre+'dots" width="4" height="4" patternUnits="userSpaceOnUse"><path d="M0 0H4M0 0V4" stroke="#0006" fill="none" stroke-width="1.6"/><circle cx="2.6" cy="2.6" r=".8" fill="#fff4"/></pattern>'
 const coil=(x,size)=>group(x,164,circle(0,0,size,u('film'),'#050406',2)+repeat(19,k=>circle(0,0,size-k*2,'none',k%3?'#ffebe408':'#0002',1.25))+circle(0,0,54,'#837b72','#060608',2)+circle(0,0,48,'#1d1a1b','#dedacc',2))
 const hub=x=>group(x,164,circle(0,0,46,'#0d0d13','#ffffff66',2)+circle(0,0,43,u('metal'),'#040406',2)+circle(0,0,41,u('hub'))+
 '<g class="wheel">'+repeat(18,j=>'<g transform="rotate('+j*20+')">'+box(-2,-39,4,6,j%3?'#372d2638':'#ffffec',1)+'</g>')+
 circle(0,0,30,'#131218','#e2dfce',3)+circle(0,0,24,'#09090d')+repeat(6,j=>'<g transform="rotate('+(j*60+7)+')">'+p('M-5 -31L-4 -22H4L5 -31','#ddd6c4','#fff8',1)+'</g>')+'</g>')
 const axle=(x,y)=>group(x,y,circle(0,0,21,'#080a0f99',light,1)+circle(0,0,16,u('abs'),'#ffffff70')+circle(0,0,10,'#171622cc',light,2)+circle(0,0,5,metal))
 let art=frame(2,2,596,382,R,'#12141d',u('edge'),4)+frame(7,7,586,372,R*.72,base,'#ffffffa6',1.5)+
 frame(11,11,578,364,R*.65,u('abs'),'#101220be',4)+frame(14,14,572,358,R*.62,u(hard?'ribs':'dots'),'#fff8')+
 frame(27,21,546,332,14,base+'88','#ffffff71',1.5)+
 p('M42 22V80L25 96V233L45 252V362M558 22V80L575 96V233L555 252V362M56 30H544V278H56Z','none','#0005',5)+
 p('M44 25V79L27 96V232L47 251V362M556 25V79L573 96V232L553 251V362M58 32H542V276H58Z','none','#fff7',1.7)+
 p('M80 151L38 305Q34 324 54 326H546Q566 326 562 305L510 151','none','#100f16',5)+
 p('M79 151L36 305M564 305L512 151','none','#fffeef88',1.6)+coil(172,109)+coil(428,90)+
 frame(14,14,572,358,R*.65,light+'26',base+'99',2)+
 repeat(2,k=>group(k?540:20,0,repeat(8,j=>box(0,244+j*5,40,2.4,'#11132666',1)+box(1,245+j*5,38,.8,'#ffffff9a'))))+
 axle(42,310)+axle(558,310)+
 p('M65 380L94 284H506L535 380Z',base+'b0','#111b',6)+p('M67 380L95 286H505L533 380','none','#fff7',1.6)

 if(frost)art+=frame(9,9,582,368,R*.8,u('milky'),'#fff9',2)
 if(hard)art+=frame(13,13,574,360,8,'none',u('chrome'),13)+frame(27,22,546,342,9,base+'45','#fff6',1)
 if(!hard&&!frost)art+=frame(10,10,580,366,R*.7,u('gleam'),'#fff5',2)+p('M12 239L92 15H143L61 239ZM420 371L555 13H568L432 371Z','#ffffff0d')
 // 模切纸标与透窗互相独立，透明款只保留顶部印刷。
 const wide='M172 106H428a58 58 0 0 1 0 116H172a58 58 0 0 1 0-116Z'
 const cut='M110 106H490V222H110Z'
 const bevel='M138 104H462L490 134V194L462 224H138L110 194V134Z'
 const ears='M172 105Q208 105 224 137H376Q392 105 428 105A59 59 0 0 1 428 223Q392 223 376 191H224Q208 223 172 223A59 59 0 0 1 172 105Z'
 const plate=['M47 28H484L553 94V234H47Z','M38 47L56 28H544L562 47V231H38Z','M40 34H560V88H40Z','M50 31H550V190L503 232H50Z','M36 76Q36 24 90 24H510Q564 24 564 76V231H36Z','M32 29H568V232H32Z','M55 29H545V82H55Z','M37 66L77 26H523L563 66V236H37Z','M41 29H559V237H41Z','M48 32H552V92H48Z','M36 34H564V235H36Z','M51 28H549L517 86H83Z','M45 30H555V235H45Z','M41 51L61 28H539L559 51V232H41Z'][i]
 const windowPath=[wide,cut,'',bevel,wide,ears,'',wide,ears,'',cut,'',bevel,wide][i]
 const plane='<path d="'+plate+windowPath+'" fill-rule="evenodd"'
 art+=plane+' fill="'+stock+'" stroke="#090c1577" stroke-width="2"/>'+plane+' fill="url(#age)" opacity=".56"/>'
 if(windowPath)art+=p(windowPath,'none',pen,2.5)
 const spectrum=['#0087a0','#da9000','#008151','#b30726','#e07e6d']
 const stripes=colors=>colors.map((c,j)=>box(42,84+j*3,516,3,c)).join('')
 const design=[
 ()=>box(47,83,424,11,pen)+box(47,97,64,137,trim)+box(489,99,64,135,trim)+t(53,203,51,51,'01',pen),
 ()=>box(39,85,522,15,pen)+barcode(53,123,42,80,pen)+t(498,196,53,68,'II',pen,ser),
 ()=>box(40,83,520,5,pen)+p('M436 64L451 42L469 65','none',trim,2),
 ()=>p('M50 92H550M51 102H108L51 214M550 100L499 203','none',trim,5)+t(55,142,36,37,'04',stock,'Arial',600,'stroke="'+pen+'"'),
 ()=>['#e45a6a','#ffe029','#7dbd31','#8874cc','#38a4aa','#da2556','#90bc45','#f1ce27'].map((c,j)=>circle(j<4?60+j%2*25:513+j%2*22,106+j%4*34,10+j%4*2,c)).join(''),
 ()=>repeat(4,j=>p('M34 '+(135+j*31)+'L105 '+(75+j*31)+'M493 '+(159+j*29)+'L566 '+(95+j*29),'none',trim,8))+box(229,107,142,7,trim),
 ()=>repeat(3,j=>frame(40,94+j*2,520,135-j*4,9,'none',trim+'5a',1))+t(261,127,78,14,'LOW NOISE',light,code),
 ()=>frame(47,87,506,142,16,'none',trim,1.4)+repeat(2,j=>circle(79+j*440,165,12,'none',trim)),
 ()=>p('M52 211L83 116L75 211L109 116M493 200L511 127L523 191L546 117','none',trim,8)+box(228,107,144,9,'#8badc1'),
 ()=>p('M48 82H552','none',pen,4)+box(54,36,5,42,trim)+t(246,130,108,17,'STEREO',light,code),
 ()=>repeat(4,j=>frame(107-j*5,103-j*4,386+j*10,122+j*8,4+j*4,'none','#faf7ec',1.6))+t(50,187,33,58,'11',pen),
 ()=>p('M79 92L519 87M106 90L468 99M83 181L109 133M474 191L532 106','none',trim,4)+t(268,136,64,22,'XII',trim,ser),
 ()=>repeat(8,j=>box(48+j*5,98,3,134,trim)+box(514+j*5,98,3,134,trim))+box(45,78,510,9,pen),
 ()=>stripes(spectrum)+spectrum.map((c,j)=>box(42,99+j*26.4,66,26.5,c)+box(492,99+j*26.4,66,26.5,c)).join('')
 ][i]()
 const ttl=i===0?'VOOID':r.title
 const font=[ser,ser,hei,hei,hei,prn,ser,ser,prn,prn,ser,hei,hei,hei][i]
 const tw=[239,276,262,323,335,340,202,242,320,335,320,273,296,332][i]
 const size=[47,34,30,32,26,32,48,38,36,28,35,29,32,31][i]
 const label=t(300-tw/2,56+.37*size,tw,size,ttl,pen,font,850,[6,7,10].includes(i)?'font-style="italic"':'')
 const side=i===11?97:68
 art+=design+label+
 (i%3===1?circle(side+14,55,16,'none',pen,2):box(side-2,39,32,32,pen,i%4))+
 t(side+4,66,20,27,'A',i%3===1?pen:stock,'Arial')+
 t(i===11||!i?451:483,54,42,17,'C–'+(i%2?60:90),pen,code)+t(i===11||!i?451:483,68,42,11,'STEREO',pen,code)
 art+=frame(232,141,136,46,i%2?5:18,'#0607125c','#f4efe195',1.5)+repeat(11,j=>box(245+j*11,158,j%5?1:1.8,j%5?11:19,'#f5edd7ce'))+
 hub(172)+hub(428)+[screw(23,23),screw(577,23),screw(23,363),screw(577,363)].join('')+
 frame(6,6,588,374,R*.82,u('glare'),'#fff8',1)+frame(3,3,594,380,R,'none',light+'a0',1.6)
 if(outline)art+=p(outline,'none',u('edge'),5)+p(outline,'none','#fff7',2)
 if(!hard)art+=p('M11 12H589M12 16H585M45 379H550','none','#fff7',1)
 art='<g clip-path="'+u('mold')+'">'+art+'</g>'
 return '<svg class="shell" viewBox="0 0 600 386" aria-hidden="true"><defs>'+defs+'</defs>'+art+'</svg>'
}

function render(){
 by('publication').hidden=true
 const r=current()
 by('mechanism').innerHTML=shell(index,'main')
 by('cassette').style.setProperty('--stock',molds[index][2])
 by('cassette').style.setProperty('--rim',molds[index][1])
 showPhotos(index)
 by('band').textContent=r.artist
 by('band').classList.toggle('long',r.artist.length>12)
 by('song').textContent='《'+r.title+'》'
 by('style').textContent=r.genre||r.year
 by('readNote').textContent='手记 ↓'
 paintNote()
 by('count').textContent=pad(index+1)+' / '+pad(records.length)
 by('prev').href=hashFor((index+records.length-1)%records.length)
 by('next').href=hashFor((index+1)%records.length)
 
 cover(by('cover'),r)
 by('cover').alt=r.title+' 封面';cover(by('miniImg'),r)
 by('stack').querySelectorAll('a').forEach((a,i)=>{if(i===index)a.setAttribute('aria-current','true');else a.removeAttribute('aria-current')})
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
function clearAlbum(){stop();release()}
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
 num=(n+playlist().length)%playlist().length;alt=false
 playUrl(song()[1])
}
function toggle(){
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
by('local').onchange=e=>{
 const batch=Array.from(e.target.files)
 if(!batch.length)return
 if(list.open)list.close()
 clearAlbum()
 files=batch.sort((a,b)=>a.name.localeCompare(b.name,'zh',{numeric:true})).map(f=>[f.name.replace(/\.[^.]+$/,''),URL.createObjectURL(f)])
 e.target.value=''
 start(0)
}
by('reset').onclick=()=>{list.close();clearAlbum();start(0)}
// 由磁带的实际屏幕位置计算装带轨迹，响应窗口尺寸变化。
// 保留原堆叠的屏幕位置，再抽出选中的盒子，沿长轴翻到正面。
let moves=[]
function clearMotion(){
 for(const a of moves)a.cancel()
 moves=[]
 if(flight){flight.remove();flight=null}
}
function tween(el,frames,duration,delay=0,easing='cubic-bezier(.24,.72,.26,1)'){
 const a=el.animate(frames,{duration,delay,easing,fill:el.classList.contains('pickOut')?'both':'backwards'})
 moves.push(a)
 return a
}
function takeSnapshot(button){
 if(!button||reduced.matches)return
 const src=by('stack'),r=src.getBoundingClientRect()
 const layer=document.createElement('div')
 layer.className='casting';layer.setAttribute('aria-hidden','true')
 const old=document.createElement('div')
 old.className='snapshot'
 old.style.cssText='left:'+r.left+'px;top:'+r.top+'px;width:'+r.width+'px;height:'+r.height+'px'
 layer.append(old)
 let chosen,rect
 for(const link of src.querySelectorAll('a')){
  const s=link.getBoundingClientRect()
  const item=document.createElement('div')
  item.className='pickOut';item.style.cssText='top:'+(s.y-r.y)+'px;left:'+(s.x-r.x)+'px;width:'+s.width+'px;height:'+s.height+'px;z-index:'+link.style.zIndex
  item.append(link.querySelector('svg').cloneNode(true))
  old.append(item)
  if(link===button){chosen=item;rect=s}
 }
 document.body.prepend(layer)
 return {old,chosen,rect,layer}
}
function unfold(snapshot){
 if(reduced.matches)return
 const face=by('cassette'),dest=face.getBoundingClientRect()
 const delay=snapshot?930:345
 if(snapshot){
  const {old,chosen,rect,layer}=snapshot
  flight=layer
  const forward=rect.width*(small.matches ? .12 : .29)
  const drop=rect.height*.26
  const at=offsets[index],dx=rect.x+rect.width*(.5+at[0]/500)+forward-(dest.x+dest.width/2)
  const dy=rect.y+rect.height*.5+drop-(dest.y+dest.height/2)
  const scale=rect.width/dest.width*at[3]/500
  for(const other of old.children){
   if(other===chosen)continue
   const fall=parseInt(other.style.zIndex)>parseInt(chosen.style.zIndex)?rect.height:0
   tween(other,[{opacity:1,transform:'translate(0,0)'},{opacity:.86,transform:'translate(0,0)',offset:.32},{opacity:0,transform:'translate(-16%,'+fall+'px)'}],535,138,'ease-in-out')
  }
  chosen.style.zIndex=40
  tween(chosen,[
   {transform:'translate(0px,0px)',easing:'cubic-bezier(.28,.04,.22,1)'},
   {transform:'translate('+forward+'px,'+drop+'px)',opacity:1,offset:.74},
   {transform:'translate('+forward+'px,'+drop+'px) scaleY(.2)',opacity:0}
  ],560,0,'linear').onfinish=()=>chosen.remove()
  tween(old,[{opacity:1},{opacity:0}],265,420,'linear').onfinish=()=>layer.remove()
  tween(face,[
   {transform:'perspective(1300px) translate('+dx+'px,'+dy+'px) rotateZ('+at[2]+'deg) rotateX(88deg) scale('+scale+')',opacity:0},
   {transform:'perspective(1300px) translate('+dx+'px,'+dy+'px) rotateZ('+at[2]+'deg) rotateX(81deg) scale('+scale+')',opacity:1,offset:.16},
   {transform:'perspective(1300px) translate('+dx*.53+'px,'+dy*.45+'px) rotateZ(-4deg) rotateX(38deg) scale(1.055)',opacity:1,offset:.48},
   {transform:'perspective(1300px) translate(0px,-3px) rotateZ(.6deg) rotateX(0deg) scale(1)',opacity:1,offset:.87},
   {transform:'perspective(1300px) translate(0px,0px) rotateZ(0deg) rotateX(0deg) scale(1)',opacity:1}
  ],590,387,'cubic-bezier(.27,.1,.27,1)')
 }else{
  tween(face,[{opacity:0,transform:'translateY(-10%) rotateX(32deg)'},{opacity:1,transform:'none'}],380)
 }
 tween(by('slip'),[{transform:'translateY(-102%)'},{transform:'translateY(-97%)',offset:.09},{transform:'translateY(0)'}],by('story').hidden?680:940,delay,'cubic-bezier(.3,.05,.16,1)')
 for(const el of document.querySelectorAll('#page nav,.underside,#page .sources')){
  const nav=el.tagName==='NAV'
  tween(el,[{opacity:0},{opacity:1}],320,nav?delay*.65:delay+385)
 }
}
function showView(detail,snapshot){
 clearMotion()
 document.body.classList.toggle('detail',detail)
 by('library').hidden=detail
 by('page').hidden=!detail
 by('nowTitle').title=detail?'查看曲目':'打开 '+current().title
 document.title=detail?current().artist+' · '+current().title+' | 面条面的磁带手记':'面条面的磁带手记'
 window.scrollTo({top:0,behavior:'instant'})
 if(detail)unfold(snapshot)
}
function pick(i,button){
 const snap=takeSnapshot(button)
 const fresh=i!==index
 if(fresh){clearAlbum();index=i;render()}
 if(location.hash!==hashFor(i))history.pushState(null,'',hashFor(i))
 showView(true,snap)
 if(fresh||!loadingSource()||media.ended){
  start(0)
 }else if(media.paused)toggle()
}


function route(){
 if(editor.open)editor.close()
 if(list.open)list.close()
 const m=/^#album-(\d+)$/.exec(location.hash),i=m?Number(m[1])-1:-1
 const detail=!!records[i]
 if(detail&&i!==index){clearAlbum();index=i;render()}
 showView(detail)
}
by('prev').onclick=e=>{if(!e.ctrlKey&&!e.metaKey&&!e.shiftKey){e.preventDefault();pick((index+records.length-1)%records.length)}}
by('next').onclick=e=>{if(!e.ctrlKey&&!e.metaKey&&!e.shiftKey){e.preventDefault();pick((index+1)%records.length)}}
by('readNote').onclick=e=>{e.preventDefault();by('story').scrollIntoView({behavior:reduced.matches?'instant':'smooth',block:'center'})}
function openDeck(){location.hash=hashFor(index)}
by('openDeck').onclick=openDeck
by('nowTitle').onclick=()=>by('page').hidden?openDeck():openList()
window.addEventListener('hashchange',route)
window.addEventListener('pagehide',()=>media.pause())
window.addEventListener('keydown',e=>{
 if(e.defaultPrevented||editor.open||list.open||e.metaKey||e.ctrlKey||e.altKey||e.target.tagName==='INPUT')return
 if(e.code==='Space'&&!/BUTTON|A/.test(e.target.tagName)){e.preventDefault();if(!e.repeat)toggle()}
 if(e.key==='Escape'&&!by('page').hidden)location.hash='wall'
 if(e.key==='ArrowRight'||e.key==='ArrowLeft'){e.preventDefault();start(num+(e.key==='ArrowRight'?1:-1))}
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
if(initial&&records[+initial[1]-1])index=+initial[1]-1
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
