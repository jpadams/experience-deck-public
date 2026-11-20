# Speaker notes: *Context Graphs and Jev*

Jeremy Adams. Branch `jev`, cut from `devoxx`. Slides 2–11 are unchanged from the
Devoxx talk; their notes are in `speaker-notes.md`. Slide numbers in that file follow the older
`best` order, so match them by title. Notes below cover the slides that are new or changed. The
demo is `jpadams/context-graph-demo`, branch `jev`. Its chat toggle has the same versions.

| # | Slide | Status |
|---|---|---|
| 1 | Title | changed: new title |
| 2–10 | The flood → why graphs keep appearing | unchanged |
| 11 | Overlay the sessions and a path wears in (fork tree) | unchanged |
| 12 | Watch the agent, then pave the path it wore in | changed: version 1 → version 2 |
| 13 | Version 2 · run the whole plan, every time | kicker changed |
| 14 | Version 2 · easy to fool yourself | new |
| 15 | Version 3 · Jev judges, code decides | new |
| 16 | What the evals say | new |
| 17 | Thank you | changed |
| 18 | Further reading | Jev sources added |

Removed from the Devoxx deck: the memory-vs-skills divider, search & prune, the learning loop,
frozen 8B + living knowledge, and the closing "Once you know how, put it in code" slide.

---

### 12 · Watch the agent, then pave the path it wore in. *(demo: toggle 1, then 2)*
Version 1 is the demo as it started: Claude with the context graph's MCP tools in a loop. It
picks the next tool every turn. Run it on Tanya Trujillo and watch the tool calls stream.

The red chips are the tools it actually used across 14 labeled cases, with how many cases used
each. A handful of tools do the work, and the rest sit idle. That's the desire path from the
previous slide. So version 2 paves it: code runs the ten retrievals that mattered every time,
then one Jev Choice reads all of it: yes, no, or needs an LLM.

### 13 · Version 2 · run the whole plan, every time.
Same notes as the Devoxx slide ("Typed steps make the context lookup deterministic"). The
September numbers are the version 2 numbers: 68 s → 3 s for the verdict, and agreement with
Claude 20 of 20. Set up the next slide with that 20/20.

### 14 · Version 2 · easy to fool yourself.
That 20/20 felt like proof. It wasn't. Most of what we asked Jev was arithmetic and lookups
that code does better: thresholds, sanctions status, missing fields. Agreement measured the
easy part.

`[click]` **2.** Then I wrote cases that only reading can catch. Tanya passes every written rule.
The box shows the one sentence that should stop her: her last increase was approved on condition
she got back to a positive balance within 30 days, and nothing shows she did. Version 2 says yes,
about 0.8, and the confidence gives no hint. It should escalate.

`[click]` **3.** I could patch it by naming these edge cases in the Choice's criteria. That sent all
14 cases the right way, approve or escalate, but I tuned it on the very cases I scored it on. And "yes 85%" still can't say
which item or which rule it rests on.

TypeSafe's own post calls this putting "intelligence at the wrong layer of abstraction." The
endless criteria tuning is what they call "prompt gymnastics." Their line is the one on the
slide: Jev makes judgments, code makes decisions. AWS's Strands Decider says the same thing: the
model classifies, the code decides.

**Say it right:** the post doesn't use the word "anti-pattern". Quote it, don't paraphrase it.

### 15 · Version 3 · Jev judges. Code decides. *(demo: toggle 3)*
Break up the monolith. The same ten retrievals feed two things:
- **Code computes the facts:** score against the minimum, the income cap, the increase cap,
  sanctions, frozen accounts, the approval tier.
- **Jev answers one narrow question per item that needs reading:** is this ticket an
  unresolved concern? Did this prior decision leave a condition unmet? Is this alert
  unexplained? Is this precedent comparable? All of them go in one request.

Ordered guards in code decide. Only written rules can reject; a Jev judgment can only escalate.
An unanswered question counts as unsure, so the path fails safe: it escalates, never approves.

`[click]` Tanya, one actor per line. **Jev:** 7 questions in about 90 ms, and
`decision_history[0]` comes back "condition unmet" at p = 0.95. **Code:** the guard
`g_open_condition` fires, and the written policy says DEFER. Code states that outcome before any
LLM speaks. **Claude:** reviews the escalation and follows policy: hold until the condition is
verified. If the answer is wrong, you can see whether the judgment or the rule was wrong.

### 16 · What the evals say.
14 planted cases that pass every written rule, so only the narrative text should change the
answer.
- Version 1 gets 10 right; it approved both unmet-condition cases, Tanya included, even though it read her decision history.
- Version 2 gets 9 right.
- Version 3 gets all 14, and decides 8 of them in under half a second with no LLM call.

`[click]` The honest reading: Claude given the whole written policy also gets 14/14. Writing
the policy down bought the accuracy. Breaking up the monolith bought:
- speed with no LLM on most cases;
- a trace that names the rule and the item;
- judgments you can test one at a time (16 of 18 held-out hard items, none confidently wrong);
- fails safe: unsure or no answer → escalate, never approve.

These are synthetic cases with my own labels, so the numbers are directional, not a benchmark.

### 17 · Thank you.
Thank you. The demo and every source are on the next slide.
