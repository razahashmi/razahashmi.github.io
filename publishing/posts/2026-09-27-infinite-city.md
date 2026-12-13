---
title: "Infinite City: an endless, deterministic city where you can follow any resident and ask why"
date: 2026-10-05
permalink: /posts/2026/09/infinite-city/
tags:
  - Simulations
  - Human Behaviour
  - Cities
---

A city simulator you can walk into: it generates itself as you move, keeps every resident's identity when you look away, and can explain every decision anyone in it makes. Plus the two bugs that made its first version quietly lie.

## Overview

- **Two faces, one engine.** A streaming 3D/2D sandbox where you follow any resident through an endless city and see why they do what they do, and a batch engine that runs the same population through paired policy scenarios.
- **An endless city on a laptop.** Only the 3×3 tiles around the camera simulate individual people. The next ring runs household and district aggregates every six simulated hours, the outer ring once a day, and residents keep their identity and history as districts load and unload.
- **Calibrated to real travel surveys + local LLM minds.** Behavioral parameters are fit against **12,186 individuals and 22,444 real trips from the 2022 US National Household Travel Survey (NHTS)** (cutting calibration loss from `1.83 → 0.19`), with optional local Ollama (`qwen3.5:9b`) resident cognition checked deterministically against world rules (money, opening hours, capacity, travel time).
- **Policy moves behavior.** On the default week, a transit upgrade moves car share from 23.5% to 17.8% and transit from 57.4% to 67.0%.
- **Two bugs worth confessing.** In the first version a transit upgrade couldn't move a single car owner, and changing the simulation's tick length changed its answers. Both are fixed and tested.

---

## From online discourse to daily mobility

Last year I [built a sandbox of AI personas](/posts/2025/03/Sim-Personalities/) reacting to real tweets, which started from watching which of two identical paths people chose to walk to class. That sandbox captured what people say. I wanted the other half: what people *do* with a day. Where they go, how they get there, and what a change to the city does to all of it.

Two things shaped the design. First, [Terrain Diffusion](https://github.com/xandergos/terrain-diffusion) (Goslin, [2025](https://arxiv.org/abs/2512.08309)), which generates endless terrain hierarchically, coarse to fine, so any coordinate can be produced on demand. I borrowed the idea, not the model: coarse fields define districts, districts define households, households define people. Second, a rule I've come to rely on in every simulation I build: every run must be reproducible from its seed, and every number must come from something you can inspect.

![Infinite City: following one resident, with the district and the resident's reasons in the inspector](/images/infinite-city-sandbox.png)

## How the endless city works

The world is tiles at integer coordinates, generated lazily and deterministically from multi-scale continuous fields, so the same coordinate always produces the same district. Each district has homes, workplaces, schools, shops, cafes, parks and clinics, with opening hours, prices, capacity and live occupancy.

Simulating every person in an endless city is impossible, so the city has levels of detail, the way open-world games do:

- **Hot:** the 3×3 tiles around the focus run every resident individually through an event queue that jumps straight to the next meaningful moment.
- **Warm:** the next ring runs household and district aggregates every six simulated hours.
- **Cold:** the outer ring updates once a simulated day.

Move the focus and districts get promoted and demoted. A stable identity registry means that when you come back to a street, the person you followed is still who they were, with their history, friendships, wages and cash. You can snapshot the whole world, restore it, and branch alternate histories from any point.

Zoomed out, you see a quiet city summary. Zoom in and you get named residents, their current activity, the reason for it, their route and transport mode, their needs, budget and recent history. The point is that nothing happens without a reason you can read.

## How residents decide

Residents differ in age, occupation, income, what they own (car, bicycle), how flexible their schedule is, and how sociable they are. Weekday and weekend schedules create simultaneous travel demand, and activities change energy, stress, spending and satisfaction.

**Getting around.** Each trip picks among the modes a resident can use: a car if they own one, a bicycle if they own one and the trip is under 12 km, walking under 5 km, transit always. The choice is a multinomial logit on generalized cost: minutes in motion, waiting weighted 1.5 times, walking and cycling weighted 1.3 times, plus fares, running costs and parking converted to minutes at the resident's own value of time.

**Congestion that people remember.** Cars load roads and riders load transit lines; each meets the departures of the trailing hour against the route's hourly capacity. Residents use the congestion they saw on that route at that time on previous days, so a jammed morning line shifts tomorrow's choices.

## Result: policy changes behavior

The batch engine runs baseline, transit-upgrade and remote-work scenarios on the same generated population and random stream, so differences come from the policy alone. On the default 500-resident week:

| Scenario | Car share | Transit share | Walk + bike | Travel per resident |
|---|---:|---:|---:|---:|
| Baseline | 23.5% | 57.4% | 19.1% | 192.8 min |
| Transit upgrade | 17.8% | 67.0% | 15.2% | 157.8 min |
| Remote work | 22.0% | 58.0% | 20.0% | 181.9 min |

### Empirical calibration (`calibration/nhts2022.py` & `calibration/fit.py`)

| Dataset | Sample | Objective before → after | Held-out checks |
|---|---|---:|---|
| **2022 US NHTS** | 12,186 individuals · 22,444 trips | **1.83 → 0.19** | Tour-type shares, mode split, and departure-hour profiles |

## The two bugs that made the first version lie

I want to be upfront about these, because both are the kind of bug that produces plausible numbers.

**Car owners always drove.** Mode was effectively a fixed rule, so a transit upgrade could only speed up people who were already on transit. The upgrade scenario produced mode shares identical to the baseline, and nothing in the output looked broken. The fix was the cost-based mode choice above, and a test now requires the upgrade to move car owners onto transit.

**The answers depended on the tick length.** Per-tick effects weren't scaled by how long a tick was, and trips occupied whole ticks. The same world gave a mean stress of 0.165 at 60-minute ticks and 0.261 at 15-minute ticks, and the travel clock said 660 minutes a week when the trips themselves summed to 158. Now effects are hourly rates applied to the minutes actually spent, trips end mid-tick, residents leave at their scheduled minute, and runs at 10-, 15-, 30- and 60-minute ticks produce identical trips and agree within about 1% on stress, satisfaction and travel time. That's also a test.

The lesson I keep relearning: a simulator should have tests for its *invariants* (results shouldn't depend on an arbitrary step size; a policy that changes costs should change choices), not just for its outputs.

## Comparison with transport & LLM-agent simulators

- **Validated transport models** such as MATSim, ActivitySim and SUMO are far more serious tools for real planning, calibrated against surveys and counts. Infinite City isn't trying to replace them.
- **LLM-driven city simulators** arrived in bulk in the last two years: [CitySim](https://arxiv.org/abs/2506.21805), [CityBehavEx](https://arxiv.org/abs/2607.12086) and [GenWorld](https://arxiv.org/abs/2606.27650), among others, following Generative Agents (Park et al., 2023). They buy rich behavior with model calls, which makes them costly per resident and hard to reproduce exactly.
- **Level-of-detail simulation** is standard practice in open-world games.

What Infinite City offers is the combination: deterministic and dependency-free, an endless world whose residents keep their identity, and cheap scale because detail follows your attention. It is a behavioral baseline, not a forecasting tool.

## Scope & next step

Although activity and mode parameters are fit to the 2022 US NHTS (`calibration/nhts2022.py`) and active-tile residents can run local Ollama (`qwen3.5:9b`) plans checked against world constraints (`urban_sim/minds.py`), the batch policy comparison still runs on procedural district geometry rather than an imported municipal road/GTFS network. The natural next step is pairing the calibrated behavioral core with a real road network (such as Dubai's January 2025 variable Salik toll corridors).

## Running the simulator

Python 3.11+, zero third-party runtime dependencies for the core (`27,803` LOC). `python -m urban_sim --sandbox --seed 42` opens the interactive browser world; `python -m urban_sim --compare` runs the paired policy scenarios; `python -m calibration.fit` reproduces the 2022 NHTS fit; 42 `unittest` checks cover population/capacity invariants, seeded determinism, tick-length independence, NHTS calibration, and streaming LOD snapshots.
