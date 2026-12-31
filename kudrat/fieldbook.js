/* The gallery uses one timeline, including its visible progress ring. */
(() => {
 const media = matchMedia('(prefers-reduced-motion: reduce)');
 const reduced = () => media.matches || document.documentElement.hasAttribute('data-motion');
 const campaign = $('.campaign');
 if (campaign) {
  const scenes = $$('.scene'), panels = $$('.campaign-copy'), dots = $$('[data-scene]');
  const reel = $('.reel'), toggle = $('.reel-toggle'), copy = $('#campaign-title');
  const duration = 14000;
  let position = 0, progress = 0, last = 0, frame = null, visible = true;
  let paused = reduced(), touching = null, focused = false, wasReduced = reduced();
  const ring = () => dots[position].querySelector('circle');
  function tick(time) {
   if(last) progress = Math.min(1,progress+(time-last)/duration);
   last = time;
   if(progress >= 1) {
    switchTo(position+1);
    return;
   }
   ring().style.strokeDashoffset = String(1-progress);
   frame = requestAnimationFrame(tick);
  }
  function resumeIfVisible() {
   cancelAnimationFrame(frame);
   last = 0;
   const running = visible && !paused && !focused && !document.hidden && !$('dialog[open]');
   campaign.classList.toggle('hold',!running);
   reel.classList.toggle('paused',paused);
   reel.classList.toggle('running',!paused);
   toggle.setAttribute('aria-label',paused?'Play slideshow':'Pause slideshow');
   copy.setAttribute('aria-live',paused?'polite':'off');
   if(running) frame=requestAnimationFrame(tick);
  }
  function switchTo(i, manual=false) {
   ring().style.strokeDashoffset = '1';
   progress = 0;
   if(manual) paused = true;
   position = (i + scenes.length) % scenes.length;
   scenes.forEach((s,j) => {
    panels[j].hidden = j!==position;
    s.setAttribute('aria-hidden',String(j!==position));
   });
   select(dots[position],dots);
   resumeIfVisible();
  }
  // Reserve the tallest slide at this font size so content below never jumps.
  function sizeCover() {
   const box = copy.cloneNode(true);
   box.removeAttribute('id');
   box.inert=true;
   box.setAttribute('aria-hidden','true');
   box.style.cssText='position:absolute;left:0;top:0;visibility:hidden;min-height:0;pointer-events:none;width:'+copy.clientWidth+'px';
   const all = Array.from(box.children);
   all.forEach(el=>el.hidden=false);
   copy.after(box);
   copy.style.minHeight=Math.max(...all.map(el=>el.offsetHeight))+'px';
   box.remove();
  }
  const particles = $('.motes');
  for(let i=0;i<21;i++){
   const mote=document.createElement('i');
   mote.style.cssText='left:'+(2+((i*47)%95))+'%;top:'+(11+((i*31)%95))+'%;--w:'+(1.5+i%4)+'px;animation-delay:-'+(i*.87)+'s;animation-duration:'+(6.2+i%7)+'s';
   particles.append(mote);
  }
  toggle.addEventListener('click',()=>{paused=!paused;resumeIfVisible()});
  dots.forEach((b,i)=>b.onclick=()=>switchTo(i,true));
  reel.addEventListener('keydown',event=>{
   if(!['ArrowLeft','ArrowRight'].includes(event.key))return;
   event.preventDefault();
   switchTo(position+(event.key==='ArrowLeft'?-1:1),true);
   dots[position].focus({preventScroll:true});
  });
  campaign.addEventListener('touchstart',e=>{
   touching=e.touches.length===1&&!e.target.closest('a,button')?e.touches[0]:null;
  },{passive:true});
  campaign.addEventListener('touchend',e=>{
   if(!touching)return;
   const dx=e.changedTouches[0].clientX-touching.clientX,dy=e.changedTouches[0].clientY-touching.clientY;
   if(Math.abs(dx)>46&&Math.abs(dx)>Math.abs(dy)*1.8)switchTo(position+(dx<0?1:-1),true);
   touching=null;
  },{passive:true});
  campaign.addEventListener('touchcancel',()=>touching=null,{passive:true});
  copy.addEventListener('focusin',()=>{focused=true;resumeIfVisible()});
  copy.addEventListener('focusout',()=>{focused=false;resumeIfVisible()});
  document.addEventListener('visibilitychange',resumeIfVisible);
  if('IntersectionObserver' in window){
   new IntersectionObserver(entries=>{visible=entries[0].isIntersecting;resumeIfVisible()}).observe(campaign);
  }
  const changes = new MutationObserver(resumeIfVisible);
  $$('dialog').forEach(d=>changes.observe(d,{attributes:true,attributeFilter:['open']}));
  let pending;
  const onSize=()=>{cancelAnimationFrame(pending);pending=requestAnimationFrame(sizeCover)};
  const onMotion=()=>{
   if(wasReduced!==reduced()){wasReduced=reduced();paused=wasReduced;resumeIfVisible()}
   onSize();
  };
  new MutationObserver(onMotion).observe(document.documentElement,{attributes:true,attributeFilter:['data-motion','style']});
  media.addEventListener('change',onMotion);
  window.addEventListener('resize',onSize,{passive:true});
  document.fonts.ready.then(onSize);
  reel.hidden = false;
  onSize();
  resumeIfVisible();
 }
 for(const chapter of $$('.chapter')) {
  const group=chapter.querySelector('.steps'), choices=[...group.querySelectorAll('button')];
  const images=chapter.querySelectorAll('.moment'), notes=chapter.querySelectorAll('.step-text p');
  const update=i=>{
   select(choices[i],choices);
   notes.forEach((text,j)=>{
    text.hidden=j!==i;
    images[j].setAttribute('aria-hidden',String(j!==i));
   });
  };
  group.hidden=false;
  choices.forEach((b,i)=>b.addEventListener('click',()=>update(i)));
  group.addEventListener('keydown',e=>{
   if(!['ArrowLeft','ArrowRight','ArrowDown','ArrowUp'].includes(e.key))return;
   e.preventDefault();
   const advance=e.key==='ArrowRight'||e.key==='ArrowDown';
   const i=(choices.indexOf(e.target)+(advance?1:-1)+choices.length)%choices.length;
   update(i);
   choices[i].focus({preventScroll:true});
  });
 }
 const film = $('#trail-film');
 if(film){
  const video=film.querySelector('video');
  $('[data-open="trail-film"]').addEventListener('click',()=>video.play().catch(()=>{}));
  film.addEventListener('close',()=>video.pause());
 }
 // Each passage appears once. Keep anchors, deep links and keyboard navigation immediate.
 if('IntersectionObserver' in window && !reduced()){
  const enter = (el,instant=false)=>{
   if(instant) el.style.transition='none';
   el.classList.remove('waiting');
   el.classList.add('arrived');
  };
  const observer=new IntersectionObserver(entries=>entries.forEach(entry=>{
   if(!entry.isIntersecting)return;
   enter(entry.target);
   observer.unobserve(entry.target);
  }),{rootMargin:'0px 0px 2% 0px'});
  for(const el of $$('.pathways a, .portrait-pair, .profile-copy,.chapter-head,.chapter,.article,.invitation .wrap,.page-front .wrap,.partners .wrap,.notes article,.fieldgrid figure,.teamphoto,.split .portrait,.perspective,.invite .wrap,.braillebar .wrap>div')){
   const stagger=el.matches('.pathways a,.notes article,.fieldgrid figure,.braillebar .wrap>div');
   if(stagger) el.style.setProperty('--offset',(Array.from(el.parentNode.children).indexOf(el)*.09)+'s');
   if(el.getBoundingClientRect().top>window.innerHeight*.99)el.classList.add('waiting');
   observer.observe(el);
  }
  document.addEventListener('focusin',e=>{const block=e.target.closest('.waiting');if(block)enter(block,true)});
 }
 const invite=$('.invitation');
 if(invite){
  let active=false;
  const shift=()=>{
   const r=invite.getBoundingClientRect();
   if(r.top<innerHeight&&r.bottom>0)invite.style.setProperty('--drift',reduced()?'0px':((r.top+r.height/2-innerHeight/2)*.027)+'px');
   active=false;
  };
  window.addEventListener('scroll',()=>{if(!active){active=true;requestAnimationFrame(shift)}},{passive:true});
  shift();
 }
})();
