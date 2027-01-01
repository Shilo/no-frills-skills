#!/usr/bin/env node
// Turns event files into one HTML page that shows where the time went. Form of an event: REPORT.md.
//   node report.mjs events.jsonl [more.jsonl] [--days 7] [--from 2030-01-01] [--to 2030-01-07] [--project name] [--out report.html]
import { closeSync, createReadStream, existsSync, openSync, readSync, realpathSync, statSync, writeFileSync } from "node:fs";
import { createInterface } from "node:readline";
import { homedir } from "node:os";
import { basename, resolve } from "node:path";
import { pathToFileURL } from "node:url";
import { HEAD, page } from "./page.mjs";

export const MIN = 60e3, HOUR = 3600e3, DAY = 24 * HOUR;

// The name of a folder without the way to it. A home folder has the name of a person, so it is only "home".
export function folder(path) {
  const parts = String(path ?? "").replace(/^(\w+:\/\/[^?#]*)[?#].*$/s, "$1").replaceAll("\\", "/").split("/").filter(Boolean), name = parts.at(-1) ?? "";
  return /^(users|home)$/i.test(parts.at(-2) ?? "") || /^(~|root)$/.test(name) || name === basename(homedir()) ? "home" : name;
}

const SENSITIVE = new RegExp([/(pass(word|wd|phrase)?|pwd|secret|token|key|authorization|credentials?)["']?\s*([=:]|\s["'])/, /--?[\w-]*(pass(word|wd|phrase)?|pwd|secret|token|key)\s+\S/,
  /\bbearer\s+\S/, /\bbasic\s+(?=\S*[\d=])[\w+/=-]{4,}/, /\s-u\s*\S+:/, /:\/\/[^\s/]*@/, /[\w.+-]+@[\w-]+\.\w/, /\b(sk|pk|gh[a-z]|glpat|xox[a-z])[-_]\w{8}/].map((x) => x.source).join("|"), "i");
const LONG = /(?=[a-z0-9+=]*\d)(?=[a-z0-9+=]*[a-z])[a-z0-9+=]{16,}/gi; // Looks like a key.

// The last guard: a label is short, has no user name of a path, and is dropped as a whole if it may hold a key or an address.
export function clean(text) {
  const label = String(text ?? "").replace(/\s+/g, " ");
  if (SENSITIVE.test(label) || label.search(LONG) >= 0) return "(hidden)";
  return label.replace(/(?:[a-z]:|\w+:\/\/)?[\\/](?:[^\s\\/]+[\\/]+)*(?:users|home)[\\/]+[^\\/]+((?:[\\/]+[^\\/\s]+)*)[\\/]*/gi, (_, rest) => (rest ? folder(rest) : "home")).trim().slice(0, 80);
}
// A project keeps its name, because the page is useless without it. Only what looks like a key goes.
export const projectName = (path) => { const name = folder(path); return SENSITIVE.test(name) ? "(hidden)" : name.replace(LONG, "(hidden)").slice(0, 80); };

// Says how to open an output: a new file, or an earlier output of ours. Never an input, also not by a link, and no other file.
export function outputFlag(out, inputs, mark) {
  if (!existsSync(out)) return "wx";
  const id = (file) => { const s = statSync(file, { bigint: true }); return `${s.dev}:${s.ino}`; };
  if (inputs.some((file) => existsSync(file) && id(file) === id(out))) throw new Error(`${out} is an input. Nothing was written. Choose another --out`);
  const start = Buffer.alloc(400);
  if (statSync(out).isFile()) { const fd = openSync(out, "r"); try { readSync(fd, start, 0, 400, 0); } finally { closeSync(fd); } }
  if (!start.toString().startsWith(mark)) throw new Error(`${out} exists and was not made by this script. Nothing was written. Choose another --out`);
  return "w";
}

// A number of seconds or milliseconds, or a date. A date without an hour means midnight on this computer.
export function time(value) {
  if (typeof value === "number") return value > 1e11 ? value : value > 1e8 ? value * 1000 : NaN;
  if (typeof value !== "string") return NaN;
  return Date.parse(/^\d{4}-\d\d-\d\d$/.test(value) ? `${value}T00:00` : value);
}

export function options(args, known) {
  const found = { files: [] };
  for (let i = 0; i < args.length; i++) {
    if (!args[i].startsWith("--")) { found.files.push(args[i]); continue; }
    const name = args[i].slice(2);
    if (!known.includes(name)) throw new Error(`Unknown option ${args[i]}. Known: ${known.map((k) => `--${k}`).join(" ")}`);
    if (args[++i] === undefined) throw new Error(`--${name} needs a value`);
    (found[name] ??= []).push(args[i]);
  }
  for (const name of known) found[name] = found[name]?.length > 1 ? found[name] : found[name]?.[0];
  return found;
}

// So many days earlier on the calendar, because a day can have 23 or 25 hours.
export function back(t, ms) {
  const n = Math.round(ms / DAY), d = new Date(t);
  return n && Math.abs(ms - n * DAY) <= HOUR ? d.setDate(d.getDate() - n) : t - ms;
}

export function period({ days = 7, from, to }, now = Date.now()) {
  let b = to ? time(to) : now;
  if (to?.length === 10) { const d = new Date(b); b = new Date(d.getFullYear(), d.getMonth(), d.getDate() + 1).getTime(); }
  const a = from ? time(from) : back(b, Number(days) * DAY);
  if (!(a < b)) throw new Error("The period is empty or not a date. Use --days 7, or --from and --to with dates such as 2030-01-31");
  return [a, b];
}

export async function load(files, project) {
  const events = [], bad = { lines: 0, backwards: 0, open: 0 }; let collected = 0;
  for (const file of files) for await (const line of createInterface({ input: createReadStream(file), crlfDelay: Infinity })) {
    if (!line.trim()) continue;
    let e; try { e = JSON.parse(line); } catch { bad.lines++; continue; }
    if (/^made by .* collect$/.test(e?.note) && ++collected > 1) throw new Error("Two files of the collector both begin with agent 1, so their people would be mixed up. Give the collector all logs in one call.");
    if (e?.note) { bad.open += Number(e.open) || 0; continue; } // From the collector.
    const start = time(e?.start), end = e?.end == null ? start : time(e.end);
    if (Number.isNaN(start) || Number.isNaN(end)) { bad.lines++; continue; }
    if (end < start) { bad.backwards++; continue; }
    if (project && String(e.project ?? "").toLowerCase() !== project.toLowerCase()) continue;
    const kind = clean(e.kind) || "not named";
    events.push({ start, end, kind, what: clean(e.what) || kind, who: clean(e.who) || "not named", project: projectName(e.project),
      task: clean(e.task), state: String(e.state ?? ""), result: clean(e.result), raw: { who: String(e.who ?? ""), task: JSON.stringify([e.project, e.task]), what: JSON.stringify([e.project, e.what, e.state]) }, wait: /^wait/i.test(kind) });
  }
  return { events, bad };
}

// Joins overlapping [start, end] and returns the pieces in order.
export function union(spans) {
  const out = [];
  for (const [a, b] of [...spans].sort((x, y) => x[0] - y[0])) {
    if (out.length && a <= out.at(-1)[1]) out.at(-1)[1] = Math.max(out.at(-1)[1], b); else out.push([a, b]);
  }
  return out;
}
export const length = (spans) => spans.reduce((sum, [a, b]) => sum + b - a, 0);

// Two names that look the same after clean() stay two: e.raw has what the file says.
// Each moment of one person or agent counts once: work before waiting, and then what started last.
export function once(events) {
  const people = new Map(), out = [];
  for (const e of events) if (e.end > e.start) add(people, e.raw?.who ?? e.who, e);
  const before = (x, y) => x.wait - y.wait || (y.began ?? y.start) - (x.began ?? x.start) || x.end - y.end;
  for (const list of people.values()) {
    list.sort((x, y) => x.start - y.start);
    const edges = [...new Set(list.flatMap((e) => [e.start, e.end]))].sort((x, y) => x - y);
    let open = [], next = 0;
    for (let i = 0; i + 1 < edges.length; i++) {
      open = open.filter((e) => e.end > edges[i]);
      while (next < list.length && list[next].start <= edges[i]) open.push(list[next++]);
      if (!open.length) continue;
      const e = open.reduce((x, y) => (before(x, y) <= 0 ? x : y)), last = out.at(-1);
      if (last?.e === e && last.end === edges[i]) last.end = edges[i + 1]; else out.push({ e, start: edges[i], end: edges[i + 1] });
    }
  }
  return out;
}

const add = (map, key, e) => (map.has(key) ? map.get(key).push(e) : map.set(key, [e]));
const group = (list, key, value) => {
  const sums = new Map();
  for (const x of list) sums.set(key(x), (sums.get(key(x)) ?? 0) + value(x));
  return [...sums].map(([name, ms]) => ({ name, ms })).sort((x, y) => y.ms - x.ms);
};

export function measure(all, a, b) {
  const events = all.filter((e) => (e.end > e.start ? e.end > a && e.start < b : e.start >= a && e.start < b));
  const cut = events.map((e) => ({ ...e, began: e.start, start: Math.max(a, e.start), end: Math.min(b, e.end) }));
  const pieces = once(cut), work = pieces.filter((p) => !p.e.wait), rest = pieces.filter((p) => p.e.wait);
  const ms = (p) => p.end - p.start, busy = union(work.map((p) => [p.start, p.end]));
  const days = [];
  for (let d = new Date(a); d < b;) {
    const next = new Date(d.getFullYear(), d.getMonth(), d.getDate() + 1), x = Math.max(a, d), y = Math.min(b, next);
    const inside = (p) => Math.max(0, Math.min(y, p.end) - Math.max(x, p.start)), today = work.filter(inside);
    days.push({ start: x, sum: today.reduce((s, p) => s + inside(p), 0), kinds: group(today, (p) => p.e.kind, inside),
      clock: busy.reduce((s, [start, end]) => s + inside({ start, end }), 0) });
    d = next;
  }
  const tasks = new Map();
  for (const e of cut) if (e.task) add(tasks, e.raw?.task ?? JSON.stringify([e.project, e.task]), e);
  const same = new Map();
  for (const e of events) if (e.state && !e.wait) add(same, e.raw?.what ?? JSON.stringify([e.project, e.what, e.state]), e);
  return {
    a, b, events: events.length, people: new Set(events.map((e) => e.raw?.who ?? e.who)).size, projects: group(work, (p) => p.e.project || "not named", ms),
    clock: length(busy), sum: work.reduce((s, p) => s + ms(p), 0), kinds: group(work, (p) => p.e.kind, ms), days,
    waiting: rest.reduce((s, p) => s + ms(p), 0), waits: group(rest, (p) => p.e.kind.replace(/^wait(ing|ed|s)?( for)?[:,]?\s*/i, "") || "not named", ms),
    moments: group(events.filter((e) => e.end === e.start), (e) => e.kind, () => 1),
    tasks: [...tasks.values()].map((list) => {
      const spans = union(list.filter((e) => !e.wait && e.end > e.start).map((e) => [e.start, e.end]));
      const start = list.reduce((m, e) => Math.min(m, e.start), Infinity), end = list.reduce((m, e) => Math.max(m, e.end), -Infinity);
      const marks = union(list.filter((e) => !e.wait).map((e) => [e.start, e.end])), stops = [[start, start], ...marks, [end, end]];
      const gap = stops.reduce((m, s, i) => (i ? Math.max(m, s[0] - stops[i - 1][1]) : 0), 0);
      return { name: list[0].task, project: list[0].project, start, end, work: length(spans), gap, marks };
    }).filter((t) => t.end > t.start).sort((x, y) => y.end - y.start - (x.end - x.start)),
    hasState: events.some((e) => e.state),
    repeats: [...same.values()].filter((list) => list.length > 1).map((list) => {
      const again = list.sort((x, y) => x.start - y.start).slice(1);
      return { what: list[0].what, runs: list.length, ms: again.reduce((s, e) => s + e.end - e.start, 0) };
    }).sort((x, y) => y.ms - x.ms),
    largest: events.filter((e) => !e.wait && e.end > e.start).sort((x, y) => y.end - y.start - (x.end - x.start)).slice(0, 10),
  };
}

async function main() {
  const o = options(process.argv.slice(2), ["days", "from", "to", "project", "out"]);
  if (!o.files.length) throw new Error("Name at least one event file. How to make one: REPORT.md");
  const out = resolve(o.out ?? "report.html"), flag = outputFlag(out, o.files, HEAD);
  const [a, b] = period(o), { events, bad } = await load(o.files, o.project);
  const now = measure(events, a, b), before = measure(events, back(a, b - a), a);
  if (!now.events) throw new Error(`No event in this period${o.project ? ` for the project ${o.project}` : ""}. Nothing was written.`);
  const first = events.reduce((m, e) => Math.min(m, e.start), Infinity), last = events.reduce((m, e) => Math.max(m, e.end), -Infinity);
  writeFileSync(out, page({ now, before: before.events ? before : null, bad, first, last, project: o.project }), { flag });
  console.log(`${out}\n${now.events} events, ${(now.clock / HOUR).toFixed(1)} h on the clock, ${(now.sum / HOUR).toFixed(1)} h of work added up, ${(now.waiting / HOUR).toFixed(1)} h of waiting`);
}

if (process.argv[1] && import.meta.url === pathToFileURL(realpathSync(process.argv[1])).href) {
  main().catch((error) => { console.error(error.message); process.exitCode = 1; });
}
