// Generate standalone documents using the same templates that power the interactive views.
'use strict';
const fs = require('node:fs');
const path = require('node:path');
const vm = require('node:vm');
const { createHash } = require('node:crypto');
const { execFileSync } = require('node:child_process');
const origin = 'https://razahashmi.github.io';
const out = path.resolve(__dirname, '../docs');
execFileSync(process.env.PYTHON || 'python', ['-B', path.join(__dirname, 'build_essays.py')], {stdio:'inherit'});
const read = file => fs.readFileSync(path.join(out, file), 'utf8').replaceAll('\r\n', '\n');
const layout = fs.readFileSync(path.join(__dirname, 'layout.html'), 'utf8').replaceAll('\r\n', '\n');
const context = vm.createContext({
  URL, history:{state:null}, document:{querySelector:()=>null},
  matchMedia:()=>({matches:false}), localStorage:{getItem:()=>null}
});
context.window = context;
for (const [, file] of layout.matchAll(/<script defer src="(\/assets\/[^"]+)"/g)) {
  if (!file.endsWith('/start.js')) vm.runInContext(read(file),context,{filename:file});
}
const {work, cases, paths, fieldNotes, safe, essays, link, urls} = vm.runInContext(
  '({work,cases,paths,fieldNotes,safe,essays:ESSAYS,link:publicUrl,urls:publicLinks})', context);
const contents = new Map();
const escaped = value => safe(value).replaceAll("'",'&apos;');
function write(url, text) {
  if (!/^\/[\w.\/-]*$/.test(url) || url.includes('..')) throw Error('Invalid path '+url);
  const file = path.join(out, url.endsWith('/') ? url+'index.html' : url);
  if (contents.has(file)) throw Error('Duplicate path '+file);
  contents.set(file, text.replace(/[ \t]+$/gm,'').trimEnd()+'\n');
}
const versions = new Map();
function version(_, file) {
  if (!versions.has(file)) {
    const data = file.endsWith('.pdf') ? fs.readFileSync(path.join(out,file)) : read(file);
    versions.set(file,createHash('sha256').update(data).digest('hex').slice(0,10));
  }
  return '"'+file+'?v='+versions.get(file)+'"';
}
const indexed = new Map();
const wordmark = 'Raza Hashmi';
function page(ref,title,description,content,options={}) {
  const [type,key=''] = ref.split('/');
  const url = options.path || link(ref);
  const active = ({essay:'writing',note:'writing',project:'work',turns:'map'})[type] || type;
  const heading = type==='home' ? wordmark+' · '+title : title+' · '+wordmark;
  const image = content.match(/<img [^>]*src="(\/images\/[^"]+)"/)?.[1] || '/images/profile.jpeg';
  const meta = [
    '<title>'+safe(heading)+'</title>',
    '<meta name="description" content="'+safe(description)+'">',
    '<meta name="author" content="Raza Hashmi">',
    '<link rel="canonical" href="'+origin+url+'">',
    '<meta property="og:type" content="'+(options.article?'article':'website')+'">',
    '<meta property="og:title" content="'+safe(heading)+'">',
    '<meta property="og:description" content="'+safe(description)+'">',
    '<meta property="og:url" content="'+origin+url+'">',
    '<meta property="og:site_name" content="Raza Hashmi">',
    '<meta property="og:image" content="'+origin+image+'">',
    '<meta name="twitter:card" content="summary">',
  ];
  if (options.noindex) meta.push('<meta name="robots" content="noindex">');
  else indexed.set(url,title);
  if (options.article) meta.push('<meta property="article:published_time" content="'+options.article+'T00:00:00+05:00">');
  if (options.updated) meta.push('<meta property="article:modified_time" content="'+options.updated+'T00:00:00+05:00">');
  if (['home','map'].includes(type)) {
    const stage=vm.runInContext('drawBoard(layoutFor('+(type==='map')+', ""))',context);
    content=content.replace('aria-label="Choose a project, question, discovery or connecting line"></div>',
      ()=>'aria-label="Choose a project, question, discovery or connecting line">'+stage+'</div>');
  }
  let counter=0;
  content=content.replace(/<figure class="rd-figure/g,()=>'<figure id="figure-'+(++counter)+'" class="rd-figure');
  const html=layout.replace('<!-- metadata -->',()=>meta.join('\n  '))
    .replace('<body>', '<body data-page="'+type+'" data-key="'+key+'">')
    .replace('href="#'+active+'"', 'href="#'+active+'" aria-current="page"')
    .replace('<!-- content -->',()=>content)
    .replace(/"(\/assets\/[\w.-]+\.(?:js|css)|\/files\/RESUME_Raza_Hashmi\.pdf)"/g,version);
  write(url,urls(html));
}

page('home','Field notes','I founded Archeode and previously led product at SHAPE Global. I build software and run experiments to understand how people and machines make decisions.',context.homePage());
page('about','About','My path from economics at LUMS to leading product at SHAPE Global and founding Archeode.',context.aboutPage());
page('map','Curiosity map','Follow the links between projects, questions and discoveries, from employee surveys to simulated cities.',context.fullMapPage());
page('turns','What changed my mind','Four assumptions and the observations that made me reconsider them.',context.turnsPage());
page('research','Research','How much can a classifier see in the background of a photograph? Our object recognition study at the ICLR 2022 CSS Workshop.',context.researchPage());
for(const filter of ['', ...Object.keys(paths), 'open']){
  const name=filter==='open'?'Open source':paths[filter]?.title;
  page('work'+(filter?'/'+filter:''), name?name+' · Work':'Work',
    'Explore my work on product decisions, AI agents, machine learning and behavioral simulations.',context.workPage(filter));
}
for(const [key,c] of Object.entries(cases)){
  page('project/'+key,work[key].name,c.ownership,context.projectPage(key,''));
}
for(const key of ['','essays','experiments','notes','saved']){
  const label=key?key[0].toUpperCase()+key.slice(1):'Writing';
  page('writing'+(key?'/'+key:''),label,'Essays, interactive experiments and short notes about the decisions people and machines make.',context.writingPage(key||'all'),{noindex:key==='saved'});
}
const feedItems=[];
for(const post of [...fieldNotes,...essays]){
  if(post.draft || !post.date) throw Error('Unpublished item in release');
  const ref=(post.note?'note/':'essay/')+post.id;
  page(ref,post.title,post.excerpt,context.essayPage(post),{article:post.date,updated:post.updated});
  const url=origin+link(ref);
  const date=new Date(post.date+'T12:00:00+05:00').toUTCString();
  feedItems.push('<item><title>'+escaped(post.title)+'</title><link>'+url+'</link><guid>'+url+'</guid><pubDate>'+date+'</pubDate><description>'+escaped(post.excerpt)+'</description></item>');
}
page('missing','Page not found','Find my current work and writing.',
  '<section class="narrow-page"><h1>Page not found</h1><p>Try the <a class="text-link" href="#writing">writing archive</a> or <a class="text-link" href="#work">explore my projects</a>.</p></section>',
  {path:'/404.html',noindex:true});

function redirect(from,to){
  if(!indexed.has(to))throw Error('Missing redirect target '+to);
  write(from,'<!doctype html>\n<html lang="en"><head><meta charset="utf-8"><title>'+safe(indexed.get(to))+' · Raza Hashmi</title>'+
    '<meta name="robots" content="noindex"><link rel="canonical" href="'+origin+to+'">'+
    '<meta http-equiv="refresh" content="0; url='+to+'"></head><body><a href="'+to+'">Continue to '+safe(indexed.get(to))+'</a></body></html>');
}
const previous = {
  '/writing/':['/year-archive/','/posts/','/blog/','/wordpress/blog-posts/','/categories/','/tags/','/posts/2025/10/holographic-brain/','/FI/2025-10-03-ideas-2/'],
  '/about/':['/about.html','/cv/','/resume/','/resume.html'],
  '/work/':['/projects/','/portfolio/','/collection-archive/'],
  '/research/':['/publications/','/publications/2022-04-29-object-recognition-with-backgrounds/','/talks/','/FI/2020-11-04-ideas-1/'],
  '/map/':['/sitemap/','/page-archive/'],
  [link('essay/valet')]:['/posts/2022/04/blog-post-1/'],
  [link('essay/imposter')]:['/posts/2024/02/blog-post/'],
  [link('essay/trolley')]:['/posts/2025/06/blog-post-2/']
};
for(const [to,from] of Object.entries(previous))for(const source of from)redirect(source,to);
const xml='<?xml version="1.0" encoding="UTF-8"?>\n';
write('/feed.xml',xml+'<rss version="2.0" xmlns:atom="http://www.w3.org/2005/Atom"><channel>\n'+
  '<title>Raza Hashmi · Writing</title><link>'+origin+'/writing/</link><description>Essays, experiments and notes</description>\n'+
  '<atom:link href="'+origin+'/feed.xml" rel="self" type="application/rss+xml"/>\n'+feedItems.join('\n')+'\n</channel></rss>');
write('/sitemap.xml',xml+'<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n'+
  Array.from(indexed.keys(),url=>'<url><loc>'+origin+url+'</loc></url>').join('\n')+'\n</urlset>');
write('/robots.txt','User-agent: *\nAllow: /\nSitemap: '+origin+'/sitemap.xml');
for(const [file,text] of contents){
  fs.mkdirSync(path.dirname(file),{recursive:true});
  fs.writeFileSync(file,text);
}
console.log('Built',indexed.size,'indexable pages and',feedItems.length,'feed entries in docs/');
