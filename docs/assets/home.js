function storyIntro(){
  return `<div class="signature">
    <h1>I’m <em>Raza.<svg aria-hidden="true" viewBox="0 0 301 24" preserveAspectRatio="none"><path d="M4 20 Q140 -9 293 12M29 21 Q162 1 243 16"/></svg></em></h1>
    <p>I founded <a class="founder" href="#project/archeode">Archeode</a> and previously led product at <a class="founder" href="#project/shape">SHAPE Global</a>.</p>
    <p>I build software and run experiments to understand how people and machines make decisions. Sometimes that means building AI agents. Sometimes it means simulating an entire city.</p>
    <div class="shortcuts"><a href="#work">Explore my work ${icon('forward')}</a><a href="#writing">Read my writing ${icon('forward')}</a></div>
  </div>`;
}

// The same question leads into an experiment, whichever project is open.
const experiments={
  shape:{
    question:'Same score, two very different teams',
    context:'At SHAPE, I designed scoring and privacy rules for surveys we validated across thousands of employees. Try splitting these eight replies down the middle. The manager sees the same average.',
    prompt:'Move the slider. Watch the average.'
  },
  employee:{
    question:'The release check my agent missed',
    context:'In a two-week simulation, my QA agent caught eight of nine requests. A release check failed for 18 hours without a ticket. Its name was missing from the list the agent watched.',
    prompt:'Include the release gate. What changes on day eight?'
  },
  adaptive:{
    question:'Who decides what gets blurred?',
    context:'I built a video player that lets viewers edit a model’s predictions. Here the model marks a road sign a second before it appears. The viewer can change the timing or leave the scene alone.',
    prompt:'Try starting the blur at three seconds.'
  }
};
function activeExperiment(){
  const id=history.state?.experiment;
  return Object.hasOwn(experiments,id)?id:'shape';
}
function experimentPanel(id){
  const current=experiments[id];
  const other=Object.keys(experiments).filter(key=>key!==id);
  return `<div class="show-grid">
      <div class="show-bio">
        ${texture(work[id].name)}
        <h3 id="active-question" tabindex="-1">${current.question}</h3>
        <p>${current.context}</p>
        <a class="text-link" href="#project/${id}">Explore ${work[id].name} ${icon('forward')}</a>
      </div>
      <div class="trial"><p class="trial-note">${current.prompt}</p>
        <div class="demo-sheet">${renderDemo(id)}</div>
      </div>
    </div>
    <div class="more-work" role="group" aria-label="Try another experiment">
      ${other.map(key=>`<button type="button" class="link-project" data-experiment="${key}" aria-controls="experiment-panel">
        ${plate(key)}<span><span class="experiment-name">${work[key].name}</span><span class="experiment-title">${experiments[key].question}</span></span>${icon('forward')}
      </button>`).join('')}
    </div>`;
}
function homeExperiments(){
  return `<section class="spotlight section" aria-labelledby="try-experiment">
    <div class="split-line"><h2 id="try-experiment">Try an experiment</h2>
      <a class="text-link" href="#writing/experiments">All experiments ${icon('forward')}</a></div>
    <div id="experiment-panel">${experimentPanel(activeExperiment())}</div>
  </section>`;
}
function setupHomeExperiments(){
  const panel=$('#experiment-panel');
  panel.onclick=e=>{
    const id=e.target.closest('[data-experiment]')?.dataset.experiment;
    if(!Object.hasOwn(experiments,id))return;
    history.replaceState({...history.state,experiment:id},'');
    panel.innerHTML=publicLinks(experimentPanel(id));
    setupDemos();
    panel.querySelector('#active-question').focus({preventScroll:true});
    const section=panel.closest('.spotlight');
    if(section.getBoundingClientRect().top<0){
      section.scrollIntoView({block:'start',behavior:window.matchMedia('(prefers-reduced-motion: reduce)').matches?'instant':'smooth'});
    }
  };
}
