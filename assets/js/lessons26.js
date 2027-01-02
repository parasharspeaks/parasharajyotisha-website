(async()=>{
 const feed=document.getElementById('feed26');
 if(!feed)return;
 try{
  const res=await fetch('/assets/lessons26.json',{cache:'no-cache'});
  if(!res.ok)return;
  const items=await res.json();
  for(const {id,title} of items.slice(0,document.getElementById('school-player')?6:2)){
   if(!/^[A-Za-z0-9_-]{11}$/.test(id)||typeof title!=='string')continue;
   const a=document.createElement('a');a.href='https://www.youtube.com/watch?v='+id;a.target='_blank';a.rel='noopener';
   a.textContent='▶  '+title;feed.append(a)
  }
 }catch{/* The channel link and featured lessons remain available. */}
})();
