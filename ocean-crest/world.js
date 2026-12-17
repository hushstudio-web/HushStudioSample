import {skyCanvas} from './sky.js'
import * as T from '../premium/lib/three.module.min.js'
import {estate,residence,lights} from './model.js'
import {software} from './software.js'
const pi=Math.PI,clamp=T.MathUtils.clamp,V=T.Vector3
export function start(stage,pins,names,hit,note){
const scene=new T.Scene(),camera=new T.PerspectiveCamera(39,1,.04,690)
const canvas=document.createElement('canvas'),ctx=canvas.getContext('webgl2',{antialias:true,alpha:true})
stage.append(canvas)
const renderer=ctx?new T.WebGLRenderer({canvas,context:ctx,antialias:true,alpha:true}):software(canvas)
stage.classList.toggle('software',!ctx)
const sun=new T.DirectionalLight(0xffddb1,2),ambient=new T.HemisphereLight(0xfff7ed,0xe7ccac,1.85)
scene.add(ambient,sun,sun.target)
const fill=new T.DirectionalLight(0xc9e0ff,.35);fill.position.set(36,26,-55);scene.add(fill);const roomFill=new T.PointLight(0xffe2ba,0,12,2);scene.add(roomFill)
if(ctx){renderer.shadowMap.enabled=true;renderer.shadowMap.type=T.PCFSoftShadowMap;renderer.shadowMap.autoUpdate=false;sun.castShadow=true;sun.shadow.mapSize.set(2048,2048);sun.shadow.normalBias=.028;sun.shadow.bias=-.0002}
if(ctx){renderer.outputColorSpace=T.SRGBColorSpace;renderer.toneMapping=T.ACESFilmicToneMapping;renderer.toneMappingExposure=1.18;sun.shadow.radius=3;sun.shadow.mapSize.set(innerWidth>1100?Math.min(4096,renderer.capabilities.maxTextureSize):2048,innerWidth>1100?Math.min(4096,renderer.capabilities.maxTextureSize):2048)}
let dome
const sky=new T.CanvasTexture(skyCanvas((w,h)=>Object.assign(document.createElement('canvas'),{width:w,height:h})));sky.colorSpace=T.SRGBColorSpace
dome=new T.Mesh(new T.SphereGeometry(370,64,36),new T.MeshBasicMaterial({map:sky,side:T.BackSide}))
dome.scale.x=-1;scene.add(dome)
if(ctx){const pmrem=new T.PMREMGenerator(renderer);const envScene=new T.Scene();envScene.add(new T.Mesh(new T.SphereGeometry(10,32,16),new T.MeshBasicMaterial({map:sky,side:T.BackSide})));const env=pmrem.fromScene(envScene,.08);scene.environment=env.texture;scene.environmentIntensity=.65;pmrem.dispose()}
let lastCamera,s={},building,unit,rot,elev,dist,fov,ww,hh,active=false,queued=false,transition=0,action='',unitKey,markers=[],anchorX,anchorY
let cinematic=false,filmStart=0,waterMaps=[],lastMotion=0,filmTimer=0;const reduced=matchMedia('(prefers-reduced-motion:reduce)');
let level=new T.Mesh(new T.BoxGeometry(1,.19,1),new T.MeshBasicMaterial({color:'#ffbd65'}));scene.add(level)

function dirty(){if(active&&!queued){queued=true;requestAnimationFrame(draw)}}
function shadow(){if(ctx)renderer.shadowMap.needsUpdate=true;dirty()}
function time(v){
s.time=+v;let n=v/100,night=Math.max(0,(n-.5)*2),inside=s.page==='room',m=s.page==='model'
sun.color.set('#fffbeb').lerp(new T.Color('#ffbe76'),Math.min(2*n,1)).lerp(new T.Color('#b6ccfe'),night)
sun.position.set(-55,86-55*n,36);sun.intensity=(inside?1.7:3.0)*(1-night*.88);if(ctx){renderer.toneMappingExposure=1.12+night*.19;scene.environmentIntensity=(inside?.8:.65)*(1-night*.72)}
ambient.intensity=(inside?1.45:m?.95:1.35)*(1-(inside?.49:.8)*night);ambient.color.set('#fff9f0').lerp(new T.Color('#a2b9fc'),night*.78)
dome.material.color.set('#ffffff').lerp(new T.Color('#193768'),night);fill.intensity=ctx?(inside?.26:.38)*(1-night*.3):0;roomFill.intensity=ctx&&inside?5+night*9:0;if(inside&&unit){let v=unit.views[s.room]||unit.views[1];roomFill.position.set(v[0],2.65,v[1])}lights(n);shadow()
}
function tag(id,title,point){
const el=document.createElement('button');el.className='hot';el.innerHTML='<span class="dot"></span><span class="tag">'+title+'</span>';el.onclick=()=>hit(id);pins.append(el)
markers.push({id,el,point:new V(...point)})
}
function labels(){
pins.replaceChildren();markers=[]
if(s.page==='model'){let pts=[[-37,27,-12],[-27,16,33],[28,16,33]]
pts.forEach((p,i)=>tag(i+1,'Block '+(i+1),p))


let [x,z,w,d]=[[-36,-15,25,37],[-27,20,46,25],[26.5,20,43,25]][s.block-1]
if(s.floor===7&&s.block>1){x+=5*Math.sign(x);w-=10}
level.position.set(x,4.12+s.floor*3,z);level.scale.set(w+.52,1,d+.52)}
if(s.page==='plan')for(let [key,p] of Object.entries(unit.marks))tag(+key,names[key],p)
}
function resize(){
ww=stage.clientWidth;hh=stage.clientHeight
if(!active||!ww||!hh)return
renderer.setPixelRatio(Math.min(devicePixelRatio,ww<820?1.5:2));renderer.setSize(ww,hh,false)
const small=ww<=820,ph=document.querySelector('#picker').getBoundingClientRect(),room=s.page==='room'
anchorX=small||room?ww*.5:(ww+ph.right-60)*.5
anchorY=room?hh*.5:small?(120+ph.top)*.5:hh*.49
dirty()
}
function reset(){
let m=s.page==='model'
rot=m?-.48:-.105;elev=m?.48:1.21;dist=1;fov=39
if(s.page==='room'){let a=unit.views[s.room]||unit.views[1];rot=a[2];elev=a[3];fov=ctx?(ww<=820?82:70):73}
dirty()
}
function choose(next){
s=next;let m=s.page==='model'
if(m&&!building){building=estate();scene.add(building.root);building.root.traverse(o=>{if(o.userData.surface==='water'&&o.material?.bumpMap&&!waterMaps.includes(o.material.bumpMap))waterMaps.push(o.material.bumpMap)})}
if(!m){let k=s.type
if(unitKey!==k){unitKey=k;if(unit){scene.remove(unit.root);unit.root.traverse(o=>{if(o.isInstancedMesh)o.dispose()})}
unit=residence(s);scene.add(unit.root)}
unit.wall.scale.y=s.page==='room'?1:.42;unit.lid.visible=s.page==='room'
}
labels();time(s.time);resize()
}
function show(next){
let from=active?s.page:'';active=true;action='';s=next;cinematic=false;clearTimeout(filmTimer)
if(building){for(let g of [...building.floors,building.roof])g.position.y=0}
lastCamera={rot,elev,dist};choose(s);reset()
if(!matchMedia('(prefers-reduced-motion:reduce)').matches){
if(from==='model'&&s.page==='plan'){action='lift';transition=performance.now()}
else if(s.page!=='room'&&from!==s.page){action='arrive';transition=performance.now()}
}
shadow()
}
function cameraMove(m,extra){
const room=s.page==='room',small=ww<=820
camera.aspect=ww/hh;camera.fov=fov;camera.clearViewOffset()
if(room){
let [x,z]=unit.views[s.room]||unit.views[1];camera.position.set(x,1.55,z);camera.rotation.order='YXZ';camera.rotation.set(-elev,rot,0,'YXZ')
}else{
let pw=small?ww*.96:(ww-anchorX)*2-65,ph=small?Math.max(150,(anchorY-114)*2):hh*.72
let radius=dist*Math.max((m?133:unit.width*1.18+1.5)*ww/pw/camera.aspect,(m?71:unit.depth*1.14+2.6)*hh/ph)/(2*Math.tan(fov*pi/360))
let center=new V(0,m?12.5:.44,m?7:0)
camera.position.setFromSphericalCoords(radius*(1+extra),pi/2-elev,rot).add(center)
camera.lookAt(center);camera.setViewOffset(ww,hh,ww/2-anchorX,hh/2-anchorY,ww,hh)
}
camera.updateProjectionMatrix();camera.updateMatrixWorld()
dome.visible=m||room;dome.position.copy(camera.position);dome.rotation.y=room?-.65:-.18
scene.background=m||room?null:new T.Color('#365155');scene.fog=ctx&&m?new T.FogExp2('#aebfca',.0019):null
}
function draw(now){
queued=false;if(!active||!ww)return
let dt=now-transition,lift=action==='lift'&&dt<850,m=s.page==='model'||lift
let extra=0
if(ctx&&m&&!reduced.matches){for(const map of waterMaps)map.offset.set((now*.000035)%1,(now*.000019)%1)}
if(cinematic&&s.page==='model'&&!reduced.matches){let t=Math.min(1,(now-filmStart)/18000),ease=t*t*(3-2*t);rot=-.92+1.25*ease;elev=.62-.24*Math.sin(Math.PI*t);dist=1.16-.27*Math.sin(Math.PI*t);if(t<1)dirty();else{cinematic=false;document.dispatchEvent(new Event('ocean-film-end'))}}
if(lift){let k=(dt/850)**2;[...building.floors,building.roof].forEach((obj,i)=>obj.position.y=i>s.floor?k*(52+(i-s.floor)*5):0);extra=-.34*k;shadow()}
else if(action){let t=(dt-(action==='lift'?850:0))/720;if(t<1){extra=.28*(1-t)**3;dirty()}else action=''}
if(building)building.root.visible=m
if(unit)unit.root.visible=!m
level.visible=m
if(ctx&&!m&&action==='arrive')renderer.shadowMap.needsUpdate=true
let d=m?72:13
Object.assign(sun.shadow.camera,{left:-d,right:d,top:d,bottom:-d,far:220});sun.shadow.camera.updateProjectionMatrix()
if(lift){const view=[rot,elev,dist];rot=lastCamera.rot;elev=lastCamera.elev;dist=lastCamera.dist;cameraMove(true,extra);[rot,elev,dist]=view}else cameraMove(m,extra)
renderer.render(scene,camera,lift?{...s,page:'model'}:s,sky.image,rot,elev,fov,!!action||pointers.size>0)
if(ctx&&m&&!reduced.matches&&!cinematic&&!document.hidden){clearTimeout(filmTimer);filmTimer=setTimeout(dirty,120)}
let mobile=ww<=820,occupied=[]
for(let {id,el,point} of markers){
let q=point.clone().project(camera),x=(1+q.x)*ww/2,y=(1-q.y)*hh/2
el.classList.toggle('selected',m&&id===s.block)
let hide=lift||q.z>1||y<(mobile?112:89)||x<42||x>ww-42||y>hh-50
if(mobile&&m&&id===11)hide=true
if(mobile&&!m&&![0,1,2,5,3].includes(id))hide=true
if(occupied.some(a=>Math.abs(x-a.x)<(mobile?90:119)&&Math.abs(y-a.y)<38))hide=true
if(!hide)occupied.push({x,y})
el.hidden=hide;el.style.left=x+'px';el.style.top=y+'px'
}
}
function zoom(k){if(s.page==='room')fov=clamp(fov*k,39,ctx?102:80);else dist=clamp(dist*k,.33,1.8);dirty()}
let pointers=new Map(),gap=()=>{let a=[...pointers.values()];return a.length===2?Math.hypot(a[0].x-a[1].x,a[0].y-a[1].y):0},moved
canvas.onpointerdown=e=>{if(cinematic){cinematic=false;document.dispatchEvent(new Event('ocean-film-end'))}canvas.setPointerCapture(e.pointerId);pointers.set(e.pointerId,{x:e.clientX,y:e.clientY});moved=0}
canvas.onpointermove=e=>{
let a=pointers.get(e.pointerId);if(!a)return
let dx=e.clientX-a.x,dy=e.clientY-a.y,prev=gap();a.x=e.clientX;a.y=e.clientY;moved+=Math.abs(dx)+Math.abs(dy)
if(prev&&gap()){zoom(prev/gap());return}
rot-=dx*.006;elev=clamp(elev+dy*.005,s.page==='room'?-1.22:.06,s.page==='room'?1.22:1.53)
dirty()}
canvas.onpointerup=e=>{
pointers.delete(e.pointerId);dirty()
if(moved<6&&s.page==='model'&&!ctx){
let picked=renderer.pick(e.offsetX,e.offsetY)
if(picked){document.querySelectorAll('#blocks button')[Math.floor(picked/10)-1].click();document.querySelectorAll('#levels button')[picked%10].click()}
}
if(moved<6&&s.page==='model'&&ctx){
const ray=new T.Raycaster();ray.setFromCamera(new T.Vector2(2*e.offsetX/ww-1,1-2*e.offsetY/hh),camera)
let point=ray.intersectObjects(building.floors,true)[0]?.point
if(point){document.querySelectorAll('#blocks button')[point.z<6&&point.x< -18?0:point.x<4.8?1:2].click();document.querySelectorAll('#levels button')[clamp(Math.floor((point.y-4)/3),0,7)].click()}
}}
canvas.onpointercancel=e=>pointers.delete(e.pointerId)
canvas.onwheel=e=>{e.preventDefault();zoom(Math.exp(clamp(e.deltaY*.001,-.2,.2)))}
window.addEventListener('resize',resize)
function film(){if(s.page!=='model'||reduced.matches)return false;clearTimeout(filmTimer);action='';cinematic=true;filmStart=performance.now();dirty();return true}
function endFilm(){cinematic=false;dirty()}
return {show,choose,time,zoom,reset,resize,film,endFilm,rooms:()=>Object.keys(unit.views).map(Number),stop(){active=false;cinematic=false;clearTimeout(filmTimer);pointers.clear()}}
}
