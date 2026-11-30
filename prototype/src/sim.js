/* ---------- State and the build simulation ---------- */
const pad2 = n => String(n).padStart(2, '0');
const fmt = n => Math.round(n).toLocaleString('en-US');
const ACTIVE = ['planning', 'work', 'merge', 'review', 'pmerge'];

const S = {
  route: 'home', phase: 0, toast: null,
  chat: { i: 0, typing: false, answers: {} }, ver: 0, viewVer: 0, agreed: {}, treeOpen: {}, selFile: 'src/brush/stroke.ts', locking: 0, specTab: 'arch', conFilter: 'if', selEdge: 'tools-doc', selFlow: 'paint', flowStep: 0, flowPlay: true,
  selMs: 4, planChecks: 0, planVer: 1, replan: 0, pauseFirst: false,
  decides: { rewrite: 'lead', fix: 'lead', shape: 'lead', split: 'lead', need: 'lead', turns: 'you', extra: 'you', drop: 'you' },
  triggers: TRIGGERS.map(t => ({ ...t })), lessons: LESSONS.map(l => ({ ...l })), selFormula: 'feature', trustAsk: null,
  selTask: {}, diffOpen: false
};

function freshMs(m) {
  return {
    n: m.n, st: 'blocked', pt: 0, used: 0, budget: m.turns, run: null, planned: false, doneAt: -9, startAt: -1,
    regressed: false, checksOk: false, granted: false, resume: false, waitLogged: false,
    tasks: m.tasks.map((t, i) => ({ k: i + 1, st: 'blocked', left: 0, len: 0, cost: 0, used: 0, total: 0, attempt: 1, gt: 0, gate: [0, 0, 0, 0], worker: null, doneAt: -9, ...t, needs: t.needs.slice() }))
  };
}
function resetSim() {
  Object.assign(S, { tick: 0, minutes: 0, playing: false, speed: S.speed || 2, ms: MS.map(freshMs), feed: [], fid: 0, asks: [], merges: [], runSeq: 431, wseq: 0, hold: false, pausedOnce: false, fr: 0, frTurns: 0, discRaised: false, disc: null, addToM8: false, dropFilters: false });
  S.selTask = {};
}
resetSim();

const clock = () => { const m = 9 * 60 + S.minutes; return ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'][Math.floor(m / 1440) % 7] + ' ' + pad2(Math.floor(m % 1440 / 60)) + ':' + pad2(m % 60); };
const elapsed = () => { const h = Math.floor(S.minutes / 60), m = S.minutes % 60; return h ? h + 'h ' + pad2(m) + 'm' : m + 'm'; };
function log(kind, who, n, text) { S.feed.unshift({ id: ++S.fid, kind, who, n, text, at: clock() }); if (S.feed.length > 140) S.feed.pop(); }
const mst = n => S.ms[n - 1];
const msOver = n => ['done', 'dropped'].includes(mst(n).st);
const liveTasks = m => m.tasks.filter(t => !t.removed);
const tasksDone = m => liveTasks(m).filter(t => t.st === 'done').length;
const activeCount = () => S.ms.filter(m => ACTIVE.includes(m.st)).length;
const runWorkers = m => m.st === 'work' ? m.tasks.filter(t => t.st === 'running').length : 0;
const totalWorkers = () => S.ms.reduce((a, m) => a + runWorkers(m), 0);
const totalTurns = () => S.ms.reduce((a, m) => a + m.used, 0) + S.frTurns;
const doneCount = () => S.ms.filter(m => m.st === 'done').length;
const tid = (m, t) => P.id + '.' + m.n + '.' + t.k;
const checkCount = upTo => S.ms.filter(m => m.st === 'done' || m.n === upTo).reduce((a, m) => a + MS[m.n - 1].checks.length, 0);

function startAttempt(t, len, cost, m, fresh) { t.st = 'running'; t.len = len; t.left = len; t.cost = cost; t.used = 0; t.gate = [0, 0, 0, 0]; m.cw = m.cw || {}; t.cont = !fresh && !!m.cw[t.chain]; if (!t.cont) m.cw[t.chain] = ++S.wseq; t.worker = 'worker-' + m.cw[t.chain]; }

function startMs(m) {
  m.startAt = S.tick;
  if (m.resume) { m.resume = false; m.st = 'work'; log('run', 'code', m.n, m.run + ' continues.'); return; }
  m.st = 'planning'; m.pt = 0; m.run = 'run-0' + (S.runSeq++);
  log('run', 'code', m.n, m.run + ' started.');
}

function advance(m) {
  const M = MS[m.n - 1];
  if (m.st === 'planning') {
    m.pt++;
    if (m.pt === 1) { m.used += 4; log('run', 'lead', m.n, 'The lead is writing the task specs.'); }
    else if (m.pt === 2) {
      if (m.n === 8 && S.dropFilters) m.tasks.forEach(t => { if (t.needsMs === 6) t.removed = true; });
      if (m.n === 8 && S.addToM8) addPressureTask(m);
      m.planned = true; m.used += 6;
      setChains(m.tasks); const nc = new Set(liveTasks(m).map(t => t.chain)).size; log('run', 'lead', m.n, (nc === 1 ? 'Solo: 1 worker, ' : 'Parallel: ' + nc + ' workers, ') + liveTasks(m).length + ' tasks.');
    } else { m.st = 'work'; m.pt = 0; log('ok', 'code', m.n, 'Plan checks passed. ' + liveTasks(m).length + ' beads created.'); }
    return;
  }
  if (m.st === 'work') {
    const ts = liveTasks(m);
    ts.forEach(t => {
      if (t.st === 'running') {
        t.left--; const add = t.left === 0 ? t.cost - t.used : Math.round(t.cost / t.len);
        t.used += add; t.total += add; m.used += add;
        if (t.left === 0) { t.st = 'gate'; t.gt = 0; t.gate = [1, 1, 1, 0]; log('run', 'worker', m.n, tid(m, t) + ' is in the gate.'); }
      } else if (t.st === 'gate') {
        t.gt++;
        if (t.gt === 1) t.gate = [2, 2, 2, 1];
        else if (t.attempt <= (t.fail || 0)) { t.gate = [2, 2, 2, 3]; t.st = 'failed'; log('bad', 'verifier', m.n, tid(m, t) + ' failed the gate.'); }
        else {
          t.gate = [2, 2, 2, 2]; t.st = 'done'; t.doneAt = S.tick;
          log('ok', 'code', m.n, tid(m, t) + ' passed the gate. Bead closed.');
          if (t.discovery && !S.discRaised) raiseDiscovery(m, t);
        }
      } else if (t.st === 'failed') {
        if (t.attempt === 1) { t.attempt = 2; startAttempt(t, Math.max(2, Math.ceil(t.d / 2)), Math.round(t.turns / 2), m); log('run', 'code', m.n, tid(m, t) + ': retry 2 of 2.'); }
        else if (S.decides.rewrite === 'you') { if (!t.asked) { t.asked = true; S.asks.push({ id: 'rw' + m.n + '-' + t.k, kind: 'rewrite', n: m.n, k: t.k, title: tid(m, t) + ' failed twice', text: 'The lead wants to rewrite its spec.', opts: [['Let the lead rewrite it', 'ask-rewrite', 1]] }); log('warn', 'lead', m.n, tid(m, t) + ' failed twice. Waiting for you.'); } }
        else { t.st = 'rewrite'; m.used += 4; log('run', 'lead', m.n, tid(m, t) + ' failed twice. The lead rewrites its spec.'); }
      } else if (t.st === 'rewrite') { t.attempt = 3; startAttempt(t, 3, Math.round(t.turns * .6), m, true); log('run', 'code', m.n, tid(m, t) + ': new worker, rewritten spec.'); }
    });
    ts.forEach(t => { if (t.st === 'blocked' && t.needs.every(k => { const d = m.tasks[k - 1]; return d.removed || d.st === 'done'; })) t.st = 'ready'; });
    for (const t of ts) {
      if (t.st !== 'ready') continue;
      if (m.n === 6 && t.k === 5 && !m.granted && m.used + t.turns + 6 > m.budget) { if (S.decides.turns === 'lead') { m.budget += 80; m.granted = true; log('ok', 'lead', 6, 'Out of turns. The lead gave 80 more.'); } else { askTurns(m, t); return; } }
      if (runWorkers(m) < P.limits.perRun && totalWorkers() < P.limits.workers) { startAttempt(t, t.d, t.turns, m); log('run', 'code', m.n, tid(m, t) + (t.cont ? ' continues on ' : ' starts on ') + t.worker + '.'); }
    }
    if (ts.every(t => t.st === 'done')) { m.st = 'merge'; m.pt = 0; }
    return;
  }
  if (m.st === 'merge') { m.st = 'review'; m.pt = 0; log('run', 'code', m.n, 'All tasks merged into the run branch.'); return; }
  if (m.st === 'review') {
    m.pt++;
    if (m.pt === 1) { m.used += 6; log('run', 'lead', m.n, 'The lead is reviewing the milestone.'); }
    else {
      if (!m.checksOk) { m.checksOk = true; log('ok', 'lead', m.n, 'Review passed.'); }
      if (S.ms.some(x => x.st === 'pmerge')) { if (!m.mergeWait) { m.mergeWait = true; log('idle', 'code', m.n, 'Waiting to merge into the project branch.'); } }
      else { m.st = 'pmerge'; m.pt = 0; }
    }
    return;
  }
  if (m.st === 'pmerge') {
    m.pt++;
    if (m.pt === 1) { log('run', 'code', m.n, 'Merging into ' + P.branch + '.'); return; }
    const c = checkCount(m.n);
    if (m.n === 7 && !m.regressed) {
      m.regressed = true; m.checksOk = false; S.merges.push({ n: 7, bad: true, id: 'x7' });
      log('bad', 'code', 7, 'check:blend failed. Merge undone.');
      if (S.decides.fix === 'you') { m.st = 'needs'; S.asks.push({ id: 'fix', kind: 'fix', n: 7, title: 'check:blend failed at merge', text: 'The lead wants to add a fix task.', opts: [['Add the fix task', 'ask-fix', 1]] }); return; }
      addFixTask(m); log('run', 'lead', 7, 'The lead wrote one fix task.'); return;
    }
    m.st = 'done'; m.doneAt = S.tick; S.merges.push({ n: m.n, checks: c, id: 'm' + m.n });
    log('ok', 'code', m.n, 'Merged. ' + c + ' / ' + c + ' checks green.');
    if (S.pauseFirst && m.n === 1 && !S.pausedOnce) { S.pausedOnce = true; S.hold = true; S.asks.push({ id: 'pause', kind: 'pause', n: 1, title: 'Milestone 1 is merged', text: 'Stopped for your review.', opts: [['Continue the project', 'ask-continue', 1]] }); }
  }
}
function addFixTask(m) {
      const k = m.tasks.length + 1;
      m.tasks.push({ k, st: 'ready', left: 0, len: 0, cost: 0, used: 0, total: 0, attempt: 1, gt: 0, gate: [0, 0, 0, 0], worker: null, doneAt: -9, fix: true, title: 'Fix blend mode names', long: 'Fix blend mode names read from .ora files', needs: [], d: 3, turns: 18, files: ['src/file/ora/read.ts'], done: ['npm run check:blend passes again', 'npm run check:ora still passes'] }); setChains(m.tasks);
      m.st = 'work'; m.used += 3;
}

function raiseDiscovery(m, t) {
  S.discRaised = true; S.disc = { st: 'proposed' };
  S.asks.push({ id: 'disc', kind: 'discovery', n: m.n, title: 'Pen pressure curves', text: 'Found by a worker. Outside the spec.', opts: [['Add to the project', 'ask-add', 1], ['Later', 'ask-later', 0]] });
  if (S.decides.extra === 'lead') { log('run', 'worker', m.n, tid(m, t) + ' found pen pressure curves, outside the spec.'); answer('disc', 'ask-add', 'lead'); return; }
  log('warn', 'worker', m.n, tid(m, t) + ' found pen pressure curves, outside the spec.');
}
function addPressureTask(m) { const k = m.tasks.length + 1; m.tasks.push({ k, st: 'blocked', left: 0, len: 0, cost: 0, used: 0, total: 0, attempt: 1, gt: 0, gate: [0, 0, 0, 0], worker: null, doneAt: -9, added: true, title: 'Pen pressure curves', needs: [3], d: 3, turns: 28, files: ['src/ui/tools/brush.ts', 'src/brush/pressure.ts'], done: ['Pressure changes size and opacity', 'Recorded strokes still replay the same'] }); setChains(m.tasks); }
function askTurns(m, t) {
  m.st = 'needs';
  const left = m.budget - m.used;
  S.asks.push({ id: 'turns', kind: 'turns', n: m.n, title: 'Filters is out of turns', text: left + ' left. It needs about ' + (t.turns + 6) + '.', opts: [['Give 80 more turns', 'ask-grant', 1], ['Drop this milestone', 'ask-drop', 2]] });
  log('warn', 'code', m.n, 'Out of turns. Waiting for you.');
}
function answer(id, how, by) {
  const who = by || 'you', Who = by ? 'The lead' : 'You';
  const a = S.asks.find(x => x.id === id); if (!a) return;
  S.asks = S.asks.filter(x => x.id !== id);
  if (how === 'ask-add') {
    const m8 = mst(8);
    if (!m8.planned) { S.addToM8 = true; S.disc.st = 'added'; }
    else if (m8.st === 'work' || m8.st === 'needs') { addPressureTask(m8); S.disc.st = 'added'; }
    else { S.disc.st = 'later'; }
    log(S.disc.st === 'added' ? 'ok' : 'idle', who, 5, S.disc.st === 'added' ? Who + ' added pen pressure curves. Now a task of milestone 8.' : 'Tools and panels already merged. Pen pressure kept as Later.');
  } else if (how === 'ask-later') { S.disc.st = 'later'; log('idle', 'you', 5, 'Pen pressure curves left for later.'); }
  else if (how === 'ask-grant') { const m = mst(6); m.budget += 80; m.granted = true; m.resume = true; m.st = 'queued'; log('ok', 'you', 6, 'You gave Filters 80 more turns.'); }
  else if (how === 'ask-drop') {
    const m = mst(6); m.st = 'dropped'; S.dropFilters = true;
    const m8 = mst(8); if (m8.planned) m8.tasks.forEach(t => { if (t.needsMs === 6 && t.st !== 'done') t.removed = true; });
    log('idle', 'you', 6, 'You dropped Filters.');
  } else if (how === 'ask-continue') { S.hold = false; log('ok', 'you', 1, 'You continued the project.'); }
  else if (how === 'ask-rewrite') { const m = mst(a.n), t = m.tasks[a.k - 1]; t.st = 'rewrite'; m.used += 4; log('ok', 'you', a.n, 'You let the lead rewrite ' + tid(m, t) + '.'); }
  else if (how === 'ask-fix') { const m = mst(7); addFixTask(m); log('ok', 'you', 7, 'You allowed one fix task.'); }
}

function tickFinal() {
  S.tick++; S.minutes += 5; S.fr++;
  const n = CONTRACTS.length;
  if (S.fr === 1) log('run', 'lead', 0, 'Final review started.');
  else if (S.fr <= n + 1) { S.frTurns += 3; const c = CONTRACTS[S.fr - 2]; const dropped = c.by === 6 && S.dropFilters; log(dropped ? 'idle' : 'ok', 'lead', 0, dropped ? 'Contract ' + c.name + ': not built. You dropped its milestone.' : 'Contract ' + c.name + ': met. ' + c.check + ' is green.'); }
  else if (S.fr === n + 2) { const c = checkCount(0); log('ok', 'code', 0, 'All ' + c + ' checks green on ' + P.branch + '.'); }
  else { S.phase = 4; S.playing = false; log('ok', 'code', 0, 'Report written. Merge request opened, not merged.'); }
}

function tickSim() {
  if (S.phase === 3) return tickFinal();
  if (S.phase !== 2) return;
  S.tick++;
  S.ms.forEach(m => { if (m.st === 'blocked' && MS[m.n - 1].needs.every(msOver)) m.st = 'queued'; });
  if (!S.hold) S.ms.forEach(m => { if (m.st === 'queued' && activeCount() < P.limits.runsAtOnce) startMs(m); });
  S.ms.forEach(m => { if (m.st === 'queued' && !m.waitLogged && !S.hold) { m.waitLogged = true; log('idle', 'code', m.n, 'Ready. Waiting for a free run.'); } });
  const busy = activeCount() > 0;
  if (busy) S.minutes += 5;
  S.ms.forEach(m => { if (ACTIVE.includes(m.st) && m.startAt !== S.tick) advance(m); });
  if (S.ms.every(m => msOver(m.n))) { S.phase = 3; S.fr = 0; if (S.asks.some(a => a.id === 'disc')) answer('disc', 'ask-later'); }
}

function autoAnswer() { S.asks.slice().forEach(a => answer(a.id, a.kind === 'discovery' ? 'ask-later' : a.opts[0][1])); }
function runTo(phase) { let g = 0; while (S.phase < phase && g++ < 4000) { autoAnswer(); tickSim(); } }
function startBuild() { resetSim(); S.phase = 2; S.playing = true; log('ok', 'you', 0, 'You approved the project plan.'); log('ok', 'code', 0, 'Project and 9 milestone epics created in Beads.'); }
