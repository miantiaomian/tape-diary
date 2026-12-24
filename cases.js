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
const arrangement=[[13,15,14],[9.5,25,-17],[12.5,34,8],[13,48,-19],[22,58,7],[36,57,-13],[50,58,9],[66,57,-8],[81,56,18],[89,44,-14],[89,32,16],[87,17,-19],[65,7.8,9],[41,7.7,-11]]
const narrow=[[14,12,-9],[38,10,6],[62,12,14],[86,10,-10],[25,28,12],[51,28,-8],[77,29,4],[17,118,-8],[43,118,10],[71,118,-9],[14,136,14],[38,137,-8],[63,135,10],[86,136,-11]]
function makeCases(){
 const stack=by('stack')
 function hint(i){
  if(i==null){by('hint').hidden=true;return}
  by('hint').hidden=false
  by('hint').textContent=pad(i+1)+'  /  '+records[i].artist+' · '+records[i].title
 }
 records.slice(0,tapeCount).forEach((r,i)=>{
  const btn=document.createElement('a')
  btn.className='tape';btn.href=hashFor(i);btn.dataset.album=i
  btn.setAttribute('aria-label',r.artist+' · '+r.title)
  const [x,y,a]=arrangement[i],[mx,my,ma]=narrow[i]
  btn.style.cssText='--x:'+x+'%;--y:'+y+'cqw;--a:'+a+'deg;--mx:'+mx+'%;--my:'+my+'cqw;--ma:'+ma+'deg'
  btn.innerHTML='<span class="print"><span><img alt=""></span></span>'+drawing(i,'t'+i)
  cover(btn.querySelector('img'),r)
  btn.onmouseenter=btn.onfocus=()=>hint(i)
  btn.onmouseleave=btn.onblur=()=>hint(null)
  btn.onclick=e=>{if(!e.ctrlKey&&!e.shiftKey&&!e.metaKey&&!e.altKey){e.preventDefault();hint(null);pick(i,btn)}}
  stack.append(btn)
 })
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

