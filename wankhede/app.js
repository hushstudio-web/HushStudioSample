const $=q=>document.querySelector(q), $$=q=>[...document.querySelectorAll(q)]
const icon=id=>'<svg aria-hidden="true"><use href="#i-'+id+'"/></svg>', flag=code=>'<img alt="" src="assets/'+code+'.svg">'
const btn=(id,label,style='glass')=>'<button class="btn '+style+'" id="'+id+'">'+label+'</button>'
const money=n=>'₹'+n.toLocaleString('en-IN')
const fixtures=[['Sat, 23 Jan 2027','7:00 PM','1st T20I'],['Mon, 25 Jan 2027','7:00 PM','2nd T20I'],['Wed, 27 Jan 2027','7:00 PM','3rd T20I']]
const stands=[
 ['North Stand',1200,'Behind the bowler’s arm'],
 ['Sunil Gavaskar',1800,'Diagonal view from the east'],
 ['Vithal Divecha',1500,'Square of the wicket'],
 ['MCA Pavilion',3200,'Elevated pavilion view'],
 ['Grand Stand',4500,'End-on view of both wickets'],
 ['Garware Pavilion',3000,'Elevated view from the south'],
 ['Vijay Merchant',1800,'Side-on view of the pitch'],
 ['Sachin Tendulkar',2400,'Diagonal view from the west']
]
const mode=$('#viewer'), dlg=$('#modal'), sheet=$('#sheet'), home=$('#home')
let match=0,stand=0,view='home',selected=[],preview=0,model,tickets=[],tipTimer,inFlight=false,fx=0
try{let saved=JSON.parse(localStorage.getItem('pitchside-v2')||'[]');if(Array.isArray(saved)) tickets=saved.filter(t=>Number.isInteger(t.m)&&fixtures[t.m]&&Number.isInteger(t.s)&&stands[t.s]&&/^PS-[0-9A-Z]{6}$/.test(t.id)&&Array.isArray(t.a)&&t.a.length&&t.a.every(n=>Number.isInteger(n)&&n>=0&&n<48))}catch{}
function title(m,expand=false){return '<span class="teams">'+flag('in')+'India <b>vs</b> '+flag('au')+'Australia'+(expand?icon('down'):'')+'</span><span class="when">'+icon('calendar')+fixtures[m][0]+'<i></i>'+icon('time')+fixtures[m][1]+' IST</span>'}
function setMatch(m){match=m;$('#fixture').innerHTML=title(match,true);$('#fixture').title='Change demo fixture'}
setMatch(0)
function message(s){let e=$('#notice');e.textContent=s;e.classList.add('show');clearTimeout(tipTimer);tipTimer=setTimeout(()=>e.classList.remove('show'),2850)}
function dialog(heading,body,kicker='Demo booking'){
 sheet.innerHTML='<div class="top"><div><span class="overline">'+kicker+'</span><h2 id="dialogTitle">'+heading+'</h2></div><button class="round" aria-label="Close" id="close">'+icon('close')+'</button></div>'+body
 $('#close').onclick=()=>dlg.close()
 if(!dlg.open)dlg.showModal();else $('#close').focus()
 dlg.scrollTop=0
}
dlg.onclick=e=>{if(e.target===dlg)dlg.close()}
$('.scenes').onclick=e=>{
 let n=$$('.scenes button').indexOf(e.target.closest('button'))
 if(n<0)return
 $$('.scene').forEach((im,i)=>{im.classList.toggle('active',i===n);$$('.scenes button')[i].setAttribute('aria-pressed',i===n)})
}
$('#about').onclick=()=>dialog('About this demo','<p>Explore Wankhede Stadium in Mumbai, choose a stand and look around from your seat before booking.</p><p>The 3D model and images are illustrations. Fixtures, seating, availability and prices are simulated. Demo tickets stay in this browser and cannot be used for entry.</p>'+btn('done','Got it','gold'),'Pitchside')
sheet.addEventListener('click',e=>{if(e.target.closest('#done'))dlg.close()})
$('#fixture').onclick=()=>{
 dialog('Choose a match',fixtures.map((f,i)=>'<button class="row fixture '+(match===i?'active':'')+'"><span><span class="overline">'+f[2]+'</span>'+title(i)+'</span>'+(i===match?icon('check'):'')+'</button>').join('')+'<p class="small">Sample fixtures for the Wankhede ticketing demo.</p>')
 $$('.fixture').forEach((b,i)=>b.onclick=()=>{setMatch(i);dlg.close()})
}
const exp=$('#expand')
if(!document.fullscreenEnabled)exp.hidden=true
exp.onclick=async()=>{try{if(document.fullscreenElement)await document.exitFullscreen();else await document.documentElement.requestFullscreen()}catch{message('Fullscreen is unavailable in this browser.')}}
document.addEventListener('fullscreenchange',()=>{exp.innerHTML=icon(document.fullscreenElement?'shrink':'expand');exp.setAttribute('aria-label',document.fullscreenElement?'Exit fullscreen':'Enter fullscreen')})
let audio,on=false
$('#sound').onclick=async()=>{
 try{
 if(!audio){
  audio=new AudioContext()
  const rate=audio.sampleRate,buf=audio.createBuffer(2,rate*7,rate)
  for(let c=0;c<2;c++){
   const a=buf.getChannelData(c);let n=0,bass=0
   for(let i=0;i<a.length;i++){
    let rnd=Math.random()-.5,phase=i/a.length*6.283185
    bass=bass*.972+rnd*.028;n=n*.74+rnd*.26
    a[i]=(bass*.98+n*.15)*(.65+.23*Math.sin(phase*2)+.1*Math.sin(phase*5+c))
   }
  }
  let src=audio.createBufferSource();src.buffer=buf;src.loop=true;src.connect(audio.destination);src.start()
 }
 on=!on;if(on)await audio.resume();else await audio.suspend()
 let control=$('#sound');control.innerHTML=icon(on?'sound':'silent');control.setAttribute('aria-pressed',on);control.setAttribute('aria-label','Turn stadium sound '+(on?'off':'on'))
 }catch{message('Audio is unavailable on this device.')}
}

const markers=$('#markers'), step=$('#step'), tray=$('#tray'), look=$('#look')
const seatName=n=>String.fromCharCode(65+Math.floor(n/8))+(1+n%8)
const list=a=>a.map(seatName).join(', ')
const booked=i=>tickets.some(t=>t.s===stand&&match===t.m&&t.a.includes(i))||((i*37+13*stand+match*7+3)%47)<9
const states=()=>Array.from({length:48},(_,i)=>booked(i)?1:selected.includes(i)?2:0)
const clamp=(n,a,b)=>Math.max(a,Math.min(n,b))
const isPhone=()=>mode.clientWidth<=700
let markList=[]
function place(points){
 const w=mode.clientWidth,h=mode.clientHeight,phone=isPhone()
 if(view==='seats'){
  markList.forEach((b,i)=>{
   let p=points[i]
   if(!p)return
   b.style.left=p[0]+'px';b.style.top=p[1]+'px'
   b.style.width=(.64*p[2])+'px';b.style.height=(.75*p[2])+'px'
  })
 }else if(view==='map'){
  let boxes=[]
  markList.forEach((b,i)=>{
   let p=points[i]
   if(!p)return
   const width=b.offsetWidth,height=b.offsetHeight
   let x=clamp(p[0],width/2+5,w-width/2-5),y=clamp(p[1],phone?185:116,h-(phone?218:100))
   if(!phone&&x+width*.5>w*.95-44&&Math.abs(y-h/2)<100)x=w*.95-56-width/2
   boxes.push({x,y,width,height})
  })
  // Keep targets separated even when the stadium is tilted or rotated.
  for(let pass=0;pass<12;pass++)for(let i=0;i<boxes.length;i++){
   let a=boxes[i]
   for(let b of boxes.slice(i+1)){
    let ox=(a.width+b.width)/2+6-Math.abs(a.x-b.x),oy=(a.height+b.height)/2+6-Math.abs(a.y-b.y)
    if(ox<=0||oy<=0)continue
    if(ox<oy*.85){let push=(a.x<b.x?-1:1)*ox/2;a.x+=push;b.x-=push}
    else{let push=(a.y<b.y?-1:1)*oy/2;a.y+=push;b.y-=push}
   }
   a.x=clamp(a.x,a.width/2+5,w-a.width/2-5);a.y=clamp(a.y,phone?174:104,h-(phone?211:90))
  }
  boxes.forEach((a,i)=>{markList[i].style.left=a.x+'px';markList[i].style.top=a.y+'px'})
 }
}
function changeStand(s){
 stand=s;selected=[];dlg.close();show('seats')
}
function standList(){
 dialog('Choose a stand',stands.map(([name,price,detail],n)=>'<button class="row stand"><span><strong>'+name+'</strong><span style="display:block;font-size:.87rem;color:var(--pale);margin-top:.22rem">'+detail+'</span></span><b class="price">'+money(price)+'</b></button>').join(''),'Demo price per seat')
 $$('.stand').forEach((b,i)=>b.onclick=()=>changeStand(i))
}
function setHeading(over,heading,copy,backLabel,back){
 step.innerHTML='<div><span class="overline">'+over+'</span><h2>'+heading+'</h2>'+(copy?'<p>'+copy+'</p>':'')+'</div>'+btn('back',backLabel)
 $('#back').onclick=back
}
function setTray(){
 if(view==='seats'){
  let n=selected.length
  tray.innerHTML=(n?'<div class="cost"><span>'+list(selected)+'</span> · <strong>'+money(stands[stand][1]*n)+'</strong></div>':'<div class="legend"><i class="swatch" style="background:#1863bc"></i>Available<i class="swatch" style="background:#576170"></i>Taken<i class="swatch" style="background:var(--gold)"></i>Selected</div>')+
   '<div class="actions">'+btn('see',icon('eye')+'Seat view')+btn('review','Review booking','gold')+'</div>'
  $('#see').disabled=$('#review').disabled=!n
  $('#see').onclick=()=>{preview=selected.at(-1);show('pov')}
  $('#review').onclick=review
 }else if(view==='pov'){
  tray.innerHTML='<div class="detail"><div><span class="overline">'+stands[stand][0]+'</span><h2>Row '+seatName(preview)[0]+' · Seat '+seatName(preview)[1]+'</h2></div></div><div class="actions">'+(selected.length>1?btn('nextSeat','Next seat'):'')+btn('review','Review booking','gold')+'</div>'
  if($('#nextSeat'))$('#nextSeat').onclick=()=>{preview=selected[(selected.indexOf(preview)+1)%selected.length];show('pov')}
  $('#review').onclick=review
 }else{
  let isMap=view==='map'
  tray.innerHTML='<div class="hint">'+icon('drag')+'Drag to rotate'+(isPhone()?'':' · Scroll to zoom')+'</div><div class="actions">'+(isMap?btn('tour','3D tour')+btn('choose','List stands','gold'):btn('choose','Choose a stand','gold'))+'</div>'
  $('#choose').onclick=isMap?standList:()=>show('map')
  if(isMap)$('#tour').onclick=()=>show('tour')
 }
}
function toggleSeat(i){
 if(booked(i))return
 if(selected.includes(i))selected=selected.filter(v=>v!==i)
 else if(selected.length===6){message('You can select up to 6 seats.');return}
 else selected.push(i)
 markList[i].setAttribute('aria-pressed',selected.includes(i))
 model.update(states());setTray()
}
function controls(){
 inFlight=false
 look.hidden=view==='seats'
 if(view==='map'||view==='tour'){
  const map=view==='map'
  setHeading('Wankhede Stadium',map?'Choose a stand':'Stadium tour',map?'Demo prices per seat':'Explore the ground in 3D','Home',goHome)
  if(map){
   markers.innerHTML=stands.map(([name,price])=>'<button class="mark"><span class="titleblock"><b>'+name+'</b><span>'+money(price)+'</span></span></button>').join('')
   markList=$$('.mark')
   markList.forEach((b,i)=>b.onclick=()=>changeStand(i))
  }
 }else if(view==='seats'){
  setHeading('Select seats · Up to 6',stands[stand][0],money(stands[stand][1])+' per seat · Demo','Stands',()=>show('map'))
  markers.innerHTML=states().map((v,i)=>'<button class="seat" aria-label="Row '+seatName(i)[0]+', seat '+seatName(i)[1]+(v===1?', unavailable':'')+'" aria-pressed="'+(v===2)+'" '+(v===1?'disabled':'')+'>'+(v===1?'×':seatName(i))+'</button>').join('')
  markList=$$('.seat');markList.forEach((b,i)=>b.onclick=()=>toggleSeat(i))
 }else{
  setHeading('360° seat view','Drag to look around','Simulated view','Seats',()=>show('seats'))
 }
 setTray()
}
const city=new Image()
city.src='assets/city.webp'
const prepare=async()=>{
 const {createModel}=await import('./stadium.js')
 await Promise.all([$('.scene').decode(),city.decode()])
 return createModel($('#field'),[...$$('.scene'),city],place)
}
let ready
const initialize=()=>ready??=prepare()
window.addEventListener('load',()=>setTimeout(()=>initialize().catch(()=>{ready=null}),700))
async function show(next){
 if(inFlight)return
 if(!model){
  inFlight=true
  try{
   model=await initialize()
  }catch(e){inFlight=false;ready=null;console.error(e);message('Could not load the stadium. Please try again.');return}
 }
 inFlight=true
 let start=view==='home'
 view=next;mode.hidden=false;mode.dataset.view=next
 markers.innerHTML=step.innerHTML=tray.innerHTML='';markList=[];look.hidden=true
 if(start){
  home.classList.add('leaving')
  clearTimeout(fx)
  fx=setTimeout(()=>{home.hidden=true;home.classList.remove('leaving')},720)
 }
 model.change(next,stand,preview,states(),controls)
}
function goHome(){
 clearTimeout(fx);dlg.close();inFlight=false
 home.hidden=false;home.classList.remove('leaving');mode.hidden=true;selected=[];view='home'
 model?.change('home',0,0,[],()=>{})
}
$('#brand').onclick=goHome;$('#book').onclick=()=>show('map');$('#explore').onclick=()=>show('tour')
$('#zoomIn').onclick=()=>model.magnify(1.15);$('#zoomOut').onclick=()=>model.magnify(.86);$('#reset').onclick=()=>model.reset()
window.addEventListener('keydown',e=>{if(e.key==='Escape'&&!dlg.open&&!inFlight&&view!=='home'&&!document.fullscreenElement)$('#back')?.click()})
const pass=(t)=>'<div class="ticket"><div class="stub"><span class="overline">Wankhede Stadium · Mumbai</span>'+title(t.m)+'</div><div class="lines"><div>Stand<b>'+stands[t.s][0]+'</b></div><div>Seats<b>'+list(t.a)+'</b></div>'+(t.id?'<div>Demo reference<b>'+t.id+'</b></div>':'<div>Price<b>'+t.a.length+' × '+money(stands[t.s][1])+'</b></div>')+'<div class="total">Demo total<b>'+money(stands[t.s][1]*t.a.length)+'</b></div></div><div class="tag">Demo only · Not valid for entry</div></div>'
function review(){
 if(!selected.length)return
 let t={m:match,s:stand,a:selected.slice()}
 dialog('Review booking',pass(t)+'<p class="small">This simulation won’t charge you or reserve real seats.</p>'+btn('confirm','Confirm demo booking','gold')+btn('edit','Edit seats'))
 $('#edit').onclick=()=>{dlg.close();if(view!=='seats')show('seats')}
 $('#confirm').onclick=()=>{
  t.id='PS-'+Math.random().toString(36).slice(2,8).padEnd(6,'0').toUpperCase()
  tickets.unshift(t)
  let saved=true
  try{localStorage.setItem('pitchside-v2',JSON.stringify(tickets))}catch{saved=false}
  goHome();ticketView(t,true,saved)
 }
}
function ticketView(t,newPass=false,saved=true){
 dialog(newPass?'Demo booking confirmed':'Your demo ticket',pass(t)+'<p class="small">'+(newPass?(saved?'Saved in My tickets on this browser.':'Available until you close or reload the page.')+' No payment was taken.':'No payment or live reservation.')+'</p>'+btn('save','Download demo ticket','gold')+btn('done','Done'),'Pitchside · '+fixtures[t.m][2])
 $('#save').onclick=()=>{
  let c=document.createElement('canvas');c.width=1040;c.height=1280;let g=c.getContext('2d')
  const write=(value,x,y,size,color='#fff',weight='700')=>{g.fillStyle=color;g.font=weight+' '+size+'px DM, sans-serif';g.fillText(value,x,y,910)}
  g.fillStyle='#08162c';g.fillRect(0,0,1040,1280);g.drawImage($$('.scene')[1],0,0,1040,585)
  let fade=g.createLinearGradient(0,0,0,585);fade.addColorStop(0,'#06132a15');fade.addColorStop(.35,'#06132a22');fade.addColorStop(1,'#08162c');g.fillStyle=fade;g.fillRect(0,0,1040,585)
  write('PITCHSIDE     /     DEMO',60,88,36,'#ffd054');write('India vs Australia',60,480,85)
  write('Wankhede Stadium, Mumbai',60,552,44,'#ffd054')
  const rows=[['Match',fixtures[t.m][2]],['Date',fixtures[t.m][0]+' · '+fixtures[t.m][1]+' IST'],['Stand',stands[t.s][0]],['Seats',list(t.a)],['Demo total',money(t.a.length*stands[t.s][1])],['Reference',t.id]]
  rows.forEach(([k,v],i)=>{write(k,60,660+i*83,35,'#9db2cd','400');write(v,337,660+i*83,35)})
  g.fillStyle='#ffce50';g.fillRect(0,1160,1040,120);write('DEMO ONLY    /    NOT VALID FOR ENTRY',60,1236,42,'#09152a')
  c.toBlob(file=>{
   if(!file)return
   const url=URL.createObjectURL(file)
   dialog('Demo ticket image','<img id="ticketImage" alt="Demo ticket for '+list(t.a)+' at '+stands[t.s][0]+'" style="width:100%;display:block;border-radius:14px" src="'+url+'"><a class="btn gold" style="text-decoration:none" href="'+url+'" download="Pitchside-Demo-'+t.id+'.png">Save PNG</a><p class="small">You can also save the image above directly.</p>','Pitchside')
   dlg.addEventListener('close',()=>URL.revokeObjectURL(url),{once:true})
   sheet.querySelector('a').click()
  },'image/png')
 }
}
$('#wallet').onclick=()=>{
 if(!tickets.length){
  dialog('My tickets','<p>You haven’t made a demo booking on this device yet.</p>'+btn('firstBooking','Choose seats','gold'),'Pitchside')
  $('#firstBooking').onclick=()=>{dlg.close();if(view==='home'||view==='tour')show('map');else if(view==='pov')show('seats')}
 }else{
  dialog('My tickets',tickets.map(t=>'<button class="row saved"><span><span class="overline">'+fixtures[t.m][0]+'</span><strong>'+stands[t.s][0]+'</strong><span style="display:block;margin-top:.25rem;color:var(--pale)">'+list(t.a)+'</span></span>'+icon('ticket')+'</button>').join(''),'Demo bookings')
  $$('.saved').forEach((b,i)=>b.onclick=()=>ticketView(tickets[i]))
 }
}
