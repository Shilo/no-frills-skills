# Practical rules

Agents tend to run everything, review until nobody finds anything, and guard against what never happens. It feels safe, costs hours, and hides the few checks that matter.

Put what fits into the instructions that every agent of the project reads. Replace rules that say the opposite, such as "three reviews for every change" or "test until green three times". Keep approvals of people, and use the real commands of the project. Keep the file short: history and measurements belong elsewhere.

> - **While you work,** run only the check closest to the change. At the end, run once what the change can break.
> - **Full and end-to-end runs** are for releases, shared parts, and a risk that you can name. Not for each change.
> - **A new test needs a fault** that no other test would find. Extend the nearest test first, and use the cheapest kind that can show it. A browser only for what a user does there, or what only a browser can show. No tests for wording and looks that nobody requires.
> - **A pass counts** until something changes that it depends on. After a repair, run again only what failed and what the repair touches.
> - **A failure needs a cause,** not another try. Repeat it once alone if it looks random. After two repairs without success, stop and think again, or ask.
> - **Review once** if a mistake would hurt. Small, clear changes need none. Repair what a user can really meet, and note the rest in one line.
> - **Build for what happens.** No option, guard, layer, or test for a case that nobody can describe.
> - **Good enough is done.** Say before you start how you will know, and stop there.
> - **Be strict where a mistake is hard to undo:** data, money, sign-in, security, updates, releases. There, run every check that covers the change. If you cannot tell what a change can break, run all.
