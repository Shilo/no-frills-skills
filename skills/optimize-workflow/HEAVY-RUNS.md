# Heavy runs

One small command that every agent uses for full tests, builds, and measurements on this computer. Put it inside the usual test command, so that nobody must remember it.

- **First make the run itself shorter,** see [TESTS.md](TESTS.md). Start the slowest first, and run side by side only as far as it gets faster.
- **Queue.** Let as many runs start as the computer carries. Use a lock that the system frees when its process dies, such as a listening local port, because a lock file stays after a crash. A run inside a run must not wait for itself. Pass on the output and the exit code, and end a run that hangs.
- **Nobody stops the others.** If a run has no room or memory yet, let smaller ones pass. Keep them back only for short turns, so that the large one comes at last. A strict order lets one large run stop everybody.
- **One limit, not two.** Look for a second limit behind the queue, such as fixed ports in a test helper. A run that holds its place and waits there blocks a place for nothing.
- **Say why.** Note for each run how long it waited, and for what: memory, room, a measurement. Without the reason, people repair the wrong thing.
- **Choose limits by trial.** Measure what one run really needs, then run the same real tests with the old and the new limit. Compare time, failures, and free memory. Before you change the order, replay the noted runs against the new rules.
- **Watch for red under load.** After you raise a limit, count the runs that fail and then pass unchanged, before and after. If they rise clearly, lower the limit.
- **Reuse** only a passed check that gives the same result for the same inputs. Save it under everything that decides it: files with uncommitted changes, command, tool versions, settings. If anything changed during the run, save nothing. Never reuse a measurement, a check that must run fresh, or a result from a source that you do not trust.
- **Measure alone.** No other heavy run beside a measurement. Keep it short, because everybody else waits for it.
- **Overload is not an excuse.** Repeat a suspicious failure once, alone, and report both results. A pass at the second try does not prove that there is no fault.
