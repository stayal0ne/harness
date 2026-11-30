/* ---------- Helpers ---------- */
const esc = s => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
const status = (k, label, dot) => `<span class="status s-${k}"><span class="dot${dot ? ' ' + dot : ''}"></span>${label}</span>`;
const TICK = '<svg class="tick" viewBox="0 0 12 12"><path d="M2 6.5 5 9.5 10 3"/></svg>';
const MST = { blocked: ['idle', 'Blocked', ''], queued: ['idle', 'Ready', ''], planning: ['run', 'Planning', 'spin'], work: ['run', 'Working', 'live'], merge: ['run', 'Merge', 'spin'], review: ['run', 'Review', 'spin'], pmerge: ['run', 'Merging', 'spin'], needs: ['warn', 'Needs you', 'live'], done: ['ok', 'Done', ''], dropped: ['idle', 'Dropped', ''] };
const TST = { blocked: ['idle', 'Blocked', ''], ready: ['idle', 'Ready', ''], running: ['run', 'Running', 'live'], gate: ['run', 'In gate', 'spin'], failed: ['bad', 'Gate failed', ''], rewrite: ['run', 'Lead rewriting', 'spin'], done: ['ok', 'Done', ''] };
const LT = x => x.long || x.title;
const mStatus = m => status(...MST[m.st]);
const tLabel = t => t.st === 'running' && t.attempt === 2 ? 'Retry 2/2' : t.st === 'running' && t.attempt === 3 ? 'Rewritten' : TST[t.st][1];
const tStatus = t => status(TST[t.st][0], tLabel(t), TST[t.st][2]);
const MARKERS = '<defs>' + [['ar', '--edge'], ['ar-on', '--accent'], ['ar-ok', '--ok-line'], ['ar-hl', '--text']].map(([id, c]) => `<marker id="${id}" viewBox="0 0 8 8" refX="7" refY="4" markerWidth="7" markerHeight="7" orient="auto"><path d="M0 0 8 4 0 8z" style="fill:var(${c})"/></marker>`).join('') + '</defs>';
const curve = (x1, y1, x2, y2, cls, mk) => { const mx = (x1 + x2) / 2; return `<path class="edge ${cls}" d="M${x1} ${y1} C${mx} ${y1} ${mx} ${y2} ${x2 - 2} ${y2}" marker-end="url(#${mk})"/>`; };

/* Small DOM patcher so a re-render never restarts a running animation. */
function morph(from, to, top) {
  if (!top) {
    for (const a of [...from.attributes]) if (!to.hasAttribute(a.name)) from.removeAttribute(a.name);
    for (const a of [...to.attributes]) if (from.getAttribute(a.name) !== a.value) from.setAttribute(a.name, a.value);
    if (from.tagName === 'INPUT') return;
  }
  const keyed = new Map();
  for (const o of from.childNodes) if (o.nodeType === 1 && o.dataset.key) keyed.set(o.dataset.key, o);
  let ref = from.firstChild;
  for (const n of [...to.childNodes]) {
    let match = null;
    if (n.nodeType === 1 && n.dataset.key) { match = keyed.get(n.dataset.key) || null; if (match && match.tagName !== n.tagName) match = null; }
    else { let c = ref; while (c && c.nodeType === 1 && c.dataset.key) c = c.nextSibling; if (c && c.nodeType === n.nodeType && (n.nodeType !== 1 || c.tagName === n.tagName)) match = c; }
    if (match) {
      if (match === ref) ref = ref.nextSibling; else from.insertBefore(match, ref);
      if (n.nodeType === 1) morph(match, n); else if (match.nodeValue !== n.nodeValue) match.nodeValue = n.nodeValue;
    } else from.insertBefore(n, ref);
  }
  while (ref) { const nx = ref.nextSibling; from.removeChild(ref); ref = nx; }
}

/* ---------- Chrome ---------- */
function projStatus() {
  if (S.phase === 0) return status('warn', 'Needs you: spec', 'live');
  if (S.phase === 1) return status('warn', 'Needs you: plan', 'live');
  if (S.phase === 2) return S.asks.length ? status('warn', 'Building. Needs you', 'live') : status('run', 'Building', 'live');
  if (S.phase === 3) return status('run', 'Final review', 'spin');
  return status('ok', 'Done. Merge request open');
}
const PH_ROUTE = ['spec', 'plan', 'build', 'review', 'report'];
function topBar() {
  const on = S.route === 'formulas' ? 2 : S.route === 'memory' ? 3 : 1;
  return `<header class="top"><a class="brand" href="#home"><svg width="20" height="20" viewBox="0 0 20 20" fill="none" stroke="currentColor" stroke-width="1.6"><circle cx="10" cy="4.5" r="2.5"/><circle cx="4.5" cy="14.5" r="2.5"/><circle cx="15.5" cy="14.5" r="2.5"/><path d="M8.8 6.7 5.7 12.3M11.2 6.7l3.1 5.6M7 14.5h6"/></svg><span>Swarm console</span></a>
  <nav class="nav"><a href="#home" class="${on === 1 ? 'on' : ''}">Runs</a><a href="#formulas" class="${on === 2 ? 'on' : ''}">Formulas</a><a href="#memory" class="${on === 3 ? 'on' : ''}">Memory</a></nav>
  <span class="chip code line proj">${P.repo}</span></header>`;
}
function projBar() {
  const view = S.route.startsWith('run-') ? 'build' : S.route;
  const steps = [['spec', 'Spec'], ['plan', 'Project plan'], ['build', 'Build'], ['review', 'Final review'], ['report', 'Report']].map(([r, l], i) =>
    `<a class="stp ${i ? 'nf ' : ''}${i < S.phase ? 'done' : i === S.phase ? 'cur' : 'todo'}${view === r ? ' view' : ''}" href="#${r}"><span class="mark"></span>${l}</a>`).join('');
  return `<div class="runbar"><div class="crumb"><a href="#home">Runs</a><span class="sep">/</span><span class="strong">${P.title}</span><span class="chip code line">${P.id}</span><span class="chip">Project</span>${projStatus()}</div><div class="steps">${steps}</div></div>`;
}

/* ---------- Home ---------- */
function viewHome() {
  const needs = (S.phase < 2 || S.asks.length ? 1 : 0) + 1;
  const running = S.phase === 2 || S.phase === 3 ? 1 : 0;
  const prog = S.phase < 2 ? ['Spec and plan first', 0] : [doneCount() + ' / 9 milestones', doneCount() / 9 * 100];
  const tile = (l, v, s) => `<div class="panel meter"><span class="label">${l}</span><div class="num">${v}</div><span class="small sub">${s}</span></div>`;
  const row = (href, title, meta, kind, progT, pct, st, mr, k) => `<a class="rowlink" href="${href}"><div class="grow" style="flex-basis:240px"><div class="strong ell">${title}</div><div class="meta">${meta}</div></div><span class="kindc"><span class="chip">${kind}</span></span><div class="prog"><div class="small sub" style="margin-bottom:4px">${progT}</div><span class="bar s-${k}"><span class="fill" style="width:${pct}%"></span></span></div><div class="st">${st}${mr ? `<div class="small sub" style="margin-top:2px">${mr}</div>` : ''}</div></a>`;
  const trig = S.triggers.map(t => `<div class="rowlink" data-key="t-${t.name}"><div class="grow" style="flex-basis:200px"><div class="mono strong">${t.name}</div><div class="small sub">${t.when}</div></div><span class="chip code line">${esc(t.formula)}</span>
    <div class="seg" style="height:36px"><button style="height:26px" data-act="trig-on" data-arg="${t.name}" aria-pressed="${t.on}">On</button><button style="height:26px" data-act="trig-off" data-arg="${t.name}" aria-pressed="${!t.on}">Paused</button></div>
    <div class="seg" style="height:36px"><button style="height:26px" data-act="trust-off" data-arg="${t.name}" aria-pressed="${!t.trusted}">Asks you</button><button style="height:26px" data-act="trust-on" data-arg="${t.name}" aria-pressed="${t.trusted}">Trusted</button></div>
    ${S.trustAsk === t.name ? (t.spec ? `<div class="askbox in" style="flex:1 1 100%"><div class="strong">Trust ${t.name}?</div><div class="small" style="margin:4px 0 10px">Its runs pass both gates alone. Asks still wait for you. Nothing is merged.</div><div class="row"><button class="btn primary" data-act="trust-yes" data-arg="${t.name}">Trust this trigger</button><button class="btn quiet" data-act="trust-no">Cancel</button></div></div>` : `<div class="askbox in" style="flex:1 1 100%"><div class="strong">This trigger cannot be trusted yet</div><div class="small" style="margin:4px 0 10px">Trusted needs a formula and a locked standing spec.</div><button class="btn quiet" data-act="trust-no">Close</button></div>`) : ''}</div>`).join('');
  return `<main class="page">
  <div class="page-head"><div><h1 class="h1">Runs</h1><p class="sub">Everything the swarm is doing in ${P.repo}.</p></div></div>
  <div class="panel pad"><label class="label" for="ask" style="margin-bottom:4px">What should the swarm build?</label><div class="row"><input class="input grow" id="ask" value="${esc(P.ask)}" style="flex-basis:280px"><button class="btn primary" data-act="new">Start a spec</button></div><span class="help">The lead asks until the spec is agreed, then sizes the work.</span></div>
  <div class="tiles">${tile('Running now', running, running ? P.title : 'Nothing is running')}${tile('Needs you', needs, 'Waiting for your answer')}${tile('Workers busy', totalWorkers() + '<small> / ' + P.limits.workers + '</small>', 'Across all runs')}${tile('Turns today', fmt(totalTurns() + 96), 'No money shown. Turns and time.')}</div>
  <div class="panel"><div class="panel-head"><h2 class="h2">Projects and runs</h2><span class="small sub">A project is many runs under one agreed spec and plan.</span></div><div class="lines">
    ${row('#' + PH_ROUTE[S.phase], P.title, P.id + ' · started by You', 'Project', prog[0], prog[1], projStatus(), S.phase === 4 ? 'Not merged. Only you merge.' : '', S.phase === 4 ? 'ok' : 'run')}
    ${OTHER_RUNS.map(r => row('#home', r.title, r.id + ' · started by ' + r.by + (r.trusted ? ' · Trusted' : ''), r.kind, r.prog, r.st[0] === 'ok' ? 100 : 20, status(...r.st), r.mr, r.st[0])).join('')}
  </div></div>
  <div class="panel"><div class="panel-head"><h2 class="h2">Triggers</h2><span class="small sub">A trigger starts a run. Trusted ones pass the gates alone.</span></div><div class="lines">${trig}</div></div>
  </main>`;
}

/* ---------- Spec ---------- */
const fullBtn = k => `<button class="btn quiet" style="height:36px" data-act="full" data-arg="${k}"><svg width="14" height="14" viewBox="0 0 14 14" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round"><path d="M1.5 5V1.5H5M9 1.5h3.5V5M12.5 9v3.5H9M5 12.5H1.5V9"/></svg>Full screen</button>`;
const KIND_ICON = { Person: '<circle cx="6" cy="3.5" r="2.2"/><path d="M1.5 11c.6-3 2.4-4 4.5-4s3.9 1 4.5 4"/>', Component: '<rect x="1.5" y="1.5" width="9" height="9" rx="2"/>', Store: '<ellipse cx="6" cy="3" rx="4.2" ry="1.8"/><path d="M1.8 3v6c0 1 1.9 1.8 4.2 1.8s4.2-.8 4.2-1.8V3"/>' };
function archDiagram(ver) {
  const nodes = ARCH.filter(n => n.v <= ver), by = Object.fromEntries(nodes.map(n => [n.id, n]));
  const W = 190, H = 80, cen = n => [n.x + (n.w || W) / 2, n.y + (n.h || H) / 2];
  const clip = (n, tx, ty) => { const [cx, cy] = cen(n), dx = tx - cx, dy = ty - cy, s = Math.min(dx ? (n.w || W) / 2 / Math.abs(dx) : 1e9, dy ? (n.h || H) / 2 / Math.abs(dy) : 1e9); return [cx + dx * s, cy + dy * s]; };
  let svg = '', labels = '';
  const flow = ver >= LAST_VER ? FLOWS.find(f => f.id === S.selFlow) : null, cur = flow && flow.steps[S.flowStep];
  const curKey = cur ? (cur[4] ? cur[1] + '-' + cur[0] : cur[0] + '-' + cur[1]) : '';
  A_EDGES.forEach(([a, b, l]) => {
    if (!by[a] || !by[b]) return;
    const [bx, by2] = cen(by[b]), [ax, ay] = cen(by[a]), p = clip(by[a], bx, by2), q = clip(by[b], ax, ay);
    const d = Math.hypot(q[0] - p[0], q[1] - p[1]), ux = (q[0] - p[0]) / d, uy = (q[1] - p[1]) / d, mx = (p[0] + q[0]) / 2, my = (p[1] + q[1]) / 2, w = l.length * 5.6 + 10;
    const key = a + '-' + b, has = ver >= LAST_VER && EDGE_IF[key], on = key === curKey, sel = has && S.selEdge === key;
    svg += `<g data-key="e-${key}"><path class="edge ${on ? 'on' : sel ? 'selx' : ''}" d="M${p[0]} ${p[1]} L${q[0] - ux * 3} ${q[1] - uy * 3}" marker-end="url(#${on || sel ? 'ar-on' : 'ar'})"/>${has ? '' : `<rect class="elabg" x="${mx - w / 2}" y="${my - 8}" width="${w}" height="16" rx="3"/><text class="elab" x="${mx}" y="${my + 4}" text-anchor="middle">${l}</text>`}</g>`;
    if (has) labels += `<button class="elabel${sel ? ' sel' : on ? ' on' : ''}" data-key="l-${key}" data-act="sel-edge" data-arg="${key}" style="left:${mx}px;top:${my}px" title="Show the interface on this arrow">${l}</button>`;
  });
  const lit = cur ? [cur[0], cur[1]] : [];
  const html = nodes.map(n => `<div class="anode ${n.kind === 'Person' ? 'person' : n.kind === 'Store' ? 'store' : ''}${lit.includes(n.id) ? ' lit' : ''}" data-key="a-${n.id}" title="${n.kind}" style="left:${n.x}px;top:${n.y}px;width:${n.w || W}px;height:${n.h || H}px">
    <div class="an"><svg width="12" height="12" viewBox="0 0 12 12" fill="none" stroke="currentColor" stroke-width="1.3">${KIND_ICON[n.kind]}</svg><span class="ell grow">${n.name}</span>${n.v === ver && ver > 1 ? '<span class="newdot" title="New in this version"></span>' : ''}</div><div class="at">${n.tech}</div><div class="ar">${n.role}</div></div>`).join('');
  const CW = 1134, CH = Math.max(...nodes.map(n => n.y + (n.h || H))) + 44;
  return `<div class="canvas" data-fit="w" data-w="${CW}" data-h="${CH}"><div class="gwrap" style="width:${CW}px;height:${CH}px"><div class="abound" style="left:284px;top:20px;width:834px;height:${CH - 36}px"><span>${P.repo} · runs in the browser</span></div><svg width="${CW}" height="${CH}">${MARKERS}${svg}</svg>${html}${labels}</div></div>`;
}
const partName = id => ARCH.find(n => n.id === id).name;
/* Syntax colours for code and for the key and value rows of a contract. */
const HL = /('[^']*')|\b([a-z]\w*)(?=\()|\b([A-Z]\w*)\b|(\d[\d.,/]*)|([{}()\[\]:,|<>])/g;
function hl(code, tag = 'span') { let out = '', i = 0, m; HL.lastIndex = 0; while ((m = HL.exec(code))) { out += esc(code.slice(i, m.index)) + `<${tag} class="tk-${m[1] ? 's' : m[2] ? 'f' : m[3] ? 't' : m[4] ? 'n' : 'p'}">${esc(m[0])}</${tag}>`; i = HL.lastIndex; } return out + esc(code.slice(i)); }
const hv = v => esc(v).replace(/(\d[\d.,/]*(?:\s?(?:ms|fps))?)|(\.[a-z]{2,4}\b)|\b(W3C)\b/g, (m, n, f, t) => `<span class="tk-${n ? 'n' : f ? 'f' : 't'}">${m}</span>`);
const rowsHtml = rows => `<div class="kvc">${rows.map(r => `<span class="tk-k">${r[0]}</span><span>${hv(r[1])}</span>`).join('')}</div>`;
function edgeItem(k) { const e = EDGE_IF[k], [a, b] = k.split('-'); return { key: 'e-' + k, group: 'if', kind: 'Interface', name: (l => l[0].toUpperCase() + l.slice(1))(A_EDGES.find(x => x[0] === a && x[1] === b)[2]), meta: partName(a) + ' → ' + partName(b), code: hl(e.sig), check: e.check || 'npm run check:types', what: e.check ? '312 cases' : 'both sides compile', edge: k }; }
function contractList(ver) {
  const items = ver >= LAST_VER ? Object.keys(EDGE_IF).map(edgeItem) : [];
  CONTRACTS.filter(c => c.v <= ver && !(ver >= LAST_VER && c.id === 'c1')).forEach(c => items.push({ key: c.id, group: c.kind === 'Interface' ? 'if' : 'be', kind: c.kind, name: c.name, code: c.rows ? rowsHtml(c.rows) : hl(c.body), check: ver >= 3 ? c.check : null, what: c.what }));
  if (ver >= 3) JUDGE.forEach((j, i) => items.push({ key: 'j' + i, group: 'you', kind: 'For you', name: j, judge: true }));
  return items;
}
/* One card for every contract: an arrow's interface, a behaviour, or something for the person to judge. */
function contractCard(it, here) {
  return `<div class="cc" data-key="${it.key}"><div class="cc-h"><div class="grow"><div class="cc-n">${it.name}</div>${it.meta ? (here ? `<div class="cc-m">${it.meta}</div>` : `<button class="cc-m link" data-act="show-edge" data-arg="${it.edge}" title="Show this arrow">${it.meta}</button>`) : ''}</div><span class="cc-k">${it.kind}</span></div>
    ${it.code ? `<div class="cc-code">${it.code}</div>` : ''}
    <div class="cc-f">${it.check ? `${TICK}<span class="mono">${it.check}</span><span class="sub ell grow">${it.what}</span>` : `<span class="status s-warn"><span class="dot"></span>${it.judge ? 'You judge' : 'No check'}</span>`}</div></div>`;
}
const edgeCard = k => EDGE_IF[k] ? contractCard(edgeItem(k), true) : '';
function flowsSection(agree) {
  const f = FLOWS.find(x => x.id === S.selFlow), ids = [...new Set(f.steps.flatMap(s => [s[0], s[1]]))];
  const X = id => 110 + ids.indexOf(id) * 220, W = 220 + (ids.length - 1) * 220, H = 104 + f.steps.length * 64, step = S.flowStep;
  const lanes = ids.map(id => `<line class="life" x1="${X(id)}" y1="48" x2="${X(id)}" y2="${H - 12}"/><rect class="lane-h${f.steps[step] && (f.steps[step][0] === id || f.steps[step][1] === id) ? ' lit' : ''}" x="${X(id) - 78}" y="12" width="156" height="32" rx="8"/><text class="lane-t" x="${X(id)}" y="33" text-anchor="middle">${partName(id)}</text>`).join('');
  const bands = f.steps.map((s, i) => `<rect class="fband${i === step ? ' on' : ''}" data-key="fb${f.id}${i}" x="8" y="${70 + i * 64}" width="${W - 16}" height="60" rx="8"/>`).join('');
  const rows = f.steps.map((s, i) => {
    const y = 108 + i * 64, x1 = X(s[0]), x2 = X(s[1]), dir = x2 > x1 ? 1 : -1, st = i === step ? 'on' : i < step || step >= f.steps.length ? '' : 'dim', mx = (x1 + x2) / 2;
    return `<g class="frow ${st}" data-key="fs${f.id}${i}" data-act="flow-step" data-arg="${i}"><rect x="0" y="${y - 36}" width="${W}" height="60" fill="transparent"/><path class="edge ${i === step ? 'on' : ''}" ${s[4] ? 'style="stroke-dasharray:3 4"' : ''} d="M${x1 + dir * 12} ${y} L${x2 - dir * 4} ${y}" marker-end="url(#${i === step ? 'ar-on' : 'ar'})"/><circle class="fnum" cx="${x1}" cy="${y}" r="10"/><text class="fnum-t" x="${x1}" y="${y + 4}" text-anchor="middle">${i + 1}</text><text class="fcall" x="${x1 + dir * 20}" y="${y - 10}" text-anchor="${dir > 0 ? 'start' : 'end'}">${hl(s[2], 'tspan')}</text>${s[3] ? `<text class="fnote" x="${x1 + dir * 20}" y="${y + 18}" text-anchor="${dir > 0 ? 'start' : 'end'}">${esc(s[3])}</text>` : ''}</g>`;
  }).join('');
  const controls = `<div class="row"><div class="seg" style="max-width:100%;overflow-x:auto">${FLOWS.map(x => `<button data-act="sel-flow" data-arg="${x.id}" aria-pressed="${x.id === f.id}">${x.name}</button>`).join('')}</div><button class="btn" data-act="flow-play">${S.flowPlay ? 'Pause' : step >= f.steps.length - 1 ? 'Replay' : 'Play'}</button></div>`;
  const canvas = `<div class="canvas" data-fit="w" data-w="${W}" data-h="${H}"><svg class="flowsvg" data-key="flow-${f.id}" width="${W}" height="${H}" viewBox="0 0 ${W} ${H}">${MARKERS}${bands}${lanes}${rows}</svg></div>`;
  if (agree === 'parts') return { controls, canvas };
  return `<section class="panel"><div class="sect"><div><h2 class="h2">Flows</h2><span class="small sub">Call order for the main actions.</span></div><div class="row">${fullBtn('flows')}${agree}</div></div>
    <div class="pad-b">${controls}</div>${canvas}</section>`;
}
const SPEC_TABS = [['arch', 'Architecture'], ['flows', 'Flows'], ['tree', 'Code tree'], ['con', 'Contracts']];
/* Program design: the file tree on the left, the call tree of one flow on the right. A click on either side selects the file on both. */
const CHEV = open => `<svg class="chev${open ? ' open' : ''}" width="12" height="12" viewBox="0 0 12 12" fill="none" stroke="currentColor" stroke-width="1.5"><path d="M4.5 2.5 8 6l-3.5 3.5"/></svg>`;
function codeTree() {
  const f = FLOWS.find(x => x.id === S.selFlow), calls = CALLS[f.id], used = new Set(calls.map(c => c[2])), sel = S.selFile;
  const files = TREE.map(t => {
    const hit = t.files.some(x => used.has(t.dir + '/' + x[0])), open = S.treeOpen[t.dir] != null ? S.treeOpen[t.dir] : hit;
    return `<li data-key="d-${t.dir}"><button class="trow dir${hit ? '' : ' off'}" data-act="tree-toggle" data-arg="${t.dir}" aria-expanded="${open}">${CHEV(open)}<span>${t.dir}/</span><span class="path">${partName(t.part)}</span></button>${open ? `<ul>${t.files.map(x => { const id = t.dir + '/' + x[0], on = id === sel;
      return `<li data-key="f-${id}"><button class="trow${used.has(id) ? '' : ' off'}" data-act="sel-file" data-arg="${id}" aria-pressed="${on}"><span>${x[0]}</span></button>${on ? `<ul>${x[1].map(sg => `<li><div class="trow sym"><span>${hl(sg)}</span></div></li>`).join('')}</ul>` : ''}</li>`; }).join('')}</ul>` : ''}</li>`;
  }).join('');
  let tree = '', d = -1;
  calls.forEach((c, i) => {
    tree += c[0] > d ? '<ul>' : '</li>' + '</ul></li>'.repeat(d - c[0]); d = c[0];
    tree += `<li data-key="c-${f.id}${i}"><button class="trow" data-act="sel-file" data-arg="${c[2]}" aria-pressed="${c[2] === sel}"><span class="call">${hl(c[1])}${c[3] ? `<span class="nt">${c[3]}</span>` : ''}</span><span class="path">${c[2].replace('src/', '')}</span></button>`;
  });
  tree += '</li>' + '</ul></li>'.repeat(d) + '</ul>';
  const seg = `<div class="seg" style="max-width:100%;overflow-x:auto">${FLOWS.map(x => `<button data-act="sel-flow" data-arg="${x.id}" aria-pressed="${x.id === f.id}">${x.name}</button>`).join('')}</div>`;
  return `<div class="tabbar">${seg}</div><div class="treegrid divide"><div><span class="label">Files</span><div class="tree"><ul>${files}</ul></div></div><div><span class="label">Calls</span><div class="tree" data-key="calls-${f.id}">${tree}</div></div></div>`;
}
function chatHtml(ver) {
  const c = S.chat; let log = '', prevLead = false;
  const lead = (key, inner, q) => { const h = `<div class="msg lead${q ? ' q' : ''}" data-key="${key}">${prevLead ? '' : '<span class="who">Lead</span>'}${inner}</div>`; prevLead = true; return h; };
  const me = (key, text) => { prevLead = false; return `<div class="msg me" data-key="${key}">${esc(text)}</div>`; };
  CHAT.slice(0, c.i).forEach((m, i) => {
    if (m.who === 'you') { log += me('b' + i, m.text); return; }
    const ans = c.answers[i], waiting = m.wait && ans == null;
    log += lead('b' + i, `<span>${esc(m.text)}</span>${m.ver ? `<button class="vchip" data-act="ver" data-arg="${m.ver}" aria-pressed="${ver === m.ver}"><span class="mono">v${m.ver}</span>${VER_NOTE[m.ver]}</button>` : ''}${waiting ? `<div class="picks">${m.wait.map((o, k) => `<button class="btn" data-act="pick" data-arg="${i}:${k}">${o}</button>`).join('')}</div>` : ''}`, waiting);
    if (m.wait && ans != null) { log += me('b' + i + 'a', m.wait[ans]); if (ans !== m.pick) log += lead('b' + i + 'x', `<span>${m.alt}</span><span class="meta">Mockup: continues with ${m.cont}.</span>`); }
  });
  (c.typed || []).forEach((t, i) => { log += me('ty' + i, t) + lead('ty' + i + 'r', '<span>Noted. <span class="sub">The mockup plays a script.</span></span>'); });
  if (c.typing) log += lead('typing', '<span class="typing"><span></span><span></span><span></span></span>');
  return log;
}
function viewSpec() {
  const c = S.chat, ver = S.viewVer || 0, done = S.ver >= LAST_VER && c.i >= CHAT.length, locked = S.phase >= 1;
  let tab = S.specTab || 'arch'; if ((tab === 'flows' || tab === 'tree') && ver < LAST_VER) tab = 'arch';
  const agreedN = SPEC_TABS.filter(t => S.agreed[t[0]]).length, tabName = SPEC_TABS.find(t => t[0] === tab)[1];
  const tabs = SPEC_TABS.map(([k, l]) => `<button data-act="spec-tab" data-arg="${k}" aria-pressed="${tab === k}" class="${(k === 'flows' || k === 'tree') && ver < LAST_VER ? 'dimtab' : ''}">${S.agreed[k] || locked ? TICK : ''}${l}</button>`).join('');
  const pills = S.ver ? `<div class="seg code">${[1, 2, 3, 4, 5].filter(v => v <= S.ver).map(v => `<button data-act="ver" data-arg="${v}" aria-pressed="${v === ver}">v${v}</button>`).join('')}</div>` : '';
  const action = locked ? `${status('ok', 'Locked v' + LAST_VER)}<a class="btn" href="#plan">Project plan</a>`
    : agreedN === SPEC_TABS.length ? `<button class="btn quiet" data-act="unagree" data-arg="${tab}">Reopen</button><button class="btn primary ${S.locking ? 'off' : ''}" data-act="lock">Lock and get a plan</button>`
    : `${S.agreed[tab] ? `<button class="btn quiet" data-act="unagree" data-arg="${tab}">Reopen</button>` : `<button class="btn primary ${done && ver === LAST_VER ? '' : 'off'}" data-act="agree" data-arg="${tab}">Agree ${tabName.toLowerCase()}</button>`}`;
  let body;
  if (!ver) body = '<div class="pad sub">The first draft appears here.</div>';
  else if (tab === 'arch') body = `<div class="tabbar"><span></span>${fullBtn('arch')}</div>${archDiagram(ver)}${ver >= LAST_VER ? `<div class="pad divide">${edgeCard(S.selEdge)}</div>` : ''}`;
  else if (tab === 'flows') { const p = flowsSection('parts'); body = `<div class="tabbar">${p.controls}${fullBtn('flows')}</div>${p.canvas}`; }
  else if (tab === 'tree') body = codeTree();
  else {
    const all = contractList(ver), groups = [['if', 'Interfaces'], ['be', 'Behaviour'], ['you', 'Yours'], ['all', 'All']].filter(g => g[0] === 'all' || all.some(it => it.group === g[0]));
    const f = groups.some(g => g[0] === S.conFilter) ? S.conFilter : groups[0][0], items = all.filter(it => f === 'all' || it.group === f);
    body = `<div class="tabbar"><div class="seg" style="max-width:100%;overflow-x:auto">${groups.map(g => `<button data-act="con-filter" data-arg="${g[0]}" aria-pressed="${f === g[0]}">${g[1]}<span class="cnt">${g[0] === 'all' ? all.length : all.filter(it => it.group === g[0]).length}</span></button>`).join('')}</div></div><div class="pad-b ccgrid">${items.map(it => contractCard(it)).join('')}</div>`;
  }
  const lockNote = S.locking ? `<div class="note in" style="justify-content:flex-start">${status('run', S.locking === 1 ? 'Sizing the work' : 'Project. Too big for one run. Writing the plan', 'spin')}</div>` : '';
  return projBar() + `<main class="page"><div class="grid2 chat">
  <section class="panel chatp"><div class="panel-head"><div class="row"><h2 class="h2">Lead</h2><span class="chip line">${MODELS.lead}</span></div><button class="btn quiet" style="height:36px" data-act="chat-replay">Replay</button></div>
    <div class="chatlog divide" id="chatlog">${chatHtml(ver)}</div>
    <div class="row pad divide"><input class="input grow" id="say" placeholder="Reply"><button class="btn" data-act="say">Send</button></div></section>
  <div class="stack">
    <div class="dochead"><div class="seg">${tabs}</div>${pills}<span class="grow"></span>${action}</div>${lockNote}
    <section class="panel" data-key="tab-${ver ? tab : 'none'}">${body}</section>
  </div></div></main>`;
}

/* ---------- Milestone graph (plan and build) ---------- */
function msGraph(live) {
  const sel = S.selMs;
  const edges = MS.flatMap(m => m.needs.map(n => {
    const a = MS[n - 1]; let cls = '', mk = 'ar';
    if (live) { const sa = mst(n).st, sb = mst(m.n).st; if (sa === 'done' && sb === 'done') { cls = 'ok'; mk = 'ar-ok'; } else if (sa === 'done' && ACTIVE.includes(sb)) { cls = 'on'; mk = 'ar-on'; } }
    else if (n === sel || m.n === sel) { cls = 'hl'; mk = 'ar-hl'; } else cls = 'dim';
    return curve(a.x + 168, a.y + 42, m.x, m.y + 42, cls, mk);
  })).join('');
  const nodes = MS.map(m => {
    const s = live ? mst(m.n) : null, k = s ? MST[s.st][0] : 'idle';
    const cls = s ? (k === 'run' ? 'g-run' : k === 'ok' ? 'g-ok' : k === 'warn' ? 'g-warn' : s.st === 'dropped' ? 'g-off' : '') + (s.doneAt >= S.tick - 2 && s.st === 'done' ? ' close' : '') : '';
    const lt = s && s.planned ? liveTasks(s) : null;
    const right = s ? (lt ? tasksDone(s) + '/' + lt.length + (s.st === 'needs' ? '' : ' tasks') : s.budget + ' turns') : m.turns + ' turns';
    const pips = s && s.st === 'work' ? `<span class="pips">${[...new Set(liveTasks(s).map(t => t.chain))].map((c, i) => `<i class="${i < runWorkers(s) ? 'on' : ''}"></i>`).join('')}</span>` : '';
    const pct = lt ? tasksDone(s) / lt.length * 100 : 0;
    return `<button class="gnode card ${cls}${sel === m.n ? ' sel' : ''}" data-key="ms${m.n}" data-act="sel-ms" data-arg="${m.n}" title="${LT(m)}" style="left:${m.x}px;top:${m.y}px">${pips}<span class="m">${m.id}</span><span class="t">${m.title}</span><span class="b">${s ? mStatus(s) : `<span class="shp">${laneIcon(m.chains)}${shapeWord(m)}</span>`}<span>${right}</span></span>${s ? `<span class="gbar" style="width:${pct}%"></span>` : ''}</button>`;
  }).join('');
  return `<div class="canvas" style="border-radius:0" data-fit="w" data-w="1080" data-h="372"><div class="gwrap" style="width:1080px;height:372px"><svg width="1080" height="372">${MARKERS}${edges}</svg>${nodes}${!live && S.pauseFirst ? '<div class="pgate" data-key="pgate"><span>Stops here. You review, then continue.</span></div>' : ''}</div></div>`;
}

/* ---------- Project plan ---------- */
const PLAN_CHECKS = [['Schema', 'Matches the project_plan schema'], ['Milestones', '9 of at most 40'], ['No cycles', 'The needs graph has no cycle'], ['Coverage', 'Every part and contract has a milestone'], ['Checks', 'Every milestone has a machine check'], ['No overlap', 'Parallel milestones never share files'], ['Turns', '1,920 of 6,000']];
const RULES = [['retry', 'Retry a failed task', 'Automatic'], ['rewrite', 'Rewrite a task spec'], ['fix', 'Add a fix task'], ['shape', 'Choose solo or parallel'], ['split', 'Split a milestone inside its budget'], ['need', 'Add a discovery a contract needs'], ['turns', 'Give more turns or time'], ['extra', 'Add a discovery outside the spec'], ['drop', 'Drop a milestone'], ['spec', 'Change the spec', 'Only you'], ['merge', 'Merge the result', 'Only you']];
const LOCK = '<svg width="12" height="12" viewBox="0 0 12 12" fill="none" stroke="currentColor" stroke-width="1.3"><rect x="2.5" y="5.5" width="7" height="5" rx="1"/><path d="M4 5.5V4a2 2 0 0 1 4 0v1.5"/></svg>';
/* The shape of a milestone as a picture: one line per worker, one dot per task, in the order they run. */
const laneIcon = n => `<svg class="lanei" width="14" height="12" viewBox="0 0 14 12" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round">${Array.from({ length: Math.min(n, 4) }, (_, i) => { const y = n === 1 ? 6 : 1.5 + i * 9 / (Math.min(n, 4) - 1); return `<path d="M1 ${y}h12"/>`; }).join('')}</svg>`;
const shapeWord = m => m.chains === 1 ? 'Solo' : m.chains + ' workers';
function shapeSvg(m) {
  const ts = m.tasks, depth = []; ts.forEach((t, i) => depth[i] = t.needs.length ? 1 + Math.max(...t.needs.map(k => depth[k - 1])) : 0);
  const cols = Math.max(...depth) + 1, W = 340, bw = Math.min(62, (W - 30) / cols - 6), H = 8 + m.chains * 24, X = d => 30 + d * (bw + 6), Y = c => 6 + c * 24;
  let links = '', blocks = '', labels = '';
  for (let c = 0; c < m.chains; c++) labels += `<text class="slab" x="0" y="${Y(c) + 12}">w${c + 1}</text>`;
  ts.forEach((t, i) => {
    t.needs.forEach(k => { const a = ts[k - 1], x1 = X(depth[k - 1]) + bw, y1 = Y(a.chain) + 8, x2 = X(depth[i]), y2 = Y(t.chain) + 8; links += a.chain === t.chain ? `<path class="strack" d="M${x1} ${y1}H${x2}"/>` : `<path class="slink" d="M${x1 - 6} ${y1 + (y2 > y1 ? 8 : -8)}V${y2}H${x2}"/>`; });
    blocks += `<rect class="sblk" x="${X(depth[i])}" y="${Y(t.chain)}" width="${bw}" height="16" rx="4"><title>${LT(t)}</title></rect>`;
  });
  return `<svg class="shape" viewBox="0 0 ${W} ${H}" width="100%" style="max-width:${W}px">${links}${blocks}${labels}</svg>`;
}
/* One milestone, as a card: a title, one sentence, five plain rows. */
function msDetail(m) {
  const link = k => `<button class="mlink" data-act="sel-ms" data-arg="${k}">${k}. ${MS[k - 1].title}</button>`;
  const blocks = MS.filter(x => x.needs.includes(m.n)).map(x => x.n);
  return `<div class="mcard"><h2 class="h2">${m.n}. ${LT(m)}</h2><p class="sub">${m.goal}</p>
  <dl>
    <dt>Depends on</dt><dd>${m.needs.length ? m.needs.map(link).join('') : 'Nothing'}</dd>
    <dt>Blocks</dt><dd>${blocks.length ? blocks.map(link).join('') : 'Nothing'}</dd>
    <dt>Parallelism</dt><dd>${m.chains === 1 ? '1 worker (solo)' : m.chains + ' workers in parallel'}</dd>
    <dt>Budget</dt><dd>${m.turns} turns</dd>
    <dt>Check</dt><dd class="mono">${m.checks.map(c => `<div>${c[0]}</div>`).join('')}</dd>
  </dl></div>`;
}
function viewPlan() {
  const m = MS[S.selMs - 1], approved = S.phase >= 2, ok = S.planChecks >= PLAN_CHECKS.length && !S.replan, tab = S.planTab || 'ms';
  const checks = PLAN_CHECKS.map((c, i) => `<span class="pcheck" title="${c[1]}">${S.replan ? '<span class="dot s-idle"></span>' : i < S.planChecks ? TICK : i === S.planChecks ? '<span class="dot spin s-run"></span>' : '<span class="dot s-idle"></span>'}${c[0]}</span>`).join('');
  const action = approved ? `${status('ok', 'Approved')}<a class="btn" href="#build">Open the build</a>`
    : S.replan ? status('run', 'Replanning', 'spin')
    : S.replanOpen ? `<input class="input" id="replan-note" placeholder="What should change?" style="flex:1 1 220px"><button class="btn" data-act="replan-send">Send</button>`
    : `<button class="check ptoggle" data-act="pause-toggle" aria-pressed="${!!S.pauseFirst}" ><span class="box"></span>Stop after milestone 1 for my review</button><button class="btn quiet" data-act="replan-open">Replan</button><button class="btn primary ${ok ? '' : 'off'}" data-act="approve">Approve and start</button>`;
  const solo = MS.filter(x => x.chains === 1).length;
  const body = tab === 'rules' ? `<section class="panel wholist"><h2 class="h2">After you approve, who decides what</h2>${RULES.map(r => `<div data-key="rule-${r[0]}"><span>${r[1]}</span>${r[2] ? `<span class="locked">${LOCK}${r[2]}</span>` : `<div class="seg sm">${[['lead', 'Lead decides'], ['you', 'Asks you']].map(o => `<button data-act="decide" data-arg="${r[0]}:${o[0]}" aria-pressed="${S.decides[r[0]] === o[0]}">${o[1]}</button>`).join('')}</div>`}</div>`).join('')}</section>`
    : `<div class="grid2 plan"><section class="panel"><div class="tabbar"><div class="row" style="gap:6px 14px">${checks}</div>${fullBtn('ms')}</div>${msGraph(false)}
      <div class="row pad divide"><span class="chip">9 milestones</span><span class="chip">${solo} solo</span><span class="chip">2 at once</span><span class="chip">1,920 / 6,000 turns</span><span class="chip">about 17 h</span></div></section>
    <section class="panel" style="overflow:hidden" data-key="msd-${m.n}">${msDetail(m)}</section></div>`;
  return projBar() + `<main class="page"><div class="stack">
  <div class="dochead"><div class="seg"><button data-act="plan-tab" data-arg="ms" aria-pressed="${tab === 'ms'}">Milestones</button><button data-act="plan-tab" data-arg="rules" aria-pressed="${tab === 'rules'}">Who decides</button></div><span class="chip code line">plan v${S.planVer}</span><span class="grow"></span>${action}</div>
  ${body}</div></main>`;
}
