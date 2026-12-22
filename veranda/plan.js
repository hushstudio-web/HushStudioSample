import * as THREE from './lib/three.module.min.js';
const $=s=>document.querySelector(s), $$=s=>[...document.querySelectorAll(s)], clamp=(x,a,b)=>Math.max(a,Math.min(b,x));
let seed=204; const rand=()=>{seed=(1664525*seed+1013904223)>>>0;return seed/4294967296};
let selected=6,night=false,view='plan',planRenderMode=false;
const spec=i=>({beds:i<3?2:i<6?3:4});
const rooms=['Living','Bedroom','Kitchen','Bath'].map(short=>({short}));
const stopGuide=()=>{};
let enterResidence;
const loader=new THREE.TextureLoader();
function surface(id){
 const t=loader.load('media/'+id+'.webp',()=>planRenderer?.invalidate?.());t.colorSpace=THREE.SRGBColorSpace;t.wrapS=t.wrapT=THREE.RepeatWrapping;t.anisotropy=8;return t;
}
const textureStone=surface('stone'),textureWood=surface('wood'),textureGround=textureStone,textureRepeat=textureStone;
const mat=(color,roughness=.7,metalness=0,extra={})=>new THREE.MeshStandardMaterial({color,roughness,metalness,...extra});
const M={
 stone:mat(0xf5eedc,.8,0,{map:textureStone,bumpMap:textureStone,bumpScale:.075}),
 edge:mat(0xf4e6cc,.56,.05),
 dark:mat(0x1e302a,.63,.15),
 bronze:mat(0x917752,.38,.72),
 frame:mat(0x313a37,.34,.72),
 glass:mat(0x456467,.19,.66,{envMapIntensity:1.25}),
 glass2:mat(0x64928e,.24,.55,{envMapIntensity:1.35}),
 glassDark:mat(0x293e42,.22,.62,{envMapIntensity:1.2}),
 rail:mat(0x9cb7b4,.2,.3,{transparent:true,opacity:.36,depthWrite:false}),
 warm:mat(0xd8b886,.45,.05,{emissive:0x8a5b2e,emissiveIntensity:.15}),
 wood:mat(0xd9b588,.68,0,{map:textureWood,bumpMap:textureWood,bumpScale:.035}),
 soil:mat(0x423d30,.98),
 leaf:mat(0x537d42,.83),
 leaf2:mat(0x344f2e,.88),
 leaf3:mat(0x81965b,.85),
 white:mat(0xf0e6d6,.86),
 cushion:mat(0xc3b69e,.95),
 path:mat(0xc5b59e,.88,0,{map:textureGround}),
 pool:mat(0x4c9b9e,.19,.45),
 lawn:mat(0x71875e,.92,0,{map:textureRepeat}),
 sand:mat(0xd4c2a3,.93,0,{map:textureGround}),
 sea:mat(0x527f86,.31,.5,{envMapIntensity:1.15}),
 asphalt:mat(0x6c7169,.92,0,{map:textureGround})
};
// Photograph-derived apartment glazing, combined with reflection materials.
const windowPhotos={};let skyTexture=null;
// A CPU-based 3D renderer for browsers where GPU acceleration is disabled.
// It uses the same scene geometry, real perspective projection and face depth sorting.
class SoftwareRenderer {
 constructor(canvas){this.canvas=canvas;this.ctx=canvas.getContext('2d',{alpha:false});if(!this.ctx)throw new Error('Canvas unavailable');this.pixelRatio=Math.min(devicePixelRatio||1,1.6);this.isSoftware=true;this.dirty=true;this.toneMappingExposure=1.1;this.shadowMap={};this.last=''}
 setPixelRatio(x){this.pixelRatio=Math.min(x,1.6)}
 setSize(w,h){this.w=w;this.h=h;this.canvas.width=Math.round(w*this.pixelRatio);this.canvas.height=Math.round(h*this.pixelRatio);this.invalidate()}
 invalidate(){this.dirty=true;this.last=''}
 collect(scene){scene.updateMatrixWorld(true);const faces=[];const temp=new THREE.Matrix4(),world=new THREE.Matrix4();const V=(x,y,z,m)=>new THREE.Vector3(x,y,z).applyMatrix4(m);
 const corners=[[-.5,-.5,-.5],[.5,-.5,-.5],[.5,.5,-.5],[-.5,.5,-.5],[-.5,-.5,.5],[.5,-.5,.5],[.5,.5,.5],[-.5,.5,.5]],indices=[[0,3,2,1],[4,5,6,7],[0,4,7,3],[1,2,6,5],[3,7,6,2],[0,1,5,4]];
 function addFace(v,m){if(!m||m.visible===false)return;const n=new THREE.Vector3().subVectors(v[1],v[0]).cross(new THREE.Vector3().subVectors(v[2],v[0])).normalize();const center=new THREE.Vector3();v.forEach(p=>center.add(p));center.multiplyScalar(1/v.length);if(!isFinite(n.x))return;let col=m.color?m.color.clone():new THREE.Color(0xcccccc);let color=[col.r,col.g,col.b];const isGlass=m===M.glass||m===M.glass2||m===M.glassDark;const rail=m===M.rail;const strength=m.isMeshBasicMaterial?1:Math.max(.13,.55+.48*n.dot(new THREE.Vector3(-.4,.84,.32).normalize()));faces.push({v,n,center,color,material:m,strength,rail,isGlass,photoKey:m===M.glass2?'salon':m===M.glassDark?'suite':null,basic:m.isMeshBasicMaterial,warm:m===M.warm,stone:m===M.stone||m===M.edge})}
 function geometry(o,matrix){const mat=Array.isArray(o.material)?o.material[0]:o.material;if(mat?.visible===false)return;const g=o.geometry;if(mat===M.dark&&g===boxGeometry){const sc=new THREE.Vector3().setFromMatrixScale(matrix);if(sc.x>6&&sc.z>6)return;}if(g===boxGeometry||g.type==='BoxGeometry'){let par=g===boxGeometry?{width:1,height:1,depth:1}:g.parameters;const v=corners.map(c=>V(c[0]*par.width,c[1]*par.height,c[2]*par.depth,matrix));indices.forEach(f=>addFace(f.map(i=>v[i]),mat));return}
 if(g.type==='PlaneGeometry'&&(g.parameters.width>200||g.parameters.height>200))return;
 const pos=g.attributes.position,idx=g.index;if(!pos)return;const verts=Array.from({length:pos.count},(_,i)=>V(pos.getX(i),pos.getY(i),pos.getZ(i),matrix));const count=idx?idx.count:pos.count;for(let i=0;i<count;i+=3){if(g===leaves&&i%6!==0)continue;const a=idx?idx.getX(i):i,b=idx?idx.getX(i+1):i+1,c=idx?idx.getX(i+2):i+2;if(verts[a]&&verts[b]&&verts[c])addFace([verts[a],verts[b],verts[c]],mat)}
 }
 scene.traverse(o=>{if(!o.isMesh||o.visible===false)return;if(o.isInstancedMesh){for(let i=0;i<o.count;i++){o.getMatrixAt(i,temp);world.multiplyMatrices(o.matrixWorld,temp);geometry(o,world)}}else geometry(o,o.matrixWorld)});
 this.faces=faces;this.dirty=false
 }
 render(scene,camera){if(!this.w||!this.h)return;
 camera.updateMatrixWorld(true);scene.updateMatrixWorld(true);
 const key=[...camera.position.toArray().map(n=>n.toFixed(3)),camera.aspect.toFixed(3),night,selected,view].join('|');if(!this.dirty&&key===this.last)return;this.last=key;if(this.dirty||!this.faces)this.collect(scene);
 const ctx=this.ctx,w=this.w,h=this.h,ratio=this.pixelRatio;ctx.setTransform(ratio,0,0,ratio,0,0);
 const isPlan=this.canvas.id==='planCanvas';let sky=ctx.createLinearGradient(0,0,0,h);if(isPlan){sky.addColorStop(0,'#ddd8d0');sky.addColorStop(1,'#a39e95')}else if(night){sky.addColorStop(0,'#142c48');sky.addColorStop(.55,'#536c81');sky.addColorStop(.56,'#2b4e62');sky.addColorStop(1,'#132e3b')}else{sky.addColorStop(0,'#a8c0ca');sky.addColorStop(.50,'#d4e0dc');sky.addColorStop(.505,'#769da0');sky.addColorStop(1,'#426b78')}
 ctx.fillStyle=sky;ctx.fillRect(0,0,w,h);
 if(!isPlan&&!night&&coastalBackplate.complete&&coastalBackplate.naturalWidth){const k=Math.max(w/coastalBackplate.naturalWidth,h/coastalBackplate.naturalHeight);ctx.drawImage(coastalBackplate,(w-coastalBackplate.naturalWidth*k)/2,(h-coastalBackplate.naturalHeight*k)/2,coastalBackplate.naturalWidth*k,coastalBackplate.naturalHeight*k)}
 if(!isPlan){ctx.fillStyle=night?'#ffffff08':'#ffffff13';for(let i=0;i<85;i++){const yy=h*.51+i*h*.0047;const xx=((i*139.53)%w);ctx.fillRect(xx,yy,20+(i%9)*8,.5+i/120)}}
 const vp=new THREE.Matrix4().multiplyMatrices(camera.projectionMatrix,camera.matrixWorldInverse),e=vp.elements,cam=camera.position,cv=camera.matrixWorldInverse.elements;
 function project(p){const x=p.x,y=p.y,z=p.z,den=e[3]*x+e[7]*y+e[11]*z+e[15];if(den<.05)return null;return [(e[0]*x+e[4]*y+e[8]*z+e[12])/den*w/2+w/2,-(e[1]*x+e[5]*y+e[9]*z+e[13])/den*h/2+h/2]}
 const out=[];
 for(const f of this.faces){const dx=cam.x-f.center.x,dy=cam.y-f.center.y,dz=cam.z-f.center.z;if(!f.rail&&f.n.x*dx+f.n.y*dy+f.n.z*dz<=0)continue;const points=f.v.map(project);if(points.some(p=>!p))continue;let xmin=Infinity,xmax=-Infinity,ymin=Infinity,ymax=-Infinity;for(let p of points){xmin=Math.min(xmin,p[0]);xmax=Math.max(xmax,p[0]);ymin=Math.min(ymin,p[1]);ymax=Math.max(ymax,p[1])}if(xmax<0||xmin>w||ymax<0||ymin>h)continue;const z=cv[2]*f.center.x+cv[6]*f.center.y+cv[10]*f.center.z+cv[14];const layer=isPlan?(f.center.y<=.18?f.center.y:1):(f.basic?2:f.center.y<.20?0:1);out.push({f,points,z,xmin,xmax,ymin,ymax,layer})}
 out.sort((a,b)=>a.layer-b.layer||a.z-b.z);
 const srgb=v=>Math.round(clamp(v<=.0031308?v*12.92:1.055*Math.pow(v,1/2.4)-.055,0,1)*255);
 for(const {f,points,xmin,xmax,ymin,ymax} of out){let s=f.strength*(night&&!isPlan?.43:1.1),c=f.color.map((n,i)=>srgb(n*s*(night&&!isPlan?(i===2?1.43:i===0?.72:1.03):1)));if(f.warm&&night&&!isPlan)c=[244,181,104];
 let fill='rgb('+c.join(',')+')';if(f.rail)fill='rgba(167,199,197,.30)';
 else if(f.isGlass&&xmax-xmin>2&&ymax-ymin>3){const g=ctx.createLinearGradient(xmin,ymin,xmax,ymax);const sky=night?[65,104,142]:[155,190,196];g.addColorStop(0,'rgb('+sky.join(',')+')');g.addColorStop(.25,'rgb('+c.map((n,i)=>Math.round(n*.8+sky[i]*.2)).join(',')+')');g.addColorStop(.78,'rgb('+c.join(',')+')');g.addColorStop(1,'rgb('+c.map(n=>Math.floor(n*.67)).join(',')+')');fill=g}
 ctx.beginPath();points.forEach((p,i)=>i?ctx.lineTo(...p):ctx.moveTo(...p));ctx.closePath();
 if(f.n.y>.8 && xmax-xmin>21 && ymax-ymin>12) {
 const shade=ctx.createLinearGradient(xmin,ymin,xmax,ymax);
 shade.addColorStop(0,fill);shade.addColorStop(1,'rgb('+c.map(x=>Math.max(0,x-17)).join(',')+')');
 ctx.fillStyle=shade;ctx.save();
 if(f.center.y>.11||f.center.y<-.1){
 ctx.shadowColor='rgba(29,20,14,.38)';ctx.shadowBlur=Math.min(24,(xmax-xmin)*.106)*ratio;ctx.shadowOffsetY=4*ratio;
 }ctx.fill();ctx.restore();
 const tex=f.material.map?.image;
 if(tex?.naturalWidth&&points.length===4){
 ctx.save();ctx.clip();ctx.globalAlpha=f.material===PLANM.oak?.39:.29;
 const a=points[0],b=points[1],d=points[3];ctx.transform(b[0]-a[0],b[1]-a[1],d[0]-a[0],d[1]-a[1],a[0],a[1]);
 ctx.drawImage(tex,-.09,-.09,1.23,1.23);ctx.restore()
 }
 } else{ctx.fillStyle=fill;ctx.fill()}
 if(f.photoKey&&windowPhotos[f.photoKey]&&points.length===4&&xmax-xmin>5&&ymax-ymin>8&&Math.abs(f.n.y)<.3){const v=points.slice().sort((a,b)=>a[1]-b[1]);const top=v.slice(0,2).sort((a,b)=>a[0]-b[0]),bottom=v.slice(2).sort((a,b)=>a[0]-b[0]);const a=top[0],b=top[1],d=bottom[0];ctx.save();ctx.clip();ctx.globalAlpha=night?.68:.43;ctx.transform(b[0]-a[0],b[1]-a[1],d[0]-a[0],d[1]-a[1],a[0],a[1]);ctx.drawImage(windowPhotos[f.photoKey],0,0,1,1);ctx.restore()}
 if(!f.rail&&!f.basic&&xmax-xmin>3&&ymax-ymin>2){ctx.strokeStyle=f.stone?'rgba(70,58,39,.13)':'rgba(13,27,21,.12)';ctx.lineWidth=.38;ctx.stroke()}
 }
 }
}

function makeRenderer(canvas){let r;try{r=new THREE.WebGLRenderer({canvas,context:canvas.getContext("webgl2",{antialias:true}) || noContext(),antialias:true,alpha:false,powerPreference:'high-performance'})}catch{const replacement=canvas.cloneNode(false);canvas.replaceWith(replacement);r=new SoftwareRenderer(replacement);}r.setPixelRatio(Math.min(devicePixelRatio||1,2.25));r.shadowMap.enabled=true;r.shadowMap.type=THREE.PCFSoftShadowMap;r.outputColorSpace=THREE.SRGBColorSpace;r.toneMapping=THREE.ACESFilmicToneMapping;r.toneMappingExposure=1.18;return r}
function environment(renderer){if(renderer.isSoftware)return null;const c=document.createElement('canvas');c.width=2048;c.height=1024;const ctx=c.getContext('2d');let g=ctx.createLinearGradient(0,0,0,1024);g.addColorStop(0,'#7090ad');g.addColorStop(.37,'#c4d4d3');g.addColorStop(.49,'#f6d5b0');g.addColorStop(.52,'#76847d');g.addColorStop(1,'#314b42');ctx.fillStyle=g;ctx.fillRect(0,0,2048,1024);let rad=ctx.createRadialGradient(620,360,2,620,360,310);rad.addColorStop(0,'#fff5d4');rad.addColorStop(.06,'#fff4d0');rad.addColorStop(.2,'#ffe0bb');rad.addColorStop(1,'#ffe9c600');ctx.fillStyle=rad;ctx.fillRect(0,0,2048,1024);const t=new THREE.CanvasTexture(c);t.mapping=THREE.EquirectangularReflectionMapping;t.colorSpace=THREE.SRGBColorSpace;const pmrem=new THREE.PMREMGenerator(renderer);const env=pmrem.fromEquirectangular(t).texture;t.dispose();pmrem.dispose();return env}
const boxGeometry=new THREE.BoxGeometry(1,1,1);
class Batch{
 constructor(scene){this.scene=scene;this.batches=new Map();this.obj=new THREE.Object3D()}
 box(x,y,z,w,h,d,m,ry=0,rx=0,rz=0){if(!this.batches.has(m))this.batches.set(m,[]);const a=this.obj;a.position.set(x,y,z);a.scale.set(w,h,d);a.rotation.set(rx,ry,rz);a.updateMatrix();this.batches.get(m).push(a.matrix.clone())}
 mesh(x,y,z,geo,m,rx=0,ry=0,rz=0){const o=new THREE.Mesh(geo,m);o.position.set(x,y,z);o.rotation.set(rx,ry,rz);o.castShadow=true;o.receiveShadow=true;this.scene.add(o);return o}
 end(){for(const [m,matrices] of this.batches){const o=new THREE.InstancedMesh(boxGeometry,m,matrices.length);matrices.forEach((matrix,i)=>o.setMatrixAt(i,matrix));o.castShadow=!m.transparent;o.receiveShadow=true;o.instanceMatrix.needsUpdate=true;this.scene.add(o)}}
}
let renderer,planRenderer,scene,planScene,camera,planCamera,world,selectionRing,building,planGroup,light,fill,env,planEnv,ground,ray=new THREE.Raycaster(),hits=[],planHits=[];
let az=.54,targetAz=.54,el=.19,targetEl=.19,dist=146,targetDist=146,planAz=.65,planTargetAz=.65,planEl=.66,planTargetEl=.66,planDist=37,planTargetDist=37;
let targetY=39;const towerTarget=new THREE.Vector3(0,39,0),planTarget=new THREE.Vector3(0,0,0);
const leaves=new THREE.IcosahedronGeometry(1,1);
function shrub(b,x,y,z,s=.6){for(let k=0;k<5;k++){const a=rand()*6.283,r=rand()*s*.8;const o=b.mesh(x+Math.cos(a)*r,y+s*.6+rand()*s*.3,z+Math.sin(a)*r,leaves,[M.leaf,M.leaf2,M.leaf3][k%3]);o.scale.set(s*.7,s*(.6+rand()*.6),s*.7);o.rotation.set(rand()*3,rand()*3,0)}}
function setOrbit(c,a,e,d,target){c.position.set(target.x+Math.sin(a)*Math.cos(e)*d,target.y+Math.sin(e)*d,target.z+Math.cos(a)*Math.cos(e)*d);c.lookAt(target)}
function resizePlan(){if(!planRenderer)return;const el=$('#planCanvas'),w=el.clientWidth,h=el.clientHeight;if(!w||!h)return;planRenderer.setSize(w,h,false);planCamera.aspect=w/h;planCamera.updateProjectionMatrix();}
function pick(ev,canvas,cam,objects){const r=canvas.getBoundingClientRect();ray.setFromCamera(new THREE.Vector2((ev.clientX-r.left)/r.width*2-1,-(ev.clientY-r.top)/r.height*2+1),cam);return ray.intersectObjects(objects,false)[0]?.object}
function attachOrbit(canvas,isPlan){let pointers=new Map(),last=null,start=null,lastPinch=null;
 canvas.addEventListener('pointerdown',e=>{stopGuide();canvas.setPointerCapture(e.pointerId);pointers.set(e.pointerId,[e.clientX,e.clientY]);last=[e.clientX,e.clientY];start=[e.clientX,e.clientY];canvas.style.cursor='grabbing'});
 canvas.addEventListener('pointermove',e=>{if(!pointers.has(e.pointerId)){if(!isPlan){const hit=pick(e,canvas,camera,hits);canvas.style.cursor=hit?'pointer':'grab'}return}pointers.set(e.pointerId,[e.clientX,e.clientY]);if(pointers.size===2){const p=[...pointers.values()],d=Math.hypot(p[0][0]-p[1][0],p[0][1]-p[1][1]);if(lastPinch){let delta=(lastPinch-d)*.2;if(isPlan)planTargetDist=clamp(planTargetDist+delta*.35,20,115);else targetDist=clamp(targetDist+delta,25,230)}lastPinch=d;return}
 if(last){const dx=e.clientX-last[0],dy=e.clientY-last[1];if(isPlan){planTargetAz-=dx*.008;planTargetEl=clamp(planTargetEl+dy*.006,.27,1.37)}else{targetAz-=dx*.006;targetEl=clamp(targetEl+dy*.005,-.02,.85)}}last=[e.clientX,e.clientY]});
 function up(e){pointers.delete(e.pointerId);lastPinch=null;canvas.style.cursor='grab';if(start&&Math.hypot(e.clientX-start[0],e.clientY-start[1])<5){if(isPlan){const o=pick(e,canvas,planCamera,planHits);if(o){enterResidence(o.userData.room)}}else{const o=pick(e,canvas,camera,hits);if(o)selectFloor(o.userData.floor)}}last=null;start=null}
 canvas.addEventListener('pointerup',up);canvas.addEventListener('pointercancel',()=>{pointers.clear();last=null;start=null;lastPinch=null});
 canvas.addEventListener('wheel',e=>{e.preventDefault();stopGuide();if(isPlan)planTargetDist=clamp(planTargetDist+e.deltaY*.028,20,115);else targetDist=clamp(targetDist+e.deltaY*.085,25,230)},{passive:false})
}
function initPlan(){
 planRenderer=makeRenderer($('#planCanvas'));planRenderer.setPixelRatio(Math.min(devicePixelRatio||1,2));planScene=new THREE.Scene();planScene.background=new THREE.Color(0xbcb7aa);planCamera=new THREE.PerspectiveCamera(45,1,.1,200);planEnv=environment(planRenderer);planScene.environment=planEnv;planScene.environmentIntensity=.65;planScene.add(new THREE.HemisphereLight(0xe6e9de,0x76736f,2.3));const pl=new THREE.DirectionalLight(0xffdfb4,3.4);pl.position.set(-18,28,16);pl.castShadow=true;pl.shadow.mapSize.set(2048,2048);pl.shadow.camera.left=-22;pl.shadow.camera.right=22;pl.shadow.camera.top=20;pl.shadow.camera.bottom=-20;pl.shadow.normalBias=.04;planScene.add(pl);const plane=new THREE.Mesh(new THREE.PlaneGeometry(300,300),new THREE.MeshStandardMaterial({color:0xbfb6a7,roughness:.85}));plane.rotation.x=-Math.PI/2;plane.position.y=-.75;plane.receiveShadow=true;planScene.add(plane);attachOrbit($('#planCanvas'),true)
}
const PLANM={rug:mat(0xd5bd95,.96),wall:mat(0xe3dece,.82),linen:mat(0xf1e6d4,.94),oak:mat(0xc3aa87,.78,0,{map:textureWood}),marble:mat(0xfdf2d9,.72,0,{map:textureStone}),cream:mat(0xd4c4aa,.91),metal:mat(0x9a835e,.3,.7),plant:mat(0x709255,.9),tile:mat(0xbab09b,.8,0,{map:textureStone})};
PLANM.oak.metalness=0;
const markers=document.createElement('div');markers.id='planMarkers';$('.plan-visual').append(markers);markers.style.cssText='position:absolute;inset:0;pointer-events:none;overflow:hidden';let labelPoints=[];
function buildPlan(){
 if(!planRenderer)initPlan();
 if(planGroup){planGroup.traverse(o=>{if(o.isInstancedMesh)o.dispose();if(o.geometry&&o.geometry!==boxGeometry&&o.geometry!==leaves)o.geometry.dispose()});planScene.remove(planGroup)}
 planGroup=new THREE.Group();planScene.add(planGroup);planHits=[];const b=new Batch(planGroup);let r=spec(selected), w=22+(r.beds-3)*1.2,d=16;const wall=PLANM.wall,oak=PLANM.oak,linen=PLANM.linen,marble=PLANM.marble,cream=PLANM.cream;
 b.box(0,-.35,0,w+.9,.55,d+.9,M.stone);b.box(0,-.025,0,w,.12,d,oak);b.box(0,.04,7.65,w,.14,2.1,M.stone);
 // low architectural cutaway walls keep furniture visible.
 b.box(0,.7,-d/2,w,1.4,.24,wall);for(const s of [-1,1]){b.box(s*w/2,.68,0,.23,1.36,d,wall);b.box(s*w/2,.94,7.1,.08,1.88,1.4,M.rail);b.box(s*w/2,.7,0,.13,.08,d,M.bronze)}
 b.box(0,.48,7.94,w,.85,.055,M.rail);b.box(0,.93,7.94,w,.06,.08,M.bronze);for(let x=-w/2+.5;x<w/2;x+=2)b.box(x,.48,7.94,.06,.94,.08,M.bronze);
 b.box(0,.53,-1.65,w,1.06,.16,wall);for(let x of [-6.8,-2.3,2.3,6.8]){b.box(x,.08,-1.64,1.2,.10,.35,oak)}
 b.box(-2.8,.78,-4.85,.23,1.56,6.25,wall);b.box(2.4,.78,-4.85,.23,1.56,6.25,wall);
 const corner=(x,z)=>{b.box(x,.27,z,.7,.45,.7,M.stone);shrub(b,x,.5,z,.45)};corner(-w/2+.63,7);corner(w/2-.63,7);corner(-w/2+.7,2.9);
 // living salon: sofa, ottoman, sculptural table, media console, lamps, cushions and rug.
 b.box(-6,.085,2.2,7,.06,5.65,PLANM.rug);b.box(-8.5,.32,2.35,1.43,.55,4.35,cream);b.box(-9.05,.76,2.35,.31,.78,4.35,cream);b.box(-8.55,.72,.29,1.45,.7,.33,cream);b.box(-8.55,.72,4.41,1.45,.7,.33,cream);for(let i=0;i<3;i++){b.box(-8.46,.64,1.02+i*1.27,1.14,.17,1.16,linen);b.box(-8.91,.94,1.02+i*1.27,.22,.49,.81,linen,0,0,-.1)}
 b.box(-6.3,.32,4.75,3.6,.53,1.4,cream);b.box(-6.3,.78,5.28,3.6,.7,.29,cream);for(let i=0;i<3;i++)b.box(-7.44+i*1.15,.64,4.7,1.06,.18,1.05,linen);
 b.box(-6,.28,2.35,2.65,.11,1.48,marble);for(const x of [-6.8,-5.2])b.box(x,.14,2.35,.13,.3,1.05,M.bronze);b.box(-5.7,.39,2.1,.53,.09,.37,PLANM.oak);b.box(-5.1,.42,2.65,.42,.12,.37,M.dark);b.box(-3,.4,2.5,.55,.7,3.3,oak);b.box(-3.26,1.1,2.5,.075,.91,2.1,M.dark);
 // kitchen, island and dining chairs
 b.box(7.42,.52,-.83,5.7,1.01,1.0,oak);b.box(7.42,1.05,-.83,5.75,.12,1.05,marble);for(let j=0;j<5;j++)b.box(4.95+j*1.02,.53,-.25,.04,.83,.03,M.bronze);
 b.box(10.08,.98,1.13,1.01,1.95,2.6,oak);b.box(10.06,1.03,1.16,1.04,.24,1.3,M.dark);
 b.box(6.65,.52,2.02,3.65,1.0,1.75,oak);b.box(6.65,1.04,2.02,3.79,.135,1.85,marble);b.box(7.6,1.13,2,.71,.035,.5,M.frame);b.box(7.9,1.29,2.2,.08,.39,.08,M.bronze);b.box(7.9,1.46,2.07,.08,.08,.3,M.bronze);
 for(let x of [5.5,6.65,7.8]){b.box(x,.39,3.55,.52,.1,.52,cream);for(let sx of [-1,1])for(let sz of [-1,1])b.box(x+sx*.2,.19,3.55+sz*.2,.045,.39,.045,M.bronze)}
 b.box(6.65,.82,5.72,3.45,.12,1.48,oak);for(let x of [5.1,8.2])b.box(x,.42,5.72,.09,.78,1.03,M.bronze);
 function chair(x,z,ry=0){b.box(x,.44,z,.66,.13,.64,cream,ry);b.box(x+Math.sin(ry)*.29,.81,z+Math.cos(ry)*.29,.66,.66,.11,cream,ry);for(let sx of [-1,1])for(let sz of [-1,1])b.box(x+sx*.25,.2,z+sz*.25,.055,.4,.055,oak)}
 for(let x of [5.65,6.65,7.65]){chair(x,4.55,Math.PI);chair(x,6.9,0)}
 // bedroom layouts, with bedding, side tables, headboards and wardrobes
 function bed(x,z,bw=2.65,bl=3.72){b.box(x,.095,z,bw+1.5,.055,bl+1.18,PLANM.rug);b.box(x,.29,z,bw,.47,bl,oak);b.box(x,.61,z,bw-.08,.23,bl-.06,linen);b.box(x,.79,z-.9,bw*.49,.19,1.04,cream);b.box(x-bw*.25,.79,z-1.06,bw*.43,.18,.86,linen);b.box(x+bw*.25,.79,z-1.06,bw*.43,.18,.86,linen);b.box(x,.86,z+bl*.28,bw-.12,.11,bl*.43,cream);b.box(x,.92,z-bl/2,bw+.16,1.38,.19,oak);for(let s of [-1,1]){b.box(x+s*(bw/2+.52),.41,z-bl/2+.64,.78,.75,.76,oak);b.box(x+s*(bw/2+.52),.98,z-bl/2+.64,.25,.4,.25,M.bronze)}}
 if(r.beds===4){bed(-8.2,-4.7,2.05,3.55);bed(-4.6,-4.7,1.8,3.2);b.box(-6.25,.65,-4.85,.14,1.3,6.15,wall)}else{bed(-6.5,-4.75,3.15,3.75);b.box(-9.7,.85,-3.28,1.05,1.7,2.4,oak)}
 if(r.beds===4){b.box(6.2,.68,-4.85,.14,1.36,6.2,wall);bed(4.28,-5,1.7,3.3);bed(8.35,-5,2.2,3.3)}else if(r.beds===3){bed(5.2,-4.7,2.05,3.5);bed(8.5,-4.7,1.75,3.3);b.box(6.85,.54,-4.8,.14,1.08,6.1,wall)}else{bed(6.4,-4.7,3.0,3.7);b.box(9.4,.8,-4.5,1.05,1.6,3.1,oak)}
 // spa bathroom: stone floor, freestanding oval bath, vanity, glass shower and fixtures.
 b.box(-.2,.06,-4.91,4.95,.12,6.18,PLANM.tile);let tub=b.mesh(-.45,.41,-6.3,new THREE.CylinderGeometry(1,1.03,.74,40),M.white);tub.scale.set(.92,1,1.57);const inset=b.mesh(-.45,.795,-6.3,new THREE.CylinderGeometry(.87,.87,.025,40),M.pool);inset.scale.set(.89,1,1.57);b.box(.68,.64,-6.27,.09,1.24,.09,M.bronze);b.box(.58,1.22,-6.27,.33,.07,.09,M.bronze);
 b.box(-1.54,.53,-3.04,1.35,1.01,1.52,oak);b.box(-1.54,1.07,-3.04,1.45,.14,1.59,marble);b.box(-1.54,1.15,-3.04,.64,.09,.61,M.white);b.box(-2.1,1.33,-3.04,.08,.37,.08,M.bronze);
 b.box(1.33,.12,-3.14,1.66,.24,2.3,marble);b.box(.5,1.05,-3.14,.065,1.89,2.3,M.rail);b.box(1.33,1.05,-4.27,1.65,1.89,.065,M.rail);b.box(2.04,1.35,-3.3,.07,1.42,.07,M.bronze);b.box(1.8,2.02,-3.3,.52,.065,.37,M.bronze);
 // Terrace furniture and accessories.
 for(let x of [-7.8,-5.6]){b.box(x,.28,7.1,1.5,.26,.8,oak);b.box(x,.47,7.1,1.43,.17,.74,linen);b.box(x,.65,7.39,1.43,.35,.16,cream)}
 b.box(-3.8,.28,7.13,.72,.45,.72,M.stone);b.end();
 const pools=[{x:-6,z:2.5,w:8.4,d:7.5,room:0},{x:-7,z:-4.8,w:7,d:6,room:1},{x:6.6,z:2.5,w:8.5,d:8,room:2},{x:-.2,z:-4.8,w:5,d:6,room:3},{x:6.4,z:-4.7,w:7,d:6,room:1}];
 pools.forEach(p=>{let m=new THREE.Mesh(new THREE.BoxGeometry(p.w,.1,p.d),new THREE.MeshBasicMaterial({visible:false}));m.position.set(p.x,.15,p.z);m.userData.room=p.room;planGroup.add(m);planHits.push(m)});
 labelPoints=pools.slice(0,4).map(p=>new THREE.Vector3(p.x,2.25,p.z));
 markers.innerHTML=rooms.map((r,i)=>'<button class="plan-marker" data-marker="'+i+'" style="pointer-events:auto;position:absolute;transform:translate(-50%,-50%);background:#252928da;border:1px solid #ffffff77;color:#ffffff;border-radius:20px;padding:7px 11px;white-space:nowrap;font-size:13px;box-shadow:0 3px 12px #0004">'+r.short+' <span style="color:#ffffff">＋</span></button>').join('');
 $$('[data-marker]').forEach(el=>el.onclick=()=>{enterResidence(+el.dataset.marker)});
 planRenderer?.invalidate?.();resizePlan()
}
$('#planReset').onclick=()=>{planTargetAz=.65;planTargetEl=.66;planTargetDist=37};
function updatePlanMarkers(){const cv=$('#planCanvas'),w=cv.clientWidth,h=cv.clientHeight;labelPoints.forEach((pt,i)=>{const p=pt.clone().project(planCamera);const el=markers.children[i];if(el){el.style.left=(p.x*.5+.5)*w+'px';el.style.top=(-p.y*.5+.5)*h+'px';el.style.visibility=p.z>1?'hidden':'visible'}})}
function noContext(){ throw Error('Use software renderer') }
let raf=0;
const fit=()=>{let el=$('#planCanvas');return 32*Math.max(1,1.16*el.clientHeight/el.clientWidth)}
function reset(){planTargetAz=0;planTargetEl=1.02;planTargetDist=fit()}
function frame(){
 if($('#plan').hidden||!$('#model').classList.contains('active'))return; if(!$('#film').hidden){raf=requestAnimationFrame(frame);return}
 let k=planRenderer.isSoftware?.35:.14;
 planAz+=(planTargetAz-planAz)*k;planEl+=(planTargetEl-planEl)*k;planDist+=(planTargetDist-planDist)*k;
 setOrbit(planCamera,planAz,planEl,planDist,planTarget);
 planRenderer.render(planScene,planCamera);updatePlanMarkers();
 raf=requestAnimationFrame(frame)
}
export function openModel(floor,enter){
 selected=floor;enterResidence=enter;buildPlan();
 $('#planReset').onclick=reset;reset();planAz=0;planEl=1.02;planDist=planTargetDist;
 cancelAnimationFrame(raf); frame()
}
window.addEventListener('resize',()=>{if(planRenderer){resizePlan();reset()}});
