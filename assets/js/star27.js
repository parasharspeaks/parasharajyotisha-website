(()=>{
const $=id=>document.getElementById(id),hi=document.documentElement.lang==='hi',L=(a,b)=>hi?b:a;
const symbols=[
["Horse’s head","घोड़े का सिर","Where could you take a small first step today?","आज आप पहला छोटा कदम कहाँ उठा सकते हैं?"],
["Womb","गर्भ","What needs protection while it grows?","किस नई शुरुआत को संरक्षण चाहिए?"],
["Blade","धार","What could you simplify to see more clearly?","स्पष्टता के लिए आप क्या सरल कर सकते हैं?"],
["Cart","गाड़ी","Which small daily practice would help your plans grow?","कौन सा दैनिक अभ्यास आपकी योजना को आगे बढ़ाएगा?"],
["Deer’s head","मृग का सिर","Which question deserves a deeper search?","किस प्रश्न को गहराई से समझना चाहेंगे?"],
["Teardrop","अश्रु","What have difficult changes helped you understand?","कठिन बदलावों से आपने क्या सीखा?"],
["Quiver","तरकश","What would you try again with a fresh perspective?","नए दृष्टिकोण से क्या फिर करना चाहेंगे?"],
["Cow’s udder","गाय का थन","Who could benefit from your steady support?","आपका नियमित सहयोग किसके काम आएगा?"],
["Coiled serpent","कुंडली मारा सर्प","Which habit holds you more tightly than you realised?","कौन सी आदत आपको बाँध रही है?"],
["Throne","सिंहासन","Which family tradition would you like to carry forward?","कौन सी पारिवारिक परंपरा आगे बढ़ाना चाहेंगे?"],
["Front legs of a bed","शय्या के अगले पाये","How can you make time for rest and creativity?","विश्राम और सृजन के लिए समय कैसे निकालेंगे?"],
["Back legs of a bed","शय्या के पिछले पाये","Which commitment would strengthen a friendship?","कौन सा संकल्प मित्रता मजबूत करेगा?"],
["Hand","हाथ","Which skill would you enjoy practising by hand?","कौन सा हस्तकौशल सीखना चाहेंगे?"],
["Jewel","रत्न","Which detail could make your work more beautiful?","कौन सा छोटा बदलाव आपके काम को सुंदर बनाएगा?"],
["Young shoot","कोमल अंकुर","Where can you stay flexible without losing direction?","दिशा बनाए रखते हुए लचीलापन कहाँ दिखा सकते हैं?"],
["Triumphal arch","विजय तोरण","Which goal deserves your undivided attention?","किस लक्ष्य पर पूरा ध्यान देना चाहेंगे?"],
["Lotus","कमल","How do you stay connected when life gets busy?","व्यस्तता में संबंध कैसे सँभालते हैं?"],
["Protective amulet","रक्षा ताबीज","How can you use experience to protect someone’s interests?","अपने अनुभव से किसी का हित कैसे सँभाल सकते हैं?"],
["Bound roots","जड़ों का गुच्छा","What might you discover by tracing a problem to its roots?","समस्या की जड़ तक जाने पर क्या जान पाएँगे?"],
["Winnowing fan","सूप","What is worth keeping when distractions fall away?","विकर्षण हटने पर क्या सच में ज़रूरी है?"],
["Elephant tusk","हाथी दाँत","Which principle would you uphold under pressure?","दबाव में भी किस सिद्धांत पर टिकेंगे?"],
["Ear","कान","Who would appreciate being heard without interruption?","किसकी बात बिना टोके सुनना चाहेंगे?"],
["Drum","ढोल","What rhythm helps you work well with others?","किस तालमेल से मिलकर बेहतर काम कर सकते हैं?"],
["Circle","वृत्त","Where would a clearer boundary give you room to reflect?","कहाँ स्पष्ट सीमा आपको चिंतन का अवसर देगी?"],
["Front of a funeral cot","अर्थी के अगले पाये","What change would bring your choices closer to your values?","कौन सा बदलाव आपके निर्णयों को आपके मूल्यों से जोड़ेगा?"],
["Back of a funeral cot","अर्थी के पिछले पाये","Where might patience reveal a better answer?","कहाँ धैर्य से बेहतर उत्तर मिल सकता है?"],
["Fish","मछली","Who could use your guidance through a transition?","बदलाव के समय किसे आपका मार्गदर्शन चाहिए?"]];
const names='अश्विनी|भरणी|कृत्तिका|रोहिणी|मृगशिरा|आर्द्रा|पुनर्वसु|पुष्य|आश्लेषा|मघा|पूर्व फाल्गुनी|उत्तर फाल्गुनी|हस्त|चित्रा|स्वाती|विशाखा|अनुराधा|ज्येष्ठा|मूल|पूर्वाषाढ़ा|उत्तराषाढ़ा|श्रवण|धनिष्ठा|शतभिषा|पूर्व भाद्रपद|उत्तर भाद्रपद|रेवती'.split('|');
const signs=L('Aries Taurus Gemini Cancer Leo Virgo Libra Scorpio Sagittarius Capricorn Aquarius Pisces','मेष वृषभ मिथुन कर्क सिंह कन्या तुला वृश्चिक धनु मकर कुंभ मीन').split(' ');
const deities='अश्विनी कुमार|यम|अग्नि|ब्रह्मा|सोम|रुद्र|अदिति|बृहस्पति|सर्प|पितृगण|भग|अर्यमा|सविता|त्वष्टा|वायु|इन्द्र-अग्नि|मित्र|इन्द्र|निर्ऋति|आपः|विश्वेदेव|विष्णु|वसु|वरुण|अज एकपाद|अहिर्बुध्न्य|पूषा'.split('|');
const lords='केतु शुक्र सूर्य चंद्र मंगल राहु गुरु शनि बुध'.split(' ');
const canvas=$('card'),form=$('dob').form;
let seq=0,controller;
function add(parent,tag,text){const e=document.createElement(tag);e.textContent=text;parent.append(e);return e}
function link(label,path){const a=add($('watch'),'a',label);a.href=path;return a}
function draw(title,subtitle,planet,symbol,index){
 const ctx=canvas.getContext('2d'),bg=ctx.createLinearGradient(0,0,1080,720);
 bg.addColorStop(0,'#22172e');bg.addColorStop(1,'#8d2d37');ctx.fillStyle=bg;ctx.fillRect(0,0,1080,720);
 ctx.strokeStyle='#eabe78';ctx.lineWidth=2;ctx.strokeRect(28,28,1024,664);
 ctx.save();ctx.translate(540,146);ctx.fillStyle='#ffdd9c';
 for(let i=0;i<27;i++){ctx.rotate(2*Math.PI/27);ctx.beginPath();ctx.arc(0,-81,i===index?7:2.5,0,2*Math.PI);ctx.fill()}
 ctx.beginPath();ctx.arc(0,0,48,0,2*Math.PI);ctx.fill();ctx.restore();
 ctx.textAlign='center';
 function print(text,y,size,color='#ffe1a5'){ctx.fillStyle=color;ctx.font='600 '+size+'px Georgia,serif';ctx.fillText(text,540,y,956)}
 print(title,335,79,'#fff9ef');print(subtitle,419,42);print(planet,505,34,'#fff9ef');print(symbol,560,32);
 print('PARASHARAJYOTISHA.COM',650,26);
 canvas.setAttribute('aria-label',[title,subtitle,planet,symbol].join(' · '))
}
function show(d,id){
 const m=d.moon_sign,i=m.nakshatra_number,p=m.nakshatra_pada,r=m.rashi_number;
 if(!Number.isInteger(i)||!window.stars27[i]||!Number.isInteger(r)||!signs[r]||![1,2,3,4].includes(p)||d.birth_info.date_of_birth!==$('dob').value||d.birth_info.time_of_birth.slice(0,5)!==$('tob').value)throw Error();
 const [n,k,g,l,v]=window.stars27[i],sym=symbols[i],star=L(n,names[i]),lord=L(l,lords[i%9]),sign=signs[r],title=star+L(' Nakshatra',' नक्षत्र'),sub=L('Pada ','चरण ')+p+' · '+L('Moon in ','चंद्र राशि ')+sign;
 const s=$('story');s.replaceChildren();$('watch').replaceChildren();
 add(s,'small',L('BIRTH STAR','जन्म नक्षत्र')+' · '+(i+1)+' / 27');add(s,'h2',title);add(s,'p',sub);
 const dl=add(s,'dl','');
 for(const [a,b] of [[L('Ruling planet','स्वामी'),lord],[L('Deity','देवता'),L(g,deities[i])],[L('Traditional symbol','प्रतीक'),L(sym[0],sym[1])],[L('Moon sign','चंद्र राशि'),L(m.rashi+' · '+sign,sign)]]){
 const div=add(dl,'div','');add(div,'dt',a);add(div,'dd',b)}
 add(s,'p',L('Your Moon falls in quarter '+p+' of '+n+'. In the Vimshottari tradition, your first planetary period is the remaining portion of the '+l+' cycle.','आपका चंद्रमा '+star+' के चरण '+p+' में है। विंशोत्तरी परंपरा में जन्म के समय '+lord+' की महादशा का शेष भाग मिलता है।'));
 add(s,'p',L('Reflect on the symbol · '+sym[2],'प्रतीक पर चिंतन · '+sym[3]));
 const video=link(v?L('▶ Watch your Nakshatra lesson','▶ अपने नक्षत्र का वीडियो देखें'):L('▶ Explore the YouTube channel','▶ YouTube चैनल देखें'),v?'https://www.youtube.com/watch?v='+v:'https://www.youtube.com/@silenceofdark29');
 video.id='video';video.target='_blank';video.rel='noopener';
 const hindiLesson=hi&&i>=8&&i<=10;
 link(hindiLesson?'हिन्दी में कथा और चरण पढ़ें':L('Read the '+n+' guide','नक्षत्र परिचय (English)'),(hindiLesson?'/hi':'')+'/nakshatra/'+k+'.html');
 $('status').textContent=L('Check the matched birthplace','जन्मस्थान जाँचें')+' · '+d.birth_info.city+' · '+d.birth_info.timezone;
 draw(title,sub,L('Ruler · ','स्वामी · ')+lord,L(sym[0],sym[1]),i);
 $('wa').href='https://wa.me/?text='+encodeURIComponent(title+' · '+sub+'\n'+L('Find your birth star','अपना नक्षत्र जानें')+' → '+location.origin+location.pathname);
 $('download').onclick=()=>{const a=document.createElement('a');a.download=k+'-nakshatra.png';a.href=canvas.toDataURL('image/png');a.click()};
 if(navigator.canShare&&navigator.share)canvas.toBlob(blob=>{
 if(!blob||id!==seq)return;
 const files=[new File([blob],k+'.png',{type:'image/png'})];
 if(!navigator.canShare({files}))return;
 $('share').hidden=false;$('share').onclick=async()=>{try{await navigator.share({files})}catch(e){if(e.name!=='AbortError')$('info').textContent=L('Download the PNG to share it.','चित्र डाउनलोड करके साझा करें।')}}
 });
 $('result').hidden=false;$('status').scrollIntoView({block:'start'})
}
function clear(){seq++;controller?.abort();$('go').disabled=false;$('share').hidden=true;$('result').hidden=true;$('info').textContent='';$('status').textContent=''}
form.oninput=clear;
form.onsubmit=async e=>{
 e.preventDefault();clear();const id=seq;controller=new AbortController();const timer=setTimeout(()=>controller.abort(),30000);
 $('go').disabled=true;$('status').textContent=L('Calculating your birth star…','गणना जारी है…');
 try{
 const q=new URLSearchParams({dob:$('dob').value,tob:$('tob').value,city:$('city').value.trim()});
 if(!q.get('city'))throw Error();
 const res=await fetch('https://vedic-horoscope-api-production.up.railway.app/api/v1/kundli/birth-chart?'+q,{signal:controller.signal,cache:'no-store',referrerPolicy:'no-referrer'});
 if(!res.ok)throw Error();const j=await res.json();if(id===seq)show(j.data,id)
 }catch{if(id===seq)$('status').textContent=L('Could not calculate. Check your birth details and try the city name in English.','गणना नहीं हो सकी। विवरण जाँचें और शहर का नाम अंग्रेज़ी में भरें।')}
 finally{clearTimeout(timer);if(id===seq)$('go').disabled=false}
}
})();
