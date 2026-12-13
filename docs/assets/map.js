// Curated positions in plate coordinates. Curves double as hit targets.
const portraitMap=window.matchMedia('(max-width: 860px)');
const has=(obj,key)=>Object.hasOwn(obj,key);
const inkPairs=Object.keys(fieldLinks).map(p=>p.split('/'));
const allPairs=inkPairs.concat(Object.entries(fieldIdeas).flatMap(([key,v])=>v.related.map(p=>[p,key])));
const cover=window.fourCover;
const openingStories={
 ...(cover?.stories||{}),
 'harness~adaptive':{title:'Spotting a problem is only the first step',body:'The player marks a scene and waits for a viewer’s rule. Harness Ultra asks a similar question before an agent acts. What gives the system permission to go ahead?'},
 'shape~city':{title:'The average person can be awfully misleading',body:'A team score can hide a split down the middle. A citywide travel time can hide the residents who spend two hours on a bus. In both cases I want to see the distribution behind the number.'},
 'shape~unscroll':{title:'What did the summary leave out?',body:'A survey report leaves out people who never answered. A digest leaves out posts it thinks I won’t read. Unscroll gives me a way to sample the stories that would otherwise disappear.'}
};
const connections=Object.fromEntries([...allPairs,...Object.keys(openingStories).map(k=>k.split('~')),...(cover?[['research','timing']]:[])].map(pair=>[pair.join('~'),pair]));
const isStudy=k=>has(cases,k)||!!(cover&&k==='research');
const isPoint=k=>isStudy(k)||has(fieldIdeas,k)||has(connections,k);
const pointName=k=>k==='research'?'Research':isStudy(k)?work[k].name:fieldIdeas[k].label;
const adjacent=(k,full)=>cover?.near[k]&&(!full||k==='research')?cover.near[k].map(key=>connections[key]):allPairs.filter(pair=>pair.includes(k));
const incident=(k,full)=>adjacent(k,full).map(([a,b])=>a===k?b:a);
const infoFor=([a,b])=>fieldLinks[a+'/'+b]||openingStories[a+'~'+b]||fieldIdeas[b];
function titleInk(text){
  const words=text.split(' '),bits=words.splice(words.length>5?-2:-1);
  return words.join(' ')+' <em>'+bits.join(' ')+'</em>';
}
Object.assign(drawings,{
 forward:'<path d="M3 12h17m-7-7 7 7-7 7"/>',
 link:'<path d="M10 14a5 5 0 0 0 7 .5l3-3A5 5 0 0 0 13 4l-2 2M14 10a5 5 0 0 0-7-.5l-3 3A5 5 0 0 0 11 20l2-2"/>',
 discovery:'<path d="M12 2v20M2 12h20M5 5l14 14m0-14L5 19"/>',
 question:'<path d="M7 8a5 5 0 1 1 7 4.6c-1 .4-2 1.4-2 3M12 20v.15"/><circle cx="12" cy="12" r="11"/>'
});
function ideaFootnote(id){
  const note=Object.keys(fieldIdeas).find(n=>fieldIdeas[n].related.includes(id));
  const pair=inkPairs.find(pair=>pair.includes(id));
  if(!pair&&!note)return '';
  const label=note?fieldIdeas[note].title:infoFor(pair).title;
  return `<a href="#map/${note||pair.join('~')}" class="postscript">${icon(note?fieldIdeas[note].type:'link')}<span>${label}</span>${icon('forward')}</a>`;
}
function tagIcon(kind){
  if(kind==='question')return '<span class="qm" aria-hidden="true">?</span>';
  if(kind==='discovery')return '<span class="spark">'+icon('discovery')+'</span>';
  return '<span class="seal" aria-hidden="true"></span>';
}
function mapFrame(full){
  return `<section class="cartography ${full?'large':'preview'}" aria-label="Curiosity map">
    <div class="story-slot" aria-live="polite">${full?'':storyIntro()}</div>
    <div class="map-space"><div class="map-stage" role="group" aria-label="Choose a project, question, discovery or connecting line"></div>
    <div class="map-meta"><div class="line-title" aria-hidden="true"></div>${full?'':`<div class="opening-tools"><button type="button" data-curious>${icon('shuffle')} Surprise me</button><a href="#turns"><i class="rhomb"></i> What changed my mind</a></div>`}<div class="key"><span>${tagIcon('project')}Project</span><span>${tagIcon('question')}Question</span><span>${tagIcon('discovery')}Discovery</span><span class="line-key"><i aria-hidden="true">+</i>Connection</span></div>
    ${full?'':'<a href="#map" class="to-map">'+icon('expand')+' Full map</a>'}</div></div>
  </section>`;
}
function fullMapPage(){
  return `<div class="atlas-page"><div class="atlas-title"><div><h1>Curiosity map</h1>
  <p>Pick a drawing or a note. Follow a line to see what connects them.</p></div>
  <a class="text-link" href="#work">${icon('list')} Project list</a></div>${mapFrame(true)}</div>`;
}
// [x, y, side length] for drawings, [x, y, width] for handwritten notes.
// The landing page retains the original seven-object constellation.
// Three crossings here are editorial shortcuts beyond the index map.
const frontPlate={
  w:800,h:560,
  nodes:{shape:[160,99,113],archeode:[350,245,136],harness:[565,94,129],
    city:[82,287,112],unscroll:[240,443,120],adaptive:[512,437,105],mesh:[708,292,119]}
};
const compactFront=window.matchMedia('(max-width: 570px)');
// Keep some space for the captions at the narrowest supported width.
// The phone has its own paths so the strokes meet the drawings at each end.
const phoneFront={
  w:800,h:905,
  nodes:{shape:[152,109,144],archeode:[392,366,166],harness:[632,103,157],
    city:[116,430,140],unscroll:[217,729,166],adaptive:[578,721,149],mesh:[681,424,144]}
};
const phoneCaptions={
  shape:'Team surveys', archeode:'Decision log', harness:'AI agent checks',
  city:'City simulator', mesh:'Personal AI', unscroll:'Daily digest', adaptive:'Video filtering'
};
const captions={
  shape:'Team health surveys', archeode:'Product decision log', harness:'Checks for AI agents',
  city:'City simulation', mesh:'Cross-device AI', unscroll:'Daily reading digest', adaptive:'Video filtering'
};
const frontLines=[
 ['shape~archeode',249,164,'M223 113 C270 119 235 193 293 210'],
 ['shape~city',63,169,'M99 111 C37 125 64 165 67 182 Q91 212 77 224'],
 ['archeode~harness',488,178,'M424 225 Q504 228 487 160 C479 125 472 89 500 93'],
 ['harness~mesh',741,154,'M637 108 C734 102 783 195 729 229'],
 ['mesh~adaptive',634,388,'M648 333 Q642 406 571 429'],
 ['adaptive~unscroll',378,459,'M450 450 C383 417 371 511 302 458'],
 ['harness~adaptive',601,279,'M575 207 Q667 293 526 375'],
 ['archeode~unscroll',228,319,'M277 283 Q181 287 246 385'],
 ['unscroll~city',103,450,'M87 397 C65 437 127 491 179 448'],
 ['shape~unscroll',161,263,'M175 207 C146 246 201 273 194 345 Q190 375 213 394']
];
const phoneLines=[
 ['shape~archeode',278,220,'M229 117 C284 115 243 247 325 285'],
 ['shape~city',35,240,'M75 112 C1 142 27 221 38 270 Q74 330 84 353'],
 ['archeode~harness',501,236,'M476 333 C563 295 426 132 547 102'],
 ['harness~mesh',778,263,'M720 115 C814 144 779 324 729 343'],
 ['mesh~adaptive',674,636,'M707 577 Q742 680 662 708'],
 ['adaptive~unscroll',402,727,'M498 730 C437 650 382 811 306 726'],
 ['harness~adaptive',549,445,'M619 277 C529 297 586 543 554 636'],
 ['archeode~unscroll',341,592,'M366 540 Q361 597 270 641'],
 ['unscroll~city',95,667,'M90 588 Q22 667 124 724'],
 ['shape~unscroll',261,480,'M184 270 C302 356 221 521 224 636']
];
function drawFront(){
  const phone=compactFront.matches;
  const board=phone?phoneFront:frontPlate;
  const pct=(x,y)=>'--x:'+x/8+'%;--y:'+100*y/board.h+'%';
  const targets=[];
  const lines=(phone?phoneLines:frontLines).map(([key,x,y,d],i)=>{
    const [a,b]=connections[key];
    targets.push(`<button class="joint pocket-hit" type="button" data-point="${key}" style="${pct(x,y)}" aria-label="Connection between ${pointName(a)} and ${pointName(b)}"><span>+</span></button>`);
    return `<g class="strand ${i%3===1?'note-line':'direct'}" data-for="${key}">
      <path class="line" d="${d}" marker-start="url(#nib)" marker-end="url(#nib)"/>
      <circle r="4" class="bead"><animateMotion path="${d}" dur="${7+i%4}s" begin="-${i*1.21}s" repeatCount="indefinite"/></circle>
      <path class="hit" d="${d}" data-point="${key}"/></g>`;
  }).join('');
  const pins=phone?[['silence',300,168],['misses',647,618]]:[['silence',266,137],['misses',578,364]];
  const discoveries=pins.map(([key,x,y])=>
    `<button type="button" class="pin" style="${pct(x,y)}" data-point="${key}" aria-label="Discovery. ${fieldIdeas[key].label}"><i class="rhomb"></i></button>`).join('');
  const projects=Object.entries(board.nodes).map(([k,xy])=>pointMarkup(k,xy,board)).join('');
  return `<svg class="weft" aria-hidden="true" viewBox="0 0 800 ${board.h}" preserveAspectRatio="none">
    <defs><marker id="nib" markerWidth="6" markerHeight="6" refX="3" refY="3"><circle cx="3" cy="3" r="1.95" fill="var(--accent)"/></marker></defs>
    ${lines}
    <g class="pen-strokes" transform="${phone?'translate(18,75) scale(1.02,1.12)':''}"><path d="M306 74c23 2 31 16 30 33 -3 30-29 15-18 3 14-14 56 8 34 48l-10-21m10 21 19-16"/>
    <path d="${phone?'M704 -23l13 -15m-5 34 23 -7M25 258l-15 14m24 -6-9 19':'M658 54l12 -14m-6 25 19-7m-36-14 4-14M32 320l-15 14m23-4-10 16M564 480l13 6m-18-1 4 9'}"/></g>
    </svg><span class="hand-note">Pick a project <span>or a line</span></span>${projects}${targets.join('')}${discoveries}`;
}
const openPlate={
  w:1420,h:816,
  nodes:{
    shape:[328,102,141],silence:[102,103,179],archeode:[597,105,165],harness:[894,108,161],
    gate:[1110,56,185],employee:[1307,121,142],
    personas:[117,339,136],attention:[357,309,186],unscroll:[600,343,163],
    memory:[1010,293,177],mesh:[1293,383,139],
    city:[167,575,166],timing:[267,745,209],delivery:[491,641,154],
    purchase:[702,730,173],ballast:[929,674,135],misses:[802,468,182],
    adaptive:[1072,483,144],feedback:[1300,618,162]
  },
  bend:{'harness~employee':[1120,142],'harness~mesh':[1160,192],'mesh~adaptive':[1206,496],'city~personas':[275,460],
    'adaptive~unscroll':[814,310],'unscroll~city':[303,453],'city~delivery':[330,572],
    'delivery~purchase':[600,649],'harness~gate':[984,0],'archeode~unscroll':[490,213]}
};
const openMobile={
  w:710,h:1630,
  nodes:{
   employee:[114,91,138],gate:[350,74,205],harness:[597,106,143],
   mesh:[115,347,142],memory:[355,324,199],archeode:[600,355,150],
   feedback:[122,555,180],adaptive:[336,540,142],shape:[593,602,135],
   misses:[112,731,193],unscroll:[342,768,155],silence:[589,805,205],
   attention:[125,970,201],personas:[505,1028,148],city:[210,1202,161],
   timing:[488,1258,221],delivery:[143,1458,152],purchase:[366,1521,177],ballast:[608,1462,140]
  },
  bend:{'archeode~unscroll':[524,470],'mesh~memory':[236,320],'city~timing':[332,1280],'unscroll~misses':[230,745],
    'city~personas':[419,1161],'unscroll~city':[121,1045],
    'delivery~timing':[373,1412],'mesh~feedback':[50,479]},
  edges:{
    'harness~employee':[521,109,351,198,184,108],
    'harness~mesh':[512,167,260,213,171,264],
    'harness~memory':[542,194,506,288,444,305],
    'shape~silence':[570,718,519,732,520,771],
    'mesh~adaptive':[196,395,231,437,291,460],
    'adaptive~unscroll':[409,592,484,654,420,744],
    'archeode~harness':[646,282,703,239,652,161],
    'shape~archeode':[665,560,703,477,663,399],
    'unscroll~city':[286,847,260,940,242,1119],
    'personas~attention':[418,1030,291,1049,215,996]
  }
};
function focusPlate(id,small,full){
  const pair=connections[id];
  if(pair){
    const [a,b]=pair;
    return {w:880,h:small?550:502,nodes:{[a]:[181,222,289],[b]:[698,222,isStudy(b)?289:316]},
      edges:{[id]:[333,225,440,147,544,225]},feature:id};
  }
  const pairs=adjacent(id,full),nearby=incident(id,full);
  const coords={
   1:[[694,295]],
   2:[[145,156],[733,395]],
   3:[[145,157],[705,122],[702,462]],
   4:[[145,110],[714,107],[713,460],[146,457]],
   5:[[131,118],[721,108],[708,465],[439,75],[136,465]]
  }[nearby.length];
  const nodes={[id]:[nearby.length===1?278:438,nearby.length===5?341:278,isStudy(id)?(nearby.length===5?201:246):242]};
  nearby.forEach((k,i)=>nodes[k]=[...coords[i],isStudy(k)?(small?179:159):(small?246:213)]);
  return {w:876,h:618,nodes,center:id,pairs};
}
function layoutFor(full,id){
  const small=portraitMap.matches;
  if(id)return focusPlate(id,small,full);
  if(full)return small?openMobile:openPlate;
  if(cover)return {...(small?cover.phone:cover.wide),pairs:cover.paths.map(k=>connections[k]),opening:true};
  return frontPlate;
}
function pointMarkup(id,[x,y,size],view){
  const project=isStudy(id),kind=project?'project':fieldIdeas[id].type;
  const label=pointName(id);
  const caption=view===frontPlate?captions[id]:view===phoneFront?phoneCaptions[id]:'';
  const short=caption?`<span class="caption">${caption}</span>`:'';
  const art=project?`<span class="print">${plate(id)}</span><span class="g-name">${label}${short}</span>`:
    `<span class="scribble">${tagIcon(kind)}<span>${label}</span></span>`;
  return `<button type="button" class="mark ${kind} ${view.center===id?'chosen':''}" aria-label="${project?label+(caption?'. '+caption:''):(kind==='question'?'Question. ':'Discovery. ')+label}" data-point="${id}" style="--x:${100*x/view.w}%;--y:${100*y/view.h}%;--w:${100*size/view.w}%">${art}</button>`;
}
function curveFor([a,b],view,i){
  const k=a+'~'+b;
  if(view.edges?.[k])return view.edges[k];
  const [x,y,s]=view.nodes[a],[u,v,t]=view.nodes[b];
  const dx=u-x,dy=v-y,len=Math.hypot(dx,dy),r=(i%2?-1:1)*Math.min(len*.17,48);
  const [cx,cy]=view.bend?.[k]||[(x+u)*.5-r*dy/len,(y+v)*.5+r*dx/len];
  function end(id,x,y,w){
    const d=Math.hypot(cx-x,cy-y),l=(cx-x)/d,m=(cy-y)/d;
    const space=isStudy(id)?w*.51+(m>.78?28:0):Math.min(.53*w/Math.abs(l),51/Math.abs(m));
    const length=Math.min(space,len*.43);
    return [x+l*length,y+m*length];
  }
  return [...end(a,x,y,s),cx,cy,...end(b,u,v,t)];
}
function drawBoard(view){
  if(view===frontPlate)return drawFront();
  const pairs=view.feature?[connections[view.feature]]:view.pairs||allPairs.filter(([a,b])=>view.nodes[a]&&view.nodes[b]);
  const hits=[];
  const lines=pairs.map((pair,i)=>{
    const [a,b]=pair,k=pair.join('~'),[x,y,cx,cy,u,v]=curveFor(pair,view,i);
    const d=`M${x} ${y} Q${cx} ${cy} ${u} ${v}`;
    const mx=(x+2*cx+u)*.25,my=(y+2*cy+v)*.25;
    const title='Connection between '+pointName(a)+' and '+pointName(b);
    hits.push(`<button type="button" class="joint ${isStudy(b)?'major':''}" data-point="${k}" style="--x:${100*mx/view.w}%;--y:${100*my/view.h}%" aria-label="${title}" ><span></span></button>`);
    return `<g class="strand ${isStudy(b)?'direct':'note-line'}" data-for="${k}"><path d="${d}" class="line"/>${view.opening?`<circle class="bead" r="4.1"><animateMotion path="${d}" dur="${7+i}s" begin="-${i*1.82}s" repeatCount="indefinite"/></circle>`:''}<path class="hit" data-point="${k}" d="${d}"/></g>`;
  }).join('');
  const projects=Object.entries(view.nodes).map(([k,xy])=>pointMarkup(k,xy,view)).join('');
  return `<svg class="weft" preserveAspectRatio="none" viewBox="0 0 ${view.w} ${view.h}" aria-hidden="true">${lines}</svg>${projects}${hits.join('')}`;
}

const figurePaths={
  timing:['delivery',2,'Move the delivery estimate'],
  purchase:['insurance',1,'Compare the buyers'],
  misses:['adaptive',1,'Edit the filter timeline'],
  gate:['harness',1,'Explore agent dependencies']
};
function storyJump(id){
  if(!has(figurePaths,id))return '';
  const [essay,figure,title]=figurePaths[id];
  return `<a class="open-study" href="#essay/${essay}/figure-${figure}">${title} ${icon('forward')}</a>`;
}
function choiceStory(id,full){
  if(!id)return full?'':storyIntro();
  const pair=connections[id],project=isStudy(id),obj=pair?infoFor(pair):id==='research'?cover.research:project?cases[id]:fieldIdeas[id];
  const kind=pair?'link':project?'project':obj.type;
  const header=pair?'Connection':project?pointName(id):kind==='question'?'Open question':'Discovery';
  const title=project?obj.question:obj.title,desc=project?obj.ownership:obj.body;
  const choices=pair||obj.related||incident(id,full).slice(0,2);
  const tag=full?'h2':'h1';
  const nextButton=k=>`<button data-jump="${k}">${tagIcon(isStudy(k)?'project':fieldIdeas[k].type)}${pointName(k)}${icon('forward')}</button>`;
  return `<div class="reading">
    <div class="return-row"><button type="button" class="go-back" data-back>${icon('back')} Back</button><button type="button" data-home>${icon('expand')} ${full?'Zoom out':'Overview'}</button></div>
    <div class="byline ${kind}">${kind==='link'?icon('link'):tagIcon(kind)}${header}${project?' · '+obj.badge:''}</div>
    <${tag}>${titleInk(title)}</${tag}>
    <p>${desc}</p>
    ${project?`<a href="${id==='research'?'#research':'#project/'+id}" class="open-study">Explore ${pointName(id)} ${icon('forward')}</a>`:storyJump(id)}
    <div class="adjoining">${choices.map(nextButton).join('')}</div>
  </div>`;
}
function mapSetup(full,id=''){
  const frame=main.querySelector('.cartography'),stage=frame.querySelector('.map-stage'),slot=frame.querySelector('.story-slot');
  const previous=(history.state?.trail||[]).filter(isPoint);
  if(!isPoint(id))id='';
  const limited=window.matchMedia('(prefers-reduced-motion: reduce)');
  const stageElements=()=>Array.from(stage.querySelectorAll('button[data-point]'));
  const midpoint=rect=>[rect.left+rect.width/2,rect.top+rect.height/2,rect.width];
  function arrange(animate=false,keyboard=false,origin=''){
    const from=new Map();
    if(animate&&!limited.matches){
      for(const el of stageElements())from.set(el.dataset.point,midpoint(el.getBoundingClientRect()));
    }
    stage.classList.remove('tracing');
    frame.classList.remove('suggest');
    frame.classList.toggle('examining',!!id);
    frame.classList.toggle('both',!!connections[id]);
    const view=layoutFor(full,id);
    slot.innerHTML=publicLinks(choiceStory(id,full));
    const bounds=view===frontPlate&&compactFront.matches?phoneFront:view;
    stage.style.aspectRatio=bounds.w+'/'+bounds.h;
    stage.innerHTML=drawBoard(view);
    if(from.size){
      // Keep the selected drawing in sight as its neighborhood comes into focus.
      const focus=from.get(id)||from.get(origin)||midpoint(stage.getBoundingClientRect());
      for(const el of stageElements()){
        const old=from.get(el.dataset.point);
        const [x,y,w]=midpoint(el.getBoundingClientRect());
        const [ox,oy,ow]=old||focus;
        const ratio=old?Math.min(2,Math.max(.45,ow/w)):.43;
        const dx=Math.max(-560,Math.min(560,(ox-x)*(old?1:.38)));
        const dy=Math.max(-400,Math.min(400,(oy-y)*(old?1:.38)));
        el.animate([{translate:dx+'px '+dy+'px',scale:String(ratio),opacity:old?1:0},{translate:'0 0',scale:'1',opacity:1}],
          {duration:495,easing:'cubic-bezier(.22,.8,.23,1)'});
      }
      stage.querySelector('.weft').animate([{opacity:0},{opacity:.1,offset:.36},{opacity:1}],{duration:545});
    }
    if(keyboard){
      const target=slot.querySelector('h1,h2')||stage.querySelector('button');
      if(!target.matches('button'))target.tabIndex=-1;
      target.focus({preventScroll:true});
    }
  }
  function shift(next,keyboard,remember=true){
    if(next&&!isPoint(next))return;
    if(remember&&id&&id!==next)previous.push(id);
    if(!next)previous.length=0;
    const old=id;id=next;
    const updated={...history.state,selected:id,trail:previous.slice(-32)};
    if(full)history.replaceState(updated,'','#map'+(id?'/'+id:''));
    else history.replaceState(updated,'');
    arrange(true,keyboard,old);
    const box=frame.getBoundingClientRect();
    if(box.top<0||window.matchMedia('(max-width: 780px)').matches)
      frame.scrollIntoView({block:'start',behavior:limited.matches?'instant':'smooth'});
  }
  function glow(key){
    const pair=connections[key]||[];
    stage.classList.toggle('tracing',!!key);
    const neighbors=key?(cover?cover.paths:frontLines.map(([k])=>k)).filter(k=>connections[k].includes(key)).flatMap(k=>connections[k]):[];
    if(fieldIdeas[key])neighbors.push(...fieldIdeas[key].related);
    frame.classList.toggle('suggest',!!pair.length);
    frame.querySelector('.line-title').textContent=pair.length?infoFor(pair).title:'';
    for(const el of stageElements()){
      const k=el.dataset.point;
      el.classList.toggle('aim',key===k||pair.includes(k));
      el.classList.toggle('neighbor',neighbors.includes(k));
    }
    for(const group of stage.querySelectorAll('.strand')){
      const k=group.dataset.for;
      group.classList.toggle('lit',k===key||connections[k].includes(key));
    }
  }
  const identify=t=>t.closest('[data-point]')?.dataset.point;
  stage.onpointerover=e=>{if(e.pointerType==='mouse')glow(identify(e.target))};
  stage.onpointerleave=()=>glow('');
  stage.onfocusin=e=>glow(identify(e.target));
  stage.onfocusout=()=>glow('');
  stage.onclick=e=>{
    const key=identify(e.target);
    if(key)shift(key===id?(previous.pop()||''):key,e.detail===0,key!==id);
  };
  slot.onclick=e=>{
    const b=e.target.closest('button');if(!b)return;
    if(b.hasAttribute('data-back'))shift(previous.pop()||'',e.detail===0,false);
    else if(b.hasAttribute('data-home'))shift('',e.detail===0,false);
    else if(b.dataset.jump)shift(b.dataset.jump,e.detail===0);
  };
  frame.onkeydown=e=>{
    if(e.key==='Escape'&&id){e.preventDefault();shift(previous.pop()||'',true,false)}
  };
  if(!full){
    frame.querySelector('[data-curious]').onclick=e=>{
      const keys=cover?.projects||Object.keys(frontPlate.nodes);
      shift(keys[Math.floor(Math.random()*keys.length)],e.detail===0);
    };
  }
  frame.reflow=()=>arrange();
  arrange();
}
