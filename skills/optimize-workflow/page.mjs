// Draws the page of report.mjs: one HTML text without any network, for dark and light, phone and desktop.
export const HEAD = '<!doctype html><html lang="en"><head><meta charset="utf-8"><meta name="generator" content="optimize-workflow report">';
const HOUR = 3600e3, DAY = 24 * HOUR, COLORS = 6, ROWS = 10;
const esc = (s) => String(s).replace(/[&<>"']/g, (c) => `&#${c.charCodeAt(0)};`);
const num = (n) => (n >= 100 ? Math.round(n).toLocaleString("en-US") : String(Number(n.toFixed(1))));
export const dur = (ms) => (ms < 59500 ? `${Math.round(ms / 1000)} s` : ms < HOUR - 30e3 ? `${Math.round(ms / 60e3)} min` : `${num(ms / HOUR)} h`);
const long = (ms) => (ms >= 2 * DAY ? `${num(ms / DAY)} days` : dur(ms));
const pct = (part, all) => (!all ? "0%" : part / all < 0.01 ? "under 1%" : `${Math.round((100 * part) / all)}%`);
const at = (t, o = { month: "short", day: "numeric", hour: "2-digit", minute: "2-digit", hour12: false }) => new Date(t).toLocaleString("en-US", o);
const day = (t) => at(t, { weekday: "short", month: "short", day: "numeric" });
const width = (x) => Math.max(0, x * 100).toFixed(2);
const tip = (text) => `data-tip="${esc(text)}" tabindex="0" aria-label="${esc(text)}"`;
const part = (title, note, body) => `<section><h2>${title}</h2><p class="note">${note}</p>${body}</section>`;
const times = (n, one, many = `${one}s`) => `${n.toLocaleString("en-US")} ${n === 1 ? one : many}`;
const more = (n, text) => (n > 0 ? `<p class="note">${text(n)}</p>` : "");
const table = (head, rows) => `<div class="scroll"><table><tr>${head.map((h) => `<th>${h}</th>`).join("")}</tr>${rows.map((r) => `<tr>${r.map((c) => `<td>${c}</td>`).join("")}</tr>`).join("")}</table></div>`;

const bars = (rows, all, color) => rows.map((r) => `<div class="row" ${tip(`${r.name}: ${dur(r.ms)}, ${pct(r.ms, all)}`)}><span class="name">${esc(r.name)}</span>
<span class="bar"><i style="width:${width(r.ms / rows[0].ms)}%;background:${color(r.name)}"></i></span><b>${pct(r.ms, all)}</b><span class="val">${dur(r.ms)}</span></div>`).join("");

export function page({ now, before, bad, first, last, project }) {
  const slot = new Map(now.kinds.slice(0, COLORS).map((k, i) => [k.name, `var(--c${i + 1})`])), color = (name) => slot.get(name) ?? "var(--other)";
  const fold = (rows) => (rows.length <= ROWS ? rows : [...rows.slice(0, ROWS - 1), { name: `${rows.length - ROWS + 1} smaller ones`, ms: rows.slice(ROWS - 1).reduce((s, r) => s + r.ms, 0) }]);
  const out = [], timed = now.sum > 0;
  const tile = (name, value, old, note) => `<div class="tile"><span>${name}</span><strong>${value}</strong><small>${note}${before?.sum && old !== undefined ? `<br>${old} in the period before` : ""}</small></div>`;
  if (timed || now.waiting) out.push(`<div class="tiles">${[
    tile("On the clock", dur(now.clock), before && dur(before.clock), "at least one was at work"),
    tile("All work added up", dur(now.sum), before && dur(before.sum), `by ${times(now.people, "person or agent", "people and agents")}`),
    timed ? tile("At work at once", num(now.sum / now.clock), before?.clock ? num(before.sum / before.clock) : undefined, "on average, while work went on") : "",
    now.waiting ? tile("Waiting added up", dur(now.waiting), before && dur(before.waiting), "not part of the work") : ""].join("")}</div>`);

  if (timed) out.push(part("What the work was", "Share of all work added up. Each moment of one person or agent counts once.", bars(fold(now.kinds), now.sum, color)));
  if (now.projects.length > 1) out.push(part("Which project", "Share of all work added up.", bars(fold(now.projects), now.sum, () => "var(--plain)")));
  if (now.waiting) out.push(part("What was waited for", "Added up over everybody who waited, also at night and side by side. It is not part of the work, and it does not say that somebody missed the time.", bars(fold(now.waits), now.waiting, () => "var(--wait)")));

  if (timed && now.days.length > 1) {
    const top = Math.max(...now.days.map((d) => d.sum)), shown = now.days.some((d) => d.kinds.some((k) => !slot.has(k.name)));
    const every = Math.ceil(now.days.length / 8);
    out.push(part("Day by day", `All work of a day added up. The highest column is ${dur(top)}.`, `<div class="legend">${[...slot].map(([n, c]) => `<span><i style="background:${c}"></i>${esc(n)}</span>`).join("")}${shown ? '<span><i style="background:var(--other)"></i>everything else</span>' : ""}</div>
<div class="days">${now.days.map((d, i) => {
      const parts = [...slot.keys()].map((n) => [n, d.kinds.find((k) => k.name === n)?.ms ?? 0]);
      parts.push(["", d.sum - parts.reduce((s, p) => s + p[1], 0)]);
      return `<div class="day" ${tip(`${day(d.start)}: ${dur(d.sum)} of work, ${dur(d.clock)} on the clock${d.kinds[0] ? `. Most: ${d.kinds.slice(0, 3).map((k) => `${k.name} ${dur(k.ms)}`).join(", ")}` : ""}`)}><div class="col">${parts.filter((p) => p[1] > 1).map(([n, ms]) => `<i style="height:${width(ms / top)}%;background:${color(n)}"></i>`).join("")}</div><small>${i % every ? "" : at(d.start, { month: "short", day: "numeric" })}</small></div>`;
    }).join("")}</div><details><summary>As a table</summary>${table(["Day", "Work", "On the clock", "Most of it"], now.days.map((d) => [day(d.start), dur(d.sum), dur(d.clock), d.kinds[0] ? esc(d.kinds[0].name) : ""]))}</details>`));
  }

  const several = new Set(now.tasks.map((t) => t.project)).size > 1, called = (t) => (several && t.project ? `${t.name}, ${t.project}` : t.name);
  if (now.tasks.length) out.push(part("Tasks from first to last event", "Only what lies in this period. Filled: somebody worked on it. Empty: a gap.", now.tasks.slice(0, ROWS).map((t) => {
    const all = t.end - t.start, marks = [];
    for (const [a, b] of t.marks) { // Gaps too small to see are closed, so that a long task stays a small page.
      if (marks.length && a - marks.at(-1)[1] < all / 300) marks.at(-1)[1] = b; else marks.push([a, b]);
    }
    return `<div class="task" ${tip(`${called(t)}: ${at(t.start)} to ${at(t.end)}`)}><div><span>${esc(called(t))}</span><b>${long(all)}</b></div><div class="track">${marks.map(([a, b]) => `<i style="left:${width((a - t.start) / all)}%;width:${width((b - a) / all)}%"></i>`).join("")}</div>
<small>${t.work ? `${dur(t.work)} with work, ` : ""}longest gap ${long(t.gap)}</small></div>`;
  }).join("") + more(now.tasks.length - ROWS, (n) => `${times(n, "shorter task")} not shown.`)));

  if (now.hasState) {
    const all = now.repeats.reduce((s, r) => s + r.ms, 0), count = now.repeats.reduce((s, r) => s + r.runs - 1, 0);
    out.push(part("The same again, with nothing changed", now.repeats.length ? `${times(count, "run")} repeated something on a state that the data calls the same: ${dur(all)}. The first run is not counted. The data does not say if a repeat had a reason.` : "None found in the events that name a state.",
      now.repeats.length ? table(["What", "Runs", "Time after the first"], now.repeats.slice(0, ROWS).map((r) => [esc(r.what), r.runs, dur(r.ms)])) + more(now.repeats.length - ROWS, (n) => `${times(n, "smaller one")} not shown.`) : ""));
  }
  if (now.largest.length) out.push(part("Largest single runs", "Full length of each, also if it ran beside other work.", table(["What", "Length", "Kind", "Started", "Who", "Result"], now.largest.map((e) => [esc(e.what), dur(e.end - e.start), esc(e.kind), at(e.start), esc(e.who), esc(e.result)]))));
  if (now.moments.length) out.push(part("Moments without a length", "The data has only their time, so they are not part of the hours.", table(["What", "How many"], now.moments.slice(0, ROWS).map((m) => [esc(m.name), m.ms.toLocaleString("en-US")]))));

  if (before) {
    const names = [...new Set([...now.kinds, ...before.kinds].map((k) => k.name))].slice(0, 15);
    const change = (x, y) => (!y ? (x ? "new" : "") : x / y >= 3 ? `${num(x / y)} times` : `${x >= y ? "+" : "-"}${Math.round(Math.abs(x / y - 1) * 100)}%`);
    const row = (name, x = 0, y = 0, show = dur) => [name, show(x), show(y), change(x, y)], many = (n) => n.toLocaleString("en-US");
    const ms = (list, name) => list.find((k) => k.name === name)?.ms;
    out.push(part("Compared with the period before", `${day(before.a)} to ${day(before.b)}.${first > before.a + DAY ? ` The data begins only on ${day(first)}, so this comparison is not fair.` : ""}`, table(["", "Now", "Before", "Change"],
      [...(timed || before.sum ? [row("On the clock", now.clock, before.clock), row("All work added up", now.sum, before.sum)] : []), ...(now.waiting || before.waiting ? [row("Waiting added up", now.waiting, before.waiting)] : []),
        ...names.map((n) => row(esc(n), ms(now.kinds, n), ms(before.kinds, n))), ...now.moments.slice(0, 5).map((m) => row(`${esc(m.name)}, how many`, m.ms, ms(before.moments, m.name), many))])));
  }

  const empty = now.days.filter((d) => !d.sum).map((d) => at(d.start, { month: "short", day: "numeric" })), missing = [
    `Work that left no event. The data reaches from ${at(first)} to ${at(last)}.`,
    timed && empty.length ? `${times(empty.length, "day")} without any measured work: ${empty.length > 8 ? `${empty.slice(0, 8).join(", ")} and more` : empty.join(", ")}. The data does not say if there was none.` : "",
    !timed ? "How long the work took: no event has a length." : "", !now.waiting ? "Waiting: no event names it." : "",
    !now.tasks.length ? "Tasks: no event names one that lasts." : "", !now.hasState ? "Repeats: no event names a state." : "",
    bad.open ? `${times(bad.open, "call")} without an end ${bad.open === 1 ? "was" : "were"} left out, counted over all logs that were read.` : "",
    bad.lines ? `${times(bad.lines, "line")} could not be read.` : "", bad.backwards ? `${times(bad.backwards, "event")} ended before the start.` : ""].filter(Boolean);
  out.push(part("What was not measured", "", `<ul>${missing.map((m) => `<li>${m}</li>`).join("")}</ul>`));

  const title = `Where the time went${project ? ` in ${esc(project)}` : now.projects.length === 1 && now.projects[0].name !== "not named" ? ` in ${esc(now.projects[0].name)}` : ""}`;
  return `${HEAD}<meta name="viewport" content="width=device-width,initial-scale=1">
<meta http-equiv="Content-Security-Policy" content="default-src 'none';style-src 'unsafe-inline';script-src 'unsafe-inline'"><title>${title}</title><style>${STYLE}</style></head>
<body><main><h1>${title}</h1><p class="note">${at(now.a)} to ${at(now.b)}, time zone ${esc(Intl.DateTimeFormat().resolvedOptions().timeZone)}</p>
${out.join("\n")}</main><div id="tip" role="status" hidden></div><script>${SCRIPT}</script></body></html>`;
}

const DARK = "--bg:#111;--card:#191919;--ink:#efefef;--soft:#a6a6a6;--line:#333;--c1:#338ced;--c2:#e76624;--c3:#00a888;--c4:#d28e05;--c5:#e24d8b;--c6:#0aac23;--other:#777;--plain:#338ced;--wait:#8a8a8a";
const STYLE = `:root{color-scheme:light dark;--bg:#f5f5f5;--card:#fff;--ink:#191919;--soft:#5f5f5f;--line:#e2e2e2;--c1:#257de0;--c2:#f47230;--c3:#00b894;--c4:#f2a600;--c5:#ee7fac;--c6:#008a17;--other:#8c8c8c;--plain:#257de0;--wait:#8a8a8a}
@media(prefers-color-scheme:dark){:root{${DARK}}}
*{box-sizing:border-box}body{margin:0;background:var(--bg);color:var(--ink);font:15px/1.45 system-ui,sans-serif}main{max-width:960px;margin:auto;padding:24px 16px 48px}
h1{font-size:26px;line-height:1.2;margin:0 0 4px;overflow-wrap:anywhere}h2{font-size:18px;margin:0}.note,small{color:var(--soft)}.note{margin:2px 0 14px;font-size:14px}small{font-size:13px}
section,.tile{background:var(--card);border-radius:12px;padding:18px}section{margin-top:14px}.tiles{display:grid;grid-template-columns:repeat(auto-fit,minmax(150px,1fr));gap:10px}.tile span,.tile small{display:block}.tile strong{display:block;font-size:28px;font-weight:600;line-height:1.3}
.row{display:grid;grid-template-columns:200px 1fr 72px 68px;gap:12px;align-items:center;padding:5px 0}.row .name{overflow-wrap:anywhere}.row b{text-align:right;font-weight:600}.val{text-align:right;color:var(--soft);white-space:nowrap}.bar i{display:block;height:16px;min-width:2px;border-radius:0 4px 4px 0}
.legend{display:flex;flex-wrap:wrap;gap:4px 14px;font-size:13px;margin-bottom:12px}.legend i{display:inline-block;width:10px;height:10px;border-radius:3px;margin-right:6px}
.days{display:flex;gap:4px}.day{flex:1;min-width:0;text-align:center}.col{height:190px;display:flex;flex-direction:column-reverse;gap:2px;max-width:40px;margin:auto;border-bottom:1px solid var(--line)}.col i{display:block;flex-shrink:1;min-height:1px}.col i:last-child{border-radius:4px 4px 0 0}.day small{display:block;height:20px;white-space:nowrap;font-size:12px}
.task{padding:8px 0}.task>div:first-child{display:flex;justify-content:space-between;gap:12px}.task span{overflow-wrap:anywhere}.task b{font-weight:600;white-space:nowrap}.track{position:relative;height:10px;margin:5px 0;background:var(--line);border-radius:3px;overflow:hidden}.track i{position:absolute;top:0;bottom:0;min-width:2px;background:var(--plain)}
.scroll{overflow-x:auto}table{border-collapse:collapse;width:100%;font-size:14px;font-variant-numeric:tabular-nums}th,td{text-align:left;padding:7px 14px 7px 0;border-bottom:1px solid var(--line);white-space:nowrap}td:first-child{white-space:normal;min-width:130px;overflow-wrap:anywhere}th{color:var(--soft);font-weight:500}
details{margin-top:12px}summary{cursor:pointer;color:var(--soft)}ul{margin:0;padding-left:20px}
#tip{position:fixed;z-index:9;max-width:min(320px,90vw);padding:8px 10px;border-radius:8px;background:var(--ink);color:var(--card);font-size:13px;pointer-events:none}
@media(max-width:600px){.row{grid-template-columns:1fr auto auto;gap:2px 12px}.row .bar{grid-column:1/-1;grid-row:2}.tiles{grid-template-columns:1fr 1fr}.tile,section{padding:14px}.tile strong{font-size:24px}}`;
const SCRIPT = `const tip=document.getElementById("tip");function show(e){const t=e.target.closest?.("[data-tip]");tip.hidden=!t;if(!t)return;tip.textContent=t.dataset.tip;const r=t.getBoundingClientRect(),x=e.clientX||r.left,y=e.clientX?e.clientY:r.top,b=tip.getBoundingClientRect();tip.style.left=Math.max(8,Math.min(x+12,innerWidth-b.width-8))+"px";tip.style.top=(y-b.height-12<8?y+18:y-b.height-12)+"px"}for(const n of["pointermove","pointerdown","focusin"])addEventListener(n,show);addEventListener("scroll",()=>tip.hidden=true,true);addEventListener("keydown",e=>{if(e.key==="Escape")tip.hidden=true})`;
