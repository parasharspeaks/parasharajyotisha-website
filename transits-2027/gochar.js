'use strict';
const zone=document.querySelector('#zone'),moon=document.querySelector('#moon');
if(zone){
 const local=Intl.DateTimeFormat().resolvedOptions().timeZone;
 for(const id of new Set(['Asia/Kolkata',local,'Asia/Dubai','Europe/London','America/Toronto','America/New_York','America/Los_Angeles','Australia/Sydney','UTC'])){
  if(id&&id!=='Asia/Calcutta')zone.add(new Option(id.replaceAll('_',' '),id));
 }
 zone.parentElement.hidden=false;
 zone.onchange=()=>{
  const fmt=new Intl.DateTimeFormat('en-GB',{timeZone:zone.value,day:'2-digit',month:'short',year:'numeric',hour:'2-digit',minute:'2-digit',second:'2-digit',hourCycle:'h23'});
  document.querySelectorAll('time').forEach(t=>t.textContent=fmt.format(new Date(t.dateTime)));
  document.querySelector('#zone-name').textContent=zone.value+' · local time';
 };
 zone.onchange();
}
if(moon){
 moon.parentElement.hidden=false;
 moon.onchange=()=>{
  const output=document.querySelector('#reading');
  output.replaceChildren();
  if(moon.value!=='')output.append(document.getElementById('r'+moon.value).content.cloneNode(true));
  [...document.querySelectorAll('table')].at(-1).querySelectorAll('tbody tr').forEach((row,i)=>row.classList.toggle('active',String(i)===moon.value));
 };
 moon.onchange();
}
