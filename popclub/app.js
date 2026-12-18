'use strict';
const $=s=>document.querySelector(s), all=s=>[...document.querySelectorAll(s)];
const drinks=[
  {key:'fanta',word:'FANTA',name:'Fanta',title:'Fanta Orange',kind:'Orange soda',colors:['#ffbd38','#ff7305','#e93904','#cb4100'],art:['orange','wedge','leaf','ice','cube','pair','orange','leaf']},
  {key:'sprite',word:'SPRITE',name:'Sprite',title:'Sprite',kind:'Lemon-lime soda',colors:['#bcf45e','#00b967','#006133','#006534'],art:['lime','lemon','pair','cube','ice','leaf','lime','leaf']},
  {key:'limca',word:'LIMCA',name:'Limca',title:'Limca',kind:'Lime & lemon',colors:['#faff61','#8cc909','#33760a','#396600'],art:['lemon','lime','leaf','ice','cube','pair','lemon','leaf']},
  {key:'pepsi',word:'PEPSI',name:'Pepsi',title:'Pepsi',kind:'Classic cola',colors:['#51ccff','#0764ee','#001988','#073bb6'],art:['splash','ice','cube','cube','wave','ice','cube','ice']},
  {key:'coke',word:'COCA-COLA',name:'Coca-Cola',title:'Coca-Cola',kind:'Original taste',colors:['#ff8865','#f11923','#900011','#ae0015'],art:['wave','splash','ice','cube','ice','cube','ice','cube']},
  {key:'mirinda',word:'MIRINDA',name:'Mirinda',title:'Mirinda Orange',kind:'Orange soda',colors:['#ffcb3f','#ff5718','#d41c04','#c93800'],art:['wedge','orange','pair','cube','ice','leaf','orange','leaf']}
];
const hero=$('.hero'),base=$('.backdrop'),scene=$('#scene'),head=$('#headline'),can=$('#hero-can'),motion=matchMedia('(prefers-reduced-motion: reduce)');
const imgURL=(d,small=false)=>'assets/'+d.key+(small?'-sm':'')+'.webp';
const imgHTML=(i,sm=true)=>'<img draggable="false" alt="" src="'+imgURL(drinks[i],sm)+'">';
const pill=$('.hero-add'),picker=$('.picker'),pack=$('#pack'),about=$('#about');
let index=0, items=[], timer=0, turnID=0;
try { const saved=JSON.parse(localStorage.getItem('popclub-six-v1'));if(Array.isArray(saved))items=saved.filter(i=>Number.isInteger(i)&&drinks[i]).slice(0,6)}catch{}
const counts=i=>items.filter(x=>x===i).length;
function say(text){clearTimeout(timer);$('.toast').textContent=text;$('.toast').classList.add('on');timer=setTimeout(()=>$('.toast').classList.remove('on'),1900)}
function animate(el,k,t,delay=0,ease='cubic-bezier(.16,.72,.22,1)'){
  if(!motion.matches)return el.animate(k,{duration:t,delay,fill:'backwards',easing:ease});
}
function depart(node,frames,time){
  if(!node)return;
  const fx=animate(node,frames,time,0,'ease-in');
  if(fx)fx.onfinish=()=>node.remove();else node.remove();
}
function colors(d){
 hero.dataset.drink=d.key;
 const vals=['--light','--primary','--shade','--accent'];
 vals.forEach((v,i)=>document.documentElement.style.setProperty(v,d.colors[i]));
 $('meta[name=theme-color]').content=d.colors[1];
 const next=document.createElement('div');
 vals.forEach((v,i)=>next.style.setProperty(v,d.colors[i]));
 const prev=base.lastElementChild;
 base.append(next);
 if(prev?.id==='current-bg')prev.remove();else depart(prev,[{opacity:1},{opacity:0}],530);
 animate(next,[{opacity:0},{opacity:1}],580);
}
function lettering(d,dir=0){
 const previous=head.querySelector('.current');
 if(previous){previous.className='leaving';depart(previous,[{opacity:1,translate:'0px'},{opacity:0,translate:(-dir*110)+'px'}],205)}
 else if(!dir)head.innerHTML='';
 const word=document.createElement('span');
 word.className='current';
 word.innerHTML=Array.from(d.word).map(c=>'<span class="char">'+c+'</span>').join('');
 head.append(word);sizeWord();
 if(dir)Array.from(word.children).forEach((letter,i)=>{
  const offset=dir===1?i:word.children.length-1-i;
  animate(letter,[{transform:'translateX('+(dir*34)+'px) translateY(14px) scale(.84)',opacity:0},{transform:'none',opacity:1}],520,105+offset*25);
 });
}
function sizeWord(){
 const word=head.querySelector('.current');if(!word)return;
 head.style.width='var(--label-width)';head.style.height='var(--label-height)';
 const w=word.offsetWidth,h=100;
 word.style.left='50%';word.style.top='50%';
 const dx=head.offsetWidth/(w-4),dy=head.offsetHeight/h;
 word.style.transform='translate(-50%,-50%) scale('+dx+','+(dy*(drinks[index].key==='coke'?.8:drinks[index].key==='mirinda'?.91:1))+') translateX(2px)';
}
// The eight layers use different focal depths. Each entry gives its centre, width and rotation.
const desktop=[
  [25.7,67.6,16,-19,4,0,15],[72.8,24,14.6,20,4,0,12],
  [17.9,23.5,7.2,71,3,1.1,-10],[38.4,17.5,5.6,-8,1,.8,-9],
  [67.5,68.8,8.3,-9,4,.2,9],[84,66.6,8,32,1,1,-13],
  [101.8,31.5,18,-14,1,6,21],[-.5,68,12.5,6,4,4.5,19]
];
const portrait=[
  [18.5,62.5,23,-23,4,0,12],[79.5,22,23,25,4,0,12],
  [15,22,12,68,3,.45,-10],[34,19,8,-9,1,.75,-9],
  [77,62,13,3,4,0,9],[92,55,13,-50,1,1,-9],
  [103,20.8,20,16,1,4,19],[-2,53.3,16,-23,4,3,17]
];
const mobile=[
  [16,54.5,25,-20,4,0,4],[81,24,26,21,4,0,4],
  [15,25.5,14,67,3,.4,-5],[32,17,10,-12,1,.5,-6],
  [77,55.5,16,-7,4,.25,4],[96,51,13,-50,1,1,-6],
  [106.5,18.6,25,8,1,3,5],[-4.7,46.7,18,17,4,2,5]
];
function positionPieces(){
 const w=hero.clientWidth,h=hero.clientHeight;
 const layout=w<=760 && h>w?mobile:(w/h<=1.1?portrait:desktop);
 all('#pieces .active .piece').forEach((obj,i)=>{
   let [x,y,size,r,z,b,depth]=layout[i];const type=obj.dataset.type;
   if(type==='wave'||type==='splash'){size*=i===4?2.1:1.48;r=i===1?-9:i===4?9:-10}
   if((index===3||index===4)&&i===2)size*=.8;
   if(index===5&&i===0)r=8;
   if(index===5&&i===1)r=40;
   if(layout!==desktop&&i===6)obj.style.display='none';else obj.style.display='';
   const width=layout===desktop?'min('+size+'cqw,'+(size*1.63)+'cqh)':size+'cqw';
   const css={'--x':x+'%','--y':y+'%','--w':width,'--rot':r+'deg','--depth':depth+'px','--layer':z,'--blur':b+'px','--period':(3.1+i*.34)+'s','--delay':(-1.37*i)+'s'};
   for(const k in css)obj.style.setProperty(k,css[k]);
 });
}
function decorate(d,dir=0){
 const old=$('#pieces .active');
 if(old){old.classList.remove('active');depart(old,[{opacity:1,transform:'scale(1)'},{opacity:0,transform:'rotate('+(-dir*11)+'deg) scale(1.18)'}],260)}
 const layer=document.createElement('div');layer.className='piece-layer active';
 d.art.forEach(name=>{
   const obj=document.createElement('div');obj.className='piece';obj.dataset.type=name;
   obj.innerHTML='<div><img alt="" draggable="false" src="assets/'+name+'.webp"></div>';
   layer.append(obj);
 });
 $('#pieces').append(layer);positionPieces();
 if(dir)[...layer.children].forEach((o,i)=>{
  const r=Number.parseFloat(o.style.getPropertyValue('--rot'));
  animate(o.firstElementChild,[{transform:'scale(.38) rotate('+(r-dir*64)+'deg)',opacity:0,translate:(dir*(i%2===0?-105:105))+'px '+(i%2?90:-90)+'px'},{transform:'scale(1) rotate('+r+'deg)',opacity:1,translate:'0px 0px'}],680,90+i*24,'cubic-bezier(.22,.83,.22,1.08)');
 });
}
const fronts=drinks.map(d=>{const img=new Image();img.src=imgURL(d);return img});
const spinner=new CanSpin($('#turn'),can);
function choose(i,dir=0){
 i=(i+drinks.length)%drinks.length;if(i===index)return;
 const prev=index,old=fronts[prev];index=i;const id=++turnID;
 dir=dir||Math.sign(i-prev);
 const d=drinks[i];
 all('.pick').forEach((node,k)=>node.setAttribute('aria-pressed',k===i));
 colors(d);lettering(d,dir);decorate(d,dir);
 $('#title').textContent=d.title;$('#kind').textContent=d.kind;
 animate($('.drink-meta'),[{opacity:0,transform:'translateY(14px)'},{opacity:1,transform:'none'}],420,100);
 const work=()=>{if(id!==turnID)return;spinner.spin(old,fronts[i],dir,motion.matches)};
 if(fronts[i].naturalWidth)work();else fronts[i].decode().then(work).catch(()=>{if(id===turnID)can.src=imgURL(d)});
}
drinks.forEach((d,i)=>{
 const b=document.createElement('button');b.className='pick';b.type='button';b.setAttribute('aria-label','Show '+d.name);
 b.setAttribute('aria-pressed',i===0);b.innerHTML=imgHTML(i)+'<span class="pick-label" aria-hidden="true">'+d.name+'</span>';
 b.onclick=()=>choose(i);picker.append(b);
});
$('.prev').onclick=()=>choose(index-1,-1);$('.next').onclick=()=>choose(index+1,1);
let swipe;
const stage=$('.stage');
stage.addEventListener('pointerdown',e=>{
 if(!e.isPrimary||e.button!==0||e.target.closest('button'))return;
 stage.setPointerCapture(e.pointerId);swipe={x:e.clientX,y:e.clientY,id:e.pointerId};
});
function finishSwipe(e){
 if(!swipe||swipe.id!==e.pointerId)return;
 const dx=e.clientX-swipe.x,dy=e.clientY-swipe.y;
 if(e.type==='pointerup'&&Math.abs(dx)>36&&Math.abs(dx)>Math.abs(dy)*1.12)choose(index-Math.sign(dx),-Math.sign(dx));
 swipe=null;$('#can-anchor').style.translate='';
}
stage.onpointerup=finishSwipe;stage.onpointercancel=finishSwipe;
stage.onpointermove=e=>{
 if(motion.matches)return;
 if(swipe){$('#can-anchor').style.translate=Math.max(-45,Math.min(45,(e.clientX-swipe.x)*.21))+'px';return}
 if(e.pointerType!=='mouse')return;
 scene.style.setProperty('--mx',(e.clientX/hero.clientWidth-.5)*2);
 scene.style.setProperty('--my',(e.clientY/hero.clientHeight-.5)*2);
};
stage.onpointerleave=()=>{scene.style.setProperty('--mx',0);scene.style.setProperty('--my',0)};
document.addEventListener('keydown',e=>{
 if(e.key==='Escape')menu(false);
 if($('dialog[open]')||e.altKey||e.ctrlKey||e.metaKey||hero.getBoundingClientRect().bottom<innerHeight*.5)return;
 if(['ArrowLeft','ArrowRight'].includes(e.key)){
  const dir=e.key==='ArrowRight'?1:-1;e.preventDefault();choose(index+dir,dir);
  if(e.target.closest('.picker'))all('.pick')[index].focus({preventScroll:true});
 }
});
function menu(state){$('.menu').setAttribute('aria-expanded',state);$('.menu').setAttribute('aria-label',state?'Close navigation':'Open navigation');$('#main-nav').classList.toggle('show',state)}
$('.menu').onclick=()=>menu($('.menu').getAttribute('aria-expanded')!=='true');
document.addEventListener('click',e=>{if(!e.target.closest('.menu'))menu(false)});
for(const b of all('[data-close]'))b.onclick=()=>b.closest('dialog').close();
for(const b of all('[data-about]'))b.onclick=()=>about.showModal();
for(const b of all('[data-pack]'))b.onclick=()=>pack.showModal();
for(const d of [about,pack])d.onclick=e=>{if(e.target===d)d.close()};
$('#edit').onclick=()=>{pack.close();$('#mix').scrollIntoView()};
function stepper(i){
 const d=drinks[i];
 return '<div class="chip">'+imgHTML(i)+d.name+'</div><div class="stepper"><button type="button" data-minus="'+i+'" aria-label="Remove one '+d.name+'"><span class="minus"></span></button><output data-count="'+i+'" aria-label="'+d.name+' cans">0</output><button type="button" data-plus="'+i+'" aria-label="Add one '+d.name+'"><span class="plus"></span></button></div>';
}
$('.options').innerHTML=drinks.map((_,i)=>'<div class="choice">'+stepper(i)+'</div>').join('');
function slots(editable){
 return Array.from({length:6},(_,k)=>{
   const i=items[k];
   if(i===undefined)return editable?'<button type="button" class="slot empty" aria-label="Pick a can for your pack" aria-haspopup="dialog"></button>':'<span class="slot empty" aria-label="Empty slot"></span>';
   return '<div class="slot" aria-label="'+drinks[i].name+'">'+imgHTML(i)+(editable?'<button class="del" type="button" data-del="'+k+'" aria-label="Remove '+drinks[i].name+' from slot '+(k+1)+'">×</button>':'')+'</div>';
 }).join('');
}
$('.rack').addEventListener('click',e=>{if(e.target.closest('button.empty'))$('#choose').showModal()});
$('.catalog').innerHTML=drinks.map((d,i)=>'<button type="button" data-pick="'+i+'" aria-label="Choose '+d.name+'">'+imgHTML(i)+d.name+'</button>').join('');
$('.catalog').addEventListener('click',e=>{
 const b=e.target.closest('[data-pick]');if(!b||items.length>=6)return;
 const n=Number(b.dataset.pick);items.push(n);$('#choose').close();renderPack();
 animate(all('.rack .slot')[items.length-1].querySelector('img'),[{opacity:0,translate:'0 -25px',rotate:'-12deg'},{opacity:1,translate:'0 0',rotate:'0deg'}],420);
 ($('.rack button.empty')||$('.view')).focus({preventScroll:true});
});
function renderPack(){
 const len=items.length,full=len===6;
 $('.total').textContent=len;
 $('.open-pack').setAttribute('aria-label','My pack, '+len+' of 6 cans');
 $('.progress').textContent=len+' of 6';
 $('.clear').disabled=!len;
 $('.rack').innerHTML=slots(true);
 $('.pack-preview').innerHTML=slots(false);
 $('.add-text').textContent=full?'View pack':'Add to pack';
 $('.hero-add .plus').style.display=full?'none':'';
 $('.pack-message').textContent=full?'Your six-pack is ready.':len?len+' of 6 cans picked. Choose '+(6-len)+' more to complete your pack.':'Your pack is empty. Choose six cans to make your own mix.';
 $('#download').hidden=!full;
 $('#edit').textContent=len?'Edit my mix':'Mix a pack';
 $('#edit').classList.toggle('secondary',full);
 $('.summary').innerHTML=drinks.map((d,i)=>counts(i)?'<div class="summary-row">'+stepper(i)+'</div>':'').join('');
 all('[data-count]').forEach(o=>o.textContent=counts(Number(o.dataset.count)));
 all('[data-minus]').forEach(b=>b.disabled=!counts(Number(b.dataset.minus)));
 all('[data-plus]').forEach(b=>b.disabled=full);
 try{localStorage.setItem('popclub-six-v1',JSON.stringify(items))}catch{}
}
function fly(i){
 const r=$('#can-anchor').getBoundingClientRect(),t=$('.total').getBoundingClientRect();
 const clone=new Image();clone.className='fly';clone.src=imgURL(drinks[i]);
 const x=t.left+t.width/2-r.left-r.width/2,y=t.top+t.height/2-r.top-r.height/2;
 Object.assign(clone.style,{width:r.width+'px',height:r.height+'px',left:r.left+'px',top:r.top+'px'});
 document.body.append(clone);
 clone.animate([{transform:'rotate(13deg) scale(1)'},{offset:.35,transform:'translate('+x*.22+'px,'+y*.63+'px) rotate(38deg) scale(.52)'},{transform:'translate('+x+'px,'+y+'px) rotate(7deg) scale(.055)'}],{duration:640,easing:'cubic-bezier(.43,.04,.34,1)',fill:'forwards'}).onfinish=()=>{clone.remove();animate($('.total'),[{transform:'scale(1.6)'},{transform:'none'}],350)};
}
pill.onclick=()=>{
 if(items.length===6){pack.showModal();return}
 items.push(index);renderPack();
 if(!motion.matches)fly(index);
 say(items.length===6?'Your six-pack is full!':drinks[index].name+' added · '+items.length+' of 6');
};
document.addEventListener('click',e=>{
 const el=e.target.closest('[data-plus],[data-minus],[data-del]');if(!el||el.disabled)return;
 const data=el.dataset,selector=Object.keys(data)[0],val=data[selector],inPack=pack.open;
 if('plus'in data&&items.length<6)items.push(+data.plus);
 else if('minus'in data&&items.includes(+data.minus))items.splice(items.lastIndexOf(+data.minus),1);
 else if('del'in data)items.splice(+data.del,1);
 renderPack();
 if(inPack||'del'in data){
   const active=$(inPack?'#pack [data-'+selector+'="'+val+'"]:enabled':'.rack [data-del="'+val+'"]');
   (active||(inPack?$('#edit'):$('.rack .del')||$('#fill'))).focus({preventScroll:true});
 }
});
$('#fill').onclick=()=>{
 const rand=()=>Math.floor(Math.random()*6);
 if(items.length===6)items=[];
 while(items.length<6)items.push(rand());
 renderPack();all('.rack img').forEach((im,i)=>animate(im,[{opacity:0,translate:'0 -28px',rotate:'7deg'},{opacity:1,translate:'0 0',rotate:'0deg'}],350,i*55));
};
$('.clear').onclick=()=>{items=[];renderPack()};
$('#download').onclick=async()=>{
 const button=$('#download'),snapshot=[...items];if(snapshot.length!==6)return;
 const d=drinks[snapshot[0]];button.disabled=true;button.textContent='Making image…';
 try{
  await Promise.all([document.fonts.ready,...snapshot.map(i=>fronts[i].decode())]);
  const card=document.createElement('canvas');card.width=1500;card.height=1100;
  const c=card.getContext('2d'),g=c.createRadialGradient(700,420,0,700,420,980);
  g.addColorStop(0,d.colors[0]);g.addColorStop(.62,d.colors[1]);g.addColorStop(1,d.colors[2]);c.fillStyle=g;c.fillRect(0,0,1500,1100);
  c.fillStyle='#fff8e8';c.textAlign='center';c.font='italic 700 60px DM';c.fillText('PopClub',750,112);
  c.font='900 172px Club';c.save();c.transform(1,-.038,-.09,1,33,22);c.fillText('MY SIX',750,334);c.restore();
  snapshot.forEach((i,k)=>{let x=209+k*216;c.save();c.shadowColor='#43080063';c.shadowBlur=25;c.shadowOffsetY=30;c.drawImage(fronts[i],x-92,429,184,426);c.restore();c.font='700 30px DM';c.fillText(drinks[i].name,x,933)});
  c.font='400 26px DM';c.fillText('PopClub India    /    A Hush Studio concept',750,1041);
  const blob=await new Promise(resolve=>card.toBlob(resolve,'image/png'));if(!blob)throw new Error();
  const a=document.createElement('a');a.href=URL.createObjectURL(blob);a.download='PopClub-My-Six.png';document.body.append(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(a.href),30000);
 }catch{$('.pack-message').textContent='Couldn’t save your image. Refresh and try again. Your pack is saved in this browser.'}
 finally{button.disabled=false;button.textContent='Save pack image'}
};
function fizz(){
 const el=$('#fizz'),c=el.getContext('2d'),w=hero.clientWidth,h=hero.clientHeight,scale=Math.min(devicePixelRatio,2);
 el.width=w*scale;el.height=h*scale;c.scale(scale,scale);
 let seed=17348;
 function rand(){seed=(seed*16807)%2147483647;return seed/2147483647}
 const spot=(x,y,r,o)=>{
   c.globalAlpha=o;
   if(r<1.25){c.fillStyle='white';c.beginPath();c.arc(x,y,r,0,Math.PI*2);c.fill();return}
   const g=c.createRadialGradient(x,y+0.06*r,0,x,y,r);
   g.addColorStop(0,'#ffffff08');g.addColorStop(.59,'#fff5dd30');g.addColorStop(.83,'#fafffb7a');g.addColorStop(.94,'#fffcf1cc');g.addColorStop(1,'#60280038');
   c.fillStyle=g;c.beginPath();c.arc(x,y,r,0,Math.PI*2);c.fill();
   c.beginPath();c.ellipse(x-r*.31,y-r*.47,r*.34,r*.156,-.59,0,Math.PI*2);c.fillStyle='white';c.fill();
   c.beginPath();c.arc(x,y,r*.72,.37,1.43);c.lineWidth=Math.max(.59,r*.12);c.strokeStyle='#fffffff2';c.stroke();
 };
 const size=Math.min(w/1250,h/800);
 for(let j=0;j<Math.max(w*h/7000,58);j++){
   const x=rand()*w,y=(.115+rand()*.716)*h;
   const r=(.45+Math.pow(rand(),6)*9)*Math.max(size,.59);
   const o=.24+rand()*.53;
   spot(x,y,r,o);
   if(r>3)for(let k=0;k<4;k++)spot(x+(rand()-.5)*8*r,y+rand()*r*6,r*(.07+rand()*.22),o*.65);
 }
}
function texture(){
 const pattern=document.createElement('canvas');pattern.width=pattern.height=180;
 const ctx=pattern.getContext('2d'),pixels=ctx.createImageData(180,180);
 for(let n=0;n<pixels.data.length;n+=4){const v=Math.random()*255;pixels.data.set([v,v,v,66],n)}
 ctx.putImageData(pixels,0,0);$('.grain').style.backgroundImage='url('+pattern.toDataURL()+')';
}
colors(drinks[0]);lettering(drinks[0]);decorate(drinks[0]);renderPack();texture();fizz();
document.fonts.ready.then(sizeWord);
new ResizeObserver(()=>{sizeWord();positionPieces();fizz()}).observe(hero);
