(()=>{
const $=s=>document.querySelector(s),form=$('form'),{zone,name,lat,lon}=form.dataset,kind=$('#event'),month=$('#month'),other=$('#other'),clock=$('#clock'),status=$('#status'),out=$('#slots23'),q=new URLSearchParams(location.search);
const iso=(d,z)=>new Intl.DateTimeFormat('sv-SE',{timeZone:z}).format(d);
const paths={marriage:'marriage',vehicle:'vehicle-purchase',property:'property-purchase',graha_pravesh:'griha-pravesh'};
kind.value=Object.hasOwn(paths,q.get('event'))?q.get('event'):'marriage';
month.value=q.get('month')||'';if(!month.value||!month.validity.valid)month.value=iso(new Date(),zone).slice(0,7);
if(q.get('clock')==='24')clock.value='24';
for(const o of other.options)if(o.text===q.get('compare'))o.selected=true;
let data,controller;
const offsets=new Map();
const local=new Intl.DateTimeFormat('sv-SE',{timeZone:zone,hour:'2-digit',minute:'2-digit',hourCycle:'h23'});
// Test both offsets around the event and refuse skipped or repeated wall times.
function instant(d,s){
 const raw=Date.parse(d+'T'+s+':00Z');
 if(!offsets.has(d)){
  const candidates=[-1,0,1].map(i=>raw+i*86400000).map(t=>Date.parse(iso(t,zone)+'T'+local.format(t)+':00Z')-t);
  offsets.set(d,[...new Set(candidates)])
 }
 const valid=offsets.get(d).map(x=>raw-x).filter(t=>iso(t,zone)===d&&local.format(t)===s);
 return valid.length===1?valid[0]:null
}
function add(parent,tag,text){const e=document.createElement(tag);e.textContent=text;parent.append(e);return e}
function links(){
 const [year,m]=month.value.split('-'),p=new URLSearchParams({event:kind.value,month:month.value,clock:clock.value});
 if(other.value)p.set('compare',other.selectedOptions[0].text);
 history.replaceState(null,'','?'+p);
 $('#full').href='/'+paths[kind.value]+'-muhurta.html?'+new URLSearchParams({city:name,year,month:Number(m),event:kind.value});
 $('#share').textContent='Copy plan link'
}
function render(){
 out.replaceChildren();if(!data)return;
 const dest=other.value==='device'?Intl.DateTimeFormat().resolvedOptions().timeZone:other.value;
 const fmt=z=>new Intl.DateTimeFormat('en-GB',{timeZone:z,hour:'2-digit',minute:'2-digit',hour12:clock.value==='12',day:'numeric',month:'short',year:'numeric'});
 const primary=fmt(zone),second=dest?fmt(dest):null;
 const groups=new Map();let missing=0;
 for(const day of data.all_days){
  if(day.unavailable){missing++;continue}
  for(const w of [...(day.windows||[]),...(day.night_windows||[])]){
   if(!w.local_date||!w.local_date.startsWith(month.value)){continue}
   if(!groups.has(w.local_date))groups.set(w.local_date,[]);
   groups.get(w.local_date).push(w)
  }
 }
 status.textContent=groups.size+' candidate dates · '+name+' · '+zone+(missing?' · '+missing+' days unavailable':'');
 add(out,'p','Dates follow the local clock. After-midnight windows are listed on their actual date within this month. For the first morning, also check the preceding month’s last night in the full calendar.');
 if(!groups.size)add(out,'p','No matching windows returned. Check the full calendar for exclusions or select another month.');
 for(const d of [...groups.keys()].sort()){
  const list=groups.get(d).sort((a,b)=>a.start.localeCompare(b.start)),panel=add(out,'details','');
  panel.open=out.querySelectorAll('details').length===1;
  add(panel,'summary',new Date(d+'T12:00Z').toLocaleDateString('en-GB',{timeZone:'UTC',weekday:'short',year:'numeric',month:'short',day:'numeric'})+' · '+list.length+(list.length===1?' window':' windows'));
  for(const w of list){
   const line=add(panel,'article',''),endDay=w.end<=w.start?new Date(Date.parse(d)+86400000).toISOString().slice(0,10):d;
   const a=instant(d,w.start),b=instant(endDay,w.end);
   if(a===null||b===null||a>=b){line.className='warn';add(line,'strong','Clock change · '+w.start+' – '+w.end+' needs local confirmation.');continue}
   add(line,'strong',name+' · '+primary.formatRange(a,b));
   if(second)add(line,'span',(other.value==='device'?dest:other.selectedOptions[0].text)+' · '+second.formatRange(a,b));
   const cautions=[...(w.cautions||[])];if(w.panchak)cautions.push('Panchak');
   if(cautions.length)line.className='warn';
   add(line,'span',w.paksha+' '+w.tithi+' · '+(cautions.length?'Review · '+cautions.join(', '):'Candidate window'))
  }
 }
}
function clear(){controller?.abort();controller=null;data=null;out.replaceChildren();status.textContent='Select Find dates to refresh.';$('#full').hidden=true;$('#share').disabled=true}
async function load(){
 clear();if(!form.reportValidity())return;
 links();$('#full').hidden=false;$('#share').disabled=false;
 const [year,m]=month.value.split('-').map(Number),event=kind.value;
 controller=new AbortController();const current=controller;
 const timeout=setTimeout(()=>current.abort(),45000);
 status.textContent='Checking '+name+' for '+month.value+'…';
 try{
  const r=await fetch('https://vedic-horoscope-api-production.up.railway.app/api/v1/muhurat/shubh-dates?'+new URLSearchParams({year,month:m,lat,lon,tz:zone,event}),{signal:current.signal});
  if(!r.ok)throw Error();const x=(await r.json()).data;
  if(current!==controller)return;
  if(x.event_type!==event||x.month!==m||x.year!==year||x.location.timezone!==zone||x.interval_version!==14||x.screen_version!==13||x.all_days.length!==new Date(Date.UTC(year,m,0)).getUTCDate())throw Error();
  data=x;render()
 }catch{if(current===controller){out.replaceChildren();data=null;status.textContent='Timings unavailable. Try again or open the full calendar.'}}
 finally{clearTimeout(timeout)}
}
form.oninput=clear;form.onsubmit=e=>{e.preventDefault();load()};
other.onchange=clock.onchange=()=>{if(!$('#full').hidden){links();render()}};
$('#share').onclick=async()=>{try{await navigator.clipboard.writeText(location.href);$('#share').textContent='Link copied'}catch{prompt('Copy this plan',location.href)}};
load()
})();
