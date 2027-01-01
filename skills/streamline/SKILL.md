---
name: streamline
description: Use when somebody says that work, tests, builds, reviews, or releases take too long, asks where the time went, or when one change waits or repeats its checks again and again. Not for ordinary work, and not to make the product itself run faster.
---

# Streamline

Shorten the way from a wish to its finished result for good, without weaker checks.

1. **Measure.** Follow a few recent changes from wish to result. Messages, commits, and logs have the times. Split them into work, checks, repeats, and waiting, also for a person. [REPORT.md](REPORT.md) makes a page of it, for each project and period. If that was all they asked, stop here.

2. **Find the root** of the largest part. A slow step is often a symptom: do not move a thousand files faster, stop making them. Ask also what was thrown away, and which question came too late. [CAUSES.md](CAUSES.md) has common causes. Believe your numbers, not the list.

3. **Remove it.** Start with what saves most for least effort. Let a tool do what a machine can decide, put a rule where it is always read, and delete what saves nothing. If parallel agents overload a computer or repeat each other's runs: [HEAVY-RUNS.md](HEAVY-RUNS.md).

   Ask before you change who owns something, a required approval, or a release rule. Run every required check, and all tests for data, money, sign-in, security, updates, releases, or when you cannot tell what a change can break.

4. **Prove.** In a separate copy, put known old faults back: the shorter checks must still find them. Measure again in the same way. Take the change back if it misses a fault or is not faster.

Tell the person briefly what changed, what it saves, and what you could not measure.
