export const tableList=[
 {name:'Window',seats:4,starts:[750,1140]},
 {name:'Archway',seats:4,starts:[840,1260]},
 {name:'Palm nook',seats:2,starts:[780,1110,1200]},
 {name:'Chef’s table',seats:6,starts:[900,1290]},
 {name:'Private dining',seats:8,starts:[810,1080]},
 {name:'Veranda west',seats:2,starts:[720,1170]},
 {name:'Veranda east',seats:2,starts:[840,1260]},
 {name:'Garden corner',seats:2,starts:[720,1110]},
 {name:'River view',seats:2,starts:[810,1260]},
 {name:'Pavilion',seats:6,starts:[780,1170]}
]
const floorOf=id=>id<4?0:id<7?1:2
const levels=['Ground floor','First floor','Rooftop']
const DAY=86400000,MEAL=90,CLOSE=1380,FIRST=720,KEY='angara.demo.v1'
const all=Array.from({length:(CLOSE-FIRST-MEAL)/30+1},(_,i)=>FIRST+30*i)
const now=()=>new Date(Date.now()+330*60000)
const iso=d=>d.toISOString().slice(0,10)
const day=n=>iso(new Date(now().getTime()+n*DAY))
const pretty=d=>new Date(d+'T12:00:00Z').toLocaleDateString('en-IN',{timeZone:'UTC',day:'numeric',month:'short',weekday:'short'})
const label=d=>d===day(0)?'Today':d===day(1)?'Tomorrow':pretty(d)
export const formatTime=t=>(Math.floor(t/60)%12||12)+':'+String(t%60).padStart(2,'0')+(t>=720?' pm':' am')
const arrival=d=>all.filter(t=>d>day(0)||(d===day(0)&&t>now().getUTCHours()*60+now().getUTCMinutes()))
export function initialSlot(){
 const date=arrival(day(0)).includes(1170)?day(0):day(1)
 return {date,time:1170,label:label(date)}
}
const methods=['UPI','Card','Pay at restaurant']
let memory=[],local=true
function records(){
 if(local)try{
 let items=JSON.parse(localStorage.getItem(KEY)||'[]')
 return items.filter(r=>r&&/^AG[0-9A-F]{6}$/.test(r.ref)&&/^\d{4}-\d\d-\d\d$/.test(r.date)&&Number.isInteger(r.id)&&tableList[r.id]&&Number.isInteger(r.guests)&&r.guests>0&&r.guests<=tableList[r.id].seats&&all.includes(r.time)&&[0,1,2].includes(r.method))
 }catch{local=false}
 return memory
}
function save(items){
 memory=items
 if(local)try{localStorage.setItem(KEY,JSON.stringify(items))}catch{local=false}
}
export function availability(date,time){
 const saved=records().filter(b=>b.date===date)
 return tableList.map((table,i)=>{
 let starts=table.starts.concat(saved.filter(b=>b.id===i).map(b=>b.time))
 let can=t=>!starts.some(s=>s<t+MEAL&&t<s+MEAL)
 let free=can(time),next=all.find(t=>t>time&&can(t)),active=starts.some(s=>s<=time&&s+MEAL>time)
 return {free,next,active}
 })
}
const dialog=document.getElementById('booking'),page=document.getElementById('bookPage')
const get=s=>page.querySelector(s)
let state,step
const heading=(title,sub='Demo reservation')=>'<div class="eyebrow">'+sub+'</div><h2 id="bookingTitle">'+title+'</h2>'
const option=(val,txt,current)=>'<option value="'+val+'" '+(current===val?'selected':'')+'>'+txt+'</option>'
function display(html){
 page.innerHTML=html
 if(!dialog.open)dialog.showModal()
 dialog.scrollTop=0
 get('h2').tabIndex=-1;get('h2').focus({preventScroll:true})
}
const announce=()=>window.dispatchEvent(new CustomEvent('slotchange',{detail:{time:state.time,date:state.date,label:label(state.date)}}))
export function book(id,slot,floor=0){
 const base=arrival(slot.date).includes(slot.time)?slot:initialSlot()
 state={...base,id,floor:id===null?floor:floorOf(id),guests:2,method:0}
 edit()
}
function edit(){
 step='edit'
 let days=Array.from({length:31},(_,i)=>day(i)).filter(d=>arrival(d).length)
 if(!days.includes(state.date))state.date=days[0]
 if(!arrival(state.date).includes(state.time))state.time=arrival(state.date)[0]
 display(heading('Reserve a Table')+'<p>Choose a 90-minute sitting in Goa. All times are in IST.</p>'+
 '<div class="fields"><label>Date<select id="date">'+days.map(d=>option(d,d===day(0)?'Today':d===day(1)?'Tomorrow':pretty(d),state.date)).join('')+'</select></label>'+
 '<label>Arrival<select id="time"></select></label>'+
 '<label>Guests<select id="guests">'+[1,2,3,4,5,6,7,8].map(n=>option(n,n+' guest'+(n>1?'s':''),state.guests)).join('')+'</select></label></div>'+
 '<h3>Choose a table <small id="end"></small></h3><div id="bookFloors" aria-label="Choose a floor"></div><div id="tables"></div><div id="live" role="status"></div>'+
 '<div class="actions"><button class="link" id="history">My reservations</button><button class="pill" id="continue">Continue</button></div>')
 function updateTimes(){get('#time').innerHTML=arrival(state.date).map(t=>option(t,formatTime(t),state.time)).join('')}
 updateTimes()
 get('#date').onchange=e=>{state.date=e.target.value;const options=arrival(state.date);if(!options.includes(state.time))state.time=options[0];updateTimes();render()}
 get('#time').onchange=e=>{state.time=+e.target.value;render()}
 get('#guests').onchange=e=>{state.guests=+e.target.value;render()}
 get('#history').onclick=manage
 get('#continue').onclick=()=>valid()?payment():edit()
 render()
}
function valid(){
 const {id,time,date,guests}=state
 return id!==null&&guests<=tableList[id].seats&&arrival(date).includes(time)&&availability(date,time)[id].free
}
function render(){
 const {id,time,date,guests}=state,slots=availability(date,time)
 get('#end').textContent='Until '+formatTime(time+MEAL)
 get('#bookFloors').innerHTML=levels.map((n,i)=>'<button aria-pressed="'+(i===state.floor)+'">'+n+'</button>').join('')
 page.querySelectorAll('#bookFloors button').forEach((b,i)=>b.onclick=()=>{state.floor=i;state.id=null;render();page.querySelectorAll('#bookFloors button')[i].focus({preventScroll:true})})
 get('#tables').innerHTML=slots.map(({free,next,active},i)=>{
 if(floorOf(i)!==state.floor)return ''
 const t=tableList[i],fits=t.seats>=guests
 let status=free?'Available':(active?'Occupied':'Reserved')+' · '+(next?'Free '+formatTime(next):'Full tonight')
 if(!fits)status='Seats up to '+t.seats
 return '<button data-number="'+i+'" aria-pressed="'+(id===i)+'"><b>Table '+(i+1)+'</b><span>'+t.name+' · '+t.seats+' seats</span><small class="'+(fits&&free?'free':'busy')+'">'+status+'</small></button>'
 }).join('')
 page.querySelectorAll('#tables button').forEach((b,i)=>b.onclick=()=>{state.id=Number(b.dataset.number);render();page.querySelectorAll('#tables button')[i].focus({preventScroll:true})})
 let message=''
 if(id!==null){
 const {free,next}=slots[id]
 if(guests>tableList[id].seats)message=guests>6?'For '+guests+' guests, choose Table 5 on the first floor.':'Select a larger table for '+guests+' guests.'
 else if(!free){
 const nextDay=iso(new Date(Date.parse(date)+DAY))
 const future=next||arrival(nextDay).find(t=>availability(nextDay,t)[id].free)
 message='Table '+(id+1)+' is booked for part of this sitting. '+(future&&((next||nextDay<=day(30)))?'<button id="jump">Choose '+(next?'':pretty(nextDay)+' at ')+formatTime(future)+'</button>':'Please select another table or date.')
 }else message='Table '+(id+1)+' · '+pretty(date)+' · '+formatTime(time)+' – '+formatTime(time+MEAL)
 }else message=guests>6?'For '+guests+' guests, choose Table 5 on the first floor.':'Select a table to continue.'
 get('#live').innerHTML=message
 if(get('#jump'))get('#jump').onclick=()=>{
 if(!slots[id].next)state.date=iso(new Date(Date.parse(date)+DAY))
 state.time=slots[id].next||arrival(state.date).find(t=>availability(state.date,t)[id].free)
 edit()
 }
 get('#continue').disabled=!valid()
 announce()
}
const summary=b=>'<small>'+levels[floorOf(b.id)]+'</small><b>Table '+(b.id+1)+' · '+tableList[b.id].name+'</b><p>'+pretty(b.date)+' · '+formatTime(b.time)+' – '+formatTime(b.time+MEAL)+' IST<br>'+b.guests+' guest'+(b.guests>1?'s':'')+'</p>'
const reference=b=>'<small>'+b.ref+' · '+(b.method===2?methods[2]:'₹500 simulated deposit · '+methods[b.method])+'</small>'
function payment(){
 step='pay'
 display(heading('Payment','Dine-in · Demo')+'<div class="receipt">'+summary(state)+'</div><h3>Payment method</h3><div class="payment">'+methods.map((m,i)=>'<label><input type="radio" name="method" value="'+i+'" '+(state.method===i?'checked':'')+'><span>'+m+'<small>'+(i===2?'No deposit today':'₹500 simulated table deposit')+'</small></span></label>').join('')+'</div><div class="notice">Demo only. No money will be charged or payment details collected.</div><div class="actions"><button class="link" id="edit">Edit booking</button><button class="pill" id="confirm"></button></div>')
 const confirm=get('#confirm')
 function change(){state.method=+get('input:checked').value;confirm.textContent=state.method===2?'Confirm demo booking':'Simulate ₹500 payment'}
 get('.payment').onchange=change;change()
 get('#edit').onclick=edit
 confirm.onclick=()=>{
 if(!valid()){edit();get('#live').textContent='That sitting is no longer available. Choose another time.';return}
 const b={...state,ref:'AG'+Array.from(crypto.getRandomValues(new Uint8Array(3)),n=>n.toString(16).padStart(2,'0')).join('').toUpperCase()}
 save([...records(),b]);announce();step='done'
 display(heading('Table reserved','Demo confirmation')+'<div class="receipt">'+summary(b)+reference(b)+'</div><p class="notice">This booking is simulated and saved '+(local?'in this browser':'until you leave this page')+'. No real table was booked and no money was charged.</p><div class="actions"><button class="link" id="history">My reservations</button><button class="pill" id="done">Done</button></div>')
 get('#done').onclick=()=>dialog.close();get('#history').onclick=manage
 }
}
export function manage(msg=''){
 step='history'
 const list=records().sort((a,b)=>a.date.localeCompare(b.date)||a.time-b.time)
 display(heading('My reservations','On this device')+(typeof msg==='string'&&msg?'<p role="status">'+msg+'</p>':'')+(list.length?list.map((b,i)=>'<div class="receipt">'+summary(b)+reference(b)+'<button class="link cancel" style="margin-top:14px" data-index="'+i+'">Cancel reservation</button></div>').join(''):'<p>No demo reservations on this device.</p>')+'<button class="pill" id="new">Reserve a Table</button>')
 page.querySelectorAll('.cancel').forEach(btn=>btn.onclick=()=>{
 const b=list[+btn.dataset.index]
 display(heading('Release this table?')+'<div class="receipt">'+summary(b)+reference(b)+'</div><div class="actions"><button class="link" id="keep">Keep booking</button><button class="pill" id="cancel">Yes, cancel</button></div>')
 get('#keep').onclick=()=>manage()
 get('#cancel').onclick=()=>{save(records().filter(r=>r.ref!==b.ref));manage('Booking cancelled. Table '+(b.id+1)+' is free again.')}
 })
 get('#new').onclick=()=>book(null,initialSlot())
}
window.addEventListener('storage',e=>{if(e.key===KEY&&dialog.open){if(step==='edit')render();if(step==='history')manage()}})
