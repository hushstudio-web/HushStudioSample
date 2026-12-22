(()=>{
  'use strict';
  const canvas=document.querySelector('#snow'), ctx=canvas.getContext('2d');
  const root=document.documentElement,button=document.querySelector('#motion');
  const mobile=matchMedia('(max-width:660px)'),motion=matchMedia('(prefers-reduced-motion:reduce)');
  const key='hush.winter.motion';
  let enabled=!motion.matches;
  try{const saved=localStorage.getItem(key);if(saved&&!motion.matches)enabled=saved==='on'}catch{}
  const rand=(a,b)=>a+Math.random()*(b-a);
  const lightLayer=document.querySelector('#glow');
  function treeLights(){
    const phone=mobile.matches;
    const pts=phone?[[0,32],[-8,47],[14,58],[-21,75],[21,85],[7,102],[-32,122],[40,131],[-35,155],[4,154],[21,178],[-56,188],[53,196],[3,203]]:[[2,32],[-13,57],[24,70],[-23,85],[0,97],[30,110],[-42,115],[-10,138],[40,149],[-29,168],[66,180],[-59,194],[13,204],[-28,220],[61,227],[-77,237],[26,243],[-2,259]];
    lightLayer.replaceChildren();
    [[0,0],...pts].forEach(([u,v],i)=>{
      const spark=document.createElement('i');
      spark.style.left=(phone?50.5+u/3.8:74.95+u/10.7)+'%';
      spark.style.top=(phone?48.1+v/4.75:9.6+v/3.57)+'%';
      spark.style.animationDelay=-1.46*i+'s';
      spark.style.animationDuration=(i===0?3.6:2.3+i%6*.56)+'s';
      lightLayer.appendChild(spark)
    })
  }
  // Each cable follows a quadratic curve. The lamps are anchored on its path.
  function putLights(){
    document.querySelectorAll('.festoon').forEach((row,j)=>{
      const width=row.clientWidth,small=mobile.matches;
      const loops=Math.max(2,Math.round(width/(small?188:314)));
      const count=small?8:10,depth=small?20:26,step=width/loops;
      const cord=document.createElementNS('http://www.w3.org/2000/svg','svg');
      const path=document.createElementNS(cord.namespaceURI,'path');
      path.setAttribute('d','M0 0'+(' q '+step/2+' '+2*depth+' '+step+' 0').repeat(loops));
      cord.appendChild(path);row.replaceChildren(cord);
      for(let i=0;i<loops*count;i++){
        const t=(i%count+.5)/count,lamp=document.createElement('i');
        lamp.style.left=(i+.5)*step/count+'px';lamp.style.top=(4*depth*t*(1-t))+'px';
        lamp.style.setProperty('--angle',(t-.5)*34+'deg');
        lamp.style.animationDelay=-(i*1.21+j*.82)+'s';
        lamp.style.animationDuration=(2.9+(i%5)*.44)+'s';
        row.appendChild(lamp)
      }
    })
  }
  let width=0,height=0,flakes=[],frame,previous=0,time=0,wind=0;
  // Six branches are drawn once, then re-used at different scales and angles.
  const crystal=new Path2D();
  for(let j=0;j<6;j++){
    const a=j*Math.PI/3,c=Math.cos(a),s=Math.sin(a);
    crystal.moveTo(0,0);crystal.lineTo(8*c,8*s);
    for(let m of [-1,1]){
      crystal.moveTo(4.3*c,4.3*s);crystal.lineTo(6.4*c-2*s*m,6.4*s+2*c*m)
    }
  }
  function makeFlake(idx){
    const d=Math.random()**1.6;
    return {x:rand(0,width),y:rand(-10,height),r:.65+2.05*d,v:18+43*d,alpha:rand(.42,.85),a:rand(0,6.28),s:rand(.45,1.12),crystal:idx%24===0,spin:rand(-.55,.55),scale:rand(.55,1.02)}
  }
  function size(){
    const w=canvas.clientWidth,h=canvas.clientHeight;
    if(w===width&&h===height)return;
    const dpr=Math.min(2,devicePixelRatio||1,2880/w);
    canvas.width=Math.round(w*dpr);canvas.height=Math.round(h*dpr);
    ctx.setTransform(dpr,0,0,dpr,0,0);
    const count=Math.min(340,Math.max(90,Math.round(w*h/3880)));
    if(w!==width)putLights();
    for(const f of flakes){f.x*=w/width;f.y*=h/height}
    width=w;height=h;
    if(flakes.length>count)flakes.length=count;
    while(flakes.length<count)flakes.push(makeFlake(flakes.length))
  }
  function draw(t){
    const dt=Math.min((t-previous)*.001,.06);previous=t;time+=dt;wind*=Math.exp(-dt*1.9);
    ctx.clearRect(0,0,width,height);
    ctx.fillStyle='#fffef6';ctx.strokeStyle='#f9fffe';ctx.lineWidth=1.15;ctx.lineCap='round';
    for(const f of flakes){
      f.y+=dt*f.v;
      f.x+=dt*(Math.sin(time*f.s+f.a)*12+Math.sin(time*.37)*6+3+wind*f.r);
      if(f.x>width+12)f.x=-10;
      if(f.x< -12)f.x=width+10;
      if(f.y>height+9){f.y=rand(-14,-9);f.x=rand(0,width)}
      ctx.globalAlpha=f.alpha*(.84+.16*Math.sin(time+f.a));
      if(f.crystal){
        ctx.save();ctx.translate(f.x,f.y);ctx.rotate(time*f.spin+f.a);ctx.scale(f.scale,f.scale);
        ctx.stroke(crystal);ctx.restore()
      }else{
        ctx.beginPath();ctx.arc(f.x,f.y,f.r,0,Math.PI*2);ctx.fill()
      }
    }
    frame=requestAnimationFrame(draw)
  }
  function sync(){
    cancelAnimationFrame(frame);
    root.classList.toggle('sparkling',enabled&&!document.hidden);
    button.hidden=false;
    button.setAttribute('aria-pressed',String(enabled));
    button.querySelector('span').textContent=enabled?'Snow on':'Snow off';
    button.title=enabled?'Pause snow and lights':'Animate snow and lights';
    ctx.clearRect(0,0,width,height);
    if(enabled&&!document.hidden){previous=performance.now();frame=requestAnimationFrame(draw)}
  }
  button.addEventListener('click',()=>{
    enabled=!enabled;
    try{localStorage.setItem(key,enabled?'on':'off')}catch{}
    sync()
  });
  document.addEventListener('pointermove',e=>{
    if(enabled&&e.pointerType==='mouse')wind=Math.max(-38,Math.min(38,wind+(e.movementX||0)*.15))
  },{passive:true});
  // The tree and its lights scroll together. Snow stays in screen coordinates.
  if(window.IntersectionObserver){
    const observer=new IntersectionObserver(entries=>{
      entries.forEach(e=>e.target.classList.toggle('out-of-view',!e.isIntersecting))
    });
    document.querySelectorAll('.scenery,.festoon').forEach(node=>observer.observe(node))
  }
  if(window.ResizeObserver)new ResizeObserver(size).observe(canvas);
  window.addEventListener('resize',size,{passive:true});
  document.addEventListener('visibilitychange',sync);
  mobile.addEventListener('change',()=>{treeLights();putLights()});
  motion.addEventListener('change',()=>{enabled=!motion.matches;sync()});
  size();treeLights();sync()
})();

/* Both controls share one audio element. An explicit off choice survives reloads. */
(()=>{
  'use strict';
  const song=document.getElementById('music');
  const sound=document.getElementById('sound');
  const control=document.getElementById('song-toggle');
  const setting='hush.winter.sound';
  const title='Rockin’ Around the Christmas Tree by Brenda Lee';
  let off=false, waiting=false, attempt=0;
  try{off=localStorage.getItem(setting)==='off'}catch{}
  song.volume=.25;
  function render(){
    const on=!song.paused&&!off&&!song.error;
    sound.setAttribute('aria-pressed',String(on));
    sound.title=on?'Turn sound off':'Turn sound on';
    sound.querySelector('span').textContent=on?'Sound on':'Sound off';
    control.setAttribute('aria-label',(on?'Pause ':'Play ')+title);
    control.classList.toggle('sounding',on)
  }
  async function play(){
    const id=++attempt;
    waiting=false;
    try{
      await song.play()
    }catch(error){
      if(id!==attempt||off)return;
      waiting=error.name==='NotAllowedError'
    }
    if(id===attempt)render()
  }
  function toggle(){
    off=!song.paused;
    try{localStorage.setItem(setting,off?'off':'on')}catch{}
    if(off){
      ++attempt;
      waiting=false;
      song.pause();
      render()
    }else play()
  }
  function onInteraction(e){
    if(!waiting||off||!e.isTrusted||sound.contains(e.target)||control.contains(e.target))return;
    if(e.type==='keydown'&&(e.repeat||e.altKey||e.metaKey||e.ctrlKey||['Shift','Escape','Tab'].includes(e.key)))return;
    play()
  }
  sound.addEventListener('click',toggle);
  control.addEventListener('click',toggle);
  for(const event of ['play','playing','pause','error'])song.addEventListener(event,render);
  // Only retry a browser-blocked start on a real interaction, never after muting.
  document.addEventListener('click',onInteraction,true);
  document.addEventListener('keydown',onInteraction,true);
  if('IntersectionObserver' in window){
    new IntersectionObserver(([entry])=>{
      sound.classList.toggle('docked',!entry.isIntersecting)
    }).observe(sound.closest('header'))
  }
  sound.hidden=control.hidden=false;
  render();
  if(!off)play()
})();
