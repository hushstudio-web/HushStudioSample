const $=s=>document.querySelector(s), $$=s=>[...document.querySelectorAll(s)];
const siteRoot=new URL('./',document.currentScript.src);
const mast=$('#mast'),menu=$('.menu'),groups=$$('.navgroup button');
const setScroll=()=>mast.classList.toggle('scrolled',scrollY>34);
setScroll();window.addEventListener('scroll',setScroll,{passive:true});
function closeGroups(except=null){
 for(const btn of groups)if(btn!==except){btn.setAttribute('aria-expanded','false');btn.nextElementSibling.hidden=true}
}
function openMenu(on){
 mast.classList.toggle('open',on);menu.setAttribute('aria-expanded',on);menu.setAttribute('aria-label',on?'Close menu':'Open menu');if(!on)closeGroups();
}
menu.onclick=()=>{openMenu(!mast.classList.contains('open'));if(mast.classList.contains('open'))$('#siteNav a').focus({preventScroll:true})};
groups.forEach(btn=>btn.onclick=()=>{
 const newState=btn.nextElementSibling.hidden;closeGroups(btn);btn.setAttribute('aria-expanded',newState);btn.nextElementSibling.hidden=!newState;
});
document.addEventListener('click',e=>{
 if(!e.target.closest('.navgroup'))closeGroups();
 if(!e.target.closest('#mast')||e.target.closest('#mast a'))openMenu(false);
});
document.addEventListener('focusin',e=>{
 if(!mast.contains(e.target))openMenu(false);
 if(!e.target.closest('.navgroup'))closeGroups();
});
document.addEventListener('keydown',e=>{
 if(e.key==='Escape'&&!$('dialog[open]')){
  const expanded=groups.find(b=>!b.nextElementSibling.hidden);
  if(expanded){closeGroups();expanded.focus()}
  else if(mast.classList.contains('open')){openMenu(false);menu.focus()}
 }
});
matchMedia('(max-width:950px)').addEventListener('change',()=>openMenu(false));
for(const d of $$('dialog')){
 d.querySelector('[data-close]').onclick=()=>d.close();
 d.addEventListener('click',evt=>{if(evt.target===d){let r=d.getBoundingClientRect();if(evt.clientX<r.left||evt.clientX>r.right||evt.clientY<r.top||evt.clientY>r.bottom)d.close()}})
}
$$('[data-open]').forEach(b=>b.onclick=()=>{
 openMenu(false);let d=document.getElementById(b.dataset.open);d.showModal();if(d.id==='story')startShow();
});
function select(btn,group){for(const t of group)t.setAttribute('aria-pressed',t===btn)}
function syncPrefs(save){
 applyPrefs();
 if(save){try{localStorage.setItem('kudrat-preferences',JSON.stringify(prefs))}catch{}}
 for(const key of ['motion','contrast','links'])$('#'+key).checked=prefs[key];
 select($('[data-size="'+prefs.size+'"]'),$$('[data-size]'));
}
$$('[data-size]').forEach(b=>b.onclick=()=>{prefs.size=Number(b.dataset.size);syncPrefs(true)});
for(const key of ['motion','contrast','links'])$('#'+key).onchange=e=>{prefs[key]=e.target.checked;syncPrefs(true)};
$('#reset').onclick=()=>{Object.assign(prefs,defaults);syncPrefs(true)};
syncPrefs(false);
const story=$('#story');
const frames=[
 ['similipal.webp','A camera workshop outside the Similipal North office in Jashipur','Outside the forest office in Jashipur, Odisha, a group of staff gather around a camera small enough to hold in one hand.'],
 ['briefing.webp','Forest staff at a briefing beside a trail','On the trail, the next decision is where to put the camera. The people who patrol this stretch know which paths animals use.'],
 ['camera.webp','A TerraEdge camera strapped to a tree','The camera can recognise an animal without a mobile signal. When it has coverage, it can send the team a picture and a location.'],
 ['using-phone.jpg','Someone using a mobile phone','A different question comes up at home. How do you find something that reads a printed letter aloud if you don’t know what the tool is called?'],
 ['braille.jpg','A reader at a keyboard with a refreshable Braille display','In TrulyAbled you can describe the task in Hindi or English, listen to an explanation and decide which tool you’d like to try.']
];
let index=0,timer,playing=false;
function showFrame(i){
 clearTimeout(timer);
 index=i;
 const [pic,description,caption]=frames[i],img=$('#frame');
 img.src=new URL('media/'+pic,siteRoot).href;img.alt=description;
 $('#storytext').textContent=caption;
 $('#prev').disabled=i===0;
 $('#next').textContent=i===frames.length-1?'Finish':'Next';
 $('#progress').innerHTML=frames.map((f,n)=>'<span class="'+(n<=i?'past':'')+'"></span>').join('');
 if(i===frames.length-1)playing=false;
 $('#pause').classList.toggle('playing',playing);
 $('#pause').setAttribute('aria-label',playing?'Pause story':i===frames.length-1?'Replay story':'Play story');
 for(const a of img.getAnimations())a.cancel();
 if(playing){
  if(!prefs.motion)img.animate([{transform:'scale(1)'},{transform:'scale(1.07)'}],{duration:8500,fill:'forwards'});
  timer=setTimeout(()=>showFrame(i+1),8500);
 }
}
function startShow(){playing=!prefs.motion;showFrame(0)}
if(story){
 $('#next').onclick=()=>index<frames.length-1?showFrame(index+1):story.close();
 $('#prev').onclick=()=>showFrame(Math.max(0,index-1));
 $('#pause').onclick=()=>{playing=!playing;showFrame(index===frames.length-1?0:index)};
 story.addEventListener('close',()=>{clearTimeout(timer);playing=false});
 story.addEventListener('keydown',e=>{if(e.key==='ArrowRight')$('#next').click();if(e.key==='ArrowLeft')$('#prev').click()});
 document.addEventListener('visibilitychange',()=>{if(document.hidden&&story.open){playing=false;showFrame(index)}});
}
const params=new URLSearchParams(location.search);
if($('.journal .segments')){
 const filters=$$('[data-filter]');
 filters.forEach(b=>b.onclick=()=>{
  select(b,filters);let filter=b.dataset.filter;
  $$('.article').forEach(row=>row.hidden=filter!=='all'&&row.dataset.topic!==filter)
 });
 const initial=filters.find(b=>b.dataset.filter===params.get('filter'));
 if(initial)initial.click();
}
const form=$('#enquiry');
if(form){
 const topic=form.elements.namedItem('topic');
 if(Array.from(topic.options).some(o=>o.value===params.get('topic')))topic.value=params.get('topic');
 const roles=$('#rolefield');
 function adjustTopic(){
  roles.hidden=topic.value!=='trulyabled';
  $('#prompttext').textContent=['deployment','demo','training','tech'].includes(topic.value)?'What would you like to explore?':'Message';
 }
 topic.addEventListener('change',adjustTopic);
 adjustTopic();
 const requiredText=[form.elements.given,form.elements.message];
 function validateText(){
  for(const input of requiredText){
   input.setCustomValidity(input.value&&!input.value.trim()?'Please enter more than spaces.':'');
  }
 }
 form.addEventListener('input',()=>{
  validateText();
  $('#formnote').textContent='';
 });
 validateText();
 function compose(){
  let d=new FormData(form);
  const name=[d.get('given').trim(),d.get('surname').trim()].filter(Boolean).join(' ');
  return {title:'Kudrat Foundation | '+topic.selectedOptions[0].textContent,body:d.get('message').trim()+'\n\n'+[name,d.get('org').trim(),roles.hidden?'':d.get('role')].filter(Boolean).join(' · ')+'\n'+d.get('email').trim()};
 }
 form.onsubmit=e=>{
  e.preventDefault();
  const {title,body}=compose();
  $('#formnote').textContent='If your email app doesn’t open, copy your message and email it to info@kudrat.foundation.';
  location.href='mailto:info@kudrat.foundation?subject='+encodeURIComponent(title)+'&body='+encodeURIComponent(body);
 };
 $('#copy').onclick=async()=>{
  if(!form.reportValidity())return;
  const {title,body}=compose(),text=title+'\n\n'+body;
  try{await navigator.clipboard.writeText(text);$('#formnote').textContent='Copied. Paste into an email to info@kudrat.foundation.'}
  catch{$('#formnote').textContent='Copy this message to info@kudrat.foundation\n\n'+text}
 };
}


// The viewer uses the same illustrative four records as TerraEdge's public demonstration.
if($('.fielddesk')){
 const tabs=$$('[role=tab]'),panels=$$('[role=tabpanel]');
 function view(n,focus=false){
  tabs.forEach((t,i)=>{t.setAttribute('aria-selected',i===n);t.tabIndex=i===n?0:-1;panels[i].hidden=i!==n});
  if(focus)tabs[n].focus();
 }
 tabs.forEach((t,i)=>{
  t.onclick=()=>view(i);
  t.onkeydown=e=>{
   let to=({ArrowRight:(i+1)%4,ArrowLeft:(i+3)%4,Home:0,End:3})[e.key];
   if(to!==undefined){e.preventDefault();view(to,true)}
  }
 });
 const mark=$('#mark');
 function markSighting(state){
  mark.setAttribute('aria-pressed',state);
  mark.firstElementChild.textContent=state?'★':'☆';
  mark.lastElementChild.textContent=state?'Key sighting · Unmark':'Mark as key sighting';
  $('#view1 tbody tr:first-child th').textContent=state?'Sunday ★':'Sunday';
 }
 try{markSighting(localStorage.getItem('terraedge-sample')==='yes')}catch{}
 mark.onclick=()=>{
  const selected=mark.getAttribute('aria-pressed')==='false';
  markSighting(selected);
  try{localStorage.setItem('terraedge-sample',selected?'yes':'no')}catch{}
 };
 const filter=$('#camera');
 function countRows(){
  let count=0;
  for(const row of $$('[data-device]')){
   row.hidden=filter.value!=='all'&&filter.value!==row.dataset.device;
   if(!row.hidden)count++;
  }
  $('#count').textContent=count+' sighting'+(count===1?'':'s')+' this week';
 }
 filter.onchange=countRows;countRows();
 $$('[data-panel]').forEach(b=>b.onclick=()=>{
  const target=Number(b.dataset.panel);
  // The live-feed comparison and weekly answers both refer to all records.
  if(target===1){filter.value='all';countRows()}
  view(target,true);
 });
}
if($('#gift')){
 const buttons=$$('[data-amount]'),custom=$('#custom'),causes=$$('[name=cause]');
 const notes=['The foundation can use your gift where the need is greatest across both projects.','Support AI cameras and fieldwork with forest protection teams.','Help develop personal assistive tools with people with disabilities and their families.'];
 function giftPreview(){
  const cause=causes.find(c=>c.checked);
  const amount=Number(custom.value||buttons.find(b=>b.getAttribute('aria-pressed')==='true')?.dataset.amount);
  $('#giftcontext').textContent=notes[causes.indexOf(cause)];
  let valid=Number.isSafeInteger(amount)&&amount>0;
  $('#giftout').textContent=valid?'₹'+amount.toLocaleString('en-IN')+' for '+cause.value:'Select a preset or enter a whole rupee amount.';
  $('#gift a').hidden=!valid;
 }
 buttons.forEach(b=>b.onclick=()=>{select(b,buttons);custom.value='';giftPreview()});
 custom.oninput=()=>{select(null,buttons);giftPreview()};
 causes.forEach(c=>c.onchange=giftPreview);giftPreview();
 $('#gift').onsubmit=e=>{e.preventDefault();if(!$('#gift a').hidden)$('#gift a').click()};
}
const present=$('#loadReport');
if(present)present.onclick=()=>{
 const container=$('#reportbox');
 if(!container.firstElementChild){
  let frame=document.createElement('iframe');
  frame.title='Disability in India, the complete TrulyAbled presentation';
  frame.src='https://disability-in-india-r1ejgd4.gamma.site/';
  frame.referrerPolicy='no-referrer';frame.allowFullscreen=true;
  container.append(frame);
 }
 container.hidden=!container.hidden;
 present.setAttribute('aria-expanded',!container.hidden);
 present.textContent=container.hidden?'Show presentation':'Hide presentation';
};
for(const b of $$('[data-copy-email]')){
 b.onclick=async()=>{
  try{await navigator.clipboard.writeText('info@kudrat.foundation');$('#emailnote').textContent='Email address copied.'}
  catch{$('#emailnote').textContent='Copy this email address · info@kudrat.foundation'}
 }
}
for(const b of $$('[data-share]')){
 b.onclick=async()=>{
  let url=b.dataset.share==='app'?'https://trulyabled.com/trulyabledapp':'https://www.kudrat.foundation/';
  try{
   if(b.dataset.share!=="copy"&&navigator.share){await navigator.share({url});return}
   await navigator.clipboard.writeText(url);
   $('#sharenote').textContent='Official link copied.';
  }catch(err){if(err.name!=='AbortError')$('#sharenote').textContent=url}
 }
}


if(document.body.classList.contains("page-home")){
 const oldLinks={'#donate':'support/','#about':'about/','#contact':'contact/','#blog':'updates/'};
 function goToSection(){if(Object.hasOwn(oldLinks,location.hash))location.replace(new URL(oldLinks[location.hash],siteRoot).href)}
 goToSection();window.addEventListener('hashchange',goToSection);
}

// Field photographs are local and never drawn from a live camera.
const shotControls=$$('[data-shot]');
if (shotControls.length) {
 const photographs={
  camera:['camera.webp','Trail camera strapped to a tree','A field camera on a forest trail.'],
  elephant:['elephant.webp','An Asian elephant walking through the undergrowth','An Asian elephant at the forest’s edge in daylight.'],
  night:['night.jpg','Infrared photograph of an elephant','At night, infrared light reveals an elephant in the dark.']
 };
 const photo=$('#scope-photo');
 for (const button of shotControls) button.onclick=()=>{
  const [file,alt,caption]=photographs[button.dataset.shot];
  select(button,shotControls);
  photo.src=new URL('media/'+file,siteRoot).href;
  photo.alt=alt;
  $('#scope-note').textContent=caption;
 };
}
