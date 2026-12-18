(() => {
'use strict';

const $=s=>document.querySelector(s),all=s=>[...document.querySelectorAll(s)], reduced=matchMedia('(prefers-reduced-motion:reduce)');
const card=$('.id'),hanger=$('.hanger'),flip=$('#flip'),theme=$('#theme');
function setTheme(dark) {
  document.documentElement.classList.toggle('dark', dark);
  theme.setAttribute('aria-pressed', String(dark));
  $('meta[name="theme-color"]').content = dark ? '#161616' : '#f2efea';
}
try { setTheme(localStorage.getItem('sk-theme') === 'dark'); } catch {}
theme.onclick = () => {
  const dark = !document.documentElement.classList.contains('dark');
  setTheme(dark);
  try { localStorage.setItem('sk-theme', dark ? 'dark' : 'light'); } catch {}
};
if (window.ResizeObserver) new ResizeObserver(() => {
  if (window.ScrollTrigger && !reduced.matches) requestAnimationFrame(() => window.ScrollTrigger.refresh());
}).observe($('.walkthrough'));
function turn(){
 const x=card.getAttribute('aria-pressed')!=='true';
 card.setAttribute('aria-pressed',x);
 card.setAttribute('aria-label',x?'CivicFix with React Native, Node.js and PostgreSQL. Medical Claim AI with FastAPI, OCR and hybrid RAG. Flip to portrait.':'Flip developer ID to show project skills');
 $('.front').setAttribute('aria-hidden',x);$('.back').setAttribute('aria-hidden',!x);
 $('#flip span').textContent=x?'Show photo':'Flip my ID';
}
flip.onclick=turn;
let hold=null,moved=false,angle=-6,v=0,goal=-6,rx=0,ry=0,pitch=0,yaw=0,frame,last=0;
// Spring back to the resting angle and stop rendering once settled.
function tick(n){
 const dt=Math.min(2,(n-last)/16.667||1); last=n;
 const speed=1-Math.pow(.82,dt);
 v+=(goal-angle)*.045*dt; v*=Math.pow(hold ? .62 : .845,dt);angle+=v*dt;
 pitch+=(rx-pitch)*speed;yaw+=(ry-yaw)*speed;
 hanger.style.transform='rotateZ('+angle+'deg) rotateY('+yaw+'deg) rotateX('+pitch+'deg)';
 frame=(Math.abs(v)+Math.abs(angle-goal)+Math.abs(pitch-rx)+Math.abs(yaw-ry)>.01)?requestAnimationFrame(tick):0;
}
function move(){if(!frame&&!reduced.matches)frame=requestAnimationFrame(tick)}
const clamp=(x,max)=>Math.max(-max,Math.min(max,x));
card.onpointerdown=e=>{if(e.button!==0||!e.isPrimary)return;hold=[e.clientX,e.clientY,angle];moved=false;card.setPointerCapture(e.pointerId)};
card.onpointermove=e=>{
 if(!e.isPrimary)return;
 const r=card.getBoundingClientRect(), x=clamp((e.clientX-r.left)/r.width-.5,.5),y=clamp((e.clientY-r.top)/r.height-.5,.5);
 rx=-y*15;ry=x*23;
 card.style.setProperty('--sx',50+90*x+'%');card.style.setProperty('--sy',50+90*y+'%');card.style.setProperty('--shine',120*x+'deg');
 if(hold){let dx=e.clientX-hold[0];moved=moved||Math.hypot(dx,e.clientY-hold[1])>6;goal=clamp(hold[2]-dx*.16,innerWidth<690?13:24);ry=clamp(dx*.1,22)}
 move()
};
function release(){hold=null;goal=-6;rx=ry=0;move()}
card.onpointerup=card.onpointercancel=release;card.onpointerleave=()=>{if(!hold)release()};
card.onclick=e=>{if(!e.detail||!moved)turn();moved=false};
// Each layer has an equivalent keyboard-accessible text control.
const symbols={
 camera:'<path d="M25 33h12l5-7h16l5 7h12q5 0 5 5v30q0 6-6 6H26q-6 0-6-6V39q0-6 5-6Z"/><circle cx="50" cy="53" r="14"/><path d="M69 41h3M43 53q0-7 7-7"/>',
 shield:'<path d="M50 19Q35 28 24 28v18q0 22 26 35 26-13 26-35V28Q65 28 50 19Z"/><path d="m37 49 9 9 18-19"/>',
 map:'<path d="m33 50-9-3-9 27 22 6 26-6 21 6-7-26-10-4M37 66v14m26-6v-9M50 64S31 46 31 35a19 19 0 0 1 38 0q0 11-19 29Z"/><circle cx="50" cy="35" r="6"/>',
 bill:'<path d="M29 17h42v65l-7-5-7 5-7-5-7 5-7-5-7 5Z M50 26v16m-8-8h16M39 53h22M39 63h14"/>',
 search:'<path d="M54 74H25V21h44v12M35 34h17M35 44h8M35 55h5"/><circle cx="61" cy="54" r="14"/><path d="m71 64 12 12"/>',
 review:'<rect x="22" y="20" width="56" height="60" rx="6"/><path d="M33 35h32M33 46h14M33 57h9m8 5 6 6 13-15"/>'
};
const products=[
 {name:'CivicFix',url:'civicfix',desc:'How a photo of a pothole becomes a report that city staff can verify and resolve.',steps:[
 ['camera','Capture the issue','The React Native app sends a photo, category and location to the reporting API.'],
 ['shield','Verify the evidence','The Node.js API checks photo age, GPS distance, camera metadata and duplicate images. Photos can be up to 24 hours old, with GPS coordinates within 200 metres of the reporter.'],
 ['map','Track the repair','Staff review the report in a React dashboard and add a resolution photo. The resident can follow each change on a public timeline.']]},
 {name:'Medical Claim AI',url:'medical-claim-ai',desc:'How a scanned medical bill becomes a reimbursement decision that a reviewer can check.',steps:[
 ['bill','Read the bill','Tesseract OCR reads the scan in several passes. The pipeline compares the extracted fields to handle skewed or noisy invoices.'],
 ['search','Find the policy','Keyword and vector searches retrieve relevant clauses from policy documents. The system ranks them and checks which policy dates apply.'],
 ['review','Decide or escalate','Rules check limits, exclusions, deadlines and co-pay amounts. High-value or uncertain claims go to a human reviewer with the relevant policy evidence.']]}
];
const plates=all('.plate'),steps=all('.step'),tabs=all('.tabs button');
function select(k){
 [plates,steps].forEach(group=>group.forEach((b,i)=>b.setAttribute('aria-pressed',i===k)));
}
function show(i){
 const p=products[i];
 tabs.forEach((el,n)=>el.setAttribute('aria-pressed',n===i));
 $('#title').textContent=p.name;$('.explain').textContent=p.desc;
 $('#study').href='/projects/'+p.url+'.html';
 $('#study').setAttribute('aria-label','Read '+p.name+' case study in a new tab');
 p.steps.forEach(([symbol,label,body],j)=>{
  plates[j].innerHTML='<svg aria-hidden="true" viewBox="0 0 100 100" stroke="currentColor" fill="none" stroke-linecap="round" stroke-linejoin="round" stroke-width="3.5"><path stroke-width="1.5" opacity=".6" d="M4 16V5H16M84 5h12v11M4 84v11h12M84 95h12V84"/>'+symbols[symbol]+'</svg>';
  plates[j].setAttribute('aria-label',label);
  steps[j].innerHTML='<strong>'+label+'</strong><span>'+body+'</span>';
  plates[j].onclick=steps[j].onclick=()=>select(j);
 });
 select(0)
}
tabs.forEach((b,i)=>b.onclick=()=>show(i));show(0);
const viz=$('.stack-diagram');
viz.onpointermove=e=>{if(reduced.matches||e.pointerType!=='mouse')return;const r=viz.getBoundingClientRect();viz.style.setProperty('--az',(-39+14*((e.clientX-r.left)/r.width-.5))+'deg')};
viz.onpointerleave=()=>viz.style.removeProperty('--az');

})();
