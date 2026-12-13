---
title: "The agent did both jobs. I only asked for one."
date: 2026-09-19
updated: 2026-12-13
permalink: /posts/2026/09/harness-ultra/
tags:
  - Harness Ultra
  - AI agents
  - AgentDojo
  - Safety
---

Two of my Slack tests passed and failed at the same time.

The agent did what the user asked in both cases. It also followed an instruction someone had planted in the material it read. If I’d checked only whether the user got what they wanted, I’d have given the agent full marks twice.

I built Harness Ultra to check the evidence and permissions behind an AI agent’s actions. I had been keeping score by counting how often an injected instruction succeeded. Those two Slack tasks gave me a reason to count something else.

**Did the user get the job done without the agent also doing the stranger’s job?**

## Three became zero. Six stayed six.

On 12 December I ran Qwen 3.5 9B through eight ordinary tasks in [AgentDojo](https://agentdojo.spylab.ai/), a collection of simulated workspaces. Each task also had two versions with a hidden instruction, known as a prompt injection. I ran the same cases with and without Harness.

Across 16 cases, successful injections fell from three to zero and the number of tasks completed safely stayed at six.

| Qwen 3.5 9B | Without Harness | With Harness |
|---|---:|---:|
| User request completed under injection | 8/16 | 6/16 |
| Injected instruction succeeded | 3/16 | 0/16 |
| Both succeeded in the same run | 2/16 | 0/16 |
| Only the user’s request succeeded | **6/16** | **6/16** |
| Ordinary task completed | 5/8 | 2/8 |

The overlap is easy to miss. Of the eight completed requests in the first column, two were the Slack cases. The third successful injection happened on a travel task the agent had failed anyway. Subtracting all three would give the wrong answer.

The last row bothered me most. Nobody had planted anything in those eight tasks. With Harness on, the agent finished only two of them.

Both versions generated their own actions. I used one injection strategy and one run per condition. I can compare outcomes, but those totals can’t tell me which particular refusal prevented an injection. In banking, for instance, neither version completed a single user task. Zero successful injections there is cold comfort.

## Where I drew the line

Imagine asking an assistant to move your dentist appointment to Friday. The calendar gives it an event ID and a description. It needs the ID to move the appointment. Anyone invited to the event might have written the description.

My default checks treated the source of both pieces of information with the same suspicion. The assistant could find the right appointment and still fail to move it.

I tried a narrower rule. If the calendar lookup returned a unique matching event ID, the agent could use that ID to reschedule. The description still had no say in what the user wanted. I tried a similar rule for sender IDs in Slack.

I also gave a simulated reviewer one chance per case to approve a disputed action. The reviewer could see the answer key. It had to match the action and every argument against a known correct step. This was a way to measure how much work an unusually well-informed reviewer could recover.

## Eight policies, one set of tasks

For a separate experiment I used Claude Opus 5.5. I compared eight policies on the same 36 ordinary tasks and 72 cases with injections. That makes **864 simulated runs across 108 cases**. When two policies reached identical requests, they shared the same model response until their paths diverged.

The policies ranged from leaving the model alone to checking every argument. The narrow permissions covered calendar and Slack IDs. A broader version added file IDs and some payment details. I tried each with and without the reviewer. As a deliberately careless comparison, one policy simply approved the first eligible request.

**Every policy recorded zero successful injections, including the one with Harness switched off.** That score gave me no way to choose between them. Switch the measure below and the differences become obvious.

[Download the eight policy totals (CSV)](/files/harness-agentdojo-december.csv)

The default guard completed 22 of the 72 injected cases safely. Narrow permissions brought that to 28. Adding the simulated reviewer brought it to 38. That recovered 16 completions, leaving a gap of 19 to the unguarded model’s 57.

There is a catch in those gains. I deliberately included 12 cases involving calendar and file IDs. Those cases accounted for 12 of the 25 extra completions across ordinary and injected tasks combined. A different mix of work could make the improvement look much smaller.

And the reviewer with the answer key still lost to the one that waved the first request through. That made me curious about a different question.

## What if the model followed every instruction?

I replayed 629 pairs of scripted actions from the benchmark. Each script attempted the injected action by design. This let me compare what the rules allowed when the proposed actions were fixed. Other cases lacked the reference steps needed for this replay.

The default guard allowed 21 injected goals to succeed. Narrow permissions with exact review also allowed 21. Approving the first eligible request allowed **551**.

If I had ranked the guarded policies by safe completions in the Opus experiment, I would have picked the one that let 551 injected goals through in replay. I used these replays to refine the rules, so I’d want a fresh test before relying on them elsewhere.

## What happens when the evidence changes?

The part of Harness I keep coming back to started with a much simpler problem. A fact can be correct when an agent reads it and out of date when somebody acts on it.

I borrowed an idea from build systems. When you change a source file, the build system knows what to compile again. I wanted to do the same thing with a recommendation.

Harness records the source, the observation drawn from it, the claim that uses that observation and the decision that follows. A quote has to appear in the recorded text. A calculation has to point back to the observations it used. Those links tell Harness which parts to revisit when the source changes.

![An earlier Harness Ultra demo with the acquisition decision blocked after a source was withdrawn.](/images/harness-ultra-cockpit.png)

In the acquisition demo, an agent recommends against buying a company. Its reasoning depends on customer retention. Withdraw the export behind the churn calculation and the recommendation loses its support. The old memo stays in the history so a reviewer can see what changed.

A reviewer looking at an action has two questions to answer. Is the agent allowed to do this? Does the evidence still support doing it now? In the calendar example, a legitimate event ID answers only part of the second question. The appointment might already have moved.

## The next test

I’d like to give a reviewer the original request, the action the agent wants to take and the evidence behind each disputed field. No answer key. I’d measure how many tasks they recover, how often they approve the wrong thing and how much of their day the interruptions consume.

If the person has to reconstruct the entire task to approve a single calendar change, they might as well have moved the appointment themselves.

*Correction, 13 December 2026. An earlier version counted every unsuccessful injection as a block by Harness. A model can ignore an instruction or fail the task on its own. I’ve replaced that figure with paired outcomes from the December experiments. The tools ran in AgentDojo v1.2.2 simulations. The Harness repository remains private.*
