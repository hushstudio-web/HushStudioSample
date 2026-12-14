import * as T from './lib/three.module.min.js'
import {palette} from './models.js'
export function flatten(obj){
 const sets=[]
 obj.updateMatrixWorld(true)
 obj.traverse(o=>{
 if(!o.isMesh)return
 let g=o.geometry.clone().applyMatrix4(o.matrixWorld),p=g.attributes.position.array,n=g.attributes.normal.array,idx=g.index?.array
 sets.push([p,n,idx,o.material.userData.id])
 })
 return sets
}
export function draw(sets,yaw,pitch,zoom,w,h){
 let pixels=new Uint8ClampedArray(w*h*4),z=new Float32Array(w*h).fill(-100)
 let rot=new T.Matrix4().makeRotationFromEuler(new T.Euler(pitch,-yaw,0,'XYZ')).elements
 for(let [p,n,idx,k] of sets){
 let [rgb,m,rough]=palette[k],R=rgb>>16,G=(rgb>>8)&255,B=rgb&255
 let P=new Float32Array(p.length),color=new Float32Array(p.length)
 for(let j=0;j<p.length;j+=3){
 const dot=(q,i)=>rot[i]*q[j]+rot[4+i]*q[j+1]+rot[8+i]*q[j+2]
 let Z=dot(p,2),s=.376*Math.min(w,h)*zoom/(1-Z*.134)
 P[j]=w/2+s*dot(p,0);P[j+1]=h/2-s*dot(p,1);P[j+2]=Z
 let x=dot(n,0),y=dot(n,1),zz=dot(n,2)
 let l=.34+.68*Math.max(0,.76*y+.5*zz-.4*x)+.19*Math.abs(x)+.15*zz
 let sp=(.12+m*.88)*(182*Math.pow(Math.max(0,-.39*x+.54*y+.745*zz),15)+155*Math.pow(Math.max(0,.88*x+.18*y+.44*zz),22)+82*Math.pow(Math.abs(y),8))+32*Math.pow(1-Math.abs(zz),4)
 color[j]=R*l+sp;color[j+1]=G*l+sp;color[j+2]=B*l+sp*1.025
 }
 for(let t=0;t<(idx?idx.length:p.length/3);t+=3){
 let a=(idx?idx[t]:t)*3,b=(idx?idx[t+1]:t+1)*3,c=(idx?idx[t+2]:t+2)*3
 let ax=P[a],ay=P[a+1],bx=P[b],by=P[b+1],cx=P[c],cy=P[c+1],det=(bx-ax)*(cy-ay)-(by-ay)*(cx-ax)
 if(det>=-0.00001)continue
 let x0=Math.max(0,Math.ceil(Math.min(ax,bx,cx))),x1=Math.min(w-1,Math.max(ax,bx,cx)),y0=Math.max(0,Math.ceil(Math.min(ay,by,cy))),y1=Math.min(h-1,Math.max(ay,by,cy))
 for(let y=y0;y<=y1;y++)for(let x=x0;x<=x1;x++){
 let u=((x-ax)*(cy-ay)-(y-ay)*(cx-ax))/det,v=((y-ay)*(bx-ax)-(x-ax)*(by-ay))/det,d=1-u-v
 if(u<-.0001||v<-.0001||d<-.0001)continue
 let i=y*w+x,depth=d*P[a+2]+u*P[b+2]+v*P[c+2]
 if(depth<z[i])continue
 z[i]=depth
 for(let q=0;q<3;q++)pixels[4*i+q]=d*color[a+q]+u*color[b+q]+v*color[c+q]
 pixels[4*i+3]=255
 }
 }
 }
 return pixels
}
