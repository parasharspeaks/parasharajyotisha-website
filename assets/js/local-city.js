(()=>{
'use strict';
const hi=document.documentElement.lang.startsWith('hi'),t=(a,b)=>hi?b:a;
const key='pj-panchang-city',meta='pj-city-v11',cached='pj-auto-v11';
const read=k=>{try{return localStorage.getItem(k)}catch{return null}};
const save=(k,x)=>{try{x?localStorage.setItem(k,x):localStorage.removeItem(k)}catch{}};
const parse=k=>{try{return JSON.parse(read(k))}catch{return null}};
const valid=c=>typeof c==='string'&&c.length<=120&&/^[\p{L}\p{M}0-9 .,’'()-]+$/u.test(c)&&!!c.trim();
const zone=z=>{try{if(z&&typeof z==='string'){new Intl.DateTimeFormat('en',{timeZone:z});return z}}catch{}return ''};
const known={Delhi:'Asia/Kolkata',Haridwar:'Asia/Kolkata',Dehradun:'Asia/Kolkata',Mumbai:'Asia/Kolkata',Bengaluru:'Asia/Kolkata',Varanasi:'Asia/Kolkata',Toronto:'America/Toronto',London:'Europe/London','New York':'America/New_York',Dubai:'Asia/Dubai',Sydney:'Australia/Sydney'};
function calendarCity(city){
 const [first,cc]=city.split(',').map(s=>s.trim());
 const name=Object.keys(known).find(n=>n.toLowerCase()===first.toLowerCase());
 if(!name)return '';
 if(cc&&/^[A-Z]{2}$/.test(cc)&&cc!==({London:'GB',Toronto:'CA',Dubai:'AE',Sydney:'AU','New York':'US'}[name]||'IN'))return '';
 return name;
}
const today=z=>new Intl.DateTimeFormat('sv-SE',{timeZone:z||undefined}).format(new Date());
const device=Intl.DateTimeFormat().resolvedOptions().timeZone;
async function estimate(){
 const old=parse(cached);
 if(valid(old?.city)&&old.expires>Date.now()&&old.device===device)return old;
 const controller=new AbortController(),timer=setTimeout(()=>controller.abort(),2400);
 try{
  const r=await fetch('https://get.geojs.io/v1/ip/geo.json',{signal:controller.signal,credentials:'omit',referrerPolicy:'no-referrer',cache:'no-store'});
  if(!r.ok)throw Error();
  const j=await r.json();
  if(!valid(j.city)||!/^([A-Z]{2})$/.test(j.country_code))throw Error();
  const city=j.city+', '+j.country_code;
  if(!valid(city))throw Error();
  const data={city,z:zone(j.timezone),device,expires:Date.now()+3600000};
  save(cached,JSON.stringify(data));return data;
 }finally{clearTimeout(timer)}
}
async function nearby(){
 const pos=await new Promise((ok,no)=>navigator.geolocation.getCurrentPosition(ok,no,{timeout:10000,maximumAge:300000,enableHighAccuracy:true}));
 const {latitude:lat,longitude:lon}=pos.coords;
 const sets=await Promise.all([0,1,2].map(i=>fetch('/assets/cities11-'+i+'.json').then(r=>r.json())));
 let best=35,result;
 for(const [name,cc,y,x,z] of sets.flat()){
  const d=111.2*Math.hypot(y-lat,(x-lon)*Math.cos(lat*Math.PI/180));
  if(d<best){best=d;result={city:name+', '+cc,z,d:Math.round(d)}}
 }
 if(!result)throw Error();
 return result;
}
let success=()=>{},failure=()=>false;
function start(input,date,run,anchor,options={}){
 const form=input.form,params=new URLSearchParams(location.search);
 const box=document.createElement('div'),note=document.createElement('span');
 box.className='pj-local';
 box.style.cssText='display:flex;align-items:center;gap:6px 12px;flex-wrap:wrap;margin:10px 0;font:500 14px/1.45 system-ui;overflow-wrap:anywhere';
 note.setAttribute('role','status');box.append(note);
 function button(title,fn){
  const b=document.createElement('button');b.type='button';b.textContent=title;
  b.style.cssText='background:#fff5e3;color:#79231c;border:1px solid #c79465;border-radius:24px;padding:9px 14px;font:600 14px/1.4 system-ui;cursor:pointer;width:auto;min-height:40px';
  b.onclick=fn;box.append(b);return b;
 }
 if(anchor)anchor.after(box);else form.before(box);
 let serial=0,current='',mode='',tz='',pending=false;
 const gps=button(t('◎ Use my location','◎ मेरी लोकेशन लें'),()=>locate(true));
 const reset=button(t('Auto city','शहर स्वतः चुनें'),()=>locate(false));
 const info=document.createElement('a');info.href='/privacy-policy.html#location';info.textContent=t('Privacy','गोपनीयता');info.style.cssText='color:inherit;text-decoration:underline';box.append(info);
 function show(data,source,initial=false){
  mode=source;current=data.city;tz=zone(data.z)||zone(known[current])||device;
  const label={auto:t('Approximate','अनुमानित'),gps:t('Nearby city','निकटतम शहर'),manual:t('Saved city','सहेजा शहर'),link:t('Selected','चयनित'),fallback:t('Default city','डिफ़ॉल्ट शहर')}[mode];
  note.textContent=label+' · '+current+(source==='gps'?' (~'+data.d+' km)':'');
  if(options.select){
   const name=calendarCity(current);
   if(![...input.options].some(o=>o.value===name)){
    input.value='';note.textContent+=t(' · Select a supported city below',' · नीचे सूची से शहर चुनें');return;
   }
   current=name;
  }
  input.value=current;
  if(date)date.value=(initial&&params.get('date'))||today(tz);
  pending=true;run(tz);
 }
 function cancel(){serial++;gps.disabled=reset.disabled=false;pending=false}
 input.addEventListener('input',()=>{cancel();mode='edit';note.textContent=t('Submit to save this city','शहर सहेजने के लिए फ़ॉर्म भेजें')});
 date?.addEventListener('input',cancel);
 form.addEventListener('submit',()=>{cancel();pending=true},true);
 document.getElementById('quick-city')?.addEventListener('change',()=>{cancel();mode='edit';pending=true},true);
 success=(city,z)=>{
  if(city!==input.value.trim())return;
  if(mode==='edit'||city!==current||mode==='gps'||(mode==='manual'&&zone(z)&&tz!==z)){
   if(!valid(city))return;
   current=city;mode='manual';tz=zone(z)||zone(known[city])||device;
   save(key,city);save(meta,JSON.stringify({city,z:tz}));
   note.textContent=(read(key)===city?t('Saved city','सहेजा शहर'):t('Selected','चयनित'))+' · '+city;
  }
  pending=false;
 };
 failure=()=>{
  if(!pending||!['auto','gps'].includes(mode))return false;
  save(cached,null);show({city:'Dehradun'},'fallback');return true;
 };
 async function locate(precise,initial=false){
  const id=++serial;
  gps.disabled=reset.disabled=true;
  note.textContent=t('Finding your city…','शहर खोज रहे हैं…');
  if(!precise&&!initial){[key,meta,cached].forEach(k=>save(k,null))}
  try{
   const data=await (precise?nearby():estimate());
   if(id===serial)show(data,precise?'gps':'auto',initial);
  }catch{
   if(id!==serial)return;
   if(precise)note.textContent=t('Location unavailable. Enter a city manually.','लोकेशन उपलब्ध नहीं। शहर स्वयं चुनें।');
   else show({city:'Dehradun'},'fallback',initial);
  }finally{if(id===serial)gps.disabled=reset.disabled=false}
 }
 const link=params.get('city'),saved=read(key),pref=parse(meta);
 if(valid(link)&&link!=='other')show({city:link,z:link===pref?.city?pref.z:''},'link',true);
 else if(valid(saved))show({city:saved,z:pref?.city===saved?pref.z:''},'manual',true);
 else locate(false,true);
}
async function suggest(){
 const params=new URLSearchParams(location.search);
 const saved=read(key),pref=parse(meta);
 let info;
 try{
  info=valid(params.get('city'))?{city:params.get('city')}:valid(saved)?{city:saved,z:pref?.city===saved?pref.z:''}:await estimate();
 }catch{return}
 const city=info.city,name=calendarCity(city);
 const link=document.getElementById('pj-local-calendar');
 if(link&&name){
  link.href='/calendar-2027/'+name.toLowerCase().replaceAll(' ','-')+'.html';
  link.textContent='Open '+name+' Panchang 2027 →';link.hidden=false;
 }
 for(const id of ['p-city','t-city']){
  const field=document.getElementById(id);
  if(field&&field.value==='Delhi'&&document.activeElement!==field&&!field.dataset.edited){
   field.value=city;
   const day=document.getElementById('p-date');
   if(id==='p-city'&&day&&!day.dataset.edited)day.value=today(zone(info.z)||known[name]||device);
  }
 }
}
if(document.getElementById('pj-local-calendar'))suggest();
if(document.getElementById('p-city')){
 for(const id of ['p-city','t-city','p-date']){
  const el=document.getElementById(id);
  el?.addEventListener('input',()=>el.dataset.edited='1');
 }
 const panels=document.querySelectorAll('#panel-transits,#panel-panchang');
 const check=()=>{if([...panels].some(p=>p.classList.contains('active'))){observer.disconnect();suggest()}};
 const observer=new MutationObserver(check);
 panels.forEach(p=>observer.observe(p,{attributes:true,attributeFilter:['class']}));
 check();
}
window.PJLocal={calendarCity,start,success:(...a)=>success(...a),failure:()=>failure()};
})();
