(()=>{
 const menu=document.getElementById('mu15menu'),triggers=[...document.querySelectorAll('#nav a.m13')];
 let active,timer;
 function close(){
  clearTimeout(timer);menu.hidden=true;active?.setAttribute('aria-expanded','false');active=null
 }
 function position(){
  if(!active)return;
  const r=active.getBoundingClientRect();
  if(!r.width||r.bottom<0){close();return}
  menu.style.left=Math.max(6,Math.min(r.left+(r.width-menu.offsetWidth)/2,document.documentElement.clientWidth-menu.offsetWidth-6))+'px';
  menu.style.maxHeight=Math.max(100,innerHeight-r.bottom-18)+'px';menu.style.top=r.bottom+5+'px'
 }
 function show(a){
  close();active=a;a.setAttribute('aria-expanded','true');menu.hidden=false;position()
 }
 function delay(){clearTimeout(timer);timer=setTimeout(()=>{if(!menu.contains(document.activeElement))close()},220)}
 for(const a of triggers){
  a.setAttribute('aria-controls',menu.id);a.setAttribute('aria-expanded','false');a.setAttribute('role','button');
  a.addEventListener('pointerenter',e=>{if(e.pointerType==='mouse')show(a)});
  a.addEventListener('pointerleave',e=>{if(e.pointerType==='mouse')delay()});
  a.addEventListener('click',e=>{if(e.ctrlKey||e.metaKey)return;e.preventDefault();if(active===a&&e.detail&&matchMedia('(hover:none)').matches)close();else{show(a);if(!e.detail)menu.querySelector('a').focus()}});
  a.addEventListener('keydown',e=>{if([' ','ArrowDown'].includes(e.key)){e.preventDefault();show(a);menu.querySelector('a').focus()}})
 }
 menu.onpointerenter=()=>clearTimeout(timer);menu.onpointerleave=delay;
 document.addEventListener('keydown',e=>{if(active&&e.key==='Escape'){active.focus();close()}});
 for(const event of ['pointerdown','focusin'])document.addEventListener(event,e=>{if(!menu.contains(e.target)&&!triggers.some(a=>a.contains(e.target)))close()},true);
 window.addEventListener('resize',close);window.addEventListener('scroll',position,{passive:true})
})();
