import * as T from './lib/three.module.min.js'
const clamp=T.MathUtils.clamp,pi=Math.PI
function renderer(el){
 const canvas=document.createElement('canvas'),context=canvas.getContext('webgl2',{antialias:true,alpha:true})
 if(!context)return null
 const r=new T.WebGLRenderer({canvas,context,alpha:true,antialias:true})
 r.setClearColor(0,0);el.append(canvas);return r
}
function size(r,w,h){
 r.setPixelRatio(Math.min(devicePixelRatio,Math.sqrt(8294400/(w*h)),4096/Math.max(w,h)))
 r.setSize(w,h,false)
}
export async function exterior(mount){
 const photo=mount.querySelector('img');await photo.decode()
 const r=renderer(mount)
 if(!r){
 const img=mount.querySelector('img')
 return {move:(x,y)=>{img.style.transform='perspective(1250px) translateZ(12px) rotateY('+(x*.95)+'deg) rotateX('+(-y*.92)+'deg)'}}
 }
 const tex=new T.Texture(photo);tex.colorSpace=T.SRGBColorSpace;tex.needsUpdate=true
 const scene=new T.Scene(),camera=new T.OrthographicCamera(-8,8,4.5,-4.5,.1,100)
 // A textured architectural relief with inset windows, doors and stepped approach.
 const g=new T.PlaneGeometry(16,9,320,180)
 const p=g.attributes.position
 for(let i=0;i<p.count;i++){
 const x=Math.abs(p.getX(i)),y=p.getY(i)
 let z=0
 const recess=(x,half,top,base,round)=>clamp(12*Math.min(half-Math.abs(x),y-base,top-y-round*(x/half)**2),0,1)
 // The villa extends across the central 54% of the frame.
 z=2.2*clamp((4.34-x)*11,0,1)*clamp((3.23-y)*11,0,1)
 if(y>2.33&&x<2.25&&y<4.2-.4*x)z+=.88
 z-=.74*recess(x,.95,-.88,-3.19,.46)
 z-=.46*recess(x-2.84,.99,-.99,-3.18,.4)
 for(const column of [0,1.5,3])z-=.55*recess(x-column,.64,1.25,-.36,.32)
 if(x<4.4&&(Math.abs(y-1.61)<.085||Math.abs(y+.64)<.074))z+=.22
 if(y< -3.34)z+=( -3.34-y)*1.6
 p.setZ(i,z)
 }
 scene.add(new T.Mesh(g,new T.MeshBasicMaterial({map:tex,side:T.DoubleSide})))
 let frame=0,a=0,b=0
 function draw(){
 frame=0
 camera.position.set(a*.24,b*.28,13);camera.lookAt(0,0,0)
 r.render(scene,camera)
 }
 function move(x,y){a=x;b=y;if(!frame)frame=requestAnimationFrame(draw)}
 function resize(){
 const w=mount.clientWidth,h=mount.clientHeight,k=Math.min(16/w,9/h)*.4975
 camera.left=-k*w;camera.right=k*w;camera.top=k*h;camera.bottom=-k*h
 camera.updateProjectionMatrix();size(r,w,h);draw()
 }
 new ResizeObserver(resize).observe(mount);resize()
 return {move}
}
export function floorPlan(mount,tag){
 const r=renderer(mount),world=new T.Scene(),cam=new T.PerspectiveCamera(40,1,.1,120)
 const layer=document.createElement('div');layer.className='tags'
 const tables=[[-2.35,2.12,4,.83],[2.35,2.12,4,.83],[-2.42,-1.68,2,.66],[2.35,-1.68,6,.99]]
 const buttons=tables.map((a,i)=>{const b=tag(i);layer.append(b);return b})
 mount.append(layer)
 const cpu=r?null:document.createElement('canvas')
 if(cpu){mount.prepend(cpu);cpu.className='renderFallback'}
 const surface=r?.domElement||cpu,meshes=[],targets=[]
 const cube=new T.BoxGeometry(),round=new T.CylinderGeometry(1,1,1,24),orb=new T.SphereGeometry(1,16,12)
 let angle=-.13,elevation=.79,distance=1,w,h,frame=0,ready=false
 function drawSoon(){if(ready&&!frame)frame=requestAnimationFrame(draw)}
 const mat=(color,options={})=>new T.MeshStandardMaterial({color,roughness:.62,...options})
 const walnut=mat(0x623424),brass=mat(0xe9ab56,{metalness:.31,roughness:.24}),terra=mat(0xb26443),stone=mat(0xb89679),carved=mat(0x5e3121,{side:T.DoubleSide})
 const atlas=new Image()
 atlas.onload=()=>{
 if(!r){drawSoon();return}
 ;[walnut,terra,stone,carved].forEach((m,i)=>{
 const tex=new T.Texture(atlas);tex.colorSpace=T.SRGBColorSpace;tex.offset.set(i%2*.5+.007,i<2?.507:.007);tex.repeat.set(.486,.486)
 tex.anisotropy=4;tex.needsUpdate=true
 m.map=tex;m.color.set(i===2?0xb99876:0xf8dfc5);m.bumpMap=tex;m.bumpScale=.055;m.needsUpdate=true
 });drawSoon()
 }
 atlas.src='img/materials.webp'
 const edge=mat(0x33170f),wine=mat(0x9e2d1d),linen=mat(0xe2b77e),china=mat(0xfff2cf),water=mat(0x322a27),leaf=mat(0x3b6c30),sage=mat(0x708330),coal=mat(0x222226),steel=mat(0xd3d2ce,{metalness:.35}),glass=mat(0xd3b797,{transparent:true,opacity:.52}),lit=mat(0xffbc5c,{emissive:0xff9c3e,emissiveIntensity:2}),mirror=mat(0x896651)
 function part(parent,geo,m,x,y,z,sx,sy,sz){
 const mesh=new T.Mesh(geo,m);mesh.position.set(x,y,z);mesh.scale.set(sx,sy,sz);parent.add(mesh);meshes.push(mesh);return mesh
 }
 const box=(p,...args)=>part(p,cube,...args),ball=(p,...args)=>part(p,orb,...args)
 const cyl=(p,m,x,y,z,r,h)=>part(p,round,m,x,y,z,r,h,r)
 function group(parent,x,y,z,a=0){
 let p=new T.Group();p.position.set(x,y,z);p.rotation.y=a;parent.add(p);return p
 }
 const c=document.createElement('canvas');c.width=c.height=128;const ctx=c.getContext('2d')
 const grad=ctx.createRadialGradient(64,64,0,64,64,64)
 grad.addColorStop(0,'#fff');grad.addColorStop(.22,'#ffffff90');grad.addColorStop(1,'#ffffff00')
 ctx.fillStyle=grad;ctx.fillRect(0,0,128,128)
 const halo=new T.CanvasTexture(c)
 const shadowMaterial=new T.MeshBasicMaterial({map:halo,color:0x190803,opacity:.94,transparent:true,depthWrite:false})
 function shadow(parent,x,z,s){
 const shade=new T.Mesh(new T.PlaneGeometry(s,s),shadowMaterial);shade.rotation.x=-pi/2;shade.position.set(x,.017,z);parent.add(shade)
 }
 function glow(parent,x,y,z,s){
 const fire=new T.Sprite(new T.SpriteMaterial({map:halo,color:0xffac48,transparent:true,blending:T.AdditiveBlending,depthWrite:false}))
 fire.position.set(x,y,z);fire.scale.setScalar(s);parent.add(fire)
 }
 function plant(x,z,s=1){
 const base=group(world,x,0,z);base.scale.setScalar(s)
 shadow(base,0,0,1.6);ball(base,brass,0,.34,0,.35,.4,.35);cyl(base,edge,0,.58,0,.31,.07)
 for(let i=0;i<14;i++){
 const stem=group(base,0,.5,0,i*2.4),len=.42+(i%4)*.12
 ball(stem,i%3?leaf:sage,0,.19+len*.62,.28,.083,len,.14).rotation.x=.38+(i%4)*.16
 }
 }
 function lamp(x,y,z){
 box(world,brass,x,y,z,.26,.48,.25);box(world,lit,x,y,z+.05,.2,.35,.21)
 for(let d of [-1,1])box(world,brass,x+d*.085,y,z+.16,.017,.4,.018)
 glow(world,x,y,z+.23,1.25)
 }
 function light(x,y,z,strength){
 let point=new T.PointLight(0xffb564,strength,5.8,2);point.position.set(x,y,z);world.add(point)
 }
 // Plinth, stone tiles, carved rails and plaster piers.
 box(world,edge,0,-.28,0,10.6,.46,11.7)
 box(world,brass,0,-.14,0,10.62,.043,11.72)
 const flooring=mat(0xb39174),floorImage=new Image()
 let limestone=null
 floorImage.onload=()=>{
 if(r){
 const tex=new T.Texture(floorImage);tex.colorSpace=T.SRGBColorSpace;tex.anisotropy=8;tex.needsUpdate=true
 flooring.map=tex;flooring.color.set(0xffeddc);flooring.bumpMap=tex;flooring.bumpScale=.022;flooring.needsUpdate=true
 }else{
 const tile=document.createElement('canvas');tile.width=tile.height=2048
 let tex=tile.getContext('2d');tex.drawImage(floorImage,0,0,2048,2048);limestone=tex.getImageData(0,0,2048,2048).data
 }
 drawSoon()
 }
 floorImage.src='img/floor.webp'
 part(world,new T.BoxGeometry(1,1,1,32,1,36),flooring,0,-.05,0,10,.1,11)
 for(let s of [-1,1]){
 box(world,walnut,s*5.1,.16,0,.23,.37,11.5)
 box(world,brass,s*5.1,.355,0,.25,.03,11.5)
 for(let z of [-5.39,-3.55,.3,5.25]){
 box(world,terra,s*5,1.38,z,.42,2.76,.42)
 for(let y of [.3,.41,2.47,2.67])box(world,brass,s*5,y,z,.51,.08,.51)
 }
 for(let z of [-1.6,2.76]){
 box(world,carved,s*5,.63,z,.15,1.2,3.65)
 box(world,walnut,s*5,1.27,z,.23,.1,3.65)
 }
 plant(s*4.35,4.45,1.08);plant(s*4.32,-3.04,.84)
 }
 box(world,terra,0,1.43,-5.5,10.4,2.86,.25)
 box(world,walnut,0,2.84,-5.5,10.55,.16,.45)
 box(world,brass,0,2.76,-5.28,10.5,.045,.04)
 // Bar, walnut shelves, bottles and brass rails.
 box(world,edge,0,1.38,-5.27,4.15,2.45,.15)
 for(let y of [.95,1.46,1.97]){
 box(world,walnut,0,y,-5.07,4.1,.056,.44)
 box(world,lit,0,y+.025,-5.18,3.99,.028,.032)
 for(let i=0;i<16;i++){
 let x=(i-7.5)*.24,m=[wine,brass,leaf,linen,water][(i+Math.floor(y*5))%5]
 let height=.19+(i%3)*.05
 cyl(world,m,x,y+height/2+.03,-5.01,.074,height)
 cyl(world,m,x,y+height+.08,-5.01,.034,.129)
 cyl(world,linen,x,y+.15,-5.01,.075,.066)
 }
 }
 for(let x of [-2,-1,0,1,2])box(world,brass,x,1.56,-4.91,.036,1.91,.035)
 box(world,carved,0,.55,-4.03,4.31,1.09,.52)
 box(world,brass,0,.98,-4,4.5,.08,.65)
 box(world,walnut,0,1.095,-4,4.58,.15,.74)
 for(let i=-2;i<=2;i++){
 const x=i*.82
 box(world,brass,x,.53,-3.76,.046,.84,.032)
 if(Math.abs(i)===2){cyl(world,lit,x,1.32,-4,.069,.3);glow(world,x,1.42,-4,.8)}
 }
 for(let x of [-4.55,-2.35,2.35,4.55])lamp(x,2,-5.2)
 light(0,2.7,-3.75,10)
 // Kitchen and washroom.
 for(let s of [-1,1]){
 box(world,terra,s*2.55,.72,-4.58,.15,1.44,1.9)
 box(world,brass,s*2.55,1.47,-4.58,.19,.06,1.9)
 box(world,walnut,s*3.75,.41,-4.86,2.15,.82,.92)
 box(world,stone,s*3.75,.88,-4.86,2.23,.11,1.02)
 }
 for(let x of [3.24,4.25]){
 ball(world,brass,x,1.73,-5.34,.422,.565,.051)
 ball(world,mirror,x,1.73,-5.3,.38,.53,.05)
 cyl(world,china,x,.994,-4.76,.31,.146)
 cyl(world,stone,x,1.07,-4.76,.25,.009)
 cyl(world,brass,x,1.12,-5.11,.027,.38)
 box(world,brass,x,1.31,-5.01,.05,.055,.25)
 }
 box(world,coal,-3.81,.97,-4.81,1.76,.05,.77)
 for(let i=0;i<3;i++){
 const x=-3.2-.62*i
 cyl(world,brass,x,1.12,-4.8,.256,.24);cyl(world,coal,x,1.25,-4.8,.22,.012)
 cyl(world,wine,x,1.26,-4.8,.206,.012)
 box(world,edge,x,1.2,-4.47,.07,.069,.34)
 }
 box(world,steel,-3.77,2.19,-5.01,1.98,.23,.74)
 box(world,lit,-3.77,2.03,-4.78,1.75,.035,.09)
 for(let i=-1;i<=1;i++)box(world,coal,-3.77+i*.48,2.2,-4.627,.39,.075,.03)
 // Each place setting and chair is built around a tabletop with a selection target.
 tables.forEach(([x,z,count,radius],id)=>{
 const root=group(world,x,0,z)
 shadow(root,0,0,4)
 for(const [y,r,h,m] of [[.07,.45,.1,walnut],[.13,.39,.04,brass],[.46,.14,.65,walnut],[.73,.36,.085,brass],[.81,radius,.125,walnut],[.84,radius+.006,.015,brass]])
 cyl(root,m,0,y,0,r,h)
 ball(root,walnut,0,.42,0,.235,.26,.235)
 const top=cyl(root,walnut,0,.875,0,radius,.012);top.userData.id=id;targets.push(top)
 for(let i=0;i<count;i++){
 const side=group(root,0,0,0,(i/count)*pi*2+(count===2?pi/2:pi/4))
 const d=radius-.246
 cyl(side,brass,0,.895,d,.186,.024)
 cyl(side,china,0,.912,d,.166,.022)
 box(side,linen,0,.934,d,.102,.022,.231)
 box(side,brass,0,.949,d,.115,.012,.034)
 for(let u of [-1,1])box(side,brass,.21*u,.901,d,.019,.023,.26)
 cyl(side,glass,.159,.987,d-.207,.054,.184)
 const chair=group(side,0,0,radius+.27)
 shadow(chair,0,0,1.35)
 for(let a of [-1,1])for(let b of [-1,1]){
 const leg=cyl(chair,walnut,.209*a,.26,.207*b,.036,.51)
 leg.rotation.z=.055*a;leg.rotation.x=-.055*b
 cyl(chair,brass,.217*a,.048,.215*b,.039,.07)
 }
 cyl(chair,walnut,0,.47,0,.353,.092)
 cyl(chair,linen,0,.547,0,.335,.091)
 const back=new T.CylinderGeometry(.37,.342,.485,16,1,true,-1.08,2.16)
 part(chair,back,carved,0,.788,0,1,1,1)
 for(let y of [.57,1.05]){
 let rim=part(chair,new T.TorusGeometry(.365,.034,6,24,2.2),walnut,0,y,0,1,1,1)
 rim.rotation.set(pi/2,0,pi/2-1.1)
 }
 for(let j of [-1,1])cyl(chair,brass,j*.31,.8,.164,.023,.5)
 }
 cyl(root,brass,0,.974,0,.112,.18)
 cyl(root,lit,0,1.134,0,.075,.163)
 glow(root,0,1.21,0,.8)
 light(x,2.38,z,6.2)
 })
 const sun=new T.DirectionalLight(0xffdfb5,1.17);sun.position.set(-4,9,4);world.add(sun)
 world.add(new T.HemisphereLight(0xffe1be,0xffb075,1.05))
 world.updateMatrixWorld(true)
 // Depth-buffered software projection for devices without WebGL 2.
 const v=new T.Vector3(),proj=new T.Matrix4()
 let pixels=null,geomCache=null
 function software(){
 const ctx=cpu.getContext('2d'),W=cpu.width,H=cpu.height
 const img=ctx.createImageData(W,H),data=img.data
 const buffer=new Float32Array(W*H).fill(2)
 if(!pixels&&atlas.naturalWidth){
 const tile=document.createElement('canvas');tile.width=tile.height=1254
 let tex=tile.getContext('2d');tex.drawImage(atlas,0,0);pixels=tex.getImageData(0,0,1254,1254).data
 }
 if(!geomCache){
 geomCache=meshes.map(mesh=>{
 const mat=mesh.material,geo=mesh.geometry
 const idx=geo.index.array
 const verts=[],pt=new T.Vector3(),n=new T.Vector3()
 const {position,normal,uv}=geo.attributes
 const tone=mat.color.clone().convertLinearToSRGB()
 const tile=[walnut,terra,stone,carved].indexOf(mat)
 for(let j=0;j<position.count;j++){
 pt.fromBufferAttribute(position,j).applyMatrix4(mesh.matrixWorld)
 n.fromBufferAttribute(normal,j).transformDirection(mesh.matrixWorld)
 const light=clamp(.62+.33*n.y+.09*n.z-.19*n.x,.22,1)
 const u=uv.getX(j),t=1-uv.getY(j)
 let shade=light,brightness=0
 if(mat===flooring)shade=1.13
 if(tile===2&&pt.y<.02){
 const distance=Math.hypot(Math.abs(pt.x)-2.35,Math.abs(pt.z)-2)
 shade*=.69+.25*Math.min(1,distance/2)
 shade*=1-.36*Math.max(0,(Math.abs(pt.x)-4))
 }
 for(const [x,z] of tables){
 const d=(pt.x-x)**2+(pt.z-z)**2
 brightness+=.47/(1+d*.92)
 }
 brightness+=.36*Math.max(0,(-pt.z-3)/2)
 if(mat!==flooring)shade*=.83+brightness
 if(mat===lit)shade=1.65
 verts.push({pos:pt.clone(),p:pt.clone(),s:shade,u:mat===flooring?u*2047:9+(tile%2)*627+u*608,t:mat===flooring?t*2047:9+(tile>1?627:0)+t*608})
 }
 return {verts,idx,tile,colors:[tone.r*255,tone.g*255,tone.b*255],mat}
 })
 }
 for(const {verts,idx,tile,colors,mat} of geomCache){
 const textured=pixels&&tile>=0
 for(let v of verts){
 let p=v.p.copy(v.pos).applyMatrix4(proj)
 p.x=(p.x+1)*W*.5;p.y=(1-p.y)*H*.5
 }
 for(let j=0;j<idx.length;j+=3){
 const A=verts[idx[j]],B=verts[idx[j+1]],C=verts[idx[j+2]]
 const a=A.p,b=B.p,c=C.p
 const x0=Math.max(0,Math.ceil(Math.min(a.x,b.x,c.x))),x1=Math.min(W-1,Math.floor(Math.max(a.x,b.x,c.x)))
 const y0=Math.max(0,Math.ceil(Math.min(a.y,b.y,c.y))),y1=Math.min(H-1,Math.floor(Math.max(a.y,b.y,c.y)))
 if(x0>x1||y0>y1)continue
 const e1x=b.x-a.x,e1y=b.y-a.y,e2x=c.x-a.x,e2y=c.y-a.y
 const det=e1x*e2y-e2x*e1y
 if(Math.abs(det)<.01||(det>0&&mat!==carved))continue
 const du=e2y/det,dv=-e1y/det
 for(let y=y0;y<=y1;y++){
 let u=((x0-a.x)*e2y-(y-a.y)*e2x)/det,v=((y-a.y)*e1x-(x0-a.x)*e1y)/det
 for(let x=x0;x<=x1;x++,u+=du,v+=dv){
 const t=1-u-v
 if(t<-.0001||u<-.0001||v<-.0001)continue
 let k=y*W+x,z=t*a.z+u*b.z+v*c.z
 if(z>=buffer[k]||z<0||z>1)continue
 buffer[k]=z
 let s=t*A.s+u*B.s+v*C.s
 const m=4*k
 if(mat===flooring&&limestone){
 const addr=4*(((A.t*t+B.t*u+C.t*v)|0)*2048+((A.u*t+B.u*u+C.u*v)|0))
 data[m]=limestone[addr]*s;data[m+1]=limestone[addr+1]*s*.94;data[m+2]=limestone[addr+2]*s*.88
 }else if(textured){
 const addr=4*(((A.t*t+B.t*u+C.t*v)|0)*1254+((A.u*t+B.u*u+C.u*v)|0))
 if(tile===2)s*=.76
 data[m]=pixels[addr]*s*1.16;data[m+1]=pixels[addr+1]*s;data[m+2]=pixels[addr+2]*s*.88
 }else{
 data[m]=colors[0]*s*1.1;data[m+1]=colors[1]*s*.99;data[m+2]=colors[2]*s*.85
 }
 data[m+3]=255
 }
 }
 }
 }
 ctx.putImageData(img,0,0)
 ctx.globalCompositeOperation='lighter'
 const lights=tables.map(([x,z])=>[x,1.15,z,.62]).concat([[-4.55,2,-5.06,1.18],[-2.35,2,-5.06,1.18],[2.35,2,-5.06,1.18],[4.55,2,-5.06,1.18]])
 for(const [x,y,z,s] of lights){
 const p=new T.Vector3(x,y,z).applyMatrix4(proj),cx=(p.x+1)*W*.5,cy=(1-p.y)*H*.5
 const d=s*H/12/distance
 const grd=ctx.createRadialGradient(cx,cy,0,cx,cy,d)
 grd.addColorStop(0,'#ffce6677');grd.addColorStop(.22,'#ff912944');grd.addColorStop(1,'#ff6a0000')
 ctx.fillStyle=grd;ctx.fillRect(cx-d,cy-d,2*d,2*d)
 }
 ctx.globalCompositeOperation='source-over'
 }
 function draw(){
 frame=0
 if(mount.hidden||!w||!h)return
 const d=Math.max(19.5,15.2/cam.aspect)*distance
 cam.position.set(d*Math.sin(angle)*Math.cos(elevation),d*Math.sin(elevation)+.6,d*Math.cos(angle)*Math.cos(elevation))
 cam.lookAt(0,.48,0);cam.updateMatrixWorld()
 proj.multiplyMatrices(cam.projectionMatrix,cam.matrixWorldInverse)
 if(r)r.render(world,cam);else {
 const factor=drag?Math.min(.85,Math.sqrt(405000/w/h)):Math.min(1.45,Math.sqrt(3100000/w/h))
 if(cpu.width!==Math.floor(w*factor)){cpu.width=w*factor;cpu.height=h*factor}
 software()
 }
 tables.forEach(([x,z],i)=>{
 const b=buttons[i];v.set(x,1.19,z).project(cam)
 b.style.left=(v.x+1)*50+'%';b.style.top=((1-v.y)*h/2-30)+'px'
 b.hidden=Math.abs(v.x)>.95||v.y>.91||v.y<-.86
 })
 }
 function resize(){
 w=mount.clientWidth;h=mount.clientHeight
 if(!w||!h)return
 cam.aspect=w/h;cam.updateProjectionMatrix()
 if(r)size(r,w,h);else{const factor=Math.min(1.45,Math.sqrt(3100000/w/h));cpu.width=w*factor;cpu.height=h*factor}
 draw()
 }
 function zoom(i){
 if(i===2){angle=-.13;elevation=.79;distance=1}
 else distance=clamp(distance*(i===0?.84:1.2),.46,1.36)
 drawSoon()
 }
 let drag=null
 surface.onpointerdown=e=>{surface.setPointerCapture(e.pointerId);drag={x:e.clientX,y:e.clientY,a:angle,t:elevation}}
 surface.onpointermove=e=>{
 if(!drag)return
 angle=clamp(drag.a-(e.clientX-drag.x)*.006,-1.34,1.34)
 elevation=clamp(drag.t+(e.clientY-drag.y)*.006,.29,1.49)
 drawSoon()
 }
 surface.onpointerup=e=>{
 if(drag&&Math.hypot(e.clientX-drag.x,e.clientY-drag.y)<6){
 const rect=surface.getBoundingClientRect()
 const ray=new T.Raycaster()
 ray.setFromCamera(new T.Vector2(2*(e.clientX-rect.left)/w-1,1-2*(e.clientY-rect.top)/h),cam)
 const hit=ray.intersectObjects(targets,false)[0]
 if(hit)buttons[hit.object.userData.id].click()
 }
 drag=null;drawSoon()
 }
 surface.onpointercancel=()=>{drag=null;drawSoon()}
 surface.addEventListener('wheel',e=>{e.preventDefault();distance=clamp(distance*Math.exp(e.deltaY*.001),.46,1.36);drawSoon()},{passive:false})
 ready=true;resize()
 return {zoom,resize}
}
