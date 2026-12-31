(()=>{
'use strict';
if(customElements.get('pj-daily-panchang'))return;
const cities={Dehradun:'Asia/Kolkata',Delhi:'Asia/Kolkata',Mumbai:'Asia/Kolkata',Bengaluru:'Asia/Kolkata',Varanasi:'Asia/Kolkata',London:'Europe/London',Toronto:'America/Toronto','New York':'America/New_York',Dubai:'Asia/Dubai',Sydney:'Australia/Sydney'};
class Daily extends HTMLElement{
  static get observedAttributes(){return ['city']}
  constructor(){
    super();
    this.attachShadow({mode:'open'}).innerHTML=`<style>
    :host{display:block;width:100%;max-width:435px}
    article{font:16px/1.5 system-ui,sans-serif;background:#fffdf7;color:#38231f;border:1px solid #dcbf90;border-radius:16px;overflow:hidden}
    header{padding:1rem 1.25rem;background:linear-gradient(125deg,#492031,#912e18);color:#ffefc9}
    strong{display:block;font:1.65rem Georgia,serif;margin-bottom:6px}
    dl{margin:0;padding:.4rem 1rem}div{display:flex;flex-wrap:wrap;justify-content:space-between;border-bottom:1px solid #ecdaba;gap:.2rem;padding:.52rem 0}
    dd{margin:0;font-weight:600}footer,p{margin:.55rem 1rem 1rem}a{color:#762917}
    button{cursor:pointer;font:inherit;background:#fff9eb;color:#682b1b;border:1px solid;border-radius:6px;padding:.4rem}</style>
    <article><header><strong></strong><span></span></header><p role="status"></p><dl></dl><footer><a href="https://parasharajyotisha.com/panchang.html" target="_blank" rel="noopener noreferrer">Parashar Jyotisha · Full Panchang ↗</a></footer></article>`;
  }
  connectedCallback(){this.refresh()}
  disconnectedCallback(){clearTimeout(this.timer);this.controller?.abort()}
  attributeChangedCallback(){if(this.isConnected)this.refresh()}
  async refresh(){
    this.disconnectedCallback();
    const city=this.getAttribute('city')||'Dehradun';
    const find=q=>this.shadowRoot.querySelector(q);
    const status=find('p'),list=find('dl');
    list.replaceChildren();status.hidden=false;status.textContent='Loading local timings…';
    find('strong').textContent='☀ '+city;find('span').textContent='';
    if(!Object.hasOwn(cities,city)){status.textContent='Choose a supported city.';return}
    const zone=cities[city],local=()=>new Intl.DateTimeFormat('en-GB',{timeZone:zone}).format(new Date()).replaceAll('/','-');
    const date=local();
    find('span').textContent=date+' · At sunrise · Local time';
    const ctl=this.controller=new AbortController();
    const stop=setTimeout(()=>ctl.abort(),18000);
    try{
      const r=await fetch('https://vedic-panchanga-api.onrender.com/v1/panchanga?'+new URLSearchParams({date,city}),{credentials:'omit',referrerPolicy:'no-referrer',signal:ctl.signal});
      if(!r.ok)throw Error();
      const d=await r.json();
      if(this.controller!==ctl||!this.isConnected)return;
      if(d.date!==date||!d.tithi_at_sunrise||!d.nakshatra)throw Error();
      const time=v=>String(v||'').replace(/^\d{4}-\d\d-\d\d /,'');
      for(const [k,v] of Object.entries({Tithi:d.tithi_at_sunrise,Nakshatra:d.nakshatra,Sunrise:time(d.sunrise),Sunset:time(d.sunset),'Rahu Kaal':d.rahu_kalam})){
        const row=document.createElement('div'),key=document.createElement('dt'),value=document.createElement('dd');
        key.textContent=k;value.textContent=v||'Unavailable';row.append(key,value);list.append(row);
      }
      status.hidden=true;
    }catch{
      if(this.controller!==ctl||!this.isConnected)return;
      status.textContent='Timings unavailable. ';
      const retry=document.createElement('button');retry.type='button';retry.textContent='Retry';retry.onclick=()=>this.refresh();status.append(retry);
    }finally{clearTimeout(stop)}
    const check=()=>{if(local()!==date)this.refresh();else this.timer=setTimeout(check,60000)};
    check();
  }
}
customElements.define('pj-daily-panchang',Daily);
})();
