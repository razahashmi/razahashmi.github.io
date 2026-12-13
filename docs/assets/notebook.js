// Newest notes first. Issue numbers remain stable when new notes are added at the top.
const fieldNotes=[
  {
    id:'this-once',project:'mesh',kind:'Open question',title:'“Keep it short” has an expiry date',
    excerpt:'A rushed reply on my phone is a poor reason to shorten tomorrow’s research summary.',
    paragraphs:[
      'Imagine I’m in a lift, trying to get a reply out before the doors open. I tell the assistant on my phone to keep it short.',
      'The next morning I open my laptop and ask it to walk me through a paper. If it gives me three bullet points, it has remembered exactly what I said.',
      'I’m rebuilding MeshLM around an agent that learns across devices. One thing I haven’t settled is when a correction should travel with me. I’d like to try a version where the memory is visible next to the answer, with a way to narrow it to this conversation.',
      'Even then, I have to notice the missing detail before I know to look.'
    ], marginalia:'A preference for now, or for next time?', connection:'feedback'
  },
  {
    id:'five-missing',project:'unscroll',kind:'Design note',title:'The five posts I didn’t get to read',
    excerpt:'A finite feed gets much harder to design once you add a button for everything it left out.',
    paragraphs:[
      'In the example I use for Unscroll, the reader gets three things to read. A small line underneath says “38 filtered.” I suspect I’d click that first.',
      'Twenty-two were duplicates. Eleven fell below the quality cutoff. The other five were good enough to get in. Something else just ranked higher.',
      'I want a way to inspect those five. But give me a button that opens every post the ranking discarded and I’ve built a perfectly serviceable feed again.',
      'Once a week, Unscroll lets me inspect five items sampled from everything it filtered out. The thing I still want to measure is how often I’d swap one of those stories for something I actually got.'
    ], marginalia:'The feed can sneak back in through the footer.', connection:'attention'
  },
  {
    id:'drivers',project:'city',kind:'Failed attempt',title:'The city where every car owner drove',
    excerpt:'I improved public transport in my simulation. The share of trips by car stayed exactly the same.',
    paragraphs:[
      'The first version of Infinite City had a remarkable population of drivers. No matter how much better I made public transport, none of them switched.',
      'The reason was sitting in the rule I’d given them. If they owned a car, they drove. A faster train could improve a commuter’s journey only if they were already on it.',
      'I changed the simulator so that residents compare the cost of each trip. One of the tests now asks whether a transit upgrade gets any car owners onto public transport.',
      'A plausible average travel time would have passed in both versions.'
    ], marginalia:'My first model had made the decision for them.', connection:'city~personas',essay:'city'
  },
  {
    id:'five-minutes',project:'archeode',kind:'Working example',title:'The missing five minutes',
    excerpt:'A cancellation policy can change in three places on three different days.',
    paragraphs:[
      'Here’s a small example of the problem I’m working on at Archeode. A help page says you have fifteen minutes to cancel an order. The kitchen starts cooking after ten. An engineer changes checkout to match the kitchen.',
      'Twelve minutes after you order, the button is gone. The help page still says it should be there.',
      'I can find both numbers with a search. What I want to recover is the agreement with the kitchen. That tells me why the engineer chose ten, and what we’d need to revisit if we wanted to give you fifteen.',
      'In the example below, try both deadlines. The list of things that need fixing changes with the decision.'
    ],marginalia:'The agreement matters more than the latest edit.',connection:'shape~archeode',demo:true
  }
].map((n,index,notes)=>({...n,note:true,issue:notes.length-index,date:'2026-12-13',minutes:1,tags:[work[n.project].name,n.kind,'Notes'],
  body:n.paragraphs.map(p=>'<p>'+safe(p)+'</p>').join('')+(n.demo?renderDemo('archeode'):'')}));
const noteFor=id=>fieldNotes.find(n=>n.id===id);

// Factual case headlines are shared by the map and the project pages.
const caseHeadlines={
  shape:'Averages can hide a divided team',
  archeode:'Every product decision leaves a trail',
  harness:'An agent’s answer can go stale',
  employee:'A failed release check went unnoticed for 18 hours',
  adaptive:'The viewer gets the final cut',
  unscroll:'A daily feed with a last item',
  city:'The city keeps moving when you look away',
  delivery:'Twelve seconds became five minutes at checkout',
  ballast:'The employer knew first'
};
for(const [id,headline] of Object.entries(caseHeadlines))cases[id].question=headline;
Object.assign(cases.shape,{
  context:'SHAPE Global · 2017–2025',
  ownership:'I designed scoring and privacy rules for employee surveys, then led the team that built reporting across divisions and regions. We validated the platform with thousands of employees.',
  record:'Two managers can both see a team score of three out of five. One team agreed on three. In the other, half chose one and half chose five. I wanted managers to see that split without being able to work out who gave which answer.',
  consequence:'I designed the scoring and privacy rules together. Team size and composition determined which breakdowns a manager could see. As Head of Product, I worked with engineering, design and QA to extend that reporting from a single team to whole organizations.'
});
