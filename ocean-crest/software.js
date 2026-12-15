// Software triangle rasterizer for devices that disable WebGL.
import * as T from '../premium/lib/three.module.min.js'
const V=T.Vector3,M=T.Matrix4
const clamp=x=>x>255?255:x<0?0:x
const colors=new WeakMap(),data=new WeakMap()
function cacheBatch(o){
if(data.has(o))return data.get(o)
let m=new M(),col=new T.Color(),v=new V(),norm=new V(),normalMatrix=new T.Matrix3()
const surface=o.userData.surface,geometry=o.geometry,idx=geometry.index?.array,attr=geometry.attributes
const pos=attr.position,uv=attr.uv,N=pos.count,len=o.count*N,xyz=new Float32Array(len*3),light=new Float32Array(len),base=new Uint8ClampedArray(o.count*3),centers=new Float32Array(o.count*3)
const sun=new V(-.62,.71,.38).normalize()
for(let i=0;i<o.count;i++){
o.getMatrixAt(i,m);o.getColorAt(i,col);col.convertLinearToSRGB();normalMatrix.getNormalMatrix(m)
base[i*3]=col.r*255;base[i*3+1]=col.g*255;base[i*3+2]=col.b*255
v.setFromMatrixPosition(m).toArray(centers,i*3)
for(let j=0;j<N;j++){
v.fromBufferAttribute(pos,j).applyMatrix4(m).toArray(xyz,(i*N+j)*3)
norm.fromBufferAttribute(attr.normal,j).applyMatrix3(normalMatrix).normalize()
let cosine=norm.dot(sun)
light[i*N+j]=.72+norm.y*.12+.35*Math.max(0,cosine)+.08*Math.min(0,cosine)
}
}
let tex
const map=o.material.map
if(map?.image){if(!colors.has(map))colors.set(map,map.image.getContext('2d').getImageData(0,0,256,256).data);tex=colors.get(map)}
let result={xyz,idx,light,base,N,tex,uv:uv.array,centers,surface}
data.set(o,result);return result
}
export function software(canvas){
const g=canvas.getContext('2d'),rooms=[]
let W,H,picked,ids,depth,pix,frame,blocker,staged=false,meshWidth=0
const scratch=document.createElement('canvas'),buffer=scratch.getContext('2d',{willReadFrequently:true})
let p=new Float32Array(0),day=0,twilight=0,night=0
function renderBatch(o,pv,model,choice,quick){
const {xyz,idx,base,N,tex,light,uv,centers,surface}=cacheBatch(o)
const proj=new M().multiplyMatrices(pv,o.matrixWorld).elements
if(p.length<xyz.length)p=new Float32Array(xyz.length)
for(let j=0;j<xyz.length;j+=3){
let x=xyz[j],y=xyz[j+1],z=xyz[j+2],w=1/(proj[3]*x+proj[7]*y+proj[11]*z+proj[15])
p[j]=W*.5*(1+(proj[0]*x+proj[4]*y+proj[8]*z+proj[12])*w)
p[j+1]=H*.5*(1-(proj[1]*x+proj[5]*y+proj[9]*z+proj[13])*w)
p[j+2]=w
}
const count=idx?idx.length:N
for(let i=0;i<o.count;i++){
let first=i*N,off=i*3,x=centers[off],y=centers[off+1]
let fl=Math.max(0,Math.min(7,Math.floor((y-3.96)/3))),bl=centers[off+2]<6&&x< -18?1:x<4.8?2:3
let chosen=model&&choice.block===bl&&choice.floor===fl&&y>=4&&y<28,lit=surface==='lamp'||surface==='window'&&Math.sin(x*8+y*13)>-.39
let r=base[off],gr=base[off+1],b=base[off+2],id=model&&y>=3.95&&y<28?bl*10+fl:0
for(let j=0;j<count;j+=3){
let a=idx?idx[j]:j,bb=idx?idx[j+1]:j+1,c=idx?idx[j+2]:j+2
let A=(first+a)*3,B=(first+bb)*3,C=(first+c)*3
let ax=p[A],ay=p[A+1],az=p[A+2],bx=p[B],by=p[B+1],bz=p[B+2],cx=p[C],cy=p[C+1],cz=p[C+2]
let area=(bx-ax)*(cy-ay)-(by-ay)*(cx-ax)
if(area>=-.04||az<0||bz<0||cz<0)continue
let x1=Math.max(0,Math.ceil(Math.min(ax,bx,cx))),x2=Math.min(W-1,Math.floor(Math.max(ax,bx,cx))),y1=Math.max(0,Math.ceil(Math.min(ay,by,cy))),y2=Math.min(H-1,Math.floor(Math.max(ay,by,cy)))
if(x1>x2||y1>y2)continue
let dx1=(by-cy)/area,dy1=(cx-bx)/area,dx2=(cy-ay)/area,dy2=(ax-cx)/area
let lightA=light[first+a],lightB=light[first+bb],lightC=light[first+c]
let u1=uv[a*2],u2=uv[bb*2],u3=uv[c*2],v1=uv[a*2+1],v2=uv[bb*2+1],v3=uv[c*2+1]
for(let py=y1;py<=y2;py++){
let alpha=(x1-cx)*dx1+(py-cy)*dy1,beta=(x1-cx)*dx2+(py-cy)*dy2
for(let px=x1,ptr=W*py+x1;px<=x2;px++,ptr++,alpha+=dx1,beta+=dx2){
let gamma=1-alpha-beta
if(alpha<-.00001||beta<-.00001||gamma<-.00001)continue
let z=alpha*az+beta*bz+gamma*cz
if(z<=depth[ptr])continue
depth[ptr]=z;ids[ptr]=id
let f=alpha*lightA+beta*lightB+gamma*lightC
let red=r*f,green=gr*f,blue=b*f
if(tex){
let U=(255.99*(alpha*u1+beta*u2+gamma*u3))&255,V=255-((alpha*v1+beta*v2+gamma*v3)*255.99&255),index=(V*256+U)*4
red*=tex[index]/255;green*=tex[index+1]/255;blue*=tex[index+2]/255
}
let flame=lit?(surface==='lamp'?168:39+night*166+twilight*25):0
let stripe=chosen?(surface==='window'?56:18):0
if(chosen&&Math.abs(y-(4+3*fl))<.18)stripe=125
let grain=((px*173+py*811+px*py*27)%11-5)*.59
let R=red*(1+.11*twilight-.71*night)+flame+stripe+grain,G=green*(1-.02*twilight-.64*night)+flame*.68+stripe*.46+grain,Bl=blue*(1-.14*twilight-.51*night)+night*13+flame*.33-stripe*.21+grain
pix[ptr]=((255<<24)|(clamp(Bl)<<16)|(clamp(G)<<8)|clamp(R))
}
}
}
}
}
function shade(model){
const taps=[1,-1,W,-W,3*W+3,-3*W-3,3*W-3,-3*W+3,8,-8,8*W,-8*W,16*W+8,-16*W-8,16*W-8,-16*W+8]
let reach=model?4:1.35
for(let i=16*W+9;i<pix.length-16*W-9;i++){
if(!depth[i])continue
let z=1/depth[i],shade=0
for(let j=0;j<taps.length;j++){let t=z-1/depth[i+taps[j]];if(t>reach*(.015+j*.008)&&t<reach*2)shade+=(1-t/(reach*2))}
if(shade>.15){
let f=1-Math.min(.47,shade*.053),cur=pix[i]
pix[i]=(255<<24)|((f*(cur&255))|0)|((f*((cur>>8)&255))<<8)|((f*((cur>>16)&255))<<16)
}
}
}
return {setPixelRatio(){},setSize(w,h){if(canvas.width!==w||canvas.height!==h){canvas.width=w;canvas.height=h}},
pick(x,y){return ids?.[Math.floor(y*H/canvas.height)*W+Math.floor(x*W/canvas.width)]},
render(scene,camera,s,sky,yaw,elev,fov,quick=false){
let w=canvas.width,h=canvas.height
night=Math.max(0,s.time/50-1);twilight=1-Math.abs(1-s.time/50)
const model=s.page==='model'
if(model && sky)g.drawImage(sky,0,0,w,h)
else {let gradient=g.createRadialGradient(w*.6,h*.44,0,w*.6,h*.4,w*.72);gradient.addColorStop(0,'#61756c');gradient.addColorStop(1,'#0d202a');g.fillStyle=gradient;g.fillRect(0,0,w,h)}
if(night){g.fillStyle='rgba(3,16,43,'+night*.75+')';g.fillRect(0,0,w,h)}
if(s.time<50){g.fillStyle='rgba(236,252,255,'+(50-s.time)*.003+')';g.fillRect(0,0,w,h)}

const factor=quick?.55:Math.min(1.35,1700/w)
let nw=Math.round(w*factor),nh=Math.round(h*factor)
if(W!==nw||H!==nh){
W=nw;H=nh;scratch.width=W;scratch.height=H;frame=buffer.createImageData(W,H);pix=new Uint32Array(frame.data.buffer);depth=new Float32Array(W*H);ids=new Uint8Array(W*H)
}else{depth.fill(0);pix.fill(0);ids.fill(0)}
scene.updateMatrixWorld()
const pv=new M().multiplyMatrices(camera.projectionMatrix,camera.matrixWorldInverse)
scene.traverseVisible(o=>{if(o.isInstancedMesh)renderBatch(o,pv,model,s,quick)})
if(!quick)shade(model)
buffer.putImageData(frame,0,0)
g.drawImage(scratch,0,0,w,h)
}}
}
