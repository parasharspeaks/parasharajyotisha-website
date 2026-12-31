'use strict';
const form=document.querySelector('form'), input=form.querySelector('input');
const filter=document.querySelector('select');
const local=new Intl.DateTimeFormat('en-CA',{timeZone:document.body.dataset.zone,year:'numeric',month:'2-digit',day:'2-digit'}).formatToParts(new Date());
const parts=Object.fromEntries(local.map(x=>[x.type,x.value]));
const today=[parts.year,parts.month,parts.day].join('-');
function showDay(scroll){
  const row=document.getElementById('d'+input.value.slice(5).replace('-',''));
  if(!row)return;
  document.querySelector('.selected')?.classList.remove('selected');
  row.closest('details').open=true;
  row.classList.add('selected');
  const focus=document.querySelector('#day-focus');
  if(!focus)return;
  const date=input.value;
  const caption=new Intl.DateTimeFormat('en-GB',{timeZone:'UTC',dateStyle:'full'}).format(new Date(date+'T12:00:00Z'));
  focus.hidden=false;
  focus.replaceChildren();
  const heading=document.createElement('strong');
  heading.textContent=caption+' · '+row.cells[1].textContent;
  focus.append(heading);
  const grid=document.createElement('div');
  grid.style.cssText='display:grid;grid-template-columns:repeat(auto-fit,minmax(145px,1fr));gap:12px;overflow:visible';
  for(const [name,i] of [['Rahu Kaal',4],['Abhijit interval',5],['Sunrise',2],['Sunset',3]]){
    const box=document.createElement('span'),v=document.createElement('strong');
    v.style.cssText='display:block;color:#ffdc96;font-size:1.2rem';
    v.textContent=row.cells[i].textContent;box.append(name,v);grid.append(box);
  }
  focus.append(grid);
  if(new Date(date+'T12:00:00Z').getUTCDay()===3){
    const note=document.createElement('p');
    note.style.color='inherit';
    note.textContent='Wednesday exception · The midday interval is shown for calculation only. Traditions that exclude Wednesday observe no Abhijit Muhurta today.';
    focus.append(note);
  }
  const city=document.querySelector('nav strong').textContent;
  const link=document.createElement('a');
  link.style.cssText='color:white;display:inline-block;margin-top:12px';
  link.href='../panchang.html?'+new URLSearchParams({city,date});link.textContent='Full Panchang for this date →';focus.append(link);
  document.querySelectorAll('nav a').forEach(a=>{const u=new URL(a.href);u.searchParams.set('date',date);a.href=u.href});
  if(scroll){
   const u=new URL(location.href);u.searchParams.set('date',date);u.hash='';
   if(location.protocol.startsWith('http'))history.replaceState(null,'',u);
   focus.scrollIntoView({block:'nearest'});
  }
}
const target=document.getElementById(location.hash.slice(1));
document.querySelectorAll('details').forEach(d=>d.open=d===target||d.contains(target));
input.value=today<input.min?input.min:today>input.max?input.max:today;
const requested=new URLSearchParams(location.search).get('date');
if(/^2027-\d{2}-\d{2}$/.test(requested||'')&&document.getElementById('d'+requested.slice(5).replace('-','')))input.value=requested;
form.hidden=false;
showDay(false);
form.addEventListener('submit',e=>{e.preventDefault();showDay(true)});
filter.parentElement.hidden=false;
function applyFilter(){
  document.querySelectorAll('[data-kind]').forEach(row=>row.hidden=!!filter.value&&row.dataset.kind!==filter.value);
}
filter.addEventListener('change',applyFilter);
applyFilter();
