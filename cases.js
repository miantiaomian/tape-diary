'use strict'
// 每组数字是原画上的外轮廓和空白标签。浏览器只展示对应的一盒，源图保持原样。
const cuts=[
 ['11,13 148,10 151,107 13,110',20,24,119,-1],
 ['164,13 302,12 304,109 165,111',174,25,119,0],
 ['312,19 448,7 456,102 320,114',323,28,118,-4.4],
 ['18,119 154,111 162,209 23,217',26,126,124,-2.4],
 ['162,120 299,110 304,208 168,216',172,131.0,119,-3.5],
 ['315,116 451,120 449,215 312,211',323,122,117,1.4],
 ['21,220 159,219 162,315 23,317',28,230,123,-.7],
 ['172,220 308,225 305,321 169,315',182,232,116,2.6],
 ['314,224 451,223 452,319 315,320',325,231,113,-.4],
 ['22,331 160,327 161,425 23,428',31,341,119,-1.4],
 ['176,331 313,329 315,426 178,429',185,343,119,-.5],
 ['324,337 460,325 468,420 332,430',335,346,118,-4.5],
 ['29,436 166,429 173,527 35,535',37,444,124,-2.4],
 ['173,438 310,429 316,525 180,534',183,448.0,119,-3.5],
 ['326,433 463,437 461,532 324,528',335,439,117,1.4],
 ['33,538 171,536 173,633 35,635',40,548,123,-.7],
 ['184,538 320,542 317,638 181,633',194,550,116,2.6],
 ['326,541 462,541 464,636 327,637',337,548,113,-.4]
]
const tapeCount=records.length
const cities=[
 ['贵阳','guiyang',106.63,26.65,13,-70,-26,0],
 ['重庆','chongqing',106.55,29.56,13,-76,-19,0],
 ['武汉','wuhan',114.30,30.59,14,-34,63,3],
 ['上海','shanghai',121.47,31.23,15,68,19,2],
 ['南京','nanjing',118.80,32.06,16,48,-62,4],
 ['合肥','hefei',117.23,31.82,17,-62,-63,5],
 ['东京','tokyo',139.69,35.68,18,67,-27,1]
]
for(const [name,slug,lon,lat,id] of cities.slice(2)){
 records[id]={artist:name,title:'旅行手记',city:slug,coords:lat.toFixed(2)+'° N  /  '+lon.toFixed(2)+'° E'}
}
const stamps=['VOOID','我們的靈魂樂','透明雜誌 FOREVER','ワールドイズユアーズ','ゼロコンマ、色とりどりの世界','MASS OF THE FERMENTING DREGS','downt','8/31 (Yda011)','NUM HEAVYMETALLIC','School Girl Distortional Addict','School Girl Bye Bye','呪詛告白初恋そして世界','野口、久津川で爆死','当代电影大师']
function drawing(i,uid,caption=stamps[i]){
 const [points,x,y,w,angle]=cuts[i%cuts.length]
 const pairs=points.split(' ').map(p=>p.split(',').map(Number))
 const a=pairs.map(p=>p[0]),b=pairs.map(p=>p[1])
 const frame=[Math.min(...a)-1,Math.min(...b)-1,Math.max(...a)-Math.min(...a)+2,Math.max(...b)-Math.min(...b)+2]
 const width=Math.min(w-3,[...caption].reduce((s,c)=>s+(c.charCodeAt(0)>127?11.7:7.4),0))
 return '<svg class="drawing" aria-hidden="true" viewBox="'+frame.join(' ')+'"><defs><clipPath id="'+uid+'"><polygon points="'+points+'"/></clipPath></defs><image width="470" height="640" clip-path="url(#'+uid+')" href="cassettes.png"/><text transform="translate('+x+' '+y+') rotate('+angle+')" textLength="'+width+'" lengthAdjust="spacingAndGlyphs" x="'+w/2+'" y="9.6" text-anchor="middle" font-family="Georgia,SimSun,serif" font-size="' + ([4,13].includes(i)?8.1:10.1) + '" font-weight="bold" fill="#171912">'+caption+'</text></svg>'
}
const seal='<svg class="seal" viewBox="0 0 160 115" aria-hidden="true"><defs><path id="arc" d="M19 57a44 44 0 1 1 88 0"/><path id="arc2" d="M13 57a50 50 0 0 0 100 0"/></defs><g fill="none" stroke="currentColor"><circle cx="63" cy="57" r="53" stroke-width="2.3"/><circle cx="63" cy="57" r="37"/><circle cx="63" cy="57" r="34" stroke-dasharray="1 3" stroke-width="2"/><path d="M97 46q14 -9 29 0t29 0M97 55q14 -9 29 0t29 0M97 64q14 -9 29 0t29 0M97 73q14 -9 29 0t29 0" stroke-width="2"/></g><g fill="currentColor" text-anchor="middle" font-weight="bold" font-family="Georgia, serif"><text font-size="13" letter-spacing="2"><textPath href="#arc" startOffset="50%">TAPE DIARY</textPath></text><text font-size="12" letter-spacing="1.5"><textPath href="#arc2" startOffset="50%">MIANTIAOMIAN</textPath></text><text x="63" y="65" font-size="18">面条面</text><text x="63" y="45" font-size="14">★</text><path d="M44 73h38v2H44z"/></g></svg>'
function makeCases(){
 const stack=by('stack')
 function hint(i){
  by('hint').textContent=i==null?'选一盒磁带听听':records[i].artist+' · '+records[i].title
  by('tapeNo').textContent=i==null?'01 – 14':pad(i+1)+' / 14'
 }
 records.slice(0,tapeCount).forEach((album,i)=>{
  const btn=document.createElement('a')
  btn.className='tape';btn.href=hashFor(i);btn.dataset.album=i
  btn.setAttribute('aria-label',album.artist+' · '+album.title)
  btn.innerHTML=drawing(i,'t'+i)
  btn.onmouseenter=btn.onfocus=()=>hint(i)
  btn.onmouseleave=btn.onblur=()=>hint(null)
  btn.onclick=e=>{if(!e.ctrlKey&&!e.shiftKey&&!e.metaKey&&!e.altKey){e.preventDefault();pick(i,btn)}}
  stack.append(btn)
 })
 stack.insertAdjacentHTML('beforeend',seal)
 makeAtlas()
}
function makeAtlas(){
 const map=by('atlas'), world=by('world')
 for(const [name,slug,lon,lat,id,x,y] of cities){
  const pin=document.createElement('a')
  pin.href='#city-'+slug
  pin.className='pin'
  pin.dataset.city=slug
  pin.setAttribute('aria-label',name+' · 打开磁带手记')
  pin.style.cssText='left:'+((lon-98)*2)+'%;top:'+((50-lat)*24/8.8)+'%;--dx:'+x/10+'cqw;--dy:'+y/10+'cqw;--angle:'+Math.atan2(y,x)+'rad;--length:'+Math.hypot(x,y)/10+'cqw'
  pin.innerHTML='<i></i><b>'+name+'</b>'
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
  if(z===1||e.target.closest('a,button'))return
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

