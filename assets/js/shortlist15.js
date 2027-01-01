(()=>{
'use strict';
const hi=new URLSearchParams(location.search).get('lang')==='hi',L=(a,b)=>hi?b:a;
const $=id=>document.getElementById(id),key='pj-windows-v1';
function el(parent,tag,label,cls){
 const n=document.createElement(tag);if(label)n.textContent=label;if(cls)n.className=cls;parent.append(n);return n
}
function button(parent,label,action){
 const b=el(parent,'button',label);b.type='button';b.onclick=action;return b
}
const name=r=>[r.event,r.city,r.date,r.start,r.end].join('|');
const date=r=>new Date(r.date+'T12:00Z').toLocaleDateString(hi?'hi-IN':'en-GB',{dateStyle:'full',timeZone:'UTC'});
const timing=r=>r.start+' – '+r.end;
const msg=t=>{$('msg15').textContent=t};
let saved=[],compare=[];
try{
 const list=JSON.parse(localStorage.getItem(key)||'[]');
 saved=list.filter(x=>x&&['event','title','city','zone','date','start','end','lagna','star','tithi','warn'].every(k=>typeof x[k]==='string'&&x[k].length<300)).slice(0,30);
 compare=saved.slice(0,3).map(name)
}catch{}
function save(){
 try{localStorage.setItem(key,JSON.stringify(saved));return true}catch{return false}
}
function calendar(r){
 const stamp=t=>r.date.replaceAll('-','')+'T'+t.replace(':','')+'00';
 return 'https://calendar.google.com/calendar/render?'+new URLSearchParams({action:'TEMPLATE',text:r.title+' · Muhurta',location:r.city,ctz:r.zone,dates:stamp(r.start)+'/'+stamp(r.end),details:[r.tithi,r.star,r.lagna+' Lagna',r.warn,'Approximate local time · Parashar Jyotisha'].filter(Boolean).join(' · ')})
}
function poster(r){
 const c=document.createElement('canvas');c.width=1200;c.height=1420;
 const ctx=c.getContext('2d');
 ctx.fillStyle='#fffaef';ctx.fillRect(0,0,1200,1420);
 ctx.fillStyle='#651d2a';ctx.fillRect(0,0,1200,335);
 ctx.strokeStyle='#c99249';ctx.lineWidth=3;ctx.strokeRect(27,27,1146,1366);
 ctx.textAlign='center';
 function line(text,y,size,color,bold=false){
  ctx.font=(bold?'bold ':'')+size+'px system-ui,sans-serif';ctx.fillStyle=color;ctx.fillText(text,600,y,1050)
 }
 line('✦   PARASHAR JYOTISHA   ✦',117,37,'#ffdb92',true);
 line(r.title,237,72,'#fff8e6',true);
 line(date(r),460,52,'#532524',true);
 line(timing(r),606,104,'#85212c',true);
 line(r.city,706,46,'#532524',true);
 line(r.zone+'  ·  '+L('Local time','स्थानीय समय'),770,35,'#6c503a');
 ctx.fillStyle='#f4e8d0';ctx.fillRect(80,838,1040,222);
 line(r.tithi,922,47,'#652633',true);
 line(r.star+'  ·  '+r.lagna+' Lagna',1000,42,'#532524');
 line(r.warn||L('Selected Muhurta','चयनित मुहूर्त'),1143,35,'#85212c',true);
 line(L('Approximate window · Confirm locally before finalising','अनुमानित समय · अंतिम निर्णय से पहले पुष्टि करें'),1230,32,'#5c4737');
 line('parasharajyotisha.com',1340,38,'#85212c',true);return c
}
// Single-page PDF embeds the rendered card, preserving Hindi glyphs offline.
function pdf(c){
 const jpg=Uint8Array.from(atob(c.toDataURL('image/jpeg',.94).split(',')[1]),s=>s.charCodeAt(0));
 const chunks=[],offsets=[0];let length=0;
 function add(s){const bytes=typeof s==='string'?new TextEncoder().encode(s):s;chunks.push(bytes);length+=bytes.length}
 function object(i,body){offsets.push(length);add(i+' 0 obj\n'+body+'\nendobj\n')}
 add('%PDF-1.4\n');
 object(1,'<< /Type /Catalog /Pages 2 0 R >>');
 object(2,'<< /Type /Pages /Kids [3 0 R] /Count 1 >>');
 object(3,'<< /Type /Page /Parent 2 0 R /MediaBox [0 0 600 710] /Resources << /XObject << /Card 4 0 R >> >> /Contents 5 0 R >>');
 offsets.push(length);add('4 0 obj\n<< /Type /XObject /Subtype /Image /Width 1200 /Height 1420 /ColorSpace /DeviceRGB /BitsPerComponent 8 /Filter /DCTDecode /Length '+jpg.length+' >>\nstream\n');add(jpg);add('\nendstream\nendobj\n');
 const ops='q 600 0 0 710 0 0 cm /Card Do Q';
 object(5,'<< /Length '+ops.length+' >>\nstream\n'+ops+'\nendstream');
 const x=length;add('xref\n0 6\n0000000000 65535 f \n');
 offsets.slice(1).forEach(n=>add(String(n).padStart(10,'0')+' 00000 n \n'));
 add('trailer\n<< /Root 1 0 R /Size 6 >>\nstartxref\n'+x+'\n%%EOF\n');
 return new Blob(chunks,{type:'application/pdf'})
}
function download(blob,file){
 const a=document.createElement('a');a.href=URL.createObjectURL(blob);a.download=file;a.click();setTimeout(()=>URL.revokeObjectURL(a.href),30000)
}
function actions(parent,r){
 const tools=el(parent,'div','','tools15'),file='Muhurta-'+r.event+'-'+r.date+'-'+r.start.replace(':','');
 const fav=button(tools,'',()=>{
  const id=name(r),index=saved.findIndex(x=>name(x)===id);
  if(index>=0){saved.splice(index,1);compare=compare.filter(x=>x!==id)}
  else{
   if(saved.length>=30){alert(L('Remove a saved window first.','पहले एक समय हटाएँ।'));return}
   saved.unshift(r);if(compare.length<3)compare.push(id)
  }
  const ok=save();render();
  const feedback=ok?(index<0?L('Saved on this device','इस उपकरण पर सहेजा'):L('Removed','हटाया गया')):L('Saved in this tab only','केवल इस टैब में सहेजा');
  msg(feedback);if(tools.isConnected)tools.querySelector('output').textContent=feedback
 });
 fav.dataset.saved=name(r);
 button(tools,L('↓ PDF','↓ पीडीएफ'),()=>download(pdf(poster(r)),file+'.pdf'));
 const cal=el(tools,'a',L('Google Calendar ↗','गूगल कैलेंडर ↗'));cal.href=calendar(r);cal.target='_blank';cal.rel='noopener noreferrer';
 button(tools,L('Share card','कार्ड साझा करें'),()=>{
  const canvas=poster(r),dialog=$('card15');$('preview15').replaceChildren(canvas);
  const text=[r.title,date(r),timing(r)+' · '+r.zone,r.city,r.tithi,r.star,r.lagna+' Lagna',r.warn,L('Approximate local timing','अनुमानित स्थानीय समय'),'https://parasharajyotisha.com/shubh-muhurta.html?event='+r.event].filter(Boolean).join('\n');
  $('whats15').href='https://wa.me/?text='+encodeURIComponent(text);
  $('image15').disabled=true;
  canvas.toBlob(blob=>{
   if(!blob)return;
   const image=new File([blob],file+'.png',{type:'image/png'});
   const native=navigator.canShare?.({files:[image]});
   $('image15').disabled=false;$('image15').textContent=native?L('Share image…','चित्र साझा करें'):L('Download PNG','चित्र डाउनलोड करें');
   $('image15').onclick=async()=>{if(native){try{await navigator.share({files:[image]});return}catch(e){if(e.name==='AbortError')return}}download(image,image.name)}
  });dialog.showModal()
 });
 el(tools,'output');sync()
}
function sync(){
 document.querySelectorAll('[data-saved]').forEach(b=>{
  const on=saved.some(r=>name(r)===b.dataset.saved);b.textContent=on?L('★ Remove','★ हटाएँ'):L('☆ Save','☆ सहेजें');b.setAttribute('aria-pressed',String(on))
 })
}
function render(){
 $('count15').textContent=L('Saved & compare','सहेजें और तुलना करें')+' ('+saved.length+')';
 const list=$('list15'),grid=$('compare15');list.replaceChildren();grid.replaceChildren();
 for(const r of saved){
  const row=el(list,'div','','row15'),label=el(row,'label'),check=el(label,'input');
  check.type='checkbox';check.checked=compare.includes(name(r));label.append(r.title+' · '+r.date+' · '+r.start+' · '+r.city);
  check.onchange=()=>{
   if(check.checked&&compare.length===3){check.checked=false;msg(L('Uncheck a window to compare another.','एक समय हटाकर दूसरा चुनें।'));return}
   compare=check.checked?[...compare,name(r)]:compare.filter(x=>x!==name(r));msg('');render()
  };
  button(row,L('Remove','हटाएँ'),()=>{saved=saved.filter(x=>name(x)!==name(r));compare=compare.filter(x=>x!==name(r));if(!save())msg(L('Storage unavailable','संग्रह उपलब्ध नहीं'));render()});
  if(!check.checked)continue;
  const card=el(grid,'section');el(card,'strong',r.title);el(card,'p',date(r));el(card,'b',timing(r));el(card,'p',r.city+' · '+r.zone);el(card,'p',r.tithi+' · '+r.star+' · '+r.lagna+' Lagna');if(r.warn)el(card,'p',r.warn);actions(card,r)
 }
 sync()
}
window.pjActions=actions;render();
})();
