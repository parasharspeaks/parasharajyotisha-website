(()=>{
'use strict';
const $=id=>document.getElementById(id),q=new URLSearchParams(location.search),hi=q.get('lang')==='hi',L=(en,h)=>hi?h:en,locale=hi?'hi-IN':'en-GB';
const api='https://vedic-horoscope-api-production.up.railway.app/api/v1/';
const types={marriage:L('Marriage','विवाह'),vehicle:L('Vehicle purchase','वाहन खरीद'),property:L('Property purchase','भूमि या मकान खरीद'),graha_pravesh:L('Griha Pravesh','गृह प्रवेश')};
let event=Object.hasOwn(types,q.get('event'))?q.get('event'):'marriage',zone,serial=0,selected,controller,shareUrl;
const months=new Map(),cities=new Map();
function node(tag,value,parent,cls){
 const el=document.createElement(tag);el.textContent=value;if(cls)el.className=cls;parent.append(el);return el
}
function fmt(d,opts){return new Intl.DateTimeFormat(locale,{...opts,timeZone:'UTC'}).format(d)}
function initial(z){
 zone=z;
 const [y,m]=new Intl.DateTimeFormat('sv-SE',{timeZone:z}).format(new Date()).split('-');
 $('year').value=y;$('month').value=Number(m);
}
if(hi){
 document.documentElement.lang='hi';document.querySelector('h1').textContent='शुभ मुहूर्त कैलेंडर';
 document.querySelectorAll('label span').forEach((s,i)=>s.textContent=['कार्य का शहर','आरंभ का महीना','वर्ष'][i]);
 for(const [id,v] of Object.entries({eyebrow:'स्थानीय पंचांग',intro:'ये संभावित दिन हैं। अनुष्ठान के सटीक समय की अलग से जाँच करें। किसी भी तारीख को चुनकर उसका विवरण देखें।',language:'English',go:'तारीखें खोजें',prev:'← पिछला महीना',next:'अगला महीना →',now:'इस महीने',legend:'गहरा हरा · पसंदीदा तिथि / रेखांकित · अन्य उपयुक्त दिन / सामान्य अंक · चयनित नहीं',ask:'निःशुल्क परामर्श लें ↗',share:'लिंक कॉपी करें',method:'ये संभावित दिन स्थानीय सूर्योदय के समय तिथि, नक्षत्र, वार, योग और करण पर आधारित हैं। सूर्योदय अनुष्ठान का समय नहीं है। लग्न, व्यक्तिगत कुंडली, ग्रह अस्त और क्षेत्रीय नियमों के लिए अपने पुरोहित से अंतिम समय की पुष्टि करें।'}))$(id).textContent=v;
 $('ask').href='/hi/#contact';
}
for(let i=1;i<=12;i++)$('month').add(new Option(fmt(new Date(Date.UTC(2027,i-1,1)),{month:'long'}),i));
for(const key in types){
 const b=node('button',types[key],$('events'));b.dataset.event=key;
 b.onclick=()=>{event=key;$('search').requestSubmit()};
}
function paint(){for(const b of $('events').children)b.setAttribute('aria-pressed',String(b.dataset.event===event))}
paint();
async function get(path,params,signal){
 const r=await fetch(api+path+'?'+new URLSearchParams(params),{signal});
 if(!r.ok)throw Error();
 const j=await r.json();if(!j.data||j.status!=='success')throw Error();return j.data
}
function details(day,btn,city,focus){
 const box=$('detail');box.replaceChildren();selected?.removeAttribute('aria-current');selected=btn;btn.setAttribute('aria-current','date');
 const d=new Date(day.date+'T12:00Z');
 node('h2',fmt(d,{dateStyle:'full'})+' · '+types[event],box);
 if(day.unavailable)node('p',L('Sunrise unavailable','सूर्योदय उपलब्ध नहीं'),box);
 else{
 node('strong',day.is_shubh?(day.quality==='excellent'?L('Preferred Tithi','पसंदीदा तिथि'):L('Candidate date','संभावित दिन')):L('Excluded at sunrise','सूर्योदय पर चयनित नहीं'),box);
 node('p',L('Sunrise ','सूर्योदय ')+day.sunrise+' · '+day.paksha+' '+day.tithi+' · '+L('Nakshatra','नक्षत्र')+' '+day.nakshatra+' · '+L('Yoga','योग')+' '+day.yoga+' · '+L('Karana','करण')+' '+day.karana,box);
 const list=node('ul','',box);
 for(const reason of day.is_shubh?day.reasons:day.exclusions)node('li',reason,list);
 }
 node('a',L('Full Panchang for this date →','इस दिन का पंचांग →'),box).href=(hi?'/hi':'')+'/panchang.html?'+new URLSearchParams({city,date:day.date});
 if(focus)box.focus()
}
function card(host,d,city){
 host.replaceChildren();const start=new Date(Date.UTC(d.year,d.month-1,1));
 node('h2',fmt(start,{month:'long',year:'numeric'}),host);
 node('strong',d.total_shubh_days+L(' matching dates',' संभावित दिन'),host);
 const grid=node('div','',host,'grid');
 for(const w of (hi?'र सोम मं बु गु शु श':'Su Mo Tu We Th Fr Sa').split(' '))node('b',w,grid);
 const list=node('div','',host);
 for(const [i,day] of d.all_days.entries()){
  const b=node('button',i+1,grid,day.is_shubh?(day.quality==='excellent'?'best':'yes'):'');
  if(!i)b.style.gridColumnStart=start.getUTCDay()+1;
  b.setAttribute('aria-label',day.date+' · '+(day.unavailable?'Unavailable':day.is_shubh?day.quality:'Excluded'));
  if(day.unavailable)b.textContent+=' ?';
  b.onclick=()=>details(day,b,city,true);
  if(day.is_shubh){
   const a=node('a',(i+1)+' · '+day.nakshatra,list);a.href='#detail';a.onclick=e=>{e.preventDefault();b.click()};
   if(!selected)details(day,b,city,false)
  }
 }
 if(!d.total_shubh_days)node('p',L('Select a date to check its details.','विवरण के लिए तारीख चुनें।'),host)
}
function link(city,y,m){
 const u=new URL(location.href);u.search=new URLSearchParams({city,year:y,month:m,event,lang:hi?'hi':'en'});u.hash='';
 history.replaceState(null,'',u);shareUrl=u.href;u.searchParams.set('lang',hi?'en':'hi');$('language').href=u.href
}
async function load(){
 const city=$('city').value.trim(),y=+$('year').value,m=+$('month').value;
 if(!city||!$('search').reportValidity())return;
 const id=++serial;controller?.abort();controller=new AbortController();const {signal}=controller,timer=setTimeout(()=>controller.abort(),35000);
 paint();$("share").textContent=L("Copy calendar link","लिंक कॉपी करें");selected=null;$('months').replaceChildren();$('detail').replaceChildren();$('share').disabled=true;
 $('status').textContent=L('Checking city and dates…','शहर और तिथियाँ जाँच रहे हैं…');
 try{
  const loc=cities.get(city)||(await get('panchanga/daily',{city,date:y+'-'+String(m).padStart(2,'0')+'-01'},signal)).location;
  if(id!==serial)return;
  if(!Number.isFinite(loc?.latitude)||!Number.isFinite(loc.longitude)||!loc.timezone)throw Error();
  cities.set(city,loc);zone=loc.timezone;window.PJLocal?.success(city,zone);
  link(city,y,m);$('share').disabled=false;
  $('status').textContent=types[event]+' · '+(loc.city||city)+' · '+zone;
  const cards=Array.from({length:3},()=>node('article',L('Loading…','गणना जारी…'),$('months')));
  for(const [i,host] of cards.entries()){
   const start=new Date(Date.UTC(y,m-1+i,1)),year=start.getUTCFullYear(),month=start.getUTCMonth()+1;
   const params={year,month,lat:loc.latitude,lon:loc.longitude,tz:zone,event},key=JSON.stringify(params);
   try{
    const d=months.get(key)||await get('muhurat/shubh-dates',params,signal);
    if(id!==serial)return;
    if(d.event_type!==event||d.month!==month||d.year!==year||d.all_days?.length!==new Date(Date.UTC(year,month,0)).getUTCDate()||d.all_days.some(r=>!r.unavailable&&(!r.sunrise||!Array.isArray(r.exclusions))))throw Error();
    months.set(key,d);card(host,d,city)
   }catch{
    if(id!==serial)return;
    host.textContent=fmt(start,{month:'long',year:'numeric'})+L(' · Data unavailable. Try again.',' · डेटा उपलब्ध नहीं है। पुनः प्रयास करें।')
   }
  }
 }catch{if(id===serial)$('status').textContent=L('Unable to resolve the city. Check the spelling or retry.','शहर की वर्तनी जाँचें या पुनः प्रयास करें।')}
 finally{clearTimeout(timer)}
}
$('search').onsubmit=e=>{e.preventDefault();load()};
function step(n){
 const d=new Date(Date.UTC(+$('year').value,+$('month').value-1+n,1));
 if(d.getUTCFullYear()<2000||d.getUTCFullYear()>2099)return;
 $('month').value=d.getUTCMonth()+1;$('year').value=d.getUTCFullYear();$('search').requestSubmit()
}
$('prev').onclick=()=>step(-1);$('next').onclick=()=>step(1);$('now').onclick=()=>{initial(zone);$('search').requestSubmit()};
$('share').onclick=async()=>{try{await navigator.clipboard.writeText(shareUrl);$('share').textContent=L('Link copied','लिंक कॉपी हुआ')}catch{prompt(L('Copy link','लिंक कॉपी करें'),shareUrl)}};
initial();let first=true;
function begin(z){
 initial(z);
 if(first&&+q.get('year')>=2000&&+q.get('year')<=2099&&+q.get('month')>=1&&+q.get('month')<=12){$('year').value=q.get('year');$('month').value=+q.get('month')}
 first=false;load()
}
if(window.PJLocal)PJLocal.start($('city'),null,begin);else{$('city').value='Dehradun';begin()}
})();
