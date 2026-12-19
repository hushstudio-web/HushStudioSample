'use strict';
const $=q=>document.querySelector(q), $$=q=>[...document.querySelectorAll(q)]
const svg=s=>'<svg aria-hidden="true"><use href="#'+s+'"/></svg>'
const lazy=(path,alt='')=>'<img src="'+path+'" alt="'+alt+'" loading="lazy">'
const money=n=>'₹'+(n/100).toLocaleString('en-IN',{maximumFractionDigits:2})
const clamp=n=>Math.max(0,Math.min(n,1)), motion=()=>!matchMedia('(prefers-reduced-motion: reduce)').matches
const short=p=>p.name.replace(/ Gelato$/,'')
const ext=(url,name,cls='')=>'<a class="'+cls+'" href="'+url+'" target="_blank" rel="noopener">'+name+'</a>'
const photo=(p,n=0)=>'assets/p'+p.id+'-'+n+'.webp'
const scooppath=p=>'assets/scoop'+p.scoop+'.webp'
const inGroup=(p,group)=>(p.collections||[p.group]).includes(group)
const singles=products.filter(p=>!inGroup(p,'Combos'))
const heroes=[
 [15,'BLUEBERRY','#71419f','#cfacf7','#d4b9ff',[1,0,3,2,0,4,0,2,0]],
 [11,'MANGO','#c95a08','#ffcd49','#ffc652',[7,6,5,2,6,6,6,2,6]],
 [18,'CHOCOLATE','#63211b','#bf7456','#ce835f',[9,10,11,9,10,9,10,9,10]],
 [23,'COOKIES','#29497f','#9ecdef','#c1dcf8',[13,14,13,14,13,14,13,14,13]],
 [24,'COFFEE','#742f2a','#e19668','#b66a4e',[11,12,9,12,12,11,12,12,12]],
 [12,'KULFI','#246852','#b1d9a6','#aad9b7',[15,16,15,2,16,15,16,2,16]]
]
let active=0,box=[null,null,null],bag=[],collection='All',expanded=false,mode='',timer
const jar=$('#jar'),hero=$('.hero'),stage=$('.stage'),panel=$('#panel'),page=$('#contents'),canvas=$('#model')
const tw=(el,frames,options={})=>motion()&&el.animate(frames,{duration:620,easing:'cubic-bezier(.19,.8,.21,1)',...options})
function persist(){
 try{localStorage.setItem('amore-hush-v1',JSON.stringify({box,bag}))}catch{}
}
try{
 let val=JSON.parse(localStorage.getItem('amore-hush-v1'))
 if(Array.isArray(val?.box)&&val.box.length===3&&val.box.every(n=>n===null||singles.some(p=>p.id===n))) box=val.box
 if(Array.isArray(val?.bag))bag=val.bag.filter(r=>products[r.i]?.variants[r.v]&&r.qty>0&&r.qty<100)
}catch{}
function toast(s){let z=$('#toast');clearTimeout(timer);z.textContent=s;z.classList.add('visible');timer=setTimeout(()=>z.classList.remove('visible'),2100)}
function load(url){let img=new Image();img.src=url;return img}
const inks=heroes.map((o,i)=>load('assets/label'+i+'.webp')),scoops=Array.from({length:9},(_,i)=>load('assets/scoop'+i+'.webp'))
const positions=[
// x, y, desktop width, orientation, blur, depth, mobile position and width
 [26.4,58,13, -22,0,.82,18,55,19],
 [75.7,27.3,7,17,0,.68,83,25,12],
 [73.8,62.6,14,17,0,.83,81,58,22],
 [32.5,22.8,7.1,-14,0,.6,29,17,13],
 [15.3,77.8,8,42,2.5,1.3,5,68,13],
 [67.2,48.7,5.7,-12,0,.51,75,37.5,8],
 [35,70.8,5.2,72,.3,1.08,26,64,8],
 [84.8,71,8.4,6,1.5,1.17,96,65,12],
 [20.9,43,3.8,55,0,.44,21,32.5,6]
]
let angle=0,pitch=.156,drag=null,anim=0,startPos=null,progress=0,scrolling=0,raf=0
function paint(){
 const label=inks[active]
 if(!label?.naturalWidth)return
 const lift=motion()?clamp((progress-.14)/.79):0
 paintJar(canvas,label,active,angle+(motion()?progress*3.14:0),pitch,lift,scoops[active])
 canvas.style.opacity=1;$('#fallback').style.opacity=0
}
function queue(){if(!raf)raf=requestAnimationFrame(()=>{raf=0;paint()})}
inks.forEach(img=>img.addEventListener('load',queue));scoops.forEach(img=>img.addEventListener('load',queue))
function spinTo(target,duration){
 cancelAnimationFrame(anim)
 if(!motion()){angle=target;queue();return}
 let from=angle,start=performance.now(),p=pitch
 function frame(now){
  let n=clamp((now-start)/duration),k=1-Math.pow(1-n,3)
  angle=from+(target-from)*k;pitch=p+(.156-p)*k+.067*Math.sin(n*Math.PI);queue()
  if(n<1)anim=requestAnimationFrame(frame)
 }
 anim=requestAnimationFrame(frame)
}
function spin(){spinTo(Math.round(angle/Math.PI)*Math.PI+Math.PI*2,1450)}
function fit(){
 let title=$('#title span'),isSmall=innerWidth<651
 title.style.setProperty('--wide',String((isSmall?.914:.86)*document.documentElement.clientWidth/Math.max(1,title.offsetWidth)))
}
$('#switch').innerHTML=heroes.map(([n,w,a,b,c],i)=>'<button aria-label="'+short(products[n])+'" style="--dot:'+c+'"><img alt="" src="assets/jar'+i+'.webp" draggable="false"></button>').join('')
function switchTo(id,direction=1,initial=false){
 cancelAnimationFrame(anim)
 active=(id+heroes.length)%heroes.length
 const [n,word,base,glow,dot,parts]=heroes[active],p=products[n],v=p.variants[n===15?1:0]
 document.documentElement.style.setProperty('--theme',base)
 document.documentElement.style.setProperty('--glow',glow)
 document.querySelector('[name=theme-color]').content=base
 $('#title span').textContent=word;fit()
 $('#flavourName').textContent=short(p)
 $('#tastingNote').textContent=p.note
 $('#details').innerHTML='<span>'+v.size+'</span><i></i><b>'+money(v.cost)+'</b>'
 $('#details').setAttribute('aria-label','Details for '+p.name+' · '+v.size+' · '+money(v.cost))
 $$('#switch button').forEach((b,i)=>b.setAttribute('aria-pressed',active===i))
 $('#fruit').innerHTML=parts.map((k,i)=>{
  let [x,y,s,r,b,d,mx,my,ms]=positions[i]
  return '<div class="ingredient" style="--x:'+x+'%;--y:'+y+'%;--sz:min('+s+'vw,'+s*1.79+'svh);--rot:'+r+'deg;--blur:'+b+'px;--k:'+d+';--mx:'+mx+'%;--my:'+my+'%;--ms:'+ms+'vw;--duration:'+(3+i*.21)+'s;--delay:-'+(.31+i*.44)+'s"><img alt="" draggable="false" src="assets/piece'+k+'.webp"></div>'
 }).join('')
 jar.setAttribute('aria-label','Rotate '+short(p)+' gelato jar. Drag or use arrow keys.')
 $('#fallback').src='assets/jar'+active+'.webp'
 $('#fallback').style.opacity=1;canvas.style.opacity=0
 angle=0;pitch=.156;paint()
 if(!initial){
  let s=direction*1
  tw($('#motion'),[{opacity:.4,translate:s*37+'% 2%',rotate:s*22+'deg',scale:'.83'},{opacity:1,translate:'0 0',rotate:'0deg',scale:'1'}])
  tw($('#title'),[{opacity:.12,transform:'translateX('+s*16+'%)'},{opacity:1,transform:'none'}])
  tw($('.meta'),[{opacity:0,translate:'0 16px'},{opacity:1,translate:'0 0'}])
  $$('.ingredient').forEach((z,i)=>tw(z,[{opacity:0,scale:'.45',rotate:-s*45+'deg'},{opacity:1,scale:'1',rotate:'0deg'}],{delay:27*i,fill:'backwards'}))
  angle=-s*1.39;spinTo(0,800)
 }
}
switchTo(0,1,true)
document.fonts.ready.then(fit)
$('#left').onclick=()=>switchTo(active-1,-1)
$('#right').onclick=()=>switchTo(active+1)
$('#spinBtn').onclick=spin
$$('#switch button').forEach((b,i)=>b.onclick=()=>i===active?spin():switchTo(i,i>active?1:-1))
jar.onpointerdown=e=>{
 if(e.button!==0)return
 cancelAnimationFrame(anim)
 drag={x:e.clientX,y:e.clientY,a:angle,p:pitch}
 jar.setPointerCapture(e.pointerId)
}
jar.onpointermove=e=>{
 if(!drag)return
 angle=drag.a+(e.clientX-drag.x)*5.25/jar.clientWidth
 pitch=Math.min(.365,Math.max(.045,drag.p+(e.clientY-drag.y)/520));queue()
}
jar.onpointerup=e=>{
 if(!drag)return
 const delta=e.clientX-drag.x
 if(Math.abs(delta)<5&&Math.abs(e.clientY-drag.y)<6)spin()
 else spinTo(Math.round(angle/Math.PI)*Math.PI,680)
 drag=null
}
jar.onpointercancel=()=>drag=null
jar.onkeydown=e=>{
 if(['Enter',' '].includes(e.key)){e.preventDefault();spin()}
 if(e.key==='ArrowLeft'||e.key==='ArrowRight'){
  e.preventDefault();e.stopPropagation();spinTo(angle+(e.key==='ArrowLeft'?-1:1)*Math.PI/4,310)
 }
}
stage.onpointerdown=e=>{if(!e.target.closest('button,#jar'))startPos=[e.clientX,e.clientY]}
stage.onpointerup=e=>{if(startPos){let dx=e.clientX-startPos[0],dy=e.clientY-startPos[1];if(Math.abs(dx)>47&&Math.abs(dx)>Math.abs(dy)*1.3)switchTo(active+(dx<0?1:-1),dx<0?1:-1);startPos=null}}
stage.onpointercancel=()=>startPos=null
stage.onpointermove=e=>{if(e.pointerType==='mouse'&&motion()){
 stage.style.setProperty('--dx',((e.clientX/innerWidth)-.5)*-36+'px')
 stage.style.setProperty('--dy',((e.clientY/innerHeight)-.5)*-29+'px')
}}
function onScroll(){
 scrolling=0;let h=hero.offsetHeight,offset=$('#counter').offsetHeight-h
 $('#top').classList.toggle('fixed',scrollY>h*.14)
 if(!motion())return
 let k=clamp(scrollY/Math.max(1,offset*.62))
 if(k!==progress){
  progress=k;queue()
  $('#title').style.marginTop=-k*9+'vh';$('#title').style.opacity=1-.83*k
  $('.object').style.transform='translateY('+k*8+'%) rotate('+k*10+'deg) scale('+(1+.09*k)+')'
  stage.style.setProperty('--drift',-k*115+'px')
  $('#spinBtn').style.opacity=1-clamp(k*5)
  $('.dock').style.opacity=1-clamp(k*1.63)
  $('.dock').inert=k>.55
  $('#spinBtn').inert=k>.2
  $('#tastingNote').style.opacity=clamp((k-.67)*3.5)
  $('#tastingNote').style.translate='-50% '+(1-k)*75+'px'
  $('.step').parentElement.style.setProperty('--progress',k)
 }
 let el=$('.stamp');if(el){let r=el.parentElement.getBoundingClientRect();if(r.top<innerHeight&&r.bottom>0)el.style.rotate=(r.top/innerHeight-.35)*45+'deg'}
}
addEventListener('scroll',()=>{if(!scrolling)scrolling=requestAnimationFrame(onScroll)},{passive:true})
addEventListener('resize',()=>{fit();onScroll()});onScroll()
function menu(show){$('#nav').classList.toggle('open',show);$('#hamb').innerHTML=svg(show?'close':'menu');$('#hamb').setAttribute('aria-expanded',show)}
$('#hamb').onclick=e=>{e.stopPropagation();menu(!$('#nav').classList.contains('open'))}
document.addEventListener('click',e=>{if($('#nav').classList.contains('open'))menu(false)})
document.addEventListener('keydown',e=>{
 if(e.key==='Escape')menu(false)
 if(panel.open||scrollY>innerHeight*.39||e.target.matches('input,textarea'))return
 if(e.key==='ArrowRight')switchTo(active+1)
 if(e.key==='ArrowLeft')switchTo(active-1,-1)
})
function jump(s){$(s).scrollIntoView({behavior:motion()?'smooth':'instant',block:'start'})}
$('#find').onclick=()=>{jump('#flavours');$('#term').focus({preventScroll:true})}
$('#details').onclick=()=>detail(heroes[active][0],active===0?1:0)
const pieces=['Order before 7 pm for same-day delivery in Mumbai','Buy two flavours, get one free with BUY2GET1','Check current offers on Amore’s official shop']
$('#tickerText').innerHTML=Array.from({length:4},(_,i)=>pieces.map(n=>svg('flower')+'<span'+(i?' aria-hidden="true"':'')+'>'+n+'</span>').join('')).join('')
function openSheet(title,content,type){
 mode=type;page.innerHTML='<h2 id="panelTitle">'+title+'</h2>'+content
 if(!panel.open)panel.showModal()
 panel.scrollTop=0
}
$('.x').onclick=()=>panel.close()
panel.onclick=e=>{if(e.target===panel){const r=panel.getBoundingClientRect();if(e.clientX<r.left||e.clientY<r.top||e.clientX>r.right||e.clientY>r.bottom)panel.close()}}
function updateBox(){
 $('#trioStage').innerHTML=box.map((id,k)=>{
  const p=products[id]
  return '<div class="slot"><button class="choose" data-at="'+k+'" aria-label="Choose flavour '+(k+1)+(p?', currently '+short(p):'')+'"><span class="hole">'+(p?'<img src="'+scooppath(p)+'" alt="">':svg('plus'))+'</span>'+(p?short(p):'Pick a flavour')+'</button>'+(p?'<button class="remove" data-remove="'+k+'" aria-label="Remove '+short(p)+'">'+svg('close')+'</button>':'')+'</div>'
 }).join('')
 let len=box.filter(v=>v!==null).length
 $('#clear').disabled=!len;$('#download').disabled=$('#boxBag').disabled=len!==3
 $('#tally').textContent=len+' of 3'
 $('#addHero').innerHTML=len<3?svg('plus')+'Add to trio':'View trio'
 persist()
}
function choose(k){
 openSheet('Pick a flavour','<div class="choiceGrid">'+singles.map(p=>'<button data-pick="'+p.id+'"><img src="'+scooppath(p)+'" alt="">'+short(p)+'</button>').join('')+'</div>','pick')
 $$('[data-pick]').forEach(b=>b.onclick=()=>{box[k]=Number(b.dataset.pick);updateBox();panel.close()})
}
function addTrio(n){
 let k=box.indexOf(null)
 if(k<0){if(panel.open)panel.close();jump('#trio');return}
 box[k]=n;updateBox()
 if(panel.open)panel.close()
 if(box.every(v=>v!==null))jump('#trio')
 else toast('Added to trio · '+box.filter(v=>v!==null).length+' of 3')
}
$('#trioStage').onclick=e=>{
 let b=e.target.closest('button')
 if(!b)return
 if(b.dataset.at!==undefined)choose(+b.dataset.at)
 else{box[+b.dataset.remove]=null;updateBox()}
}
$('#addHero').onclick=()=>addTrio(heroes[active][0])
$('#random').onclick=()=>{let a=singles.slice();box=box.map(()=>a.splice(Math.floor(Math.random()*a.length),1)[0].id);updateBox()}
$('#clear').onclick=()=>{box=[null,null,null];updateBox()}
$('#boxBag').onclick=()=>{box.forEach(i=>add(i,0));showBag()}
$('#download').onclick=async()=>{
 let c=document.createElement('canvas');c.width=1080;c.height=1350
 let g=c.getContext('2d')
 const bg=g.createLinearGradient(0,0,650,1350);bg.addColorStop(0,'#ffe9ed');bg.addColorStop(1,'#faaaec');g.fillStyle=bg;g.fillRect(0,0,1080,1350)
 g.drawImage($('.logo img'),365,88,350,124)
 g.textAlign='center';g.fillStyle='#30142f';g.font='112px Round';g.fillText('My gelato trio',540,355,946)
 let saved=box.slice()
 for(let [i,id] of saved.entries()){
  let p=products[id],im=scoops[p.scoop]
  await im.decode()
  g.drawImage(im,115,434+i*241,212,212)
  g.textAlign='left';g.font='800 52px DM';g.fillText(short(p),370,558+i*241,635)
 }
 g.textAlign='center';g.font='700 29px DM';g.fillText('AMORE GELATO   •   HUSH STUDIO CONCEPT',540,1245)
 const png=await new Promise(resolve=>c.toBlob(resolve,'image/png'))
 const src=png?URL.createObjectURL(png):c.toDataURL('image/png')
 panel.addEventListener('close',()=>{if(png)URL.revokeObjectURL(src)},{once:true})
 openSheet('Your mix card','<div class="saveMix"><img alt="My gelato trio with '+saved.map(id=>short(products[id])).join(', ')+'" src="'+src+'"><a class="pill pink" download="Amore-Gelato-Trio.png">'+svg('save')+'Download PNG</a><p>On mobile, you can also press and hold the image to save it.</p></div>','save')
 $('.saveMix a').href=src
}
updateBox()
function drawProducts(){
 const q=$('#term').value.trim().toLowerCase()
 const chosen=products.filter(p=>(collection==='All'||inGroup(p,collection))&&(p.name+' '+(p.collections||[p.group]).join(' ')).toLowerCase().includes(q)).sort((a,b)=>a.name.localeCompare(b.name))
 $$('#filters button').forEach(b=>b.setAttribute('aria-pressed',b.dataset.group===collection))
 let shown=expanded?chosen:chosen.slice(0,8)
 $('#products').innerHTML=shown.map(p=>{
 let cost=p.variants[0].cost
 return '<article class="card"><button class="product" data-product="'+p.id+'"><span class="pic">'+lazy(photo(p))+'</span><span class="pname">'+p.name+'</span><span class="price">'+(p.variants.length>1?'From ':'')+money(cost)+'</span></button><button class="quick" aria-label="Add '+p.name+' to bag" data-quick="'+p.id+'">'+svg('plus')+'</button></article>'
 }).join('')||'<div class="empty"><p>No matches. Try a different flavour or collection.</p><button class="pill pink" data-reset="1">Show all flavours</button></div>'
 $('#more').hidden=chosen.length<=8
 $('#more').textContent=expanded?'Show fewer':'See all '+chosen.length+' products'
}
$('#filters').innerHTML=['All',...groups].map(s=>'<button data-group="'+s+'">'+s+'</button>').join('')
$('#filters').onclick=e=>{let b=e.target.closest('button');if(!b)return;collection=b.dataset.group;expanded=false;drawProducts()}
$('#term').oninput=()=>{expanded=false;drawProducts()}
$('#more').onclick=()=>{expanded=!expanded;drawProducts();if(!expanded)jump('#flavours')}
$('#products').onclick=e=>{
 let b=e.target.closest('button');if(!b)return
 if(b.dataset.reset){collection='All';$('#term').value='';drawProducts();return}
 let id=Number(b.dataset.product??b.dataset.quick)
 if(b.dataset.quick&&products[id].variants.length===1){add(id,0);toast('Added to your bag')}
 else detail(id)
}
function detail(id,v=0){
 let p=products[id],variant=p.variants[v]
 openSheet(p.name,'<div class="detailPic"><img id="productShot" src="'+photo(p,variant.img)+'" alt="'+p.name+'"></div>'+
 (p.images>1?'<div class="gallery">'+Array.from({length:p.images},(_,i)=>'<button data-photo="'+i+'" aria-pressed="'+(i===variant.img)+'" aria-label="Product photo '+(i+1)+'">'+lazy(photo(p,i))+'</button>').join('')+'</div>':'')+
 '<p>'+p.note+'</p><div class="priceRow"><div class="sizes">'+p.variants.map((o,i)=>'<button data-var="'+i+'" aria-pressed="'+(i===v)+'">'+o.size+'</button>').join('')+'</div><b>'+money(variant.cost)+'</b></div>'+
 '<div class="purchase"><button class="pill dark" id="addItem">'+svg('bagIcon')+'Add to bag</button>'+(!inGroup(p,'Combos')?'<button class="pill pink" id="fromCard">'+(box.includes(null)?'Add to trio':'View trio')+'</button>':'')+'</div>'+ext(p.url+'?variant='+variant.id,'View on Amore’s official shop'),'product')
 $$('[data-photo]').forEach(b=>b.onclick=()=>{$('#productShot').src=photo(p,+b.dataset.photo);$$('[data-photo]').forEach(z=>z.setAttribute('aria-pressed',z===b))})
 $$('[data-var]').forEach(b=>b.onclick=()=>{let pos=panel.scrollTop;detail(id,+b.dataset.var);panel.scrollTop=pos})
 $('#addItem').onclick=()=>{add(id,v);showBag()}
 if($('#fromCard'))$('#fromCard').onclick=()=>addTrio(id)
}
function updateCount(){const count=bag.reduce((a,r)=>a+r.qty,0);$('#badge').textContent=count;$('.bagOpen').setAttribute('aria-label','Bag '+count);persist()}
function add(i,v){let r=bag.find(o=>o.i===i&&o.v===v);if(r)r.qty=Math.min(99,r.qty+1);else bag.push({i,v,qty:1});updateCount()}
function showBag(){
 let total=0
 let lines=bag.map((r,k)=>{
  let p=products[r.i],v=p.variants[r.v];total+=r.qty*v.cost
  return '<div class="lineItem">'+lazy(photo(p,v.img))+'<div>'+ext(p.url+'?variant='+v.id,'<strong>'+short(p)+'</strong>')+v.size+'<div class="qty"><button data-qty="'+k+'" data-d="-1" aria-label="Remove one '+short(p)+'">'+svg('minus')+'</button>'+r.qty+'<button data-qty="'+k+'" data-d="1" aria-label="Add one '+short(p)+'" '+(r.qty>=99?'disabled':'')+'>'+svg('plus')+'</button></div></div><b>'+money(v.cost*r.qty)+'</b></div>'
 }).join('')
 openSheet('Your bag',lines?lines+'<div class="total"><span>Subtotal</span><span>'+money(total)+'</span></div><p>This is a demo bag. Trio picks use the smallest listed size. Discounts and delivery aren’t included. Choose a product to see it on Amore’s shop.</p><div class="purchase">'+ext('https://amoregelato.com/collections/all','Visit official shop','pill pink')+'<button class="pill dark" id="keep">Keep exploring</button></div>':'<p>Your bag is empty. Start with a favourite or discover a new flavour.</p><button class="pill pink" id="keep">Explore flavours</button>','bag')
 $('#keep').onclick=()=>{panel.close();jump('#flavours')}
 $$('[data-qty]').forEach(b=>b.onclick=()=>{
   let p=panel.scrollTop,k=+b.dataset.qty
   if((bag[k].qty+=+b.dataset.d)<1)bag.splice(k,1)
   updateCount();showBag();panel.scrollTop=p
 })
}
$('.bagOpen').onclick=showBag;updateCount();drawProducts()
const regions=['Goa','Kerala','Maharashtra','Uttar Pradesh']
$('#places').innerHTML=regions.map(a=>'<button>'+a+'</button>').join('')
function outlet(i,animate=true){
 let v=stores[i]
 $$('#places button').forEach(b=>b.setAttribute('aria-pressed',b.textContent===v.region))
 $('#outlets').innerHTML=stores.map((z,k)=>z.region!==v.region?'':'<button data-loc="'+k+'" aria-pressed="'+(i===k)+'">'+lazy(z.image)+z.name+(i===k?svg('pin'):'')+'</button>').join('')
 $('#postcard').innerHTML='<img alt="Amore Gelato, '+v.name+'" src="'+v.image+'"><h3>'+v.name+' · '+v.region+'</h3>'+ext(v.url,svg('pin')+'Get directions','simple')
 if(animate)tw($('#postcard'),[{transform:'rotate(-9deg) translate(-12%,12%) scale(.84)',opacity:.26},{transform:'rotate(4deg)',opacity:1}])
}
$('#places').onclick=e=>{let b=e.target.closest('button');if(b)outlet(stores.findIndex(v=>v.region===b.textContent))}
$('#outlets').onclick=e=>{let b=e.target.closest('button');if(b)outlet(+b.dataset.loc)}
outlet(1,false)
function links(partner=false){
 let titles=['Apply for a franchise','Become a distributor','Collaborate with Amore','Send your CV','Media enquiries','Corporate orders']
 openSheet(partner?'Partner with Amore':'Contact Amore', (partner?lazy('assets/f5.webp','Amore team meeting customers'):'')+
 titles.map((t,i)=>'<div class="contactLine">'+ext(connect[i],t)+'</div>').join('')+
 '<p>'+ext('https://amoregelato.com/pages/join-amore','Franchise information')+' · '+ext('https://wa.me/919833287633','WhatsApp Amore')+'</p><p>Amore Food Technologies Pvt. Ltd.<br>New Nandu Industrial Estate #11, Mahakali Caves Road, Andheri East, Mumbai 400093, India<br>'+ext('mailto:ceo@amoregelato.com','ceo@amoregelato.com')+'</p>','contact')
}
$('#contact').onclick=()=>links()
$('#partner').onclick=()=>links(true)
$('#readReviews').onclick=()=>openSheet('At the tasting counter',lazy('assets/h12.webp','Amore on Shark Tank India')+'<p>Vineeta Singh singled out the sorbet on Shark Tank India. Amore customers also shared their picks.</p><p><strong>Eesha</strong> loved the Blueberry Cheesecake and appreciated the chilled packaging.</p><p><strong>Akshata Manjrekar</strong> picked Belgian Chocolate for its smooth texture.</p><p><strong>Radhika Choudhry</strong> liked the contrast of sweet and bitter in the vegan Coco Mocha Fudge.</p>'+ext('https://amoregelato.com/','Read the original reviews'),'reviews')
