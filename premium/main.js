import {icon,parts} from './data.js'
const $=q=>document.querySelector(q),$$=q=>[...document.querySelectorAll(q)]
const paint=$('#paint'),ctx=paint.getContext('2d',{willReadFrequently:true}),shade=$('#shade').getContext('2d'),stage=$('#stage'),turn=$('#turn'),pins=$('#pins'),panel=$('#panel')
const colours=[['Rosso Corsa','#cb0e13'],['Nero Daytona','#202124'],['Bianco Avus','#fff'],['Blu Tour de France','#163769'],['Giallo Modena','#ffc500']]
const frames=fetch('frames.json').then(r=>r.json()),images=[],loaded=new Set(),cache=new Map()
let angle=0,current=0,selected=0,frameset,drag,shown=true,active=-1,viewer,instance=0
const order=[0,1,2,7,6,3,4,5,8,9,10,11]
function tile(i){return '<button class="part" data-part="'+i+'"><img src="parts/'+i+'.webp" alt="">'+parts[i][0]+'</button>'}
$$('[data-icon]').forEach(e=>e.innerHTML=icon(e.dataset.icon))
$('#tray').innerHTML=order.slice(0,8).map(tile).join('')
$('#colours').innerHTML=colours.map(([name,hex],i)=>'<button title="'+name+'" aria-label="'+name+'" data-color="'+i+'" style="--color:'+hex+'" aria-pressed="'+(!i)+'"></button>').join('')
async function load(i){
 const img=images[i]=new Image();img.src=i===0?'spin/f0.webp':(await import('./spin/frames.js')).default['f'+i+'.webp']
 return img.decode().then(()=>{loaded.add(i);if(angle===i)show(i)}).catch(()=>{})
}
function recolour(i){
 const image=images[i],w=image.width,h=image.height
 if(!selected)return image
 const key=i+':'+selected
 if(cache.has(key))return cache.get(key)
 let c=document.createElement('canvas');c.width=w;c.height=h
 let context=c.getContext('2d',{willReadFrequently:true});context.drawImage(image,0,0)
 let im=context.getImageData(0,0,w,h),a=im.data
 const mult=[[1,0,0],[.16,.17,.19],[1.21,1.22,1.23],[.11,.33,.78],[1.21,.901,.06]][selected]
 for(let j=0;j<a.length;j+=4){
 let r=a[j],g=a[j+1],b=a[j+2],sat=r-Math.max(b,g)
 if(sat<6||g>b+.32*(r-b))continue
 let strength=Math.min(1,sat/24),base=Math.min(g,b),d=r-base
 for(let ch=0;ch<3;ch++)a[j+ch]+=(base+d*mult[ch]-a[j+ch])*strength
 }
 context.putImageData(im,0,0)
 if(cache.size>11)cache.delete(cache.keys().next().value)
 cache.set(key,c);return c
}
function show(i){
 if(!frameset||!loaded.has(i))return
 current=i
 let im=recolour(i);paint.width=im.width;paint.height=im.height;ctx.drawImage(im,0,0)
 let {ground,wheels}=frameset[i]
 shade.clearRect(0,0,1400,578)
 for(const [blur,alpha,shift] of [[29,.38,6],[12,.48,-7],[5,.4,-13]]){
 shade.beginPath();ground.forEach(([x,y])=>shade.lineTo(x*14,y*4.82+shift));shade.closePath()
 shade.fillStyle='rgba(9,10,12,'+alpha+')';shade.filter='blur('+blur+'px)';shade.fill()
 }
 for(let [x,y] of wheels){shade.beginPath();shade.ellipse(x*14,y*4.82-2,50,9,0,0,Math.PI*2);shade.fillStyle='#090a0cf0';shade.filter='blur(5px)';shade.fill()}
 shade.filter='none'
 position()
}
function position(){
 if(!frameset)return
 let i=current
 const mobile=innerWidth<=690,w=stage.clientWidth,h=stage.clientHeight
 let front=i>46||i<12,rear=i>=23&&i<=36
 let use=front?[5,4,0,2,3]:rear?[0,6,3,4,2]:[0,4,2,3,5]
 if(i>=4&&i<=10)use=[5,11,4,10]
 if(i>=27&&i<=35)use=[0,6,1,8]
 if((i>=15&&i<=22)||(i>=37&&i<=45))use=[0,7,9,3,8]
 if(mobile)use=use.filter(k=>k!==3)
 let pts=frameset[i].pts
 const minY=(mobile?$(".stats"):$(".heading")).getBoundingClientRect().bottom-stage.getBoundingClientRect().top+(mobile?24:5)
 let placed=[]
 pins.innerHTML=use.map(k=>{
 let [x,y]=pts[k],left=x<50
 let [dx,dy]=({0:[.081,-.13],4:[-.058,-.204],5:[-.158,-.183],2:[-.079,.205],7:[-.064,-.183],9:[.04,.262],3:[.09,.095],6:[.095,.127],1:[-.144,-.071],8:[.08,-.23],11:[-.115,-.23],10:[-.11,.128]})[k]
 if(i>=4&&i<=10){if(k===5)dx=-.124;if(k===4)dx=.139;if(k===11)dx=-.18;if(k===10)dx=.11}
 else if(i>=27&&i<=35){if(k===0)dx=-.17;if(k===6)dx=.145;if(k===1)dx=-.18;if(k===8)dx=.13}
 else if(i>=11&&i<=30){dx=-dx}
 if(k===2||k===3)dx=(left?-1:1)*Math.abs(dx)
 let X=x*w/100,Y=y*h/100
 dx*=w;dy*=h
 if(mobile){dy*=1.35;if(k===2)dy=h*.265}
 let mx=Math.min(w/2-27,innerWidth/2-30)
 dx=Math.max(w/2-mx-X,Math.min(w/2+mx-X,dx))
 if(dy<0)dy=Math.min(-.035*h,Math.max(dy,minY-Y))
 let d=mobile?41:53
 for(let j=0;j<4&&placed.some(([a,b])=>Math.hypot(X+dx-a,Y+dy-b)<d);j++){dx=dx<0?dx+d:dx-d;dy+=dy>0?-17:22}
 placed.push([X+dx,Y+dy])
 return '<div class="pin" style="left:'+x+'%;top:'+y+'%;--x:'+dx+'px;--y:'+dy+'px;--line:'+Math.hypot(dx,dy)+'px;--a:'+Math.atan2(dy,dx)+'rad"><span></span><button class="tooltip" data-part="'+k+'" aria-label="'+parts[k][0]+'">'+icon(k)+'</button></div>'
 }).join('')
}
function spin(i){
 angle=(Math.round(i)%48+48)%48
 for(let n=0;n<25;n++)for(let j of [(angle+n)%48,(angle+48-n)%48])if(loaded.has(j)){if(current!==j)show(j);return}
}
function paintChoice(n){
 selected=Number(n)
 $$('[data-color]').forEach((e,j)=>e.setAttribute('aria-pressed',j===selected))
 $('#colour').textContent=colours[selected][0];paint.setAttribute('aria-label','Ferrari 458 Spider in '+colours[selected][0]);show(current)
}
turn.onpointerdown=e=>{if(e.target.closest('button')||e.button!==0)return;turn.setPointerCapture(e.pointerId);drag=[e.clientX,angle]}
turn.onpointermove=e=>{if(!drag)return;let d=e.clientX-drag[0];if(Math.abs(d)>3)turn.classList.add('moving');spin(d/stage.clientWidth*49+drag[1])}
turn.onlostpointercapture=()=>{drag=null;turn.classList.remove('moving')}
turn.onkeydown=e=>{if(e.key==='ArrowRight'||e.key==='ArrowLeft'){e.preventDefault();spin(angle+(e.key==='ArrowRight'?1:-1))}}
window.addEventListener('resize',position)
function togglePins(value){
 shown=value;pins.classList.toggle('hide',!shown);pins.inert=!shown
 let b=$('[data-act=pins]');b.setAttribute('aria-label',shown?'Hide hotspots':'Show hotspots');b.setAttribute('aria-pressed',shown);b.innerHTML=icon(shown?'pin':'off')
}
function round(a,label,i=a){return '<button class="round" data-act="'+a+'" aria-label="'+label+'" title="'+label+'">'+icon(i)+'</button>'}
function rows(arr){return '<dl>'+arr.map(v=>{let [a,b]=v.split('|');return '<div><dt>'+a+'</dt><dd>'+b+'</dd></div>'}).join('')+'</dl>'}
function clear(){viewer?.dispose();viewer=null;active=-1;instance++}
function popup(title,html,cls='small',grid=false){
 clear();panel.className=cls
 panel.innerHTML='<div class="dialogtop"><h2 id="panelTitle">'+title+'</h2>'+(grid?round('all','All parts','grid'):'')+round('close','Close')+'</div>'+html
 if(!panel.open)panel.showModal()
 panel.scrollTop=0
 panel.querySelector('[data-act=close]').focus({preventScroll:true})
}
panel.onclose=clear
panel.onclick=e=>{if(e.target===panel){const b=panel.getBoundingClientRect();if(e.clientX<b.left||e.clientX>b.right||e.clientY<b.top||e.clientY>b.bottom)panel.close()}}
function list(title,html){popup(title,'<div class="list">'+html+'</div>')}
async function inspect(k){
 let full=k===-2,p=parts[k]
 const screen='<div class="view"><canvas id="viewer" aria-label="Interactive 3D '+(full?'car':p[0])+'" tabindex="0"></canvas><div class="tools"><span>Drag to rotate</span>'+round('minus','Zoom out')+round('plus','Zoom in')+round('recenter','Reset model','reset')+'</div></div>'
 if(full)popup('Ferrari 458 Spider',screen,'full')
 else popup(p[0],'<div class="detail">'+screen+'<div class="details"><div class="kicker">458 Spider</div><h3>'+p[1]+'</h3><p>'+p[2]+'</p>'+rows(p.slice(3))+'<small>Illustrative 3D model</small><div class="switch"><button data-act="prev">Previous part</button><button class="primary" data-act="next">Next part</button></div></div></div>','detailpanel',true)
 active=k;let run=instance
 const el=$('#viewer')
 const {start}=await import('./viewer.js')
 if(instance!==run)return
 viewer=start(el,k,selected,()=>{let n=current;return {frame(t){let i=(n+Math.round(t*48/(2*Math.PI))+48000)%48;return recolour(loaded.has(i)?i:n)}}})
}
const driveButton='<button class="primary" data-act="drive">Book a test drive</button>'
const actions={
 home(){panel.close();spin(0);togglePins(true);paintChoice(0);window.scrollTo(0,0)},
 pins:()=>togglePins(!shown),reset(){spin(0);togglePins(true)},orbit(){inspect(-2)},close:()=>panel.close(),next:()=>inspect(order[(order.indexOf(active)+1)%12]),prev:()=>inspect(order[(order.indexOf(active)+11)%12]),
 plus(){viewer?.zoom(1.16)},minus(){viewer?.zoom(.86)},recenter(){viewer?.reset()},
 menu(){list('Menu','<div class="menulist"><button data-act="home">Showroom</button><button data-act="all">Parts explorer</button><button data-act="specs">Specifications</button><button data-act="credits">Model credits</button></div>')},
 all(){popup('Parts explorer','<div class="list gallery">'+order.map(tile).join('')+'</div>','wide')},
 specs(){list('Specifications','<div class="kicker">Ferrari</div><h3>458 Spider</h3>'+rows(['Engine|4,499 cc V8','Power|570 CV at 9,000 rpm','Torque|540 Nm at 6,000 rpm','0–100 km/h|Under 3.4 seconds','Top speed|320 km/h','Gearbox|7-speed dual clutch','Drive|Rear-wheel drive','Wheelbase|2,650 mm','Wheels|20-inch alloy','Paint preview|'+colours[selected][0]])+driveButton)},
 drive(){
 let date=new Date();date.setDate(date.getDate()+1)
 let min=[date.getFullYear(),('0'+(date.getMonth()+1)).slice(-2),('0'+date.getDate()).slice(-2)].join('-')
 list('Book a test drive','<form><div class="kicker">Ferrari 458 Spider</div><h3>Choose a time</h3><p>This showroom is a demo. You can save your preferred time on this device. No appointment will be sent to a dealer.</p><label>Preferred date<input type="date" required min="'+min+'" value="'+min+'"></label><label class="selectBox">Preferred time<select><option>10:00 AM</option><option>12:00 PM</option><option>2:00 PM</option><option>4:00 PM</option></select></label><button type="submit" class="primary">Save test drive plan</button></form>')
 panel.querySelector('form').onsubmit=e=>{
 e.preventDefault()
 const dt=$('dialog input').value,time=$('dialog select').value,paint=colours[selected][0]
 let saved=false;try{localStorage.setItem('velorPlan',JSON.stringify({dt,time,paint}));saved=true}catch{}
 list('Test drive plan','<h3>'+(saved?'Plan saved':'Your plan')+'</h3>'+rows(['Car|Ferrari 458 Spider','Finish|'+paint,'Date|'+new Date(dt+'T12:00:00').toLocaleDateString('en-IN',{dateStyle:'medium'}),'Time|'+time])+'<p>'+(saved?'Saved on this device. ':'')+'This is a demo. No showroom booking has been made.</p><button class="primary" data-act="close">Done</button> <button style="margin-left:18px" data-act="drive">Edit plan</button>')
 }
 try{let r=JSON.parse(localStorage.getItem('velorPlan'));if(r?.dt>=min){$('dialog input').value=r.dt;$('dialog select').value=r.time}}catch{}
 },
 credits(){list('Credits &amp; sources','<p>VELOR is an independent concept showroom. It is unaffiliated with Ferrari. The finishes and individual components are illustrative.</p><p>Vehicle model adapted from <a href="https://sketchfab.com/models/57bf6cc56931426e87494f554df1dab6" target="_blank" rel="noopener">Ferrari 458 Italia</a> by vicent091036 via <a href="https://threejs.org/examples/webgl_materials_car.html" target="_blank" rel="noopener">Three.js</a> under <a href="https://creativecommons.org/licenses/by/4.0/" target="_blank" rel="noopener">CC BY 4.0</a>. We adapted the open-top model with studio lighting, new materials, brake details and paint finishes.</p><p>Vehicle data from the <a href="https://autocatalogarchive.com/wp-content/uploads/2016/05/Ferrari-458-Spider-2011.pdf" target="_blank" rel="noopener">458 Spider brochure</a>. Images of individual assemblies show their main features and are not factory drawings.</p>')}
}
document.addEventListener('click',e=>{const b=e.target.closest('button');if(!b)return;const {part,act,color}=b.dataset;if(act)actions[act]();else if(part!=null)inspect(+part);else if(color!=null)paintChoice(color)})
document.addEventListener('keydown',e=>{if(active>=0&&e.target.id!=='viewer'){if(e.key==='ArrowRight')actions.next();if(e.key==='ArrowLeft')actions.prev()}})
Promise.all([frames,load(0)]).then(([f])=>{frameset=f;show(0);let queue=Array.from({length:47},(_,i)=>i+1).sort((a,b)=>((b&-b)-(a&-a)));async function preload(){while(queue.length)await load(queue.shift())}for(let i=0;i<4;i++)preload()})

