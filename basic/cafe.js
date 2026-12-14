const $=selector=>document.querySelector(selector);
const goods=[
 ['Iced latte',180,'A double espresso poured over ice and cold milk.'],
 ['Cold brew',160,'Slow-steeped overnight for a smooth, chocolatey finish.'],
 ['Espresso tonic',210,'Espresso, sparkling tonic and a slice of fresh orange.'],
 ['Flat white',160,'A double shot under a thin layer of silky steamed milk.'],
 ['Cappuccino',150,'A cloud of milk foam with a dusting of cinnamon.'],
 ['Espresso',100,'A short, rich shot of our house blend.'],
 ['Butter croissant',140,'Crisp, golden layers with a soft, buttery centre.'],
 ['Chocolate chip cookies',120,'Two chewy cookies with dark chocolate chunks.'],
 ['Banana bread',130,'A thick slice, served warm with a pat of butter.']
];
const buttons=document.querySelectorAll('[data-category]');
function showCategory(index){
 buttons.forEach((btn,i)=>btn.setAttribute('aria-pressed',i===index));
 $('.items').innerHTML=goods.slice(index*3,index*3+3).map(([title,price,description],i)=>
  '<article><img width="412" height="412" src="menu-'+(index*3+i)+'.webp" alt=""><div><h3>'+title+' <span>₹'+price+'</span></h3><p>'+description+'</p></div></article>'
 ).join('');
}
buttons.forEach((btn,i)=>btn.addEventListener('click',()=>showCategory(i)));
showCategory(0);
const nav=$('#nav'),toggle=$('#toggle');
function openNav(on){
 nav.classList.toggle('open',on);
 toggle.setAttribute('aria-expanded',on);
}
toggle.onclick=()=>openNav(!nav.classList.contains('open'));
document.addEventListener('click',e=>{if(!toggle.contains(e.target))openNav(false)});
document.addEventListener('keydown',e=>{if(e.key==='Escape'&&nav.classList.contains('open')){openNav(false);toggle.focus()}});
const dlg=$('dialog');
const draft=$('#draft'),send=$('#send');
function syncDraft(){
 const text=draft.value.trim();
 if(text)send.href='https://wa.me/?text='+encodeURIComponent(text);
 else send.removeAttribute('href');
 send.setAttribute('aria-disabled',!text);
}
draft.addEventListener('input',syncDraft);
document.querySelectorAll('[data-chat]').forEach(b=>b.onclick=()=>{syncDraft();dlg.showModal()});
dlg.addEventListener('click',e=>{
 const box=dlg.getBoundingClientRect();
 if(e.target===dlg&&(e.clientX<box.left||e.clientX>box.right||e.clientY<box.top||e.clientY>box.bottom))dlg.close();
});
const stamp=[];
for(let j=0;j<480;j++){
 const a=2*Math.PI*j/480,r=77.7+1.9*Math.cos(24*a);
 stamp.push((j?'L':'M')+(80+r*Math.cos(a)).toFixed(2)+' '+(80+r*Math.sin(a)).toFixed(2));
}
$('#edge').setAttribute('d',stamp.join('')+' Z');
