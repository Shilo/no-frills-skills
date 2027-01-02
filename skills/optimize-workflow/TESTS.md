# Tests that take too long

Applies to every kind, from unit tests to end-to-end tests in a browser. The goal is the least time that still finds the faults that matter, not the fewest tests.

## Find the time

List the time of every test file first, because the slowest one is often not the one that people name. Then list each test in the slow ones, and the setup apart: install, build, start, sign-in. Most test runners can write their result as JUnit XML. This ranks it, with unit and browser tests apart (Node 20 or newer, the script lies beside this file):

```
node slow-tests.mjs unit=unit.xml browser=e2e.xml [--before browser=old.xml] [--limit browser=20m]
```

It prints the names of tests, so look at the list before you share it. Look first at the slowest tenth, which often takes a third of the time or more. Then ask in this order, because the first answers usually save most:

1. **Must it run now?** Choose tests by what the change can break. Keep the whole set for the release or the shared branch: a chosen part misses some faults.
2. **What does it wait for?** Add up the time of each step inside, from the trace or log of the test runner, then see the table.
3. **Do other tests find everything that this one finds?** Then it can go.
4. **Only then** more workers or machines. Measure a few numbers of workers: too many make tests slower, and fail them for no reason. Split the tests by their measured time, not by their number, or everybody waits for the slowest part.

| What you find | What to do |
| --- | --- |
| A fixed pause | Wait for the event or state itself. If the test proves that nothing happens, wait for a later event that proves it, or keep the pause short |
| It waits out a real time limit of the product | Make the limit or the clock a setting that the test shortens. Keep one test with the real value if the value itself matters |
| It must wait for real, and the computer is idle meanwhile | Give each such test its own data, and run them side by side. Look for shared state in the tools that they call, too. Check the times afterwards: some test runners run tests inside another test one by one unless told otherwise |
| Checks such as lint and types read everything again, or walk through old output | Turn on the tool's own cache, after you saw that it still finds a new fault. Keep output out of the folders that they read |
| Each test signs in, clicks its way to the start, or builds the same data | Save that state once, or create it without the screen. Give each test its own copy |
| A browser checks a calculation, a text, or each kind of input | Move it to a unit test. In the browser, keep one way through for each thing that users do, and what only a browser can show |
| Every combination of size, language, device, and option | One of each outcome and the limits between them. All combinations only where options affect each other, or a miss is costly |
| An error message or warning that nobody checks, such as from a fake answer that the real service never sends | Repair it first. It can hold back the next step for seconds, and hide a real fault |
| Large data, screenshots, or whole files compared piece by piece | The smallest data that shows the fault, one comparison for all, pictures only for a failure |
| Tests break when a text or the inside of the code changes, and nothing was wrong | Check what the user or caller gets. Delete tests that only repeat the code. Keep those for required texts, looks, and accessibility |
| A test fails only sometimes | Repeat this test alone 10 to 20 times, on the old version too, and record what the product did. Repair the cause, often a pause that is shorter than a limit of the product. Then repeat it as often |
| Failing tests wait much longer than passing ones | A shorter limit for each step, and repair or remove tests of things that no longer exist |

## Remove safely

Before you delete a test, name each fault that it can find, and the test that still finds it. Put the most likely one into a separate copy, make sure that it changes what the product does, and see the other test fail. If a real fault has no other test, keep the test and make it faster. "It never failed" is no reason alone. Keep separate tests for data, money, sign-in, security, and updates.

Never make a run faster by skipping, by looser checks, or by more retries.

## Keep it fast

Suites grow back after each cleanup, because every change adds tests and nobody removes any. So if the whole set takes minutes, change the cause too:

- Put the rule for new tests from [PRACTICAL.md](PRACTICAL.md) into the project's instructions.
- Give agents a command that runs only named tests, and use it while they work. The full run before a release and on the shared branch stays as it is.
- Let the full run print its slowest tests and its total for each kind of test, and warn above a total that the project chose, such as with `slow-tests.mjs` and `--limit`. Warn also about a single new test that is slow, because a total hides it. A warning is enough. Whoever goes over it makes something faster first.
