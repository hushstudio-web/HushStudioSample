// Orthographic projection of the can. The front label is unwrapped onto
// a cylinder, and the aluminium chimes stay fixed while it rotates.
class CanSpin {
  constructor(canvas,img){
    this.el=canvas;this.img=img;
    this.c=canvas.getContext('2d');
    this.frame=0;this.anim=null;
    this.width=canvas.width=360;this.height=canvas.height=900;
    this.view=Float32Array.from({length:this.width+1},(_,x)=>Math.asin(2*x/this.width-1));
  }
  spin(before,after,dir,reduced){
    cancelAnimationFrame(this.frame);this.anim?.cancel();
    this.img.src=after.src;
    const wrap=this.el.parentNode;
    if(reduced||!before.naturalWidth||!this.c){
      wrap.classList.remove('spinning');return;
    }
    const c=this.c,W=this.width,H=this.height;
    this.anim=wrap.animate([
      {transform:'none'},
      {transform:'translateY(-4%) rotate('+(-dir*13)+'deg) scale(.97)',offset:.35},
      {transform:'translateY(1%) rotate('+(dir*3)+'deg) scale(1.035)',offset:.71},
      {transform:'none'}
    ],{duration:840,easing:'cubic-bezier(.25,.7,.27,1)'});
    const shade=c.createLinearGradient(0,0,W,0);
    shade.addColorStop(0,'rgba(20,7,7,.48)');shade.addColorStop(.16,'rgba(255,255,248,.23)');
    shade.addColorStop(.39,'rgba(255,255,255,.05)');shade.addColorStop(.65,'rgba(255,255,255,0)');
    shade.addColorStop(.84,'rgba(25,0,0,.27)');shade.addColorStop(.93,'rgba(255,255,255,.19)');
    shade.addColorStop(1,'rgba(25,0,0,.42)');
    const start=performance.now();
    const draw=now=>{
      const p=Math.min(1,(now-start)/740);
      if(p>=1){wrap.classList.remove('spinning');return}
      const progress=p<.5?4*p*p*p:1-4*(1-p)**3;
      const angle=progress*Math.PI*2*dir;
      const main=progress<.5?before:after;
      c.clearRect(0,0,W,H);c.drawImage(main,0,0,W,H);
      c.save();c.globalCompositeOperation='source-atop';
      // Project each visible strip by its surface normal. Repeat the artwork
      // on the reverse, switching to the next label on the far side.
      const sine=Math.sin(angle),cosine=Math.cos(angle);
      for(let x=0;x<W;x+=2){
        const a=this.view[x+1]-angle;
        const face=Math.round(a/Math.PI),s=Math.sin(a-face*Math.PI);
        const texture=face===0 ? before : after;
        const tw=texture.naturalWidth,th=texture.naturalHeight;
        const dx=Math.max(1,tw*((Math.abs(Math.cos(a))+.01)/(Math.cos(this.view[x+1])+.018))*2/W);
        const u=(.5+.486*s)*tw,sw=Math.min(dx+Math.abs(sine)*2,tw*.045);
        const src=Math.min(tw-sw,Math.max(0,u-sw/2));
        c.drawImage(texture,src,.043*th,sw,.91*th,x,.043*H,2,.91*H);
      }
      c.globalAlpha=Math.min(1,Math.abs(sine)*2+(1-cosine)*.32);c.fillStyle=shade;c.fillRect(0,0,W,H);
      c.restore();this.frame=requestAnimationFrame(draw);
    };
    draw(start);wrap.classList.add('spinning');
  }
}
