// Small perspective-correct software renderer. All dimensions in the scene are in metres.
// Draw only on camera or seating changes. Moving frames use a smaller backbuffer.
const PI=Math.PI,TAU=PI*2,{cos,sin,atan2,sqrt,abs,max,min,floor,hypot}=Math
const clamp=(v,a,b)=>max(a,min(b,v)), lerp=(a,b,t)=>a+(b-a)*t
const pos=(a,r,y,x=0)=>[r*sin(a)+x*cos(a),y,-r*cos(a)+x*sin(a)]
let seed=133
function rand(){seed=(seed*16807)%2147483647;return seed/2147483647}
function paper(w,h,fn){
 const c=document.createElement('canvas');c.width=w;c.height=h
 const g=c.getContext('2d',{willReadFrequently:true})
 fn(g,w,h)
 return c
}
function grad(g,x,y,X,Y,...colors){
 const gr=g.createLinearGradient(x,y,X,Y)
 colors.forEach((c,i)=>gr.addColorStop(i/(colors.length-1),c));return gr
}
function rect(g,c,x,y,w,h,r=0){
 g.fillStyle=c
 if(r){g.beginPath();g.roundRect(x,y,w,h,r);g.fill()}else g.fillRect(x,y,w,h)
}
function glow(g,x,y,r,color){
 const a=g.createRadialGradient(x,y,0,x,y,r)
 a.addColorStop(0,color);a.addColorStop(.28,color+'66');a.addColorStop(1,color+'00');rect(g,a,x-r,y-r,r*2,r*2)
}
function noise(g,w,h,k){
 let img=g.getImageData(0,0,w,h),data=img.data
 for(let i=0;i<data.length;i+=4){let v=(rand()-.5)*k;data[i]+=v;data[i+1]+=v;data[i+2]+=v}
 g.putImageData(img,0,0)
}
function texture(w,h,fn){
 let c=paper(w,h,fn),out=[]
 for(;;){
  let data=new Uint32Array(c.getContext('2d').getImageData(0,0,w,h).data.buffer)
  out.push({w,h,data})
  if(w<8||h<8)break
  w>>=1;h>>=1
  c=paper(w,h,g=>g.drawImage(c,0,0,w,h))
 }
 return out
}
function colors(...list){return texture(8,64,(g,w,h)=>rect(g,grad(g,0,0,0,h,...list),0,0,w,h))}
function materials(images){
 const turf=texture(2048,2048,(g,w,h)=>{
  rect(g,'#23301f',0,0,w,h)
  g.save();g.translate(w/2,h/2);g.scale(w/148,w/148)
  g.beginPath();g.arc(0,0,73.8,0,TAU);g.clip()
  rect(g,'#72a338',-74,-74,148,148)
  for(let i=-10;i<10;i+=2){
   rect(g,'#2c670e47',i*8-4,-75,8,150)
   rect(g,'#c8de5e1f',-75,i*8-4,150,8)
  }
  for(let i=0;i<18000;i++){
   rect(g,rand()<.5?'#45802024':'#c9ea6927',rand()*150-75,rand()*150-75,.35,.26)
  }
  let falloff=g.createRadialGradient(0,-12,1,0,0,75)
  falloff.addColorStop(0,'#e1fd6838');falloff.addColorStop(.78,'#7caa2b12');falloff.addColorStop(.96,'#10280d4d');falloff.addColorStop(1,'#0a2014d3')
  rect(g,falloff,-75,-75,150,150)
  g.strokeStyle='#fffbe1';g.lineWidth=.24;g.beginPath();g.arc(0,0,69.8,0,TAU);g.stroke()
  g.setLineDash([.53,1.6]);g.lineWidth=.18;g.beginPath();g.roundRect(-27.4,-37.4,54.8,74.8,27.4);g.stroke();g.setLineDash([])
  rect(g,'#bdab6563',-5.2,-12.4,10.4,24.8)
  rect(g,'#89733640',-4.6,-12.4,2.4,24.8)
  rect(g,'#dfc788',-1.65,-11.65,3.3,23.3)
  for(let i=0;i<800;i++)rect(g,'#92632944',rand()*3.2-1.6,rand()*23-11.5,.12,.14)
  for(let s of [1,-1]){
   rect(g,'white',-1.75,10.05*s,3.5,.14)
   rect(g,'white',-2.3,8.75*s,4.6,.15)
   for(let t of [-1,1])rect(g,'white',t*1.32,8.78*s,.09,2.1*s)
  }
  g.restore();noise(g,w,h,23)
 })
 const city=texture(1536,1536,(g,w,h)=>{
  g.drawImage(images[3],0,0,w,h)
  let a=g.createRadialGradient(w/2,w/2,330,w/2,w/2,765)
  a.addColorStop(0,'#03153726');a.addColorStop(.16,'#020f285c');a.addColorStop(.75,'#030f27a3');a.addColorStop(1,'#08152afc')
  rect(g,a,0,0,w,h)
  g.translate(w/2,h/2)
  for(let i=0;i<64;i++){
   g.rotate(TAU/64)
   rect(g,'#142138',-11,255,24,73)
   rect(g,'#506078',-12,282,1,42)
   glow(g,0,307,21,'#ff9944');glow(g,0,307,5,'#ffeeb5')
  }
 })
 const sky=texture(2048,512,(g,w,h)=>{rect(g,grad(g,0,0,0,h,'#030c25','#123163','#2e548e'),0,0,w,h)
  g.drawImage(images[0],0,0,images[0].naturalWidth,images[0].naturalHeight*.215,0,108,w,404)
  for(let s of [0,1]){
   let x=s?w-198:0
   rect(g,grad(g,x,0,x+198,0,...(s?['#0e255600','#0e2556']:['#0e2556','#0e255600'])),x,0,198,512)
  }
  rect(g,grad(g,0,0,0,352,'#030c25','#051633ba','#07162700'),0,0,w,352)
 })
 const facade=texture(512,512,(g,w,h)=>{
  for(let i=0;i<5;i++){
   let y=i*102
   rect(g,grad(g,0,y,0,y+100,'#091324','#344361','#957756','#0b1b36'),0,y,512,102)
   for(let j=0;j<22;j++){
    let x=j*24
    rect(g,'#020812',x,y,4,100);rect(g,rand()<.36?'#ffc37472':'#1578d247',x+4,y,20,72)
    if(rand()<.42)rect(g,'#ffdda2',x+5,y+16,15,3)
   }
   rect(g,'#0e1c36',0,y+74,w,19);rect(g,'#4675b1',0,y+78,w,3);rect(g,'#000713',0,y+98,w,5)
  }
  rect(g,'#738599',0,0,12,512);rect(g,'#1f3046',8,0,14,512)
  glow(g,0,465,166,'#ffc777');glow(g,410,354,112,'#3687ed');noise(g,w,h,14)
 })
 const band=texture(1024,128,(g,w,h)=>{
  rect(g,grad(g,0,0,0,h,'#abb8c7','#192a51','#091935','#061634','#a1b6d4'),0,0,w,h)
  for(let i=0;i<2;i++){
   g.fillStyle=i?'#ffd26a':'#fff';g.font='italic 750 59px Arial';g.textAlign='center';g.fillText(i?'MUMBAI':'PITCHSIDE',256+512*i,85)
  }
  rect(g,'#ffce60',0,108,w,3)
 })
 function bank(rows,cols){
  return texture(1024,1024,(g,w,h)=>{
   let dy=h/rows,dx=(w-94)/cols
   rect(g,'#122239',0,0,w,h)
   for(let i=0;i<rows;i++){
    const y=i*dy
    rect(g,grad(g,0,y,0,y+dy,'#020918','#2b3951','#020a18'),0,y,w,dy)
    for(let j=0;j<cols;j++){
     let x=48+j*dx
     rect(g,grad(g,0,y,0,y+.73*dy,'#6cbdff','#1964ba','#1254a8','#07275a'),x,y+2,dx*.93,dy*.72,dx*.14)
     rect(g,grad(g,0,y+dy*.68,0,y+dy,'#3185e8','#074282','#030919'),x,y+dy*.68,dx*.94,dy*.28,3)
     rect(g,'#e5f2ff83',x+dx*.44,y+dy*.16,4,2)
     rect(g,'rgba(2,10,25,'+(rand()*.36)+')',x,y,dx,dy)
    }
    for(let s of [0,w-46]){
     for(let l=0;l<2;l++){
      let a=y+l*dy/2
      rect(g,grad(g,0,a,0,a+dy/2,'#687080','#283847','#bdac83'),s,a,46,dy/2)
      rect(g,'#f7d287',s,a+dy/2-4,46,3)
     }
    }
   }
   rect(g,grad(g,0,0,0,h,'#01091ddb','#00041037','#4079ce0d'),0,0,w,h)
   for(let s of [0,w]){
    rect(g,'#050d1a',s-64,h*.55,128,h*.22)
    rect(g,'#eec084',s-61,h*.55,122,5)
    glow(g,s,h*.62,100,'#ffc46c')
    rect(g,'#94a3ad',s-66,h*.55,5,h*.22);rect(g,'#94a3ad',s+61,h*.55,5,h*.22)
   }
   noise(g,w,h,14)
  })
 }
 const roof=texture(256,256,(g,w,h)=>{
  rect(g,grad(g,0,0,w,h,'#364c73','#b4c7df','#99accc','#4b648b'),0,0,w,h)
  for(let i=0;i<=w;i+=32)rect(g,'#283c602e',i,0,1.3,h)
  rect(g,'#f0fbff',0,0,w,4);noise(g,w,h,9)
 })
 const lights=texture(256,64,(g,w,h)=>{
  rect(g,'#253b54',0,0,w,h)
  for(let x=5;x<w;x+=23)for(let y=3;y<h;y+=21)rect(g,'#f7fcff',x,y,18,17,4)
 })
 const board=texture(512,256,(g,w,h)=>{
  rect(g,'#050d1f',0,0,w,h);rect(g,grad(g,0,0,w,h,'#1e66d0','#071741','#13316c'),9,9,w-18,h-18)
  g.textAlign='center';g.fillStyle='#ffd65e';g.font='bold italic 42px Arial';g.fillText('WANKHEDE',256,75)
  g.font='bold 66px Arial';g.fillStyle='#fff';g.fillText('IND  vs  AUS',256,151)
  g.font='bold 25px Arial';g.fillText('M U M B A I',256,211)
 })
 const concrete=texture(256,128,(g,w,h)=>{
  rect(g,grad(g,0,0,0,h,'#07101f','#324968','#747d89','#263547'),0,0,w,h)
  for(let x=0;x<=w;x+=16)rect(g,'#03091591',x,0,1,h)
  noise(g,w,h,26)
 })
 function chair(s,back){
  return texture(128,128,(g,w,h)=>{
   const palette=[['#aedfff','#3579d9','#1554b3','#0b3e8c','#03183d'],['#909caf','#617080','#434d5c','#293443','#141c29'],['#fff4af','#ffe05f','#ffca23','#eca22c','#b05d00']][s]
   rect(g,grad(g,0,0,0,h,...palette),1,0,126,128,18)
   rect(g,grad(g,0,0,127,0,'#010b2785','#ffffff00','#ffffff0c','#ffffff00','#000c3088'),2,3,124,124,17)
   rect(g,grad(g,0,4,0,120,'#00031226','#1767ec00','#00071322','#0008168a'),9,9,110,111,12)
   if(back)rect(g,'#e9f1facc',57,12,14,6,2)
   if(!back)rect(g,'#ffffff38',9,102,110,1)
   rect(g,'#f2fcff77',15,2,98,2,1);rect(g,'#f2fcff35',3,17,2,86)
   noise(g,w,h,8)
  })
 }
 return {sky,city,turf,facade,roof,lights,band,board,concrete,upper:bank(23,31),lower:bank(18,25),
  chairs:[chair(0,false),chair(1,false),chair(2,false)],back:chair(0,true),
  bases:[colors('#051839','#0b4494','#2671d4','#061633'),colors('#141e2f','#667182','#2b3545'),colors('#75401f','#ffcd51','#ffdf73','#bb6111')],
  truss:colors('#e3eaf5','#949daf','#475269'),black:colors('#101b30','#050912'),white:colors('#ffffff','#bbcfee'),
  dark:colors('#121a2b','#293753','#416081'),warm:colors('#e58e4f','#ffdf99','#ffffbd'),blue:colors('#457ceb','#121f42','#203969'),
  glow:paper(256,256,g=>{glow(g,128,128,128,'#3e75cc');glow(g,128,128,69,'#7cb0ff');glow(g,128,128,27,'#effaff')})}
}
// The camera looks towards -Z at heading zero. Each scan line interpolates
// inverse depth and UV/depth, preventing texture swim during a fly-through.
function renderer(canvas){
 let ctx=canvas.getContext('2d',{alpha:false}),W,H,F,CY,display,zbuf,data,eye,ch,sh,cp,sp
 function begin(cam,fast){
  let w=canvas.clientWidth,h=canvas.clientHeight,scale=min(max(devicePixelRatio||1,1.45),1.9,sqrt((fast?340000:2450000)/(w*h)))
  let width=Math.round(w*scale),height=Math.round(h*scale)
  if(W!==width||H!==height){
   canvas.width=W=width;canvas.height=H=height
   display=ctx.createImageData(W,H);data=new Uint32Array(display.data.buffer);zbuf=new Float32Array(W*H)
  }
  zbuf.fill(0);data.fill(0xff2a1508)
  F=cam.f*W/w;CY=cam.cy*H;eye=cam.eye
  ch=cos(cam.yaw);sh=sin(cam.yaw);cp=cos(cam.pitch);sp=sin(cam.pitch)
 }
 function vertex(p,u,v){
  let x=p[0]-eye[0],y=p[1]-eye[1],z=p[2]-eye[2],d=sh*x-ch*z
  return [ch*x+sh*z,y*cp-d*sp,d*cp+y*sp,u,v]
 }
 function proj(p){let z=1/p[2];return [W*.5+p[0]*z*F,CY-p[1]*z*F,z,p[3]*z,p[4]*z]}
 function screen(p){
  let a=vertex(p,0,0);if(a[2]<.1)return null
  let b=proj(a);return [b[0]/W*canvas.clientWidth,b[1]/H*canvas.clientHeight,F*b[2]*canvas.clientWidth/W]
 }
 function tri(A,B,C,tex){
  if(A[1]>B[1]){let t=A;A=B;B=t}
  if(B[1]>C[1]){let t=B;B=C;C=t}
  if(A[1]>B[1]){let t=A;A=B;B=t}
  let x=A[0],y=A[1],a=A[2],u=A[3],v=A[4],y0=max(0,Math.ceil(y)),y2=min(H,Math.ceil(C[1]))
  if(y0>=y2||min(x,B[0],C[0])>=W||max(x,B[0],C[0])<0)return
  let x1=B[0]-x,y1=B[1]-y,xe=C[0]-x,ye=C[1]-y,det=x1*ye-xe*y1
  if(abs(det)<.00001)return
  const zx=((B[2]-a)*ye-(C[2]-a)*y1)/det, zy=((C[2]-a)*x1-(B[2]-a)*xe)/det
  let ux=((B[3]-u)*ye-(C[3]-u)*y1)/det, uy=((C[3]-u)*x1-(B[3]-u)*xe)/det
  let vx=((B[4]-v)*ye-(C[4]-v)*y1)/det, vy=((C[4]-v)*x1-(B[4]-v)*xe)/det
  let m=tex[0],density=(abs(ux*vy-uy*vx)*m.w*m.h)/(a*a)*.68,level=0
  while(density>3&&level<tex.length-1){density*=.25;level++}
  m=tex[level]
  const w=m.w,h=m.h,px=m.data
  ux*=w;uy*=w;u*=w;vx*=h;vy*=h;v*=h
  let slope0=xe/ye,slope1=x1/y1,slope2=(xe-x1)/(ye-y1)
  for(let j=y0;j<y2;j++){
   let dy=j-y,xx=x+slope0*dy,xx2=j<B[1]?x+slope1*dy:B[0]+slope2*(j-B[1])
   let start=max(0,Math.ceil(min(xx,xx2))),end=min(W,Math.ceil(max(xx,xx2)))
   if(start>=end)continue
   let dx=start-x,z=a+zx*dx+zy*dy,s=u+ux*dx+uy*dy,t=v+vx*dx+vy*dy
   for(let k=W*j+start,last=W*j+end;k<last;k++,z+=zx,s+=ux,t+=vx){
    if(z<=zbuf[k])continue
    let iz=1/z,ix=(s*iz)|0,iy=(t*iz)|0
    let rgb=px[(iy<0?0:iy>=h?h-1:iy)*w+(ix<0?0:ix>=w?w-1:ix)]
    if(rgb>>>31){zbuf[k]=z;data[k]=rgb}
   }
  }
 }
 function face(p,q,r,s,material,uv=[0,0,1,1]){
  const a=vertex(p,uv[0],uv[1]),b=vertex(q,uv[2],uv[1]),c=vertex(r,uv[2],uv[3]),d=vertex(s,uv[0],uv[3])
  if(max(a[2],b[2],c[2],d[2])<.08)return
  if(min(a[2],b[2],c[2],d[2])>=.08){
   let A=proj(a),B=proj(b),C=proj(c),D=proj(d)
   tri(A,B,C,material);tri(C,D,A,material);return
  }
  let points=[],prev=d
  for(let cur of [a,b,c,d]){
   if((cur[2]>=.08)!==(prev[2]>=.08)){
    let t=(.08-prev[2])/(cur[2]-prev[2])
    points.push(proj(cur.map((n,i)=>lerp(prev[i],n,t))))
   }
   if(cur[2]>=.08)points.push(proj(cur))
   prev=cur
  }
  for(let k=2;k<points.length;k++)tri(points[0],points[k-1],points[k],material)
 }
 function finish(lamps,shine){
  ctx.putImageData(display,0,0)
  ctx.globalCompositeOperation='lighter'
  for(let p of lamps){
   let v=vertex(p,0,0);if(v[2]<5)continue
   let [x,y,z]=proj(v),size=min(F*z*18,W*.38)
   if(x<-size||x>W+size||y<-size||y>H+size)continue
   if(x>=0&&y>=0&&x<W&&y<H&&zbuf[floor(y)*W+floor(x)]>z*1.15)continue
   ctx.globalAlpha=eye[1]>38?.16:.33;ctx.drawImage(shine,x-size,y-size,size*2,size*2)
   ctx.globalAlpha=eye[1]>38?.12:.27;ctx.drawImage(shine,x-size*1.75,y-size*.08,size*3.5,size*.16)
  }
  ctx.globalAlpha=1;ctx.globalCompositeOperation='source-over'
  const shade=ctx.createRadialGradient(W*.5,H*.5,min(W,H)*.19,W*.5,H*.5,hypot(W,H)*.57)
  shade.addColorStop(0,'#04132400');shade.addColorStop(.6,'#020a1912');shade.addColorStop(1,'#02091b88')
  rect(ctx,shade,0,0,W,H)
 }
 return {begin,face,finish,screen}
}
const sections=32,delta=TAU/sections
const lowerBase=s=>[3,5,5,9,9,9,5,5][s]
function seatPosition(s,i,dy=.78,dr=0){
 let row=lowerBase(s)+floor(i/8),x=(i%8-3.5)*.665
 return pos(s*PI/4,75+row*.91+dr,2.3+row*.49+dy,x)
}
function arena(t){
 const staticFaces=[],lamps=[]
 let faces=staticFaces
 const face=(...args)=>faces.push(args)
 function strip(a,b,r1,y1,r2,y2,m,uv){
  face(pos(a,r1,y1),pos(b,r1,y1),pos(b,r2,y2),pos(a,r2,y2),m,uv)
 }
 function beam(p,q,k,m){
  let x=[k,0,0],y=[0,k,0],z=[0,0,k]
  for(let d of [x,abs(q[1]-p[1])>1?z:y]){
   face(p.map((v,i)=>v-d[i]),p.map((v,i)=>v+d[i]),q.map((v,i)=>v+d[i]),q.map((v,i)=>v-d[i]),m)
  }
 }
 const ground=(size,y,m,n=1)=>{
  for(let j=0;j<n;j++)for(let i=0;i<n;i++){
   let a=i/n,b=j/n,c=(i+1)/n,d=(j+1)/n
   let f=(s,q)=>[(s*2-1)*size,y,(q*2-1)*size]
   face(f(a,b),f(c,b),f(c,d),f(a,d),m,[a,b,c,d])
  }
 }
 ground(280,-2,t.city,8);ground(74,0,t.turf,8)
 for(let i=0;i<2;i++){
  let a=i*PI
  for(let p of [-.13,0,.13])beam(pos(a,10,.02,p),pos(a,10,.84,p),.028,t.warm)
  beam(pos(a,10,.83,-.15),pos(a,10,.83,.15),.02,t.white)
 }
 for(let j=0;j<sections;j++){
  let a=j*delta,lo=a-delta/2,hi=a+delta/2
  strip(lo,hi,107,28,107,-1.95,t.facade)
  strip(lo,hi,107,28.5,93,28.5,t.dark)
  strip(lo,hi,105,27.7,105,24.7,t.black)
  strip(lo,hi,105,25.5,87,13.6,t.upper)
  strip(lo,hi,87,13.6,87,12.3,t.band)
  strip(lo,hi,87,12.3,94,12.2,t.dark)
  strip(lo,hi,94,12.25,94,10.6,t.facade)
  strip(lo,hi,94,10.6,90.7,10.6,t.concrete)
  strip(lo,hi,74.6,2.35,74.6,0,t.dark)
  strip(lo,hi,73.53,1.55,73.12,.45,t.band)
  strip(lo,hi,74.6,2.45,74.6,2.3,t.white)
  strip(lo,hi,74.6,2.35,73.5,-.1,t.dark)
  strip(lo,hi,74.6,3.21,74.6,3.14,t.truss)
  for(let p=0;p<6;p++){let ang=lo+delta*p/6;beam(pos(ang,74.6,2.3),pos(ang,74.6,3.2),.035,t.truss)}
  // Suspended fabric roof with radial ties and repeating triangulated trusses.
  const apex=pos(a,103,33.5),post=pos(a,107,39)
  beam(pos(a,107.6,-1.6),post,.39,t.truss)
  beam(pos(a,108,-1.5),pos(a,108,17),.14,t.warm)
  for(let n of [lo,hi]){
   beam(pos(a,107.6,1),pos(n,107.8,27),.23,t.truss)
   beam(pos(a,107.7,3),pos(n,107.75,27),.085,t.warm)
  }
  strip(lo,hi,107.3,8.3,107.3,8,t.warm)
  strip(lo,hi,107.3,24.4,107.3,23.9,t.blue)
  for(let v of [lo,hi]){beam(post,pos(v,106.8,28),.086,t.white);beam(post,pos(v,83,29),.072,t.white)}
  for(let k=0;k<4;k++){
   let p=lo+delta*k/4,q=p+delta/4
   let z=28.7+(2-abs(k-2))*.7,Z=28.7+(2-abs(k-1))*.7
   face(apex,apex,pos(q,83,Z),pos(p,83,z),t.roof)
   face(apex,apex,pos(p,108,28.2),pos(q,108,28.2),t.roof)
   beam(pos(p,83,z),pos(q,83,Z),.115,t.white)
   beam(pos(p,83,27.7),pos(q,83,27.7),.098,t.truss)
   beam(pos(p,83,z),pos(q,83,27.7),.061,t.truss)
   beam(pos(p,83,z),apex,.065,t.white)
  }
  for(let v of [lo,hi])face(apex,apex,pos(v,83,28.7),pos(v,108,28.2),t.roof)
  strip(a-.031,a+.031,82.9,28.9,83.35,27.45,t.lights)
  lamps.push(pos(a,82.8,28.15))
  if(j%8===2){
   strip(a-.067,a+.067,85,25,85,18,t.board)
   beam(pos(a,85,29),pos(a,85,24),.15,t.truss)
  }
 }
 const lower=[]
 for(let j=0;j<sections;j++){
  let a=j*delta,lo=a-delta/2,hi=a+delta/2
  faces=lower[j]=[];strip(lo,hi,90.7,10.62,74.6,2.35,t.lower)
 }
 let patch=[],key=''
 function buildSeats(s,states){
  const a=s*PI/4
  const p=(x,r,y)=>pos(a,r,y,x)
  const quad=(x1,x2,r,y,b,z,m)=>face(p(x1,r,y),p(x2,r,y),p(x2,b,z),p(x1,b,z),m)
  faces=patch=[]
  for(let row=0;row<18;row++){
   let r=75+row*.91,y=2.3+row*.49,w=(r+.46)*.0985
   quad(-w,w,r+.47,y,r-.46,y,t.concrete)
   quad(-w,w,r-.46,y,r-.46,y-.49,t.dark)
   for(let side of [-1,1]){
    let e=side*w,f=side*6.74
    quad(e,f,r+.45,y+.017,r-.46,y+.017,t.concrete)
    quad(e,f,r-.4,y+.04,r-.4,y-.035,t.warm)
    quad(e,f,r+.06,y+.04,r+.06,y+.02,t.white)
   }
   for(let j=-10;j<10;j++){
    let x=.665*(j+.5),i=(row-lowerBase(s))*8+j+4,state=j>=-4&&j<4&&i>=0&&i<48?states[i]:0
    let l=x-.299,b=x+.299
    quad(l,b,r+.26,y+.99,r+.14,y+.4,t.chairs[state])
    quad(l,b,r+.283,y+.99,r+.166,y+.4,t.back)
    quad(l,b,r+.28,y+.98,r+.25,y+1,t.bases[state])
    quad(l,b,r+.17,y+.47,r-.32,y+.445,t.bases[state])
    quad(l,b,r-.32,y+.445,r-.325,y+.37,t.chairs[state])
    quad(x-.065,x+.065,r-.04,y+.43,r-.04,y,t.black)
    quad(l,b,r+.22,y+.01,r-.31,y+.01,t.black)
   }
  }
 }
 return (rd,cam,states,s)=>{
  let close=hypot(cam.eye[0],cam.eye[2])<110&&cam.eye[1]<30
  if(close){
   for(let k=0;k<16;k++){
    let a=k*PI/8,b=a+PI/8,u=k%4/4
    rd.face(pos(a,420,950),pos(b,420,950),pos(b,420,210),pos(a,420,210),t.sky,[u,0,u+.25,.02])
    rd.face(pos(a,420,210),pos(b,420,210),pos(b,420,-14),pos(a,420,-14),t.sky,[u,0,u+.25,1])
   }
  }
  for(let f of staticFaces)rd.face(...f)
  for(let j=0;j<sections;j++)if(!close||j!==4*s)rd.face(...lower[j][0])
  if(close){
   let id=s+'-'+states.join('')
   if(key!==id){key=id;buildSeats(s,states)}
   for(let f of patch)rd.face(...f)
  }
  rd.finish(lamps,t.glow)
 }
}
export function createModel(canvas,photos,place){
 const rd=renderer(canvas),drawArena=arena(materials(photos))
 let mode='home',s=0,i=0,states=[],camera,drag=null,yaw=0,pitch=0,zoom=1,raf=0,timer,busy=false
 function target(){
  let w=canvas.clientWidth,h=canvas.clientHeight,phone=w<=700,cy=phone?.49:.53,angle=s*PI/4
  if(mode==='seats'){
   let r=75+(lowerBase(s)+2.5)*.91,y=2.3+(lowerBase(s)+2.5)*.49+.7
   let a=.65,d=13
   return {eye:pos(angle,r-d*cos(a),y+d*sin(a)),yaw:angle,pitch:-a,cy:phone?.46:.52,f:d*min(w*.152,h*(phone?.082:.098))}
  }
  if(mode==='pov'){
   let eye=seatPosition(s,i,1.36,.055)
   return {eye,yaw:atan2(-eye[0],eye[2])+yaw,pitch:(phone?-.106:-.151)+pitch,cy:phone?.48:.525,f:min(w*.89,h*.71)*zoom}
  }
  let a=(mode==='tour'?.5:1.035)+pitch,f=max(w*.58,h*.88),theta=yaw+(mode==='tour'?-.48:0)
  let d=(mode==='tour'?189:210)*f/min(w*(phone?.89:.78),h*.74)/zoom+44
  return {eye:pos(theta+PI,d*cos(a),9+d*sin(a)),pitch:-a,yaw:theta,cy,f}
 }
 function emit(fast=false){
  if(mode==='home'||!canvas.clientWidth)return
  rd.begin(camera,fast)
  drawArena(rd,camera,states,s)
  if(!busy){
   if(mode==='map'){
    const pts=Array.from({length:8},(_,k)=>rd.screen(pos(k*PI/4,84,12)))
    place(pts)
   }
   if(mode==='seats')place(states.map((_,k)=>rd.screen(seatPosition(s,k,.72,.2))))
  }
 }
 function paint(){
  if(busy||mode==='home')return
  cancelAnimationFrame(raf)
  raf=requestAnimationFrame(()=>{camera=target();emit(true);clearTimeout(timer);timer=setTimeout(()=>{if(!busy)emit()},150)})
 }
 function change(next,stand,index,status,cb){
  cancelAnimationFrame(raf);clearTimeout(timer)
  let from=camera,prev=mode
  mode=next;s=stand;i=index;states=status;drag=null;yaw=pitch=0;zoom=1
  if(next==='home'){camera=null;busy=false;return}
  let to=target()
  if(!from)from={...to,eye:pos(PI-.48,278,126),pitch:-.4,yaw:-.48}
  busy=true
  let duration=matchMedia('(prefers-reduced-motion: reduce)').matches?0:(prev==='home'?1250:next==='pov'?1050:1250)
  let start=performance.now()
  const tick=now=>{
   let time=duration?clamp((now-start)/duration,0,1):1,k=time*time*(3-2*time)
   let turn=to.yaw-from.yaw
   turn=atan2(sin(turn),cos(turn))
   let d=from.eye.map((v,j)=>lerp(v,to.eye[j],k))
   let swing=next==='pov'||prev==='pov'
   if(swing)d[1]+=1.65*sin(PI*k)
   if((prev==='map'&&next==='seats')||(prev==='seats'&&next==='map')){
    let h=next==='map'?1-k:k
    let a=from.yaw+turn*k
    let radius=(1-h)*(prev==='map'?hypot(from.eye[0],from.eye[2]):hypot(to.eye[0],to.eye[2]))-h*71
    d[0]=-radius*sin(a);d[2]=radius*cos(a)
   }
   camera={eye:d,yaw:from.yaw+turn*k,pitch:lerp(from.pitch,to.pitch,k),cy:lerp(from.cy,to.cy,k),f:lerp(from.f,to.f,k)}
   if(time<1){emit(true);raf=requestAnimationFrame(tick)}
   else{camera=target();busy=false;cb();emit(false)}
  }
  tick(start)
 }
 function rotate(dx,dy){
  if(busy||mode==='seats')return
  let pov=mode==='pov'
  yaw-=dx*(pov?1.32:3.2)/(pov?camera.f:canvas.clientWidth)
  pitch=clamp(pitch+dy/(pov?camera.f:canvas.clientHeight)*(pov?1:1.3),pov?-.86:mode==='tour'?-.2:-.33,pov?.52:mode==='tour'?.94:.38)
  paint()
 }
 function magnify(amount){
  if(busy)return
  if(!amount){zoom=1;yaw=pitch=0}
  else zoom=clamp(zoom*amount,mode==='pov'?.72:.83,mode==='map'?1.19:mode==='pov'?2.8:1.72)
  paint()
 }
 canvas.onpointerdown=e=>{if(!busy){drag=[e.clientX,e.clientY];canvas.setPointerCapture(e.pointerId)}}
 canvas.onpointermove=e=>{if(drag){rotate(e.clientX-drag[0],e.clientY-drag[1]);drag=[e.clientX,e.clientY]}}
 canvas.onlostpointercapture=()=>drag=null
 canvas.onwheel=e=>{e.preventDefault();magnify(e.deltaY<0?1.1:.91)}
 canvas.onkeydown=e=>{
  const v={ArrowRight:[-34,0],ArrowLeft:[34,0],ArrowUp:[0,30],ArrowDown:[0,-30]}[e.key]
  if(v){e.preventDefault();rotate(...v)}
  if(['+','=','-'].includes(e.key))magnify(e.key==='-'?.87:1.15)
 }
 new ResizeObserver(paint).observe(canvas)
 return {change,magnify,update(status){states=status;emit()},reset:()=>magnify(0)}
}
