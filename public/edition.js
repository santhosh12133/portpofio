/* EDITION — GSAP art direction, procedural sculpture, responsive motion. */
(() => {
 'use strict';
 const $=(s,r=document)=>r.querySelector(s), $$=(s,r=document)=>Array.from(r.querySelectorAll(s));
 const media=matchMedia('(prefers-reduced-motion: reduce)');
 const reduced=media.matches||new URLSearchParams(location.search).has('shot');
 const G=!reduced&&window.gsap&&window.ScrollTrigger;
 const stage=$('.hero-stage'),canvas=$('#sculpture'),ctx=canvas&&canvas.getContext('2d'),progress=$('.progress');
 const state={scroll:0,rx:0,ry:0};
 let w=0,h=0,visible=true,last=0;
 function resize(){
  const r=stage.getBoundingClientRect(),dpr=Math.min(devicePixelRatio||1,1.5);
  w=r.width;h=r.height;
  if(ctx){canvas.width=Math.round(w*dpr);canvas.height=Math.round(h*dpr);ctx.setTransform(dpr,0,0,dpr,0,0);}
  draw(0);
 }
 function draw(t){
  if(!ctx||!w||!h)return;
  ctx.clearRect(0,0,w,h);
  const mobile=w<760;
  const size=Math.min(w*(mobile?.65:.43),h*.69),cx=w*(mobile?.71:.78),cy=h*(mobile?.46:.46);
  const ry=.38+state.scroll*1.12+state.ry,rx=-.5+state.rx,rz=-.32+state.scroll*.28;
  const cyaw=Math.cos(ry),syaw=Math.sin(ry),cxp=Math.cos(rx),sxp=Math.sin(rx),cz=Math.cos(rz),sz=Math.sin(rz);
  function point(u,v){
   const twist=v+u*2;
   const rad=.71+.24*Math.cos(twist);
   let x=rad*Math.cos(u),y=rad*Math.sin(u),z=.24*Math.sin(twist)+.10*Math.sin(3*u+t*.18);
   let X=x*cyaw+z*syaw,Z=-x*syaw+z*cyaw,Y=y*cxp-Z*sxp;
   Z=y*sxp+Z*cxp;
   const q=2.9/(3.5-Z),xx=(X*cz-Y*sz),yy=(X*sz+Y*cz);
   return [cx+xx*size*q,cy+yy*size*q,Z];
  }
  const glow=ctx.createRadialGradient(cx,cy,0,cx,cy,size*1.1);
  glow.addColorStop(0,'rgba(223,132,82,.10)');glow.addColorStop(1,'rgba(223,132,82,0)');
  ctx.fillStyle=glow;ctx.fillRect(cx-size*1.2,cy-size*1.2,size*2.4,size*2.4);
  const rings=mobile?26:42,steps=mobile?85:126;
  for(let j=0;j<rings;j++){
   const v=j*Math.PI*2/rings;
   ctx.beginPath();
   for(let i=0;i<=steps;i++){const p=point(i*Math.PI*2/steps,v);if(i===0)ctx.moveTo(p[0],p[1]);else ctx.lineTo(p[0],p[1]);}
   const light=.5+.5*Math.cos(v-1.5);
   ctx.strokeStyle='rgba(234,163,110,'+((mobile?.17:.27)+light*.26)+')';ctx.lineWidth=.65+light*.45;ctx.stroke();
  }
  const cross=mobile?19:31;
  for(let j=0;j<cross;j++){
   ctx.beginPath();
   for(let i=0;i<=30;i++){const p=point(j*Math.PI*2/cross,i*Math.PI*2/30);if(i===0)ctx.moveTo(p[0],p[1]);else ctx.lineTo(p[0],p[1]);}
   ctx.strokeStyle='rgba(255,203,156,.13)';ctx.lineWidth=.6;ctx.stroke();
  }
 }
 function update(){
  const max=Math.max(1,document.documentElement.scrollHeight-innerHeight);
  progress.style.transform='scaleX('+Math.max(0,Math.min(1,scrollY/max))+')';
 }
 addEventListener('scroll',update,{passive:true});addEventListener('resize',()=>{resize();update()},{passive:true});resize();update();
 if('IntersectionObserver'in window){
  const io=new IntersectionObserver(e=>{visible=e[0].isIntersecting},{threshold:0});io.observe(stage);
  const navIO=new IntersectionObserver(entries=>{entries.forEach(e=>{if(!e.isIntersecting)return;$$('nav a').forEach(a=>{const active=a.hash==='#'+e.target.id;a.classList.toggle('active',active);if(active)a.setAttribute('aria-current','location');else a.removeAttribute('aria-current')})})},{rootMargin:'-20% 0px -55% 0px'});
  ['about','work','research','contact'].forEach(id=>{const el=document.getElementById(id);if(el)navIO.observe(el)});
 }
 if(!G)return;
 gsap.registerPlugin(ScrollTrigger);
 const intro=gsap.timeline({defaults:{ease:'power4.out'}});
 intro.from('.mask>span',{yPercent:108,stagger:.13,duration:1.25,clearProps:'transform'})
 .from('.hero-meta,.hero-bottom',{y:18,opacity:0,duration:.8,stagger:.12,clearProps:'transform,opacity'},.38);
 gsap.to(state,{scroll:1,ease:'none',scrollTrigger:{trigger:'.hero',start:'top top',end:'bottom top',scrub:.7}});
 gsap.to('.hero h1',{yPercent:-8,opacity:.65,ease:'none',scrollTrigger:{trigger:'.hero',start:'top top',end:'bottom top',scrub:.8}});
 if(matchMedia('(pointer:fine)').matches){
  const x=gsap.quickTo(state,'rx',{duration:1.2,ease:'power3.out'}),y=gsap.quickTo(state,'ry',{duration:1.2,ease:'power3.out'});
  stage.addEventListener('pointermove',e=>{const r=stage.getBoundingClientRect();x(-(e.clientY-r.top)/r.height*.18+.09);y((e.clientX-r.left)/r.width*.30-.15)},{passive:true});
  stage.addEventListener('pointerleave',()=>{x(0);y(0)});
 }
 const mm=gsap.matchMedia();
 mm.add('(min-width: 961px) and (min-height: 700px)',()=>{
  $$('.project').forEach(project=>{
   const sticky=$('.project-sticky',project),art=$('.project-visual',project),diagram=$('.city,.claim',project),copy=$('.project-copy',project);
   gsap.timeline({scrollTrigger:{trigger:project,start:'top 12%',end:'+=38%',pin:sticky,scrub:.75,anticipatePin:1,invalidateOnRefresh:true}})
    .fromTo(diagram,{scale:.85,y:16},{scale:1.13,y:-7,ease:'none'},0)
    .fromTo(copy,{y:20,opacity:.7},{y:0,opacity:1,ease:'none'},0)
    .fromTo(art.querySelector('.visual-grid'),{scale:1.15},{scale:1,ease:'none'},0);
  });
 });
 mm.add('(max-width: 960px), (max-height: 699px)',()=>{
  $$('.project-visual').forEach(el=>gsap.from(el,{y:22,opacity:.4,duration:.8,ease:'power3.out',clearProps:'transform,opacity',scrollTrigger:{trigger:el,start:'top 93%',once:true}}));
 });
 $$('.intro-title,.section-title,.intro-bottom,.expert-grid,.paper-list>a,.contact h2,.contact-bottom').forEach(el=>gsap.from(el,{y:34,opacity:.35,duration:.85,ease:'power3.out',clearProps:'transform,opacity',scrollTrigger:{trigger:el,start:'top 92%',once:true}}));
 gsap.fromTo('.city-signal',{opacity:.45,scale:.85},{opacity:1,scale:1.12,transformOrigin:'50% 50%',duration:1.2,yoyo:true,repeat:1,scrollTrigger:{trigger:'.city',start:'top 82%',once:true}});
 gsap.fromTo('.scan',{y:0},{y:94,duration:1.6,ease:'power1.inOut',scrollTrigger:{trigger:'.claim',start:'top 83%',once:true}});
 gsap.ticker.add(t=>{if(visible&&!document.hidden&&t-last>.033){draw(t);last=t;}});
 document.fonts?.ready.then(()=>ScrollTrigger.refresh());addEventListener('load',()=>ScrollTrigger.refresh(),{once:true});
 media.addEventListener?.('change',()=>location.reload(),{once:true});
})();