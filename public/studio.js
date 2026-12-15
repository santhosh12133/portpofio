/* Studio v4 — GSAP + ScrollTrigger only. Native scrolling remains in control. */
(() => {
  'use strict';
  const canvas=document.querySelector('#field'),ctx=canvas?.getContext('2d');
  const sections=[...document.querySelectorAll('[data-scene]')];
  const meter=document.querySelector('.scroll-meter');
  const reduced=matchMedia('(prefers-reduced-motion: reduce)').matches || new URLSearchParams(location.search).has('shot');
  const G=!reduced&&window.gsap&&window.ScrollTrigger;
  const colors=[[179,70,51],[91,79,130],[63,104,94],[64,93,132],[116,98,61],[173,67,48]];
  const field={r:179,g:70,b:51,p:0,px:0,py:0};
  let w=0,h=0,dpr=1,scene=-1,last=0;
  function resize(){
    w=innerWidth;h=innerHeight;dpr=Math.min(devicePixelRatio||1,w<800?1.25:1.5);
    if(ctx){canvas.width=Math.round(w*dpr);canvas.height=Math.round(h*dpr);ctx.setTransform(dpr,0,0,dpr,0,0);}
  }
  function scroll(){
    const max=Math.max(1,document.documentElement.scrollHeight-innerHeight);
    const p=Math.max(0,Math.min(1,scrollY/max));
    meter.style.transform='scaleX('+p+')';
    if(!G)field.p=p;
    let index=0;
    sections.forEach((s,i)=>{if(s.getBoundingClientRect().top<=innerHeight*.52)index=i;});
    if(index!==scene){
      scene=index;
      const [r,g,b]=colors[scene]||colors[0];
      if(G)gsap.to(field,{r,g,b,duration:1.2,ease:'power2.inOut',overwrite:'auto'});
      else Object.assign(field,{r,g,b});
    }
  }
  function paint(t){
    if(!ctx||!w||!h)return;
    const r=Math.round(field.r),g=Math.round(field.g),b=Math.round(field.b),p=field.p;
    ctx.fillStyle='#101012';ctx.fillRect(0,0,w,h);
    const cx=w*(.78-.36*p+field.px*.10),cy=h*(.50+field.py*.12);
    const radius=Math.max(w,h)*.72;
    const glow=ctx.createRadialGradient(cx,cy,0,cx,cy,radius);
    glow.addColorStop(0,'rgba('+r+','+g+','+b+',.36)');
    glow.addColorStop(.55,'rgba('+r+','+g+','+b+',.10)');
    glow.addColorStop(1,'rgba(0,0,0,0)');
    ctx.fillStyle=glow;ctx.fillRect(0,0,w,h);
    const count=w<800?17:30,base=Math.min(w,h)*.13;
    ctx.lineWidth=.8;
    for(let i=0;i<count;i++){
      const rr=base+i*Math.max(w,h)*.019;
      ctx.beginPath();
      for(let j=0;j<=96;j++){
        const angle=j*Math.PI*2/96,phase=p*8+i*.049+t*.025;
        const d=1+.15*Math.sin(angle*3+phase)+.065*Math.cos(angle*5-phase);
        const x=cx+Math.cos(angle)*rr*d*1.33,y=cy+Math.sin(angle)*rr*d*.78;
        if(j===0)ctx.moveTo(x,y);else ctx.lineTo(x,y);
      }
      ctx.closePath();ctx.strokeStyle='rgba('+Math.min(255,r+65)+','+Math.min(255,g+65)+','+Math.min(255,b+65)+','+(.085+.14*(1-i/count))+')';ctx.stroke();
    }
  }
  resize();scroll();paint(0);
  addEventListener('resize',()=>{resize();scroll();paint(0);},{passive:true});
  addEventListener('scroll',()=>{scroll();if(!G)paint(0);},{passive:true});
  if(!G)return;
  gsap.registerPlugin(ScrollTrigger);
  const intro=gsap.timeline({defaults:{ease:'power4.out'}});
  intro.from('.clip>span',{yPercent:110,duration:1.25,stagger:.15,clearProps:'transform'})
    .from('.eyebrow',{y:16,opacity:0,duration:.7,clearProps:'transform,opacity'},.15)
    .from('.portrait',{clipPath:'inset(100% 0 0 0 round 48% 48% 3px 3px)',duration:1.4,clearProps:'clipPath'},.15)
    .from('.hero-bottom',{y:22,opacity:0,duration:.85,clearProps:'transform,opacity'},.6);
  gsap.timeline({scrollTrigger:{trigger:'.hero',start:'top top',end:'bottom top',scrub:1}})
    .to('.hero-copy',{yPercent:-23,opacity:.55,ease:'none'},0)
    .to('.portrait',{yPercent:11,scale:.91,rotate:2,ease:'none'},0)
    .to('.hero-index',{y:-45,opacity:0,ease:'none'},0);
  const mm=gsap.matchMedia();
  mm.add('(min-width: 960px) and (min-height: 740px)',()=>{
    const title=document.querySelector('.manifesto .statement');
    const lines=title.querySelectorAll('.story-line>span');
    gsap.timeline({scrollTrigger:{trigger:title,start:'top 22%',end:'+=55%',pin:true,scrub:.65,anticipatePin:1,invalidateOnRefresh:true}})
      .fromTo(lines[1],{yPercent:105},{yPercent:0,ease:'none',duration:1})
      .fromTo(lines[2],{yPercent:105},{yPercent:0,ease:'none',duration:1})
      .to(lines[2],{color:'#f0eee9',duration:.4},'>-.15');
  });
  mm.add('(max-width: 959px), (max-height: 739px)',()=>{
    gsap.from('.story-line>span',{y:22,opacity:0,stagger:.16,duration:.85,ease:'power3.out',clearProps:'transform,opacity',scrollTrigger:{trigger:'.statement',start:'top 86%',once:true}});
  });
  document.querySelectorAll('[data-reveal]').forEach(el=>{
    gsap.from(el,{y:38,opacity:.15,duration:1,ease:'power3.out',clearProps:'transform,opacity',scrollTrigger:{trigger:el,start:'top 94%',once:true}});
  });
  document.querySelectorAll('.project-visual').forEach(visual=>{
    const nodes=visual.querySelectorAll('.node,.pipeline>div');
    const wires=visual.querySelectorAll('.system i');
    const tl=gsap.timeline({scrollTrigger:{trigger:visual,start:'top 88%',end:'top 28%',scrub:.7}});
    tl.fromTo(visual.querySelector('.visual-grid'),{scale:1.35,opacity:.3},{scale:1,opacity:1,ease:'none',duration:1},0);
    tl.fromTo(nodes,{y:24,opacity:.3,scale:.9},{y:0,opacity:1,scale:1,stagger:.12,duration:.65,ease:'power2.out'},.1);
    if(wires.length)tl.fromTo(wires,{scaleX:0},{scaleX:1,duration:.65,stagger:.1,ease:'none'},.25);
  });
  gsap.to(field,{p:1,ease:'none',scrollTrigger:{trigger:document.body,start:'top top',end:'bottom bottom',scrub:.7}});
  if(matchMedia('(pointer:fine)').matches){
    const xTo=gsap.quickTo(field,'px',{duration:.8,ease:'power3.out'});
    const yTo=gsap.quickTo(field,'py',{duration:.8,ease:'power3.out'});
    addEventListener('pointermove',e=>{xTo(e.clientX/innerWidth-.5);yTo(e.clientY/innerHeight-.5);},{passive:true});
  }
  gsap.ticker.add(t=>{if(!document.hidden&&t-last>.032){paint(t);last=t;}});
  document.fonts?.ready.then(()=>ScrollTrigger.refresh());
  addEventListener('load',()=>ScrollTrigger.refresh(),{once:true});
})();