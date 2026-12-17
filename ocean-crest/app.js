const $=id=>document.getElementById(id), all=s=>document.querySelectorAll(s)
const paths={calendar:'M3 5H21V21H3ZM3 10H21M8 3V7M16 3V7',pin:'M19 10C19 15 12 22 12 22S5 15 5 10a7 7 0 1 1 14 0ZM14.5 10a2.5 2.5 0 1 1-5 0 2.5 2.5 0 1 1 5 0',cube:'M2.8 7 12 2 21.2 7V17L12 22 2.8 17ZM3 7 12 12 21 7M12 12V22M7 4.6 16.5 9.5',orbit:'M19 8C25 10 23 16 12 16S-1 10 5 8M10 13 13 16 10 19M7 12V5L12 2 17 5V12',plus:'M5 12H19M12 5V19',minus:'M5 12H19',reset:'M3 5V11H9M3 11A9 9 0 1 1 5 18',left:'M15 5 8 12 15 19',right:'M9 5 16 12 9 19',x:'M6 6 18 18M18 6 6 18',sun:'M17 12a5 5 0 1 1-10 0 5 5 0 1 1 10 0M12 1V4M12 20V23M1 12H4M20 12H23M4 4 6 6M18 18 20 20M4 20 6 18M18 6 20 4',moon:'M21 14A9 9 0 0 1 10 3 9.2 9.2 0 1 0 21 14Z',info:'M22 12a10 10 0 1 1-20 0 10 10 0 1 1 20 0M12 11V17M12 7V7.4',full:'M3 9V3H9M15 3H21V9M21 15V21H15M9 21H3V15',exit:'M9 3V9H3M15 3V9H21M21 15H15V21M3 15H9V21'}
function icon(s){return '<svg aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.65" stroke-linecap="round" stroke-linejoin="round"><path d="'+paths[s]+'"/></svg>'}
all('[data-i]').forEach(el=>el.innerHTML=icon(el.dataset.i))
let state={page:'home',block:3,number:1,floor:5,room:0,time:50,fold:false},world,loading
const rooms=['Living room','Primary suite','Kitchen','Balcony','Dining room','Guest bedroom','Bathroom']
const two=n=>String(n).padStart(2,'0')
function plan(){
 const {block,floor,number}=state
 return {type:['Garden','Terrace','Bay'][(block+number+floor)%3],ids:[1,2,3,4],unit:two(number),level:floor?'Floor '+two(floor):'Ground floor'}
}
let timer
function note(s){$('notice').hidden=false;$('notice').textContent=s;clearTimeout(timer);timer=setTimeout(()=>$('notice').hidden=true,3000)}
function setTime(v){state.time=+v;$('light').value=v;$('sunset').style.opacity=Math.min(1,v/50);$('night').style.opacity=Math.max(0,v/50-1)
let m=Math.round((v<=50?720+v*7.2:1080+(v-50)*4.8)/5)*5
$('phase').textContent=v<24?'Daylight':v<43?'Afternoon':v<61?'Golden hour':v<79?'Dusk':'Night'
$('hour').textContent=(Math.floor(m/60)%12||12)+':'+String(m%60).padStart(2,'0')+' PM'
$('light').setAttribute('aria-valuetext',$('hour').textContent);world?.time(v)}
$('light').oninput=e=>setTime(+e.target.value)
all('[data-light]').forEach(b=>b.onclick=()=>setTime(+b.dataset.light))
function options(id,vals,which,label){$(id).replaceChildren(...vals.map(n=>{let el=document.createElement('button');el.textContent=label(n);el.classList.toggle('active',state[which]===n);el.setAttribute('aria-pressed',state[which]===n);el.onclick=()=>{state[which]=n;if(which==='block')state.number=[3,4,1][n-1];update();world?.choose({...state,...plan()})};return el}))}
function update(){let u=plan()
options('blocks',[1,2,3],'block',n=>'Block '+n);options('levels',[0,1,2,3,4,5,6,7],'floor',n=>n?'0'+n:'EG')
options('units',u.ids,'number',two);$('floorName').textContent=u.level;$('unitName').textContent='Unit '+u.unit+' · '+u.type;$('bed').textContent='2 bedrooms';$('area').textContent='Concept layout'
$('pickTitle').textContent=state.fold?'Block '+state.block+' · '+u.level:state.page==='plan'?'Floor plan':'Residences'
$('openHome').textContent=state.page==='plan'?'Enter residence':'Explore floor plan'
$('roomName').textContent=rooms[state.room]
$('fold').innerHTML=icon(state.fold?'plus':'minus');$('fold').setAttribute('aria-expanded',!state.fold);$('selection').hidden=state.fold
$('summary').textContent='Block '+state.block+' · '+u.level+' · Unit '+u.unit+' · Type '+u.type
}
async function go(page,room=0){
if(document.body.classList.contains('film'))finishFilm();
let from=state.page;state.page=page;state.room=room;document.body.dataset.page=page
if(page!==from)state.fold=matchMedia('(max-width:820px)').matches&&page==='plan'
all('nav button').forEach(b=>b.classList.toggle('active',b.dataset.go===(page==='room'?'plan':page)))
$('home').hidden=page!=='home'
let explore=page!=='home'
$('stage').hidden=$('explore').hidden=!explore;$('roomsBar').hidden=page!=='room';$('picker').hidden=page==='room';$('instructions').hidden=page==='room'
update()
if(!explore){world?.stop();return}
if(!world){
note('Preparing the model…')
loading??=import('./world.js').then(m=>m.start($('stage'),$('pins'),rooms,(id)=>{if(state.page==='model'){state.block=id;state.number=[3,4,1][id-1];update();world.choose({...state,...plan()})}else go('room',id)},note))
try{world=await loading}catch(err){loading=null;go('home');note('The 3D view could not load. Please try again.');console.error(err);return}$('notice').hidden=true
if(state.page!==page)return}
world.show({...state,...plan()})
}
$('fold').onclick=()=>{state.fold=!state.fold;update();world?.resize()}
$('openHome').onclick=()=>go(state.page==='plan'?'room':'plan')
$('leaveRoom').onclick=()=>go('plan')
function cycle(step){let ids=world.rooms();go('room',ids[(ids.indexOf(state.room)+step+ids.length)%ids.length])}
$('prev').onclick=()=>cycle(-1);$('next').onclick=()=>cycle(1)
$('zoomIn').onclick=()=>world?.zoom(.82);$('zoomOut').onclick=()=>world?.zoom(1.22);$('reset').onclick=()=>world?.reset()
all('[data-go]').forEach(b=>b.onclick=()=>go(b.dataset.go))
all('[data-modal]').forEach(b=>b.onclick=()=>{$(b.dataset.modal).showModal()})
all('[data-close]').forEach(b=>b.onclick=()=>b.closest('dialog').close())
all('dialog').forEach(d=>d.onclick=e=>{if(e.target===d){let r=d.getBoundingClientRect();if(e.clientX<r.left||e.clientX>r.right||e.clientY<r.top||e.clientY>r.bottom)d.close()}})
$('date').min=new Date(Date.now()+19800000).toISOString().slice(0,10)
$('visit').onsubmit=e=>{e.preventDefault();$('request').textContent='Hello, I would like to visit the Ocean Crest concept, Dona Paula ('+$('summary').textContent+') on '+new Date($('date').value+'T12:00:00').toLocaleDateString('en-IN',{dateStyle:'long'})+' at '+$('slot').value+' IST. Could you confirm availability?';$('visit').hidden=true;$('preview').hidden=false;$('copy').textContent='Copy request'}
$('copy').onclick=async()=>{try{await navigator.clipboard.writeText($('request').textContent);$('copy').textContent='Copied'}catch{window.getSelection().selectAllChildren($('request'));$('copy').textContent='Select and copy the text'}}
$('edit').onclick=$('booking').onclose=()=>{$('visit').hidden=false;$('preview').hidden=true}
$('full').hidden=!document.fullscreenEnabled;$('full').onclick=()=>document.fullscreenElement?document.exitFullscreen():document.documentElement.requestFullscreen().catch(()=>note('Fullscreen is unavailable'))
document.onfullscreenchange=()=>{$('full').innerHTML=icon(document.fullscreenElement?'exit':'full');$('full').setAttribute('aria-label',document.fullscreenElement?'Exit fullscreen':'Enter fullscreen')}
document.onkeydown=e=>{if(document.querySelector('dialog[open]')||e.target.matches('input,select'))return;if(e.key==='Escape'&&state.page!=='home')go(state.page==='room'?'plan':'home');if(state.page==='room'&&e.key.startsWith('Arrow'))cycle(e.key==='ArrowLeft'?-1:1)}
go('home')

const guidedSteps=[{page:'model',label:'01 / 03 · Rotate the building and select a block or floor.'},{page:'plan',label:'02 / 03 · Explore the selected residence layout.'},{page:'room',label:'03 / 03 · Look around the interior and explore rooms.'}];let guidedIndex=0;function guidedShow(){let step=guidedSteps[guidedIndex];$('guidedLabel').textContent=step.label;$('guidedNext').textContent=guidedIndex===2?'Finish':'Next';go(step.page)}$('guidedStart').onclick=()=>{guidedIndex=0;$('guided').hidden=false;guidedShow()};$('guidedNext').onclick=()=>{if(guidedIndex===2){$('guided').hidden=true;go('home');return}guidedIndex++;guidedShow()};$('guidedEnd').onclick=()=>{$('guided').hidden=true};

function finishFilm(){document.body.classList.remove('film');$('filmStop').hidden=true;world?.endFilm();world?.resize()}
$('filmStart').onclick=async()=>{if(matchMedia('(prefers-reduced-motion:reduce)').matches){note('Motion is disabled in your device settings. Explore the model manually.');return}if($('filmStart').disabled)return;$('filmStart').disabled=true;try{await go('model');if(state.page!=='model'||!world)return;$('guided').hidden=true;document.body.classList.add('film');$('filmStop').hidden=false;world.resize();if(!world.film())finishFilm()}finally{$('filmStart').disabled=false}};
$('filmStop').onclick=finishFilm;document.addEventListener('ocean-film-end',finishFilm);document.addEventListener('visibilitychange',()=>{if(document.hidden&&document.body.classList.contains('film'))finishFilm();else if(!document.hidden)world?.resize()});document.addEventListener('keydown',e=>{if(e.key==='Escape'&&document.body.classList.contains('film'))finishFilm()},{capture:true});
