'use strict';
const $=s=>document.querySelector(s), $$=s=>[...document.querySelectorAll(s)];
const icon=name=>'<svg aria-hidden="true"><use href="#'+name+'"/></svg>';
const reduced=matchMedia('(prefers-reduced-motion: reduce)');
const money=n=>'₹'+n.toLocaleString('en-IN');
const flavours=[
 {name:'Signature tin',words:['A taste','of Goa'],desc:'Buttery salted caramel and roasted nuts, wrapped in a little piece of Goa.',tone:'#9bdeec',nut:4},
 {name:'Roast Almond',words:['Roast','Almond'],desc:'Roasted almonds meet buttery salted caramel and Madagascar Bourbon vanilla.',tone:'#b6def0',nut:4,pack:1},
 {name:'Cashew Coffee',words:['Cashew','Coffee'],desc:'Coffee, cashews and salted caramel, with a smooth vanilla finish.',tone:'#f1bac8',nut:7,pack:3},
 {name:'Country Cashew',words:['Country','Cashew'],desc:'A buttery cashew crunch with a warm hint of ginger in every bite.',tone:'#abdbca',nut:6,pack:5}
];
const stage=$('#home'),canvas=$('#model'),spinner=$('#spinner'),roll=$('#roll'),mast=$('#mast'),button=$('#discover');
const pieces=$$('.piece'),ex=$('.exhibit'),panel=$('#panel'),body=$('#panelBody'),actions=$('#actions');
let index=0,yaw=-.37,goal=yaw,anim=0,mouseX=0,mouseY=0,mx=0,my=0,depth=0,progress=0,lastY=0,loaded=false,drag=null,painted=999,swapping=false;
const rest=i=>i?-.14:-.37;
const move=(el,steps,duration,easing='cubic-bezier(.2,.77,.22,1)',delay=0)=>el.animate(steps,{duration:reduced.matches?0:duration,easing,delay:reduced.matches?0:delay,fill:'backwards'});
function staticPack(el,i,angle=-.12){packagesReady.then(()=>{if(el.isConnected)drawPack(el,i,angle)})}
function packHTML(i){return '<canvas class="mini" width="600" height="600" aria-hidden="true" data-model="'+i+'"></canvas>'}
function renderCards(){
 $('#catalog').innerHTML=flavours.slice(1).map((f,j)=>'<button class="card reveal" style="--bg:'+f.tone+';--delay:'+j*.08+'s" data-id="'+(j+1)+'"><div class="cardArt"><img alt="" src="media/bite'+f.nut+'.webp"><img alt="" src="media/bite'+j+'.webp">'+packHTML(j+1)+'</div><div class="row"><div><h3>'+f.name+'</h3><small>250 g &nbsp; · &nbsp; ₹550</small></div><span class="circle">'+icon('plus')+'</span></div></button>').join('');
 $$('.card').forEach((el,j)=>{el.onclick=()=>product(j+1);staticPack(el.querySelector('canvas'),j+1)});
 $('#dots').innerHTML=flavours.map((f,j)=>'<button aria-label="Show '+f.name+'" aria-pressed="'+(!j)+'"></button>').join('');
 $$('#dots button').forEach((b,j)=>b.onclick=()=>change(j));
}
renderCards();
let lastFrame=0;
function frame(time){
 anim=0;
 // Keep the same response time on 60 and 120 Hz displays.
 const dt=lastFrame?Math.min(60,time-lastFrame):16.67;lastFrame=time;
 const approach=ms=>reduced.matches?1:1-Math.exp(-dt/ms),damp=approach(117);
 mx+=(mouseX-mx)*damp;my+=(mouseY-my)*damp;progress+=(depth-progress)*approach(92);
 const angle=goal+(drag?0:mx*.066)-progress*2.25;
 yaw+=(angle-yaw)*approach(drag?31:110);
 const tilt=.19-my*.047+progress*.077;
 if(loaded&&(Math.abs(yaw-painted)>.0008||Math.abs(my-lastY)>.008)){
   drawPack(canvas,index,yaw,tilt);painted=yaw;lastY=my;
 }
 roll.style.transform='rotate('+((index?-8:-11)+mx*3+progress*33)+'deg)';
 ex.style.setProperty('--mx',mx*11);ex.style.setProperty('--my',my*10);
 stage.style.setProperty('--s',progress.toFixed(5));
 if(Math.abs(angle-yaw)+Math.abs(mx-mouseX)+Math.abs(my-mouseY)+Math.abs(progress-depth)>.0006)wake();else lastFrame=0;
}
function wake(){if(!anim)anim=requestAnimationFrame(frame)}
packagesReady.then(()=>{
 loaded=true;drawPack(canvas,index,yaw);wake();
 if(!reduced.matches){
  move(roll,[{scale:'.7',opacity:0,translate:'0 14%',rotate:'18deg'},{scale:'1',opacity:1,translate:'0 0',rotate:'0deg'}],1050);
  pieces.forEach((p,j)=>move(p,[{opacity:0,scale:'.35'},{opacity:1,scale:'1'}],770,undefined,75*j+140))
 }
}).catch(()=>{canvas.hidden=true;roll.innerHTML='<img class="backup" alt="TARVOTI tin" src="media/original-tin.jpg">';});
function observeScroll(){
 let y=Math.max(0,window.scrollY);
 depth=reduced.matches?0:Math.min(1,y/stage.offsetHeight);if(!y&&!drag)progress=0;wake();
 mast.classList.toggle('fixed',y>45);
 let active='';
 for(let a of $$('#mainNav a'))if($(a.hash).getBoundingClientRect().top<innerHeight*.42)active=a.hash;
 if(y+innerHeight>=document.documentElement.scrollHeight-5)active='#contact';
 $$('#mainNav a').forEach(a=>a.classList.toggle('active',a.hash===active))
}
addEventListener('scroll',observeScroll,{passive:true});addEventListener('resize',observeScroll);observeScroll();
stage.addEventListener('pointermove',ev=>{
 if(reduced.matches||ev.pointerType!=='mouse'||drag)return;
 mouseX=ev.clientX/innerWidth*2-1;mouseY=ev.clientY/innerHeight*2-1;wake()
});
stage.addEventListener('pointerleave',()=>{mouseX=mouseY=0;wake()});
spinner.onpointerdown=e=>{
 if(swapping||e.button!==0)return;
 spinner.setPointerCapture(e.pointerId);drag={id:e.pointerId,x:e.clientX,angle:yaw};mouseX=0;mouseY=0;goal=yaw;
};
spinner.onpointermove=e=>{
 if(!drag||e.pointerId!==drag.id)return;
 goal=drag.angle+(e.clientX-drag.x)*TAU/(spinner.offsetWidth*.92);wake();
};
function release(e){
 if(!drag||e.pointerId!==drag.id)return;
 const tap=e.type==='pointerup'&&Math.abs(e.clientX-drag.x)<5;
 drag=null;
 goal=rest(index)+Math.round((goal-rest(index))/TAU)*TAU+(tap?TAU:0);wake()
}
spinner.onlostpointercapture=spinner.onpointerup=spinner.onpointercancel=release;
$('#spin').onclick=()=>{goal+=reduced.matches?PI/2:TAU;wake()};
async function change(id,dir=1){
 if(swapping||index===id||drag)return;swapping=true;
 const shift=dir*50;
 move($('#copy'),[{opacity:1},{opacity:0,translate:'0 -12px'}],220,'ease-in');
 pieces.forEach(el=>move(el,[{scale:1},{scale:.55,opacity:0},{scale:1}],635));
 await move(roll,[{opacity:1,translate:'0',rotate:'0deg',scale:1},{opacity:0,translate:-shift+'% 0',rotate:-dir*24+'deg',scale:.72}],220,'ease-in').finished;
 index=id;let item=flavours[id];yaw=dir*1.34+rest(id);goal=rest(id);
 stage.dataset.slide=id;
 $('#heroTitle').innerHTML=item.words[0]+'<br><em>'+item.words[1]+'<span>.</span></em>';
 $('#kicker').textContent=id?'Party pack · 250 g':'Premium toffees';
 $('#desc').textContent=item.desc;
 $('#productName').textContent=item.name;button.textContent=id?'Shop this flavour':'Shop toffees';
 canvas.setAttribute('aria-label','Rotating TARVOTI '+item.name);
 $$('#dots button').forEach((d,j)=>d.setAttribute('aria-pressed',j===id));
 for(let i of [2,3,4])pieces[i].src='media/bite'+(id<2?(i===3?5:4):id===2&&i===3?6:item.nut)+'.webp';
 const tint=$('.tint');tint.style.background='linear-gradient('+item.tone+', transparent 85%)';tint.style.opacity=id?'.6':'0';
 if(loaded)drawPack(canvas,id,yaw);wake();
 move($('#copy'),[{opacity:0,translate:'0 16px'},{opacity:1,translate:'0 0'}],470);
 await move(roll,[{opacity:0,translate:shift+'% 0',rotate:dir*23+'deg',scale:.65},{opacity:1,translate:'0',rotate:'0deg',scale:1}],480).finished;
 swapping=false;
}
$('#prev').onclick=()=>change((index+3)%4,-1);
$('#next').onclick=()=>change((index+1)%4);
document.addEventListener('keydown',e=>{
 if(panel.open||stage.getBoundingClientRect().bottom<innerHeight*.5)return;
 if(e.key==='ArrowLeft')$('#prev').click();if(e.key==='ArrowRight')$('#next').click()
});
let touch=null;
stage.addEventListener('touchstart',ev=>{touch=ev.target.closest('button,a,.pack')?null:ev.touches[0]},{passive:true});
stage.addEventListener('touchend',ev=>{
 if(!touch)return;let dx=touch.clientX-ev.changedTouches[0].clientX,dy=touch.clientY-ev.changedTouches[0].clientY;
 if(Math.abs(dx)>50&&Math.abs(dx)>Math.abs(dy)*2)$(dx>0?'#next':'#prev').click();touch=null
},{passive:true});
button.onclick=()=>index?product(index):$('#shop').scrollIntoView();
$('#productName').onclick=()=>product(index);$('#viewTin').onclick=()=>product(0);
function menu(open){mast.classList.toggle('menu',open);$('#toggle').setAttribute('aria-expanded',open)}
$('#toggle').onclick=()=>menu(!mast.classList.contains('menu'));
document.addEventListener('click',e=>{if(!e.target.closest('#toggle'))menu(false)});
document.addEventListener('keydown',e=>{if(e.key==='Escape')menu(false)});
const io=new IntersectionObserver(entries=>{for(let entry of entries)if(entry.isIntersecting){entry.target.classList.add('on');io.unobserve(entry.target)}},{threshold:.08});
$$('.reveal').forEach(el=>io.observe(el));
for(let i=0;i<44;i++){
 const el=document.createElement('i');el.style.cssText='left:'+Math.random()*100+'%;top:'+Math.random()*100+'%;animation-delay:-'+Math.random()*4+'s;animation-duration:'+(2+Math.random()*3)+'s';$('.glints').append(el)
}
let audioCtx,volume;
$('#audio').onclick=async()=>{
 let on=$('#audio').getAttribute('aria-pressed')!=='true';
 try{
 if(!audioCtx){
  audioCtx=new (window.AudioContext||window.webkitAudioContext)();volume=audioCtx.createGain();volume.gain.value=0;volume.connect(audioCtx.destination);
  const buffer=audioCtx.createBuffer(2,audioCtx.sampleRate*10,audioCtx.sampleRate);
  for(let ch=0;ch<2;ch++){const arr=buffer.getChannelData(ch);for(let i=0;i<arr.length;i++)arr[i]=Math.random()*2-1}
  function sea(frequency,peak,rate){
   let src=audioCtx.createBufferSource(),filter=audioCtx.createBiquadFilter(),gain=audioCtx.createGain(),lfo=audioCtx.createOscillator(),depth=audioCtx.createGain();
   src.buffer=buffer;src.loop=true;filter.type='lowpass';filter.frequency.value=frequency;filter.Q.value=-3;
   gain.gain.value=peak;depth.gain.value=peak*.78;lfo.frequency.value=rate;
   lfo.connect(depth).connect(gain.gain);src.connect(filter).connect(gain).connect(volume);src.start(0,Math.random()*5);lfo.start()
  }
  sea(320,.58,.124);sea(1650,.2,.139);sea(4700,.07,.195)
 }
 if(on)await audioCtx.resume();
 volume.gain.setTargetAtTime(on?.33:0,audioCtx.currentTime,.2);
 $('#audio').setAttribute('aria-pressed',on);$('#audio').title=on?'Mute ocean sounds':'Play ocean sounds';
 }catch{announce('Audio is unavailable on this browser.')}
};
document.addEventListener('visibilitychange',()=>{if(audioCtx){if(document.hidden)audioCtx.suspend();else if($('#audio').getAttribute('aria-pressed')==='true')audioCtx.resume()}});
let toast;
function announce(s){$('#live').textContent=s;$('#live').classList.add('pop');clearTimeout(toast);toast=setTimeout(()=>$('#live').classList.remove('pop'),2700)}
// Orders stay on this device. No payment, credentials or address data are collected.
let bag=[];
try{bag=JSON.parse(localStorage.getItem('tarvoti-sample-v1')||'[]').filter(x=>/^(p[123]|c[123][123]|c123)$/.test(x.key)&&Number.isInteger(x.n)&&x.n>0&&x.n<=99)}catch{}
function persist(){try{localStorage.setItem('tarvoti-sample-v1',JSON.stringify(bag))}catch{}$('#qty').textContent=bag.reduce((t,r)=>t+r.n,0)}
persist();
function display(title,content,foot=''){
 $('#panelTitle').textContent=title;body.innerHTML=content;actions.innerHTML=foot;
 if(!panel.open)panel.showModal();body.scrollTop=0;
 body.querySelectorAll('canvas[data-model]').forEach(el=>staticPack(el,+el.dataset.model,+el.dataset.model?-.12:-.38));
 $('#close').focus({preventScroll:true});
}
$('#close').onclick=()=>panel.close();
panel.addEventListener('click',e=>{if(e.target===panel&&e.clientX<panel.getBoundingClientRect().left)panel.close()});
const act=(s,cls='primary')=>'<button class="pill '+cls+'" id="act">'+s+'</button>';
const count=(n,key='',label='quantity')=>'<div class="qty" data-key="'+key+'"><button aria-label="Decrease '+label+'" '+(n===1&&!key?'disabled':'')+'>'+icon('minus')+'</button><b>'+n+'</b><button aria-label="Increase '+label+'" '+(n===99?'disabled':'')+'>'+icon('plus')+'</button></div>';
const price=k=>k[0]==='p'?550:k.length===4?390:260;
function add(key,n){
 const row=bag.find(r=>r.key===key);if(row)row.n=Math.min(row.n+n,99);else bag.push({key,n});
 persist();showBag();move($('#qty'),[{scale:.65},{scale:1.3},{scale:1}],480)
}
function bindAmount(key,n){
 const update=()=>{const buttons=$$('#actions .qty button');buttons[0].disabled=n<=1;buttons[1].disabled=n>=99;$('#actions .qty b').textContent=n;$('#act').textContent='Add to bag · '+money(price(key())*n)};
 $$('#actions .qty button').forEach((b,j)=>b.onclick=()=>{n+=j?1:-1;update()});$('#act').onclick=()=>add(key(),n);update();return update
}
function product(i){
 const f=flavours[i],art='<div class="previewArt" style="--bg:'+f.tone+'"><img alt="" src="media/bite'+f.nut+'.webp"><img alt="" src="media/bite0.webp">'+packHTML(i)+'</div>';
 if(!i){
  display(f.name,art+'<div class="price">125 g · 16 pieces <span>Sold out</span></div><p>Roast Almond toffees in a keepsake tin, illustrated with a ship’s wheel and scenes from the coast.</p><button class="link" id="seePhoto">See original packaging</button>',act('Shop Roast Almond'));
  $('#act').onclick=()=>product(1);
  $('#seePhoto').onclick=()=>{$('.previewArt').innerHTML='<img class="tinPhoto" alt="Original TARVOTI almond tin" src="media/original-tin.jpg">';$('#seePhoto').hidden=true};return
 }
 display(f.name,art+'<div class="price"><span>Party pack · 250 g</span>₹550</div><p>'+f.desc+'</p><details><summary>Pack details</summary><img alt="Front and back labels for '+f.name+'" src="media/pouch'+[2,0,1][i-1]+'.webp"><p class="note">Contains nuts and butter. Please check the original packaging for the complete ingredient and allergy information.</p></details><p><button class="link" id="smallPacks">Prefer a pair of 48 g packs?</button></p>','<div class="price">Quantity'+count(1)+'</div>'+act('Add to bag'));
 $('#smallPacks').onclick=()=>combo(i);bindAmount(()=>'p'+i,1);
}
function combo(first=1){
 let trio=false,selected=[first,first%3+1];
 function key(){return trio?'c123':'c'+[...selected].sort().join('')}
 const choose=j=>'<label for="pick'+j+'">Pack '+(j+1)+'</label><select id="pick'+j+'">'+flavours.slice(1).map((f,k)=>'<option value="'+(k+1)+'" '+(selected[j]===k+1?'selected':'')+'>'+f.name+'</option>').join('')+'</select>';
 display('Build a combo','<div class="options"><button>Pair · ₹260</button><button>Trio · ₹390</button></div><div class="slots"></div><div id="choices">'+choose(0)+choose(1)+'</div><p id="summary"></p>','<div class="price">Quantity'+count(1)+'</div>'+act('Add to bag'));
 const priceUpdate=bindAmount(key,1);
 function refresh(){
  $$('.options button').forEach((b,j)=>b.setAttribute('aria-pressed',!!j===trio));
  const arr=trio?[1,2,3]:selected;$('.slots').innerHTML=arr.map(i=>'<img alt="'+flavours[i].name+'" src="media/twin'+flavours[i].pack+'.webp">').join('');
  $('.slots').querySelectorAll('img').forEach((el,i)=>move(el,[{opacity:0,translate:'0 -10px'},{opacity:1,translate:'0'}],300,undefined,50*i));
  $('#choices').hidden=trio;$('#summary').textContent=trio?'Three 48 g packs, one of each flavour.':'Two 48 g packs. Mix flavours or double up on your favourite.';priceUpdate()
 }
 $$('.options button').forEach((b,j)=>b.onclick=()=>{trio=!!j;refresh()});
 $$('#choices select').forEach((s,j)=>s.onchange=()=>{selected[j]=+s.value;refresh()});refresh();
}
$('#mixBtn').onclick=$('#faqCombo').onclick=()=>combo();
$('#openBag').onclick=()=>showBag();
function shop(){panel.close();$('#shop').scrollIntoView()}
function showBag(review=false){
 if(!bag.length){display('Your bag','<div class="empty">'+icon('bag')+'<h3>Your bag is empty.</h3><p>Start with a favourite or build a combo.</p>'+act('Shop toffees')+'</div>');$('#act').onclick=shop;return}
 let total=0;
 const lines=bag.map(({key,n})=>{
  const ids=key.slice(1).split('').map(Number),single=key[0]==='p';total+=price(key)*n;
  const pic=single?packHTML(ids[0]):'<img alt="" src="media/twin'+flavours[ids[0]].pack+'.webp">';
  let name=single?flavours[ids[0]].name:ids.length===3?'Flavour trio':'Toffee pair';
  const text=single?'Party pack · 250 g':ids.map(i=>flavours[i].name).join(' + ')+' · '+ids.length+' × 48 g';
  return '<div class="line">'+pic+'<div class="item"><b>'+name+'</b><br><small>'+text+'</small>'+(review?'<p>Qty '+n+'</p>':count(n,key,name+' quantity'))+'</div><div><b>'+money(n*price(key))+'</b>'+(review?'':'<br><button class="link remove" data-key="'+key+'">Remove</button>')+'</div></div>';
 }).join('');
 display(review?'Demo checkout':'Your bag',lines+'<p class="note">'+(review?'Review your sample order. No payment or shipping details are needed. Nothing will be sent to TARVOTI.':'Demo only. Prices are illustrative and no payment will be taken.')+'</p>','<div class="price"><span>Subtotal</span>'+money(total)+'</div>'+act(review?'Confirm demo order':'Demo checkout')+'<button id="back" class="link">'+(review?'Edit bag':'Continue shopping')+'</button>');
 $('#back').onclick=review?()=>showBag():shop;
 $('#act').onclick=review?()=>{
  bag=[];persist();display('Demo complete','<div class="empty">'+icon('check')+'<h3>Thank you!</h3><p>Your demo order is complete. No real order was placed or payment taken.</p>'+act('Back to shop')+'</div>');$('#act').onclick=shop;
 }:()=>showBag(true);
 const changeItem=(key,by,j)=>{let pos=body.scrollTop;bag.find(t=>t.key===key).n+=by;bag=bag.filter(t=>t.n>0);persist();showBag();body.scrollTop=pos;body.querySelectorAll('[data-key="'+key+'"] button')[j]?.focus({preventScroll:true})};
 $$('.remove').forEach(b=>b.onclick=()=>changeItem(b.dataset.key,-100,0));
 $$('.qty').forEach(w=>w.querySelectorAll('button').forEach((b,j)=>b.onclick=()=>changeItem(w.dataset.key,j?1:-1,j)))
}
