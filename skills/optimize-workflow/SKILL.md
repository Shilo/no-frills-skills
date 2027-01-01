---
name: optimize-workflow
description: Use when somebody says that work, tests (unit, browser, end-to-end), builds, reviews, or releases take too long, asks where the time of a project went, or when agents test, review, or complicate too much. Not for ordinary work, and not to make the product itself run faster.
---

# Optimize the workflow

Shorten the way from a wish to its finished result for good. Be practical: enough proof for the real risk, not every proof.

1. **Measure** a few recent changes from wish to result. Messages, commits, and logs have the times. Split them into work, checks, repeats, and waiting. Look for what held up the result: an hour of waiting for one yes counts more than ten checks side by side. Time a step alone before you blame it, and look inside: one line can cost most of it. [REPORT.md](REPORT.md) makes a page of it. If that was all they asked, stop here.

2. **Find the root** of the longest delay. Do not move a thousand files faster, stop making them. [CAUSES.md](CAUSES.md) has common causes. Believe your numbers, not the list.

3. **Remove it.** Start with what saves most for least effort, and delete a step rather than build a tool. If agents test or review too much, the project's rules often tell them to: change those with [PRACTICAL.md](PRACTICAL.md). If tests of any kind are slow or too many: [TESTS.md](TESTS.md). If parallel agents overload a computer: [HEAVY-RUNS.md](HEAVY-RUNS.md).

   The project's rules, scripts, and tests are yours to change, also a rule that demands repeats. Ask only before you drop the last check for a real risk, or change who approves or owns something, or what a team, a customer, or the law requires.

4. **Prove** it once. Measure again in the same way. If you shortened checks, put one or two old faults, or typical ones, into a separate copy: the checks must still find them. Take back what misses a fault or saves nothing.

Stop when the next repair costs more than it saves. Report briefly what changed, what it saves, and what you could not measure.
