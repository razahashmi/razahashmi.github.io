document.querySelectorAll('[data-icon]').forEach(el=>el.innerHTML=icon(el.dataset.icon));
const menuButton=$('#menu'),navigation=$('#navigation'),theme=$('#theme');
const palette=$('#palette'), inkButtons=palette.querySelectorAll('button');
function selectInk(ink){
  document.documentElement.dataset.ink=ink;
  for(const button of inkButtons)button.setAttribute('aria-pressed',button.dataset.ink===ink);
}
function closePalette(){
  palette.open=false;
  palette.querySelector('summary').focus({preventScroll:true});
}
selectInk(document.documentElement.dataset.ink||'wine');
for(const button of inkButtons)button.onclick=()=>{
  selectInk(button.dataset.ink);
  try{localStorage.setItem('rh-ink-v6',button.dataset.ink)}catch{}
  closePalette();
};
document.addEventListener('focusin',e=>{if(!palette.contains(e.target))palette.open=false});
function toggleMenu(open=false){
  navigation.classList.toggle('open',open);
  menuButton.setAttribute('aria-expanded',open);
  menuButton.innerHTML=icon(open?'close':'menu');
}
function showTheme(){
  const night=document.documentElement.dataset.theme==='dark';
  theme.innerHTML=icon(night?'sun':'moon');
  theme.title=night?'Use light theme':'Use dark theme';
  theme.setAttribute('aria-label',theme.title);
}
theme.onclick=()=>{
  document.documentElement.dataset.theme=document.documentElement.dataset.theme==='dark'?'light':'dark';
  try{localStorage.setItem('rh-theme',document.documentElement.dataset.theme)}catch{}
  showTheme();
};
menuButton.onclick=()=>toggleMenu(!navigation.classList.contains('open'));
document.addEventListener('click',e=>{
  if(!e.composedPath().includes(palette))palette.open=false;
  if(!e.composedPath().includes(menuButton))toggleMenu(false);
});
document.addEventListener('keydown',e=>{
  if(e.key==='Escape'&&palette.open)closePalette();
  if(e.key==='Escape'&&navigation.classList.contains('open')){toggleMenu();menuButton.focus()}
});
showTheme();

const {page,key}=document.body.dataset;
if(page==='home'){
  mapSetup(false,history.state?.selected||'');
  if(history.state?.experiment)$('#experiment-panel').innerHTML=publicLinks(experimentPanel(activeExperiment()));
  setupHomeExperiments();
}
if(page==='map'){
  const openMap=()=>mapSetup(true,location.hash.split('/')[1]||'');
  openMap();
  addEventListener('hashchange',openMap);
}
if(page==='home'||page==='map'){
  for(const breakpoint of [portraitMap,compactFront]){
    breakpoint.addEventListener('change',()=>main.querySelector('.cartography').reflow());
  }
}
if(page==='project'){
  const from=new URLSearchParams(location.search).get('from');
  if(from==='open'||Object.hasOwn(paths,from)){
    main.innerHTML=publicLinks(projectPage(key,from));
  }
  if(key==='archeode')setupWalkthrough();
}
if(page==='research')setupResearch();
if(page==='writing'||page==='essay'||page==='note'){
  function activateReader(){
    if(page==='writing')main.innerHTML=publicLinks(writingPage(key));
    else {
      const post=page==='note'?noteFor(key):essayFor(key);
      main.innerHTML=publicLinks(essayPage(post));
      main.querySelectorAll('.rd-figure').forEach((figure,i)=>figure.id='figure-'+(i+1));
    }
    setupReader(page==='note'?'essay':page,key);
  }
  activateReader();
  if(/^#figure-[0-9]+$/.test(location.hash)){
    document.fonts.ready.then(()=>document.getElementById(location.hash.slice(1))?.scrollIntoView());
  }
  addEventListener('pageshow',event=>{
    if(event.persisted && page==='writing')location.reload();
  });
}
setupDemos();
