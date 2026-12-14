import * as T from './lib/three.module.min.js'
import {model,angles} from './models.js'
import {flatten,draw} from './raster.js'
let renderer,env,software=false
function studio(){
 let canvas=document.createElement('canvas')
 try{
 const gl=canvas.getContext('webgl2',{antialias:true,alpha:true})
 if(!gl)return false
 renderer=new T.WebGLRenderer({canvas,context:gl,alpha:true,antialias:true})
 renderer.toneMapping=T.ACESFilmicToneMapping;renderer.toneMappingExposure=1.04
 const room=new T.Scene()
 room.background=new T.Color(.32,.33,.36)
 function strip(x,y,z,w,h,p){
 let mesh=new T.Mesh(new T.PlaneGeometry(w,h),new T.MeshBasicMaterial({color:new T.Color(p,p,p),side:T.DoubleSide}));mesh.position.set(x,y,z);mesh.lookAt(0,0,0);room.add(mesh)
 }
 strip(-4,3,3,4,2,6);strip(5,3,1,6,1,4);strip(-2,4,-4,6,2,4);strip(0,5,0,8,4,2);strip(0,-4,0,14,14,.12);strip(-4,-1,2,5,1,.02)
 const pm=new T.PMREMGenerator(renderer);env=pm.fromScene(room,.025).texture;pm.dispose()
 room.children.forEach(o=>{o.geometry.dispose();o.material.dispose()})
 return true
 }catch(err){return false}
}
async function loadCar(s,c,dead){
 let [{GLTFLoader},{DRACOLoader}]=await Promise.all([import('./lib/GLTFLoader.js'),import('./lib/DRACOLoader.js')])
 let decoder=new DRACOLoader().setDecoderPath('./lib/');let obj
 try{obj=(await new GLTFLoader().setDRACOLoader(decoder).loadAsync('./ferrari.glb')).scene}finally{decoder.dispose()}
 if(dead())return
 obj.traverse(o=>{if(!o.isMesh)return
 if(o.name==='body')o.material=new T.MeshPhysicalMaterial({color:[0xc60710,0x151617,0xe3e3e1,0x092964,0xffb509][c],metalness:.51,roughness:.21,clearcoat:1,clearcoatRoughness:.1})
 if(o.name==='glass')o.material=new T.MeshPhysicalMaterial({color:0x22313c,metalness:.34,roughness:.14,transparent:true,opacity:.84})
 if(o.name.startsWith('rim'))o.material=new T.MeshStandardMaterial({color:0x858990,metalness:.87,roughness:.24})
 if(o.name.startsWith('tire'))o.material=new T.MeshStandardMaterial({color:0x1d1e20,roughness:.79})
 })
 const bound=new T.Box3().setFromObject(obj),ctr=bound.getCenter(new T.Vector3()),size=bound.getSize(new T.Vector3()),scale=2.32/Math.max(size.x,size.y,size.z)
 let ao=new T.TextureLoader().load('ferrari_ao.png')
 const shadow=new T.Mesh(new T.PlaneGeometry(2.62,5.3),new T.MeshBasicMaterial({map:ao,transparent:true,depthWrite:false,opacity:.88,side:T.DoubleSide}))
 shadow.rotation.x=-Math.PI/2;shadow.position.y=bound.min.y-.001
 const car=new T.Group();car.add(obj,shadow);car.position.copy(ctr).multiplyScalar(-scale);car.scale.setScalar(scale);s.add(car)
}
export function start(el,k,col,fallback){
 const car=k===-2
 let yaw,pitch,zoom=1,dead=false,af,drag=null,ready=false,cpu=null,flat,ctx
 let scene=new T.Scene(),cam=new T.PerspectiveCamera(24,1,.1,60),obj=car?null:model(k)
 function reset(){[yaw,pitch]=car?[-2.28,.24]:angles[k];zoom=1;schedule()}
 function schedule(){if(!af&&!dead)af=requestAnimationFrame(render)}
 function render(){
 af=0;if(dead)return
 let w=el.clientWidth,h=el.clientHeight
 if(!w||!h)return
 if(cpu){
 let d=drag?Math.min(1,430/Math.max(w,h)):Math.min(1.6,950/Math.max(w,h))
 el.width=w=Math.ceil(w*d);el.height=h=Math.ceil(h*d)
 if(car){let im=cpu.frame(yaw+2.28),W=Math.min(w,2.3*h)*zoom,H=W*im.height/im.width;ctx.shadowColor='#10121c55';ctx.shadowOffsetY=H*.042;ctx.shadowBlur=H*.053;ctx.drawImage(im,(w-W)/2,(h-H)/2,W,H)}
 else ctx.putImageData(new ImageData(draw(flat,yaw,pitch,zoom,w,h),w,h),0,0)
 }else if(ready){
 let a=w/h
 renderer.setPixelRatio(Math.min(1.8,devicePixelRatio));renderer.setSize(w,h,false);cam.aspect=a;cam.updateProjectionMatrix()
 let r=(car?5.00:6.48)*Math.max(1,(car?1.36:1)/a)/zoom
 cam.position.set(r*Math.sin(yaw)*Math.cos(pitch),r*Math.sin(pitch),r*Math.cos(pitch)*Math.cos(yaw));cam.lookAt(0,0,0)
 renderer.render(scene,cam)
 }
 }
 function useCPU(){
 cpu=fallback();if(!car)flat=flatten(obj)
 ctx=el.getContext('2d');el.style.background='';schedule()
 }
 el.style.background='url('+(car?'spin/f0.webp':'parts/'+k+'.webp')+') center / '+(car?'95% auto':'auto 65%')+' no-repeat'
 if(!renderer&&!software)software=!studio()
 if(software)useCPU()
 else{
 scene.environment=env;scene.environmentIntensity=1.08
 const key=new T.DirectionalLight(0xfff6e9,1.35);key.position.set(-3,4,2);scene.add(key)
 const fill=new T.DirectionalLight(0xe3eeff,1);fill.position.set(4,2,-2);scene.add(fill)
 const mount=()=>{if(dead)return;let c=renderer.domElement;c.id='viewer';c.tabIndex=0;c.setAttribute('aria-label',el.getAttribute('aria-label'));el.replaceWith(c);el=c;ready=true;listen();schedule()}
 if(car)loadCar(scene,col,()=>dead).then(mount).catch(()=>{if(!dead){useCPU();listen()}})
 else{scene.add(obj);mount()}
 }
 function adjust(s){zoom=T.MathUtils.clamp(zoom*s,.57,2.6);schedule()}
 function limit(){pitch=T.MathUtils.clamp(pitch,car?-.08:-1.52,1.52);schedule()}
 function listen(){
 el.onpointerdown=e=>{el.setPointerCapture(e.pointerId);drag=[e.clientX,e.clientY,yaw,pitch]}
 el.onpointermove=e=>{if(!drag)return;yaw=drag[2]-(e.clientX-drag[0])*.012;pitch=drag[3]+(e.clientY-drag[1])*.011;limit()}
 el.onlostpointercapture=()=>{drag=null;schedule()}
 el.onwheel=e=>{e.preventDefault();adjust(Math.exp(-.0014*e.deltaY))}
 el.onkeydown=e=>{if(!e.key.startsWith('Arrow'))return;e.preventDefault();yaw+=(e.key==='ArrowRight'?.17:e.key==='ArrowLeft'?-.17:0);pitch+=(e.key==='ArrowUp'?.14:e.key==='ArrowDown'?-.14:0);limit()}
 }
 if(cpu)listen()
 window.addEventListener('resize',schedule)
 reset()
 return {zoom:adjust,reset,dispose(){dead=true;cancelAnimationFrame(af);window.removeEventListener('resize',schedule);el.onpointermove=el.onpointerdown=el.onlostpointercapture=el.onwheel=el.onkeydown=null;scene.traverse(o=>{if(o.isMesh){o.geometry.dispose();o.material.map?.dispose();o.material.dispose()}})}}
}
