window.ratings17=(()=>{
 const hi=new URLSearchParams(location.search).get('lang')==='hi';
 const names=hi?{green:'अनुकूल',yellow:'सामान्य',red:'प्रतिकूल',black:'अत्यंत प्रतिकूल'}:{green:'Favourable',yellow:'Neutral',red:'Unfavourable',black:'Extremely unfavourable'};
 function mark(el,k){if(!names[k])return;el.dataset.rate=k;el.title=names[k]}
 function badge(el,k){if(!names[k])return;const s=document.createElement('span');s.className='badge17';s.textContent=names[k];mark(s,k);el.append(s)}
 function legend(el){el.replaceChildren();el.classList.add('key17');Object.keys(names).forEach(k=>badge(el,k))}
 function nature(v){return ({best:'green',good:'green',auspicious:'green',moderate:'yellow',neutral:'yellow',mixed:'yellow',bad:'red',inauspicious:'red','very bad':'black','extremely inauspicious':'black','very inauspicious':'black'})[String(v).toLowerCase()]}
 return {mark,badge,legend,nature,names}
})();
