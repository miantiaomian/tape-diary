// 每盒磁带的纸脊都单独排版；铰链、外壳和条码共用一套画法。
const paper=['#689cda','#a8d7d8','#efece3','#121214','#f2ede2','#e84c32','#313525','#731431','#f4eada','#e1d7ae','#59a9d3','#191716','#e42939','#dc9027']
const offsets=[[-7,-65,-.8,492],[18,-21,.55,515],[-5,35,-.37,508],[-21,47,.85,502],[16,70,1.1,478],[2,-33,.04,518],[-22,54,-.64,491],[-7,-55,.28,497],[18,-47,-.65,501],[0,44,.26,505],[-21,-24,-.57,520],[14,55,.75,493],[-13,-42,.46,511],[7,51,-.45,505]]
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
function spine(i){
 const [dx,dz,deg,size]=offsets[i], d=Math.abs(dz), side=dz<0?'translate(500 0) scale(-1 1)':''
 const lines=Array.from({length:Math.floor(d/3.5)},(_,j)=>box(2+j*3.5,4,1,41,j%4===0?'#efefee91':'#dae0e040')).join('')
 
 return '<svg viewBox="-90 -24 680 96" aria-hidden="true" class="shell" preserveAspectRatio="none" overflow="visible"><g transform="translate('+(dx+250)+' 25) rotate('+deg+') scale('+size/500+' 1) translate(-250 -25)">'+
 '<g transform="'+side+'"><path d="M1 0L'+d+' -13H'+(d+496)+'L499 0Z" fill="url(#caseTop)" stroke="#b3b2a9" stroke-width="1.2"/>'+
 '<path d="M498 0L'+(d+500)+' -13V34L498 50Z" stroke="#b3b3af" fill="url(#sideFace)" stroke-width="1.6"/>'+
 '<g transform="translate(500 0) skewY('+(Math.atan2(-14,d)*180/Math.PI)+')">'+box(2,2,d-3,45,'#0a0a1177',2)+box(4,5,d-9,39,'#e2ddd63d',2)+lines+box(d-6,1,2,45,'#eeeee981',1)+box(3,40,d-6,2,'#eee9')+box(1,4,d-3,1,'#fffc')+'</g></g>'+
 '<rect width="500" height="50" rx="4" fill="url(#rim)" stroke="#1a1b1b" stroke-width="1.2"/>'+
 box(3,2,494,46,'#2c2c2c',3)+
 '<svg x="5" y="4" width="490" height="42" viewBox="0 0 500 42" preserveAspectRatio="none" overflow="hidden">'+label(i)+box(0,0,500,42,'url(#age)')+box(0,0,500,43,'url(#shading)')+'</svg>'+
 box(5,3,489,44,'url(#shine)',2)+
 '<path d="M4 1H494Q499 1 499 6V44 M2 6V45M7 48H493" fill="none" stroke="#fff" opacity=".58"/>'+
 box(3,3,7,44,'url(#plastic)')+box(490,3,7,44,'url(#plastic)')+box(1,1,498,48,'url(#caseReflection)',3)+
 '</g></svg>'
}
function makeCases(){
 const stack=by('stack')
 records.forEach((album,i)=>{
  const btn=document.createElement('a')
  btn.className='tape';btn.href=hashFor(i);btn.dataset.album=i
  const title=album.artist+' · '+album.title
  btn.setAttribute('aria-label','选择并播放 '+title)
  btn.style.zIndex=String(20-i)
  const [dx,dz,,w]=offsets[i]
  btn.style.setProperty('--arrow',((dx+(500-w)/2+Math.min(0,dz)-29)/5)+'%')
  btn.innerHTML=spine(i)+'<i class="picked" aria-hidden="true"></i>'
  btn.onclick=e=>{if(!e.ctrlKey&&!e.shiftKey&&!e.metaKey&&!e.altKey){e.preventDefault();pick(i,btn)}}
  stack.append(btn)
 })
}

