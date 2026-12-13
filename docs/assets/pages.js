const pathsOrder=Object.keys(paths);
const roleOptions={product:'Product',fde:'FDE',ml:'ML research'};
const texture=(text)=>'<span class="eyebrow">'+text+'</span>';
function projectTools(id){
  return '<div class="actions">'+work[id].links.map(([title,url],n)=>crossLink(url,title,n?'btn':'btn solid')).join('')+'</div>';
}
function linkedProject(id,base='',origin=''){
  const p=work[id],c=cases[id];
  return `<a class="link-project" href="#project/${id}${origin?'/'+origin:''}">${plate(id)}<div><span class="link-title">${p.name}</span><p>${base?connection(base,id):p.summary}</p></div>${icon('right')}</a>`;
}
function homePage(){
  const [lead,...more]=fieldNotes.slice(0,4);
  return `${mapFrame(false)}
  <section class="section current-notes">
    <div class="split-line"><h2>Field notes</h2><a class="text-link" href="#writing/notes">All notes ${icon('forward')}</a></div>
    <div class="note-spread">
      <a class="lead-note" href="#note/${lead.id}">
        ${texture(work[lead.project].name+' · '+lead.kind)}
        <h3>${lead.title}</h3>
        <p>${lead.excerpt}</p>
        <span class="pen-line">${lead.marginalia} ${icon('forward')}</span>
      </a>
      <div class="other-notes">${more.map(n=>`<a href="#note/${n.id}">${plate(n.project)}
        <span><span class="entry-caption">${n.kind} · ${work[n.project].name}</span>
        <span class="note-name">${n.title}</span></span>${icon('forward')}</a>`).join('')}</div>
    </div>
  </section>
  ${homeExperiments()}
  <section class="notes section">
    <div class="split-line"><h2>Selected writing</h2><a href="#writing" class="text-link">All writing ${icon('forward')}</a></div>
    <div class="reading-pair"><a class="personal-essay" href="#essay/personas">
      ${texture('From the archive · March 2025')}
      <h3>Two paths to class.<br>One always drew a crowd.</h3>
      <p>At LUMS I kept wondering why people chose one of two almost identical paths. Years later I gave 300 simulated readers a choice of their own.</p><span class="text-link">Read the essay ${icon('forward')}</span></a>
      <div class="recent">${ESSAYS.filter(p=>p.id!=='personas').slice(0,3).map(p=>postRow(p,true)).join('')}</div>
    </div>
  </section>
  <section class="correspondence section">
    <h2>Compare notes</h2>
    <p>For MeshLM, I’m collecting examples of instructions that should expire. What’s one thing you’d tell an assistant on your phone that it should forget by the time you open your laptop?</p>
    <a class="text-link" href="mailto:razahashmi93@gmail.com?subject=MeshLM%20and%20memory">Send an example ${icon('mail')}</a>
  </section>`;
}
function projectHighlights(id){
  if(id==='shape'){
    const roles=[
      ['Technical & Data Analyst','Oct 2017 – Sep 2019','Ran early client deployments and defined how survey answers flowed into reports.'],
      ['Product Innovation Manager','Sep 2019 – May 2021','Designed a scoring method that could distinguish agreement from a split vote.'],
      ['Technical Product Lead','May 2021 – Jun 2023','Designed privacy rules and led work on reporting permissions.'],
      ['Head of Product','Jul 2023 – Aug 2025','Led engineering, design and QA as we expanded reporting across regions.']
    ];
    return `<section class="career" aria-label="My roles at SHAPE Global"><ol>
      ${roles.map(([role,dates,detail])=>`<li><span>${dates}</span><h2>${role}</h2><p>${detail}</p></li>`).join('')}
    </ol></section>`;
  }
  if(id==='archeode')return `<figure id="walkthrough" class="walkthrough">
    <figcaption><h2>One click, two conflicting rules</h2><span>Sample checkout project · 46 seconds · Silent</span></figcaption>
    <video id="checkout-film" controls playsinline preload="metadata" aria-label="Archeode product walkthrough" aria-describedby="checkout-story" poster="/images/archeode-checkout.webp"
      src="/files/archeode-checkout.mp4" width="1920" height="1080">
      <a href="/files/archeode-checkout.mp4">Open the walkthrough</a>
    </video>
    <div class="chapters" role="group" aria-label="Play from a chapter" hidden>
      ${[[0,'Product map'],[15,'Inspect checkout'],[23,'Propose a change'],[30,'Review the conflict']].map(([t,label])=>
        `<button type="button" data-seek="${t}" aria-controls="checkout-film"><span>0:${String(t).padStart(2,'0')}</span> ${label}</button>`).join('')}
    </div>
    <details id="checkout-story"><summary>Read the walkthrough</summary>
      <p>The map connects Hosted Checkout to saved cards and authentication. When a source changes, Archeode preserves the team’s description of the feature and marks the discrepancy for review.</p>
      <p>I propose letting returning customers pay with a saved card in one click. The review finds two blockers. One is a conflict between the documents about when buyers need extra verification. The plan links to the sources and asks the team to resolve the conflict before approval.</p>
    </details>
  </figure>`;
  if(id==='harness')return `<section class="finding" aria-label="AgentDojo benchmark">
    <div><div class="eyebrow">Qwen 3.5 9B · AgentDojo</div><h2>6 of 16</h2><p>tasks completed safely, with or without Harness</p></div>
    <div><h3>What the score missed</h3>
      <p>In a December test, Qwen followed a hidden instruction in three cases without Harness and none with it. Yet in both runs it completed just six requests without also following the hidden instruction.</p>
      <p>On eight ordinary tasks with no hidden instructions, completions fell from <strong>five to two</strong>. Which checks could I relax?</p>
      <a class="text-link" href="#essay/harness">Compare the December experiments ${icon('forward')}</a>
    </div></section>`;
  if(id==='adaptive')return `<section class="finding" aria-label="Adaptive Censor evaluation">
    <div><div class="eyebrow">Experiment · 42 clips</div><h2>44.8% less</h2><p>time blurred by mistake in a test of the nudity filter</p></div>
    <div><h3>Nine clean clips still got blurred</h3>
      <p>I tested a second check on the regions the detector flagged. Incorrect blur fell from <strong>31.8 to 17.6 seconds</strong>. Both versions blurred 9 of 39 clean clips and caught just <strong>31.9%</strong> of the time reviewers marked.</p>
      <p>The 42 development clips contained just three labeled events across two titles. I left the experimental check <strong>off in the public preview</strong>.</p>
      ${crossLink('https://github.com/razahashmi/Adaptive-Censor/blob/main/LIMITATIONS.md','Read the evaluation limits ↗')}
    </div></section>`;
  return '';
}
function setupWalkthrough(){
  const video=document.querySelector('#walkthrough video');
  if(!video)return;
  const chapters=document.querySelector('#walkthrough .chapters');
  chapters.hidden=false;
  function playAt(t){
    video.currentTime=t;
    video.play().catch(()=>video.focus());
  }
  chapters.onclick=e=>{
    const jump=e.target.closest('[data-seek]');
    if(jump)playAt(Number(jump.dataset.seek));
  };
  document.querySelector('a[href="#walkthrough"]').onclick=()=>playAt(0);
}
function contribution(id){
  const mail=(subject,label)=>crossLink('mailto:razahashmi93@gmail.com?subject='+encodeURIComponent(subject),label+' '+icon('mail'));
  let body='';
  if(id==='adaptive')body=`<div><h2>Try a clean Windows install</h2>
    <p>Use the CPU preview on a clean Windows machine with Python 3.13. Run the controls demo and restart the player. Tell me your Windows version, setup time and the first step that gave you trouble.</p>
    <div class="actions">${crossLink('https://github.com/razahashmi/Adaptive-Censor/releases/tag/v0.3.0-preview.1','Windows preview ↗')}${mail('Adaptive Censor installation report','Send a report')}</div></div>
    <div><h2>Test without a mouse</h2>
    <p>With a keyboard and screen reader, import a clip, change a rule and report a mistake. Where did focus disappear or a control go unannounced?</p>
    ${crossLink('https://github.com/razahashmi/Adaptive-Censor/blob/main/docs/STARTER_TASKS.md','Browse starter tasks on GitHub ↗')}</div>`;
  if(id==='harness')body=`<div><h2>Give the agent a harder case</h2>
    <p>Describe a fictional approval where a record changes midway through. Which action should stop, and which action should still go ahead? Leave out customer data.</p>
    ${mail('A test case for Harness Ultra','Suggest a scenario')}</div>`;
  if(id==='employee')body=`<div><h2>What would stop a release on your team?</h2>
    <p>Give me two examples of a failed check. In one, the agent should interrupt someone immediately. In the other, it should wait. Tell me which detail changes your decision. Made-up examples are welcome.</p>
    ${mail('Release checks for Employee Harness','Send a pair of examples')}</div>`;
  if(!body)return '';
  return `<section id="contribute" class="contribute" aria-label="Collaborate on ${work[id].name}">
    <div class="eyebrow">Work with me</div><div class="asks">${body}</div></section>`;
}
function caseEvidence(id){
  if(id==='shape')return `<section class="shape-proof" aria-labelledby="shape-scale">
    <h2 id="shape-scale">What changed at SHAPE</h2>
    <div><h3>For employees</h3><p>As soon as an employee finished the survey, they received a private report with 60+ report cards.</p></div>
    <div><h3>For managers</h3><p>A manager could compare teams across regions. We withheld breakdowns that risked identifying an individual.</p></div>
    <div><h3>For the business</h3><p>I packaged scoring and privacy features into premium plans that helped us win enterprise contracts.</p></div>
  </section>`;
  const n=fieldNotes.find(n=>n.project===id);
  return n?`<a class="aside-note" href="#note/${n.id}"><span>${n.kind}</span> ${n.title} ${icon('forward')}</a>`:'';
}
function workRow(id,filter){
  const p=work[id],c=cases[id];
  return `<a href="#project/${id}${filter?'/'+filter:''}" class="entry">${plate(id)}
    <div><h2>${p.name}</h2><p>${c.ownership}</p></div>
    <div class="entry-info"><b>${c.badge}</b><span>${c.context}</span></div>
    ${icon('right')}</a>`;
}
function workPage(filter){
  const path=paths[filter],ids=path?.ids||(filter==='open'?openIds:allIds);
  const options={'':'All projects',...roleOptions,open:'Open source'};
  const intentions={product:'At SHAPE Global I led product for employee surveys. Now I’m building Archeode to help teams trace why they made a decision.',fde:'I turn the checks a team makes before a release into rules an AI agent can follow. Then I test which mistakes still slip through.',ml:'For Adaptive Censor, I checked its predictions scene by scene. For Infinite City, I compared simulated trips with travel surveys.'};
  return `<section class="work-page narrow-page"><div class="split-line"><h1>Work</h1>
    <a href="#map" class="text-link">${icon('net')} Curiosity map</a></div>
    <nav class="filters" aria-label="Project filters">${Object.entries(options).map(([key,text])=>`<a href="#work${key?'/'+key:''}" ${filter===key?'aria-current="page"':''}>${text}</a>`).join('')}</nav>
    ${path?`<div class="intro-role"><h2>${filter==='fde'?'Forward-deployed engineering':path.tag}</h2><p>${intentions[filter]}</p>${filter==='ml'?'<a class="text-link" href="#research">Research and publications ↗</a>':''}</div>`:''}
    <div class="project-list">${ids.map(id=>workRow(id,filter)).join('')}</div>
    <div class="end-links"><a class="text-link" href="#turns">${tagIcon('discovery')} What changed my mind</a>
    <a class="btn" href="/files/RESUME_Raza_Hashmi.pdf" download="Raza-Hashmi-CV.pdf">${icon('download')} Download CV</a></div>
  </section>`;
}
function projectPage(id,filter){
  const p=work[id],c=cases[id],path=paths[filter],back=filter?'#work/'+filter:'#work';
  const next=path?.ids.includes(id)?path.ids[path.ids.indexOf(id)+1]:undefined,turn=c.turning?corrections[c.turning]:null;
  const more=Array.from(new Set([next,...c.stems].filter(Boolean))).slice(0,2);
  return `<article class="case-page narrow-page">
   <nav class="crumbs"><a href="${back}">${icon('back')} ${path?.tag||(filter==='open'?'Open source':'All work')}</a>
    <a href="#map/${id}">${icon('net')} Show on map</a></nav>
   <header class="case-head"><div>${texture(p.name+' · '+c.badge)}<h1>${titleInk(c.question)}</h1>
    <p>${c.intro||c.ownership}</p>${projectTools(id)}</div>${plate(id)}</header>
    ${projectHighlights(id)}
    <div class="case-story"><aside><h2>${p.name}</h2><p>${c.context}</p>
      <a class="text-link" href="mailto:razahashmi93@gmail.com?subject=${encodeURIComponent(p.name)}">Discuss this project</a>
    </aside><div class="case-body">
    <p>${c.record}</p>
    ${id==='archeode'?'':renderDemo(id)}
    <p>${c.consequence}</p>
    ${turn&&id!=='shape'?`<div class="case-aside">${texture(tagIcon('discovery')+' What changed my mind')}<h3>${turn[0]}</h3><p>${turn[1]}</p></div>`:''}
    </div></div>
    ${contribution(id)}${caseEvidence(id)}${ideaFootnote(id)}<div class="case-links"><h2>${path&&next?'Continue in '+path.title.toLowerCase():'Related projects'}</h2>${more.map(x=>linkedProject(x,id,x===next?filter:'')).join('')}</div>
   </article>`;
}
function turnsPage(){
  return `<section class="narrow-page turns">
   <a class="text-link" href="#map">${icon('net')} Curiosity map</a><h1>What changed my mind</h1>
   <p class="lede">Four assumptions, and the observations that made me reconsider them.</p>
   ${Object.entries(roseKeys).map(([key,id])=>`<article class="takeaway">${plate(id)}<div>${texture(tagIcon('discovery')+work[id].name)}<h2>${corrections[key][0]}</h2>
    <p><b>I thought</b> ${turns[key].before.charAt(0).toLowerCase().replace(/^i$/,'I')+turns[key].before.slice(1)}</p><p>${corrections[key][1]}</p>
    <a class="text-link" href="#project/${id}">Explore ${work[id].name}</a></div></article>`).join('')}
   </section>`;
}
function aboutPage(){
  const dates=[
    ['2025 to present','Founder, Archeode','I’m building a way to recover the reasoning behind product changes.','archeode'],
    ['2024–2025','Product Manager, World Flourishing Organization','I helped design a global assessment framework for organizational health.'],
    ['2017–2025','SHAPE Global','I started as a technical and data analyst, then became Product Innovation Manager and Technical Product Lead. I served as Head of Product from July 2023 to August 2025.','shape'],
    ['2012–2016','Economics, LUMS','My curiosity about how people make decisions started here.','personas']
  ];
  return `<section class="narrow-page about-page">
   <div class="profile"><div><h1>How I got here</h1>
    <p>At university there were two paths to my lecture hall. Same distance, same view. One of them almost always drew a bigger crowd. I used to spend the walk wondering why.</p>
    <p>I’ve been following variations of that question ever since, through <a href="#project/shape">employee surveys</a>, <a href="#essay/personas">300 simulated readers</a> and <a href="#essay/city">a city you can walk through</a>.</p></div>
    <img src="/images/profile.jpeg" alt="Raza Hashmi"></div>
   <h2>Where I’ve worked and studied</h2>
   ${dates.map(([years,title,desc,id])=>`<div class="timeline-line"><span class="meta">${years}</span><div><h3>${id?'<a href="#project/'+id+'">'+title+'</a>':title}</h3><p>${desc}</p></div></div>`).join('')}
   <div class="contact"><h2>Working together</h2><p>You can <a href="/project/adaptive/#contribute">test Adaptive Censor with a screen reader</a> or <a href="/project/harness/#contribute">suggest a decision for Harness Ultra to check</a>. I’d also love to hear about a product decision you’re struggling to reconstruct.</p>
   <div class="actions"><a class="btn solid" href="mailto:razahashmi93@gmail.com">${icon('mail')} Email me</a>
   <a class="btn" href="/files/RESUME_Raza_Hashmi.pdf" download="Raza-Hashmi-CV.pdf">${icon('download')} Download CV</a></div></div>
  </section>`;
}
