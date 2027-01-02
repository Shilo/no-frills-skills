# Common causes

Most come from reviews of many projects with AI agents. Waiting for a yes, slow remote setup, and some advice about unreliable tests come from general practice. Your project can have others. Look for the sign, prove it with times, then take the remedy that fits.

| Sign | Likely cause | What helped |
| --- | --- | --- |
| Finished, tested work is thrown away or started again | The question that decides everything came last: which device, which house rules, does it feel right | Ask it first. Show the right person one rough, real part, or three different sketches |
| Everything is green, but the person is unhappy | The checks measured something else than the wish | Write the wish down, and try exactly that by hand early |
| Reviews go round and round | "Until nothing is found" never ends, and repairs bring new faults | Say what is good enough before the first review. Repair what a user can really meet, look again only at serious repairs, and keep every required approval |
| A small change runs all tests | Nobody can tell what it can break | Choose tests by the changed parts, and name the fault that a long run could find |
| Tests were made faster before, and are slow again | Every change adds tests, nobody removes any, and nothing warns | [TESTS.md](TESTS.md): make the slowest faster, then a rule for new tests and a warning in the full run |
| Finished changes wait for days | They wait for other changes or for a joint release, and each day makes their checks old | One owner from wish to done. Join small changes early, and check the joined state once |
| One repair, one long remote run, again and again | The riskiest real step came last | Try that step first and alone, in a place where it can do no harm. Collect all failures before the next run |
| Finished work waits for a yes | The approver hears of it late, gets too much at once, or nobody knows who decides | Smaller pieces, one named person and a stand-in, and the proof beside the request. Propose which yes a check could replace, and let its owner decide |
| Each remote run spends minutes before the first test | It installs, downloads, and builds everything again, or waits for a free machine | Time the setup apart from the tests. Keep what is the same between runs, and build once for all parts |
| People run failed tests again until they pass | Tests depend on time, order, the network, or each other | Count which ones fail without a change, and repair the worst first. Set one aside only with an owner, a date, and another check for its risk |
| A run waits for hours, or nobody knows if it still lives | It has too many conditions, or no time limit | Say the expected time at the start, and look at it when that time is over. Save the output before you stop it, and stop it only where that does no harm |
| Agents sleep and look again, or a command hangs without a word | They guess how long a run takes, or the command waits for an input that nobody gives | One call that returns when the run ends, with a time limit, in place of many short looks. If the app tells the agent about the end of a background run, use that and do other work meanwhile. Start commands so that they never ask for input |
| Nobody works while tests run | The agent starts a run and ends its turn, or the next order comes only after the result | Give the whole way in one order. While a run goes on, write the notes, or begin the next independent part in a second copy |
| A ready release is held up again and again | New parts join it late, and each one brings its own faults and checks | Nothing joins after the final version is fixed. What comes later is the next release |
| Finished work waits for the one agent who may publish | Publishing needs somebody who knows all steps | One command that checks everything, refuses by itself, and can be run by whoever finished the work. Keep required approvals |
| A release needs repair because somebody forgot a step | The step stands only in a document | Let each step leave a proof for exactly this version, and let the release command refuse without it. Parts that can run side by side leave one proof each |
| A reported fault stays after several repairs | It was never reproduced | Reproduce it first, with data like that of the person who met it. Ask before you use theirs, and only use a copy |
| Many agents, no decision | They agree with each other, or make variants of an unproven direction | Few agents until one example is accepted. Then many, each with its own part |
| Each new agent or person finds out again what was known | Work is handed over often, and the reasons stay in chats | One owner from start to finish. Where a handover is needed, a short note: state, decisions with reasons, what failed, next step |
| The person repeats the same order or question | It is no standing rule, or reports hide the answer | Turn it into a rule or a command. Start reports with: done or not, what is open, what the person must do |

Often suspected, but small in the projects reviewed: writing the code, and the same test run twice on unchanged files. Measure before you build something against them.

Keep what finds faults cheaply: small first versions, one independent look, and a real person with the real thing.
