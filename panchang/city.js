(()=>{
const $=s=>document.querySelector(s),form=$('form'),{city,zone}=form.dataset,day=$('#date'),box=$('#result'),status=$('#status'),table=$('#table');
let run=0,comparison=0,values;
const iso=()=>new Intl.DateTimeFormat('sv-SE',{timeZone:zone}).format(new Date());
function add(host,tag,text){const el=document.createElement(tag);el.textContent=text;host.append(el);return el}
async function get(c,d){
 const r=await fetch('https://vedic-horoscope-api-production.up.railway.app/api/v1/panchanga/daily?'+new URLSearchParams({date:d,city:c}),{signal:AbortSignal.timeout(25000)});
 if(!r.ok)throw Error();
 const a=(await r.json()).data;
 if(a.gregorian_date!==d||!a.location.city.toLowerCase().startsWith(c.toLowerCase())||(c===city&&a.location.timezone!==zone))throw Error();
 const p=a.panchanga,s=a.sun_moon,g=a.auspicious_periods,b=a.inauspicious_periods;
 function time(t){return t?t.slice(11,16)+(t.slice(0,10)>d?' +1':''):'Unavailable'}
 function range(w){return w?.start_time&&w?.end_time?time(w.start_time)+' – '+time(w.end_time):'Unavailable'}
 return [['Sunrise',time(s.sunrise_iso)],['Sunset',time(s.sunset_iso)],['Rahu Kaal',range(b?.rahu_kalam),'Caution','avoid'],
 ...[['Tithi',p.tithi],['Nakshatra',p.nakshatra],['Yoga',p.yoga]].map(([label,item])=>[label,item?.full_name||item?.name||'Unavailable',item?.end_time?'Ends at '+time(item.end_time):'']),
 ['Abhijit Muhurta',range(g?.abhijit_muhurta),g?.abhijit_muhurta?.start_time?'Favourable':'',g?.abhijit_muhurta?.start_time?'good':''],['Brahma Muhurta',range(g?.brahma_muhurta)],['Yamaganda',range(b?.yamagandam),'Caution','avoid']]
}
function clear(){comparison++;table.replaceChildren();box.hidden=true;status.textContent='';return ++run}
async function load(){
 const id=clear(),d=day.value;
 if(!d)return;
 status.textContent='Loading '+city+'…';
 try{
 const v=await get(city,d);if(id!==run)return;values=v;
 const tiles=$('#tiles');tiles.replaceChildren();
 for(const [label,value,info,cls] of v){const card=add(tiles,'div',label);if(cls&&value!=='Unavailable')card.className=cls;add(card,'strong',value);if(info&&value!=='Unavailable')add(card,'span',info)}
 status.textContent=city+' · '+new Date(d+'T12:00Z').toLocaleDateString('en-GB',{dateStyle:'full',timeZone:'UTC'});
 document.querySelectorAll('[data-day]').forEach(a=>a.search=new URLSearchParams({city,date:d}).toString());
 $('#copy').textContent='Copy day link';box.hidden=false;
 }catch{if(id===run)status.textContent='Timings unavailable. Select Show day to retry.'}
}
function select(d){day.value=d;history.replaceState(null,'',location.pathname+(d===iso()?'':'?date='+d));$('h1').textContent=city+' Panchang'+(d===iso()?' today':'');load()}
form.onsubmit=e=>{e.preventDefault();select(day.value)};day.oninput=clear;
$('#today').onclick=()=>select(iso());$('#tomorrow').onclick=()=>select(new Date(Date.parse(iso())+86400000).toISOString().slice(0,10));
$('#copy').onclick=async()=>{const u=location.origin+location.pathname+'?date='+day.value;try{await navigator.clipboard.writeText(u);$('#copy').textContent='Link copied'}catch{prompt('Copy this link',u)}};
$('select').onchange=()=>{comparison++;table.replaceChildren()};
$('#compare').onsubmit=async e=>{
 e.preventDefault();const id=++comparison,c=$('select').value;table.textContent='Comparing…';
 try{const other=await get(c,day.value);if(id!==comparison)return;
 table.replaceChildren();const t=add(table,'table',''),head=add(t,'tr','');
 for(const label of ['Local time',city,c])add(head,'th',label);
 values.forEach(([label,value],i)=>{const tr=add(t,'tr','');add(tr,'th',label);add(tr,'td',value);add(tr,'td',other[i][1])})
 }catch{if(id===comparison)table.textContent='Could not load this city. Try again.'}
};
day.value=new URLSearchParams(location.search).get('date')||iso();select(day.value||iso())
})();
