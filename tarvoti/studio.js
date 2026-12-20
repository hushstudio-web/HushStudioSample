/* A tiny orthographic package renderer. Body, rolled seams and lid follow
   independent rounded-square profiles. Cross sections are lit in view space. */
const TAU=Math.PI*2, {sin,cos,PI}=Math;
const art=src=>{let el=new Image();el.src='media/'+src+'.webp';return el};
const mark=art('brand'), pouchPhotos=[art('pouch2'),art('pouch0'),art('pouch1')];
const sizes=[[95,245,418,615,561,245,418,615,.055],[146,305,385,541,547,303,387,544,.064],[150,306,381,536,554,308,374,527,.068]];
function surface(w,h){const c=document.createElement('canvas');c.width=w;c.height=h;return c.getContext('2d')}
const navy='#122d47',red='#e8292c',white='#fffcf5';
function design(){
 const c=surface(3600,826);
 function fill(col){c.fillStyle=col;c.fill()}
 function stroke(col,width){c.lineWidth=width;c.strokeStyle=col;c.stroke()}
 function circle(x,y,r,col){c.beginPath();c.arc(x,y,r,0,TAU);fill(col)}
 function line(path,col,w){c.lineWidth=w;c.strokeStyle=col;c.stroke(new Path2D(path))}
 function shape(path,col){c.fillStyle=col;c.fill(new Path2D(path))}
 function rect(x,y,w,h,col){c.fillStyle=col;c.fillRect(x,y,w,h)}
 function at(x,y,s,fn){c.save();c.translate(x,y);c.scale(s,s);fn();c.restore()}
 function logo(x,y,s){at(x,y,s,()=>{
   c.save();c.globalCompositeOperation='multiply';c.drawImage(mark,-164,-68,328,86);c.restore();
   c.fillStyle='#111d2c';c.textAlign='center';c.font='bold 20px Arial';c.fillText('P R E M I U M   T O F F E E S',0,47)
 })}
 function wheel(){
   for(let i=0;i<8;i++){c.rotate(PI/4);
    const d='M-13 -214 L-12 -244 C-9 -256 -22 -277 -15 -299 Q0 -330 15 -299 C22 -277 9 -256 12 -244 L13 -214Z';
    shape(d,white);line(d,navy,4);
   }
   circle(0,0,222,navy);circle(0,0,202,white);
   for(let i=0;i<8;i++){c.rotate(PI/4);shape('M-18 -203L-13 -240L13 -240L18 -203Z',red)}
   logo(0,9,1)
 }
 function cloud(){
   shape('M-100 6Q-109 -7 -80 -8 Q-75 -18 -58 -15 Q-53 -44 -26 -30 Q-1 -71 25 -39 Q48 -45 52 -26Q76 -28 78 -11 Q129 4 91 7 Q75 10 33 4 Q0 15 -20 5 Q-41 15 -63 6 Z','#f9f8f4');
   shape('M-84 5Q-59 6 -47 -9 Q-28 3 -11 -24 Q-12 -7 8 -3 Q35 -8 34 -21 Q39 -2 80 3 L25 3 L4 9 Z','#d9e4ea')
 }
 function birds(){line('M-40 -8 Q-30 -12 -23 0 Q-20 -10 -10 -10 M2 15 Q10 13 15 21 Q19 12 28 13 M17 -18 Q25 -22 32 -12 Q35 -21 44 -22',navy,3.2)}
 function lighthouse(){
   shape('M-43 0L-29 -20 L-24 -61 L-15 -168 L15 -168 L24 -61 L29 -20 L48 0Z',white);
   shape('M-20 -115 L20 -115 L22 -91 L-22 -91Z M-16 -155L16 -155 L18 -135 L-18 -135 Z M-24 -74L24 -74L27 -49L-27 -49Z',red);
   rect(-23,-173,46,8,navy);rect(-16,-203,32,30,navy);rect(-11,-197,22,17,'#ffd159');rect(-2,-197,4,17,navy)
   shape('M-25 -203 L0 -227 L25 -203Z M-14 0L-11 -35 Q0 -52 11 -35L14 0Z M-56 0L-42 -18L28 -19L59 0Z',navy);rect(-5,-127,10,15,navy);circle(0,-227,3,navy);
 }
 function sail(){
   shape('M-117 -53L-70 -31 L114 -32 Q96 -1 61 0 L-46 0 Z',navy);
   for(let i=-1;i<2;i++)at(i*54,-31,i?0.76:1,()=>{rect(-2,-140,4,140,navy);
   shape('M0 -138Q14 -143 27 -134 L41 -139 L35 -120 L0 -123Z',red);
   for(let t=0;t<3;t++)at(0,-110+37*t,.72+t*.16,()=>{shape('M-19 0L23 0 L30 30Q8 23 -31 32Q-17 12 -19 0Z',white);line('M-25 0L30 0',navy,3)})});
   line('M-109 -49L-55 -105L0 -139L55 -109L103 -34 M-107 -47L-62 -17L95 -17',navy,2)
 }
 function liner(){
   shape('M-110 -58L102 -58L81 -17L-76 -17Z',navy);shape('M-80 -23L84 -23L74 -9L-69 -9Z',red);
   rect(-71,-93,138,35,white);rect(-53,-109,104,17,white);rect(24,-137,20,28,red);
   rect(-5,-140,19,32,navy);rect(-52,-133,3,27,navy);
   for(let j=0;j<3;j++)rect(-65+(j?13:0),-69-j*14,j?104:128,6,'#3b5064');
   line('M-100 0q15 -9 30 0t30 0t30 0t30 0t30 0t30 0t30 0','#147daf',6)
 }
 let bg=c.createLinearGradient(0,0,0,826);
 bg.addColorStop(0,'#61b8c2');bg.addColorStop(.085,'#7ed2da');bg.addColorStop(.58,'#92d9dc');bg.addColorStop(1,'#76c6cd');rect(0,0,3600,826,bg);
 for(let face=0;face<4;face++){
  c.save();c.translate(face*900,0);
  if(face%2===0){
   at(160,125,.87,cloud);at(726,344,1.18,cloud);at(579,80,1.2,birds);at(198,540,.96,birds);
   at(450,409,1.03,wheel);at(165,830,1.04,lighthouse);at(718,828,1.03,sail);
   at(399,798,1,()=>shape('M-44 17Q-47 -2 -22 -10 L-34 -16 L-17 -20 Q8 -39 40 6 Q13 -12 -6 -9 L-12 -4 Q-35 -3 -44 17 M-52 21 Q-63 -2 -77 -2 Q-52 -6 -52 9 Q-50 5 -42 1Z',navy))
  }else{
   at(120,98,.83,birds);at(396,113,.78,cloud);at(738,169,1.49,liner);at(230,343,1.24,liner);at(610,416,1.16,sail);at(460,561,.91,birds);
   at(138,643,.82,sail);at(562,819,2.03,liner);at(775,564,.64,cloud);
  }
  c.restore()
 }
 // Keep the stipple fixed on the printed surface as the tin turns.
 const pixels=c.getImageData(0,0,3600,826),a=pixels.data;
 for(let i=0;i<a.length;i+=4){const grain=8*(Math.random()-.5);a[i]+=grain;a[i+1]+=grain;a[i+2]+=grain}
 c.putImageData(pixels,0,0);return c.canvas;
}
let bodyPrint, bags=[];
function wrapBag(i){
 const ctx=surface(1000,720),s=sizes[i];
 for(let f=0;f<2;f++){
  const [x,y,w,h]=s.slice(f*4,f*4+4);
  for(let j=0;j<720;j++){
   let v=j/720,offset=w*s[8]*v;
   const delta=(v<.04?8*(1-v/.04):0)+(v>.97?6*(v-.97)/.03:0);
   const start=x+offset+delta+2,ww=w-2*(offset+delta)-4;
   ctx.drawImage(pouchPhotos[i],start,y+v*(h-3),ww,1.5,f*500,j,500,1)
  }
 }
 return ctx.canvas
}
const packagesReady=Promise.all([mark,...pouchPhotos].map(i=>i.decode())).then(()=>{bodyPrint=design();bags=sizes.map((s,i)=>wrapBag(i))});
function boundary(a,scale,r=.15){
 const points=[];
 for(let i=0;i<4;i++){
  const phase=a+i*PI/2;
  function push(x,z,u){points.push([scale*(x*cos(phase)+z*sin(phase)),scale*(z*cos(phase)-x*sin(phase)),(i+u)*900])}
  function corner(th,right){let x=(right?1:-1)*(1-r)+r*sin(th),z=1-r+r*cos(th);push(x,z,(x+1)/2)}
  for(let j=0;j<10;j++)corner((-1+j/10)*PI/4,false);
  for(let j=0;j<22;j++){let x=(2*j/22-1)*(1-r);push(x,1,(x+1)/2)}
  for(let j=0;j<10;j++)corner(j/10*PI/4,true);
 }
 points.push([points[0][0],points[0][1],3600]);return points;
}
function tin(ctx,a,pitch){
 const S=sin(pitch),C=cos(pitch);
 const gold=['#8c4e15','#f4cc67','#fffed3','#c8811b','#ffdc7f','#8b5015','#f3c571','#fffcc6','#b37625','#f2cb84'];
 function enamel(y0,y1,r,stops,texture){
   const pts=boundary(a,r);
   for(let k=0;k<pts.length-1;k++){
    const [x,z,u]=pts[k],[x2,z2,u2]=pts[k+1],dx=x2-x;if(dx<.0001)continue;
    const dz=z2-z,light=(dx*.82+dz*.49)/Math.hypot(dx,dz);
    const sx=x+.42*z,glint=Math.pow(Math.max(0,Math.cos(6*sx+1.45)),17);
    ctx.save();ctx.transform(dx+.004,dz*S,0,(y1-y0)*C,x-.002,y0*C+z*S);
    if(texture){
     ctx.drawImage(texture,u,0,u2-u,826,0,0,1,1);
     ctx.fillStyle='rgba(4,35,53,'+Math.max(0,(.85-light)*.39)+')';ctx.fillRect(0,0,1,1);
     const L=ctx.createLinearGradient(0,0,0,1);L.addColorStop(0,'#08243369');L.addColorStop(.045,'#14344708');L.addColorStop(.15,'#ffffff04');L.addColorStop(.86,'#ffffff00');L.addColorStop(1,'#0a30351f');ctx.fillStyle=L;ctx.fillRect(0,0,1,1)
    }else{
     const L=ctx.createLinearGradient(0,0,0,1);stops.forEach((s,j)=>L.addColorStop(j/(stops.length-1),s));ctx.fillStyle=L;ctx.fillRect(0,0,1,1);
     ctx.fillStyle='rgba(28,34,54,'+Math.max(0,(.90-light)*.31)+')';ctx.fillRect(0,0,1,1)
    }
    ctx.fillStyle='rgba(255,255,248,'+(glint*(texture?.085:.14)+Math.max(0,light-.85)*.3)+')';ctx.fillRect(0,0,1,1);
    ctx.restore()
   }
 }
 function cap(y,r,colors){
  const pts=boundary(a,r);
  ctx.beginPath();for(let [x,z] of pts)ctx.lineTo(x,y*C+z*S);ctx.closePath();
  const L=ctx.createLinearGradient(-1,y-.14,1,y+.14);colors.forEach((s,j)=>L.addColorStop(j/(colors.length-1),s));ctx.fillStyle=L;ctx.fill();
 }
 const rim=(y,h,r)=>{cap(y,r,gold);enamel(y,y+h,r,['#ffe2a0','#fff9b8','#e6ad4e','#a56321','#694218']);};
 rim(.844,.046,1.014);enamel(-.837,.85,1,null,bodyPrint);
 rim(-.872,.055,1.03);
 enamel(-1.043,-.866,1.021,['#f7f6f1','#fffefb','#f7f4ee','#dfdedc']);
 enamel(-1.078,-1.04,1.015,['#f4f3f2','#fff','#fff','#f6f4ee']);
 cap(-1.078,1.016,['#faf8f0','#fffdfa','#e3e2de','#f5f5ef']);cap(-1.08,.969,['#c5c7cb','#e2e1dd','#ffffff']);cap(-1.081,.963,['#f5f3ef','#ffffff','#e5e3e0']);
}
function pouch(ctx,a,index){
 const tex=bags[index];const steps=64;
 for(let side=0;side<2;side++){
  let phase=a+side*PI;
  function point(j){
    const t=2*j/steps-1,d=.26*(1-t*t);
    return [.87*t*cos(phase)+d*sin(phase),.76*t*cos(phase)+1.27*d*sin(phase),d*cos(phase)-.86*t*sin(phase)]
  }
  for(let j=0;j<steps;j++){
   const [x,b,z]=point(j),[x1,b1,z1]=point(j+1);
   const dx=(x1+b1-x-b)/2;if(dx<.00005)continue;
   let y=-1.32+z*.17,h=2.61-.045*(1-Math.abs(2*j/steps-1))+.036*z;
   ctx.save();ctx.transform(dx+.004,(z1-z)*.17,b-x,h,x-.002,y);ctx.drawImage(tex,side*500+500*j/steps,0,500/steps,720,0,0,1,1);
   ctx.fillStyle='rgba(0,0,0,'+Math.max(0,(1-dx*steps/1.6)*.6)+')';ctx.fillRect(0,0,1,1);
   ctx.fillStyle='rgba(255,240,224,'+Math.pow(Math.max(0,cos(x*7+2)),11)*.12+')';ctx.fillRect(0,0,1,1);ctx.restore();
  }
 }
}
function drawPack(canvas,id,yaw,tilt=.185){
 const c=canvas.getContext('2d'),s=canvas.width/3.32;
 c.setTransform(1,0,0,1,0,0);c.clearRect(0,0,canvas.width,canvas.height);
 c.setTransform(s,0,0,s,canvas.width*.5,canvas.height*.5);
 if(id===0){c.translate(0,.10);tin(c,yaw,tilt)}else pouch(c,yaw,id-1)
}
