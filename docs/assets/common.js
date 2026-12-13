const $=s=>document.querySelector(s);
const main=$('#main');
const drawings={
  github:'<path stroke="none" fill="currentColor" d="M12 .8C5.7.8.6 5.9.6 12.2c0 5 3.3 9.3 7.8 10.8.6.1.8-.2.8-.6v-2.2c-3.2.7-3.9-1.3-3.9-1.3-.5-1.3-1.3-1.6-1.3-1.6-1-.7.1-.7.1-.7 1.1.1 1.7 1.2 1.7 1.2 1.1 1.7 2.7 1.2 3.4.9.1-.7.4-1.2.8-1.5-2.6-.3-5.3-1.3-5.3-5.7 0-1.3.5-2.3 1.2-3.1-.1-.3-.5-1.5.1-3 0 0 1-.3 3.2 1.2 1.9-.5 3.9-.5 5.8 0 2.2-1.5 3.2-1.2 3.2-1.2.6 1.5.2 2.7.1 3 .8.8 1.2 1.8 1.2 3.1 0 4.4-2.7 5.4-5.3 5.7.5.4.8 1.1.8 2.2v3c0 .4.2.7.8.6 4.5-1.5 7.8-5.8 7.8-10.8C23.4 5.9 18.3.8 12 .8Z"/>',
  download:'<path d="M12 3v12m-5-5 5 5 5-5M4 15v5h16v-5"/>',
  sun:'<circle cx="12" cy="12" r="4"/><path d="M12 2v2m0 16v2M2 12h2m16 0h2M5 5l1.5 1.5m11 11L19 19M5 19l1.5-1.5m11-11L19 5"/>',
  moon:'<path d="M21 13A9 9 0 0 1 11 3a9 9 0 1 0 10 10Z"/>',
  close:'<path d="M5 5l14 14M5 19 19 5"/>',
  menu:'<path d="M3 6h18M3 12h18M3 18h18"/>',
  expand:'<path d="M4 9V4h5m6 0h5v5M4 15v5h5m6 0h5v-5"/>',
  book:'<path d="M12 6Q8 3 2 5v14q6-2 10 1 4-3 10-1V5q-6-2-10 1v14"/>',
  list:'<path d="M7 5h14M7 12h14M7 19h14M3 5h.1M3 12h.1M3 19h.1"/>',
  box:'<path d="M12 2 2 7l10 5 10-5-10-5Zm-10 10 10 5 10-5M2 17l10 5 10-5"/>',
  search:'<circle cx="10" cy="10" r="7"/><path d="m16 16 5 5"/>',
  small:'<path d="M5 12h14"/>', large:'<path d="M5 12h14M12 5v14"/>',
  net:'<circle cx="5" cy="7" r="3"/><circle cx="19" cy="5" r="3"/><circle cx="12" cy="19" r="3"/><path d="m8 7 8-2M6.5 10l4 6m3 0 4-8"/>'
};
function icon(id) {
  return '<svg class="glyph" aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round">'+drawings[id]+'</svg>';
}
const safe=str=>String(str).replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;').replaceAll('"','&quot;');
const dateLabel=(d,short=false)=>new Date(d+'T12:00:00').toLocaleDateString('en-GB',{month:short?'short':'long',day:'numeric',year:'numeric'});
const essayFor=id=>ESSAYS.find(e=>e.id===id);

// Map short editorial references to the same permalinks at build time and in the browser.
function publicUrl(ref){
  const [page,key,detail]=ref.split('/');
  if(page==='home')return '/';
  if(page==='map')return '/map/'+(key?'#map/'+key:'');
  if(page==='essay')return new URL(essayFor(key).url).pathname+(detail?'#'+detail:'');
  if(page==='note')return '/notes/'+key+'/';
  if(page==='project')return '/project/'+key+'/'+(detail?'?from='+detail:'');
  return '/'+ref+'/';
}
function publicLinks(markup){
  return markup.replace(/href="#((?:home|writing|work|about|map|essay|note|research|project|turns)(?:\/[a-z0-9~-]+)*)"/g,
    (_,ref)=>'href="'+publicUrl(ref)+'"');
}

Object.assign(drawings,{
  saved:'<path d="M6 3h12v18l-6-4-6 4Z" fill="currentColor"/>',
  bookmark:'<path d="M6 3h12v18l-6-4-6 4Z"/>',
  shuffle:'<rect x="3" y="3" width="18" height="18" rx="4"/><path d="M7 7h.1m10 0h.1M12 12h.1M7 17h.1m10 0h.1" stroke-width="3"/>',
  mail:'<rect x="2" y="5" width="20" height="14" rx="2"/><path d="m3 7 9 6 9-6"/>',
  back:'<path d="m14.5 5-7 7 7 7"/>',
  right:'<path d="m9 5 7 7-7 7"/>',
  play:'<path d="m7 4 12 8-12 8z" fill="currentColor" stroke-width="1.5"/>',
  clock:'<circle cx="12" cy="12" r="9"/><path d="M12 6v6l4 2"/>',
  check:'<path d="m4 12 5 5L20 6"/>'
});
const plateIndex={archeode:0,shape:1,harness:2,city:3,adaptive:4,delivery:5,mesh:6,unscroll:7,personas:8,ballast:9,employee:10,research:11};
function plate(id){
  const n=plateIndex[id];
  return '<span aria-hidden="true" class="plate plate-'+id+'" style="--gx:'+((n%4)/3*100)+'%;--gy:'+Math.floor(n/4)*50+'%"></span>';
}
const crossLink=(url,label,style='text-link')=>'<a class="'+style+'" href="'+safe(url)+'"'+(url.startsWith('#')||url.startsWith('mailto:')?'':' target="_blank" rel="noopener noreferrer"')+'>'+label+'</a>';
