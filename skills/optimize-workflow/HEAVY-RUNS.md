# Heavy runs

One small command that every agent uses for full tests, builds, and measurements on this computer. Put it inside the usual test command, so that nobody must remember it.

- **First make the run itself shorter,** see [TESTS.md](TESTS.md). Start the slowest first, and run side by side only as far as it gets faster.
- **Queue.** Let as many runs start as the computer carries. Use a lock that the system frees when its process dies, such as a listening local port, because a lock file stays after a crash. A run inside a run must not wait for itself. Pass on the output and the exit code, and end a run that hangs.
- **Reuse** only a passed check that gives the same result for the same inputs. Save it under everything that decides it: files with uncommitted changes, command, tool versions, settings. If anything changed during the run, save nothing. Never reuse a measurement, a check that must run fresh, or a result from a source that you do not trust.
- **Measure alone.** No other heavy run beside a measurement. Keep it short, because everybody else waits for it.
- **Overload is not an excuse.** Repeat a suspicious failure once, alone, and report both results. A pass at the second try does not prove that there is no fault.
