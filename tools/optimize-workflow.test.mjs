// Checks the two scripts of the skill optimize-workflow with invented events: node --test tools/optimize-workflow.test.mjs
import assert from "node:assert/strict";
import { execFileSync, spawnSync } from "node:child_process";
import { linkSync, mkdtempSync, readFileSync, rmSync, utimesSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { after, test } from "node:test";
import { fileURLToPath } from "node:url";
import { back, clean, folder, load, measure, MIN, HOUR, DAY } from "../skills/optimize-workflow/report.mjs";

const dir = mkdtempSync(join(tmpdir(), "optimize-workflow-")), script = (name) => fileURLToPath(new URL(`../skills/optimize-workflow/${name}.mjs`, import.meta.url));
after(() => rmSync(dir, { recursive: true }));
const run = (name, ...args) => execFileSync(process.execPath, [script(name), ...args], { encoding: "utf8" });
const T = new Date(2030, 0, 2, 10).getTime(), iso = (min) => new Date(T + min * MIN).toISOString();
const save = (name, rows) => { const file = join(dir, name); writeFileSync(file, rows.map((r) => JSON.stringify(r)).join("\n")); utimesSync(file, T / 1000, T / 1000); return file; };
const read = (file) => readFileSync(file, "utf8").trim().split("\n").map((l) => JSON.parse(l)).filter((e) => !e.note);
const event = (from, to, who, kind, more) => ({ start: T + from * MIN, end: T + to * MIN, who, kind, what: kind, project: "", task: "", state: "", wait: /^wait/.test(kind), ...more });

test("parallel work counts once on the clock, and each person once at a time", () => {
  const m = measure([event(0, 60, "A", "build"), event(30, 90, "B", "test"), event(10, 20, "A", "write"), event(50, 120, "A", "waiting for B")], T - DAY, T + DAY);
  assert.equal(m.clock, 90 * MIN);
  assert.equal(m.sum, 120 * MIN);
  assert.equal(m.waiting, 60 * MIN);
  assert.deepEqual(m.kinds.map((k) => [k.name, k.ms / MIN]), [["test", 60], ["build", 50], ["write", 10]]);
  assert.equal(m.days.reduce((s, d) => s + d.sum, 0), m.sum);
});

test("the edges of the period cut, a task keeps its gap, and only the same state is a repeat", () => {
  const m = measure([event(-60, 30, "A", "test", { task: "1", state: "x" }), event(90, 100, "B", "test", { task: "1", state: "x" }), event(110, 120, "B", "test", { task: "1", state: "y" })], T, T + HOUR * 3);
  assert.equal(m.sum, 50 * MIN);
  assert.equal(m.tasks[0].gap, 60 * MIN);
  assert.deepEqual(m.repeats, [{ what: "test", runs: 2, ms: 10 * MIN }]);
});

test("the page has every part that the data has, no other part, and no network", () => {
  const rows = [0, -7 * 24 * 60].flatMap((d) => [
    { start: iso(d), end: iso(d + 30), project: "shop", who: "Ana", kind: "design", what: "<script>alert(1)</script>", task: "cart" },
    { start: iso(d + 50), end: iso(d + 60), project: "shop", who: "Ben", kind: "tests", what: "all tests", task: "cart", state: "s1" },
    { start: iso(d + 60), end: iso(d + 75), project: "shop", who: "Ben", kind: "tests", what: "all tests", task: "cart", state: "s1", result: "passed" },
    { start: iso(d + 75), end: iso(d + 99), project: "shop", who: "Ben", kind: "waiting for a review", what: "review" }, { start: iso(d), project: "shop", who: "Ana", kind: "commit", what: "c" }]);
  const file = save("events.jsonl", rows), out = join(dir, "r.html");
  writeFileSync(file, `${readFileSync(file)}\nnot json\n`);
  run("report", file, "--project", "Shop", "--to", "2030-01-03", "--out", out);
  const html = readFileSync(out, "utf8");
  for (const part of ["On the clock", "What the work was", "What was waited for", "Day by day", "Tasks from first", "The same again", "Largest single", "Moments without", "Compared with", "1 line could not be read"]) assert.ok(html.includes(part), part);
  assert.ok(!html.includes("<script>alert") && !/(src|href)=|https?:|@import|url\(/.test(html));
  run("report", save("moments.jsonl", [{ start: iso(0), kind: "commit" }]), "--to", "2030-01-03", "--out", out);
  assert.ok(!readFileSync(out, "utf8").includes("What the work was"));
  assert.equal(spawnSync(process.execPath, [script("report"), file, "--project", "other", "--to", "2030-01-03", "--out", out]).status, 1);
});

test("the collector pairs calls by id in two forms of a log, and lets no value out", () => {
  const call = (min, id, name, input) => ({ timestamp: iso(min), sessionId: "abc123", cwd: "C:\\work\\shop", message: { role: "assistant", content: [{ type: "tool_use", id, name, input }] } });
  const back = (min, id, content = "TOPSECRET9") => ({ timestamp: iso(min), message: { role: "user", content: [{ type: "tool_result", tool_use_id: id, content }] } });
  const say = (min, role, content) => ({ timestamp: iso(min), message: { role, content } });
  const secret = "cd /home/TOPSECRET9 && PASSWORD=TOPSECRET9 npm test -- --key TOPSECRET9 'x; TOPSECRET9 y' | tail -5";
  const nested = save("nested.jsonl", [say(0, "user", "TOPSECRET9"), call(1, "c1", "Shell", { command: secret }), back(11, "c1"), call(12, "c2", "Shell", { command: secret }), back(14, "c2"),
    call(15, "c3", "Shell", { command: "npm run build", run_in_background: true }), back(15.1, "c3"), say(16, "assistant", "done"), say(25, "user", "<id>c3</id> ended"), say(26, "assistant", "ok"), say(600, "user", "next")]);
  const flat = save("flat.jsonl", [{ time: (T + 0) / 1000, type: "call", call_id: "f1", name: "exec", arguments: JSON.stringify({ cmd: "mysql -pTOPSECRET9" }) }, { time: T / 1000 + 120, type: "call_output", call_id: "f1", output: "TOPSECRET9" }]);
  const out = join(dir, "e.jsonl");
  run("collect", nested, flat, "--out", out, "--to", "2030-01-03");
  const events = read(out), minutes = (e) => (Date.parse(e.end) - Date.parse(e.start)) / MIN, find = (what) => events.filter((e) => e.what === what);
  assert.ok(!readFileSync(out, "utf8").includes("TOPSECRET9"));
  assert.deepEqual(find("npm test").map(minutes), [10, 2]);
  assert.equal(new Set(find("npm test").map((e) => e.state)).size, 1);
  assert.deepEqual(find("npm run build").map(minutes), [10]);
  assert.deepEqual(find("mysql").map(minutes), [2]);
  assert.equal(Math.max(...events.filter((e) => e.kind === "waiting for the next message").map(minutes)), 574);
  assert.ok(events.every((e) => minutes(e) < 30 || e.kind.startsWith("waiting")));
  assert.equal(find("npm test")[0].project, "shop");
});

test("a label that looks sensitive is dropped as a whole, and a path shows no user name", () => {
  for (const text of ["login --password 'my long pass'", 'PASSWORD="two words"', "curl -H Authorization: Basic YWJjOmRlZg==", "Basic YWJjOmRlZg==", "use sk-abcd1234abcd1234abcd1234 now",
    "mail a.b@example.com", "token=abc", "https://ann:pw@host/x", "curl -u ann:two words"]) assert.equal(clean(text), "(hidden)", text);
  for (const text of ["fix token refresh", "password reset tests", "npm run test:unit", "basic layout"]) assert.equal(clean(text), text);
  assert.equal(clean("open C:\\Users\\Ann Lee\\work\\shop"), "open shop");
  assert.equal(clean("open /home/ann"), "open home");
});

test("no output replaces an input, a link to it, or a file that is not ours", () => {
  const log = save("log.jsonl", [{ time: T / 1000, role: "user" }, { time: T / 1000 + 60, role: "assistant" }]), link = join(dir, "link.jsonl"), other = save("other.jsonl", [{ mine: 1 }]);
  linkSync(log, link);
  const refused = (name, input, out) => { const old = readFileSync(out, "utf8"); assert.equal(spawnSync(process.execPath, [script(name), input, "--to", "2030-01-03", "--out", out]).status, 1, out); assert.equal(readFileSync(out, "utf8"), old); };
  for (const out of [log, link, other]) refused("collect", log, out);
  refused("collect", dir, log);
  const events = join(dir, "own.jsonl"), page = join(dir, "own.html");
  for (let i = 0; i < 2; i++) { run("collect", log, "--out", events, "--to", "2030-01-03"); run("report", events, "--out", page, "--to", "2030-01-03"); }
  writeFileSync(other, `const HEAD = ${readFileSync(page, "utf8").slice(0, 200)}`);
  for (const out of [events, other]) refused("report", events, out);
  refused("collect", events, events);
});

test("git gives only numbered authors and ticket numbers, and a home folder has no name", () => {
  const repo = mkdtempSync(join(dir, "repo-")), git = (...args) => execFileSync("git", ["-C", repo, ...args], { env: { ...process.env, GIT_COMMITTER_DATE: iso(0), GIT_AUTHOR_DATE: iso(0) } });
  git("init", "-q");
  for (const who of ["Ann", "Bob"]) git("-c", `user.name=${who}`, "-c", `user.email=${who}@example.com`, "commit", "-q", "--allow-empty", "--no-gpg-sign", "-m", "Private words #12");
  const home = save("home.jsonl", ["C:\\Users\\Ann", "/home/Ann/"].flatMap((cwd) => [{ time: T / 1000, cwd, role: "user" }])), out = join(dir, "git.jsonl");
  const h2 = save("home2.jsonl", [{ time: T / 1000, cwd: "/home/Ann/", role: "user" }, { time: T / 1000 + 9, role: "assistant" }]);
  run("collect", repo, home, h2, "--out", out, "--to", "2030-01-03");
  assert.ok(!/Ann|Bob|Private/.test(readFileSync(out, "utf8")));
  const events = read(out), commits = events.filter((e) => e.kind === "commit");
  assert.deepEqual(commits.map((e) => e.who).sort(), ["author 1", "author 2"]);
  assert.ok(commits.every((e) => e.task === "#12"));
  assert.equal(events.find((e) => e.kind.startsWith("thinking")).project, "home");
});

const twoLines = (cwd, id, agentId) => [{ time: T / 1000, cwd, agentId, call_id: id, name: "shell", arguments: { cmd: "npm test" } }, { time: T / 1000 + 60, agentId, call_id: id, type: "result" }];
const collected = (...files) => { const out = join(dir, `c-${files.length}-${Math.random()}.jsonl`); run("collect", ...files, "--out", out, "--to", "2030-01-03"); return read(out).filter((e) => e.what === "npm test"); };

test("only the same call is a copy", () => {
  const a = save("a-first1.jsonl", twoLines("/w/shop", "call-aaaa1")), b = save("b-other2.jsonl", twoLines("/w/blog", "call-bbbb2")), again = save("a-again3.jsonl", twoLines("/w/shop", "call-aaaa1"));
  assert.equal(collected(a, b).length, 2);
  assert.equal(collected(a, again).length, 1);
  assert.equal(collected(save("n-first4.jsonl", twoLines("/w/shop", 1)), save("n-other5.jsonl", twoLines("/w/blog", 1))).length, 2);
});

test("ids can be numbers", () => {
  const rows = twoLines("/w/shop", 7, 42); rows[1].call_id = "7"; rows[1].agentId = "42";
  const [e] = collected(save("numbers.jsonl", rows));
  assert.equal(Date.parse(e.end) - Date.parse(e.start), MIN);
});

test("the same ticket in two projects is two tasks, and hidden names stay apart", async () => {
  const m = measure([event(0, 10, "A", "x", { task: "#1", project: "shop" }), event(50, 60, "A", "x", { task: "#1", project: "blog" })], T, T + HOUR);
  assert.deepEqual(m.tasks.map((t) => [t.project, t.end - t.start]), [["shop", 10 * MIN], ["blog", 10 * MIN]]);
  const { events } = await load([save("who.jsonl", ["a@example.com", "b@example.com"].map((who) => ({ start: iso(0), end: iso(10), who, kind: "x" })))]);
  assert.equal(measure(events, T, T + HOUR).sum, 20 * MIN);
});

test("a task can have very many events", () => {
  const many = Array.from({ length: 150_000 }, (_, i) => event(i, i + 0.5, "A", "x", { task: "1" }));
  assert.equal(measure(many, T, T + 150_000 * MIN).tasks[0].gap, MIN / 2);
});

test("the page says how many calls without an end were left out", () => {
  const log = save("open.jsonl", [...twoLines("/w/shop", "call-cccc3"), { time: T / 1000 + 90, call_id: "call-dddd4", name: "shell", arguments: { cmd: "npm test" } }]), events = join(dir, "open-e.jsonl"), out = join(dir, "open.html");
  run("collect", log, "--out", events, "--to", "2030-01-03"); run("report", events, "--out", out, "--to", "2030-01-03");
  const html = readFileSync(out, "utf8");
  assert.ok(html.includes("1 call without an end was left out") && !html.includes("could not be read"));
});

test("a copied session counts once, and neither its name nor a key in a script name gets out", () => {
  const rows = [{ time: T / 1000, sessionId: "private-words-of-ann", role: "user" }, { time: T / 1000 + 120, role: "assistant" }, { time: T / 1000 + 120, call_id: "call-eeee5", name: "shell", arguments: { cmd: "node sk-abcdefghijklmnopqrstuvwxyz123456.mjs" } }, { time: T / 1000 + 180, call_id: "call-eeee5", type: "result" }];
  const out = join(dir, "copied.jsonl"); run("collect", save("ann-secret-plan.jsonl", rows), save("copy.jsonl", rows), "--out", out, "--to", "2030-01-03");
  const text = readFileSync(out, "utf8"), events = read(out).filter((e) => e.start);
  assert.equal(events.reduce((sum, e) => sum + Date.parse(e.end) - Date.parse(e.start), 0), 3 * MIN);
  assert.doesNotMatch(text, /ann|secret|plan|of-ann|sk-abc/i);
  assert.match(text, /"who":"agent 1","task":"session 1"/);
});

test("a missing source leaves an earlier collection as it is", () => {
  const log = save("there.jsonl", twoLines("/w/shop", "call-ffff6")), out = join(dir, "kept.jsonl");
  run("collect", log, "--out", out, "--to", "2030-01-03");
  const before = readFileSync(out, "utf8");
  assert.throws(() => run("collect", log, join(dir, "gone.jsonl"), "--out", out, "--to", "2030-01-03"));
  assert.equal(readFileSync(out, "utf8"), before);
});

test("browser tests, other tests, and checks count apart, and a kind of your own sees the whole command", () => {
  const commands = ["npx playwright test cart", "npm run test:e2e", "npm test -- e2e/cart.spec.ts", "node --test shop.browser.test.js", "npm test", "pytest tests/cart.py", "npm run lint", "node queue.mjs --tabs 3 'npm test'", "cat e2e/notes.txt", "git checkout main", "npx playwright install chromium", "npx tsc --noEmit", "python -m pytest", "Test-Path dist"];
  const rows = commands.flatMap((cmd, i) => [{ time: T / 1000 + i * 120, cwd: "/w/shop", call_id: `call-kind${i}`, name: "shell", arguments: { cmd } }, { time: T / 1000 + i * 120 + 60, call_id: `call-kind${i}`, type: "result" }]);
  const out = join(dir, "kinds.jsonl"); run("collect", save("kinds-log.jsonl", rows), "--out", out, "--to", "2030-01-03", "--kind", "tests in tabs=queue.*--tabs", "--kind", "browser and end-to-end tests=npm run shop-tour");
  const browser = "browser and end-to-end tests", other = "other tests";
  assert.deepEqual(read(out).filter((e) => !/^(thinking|waiting)/.test(e.kind)).map((e) => e.kind), [browser, browser, browser, browser, other, other, "checks without tests", "tests in tabs", "reading", "version control", "builds and installs", "checks without tests", other, "reading"]);
});

test("slow tests: kinds stay apart, skipped ones do not count, and a limit only warns", () => {
  const unit = join(dir, "unit.xml"), browser = join(dir, "browser.xml");
  writeFileSync(unit, `<testsuites><testsuite name="sums" time="99"><testcase name="a &lt; b > c" time="0.5"/><testcase name="off" time="0"><skipped/></testcase></testsuite></testsuites>`);
  writeFileSync(browser, `<testsuites><testsuite name="cart.spec"><testcase name="buys" time="1,200.5"><failure message="<testcase time='5'>"><![CDATA[<testcase name="no" time="7"/>]]></failure></testcase><testsuite name="inner"><testcase name='pays' time='90'/></testsuite><testcase name="leaves" time="3"/></testsuite></testsuites>`);
  const text = run("slow-tests", `unit=${unit}`, `browser=${browser}`, "--limit", "browser=20m", "--limit", "unit=1s", "--before", `browser=${unit}`);
  const big = join(dir, "big.xml"); writeFileSync(big, `<testsuite name="s">${'<testcase name="x" time="0,125"/>'.repeat(150_000)}</testsuite>`);
  assert.match(run("slow-tests", `big=${big}`), /150000 tests, 5\.2 h/);
  assert.match(text, /unit: 1 tests, 0\.5 s added up.*Not counted: 1/);
  assert.match(text, /browser: 3 tests, 21\.6 min[\s\S]*Before: 1 tests, 0\.5 s[\s\S]*Failed: 1 tests, 20\.0 min[\s\S]*20\.0 min {2}cart\.spec: buys\n +1\.5 min {2}inner: pays\n +3\.0 s {2}cart\.spec: leaves/);
  assert.ok(text.includes("sums: a < b > c") && /WARNING: browser/.test(text) && !/WARNING: unit/.test(text));
  const skipped = join(dir, "skipped.xml"), py = join(dir, "py.xml");
  writeFileSync(skipped, `<testsuite name="s"><testcase name="x" time="0"><skipped/></testcase></testsuite>`);
  writeFileSync(py, `<testsuite name="pytest"><testcase classname="tests.cart" name="a" time="2"/><testcase classname="tests.pay" name="b" time="1"/></testsuite>`);
  assert.match(run("slow-tests", `py=${py}`, `py=${skipped}`), /py: 2 tests[\s\S]*2\.0 s {2}tests\.cart: a/);
  for (const bad of [["unit"], [`unit=${skipped}`], [`unit=${join(dir, "events.jsonl")}`], [`unit=${unit}`, "--limit", "unit=5"]]) assert.equal(spawnSync(process.execPath, [script("slow-tests"), ...bad]).status, 1);
});

test("what began before the period keeps its order", () => {
  const m = measure([event(-60, 30, "A", "first"), event(-30, 20, "A", "second")], T, T + HOUR);
  assert.deepEqual(m.kinds.map((k) => [k.name, k.ms / MIN]), [["second", 20], ["first", 10]]);
});

test("days go back on the calendar, also when one has 23 or 25 hours", () => {
  const code = `import { back, DAY } from ${JSON.stringify(new URL("../skills/optimize-workflow/report.mjs", import.meta.url).href)}; for (const d of [[2026, 2, 9], [2026, 10, 2], [2026, 5, 2]]) { const x = new Date(back(new Date(...d).getTime(), DAY)); console.log(x.getDate(), x.getHours()); }`;
  assert.equal(execFileSync(process.execPath, ["--input-type=module", "-e", code], { encoding: "utf8", env: { ...process.env, TZ: "America/Los_Angeles" } }).trim().replace(/\s+/g, " "), "8 0 1 0 1 0");
  assert.equal(back(T, DAY / 2), T - DAY / 2);
});

test("sessions in one file stay apart, two collections are refused, and an address shows no query", () => {
  const rows = ["one-session", "two-session"].flatMap((session_id, i) => [{ time: T / 1000 + i * 60, session_id, cwd: `/w/${i ? "blog" : "shop"}`, call_id: 1, name: "shell", arguments: { cmd: "npm test" } }, { time: T / 1000 + 600 + i * 60, session_id, call_id: 1, type: "result" }]);
  const log = save("two-sessions.jsonl", [rows[0], rows[2], rows[1], rows[3]]), found = collected(log);
  assert.deepEqual(found.map((e) => [e.project, (Date.parse(e.end) - Date.parse(e.start)) / MIN]), [["shop", 10], ["blog", 10]]);
  assert.notEqual(found[0].who, found[1].who);
  const [a, b] = ["ca.jsonl", "cb.jsonl"].map((name) => { const out = join(dir, name); run("collect", log, "--out", out, "--to", "2030-01-03"); return out; });
  assert.equal(spawnSync(process.execPath, [script("report"), a, b, "--to", "2030-01-03", "--out", join(dir, "two.html")]).status, 1);
  assert.equal(folder("https://git.example.com/team/shop?code=Private"), "shop");
});

test("a call counts as work up to one hour, and then as waiting", () => {
  const log = save("hour.jsonl", [60, 61].flatMap((minutes, i) => [{ time: T / 1000 + i * 7200, call_id: `call-hour${i}`, name: "shell", arguments: { cmd: "npm test" } }, { time: T / 1000 + i * 7200 + minutes * 60, call_id: `call-hour${i}`, type: "result" }]));
  const out = join(dir, "hour-e.jsonl"); run("collect", log, "--out", out, "--to", "2030-01-03");
  assert.deepEqual(read(out).filter((e) => e.what.startsWith("npm test")).map((e) => e.kind), ["other tests", "waiting, cause not known"]);
});
