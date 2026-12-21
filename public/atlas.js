/* ATLAS: GSAP motion system and functional project architecture explorer. */
(() => {
 'use strict';
 const $=(s,r=document)=>r.querySelector(s), $$=(s,r=document)=>Array.from(r.querySelectorAll(s));
 const media=matchMedia('(prefers-reduced-motion: reduce)');
 const reduced=media.matches||new URLSearchParams(location.search).has('shot');
 const G=!reduced&&window.gsap&&window.ScrollTrigger;
 const map=$('#system-map'), note=$('#board-note');
 const systems={
  civic:{input:'Civic report',left:'GPS & EXIF',core:'CivicFix',right:'Duplicate check',output:'Verified issue',note:'Evidence validation → municipal triage → resolution.'},
  medical:{input:'Medical bill',left:'OCR extraction',core:'Claim AI',right:'Hybrid RAG',output:'Review / decision',note:'Document extraction → policy retrieval → deterministic decision / human review.'}
 };
 let current='civic';
 function select(mode){
  const data=systems[mode];if(!data||!map)return;
  current=mode;map.dataset.mode=mode;
  Object.keys(data).filter(k=>k!=='note').forEach(k=>{const el=$('[data-field="'+k+'"]',map);if(el)el.textContent=data[k]});
  note.textContent=data.note;
  $$('.tabs button').forEach(btn=>btn.setAttribute('aria-pressed',String(btn.dataset.mode===mode)));
  if(G){
   gsap.killTweensOf($$('.map-node b,.map-core b'));
   gsap.fromTo($$('.map-node b,.map-core b'),{opacity:.25,y:5},{opacity:1,y:0,duration:.45,stagger:.055,ease:'power2.out',clearProps:'transform,opacity'});
   gsap.fromTo('.map-core',{boxShadow:'0 0 5px #a3cc4c12'},{boxShadow:'0 0 34px #a3cc4c45',duration:.35,repeat:1,yoyo:true,clearProps:'boxShadow'});
  }
 }
 $$('.tabs button').forEach(btn=>btn.addEventListener('click',()=>select(btn.dataset.mode)));
 const tabs=$$('.tabs button');
 tabs.forEach((btn,i)=>btn.addEventListener('keydown',e=>{if(!['ArrowLeft','ArrowRight'].includes(e.key))return;e.preventDefault();const next=tabs[(i+(e.key==='ArrowRight'?1:-1)+tabs.length)%tabs.length];next.focus();select(next.dataset.mode)}));
 const progress=$('.progress');
 function update(){
  const max=Math.max(1,document.documentElement.scrollHeight-innerHeight);
  progress.style.transform='scaleX('+Math.max(0,Math.min(1,scrollY/max))+')';
 }
 addEventListener('scroll',update,{passive:true});addEventListener('resize',update,{passive:true});update();
 if('IntersectionObserver' in window){
  const io=new IntersectionObserver(entries=>{entries.forEach(e=>{if(!e.isIntersecting)return;$$('nav a').forEach(a=>{const active=a.getAttribute('href')==='#'+e.target.id;a.classList.toggle('active',active);if(active)a.setAttribute('aria-current','location');else a.removeAttribute('aria-current')})})},{rootMargin:'-20% 0px -60% 0px'});
  ['work','about','research','contact'].forEach(id=>{const s=document.getElementById(id);if(s)io.observe(s)});
 }
 if(!G)return;
 gsap.registerPlugin(ScrollTrigger);
 const intro=gsap.timeline({defaults:{ease:'power4.out'}});
 intro.from('.line-mask>span',{yPercent:112,duration:1.1,stagger:.13,clearProps:'transform'})
 .from('.hero-enter',{opacity:0,y:22,duration:.85,stagger:.10,clearProps:'transform,opacity'},.2)
 .from('.map-node,.map-core',{opacity:0,scale:.88,duration:.55,stagger:.08,clearProps:'transform,opacity'},.55);
 // Animate signal pulses with a shared GSAP clock; pause when offscreen.
 const pulses=gsap.to('.wire-active',{strokeDashoffset:-470,duration:3.3,ease:'none',repeat:-1});
 const orbit=gsap.to('.core-ring:not(.second)',{rotation:360,duration:28,ease:'none',repeat:-1});
 ScrollTrigger.create({trigger:'.hero-board',start:'top bottom',end:'bottom top',onToggle:s=>{s.isActive?(pulses.resume(),orbit.resume()):(pulses.pause(),orbit.pause())}});
 const mm=gsap.matchMedia();
 mm.add('(min-width: 1001px)',()=>{
  gsap.timeline({scrollTrigger:{trigger:'.hero',start:'top top',end:'bottom top',scrub:.75}})
   .to('.hero-content',{yPercent:-10,opacity:.65,ease:'none'},0)
   .to('.hero-board',{yPercent:8,scale:.96,ease:'none'},0);
  const pointer=$('.hero-board');
  if(matchMedia('(pointer:fine)').matches){
   const x=gsap.quickTo(pointer,'rotationY',{duration:.7,ease:'power3.out'});
   const y=gsap.quickTo(pointer,'rotationX',{duration:.7,ease:'power3.out'});
   const move=e=>{const r=pointer.getBoundingClientRect();x((e.clientX-r.left-r.width/2)/r.width*5);y(-(e.clientY-r.top-r.height/2)/r.height*5)};
   const leave=()=>{x(0);y(0)};
   gsap.set(pointer,{transformPerspective:1100});
   pointer.addEventListener('pointermove',move,{passive:true});pointer.addEventListener('pointerleave',leave);
   return ()=>{pointer.removeEventListener('pointermove',move);pointer.removeEventListener('pointerleave',leave)};
  }
 });
 $$('.section-heading,.about-grid,.career-row,.paper,.credentials,.contact h2,.contact-action').forEach(el=>{
  gsap.from(el,{opacity:.25,y:32,duration:.8,ease:'power3.out',clearProps:'opacity,transform',scrollTrigger:{trigger:el,start:'top 92%',once:true}});
 });
 $$('.project').forEach(project=>{
  const art=$('.project-art',project),info=$('.project-info',project);
  gsap.from(info.children,{opacity:.3,y:24,stagger:.10,duration:.8,ease:'power3.out',clearProps:'opacity,transform',scrollTrigger:{trigger:info,start:'top 89%',once:true}});
  const elements=$$('.ticket,.pipe-row',art);
  gsap.from(elements,{opacity:.3,y:30,scale:.96,stagger:.13,duration:1,ease:'power3.out',clearProps:'opacity,transform',scrollTrigger:{trigger:art,start:'top 88%',once:true}});
  const grid=$$('.ticket-checks span',art);
  if(grid.length)gsap.from(grid,{opacity:.35,y:8,stagger:.14,duration:.55,clearProps:'opacity,transform',scrollTrigger:{trigger:art,start:'top 66%',once:true}});
 });
 $$('.story').forEach((line,i)=>{gsap.fromTo(line,{opacity:.24,x:18},{opacity:1,x:0,ease:'none',scrollTrigger:{trigger:line,start:'top 86%',end:'top 54%',scrub:.45}})});
 gsap.from('.facts>div',{opacity:.4,y:12,stagger:.09,duration:.65,clearProps:'opacity,transform',scrollTrigger:{trigger:'.facts',start:'top 90%',once:true}});
 document.fonts?.ready.then(()=>ScrollTrigger.refresh());
 addEventListener('load',()=>ScrollTrigger.refresh(),{once:true});
 media.addEventListener?.('change',()=>{location.reload()},{once:true});
})();