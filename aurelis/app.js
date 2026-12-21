"use strict";
const $ = selector => document.querySelector(selector);
const all = selector => [...document.querySelectorAll(selector)];
const clamp = (n,a,b) => Math.max(a,Math.min(n,b));
const pad = n => String(n).padStart(2,'0');
const url = (key,variant='')=>'media/'+key+variant+'.webp';
const reduced = matchMedia('(prefers-reduced-motion: reduce)');
const icons = {
  pin:'M20 10c0 5-8 12-8 12S4 15 4 10a8 8 0 1 1 16 0ZM15 10a3 3 0 1 1-6 0 3 3 0 0 1 6 0Z',
  expand:'M4 9V4h5m6 0h5v5M4 15v5h5m6 0h5v-5', shrink:'M9 4v5H4m11-5v5h5M4 15h5v5m6 0v-5h5',
  up:'m6 15 6-6 6 6', down:'m6 9 6 6 6-6',next:'m9 6 6 6-6 6',prev:'m15 6-6 6 6 6',
  plus:'M5 12h14M12 5v14',minus:'M5 12h14',close:'M5 5l14 14M5 19 19 5',menu:'M3 8h18M3 16h18',
  bed:'M2 20V11h20v9M2 16h20M4 11V5h16v6M7 11V8h4v3m2 0V8h4v3',
  area:'M4 9V4h5m6 0h5v5M4 15v5h5m6 0h5v-5M8 8h8v8H8z',
  water:'M2 8q2.5 2.8 5 0 2.5-2.8 5 0t5 0q2.5-2.8 5 0M2 13q2.5 2.8 5 0 2.5-2.8 5 0t5 0q2.5-2.8 5 0M2 18q2.5 2.8 5 0 2.5-2.8 5 0t5 0q2.5-2.8 5 0',
  plan:'M3 3h18v18H3zM10 3v5m0 4v9M3 13h7m0-3h5m3 0h3M16 16v5',
  tower:'M3 21h18M6 21V5l12-3v19M9 8h1m3 0h1m-5 4h1m3 0h1m-5 4h1m3 0h1',
  mouse:'M5 9a7 7 0 0 1 14 0v6a7 7 0 0 1-14 0ZM12 7v4',
  grid:'M3 3h7v7H3zM14 3h7v7h-7zM3 14h7v7H3zM14 14h7v7h-7z',
  info:'M12 11v7m0-12v.7',play:'M6 3.5v17l14-8.5z',pause:'M6 4h3v16H6zM15 4h3v16h-3z',
  hand:'M7 14V5a1.6 1.6 0 0 1 3.2 0v6-2a1.6 1.6 0 0 1 3.2 0v2-1a1.6 1.6 0 0 1 3.2 0v2-1a1.6 1.6 0 0 1 3.2 0v5q0 6-6 6h-1.5q-3 0-5-2l-5-6a1.6 1.6 0 0 1 2.5-2z',
  pan:'M12 2v20m-3-17 3-3 3 3M9 19l3 3 3-3M2 12h20M5 9l-3 3 3 3M19 9l3 3-3 3',
  eye:'M2 12Q12 -3 22 12 12 27 2 12ZM15 12a3 3 0 1 1-6 0 3 3 0 1 1 6 0Z',
  zoomin:'M17 10.5a6.5 6.5 0 1 1-13 0 6.5 6.5 0 1 1 13 0ZM15 15l6 6M7.5 10.5h6m-3-3v6',
  zoomout:'M17 10.5a6.5 6.5 0 1 1-13 0 6.5 6.5 0 1 1 13 0ZM15 15l6 6M7.5 10.5h6'
};
function icon(key){
  return '<svg aria-hidden="true" viewBox="0 0 24 24" stroke="currentColor" stroke-linecap="round" stroke-linejoin="round" stroke-width="1.6" fill="'+(['pause','play'].includes(key)?'currentColor':'none')+'"><path d="'+icons[key]+'"/></svg>';
}
all('[data-icon]').forEach(el=>el.innerHTML=icon(el.dataset.icon));
const residences = [
  {name:"Palm Residence",type:"palm",first:1,last:8,area:"1,420",beds:1,view:"Palm canopy",rooms:[
    ['Living room','palm',68,50],['Dining area','palmtable',51,22],['Kitchen','palmkitchen',77,20],
    ['Primary bedroom','palmbed',25,48],['Bathroom','palmbath',24,16],['Terrace','palmdeck',50,80]
  ]},
  {name:"Bay Residence",type:"bay",first:9,last:18,area:"2,180",beds:2,view:"Arabian Sea",rooms:[
    ['Living room','salon',47,53],['Dining area','dining',61,28],['Kitchen','kitchen',42,25],
    ['Primary bedroom','master',84,49],['En suite','bath',82,19],['Guest bedroom','guest',15,50],
    ['Guest bath','shower',15,19],['Terrace','terrace',49,80]
  ]},
  {name:"Sky Residence",type:"sky",first:19,last:26,area:"3,260",beds:3,view:"Panoramic sea",rooms:[
    ['Living room','sky',49,57],['Dining area','skytable',49,34],['Kitchen','skykitchen',49,16],
    ['Primary bedroom','suite',82,50],['En suite','skybath',81,16],['Guest bedroom','skyguest',17,57],
    ['Third bedroom','third',19,18],['Guest bath','skybath2',15,38],['Terrace','skydeck',50,83]
  ]}
];
let level=18, view='tower', room=0, busy=false, playing=false, transitionId=0;
let home=()=>residences.find(r=>r.first<=level&&level<=r.last);
const rooms=()=>home().rooms;
const facade=$('#facade'),beam=$('#beam'),world=$('#world'),modal=$('#modal');
const canvas=$('#landscape'), ctx=canvas.getContext('2d',{alpha:false});
let plate,geo;
const mobile = ()=>getComputedStyle($('.intro')).display==='none';
const fetchPhoto = (key,variant='')=>new Promise((resolve,reject)=>{
  const image=new Image();
  image.onload=()=>resolve(image);
  image.onerror=()=>reject(Error('Could not load '+key));
  image.src=url(key,variant);
});
// The tower uses a continuous photographic facade with three additional balcony modules.
// Raster placement and the floor hit regions share the same coordinates at every aspect ratio.
function draw(){
  if(view!=='tower'||!world.clientWidth||!world.clientHeight) return;
  const W=world.clientWidth,H=world.clientHeight, portrait=mobile();
  const dpi=Math.min(Math.max(1.4,devicePixelRatio),Math.max(1,3840/W),Math.max(1,3000/H));
  const bw=portrait?Math.min(.55*W,.366*H):Math.min(.216*W,.425*H);
  const mid=portrait?W*.5:W*.524;
  const top=$('header').offsetHeight+clamp(.024*H,10,38);
  const sy=(H-top)/(941+96-29),sx=bw/366, Y=v=>Math.round((top+(v-29)*sy)*dpi);
  const X=v=>Math.round((mid+(v-836)*sx)*dpi);
  const left=mid-bw/2,ht=sy*(795-55+96);
  geo={mid,beamTop:top+26*sy,bw,ht};
  Object.assign(facade.style,{top:geo.beamTop+'px',left:left+'px',width:bw+'px',height:ht+'px'});
  if(!plate)return;
  canvas.width=Math.round(W*dpi);canvas.height=Math.round(H*dpi);
  ctx.imageSmoothingEnabled=true;ctx.imageSmoothingQuality='high';
  const mx=plate.naturalWidth/1672, my=plate.naturalHeight/941;
  function tile(x,y,w,h,x0,y0,x1,y1){
    if(x1>x0&&y1>y0)ctx.drawImage(plate,x*mx,y*my,w*mx,h*my,x0,y0,x1-x0,y1-y0);
  }
  const start=portrait?Math.max(0,644-(X(644)/dpi)/sx*1.65):0;
  const end=portrait?Math.min(1672,1028+((canvas.width-X(1028))/dpi)/sx*1.45):1672;
  function strip(y,h,y0,y1,split=false){
    const a=split?654:644,b=split?1017:1028;
    tile(start,y,a-start,h,0,y0,X(a),y1);
    tile(b,y,end-b,h,X(b),y0,canvas.width,y1);
    if(!split) tile(a,y,b-a,h,X(a),y0,X(b),y1);
  }
  strip(0,20,0,Y(20));strip(20,195,Y(20),Y(215));
  strip(215,194,Y(215),Y(505),true);
  tile(654,215,363,129,X(654),Y(215),X(1017),Y(344));
  tile(654,248,363,161,X(654),Y(344),X(1017),Y(505));
  strip(409,532,Y(505),canvas.height);
}
async function exterior(){
  draw();
  plate=await fetchPhoto('tower');
  draw();
  if(!navigator.connection?.saveData){
    plate=await fetchPhoto('tower','-uhd').catch(()=>plate);
    draw();
  }
}
function setLevel(value,hover=false){
  const previous=home();
  level=clamp(value,1,26);
  if(view==='tower' && home()!==previous)room=0;
  const r=home(),f=pad(level);
  $('#num').textContent=f;$('#tagText').textContent=f;
  $('#type').textContent=r.name;$('#beds').textContent=r.beds;
  $('#size').textContent=r.area+' sq ft';$('#outlook').textContent=r.view;
  $('#shortSpecs').textContent=r.beds+' bed · '+r.area+' sq ft';
  all('.level').forEach(el=>el.textContent='Floor '+f);
  beam.style.transform='translateY('+((26-level)*100)+'%)';
  all('[data-step]').forEach(el=>el.disabled=(level===26&&el.dataset.step==='1')||(level===1&&el.dataset.step==='-1'));
  $('.floorNum').setAttribute('aria-label','Floor '+level+' of 26. Choose a floor');
  if(!hover)$('#announcer').textContent='Floor '+level+', '+r.name;
}
function floorAt(e){
  const rect=facade.getBoundingClientRect();
  return clamp(26-Math.floor(26*(e.clientY-rect.top)/rect.height),1,26);
}
let touch=null;
facade.addEventListener('pointerdown',e=>{
  if(busy||e.button!==0)return;
  facade.setPointerCapture(e.pointerId);
  touch={id:e.pointerId,y:e.clientY,dragged:false};
  setLevel(floorAt(e));
});
facade.addEventListener('pointermove',e=>{
  if(busy||view!=='tower'||(!touch&&e.pointerType==='touch'))return;
  if(touch&&Math.abs(e.clientY-touch.y)>7)touch.dragged=true;
  const target=floorAt(e);if(level!==target)setLevel(target,true);
});
facade.addEventListener('pointerup',e=>{
  if(busy||!touch||touch.id!==e.pointerId)return;
  const click=!touch.dragged;
  touch=null;setLevel(floorAt(e));if(click)navigate('plan');
});
facade.addEventListener('pointercancel',()=>touch=null);
facade.addEventListener('lostpointercapture',()=>touch=null);
let lastScroll=0;
facade.addEventListener('wheel',e=>{
  e.preventDefault();if(!busy&&e.deltaY&&performance.now()-lastScroll>95){
    lastScroll=performance.now();setLevel(level-Math.sign(e.deltaY));
  }
},{passive:false});
function stepTo(n){
  const current=rooms()[room]?.[0];
  setLevel(n);
  room=Math.max(0,rooms().findIndex(a=>a[0]===current));
  if(view==='plan')makePlan();
  if(view==='rooms'){makeThumbs();showRoom(room)}
  publishLocation();
}
function makePlan(){
  const r=home(),key=r.type+'plan';
  $('#planName').textContent=r.name;
  $('#planSpecs').textContent=r.beds+(r.beds===1?' bedroom':' bedrooms')+' · '+r.area+' sq ft';
  const model=$('#model');
  model.alt='Furnished cutaway of the '+r.name+' on floor '+level;
  if(model.dataset.key===key)return;
  model.dataset.key=key;
  model.src=url(key);
  model.srcset=url(key)+' 1670w, '+url(key,'-uhd')+' 3840w';
  model.sizes='(max-width:900px) 100vw, 65vw';
  $('#points').innerHTML=rooms().map(([name,img,x,y],i)=>
    '<button data-room="'+i+'" class="hotspot" style="left:'+x+'%;top:'+y+'%" aria-label="'+name+'">'+icon('plus')+'</button>').join('');
  $('#roomList').innerHTML=rooms().map(([name,img],i)=>
    '<button data-room="'+i+'" class="roomLink"><img src="'+url(img,'-sm')+'" alt="">'+name+icon('plus')+'</button>').join('');
  $('#planDetails').scrollTop=0;
  all('#plan [data-room]').forEach(el=>{
    function highlight(on){all('#plan [data-room]').forEach(x=>x.classList.toggle('active',on&&x.dataset.room===el.dataset.room))}
    el.onmouseenter=el.onfocus=()=>highlight(true);
    el.onmouseleave=el.onblur=()=>highlight(false);
  });
}
function makeThumbs(){
  $('#thumbs').innerHTML=rooms().map(([name,img],i)=>
    '<button class="thumb" data-room="'+i+'" title="'+name+'" aria-label="'+name+'"><img src="'+url(img,'-sm')+'" alt=""></button>').join('');
}
function warm(key){
  if(navigator.connection?.saveData)return;
  const img=new Image();img.fetchPriority='low';img.src=url(key);
}


// Room viewer. Every frame remains covered as the camera moves or zooms.
const scene=$('#scene'), photo=$('#photo');
let zoom=1.1,px=0,py=0,serial=0,timer,progress,activeImage;
let dragging=new Map(), pinchBase=0, pinchZoom=1;
function baseSize(){
  const w=scene.clientWidth,h=scene.clientHeight;
  return {w,h,bw:Math.max(w,h*16/9),bh:Math.max(h,w*9/16)};
}
function camera(){
  if(!activeImage||view!=='rooms')return;
  const {w,h,bw,bh}=baseSize(), ex=(bw*zoom-w)/2,ey=(bh*zoom-h)/2;
  px=clamp(px,-ex,ex);py=clamp(py,-ey,ey);
  activeImage.style.width=bw+'px';activeImage.style.height=bh+'px';
  activeImage.style.transform='translate3d('+(px-ex)+'px,'+(py-ey)+'px,0) scale('+zoom+')';
  $('#plus').disabled=zoom>=2.5;
  $('#minus').disabled=zoom<=1;
}
function magnify(z,x=scene.clientWidth/2,y=scene.clientHeight/2){
  if(playing)stopTour();
  const next=clamp(z,1,2.5),ratio=next/zoom;
  px=px*ratio+(x-scene.clientWidth/2)*(1-ratio);
  py=py*ratio+(y-scene.clientHeight/2)*(1-ratio);
  zoom=next;camera();
}
function dist(){
  const [a,b]=dragging.values();return Math.hypot(a.x-b.x,a.y-b.y)
}
scene.addEventListener('pointerdown',e=>{
  if(e.button!==0)return;
  stopTour();
  scene.setPointerCapture(e.pointerId);
  scene.classList.add('dragging');
  dragging.set(e.pointerId,{x:e.clientX,y:e.clientY});
  if(dragging.size===2){pinchBase=dist();pinchZoom=zoom}
});
scene.addEventListener('pointermove',e=>{
  const prev=dragging.get(e.pointerId);
  if(!prev)return;
  dragging.set(e.pointerId,{x:e.clientX,y:e.clientY});
  if(dragging.size===2&&pinchBase>0){magnify(pinchZoom*dist()/pinchBase);return}
  px+=e.clientX-prev.x;py+=e.clientY-prev.y;camera();
});
for(const ev of ['pointerup','pointercancel','lostpointercapture'])scene.addEventListener(ev,e=>{
  dragging.delete(e.pointerId);if(!dragging.size)scene.classList.remove('dragging');
});
scene.addEventListener('wheel',e=>{
  e.preventDefault();magnify(zoom*(Math.exp(-e.deltaY*.0014)),e.clientX,e.clientY);
},{passive:false});
scene.ondblclick=e=>magnify(zoom>1.35?1:1.75,e.clientX,e.clientY);
$('#plus').onclick=()=>magnify(zoom+.25);$('#minus').onclick=()=>magnify(zoom-.25);
function hideTools(hide){
  document.body.classList.toggle('clean',hide);
  $('#clean').title=hide?'Show controls':'Hide controls';
  $('#clean').setAttribute('aria-label',$('#clean').title);
}
$('#clean').onclick=()=>hideTools(!document.body.classList.contains('clean'));
const duration=6200;
function stopTour(){
  playing=false;clearTimeout(timer);progress?.cancel();
  photo.getAnimations().forEach(a=>a.cancel());
  $('#pause').innerHTML=icon('play');$('#pause').title='Play guided tour';$('#pause').setAttribute('aria-label','Play guided tour');
}
function schedule(){
  clearTimeout(timer);progress?.cancel();
  if(!playing)return;
  $('#pause').innerHTML=icon('pause');$('#pause').title='Pause guided tour';$('#pause').setAttribute('aria-label','Pause guided tour');
  progress=$('#timebar').animate([{transform:'scaleX(0)'},{transform:'scaleX(1)'}],{duration,fill:'forwards'});
  if(!reduced.matches){
    const amount=Math.min(16,Math.max(2.6,((scene.clientHeight*16/9*zoom/scene.clientWidth)-1)*25));
    const dir=room%2?1:-1;
    photo.animate([{transform:'scale(1.025) translateX('+(-dir*amount)+'%)'},{transform:'scale(1.075) translateX('+(dir*amount)+'%)'}],{duration,fill:'forwards',easing:'ease-in-out'});
  }
  timer=setTimeout(()=>{
    if(room===rooms().length-1){stopTour();return}
    showRoom(room+1);
  },duration);
}
$('#pause').onclick=()=>{
  if(playing)stopTour();
  else {playing=true;showRoom(room===rooms().length-1?0:room)}
};
async function showRoom(i){
  room=(i+rooms().length)%rooms().length;
  const token=++serial,[name,key]=rooms()[room];
  clearTimeout(timer);progress?.cancel();
  photo.getAnimations().forEach(a=>a.cancel());
  $('#roomMeta').textContent=home().name+'  /  Floor '+pad(level);
  $('#roomTitle').textContent=name;
  $('#announcer').textContent='Floor '+level+', '+name;
  const thumbList=all('.thumb');
  thumbList.forEach((el,index)=>index===room?el.setAttribute('aria-current','true'):el.removeAttribute('aria-current'));
  const strip=$('#thumbs'), el=thumbList[room];
  if(el)strip.scrollTo({left:el.offsetLeft-strip.offsetLeft-(strip.clientWidth-el.offsetWidth)/2,behavior:reduced.matches?'instant':'smooth'});
  publishLocation();
  let image;
  try{ image=await fetchPhoto(key) }catch{ image=await fetchPhoto(key,'-uhd') }
  if(token!==serial||view!=='rooms')return;
  image.alt=home().name+' — '+name;
  image.draggable=false;
  image.style.opacity='0';
  const prev=activeImage;
  photo.appendChild(image);
  activeImage=image;
  zoom=reduced.matches?1:1.11;px=0;py=0;
  if(scene.clientWidth<scene.clientHeight&&!playing){
    const focus={salon:.61,terrace:.6,suite:.36,master:.65,skydeck:.42,palm:.46,guest:.39,skyguest:.43,sky:.41,palmdeck:.54};
    px=(.5-(focus[key]||.5))*baseSize().bw*zoom;
  }
  camera();
  image.getBoundingClientRect();
  image.style.opacity=1;
  if(prev)setTimeout(()=>prev.remove(),550);
  schedule();
  warm(rooms()[(room+1)%rooms().length][1]);
  if(!navigator.connection?.saveData){
    fetchPhoto(key,'-uhd').then(large=>{
      if(token===serial&&view==='rooms')image.src=large.src;
    }).catch(()=>{});
  }
}

// Navigation between facade, furnished model and interior photographs.
function publishLocation(push=false){
  const target=view==='tower'?'#tower/'+level:'#'+view+'/'+level+(view==='rooms'?'/'+(room+1):'');
  if(location.hash===target)return;
  history[push?'pushState':'replaceState'](null,'',target);
}
function enterView(next,doPlay=false,historyNav=false){
  const changed=next!==view;
  dragging.clear();scene.classList.remove('dragging');
  stopTour();hideTools(false);
  all('main>section').forEach(s=>s.hidden=s.id!==next);
  view=next;document.body.dataset.view=view;
  all('nav button').forEach(b=>b.dataset.go===next?b.setAttribute('aria-current','page'):b.removeAttribute('aria-current'));
  if(!historyNav)publishLocation(changed);
  if(next==='rooms'){
    makeThumbs();playing=doPlay;showRoom(room);
  }else{
    ++serial;photo.replaceChildren();activeImage=null;
    if(next==='plan'){
      makePlan();$('.planBody').scrollTop=0;
      all('.active').forEach(el=>el.classList.remove('active'));
      $('#announcer').textContent='Floor '+level+', '+home().name+' floor plan';
      warm(rooms()[0][1]);
    }else {draw();$('#announcer').textContent='Tower, floor '+level;}
  }
}
async function navigate(next,doPlay=false,historyNav=false){
  if(busy&&!historyNav)return;
  if(view==='tower' && !historyNav)publishLocation();
  if(next==='rooms' && !rooms()[room])room=0;
  const id=++transitionId;
  busy=true;
  document.body.classList.add('transitioning');
  if(modal.open)modal.close();
  const tower=$('#tower');
  let fly;
  if(view==='tower'&&next!=='tower'&&!reduced.matches&&!historyNav&&geo){
    const {mid,beamTop,ht}=geo;
    const cy=beamTop+ht*(26-level+.5)/26;
    const cx=world.clientWidth/2,center=world.clientHeight/2;
    const target=next==='plan'?home().type+'plan':rooms()[room][1];
    warm(target);
    tower.classList.add('flying');
    const end='translate('+((cx-mid)*6)+'px,'+((center-cy)*6)+'px) scale(6)';
    fly=world.animate([{transform:'none',filter:'blur(0)',opacity:1},{offset:.8,opacity:1,filter:'blur(.6px)'},{transform:end,filter:'blur(2px)',opacity:0}],{duration:850,easing:'cubic-bezier(.55,.07,.35,1)',fill:'forwards'});
    await fly.finished.catch(()=>{});
    fly.cancel();
  }
  tower.classList.remove('flying');
  if(id!==transitionId)return;
  enterView(next,doPlay,historyNav);
  if(next==='tower'&&!reduced.matches&&geo&&!historyNav){
    const {mid,beamTop,ht}=geo;
    const origin=mid+'px '+(beamTop+ht*(26-level+.5)/26)+'px';
    world.animate([{transform:'scale(1.4)',opacity:.4,transformOrigin:origin},{transform:'scale(1)',opacity:1,transformOrigin:origin}],{duration:520,easing:'cubic-bezier(.2,.7,.2,1)'});

  }
  document.body.classList.remove('transitioning');busy=false;
}
function readLocation(){
  const match=location.hash.match(/^#(tower|plan|rooms)\/(\d+)(?:\/(\d+))?$/);
  setLevel(match?Number(match[2]):18);
  room=clamp((Number(match?.[3])||1)-1,0,rooms().length-1);
  navigate(match?.[1]||'tower',false,true);
}
window.addEventListener('popstate',readLocation);
function showModal(kind){
  stopTour();
  let title,content='';
  if(kind==='picker'){
    title='Select a floor';
    for(const r of [...residences].reverse()){
      content+='<div class="groupTitle">'+r.name+'<small>'+r.beds+' bed · '+r.area+' sq ft</small></div><div class="levelGrid">';
      for(let n=r.last;n>=r.first;n--){
        content+='<button data-level="'+n+'" '+(n===level?'aria-current="true"':'')+' aria-label="Floor '+n+'">'+pad(n)+'</button>';
      }
      content+='</div>';
    }
  }else if(kind==='info'){
    title='Aurelis';
    content='<p>A residential concept by HUSH Studio, imagined on the shore of Dona Paula, Goa.</p><p>The tower has three home layouts. Palm Residences occupy floors 1–8, Bay Residences 9–18, and Sky Residences 19–26.</p><p>Floor areas, views and AI-generated interiors are illustrative. Each collection shares a floor plan and a set of room views.</p><button class="primary" data-action="picker">Explore all floors</button>';
  }else{
    title='Explore';
    content=[['tower','Tower','tower'],['plan','Floor plan','plan'],['rooms','Interiors','eye'],['tour','Play guided tour','play'],['picker','All floors','grid'],['info','About Aurelis','info']].map(([id,name,symbol],i)=>'<button class="menuRow" data-'+(i<3?'go':'action')+'="'+id+'">'+icon(symbol)+name+'</button>').join('');
  }
  $('#modalTitle').textContent=title;
  $('#modalBody').innerHTML=content;
  if(!modal.open)modal.showModal();
  modal.scrollTop=0;
}
$('#close').onclick=()=>modal.close();$('#menu').onclick=()=>showModal('menu');
modal.addEventListener('click',e=>{
  if(e.target!==modal)return;const r=modal.getBoundingClientRect();
  if(e.clientX<r.left||e.clientX>r.right||e.clientY<r.top||e.clientY>r.bottom)modal.close();
});
document.addEventListener('click',e=>{
  const btn=e.target.closest('button');
  if(!btn||btn.disabled||busy)return;
  const d=btn.dataset;
  if(d.go){
    if(modal.open)modal.close();
    if(view!==d.go)navigate(d.go);
  }else if(d.action==='tour'){
    room=0;navigate('rooms',true);
  }else if(d.action)showModal(d.action);
  else if(d.step){
    stopTour();stepTo(level+Number(d.step));
  }else if(d.level){
    modal.close();stepTo(Number(d.level));
    if(view==='tower')navigate('plan');
  }else if(d.room!==undefined){
    stopTour();room=Number(d.room);
    if(view==='rooms')showRoom(room);
    else navigate('rooms');
  }else if(d.skip){stopTour();showRoom(room+Number(d.skip))}
});
document.addEventListener('keydown',e=>{
  if(modal.open||busy||e.altKey||e.ctrlKey||e.metaKey)return;
  if(e.key==='Escape'){
    if(document.body.classList.contains('clean'))hideTools(false);
    else if(view!=='tower')navigate(view==='rooms'?'plan':'tower');
  }else if(['ArrowUp','ArrowDown'].includes(e.key)){
    stopTour();stepTo(level+(e.key==='ArrowUp'?1:-1));e.preventDefault();
  }else if(view==='rooms'&&['ArrowLeft','ArrowRight'].includes(e.key)){
    stopTour();showRoom(room+(e.key==='ArrowRight'?1:-1));e.preventDefault();
  }else if(view==='tower'&&e.key==='Enter'&&!e.target.closest('button'))navigate('plan');
});
document.addEventListener('visibilitychange',()=>{if(document.hidden)stopTour()});
let resizeTicket;
function resize(){
  cancelAnimationFrame(resizeTicket);
  resizeTicket=requestAnimationFrame(()=>{if(view==='tower')draw();else if(view==='rooms')camera()});
}
window.addEventListener('resize',resize);
new ResizeObserver(resize).observe($('main'));
const fs=$('#fullscreen');
if(!document.fullscreenEnabled)fs.hidden=true;
fs.onclick=async()=>{
  try{if(document.fullscreenElement)await document.exitFullscreen();else await document.documentElement.requestFullscreen()}
  catch{fs.hidden=true}
};
document.addEventListener('fullscreenchange',()=>{
  fs.innerHTML=icon(document.fullscreenElement?'shrink':'expand');
  fs.title=document.fullscreenElement?'Exit fullscreen':'Enter fullscreen';
  fs.setAttribute('aria-label',fs.title);resize();
});
// Low filtered waves, switched on only with an explicit visitor gesture.
let audioCtx,gain,on=false;
function waves(){
  const a=audioCtx=new AudioContext();
  gain=a.createGain();gain.gain.value=0;gain.connect(a.destination);
  for(const [index,f] of [320,970].entries()){
    const noise=a.createBuffer(1,a.sampleRate*(6+index),a.sampleRate),channel=noise.getChannelData(0);
    for(let i=0;i<channel.length;i++)channel[i]=Math.random()*2-1;
    const source=a.createBufferSource(),filter=a.createBiquadFilter(),amp=a.createGain();
    source.buffer=noise;source.loop=true;filter.type='lowpass';filter.frequency.value=f;filter.Q.value=.25;
    source.connect(filter);filter.connect(amp);amp.connect(gain);source.start();
    amp.gain.value=index ? 0.07:.16;
    const lfo=a.createOscillator(),depth=a.createGain();depth.gain.value=index ? 0.047:.105;
    lfo.frequency.value=index ? 0.153:.119;lfo.connect(depth);depth.connect(amp.gain);lfo.start();
  }
}
if(!window.AudioContext)$('#sound').hidden=true;
$('#sound').onclick=async()=>{
  if(!audioCtx)waves();
  await audioCtx.resume();on=!on;
  gain.gain.setTargetAtTime(on ? 0.62:0,audioCtx.currentTime,.25);
  $('#sound').setAttribute('aria-pressed',String(on));$('#soundtext').textContent=on?'Sound on':'Sound off';
  $('#sound').setAttribute('aria-label',(on?'Disable':'Enable')+' ocean sounds');
};
readLocation();exterior();

