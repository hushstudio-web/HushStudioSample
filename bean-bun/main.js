'use strict';
const $ = (selector, root = document) => root.querySelector(selector);
const $$ = selector => Array.from(document.querySelectorAll(selector));
const reduce = matchMedia('(prefers-reduced-motion: reduce)');
const small = matchMedia('(max-width: 760px)');
const mast = $('#mast');
const mobileToggle = $('.mobile-nav');
const navLinks = $$('#nav a');
const chapters = $$('[data-nav]');
function closeNav(open = false) {
  mast.classList.toggle('open', open);
  mobileToggle.setAttribute('aria-expanded', String(open));
  mobileToggle.setAttribute('aria-label',open ? 'Close navigation':'Open navigation');
}
mobileToggle.addEventListener('click',()=>closeNav(!mast.classList.contains('open')));
document.addEventListener('click', e => {
  if (!e.target.closest('.mobile-nav')) closeNav();
});
document.addEventListener('keydown', e => {
  if (e.key === 'Escape' && mast.classList.contains('open')) {
    closeNav();mobileToggle.focus();
  }
});
mast.addEventListener('focusout',e=>{if(!mast.contains(e.relatedTarget))closeNav()});
small.addEventListener('change',()=>closeNav());

// The floating ingredients have independent depth, drift and scroll velocities.
const hero = $('.hero'), inner = $('.hero-inner'), cup = $('.hero-cup'), shadow = $('.shadow');
const words = $$('h1 span');
const layout = [
  // image, x, y, width, angle, blur, depth; then narrow layout
  [1,13,21,5.2,-37,1.35,.48, 8,36,9],
  [3,31.7,25.7,3.8,14,0,.25, 19,57,8],
  [4,67,20.4,6.5,31,0,.21, 88,36,13],
  [0,91.6,27.3,3.45,39,.5,.33, 93,49,7],
  [2,87,74.6,5.1,74,1,.57, 81,60,10],
  [5,31.6,71.8,7.7,4,.25,.42, 9,51,15],
  [1,65.2,82.3,3.75,28,.25,.3, 69,65,6],
  [3,3.3,87.5,8.8,81,3.5,.76, -1,68,12],
  [0,99.7,57.2,7.7,-41,3,.69, 102,78,13]
];
const floating = layout.map(([index,x,y,w,angle,blur,depth],i)=>{
  const el = document.createElement('div');
  el.className = 'floater';
  const img = new Image();img.src = 'assets/object-'+index+'.webp';img.alt='';
  el.style.cssText = '--a:'+angle+'deg;--t:'+(5.4+i*.6)+'s;--delay:'+(-i*1.4)+'s;--blur:'+blur+'px';
  el.append(img);$('.decor').append(el);return el;
});
const grind = $('.grind'), stage = $('.grind-stage'), grinder = $('.grind-art');
const beans = Array.from({length:30},(_,i)=>{
  const img = new Image();img.src='assets/object-'+(i%4)+'.webp';img.alt='';
  img.style.left=(24+(i*17.423%44))+'%';
  img.style.width=(6.9+(i*1.833%2.8))+'%';
  $('.fall').append(img);return img;
});
const scenes = $$('.scene:not(.meal)').map(el=>({el, art:$('.scape',el), copy:$('.story-copy',el)}));
const burger = $('.smash'), meat = $('.burger-art');
const unbox=$('.unbox'), boxImage=$('.meal .scape'), boxCopy=$('.meal .story-copy');
const burgerCopy=$('.smash .story-copy'), cloth=$('.cloth'), cue=$('.smash .scroll-cue');
const fade=(n)=>{const v=clamp(n);return v*v*(3-2*v)};
// The camera tracks the burger into the open meal box. Measure the projected
// location in the cover-cropped photo so the transition works at any width.
let camera, heroH, grinderH, stageH, ranges, travel, vw, vh, scrollFrame, active='',mx=0,my=0;
const clamp=(n,min=0,max=1)=>Math.min(max,Math.max(min,n));
function measure() {
  unbox.classList.toggle('cinema',!reduce.matches && window.innerHeight>=680);
  vw=inner.clientWidth;vh=window.innerHeight;heroH=hero.offsetHeight;
  stageH=stage.offsetHeight;grinderH=grinder.offsetHeight;travel=Math.max(1,grind.clientHeight-stageH);
  ranges=chapters.map(el=>[el.dataset.nav,el.getBoundingClientRect().top+scrollY]);
  for(const [i,word] of words.entries()){
    const factor=(small.matches?[.396,.455]:[.29,.286])[i];
    word.style.setProperty('--fit', Math.min(1.46,(vw*factor)/(word.offsetWidth||1)));
  }
  floating.forEach((el,i)=>{
    const d=layout[i], n=small.matches?7:1;
    if(i===5&&!small.matches&&vw<1030){
      el.style.setProperty('--x','33.5%');el.style.setProperty('--y','81%');
      el.style.setProperty('--w','7%');return;
    }
    el.style.setProperty('--x',d[n]+'%'); el.style.setProperty('--y',d[n+1]+'%');
    el.style.setProperty('--w',d[n+2]+'%');
  });
  const width=burger.clientWidth,height=burger.clientHeight, photoH=boxImage.offsetHeight;
  const projectedW=Math.max(width,photoH*1672/941),projectedH=projectedW*941/1672;
  const photoPos=small.matches?.7:(matchMedia('(max-aspect-ratio:11/10)').matches?.57:.63);
  camera={
    height,
    x:projectedW*.689+(width-projectedW)*photoPos-meat.offsetLeft,
    y:projectedH*.617+(photoH-projectedH)*.5+boxImage.offsetTop-meat.offsetTop,
    scale:clamp((projectedW*.34)/meat.clientWidth,.34,.96)
  };
  render();
}
function render(){
  scrollFrame=0;
  const y=window.scrollY, progress=clamp(y/heroH);
  const section=(y+vh>=document.documentElement.scrollHeight-5)?'story':ranges.reduce((name,[id,top])=>top<=y+86?id:name,'coffee');
  mast.classList.toggle('scrolled',y>35);
  if(active!==section) {
    active=section;
    mast.classList.toggle('night',active==='burgers');
    navLinks.forEach(link=>{if(link.hash==='#'+active)link.setAttribute('aria-current','location');else link.removeAttribute('aria-current')});
    $('meta[name="theme-color"]').content=active==='burgers'?'#180908':'#f8e9d2';
  }
  const motion=!reduce.matches;
  if(progress<1 || !motion){
    const p=motion?progress:0;
    const x=motion?mx:0, dy=motion?my:0;
    cup.style.transform='translate(-50%,-50%) translate3d('+(x*9+p*vw*.115)+'px,'+(dy*6+p*heroH*.47)+'px,0) rotate('+(-p*33)+'deg) scale('+(1-.26*p)+')';
    shadow.style.opacity=1-clamp(p*4);
    words.forEach((word,i)=>word.style.translate=(p*(i?1:-1)*vw*.265)+'px 0');
    floating.forEach((el,i)=>{
      const z=layout[i][6];
      el.style.transform='translate(-50%,-50%) translate3d('+(x*z*35+(i%2?1:-1)*p*vw*.13*z)+'px,'+(dy*z*28+p*heroH*(z-.32))+'px,0) rotate('+(p*175*z)+'deg)';
    });
  }
  const g=grind.getBoundingClientRect().top;
  if(g<vh && g>-(travel+stageH)){
    const p=motion?clamp((vh*.68-g)/(vh*.68+travel)):.61;
    const rise=motion?clamp(g/vh):0;
    grinder.style.translate='0 '+(rise*28)+'%';
    beans.forEach((b,i)=>{
      const t=(p*1.16-i/beans.length*.94);
      const start=small.matches?.25:.47;
      const drop=-start+(start+.19)*Math.pow(clamp(t/.31),2);
      const dx=Math.sin(i*76.5)*(1-clamp(t/.31))*grinderH*.055;
      b.style.opacity=clamp(t*38)*clamp((.31-t)*55);
      b.style.transform='translate3d('+dx+'px,'+(drop*grinderH)+'px,0) rotate('+(i*134+t*570)+'deg)';
    });
  }
  for(const {el,art,copy} of scenes){
    const box=el.getBoundingClientRect();
    if(box.top>=vh || box.bottom<=0)continue;
    const p=motion?clamp(box.top/vh,-1,1):0;
    art.style.transform='translateY('+(-p*6)+'%) scale('+(1+Math.abs(p)*.17)+')';
    copy.style.translate='0 '+(p*55)+'px';
  }
  const top=unbox.getBoundingClientRect().top;
  if(!motion || vh<680){
    unbox.classList.remove('cinema');
    for(const node of [meat,boxImage,boxCopy,burgerCopy,cloth,cue])node.removeAttribute('style');
  }else if(top<vh*1.5 && top>-camera.height*2.5){
    unbox.classList.add('cinema');
    const t=clamp(-top/camera.height);
    const push=fade((t-.02)/.89);
    const start=clamp(top/vh);
    const arrive=fade((t-.56)/.24);
    const out=fade((t-.10)/.38);
    const zoom=1+(.32*start)+(camera.scale-1)*push;
    meat.style.transform='translate(-50%,-50%) translate3d('+(camera.x*push)+'px,'+(camera.y*push-30*start)+'px,0) rotate('+(start*7+push*7)+'deg) scale('+zoom+')';
    meat.style.opacity=1-fade((t-.635)/.14);
    burgerCopy.style.opacity=1-out;
    burgerCopy.style.translate=(-out*13)+'% 0';
    cue.style.opacity=1-fade(t/.16);
    boxImage.style.opacity=arrive;
    boxImage.style.transform='scale('+(1+.25*(1-push))+')';
    boxCopy.style.opacity=fade((t-.64)/.30);
    boxCopy.style.translate='0 '+(35*(1-arrive))+'px';
    cloth.style.translate='0 '+(-push*4)+'%';
    cloth.style.opacity=(small.matches?.47:.85)*(1-arrive);
    unbox.style.setProperty('--arrive',arrive);
    unbox.classList.toggle('show-box',t>.56);
  }
}
function requestRender(){if(!scrollFrame)scrollFrame=requestAnimationFrame(render)}
window.addEventListener('scroll',requestRender,{passive:true});
window.addEventListener('resize',measure);window.addEventListener('pageshow',measure);
reduce.addEventListener('change',measure);
hero.addEventListener('pointermove', e=>{
  if(e.pointerType!=='mouse'||reduce.matches)return;
  mx=e.clientX/window.innerWidth-.5;my=e.clientY/vh-.5;requestRender();
});
measure();document.fonts.ready.then(measure);

// Prices and selections stay entirely in the browser.
const catalog = {
  cold: {name:'Cold Brew',group:'coffee',price:195,desc:'Indian arabica over ice with vanilla cream.',img:'cold'},
  double: {name:'Double Smash',group:'food',price:325,desc:'Two beef patties, cheddar, pickles and house sauce.',img:'burger'},
  pour: {name:'Pour Over',group:'coffee',price:175,desc:'A hot, hand-poured single cup with a bright finish.',img:'pour'},
  box: {name:'The Box',group:'food',price:549,desc:'Double Smash, fries, two dips and Cold Brew.',img:'box'},
  black: {name:'Black Cold Brew',group:'coffee',price:165,desc:'Our 18-hour cold brew served straight over ice.'},
  fries: {name:'House Fries',group:'food',price:115,desc:'Thin-cut fries with sea salt and house sauce.'}
};
const menu=$('#items'), bag=$('#bag'), basket=$('#basket'), bottom=$('#bag-bottom');
const amount=n=>'₹'+n.toLocaleString('en-IN');
const plus='<svg class="icon" aria-hidden="true"><use href="#plus"/></svg>';
function showMenu(group){
  menu.innerHTML=Object.entries(catalog).filter(([,v])=>group==='all'||group===v.group).map(([id,v])=>
    '<article class="item"><div><h3>'+v.name+'</h3><p>'+v.desc+'</p></div><strong>'+amount(v.price)+'</strong><button class="round" data-add="'+id+'" aria-label="Add '+v.name+' to bag">'+plus+'</button></article>'
  ).join('');
  $$('[data-filter]').forEach(el=>el.setAttribute('aria-pressed',String(el.dataset.filter===group)));
  measure();
}
showMenu('all');
const storageKey='beanbun-bag-v1';
let cart={};
try{
  const stored=JSON.parse(localStorage.getItem(storageKey)||'{}');
  for(const id of Object.keys(catalog))if(Number.isSafeInteger(stored[id])&&stored[id]>0&&stored[id]<100)cart[id]=stored[id];
}catch{}
function persist(){
  $('#bag-count').textContent=Object.values(cart).reduce((a,b)=>a+b,0);
  try{localStorage.setItem(storageKey,JSON.stringify(cart))}catch{}
}
function updateBag(){
  let total=0;
  basket.innerHTML=Object.entries(cart).map(([id,qty])=>{
    const v=catalog[id];total+=v.price*qty;
    const img=v.img?'<img alt="" class="mini '+(['box','pour'].includes(v.img)?'scene-pic':'')+'" src="assets/'+v.img+'.webp">':'';
    return '<article class="basket-row">'+img+'<div><h3>'+v.name+'</h3><div class="qty"><button data-minus="'+id+'" aria-label="'+(qty===1?'Remove ':'Decrease ')+v.name+'">−</button><span>'+qty+'</span><button data-more="'+id+'" aria-label="Increase '+v.name+'" '+(qty>=99?'disabled':'')+'>+</button></div></div><b>'+amount(v.price*qty)+'</b></article>';
  }).join('');
  if(!total){
    basket.innerHTML='<div class="empty"><svg class="icon"><use href="#bag-icon"/></svg><h3>Your bag is empty</h3><p>Start with a coffee or a burger from the menu.</p></div>';
    bottom.innerHTML='<button class="solid" data-browse>Browse menu</button>';
  }else{
    bottom.innerHTML='<div class="summary">Subtotal <b>'+amount(total)+'</b></div><p>This is a portfolio demo. No payment or real order will be made.</p><button class="solid" data-finish>Complete demo order</button><button class="alt" data-continue>Continue browsing</button>';
  }
  persist();
}
function openBag(){
  updateBag();bag.showModal();basket.scrollTop=0;
}
document.addEventListener('click',e=>{
  const btn=e.target.closest('button');if(!btn)return;
  const d=btn.dataset;
  if(d.filter)showMenu(d.filter);
  if(btn.matches('.bag-trigger'))openBag();
  if(d.add){
    cart[d.add]=Math.min(99,(cart[d.add]||0)+1);openBag();
    $('#status').textContent=catalog[d.add].name+' in bag, quantity '+cart[d.add];
  }
  if(d.minus||d.more){
    const id=d.minus||d.more;
    cart[id]+=d.minus?-1:1;
    if(cart[id]<1)delete cart[id];
    updateBag();
    $('#status').textContent=catalog[id].name+(cart[id]?' quantity '+cart[id]:' removed');
    const next=$('[data-'+(d.minus?'minus':'more')+'="'+id+'"]:not(:disabled)')||$('[data-minus="'+id+'"]')||$('[data-minus]')||$('[data-browse]');
    next?.focus({preventScroll:true});
  }
  if('finish' in d){
    cart={};persist();
    basket.innerHTML='<div class="empty"><svg width="49" height="49"><use href="#star"/></svg><h3>Demo complete!</h3><p>No order was sent and no payment was taken.</p></div>';
    bottom.innerHTML='<button class="solid" data-continue>Back to Bean &amp; Bun</button>';
    $('button',bottom).focus();
  }
  if('continue' in d)bag.close();
  if('browse' in d){bag.close();showMenu('all');location.hash='menu';$('#menu').scrollIntoView()}
});
bag.addEventListener('click',e=>{if(e.target===bag&&e.clientX<bag.getBoundingClientRect().left)bag.close()});
persist();

// Vapor trails rise from the hot surfaces. Only draw while a scene is in view.
for (const scene of $$('.has-steam')) {
  const canvas = document.createElement('canvas');
  canvas.width=220; canvas.height=240;canvas.setAttribute('aria-hidden','true');
  const ctx=canvas.getContext('2d'); if(!ctx)continue;
  scene.appendChild(canvas);
  let visible=false,frame=0,last=-100;
  const sprite=document.createElement('canvas');sprite.width=sprite.height=64;
  const c=sprite.getContext('2d'), white=c.createRadialGradient(32,32,0,32,32,32);
  white.addColorStop(0,'rgba(255,242,225,.75)');white.addColorStop(1,'rgba(255,240,215,0)');
  c.fillStyle=white;c.fillRect(0,0,64,64);
  function paint(time){
    frame=0;if(!visible || reduce.matches || document.hidden)return;
    frame=requestAnimationFrame(paint);
    if(time-last<48)return;
    last=time;
    ctx.clearRect(0,0,220,240);
    for(let plume=0;plume<3;plume++){
      for(let n=0;n<34;n++){
        const t=(time*.00021+n/34+plume*.19)%1;
        const x=65+plume*43+t*26*Math.sin(7*t-time*.0012+plume*2.1)+20*Math.sin(11*t+plume-time*.0008);
        const y=234-t*239;
        const r=12+t*37;
        ctx.globalAlpha=.057*Math.sin(t*Math.PI);
        ctx.drawImage(sprite,x-r,y-r,r*2,r*2);
      }
    }
  }
  const update=()=>{if(visible && !reduce.matches && !frame && !document.hidden)frame=requestAnimationFrame(paint)};
  new IntersectionObserver(([entry])=>{visible=entry.isIntersecting;update()}).observe(scene);
  reduce.addEventListener('change',update);
  document.addEventListener('visibilitychange',update);
}
