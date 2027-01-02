(()=>{
 const $=id=>document.getElementById(id),hi=document.documentElement.lang==='hi',L=(a,b)=>hi?b:a;
 const city=$('city'),date=$('date'),box=$('results'),status=$('status'),now=$('now'),copy=$('copy'),kind=document.body.dataset.kind;
 const words={Sun:'सूर्य',Moon:'चन्द्र',Mars:'मंगल',Mercury:'बुध',Jupiter:'गुरु',Venus:'शुक्र',Saturn:'शनि',Char:'चर',Shubh:'शुभ',Labh:'लाभ',Rog:'रोग',Udveg:'उद्वेग',Kaal:'काल',Amrit:'अमृत'};
 const name=s=>hi?words[s]||s:s;
 let serial=0,timer;
 function reset(){clearInterval(timer);box.replaceChildren();now.hidden=true;copy.disabled=true;status.textContent='';return ++serial}
 function add(el,tag,t){const x=document.createElement(tag);x.textContent=t;el.append(x);return x}
 async function load(){
  const id=reset(),c=city.value.trim(),d=date.value;
  status.textContent=L('Checking local timings…','स्थानीय समय की गणना हो रही है…');
  try{
   if(!c||!d)throw Error();
   const params=new URLSearchParams({city:c,date:d});
   async function get(path){
    const r=await fetch('https://vedic-horoscope-api-production.up.railway.app/api/v1/'+path+'?'+params,{signal:AbortSignal.timeout(22000)});
    if(!r.ok)throw Error();return (await r.json()).data
   }
   const [daily,data]=await Promise.all([get('panchanga/daily'),get('muhurat/'+kind)]);
   if(id!==serial)return;
   if(data.date!==d||daily.gregorian_date!==d)throw Error();
   const z=daily.location.timezone,clock=new Intl.DateTimeFormat('en-GB',{timeZone:z,hour:'2-digit',minute:'2-digit'}),cal=new Intl.DateTimeFormat('sv-SE',{timeZone:z});
   const fmt=t=>clock.format(t)+(cal.format(t)>d?' (+1)':'');
   const rows=[];
   for(const part of ['day','night']){
    const periods=data[part+'_'+(kind==='hora'?'horas':kind)];
    if(!periods?.length)throw Error();
    add(box,'h2',part==='day'?L('Day','दिन'):L('Night','रात्रि'));
    for(const p of periods){
     const a=Date.parse(p.start_time),b=Date.parse(p.end_time);
     if(!(a<b))throw Error();
     const label=name(p.name||p.planet),span=fmt(a)+' – '+fmt(b),el=add(box,'div','');
     const rate=({Good:'green',Best:'green',Moderate:'yellow',Inauspicious:'red'})[p.nature];
     el.className='slot '+(rate||'');add(el,'strong',label);
     if(rate)add(el,'em',({green:L('Favourable','अनुकूल'),yellow:L('Neutral','सामान्य'),red:L('Caution','सावधानी')})[rate]);
     add(el,'span',span);rows.push({a,b,label,span,el})
    }
   }
   function tick(){
    const t=Date.now(),current=rows.find(x=>x.a<=t&&t<x.b);
    rows.forEach(x=>x.el.classList.toggle('active',x===current));now.hidden=!current;
    if(current)now.textContent=L('Now','अभी')+' · '+current.label+' · '+current.span
   }
   tick();timer=setInterval(tick,15000);PJLocal.success(c,z);
   status.textContent=[daily.location.city,d,z].join(' · ');
   for(const link of document.querySelectorAll('[data-keep]'))link.search=params.toString();
   copy.disabled=false;copy.onclick=async()=>{const link=location.origin+location.pathname+'?'+params;try{await navigator.clipboard.writeText(link);status.textContent=L('Link copied','लिंक कॉपी हुआ')+' · '+c+' · '+d}catch{prompt(L('Copy this link','यह लिंक कॉपी करें'),link)}}
  }catch{if(id===serial){reset();status.textContent=L('Check the city and date and try again.','शहर और तिथि जाँचकर फिर प्रयास करें।')}}
 }
 city.form.oninput=reset;city.form.onsubmit=e=>{e.preventDefault();load()};
 for(const step of [-1,1])$(step===1?'next':'prev').onclick=()=>{if(!city.form.reportValidity())return;date.valueAsNumber+=step*86400000;load()};
 PJLocal.start(city,date,load)
})();
