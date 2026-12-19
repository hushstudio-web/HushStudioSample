// The front surface of a cylinder is parametrised by sin(a) and cos(a).
// Each column samples the unwrapped pack print at the visible longitude.
// A slight downward camera pitch reveals the lid and the mouth of the jar.
function paintJar(canvas,print,index,yaw=0,tilt=.155,open=0,scoop){
 const g=canvas.getContext('2d'),PI=Math.PI,T=PI*2,s=Math.sin(tilt),c=Math.cos(tilt),x=380
 g.resetTransform();g.clearRect(0,0,canvas.width,canvas.height)
 if(canvas.width===1160&&canvas.height===1230)g.translate(0,330)
 else g.scale(canvas.width/760,canvas.height/900)
 const shading=(x0,y0,x1,y1,colors)=>{
  const f=g.createLinearGradient(x0,y0,x1,y1)
  colors.forEach(([v,k])=>f.addColorStop(v,k));return f
 }
 function disk(xx,yy,r,h,col){
   g.fillStyle=col;g.beginPath();g.ellipse(xx,yy,r,h,0,0,T);g.fill()
 }
 function surface(r,y,b,up,down,rad=0){
  g.beginPath();g.moveTo(x-r,y+rad);g.quadraticCurveTo(x-r,y,x-r+rad,y);
  g.ellipse(x,y,r-rad,up,0,PI,0,true);g.quadraticCurveTo(x+r,y,x+r,y+rad)
  g.lineTo(x+r,b-rad);g.quadraticCurveTo(x+r,b,x+r-rad,b)
  g.ellipse(x,b,r-rad,down,0,0,PI);g.quadraticCurveTo(x-r,b,x-r,b-rad);g.closePath()
 }
 const f0=index===0,r=231,half=f0?235:209,mid=450,by=mid+c*(half+49),ty=mid-c*(half-49),tarc=r*s*.84,barc=r*s*1.23
 const tone=['#fddde0','#ffb144','#71381c','#f8dcd0','#b96938','#f1d0be'][index]
 const bot=by+5
 disk(x,by-4,r-5,barc+10,'#74301d');disk(x,by-5,r-4,barc+9,tone)
 disk(x,ty,r,tarc+1,tone)
 g.save()
 surface(r,ty,bot,tarc,barc,11);g.clip()
 g.fillStyle=tone;g.fillRect(x-r,ty,r*2,bot+barc-ty)
 // Horizontal projection and cylindrical UV coordinates; use at least
 // one source texel for every column, even at the silhouette.
 let w=print.width,h=print.height
 for(let k=-r;k<r;k++){
  let u=(k+.5)/r,v=Math.sqrt(1-u*u),a=Math.asin(u),q=(a-yaw)/T+.5
  q-=Math.floor(q)
  let sw=Math.min(22,w/(T*r*v)),sy=ty+v*tarc-2
  g.drawImage(print,Math.max(0,Math.min(w-sw,q*w-sw/2)),0,sw,h,x+k,sy,1.04,bot+barc*v-sy+5)
 }
 g.fillStyle=shading(x-r,0,x+r,0,[[0,'#2b060234'],[.034,'#ffe9ce44'],[.089,'#ffecee66'],[.19,'#ffffff04'],[.5,'#ffffff00'],[.67,'#48082404'],[.88,'#3f031531'],[.964,'#34001150'],[.995,'#ffceac6c'],[1,'#6219193d']]);g.fillRect(0,0,760,900)
 g.fillStyle=shading(0,ty,0,ty+tarc+70,[[0,'#2d0a0aab'],[.44,'#4713093b'],[1,'#642b1300']]);g.globalAlpha=1-open*.8;g.fillRect(0,ty,760,tarc+72)
 g.restore()
 g.beginPath();g.ellipse(x,by+1,r-9,barc,0,0,PI);g.strokeStyle='#fffbf65e';g.lineWidth=4;g.stroke()
 if(open>.001){
   disk(x,ty,r-2,tarc,'#fff5ea');disk(x,ty,r-11,tarc*.95,tone)
   if(scoop&&scoop.width){
    let w=(f0?342:370)*open;g.save();g.translate(x,ty-(f0?69:82)*open);g.rotate(-.248+.24*open);g.drawImage(scoop,-w/2,-w/2,w,w*scoop.height/scoop.width);g.restore()
   }
 }
 if(open>=.94)return
 const R=243,L=116*c,top=ty-L+9,arc=R*s*.86
 g.save()
 g.translate(x+open*250,top+L*.5-open*246);g.rotate(open*.56);g.translate(-x,-top-L*.5)
 g.globalAlpha=Math.max(0,1-Math.max(0,open-.48)/.46)
 const dark=shading(x-R,0,x+R,0,[[0,'#210c0c'],[.055,'#421c1a'],[.122,'#60332c'],[.23,'#41201c'],[.48,'#36130e'],[.8,'#230d0e'],[.938,'#180806'],[.99,'#542825'],[1,'#351311']])
 disk(x,top,R,arc,'#512622')
 surface(R,top,ty+8,arc,arc,7);g.fillStyle=dark;g.fill()
 // Moulded screw cap with physically spaced ridges.
 const N=160
 g.save();g.clip()
 for(let j=0;j<N;j++){
   let a=T*j/N+yaw-open*2.7,u=Math.cos(a);if(u<0)continue
   let xx=x+R*Math.sin(a),yy=top+u*arc+11,w=8.8*u
   let rgb=shading(xx-w*.5,0,xx+w*.5,0,[[0,'#1e090afa'],[.16,'#240c0bce'],[.28,'#b975636e'],[.55,'#35111015'],[.92,'#1c090846'],[1,'#170505cc']])
   if(w<.2)continue
   g.fillStyle=rgb;g.beginPath();g.roundRect(xx-w*.5,yy,w,L-23,Math.min(w*.46,3.8));g.fill()
   g.fillStyle='#ffebdb42';g.fillRect(xx-w*.28,yy+1,w*.42,2.6)
 }
 g.restore()
 for(let [yy,col,wd] of [[ty-1,'#250707cf',3],[ty+1,'#b581664a',1.7],[ty+6,'#210b0a',3],[top+4,'#d9977a44',3]]){
  g.beginPath();g.ellipse(x,yy,R-5,arc,0,0,PI);g.strokeStyle=col;g.lineWidth=wd;g.stroke()
 }
 disk(x,top,R-1,arc,shading(x-R,0,x+R,0,[[0,'#572421'],[.1,'#cd8a79'],[.4,'#64322e'],[.84,'#3b1616'],[1,'#8a4942']]))
 disk(x,top-1,R-7,arc*.946,'#260909')
 disk(x,top+1,R-11,arc*.88,shading(x-R,top-arc,x+R,top+arc,[[0,'#8f554c'],[.21,'#72423a'],[.78,'#49231f'],[1,'#66312c']]))
 g.save();g.translate(x,top);g.scale(1,arc/R);g.rotate(yaw);g.fillStyle='#fff6e923';g.font='bold 67px sans-serif';g.textAlign='center';g.fillText('amore',0,20);g.restore()
 g.restore()
}
if(typeof module!=='undefined')module.exports=paintJar
