import {initBuilding} from './tower.js';
const $=id=>document.getElementById(id),all=s=>[...document.querySelectorAll(s)],pad=n=>String(n).padStart(2,'0'),clamp=(n,l,h)=>Math.max(l,Math.min(n,h)),reduce=matchMedia('(prefers-reduced-motion: reduce)').matches;
const paths={
 minus:'M5 12h14',plus:'M5 12h14M12 5v14',close:'m5 5 14 14M19 5 5 19',menu:'M2 8h20M2 16h20',
 expand:'M9 3H3v6m12-6h6v6M9 21H3v-6m12 6h6v-6',
 shrink:'M3 9h6V3m6 0v6h6M9 21v-6H3m12 6v-6h6',
 play:'M5 3 21 12 5 21Z',pause:'M7 4h3v16H7zM14 4h3v16h-3z',skip:'M4 5 15 12 4 19ZM19 5v14',
 reset:'M4 10a8.25 8.25 0 1 1 .5 6M4 4v6h6',
 rotate:'M9 17C-1 16-2 8 12 8S26 16 14 17m3-3-3 3 3 3M12 3v9',
 layers:'M2 8l10-5 10 5-10 5ZM2 12l10 5 10-5M2 16l10 5 10-5',
 box:'M3 7l9-5 9 5v10l-9 5-9-5ZM3 7l9 5 9-5m-9 5v10',
 building:'M2 21h20M5 21V5l10-3v19m0-13 5 2v11M9 8h2m-2 4h2m-2 4h2',
 left:'m15 5-7 7 7 7',right:'m9 5 7 7-7 7',eye:'M2 12Q12-3 22 12 12 27 2 12ZM15 12a3 3 0 1 0-6 0 3 3 0 1 0 6 0'
};
function icon(id){
 let body=id==='wave'?[5,11,16,7,14,10,4].map((h,i)=>'<path d="M'+(3+i*3)+' '+(12-h/2)+'v'+h+'"/>').join(''):'<path d="'+paths[id]+'" '+(['play','pause','skip'].includes(id)?'fill="currentColor"':'')+'/>';
 return '<svg aria-hidden="true" viewBox="0 0 24 24">'+body+'</svg>'
}
for(let button of all('[data-icon]')){button.innerHTML=icon(button.dataset.icon);if(button.ariaLabel)button.title=button.ariaLabel}
function label(b,name,id){b.setAttribute('aria-label',name);b.title=name;if(id)b.innerHTML=icon(id)}
const rooms=[
 {file:'salon',name:'Living room',short:'Living',pos:[28,59]},
 {file:'cook',name:'Kitchen',short:'Kitchen',pos:[78,57]},
 {file:'wash',name:'Bathroom',short:'Bath',pos:[49,21]},
 {file:'sleep',name:'Bedroom',short:'Bedroom',pos:[25,21]}
];
const url=k=>'media/'+k+'.webp';
let selected=6,view='exterior',room=0,moved=false,model=false,planApi,panX=0,panY=0,zoom=1,drag=null,tour=null,autoZoom;
const building=initBuilding({go:n=>{selected=n;show('plan')}});
function menu(active){
 $('drawer').hidden=!active;$('menu').setAttribute('aria-expanded',active);label($('menu'),active?'Close menu':'Menu',active?'close':'menu')
}
$('menu').onclick=()=>menu($('drawer').hidden);
document.addEventListener('pointerdown',e=>{if(!e.target.closest('#drawer,#menu')&&!$('drawer').hidden)menu(false)});
function clean(value){document.body.classList.toggle('clean',value);$('reveal').hidden=!value}
$('reveal').onclick=()=>clean(false);$('hide').onclick=()=>clean(true);
function show(target,n=0,retain=false){
 stopFilm();menu(false);clean(false);building.stop();
 view=target;document.body.dataset.scene=view;
 for(let el of all('main>section'))el.hidden=el.id!==target;
 for(let b of all('nav button')){b.classList.toggle('active',b.dataset.view===target);if(b.dataset.view===target)b.setAttribute('aria-current','page');else b.removeAttribute('aria-current')}
 if(view==='exterior'){building.reset();building.resize()}
 if(view==='plan'){if(!retain)model=false;paintPlan()}
 if(view==='room')openRoom(n);
}
all('[data-view]').forEach(b=>b.onclick=()=>show(b.dataset.view));
function paintPlan(){
 const beds=selected<=2?2:selected<=5?3:4;
 $('selection').innerHTML='Floor <b>'+pad(selected)+'</b>';
 $('planNumber').textContent='Floor '+pad(selected)+'  /  07';
 $('planName').textContent=['','', 'Garden Residence','City Residence','Sky Residence'][beds];
 $('details').textContent=beds+' bedrooms  ·  '+['','','1,860','2,420','3,180'][beds]+' sq ft';
 $('prevLevel').disabled=selected===1;$('nextLevel').disabled=selected===7;
 $('cut').src=url(beds===3?'cutaway':'plan'+beds);
 $('cut').alt='Floor '+selected+', furnished '+beds+'-bedroom apartment';
 $('markers').replaceChildren();
 rooms.forEach(({short,name,pos},idx)=>{
 let b=document.createElement('button');b.innerHTML=short+icon('plus');b.setAttribute('aria-label','Enter '+name);b.style.left=pos[0]+'%';b.style.top=pos[1]+'%';b.onclick=()=>show('room',idx);$('markers').appendChild(b)
 });
 drawPlan()
}
async function drawPlan(){
 $('render').hidden=model;$('planReset').hidden=!model;
 $('model').classList.toggle('active',model);
 $('togglePlan').innerHTML=icon(model?'layers':'box')+'<span>'+(model?'Furnished view':'Rotate plan')+'</span>';
 if(!model)return;
 try{
 planApi=await import('./plan.js');
 if(view==='plan'&&model)planApi.openModel(selected,i=>show('room',[0,3,1,2][i]))
 }catch(err){console.error(err);model=false;drawPlan()}
}
$('togglePlan').onclick=()=>{model=!model;drawPlan()};
function floorBy(step){selected=clamp(selected+step,1,7);paintPlan()}
$('prevLevel').onclick=()=>floorBy(-1);$('nextLevel').onclick=()=>floorBy(1);
rooms.forEach(({file,name},idx)=>{
 let pic=document.createElement('img');pic.alt=name;pic.className='photo';pic.src=url(file);pic.draggable=false;pic.id=file;$('gallery').appendChild(pic);
 let b=document.createElement('button');b.style.backgroundImage='url('+url(file)+')';b.innerHTML='<span>'+name+'</span>';b.setAttribute('aria-label',name);b.onclick=()=>openRoom(idx);$('choices').appendChild(b)
});
function openRoom(n){
 room=(n+rooms.length)%rooms.length;
 $('roomNumber').textContent='Floor '+pad(selected)+'   /   '+pad(room+1)+' of 04';
 $('roomTitle').textContent=rooms[room].name;
 for(let [i,b] of [...$('choices').children].entries()) {b.classList.toggle('active',i===room);b.setAttribute('aria-pressed',i===room)}
 for(let [i,b] of [...$('gallery').children].entries()) b.classList.toggle('shown',i===room);
 zoom=1;panX=panY=0;roomPosition();
 if(!reduce){autoZoom?.cancel();autoZoom=$(rooms[room].file).animate([{scale:'1.075'},{scale:'1'}],{duration:1400,easing:'cubic-bezier(.2,.65,.2,1)'})}
}
function roomPosition(){
 let pic=$(rooms[room].file),sw=innerWidth,sh=innerHeight;
 const w=Math.max(sw,sh*1.7778),h=w/1.7778;
 let a=(w*zoom-sw)/2,b=(h*zoom-sh)/2;
 panX=clamp(panX,-a,a);panY=clamp(panY,-b,b);
 pic.style.width=w+'px';pic.style.height=h+'px';pic.style.left=(sw-w)/2+'px';pic.style.top=(sh-h)/2+'px';
 pic.style.transform='translate('+panX+'px,'+panY+'px) scale('+zoom+')'
}
function enlarge(f){zoom=clamp(zoom*f,1,2.5);roomPosition()}
$('gallery').onwheel=e=>{e.preventDefault();enlarge(Math.exp(-e.deltaY*.001))};
$('gallery').onpointerdown=e=>{drag=[e.clientX,e.clientY,panX,panY];$('gallery').setPointerCapture(e.pointerId)};
$('gallery').onpointermove=e=>{if(!drag)return;panX=drag[2]+e.clientX-drag[0];panY=drag[3]+e.clientY-drag[1];roomPosition()};
$('gallery').onpointerup=$('gallery').onpointercancel=()=>drag=null;
$('gallery').ondblclick=()=>enlarge(zoom>1?.25:1.55);
$('grow').onclick=()=>enlarge(1.25);$('shrink').onclick=()=>enlarge(.8);
$('next').onclick=()=>openRoom(room+1);$('previous').onclick=()=>openRoom(room-1);
window.addEventListener('resize',()=>{if(view==='room')roomPosition()});
show('exterior')
// The guided path uses separate architectural views for the changing camera height.
const sequence=[
 ['high','Aerial view',2450,1,1.24,50,53],
 ['low','Street view',2850,1.02,1.23,50,36],
 ['urban','Residence',2150,1.1,2.3,66,40],
 ['glass','Corner window',1800,1.03,1.69,55,54],
 ['salon','Living room',4100,1,1.14,35,50],
 ['cook','Kitchen',3450,1.1,1,50,50],
 ['wash','Bathroom',3350,1,1.1,59,49],
 ['sleep','Bedroom',3800,1.12,1,44,51]
];
const shots=sequence.map(([name,alt])=>{
 const pic=new Image();pic.src=url(name);pic.className='shot';pic.alt=alt;$('shots').appendChild(pic);return pic
});
function stopFilm(){
 if(!tour)return;
 cancelAnimationFrame(tour.raf);tour=null;$('film').hidden=true;document.body.classList.remove('playing')
}
function play(first=0,last=7){
 menu(false);stopFilm();clean(false);building.stop();
 if(reduce&&first!==0){show('room',0);return}
 const steps=sequence.slice(first,last+1);
 tour={first,last,steps,i:first,start:performance.now(),paused:false,t:0,elapsed:0,length:steps.reduce((s,o)=>s+o[2],0)};
 shots.forEach(s=>s.style.opacity=0);label($('pause'),'Pause tour','pause');
 $('film').hidden=false;document.body.classList.add('playing');frame(performance.now())
}
function frame(now){
 let t=tour;if(!t)return;
 if(!t.paused)t.t+=Math.max(0,now-t.start);
 t.start=now;
 let [name,caption,duration,from,to,fx,fy]=sequence[t.i];
 const at=t.i;
 const pic=shots[at],prev=shots[at-1];
 if(!pic.naturalWidth){if(pic.complete) t.t=duration;else t.t=0}
 const p=Math.min(1,t.t/duration),fade=reduce?1:Math.min(1,t.t/620);
 if(at===2)fy=73-(selected-1)*8;
 const scale=reduce?1:from+(to-from)*(at===2||at===3?p*p:p);
 const sw=innerWidth,sh=innerHeight,w=Math.max(sw,sh*1.7778),h=w/1.7778;
 const offsetX=clamp((.5-fx/100)*w*scale*(at===2?.4+.6*p:.5),-(w*scale-sw)/2,(w*scale-sw)/2);
 const offsetY=clamp((.5-fy/100)*h*scale*(at===2?.65+.35*p:.4),-(h*scale-sh)/2,(h*scale-sh)/2);
 pic.style.width=w+'px';pic.style.height=h+'px';pic.style.left=(sw-w)/2+'px';pic.style.top=(sh-h)/2+'px';
 pic.style.transform='translate3d('+offsetX+'px,'+offsetY+'px,0) scale('+scale+')';
 pic.style.transition='none';pic.style.opacity=at===t.first?1:fade;
 if(prev&&fade>=1)prev.style.opacity=0;
 $('caption').textContent=at===2?'Floor '+pad(selected):caption;
 $('duration').firstElementChild.style.width=(100*(t.elapsed+t.t)/t.length)+'%';
 if(t.t>=duration&&!t.paused){if(!advance())return}
 t.raf=requestAnimationFrame(frame)
}
function advance(){
 if(!tour)return false;
 if(tour.i===tour.last){const n=Math.max(0,tour.last-4);show('room',n);return false}
 tour.elapsed+=sequence[tour.i][2];tour.i++;tour.t=0;tour.start=performance.now();
 shots.forEach((s,i)=>{if(i<tour.i-1)s.style.opacity=0});return true
}
function pause(){
 if(!tour)return;tour.paused=!tour.paused;tour.start=performance.now();
 label($('pause'),tour.paused?'Play tour':'Pause tour',tour.paused?'play':'pause')
}
$('tour').onclick=$('mobileTour').onclick=()=>play();$('inside').onclick=()=>play(2,4);
$('pause').onclick=pause;$('skip').onclick=advance;$('exit').onclick=()=>{if(tour.i>=4)show('room',tour.i-4);else stopFilm()};
$('shots').onclick=pause;
let audio,ambient;
$('audio').onclick=async()=>{
 if(!audio){
 const AC=window.AudioContext||window.webkitAudioContext;if(!AC)return;audio=new AC();
 const noise=audio.createBuffer(2,audio.sampleRate*7,audio.sampleRate);
 for(let side=0;side<2;side++){
 const data=noise.getChannelData(side);let prev=0;
 for(let i=0;i<data.length;i++){prev=prev*.975+(Math.random()-.5)*.042;data[i]=prev*(.9+.1*Math.sin(i/data.length*4*Math.PI))}
 }
 const source=audio.createBufferSource();source.buffer=noise;source.loop=true;
 const air=audio.createBiquadFilter();air.type='lowpass';air.frequency.value=870;
 ambient=audio.createGain();ambient.gain.value=0;source.connect(air).connect(ambient).connect(audio.destination);source.start();
 const chirp=()=>{
 if(audio.state==='running'&&$('audio').getAttribute('aria-pressed')==='true'){
 for(let j=0;j<3;j++){
 const t=audio.currentTime+j*.15,osc=audio.createOscillator(),vol=audio.createGain();
 osc.frequency.setValueAtTime(1850+Math.random()*180,t);osc.frequency.exponentialRampToValueAtTime(2910-j*90,t+.065);
 vol.gain.setValueAtTime(0,t);vol.gain.linearRampToValueAtTime(.016,t+.027);vol.gain.linearRampToValueAtTime(0,t+.115);
 osc.connect(vol).connect(ambient);osc.start(t);osc.stop(t+.12)
 }}
 setTimeout(chirp,4800+Math.random()*8100)
 };
 setTimeout(chirp,900)
 }
 await audio.resume();const on=$('audio').getAttribute('aria-pressed')!=='true';
 ambient.gain.setTargetAtTime(on?.35:0,audio.currentTime,.2);
 $('audio').setAttribute('aria-pressed',on);label($('audio'),on?'Turn off sound':'Turn on sound')
};
$('full').onclick=async()=>{try{
 if(!document.fullscreenElement)await document.documentElement.requestFullscreen();else await document.exitFullscreen()
 }catch{clean(!document.body.classList.contains('clean'))}
};
document.addEventListener('fullscreenchange',()=>{const on=document.fullscreenElement;label($('full'),on?'Exit full screen':'Full screen',on?'shrink':'expand')});
if(!document.fullscreenEnabled)label($('full'),'Hide controls','eye');
document.addEventListener('keydown',e=>{
 const k=e.key;
 if(k==='Escape'){
 if(tour)stopFilm();else if(!$('drawer').hidden)menu(false);else if(!$('reveal').hidden)clean(false);else show('exterior');return
 }
 if(tour){if(k==='ArrowRight')advance();if(k===' '&&e.target.tagName!=='BUTTON'){e.preventDefault();pause()}return}
 const offset=k==='ArrowRight'?1:k==='ArrowLeft'?-1:0;
 if(view==='room'&&offset)openRoom(room+offset);
 if(view==='plan'&&offset)floorBy(offset);
 if(view==='exterior'){
 if(offset)building.turn(offset*.18);
 if(/^[1-7]$/.test(k)){selected=Number(k);show('plan')}
 if(k==='+'||k==='=')building.zoomBy(1.2);if(k==='-')building.zoomBy(.83)
 }
});
for(let key of ['cutaway','plan2','plan4']){const src=new Image();src.src=url(key)}
document.addEventListener('visibilitychange',()=>{if(tour)tour.start=performance.now()})
