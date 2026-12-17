import * as T from '../premium/lib/three.module.min.js'
import {RoundedBoxGeometry} from '../premium/lib/RoundedBoxGeometry.js'
const pi=Math.PI, tau=pi*2
let seed=456
function rnd(){seed=(Math.imul(seed,1664525)+1013904223)>>>0;return seed/4294967296}
function detailTexture(k){
 const n=512,c=document.createElement('canvas');c.width=c.height=n;const g=c.getContext('2d');let seed=821;const rand=()=>((seed=Math.imul(seed,1664525)+1013904223|0)>>>0)/4294967296;
 const im=g.createImageData(n,n);for(let y=0;y<n;y++)for(let x=0;x<n;x++){let q=(y*n+x)*4,grain=rand()*18,vein=Math.sin(x*.07+Math.sin(y*.035)*2.6)+Math.sin(x*.025-y*.022),v=k==='grass'?177+grain*3+12*vein:k==='water'?128+23*Math.sin(x*.092+Math.sin(y*.051)*2)+16*Math.cos(y*.13+x*.035):223+grain+3*vein;im.data[q]=im.data[q+1]=im.data[q+2]=v;im.data[q+3]=255}g.putImageData(im,0,0);
 if(k==='stone'){g.strokeStyle='#b1a79d55';g.lineWidth=1.2;for(let y=0;y<n;y+=128){g.beginPath();g.moveTo(0,y);g.lineTo(n,y);g.stroke();for(let x=(y%256?128:0);x<n;x+=256){g.beginPath();g.moveTo(x,y);g.lineTo(x,y+128);g.stroke()}}}
 const t=new T.CanvasTexture(c);t.wrapS=t.wrapT=T.RepeatWrapping;t.anisotropy=8;return t;
}
function surface(k){
const c=document.createElement('canvas'),n=256,g=c.getContext('2d');c.width=c.height=n
g.fillStyle='#fff';g.fillRect(0,0,n,n)
if(k==='window'){
let a=g.createLinearGradient(0,0,0,256);a.addColorStop(0,'#aac8d1');a.addColorStop(.44,'#728586');a.addColorStop(.46,'#454e4e');a.addColorStop(1,'#142d37');g.fillStyle=a;g.fillRect(0,0,n,n)
for(let i=0;i<256;i++){if(i>48&&i<204)continue;g.fillStyle='rgba(253,231,202,'+(.62+.2*Math.cos(i*.47))+')';g.fillRect(i,0,1,256)}
g.fillStyle='#362c27';for(let i=0;i<4;i++)g.fillRect(i*84,0,4,n);g.fillRect(0,18,n,4)
}else if(k==='lattice'){
g.fillStyle='#623f30';g.fillRect(0,0,256,256)
g.strokeStyle='#f8ede2';g.lineWidth=10
for(let i=0;i<=4;i++)for(let j=0;j<=6;j++){
let x=i*64,y=j*43
g.beginPath();g.moveTo(x-29,y);g.lineTo(x,y-20);g.lineTo(x+29,y);g.lineTo(x,y+20);g.closePath();g.stroke()
}
g.strokeStyle='#e3c8a4';g.lineWidth=20;g.strokeRect(0,0,256,256)
}else if(k==='water'){
let w=g.createLinearGradient(0,0,256,140);w.addColorStop(0,'#257690');w.addColorStop(.34,'#39b4bf');w.addColorStop(.72,'#69cacf');w.addColorStop(1,'#1b7e99')
g.fillStyle=w;g.fillRect(0,0,n,n)
for(let i=0;i<800;i++){g.strokeStyle='rgba(250,255,255,'+rnd()*.26+')';g.beginPath();let x=rnd()*n,y=rnd()*n;g.moveTo(x,y);g.quadraticCurveTo(x+4,y-4,x+9,y+2);g.stroke()}
for(let i=0;i<1300;i++){g.fillStyle='rgba(255,255,235,'+rnd()*.49+')';g.fillRect(rnd()*n,rnd()*n,rnd()*22,1.8)}
}else if(k==='roof'){
for(let i=0;i<32;i++)for(let j=0;j<15;j++){g.fillStyle='hsl(16 48% '+(40+13*rnd())+'%)';g.fillRect(i*8,j*18,8,18);g.fillStyle='#0004';g.fillRect(i*8,j*18,2,18);g.fillRect(i*8,j*18,8,2)}
}else{
for(let i=0;i<12000;i++){g.fillStyle='rgba(55,32,10,'+rnd()*(k==='wood'?.18:.105)+')';g.fillRect(rnd()*n,rnd()*n,k==='wood'?rnd()*22:1.7,1.6)}
if(k==='wood'){
for(let i=0;i<156;i++){let x=rnd()*256,y=rnd()*256;g.strokeStyle='rgba(87,39,5,'+rnd()*.17+')';g.beginPath();g.moveTo(x-65,y);g.bezierCurveTo(x-8,y+2,x+4,y-4,x+60,y+2);g.stroke()}
}
if(k==='tile'||k==='wood'){g.strokeStyle='#78604b55';for(let i=0;i<n;i+=k==='wood'?16:64)for(let j=-1;j<5;j++)g.strokeRect(k==='wood'?j*128+(i%32)*4:j*64,i,k==='wood'?128:64,k==='wood'?16:64)}
}
let map=new T.CanvasTexture(c);map.colorSpace=T.SRGBColorSpace;map.anisotropy=8;return map
}
const geo={b:new T.BoxGeometry(),c:new T.CylinderGeometry(.5,.5,1,12),p:new T.SphereGeometry(.5,9,7),r:new RoundedBoxGeometry(1,1,1,2,.12),h:new T.CylinderGeometry(.17,.71,1,4,1,false,pi/4)}
const mats={}
function mat(k){
if(mats[k])return mats[k]
let m=new T.MeshStandardMaterial({roughness:k==='water'?.18:k==='window'?.28:.81})
if(!['base','lamp','metal'].includes(k))m.map=surface(k)
if(k==='metal'){m.metalness=.72;m.roughness=.29}
if(k==='window'){m.metalness=.48;m.roughness=.19;m.envMapIntensity=1.1}
if(k==='water'){m.metalness=.12;m.roughness=.17;m.envMapIntensity=1.4;m.bumpMap=detailTexture('water');m.bumpMap.repeat.set(3,6);m.bumpScale=.065}
if(k==='grass'){m.map=detailTexture('grass');m.map.colorSpace=T.SRGBColorSpace;m.map.repeat.set(24,18);m.bumpMap=detailTexture('grass');m.bumpMap.repeat.set(24,18);m.bumpScale=.08;m.roughness=.98}
if(k==='stone'){m.map=detailTexture('stone');m.map.colorSpace=T.SRGBColorSpace;m.bumpMap=detailTexture('stone');m.bumpScale=.035;m.roughness=.72}
if(['plaster','wood','tile','roof'].includes(k)){m.bumpMap=m.map;m.bumpScale=k==='plaster'?.035:k==='roof'?.045:.018;m.roughness=k==='tile'?.52:k==='wood'?.64:.88}
if(k==='lamp')m.emissive.set('#ffcf91')
mats[k]=m;return m
}
export function lights(t){if(mats.lamp)mats.lamp.emissiveIntensity=.5+2*t;if(mats.window){mats.window.emissive.set('#ff8c38');mats.window.emissiveIntensity=.005+.49*t**3;mats.window.emissiveMap=mats.window.map}}
function builder(root){
let data={},dummy=new T.Object3D()
function add(g,x,y,z,w,h,d,color,k='base',ry=0,rz=0,rx=0){
dummy.position.set(x,y,z);dummy.scale.set(w,h,d);dummy.rotation.set(rx,ry,rz,'YXZ');dummy.updateMatrix()
const key=g+k;if(!data[key])data[key]={g,k,parts:[]};data[key].parts.push([dummy.matrix.clone(),new T.Color(color)])
}
let b=(...a)=>add('b',...a),c=(...a)=>add('c',...a),p=(...a)=>add('p',...a),r=(...a)=>add('r',...a)
function plant(x,y,z,s=1){
c(x,y+s*.19,z,s*.36,s*.38,s*.36,'#bc7045');c(x,y+s*.4,z,s*.4,s*.08,s*.4,'#d49c75')
for(let i=0;i<8;i++)p(x,y+s*(.6+rnd()*.26),z,s*.18,s*(.56+rnd()*.5),s*.16,i%2?'#577243':'#829453','base',i*2.4,.4+rnd()*.8)
}
function flush(){
for(let {g,k,parts} of Object.values(data)){
let m=new T.InstancedMesh(geo[g],mat(k),parts.length);m.userData.shape=g;m.userData.surface=k
parts.forEach(([a,col],i)=>{m.setMatrixAt(i,a);m.setColorAt(i,col)})
m.castShadow=k!=='lamp'&&k!=='window'&&k!=='water';m.receiveShadow=true;root.add(m)
}data={}
}
return {b,c,p,r,add,flush,plant}
}
const ivory='#ffefd6',gold='#dbab68',iron='#433b32',brass='#b6884a',stone='#edd5b2',wood='#925c37',white='#fff8ec'
export function estate(){
seed=23
const root=new T.Group(),floors=[],roof=new T.Group()
let {b,c,p,r,plant,add,flush}=builder(root)
const lawn='#667d40',pave='#d1bfa7',trim='#d39d54',slate='#815538',glass='#c2d5dc'
b(0,-.56,0,145,1,114,lawn,'grass')
// Soft landscape descending past the site boundary, with low-rise context.
b(0,-3.25,0,194,4.45,151,'#586941','plaster')
for(let i=0;i<54;i++){
let x=rnd()*178-89,z=i%2?-59-rnd()*9:61+rnd()*8
if(i%5===0){x=i%2?-80:81;z=rnd()*110-55}
if(i%4===0){
let h=3+rnd()*4
b(x,h/2-1,z,8,h,6,i%8===0?ivory:stone,'plaster')
add('h',x,h-.14,z,9,1.9,7,'#ebcabc','roof')
for(let j of [-1,1])for(let k of [-2.5,0,2.5])b(x+k,h-2.68,z+3.02,1.42,1.6,.09,glass,'window')
}
for(let j=0;j<6;j++)p(x+Math.cos(j)*4,1+rnd()*3,z+Math.sin(j)*5,5+rnd()*4,4+rnd()*4,7,['#284d32','#52663e','#748149'][j%3],'plaster')
}
b(0,-.06,19,111,.12,40,pave,'tile')
b(-36,-.06,-15,38,.12,42,pave,'tile')
b(0,0,45,150,.11,11,'#48484a','plaster')
b(-61,0,0,10,.1,110,'#505056','plaster')
b(60,0,22,7,.12,61,'#515151','plaster',.16)
for(let x=-67;x<=67;x+=5){
b(x,.07,45,2.4,.03,.12,white)
if(x> -30&&x<28)b(60+x*.16,.07,x+22,.12,.03,2.4,white,'base',.16)
}
for(let z=-53;z<55;z+=5)b(-61,.063,z,.13,.03,2.4,white)
b(0,.03,38,112,.22,2.5,stone,'tile')
// Layered planting beds and bollards, outside the selectable structures.
for(let x=-46;x<=48;x+=9.4){if(Math.abs(x)<8)continue;b(x,.17,34.5,5.4,.38,1.9,'#a99b87','stone');b(x,.39,34.5,5.1,.08,1.65,'#63543b');for(let j=0;j<6;j++){let dx=(j-2.5)*.78;p(x+dx,.67,34.5,.95,.63,1.15,j%2?'#41643c':'#677b36');for(let k=0;k<3;k++)p(x+dx+(k-1)*.19,.99,34.5+(k%2-.5)*.35,.19,.15,.19,['#d9b597','#c7d6a4','#e6c7ae'][(j+k)%3])}c(x+3,.48,36.1,.15,.96,.15,'#414745','metal');c(x+3,.92,36.1,.18,.12,.18,'#ffe4b1','lamp')}
for(let x=-54;x<=54;x+=3){
if(x< -49||Math.abs(x)<5)continue
b(x,.52,37.5,3,1,.43,ivory);b(x,1.21,37.5,.44,2.4,.44,stone);b(x,2.4,37.5,.61,.16,.61,white)
if(x%9===0)c(x,2.68,37.5,.26,.37,.26,ivory,'lamp')
for(let j=0;j<8;j++)b(x-1.5+j*.375,1.54,37.5,.045,1.16,.05,iron)
if(rnd()>.18)p(x,.86,36.75,3.25,1.86,1.65,'#395e32')
}
for(let x of [-5,6,53,-49]){
b(x,1.89,37.4,2.55,3.76,2.41,ivory,'plaster');b(x,1.6,38.63,1.43,2.84,.04,iron,'window')
b(x,3.86,37.4,3,.32,2.95,white);add('h',x,4.38,37.4,3.1,.76,3.08,white,'roof')
}
function palm(x,z,h){
c(x,h/2,z,.31,h,.32,'#896143','wood')
for(let k=0;k<10;k++){
let a=k*2.4,l=h*(.28+rnd()*.17),y=rnd()*1.3
for(let j=0;j<4;j++){let d=l*(j+.4)/4
p(x+Math.cos(a)*d,h+y+.6-(j-1.3)**2*.34,z-Math.sin(a)*d,l*.47,.19,(4.7-j)*.25,['#294c25','#497331','#748437'][k%3],'base',a,.67-j*.47)}
}p(x,h+.5,z,1.3,1.3,1.3,'#25422b')
}
for(let x of [-49,-43,-24,-14,9,22,35,47])palm(x,35,4.1+rnd()*3)
for(let i=0;i<58;i++){
let x=rnd()*128-64,z=i<38?-51+rnd()*15:52+rnd()*5
if(i>=38&&i%2){x=-53;z=rnd()*61-30}
if(i%4===0)palm(x,z,7+rnd()*6)
else{
c(x,2,z,.37,4,.4,wood)
for(let j=0;j<10;j++){let a=j*2.4
p(x+2*Math.cos(a),3+rnd()*3,z+2*Math.sin(a),2+rnd()*2,1.6+rnd()*3,2+rnd()*2,['#426336','#28482b','#79894a','#52672c'][j%4],'plaster',a,.2)}
}}
for(let [x,z] of [[-19,-14],[-15,-6],[-9,-2],[4,-4],[16,-3],[-19,-23],[-28,4]])palm(x,z,7+4*rnd())
// Drive around the residential wing, rear-edge planting and visitor parking.
b(-53.8,.02,0,5,.14,79,pave,'tile')
b(-36,.02,-37,35,.14,6,pave,'tile')
b(-20,.02,-16,6,.14,44,pave,'tile')
b(15,.02,4,71,.14,6,pave,'tile')
b(52,.02,21,6,.14,33,pave,'tile')
for(let i=0;i<40;i++){
let x=-47+i*2.6,z=-51+Math.sqrt((i+.01)/40)*35+i*.3
p(x,1.36,z,4.1,3.85+rnd()*2,4.2,i%2?'#355630':'#60833e','plaster')
}
for(let j=0;j<17;j++){
let x=-12+j*3.5,z=-1.15
b(x,.046,z,3.42,.15,4.2,'#b29c82','tile')
if(j%4===2)continue
b(x,.58,z,1.9,.77,4,j%2?'#dcded8':'#867b70','metal')
b(x,1.12,z-.22,1.78,.61,2.5,'#36454d','metal')
b(x,1.44,z-.22,1.67,.08,2.35,j%2?white:'#b09c8a')
}
for(let x of [-42,-18,5,24,39]){
let z=x<0?42:48,paint=x===24?'#264a52':x===-18?'#81362e':white
r(x,.65,z,4.35,.78,1.85,paint,'metal');r(x,1.17,z,2.75,.77,1.69,'#284047','metal');b(x,1.54,z,2.28,.09,1.57,paint)
for(let j of [-1,1])for(let k of [-1,1]){c(x+1.42*j,.43,z+k*.94,.79,.24,.79,'#222326','base',0,0,pi/2);c(x+1.42*j,.43,z+k*1.073,.43,.025,.43,'#aaa9a2','metal',0,0,pi/2)}
}
// Each wing has its own recessed bays, open stilt level and roof line.
const wings=[[-36,-15,25,37],[-27,20,46,25],[26.5,20,43,25]]
for(let [x,z,w,d] of wings){
let n=Math.floor(w/5),step=w/n
for(let a=0;a<=n;a++){
let X=x-w/2+a*step
for(let j=0;j<4;j++)b(X,2,z+(j-1.5)*(d-2)/3,.6,4,.75,ivory)
if(z>0&&a<n){
b(X+step/2,1.92,31.15,step,3.8,.4,glass,'window');b(X+step/2,3.48,32.13,step,.67,.24,slate,'wood')
b(X+step/2,3.16,32.45,step,.09,.76,trim)
for(let q=0;q<3;q++)b(X+step*(q+.5)/3,1.55,31.47,.08,3.16,.09,iron)
}}
b(x,3.93,z,w+.65,.34,d+.8,gold);b(x,2,z,4.6,4,6,stone,'plaster')
}
b(-44,2,5.5,12,4,4,stone)
flush()
for(let f=0;f<8;f++){
let group=new T.Group();floors.push(group);root.add(group)
let {b,c,p,flush,add}=builder(group),y=4+f*3
function face(X,Z,W,angle,n){
let sin=Math.sin(angle),cos=Math.cos(angle),step=W/n
function box(u,v,t,w,h,d,col,k='base',r=0){b(X+u*cos+t*sin,y+v,Z+t*cos-u*sin,w,h,d,col,k,angle,r)}
for(let i=0;i<n;i++){
let u=(i+.5)*step-W/2,span=step*.61,accent=i%3===1?ivory:trim
if(f===7&&Z>4&&Math.abs(X+cos*u)<15)continue
box(u,1.43,.05,span-.5,2.52,.17,rnd()<.26?'#efd1a2':glass,'window')
box(u,.09,.84,span+.44,.22,1.83,white)
box(u,2.84,.69,span+.22,.21,1.5,stone)
for(let side of [-1,1]){
box(u+side*span/2,1.52,.79,.33,3,1.73,accent,'plaster')
box(u+side*span/2,1.5,1.69,.45,3,.15,accent)
box(u+side*span/2,.28,1.7,.53,.14,.26,gold)
}
box(u,1.17,1.56,span,.093,.11,iron)
box(u,2.72,.98,span-.2,.035,.08,'#ffe2a4','lamp')
for(let j of [-1,1])box(u+j*span*.31,1.44,.17,.055,2.48,.075,iron,'metal')
box(u,.96,1.56,span,.043,.05,iron)
if(f===7||f===3)for(let j=0;j<8;j++)box(u+span*(j/8-.44),.04,1.94,.15,.2,.23,white)
if(f===7)box(u,2.93,1.5,span+1.1,.16,.91,ivory)
box(u,.31,1.56,span,.093,.11,iron)
for(let j=1;j<11;j++)box(u+span*(j/11-.5),.73,1.56,.052,.89,.055,iron)
if(f===0||f===3||f===6){
box(u,.14,1.75,span+.89,.27,.4,accent);box(u,.31,1.76,span+.96,.095,.48,ivory)
}
if(f===7){
for(let j=-6;j<=6;j++){
let t=j/6.5,v=.18+.74*(1-Math.sqrt(1-t*t))
box(u+span*j/13,3-v/2,1.39,span/13+.009,v,.54,ivory)
box(u+span*j/13,3-v,1.65,span/13+.02,.115,.17,stone,'base',-.28*t)
}
box(u,2.94,.99,span+.86,.22,2.07,white)
}
let a=u+step*.42
box(a,1.5,.25,step*.157,1.61,.5,white)
box(a,1.5,.54,step*.124,1.38,.08,i%2?glass:white,i%2?'window':'lattice')
box(a,1.5,.61,.06,1.4,.08,ivory);box(a,1.63,.6,step*.13,.066,.08,white)
if(i%2===0)box(u,2.64,.74,.37,.07,.3,'#ffda8e','lamp')
if((i+f)%3===0){box(u-.78,.47,1,.82,.69,.64,wood,'wood');box(u-.78,.87,1,.94,.33,.66,'#556832','plaster')}
}}
for(let [x,z,w,d] of wings){
let a=f===7&&z>0?10:0
let mid=x+Math.sign(x)*a/2
b(mid,y+1.5,z,w-a-3.1,2.99,d-3.1,f===0?stone:ivory,'plaster')
b(mid,y+.095,z,w-a,.19,d,white)
if(f===3||f===6)b(mid,y+.06,z,w-a+.33,.12,d+.33,stone)
for(let i of [-1,1]){
face(x,z+i*(d/2-1.56),w-2,i===1?0:pi,z>0?4:3)
if(z<0||i===Math.sign(x))face(x+i*(w/2-1.56),z,d-2,i*pi/2,z>0?3:4)
}
}
b(-44,y+1.5,5.5,10,3,4,ivory,'plaster')
for(let x of [-4.35,5.35]){
for(let z of [8,15,23,32]){b(x,y+1.5,z,.72,3,.92,trim);b(x,y+1.5,z+.49,.29,3,.15,ivory)}
if(f<4)for(let j=0;j<7;j++)b(x,y+1.5,10+j*3.26,.14,3,2.56,white,'lattice')
}
if(f===4||f===5){
b(.5,y+1.49,19.9,9.2,2.9,20,'#324755','window')
for(let i of [-1,1]){
b(.5,y+.09,20+i*11.32,10,.25,2.9,gold)
for(let x=-3.7;x<5;x+=1.05)b(x,y+1.45,20+i*10.12,.08,2.83,.18,brass)
b(.5,y+1.12,20+i*12.12,9.5,.08,.08,iron)
for(let x=-3;x<5;x+=2.3){c(x,y+.73,20+i*11.1,1,.12,1,white);c(x,y+.36,20+i*11.1,.12,.71,.12,iron)}
}}
if(f===6){
b(.5,y+1.5,20,10,3,25,ivory)
for(let i of [-1,1]){b(.5,y+1.5,20+i*12.58,7.53,2.42,.25,stone);b(.5,y+1.5,20+i*12.74,2.9,.18,.09,brass)}
}
if(f===7){
b(.5,y+.09,20,29,.21,25,wood,'wood')
b(.5,y+.22,20,9.9,.12,24.97,'#cae9e5','water')
for(let side of [-1,1]){b(.5+side*5.04,y+.28,20,.24,.19,25.2,'#f3e7d4','stone');b(.5,y+.28,20+side*12.6,10.3,.19,.24,'#f3e7d4','stone')}
for(let k=0;k<5;k++)b(-3.6+k*.36,y+.28+k*.018,8.3,.34,.045,1.4,'#9cb7b6','tile')
for(let side of [-1,1]){
let x=.5+side*10.95
b(x,y+1.49,20,6.2,3,18,glass,'window')
for(let z of [10.8,15,20,25,29.2])b(x-side*3.17,y+1.53,z,.26,3,.38,ivory)
for(let j=0;j<6;j++){
let z=12+j*3.25
b(.5+side*6.38,y+.44,z,1.88,.22,.88,white)
b(.5+side*7.11,y+.69,z,.69,.21,.88,stone,'base',0,.55*side)
}
add('h',x,y+3.89,20,7.16,1.76,19.55,white,'roof')
b(x,y+2.98,20,7.25,.18,19.84,white)
for(let z of [7.5,32.5]){b(.5,y+1.26,z,28,.06,.06,iron);for(let xx=-13;xx<15;xx+=1.4)b(xx,y+.73,z,.045,1.04,.045,iron)}
}}
flush()
}
root.add(roof)
let top=builder(roof)
for(let [X,z,W,d] of wings){
let a=z>0?10:0,x=X+Math.sign(X)*a/2,w=W-a
top.b(x,28.08,z,w+.18,.23,d+.2,ivory,'tile')
for(let i of [-1,1]){top.b(x,28.46,z+i*(d/2-.1),w,.84,.23,white);top.b(x+i*(w/2-.1),28.46,z,.23,.84,d,white)}
// Recessed roof elements and parapet coping.
for(let i of [-1,1]){
top.b(x,28.92,z+i*(d/2-.1),w+.18,.11,.39,white)
top.b(x+i*(w/2-.1),28.92,z,.39,.11,d+.26,white)
for(let j=0;j<3;j++){
top.b(x+i*8,28.49,z+j*1.6-1.6,2.62,.61,1.24,'#ccccbd','metal')
top.c(x+i*8,28.83,z+j*1.6-1.6,.92,.1,.92,'#686b66','metal')
}}
top.b(x,29.33,z,6.3,2.6,5.6,ivory,'plaster')
top.b(x,30.65,z,6.91,.21,6.16,white)
top.add('h',x,31.37,z,7.05,1.27,6.22,white,'roof')
for(let i of [-1,1])top.b(x,29.55,z+i*2.83,2,1.44,.1,'#a4b5ba','window')
}
top.flush()
return {root,floors,roof}
}

// North on the page is negative Z. Lowercase sides have an opening.
// Illustrative apartment designs created for the portfolio.
function layout(type){
 const extra=type==='Garden'?24:type==='Terrace'?12:0
 const edge=150+extra
 return [10,[
 ['deck',0,0,edge,22,'NWE'],
 ['living',0,22,58+extra,79,'W','N'],
 ['dining',58+extra,22,98+extra,79,'','N'],
 ['main',98+extra,22,edge,79,'WEs','N'],
 ['hall',0,79,edge,94,'wE'],
 ['guest',0,94,52,142,'Wne','S'],
 ['bath',52,94,83,142,'nwE','S'],
 ['kitchen',83,94,125,142,'nE','S'],
 ['utility',125,94,edge,142,'nES'],
 ...(extra?[['terrace',edge,22,edge+extra,79,'NES']]:[])
 ]]
}
export function residence(s){
seed=17
let root=new T.Group(),wall=new T.Group(),lid=new T.Group();root.add(wall,lid)
let {b,p,r,c,plant,flush}=builder(root),w=builder(wall),l=builder(lid)
const linen='#f6ebd7',oak='#b3895c',sage='#7a8c78',dark='#533425',rug='#cfb696',aqua='#3f7574'
let height=3.12

function wallAt(x,z,dx,dz){
w.b(x,height/2,z,dx,height,dz,white,'plaster')
w.b(x,.065,z,dx+.04,.13,dz+.04,wood,'wood')
w.b(x,height,z,dx+.02,.065,dz+.02,dark)
}
function hor(a,d,z){wallAt((a+d)/2,z,d-a,.15)}
function ver(x,a,d){wallAt(x,(a+d)/2,.15,d-a)}
function windowAt(x,z,width){
w.b(x,2.86,z,width,.52,.17,white)
for(let i=0;i<=4;i++)w.b(x-width/2+width*i/4,1.32,z,.055,2.64,.068,iron)
for(let y of [.06,2.56])w.b(x,y,z,width,.08,.075,iron)
for(let side of [-1,1])for(let j=0;j<6;j++)w.c(x+side*(width/2-.07*j),1.42,z+.16,.095,2.81,.16,j%2?linen:stone)
}
function art(x,y,z,W,H,side=1){
w.b(x,y,z,W,H,.075,brass);w.b(x,y,z+side*.045,W-.065,H-.065,.03,ivory)
for(let j=0;j<3;j++)w.p(x+W*(j-1)*.155,y+.06,z+side*(.07+j*.01),W*.31,H*(.48+rnd()*.33),.015,[aqua,'#c28a55','#925240'][j],'base',0,j*.45-.5)
}
function lamp(x,z){c(x,.71,z,.19,.27,.19,brass,'metal');c(x,.99,z,.39,.36,.39,ivory,'lamp')}
function bed(x,z,width,twin=false){
b(x,.045,z+.23,width-.26,.045,3.16,rug,'tile')
b(x,.75,z-1.14,width-.35,1.47,.1,wood,'wood')
for(let i=-6;i<=6;i++)r(x+i*(width-.49)/13,.93,z-1.06,(width-.51)/13,.92,.14,oak)
for(let off of (twin?[-.75,.75]:[0])){
const W=twin?1.15:1.97,X=x+off
r(X,.26,z,W,.43,2.1,dark,'wood');r(X,.57,z,W+.025,.37,2.09,white);r(X,.72,z+.31,W+.06,.22,1.51,linen,'plaster')
r(X,.84,z+.67,W+.09,.07,.6,sage,'plaster')
for(let a of (twin?[0]:[-.48,.48])){r(X+a,.85,z-.69,.87,.23,.51,white,'base',0,0,.24);r(X+a,.95,z-.43,.52,.4,.23,aqua,'plaster',0,.1,-.21)}
}
for(let d of (twin?[0]:[-1.34,1.34])){b(x+d,.31,z-.72,.51,.54,.54,oak,'wood');lamp(x+d,z-.72)}
art(x,2.1,z-1.2,1.52,.85)
l.c(x,3.08,z,.39,.08,.39,white,'lamp')
}
function wardrobe(x,z,len){b(x,1.28,z,len,2.56,.54,wood,'wood');for(let i=0;i<Math.floor(len/.36);i++){b(x-len/2+.2+i*.36,1.32,z-.28,.33,2.4,.03,oak,'wood');b(x-len/2+.32+i*.36,1.25,z-.31,.026,.47,.03,brass)}}
function chair(x,z,dir=1){
for(let i of [-1,1])for(let j of [-1,1])c(x+.22*i,.25,z+.22*j,.048,.47,.048,wood)
r(x,.49,z,.59,.16,.6,linen);r(x,.76,z+.275*dir,.59,.65,.1,oak,'wood')
}
function bath(x,z,width,depth){
b(x,.05,z,width-.11,.05,depth-.11,'#aba99d','tile')
b(x,.49,z+depth/2-.43,width-.24,.74,.68,wood,'wood');b(x,.88,z+depth/2-.43,width-.18,.1,.72,white)
p(x,1,z+depth/2-.44,.74,.22,.49,white);w.c(x,1.72,z+depth/2-.15,.89,.04,.89,brass,'metal',0,0,pi/2);w.c(x,1.72,z+depth/2-.18,.82,.04,.82,'#95a6a3','base',0,0,pi/2)
r(x-width*.23,.36,z-.35,.7,.51,1.18,white);c(x+width*.27,2.34,z-.51,.39,.09,.39,brass,'metal');c(x+width*.27,2.54,z-.51,.055,.42,.055,brass,'metal')
}
let [scale,rooms]=layout(s.type,s.upper),views={},marks={}
let x1=Math.min(...rooms.map(a=>a[1])),x2=Math.max(...rooms.map(a=>a[3])),z1=Math.min(...rooms.map(a=>a[2])),z2=Math.max(...rooms.map(a=>a[4]))
const X=u=>(u-(x1+x2)/2)/scale,Z=v=>(v-(z1+z2)/2)/scale
for(const [kind,aa,bb,cc,dd,sides,win] of rooms){
const L=X(aa),R=X(cc),N=Z(bb),S=Z(dd),x=(L+R)/2,z=(N+S)/2,A=R-L,D=S-N,open=kind==='deck'||kind==='terrace'
let id=['living','main','kitchen','deck','dining','guest','bath'].indexOf(kind)
if(s.upper&&kind==='terrace')id=3
function eye(px,pz,angle,pitch=.17){
if(id>=0&&!views[id]){views[id]=[px,pz,angle,pitch];marks[id]=[x,1,z]}}
b(x,-.126,z,A,.25,D,ivory,'plaster')
b(x,.012,z,A,.035,D,open?'#b07654':kind==='bath'?'#b9bbb4':stone,open?'wood':'tile')
if(!open)l.b(x,height+.06,z,A,.12,D,ivory)
for(let k of sides){
let side=k.toUpperCase(),h=side==='N'||side==='S',len=h?A:D,xx=h?x:side==='W'?L:R,zz=h?side==='N'?N:S:z
if(open){
b(xx,1.03,zz,h?len:.07,.065,h?.07:len,iron)
for(let a=-len/2;a<len/2;a+=.16)b(xx+(h?a:0),.525,zz+(h?0:a),.025,1,.025,iron)
}else{
let gap=side===k?0:Math.min(1.05,len*.55)
wallAt(xx-(h?gap/2:0),zz-(h?0:gap/2),h?len-gap:.13,h?.13:len-gap)
if(gap)w.b(xx+(h?(len-gap)/2:0),2.71,zz+(h?0:(len-gap)/2),h?gap:.13,.82,h?.13:gap,white)
}}
if(win==='N'||win==='S')windowAt(x,win==='N'?N:S,A)
else if(win){
let a=win==='W'?L:R
w.b(a,2.86,z,.15,.52,D,white)
for(let t=0;t<5;t++)w.b(a,1.32,N+t*D/4,.06,2.64,.058,iron)
for(let y of [.07,2.54])w.b(a,y,z,.07,.06,D,iron)
for(let side of [-1,1])for(let i=0;i<5;i++)w.c(a+(a===L?.11:-.11),1.39,z+side*(D/2-i*.073),.15,2.84,.1,i%2?linen:stone)
}
if(open){
if(A>1.35&&D>1.35){
plant(L+.39,.03,N+.34,1.46);plant(R-.32,.03,S-.31,1.1)
c(x,.39,z,.093,.74,.1,iron);c(x,.78,z,.8,.064,.8,oak,'wood')
for(let j of [-1,1])chair(x+(A>D?j*.87:0),z+(A>D?0:j*.83),j)
}
let a=sides.includes('N')?0:sides.includes('S')?pi:sides.includes('W')?pi/2:-pi/2
eye(x+.42*Math.sin(a),z+.42*Math.cos(a),a,.04)
}else if(['bed','guest','main'].includes(kind)){
b(x,.037,z,A-.12,.029,D-.11,'#bda583','wood')
bed(x,N+1.33,Math.min(4.1,A-.07))
if(D>3.8&&win!=='S')wardrobe(L+A*.32,S-.36,A*.53)
plant(R-.42,0,S-.41,1.5)
eye(x-.37,S-.54,-.16,.21)
}else if(kind==='living'||kind==='lounge'){
let sofa=R-.64
b(x,.07,z,A*.78,.04,D*.76,'#d5c7b2','plaster')
for(let j=0;j<3;j++){let q=z+(j-1)*.55;w.b(L+.10,1.8,q,.035,.68,.42,'#a98759','wood');w.b(L+.125,1.8,q,.025,.60,.34,['#9bafad','#d6c4ac','#b8a899'][j])}
for(let j of [-1,1]){l.b(x,3.035,z+j*D*.32,A*.68,.035,.035,'#ffe7bb','lamp')}
r(sofa,.32,z,1.04,.51,3.1,linen);r(sofa+.43,.74,z,.24,.82,3.1,stone)
for(let j=-1;j<=1;j++){
r(sofa-.11,.59,z+j*.94,.84,.23,.94,white);r(sofa+.14,.86,z+j*.94,.33,.72,.78,j?sage:oak,'plaster',0,.25)}
for(let d of [-1,1])r(sofa,.63,z+d*1.49,1.04,.6,.24,stone)
for(let j=0;j<=1;j++){let a=x-.22-j*.42,h=z+.31-.78*j;c(a,.27,h,.51,.4,.51,brass,'metal');c(a,.53-j*.09,h,1.04-j*.24,.11,1.04-j*.24,wood,'wood');p(a,.67,h,.35,.21,.35,white)}
b(L+.32,.34,z,.51,.62,2.28,oak,'wood');w.b(L+.14,1.53,z,.06,1.31,2.31,'#1a2226','metal')
plant(L+.5,0,N+.46,1.64)
if(A>5){chair(x-.6,S-.63);chair(x+.48,S-.63)}
eye(L+.85,S-.46,-.64,.17)
}else if(kind==='dining'){
b(x,.84,z,Math.min(A*.63,2.5),.13,1.03,oak,'wood')
for(let j of [-1,1]){b(x+j*.68,.42,z,.14,.8,.67,wood);for(let i=-1;i<=1;i++){chair(x+i*.7,z+j*.78,j);c(x+i*.68,.93,z+j*.32,.33,.032,.33,white)}}
for(let j of [-1,0,1]){l.c(x+j*.62,2.67,z,.025,.83,.025,iron);l.p(x+j*.62,2.23,z,.46,.49,.46,ivory,'lamp')}
plant(x,.94,z,.52);eye(L+.38,N+.34,-2.27,.31)
}else if(kind==='kitchen'||kind==='utility'){
let back=win==='N'?N+.43:S-.43
b(x,.48,back,A-.18,.92,.71,oak,'wood');b(x,.98,back,A-.16,.1,.78,white)
b(L+.42,.47,z,.68,.92,D-.22,oak,'wood');b(L+.42,.97,z,.74,.1,D-.21,white)
for(let q=N+.44;q<S-.22;q+=.67){w.b(L+.27,2.22,q,.42,1.09,.65,linen);w.b(L+.49,1.86,q,.05,.033,.27,brass);b(L+.79,.48,q,.05,.8,.64,wood,'wood')}
b(L+.46,1.04,z,.62,.045,.92,iron);for(let j of [-1,1])for(let i of [-1,1])c(L+.46+j*.15,1.07,z+i*.23,.21,.03,.21,'#858278')
plant(R-.67,1.07,back,.64);eye(R-.41,win==='N'?S-.45:N+.45,win==='N'?.91:2.23,.25)
}else if(kind==='bath'){
bath(x,z,A,D);eye(x,N+.32,pi,.27)
}else if(kind==='down'){
for(let i=0;i<14;i++)b(x,.045,N+(i+.5)*D/14,1.25,.07,D/14-.028,i%2?wood:oak,'wood')
for(let i of [-1,1])b(x+i*.68,.53,z,.055,1.06,D,brass,'metal')
}else if(kind==='stairs'){
for(let i=0;i<14;i++)b(x,.105+i*.2,S-(i+.5)*D/14,1.24,.15,D/14,oak,'wood')
}
}
flush();w.flush();l.flush()
return {root,wall,lid,marks,views,width:(x2-x1)/scale,depth:(z2-z1)/scale}
}
