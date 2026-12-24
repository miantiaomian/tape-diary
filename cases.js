'use strict'
const tapeCount=records.length
// 坐标投影和底图一致。密集处略微错开图钉，用针尖指回真实位置。
const cities=[
 ['贵阳','guiyang',106.63,26.65,13,8,7],
 ['重庆','chongqing',106.55,29.56,13,-13,-9],
 ['武汉','wuhan',114.30,30.59,14,-17,4],
 ['上海','shanghai',121.47,31.23,15,14,12],
 ['南京','nanjing',118.80,32.06,16,20,-34],
 ['合肥','hefei',117.23,31.82,17,-21,-28],
 ['东京','tokyo',139.69,35.68,18,0,0]
]
for(const [name,slug,lon,lat,id] of cities.slice(2)){
 records[id]={artist:name,title:'旅行手记',city:slug,coords:lat.toFixed(2)+'° N  /  '+lon.toFixed(2)+'° E'}
}
function drawing(i,uid){
 return '<svg class="drawing" viewBox="0 0 148 110" aria-hidden="true"><defs><clipPath id="'+uid+'"><path d="M6 4L10 3L138 8Q144 8 143 13L139 104Q138 109 133 108L5 103Q2 103 2 98Z"/></clipPath></defs><image href="mixtape.png" y="-8" width="149" height="124" clip-path="url(#'+uid+')"/></svg>'
}
// 每盒磁带的纸脊都单独排版；铰链、外壳和条码共用一套画法。
const paper=['#689cda','#a8d7d8','#efece3','#121214','#f2ede2','#e84c32','#313525','#731431','#f4eada','#e1d7ae','#59a9d3','#191716','#e42939','#dc9027']
const offsets=[[-6,-.8],[10,.6],[-6,-.25],[-16,.5],[5,1.15],[-5,-.1],[-10,-.8],[6,.45],[11,-.32],[6,.4],[-12,-.55],[7,.45],[-9,-.4],[7,.1]]
const ink='#141417',milk='#f4eee0',red='#be1725',navy='#101830',prn='Impact, Haettenschweiler, Arial Narrow, sans-serif',hei='Microsoft YaHei, Hiragino Sans GB, sans-serif',ser='Times New Roman, SimSun, serif',code='Consolas,monospace'
function t(x,y,w,size,str,color=ink,font=prn,weight=800,extra=''){
 return '<text x="'+x+'" y="'+y+'" fill="'+color+'" font-family="'+font+'" font-size="'+size+'" font-weight="'+weight+'" textLength="'+w+'" lengthAdjust="spacingAndGlyphs" '+extra+'>'+str+'</text>'
}
function box(x,y,w,h,c,r=0){return '<rect x="'+x+'" y="'+y+'" width="'+w+'" height="'+h+'" rx="'+r+'" fill="'+c+'"/>'}
function barcode(x,y,w,h,col=ink){
 let s='',a=0;for(let n of [2,1,1,1,2,4,1,1,1,3,1,2,3,1,2,1,3,1,1,1,2,1,3,1,1,1,4,2,1,1,1,3,1,2,1,1,2,1,3]){s+=box(a,0,n,25,col);a+=n+(a%4===0?2:1.45)}
 return '<g transform="translate('+x+' '+y+') scale('+w/a+' '+h/25+')">'+s+'</g>'
}
function c90(x,y,c=ink){
 return '<g transform="translate('+x+' '+y+')"><rect width="26" height="17" fill="none" stroke="'+c+'" stroke-width="1.4" rx="2"/><circle cx="8" cy="8" r="3.6" stroke="'+c+'" stroke-width="2" fill="none"/><circle cx="18" cy="8" r="3.6" stroke="'+c+'" stroke-width="2" fill="none"/>'+box(7,11,12,1,c)+t(0,25,26,7,'STEREO',c,code)+'</g>'
}
function year(n,c=ink,x=455){return box(x,8,30,14,c)+t(x+3,19,24,11,'0'+(n<10?'0':'')+n,paper[n-1],code)+t(x,34,30,10,records[n-1].year,c,code)}
function label(i){
 let s=box(0,0,500,42,paper[i]),a=records[i],w=paper[i]
 switch(i){
 case 0:
 s+=box(0,0,65,42,'#ec8eaa')+box(422,0,78,42,'#ec8eaa')+t(11,26,43,16,'2025',navy,ser)+t(94,35,297,38,'VOOID',navy,ser,900)+barcode(433,8,53,19)+t(434,35,50,7,'R O   0 0 1',ink,code)
 break
 case 1:
 s+=t(12,20,93,17,'TOUMING',ink,ser,900)+t(12,34,102,16,'MAGAZINE',ink,ser,900)+box(125,4,311,34,ink)+t(144,31,272,26,'“我們的靈魂樂”',w,hei)+c90(451,9)
 break
 case 2:
 s+=year(3,ink,14)+t(70,32,184,25,'透明雜誌',ink,ser,900)+t(266,32,166,28,'FOREVER',ink,ser,800,'font-style="italic"')+barcode(451,9,34,23)
 break
 case 3:
 s+='<path d="M-2 42L22 0H95L69 42ZM400 42L426 0H433L407 42Z" fill="#c9222c"/>'+t(17,27,56,17,'MOTFD',milk)+t(102,31,294,25,'ワールドイズユアーズ',milk,hei)+year(4,milk)
 break
 case 4:
 for(let j=0;j<8;j++)s+='<circle cx="'+(8+9*j)+'" cy="'+[9,32,17,35,1,14,37,6][j]+'" r="'+(7+j%5)+'" fill="'+['#a5369f','#e40035','#bed423','#0358bf','#dc8119','#dc1839','#318744','#0e8cd3'][j]+'"/>'
 s+=t(85,28,351,20,'ゼロコンマ、色とりどりの世界',ink,hei)+c90(455,8)
 break
 case 5:
 s+=box(0,0,500,42,milk)+box(12,1,10,40,'#b32110')+box(25,1,2,40,'#b32110')+t(39,30,405,26,'MASS OF THE FERMENTING DREGS','#b11d10',prn,500)+barcode(457,8,26,24)
 break
 case 6:
 s+=barcode(12,10,68,16,milk)+t(13,34,65,7,'0 7 . D O W N T',milk,code)+t(157,33,183,33,'downt',milk,'Georgia,serif',700,'font-style="italic"')+t(386,24,48,11,'2021',milk,code)+c90(450,9,milk)
 break
 case 7:
 s+=t(15,28,79,22,'downt','#ebbcaf',ser,700)+box(114,5,286,32,'#e0c3a3',2)+t(131,29,249,23,'8/31(Yda011)',ink,code,700)+year(8,milk)
 break
 case 8:
 s+=t(15,31,85,25,'NUM',red,'Arial',900,'font-style="italic"')+t(108,32,237,30,'HEAVYMETALLIC',ink,prn,500)+box(361,0,145,44,'#789abf')+t(371,26,114,16,'NUMBER GIRL',navy,prn,400)
 break
 case 9:
 s+=box(0,0,500,42,'#eeeadd')+t(16,19,106,13,'NUMBER',navy,'Arial',900)+t(16,34,106,16,'GIRL',navy,'Arial',900)+box(132,3,310,36,navy)+t(141,29,290,21,'SCHOOL GIRL DISTORTIONAL ADDICT',milk,prn,500)+c90(454,9,navy)
 break
 case 10:
 s+=box(6,4,488,34,milk,14)+box(9,6,482,30,w,13)+box(12,8,476,26,ink,12)+t(26,27,105,14,'NUMBER GIRL',milk,prn,400)+t(150,29,270,22,'School Girl Bye Bye',milk,ser,800,'font-style="italic"')+t(436,25,37,12,'1997',milk,code)
 break
 case 11:
 s+=t(13,29,93,21,'moreru','#ff4542',ser,900)+t(123,30,304,23,'呪詛告白初恋そして世界',milk,ser,900)+barcode(445,8,41,25,milk)
 break
 case 12:
 s+='<path d="M-4 0L150 0L134 42L-4 42M447 0H505V45H430" fill="#f3e8d3"/>'+t(11,26,123,15,'モーモールルギャバン',ink,hei)+t(157,31,260,24,'野口、久津川で爆死',milk,hei)+c90(454,10)
 break
 case 13:
 s+=box(0,0,56,43,'#008793')+box(56,0,308,43,'#dea21e')+box(364,0,49,43,'#007a50')+box(413,0,66,43,'#b20225')+box(479,0,21,43,'#f88c72')+c90(15,9,milk)+t(69,30,139,22,'当代电影大师',ink,hei,900)+t(216,18,136,12,'你在注视那遥远的地方',ink,hei)+t(217,32,133,10,'MODERN CINEMA MASTER',ink,prn,400)+barcode(424,9,44,24,milk)
 }
 return s
}
// 透明盒的上盖里放同一张手绘磁带，横向的专辑名称只印在纸脊上。
function depth(i){return i<6?32:i===6?11:i===7?-12:i===8?10:-31}
function cap(i){
 const side=depth(i)
 const layout=(cls,height)=>'<g class="lid '+cls+'" transform="matrix(1 0 '+(-side/height)+' 1 0 0)">'+
 '<rect y="-'+height+'" width="500" height="'+height+'" rx="6" fill="#d8dbd8" stroke="#a09f98" stroke-width="4"/>'+
 '<rect x="6" y="-'+(height-4)+'" width="488" height="'+(height-5)+'" rx="5" fill="#a19f96" stroke="#484746" stroke-width="2"/>'+
 '<g transform="translate(11 -'+(height-4)+') scale(3.23 '+((height-8)/110)+') rotate(-2 74 55)">'+
 '<svg viewBox="0 0 148 110" width="148" height="110" overflow="hidden"><defs><clipPath id="lid'+i+cls+'"><path d="M6 4L10 3L138 8Q144 8 143 13L139 104Q138 109 133 108L5 103Q2 103 2 98Z"/></clipPath></defs><image href="mixtape.png" y="-8" width="149" height="124" clip-path="url(#lid'+i+cls+')"/></svg></g>'+
 box(0,-height,500,height,'url(#caseReflection)',4)+
 '<path d="M5 -'+(height-3)+'H495V-3H5Z" fill="none" stroke="#ffffff95" stroke-width="2"/>'+
 box(2,-height,12,height,'url(#plastic)')+box(486,-height,12,height,'url(#plastic)')+'</g>'
 return ([0,6,9].includes(i)?layout('wideLid',i===6?127:154):'')+([0,7].includes(i)?layout('narrowLid',102):'')
}
function spine(i){
 const [dx,deg]=offsets[i],dz=depth(i),d=Math.abs(dz)
 const side=dz<0?'translate(500 0) scale(-1 1)':''
 const prism=(cls,h)=>'<g class="'+cls+'" transform="'+side+'">'+
  '<path d="M0 1L'+d+' -'+h+'h500L500 1Z" fill="url(#caseTop)" stroke="#767472" stroke-width="1.2"/>'+
  '<g transform="translate(500 0) skewY('+(Math.atan2(-h,d)*180/Math.PI)+')">'+
  box(0,0,d,50,'url(#sideFace)')+box(0,3,d,43,'#12122081')+box(d-3,0,2,50,'#ffffff78')+
  Array.from({length:6},(_,j)=>box(1,j*7+6,d-3,1,'#ffffff34')).join('')+'</g></g>'
 return '<svg viewBox="0 0 500 50" aria-hidden="true" class="shell" preserveAspectRatio="none" overflow="visible"><g transform="translate('+(dx+250)+' 25) rotate('+deg+') translate(-250 -25)">'+
 prism('wideLid',i>=6&&i<9?127:154)+prism('narrowLid',102)+
 cap(i)+'<rect width="500" height="50" rx="4" fill="url(#rim)" stroke="#1a1b1b" stroke-width="1.2"/>'+
 box(3,2,494,46,'#2c2c2c',3)+
 '<svg x="5" y="4" width="490" height="42" viewBox="0 0 500 42" preserveAspectRatio="none" overflow="hidden">'+label(i)+box(0,0,500,42,'url(#age)')+box(0,0,500,43,'url(#shading)')+'</svg>'+
 box(5,3,489,44,'url(#shine)',2)+
 '<path d="M4 1H494Q499 1 499 6V44 M2 6V45M7 48H493" fill="none" stroke="#fff" opacity=".58"/>'+
 box(3,3,7,44,'url(#plastic)')+box(490,3,7,44,'url(#plastic)')+box(1,1,498,48,'url(#caseReflection)',3)+
 '</g></svg>'
}
// 三摞盒带，手机上按原顺序合为两摞。最上层露出磁带原画。
const piles=[[0,6],[6,9],[9,14]]
function makeCases(){
 const stack=by('stack')
 function hint(i){
  if(i==null){by('hint').hidden=true;return}
  by('hint').hidden=false
  by('hint').textContent=records[i].artist+' · '+records[i].title
 }
 for(const [p,[from,to]] of piles.entries()){
  const pile=document.createElement('div')
  pile.className='pile pile'+p
  for(let i=from;i<to;i++){
   const btn=document.createElement('a'),r=records[i]
   btn.className='tape';btn.href=hashFor(i);btn.dataset.album=i
   btn.setAttribute('aria-label',r.artist+' · '+r.title)
   btn.style.zIndex=String(20-i)
   btn.style.setProperty('--row',i%7)
   btn.style.setProperty('--col',Math.floor(i/7))
   btn.innerHTML=spine(i)
   btn.onmouseenter=btn.onfocus=()=>hint(i)
   btn.onmouseleave=btn.onblur=()=>hint(null)
   btn.onclick=e=>{if(!e.ctrlKey&&!e.shiftKey&&!e.metaKey&&!e.altKey){e.preventDefault();hint(null);pick(i,btn)}}
   pile.append(btn)
  }
  stack.append(pile)
 }
 makeAtlas()
}

const threadOrder=[0,1,2,5,4,3,6]
const points=cities.map(([,slug,lon,lat,id,x,y])=>[(lon-99)*19.6+x,(47.3-lat)*22.3+y])
function makeThreads(){
 const svg=by('thread')
 for(let n=1;n<threadOrder.length;n++){
  const first=threadOrder[n-1],last=threadOrder[n]
  const [x,y]=points[first],[u,v]=points[last]
  const mx=(x+u)/2,my=(y+v)/2+Math.min(Math.hypot(u-x,v-y)*.05,16)
  const group=document.createElementNS('http://www.w3.org/2000/svg','g')
  group.dataset.ends=first+' '+last
  group.innerHTML='<path class="cast"/><path class="cord"/><path class="glint"/><path class="hit"/>'
  group.setAttribute('role','button')
  group.setAttribute('tabindex','0')
  group.setAttribute('aria-label','拨动'+cities[first][0]+'与'+cities[last][0]+'之间的红线')
  svg.append(group)
  const paths=[...group.children]
  function set(px,py){
   const d='M'+x+' '+y+'Q'+px+' '+py+' '+u+' '+v
   for(const path of paths)path.setAttribute('d',d)
  }
  set(mx,my)
  let pull=0,raf=0,dx=0,dy=0
  function tug(e){
   const q=new DOMPoint(e.clientX,e.clientY).matrixTransform(svg.getScreenCTM().inverse())
   const k=Math.max(0,Math.min(1,((q.x-x)*(u-x)+(q.y-y)*(v-y))/((u-x)**2+(v-y)**2)))
   dx=Math.max(-175,Math.min(175,(q.x-x-k*(u-x))*1.9))
   dy=Math.max(-175,Math.min(175,(q.y-y-k*(v-y))*1.9))
   set(mx+dx,my+dy)
  }
  function settle(){
   pull=0
   group.classList.remove('held')
   if(reduced.matches){set(mx,my);return}
   if(Math.abs(dx)+Math.abs(dy)<10)dy=45
   const t0=performance.now()
   function bounce(t){
    const time=(t-t0)/1000
    if(time>.78){set(mx,my);return}
    const amp=Math.exp(-6.7*time)*Math.cos(26*time)
    set(mx+dx*amp,my+dy*amp)
    raf=requestAnimationFrame(bounce)
   }
   raf=requestAnimationFrame(bounce)
  }
  group.onkeydown=e=>{
   if(!['Enter',' '].includes(e.key)||pull)return
   e.preventDefault();e.stopPropagation()
   cancelAnimationFrame(raf);dx=0;dy=62;settle()
  }
  group.onpointerdown=e=>{
   if(e.button!==0||pull)return
   e.stopPropagation();e.preventDefault()
   cancelAnimationFrame(raf);pull=e.pointerId;group.setPointerCapture(pull)
   group.classList.add('held');tug(e)
  }
  group.onpointermove=e=>{if(pull===e.pointerId)tug(e)}
  group.onlostpointercapture=e=>{if(e.pointerId===pull)settle()}
  group.onpointerenter=()=>{for(const id of [first,last])by('pins').children[id]?.classList.add('near')}
  group.onpointerleave=()=>{for(const id of [first,last])by('pins').children[id]?.classList.remove('near')}
 }
}
function markPins(){
 document.querySelectorAll('.pin').forEach((pin,i)=>{
  const c=cities[i],on=place?place===c:(!by('page').hidden&&tape>=0&&tapeFor(c[4])===tape)
  pin.classList.toggle('selected',on)
  if(on)pin.setAttribute('aria-current','location')
  else pin.removeAttribute('aria-current')
 })
}
function makeAtlas(){
 const map=by('atlas'),world=by('world')
 makeThreads()
 for(const [i,[name,slug,lon,lat,id,dx,dy]] of cities.entries()){
  const pin=document.createElement('a')
  pin.href='#city-'+slug
  pin.className='pin'
  pin.dataset.city=slug
  pin.setAttribute('aria-label',name+' · 打开磁带手记')
  const [x,y]=points[i]
  pin.style.cssText='left:'+x/10+'%;top:'+y/6.25+'%;--len:'+Math.hypot(dx,dy)/10+'cqw;--dir:'+Math.atan2(-dy,-dx)+'rad'
  pin.innerHTML='<i></i><b aria-hidden="true"></b>'
  const light=state=>document.querySelectorAll('#thread g[data-ends~="'+i+'"]').forEach(g=>g.classList.toggle('hot',state))
  pin.onpointerenter=pin.onfocus=()=>light(true)
  pin.onpointerleave=pin.onblur=()=>light(false)
  by('pins').append(pin)
 }

 let z=1,x=0,y=0,drag
 function draw(){
  if(!map.clientWidth)return
  const w=map.clientWidth*(z-1)/2,h=map.clientHeight*(z-1)/2
  x=Math.max(-w,Math.min(w,x));y=Math.max(-h,Math.min(h,y))
  world.style.transform='translate('+x+'px,'+y+'px) scale('+z+')'
  map.style.setProperty('--factor',1/z)
  map.classList.toggle('enlarged',z>1)
  by('minus').disabled=z===1
  by('plus').disabled=z===3
 }
 function zoom(d){const target=Math.max(1,Math.min(3,z+d));x*=target/z;y*=target/z;z=target;draw()}
 by('plus').onclick=()=>zoom(.5)
 by('minus').onclick=()=>zoom(-.5)
 by('resetMap').onclick=()=>zoom(-3)
 map.onpointerdown=e=>{
  if(z===1||e.target.closest('a,button,#thread g'))return
  drag={x:e.clientX-x,y:e.clientY-y,id:e.pointerId}
  map.setPointerCapture(e.pointerId)
  map.classList.add('panning')
 }
 map.onpointermove=e=>{
  if(!drag||drag.id!==e.pointerId)return
  x=e.clientX-drag.x;y=e.clientY-drag.y;draw()
 }
 map.onlostpointercapture=()=>{drag=null;map.classList.remove('panning')}
 map.onkeydown=e=>{
  if(e.key==='+'||e.key==='=')zoom(.5)
  if(e.key==='-')zoom(-.5)
  if(z===1||!e.key.startsWith('Arrow'))return
  e.preventDefault();e.stopPropagation()
  if(e.key==='ArrowUp')y+=50
  if(e.key==='ArrowDown')y-=50
  if(e.key==='ArrowLeft')x+=50
  if(e.key==='ArrowRight')x-=50
  draw()
 }
 map.onfocusin=e=>{if(e.target.matches('.pin:focus-visible')&&z>1)zoom(-3)}
 new ResizeObserver(draw).observe(map)
 draw()
}


