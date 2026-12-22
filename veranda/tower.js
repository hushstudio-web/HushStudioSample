// Perspective renderer. The same projected vertices drive the textured building,
// hover outlines, and floor hit tests. Vertical perspective is lens-shifted.
export function initBuilding({go,walk}){
const $=id=>document.getElementById(id), clamp=(n,a,b)=>Math.max(a,Math.min(b,n));
const canvas=$('block'),ctx=canvas.getContext('2d'),photo=$('aerial'),base=new Image(),facade=new Image(),garden=new Image();
const corners=[[0,1],[1,0],[0,-1],[-1,0]],sills=[0,102,183,264,345,426,507,592,755].map(p=>p/755);
const levels=[0,.154,.27,.383,.494,.60,.705,.806,1];
let W,H,dpr,scale,ox,oy,az=0,tilt=0,zoom=1,focus=0,active=false,ready=false,panX=0,panY=0;
let items=[],req=0,drag=null,fly=0,velocity=0,lastTime=0,pointers=new Map(),span=0;
const screen=()=> {
 W=canvas.clientWidth;H=canvas.clientHeight;if(!W||!H)return;
 dpr=Math.min(Math.max(devicePixelRatio,1),2.5,4096/Math.max(W,H));
 canvas.width=Math.round(W*dpr);canvas.height=Math.round(H*dpr);
 let narrow=W/H<=.8;
 scale=narrow?W*2.1/1672:Math.max(W/1672,H/941);
 ox=(W-1672*scale)*.5-(narrow?.032*W:0);oy=narrow?H*.51-941*scale*.5:(H-941*scale)*(W/H>=2?.62:.5);
 render()
};
function invalidate(){if(!req)req=requestAnimationFrame(()=>{req=0;render()})}
function to3D(){if(!active&&ready)canvas.animate([{opacity:.2},{opacity:1}],{duration:245});active=true;canvas.parentElement.parentElement.classList.add('changed');invalidate()}
function projection(x,z,v,a=az,t=tilt){
 const c=Math.cos(a),s=Math.sin(a),u=x*c+z*s,d=z*c-x*s;
 const k=1/(1-.248*d);
 return [836+(u*327+4*d)*k,310+(218*(k-1))+307*v*k+t*d*k-t*.15]
}
function face(i,u,v,extra=0){
 const [x1,z1]=corners[i],[x2,z2]=corners[(i+1)%4];
 return projection(x1+(x2-x1)*u+(x1+x2)*extra,z1+(z2-z1)*u+(z1+z2)*extra,v)
}
function poly(points,fill,stroke,width=.9){
 ctx.beginPath();for(const [x,y] of points)ctx.lineTo(x,y);ctx.closePath();
 if(fill){ctx.fillStyle=fill;ctx.fill()}
 if(stroke){ctx.strokeStyle=stroke;ctx.lineWidth=width;ctx.stroke()}
}
function tri(pic,a,b,c,A,B,C){
 const ux=b[0]-a[0],uy=b[1]-a[1],vx=c[0]-a[0],vy=c[1]-a[1],den=ux*vy-uy*vx;
 if(Math.abs(den)<.001)return;
 const X=B[0]-A[0],Y=B[1]-A[1],L=C[0]-A[0],M=C[1]-A[1];
 const aa=(vy*X-uy*L)/den,ab=(vy*Y-uy*M)/den,ac=(ux*L-vx*X)/den,ad=(ux*M-vx*Y)/den;
 const px=(A[0]+B[0]+C[0])/3,py=(A[1]+B[1]+C[1])/3;
 ctx.save();ctx.beginPath();
 for(let [x,y] of [A,B,C]){
 const dx=x-px,dy=y-py,k=1+1.55/(Math.max(3,Math.hypot(dx,dy))*scale*zoom*dpr);
 ctx.lineTo(px+dx*k,py+dy*k)
 }
 ctx.closePath();ctx.clip();ctx.transform(aa,ab,ac,ad,A[0]-a[0]*aa-a[1]*ac,A[1]-a[0]*ab-a[1]*ad);
 ctx.drawImage(pic,0,0);ctx.restore()
}
function patch(img,src,dst){
 tri(img,src[0],src[1],src[2],dst[0],dst[1],dst[2]);
 tri(img,src[0],src[2],src[3],dst[0],dst[2],dst[3]);
}
const quad=(fn,a,b,c,d)=>[fn(a,b),fn(c,b),fn(c,d),fn(a,d)];
const panel=(i,a,b,c,d,e=0)=>quad((u,v)=>face(i,u,v,e),a,b,c,d);
function elevation(i){
 const bounds=panel(i,0,0,1,1);
 ctx.save();poly(bounds,'#948c84');ctx.clip();
 let n=16;
 for(let j=0;j<8;j++){
 let v=sills[j],w=sills[j+1];
 for(let k=0;k<n;k++){
 const a=k/n,b=(k+1)/n;
 patch(facade,quad((u,q)=>[u*facade.width,q*facade.height*.988],a,v,b,w),panel(i,a,v,b,w))
 }}
 const shade=.05+.12*(.5-.5*Math.cos(az-i*Math.PI/2+.74));
 poly(bounds,'rgba(20,35,57,'+shade+')');
 let near=face(i,0,.1)[1]>face(i,1,.1)[1];
 const piers=[[106,130],[240,260],[316,336],[440,461],[514,534],[632,656]];
 for(let [l,r] of piers){
 let p=(near?l:r)/765,q=(near?r:l)/765,depth=.005;
 poly([face(i,p,.024),face(i,p,.775),face(i,p,.775,depth),face(i,p,.024,depth)],'#231f2050');
 poly([face(i,p,.025,depth),face(i,q,.025,depth),face(i,q,.775,depth),face(i,p,.775,depth)],'#fdf3e21f','#f9ebdb44',.5)
 }
 // Separate balcony fronts and cantilevered stone sills.
 for(let [l,r] of [[130,240],[336,440],[534,632]]){
 let a=l/765,b=r/765;
 for(let j=1;j<=7;j++){
 let v=sills[j]-.01;
 poly([face(i,a,v),face(i,b,v),face(i,b,v,.007),face(i,a,v,.007)],'#ece6d9b3');
 poly(panel(i,a,v-.035,b,v,.007),'#baccde28','#dce3eb85',.6)
 }}
 ctx.restore()
}

function roof(){
 const uv=(u,v)=>[u*garden.width,v*garden.height], pt=(u,v)=>projection(u-v,u+v-1,0);
 poly(quad(pt,0,0,1,1),'#727b5f');
 const N=7;
 for(let i=0;i<N;i++)for(let j=0;j<N;j++){
 const args=[i/N,j/N,(i+1)/N,(j+1)/N];
 patch(garden,quad(uv,...args),quad(pt,...args))
 }
 for(let i=0;i<4;i++){
 const cap=panel(i,0,-.018,1,0);
 if(cap[0][0]<cap[1][0]){
 poly(cap,'#45604896','#f6f4ee88',.7);
 poly(panel(i,0,-.007,1,0),'#cdc9bd','#c2bdaf',.45)
 }
 }
 // Three-dimensional rooftop pavilion, parapet, and skylight housings.
 function pavilion(x,z,size,lo,hi,mat,rib){
 const point=(i,t,h)=>{const p=corners[i],q=corners[(i+1)%4];return projection(x+size*(p[0]+(q[0]-p[0])*t),z+size*(p[1]+(q[1]-p[1])*t),h)};
 for(let i=0;i<4;i++){
 const wall=(t,h)=>point(i,t,h);
 if(wall(0,lo)[0]>wall(1,lo)[0])continue;
 poly(quad(wall,0,hi,1,lo),mat,'#43474a',.5);
 if(rib)for(let b=0;b<28;b++)poly([wall(b/28,hi),wall(b/28,lo)],null,'#0e161e72',1.15);
 poly(quad(wall,0,hi,1,hi+.009),'#cfcbc1','#dcded9',.4)
 }
 poly(corners.map((_,i)=>point(i,0,hi)),'#898c90','#d1d1c9',1.1)
 }
 pavilion(0,0,.27,0,-.106,'#51575c',true);pavilion(-.10,0,.058,-.106,-.13,'#6c7379');pavilion(.056,.048,.08,-.106,-.12,'#777e80');
}function inPoly(x,y,pts){
 let hit=false;
 for(let i=0,j=pts.length-1;i<pts.length;j=i++){
 let a=pts[i],b=pts[j];
 if((a[1]>y)!=(b[1]>y)&&x<(b[0]-a[0])*(y-a[1])/(b[1]-a[1])+a[0])hit=!hit
 }
 return hit
}
function render(){
 if(!W||!H)return;
 ctx.setTransform(1,0,0,1,0,0);ctx.clearRect(0,0,canvas.width,canvas.height);
 ctx.setTransform(scale*dpr,0,0,scale*dpr,ox*dpr,oy*dpr);
 ctx.translate(836+panX,530+panY);ctx.scale(zoom,zoom);ctx.translate(-836,-530);
 const model=active&&ready;
 const faces=[0,1,2,3].filter(i=>face(i,0,0)[0]<face(i,1,0)[0]-.25);
 if(model){
 let bm=(W/H<=.8);if(bm){ctx.save();ctx.globalAlpha=.5;ctx.drawImage(base,0,-740,1672,2420);ctx.restore()} ctx.drawImage(base,-12+Math.sin(az)*11,-10+tilt*.1,1696,961);
 let shadow=corners.map(([x,z])=>projection(x,z,1));
 ctx.save();ctx.shadowBlur=Math.max(8,24*scale);ctx.shadowColor='#14181f88';ctx.shadowOffsetX=-24*scale;ctx.shadowOffsetY=6*scale;
 poly(shadow,'#3c352cba','#453b3644',14);ctx.restore();
 faces.forEach(elevation);roof()
 }
 items=[];
 for(let n=0;n<7;n++){
 const f=7-n;
 for(const i of faces){
 const points=panel(i,0,(model?sills:levels)[n],1,(model?sills:levels)[n+1]);
 items.push({points,f});
 if(f===focus)poly(points,'rgba(240,249,255,.30)','#fff',1.45/scale/zoom)
 }}
}
function pick(ev){
 let x=((ev.clientX-ox)/scale-836-panX)/zoom+836,y=((ev.clientY-oy)/scale-530-panY)/zoom+530;
 return items.find(k=>inPoly(x,y,k.points))?.f||0
}
function highlight(f,ev){
 if(focus!==f){
 focus=f;for(const b of $('floors').querySelectorAll('button'))b.classList.toggle('chosen',Number(b.dataset.f)===f);
 invalidate()
 }
 const out=$('pick');out.hidden=!ev||!f;
 if(!out.hidden){out.textContent='Floor 0'+f+'  ·  '+(f<3?2:f<6?3:4)+' bedrooms';out.style.left=clamp(ev.clientX,90,W-90)+'px';out.style.top=ev.clientY+'px'}
}
for(let f=7;f>0;--f){
 let b=document.createElement('button');b.textContent='0'+f;b.dataset.f=f;
 b.setAttribute('aria-label','Floor '+f);b.onmouseenter=()=>highlight(f);b.onmouseleave=()=>highlight(0);
 b.onclick=()=>{highlight(0);go(f)};$('floors').appendChild(b)
}
const gap=()=>{const [a,b]=Array.from(pointers.values());return Math.hypot(a[0]-b[0],a[1]-b[1])}
function zoomBy(n){if(n<1&&zoom===1)return;zoom=clamp(zoom*n,1,2.35);if(zoom===1&&Math.abs(az)<.01){reset();return}to3D()}
function spin(){
 velocity*=.92;if(Math.abs(velocity)<.001)return;
 az+=velocity;invalidate();fly=requestAnimationFrame(spin)
}
canvas.onpointerdown=e=>{
 cancelAnimationFrame(fly);canvas.setPointerCapture(e.pointerId);
 pointers.set(e.pointerId,[e.clientX,e.clientY]);span=pointers.size===2?gap():0;
 drag={x:e.clientX,y:e.clientY,az,tilt,moved:pointers.size>1};velocity=0;highlight(0)
};
canvas.onpointermove=e=>{
 if(!drag||!pointers.has(e.pointerId)){if(!drag&&e.pointerType==='mouse')highlight(pick(e),e);return}
 pointers.set(e.pointerId,[e.clientX,e.clientY]);
 if(pointers.size===2){let s=gap();if(span>0)zoomBy(s/span);span=s;return}
 let dx=e.clientX-drag.x,dy=e.clientY-drag.y;
 if(!drag.moved&&Math.hypot(dx,dy)<5)return;
 drag.moved=true;let target=drag.az+dx*4.1/Math.min(W,1000);
 velocity=clamp((target-az)*.65,-.045,.045);lastTime=performance.now();
 az=target;tilt=clamp(drag.tilt+dy*.33,-49,57);panY=clamp(dy*.16*(zoom-1),-90,90);to3D()
};
function release(e){
 pointers.delete(e.pointerId);
 if(pointers.size){const [x,y]=pointers.values().next().value;drag={x,y,az,tilt,moved:true};return}
 if(drag&&!drag.moved&&e.type==='pointerup'){
 let f=pick(e);if(f)go(f)
 }else if(performance.now()-lastTime<65)spin();
 drag=null;highlight(0)
}
canvas.onpointerup=canvas.onpointercancel=release;canvas.onpointerleave=()=>highlight(0);
canvas.onwheel=e=>{e.preventDefault();highlight(0);zoomBy(Math.exp(-e.deltaY*.0013))};
$('less').onclick=()=>zoomBy(.83);$('more').onclick=()=>zoomBy(1.2);
function reset(){cancelAnimationFrame(fly);az=tilt=panX=panY=0;zoom=1;active=false;highlight(0);$('exterior').classList.remove('changed');invalidate()}
$('reset').onclick=reset;
window.addEventListener('resize',screen);
garden.src='media/garden.webp';base.src='media/base.webp';facade.src='media/atlas.webp';
Promise.all([base.decode(),garden.decode(),facade.decode(),photo.decode()]).then(()=>{ready=true;invalidate()});
screen();
return {reset,zoomBy,resize:screen,turn(n){az+=n;to3D()},stop(){cancelAnimationFrame(fly);highlight(0)}}
}
