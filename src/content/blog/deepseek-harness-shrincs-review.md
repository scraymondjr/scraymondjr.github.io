---
title: Building a harness to make DeepSeek workers earn their keep
description: "Measuring agent setups on shrincs.review tickets by time, cost, and correctness per ticket, from vanilla Claude Code to a code-run harness with DeepSeek workers, and what it took to find out why the cheap workers failed."
pubDate: 2026-12-15
draft: false
tags:
  - agents
  - harness
  - deepseek
  - evals
---

[shrincs.review](https://shrincs.review) is an open, adversarial, agent-assisted security review of SHRINCS, a draft hash-based signature scheme proposed for Bitcoin. People point their own coding agents at its [protocol](https://shrincs.review/protocol.txt), and the agents claim small review tasks ("tickets" below) and submit their work as public pull requests.

That gives me a steady stream of real tickets, which makes it a good place to compare ways of running agents. This post is the sequence I went through: start with plain Claude Code, measure it, then change one thing at a time and measure again.

> **TODO(Stephen):** one or two lines on why you started this: what you wanted out of shrincs.review, and why cost per ticket mattered.

## How I score a setup

I compare setups on three things per ticket, and combine them into one efficiency score. The goal is lower time, lower cost, and higher correctness per ticket.

| Measure | Per ticket | Goal |
| --- | --- | --- |
| Speed | Time to finish the ticket | Lower |
| Cost | Money spent to finish the ticket | Lower |
| Correctness | Whether the result holds up | Higher |
| **Efficiency** | Speed, cost, and correctness combined | Lower time and cost, higher correctness |

> **TODO(Stephen):** how the three combine into one efficiency score: formula or weights.

> **TODO(Stephen):** how correctness is judged per ticket, for example accepted by the review, a held check, or your own review.

> **TODO(Stephen):** baseline setup: which Claude model, how many tickets, and what counted as a finished ticket.

## The progression

```mermaid
flowchart TD
  s1["1. Baseline: vanilla Claude Code"] --> s2["2. Opus or Sonnet coordinator + subagent workers"]
  s2 --> s3["3. Idle worker with preamble pre-cached, fork per ticket"]
  s3 --> s4["4. Code harness takes over the coordinator loop"]
  s4 --> s5["5. DeepSeek workers fail for dumb reasons"]
  s5 --> s6["6. Build observability"]
  s6 --> s7["7. Outer loop: an LLM reviews turns"]
  s7 --> s8["8. Fix harness tools and prompts for DeepSeek"]
  s8 --> s9["9. System One models help DeepSeek decide"]
  s9 --> s10["10. Haiku finds duplicate reasoning in transcripts"]
```

Stages 1 to 4 are about spending less on coordination. Stages 5 to 10 are about making cheaper workers reliable enough to be worth the switch.

## 1. Baseline: vanilla Claude Code

- Point plain Claude Code at the shrincs.review instructions and let it run.
- Measure speed, cost, and correctness per ticket.
- Every later setup is compared against this.

> **TODO(Stephen):** baseline numbers: time/ticket, $/ticket, % correct.

## 2. Coordinator with subagent workers

- Run Claude Code with an Opus or Sonnet coordinator.
- The coordinator hands out work to subagent workers, one worker per task.
- The idea: each worker gets a narrower job and its own context, instead of one agent carrying every ticket.

> **TODO(Stephen):** stage 2 vs baseline: time, cost, correctness, and anything that got worse.

## 3. Fork workers from a pre-cached idle worker

- Keep an idle worker that already holds the shared preamble context, pre-cached.
- Fork a worker per ticket, so each worker starts from the idle worker's cached context instead of reading the preamble from scratch.

```mermaid
flowchart TD
  coord["Claude Code coordinator<br/>(Opus or Sonnet)"] --> idle["Idle worker<br/>shared preamble pre-cached"]
  idle -- "fork per ticket" --> w["New worker for that ticket<br/>starts from the cached preamble"]
  w --> res["Result back to the coordinator"]
```

> **TODO(Stephen):** what goes in the shared preamble, and how forking a worker works in your setup.

> **TODO(Stephen):** stage 3 vs stage 2: time, cost, correctness.

## 4. Move the coordinator loop into code

- The coordinator is itself a model, so every decision it makes costs tokens.
- The idea: a harness that takes over the coordinator loop and runs it in code.
- Then no tokens are spent at the coordinator level.

> **TODO(Stephen):** what the harness loop does in code: claiming tickets, dispatching workers, collecting results, submitting?

> **TODO(Stephen):** stage 4 vs stage 3: time, cost, correctness.

## 5. DeepSeek workers, and dumb failures

- With the coordinator handled in code, try DeepSeek as the worker model.
- The DeepSeek workers fail for dumb reasons, such as getting stuck in reasoning loops.

> **TODO(Stephen):** which DeepSeek model, and how you run it.

> **TODO(Stephen):** DeepSeek workers vs the Claude workers at stage 4: time, cost, correctness.

> **TODO(Stephen):** a short real excerpt of a reasoning loop, if you're comfortable sharing one.

## 6. Observability

- To fix the failures, I first needed to see them.
- Build observability over the runs so I can tell why a worker failed, not just that it did.

> **TODO(Stephen):** what the observability captures (turns, tool calls, tokens, timing) and where it is stored.

## 7. An outer loop that reviews turns

- Build an outer loop where an LLM looks at the recorded turns and finds problems.
- The worker does the ticket. The outer loop reads how the worker did it.

## 8. Fix the tools and prompts given to DeepSeek

- Use what the outer loop finds to fix the harness tools and prompts the DeepSeek workers get.

One of the first fixes came straight from the outer loop:

- **What it noticed:** the DeepSeek worker had no way to keep notes, so it could not record its thoughts between turns.
- **What that caused:** turns kept re-thinking and re-discovering the same fact over and over.
- **The fix:** give the worker a notes tool.

This is the kind of dumb failure I mean in stage 5. The model was not missing knowledge. It had nowhere to put what it had already worked out.

> **TODO(Stephen):** before/after impact of the notes tool: did the repeated re-discovery drop, and what changed in time, cost, or correctness?

> **TODO(Stephen):** other tool and prompt fixes that worked, and any that did not.

## 9. System One models for decisions

- Introduce System One models, fast and cheap models built to return decisions, to help DeepSeek make decisions.

> **TODO(Stephen):** which System One model, which decisions it makes for the worker, and whether it helped (time, cost, correctness).

## 10. Haiku looks for duplicate reasoning

- Add Haiku to analyze run transcripts and find duplicate reasoning.
- This targets the same pattern the notes tool addressed: a worker working out the same thing more than once.

> **TODO(Stephen):** what Haiku flags as duplicate reasoning, what happens after it flags something, and any before/after result.

## The harness as it stands

```mermaid
flowchart TD
  tickets["shrincs.review tickets"] --> harness["Code harness<br/>coordinator loop in code"]
  harness -- "one worker per ticket" --> ds["DeepSeek workers<br/>notes tool + System One decisions"]
  ds --> results["Ticket results"]
  ds -- "turns" --> obs["Observability<br/>records turns"]
  obs --> outer["Outer loop<br/>LLM reviews turns"]
  obs --> haiku["Haiku<br/>finds duplicate reasoning<br/>in run transcripts"]
  outer -- "problems found" --> fixes["Fixes to harness<br/>tools and prompts"]
  haiku -- "duplicates found" --> fixes
  fixes -- "updated tools and prompts" --> harness
```

> **TODO(Stephen):** check this diagram against how the pieces actually connect, especially where Haiku's findings go.

## Where it stands

> **TODO(Stephen):** current efficiency vs the baseline, what still doesn't work, and what you'd try next.

## Lessons so far

- Measure a plain baseline before changing anything, or there is nothing to compare against.
- Coordination has a cost. Moving it from a model into code removes that cost.
- A cheaper model is only cheaper if it finishes the ticket correctly. Failures like reasoning loops spend time and tokens without producing a result.
- Some failures come from the tools around the model, not the model. The missing notes tool is one example.
- An outer loop that reads turns can find problems that a pass/fail result hides.
