#!/usr/bin/env node
// Makes events for report.mjs from git history and from session logs in JSON Lines. It knows no app: it pairs each call with its result by id.
//   node collect.mjs <log file, folder, or git repository>... --out events.jsonl [--days 14] [--from date] [--to date] [--project name]
//     [--time a.b] [--id a.b] [--kind "name=regex"]...   fields and kinds, if the log uses other names or the words below do not fit
// Only short labels leave a log: the name of a tool, or of a program with its subcommand. No values, texts, paths, or results.
import { execFileSync } from "node:child_process";
import { createHash, randomBytes } from "node:crypto";
import { createReadStream, createWriteStream, existsSync, readdirSync, statSync } from "node:fs";
import { basename, join, resolve } from "node:path";
import { createInterface } from "node:readline";
import { clean, options, outputFlag, period, projectName, time, HOUR, MIN } from "./report.mjs";

const o = options(process.argv.slice(2), ["out", "days", "from", "to", "project", "time", "id", "kind"]);
const stop = (message) => { console.error(message); process.exit(1); };
if (!o.files.length || !o.out) stop("Name at least one log, folder, or repository, and --out events.jsonl. More: REPORT.md");
const [from, to] = period({ ...o, days: o.days ?? 14 }), SILENT = 15 * MIN, LONGEST = HOUR, salt = randomBytes(16);
const KINDS = [...[o.kind ?? []].flat().map((k) => [k.slice(0, k.indexOf("=")), new RegExp(k.slice(k.indexOf("=") + 1), "i")]),
  ["uploads and releases", /\b(deploy|publish|release|upload|rsync|scp|sftp)/i], ["browser and end-to-end tests", /playwright|cypress|puppeteer|selenium|webdriver|wdio|\be2e|e2e\b|end-to-end|browsers?[-:. ]?tests?|tests?[-:. ]?browsers?/i],
  ["other tests", /(?<!la)test(?!-(path|connection|json)\b)|spec\b|jest|mocha/i], ["checks without tests", /lint|check(?!out|-ignore|-ref)|verify|phpstan|mypy|ruff|prettier|clippy/i],
  ["builds and installs", /build|compile|\b(tsc|webpack|vite|make|cmake|gradle|mvn|msbuild|install|ci)\b/i], ["own scripts", /^(node|deno|bun|python\d?|py|ruby|perl|php|bash|sh|pwsh|powershell)\b/i],
  ["version control", /^(git|gh|glab|svn|hg|jj)\b/i],
  ["reading", /^(cat|sed|awk|rg|grep|ls|head|tail|find|wc|pwd|jq|sort|diff|stat|du|tree|type|dir|get-\w+|select-\w+|test-path)\b/i]];
const OWN = [o.kind ?? []].flat().length; // The first ones come from --kind. They look at the whole command, the words above only at its label.
const SUB = /^(git|gh|npm|npx|pnpm|yarn|bun|deno|cargo|go|docker|dotnet|make|gradle|mvn|pip|uv|kubectl|terraform|composer|flutter|swift|just)$/i;
const RUNNER = /^(node|deno|bun|python\d?|py|ruby|perl|php|bash|sh|pwsh|powershell)$/i;

// "cd a && KEY=1 npm run test -- --x=y | tail" becomes ["npm run test"]. Quoted text goes first, so that no value can look like a program.
function programs(command) {
  const bare = command.replace(/<<-?\s*(['"]?)(\w+)\1[\s\S]*?(\n\s*\2\b|$)/g, " ").replace(/\\["'`]/g, "").replace(/"[^"]*"|'[^']*'|`[^`]*`/g, " ~ ").split(/["'`]/)[0];
  const found = []; let begun = false;
  for (const text of bare.split(/&&|\|\||[;\n|]/)) {
    const words = text.trim().split(/\s+/); let w = 0;
    while (/^(\w+=\S*|sudo|time|env|nice|exec|do|then|else|&|!|timeout|\d+[smh]?)$/.test(words[w] ?? "")) w++;
    const name = basename((words[w] ?? "").replaceAll("\\", "/")).replace(/\.(exe|cmd|bat)$/i, "");
    if (!text.trim() || /^(cd|set-location|export|set|echo|then|fi|done|for|while|if)$/i.test(name) || words[w] === undefined) continue; // Says nothing about the work.
    const lead = !begun; begun = true;
    if (!/^[a-z][a-z._-]{0,24}\d{0,2}$/i.test(name)) continue;
    let label = name; const rest = words.slice(w + 1);
    if (SUB.test(name)) for (const x of rest.slice(0, rest[0] === "run" ? 2 : 1)) if (/^[a-z][a-z:_-]{0,24}(\d{1,2}[a-z:_-]{0,16})?$/i.test(x)) label += ` ${x}`;
    const module = /^(python\d?|py)$/i.test(name) && rest[rest.indexOf("-m") + 1];
    if (module && rest.includes("-m") && /^[a-z][a-z._]{0,24}$/i.test(module)) label += ` -m ${module}`;
    else if (RUNNER.test(name)) { const file = basename((rest.find((x) => /\.(m?[jt]s|cjs|py|sh|ps1|rb|php)$/i.test(x)) ?? "").replaceAll("\\", "/")); label += rest.includes("--test") ? " --test" : /^[\w.-]{1,40}$/.test(file) ? ` ${file}` : ""; }
    const whole = text.trim(), tests = KINDS.findIndex(([n], i) => i >= OWN && n.startsWith("browser and")); let rank = KINDS.findIndex(([, words], i) => words.test(i < OWN ? whole : label));
    if (rank >= OWN && /\bplaywright\S* install\b/.test(whole)) rank = KINDS.findIndex(([n], i) => i >= OWN && n.startsWith("builds"));
    if (rank >= OWN && /\btsc\b.*--noEmit\b/i.test(whole)) rank = tests + 2;
    if (rank === tests + 1 && KINDS[tests][1].test(whole)) rank = tests; // "npm test -- e2e/cart" and "node --test browser.test.js" name it only after the label.
    if (rank >= 0 || /^(start-)?sleep$/i.test(name) || lead) found.push({ label, rank: rank < 0 ? 99 : rank });
  }
  return found.sort((x, y) => x.rank - y.rank);
}

function describe(name, input) {
  const words = clean(name.split(/__|\./).at(-1).replace(/([a-z])([A-Z])/g, "$1 $2").replaceAll("_", " ")).slice(0, 40), text = typeof input === "string" ? input : "";
  let given = input; if (/^\s*\{/.test(text)) try { given = JSON.parse(text); } catch { /* program code, not JSON */ }
  let command = given?.command ?? given?.cmd ?? given?.script ?? text.match(/\b(?:cmd|command)["']?\s*:\s*(["'`])([\s\S]*?[^\\])\1/)?.[2];
  if (Array.isArray(command)) command = /^-\w*c$/.test(command[1]) ? command[2] : command.join(" ");
  if (/\b(ask|question|approval)\b/i.test(words)) return { kind: "waiting for a person", what: words };
  if (/\b(agents?|subagents?|task|delegate|spawn)\b/i.test(words) && !/\b(list|create|update|get|send)\b/i.test(words)) return { kind: "waiting for an agent", what: words };
  if (/^\*\*\* (Begin|Add|Update)|\bapply_patch\b/m.test(text) || /\b(write|edit|patch|replace)\b/i.test(words) && !/stdin/.test(words)) return { kind: "writing files", what: words };
  if (/^(wait|poll|write stdin|.* output)$/i.test(words)) return { follow: true, kind: "waiting, cause not known", what: words };
  if (typeof command === "string") {
    const all = programs(command), top = all[0];
    // A sleep beside mere reading, or in a loop, watches something else.
    if (/(^|[\s;&(])(start-)?sleep\s+[\w$-]/i.test(command.replace(/"[^"]*"|'[^']*'/g, "")) && (!top || top.rank === 99 || KINDS[top.rank][0] === "reading" || /\b(until|while)\b/.test(command))) return { kind: "waiting, cause not known", what: "sleep" };
    if (/<<|\bsed -i/.test(command) && (!top || top.rank === 99 || KINDS[top.rank][0] === "reading")) return { kind: "writing files", what: "write by command" };
    return { kind: KINDS[top?.rank]?.[0] ?? "other commands", what: top?.label ?? "command", server: /\b(serve|server|dev|watch|preview|start)\b/.test(top?.label), full: command.replace(/\s*\d?>&?\d?\s*\S*|\|\s*(tail|head|grep|rg|cat)\b.*/g, ""), changes: /\bsed -i|<<|[^&\d]>\s*[\w./]|\bgit\b.*\b(merge|rebase|pull|checkout|switch|reset|cherry-pick|stash|apply)\b/.test(command) };
  }
  const kind = /\b(sleep|wait|yield)\b/i.test(words) ? "waiting, cause not known" : KINDS.find(([, r]) => r.test(words))?.[0] ?? (/\b(read|grep|glob|search|fetch|view|list)\b/i.test(words) ? "reading" : "other tools");
  return { kind, what: words };
}

const isId = (x) => (typeof x === "string" && x !== "") || typeof x === "number";
const pick = (line, path) => path.split(".").reduce((x, key) => x?.[key], line);
const first = (line, names) => { for (const x of [line, line.message, line.payload]) for (const n of names) if (isId(x?.[n])) return x[n]; };
// Calls and results of one line, wherever they are, but never inside of what a call was given or gave back.
function* parts(x, depth = 0) {
  if (!x || typeof x !== "object" || depth > 5) return;
  if (Array.isArray(x)) { for (const y of x) yield* parts(y, depth + 1); return; }
  const id = (o.id && pick(x, o.id)) ?? x.call_id ?? x.tool_call_id ?? x.tool_use_id ?? x.toolUseId ?? x.toolCallId ?? x.callId ?? x.id, name = x.name ?? x.function?.name;
  const given = x.input ?? x.arguments ?? x.args ?? x.parameters ?? x.action ?? x.function?.arguments;
  if (isId(id) && typeof name === "string" && given !== undefined) { yield { id: String(id), name, given }; return; }
  if (isId(id) && (/result|output/i.test(x.type ?? "") || x.role === "tool")) { yield { id: String(id), failed: x.is_error === true || x.isError === true }; return; }
  for (const key of ["message", "payload", "item", "content", "tool_calls", "parts"]) yield* parts(x[key], depth + 1);
}

const MARK = '{"note":"made by optimize-workflow collect"}', seen = new Set(), authors = new Map(), count = { logs: 0, events: 0, copies: 0, open: 0, noTime: 0 };
const sources = o.files.flatMap((path) => {
  if (!existsSync(path)) { console.error(`Not found: ${path}`); process.exitCode = 1; return []; }
  if (existsSync(join(path, ".git"))) return [{ path, git: true }];
  return statSync(path).isFile() ? [{ path }] : readdirSync(path, { recursive: true }).filter((f) => /\.(jsonl|ndjson)$/i.test(f)).map((f) => ({ path: join(path, f) }));
});
if (process.exitCode) stop("Nothing was written.");
let flags; try { flags = outputFlag(resolve(o.out), sources.map((x) => x.path), MARK); } catch (error) { stop(error.message); }
const out = createWriteStream(resolve(o.out), { flags });
out.on("error", (error) => stop(error.message));
out.write(`${MARK}\n`);

// Sessions and agents get numbers, because names of files and ids can tell something private.
const numbers = { session: new Map(), agent: new Map() };
const numbered = (kind, key) => { const all = numbers[kind]; if (!all.has(key)) all.set(key, `${kind} ${all.size + 1}`); return all.get(key); };

// A continued log repeats an older one, so the same call at the same time counts once. A short id such as 7 is not unique, so it counts only within its task.
function put({ id, ...e }) {
  if (e.end < from || e.start > to) return;
  if (id) {
    const key = createHash("md5").update(JSON.stringify([id, e.start, e.end, id.length < 8 && [e.project, e.task]])).digest("base64");
    if (seen.has(key)) { count.copies++; return; }
    seen.add(key);
  }
  count.events++;
  out.write(`${JSON.stringify({ ...e, ...(e.what && { what: clean(e.what) }), start: new Date(e.start).toISOString(), end: new Date(e.end).toISOString() })}\n`);
}

async function readLog(file) {
  const people = new Map(), projects = new Map(); let session, timed = false;
  for await (const line of createInterface({ input: createReadStream(file, { highWaterMark: 1 << 20 }), crlfDelay: Infinity })) {
    let d; try { d = JSON.parse(line); } catch { continue; }
    if (!d || typeof d !== "object") continue;
    const ids = ["session_id", "sessionId", "thread_id", "conversation_id"];
    session = ids.map((n) => d[n]).find(isId) ?? session ?? first(d, ids); // A line that names its own session belongs there. Deeper ids can mean another one.
    const key = String(session ?? resolve(file)), folder = first(d, ["project", "cwd", "workdir", "repo"]);
    if (!projects.has(key) && (o.project || folder)) projects.set(key, projectName(o.project ?? folder));
    const project = projects.get(key);
    const t = time(o.time ? pick(d, o.time) : first(d, ["timestamp", "time", "ts", "created_at", "createdAt", "date"]));
    if (Number.isNaN(t)) continue;
    timed = true;
    const agent = String(first(d, ["agentId", "agent_id"]) ?? ""), task = numbered("session", key), who = numbered("agent", `${key}|${agent}`);
    if (!people.has(who)) people.set(who, { calls: new Map(), running: new Set(), background: new Map(), edits: 0, at: t, spoke: true });
    const p = people.get(who), emit = (start, end, e) => end > start && put({ id: `${who}|${e.kind}|${e.what}`, project: project ?? "not named", who, task, ...e, start, end });
    const finish = (e, end, failed) => emit(e.start, end, { ...e, ...(end - e.start > LONGEST && !/^wait/.test(e.kind) && { kind: "waiting, cause not known", what: `${e.what}, open for over an hour` }), ...(failed && { result: "failed" }) });
    for (const [id, e] of p.background) { // A later text that names the id, not as a value of its own, tells that the background run ended. A bare number could be anything.
      const i = /\D/.test(id) ? line.indexOf(id) : -1; if (i < 0 || /\w/.test(line[i + id.length] ?? "") || (line[i - 1] === '"' && line[i + id.length] === '"')) continue;
      finish(e, t); p.background.delete(id);
    }
    const all = [...parts(d)], calls = all.filter((x) => x.name && !p.calls.has(x.id)).map((x) => ({ ...x, ...describe(x.name, x.given) })), results = all.filter((x) => !x.name && p.calls.has(x.id));
    const role = d.role ?? d.message?.role ?? d.payload?.role ?? d.type, type = d.payload?.type ?? d.type ?? "";
    const person = /^(user|human|developer)$/.test(role) && !results.length, model = /^(assistant|model|ai)$/.test(role) || /^(reasoning|thinking)$/.test(type);
    if (!calls.length && !results.length && !person && !model) continue;
    // The time between two lines, when no call was open: the model worked, or everything stood still.
    if (!p.running.size && t > p.at && !results.length) {
      const kind = person && p.spoke ? "waiting for the next message" : t - p.at > SILENT ? "waiting, cause not known" : calls.some((c) => c.kind === "writing files") ? "writing files" : "thinking and answering";
      emit(p.at, t, { kind, what: /^wait/.test(kind) ? "no activity" : kind });
    }
    if (person) p.running.clear();
    for (const c of calls) {
      if (c.follow && p.last) ({ kind: c.kind, what: c.what } = p.last); else if (c.full) p.last = c;
      if (c.kind === "writing files" || c.changes) p.edits++;
      const state = c.full && /tests\b|^builds/.test(c.kind) ? createHash("sha256").update(salt).update(`${file}|${who}|${p.edits}|${c.full}`).digest("hex").slice(0, 12) : undefined;
      const e = { id: c.id, start: t, kind: c.kind, what: c.what, ...(state && { state }) };
      p.calls.set(c.id, e); p.running.add(c.id);
      if (c.given && typeof c.given === "object" && Object.entries(c.given).some(([k, v]) => /background/i.test(k) && v === true) && !/agent/.test(c.kind)) { // A server runs all day and is no work. Reading in the background watches something.
        e.background = true; e.server = c.server; if (c.kind === "reading") e.kind = "waiting, cause not known";
      }
    }
    for (const r of results) {
      const { background, server, done, ...e } = p.calls.get(r.id); if (done) continue;
      p.calls.set(r.id, { done: true }); p.running.delete(r.id);
      if (background && !r.failed) { if (!server) p.background.set(r.id, e); continue; }
      finish(e, t, r.failed);
    }
    p.at = Math.max(p.at, t); p.spoke = model && !calls.length && !/^(reasoning|thinking)$/.test(type) && ![d.message?.content].flat().some((c) => c?.type === "thinking") || (p.spoke && !calls.length && !results.length && !person && !model);
  }
  if (timed) count.logs++; else count.noTime++;
  for (const p of people.values()) count.open += p.background.size + [...p.calls.values()].filter((c) => !c.done).length;
}

function readGit(folder) {
  const text = execFileSync("git", ["-C", folder, "log", "--all", `--since=${new Date(from).toISOString()}`, `--until=${new Date(to).toISOString()}`, "--format=%H%x1f%cI%x1f%ae%x1f%p%x1f%s"], { encoding: "utf8", maxBuffer: 1 << 28 });
  const project = projectName(o.project ?? resolve(folder));
  for (const [id, when, author, parents, subject] of text.split("\n").filter(Boolean).map((l) => l.split("\x1f"))) {
    if (!authors.has(author)) authors.set(author, `author ${authors.size + 1}`);
    const task = subject.match(/#\d+|\b[A-Z][A-Z0-9]+-\d+\b/)?.[0];
    put({ start: Date.parse(when), end: Date.parse(when), project, who: authors.get(author), kind: parents.includes(" ") ? "merge" : "commit", id, ...(task && { task }) });
  }
}

for (const { path, git } of sources) {
  if (git) readGit(path); else if (statSync(path).mtimeMs >= from) await readLog(path);
}
if (count.open) out.write(`{"note":"calls without an end","open":${count.open}}\n`);
await new Promise((done) => out.end(done));
console.log(`${resolve(o.out)}\n${count.events} events from ${count.logs} logs. Left out: ${count.copies} copies, ${count.open} calls without an end, ${count.noTime} files without a time.`);
