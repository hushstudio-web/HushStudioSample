// Procedural coastal sky for both the panorama and the rendered cover.
export function skyCanvas(create, time=50, panorama=true) {
 const sky=create(1800,900),c=sky.getContext('2d'),g=c.createLinearGradient(0,0,0,panorama?488:560)
 const colors=time>70?['#061329','#203969','#826887','#ffb57a']:time<30?['#3e8aca','#89c2e5','#f6eecc','#c3e9e6']:['#40567a','#b08ba1','#ffb480','#ffdfac']
 colors.forEach((k,i)=>g.addColorStop([0,.42,.77,1][i],k))
 c.fillStyle=g;c.fillRect(0,0,1800,900)
 let seed=73;const rand=()=>((seed=seed*16807%2147483647)/2147483647)
 for(let i=0;i<65;i++){
 let x=rand()*1800,y=rand()*380
 for(let j=0;j<22;j++){
 c.beginPath();c.ellipse(x+rand()*270,y+rand()*16,rand()*92+4,rand()*7,.05,0,Math.PI*2)
 c.fillStyle=time>70?'rgba(82,91,138,.037)':'rgba(255,231,204,.031)';c.fill()
 }}
 if(time>70)for(let i=0;i<260;i++){c.fillStyle='rgba(255,255,255,'+rand()*.75+')';c.fillRect(rand()*1800,rand()*290,1.5,1.5)}
 const base=panorama?456:508
 for(let j=0;j<3;j++){
 c.fillStyle=['#808288','#586974','#395461'][j];c.beginPath();c.moveTo(0,900)
 for(let i=0;i<=1800;i+=3)c.lineTo(i,base+j*11+Math.sin(i*.024+j)*5+Math.sin(i*.007+j)*14+rand()*3)
 c.lineTo(1800,900);c.fill()
 }
 c.fillStyle='#427481';c.fillRect(0,base+32,1800,500)
 for(let i=0;i<1800;i++){c.fillStyle='rgba(188,220,227,.16)';c.fillRect(rand()*1800,base+32+rand()*400,rand()*38,1)}
 return sky
}
