/* ---------- Build ---------- */
const WHO = { code: 'Code', lead: 'Lead', worker: 'Worker', verifier: 'Verifier', you: 'You' };
function feedHtml(n, max) {
  const items = S.feed.filter(f => n == null || f.n === n).slice(0, max || 40);
  return items.length ? items.map(f => `<div class="arow in" data-key="f${f.id}"><span class="t">${f.at}</span><span class="dot s-${f.kind}"></span><span class="w">${WHO[f.who]}</span><span class="tx">${esc(f.text)}</span>${n == null && f.n ? `<a class="m" href="#run-${f.n}">${f.n}. ${MS[f.n - 1].title}</a>` : ''}</div>`).join('') : '<div class="arow"><span class="tx sub">Nothing yet.</span></div>';
}
function activity(n) {
  const count = S.feed.filter(f => n == null || f.n === n).length;
  return `<section class="panel"><div class="tabbar"><h2 class="h2">Activity</h2>${count > 6 ? `<button class="btn quiet" style="height:36px" data-act="feed-all">${S.feedAll ? 'Show less' : 'Show all'}</button>` : ''}</div><div class="alist${S.feedAll ? ' all' : ''}">${feedHtml(n, S.feedAll ? 80 : 6)}</div></section>`;
}
function asksBar(n) {
  return S.asks.filter(a => n == null || a.n === n).map(a => `<div class="askrow in" data-key="ask-${a.id}"><span class="dot s-warn live"></span><span class="strong">${a.title}</span><span class="sub">${a.text}</span><span class="grow"></span>${a.opts.map(o => `<button class="btn ${o[2] === 1 ? 'primary' : o[2] === 2 ? 'danger' : ''}" data-act="ask" data-arg="${a.id}:${o[1]}">${o[0]}</button>`).join('')}</div>`).join('');
}
const STAGES = ['Plan', 'Work', 'Merge', 'Review', 'Project merge'];
const stageIx = s => ({ planning: 0, work: 1, needs: 1, merge: 2, review: 3, pmerge: 4, done: 5, dropped: -1 }[s.st] ?? -1);
function msCard(onBuild) {
  const M = MS[S.selMs - 1], s = mst(M.n), started = !!s.run, ok = s.checksOk || s.st === 'done';
  const link = k => onBuild ? `<button class="mlink" data-act="sel-ms" data-arg="${k}">${k}. ${MS[k - 1].title}</button>` : `<a class="mlink" href="#run-${k}">${k}. ${MS[k - 1].title}</a>`;
  const rows = started ? [
    ['Run', `<span class="mono">${s.run}</span>`],
    ['Tasks', s.planned ? tasksDone(s) + ' / ' + liveTasks(s).length : 'Being written'],
    ['Turns', s.used + ' / ' + s.budget],
  ] : [
    ['Depends on', M.needs.length ? M.needs.map(link).join('') : 'Nothing'],
    ['Parallelism', M.chains === 1 ? '1 worker (solo)' : M.chains + ' workers in parallel'],
    ['Budget', M.turns + ' turns'],
  ];
  rows.push(['Lead', MODELS.lead], ['Workers', MODELS.worker], ['Verifier', MODELS.verifier]);
  return `<div class="mcard"><div class="mhead"><h2 class="h2">${M.n}. ${LT(M)}</h2>${mStatus(s)}</div><p class="sub">${M.goal}</p>
  <dl>${rows.filter(r => r[1]).map(r => `<dt>${r[0]}</dt><dd>${r[1]}</dd>`).join('')}
    <dt>Check</dt><dd class="mono">${M.checks.map(c => `<span class="ck">${ok ? TICK : ''}${c[0]}</span>`).join('')}</dd>
  </dl>${onBuild ? `<a class="btn ${started ? 'primary' : ''} wide" href="#run-${M.n}">Open run</a>` : ''}</div>`;
}
function viewBuild() {
  const fin = S.phase >= 3 ? `<div class="note ok"><span>${status('ok', S.phase === 3 ? 'All milestones merged. Final review is running.' : 'Built. The merge request is open, not merged.')}</span><a class="btn" href="#${S.phase === 3 ? 'review' : 'report'}">${S.phase === 3 ? 'Open the final review' : 'Open the report'}</a></div>` : '';
  return projBar() + `<main class="page"><div class="stack">${fin}${asksBar()}
  <div class="grid2 plan"><div class="stack">
    <section class="panel"><div class="tabbar"><div class="row"><span class="chip">${doneCount()} / 9 milestones</span><span class="chip">${fmt(totalTurns())} / ${fmt(P.limits.turns)} turns</span><span class="chip">${elapsed()}</span></div>${fullBtn('ms')}</div>${msGraph(true)}</section>
    ${activity(null)}
  </div><section class="panel" style="overflow:hidden" data-key="msl-${S.selMs}">${msCard(true)}</section></div></div></main>`;
}

/* ---------- A run inside a milestone ---------- */
function layoutTasks(s) {
  const ts = liveTasks(s), depth = {};
  const dep = t => depth[t.k] ?? (depth[t.k] = (() => { const ns = t.needs.filter(k => !s.tasks[k - 1].removed); return ns.length ? 1 + Math.max(...ns.map(k => dep(s.tasks[k - 1]))) : 0; })());
  const lanes = [...new Set(ts.map(t => t.chain))].sort((a, b) => a - b), pos = {}; let maxD = 0;
  ts.forEach(t => { const d = dep(t); maxD = Math.max(maxD, d); pos[t.k] = { x: 128 + d * 216, y: 18 + lanes.indexOf(t.chain) * 104 }; });
  return { pos, lanes, w: 128 + maxD * 216 + 168 + 20, h: 18 + lanes.length * 104 - 6, maxR: lanes.length };
}
function selTaskOf(s) { const ts = liveTasks(s); let k = S.selTask[s.n]; let t = ts.find(x => x.k === k); if (!t) t = ts.find(x => ['running', 'gate', 'failed', 'rewrite'].includes(x.st)) || ts.find(x => x.st !== 'done') || ts[0]; return t; }
function taskGraph(s) {
  const M = MS[s.n - 1];
  if (!s.planned) return `<div class="canvas"><div class="gwrap" style="height:300px"><div class="empty">${s.st === 'planning' ? status('run', 'The lead is writing the task specs', 'spin') : '<span class="strong" style="color:var(--text)">No tasks yet</span>'}${M.needs.length && !s.run ? `<span class="small">Waiting for ${M.needs.map(k => `<a href="#run-${k}">${k} ${MS[k - 1].title}</a>`).join(' and ')}.</span>` : ''}</div></div></div>`;
  const L = layoutTasks(s), sel = selTaskOf(s);
  let h = L.h, extra = '', eextra = '';
  if (s.n === 5 && S.disc) {
    const p = { x: 128 + 216, y: 18 + L.maxR * 104 }, src = L.pos[1]; h += 104;
    const lab = S.disc.st === 'proposed' ? status('warn', 'Proposed. Waits', 'live') : S.disc.st === 'added' ? status('ok', 'Added to 8') : status('idle', 'Later');
    extra = `<div class="gnode dashed in" data-key="disc" style="left:${p.x}px;top:${p.y}px"><span class="m">${P.id}.5.6</span><span class="t">Pen pressure curves</span><span class="b">${lab}</span></div>`;
    eextra = `<path class="edge" style="stroke-dasharray:3 4" d="M${src.x + 168} ${src.y + 42} C${src.x + 192} ${src.y + 42} ${p.x - 30} ${p.y + 42} ${p.x - 2} ${p.y + 42}" marker-end="url(#ar)"/>`;
  }
  const edges = liveTasks(s).flatMap(t => t.needs.filter(k => !s.tasks[k - 1].removed).map(k => { const a = L.pos[k], b = L.pos[t.k], da = s.tasks[k - 1].st === 'done'; const on = da && ['running', 'gate', 'rewrite', 'failed'].includes(t.st); return curve(a.x + 168, a.y + 42, b.x, b.y + 42, da && t.st === 'done' ? 'ok' : on ? 'on' : '', da && t.st === 'done' ? 'ar-ok' : on ? 'ar-on' : 'ar'); })).join('');
  const nodes = liveTasks(s).map(t => { const p = L.pos[t.k], k = TST[t.st][0]; return `<button class="gnode card in ${k === 'run' ? 'g-run' : k === 'ok' ? 'g-ok' : k === 'bad' ? 'g-bad' : ''}${t.doneAt >= S.tick - 2 && t.st === 'done' ? ' close' : ''}${sel === t ? ' sel' : ''}" data-key="t${s.n}-${t.k}" data-act="sel-task" data-arg="${s.n}:${t.k}" title="${LT(t)}" style="left:${p.x}px;top:${p.y}px"><span class="m">${tid(s, t)}${t.fix ? ' · fix' : t.added ? ' · added' : ''}</span><span class="t">${t.title}</span><span class="b">${tStatus(t)}<span>${t.st === 'blocked' || t.st === 'ready' ? '' : t.used + ' / 40'}</span></span>${t.st === 'running' ? `<span class="gbar" style="width:${(t.len - t.left) / t.len * 100}%"></span>` : ''}</button>`; }).join('');
  const W = Math.max(L.w, 480), cw = s.cw || {};
  const lanes = L.lanes.map((c, i) => `<div class="wlane" data-key="lane${s.n}-${c}" style="top:${10 + i * 104}px;width:${W - 16}px"><span>${cw[c] ? 'worker-' + cw[c] : 'worker'}<small>${MODELS.worker.replace(', ', '<br>')}</small></span></div>`).join('');
  return `<div class="canvas" data-fit="w" data-w="${W}" data-h="${h + 12}"><div class="gwrap" style="width:${W}px;height:${h + 12}px">${lanes}<svg width="${W}" height="${h + 12}">${MARKERS}${edges}${eextra}</svg>${nodes}${extra}</div></div>`;
}
const GATES = ['Tests', 'Lint', 'Types', 'Verifier'];
function taskCard(s) {
  if (!s.planned) return '';
  const t = selTaskOf(s), live = liveTasks(s);
  const link = x => `<button class="mlink" data-act="sel-task" data-arg="${s.n}:${x.k}">${x.title}</button>`;
  const deps = t.needs.map(k => s.tasks[k - 1]).filter(x => !x.removed), blocks = live.filter(x => x.needs.includes(t.k));
  const gate = GATES.map((g, i) => { const v = t.gate[i]; return `<span class="gatec ${v === 2 ? 'p' : v === 1 ? 'r' : v === 3 ? 'f' : ''}">${v === 2 ? TICK : v === 1 ? '<span class="dot spin"></span>' : v === 3 ? '<span class="dot s-bad"></span>' : ''}${g}</span>`; }).join('');
  const failed = t.st === 'failed' || (t.attempt > 1 && t.st !== 'done');
  const begun = t.st !== 'blocked' && t.st !== 'ready';
  const diff = S.diffOpen && begun ? `<pre class="code-block box"><span class="sub">--- a/${t.files[0]}\n+++ b/${t.files[0]}</span>\n<span class="diff-a">+ // ${esc(LT(t))}</span>\n<span class="diff-a">+ export function ${t.files[0].split('/').pop().split('.')[0].replace(/\W/g, '')}Impl() { /* ${t.total} turns of work */ }</span>\n<span class="diff-d">- throw new Error('not built yet')</span></pre>` : '';
  return `<div class="mcard"><div class="mhead"><h2 class="h2">${LT(t)}</h2>${tStatus(t)}</div><p class="sub mono">${tid(s, t)}</p>
  <dl>
    <dt>Worker</dt><dd>${t.worker || 'None yet'}</dd>
    <dt>Model</dt><dd>${MODELS.worker}</dd>
    <dt>Verifier</dt><dd>${MODELS.verifier}</dd>
    <dt>Depends on</dt><dd>${deps.map(link).join('') || 'Nothing'}</dd>
    <dt>Blocks</dt><dd>${blocks.map(link).join('') || 'Nothing'}</dd>
    <dt>Turns</dt><dd>${t.used} / 40</dd>
    <dt>Files</dt><dd class="mono">${t.files.map(f => `<span>${f}</span>`).join('')}</dd>
    <dt>Done when</dt><dd>${t.done.map(d => `<span class="ck">${t.st === 'done' ? TICK : ''}${esc(d)}</span>`).join('')}</dd>
    <dt>Gate</dt><dd><div class="row">${gate}</div></dd>
    ${failed ? `<dt>Failed</dt><dd>${t.why}</dd>` : ''}${t.fix ? '<dt>Origin</dt><dd>Fix for a failed merge check</dd>' : t.added ? '<dt>Origin</dt><dd>Discovery you added</dd>' : ''}
  </dl>${begun ? `<button class="btn wide" data-act="diff" aria-pressed="${S.diffOpen}">${S.diffOpen ? 'Hide diff' : 'Show diff'}</button>${diff}` : ''}</div>`;
}
function viewRun(n) {
  const M = MS[n - 1], s = mst(n), cur = s.run ? stageIx(s) : -1;
  const steps = STAGES.map((l, i) => `<span class="stp ${i ? 'nf ' : ''}${i < cur ? 'done' : i === cur ? 'cur' : 'todo'}"><span class="mark"></span>${l}</span>`).join('');
  const pick = MS.map(x => { const k = MST[mst(x.n).st]; return `<a href="#run-${x.n}" class="${x.n === n ? 'on' : ''}" title="${x.title}"><span class="dot s-${k[0]}"></span>${x.n}</a>`; }).join('');
  const w = runWorkers(s);
  const chips = s.run ? `${s.planned ? `<span class="chip">${tasksDone(s)} / ${liveTasks(s).length} tasks</span>` : ''}<span class="chip">${s.used} / ${s.budget} turns</span>${w ? `<span class="chip">${w} ${w === 1 ? 'worker' : 'workers'}</span>` : ''}` : '';
  const sel = s.planned ? selTaskOf(s).k : 0;
  return projBar() + `<div class="runbar"><div class="crumb"><a href="#build">Build</a><span class="sep">/</span><span class="strong">${n}. ${LT(M)}</span>${mStatus(s)}</div><div class="steps">${steps}</div></div>
  <main class="page"><div class="stack">${asksBar(n)}
  <div class="grid2 plan"><div class="stack">
    <section class="panel"><div class="tabbar"><div class="mspick">${pick}</div><div class="row">${chips}${s.planned ? fullBtn('tasks') : ''}</div></div>${taskGraph(s)}</section>
    ${activity(n)}
  </div><section class="panel" style="overflow:hidden" data-key="tc-${n}-${sel}">${taskCard(s) || msCard(false)}</section></div></div></main>`;
}

/* ---------- Final review and report ---------- */
function viewReview() {
  const n = CONTRACTS.length, fr = S.phase >= 4 ? 99 : S.fr;
  const rows = CONTRACTS.map((c, i) => { const dropped = c.by === 6 && S.dropFilters; const st = fr >= i + 2 ? (dropped ? status('idle', 'Not built') : status('ok', 'Met')) : fr === i + 1 ? status('run', 'Checking', 'spin') : status('idle', 'Waiting'); return `<tr><td><div class="strong">${c.name}</div><div class="small sub">${c.kind}</div></td><td><div class="mono small" style="color:var(--accent-t)">${c.check}</div><div class="small sub">${c.what}</div></td><td class="small"><a href="#run-${c.by}">${c.by} ${MS[c.by - 1].title}</a></td><td>${st}</td></tr>`; }).join('');
  const all = MS.filter(m => mst(m.n).st === 'done').flatMap(m => m.checks.map(c => [m, c]));
  const cs = all.map(([m, c]) => `<div class="li">${fr >= n + 2 ? TICK : fr === n + 1 ? '<span class="dot spin s-run"></span>' : '<span class="dot s-idle"></span>'}<div><div class="mono small">${c[0]}</div><div class="small sub">${m.n} ${m.title}</div></div></div>`).join('');
  return projBar() + `<main class="page">
  <div class="page-head"><div><h1 class="h1">Final review</h1><p class="sub">A fresh lead session checks the whole project against the spec, contract by contract. Then code runs every check on ${P.branch}.</p></div>${S.phase >= 4 ? `<a class="btn primary" href="#report">Open the report</a>` : status('run', 'Running', 'spin')}</div>
  <div class="grid2"><section class="panel"><div class="panel-head"><h2 class="h2">Contracts</h2><span class="small sub">${Math.min(n, Math.max(0, fr - 1))} of ${n} checked</span></div><div class="scroll-x"><table class="tbl"><tr><th>Contract</th><th>Check</th><th>Built by</th><th>Result</th></tr>${rows}</table></div></section>
  <div class="stack"><section class="panel"><div class="panel-head"><h2 class="h2">Every check, once more</h2>${fr >= n + 2 ? status('ok', all.length + ' of ' + all.length + ' green') : fr === n + 1 ? status('run', 'Running', 'spin') : status('idle', 'After the contracts')}</div><div class="pad-b">${cs}</div></section>
  <section class="panel"><div class="panel-head"><h2 class="h2">For you to judge</h2></div><div class="pad-b"><p class="small sub" style="margin-bottom:8px">Yours to mark. They are in the report.</p>${JUDGE.map(j => `<div class="li"><span class="dot s-warn"></span><span class="small">${j}</span></div>`).join('')}</div></section></div></div></main>`;
}
function viewReport() {
  const tab = S.repTab || 'demo', nc = demoChecks().length;
  const notDone = [...(S.dropFilters ? ['Filters, dropped by you'] : []), ...(S.disc && S.disc.st !== 'added' ? ['Pen pressure curves, left for later'] : []), 'PSD files, not in the spec'];
  const note = m => { const s = mst(m.n), out = []; if (s.st === 'dropped') return 'Dropped by you.'; if (s.tasks.some(t => t.attempt === 3)) out.push('One task failed twice. Spec rewritten, then passed.'); else if (s.tasks.some(t => t.attempt === 2)) out.push('One task passed on its retry.'); if (s.regressed) out.push('First merge broke a milestone 4 check. Undone, then fixed.'); if (s.granted) out.push('Got 80 more turns.'); if (m.n === 5 && S.disc) out.push('Found pen pressure curves: ' + (S.disc.st === 'added' ? 'added to milestone 8.' : 'left for later.')); return out.join(' '); };
  const ev = MS.map(m => { const s = mst(m.n); return `<tr><td><a href="#run-${m.n}" class="strong">${m.n}. ${LT(m)}</a></td><td>${s.st === 'dropped' ? status('idle', 'Dropped') : m.checks.map(c => `<div class="li" style="padding:1px 0">${TICK}<span class="mono small">${c[0]}</span></div>`).join('')}</td><td class="small" style="white-space:nowrap">${s.st === 'dropped' ? '' : s.used + ' / ' + s.budget}</td><td class="small sub">${note(m)}</td></tr>`; }).join('');
  const card = `<div class="mcard"><div class="mhead"><h2 class="h2">${P.title}</h2>${status('ok', 'Built')}</div><p class="sub">Built from spec v${LAST_VER} and plan v${S.planVer}.</p>
  <dl>
    <dt>Milestones</dt><dd>${doneCount()} / 9</dd>
    <dt>Checks</dt><dd>${nc} / ${nc} green</dd>
    <dt>Turns</dt><dd>${fmt(totalTurns())} / ${fmt(P.limits.turns)}</dd>
    <dt>Time</dt><dd>${elapsed()}</dd>
    <dt>Not done</dt><dd>${notDone.map(x => `<span>${x}</span>`).join('')}</dd>
    <dt>Demo format</dt><dd><span>Screen recording, then terminal</span><span class="sub">Chosen by the lead</span></dd>
    <dt>To judge</dt><dd>${JUDGE.map((j, i) => `<button class="check" data-act="judge" data-arg="${i}" aria-pressed="${!!(S.judged || {})[i]}"><span class="box"></span>${j}</button>`).join('')}</dd>
  </dl></div>`;
  const body = tab === 'ev' ? `<section class="panel"><div class="scroll-x"><table class="tbl"><tr><th>Milestone</th><th>Checks</th><th>Turns</th><th>Notes</th></tr>${ev}</table></div></section>`
    : tab === 'les' ? `<section class="panel"><div class="lines nofirst">${S.lessons.filter(l => l.from.startsWith(P.id)).map(l => lessonRow(l)).join('')}</div></section>`
    : `<div class="grid2 plan">${demoPlayer()}<section class="panel" style="overflow:hidden">${card}</section></div>`;
  return projBar() + `<main class="page"><div class="stack">
  <div class="dochead"><div class="seg">${[['demo', 'Demo'], ['ev', 'Evidence'], ['les', 'Lessons']].map(t => `<button data-act="rep-tab" data-arg="${t[0]}" aria-pressed="${tab === t[0]}">${t[1]}</button>`).join('')}</div><span class="grow"></span><span class="chip code line">!214</span>${status('warn', 'Not merged')}<button class="btn primary" data-act="stub">Open the merge request</button></div>
  ${body}</div></main>`;
}
/* The demo at the top of the report. The lead picks its format; here a screen recording, then a terminal run. */
const DEMO = [
  { id: 'stroke', title: 'Draw a stroke', check: 'check:strokes', ms: 3200 },
  { id: 'layer', title: 'Add a layer and blend it', check: 'check:blend', ms: 2800 },
  { id: 'undo', title: 'Undo and redo', check: 'check:document', ms: 3400 },
  { id: 'blur', title: 'Blur a layer', check: 'check:filters', ms: 3000 },
  { id: 'save', title: 'Save and reopen', check: 'check:ora', ms: 3600 },
  { id: 'term', title: 'Run every check', check: 'npm run check', ms: 0 },
];
const demoList = () => DEMO.filter(c => !(c.id === 'blur' && S.dropFilters));
const demoChecks = () => MS.filter(m => mst(m.n).st !== 'dropped').flatMap(m => m.checks.map(c => c[0])).filter(c => c !== 'npm run check');
const demoMs = c => c.id === 'term' ? demoChecks().length * 170 + 1800 : c.ms;
function demoScene(c, list) {
  const ix = list.indexOf(c), had = id => { const j = list.findIndex(x => x.id === id); return j >= 0 && j < ix; }, cur = c.id;
  const head = `<rect width="640" height="360" fill="#0d1116"/><rect width="640" height="26" fill="#161b22"/>`;
  if (cur === 'term') {
    const cs = demoChecks(), line = (i, y, t) => `<text class="a-in" style="animation-delay:${i * 170}ms" x="24" y="${y}">${t}</text>`;
    return `<svg class="dsv" viewBox="0 0 640 360">${head}<text class="dq" x="320" y="17" text-anchor="middle">Terminal</text>${line(0, 52, '<tspan class="dq">$</tspan> npm run check')}${cs.map((k, i) => line(i + 2, 76 + i * 19, `<tspan class="dok">pass</tspan>  ${k.replace('npm run ', '')}`)).join('')}${line(cs.length + 4, 88 + cs.length * 19, `<tspan class="dstrong">${cs.length} of ${cs.length} passed</tspan>`)}</svg>`;
  }
  const tools = ['stroke', 'layer', 'undo', 'blur', 'save'], letters = ['B', 'L', 'U', 'F', 'S'];
  const tl = tools.map((t, i) => `<rect x="8" y="${38 + i * 32}" width="24" height="24" rx="5" fill="${t === cur ? '#22344f' : '#1c222b'}" stroke="${t === cur ? '#6ea8fe' : 'none'}"/><text class="${t === cur ? 'dstrong' : 'dq'}" x="20" y="${54 + i * 32}" text-anchor="middle">${letters[i]}</text>`).join('');
  const l2 = cur === 'layer' || had('layer'), bl = cur === 'blur' || had('blur');
  const an = cur === 'layer' ? 'a-in d1' : cur === 'undo' ? 'a-undo' : '';
  const layers = `${l2 ? `<g class="${an}"><rect x="500" y="58" width="128" height="24" rx="4" fill="#1c222b"/><rect x="506" y="64" width="12" height="12" rx="2" fill="#e0895a"/><text x="526" y="74">Layer 2</text><text class="dq ds" x="622" y="74" text-anchor="end">Multiply</text></g>` : ''}<rect x="500" y="${l2 ? 88 : 58}" width="128" height="24" rx="4" fill="#1c222b"/><rect x="506" y="${l2 ? 94 : 64}" width="12" height="12" rx="2" fill="#2f3e5c"/><text x="526" y="${l2 ? 104 : 74}">Layer 1</text><text class="dq ds" x="622" y="${l2 ? 104 : 74}" text-anchor="end">Normal</text>`;
  const hist = [['Brush stroke', cur === 'stroke' ? 'a-in d3' : ''], ...(l2 ? [['Add layer', an]] : []), ...(bl ? [['Gaussian blur', cur === 'blur' ? 'a-in d2' : '']] : []), ...(cur === 'save' ? [['Save', 'a-in d1']] : [])];
  const toast = (y, t, d) => `<g class="a-in ${d}"><rect x="154" y="${y}" width="220" height="28" rx="6" fill="#161b22"/><text x="264" y="${y + 18}" text-anchor="middle">${t}</text></g>`;
  return `<svg class="dsv" viewBox="0 0 640 360"><defs><clipPath id="dclip"><rect x="64" y="50" width="400" height="286"/></clipPath></defs>${head}<text class="dq" x="320" y="17" text-anchor="middle">painting.ora</text>
    <rect y="26" width="40" height="334" fill="#12161c"/>${tl}<rect x="488" y="26" width="152" height="334" fill="#12161c"/>
    <rect x="64" y="50" width="400" height="286" fill="#ece8df"/>
    <g clip-path="url(#dclip)"><path class="${cur === 'stroke' ? 'a-draw' : ''}" pathLength="1" d="M100 270 C150 130 210 310 270 200 S390 120 430 215" fill="none" stroke="#2f3e5c" stroke-width="12" stroke-linecap="round"/>${l2 ? `<circle class="${an}${cur === 'blur' ? ' a-blur' : had('blur') ? ' blurred' : ''}" cx="300" cy="190" r="72" fill="#e0895a" style="mix-blend-mode:multiply"/>` : ''}</g>
    ${cur === 'save' ? toast(252, 'Saved painting.ora', 'd1') + toast(288, 'Reopened. Every pixel identical.', 'd4') : ''}
    <text class="dq" x="500" y="48">Layers</text>${layers}<text class="dq" x="500" y="150">History</text>${hist.map((h, i) => `<text class="${h[1]}" x="500" y="${172 + i * 20}">${h[0]}</text>`).join('')}</svg>`;
}
function demoPlayer() {
  const list = demoList(), ix = Math.min(S.demoCh || 0, list.length - 1), run = S.demoRun || 0, end = !!S.demoEnd;
  const bar = list.map((x, i) => `<button class="dseg${i < ix || end ? ' d' : ''}" data-act="demo-go" data-arg="${i}" title="${x.title}">${i === ix && !end ? `<i data-key="dp-${run}-${i}" style="animation-duration:${demoMs(x)}ms"></i>` : ''}</button>`).join('');
  const rows = list.map((x, i) => `<button class="drow" data-act="demo-go" data-arg="${i}" aria-pressed="${i === ix}"><span class="n">${i + 1}</span><span class="tx">${x.title}</span><span class="mono small sub">${x.check}</span></button>`).join('');
  return `<section class="panel dplayer${end ? ' ended' : S.demoPlay ? '' : ' paused'}" style="overflow:hidden"><div class="dframe" data-key="ds-${run}-${ix}">${demoScene(list[ix], list)}</div>
  <div class="dbar"><button class="btn" style="height:36px;min-width:84px" data-act="demo-play">${S.demoPlay ? 'Pause' : end ? 'Replay' : 'Play'}</button><div class="dsegs">${bar}</div></div>
  <div class="drows">${rows}</div></section>`;
}
function lessonRow(l) { return `<div class="pad" data-key="${l.id}" style="${l.st === 'forgotten' ? 'opacity:.5' : ''}"><div class="small">${l.text}</div><div class="row between" style="margin-top:8px"><span class="meta">from ${l.from}</span>${l.st === 'proposed' ? `<span class="row"><button class="btn" style="height:32px" data-act="keep" data-arg="${l.id}">Keep</button><button class="btn quiet" style="height:32px" data-act="forget" data-arg="${l.id}">Forget</button></span>` : l.st === 'kept' ? status('ok', 'Kept. Loaded into briefs') : status('idle', 'Forgotten')}</div></div>`; }

/* ---------- Memory and formulas ---------- */
function viewMemory() {
  const beads = S.phase >= 2 ? 10 + S.ms.reduce((a, m) => a + (m.planned ? m.tasks.length : 0), 0) : 0;
  const places = [['Context', 'one session', 'the SDK session', 'What one agent is thinking. Gone when the session ends.', activeCount() + totalWorkers() + ' sessions now'], ['Ledger', 'one run', 'the service database', 'Attempts, turns, verdicts, your approvals.', S.feed.length + ' entries in this project'], ['Reports', 'one run', 'artifact store', 'Reports, diffs, transcripts.', S.ms.filter(m => m.st === 'done').length + ' milestone reports'], ['Tasks', 'as long as the repo', 'Beads', 'Briefs, dependencies, discoveries.', beads + ' beads under ' + P.id], ['Lessons', 'until forgotten', 'Beads, bd remember', 'Short notes that change future briefs.', S.lessons.filter(l => l.st === 'kept').length + ' kept'], ['Rules', 'as long as the repo', 'CLAUDE.md, SWARM.md, skills', 'What people wrote down.', '3 files']];
  const who = [['Lead', 'reads, writes through answers', 'reads, proposes', 'reads', 'reads', 'reads'], ['Worker', 'reads its brief, proposes discoveries', 'reads', 'reads', 'none', 'writes its own'], ['Verifier', 'reads the criteria', 'none', 'reads', 'writes its verdict', 'reads'], ['You', 'reads, writes, approves', 'keeps or forgets', 'reads, writes', 'reads', 'reads']];
  return `<main class="page"><div class="page-head"><div><h1 class="h1">Memory</h1><p class="sub">Six places hold what the swarm knows. This carries over, never a model's context.</p></div></div>
  <div class="grid3">${places.map(p => `<div class="panel pad"><div class="row between"><h2 class="h2">${p[0]}</h2><span class="chip line">${p[1]}</span></div><div class="meta" style="margin:4px 0 8px">${p[2]}</div><p class="small sub">${p[3]}</p><div class="small strong" style="margin-top:8px">${p[4]}</div></div>`).join('')}</div>
  <div class="grid2"><section class="panel"><div class="panel-head"><h2 class="h2">Who reads and writes</h2><span class="small sub">A write always goes through code.</span></div><div class="scroll-x"><table class="tbl"><tr><th></th><th>Tasks</th><th>Lessons</th><th>Rules</th><th>Ledger</th><th>Reports</th></tr>${who.map(r => `<tr><td class="strong">${r[0]}</td>${r.slice(1).map(c => `<td class="small ${c === 'none' ? 'sub' : ''}">${c}</td>`).join('')}</tr>`).join('')}</table></div></section>
  <section class="panel"><div class="panel-head"><h2 class="h2">Lessons</h2><span class="small sub">The verifier never gets these.</span></div><div class="lines">${S.lessons.map(lessonRow).join('')}</div></section></div></main>`;
}
function viewFormulas() {
  const f = FORMULAS.find(x => x.name === S.selFormula), depth = {};
  f.steps.forEach(([id, , needs]) => depth[id] = needs.length ? 1 + Math.max(...needs.map(n => depth[n])) : 0);
  const cols = []; f.steps.forEach(s => (cols[depth[s[0]]] = cols[depth[s[0]]] || []).push(s));
  const maxR = Math.max(...cols.map(c => c.length)), pos = {};
  cols.forEach((arr, c) => arr.forEach((s, i) => pos[s[0]] = { x: 24 + c * 216, y: 24 + i * 108 + (maxR - arr.length) * 54 }));
  const edges = f.steps.flatMap(([id, , needs]) => needs.map(n => curve(pos[n].x + 168, pos[n].y + 42, pos[id].x, pos[id].y + 42, '', 'ar'))).join('');
  const nodes = f.steps.map(([id, title, needs]) => `<div class="gnode in" data-key="${f.name}-${id}" title="${esc(title)}" style="left:${pos[id].x}px;top:${pos[id].y}px"><span class="m">${id}</span><span class="t">${esc(title)}</span><span class="b"><span>${needs.length ? 'needs ' + needs.join(', ') : 'first step'}</span></span></div>`).join('');
  const toml = `formula = "${f.name}"\ndescription = "${f.desc}"\nversion = 1\n` + f.steps.map(([id, title, needs]) => `\n[[steps]]\nid = "${id}"\ntitle = "${title}"${needs.length ? '\nneeds = [' + needs.map(n => '"' + n + '"').join(', ') + ']' : ''}${f.name === 'migration' && id === 'approve' ? '\ncondition = "{{risk}} == high"' : ''}`).join('\n');
  const used = f.name === 'feature' ? 'All nine milestones of ' + P.title + ' use this formula.' : f.name === 'dependency-audit' ? 'Used by the trusted trigger nightly-audit.' : f.name === 'bugfix' ? 'Used by the trigger ci-red-on-main.' : 'Not used by a run yet.';
  return `<main class="page"><div class="page-head"><div><h1 class="h1">Formulas</h1><p class="sub">A formula is a run's skeleton. The lead writes the task specs.</p></div></div>
  <div class="grid2 chat"><section class="panel"><div class="panel-head"><h2 class="h2">formulas/</h2></div>${FORMULAS.map(x => `<button class="listbtn" data-act="sel-formula" data-arg="${x.name}" aria-pressed="${x.name === f.name}"><span class="mono strong">${x.name}</span><span class="small sub">${x.desc}</span></button>`).join('')}</section>
  <div class="stack"><section class="panel"><div class="panel-head"><div><h2 class="h2 mono">${f.name}</h2><span class="small sub">${used}</span></div><span class="chip code line">formulas/${f.name}.formula.toml</span></div><div class="canvas"><div class="gwrap" style="width:${24 + cols.length * 216}px;height:${24 + maxR * 108}px"><svg width="${24 + cols.length * 216}" height="${24 + maxR * 108}">${MARKERS}${edges}</svg>${nodes}</div></div></section>
  <section class="panel"><div class="panel-head"><h2 class="h2">Definition</h2><span class="small sub">Gas City schema, unchanged.</span></div><div class="pad-b"><pre class="code-block box">${esc(toml)}</pre></div></section></div></div></main>`;
}

/* ---------- Demo guide ---------- */
function guide() {
  const r = S.route, isBuild = r === 'build' || r.startsWith('run-') || r === 'review';
  const sim = `<button class="btn" data-act="play">${S.playing ? 'Pause' : 'Play'}</button><div class="seg">${[1, 2, 4].map(v => `<button data-act="speed" data-arg="${v}" aria-pressed="${S.speed === v}">${v}x</button>`).join('')}</div><button class="btn quiet" data-act="restart">Restart</button><button class="btn quiet" data-act="skip">Skip to the end</button>`;
  let hint, btn = '';
  if (S.phase === 4 && r !== 'memory' && r !== 'formulas') { hint = 'The project is built and waits for your merge.'; btn = (r === 'report' ? '' : `<a class="btn primary" href="#report">Open the report</a>`) + `<button class="btn quiet" data-act="restart">Watch the build again</button><button class="btn quiet" data-act="new">Start over</button>`; }
  else if (r === 'home') { hint = 'One project, from your request to an open merge request.'; btn = S.phase === 0 && S.chat.i === 0 ? `<button class="btn primary" data-act="new">Start the story</button>` : `<a class="btn primary" href="#${PH_ROUTE[S.phase]}">Back to the project</a>`; }
  else if (r === 'spec') { const w = CHAT.findIndex((m, i) => i < S.chat.i && m.wait && S.chat.answers[i] == null) >= 0; hint = S.phase >= 1 ? 'The spec is locked.' : w ? 'Answer the lead in the chat.' : S.ver < LAST_VER ? 'The lead is drafting.' : 'Agree each tab, then lock.'; btn = S.phase >= 1 ? `<a class="btn primary" href="#plan">Project plan</a>` : `<button class="btn quiet" data-act="skip-spec">Skip to the locked spec</button>`; }
  else if (r === 'plan') { hint = S.phase >= 2 ? 'The plan is approved.' : 'Check the plan, then approve.'; btn = S.phase >= 2 ? `<a class="btn primary" href="#build">Open the build</a>` : ''; }
  else if (isBuild && S.phase >= 2) { hint = S.asks.length ? 'One thing waits for you. The rest keeps going.' : S.phase === 3 ? 'Final review is running.' : 'Nobody is clicking. Click a milestone, then open its run.'; btn = sim; }
  else { hint = 'These screens belong to the whole repository.'; btn = `<a class="btn primary" href="#${PH_ROUTE[S.phase]}">Back to the project</a>`; }
  return `<div class="demo"><span class="label">Demo</span><span class="hintx">${hint}</span>${btn}</div>`;
}

/* ---------- Render, actions, routes ---------- */
const app = document.getElementById('app');
/* Scale each diagram to the room it has: to the panel's width in a page, to the whole screen in full screen. */
function applyFit() {
  app.querySelectorAll('.canvas[data-fit]').forEach(c => {
    const el = c.firstElementChild, w = +c.dataset.w, h = +c.dataset.h, both = c.dataset.fit === 'both';
    if (!el || !w || !c.clientWidth) return;
    let z = (c.clientWidth - (both ? 48 : 0)) / w;
    if (both) z = Math.min(z, (c.clientHeight - 48) / h, 1.6); else z = Math.min(z, 1);
    z = Math.max(z, both ? 0.45 : 0.72);
    el.style.zoom = Math.round(z * 1000) / 1000;
  });
}
window.addEventListener('resize', applyFit);
window.addEventListener('keydown', e => { if (e.key === 'Escape' && S.full) { S.full = null; render(); } });
function fullOverlay() {
  const k = S.full; if (!k) return '';
  let title = '', tag = '', body = '', side = '', bar = '';
  if (k === 'arch') {
    const ver = S.viewVer; title = 'Architecture'; tag = 'spec v' + ver; body = archDiagram(ver);
    if (ver >= LAST_VER) {
      const f = FLOWS.find(x => x.id === S.selFlow);
      side = `<div class="pad"><span class="label" style="margin-bottom:6px">Flow</span><div class="checks">${FLOWS.map(x => `<button class="check" style="font-family:var(--sans)" data-act="sel-flow" data-arg="${x.id}" aria-pressed="${x.id === f.id}"><span class="box" style="border-radius:50%"></span>${x.name}</button>`).join('')}</div>
        <div class="row" style="margin:12px 0 4px"><button class="btn" style="height:36px" data-act="flow-play">${S.flowPlay ? 'Pause' : S.flowStep >= f.steps.length - 1 ? 'Replay' : 'Play'}</button></div>
        ${f.steps.map((s, i) => `<button class="listbtn fstep" data-act="flow-step" data-arg="${i}" aria-pressed="${i === S.flowStep}"><span class="small"><span class="strong">${i + 1}.</span> ${partName(s[0])} ${s[4] ? 'returns to' : 'calls'} ${partName(s[1])}</span><span class="mono small">${hl(s[2])}</span></button>`).join('')}</div><div class="pad divide">${edgeCard(S.selEdge)}</div>`;
    }
  } else if (k === 'flows') { const p = flowsSection('parts'); title = 'Flows'; tag = 'spec v' + S.viewVer; body = p.canvas; bar = p.controls; }
  else if (k === 'ms') { const live = S.route !== 'plan'; title = 'Milestones'; tag = 'Beads epic ' + P.id; body = msGraph(live); side = live ? `<div class="stack" style="gap:0">${S.asks.length ? `<div class="pad stack" style="gap:8px">${asksBar()}</div>` : ''}${msCard(true)}</div>` : `<div data-key="msd-${S.selMs}">${msDetail(MS[S.selMs - 1])}</div>`; }
  else { const s = mst(S.selMs); title = S.selMs + '. ' + LT(MS[S.selMs - 1]); tag = 'Beads epic ' + MS[S.selMs - 1].id; body = taskGraph(s); side = taskCard(s); }
  return `<div class="full" data-key="full-${k}"><div class="full-head"><div class="row"><h2 class="h2">${title}</h2><span class="chip code line">${tag}</span></div><div class="row"><span class="small sub">Esc closes</span><button class="btn" data-act="full-close">Close</button></div></div>${bar ? `<div class="full-bar">${bar}</div>` : ''}
    <div class="full-main"><div class="full-body">${body.replace('data-fit="w"', 'data-fit="both"')}</div>${side ? `<aside class="full-side">${side}</aside>` : ''}</div></div>`;
}
function render() {
  const r = S.route;
  const body = r === 'home' ? viewHome() : r === 'spec' ? viewSpec() : r === 'plan' ? viewPlan() : r === 'build' ? viewBuild() : r.startsWith('run-') ? viewRun(+r.slice(4)) : r === 'review' ? viewReview() : r === 'report' ? viewReport() : r === 'memory' ? viewMemory() : viewFormulas();
  const t = document.createElement('div');
  t.innerHTML = topBar() + `<div data-key="v-${r.startsWith('run-') ? 'run' : r}">${body}</div>` + guide() + fullOverlay() + (S.toast ? `<div class="toast" data-key="toast-${S.toastId}">${S.toast}</div>` : '');
  morph(app, t, true);
  applyFit();
  const ln = app.querySelector('.lane'); if (ln && ln.dataset.n !== laneN) { laneN = ln.dataset.n; ln.scrollLeft = ln.scrollWidth; }
}
let laneN;
let toastTimer;
function toast(text) { S.toast = text; S.toastId = (S.toastId || 0) + 1; clearTimeout(toastTimer); toastTimer = setTimeout(() => { S.toast = null; render(); }, 3600); }
const go = r => { if (location.hash === '#' + r) onRoute(); else location.hash = r; };

let chatTimer;
const scrollChat = () => { const el = document.getElementById('chatlog'); if (el) el.scrollTop = el.scrollHeight; };
function startChat() { clearTimeout(chatTimer); S.chat = { i: 0, typing: false, answers: {}, typed: [] }; S.ver = 0; S.viewVer = 0; S.agreed = {}; chatNext(); }
function chatNext() {
  clearTimeout(chatTimer); const c = S.chat;
  if (c.i >= CHAT.length || S.phase > 0) { render(); return; }
  const m = CHAT[c.i];
  if (m.who === 'you') { c.i++; render(); chatTimer = setTimeout(chatNext, 700); return; }
  c.typing = true; render(); scrollChat();
  chatTimer = setTimeout(() => { c.typing = false; c.i++; if (m.ver) { S.ver = m.ver; S.viewVer = m.ver; S.specTab = VER_TAB[m.ver]; } render(); scrollChat(); if (!m.wait) chatTimer = setTimeout(chatNext, 1000); }, 1200);
}
function finishSpec() { clearTimeout(chatTimer); S.chat = { i: CHAT.length, typing: false, answers: { 2: 0, 5: 0 }, typed: [] }; S.ver = LAST_VER; S.viewVer = LAST_VER; S.agreed = { arch: true, flows: true, tree: true, con: true }; S.locking = 0; if (S.phase < 1) S.phase = 1; }
let planTimer;
function runPlanChecks() { clearInterval(planTimer); S.planChecks = 0; planTimer = setInterval(() => { S.planChecks++; if (S.planChecks >= PLAN_CHECKS.length) { clearInterval(planTimer); planTimer = null; } render(); }, 320); }
function beginBuild(pause) { S.pauseFirst = !!pause; S.planChecks = PLAN_CHECKS.length; startBuild(); S.selMs = 1; }

let simTimer, simSpeed;
function syncTimer() {
  const want = S.playing && (S.phase === 2 || S.phase === 3);
  if (!want) { clearInterval(simTimer); simTimer = null; return; }
  if (simTimer && simSpeed === S.speed) return;
  clearInterval(simTimer); simSpeed = S.speed;
  simTimer = setInterval(() => { tickSim(); render(); syncTimer(); }, 780 / S.speed);
}

const ACT = {
  new() { clearTimeout(chatTimer); clearInterval(planTimer); planTimer = null; resetSim(); Object.assign(S, { phase: 0, planChecks: 0, planVer: 1, replan: 0, replanOpen: false, locking: 0, judged: {}, chat: { i: 0, typing: false, answers: {}, typed: [] }, ver: 0, viewVer: 0, agreed: {}, treeOpen: {}, selFile: 'src/brush/stroke.ts', specTab: 'arch', conFilter: 'if', selEdge: 'tools-doc', selFlow: 'paint', flowStep: 0, flowPlay: true }); go('spec'); },
  'chat-replay'() { if (S.phase > 0) return toast('The spec is locked. Start over to replay the chat.'); startChat(); },
  pick(a) { const [i, k] = a.split(':').map(Number); S.chat.answers[i] = k; render(); scrollChat(); chatTimer = setTimeout(chatNext, 600); },
  ver(v) { S.viewVer = +v; },
  'spec-tab'(k) { if ((k === 'flows' || k === 'tree') && S.viewVer < LAST_VER) return toast('Arrives in v5.'); S.specTab = k; if (k === 'con') S.conFilter = 'if'; if (k === 'flows') { S.flowStep = 0; S.flowPlay = true; } },
  'con-filter'(k) { S.conFilter = k; },
  'sel-file'(id) { S.selFile = id; S.treeOpen[id.slice(0, id.lastIndexOf('/'))] = true; },
  'tree-toggle'(dir) { const t = TREE.find(x => x.dir === dir), used = new Set(CALLS[S.selFlow].map(c => c[2])); const open = S.treeOpen[dir] != null ? S.treeOpen[dir] : t.files.some(x => used.has(dir + '/' + x[0])); S.treeOpen[dir] = !open; },
  'show-edge'(k) { S.selEdge = k; S.specTab = 'arch'; },
  agree(k) { if (S.ver < LAST_VER || S.chat.i < CHAT.length) return toast('The lead still has questions.'); if (S.viewVer !== LAST_VER) return toast('You are looking at v' + S.viewVer + '. Switch to v' + LAST_VER + ' to agree.'); S.agreed[k] = true; const nx = SPEC_TABS.find(t => !S.agreed[t[0]]); if (nx) S.specTab = nx[0]; },
  unagree(k) { S.agreed[k] = false; },
  lock() { if (!SPEC_TABS.every(t => S.agreed[t[0]]) || S.locking) return toast('Agree every tab first.'); S.locking = 1; setTimeout(() => { S.locking = 2; render(); setTimeout(() => { S.locking = 0; S.phase = 1; go('plan'); }, 2000); }, 1100); },
  say() { const el = document.getElementById('say'); if (!el.value.trim()) return; S.chat.typed = (S.chat.typed || []).concat(el.value.trim()); el.value = ''; setTimeout(scrollChat, 30); },
  'skip-spec'() { finishSpec(); go('plan'); },
  'sel-ms'(n) { S.selMs = +n; },
  'sel-edge'(k) { S.selEdge = k; },
  full(k) { S.full = k; },
  'full-close'() { S.full = null; },
  'sel-flow'(id) { S.selFlow = id; S.flowStep = 0; S.flowPlay = true; S.treeOpen = {}; S.selFile = CALLS[id][1][2]; },
  'flow-play'() { S.flowPlay = !S.flowPlay; if (S.flowPlay && S.flowStep >= FLOWS.find(f => f.id === S.selFlow).steps.length - 1) S.flowStep = 0; },
  'flow-step'(i) { S.flowStep = +i; S.flowPlay = false; },
  approve() { if (S.planChecks < PLAN_CHECKS.length || S.replan) return; beginBuild(S.pauseFirst); go('build'); },
  'pause-toggle'() { S.pauseFirst = !S.pauseFirst; },
  'plan-tab'(k) { S.planTab = k; },
  decide(a) { const [k, v] = a.split(':'); S.decides[k] = v; },
  'approve-pause'() { if (S.planChecks < PLAN_CHECKS.length || S.replan) return; beginBuild(true); go('build'); },
  'replan-open'() { S.replanOpen = true; },
  'replan-send'() { S.replanOpen = false; S.replan = 1; S.planChecks = 0; setTimeout(() => { S.replan = 0; S.planVer++; runPlanChecks(); render(); toast('Plan v' + S.planVer + '. In this mockup the lead returns the same milestones.'); }, 1800); },
  play() { S.playing = !S.playing; },
  speed(v) { S.speed = +v; },
  restart() { beginBuild(S.pauseFirst); go('build'); },
  skip() { runTo(4); },
  ask(a) { const [id, how] = a.split(':'); answer(id, how); },
  'sel-task'(a) { const [n, k] = a.split(':').map(Number); S.selTask[n] = k; },
  diff() { S.diffOpen = !S.diffOpen; },
  'feed-all'() { S.feedAll = !S.feedAll; },
  'rep-tab'(t) { S.repTab = t; S.demoT = 0; S.demoPlay = false; S.demoRun = (S.demoRun || 0) + 1; },
  'demo-play'() { if (S.demoEnd) { Object.assign(S, { demoCh: 0, demoT: 0, demoEnd: false, demoPlay: true, demoRun: (S.demoRun || 0) + 1 }); } else S.demoPlay = !S.demoPlay; },
  'demo-go'(i) { Object.assign(S, { demoCh: +i, demoT: 0, demoEnd: false, demoPlay: true, demoRun: (S.demoRun || 0) + 1 }); },
  stub() { toast('The mockup stops here.'); },
  'trig-on'(n) { S.triggers.find(t => t.name === n).on = true; },
  'trig-off'(n) { S.triggers.find(t => t.name === n).on = false; },
  'trust-on'(n) { if (!S.triggers.find(t => t.name === n).trusted) S.trustAsk = n; },
  'trust-off'(n) { S.triggers.find(t => t.name === n).trusted = false; S.trustAsk = null; },
  'trust-yes'(n) { S.triggers.find(t => t.name === n).trusted = true; S.trustAsk = null; toast('Trust recorded in the ledger with your name and the time.'); },
  'trust-no'() { S.trustAsk = null; },
  keep(id) { S.lessons.find(l => l.id === id).st = 'kept'; },
  forget(id) { S.lessons.find(l => l.id === id).st = 'forgotten'; },
  'sel-formula'(n) { S.selFormula = n; },
  judge(i) { S.judged = S.judged || {}; S.judged[i] = !S.judged[i]; }
};
app.addEventListener('click', e => {
  const el = e.target.closest('[data-act]'); if (!el || el.classList.contains('off')) return;
  const f = ACT[el.dataset.act]; if (!f) return;
  f(el.dataset.arg); render(); syncTimer();
});
app.addEventListener('keydown', e => { if (e.key !== 'Enter') return; const id = e.target.id; if (id === 'say') ACT.say(); else if (id === 'ask') ACT.new(); else if (id === 'replan-note') ACT['replan-send'](); else return; render(); });

const ROUTES = ['home', 'spec', 'plan', 'build', 'review', 'report', 'memory', 'formulas'];
function onRoute() {
  let r = location.hash.slice(1) || 'home';
  if (!ROUTES.includes(r) && !/^run-[1-9]$/.test(r)) r = 'home';
  S.route = r;
  const need = r === 'plan' ? 1 : r === 'build' || r.startsWith('run-') ? 2 : r === 'review' ? 3 : r === 'report' ? 4 : 0;
  if (need > S.phase) {
    const was = S.phase;
    if (S.phase < 1) finishSpec();
    if (need >= 2 && S.phase < 2) beginBuild(false);
    if (need >= 3) { runTo(need); S.playing = S.phase === 3; }
    toast('Demo skipped ahead: ' + (was < 1 ? 'spec locked' : '') + (need >= 2 && was < 2 ? (was < 1 ? ', ' : '') + 'plan approved' : '') + (need >= 3 ? (was < 2 ? ', ' : '') + 'build finished' : '') + '.');
  }
  if (r === 'spec' && S.phase === 0 && S.chat.i === 0 && !S.chat.typing) startChat();
  if (r === 'plan' && S.phase === 1 && S.planChecks < PLAN_CHECKS.length && !planTimer) runPlanChecks();
  if (r.startsWith('run-')) S.selMs = +r.slice(4);
  S.diffOpen = false; S.full = null;
  if (r === 'report') { S.demoT = 0; S.demoPlay = false; S.demoRun = (S.demoRun || 0) + 1; }
  window.scrollTo(0, 0); render(); syncTimer();
}
setInterval(() => { if (S.route !== 'spec' || S.viewVer < LAST_VER || !S.flowPlay) return; const n = FLOWS.find(f => f.id === S.selFlow).steps.length; if (S.flowStep >= n - 1) S.flowPlay = false; else S.flowStep++; render(); }, 1300);
setInterval(() => {
  if (S.route !== 'report' || !S.demoPlay || (S.repTab || 'demo') !== 'demo') return;
  const list = demoList(), ix = Math.min(S.demoCh || 0, list.length - 1);
  S.demoT = (S.demoT || 0) + 100; if (S.demoT < demoMs(list[ix])) return;
  S.demoT = 0; if (ix >= list.length - 1) { S.demoPlay = false; S.demoEnd = true; } else S.demoCh = ix + 1;
  render();
}, 100);
window.addEventListener('hashchange', onRoute);
onRoute();
