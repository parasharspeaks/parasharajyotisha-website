(()=>{
'use strict';
const $=id=>document.getElementById(id),q=new URLSearchParams(location.search),hi=q.get('lang')==='hi',L=(en,h)=>hi?h:en,locale=hi?'hi-IN':'en-GB';
const api='https://vedic-horoscope-api-production.up.railway.app/api/v1/';
const types={marriage:L('Marriage','विवाह'),vehicle:L('Vehicle purchase','वाहन खरीद'),property:L('Property purchase','भूमि या मकान खरीद'),graha_pravesh:L('Griha Pravesh','गृह प्रवेश')};
let event=Object.hasOwn(types,q.get('event'))?q.get('event'):(document.body.dataset.category||'marriage'),zone,serial=0,selected,controller,shareUrl;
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
const pages15={marriage:'marriage-muhurta',vehicle:'vehicle-purchase-muhurta',property:'property-purchase-muhurta',graha_pravesh:'griha-pravesh-muhurta'};
if(hi){
 $('tips15').textContent='नीचे समय सहेजें और तीन तक चुनकर तुलना करें। समय इसी ब्राउज़र में सहेजे जाते हैं। बुकिंग से पहले पुनः जाँचें।';
 $('title15').textContent='मुहूर्त साझा करें';
 $('shareHelp15').textContent='चित्र साझा करें या WhatsApp पर संदेश खोलें। जन्म विवरण शामिल नहीं हैं।';
 document.querySelectorAll('#related15 a').forEach((a,i)=>{a.href+='?lang=hi';a.textContent=i?Object.values(types)[i-1]:'सभी मुहूर्त'});
 document.documentElement.lang='hi';document.querySelector('h1').textContent='शुभ मुहूर्त कैलेंडर';
 document.querySelectorAll('label span').forEach((s,i)=>s.textContent=['कार्य का शहर','आरंभ का महीना','वर्ष'][i]);
 for(const [id,v] of Object.entries({eyebrow:'स्थानीय पंचांग',intro:'ये संभावित दिन हैं। अनुष्ठान के सटीक समय की अलग से जाँच करें। किसी भी तारीख को चुनकर उसका विवरण देखें।',language:'English',go:'तारीखें खोजें',prev:'← पिछला महीना',next:'अगला महीना →',now:'इस महीने',legend:'गहरा हरा · पसंदीदा तिथि / रेखांकित · अन्य उपयुक्त दिन / सामान्य अंक · चयनित नहीं',ask:'निःशुल्क परामर्श लें ↗',share:'लिंक कॉपी करें',method:'ये संभावित दिन स्थानीय सूर्योदय के समय तिथि, नक्षत्र, वार, योग और करण पर आधारित हैं। सूर्योदय अनुष्ठान का समय नहीं है। लग्न, व्यक्तिगत कुंडली, ग्रह अस्त और क्षेत्रीय नियमों के लिए अपने पुरोहित से अंतिम समय की पुष्टि करें।'}))$(id).textContent=v;
 $('ask').href='/hi/#contact';
}
for(let i=1;i<=12;i++)$('month').add(new Option(fmt(new Date(Date.UTC(2027,i-1,1)),{month:'long'}),i));
for(const key in types){
 const b=node('button',types[key],$('events'));b.dataset.event=key;
 b.onclick=()=>{
 if(document.body.dataset.category&&key!==document.body.dataset.category){
 const args=new URLSearchParams({lang:hi?'hi':'en',period,month:$('month').value,year:$('year').value});
 if($('city').value.trim())args.set('city',$('city').value.trim());
 location.assign('/'+pages15[key]+'.html?'+args);return
 }
 event=key;$('search').requestSubmit();$('search').scrollIntoView({block:'center'})
};
}
const stars='Ashwini|Bharani|Krittika|Rohini|Mrigashira|Ardra|Punarvasu|Pushya|Ashlesha|Magha|Purva Phalguni|Uttara Phalguni|Hasta|Chitra|Swati|Vishakha|Anuradha|Jyeshtha|Moola|Purva Ashadha|Uttara Ashadha|Shravana|Dhanishtha|Shatabhisha|Purva Bhadrapada|Uttara Bhadrapada|Revati'.split('|');
const signs='Mesha Vrishabha Mithuna Karka Simha Kanya Tula Vrischika Dhanu Makara Kumbha Meena'.split(' ');
let ranked=[],redraw=[];
if(hi){
 const words={pt:'जन्म नक्षत्र के अनुसार चुनें',first:'जन्म नक्षत्र',second:'साथी का नक्षत्र',help:'कुंडली से जन्म नक्षत्र और चरण चुनें। यह जानकारी साझा लिंक में नहीं जाती।',pc:'पंचक का समय हटाएँ',notice:'चातुर्मास, पितृ पक्ष, अधिक मास और खरमास में चारों कार्यों की तिथियाँ हटाई गई हैं। समय स्थानीय और अनुमानित है।',method:'सूर्योदय पर पंचांग की जाँच के बाद दिन में हर पाँच मिनट पर गणना होती है। राहुकाल व भद्रा हटाए जाते हैं। विवाह और गृह प्रवेश में गुरु व शुक्र अस्त की जाँच होती है। विवाह में लग्न से सप्तम राशि में सात मुख्य ग्रहों का अभाव देखा जाता है। यह आंशिक लग्न जाँच है। तारा बल २, ४, ६, ८, ९ और चंद्र बल १, ३, ६, ७, १०, ११ लिया गया है। कुंभ व मीन के चंद्रमा को पंचक माना है। पहले पसंदीदा तिथि, फिर लंबी अवधि को वरीयता है। रात्रि मुहूर्त शामिल नहीं हैं। अंतिम समय पुरोहित से जाँचें।'};
 for(const k in words)$(k).textContent=words[k]
}
for(const i of [1,2]){
 $('star'+i).add(new Option(L('No filter','सभी'),'-1'));
 stars.forEach((name,n)=>$('star'+i).add(new Option(name,n)));
 for(let j=1;j<=4;j++)$('pad'+i).add(new Option(j,j));
}
let period=['day','night'].includes(q.get('period'))?q.get('period'):'all';
const periodNames={day:L('Day','दिन'),night:L('Night','रात'),all:L('Day + night','दिन और रात')};
function showPeriod(){
 for(const b of $('periods').children){
  b.textContent=periodNames[b.dataset.mode];
  b.setAttribute('aria-pressed',String(period===b.dataset.mode))
 }
}
showPeriod();
$('periods').onclick=e=>{
 if(!e.target.dataset.mode)return;
 period=e.target.dataset.mode;showPeriod();draw();
 if(shareUrl){
  const u=new URL(shareUrl);link(u.searchParams.get('city'),u.searchParams.get('year'),u.searchParams.get('month'))
 }
};
for(const i of [1,2]){
 $('asc'+i).add(new Option(L('Not supplied','नहीं दिया'),-1));
 signs.forEach((name,n)=>$('asc'+i).add(new Option(name,n)));
 if(hi)$('birth'+i).firstElementChild.textContent='जन्म लग्न'
}
if(hi){
 $('strictRow').lastElementChild.textContent='अतिरिक्त विवाह जाँच · चंद्रमा ६, ८ या १२ में, शुक्र या लग्नेश ६ में या मंगल ८ में हो तो समय हटाएँ। दोनों के दिए जन्म लग्न या चंद्र राशि से अष्टम लग्न भी हटाएँ।';
 $('method').textContent='सूर्योदय पर पंचांग की जाँच के बाद हर पाँच मिनट पर गणना और सीमाओं की एक मिनट तक जाँच होती है। रात पिछले सूर्योदय के दिन में दिखाई जाती है। आधी रात के बाद वास्तविक तारीख देखें। घड़ी बदलने वाली भोर के समय हटाए जाते हैं। राहुकाल और भद्रा वर्जित हैं। विवाह और गृह प्रवेश में गुरु व शुक्र अस्त की जाँच होती है। विवाह में सप्तम राशि में सात मुख्य ग्रहों का अभाव देखा जाता है। यह आंशिक लग्न जाँच है। अतिरिक्त नियम बिना अपवाद लागू होते हैं। पंचक में कुंभ और मीन के चंद्रमा को लिया है। अंतिम मुहूर्त अपने पुरोहित से जाँचें।';
}
function localDate(w){return fmt(new Date(w.local_date+'T12:00Z'),{day:'numeric',month:'short',year:'numeric'})}
function personal(w){
 if(period!=='all'&&period!==w.period)return false;
 const strict=event==='marriage'&&$('strict').checked;
 if(strict&&w.cautions.length)return false;
 if(w.panchak&&$('panchak').checked)return false;
 for(const i of event==='marriage'?[1,2]:[1]){
  const natal=+$('asc'+i).value;
  if(strict&&natal>=0&&(w.lagna-natal+12)%12===7)return false;
  const n=+$('star'+i).value;
  if(n<0)continue;
  const sign=Math.floor((n*4+Number($('pad'+i).value)-1)/9);
  if(strict&&(w.lagna-sign+12)%12===7)return false;
  if(![2,4,6,8,9].includes((w.star-n+27)%9+1)||![1,3,6,7,10,11].includes((w.moon-sign+12)%12+1))return false;
 }
 return true
}
function minutes(s){return Number(s.slice(0,2))*60+Number(s.slice(3))}
const R=window.ratings17;
R.legend($('legend'));
$('rules17').textContent=L('Green dates have a clear matching window. Yellow means all matches carry cautions. Red dates are excluded for this event. Black marks Chaturmas or Pitru Paksha exclusions. Uncoloured dates are filtered or unavailable.','हरे दिन में बिना चेतावनी का समय है। पीले दिन के सभी समय में सावधानी है। लाल दिन इस कार्य के लिए वर्जित हैं। काला चातुर्मास या पितृ पक्ष के कारण वर्जित दिन है। बिना रंग के दिन फ़िल्टर हुए हैं या जानकारी उपलब्ध नहीं है।');
const slotRate=w=>w.cautions?.length?'yellow':'green';
function dayRate(d){
 if(d.unavailable||d.filtered)return '';
 if(d.is_shubh)return d.windows.some(w=>slotRate(w)==='green')?'green':'yellow';
 return d.exclusions?.some(r=>['Chaturmas','Pitru Paksha / Shraddha'].includes(r))?'black':'red'
}
function score(w){return (w.preferred?2000:0)+minutes(w.end)-minutes(w.start)}
function explanation(s){
 if(!hi)return s;
 return s.replace('Pitru Paksha / Shraddha','पितृ पक्ष / श्राद्ध').replace('Chaturmas','चातुर्मास').replace('Adhik Maas','अधिक मास').replace('Kharmas','खरमास').replace('Guru Asta','गुरु अस्त').replace('Shukra Asta','शुक्र अस्त').replace('No qualifying daylight interval','दिन में उपयुक्त समय उपलब्ध नहीं').replace('Nakshatra not auspicious','अनुपयुक्त नक्षत्र').replace('Vishti (Bhadra) Karana','विष्टि (भद्रा) करण').replace('Inauspicious Yoga','अशुभ योग').replace('Rikta Tithi','रिक्ता तिथि').replace('Shubh Tithi','शुभ तिथि').replace('Shubh Nakshatra','शुभ नक्षत्र').replace('Shubh Yoga','शुभ योग').replace(' avoided',' वर्जित');
}
let chosen='';
function draw(){
 $('filterNote').textContent=periodNames[period]+' · '+L('Night windows are grouped under the preceding sunrise. Check the date on each window.','रात के समय पिछले सूर्योदय के दिन में हैं। हर समय की तारीख देखें।');
 ranked=[];selected=null;$('detail').replaceChildren();$('rank').replaceChildren();
 for(const args of redraw)card(...args);
 ranked.sort((a,b)=>score(b.w)-score(a.w));
 if(ranked.length){
  for(const x of ranked.slice(0,3)){
   const b=node('button',localDate(x.w)+' · '+x.w.start+' – '+x.w.end+' ↘',$('rank'));R.mark(b,slotRate(x.w));
   b.onclick=()=>x.b.click()
  }
  if(!selected){const x=ranked[0];details(x.day,x.b,x.city,false)}
 }
}
$('prefs').onchange=draw;
function paint(){
 for(const id of ['partner','birth1','strictRow'])$(id).hidden=event!=='marriage';
for(const b of $('events').children)b.setAttribute('aria-pressed',String(b.dataset.event===event))}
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
 R.badge(box,dayRate(day));box.append(' ');node('strong',day.is_shubh?(day.quality==='excellent'?L('Preferred Tithi','पसंदीदा तिथि'):L('Candidate date','संभावित दिन')):L('No matching window','समय उपलब्ध नहीं'),box);
 node('p',L('Sunrise ','सूर्योदय ')+day.sunrise+' · '+day.paksha+' '+day.tithi+' · '+L('Nakshatra','नक्षत्र')+' '+day.nakshatra+' · '+L('Yoga','योग')+' '+day.yoga+' · '+L('Karana','करण')+' '+day.karana,box);
 if(day.is_shubh){
  node('h3',L('Local windows · approximate','संभावित स्थानीय समय'),box);
  const slots=node('div','',box);slots.id='slots';
  for(const w of day.windows){
   const line=node('div','',slots,w.period);R.mark(line,slotRate(w));R.badge(line,slotRate(w));
   node('small',periodNames[w.period]+' · '+localDate(w),line);
   node('strong',w.start+' – '+w.end,line);
   node('span',signs[w.lagna]+' Lagna · '+stars[w.star],line);
   node('span',w.paksha+' '+w.tithi,line);
   if(w.cautions.length)node('small',L('House cautions · ','भाव जाँच · ')+w.cautions.join(' · '),line,'warn');
   if(event==='marriage'&&$('strict').checked)node('small',L('✓ Extra checks passed','✓ अतिरिक्त जाँच सफल'),line);
   if(w.local_date!==day.date)node('a',L('Next date Panchang','अगले दिन का पंचांग'),line).href=(hi?'/hi':'')+'/panchang.html?'+new URLSearchParams({city,date:w.local_date});
   if(w.panchak)node('small',L('Panchak','पंचक'),line);
   if(+$('star1').value>=0||event==='marriage'&&+$('star2').value>=0)node('small','✓ Tara Bala · Chandra Bala',line);
   window.pjActions?.(line,{event,title:types[event],city,zone,date:w.local_date,start:w.start,end:w.end,lagna:signs[w.lagna],star:stars[w.star],tithi:w.paksha+' '+w.tithi,warn:[...w.cautions,w.panchak?'Panchak':''].filter(Boolean).join(' · ')})
  }
 }
 const list=node('ul','',box);
 for(const reason of day.is_shubh?day.reasons:day.exclusions)node('li',explanation(reason),list);
 }
 node('a',L('Full Panchang for this date →','इस दिन का पंचांग →'),box).href=(hi?'/hi':'')+'/panchang.html?'+new URLSearchParams({city,date:day.date});
 if(focus)box.focus()
}
function card(host,d,city){
 host.replaceChildren();const start=new Date(Date.UTC(d.year,d.month-1,1));
 node('h2',fmt(start,{month:'long',year:'numeric'}),host);
 const days=d.all_days.map(row=>{
  if(!row.is_shubh&&!row.night_windows?.length)return row;
  const all=[...row.windows.map(w=>({...w,period:'day'})),...row.night_windows.map(w=>({...w,period:'night'}))];
  const windows=all.filter(personal).sort((a,b)=>score(b)-score(a));
  return {...row,filtered:!windows.length,windows,is_shubh:!!windows.length,quality:windows[0]?.preferred?'excellent':'good',exclusions:windows.length?[]:[L('No interval passes the selected time and personal filters','चयनित शर्तों के अनुसार समय उपलब्ध नहीं')]}
 });
 node('strong',days.filter(r=>r.is_shubh).length+L(' matching dates',' संभावित दिन'),host);
 const grid=node('div','',host,'grid');
 for(const w of (hi?'र सोम मं बु गु शु श':'Su Mo Tu We Th Fr Sa').split(' '))node('b',w,grid);
 const list=node('div','',host);
 for(const [i,day] of days.entries()){
  const b=node('button',i+1,grid,day.is_shubh?(day.quality==='excellent'?'best':'yes'):'');
  const rate=dayRate(day);R.mark(b,rate);if(!i)b.style.gridColumnStart=start.getUTCDay()+1;
  b.setAttribute('aria-label',day.date+' · '+(R.names[rate]||(day.filtered?L('Filtered','फ़िल्टर'):L('Unavailable','अनुपलब्ध'))));
  if(day.unavailable)b.textContent+=' ?';
  b.onclick=()=>{chosen=day.date;details(day,b,city,true)};if(day.date===chosen)details(day,b,city,false);
  if(day.is_shubh){
   const a=node('a',(i+1)+' · '+stars[day.windows[0].star],list);a.href='#detail';a.onclick=e=>{e.preventDefault();b.click()};
   ranked.push({day,b,city,w:day.windows[0]})
  }
 }
 for(const r of ['Chaturmas','Pitru Paksha / Shraddha','Adhik Maas','Kharmas','Guru Asta','Shukra Asta']){
  const blocked=days.filter(x=>x.exclusions?.includes(r));
  if(blocked.length)node('p',explanation(r)+' · '+blocked.length+L(' days excluded',' दिन वर्जित'),host)
 }
 if(!days.some(x=>x.is_shubh))node('p',L('Select a date to check its details.','विवरण के लिए तारीख चुनें।'),host)
}
function link(city,y,m){
 const u=new URL(location.href);u.search=new URLSearchParams({city,year:y,month:m,event,period,lang:hi?'hi':'en'});u.hash='';
 history.replaceState(null,'',u);shareUrl=u.href;u.searchParams.set('lang',hi?'en':'hi');$('language').href=u.href
}
async function load(){
 const city=$('city').value.trim(),y=+$('year').value,m=+$('month').value;
 if(!city||!$('search').reportValidity())return;
 const id=++serial;controller?.abort();controller=new AbortController();const {signal}=controller,timer=setTimeout(()=>controller.abort(),60000);
 paint();chosen='';redraw=[];$("rank").replaceChildren();$("share").textContent=L("Copy calendar link","लिंक कॉपी करें");selected=null;$('months').replaceChildren();$('detail').replaceChildren();$('share').disabled=true;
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
    if(d.interval_version!==14||d.screen_version!==13||d.event_type!==event||d.month!==month||d.year!==year||d.all_days?.length!==new Date(Date.UTC(year,month,0)).getUTCDate()||d.all_days.some(r=>!r.unavailable&&(!r.sunrise||!Array.isArray(r.exclusions))))throw Error();
    months.set(key,d);redraw.push([host,d,city]);draw()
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
const incoming=location.hash.match(/^#chart-([a-f0-9-]{36})$/i);
if(incoming&&'BroadcastChannel' in window){
 history.replaceState(null,'',location.pathname+location.search);
 const channel=new BroadcastChannel('pj14-'+incoming[1]);
 const pending=setTimeout(()=>{channel.close();$('help').textContent=L('Chart transfer expired. Select your birth details below.','कुंडली नहीं मिली। नीचे स्वयं चुनें।')},15000);
 $('prefs').open=true;
 channel.onmessage=({data})=>{
  if(!data||![data.asc,data.star,data.pada].every(Number.isInteger)||data.asc<0||data.asc>11||data.star<0||data.star>26||data.pada<1||data.pada>4)return;
  clearTimeout(pending);channel.close();
  $('star1').value=data.star;$('pad1').value=data.pada;$('asc1').value=data.asc;
  $('help').textContent=L('Kundli applied. Check the star and Pada below. Birth Lagna is used when extra marriage checks are on. Shared links omit these choices.','कुंडली मिली। नक्षत्र और चरण जाँचें। जन्म लग्न के लिए अतिरिक्त विवाह जाँच चुनें। साझा लिंक में ये जानकारी नहीं जाती।');
  draw()
 };
 channel.postMessage('ready')
}
initial();let first=true;
function begin(z){
 initial(z);
 if(first&&+q.get('year')>=2000&&+q.get('year')<=2099&&+q.get('month')>=1&&+q.get('month')<=12){$('year').value=q.get('year');$('month').value=+q.get('month')}
 first=false;load()
}
if(window.PJLocal)PJLocal.start($('city'),null,begin);else{$('city').value='Dehradun';begin()}
})();
