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
  if(scroll)row.scrollIntoView({block:'center'});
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
