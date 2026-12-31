'use strict';
const el=id=>document.getElementById(id);
const put=(id,value)=>{el(id).textContent=value};
const form=document.querySelector('form');
const api='https://vedic-horoscope-api-production.up.railway.app/api/v1';
const weather='https://vedic-panchanga-api.onrender.com/v1/astro-weather';
const zones={Dehradun:'Asia/Kolkata',Delhi:'Asia/Kolkata',Mumbai:'Asia/Kolkata',Bengaluru:'Asia/Kolkata',Varanasi:'Asia/Kolkata',London:'Europe/London',Toronto:'America/Toronto','New York':'America/New_York',Sydney:'Australia/Sydney',Dubai:'Asia/Dubai'};
Object.keys(zones).forEach(city=>el('city').add(new Option(city,city)));
const localDay=city=>new Intl.DateTimeFormat('sv-SE',{timeZone:zones[city]}).format(new Date());
function sync(){document.querySelector('fieldset').disabled=!el('birth').open;el('dob').max=localDay(el('city').value)}
el('birth').ontoggle=sync;
sync();
let run=0,card='';
function clearResult(){
  run++;card='';
  el('outlook').hidden=el('personal').hidden=true;
  for(const id of ['natal','bala','reading','transits','dasha','status','problem','notice'])put(id,'');
  el('submit').disabled=false;
}
form.oninput=()=>{clearResult();sync()};
form.onreset=()=>{clearResult();el('birth').open=false;setTimeout(sync)};
async function get(path,params){
  const r=await fetch(path+'?'+new URLSearchParams(params),{signal:AbortSignal.timeout(18000),cache:'no-store',credentials:'omit',referrerPolicy:'no-referrer'});
  if(!r.ok)throw Error('Unavailable');
  const json=await r.json();
  return json.data||json;
}
function field(id,key,value){
  const group=document.createElement('div');
  for(const [tag,text] of [['dt',key],['dd',value]]){
    const node=document.createElement(tag);node.textContent=text;group.append(node);
  }
  el(id).append(group);
}
const valid=(n,max)=>Number.isInteger(n)&&n>=0&&n<max;
const house=(birth,current)=>(current-birth+12)%12+1;
function personal(chart,period,day,date){
  el('personal').hidden=false;
  const cur=period?.current_dasha;
  put('dasha',cur?.target_date===date&&cur.mahadasha?.planet?
    'Mahadasha · '+cur.mahadasha.planet+'  /  Antardasha · '+(cur.antardasha?.planet||'unavailable'):
    'No verified Dasha for this date. Check the Dasha guide below.');
  const m=chart?.moon_sign;
  if(!valid(m?.rashi_number,12)||!valid(m?.nakshatra_number,27)){
    put('problem','Birth Moon unavailable. Verify your birth city and time, then try again.');return;
  }
  put('natal','Birth Moon · '+m.rashi+' · '+m.nakshatra);
  const planets=day?.planet_positions||[];
  const moon=planets.find(p=>p.planet==='Moon');
  for(const p of planets){
    if(valid(p.rashi_number,12))field('transits',p.planet,p.rashi+' · House '+house(m.rashi_number,p.rashi_number));
  }
  if(!valid(moon?.rashi_number,12)||!valid(moon?.nakshatra_number,27)){
    put('problem','Sunrise Moon unavailable. Personal Bala cannot be calculated.');return;
  }
  const h=house(m.rashi_number,moon.rashi_number);
  const t=(moon.nakshatra_number-m.nakshatra_number+27)%9;
  const tara=['Janma','Sampat','Vipat','Kshema','Pratyak','Sadhana','Naidhana','Mitra','Parama Mitra'][t];
  const c=[1,3,6,7,10,11].includes(h),b=[1,3,5,7,8].includes(t);
  field('bala','Chandra Bala','House '+h+' · '+(c?'Supportive':'Review timing'));
  field('bala','Tara Bala',tara+' · '+(b?'Supportive':'Reflective'));
  put('reading',c&&b?'Both counts are traditionally supportive. Choose one task to move forward.':c||b?'The two indicators differ. Allow time to review plans and listen to others.':'A day for reflection in this simplified reading. Take one small step at a time.');
}
function cityView(city,date,w,day,lang){
  const ok=Number.isFinite(w?.overall_score)&&w.overall_score>=0&&w.overall_score<=100;
  const star=day?.panchanga?.nakshatra?.name||w?.nakshatra||'';
  const tithi=day?.panchanga?.tithi?.name||w?.tithi||'';
  if(!ok&&!star&&!tithi)return;
  el('outlook').hidden=false;
  put('location',city+' · '+date);
  put('score',ok?Math.round(w.overall_score)+' / 100':'');
  put('summary',ok?w.overall_summary_localized||w.overall_summary||'':'City scores unavailable. Showing sunrise Panchang only.');
  put('metrics','');
  if(star)field('metrics','Nakshatra',star);
  if(tithi)field('metrics','Tithi',tithi);
  for(const label of ['Mind','Mood','Energy','Relationship']){
    const n=w?.[label.toLowerCase()+'_score'];
    if(ok&&Number.isFinite(n))field('metrics',label,Math.round(n)+' / 100');
  }
  const practice=w?.daily_remedy_localized||w?.daily_remedy||(lang==='hi'?'सामान्य अभ्यास · पाँच मिनट मौन बैठें और श्वास पर ध्यान दें।':'General practice · Sit quietly for five minutes and observe your breathing.');
  put('practice',practice);
  card=['☀ Parashar Jyotisha',city+' · '+date,ok?'City outlook · '+el('score').textContent:'Sunrise Panchang',[tithi,star].filter(Boolean).join(' · '),practice,'https://parasharajyotisha.com/astro-weather.html'].join('\n');
}
form.onsubmit=async e=>{
  e.preventDefault();clearResult();
  const id=run,city=el('city').value,date=localDay(city),lang=el('language').value;
  const birth=el('birth').open;
  const params={dob:el('dob').value,tob:el('tob').value,city:el('place').value.trim()};
  el('submit').disabled=true;put('status','Calculating for '+city+'…');
  const safe=p=>p.catch(()=>null);
  const daily=safe(get(api+'/panchanga/daily',{date,city})).then(d=>d?.gregorian_date===date&&Array.isArray(d.planet_positions)?d:null);
  const forecast=safe(get(weather,{date:date.split('-').reverse().join('-'),city,lang})).then(w=>w?.date?.slice(0,10)===date?w:null);
  const charts=birth?Promise.all([safe(get(api+'/kundli/birth-chart',params)),safe(get(api+'/kundli/dasha',{...params,target_date:date}))]):Promise.resolve([]);
  try{
    const day=await daily;
    if(id!==run)return;
    if(day){cityView(city,date,null,day,lang);put('summary','Loading the city outlook…')}
    const [chart,period]=await charts;
    if(id!==run)return;
    if(birth)personal(chart,period,day,date);
    const w=await forecast;
    if(id!==run)return;
    cityView(city,date,w,day,lang);
    put('status',el('outlook').hidden?'City outlook unavailable. Please try again.':'');
  }catch{if(id===run)put('status','Could not complete this reading. Please try again.')}
  finally{if(id===run)el('submit').disabled=false}
};
el('share').onclick=async()=>{
  if(!card)return;
  try{
    if(navigator.share){await navigator.share({text:card});return}
    await navigator.clipboard.writeText(card);put('notice','City card copied. No birth details included.');
  }catch(err){if(err.name!=='AbortError')put('notice',card)}
};
el('download').onclick=()=>{
  if(!card)return;
  const canvas=document.createElement('canvas');
  canvas.width=1080;canvas.height=1350;
  const ctx=canvas.getContext('2d');
  const bg=ctx.createLinearGradient(0,0,1080,1350);
  bg.addColorStop(0,'#241a34');bg.addColorStop(1,'#743226');
  ctx.fillStyle=bg;ctx.fillRect(0,0,1080,1350);
  ctx.strokeStyle='#e9bb80';ctx.lineWidth=2;ctx.strokeRect(42,42,996,1266);
  ctx.textAlign='center';
  const line=(text,y,size,color='#fff7ea')=>{
    ctx.fillStyle=color;ctx.font=size+'px Georgia, serif';ctx.fillText(text,540,y,880);
  };
  const [brand,place,score,moon]=card.split('\n');
  line(brand,170,55,'#ffcf92');line(place,300,50);
  line(score,480,78,'#ffdf9e');line(moon,590,48);
  line('DAILY PRACTICE',760,32,'#ffcf92');
  let words='',y=840;
  ctx.font='42px Georgia, serif';
  for(const word of el('practice').textContent.split(/\s+/)){
    if(ctx.measureText(words+' '+word).width>850){line(words,y,42);y+=62;words=''}
    words+=(words?' ':'')+word;
  }
  line(words,y,42);line('parasharajyotisha.com',1220,40,'#ffcf92');
  const link=document.createElement('a');
  link.download='Parashar-Astro-Weather.png';link.href=canvas.toDataURL();link.click();
};
