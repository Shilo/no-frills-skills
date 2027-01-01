# Report: where the time went

Gives a person one page that shows it at a glance. Needs Node 20 or newer, nothing leaves the computer. The scripts lie beside this file, so put its folder before their names. Give the collector all logs in one call.

```
node collect.mjs <logs, folders, or git repositories>... --out events.jsonl --days 14
node report.mjs events.jsonl [own-events.jsonl] --days 7 --out report.html
```

Two periods of data give a comparison with the period before. `--from` and `--to` narrow both. `--project` gives all events that name in the collector, and filters by it in the report.

Both files name projects and scripts, so look at the page before you share it, and keep them out of the repository.

## Events

One JSON object in each line. Make them from whatever has times: logs, CI, test output, tickets, a calendar.

```json
{"start":"2030-01-02T09:00:00Z","end":"2030-01-02T09:12:00Z","project":"shop","who":"Ana","kind":"tests","what":"all tests","task":"#12","state":"4f2a91c","result":"passed"}
```

- Without `end`, it is a moment, such as a commit.
- `who`: whoever works on one thing at a time. Each moment of one `who` counts once, work before waiting.
- `kind`: your own words, the same word for the same thing. One that begins with `wait`, such as `waiting for a review`, is not work.
- `task`, `state`, and `result` are optional. Same `what` and same `state` means a repeat, so give a `state` only if it covers everything that decides the result, such as a commit with no other changes.
- Short labels only. No keys, texts, file contents, or whole commands.

## The collector

It reads git history and session logs in JSON Lines. It pairs a call with its result by id, and counts the time between as thinking. Look at a few events before you trust it:

- Other field names: `--time a.b`, `--id a.b`. Own words: `--kind "tests=check-all|verify"`.
- Browser and end-to-end tests, other tests, and checks such as lint or types count apart. It knows a browser test only if the command says so. Name the others, such as `--kind "browser and end-to-end tests=npm run shop-tour"`. Your own `--kind` is compared with the whole command without quoted parts, so it can also see through a script that starts others.
- For the time of each single test: [TESTS.md](TESTS.md).
- It guesses kinds from names. Trust the hours more than the split. If "own scripts" is large, group the events by `what`, look at what the longest ones do, and name them with `--kind`.
- A call over an hour, or 15 silent minutes, counts as waiting with an unknown cause. A command that waited for a permission looks like a long run.
- Several commands in one call count under one name. Time a step alone before you call it slow.
- It sees only edits in the same log, so a repeat is a question, not a proof.
- A log in another form: write the events yourself.

Tell the person what is not in the data.
