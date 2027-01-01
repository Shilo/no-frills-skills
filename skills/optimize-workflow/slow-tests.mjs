#!/usr/bin/env node
// Shows which tests cost the time, from JUnit XML, which most test runners can write. One name for each kind of test keeps them apart.
//   node slow-tests.mjs unit=unit.xml browser=e2e-1.xml browser=e2e-2.xml [--top 10] [--limit browser=20m]... [--before browser=old.xml]...
// It prints the names of tests, and these can hold values: look at the list before you share it.
// Over a limit, it prints a warning and still ends with 0. Times are added up, as if the tests ran one after the other.
import { readFileSync } from "node:fs";
import { options } from "./report.mjs";

const UNIT = { s: 1, m: 60, h: 3600 };
const dur = (s) => (s < 60 ? `${s.toFixed(1)} s` : s < 3600 ? `${(s / 60).toFixed(1)} min` : `${(s / 3600).toFixed(1)} h`);
const plain = (s) => s.replace(/&#x([0-9a-f]+);/gi, (_, n) => String.fromCodePoint(parseInt(n, 16))).replace(/&#(\d+);/g, (_, n) => String.fromCodePoint(Number(n)))
  .replace(/&(lt|gt|quot|apos);/g, (_, n) => ({ lt: "<", gt: ">", quot: '"', apos: "'" })[n]).replaceAll("&amp;", "&").replace(/\s+/g, " ").trim();

// Every test of one file, and where it stands: its file, its class, or its innermost suite. Node.js calls every class "test".
export function tests(xml) {
  const found = [], suites = [], bare = xml.replace(/<!--[\s\S]*?-->|<!\[CDATA\[[\s\S]*?\]\]>/g, "");
  for (const [, close, tag, rest, empty] of bare.matchAll(/<(\/?)(testsuite|testcase|skipped|failure|error)\b((?:"[^"]*"|'[^']*'|[^>"'])*?)(\/?)>/g)) {
    const attr = Object.fromEntries([...rest.matchAll(/([\w:-]+)\s*=\s*(?:"([^"]*)"|'([^']*)')/g)].map(([, k, a, b]) => [k, plain(a ?? b)]));
    if (tag === "testsuite") { if (close) suites.pop(); else if (!empty) suites.push(attr.file ?? attr.name ?? ""); continue; }
    if (close) continue;
    if (tag !== "testcase") { if (found.length) found.at(-1)[tag === "skipped" ? "skipped" : "failed"] = true; continue; }
    const text = attr.time ?? "", seconds = Number((text.includes(".") ? text.replaceAll(",", "") : text.replace(",", ".")) || NaN); // "1,234.5" and "0,125"
    found.push({ name: attr.name ?? "", place: attr.file ?? (attr.classname === "test" ? undefined : attr.classname) ?? suites.at(-1) ?? "", seconds, timed: Number.isFinite(seconds) });
  }
  return found;
}

const named = (list, what) => [list ?? []].flat().map((x) => { const i = x.indexOf("="); if (i < 1) throw new Error(`${what} needs a name, such as unit=${x}`); return [x.slice(0, i), x.slice(i + 1)]; });
function read(list) {
  const kinds = new Map();
  for (const [kind, file] of list) {
    const all = tests(readFileSync(file, "utf8")), run = all.filter((t) => !t.skipped && t.timed);
    if (!all.length) throw new Error(`${file} has no tests. Is it JUnit XML?`);
    const k = kinds.get(kind) ?? { run: [], left: 0 }; for (const t of run) k.run.push(t); k.left += all.length - run.length; kinds.set(kind, k);
  }
  for (const [kind, { run }] of kinds) if (!run.length) throw new Error(`No test of the kind ${kind} ran and has a time.`);
  return kinds;
}
const sum = (list) => list.reduce((s, t) => s + t.seconds, 0);

function main() {
  const o = options(process.argv.slice(2), ["top", "limit", "before"]);
  if (!o.files.length) throw new Error("Name at least one file, such as unit=unit.xml. More: TESTS.md");
  const now = read(named(o.files, "A file")), before = read(named(o.before, "--before")), top = Number(o.top ?? 10);
  const limits = named(o.limit, "--limit").map(([kind, text]) => {
    const [, n, unit] = text.match(/^(\d+(?:\.\d+)?)([smh])$/) ?? [];
    if (!n || !now.has(kind)) throw new Error(`--limit ${kind}=${text} needs a kind that was given, and a time such as 90s, 20m, or 1h`);
    return [kind, n * UNIT[unit]];
  });
  for (const [kind, { run, left }] of now) {
    const all = sum(run), old = before.get(kind)?.run, sorted = run.toSorted((x, y) => y.seconds - x.seconds), tenth = Math.ceil(run.length / 10), places = new Map();
    for (const t of run) places.set(t.place, (places.get(t.place) ?? 0) + t.seconds);
    console.log(`\n${kind}: ${run.length} tests, ${dur(all)} added up. The slowest tenth (${tenth}) takes ${all ? Math.round((100 * sum(sorted.slice(0, tenth))) / all) : 0}%.${left ? ` Not counted: ${left} skipped or without a time.` : ""}`);
    if (old) console.log(`  Before: ${old.length} tests, ${dur(sum(old))}.`);
    const failed = run.filter((t) => t.failed); if (failed.length) console.log(`  Failed: ${failed.length} tests, ${dur(sum(failed))}.`);
    console.log("  Slowest tests"); for (const t of sorted.slice(0, top)) console.log(`  ${dur(t.seconds).padStart(9)}  ${t.place ? `${t.place}: ` : ""}${t.name}`);
    if (places.size > 1) { console.log("  Slowest files or groups"); for (const [place, s] of [...places].sort((x, y) => y[1] - x[1]).slice(0, top)) console.log(`  ${dur(s).padStart(9)}  ${place || "not named"}`); }
  }
  for (const [kind, limit] of limits) { const all = sum(now.get(kind).run); if (all > limit) console.log(`\nWARNING: ${kind} tests take ${dur(all)} added up, over the limit of ${dur(limit)}. Make one faster, or remove one, before you add more.`); }
}

if (import.meta.main ?? process.argv[1]?.endsWith("slow-tests.mjs")) try { main(); } catch (error) { console.error(error.message); process.exitCode = 1; }
