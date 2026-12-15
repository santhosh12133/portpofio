/* Studio v3 — shared scroll clock, persistent procedural field, accessible fallback */
(() => {
  'use strict';
  const canvas=document.querySelector('#field'), ctx=canvas?.getContext('2d');
  const media=matchMedia('(prefers-reduced-motion: reduce)');
  const sections=[...document.querySelectorAll('[data-scene]')];
  const meter=document.querySelector('.scroll-meter');
  const desktop=matchMedia('(pointer:fine)');
  const shot=new URLSearchParams(location.search).has('shot');
  const reduce=media.matches||shot;
  let lenis=null;
  if(!reduce&&window.Lenis){
    lenis=new window.Lenis({duration:1.15,easing:t=>1-Math.pow(1-t,4)});
    if(window.gsap&&window.ScrollTrigger){
      gsap.registerPlugin(ScrollTrigger);
      lenis.on('scroll',ScrollTrigger.update);
      gsap.ticker.add(t=>lenis.raf(t*1000));gsap.ticker.lagSmoothing(0);
    }else{const tick=t=>{lenis.raf(t);requestAnimationFrame(tick)};requestAnimationFrame(tick)}
    document.querySelectorAll('a[href^="#"]').forEach(a=>a.addEventListener('click',e=>{
      const id=a.getAttribute('href'), el=document.getElementById(id.slice(1));
      if(!el)return;e.preventDefault();lenis.scrollTo(el,{offset:id==='#top'?0:-70});
      history.replaceState(null,'',id);
    }));
  }
  if(!reduce&&window.gsap&&window.ScrollTrigger){
    gsap.registerPlugin(ScrollTrigger);
    gsap.from('.clip>span',{yPercent:110,duration:1.35,stagger:.12,ease:'power4.out',clearProps:'transform'});
    gsap.from('.eyebrow,.hero-bottom,.portrait',{opacity:0,y:25,duration:1.15,stagger:.13,delay:.22,ease:'power3.out',clearProps:'transform,opacity'});
    document.querySelectorAll('[data-reveal]').forEach(el=>{
      gsap.from(el,{y:48,opacity:0,duration:1.05,ease:'power3.out',clearProps:'transform,opacity',scrollTrigger:{trigger:el,start:'top 91%',once:true}});
    });
    gsap.to('.hero-copy',{yPercent:-12,opacity:.52,ease:'none',scrollTrigger:{trigger:'.hero',start:'top top',end:'bottom top',scrub:.8}});
    gsap.to('.portrait',{yPercent:8,ease:'none',scrollTrigger:{trigger:'.hero',start:'top top',end:'bottom top',scrub:.8}});
    document.fonts?.ready.then(()=>ScrollTrigger.refresh());
  }
  const colors=[[179,70,51],[91,79,130],[63,104,94],[64,93,132],[116,98,61],[173,67,48]];
  let w=0,h=0,dpr=1,p=0,target=0,scene=0,tx=0,ty=0,px=0,py=0;
  let rgb=[...colors[0]],last=0;
  function resize(){w=innerWidth;h=innerHeight;dpr=Math.min(devicePixelRatio||1,w<800?1.25:1.5);if(ctx){canvas.width=Math.round(w*dpr);canvas.height=Math.round(h*dpr);ctx.setTransform(dpr,0,0,dpr,0,0)}}
  function scroll(){const max=Math.max(1,document.documentElement.scrollHeight-innerHeight);target=Math.max(0,Math.min(1,scrollY/max));meter.style.transform='scaleX('+target+')';const middle=innerHeight*.52;let index=0;sections.forEach((s,i)=>{if(s.getBoundingClientRect().top<=middle)index=i});scene=index;}
  addEventListener('resize',()=>{resize();scroll();if(reduce)paint(0);},{passive:true});
  addEventListener('scroll',scroll,{passive:true});
  if(desktop.matches&&!reduce)addEventListener('pointermove',e=>{tx=e.clientX/innerWidth-.5;ty=e.clientY/innerHeight-.5},{passive:true});
  function paint(t){
    if(!ctx||!w||!h)return;
    p+=(target-p)*.09;px+=(tx-px)*.04;py+=(ty-py)*.04;
    const c=colors[scene]||colors[0];rgb=rgb.map((v,i)=>v+(c[i]-v)*.035);
    const [r,g,b]=rgb.map(Math.round);
    ctx.clearRect(0,0,w,h);ctx.fillStyle='#101012';ctx.fillRect(0,0,w,h);
    const cx=w*(.74-.31*p+px*.10),cy=h*(.48+py*.12);
    const radius=Math.max(w,h)*.72;
    const glow=ctx.createRadialGradient(cx,cy,0,cx,cy,radius);glow.addColorStop(0,'rgba('+r+','+g+','+b+',.28)');glow.addColorStop(.56,'rgba('+r+','+g+','+b+',.075)');glow.addColorStop(1,'rgba(0,0,0,0)');ctx.fillStyle=glow;ctx.fillRect(0,0,w,h);
    const count=w<800?18:31, base=Math.min(w,h)*.14;
    ctx.lineWidth=.7;
    for(let i=0;i<count;i++){
      const rr=base+i*Math.max(w,h)*.020;
      ctx.beginPath();
      for(let j=0;j<=100;j++){
        const angle=j*Math.PI*2/100;
        const phase=t*.00012+p*4+i*.043;
        const distortion=1+.13*Math.sin(angle*3+phase)+.055*Math.cos(angle*5-phase);
        const x=cx+Math.cos(angle)*rr*distortion*1.35;
        const y=cy+Math.sin(angle)*rr*distortion*.78;
        if(j===0)ctx.moveTo(x,y);else ctx.lineTo(x,y);
      }
      ctx.closePath();ctx.strokeStyle='rgba('+Math.min(255,r+55)+','+Math.min(255,g+60)+','+Math.min(255,b+65)+','+(0.09+0.09*(1-i/count))+')';ctx.stroke();
    }
  }
  resize();scroll();
  if(reduce){paint(0);return;}
  function frame(t){if(!document.hidden&&t-last>30){paint(t);last=t;}requestAnimationFrame(frame);}
  requestAnimationFrame(frame);
})();