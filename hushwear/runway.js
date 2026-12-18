'use strict';
const $=q=>document.querySelector(q), $$=q=>Array.from(document.querySelectorAll(q));
const panel=$('#panel'), content=$('#content'), end=$('#end'), models=$('#models');
const icon=name=>'<svg aria-hidden="true"><use href="#'+name+'"/></svg>';
const num=i=>String(i+1).padStart(2,'0'), wrap=i=>(i+looks.length)%looks.length;
const src=(i,j)=>'assets/'+num(i)+(j===undefined?'':'-'+j)+'.webp';
const money=v=>'₹'+v.toLocaleString('en-IN');
const sizes=[['XS','S','M','L','XL','XXL'],['26','28','30','32','34','36','38'],['4','5','6','7','8','9','10','11']];
const sizing=['Top size','Waist (inches)','Shoe size (UK / India)'];
const read=key=>{try{let a=JSON.parse(localStorage.getItem('hw1-'+key));return Array.isArray(a)?a:[]}catch{return []}};
const write=(key,v)=>{try{localStorage.setItem('hw1-'+key,JSON.stringify(v))}catch{}};
let saved=read('saved').filter(i=>Number.isInteger(i)&&looks[i]);
let bag=read('bag').filter(b=>b&&Number.isInteger(b.look)&&looks[b.look]&&Number.isInteger(b.item)&&sizes[b.item]?.includes(b.size)&&Number.isInteger(b.qty)&&b.qty>0&&b.qty<=99);
let index=0,selection=[],noticeTimer,drag=null,blockClick=0,filter='All',timer=null;
const motion=matchMedia('(prefers-reduced-motion: reduce)');
function playback(on){
 clearInterval(timer);timer=null;
 const el=$('.play'); el.title=on?'Pause runway':'Play runway';
 el.setAttribute('aria-label',el.title);
 el.innerHTML=icon(on?'pause':'play'); el.classList.toggle('playing',on);
 if(on)timer=setInterval(()=>showLook(index+1),3600);
}
function halt(){if(timer)playback(false)}
document.addEventListener('visibilitychange',()=>{if(document.hidden)halt()});
document.addEventListener('focusin',e=>{if(!e.target.closest('.play'))halt()});
function fitTitle(){
 const el=$('#title');
 el.style.transform='scaleX('+Math.min(.93,$('.caption').clientWidth/Math.max(1,el.offsetWidth))+')';
}
function animate(el,dx,delay=0){
 if(!motion.matches)el.animate([{opacity:0,translate:dx+'px 0'},{opacity:1,translate:'0px 0'}],{duration:430,delay,fill:'backwards',easing:'cubic-bezier(.24,.76,.23,1)'});
}
function updateBag(){
 const n=bag.reduce((v,b)=>v+b.qty,0);
 $('#bag-count').textContent=n;
 $('.bag-link').setAttribute('aria-label','Shopping bag, '+n+(n===1?' item':' items'));
 write('bag',bag);
}
function reflectSaved(){
 const yes=saved.includes(index);
 $('#saved-dot').hidden=!saved.length;
 $('.favorite').setAttribute('aria-pressed',yes);
 $('.favorite').setAttribute('aria-label',yes?'Unsave this look':'Save this look');
 $('.saved-link').setAttribute('aria-label','Saved looks, '+saved.length);
}
function notify(message,act,label){
 clearTimeout(noticeTimer);const el=$('#toast');
 el.innerHTML=icon('tick')+'<span>'+message+'</span><button data-action="'+act+'">'+label+'</button>';
 el.hidden=false; $('#status').textContent=message;
 noticeTimer=setTimeout(()=>el.hidden=true,3500);
}
function init(){
 looks.forEach((l,i)=>{
   models.insertAdjacentHTML('beforeend','<div class="figure" data-id="'+i+'"><img draggable="false" alt="" src="'+src(i)+'" fetchpriority="'+(i<3?'high':'low')+'"></div>');
   $('.frames').insertAdjacentHTML('beforeend','<button class="thumb" data-action="select" data-id="'+i+'" aria-label="Look '+num(i)+', '+l.name+'"><img alt="" draggable="false" src="'+src(i)+'"></button>');
 });
 updateBag();showLook(0);
 document.fonts.ready.then(fitTitle);
 window.addEventListener('resize',fitTitle);
}
function showLook(target){
 const old=index;index=wrap(target);const l=looks[index];
 const css=document.documentElement.style;
 css.setProperty('--accent',l.accent);css.setProperty('--glow',l.glow);css.setProperty('--pct',10*(index+1)+'%');
 $('#theme').textContent={Avengers:'Avengers series',Anime:'Anime series',Cars:'Motorsport series',Crossover:'Anime × Motorsport'}[l.series];
 $('#title').textContent=l.name;$('#story').textContent=l.story;
 $('#counter').textContent=$('#ghost').textContent=num(index);
 $('#status').textContent='Look '+(index+1)+' of 10, '+l.name+', '+$('#theme').textContent;
 $('.cost').textContent=money(l.total);
 $('.shop').setAttribute('aria-label','Shop the look, '+money(l.total));
 const first=Math.max(0,Math.min(index-2,looks.length-5));
 $$('.thumb').forEach((el,i)=>{
   el.setAttribute('aria-current',i===index);
   el.classList.toggle('near',i>=first&&i<first+5);
 });
 $$('.spot').forEach(n=>n.remove());
 $$('.figure').forEach((el,i)=>{
   let step=wrap(i-index);if(step===9)step=-1;
   if(step>3&&el.dataset.step==='0'){
     el.dataset.step='-1';
     setTimeout(()=>{if(el.dataset.step==='-1'&&wrap(i-index)!==9)el.dataset.step='far'},790);
   }else el.dataset.step=step>3?'far':String(step);
   el.setAttribute('aria-hidden',step!==0);
   el.querySelector('img').alt=step===0?'Model wearing '+l.pieces.map(p=>p[0]).join(', '):'';
   if(step===0)el.insertAdjacentHTML('beforeend',l.pieces.map((p,j)=>'<button class="spot" data-action="piece" data-id="'+j+'" aria-label="View '+p[0]+'"><span>'+p[0]+' · '+money(p[1])+'</span></button>').join(''));
 });
 $('#pieces').innerHTML=l.pieces.map((p,j)=>'<button class="product" data-action="piece" data-id="'+j+'" aria-label="Choose size for '+p[0]+', '+money(p[1])+'"><img alt="" draggable="false" src="'+src(index,j)+'"><span class="product-name">'+p[0]+'<span>'+money(p[1])+'</span></span><span class="circle add">'+icon('plus')+'</span></button>').join('');
 $$('.product,.spot').forEach(el=>{
   const light=on=>$$('[data-action=piece][data-id="'+el.dataset.id+'"]').forEach(c=>c.classList.toggle('lit',on));
   el.onpointerenter=()=>light(true);el.onpointerleave=()=>light(false);
   el.onfocus=()=>light(true);el.onblur=()=>light(false);
 });
 if(old!==index){
   $('#toast').hidden=true;
   animate($('.copy'),-15);animate($('#ghost'),28);
   $$('.product').forEach((c,j)=>animate(c,16,j*45));
 }
 reflectSaved();fitTitle();
 for(const id of [wrap(index+1),wrap(index-1)]) for(let k=0;k<3;k++){const im=new Image();im.fetchPriority='low';im.src=src(id,k)}
}
function showPanel(mode,title,html,bottom=''){
 $('#toast').hidden=true; panel.dataset.mode=mode;
 $('#panel-title').textContent=title;
 content.innerHTML=html; end.innerHTML=bottom;end.hidden=!bottom;content.scrollTop=0;
 if(!panel.open)panel.showModal();
 panel.querySelector('[data-action=close]').focus({preventScroll:true});
}
function empty(symbol,heading,note){
 return '<div class="empty">'+icon(symbol)+'<h3>'+heading+'</h3><p>'+note+'</p><button class="primary" data-action="collection">Explore collection</button></div>';
}
function gallery(mode='collection',keep=false){
 const favorites=mode==='saved',series=['All','Avengers','Anime','Cars','Crossover'];
 if(!keep)filter='All';
 const choices=favorites?saved:looks.map((_,i)=>i).filter(i=>filter==='All'||looks[i].series===filter);
 const tabs=favorites?'':'<div class="tabs" aria-label="Filter collection">'+series.map(t=>'<button data-action="filter" data-filter="'+t+'" aria-pressed="'+(filter===t)+'">'+t+'</button>').join('')+'</div>';
 const grid=choices.length?'<div class="gallery">'+choices.map(i=>{
    const l=looks[i];
    return '<article><button class="poster" data-action="select" data-id="'+i+'" style="--poster:'+l.glow+'"><span><img src="'+src(i)+'" alt=""></span><strong>'+l.name+'</strong><small>'+money(l.total)+'</small></button><button class="heart-btn" data-action="heart" data-id="'+i+'" aria-label="'+(saved.includes(i)?'Unsave ':'Save ')+l.name+'" aria-pressed="'+saved.includes(i)+'">'+icon('heart')+'</button></article>';
 }).join('')+'</div>':empty('heart','No saved looks yet','Use the heart beside any look to save it here.');
 const y=content.scrollTop;
 showPanel(mode,favorites?'Saved looks':'Collection',tabs+grid);
 if(keep)content.scrollTop=y;
}
function buy(ids){
 selection=ids.slice();const l=looks[index],single=ids.length===1;
 const rows=ids.map(j=>{
  const p=l.pieces[j];
  return '<section class="detail"><div class="intro"><img src="'+src(index,j)+'" alt="'+p[0]+'"><div><h3>'+p[0]+'</h3><p>'+p[2]+'</p><b>'+money(p[1])+'</b></div></div><fieldset><legend>'+sizing[j]+'</legend><div class="sizes">'+sizes[j].map(s=>'<label><input required type="radio" name="item'+j+'" value="'+s+'"><span>'+s+'</span></label>').join('')+'</div></fieldset></section>';
 }).join('');
 const total=ids.reduce((a,j)=>a+l.pieces[j][1],0);
 showPanel(single?'item':'outfit',single?'Select size':l.name,'<form id="sizes">'+rows+'</form>',
   '<button class="primary confirm" form="sizes" type="submit">'+icon('bag')+(single?'Add to bag':'Add full look')+'<span class="cost">'+money(total)+'</span></button><p class="note">Concept collection · Sample prices in INR</p>');
}
function itemRow(b,k,summary){
 const p=looks[b.look].pieces[b.item];
 const buttons=summary?'<small>Qty '+b.qty+'</small>':'<div class="adjust"><button data-action="less" data-id="'+k+'" aria-label="Decrease '+p[0]+' quantity">'+icon('minus')+'</button><span>'+b.qty+'</span><button data-action="more" data-id="'+k+'" aria-label="Increase '+p[0]+' quantity" '+(b.qty>=99?'disabled':'')+'>'+icon('plus')+'</button></div>';
 return '<article class="bag-row"><img src="'+src(b.look,b.item)+'" alt=""><div><strong>'+p[0]+'</strong><small>'+(b.item===2?'UK ':b.item===1?'Waist ':'Size ')+b.size+'</small>'+buttons+'</div><div class="total">'+money(p[1]*b.qty)+(summary?'':'<button aria-label="Remove '+p[0]+'" data-id="'+k+'" data-action="remove">'+icon('trash')+'</button>')+'</div></article>';
}
function drawBag(summary=false,hold=false){
 const items=bag.map((b,k)=>itemRow(b,k,summary)).join('');
 const total=bag.reduce((s,b)=>s+looks[b.look].pieces[b.item][1]*b.qty,0);
 const y=content.scrollTop;
 showPanel(summary?'summary':'bag',summary?'Bag summary':'Shopping bag',
  items||empty('bag','Your bag is empty','Pick a piece or choose a complete outfit on the runway.'),
  items?'<div class="grand"><strong>Subtotal</strong><strong>'+money(total)+'</strong></div><p class="note">This is a demo. No orders or payments are processed.</p>'+
  (summary?'<button class="primary" data-action="close">Back to runway</button><button class="secondary" data-action="bag">Edit bag</button>':'<button class="primary" data-action="summary">Review bag</button><button class="secondary" data-action="close">Continue exploring</button>'):'');
 if(hold)content.scrollTop=y;
}
document.addEventListener('submit',e=>{
 if(e.target.id!=='sizes')return;
 e.preventDefault();const form=new FormData(e.target);
 for(const j of selection){
   const size=form.get('item'+j);
   const row=bag.find(b=>b.look===index&&b.item===j&&b.size===size);
   if(row)row.qty=Math.min(row.qty+1,99);else bag.push({look:index,item:j,size,qty:1});
 }
 updateBag();panel.close();notify(selection.length===1?'Added to bag':'Full look added','bag','View bag');
});
function toggleSaved(i){
 if(saved.includes(i))saved=saved.filter(k=>k!==i);else saved.unshift(i);
 write('saved',saved);reflectSaved();
}
function about(){
 showPanel('about','About Hushwear','<div class="about-art"><img src="assets/03.webp" alt=""><img src="assets/01.webp" alt=""><img src="assets/02.webp" alt=""></div><div class="about"><div class="overline">Hushwear / India</div><h3>Ten looks. One runway.</h3><p>This Indian streetwear concept brings the metal masks of Avengers: Doomsday, the ink lines of manga and the colours of the racing grid into everyday fits.</p><p>Drag the runway or use the arrow keys to switch outfits. Select a dot to see a piece up close, or save the whole outfit with the heart.</p><p>Independent design study. The models and products are AI-generated visuals. Prices and sizes are examples. This demo is unaffiliated with the brands and franchises shown.</p></div>','<button class="primary" data-action="collection">Explore collection</button>');
}
function menu(){
 showPanel('menu','Hushwear',['Runway','Collection','Saved looks','About'].map((n,i)=>'<button class="menu-link" data-action="'+['close','collection','saved','about'][i]+'">'+n+'</button>').join(''));
}
document.addEventListener('click',e=>{
 if(e.target===panel){panel.close();return}
 if(performance.now()<blockClick&&models.contains(e.target))return;
 const btn=e.target.closest('[data-action]');
 if(!btn||btn.dataset.action!=='play')halt();
 if(!btn){
   const el=e.target.closest('.figure');
   if(el&&['1','2'].includes(el.dataset.step))showLook(+el.dataset.id);
   return;
 }
 const id=+btn.dataset.id,act=btn.dataset.action;
 switch(act){
  case 'play':playback(!timer);break;
  case 'prev':showLook(index-1);break;
  case 'next':showLook(index+1);break;
  case 'home':case 'select': if(panel.open)panel.close();showLook(act==='home'?0:id);break;
  case 'close':panel.close();break;
  case 'favorite':toggleSaved(index);notify(saved.includes(index)?'Look saved':'Removed from saved','saved','View saved');break;
  case 'saved':case 'collection':gallery(act);break;
  case 'heart':toggleSaved(id);gallery(panel.dataset.mode,true);content.querySelector('[data-action=heart][data-id="'+id+'"]')?.focus({preventScroll:true});break;
  case 'filter':filter=btn.dataset.filter;gallery('collection',true);content.querySelector('[data-filter="'+filter+'"]').focus();break;
  case 'shop':buy([0,1,2]);break;
  case 'piece':buy([id]);break;
  case 'menu':menu();break;
  case 'about':about();break;
  case 'bag':case 'summary':drawBag(act==='summary');break;
  case 'more':case 'less':case 'remove':
    if(act==='more')bag[id].qty=Math.min(99,bag[id].qty+1);
    else if(act==='remove'||bag[id].qty===1)bag.splice(id,1);else bag[id].qty--;
    updateBag();drawBag(false,true);
    content.querySelector('[data-action="'+act+'"][data-id="'+id+'"]')?.focus({preventScroll:true});
 }
});
document.addEventListener('keydown',e=>{
 if(panel.open||e.altKey||e.metaKey||e.ctrlKey)return;
 if(e.key==='ArrowRight'||e.key==='ArrowLeft'){
   halt();e.preventDefault();showLook(index+(e.key==='ArrowRight'?1:-1));
   if(e.target.closest('.frames'))$('.thumb[aria-current=true]').focus({preventScroll:true});
 }
});
models.addEventListener('pointerdown',e=>{
 if(e.button!==0||!e.isPrimary)return;
 halt();drag={x:e.clientX,y:e.clientY,id:e.pointerId};
});
window.addEventListener('pointermove',e=>{
 if(!drag||drag.id!==e.pointerId)return;
 const dx=e.clientX-drag.x;
 if(Math.abs(dx)>8&&e.buttons){
   models.setPointerCapture(e.pointerId);
   models.style.transform='translate3d('+Math.max(-55,Math.min(55,dx*.22))+'px,0,0)';
 }
});
function stopDrag(e){
 if(!drag||drag.id!==e.pointerId)return;
 const dx=e.clientX-drag.x,dy=e.clientY-drag.y;
 const start=models.style.transform;
 models.style.transform='';
 if(start&&!motion.matches)models.animate([{transform:start},{transform:'none'}],{duration:310,easing:'ease-out'});
 if(Math.abs(dx)>8)blockClick=performance.now()+250;
 if(e.type==='pointerup'&&Math.abs(dx)>32&&Math.abs(dx)>Math.abs(dy))showLook(index+(dx<0?1:-1));
 drag=null;
}
window.addEventListener('pointerup',stopDrag);
window.addEventListener('pointercancel',stopDrag);
init();
