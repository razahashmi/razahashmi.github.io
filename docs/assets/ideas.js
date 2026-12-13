const fieldIdeas = {
  memory: {
    type: 'question', label: 'When does a fact expire?',
    title: 'Should my phone believe what my laptop saw?',
    body: 'I ask an assistant to refund an order, then close my laptop. By the time I pick up my phone, someone else may have paid it back. Which part of that conversation should the assistant check again?',
    related: ['mesh', 'harness']
  },
  attention: {
    type: 'question', label: 'Who skipped the post?',
    title: 'Did I pass it over, or did my feed decide for me?',
    body: 'Imagine I never click on a story about my neighborhood. Maybe I read the headline and had enough. Maybe the story never reached me. How would a reading app tell those two apart?',
    related: ['unscroll', 'personas']
  },
  feedback: {
    type: 'question', label: 'Just this once?',
    title: 'How many corrections make a preference?',
    body: 'I undo a blur on one scene. Then I undo another. At what point would I want the player to offer a new rule? I’m asking the same question about the instructions I give my assistant.',
    related: ['adaptive', 'mesh']
  },
  silence: {
    type: 'discovery', label: 'Nobody picked the average',
    title: 'A team can score three without a single three',
    body: 'Four ones and four fives average out to three. So do eight threes. I’d have a different conversation with each team. And I’d still want to know who sat out the survey.',
    related: ['shape', 'personas']
  },
  gate: {
    type: 'discovery', label: 'Red for eighteen hours',
    title: 'The agent missed the check that could stop a release',
    body: 'In my two-week QA simulation, the agent caught eight of nine events. I added “Release gate” to the list of workflows it watched and ran the simulation again. It caught all nine.',
    related: ['employee', 'harness']
  },
  purchase: {
    type: 'discovery', label: 'The employer knew first',
    title: 'The companies expecting layoffs were keenest to buy',
    body: 'I let employers buy layoff insurance for the whole company. In my model, one firm in ten knew layoffs were coming. At the break-even price, those firms made up half the buyers.',
    related: ['ballast', 'delivery']
  },
  misses: {
    type: 'discovery', label: 'The gaps in the timeline',
    title: 'Reviewing the marked scenes hides the misses',
    body: 'In a small test, my experimental filter caught 31.9% of the footage reviewers flagged in one category. They found just three events across 42 clips. I’d miss the gaps if I only checked the player’s choices.',
    related: ['adaptive', 'unscroll']
  },
  timing: {
    type: 'discovery', label: '12 seconds became 5 minutes',
    title: 'Rounding gave me a way to test a delivery promise',
    body: 'A trip estimate ticks from 29.9 to 30.1 minutes. Checkout jumps from 30 to 35. Across 4,000 simulated evenings, I used those jumps to estimate a 2.1% drop in conversion per extra minute. I’d set it to 2%.',
    related: ['delivery', 'city']
  }
};

const fieldLinks = {
  'archeode/harness': {
    title: 'An old ticket can explain a new mistake',
    body: 'A ticket says a customer can cancel. Archeode helps a team trace who changed that policy, while Harness Ultra checks whether an agent can still rely on the ticket before it acts.'
  },
  'archeode/unscroll': {
    title: 'What would make me question a perfectly good summary?',
    body: 'One reply buried in a pull request could reverse a decision. I want to follow a summary back to that reply, just as I want to see which stories my morning digest skipped.'
  },
  'shape/archeode': {
    title: 'Who remembers why we hid that number?',
    body: 'At SHAPE, a missing score could mean we were protecting a small team’s anonymity. Years later, someone redesigning that report would need to know why we left it blank.'
  },
  'harness/mesh': {
    title: 'Some memories need a second look before use',
    body: 'An assistant can remember that I wanted a refund. Whether the order still qualifies is something it can check again when I switch devices.'
  },
  'mesh/adaptive': {
    title: 'I meant this scene in this film',
    body: 'In the player I can change one interval and leave my viewing rules alone. I’d like the same choice when I correct a reply on my laptop and pick up my phone.'
  },
  'adaptive/unscroll': {
    title: 'How do you spot what went missing?',
    body: 'A viewer can add a scene the detector missed. For a reader, I’m trying a weekly look at five stories the digest passed over.'
  },
  'unscroll/city': {
    title: 'What should stay visible at a distance?',
    body: 'The digest has room for twelve stories, and the city saves its richest detail for the blocks closest to you. In both, I want to know what I can recover when I look closer.'
  },
  'city/delivery': {
    title: 'A courier and a commuter hit the same traffic',
    body: 'In one simulation, yesterday’s jam can change how a resident gets to work. In the other, a few minutes of delay can change whether a customer orders dinner.'
  },
  'city/personas': {
    title: 'Two paths to class grew into a city',
    body: 'At university I kept wondering why one of two equally short walks drew a crowd. I started by modeling how people respond to posts, then gave simulated residents places to go.'
  },
  'harness/employee': {
    title: 'Which green light lets the team ship?',
    body: 'A QA agent needs to know which check the team relies on. An agent about to act also needs to know whether that check is still green.'
  }
};
