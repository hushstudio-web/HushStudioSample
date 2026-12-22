(()=>{
  const canvas=document.querySelector('#snow'),ctx=canvas.getContext('2d');
  if(!ctx)return;
  const button=document.querySelector('#motion'),heading=document.querySelector('.winter');
  const backdrop=heading.querySelector('.scenery');
  const mobile=matchMedia('(max-width:660px)'),motion=matchMedia('(prefers-reduced-motion:reduce)');
  const key='hush.winter.motion';
  let enabled=!motion.matches,visible=true;
  try{const saved=localStorage.getItem(key);if(saved&&!motion.matches)enabled=saved==='on'}catch{}
  let width,height,art,flakes=[],lights=[],frame,previous=0,time=0,wind=0;
  const rand=(a,b)=>a+Math.random()*(b-a);
  function snowflake(y){
    let d=Math.random()**1.65;
    return {x:rand(-50,width+50),y,r:.56+1.9*d,v:14+34*d,opacity:rand(.35,.86),a:rand(0,6.28),s:rand(.45,1.1)}
  }
  function size(){
    const box=heading.getBoundingClientRect(),b=backdrop.getBoundingClientRect();
    width=box.width;height=box.height;
    const dpr=Math.min(2,devicePixelRatio||1);
    canvas.width=Math.round(width*dpr);canvas.height=Math.round(height*dpr);ctx.setTransform(dpr,0,0,dpr,0,0);
    flakes=Array.from({length:Math.min(255,Math.round(width*height/4180))},()=>snowflake(rand(-8,height)));
    const x=mobile.matches?.505:.7495,y=mobile.matches?.481:.096;
    art={x:b.left-box.left+b.width*x,y:b.top-box.top+b.height*y,unit:mobile.matches?b.height/475:b.width/1070};
    const pts=mobile.matches?[[0,32],[-8,47],[14,58],[-21,75],[21,85],[7,102],[-32,122],[40,131],[-35,155],[4,154],[21,178],[-56,188],[53,196],[3,203]]:[[2,32],[-13,57],[24,70],[-23,85],[0,97],[30,110],[-42,115],[-10,138],[40,149],[-29,168],[66,180],[-59,194],[13,204],[-28,220],[61,227],[-77,237],[26,243],[-2,259]];
    lights=pts.map(([u,v],i)=>({x:art.x+u*art.unit,y:art.y+v*art.unit,phase:i*1.7,rate:rand(.9,2)}));
  }
  function light(x,y,r,strength){
    ctx.globalAlpha=strength;
    let bloom=ctx.createRadialGradient(x,y,0,x,y,r);
    bloom.addColorStop(0,'#ffffe9');bloom.addColorStop(.17,'#ffd779bd');bloom.addColorStop(.48,'#ffbc494a');bloom.addColorStop(1,'#ffb02500');
    ctx.fillStyle=bloom;ctx.fillRect(x-r,y-r,r*2,r*2);
  }
  function draw(t){
    const dt=Math.min((t-previous)*.001,.05);previous=t;time+=dt;wind*=Math.exp(-dt*1.9);
    ctx.clearRect(0,0,width,height);
    ctx.globalCompositeOperation='lighter';
    light(art.x,art.y,Math.max(31,53*art.unit),.18+.13*Math.sin(time*2));
    for(let p of lights){
      const pulse=Math.pow((1+Math.sin(time*p.rate+p.phase))*.5,3);
      if(pulse>.04)light(p.x,p.y,Math.max(5,8*art.unit),.88*pulse)
    }
    ctx.globalCompositeOperation='source-over';ctx.fillStyle='#fffdf6';
    for(let f of flakes){
      f.y+=dt*f.v;f.x+=dt*(Math.sin(time*f.s+f.a)*9+Math.sin(time*.37)*4+3+wind*f.r);
      if(f.x>width+12)f.x=-9;
      if(f.x< -12)f.x=width+9;
      if(f.y>height+6){f.y=rand(-9,-3);f.x=rand(0,width)}
      ctx.globalAlpha=f.opacity*(.85+.15*Math.sin(time+f.a));
      ctx.beginPath();ctx.arc(f.x,f.y,f.r,0,Math.PI*2);ctx.fill()
    }
    ctx.globalAlpha=1;frame=requestAnimationFrame(draw)
  }
  function sync(){
    cancelAnimationFrame(frame);
    button.hidden=false;button.setAttribute('aria-pressed',String(enabled));
    button.querySelector('span').textContent=enabled?'Snow on':'Snow off';
    button.title=enabled?'Pause snow and lights':'Animate snow and lights';
    ctx.clearRect(0,0,width,height);
    if(enabled&&visible&&!document.hidden){previous=performance.now();frame=requestAnimationFrame(draw)}
  }
  button.addEventListener('click',()=>{
    enabled=!enabled;
    try{localStorage.setItem(key,enabled?'on':'off')}catch{}
    sync()
  });
  heading.addEventListener('pointermove',e=>{
    if(e.pointerType==='mouse')wind=Math.max(-40,Math.min(40,wind+e.movementX*.15))
  },{passive:true});
  if(window.IntersectionObserver)new IntersectionObserver(([entry])=>{visible=entry.isIntersecting;sync()}).observe(heading);
  window.addEventListener('resize',size,{passive:true});
  document.addEventListener('visibilitychange',sync);
  motion.addEventListener('change',()=>{enabled=!motion.matches;sync()});
  size();sync()
})();
