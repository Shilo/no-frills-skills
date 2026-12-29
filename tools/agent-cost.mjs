#!/usr/bin/env node
// Shows what T3 Code threads and their delegated children cost, in API list prices. Reads only numbers and titles, writes nothing.
//
//   node tools/agent-cost.mjs                     the 15 most expensive root threads of the last 7 days
//   node tools/agent-cost.mjs --days 1 --top 30
//   node tools/agent-cost.mjs --thread <id>       one thread with every child, by model and effort
//   node tools/agent-cost.mjs --models --days 7   total by model and effort
// Limit: the price uses the model of each turn, but the names of model and effort are those that the thread has now. If you switch within a thread, use --each.
//   add --json for machine-readable output
//
// Subscriptions do not bill these amounts. Use them to compare, and `t3 usage limits` for the quota that is left.
import { DatabaseSync } from "node:sqlite";
import { readFileSync } from "node:fs";
import { homedir } from "node:os";
import { join } from "node:path";

const args = process.argv.slice(2);
const flag = (name) => args.includes(name);
const value = (name, fallback) => (flag(name) ? args[args.indexOf(name) + 1] : fallback);
const base = join(process.env.T3CODE_HOME ?? join(homedir(), ".t3"), "userdata");
const rates = JSON.parse(readFileSync(join(base, "usage-model-rates.json"), "utf8")).document;
const db = new DatabaseSync(join(base, "statev2.sqlite"), { readOnly: true });

const rateOf = (model) => {
  const name = model.split("/").pop();
  return rates[model.replace("opencode-go/", "opencode_go/")] ?? rates[name] ?? rates[`deepseek/${name}`] ?? null;
};
const unpriced = new Set();
function price(model, u) {
  const r = rateOf(model);
  if (!r) return unpriced.add(model), 0;
  const fresh = Math.max(0, u.input - u.cached - u.written);
  // Claude Code on a subscription writes its cache for one hour, which costs twice the input price.
  const write = model.startsWith("claude") ? 2 * r.input_cost_per_token : (r.cache_creation_input_token_cost ?? r.input_cost_per_token);
  return fresh * r.input_cost_per_token + u.cached * (r.cache_read_input_token_cost ?? r.input_cost_per_token) + u.written * write + u.output * r.output_cost_per_token;
}

const since = new Date(Date.now() - Number(value("--days", 7)) * 864e5).toISOString();
const only = value("--thread", null);
const threads = new Map();
for (const row of db.prepare("select thread_id, title, payload_json from orchestration_v2_projection_threads").iterate()) {
  const p = JSON.parse(row.payload_json);
  const effort = (p.modelSelection?.options ?? []).find?.((o) => /effort|variant/i.test(o.id))?.value ?? "default";
  threads.set(row.thread_id, { id: row.thread_id, title: row.title, model: p.modelSelection?.model ?? "?", effort, root: p.lineage?.rootThreadId ?? row.thread_id });
}
if (only && !threads.has(only)) throw new Error(`No thread ${only}`);

const spent = new Map();
const turns = db.prepare("select thread_id, started_at, payload_json from orchestration_v2_projection_provider_turns" + (only ? "" : " where started_at > ?"));
for (const row of only ? turns.iterate() : turns.iterate(since)) {
  const t = threads.get(row.thread_id);
  if (!t || (only && t.root !== only && t.id !== only)) continue;
  const p = JSON.parse(row.payload_json);
  const u = p.turnTokenUsage;
  if (!u) continue;
  const s = spent.get(t.id) ?? { ...t, turns: 0, input: 0, cached: 0, written: 0, output: 0, usd: 0, minutes: 0 };
  const use = { input: u.inputTokens ?? 0, cached: u.cachedInputTokens ?? 0, written: u.cacheCreationTokens ?? 0, output: u.outputTokens ?? 0 };
  s.turns++;
  for (const k of Object.keys(use)) s[k] += use[k];
  s.usd += price(p.model ?? u.models?.[0] ?? t.model, use);
  if (p.startedAt && p.completedAt) s.minutes += (Date.parse(p.completedAt) - Date.parse(p.startedAt)) / 6e4;
  spent.set(t.id, s);
}

const group = (list, key, name) => {
  const out = new Map();
  for (const s of list) {
    const g = out.get(key(s)) ?? { name: name(s), threads: 0, turns: 0, input: 0, output: 0, usd: 0 };
    g.threads++;
    for (const k of ["turns", "input", "output", "usd"]) g[k] += s[k];
    out.set(key(s), g);
  }
  return [...out.values()].sort((a, b) => b.usd - a.usd);
};
const list = [...spent.values()].sort((a, b) => b.usd - a.usd);
const rows = only || flag("--each") ? list.map((s) => ({ name: s.title, model: `${s.model} ${s.effort}`, turns: s.turns, minutes: +s.minutes.toFixed(1), input: s.input, output: s.output, usd: s.usd, id: s.id }))
  : flag("--models") ? group(list, (s) => `${s.model} ${s.effort}`, (s) => `${s.model} ${s.effort}`)
  : group(list, (s) => s.root, (s) => `${threads.get(s.root)?.title ?? "?"} (${s.root.slice(0, 8)})`).slice(0, Number(value("--top", 15)));

if (flag("--json")) console.log(JSON.stringify(rows, null, 2));
else {
  console.table(rows.map(({ id, ...r }) => ({ ...r, name: String(r.name).slice(0, 60), input: `${(r.input / 1e6).toFixed(2)}M`, output: `${(r.output / 1e3).toFixed(0)}k`, usd: r.usd.toFixed(2) })));
  console.log(`Total: $${list.reduce((a, s) => a + s.usd, 0).toFixed(2)} in list prices`);
}
if (unpriced.size) console.error(`No price known, counted as $0: ${[...unpriced].join(", ")}`);
