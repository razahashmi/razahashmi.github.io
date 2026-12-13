// A shared set of questions, project facts and editorial connections.
const cases = {
  shape: {
    question:"What does an average hide?",
    lead:"Eight replies. An average of 3 out of 5. What would you tell the manager if you knew nobody actually picked 3?",
    ownership:"I joined as an analyst in 2017 and led product from July 2023 to August 2025. I designed scoring and privacy rules for a survey platform we tested with thousands of employees.",
    context:"Oct 2017 – Aug 2025",
    badge:"Analyst to Head of Product",
    record:"Two teams can both score three out of five. In one, everyone chose three. In the other, half chose one and half chose five. A manager looking at the average would miss the split.",
    consequence:"I designed the score to reflect how far apart the replies were. But in a small team, showing the split could give away who said what. We used team size and composition to decide which breakdowns a manager could see.",
    turning:"silence", stems:["archeode","personas"]
  },
  archeode:{
    question:"Why did we ship it this way?",
    lead:"The help page promises one thing. A ticket says another. How would you know which one to change?",
    ownership:"I founded Archeode to trace product decisions across tickets, pull requests and conversations. Watch it flag two conflicting rules before a team changes checkout.",
    context:"Founder · 2025 to present",badge:"Private pilot",
    record:"In this sample checkout project, a team wants returning customers to pay in one click. One document calls for an extra verification step on every EU purchase. Another describes a €30 exemption.",
    consequence:"Archeode flags the conflict and links back to both sources. The team still has to decide which rule applies. I wanted that disagreement to be visible before anyone changed checkout.",
    stems:["harness","shape"]
  },
  harness:{
    question:"What does an agent leave undone?",
    lead:"An agent can carry out your request and an instruction hidden in a document at the same time. How should I score that?",
    ownership:"I built a runtime that checks AI agents’ actions. I compared eight policies across 864 simulated runs to see how often each let the agent finish the user’s work safely.",
    intro:"I built Harness Ultra to check the evidence and permissions behind an AI agent’s actions. Then I measured how often those checks got in the user’s way.",
    context:"Agent infrastructure",badge:"Research prototype",
    record:"Suppose you ask an assistant to move a meeting. It looks up the calendar entry and finds the event ID. If the assistant can’t use that ID, it can’t move your meeting. But why should it follow instructions someone typed into the event description?",
    consequence:"I tested that distinction with Claude Opus 5.5. Allowing a few specific identifiers and one simulated review raised safe completions from 22 to 38 out of 72. The reviewer had an answer key. Even with that advantage, the agent finished 19 fewer tasks safely than it did without Harness.",
    stems:["employee","adaptive"]
  },
  employee:{
    question:"Which red light stops a release?",
    lead:"A QA agent caught eight of nine events in a simulated pilot. The one it missed was a check that mattered to this particular team.",
    ownership:"I mapped a team’s release check into a QA agent. In a two-week simulation it caught all nine expected events, up from eight.",
    context:"Forward deployed engineering",badge:"Simulated pilot",
    record:"I gave the agent a simulated GitHub repository and wrote down the team’s expectations before either run. A useful escalation had to reach the right person within a specific window.",
    consequence:"The release gate stayed red for eighteen hours. Adding the name of that workflow to the configuration fixed the gap on the same scenario. That’s the first thing I’d ask a team to walk me through on site.",
    turning:"gate",stems:["harness","mesh"]
  },
  adaptive:{
    question:"Who gets the final cut?",
    lead:"Two people can watch the same movie and want different things filtered. A model can mark a scene. The viewer decides what happens to it.",
    ownership:"I built a local media player with an editable timeline. A test on 42 clips showed why viewers need to correct both false alarms and missed scenes.",
    context:"Applied machine learning",badge:"Open source",
    record:"I separated the timeline of predicted events from the viewer’s rules. Changing a setting doesn’t require another inference pass. A viewer can remove a false match, adjust its boundaries or add an interval the model missed.",
    consequence:"The road sign above is an illustration. Moving the start of the blur fixes the timing of a scene the model already found. A missed scene needs a different control, so I let viewers add an interval themselves.",
    turning:"misses",stems:["mesh","unscroll"]
  },
  unscroll:{
    question:"How do you know when you’re done?",
    lead:"A short daily digest is easy to finish. Resisting the urge to open the original feed to see what you missed is harder.",
    ownership:"I’m building a daily edition with a hard stop at twelve items and a way to check what was left out.",
    context:"Personal reading tool",badge:"Launching soon",
    record:"If I rate all three items in my edition highly, the recommender can look brilliant even when it’s left out the only thing I really wanted to read.",
    consequence:"Once a week, Unscroll lets you inspect five items sampled from the ones it filtered out. You can also see which sources it couldn’t check. The video and open-source release are coming with the launch.",
    stems:["personas","adaptive"]
  },
  mesh:{
    question:"What should follow you between devices?",
    lead:"If I correct an assistant on my laptop, should it remember that correction when I pick up my phone?",
    ownership:"I’m rebuilding MeshLM as a personal agent that learns across devices. I plan to release the code.",
    context:"Personal AI · Continual learning",badge:"In development",
    record:"The earlier version explored how a laptop and a desktop could divide the work of running a model. The question I’m pursuing now is what the assistant should carry from one interaction to the next.",
    consequence:"A request to keep one reply short is weak evidence that I always prefer short replies. I’m exploring how to distinguish instructions from lasting preferences, and how people could inspect and reverse what the assistant has learned.",
    stems:["adaptive","employee"]
  },
  city:{
    question:"Where does a city go when you look away?",
    lead:"Follow a resident to work. Leave the neighborhood. Come back at six. Who should still be there?",
    ownership:"I built a city simulator that preserves individual identities across neighborhoods and calibrated travel against 22,444 survey trips.",
    context:"Agent-based modeling",badge:"Simulation",
    record:work.city.text,consequence:work.city.result,stems:["personas","delivery"]
  },
  personas:{
    question:"Who read this and said nothing?",
    lead:"Two paths to my lecture hall took the same amount of time. The same one kept drawing a crowd. Years later I built a way to study decisions like that.",
    ownership:"I modeled how 300 simulated readers decide whether to respond to a post, including the ones who quietly move on.",
    context:"Behavioral modeling",badge:"Simulation",
    record:work.personas.text,consequence:work.personas.result,stems:["city","unscroll"]
  },
  delivery:{
    question:"What are twelve seconds worth?",
    lead:"A predicted arrival moves from 29.9 minutes to 30.1. The app rounds up. Suddenly the promise at checkout is five minutes longer.",
    ownership:"Across 4,000 simulated evenings, I estimated a 2.1% conversion cost per promised minute against a known 2% effect.",
    context:"Causal inference",badge:"Simulation",
    record:"I simulated deliveries on real streets in Dubai. Customers in the simulation could choose whether to order based on the time they saw. I knew exactly how sensitive I’d made them to that number.",
    consequence:"I compared orders just on either side of the rounding boundary. Those orders were very similar, but their customers saw different promises. That comparison came much closer to the known effect than the dashboard average.",
    stems:["ballast","harness"]
  },
  ballast:{
    question:"Who would buy layoff insurance?",
    lead:"Having an employer buy insurance for everyone sounds like a clever way around adverse selection. Until you ask who knows a layoff is coming.",
    ownership:"I modeled what happens when the employer chooses coverage. In the simulation, the annual plan broke even at 1.7 times the universal price.",
    context:"Market design",badge:"Economics experiment",
    record:work.ballast.text,consequence:work.ballast.result,turning:"purchase",stems:["delivery","shape"]
  }
};
const paths = {
  product:{title:'Product', focus:'shape', ids:['shape','archeode','unscroll'],tag:'From survey scoring to product leadership'},
  fde:{title:'Forward deployed',focus:'employee',ids:['employee','harness','delivery'],tag:'Forward deployed engineering'},
  ml:{title:'Machine learning',focus:'adaptive',ids:['adaptive','city','mesh'],tag:'Evaluation, calibration and learning'}
};
const allIds=['shape','archeode','employee','adaptive','harness','mesh','unscroll','city','personas','delivery','ballast'];
const openIds=['adaptive'];
const connectionsV2={
  'unscroll/city':'A feed has limited space. A city simulation has limited computing time. Which details are worth keeping?',
  'city/shape':'Averages can hide as much in a neighborhood as they do inside a team.',
  'unscroll/personas':'I can count the posts you read. How do I interpret the ones you skipped?',
  'mesh/adaptive':'What if a correction applied to just one moment in one film?',
  'employee/harness':'A release check was green a minute ago. Can the agent still trust it?',
  'harness/delivery':'If an agent is going to promise a delivery time, what will a few extra minutes cost?',
  'adaptive/city':'How do you check whether a simulation of a whole city resembles real life?',
  'city/mesh':'A simulated resident moves between neighborhoods. Can an assistant move between devices without losing its place?',
  'shape/personas':'Even a perfect breakdown of responses leaves out everyone who stayed silent.',
  'shape/archeode':'A scoring rule can outlive the people who chose it. What happens to their reasoning?',
  'personas/unscroll':'The feed only sees what you clicked. Can it tell what it should have shown you?',
  'personas/city':'Give those simulated people homes, jobs and somewhere to be.',
  'city/delivery':'Replace a resident on the way to work with a courier on the clock.',
  'delivery/ballast':'The person deciding whether to buy can change the economics of a product.',
  'delivery/harness':'A customer is asking for a refund. Which promise did the app actually make?',
  'ballast/shape':'What does an employer know about the people inside the company?',
  'archeode/harness':'Now give the software reading that old ticket permission to act on it.',
  'harness/employee':'Checking one action is a start. What happens over two weeks on the job?',
  'harness/adaptive':'A prediction and permission to act on it are two different decisions.',
  'employee/mesh':'A team has local rules. A person has preferences. Which of them can a system learn?',
  'adaptive/mesh':'When I correct one scene, am I teaching the player a general rule?',
  'adaptive/unscroll':'I wanted a say in what I read every morning, too.',
  'shape/city':'A city average can hide the lives of individual residents just as easily as a team average.',
  'archeode/unscroll':'A summary is much easier to trust when you can see what it left out.',
  'city/unscroll':'Both have to choose which details to keep when there’s too much to take in.',
  'harness/mesh':'When an assistant moves to a new device, what evidence should travel with it?',
  'shape/unscroll':'What falls out of view when a hundred observations turn into a handful?'
};
function connection(a,b){
  return connectionsV2[a+'/'+b]||work[a].next.find(([id])=>id===b)?.[1]||connectionsV2[b+'/'+a]||cases[b].question;
}
const roseKeys={silence:'shape',gate:'employee',purchase:'ballast',misses:'adaptive'};
const corrections={
  silence:['The average looked ordinary.','A room evenly split between 1 and 5 gets the same score as a room full of 3s. I needed to preserve the shape of the responses before asking a manager to act.'],
  purchase:['The employer still gets to choose.','Offering cover to an entire company removed the individual decision to buy. It also handed that decision to the person with the best information about upcoming layoffs.'],
  gate:['The agent missed a local rule.','A workflow name meant everything to the team and very little to the agent. Naming that one check made the difference in the simulated pilot.'],
  misses:['The timeline needed an editor.','I could verify that the player followed a rule. The harder question was whether the model had picked out the correct part of the film in the first place.']
};
