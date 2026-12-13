// Editorial content shared by the graph, case studies, reading suggestions and work index.
const work = {
  shape: {
    name:"SHAPE Global", group:"blue", role:"Analyst to Head of Product", status:"Oct 2017 – Aug 2025",
    summary:"Measuring the health of a team without exposing its members.",
    q:"Would you give these two teams the same advice?",
    text:"At SHAPE I went from technical analyst to Head of Product. One of the trickiest questions in survey reporting was how much a manager should get to see. Hide small teams entirely and the people who most need help can disappear. Show too much and someone can work out who said what.",
    result:"I worked on how we scored responses, protected anonymity and rolled results up through an organization. I later led the roadmap for reporting and survey tools used by thousands of employees.",
    demo:"teams", links:[["Try the privacy demo","/files/privacy_demo.html#intro"],["Read about scoring","/files/SPS.html"]],
    next:[["personas","A better score still leaves out the people who stayed silent."],["archeode","Six months later, who remembers why the report works this way?"]]
  },
  personas: {
    name:"AI Personas", group:"blue", role:"Behavior simulation", status:"2025",
    summary:"Following the people who read a post and say nothing.",
    q:"What about the people who never reply?",
    text:"On my way to class I could take either of two paths. Both took the same amount of time. Somehow one always drew more people. Years later I found myself thinking about those walks while looking at survey responses.",
    result:"I gave 300 simulated people a feed of 3,000 real tweets. I could pause at any post and see who noticed it, who cared and who decided to keep scrolling. In a real feed, most of that sequence is invisible.",
    links:[["Open simulation","/files/2025-03-21-Personalities-Sim.html"],["Read the essay","#essay/personas"]],
    next:[["city","Give each person a home and somewhere to be."],["unscroll","What if the reader could see what the feed left out?"]]
  },
  city: {
    name:"Infinite City",group:"blue",role:"City simulation",status:"2026",
    summary:"A city where you can follow one resident all the way home.",
    q:"If you leave a street and come back, who should still be there?",
    text:"I wanted to follow someone across a city, walk away, then find the same person again. Simulating every street in equal detail would have made that a very small city.",
    result:"The simulator spends its time on the blocks near you. Farther away, it groups trips together and keeps track of individual identities. I compared the travel patterns with 22,444 trips from the US National Household Travel Survey.",
    links:[["Read the experiment","#essay/city"]],
    next:[["personas","This started with two paths to a lecture hall."],["delivery","What if the person you follow is a courier in the rain?"]]
  },
  archeode: {
    name:"Archeode", group:"purple",role:"Founder",status:"Private pilot",
    summary:"Tracing a product decision back to the conversation that shaped it.",
    q:"Git tells me who changed a line. Who remembers why?",
    text:"Imagine you're about to change the cancellation window in a checkout flow. A ticket says one thing, the help page says another, and the person who settled it has left. Which one would you trust?",
    result:"I’m building Archeode to reconstruct decisions from tickets, pull requests, Slack and documentation. A team can check the sources, correct the account and see what else a change will affect before anyone starts coding.",
    links:[["Watch the walkthrough · 46s","#walkthrough"],["Try the rideshare demo","https://archeode.com/"]],
    next:[["harness","What if the software reading that stale ticket can act on it?"],["shape","The decisions behind an enterprise dashboard can outlive the team that built it."]]
  },
  harness: {
    name:"Harness Ultra",group:"purple",role:"Agent infrastructure",status:"Research prototype",
    summary:"Checking the evidence behind an AI agent’s next action.",
    q:"What if the source changes after the agent reads it?",
    text:"A refund can be perfectly reasonable when an agent drafts it and completely wrong by the time it’s sent. Another operator might already have refunded the order.",
    result:"I borrowed an idea from build systems. Each proposed action depends on specific observations. When a source changes, the claims built on it go stale and the action needs fresh evidence. The interesting part is how much work that forces the agent to redo.",
    links:[["Read the benchmark","#essay/harness"],["Suggest a test case","#contribute"]],
    next:[["employee","One action is easy to isolate. What happens over two weeks on the job?"],["delivery","Where did the promise that triggered the refund come from?"],["adaptive","The same distinction between a prediction and a rule turns up in a video player."]]
  },
  employee: {
    name:"Employee Harness",group:"purple",role:"Workflow integration",status:"Simulated pilot",
    summary:"Teaching an agent which checks matter to a particular team.",
    q:"Would an AI teammate know which failed check matters?",
    text:"A team has a check called “Release gate”. It can block a release, yet a general-purpose QA agent might have no reason to watch a workflow with that name.",
    result:"In a two-week simulated pilot I compared default discovery with a configuration that names the team’s release check. The difference was one missed event. The team could fix it by adding one workflow mapping.",
    demo:"gate",links:[["Suggest a release check","#contribute"]],
    next:[["harness","Which records give an agent permission to act?"],["mesh","How much should a personal agent have to learn all over again?"]]
  },
  delivery: {
    name:"Delivery Promise",group:"green",role:"Marketplace simulation",status:"2026",
    summary:"How much does the number at checkout change an order?",
    q:"Would you still order if 30 minutes became 35?",
    text:"Two orders can be twelve seconds apart on the road and five minutes apart at checkout. That's a useful wrinkle if you want to estimate how much the promise itself matters.",
    result:"I simulated delivery evenings on real roads in Dubai. In the simulation I knew exactly how impatient I'd made the customers. Comparing orders just across the rounding boundary recovered that effect much more closely than a dashboard average did.",
    demo:"eta",links:[["Explore the simulation","/files/2026-09-27-delivery-promise.html"],["Read the essay","#essay/delivery"]],
    next:[["harness","Now a customer asks for a refund. Which promise should the agent honor?"],["ballast","The decision to buy can change the economics of the whole product."]]
  },
  ballast: {
    name:"Ballast",group:"green",role:"Economics experiment",status:"2026",
    summary:"Who buys layoff insurance on behalf of a whole company?",
    q:"What does the buyer know that the insurer doesn't?",
    text:"I thought about a company buying layoff insurance for everyone on payroll. That sounds like a neat solution to a familiar problem. The people most likely to buy insurance are often the people who already suspect a layoff is coming.",
    result:"Then I gave the employer a choice. In the simulation, firms planning layoffs were especially keen to buy. I tried changing when coverage begins and how long a company has to commit.",
    links:[["Read the experiment","#essay/insurance"]],
    next:[["delivery","A second experiment about what a purchase can tell you."],["shape","What does an employer know about the people inside the company?"]]
  },
  mesh: {
    name:"MeshLM",group:"orange",role:"Personal AI",status:"In development",
    summary:"A personal agent that learns across your devices.",
    q:"If I correct my assistant on one device, what should it remember on the next?",
    text:"The first version of MeshLM explored how a laptop and a desktop could share the work of running a model. The question I'm more interested in now is what happens when I close the laptop.",
    result:"I’m rebuilding MeshLM as a multi-device personal agent with continual learning. I want to work out which corrections should carry over, which belong to a single task, and how to let someone undo what the agent learned. I plan to open-source it.",
    ask:"How would you tell a lasting preference from a one-off instruction?",
    links:[["Discuss MeshLM","mailto:razahashmi93@gmail.com?subject=MeshLM%20and%20continual%20learning"]],
    next:[["adaptive","A correction to one scene is a useful test case."],["employee","A team has preferences of its own."]]
  },
  adaptive: {
    name:"Adaptive Censor",group:"orange",role:"Applied ML",status:"Open source",
    summary:"A local media player with an editable timeline of model predictions.",
    q:"What should a video player do when the model gets a scene wrong?",
    text:"Two people can watch the same film and want completely different things from it. I built a player that analyzes the next few seconds locally, puts the predictions on a timeline and lets the viewer decide how to handle each category.",
    result:"The first detector evaluation made the case for an editable timeline. On 42 reviewed clips, even the experimental crop check left plenty of misses. You can adjust a boundary, remove a false match or add an interval the detector missed.",
    demo:"media",links:[["View source","https://github.com/razahashmi/Adaptive-Censor"],["Read the evaluation","#essay/adaptive"],["Contribute","#contribute"]],
    next:[["mesh","How much should a system learn from a correction?"],["unscroll","I wanted the same control over what I read every morning."]]
  },
  unscroll: {
    name:"Unscroll",group:"orange",role:"Reading tool",status:"Launching soon",
    summary:"A daily briefing with a last item and a record of what it skipped.",
    q:"How do you know when you’re done reading?",
    text:"The trouble with finishing a short digest is the urge to open the original feed and see what you missed. That second visit can undo the whole point of the digest.",
    result:"I’m building Unscroll around a daily edition of at most twelve items. You can see how much of each source it covered and, once a week, check a sample of what it passed over. The launch video and open-source release are coming soon.",
    links:[["Read the design note","#note/five-missing"],["Discuss Unscroll","mailto:razahashmi93@gmail.com?subject=Unscroll"]],
    next:[["personas","Which readers would an engagement metric overlook?"],["adaptive","What else could a viewer choose for themselves?"]]
  }
};

const trails = {
  product:{label:"Product", title:"What should the product do?", ids:["shape","archeode","unscroll"]},
  fde:{label:"FDE",title:"Forward deployed engineering",ids:["delivery","harness","employee"]},
  ml:{label:"ML",title:"Machine learning in practice",ids:["adaptive","city","mesh"]}
};

const turns = {
  silence:{group:"blue",name:"The average team",q:"A score of three can mean two different things.",before:"I could put a team’s average satisfaction score on a dashboard and a manager would know where to start.",after:"Half ones and half fives give you the same average as unanimous threes. The distribution changes which conversation the manager needs to have.",ids:["shape","personas"]},
  purchase:{group:"green",name:"The new buyer",q:"I moved the problem up one level.",before:"If a company insured the entire workforce, people who expected a layoff couldn’t skew the pool by choosing to buy.",after:"I’d forgotten that the company could choose too. In the model, half the firms buying at the break-even price already knew a layoff was coming.",ids:["ballast","delivery"]},
  gate:{group:"purple",name:"One missing check",q:"A team’s definition of “important” can fit in one line.",before:"An agent that looks for broken builds should be able to pick out the relevant workflows on its own.",after:"The QA simulation missed the team’s release gate. One explicit mapping took it from eight of nine events to all nine. I’d ask the team what blocks a release before I’d tune a model.",ids:["employee","harness"]},
  misses:{group:"orange",name:"The missed scenes",q:"Passing the software tests left the hard question open.",before:"I could demonstrate that the player applied every rule I gave it. How well would that hold up on someone else’s film?",after:"In one small evaluation the experimental detector caught only 31.9% of the time it should have filtered. That result is why I show the timeline and make it easy to correct.",ids:["adaptive","mesh"]}
};
