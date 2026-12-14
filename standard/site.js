const $=selector=>document.querySelector(selector);
const all=selector=>document.querySelectorAll(selector);
const spaces=[
 ['villa.webp','Pool terrace','The infinity pool runs along the shaded terrace.'],
 ['room-0.webp','Living room','Sliding doors open the lounge to the pool and palms.'],
 ['room-1.webp','Main bedroom','Timber screens soften the light in the upstairs suite.'],
 ['room-2.webp','Kitchen and dining','A six-seat dining table faces the stone kitchen island.'],
 ['room-3.webp','Courtyard garden','A frangipani tree shades a built-in garden bench.']
];
const viewer=$('#viewer'),contact=$('#contact');
let active=0,selected=0;
const pad=n=>String(n).padStart(2,'0');
const wrap=n=>(n+spaces.length)%spaces.length;
spaces.forEach(([file,title,caption],i)=>{
 if(i){
  const img=new Image();
  img.alt=caption;img.src=file;img.fetchPriority='low';
  img.setAttribute('aria-hidden','true');$('#slides').append(img);
 }
 const tile=document.createElement('button');
 tile.className='tile';
 tile.innerHTML='<span><img loading="lazy" alt="" src="'+file+'"></span><strong>'+title+'</strong><small>'+caption+'</small>';
 tile.addEventListener('click',()=>openGallery(i));
 $('.tiles').append(tile);
});
function slide(i,manual=true){
 if(manual)playing=false;
 const last=$('#slides .current');
 const previous=$('#slides .departing');
 if(previous)previous.classList.remove('departing');
 last.classList.add('departing');
 clearTimeout(slide.cleanup);
 slide.cleanup=setTimeout(()=>last.classList.remove('departing'),1150);
 active=wrap(i);
 all('#slides img').forEach((img,n)=>{img.classList.toggle('current',active===n);img.setAttribute('aria-hidden',active!==n)});
 $('#number').textContent=pad(active+1);
 $('.line i').style.width=(active+1)*100/spaces.length+'%';
 restartClock();
 if(!reduced.matches)$('#number').animate([{opacity:0,transform:'translateY(5px)'},{opacity:1,transform:'none'}],{duration:360,easing:'ease-out'});
 if(manual)$('#activePhoto').textContent=spaces[active][1]+', '+(active+1)+' of '+spaces.length;
}
function view(i){
 const direction=Math.sign(i-selected)||1;
 selected=wrap(i);
 if(viewer.open&&!reduced.matches){
  const frame=$('.frame');
  frame.querySelector('.outgoing')?.remove();
  const oldPhoto=$('#photo').cloneNode();
  oldPhoto.removeAttribute('id');
  oldPhoto.className='outgoing';
  oldPhoto.setAttribute('aria-hidden','true');
  frame.append(oldPhoto);
  const clip=direction>0?'inset(0 100% 0 0)':'inset(0 0 0 100%)';
  const wipe=oldPhoto.animate([{clipPath:'inset(0 0 0 0)'},{clipPath:clip}],{duration:600,easing:ease});
  wipe.onfinish=()=>oldPhoto.remove();
  wipe.oncancel=wipe.onfinish;
  const image=$('#photo');
  image.getAnimations().forEach(a=>a.cancel());
  image.animate([{transform:'scale(1.045)'},{transform:'scale(1)'}],{duration:880,easing:ease});
  rise($('figcaption div'),100,13);
 }
 const [src,title,caption]=spaces[selected];
 $('#photo').src=src;$('#photo').alt=title;
 $('#room').textContent=title;
 $('#description').textContent=caption;
 $('#position').textContent=pad(selected+1)+' / '+pad(spaces.length);
}
function openGallery(i){view(i);viewer.showModal()}
$('#see').onclick=()=>openGallery(active);
for (const [selector,step] of [['.prev',-1],['.next',1]]){
 $('.hero '+selector).onclick=()=>slide(active+step);
 $('#viewer '+selector).onclick=()=>view(selected+step);
}
document.addEventListener('keydown',e=>{
 if(contact.open)return;
 if(e.key==='Escape'&&$('#navigation').classList.contains('open')){toggleNav(false);$('.mobile').focus()}
 const step=e.key==='ArrowRight'?1:e.key==='ArrowLeft'?-1:0;
 if(!step)return;
 if(viewer.open)view(selected+step);
 else if($('.hero').getBoundingClientRect().bottom>innerHeight*.35)slide(active+step);
});
function swipe(el,change){
 let x,y;
 el.addEventListener('touchstart',e=>{x=e.touches[0].clientX;y=e.touches[0].clientY},{passive:true});
 el.addEventListener('touchend',e=>{
 const dx=e.changedTouches[0].clientX-x,dy=e.changedTouches[0].clientY-y;
 if(Math.abs(dx)>55&&Math.abs(dx)>1.8*Math.abs(dy))change(dx>0?-1:1);
 },{passive:true})
}
swipe($('#photo'),step=>view(selected+step));swipe($('.hero'),step=>slide(active+step));
function toggleNav(isOpen){$('.mobile').setAttribute('aria-expanded',isOpen);$('#navigation').classList.toggle('open',isOpen)}
$('.mobile').onclick=()=>toggleNav(!$('#navigation').classList.contains('open'));
document.addEventListener('click',e=>{if(!e.target.closest('.mobile'))toggleNav(false)});
all('[data-close]').forEach(btn=>btn.onclick=()=>btn.closest('dialog').close());
contact.onclick=e=>{const r=contact.getBoundingClientRect();if(e.target===contact&&(e.clientX<r.left||e.clientX>r.right||e.clientY<r.top||e.clientY>r.bottom))contact.close()};
const form=$('#enquiry'),date=$('#date'),phone=$('#phone');
function today(){
 const t=new Intl.DateTimeFormat('en-GB',{timeZone:'Asia/Kolkata',day:'2-digit',month:'2-digit',year:'numeric'}).format(new Date());
 return t.split('/').reverse().join('-');
}
function stage(name,title){
 for(const panel of ['review','whatsapp','enquiry'])$('#'+panel).hidden=panel!==name;
 $('#formtitle').textContent=title;
 contact.scrollTop=0;
}
function edit(){
 stage('enquiry',form.elements.mode.value==='Callback'?'Request a callback':'Plan a viewing');
 date.min=today();
}
function draft(){
 const msg=$('#draft').value.trim();
 if(msg)$('#send').href='https://wa.me/?text='+encodeURIComponent(msg);
 else $('#send').removeAttribute('href');
 $('#send').setAttribute('aria-disabled',!msg);
}
$('#draft').oninput=draft;
all('[data-enquire]').forEach(btn=>btn.onclick=()=>{
 const manner=btn.dataset.enquire;
 if(manner==='WhatsApp'){stage('whatsapp','WhatsApp enquiry');draft()}
 else{
  form.elements.mode.value=manner;
  if(btn.textContent.trim()==='Request pricing')$('#message').value='Could you share the asking price for Casa Sol?';
  edit();
 }
 contact.showModal();
});
all('[name=mode]').forEach(r=>r.onchange=edit);
phone.oninput=()=>{
 const n=phone.value.trim(),digits=n.replace(/\D/g,'');
 phone.setCustomValidity(n&&(!/^\+?[\d ()-]+$/.test(n)||digits.length<10||digits.length>15)?'Enter a phone number with 10 to 15 digits.':'')
};
form.onsubmit=e=>{
 e.preventDefault();
 date.min=today();
 if(!form.reportValidity())return;
 const day=new Intl.DateTimeFormat('en-IN',{dateStyle:'long'}).format(new Date(date.value+'T12:00:00'));
 $('.summary').textContent=[form.elements.mode.value+' · '+day,$('#name').value.trim(),phone.value.trim(),$('#message').value.trim()].filter(Boolean).join('\n');
 stage('review','Review your request');
 $('#edit').focus({preventScroll:true});
};
$('#edit').onclick=()=>{edit();$('#name').focus({preventScroll:true})};
contact.onclose=()=>{form.reset();phone.setCustomValidity('');$('.summary').textContent='';$('#draft').value=$('#draft').defaultValue;$('#send').removeAttribute('href')};

// Use the progress ring as the timer, so pausing it also pauses the tour.
const hero=$('.hero'),tour=$('#tour'),ring=$('.elapsed');
const reduced=matchMedia('(prefers-reduced-motion: reduce)');
const ease='cubic-bezier(.2,.72,.24,1)';
let playing=!reduced.matches,visible=true,clock;
function syncTour(){
 const running=playing&&visible&&!document.hidden&&!contact.open&&!viewer.open&&!$('#navigation').classList.contains('open');
 const label=playing?'Pause slideshow':'Play slideshow';
 tour.title=label;
 tour.setAttribute('aria-label',label);
 tour.classList.toggle('paused',!playing);
 hero.classList.toggle('still',!running);
 if(running)clock.play();
 else clock.pause();
}
function restartClock(){
 if(clock)clock.cancel();
 clock=ring.animate([{strokeDashoffset:100},{strokeDashoffset:0}],{duration:8500,fill:'both'});
 clock.onfinish=()=>{if(playing)slide(active+1,false)};
 syncTour();
}
tour.onclick=()=>{playing=!playing;syncTour()};
document.addEventListener('visibilitychange',syncTour);
const modalWatch=new MutationObserver(syncTour);
for(const el of [contact,viewer,$('#navigation')])modalWatch.observe(el,{attributes:true,attributeFilter:['open','class']});
if('IntersectionObserver' in window){
 const watch=new IntersectionObserver(entries=>{visible=entries[0].isIntersecting;syncTour()},{threshold:0});
 watch.observe(hero);
}
restartClock();

function rise(el,delay=0,offset=26){
 if(reduced.matches)return;
 el.animate([{opacity:0,translate:'0 '+offset+'px'},{opacity:1,translate:'0 0'}],{duration:760,delay,easing:ease,fill:'backwards'});
}
if('IntersectionObserver' in window){
 const reveal=new IntersectionObserver(entries=>{
  for(const entry of entries){
   if(!entry.isIntersecting)continue;
   const el=entry.target;
   reveal.unobserve(el);
   if(reduced.matches)continue;
   if(el.matches('.tile,.split>img')){
    const delay=el.matches('.tile:nth-child(odd):not(:first-child)')&&innerWidth>760?120:0;
    const block=el.querySelector('span')||el;
    block.animate([{clipPath:'inset(0 0 90% 0)',opacity:.25},{clipPath:'inset(0 0 0 0)',opacity:1}],{duration:940,delay,easing:ease,fill:'backwards'});
    if(el.matches('.tile')){
     el.querySelector('img').animate([{scale:1.09},{scale:1}],{duration:1450,delay,easing:ease,fill:'backwards'});
     rise(el.querySelector('strong'),delay+160,18);
     rise(el.querySelector('small'),delay+240,15);
    }
   }else if(el.matches('dl')){
    Array.from(el.children).forEach((item,k)=>rise(item,100*k));
   }else rise(el,el.matches('h2,.actions')?90:0);
  }
 },{rootMargin:'0px 0px -3% 0px'});
 all('.copy>*,.split>img,#gallery>.eyebrow,#gallery>h2,.tile,.locality h2,.locality p,.locality .actions,.closing h2,.closing .actions').forEach(el=>reveal.observe(el));
}
reduced.addEventListener('change',()=>{
 playing=!reduced.matches;
 if(reduced.matches){
  document.getAnimations().forEach(a=>{if(a!==clock&&a.playState!=='finished')a.cancel()});
  $('.outgoing')?.remove();
 }
 restartClock();
});
