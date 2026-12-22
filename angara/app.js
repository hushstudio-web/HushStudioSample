import {book,manage,tableList,availability,formatTime,initialSlot} from './booking.js'
const $=selector=>document.querySelector(selector), $$=selector=>[...document.querySelectorAll(selector)]
const svg=id=>'<svg aria-hidden="true"><use href="#'+id+'"/></svg>'
const reduced=matchMedia('(prefers-reduced-motion:reduce)').matches
const small=matchMedia('(max-width:760px)')
const dishes=[
 ['Butter Chicken','murgh',540,false,2,'Tandoori chicken in a velvety tomato gravy, finished with butter and cream.',[0,1,2,3,4,7],0],
 ['Paneer Tikka','tikka',420,true,2,'Charred paneer, sweet peppers and onions, served with fresh mint chutney.',[8,9,10,11,15,30],-9],
 ['Dum Biryani','dum',590,false,2,'Saffron rice and spiced chicken, sealed and slow-cooked with fresh mint.',[12,0,13,10,11,14],14],
 ['Masala Dosa','dosa',320,true,1,'A crisp rice crêpe folded around spiced potatoes, with coconut chutney and sambar.',[12,16,20,21,22,23],29],
 ['Dal Makhani','dal',390,true,1,'Black lentils simmered overnight with tomatoes, butter and warming spices.',[16,17,1,2,18,19],-12],
 ['Gulab Jamun','jamun',260,true,0,'Soft milk dumplings steeped in cardamom syrup, scattered with pistachios and rose petals.',[24,31,27,14,25,26],5]]
const ingredients=['Chicken tikka','Tomato','Butter','Cream','Red chilli','Coriander','Star anise','Ginger','Paneer','Bell pepper','Red onion','Mint','Basmati rice','Saffron','Cardamom','Yoghurt','Black gram','Kidney beans','Garlic','Garam masala','Potato','Coconut','Curry leaves','Mustard seeds','Khoya','Pistachios','Rose petals','Sugar syrup','Almonds','Sugar','Lime','Flour']
const sprite=n=>'<b class="ing '+(n>=16?'extra':'')+'" style="--x:'+(n%4*100/3)+'%;--y:'+(Math.floor(n%16/4)*100/3)+'%"></b>'
let index=0, expanded=false
const menu=$('#menu'), inspect=$('#inspect')
const plates=dishes.map(([name,img],i)=>{
 let plate=document.createElement('button')
 plate.className='plate'
 plate.innerHTML='<img alt="'+name+'" draggable="false" fetchpriority="'+(i?'low':'high')+'" src="img/'+img+'.webp">'
 plate.onclick=()=>i===index?expand():select(i)
 $('#plates').append(plate)
 return plate
})
const positions=[[22,40],[18,56],[24,72],[78,40],[82,56],[76,72]]
function details(){
 const dish=dishes[index]
 $('#detail').innerHTML=dish[6].map((n,k)=>{
 const [x,y]=positions[k]
 return '<div class="item" style="--sx:'+x+'%;--sy:'+y+'%;--vx:'+(50-x)+'vw;--vy:'+(52-y)+'vh;--delay:'+k*46+'ms">'+sprite(n)+(index===2&&n===0?'Chicken':index===3&&n===12?'Rice':ingredients[n])+'</div>'}).join('')+'<div class="ingNote">Key ingredients · '+(dish[3]?'Vegetarian':'Non-vegetarian')+' · '+['Sweet','Mild','Medium'][dish[4]]+'</div>'
}
function spiceArt(){
 const sets=[[5,4,6,5,4,14,5,6],[11,4,30,11,4,5,10,14],[11,4,6,11,13,14,11,6],[22,4,30,22,4,6,22,14],[5,4,6,5,4,14,5,6],[26,14,25,26,14,26,26,6]]
 const loc=small.matches?[[7,28,10],[85,26,13],[19,51,8],[88,50,10],[8,54,0],[84,58,0],[22,15,6],[94,34,6]]:[[6.7,22,6.8],[93,25,8.8],[22,44,4.6],[76.5,50,6.4],[25.4,65.5,8.3],[66.5,72.5,5],[37,74.5,4.5],[96,72,5.2]]
 $('#spices').innerHTML=loc.map(([x,y,w],k)=>'<i style="left:'+x+'%;top:'+y+'%;width:'+w+'%;--time:'+(3.1+k*.35)+'s;animation-delay:-'+k*1.2+'s;--roll:'+[-38,68,-22,65,4,-20,-80,-14][k]+'deg;--blur:'+[1,0,0,0,0,.6,0,2][k]+'px">'+sprite(sets[index][k])+'</i>').join('')
}
function select(which,init=false){
 if(!init&&window.scrollY>8&&window.scrollY<menu.clientHeight*.65)menu.scrollIntoView({block:'start'})
 index=(which+6)%6
 const [name,img,price,veg,heat,desc,ings,tone]=dishes[index]
 menu.style.setProperty('--tone',tone+'deg')
 plates.forEach((plate,i)=>{
 const p=(i-index+6)%6
 plate.className='plate '+(['on','after','','','','before'][p])
 plate.disabled=![0,1,5].includes(p)||(expanded&&p!==0)
 plate.setAttribute('aria-label',!p?(expanded?'Hide ingredients for ':'View ingredients for ')+name:'Show '+dishes[i][0])
 })
 $('#name').textContent=name
 $('#current').textContent='0'+(index+1)
 $('.count span').style.width=((index+1)*100/6)+'%'
 $('#aboutDish').innerHTML='<div class="meta"><span class="price">₹'+price+'</span><span class="foodtype"><i class="india '+(veg?'':'meat')+'"></i>'+(veg?'Vegetarian':'Non-veg')+'</span>'+(heat?'<span class="heat" role="img" aria-label="'+(heat===1?'Mild':'Medium')+' spice">'+[1,2,3].map(x=>'<span class="'+(x>heat?'muted':'')+'">'+svg('pepper')+'</span>').join('')+'</span>':'')+'</div><p>'+desc+'</p>'
 spiceArt()
 if(expanded)details()
 if(!init&&!reduced)for(const el of [$('#name'),$('#aboutDish')])el.animate([{opacity:.05,translate:'0 14px'},{opacity:1,translate:'0'}],{duration:490,easing:'ease-out'})
}
function expand(state=!expanded){
 if(state&&window.scrollY>8)menu.scrollIntoView({block:"start"})
 expanded=state;menu.classList.toggle('open',expanded)
 $('#detail').hidden=!state
 inspect.innerHTML=state?svg('close')+'Back to Dish':svg('leaf')+'View Ingredients'
 inspect.setAttribute('aria-expanded',String(state))
 select(index,true)
}
select(0,true)
small.addEventListener('change',spiceArt)
inspect.onclick=()=>expand()
$('#prev').onclick=()=>select(index-1)
$('#next').onclick=()=>select(index+1)
let swipe
menu.addEventListener('touchstart',e=>{if(e.touches.length===1)swipe=e.touches[0]},{passive:true})
menu.addEventListener('touchend',e=>{if(!swipe)return;let end=e.changedTouches[0],dx=end.clientX-swipe.clientX,dy=end.clientY-swipe.clientY;if(Math.abs(dx)>48&&Math.abs(dx)>Math.abs(dy)*1.5)select(index-Math.sign(dx));swipe=null},{passive:true})
$('#dust').innerHTML=Array.from({length:60},()=>'<b style="top:'+Math.random()*110+'%;left:'+Math.random()*100+'%;--size:'+(Math.random()*2.5+.5)+'px;--delay:-'+Math.random()*10+'s;--t:'+(Math.random()*5+3)+'s"></b>').join('')
const toggle=$('.navtoggle')
function nav(open){toggle.setAttribute('aria-expanded',String(open))}
toggle.onclick=()=>nav(toggle.getAttribute('aria-expanded')!=='true')
document.addEventListener('click',e=>{if(!toggle.contains(e.target))nav(false)})
$$('a[href^="#"]').forEach(a=>a.addEventListener('click',()=>{const el=$(a.getAttribute('href'));if(el.tagName==='DETAILS')el.open=true;if(el===menu&&expanded)expand(false)}))
document.addEventListener('keydown',e=>{
 if($('dialog[open]'))return
 if(e.key==='Escape'){nav(false);if(expanded)expand(false)}
 if(scrollY>menu.clientHeight*.65)return
 if(e.key==='ArrowRight'||e.key==='ArrowLeft'){e.preventDefault();select(index+(e.key==='ArrowRight'?1:-1))}
})

const restaurant=$('#restaurant'), vista=$('#vista'), sections=$$('main>section'), navlinks=$$('#nav a')
let frame,facadeModel
function scrollUpdate(){
 frame=0
 const selected=sections.filter(el=>el.getBoundingClientRect().top<innerHeight*.45).at(-1)||menu
 $('#head').classList.toggle('solid',scrollY>60)
 navlinks.forEach(a=>{if(a.hash==='#'+selected.id)a.setAttribute('aria-current','location');else a.removeAttribute('aria-current')})
 const y=restaurant.getBoundingClientRect().top/innerHeight
 if(!reduced&&Math.abs(y)<1.2){vista.style.setProperty('--scale',1+.12*Math.abs(y));facadeModel?.move(0,y)}
}
scrollUpdate()
window.addEventListener('scroll',()=>{if(!frame)frame=requestAnimationFrame(scrollUpdate)},{passive:true})
if(!reduced){
 new IntersectionObserver(([e],observer)=>{
  if(!e.isIntersecting)return
  observer.disconnect()
  import('./model.js').then(m=>m.exterior(vista)).then(view=>{facadeModel=view;scrollUpdate()}).catch(()=>{})
 },{rootMargin:'50%'}).observe(restaurant)
 vista.onpointermove=e=>{if(e.pointerType==='mouse'){const r=vista.getBoundingClientRect();facadeModel?.move(2*(e.clientX-r.left)/r.width-1,2*(e.clientY-r.top)/r.height-1)}}
 menu.onpointermove=e=>{if(e.pointerType==='mouse'&&!expanded)$('#spices').style.translate=(.5-e.clientX/innerWidth)*34+'px '+(.5-e.clientY/innerHeight)*24+'px'}
}
const tour=$('#tour'),sheet=$('#sheet'),pic=$('#roomPic'),plan=$('#plan'),hooks=$('#hooks')
const floors=[
 {label:'Ground floor',name:'Dining Hall',key:'G',img:'ground',ids:[0,1,2,3],rooms:[
  ['Dining hall','room',50,59,[[0,22.5,71.9,11,6],[1,77.7,71.9,11,6],[2,37.5,59.6,7,5],[3,62.5,59.6,7,5]]],
  ['Bar counter','counter',51,29],['Kitchen','kitchen',21,21],['Washroom','bath',79,23],
  ['Rotate in 3D','model']
 ]},
 {label:'First floor',name:'The Veranda',key:'01',img:'middle',ids:[4,5,6],rooms:[
  ['Private dining','loft',23,51,[[4,52,70,25,8]]],['Lounge','lounge',52,45],['Veranda','veranda',82,49,[[5,24,75,12,5],[6,87,65,9,4]]]
 ]},
 {label:'Rooftop',name:'Roof Garden',key:'02',img:'upper',ids:[7,8,9],rooms:[
  ['Roof terrace','roof',23,44,[[7,23,77,11,5],[8,46,63,7,4],[9,88,65,10,5]]],['Sky bar','skybar',32,20]
 ]}
]
let level=0,slot=initialSlot(),roomIndex=0,model,dx=0,dy=0,drag,zoom=1,playing=false,timer
const room=()=>floors[level].rooms[roomIndex]
const imageFile=id=>'img/'+id+'.webp'
const stats=f=>f.ids.length+' tables · '+f.ids.reduce((sum,i)=>sum+tableList[i].seats,0)+' seats'
const when=()=>slot.label+' · '+formatTime(slot.time)+' IST'
const allRooms=floors.flatMap((f,n)=>f.rooms.flatMap(([title,id],i)=>id==='model'?[]:[[n,i]]))
function floorInfo(){
 const f=floors[level],list=availability(slot.date,slot.time),free=f.ids.filter(i=>list[i].free).length
 $('#floorDetails').innerHTML='<h3>'+f.name+'</h3><p>'+stats(f)+'</p><p class="avail"><i></i>'+free+' available · '+when()+'</p>'
}
function setLevel(n){
 level=(n+floors.length)%floors.length
 const f=floors[level]
 $('#number').textContent=$('#beamNumber').textContent=f.key
 $('#facade').dataset.floor=level
 $$('[data-level]').forEach(b=>b.setAttribute('aria-pressed',String(+b.dataset.level===level)))
 $('#chooseLevel').textContent=f.label
 floorInfo()
}
function pause(){
 playing=false;clearTimeout(timer)
 $('#autoplay').innerHTML=svg('play');$('#autoplay').setAttribute('aria-label','Play guided tour')
 $('#progress').getAnimations().forEach(a=>a.cancel())
}
function guide(){
 pause();playing=true
 $('#autoplay').innerHTML=svg('pause');$('#autoplay').setAttribute('aria-label','Pause guided tour')
 if(!reduced)$('#progress').animate([{scale:'0 1'},{scale:'1 1'}],{duration:6800})
 timer=setTimeout(()=>moveRoom(1,true),6800)
}
function popImage(el){
 if(!reduced)el.animate([{opacity:0,scale:.94},{opacity:1,scale:1}],{duration:590,easing:'cubic-bezier(.16,.72,.34,1)'})
}
function openTour(){
 if(!tour.open)tour.showModal()
 tour.classList.remove('clear')
 $('#clean').setAttribute('aria-label','Hide controls')
}
function overview(n=level){
 pause();setLevel(n)
 const f=floors[level]
 tour.dataset.view='overview'
 $('#backView').setAttribute('aria-label','Building')
 $('#backView').innerHTML=svg('right')+'<span>Building</span>'
 $('#overview').hidden=false;$('#space').hidden=true;plan.hidden=true
 $('#floorImage').src=imageFile(f.img)
 $('#floorImage').alt=f.label+' · furnished cutaway'
 $('#planLevel').textContent=f.label
 $('#planTitle').textContent=f.name
 $('#planMeta').textContent=stats(f)
 $('#points').innerHTML=f.rooms.map(([name,id,x,y],i)=>x?'<button data-room="'+i+'" style="left:'+x+'%;top:'+y+'%"><b>+</b><span>'+name+'</span></button>':'').join('')
 $('#roomList').innerHTML=f.rooms.map(([name,id],i)=>'<button data-room="'+i+'">'+(id==='model'?'<b>'+svg('cube')+'</b>':'<img src="'+imageFile(id)+'" alt="">')+name+svg('right')+'</button>').join('')
 $$('[data-room]').forEach(b=>{
   b.onclick=()=>showRoom(+b.dataset.room)
   b.onpointerenter=()=>$('#overview').dataset.hover=b.dataset.room
   b.onpointerleave=()=>delete $('#overview').dataset.hover
 })
 delete $('#overview').dataset.hover
 openTour()
 tour.scrollTop=0
 popImage($('#cutaway'))
}
function chooseFloor(){
 pause()
 $('#sheetBody').innerHTML='<div class="eyebrow">Explore Angāra</div><h2 id="sheetTitle">All floors</h2><div class="floorMenu">'+floors.map((f,i)=>'<button data-go="'+i+'"><img src="'+imageFile(f.img)+'" alt=""><span><small>'+f.label+'</small>'+f.name+'</span>'+svg('right')+'</button>').reverse().join('')+'</div>'
 sheet.showModal()
 $$('[data-go]').forEach(b=>b.onclick=()=>{sheet.close();overview(+b.dataset.go)})
}
$('#allLevels').onclick=$('#chooseLevel').onclick=chooseFloor
$$('[data-level]').forEach(b=>{
 b.onpointerenter=e=>{if(e.pointerType==='mouse')setLevel(+b.dataset.level)}
 b.onfocus=()=>{if(b.matches(':focus-visible'))setLevel(+b.dataset.level)}
 b.onclick=()=>overview(+b.dataset.level)
})
$$('[data-shift]').forEach(b=>b.onclick=()=>{const n=level+Number(b.dataset.shift);tour.open?overview(n):setLevel(n)})
$('#enter').onclick=()=>overview()
$('#backView').onclick=()=>tour.dataset.view==='overview'?tour.close():overview()
$('#startGuide').onclick=()=>showRoom(0,true)
$$('[data-guide]').forEach(b=>b.onclick=()=>{setLevel(0);showRoom(0,true)})
setLevel(0)


function refreshTags(){
 floorInfo()
 const list=availability(slot.date,slot.time)
 $$('.hotspot[data-id]').forEach(b=>{
 const i=Number(b.dataset.id),status=list[i]
 b.classList.toggle('busy',!status.free)
 b.innerHTML='Table '+(i+1)+'<small>'+(status.free?'Available':status.next?'Free '+formatTime(status.next):'Fully booked')+'</small>'
 b.title=tableList[i].name+' · '+tableList[i].seats+' seats'
 })
 if(tour.open&&tour.dataset.view!=='overview'){
  const r=room()
  $('#tips').textContent=r[4]||r[1]==='model'?(r[1]==='model'?'Drag to rotate':tour.clientWidth/tour.clientHeight<1.29?'Drag to see tables':'Tap a table')+' · '+when():'Drag to look around'
 }
}
function tag(i){
 const b=document.createElement('button');b.className='hotspot';b.dataset.id=i
 b.onclick=()=>{pause();book(i,slot)}
 return b
}
function placePhoto(){
 if(!tour.open||tour.dataset.view!=='room')return
 const img=pic.querySelector('img'),w=tour.clientWidth,h=tour.clientHeight
 const ratio=img.naturalWidth/img.naturalHeight||1672/941
 const ww=Math.max(w,h*ratio)*zoom,hh=ww/ratio
 dx=Math.max(-(ww-w)/2,Math.min((ww-w)/2,dx))
 dy=Math.max(-(hh-h)/2,Math.min((hh-h)/2,dy))
 Object.assign(pic.style,{width:ww+'px',height:hh+'px',transform:'translate('+((w-ww)/2+dx)+'px,'+((h-hh)/2+dy)+'px)'})
}
function resetPhoto(){
 const left=room()[4]?.[0]?.[1]??50
 const width=tour.clientWidth,height=tour.clientHeight
 const narrow=width/height<1.29
 const wideTables=['roof','veranda'].includes(room()[1])
 zoom=wideTables&&!narrow?1:1.05
 dx=narrow?(50-left)*height*.01777*zoom:wideTables?-Math.max(0,(height*1.777-width)/2):0
 dy=0
 placePhoto()
}
function showRoom(i,auto=false){
 pause();openTour()
 roomIndex=i
 const [title,id,x,y,tables]=room(),isModel=id==='model',f=floors[level]
 tour.dataset.view=isModel?'model':'room'
 $('#backView').setAttribute('aria-label','Floor plan')
 $('#backView').innerHTML=svg('right')+'<span>Floor plan</span>'
 $('#roomTitle').textContent=isModel?'Dining hall in 3D':title
 $('#roomMeta').textContent=f.label
 $('#spaces').innerHTML=f.rooms.map(([name,key],j)=>'<button aria-pressed="'+(i===j)+'" title="'+name+'">'+(key==='model'?svg('cube'):'<img src="'+imageFile(key)+'" alt="">')+'<span>'+name+'</span></button>').join('')
 $$('#spaces button').forEach((b,j)=>{b.onclick=()=>showRoom(j);if(i===j)requestAnimationFrame(()=>$('#spaces').scrollLeft=b.offsetLeft-(b.parentNode.clientWidth-b.clientWidth)/2)})
 $('#overview').hidden=true;$('#space').hidden=false
 plan.hidden=!isModel;pic.hidden=isModel
 hooks.replaceChildren()
 if(isModel){
  if(!model){
   plan.innerHTML='<div class="wait">Preparing the dining room…</div>'
   import('./model.js').then(m=>{
    if(plan.hidden||model)return
    plan.replaceChildren()
    model=m.floorPlan(plan,tag)
    refreshTags();model.resize()
   }).catch(()=>{plan.innerHTML='<div class="wait">3D rendering is unavailable on this device. Use the dining hall photo to select a table.</div>'})
  }else model.resize()
 }else{
  const img=pic.querySelector('img')
  img.onload=placePhoto
  img.src=imageFile(id);img.alt='Angāra · '+title
  tables?.forEach(([k,x,y])=>{
   const b=tag(k)
   b.style.left=x+'%';b.style.top='calc('+y+'% - 43px)'
   hooks.append(b)
  })
  resetPhoto()
  if(!reduced)$('#space').animate([{opacity:.28,scale:1.09},{opacity:1,scale:1}],{duration:680,easing:'ease-out'})
 }
 refreshTags()
 if(auto)guide()
}
function moveRoom(delta,auto=false){
 let current=allRooms.findIndex(([f,i])=>f===level&&i===roomIndex)
 if(current===-1)current=delta===1?3:4
 if(auto&&current===allRooms.length-1){pause();return}
 const [f,n]=allRooms[(current+delta+allRooms.length)%allRooms.length]
 setLevel(f);showRoom(n,auto)
}
pic.onpointerdown=e=>{
 if(e.target.closest('button'))return
 pause();drag=[e.clientX-dx,e.clientY-dy,e.clientX,e.clientY];pic.setPointerCapture(e.pointerId)
}
pic.onpointermove=e=>{if(!drag)return;dx=e.clientX-drag[0];dy=e.clientY-drag[1];placePhoto()}
pic.onpointercancel=()=>drag=null
pic.onpointerup=e=>{
 if(drag&&Math.hypot(e.clientX-drag[2],e.clientY-drag[3])<6){
  const r=pic.getBoundingClientRect(),x=(e.clientX-r.left)*100/r.width,y=(e.clientY-r.top)*100/r.height
  const match=room()[4]?.find(([i,a,b,w,h])=>Math.abs(x-a)<w&&Math.abs(y-b)<h)
  if(match&&!tour.classList.contains('clear'))book(match[0],slot)
  else if(room()[1]==='room'&&Math.abs(x-50)<10&&y>39&&y<56)showRoom(1)
 }
 drag=null
}
$('#autoplay').onclick=()=>{
 if(playing)pause()
 else if(tour.dataset.view==='model')showRoom(0,true)
 else if(level===2&&roomIndex===1){setLevel(0);showRoom(0,true)}
 else guide()
}
$('#lastRoom').onclick=()=>moveRoom(-1);$('#nextRoom').onclick=()=>moveRoom(1)
$('#clean').onclick=()=>{pause();$('#clean').setAttribute('aria-label',tour.classList.toggle('clear')?'Show controls':'Hide controls')}
$$('[data-zoom]').forEach(b=>b.onclick=()=>{
 pause()
 const i=+b.dataset.zoom
 if(!plan.hidden)return model?.zoom(i)
 if(i===2)return resetPhoto()
 zoom=Math.min(2.7,Math.max(1,zoom*(i===0?1.2:1/1.2)));placePhoto()
})
$('#full').hidden=!document.fullscreenEnabled
let ownFull=false
$('#full').onclick=async()=>{
 try{if(document.fullscreenElement){await document.exitFullscreen();ownFull=false}
 else{await document.documentElement.requestFullscreen();ownFull=true}}catch{$('#full').hidden=true}
}
tour.addEventListener('close',()=>{
 pause();plan.hidden=true
 if(ownFull&&document.fullscreenElement)document.exitFullscreen().catch(()=>{})
 ownFull=false
})
tour.onkeydown=e=>{
 if(e.key==='ArrowRight'||e.key==='ArrowLeft'){
  const d=e.key==='ArrowRight'?1:-1
  tour.dataset.view==='overview'?overview(level+d):moveRoom(d)
 }
}
window.addEventListener('resize',()=>{placePhoto();if(tour.open&&!plan.hidden)model?.resize()})
$$('[data-book]').forEach(b=>b.onclick=()=>{pause();book(null,slot,level)})
$$('[data-close]').forEach(b=>b.onclick=()=>b.closest('dialog').close())
$('#booking').addEventListener('close',refreshTags)
$('#manage').onclick=$('[data-history]').onclick=manage
window.addEventListener('slotchange',e=>{slot=e.detail;refreshTags()})
window.addEventListener('storage',refreshTags)

const cards=[
 ['Angāra','Fontainhas, Panjim, Goa','building','Our courtyard in Fontainhas','Fontainhas, Panaji, Goa'],
 ['The Latin Quarter','Fontainhas, Panjim','lanes','An evening stroll through Fontainhas','Fontainhas, Panaji, Goa'],
 ['Mandovi riverfront','Dayanand Bandodkar Road','river','Sunset over the Mandovi','Mandovi promenade, Panaji, Goa']
]
function postcard(i){
 const [name,subtitle,img,caption,query]=cards[i]
 $('#postcard').innerHTML='<img src="'+imageFile(img)+'" alt="'+caption+'"><div><div><h3>'+name+'</h3><p>'+subtitle+'</p></div><a href="https://www.google.com/maps/search/?api=1&query='+encodeURIComponent(query)+'" target="_blank" rel="noopener">Map '+svg('right')+'</a></div>'
 if(!reduced)$('#postcard').animate([{opacity:.2,transform:'translate(-10%,10%) rotate(-8deg)'},{opacity:1,transform:'translate(0,0) rotate(4deg)'}],{duration:660,easing:'cubic-bezier(.16,.76,.32,1)'})
 $$('#areas button').forEach((b,j)=>b.setAttribute('aria-pressed',String(Number(i>0)===j)))
 $$('#outlets button').forEach((b,j)=>b.setAttribute('aria-pressed',String(i===j)))
}
$('#outlets').innerHTML=cards.map(([name,address,img])=>'<button><img loading="lazy" src="'+imageFile(img)+'" alt=""><span>'+name+'<small>'+address+'</small></span>'+svg('right')+'</button>').join('')
$$('#outlets button').forEach((b,i)=>b.onclick=()=>postcard(i))
$$('#areas button').forEach((b,i)=>b.onclick=()=>postcard(i))
postcard(0)
const policies={bookings:'Reservations',payments:'Payments & refunds',diet:'Dietary information',privacy:'Privacy & storage',terms:'Terms of use'}
function policy(id){
 const el=$('#'+id)
 $('#sheetBody').innerHTML='<div class="eyebrow">Guest policies</div><h2 id="sheetTitle">'+policies[id]+'</h2><p>'+el.querySelector('p').innerHTML+'</p><nav>'+Object.entries(policies).map(([k,v])=>'<button aria-pressed="'+(k===id)+'" data-read="'+k+'">'+v+'</button>').join('')+'</nav>'
 if(!sheet.open)sheet.showModal()
 sheet.scrollTop=0
 $$('[data-read]').forEach(b=>b.onclick=()=>policy(b.dataset.read))
}
$$('[data-policy]').forEach(b=>b.onclick=()=>policy(b.dataset.policy))
