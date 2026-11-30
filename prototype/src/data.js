/* ---------- Example project: every screen reads from here ---------- */
const P = {
  id: 'bd-7c2e', title: 'Layered image editor', repo: 'image-editor', branch: 'project/bd-7c2e',
  ask: 'A layered image editor in the browser. Layers, blend modes, brushes, filters, real files.',
  limits: { turns: 6000, days: 7, runsAtOnce: 2, perRun: 4, workers: 8, maxMilestones: 40 }
};

/* Architecture. v = spec version the node first appears in. */
const A_COL = [304, 604, 904], A_ROW = [64, 240, 416];
const ARCH = [
  { id: 'you', kind: 'Person', name: 'Artist', tech: 'a browser', role: 'Paints and edits', x: 24, y: A_ROW[0], v: 1 },
  { id: 'shell', kind: 'Component', name: 'App shell', tech: 'React, Vite', role: 'Window, menus, layout', x: A_COL[0], y: A_ROW[0], v: 1 },
  { id: 'brush', kind: 'Component', name: 'Brush engine', tech: 'TypeScript', role: 'Strokes into pixels', x: A_COL[1], y: A_ROW[0], v: 1 },
  { id: 'canvas', kind: 'Component', name: 'Canvas renderer', tech: 'WebGL2', role: 'Composites the layers', x: A_COL[2], y: A_ROW[0], v: 1 },
  { id: 'tools', kind: 'Component', name: 'Tools and panels', tech: 'React', role: 'Brush, select, layers', x: A_COL[0], y: A_ROW[1], v: 1 },
  { id: 'doc', kind: 'Component', name: 'Document model', tech: 'TypeScript', role: 'Layers, edits, undo', x: A_COL[1], y: A_ROW[1], v: 1 },
  { id: 'filters', kind: 'Component', name: 'Filters', tech: 'Web Worker', role: 'Blur, levels, sharpen', x: A_COL[0], y: A_ROW[2], v: 4 },
  { id: 'store', kind: 'Store', name: 'Browser storage', tech: 'IndexedDB', role: 'Autosave, recent files', x: A_COL[1], y: A_ROW[2], v: 2 },
  { id: 'file', kind: 'Component', name: 'File format', tech: 'OpenRaster .ora', role: 'Opens and saves files', x: A_COL[2], y: A_ROW[2], v: 2 },
  { id: 'harness', kind: 'Component', name: 'Check harness', tech: 'Vitest, Playwright, reference images', role: 'Runs every contract check. Built first.', x: A_COL[0], y: 548, w: 790, h: 80, v: 3 }
];
const A_EDGES = [
  ['you', 'shell', 'uses'], ['shell', 'tools', 'hosts'], ['tools', 'brush', 'strokes'],
  ['brush', 'doc', 'paints a layer'], ['tools', 'doc', 'edits'], ['doc', 'canvas', 'changed tiles'],
  ['tools', 'filters', 'runs a filter'], ['filters', 'doc', 'new pixels'], ['doc', 'store', 'autosave'],
  ['doc', 'file', 'open, save']
];

/* Contracts. cv = version in which the check was written. */
const CONTRACTS = [
  { id: 'c1', kind: 'Interface', name: 'Document', body: 'layers: Layer[]\napply(op: Operation): Document\nundo(): Document   redo(): Document', check: 'npm run check:document', what: '312 cases', v: 1, by: 2 },
  { id: 'c2', kind: 'Behaviour', name: 'Blend modes', rows: [['modes', '16'], ['equals', 'W3C compositing formulas'], ['tolerance', '1/255']], check: 'npm run check:blend', what: '96 reference images', v: 1, by: 4 },
  { id: 'c3', kind: 'Behaviour', name: 'Brush strokes', rows: [['given', 'a recorded stroke'], ['always', 'the same pixels']], check: 'npm run check:strokes', what: '40 strokes', v: 1, by: 5 },
  { id: 'c4', kind: 'Performance', name: 'Canvas', rows: [['canvas', '4096 x 4096'], ['layers', '20'], ['pan, zoom', '60 fps']], check: 'npm run check:perf', what: 'p95 under 16.7 ms', v: 1, by: 3 },
  { id: 'c5', kind: 'File format', name: 'OpenRaster', rows: [['open, save', '.ora'], ['keeps', 'layers, opacity, blend mode']], check: 'npm run check:ora', what: '28 files round trip', v: 2, by: 7 },
  { id: 'c6', kind: 'Behaviour', name: 'The whole editor', rows: [['walk', 'open, paint, add layer'], ['then', 'filter, save, reopen']], check: 'npm run check:e2e', what: 'real browser', v: 3, by: 9 },
  { id: 'c7', kind: 'Behaviour', name: 'Filters', rows: [['filters', 'blur, levels, sharpen'], ['runs in', 'a worker'], ['main thread', 'blocked under 50 ms']], check: 'npm run check:filters', what: 'images match', v: 4, by: 6 }
];
const JUDGE = ['How a brush feels', 'Panel layout comfort', 'Icons and polish'];

/* Chat with the lead. wait = a question the person answers by clicking. */
const CHAT = [
  { who: 'you', text: P.ask },
  { who: 'lead', text: 'Too big for one run. I will plan it as a project.', ver: 1 },
  { who: 'lead', text: 'Which file format?', wait: ['OpenRaster (.ora)', 'PSD', 'Both'], pick: 0, alt: 'PSD has no public test files, so no machine can check it. OpenRaster now, PSD later.', cont: 'OpenRaster' },
  { who: 'lead', text: 'OpenRaster. Open format, public samples, so it can be checked.', ver: 2 },
  { who: 'lead', text: 'Every contract now has a machine check. Brush feel cannot be checked. That one is yours.', ver: 3 },
  { who: 'lead', text: 'Run filters in a worker thread?', wait: ['Yes', 'No'], pick: 0, alt: 'Then a big blur freezes the canvas. I kept the worker.', cont: 'a worker' },
  { who: 'lead', text: 'Filters is its own part. Main thread blocked under 50 ms.', ver: 4 },
  { who: 'lead', text: 'Arrows have exact calls. Flows have a call order. Code tree shows files and calls. No more questions.', ver: 5 }
];
const VER_NOTE = { 1: 'First architecture', 2: 'File format, storage', 3: 'Checks, harness', 4: 'Filters', 5: 'Interfaces, flows, code tree' };
const VER_TAB = { 1: 'arch', 2: 'arch', 3: 'con', 4: 'arch', 5: 'flows' };
const LAST_VER = 5;

/* One interface per arrow between two parts: the exact calls. */
const EDGE_IF = {
  'shell-tools': { sig: 'mount(panel: Panel, slot: Slot): void\nunmount(panel: Panel): void' },
  'tools-brush': { sig: 'stroke(points: Point[], brush: Brush, layerId: LayerId): void' },
  'brush-doc': { sig: "apply({ kind: 'paint', layerId, tiles: Tile[] }): Document" },
  'tools-doc': { sig: 'apply(op: Operation): Document\nundo(): Document   redo(): Document', check: 'npm run check:document' },
  'doc-canvas': { sig: 'invalidate(tiles: TileRef[]): void' },
  'tools-filters': { sig: 'run(filter: FilterSpec, layerId: LayerId): Promise<void>' },
  'filters-doc': { sig: "apply({ kind: 'replace', layerId, tiles: Tile[] }): Document" },
  'doc-store': { sig: 'save(doc: Document): Promise<void>\nload(): Promise<Document | null>' },
  'doc-file': { sig: 'read(file: Blob): Document\nwrite(doc: Document): Blob' }
};
/* Main flows: [from, to, call, note, isReturn]. */
const FLOWS = [
  { id: 'paint', name: 'Paint a stroke', when: 'the artist lifts the pen', steps: [['tools', 'brush', 'stroke(points, brush, layerId)'], ['brush', 'doc', "apply({ kind: 'paint', layerId, tiles })"], ['doc', 'canvas', 'invalidate(tiles)'], ['doc', 'store', 'save(doc)', 'after 2 s without a change']] },
  { id: 'filter', name: 'Run a filter', when: 'the artist presses Apply in a filter dialog', steps: [['tools', 'filters', 'run(filter, layerId)'], ['filters', 'doc', "apply({ kind: 'replace', layerId, tiles })", 'sent from the worker, the main thread stays free'], ['doc', 'canvas', 'invalidate(tiles)'], ['doc', 'store', 'save(doc)']] },
  { id: 'open', name: 'Open a file', when: 'the artist picks an .ora file', steps: [['tools', 'doc', "apply({ kind: 'open', file })"], ['doc', 'file', 'read(file)'], ['file', 'doc', 'Document', 'the return value', true], ['doc', 'canvas', 'invalidate(all tiles)'], ['doc', 'store', 'save(doc)']] },
  { id: 'undo', name: 'Undo', when: 'the artist presses Ctrl+Z', steps: [['tools', 'doc', 'undo()'], ['doc', 'canvas', 'invalidate(tiles)']] }
];
/* Program design. TREE: where the code lives, one folder per part. CALLS: who calls whom, [depth, call, file, note]. */
const TREE = [
  { dir: 'src/shell', part: 'shell', files: [['App.tsx', ['App()']], ['slots.ts', ['mount(panel: Panel, slot: Slot): void', 'unmount(panel: Panel): void']]] },
  { dir: 'src/tools', part: 'tools', files: [['BrushTool.ts', ['onPointerUp(e: PointerEvent): void']], ['FilterDialog.tsx', ['onApply(filter: FilterSpec): void']], ['OpenDialog.tsx', ['onPick(file: Blob): void']], ['History.tsx', ['onUndo(): void', 'onRedo(): void']], ['LayerList.tsx', ['LayerList()']]] },
  { dir: 'src/brush', part: 'brush', files: [['stroke.ts', ['stroke(points: Point[], brush: Brush, layerId: LayerId): void']], ['rasterise.ts', ['rasterise(points: Point[], brush: Brush): Tile[]']]] },
  { dir: 'src/document', part: 'doc', files: [['types.ts', ['Layer', 'Document', 'Operation', 'Tile']], ['ops.ts', ['apply(op: Operation): Document']], ['history.ts', ['push(doc: Document): void', 'undo(): Document', 'redo(): Document']]] },
  { dir: 'src/canvas', part: 'canvas', files: [['renderer.ts', ['invalidate(tiles: TileRef[]): void', 'draw(): void']], ['blend.glsl', ['blend(mode, src, dst)']]] },
  { dir: 'src/filters', part: 'filters', files: [['run.ts', ['run(filter: FilterSpec, layerId: LayerId): Promise<void>']], ['worker.ts', ['blur(tiles, radius)', 'levels(tiles, curve)', 'sharpen(tiles, amount)']]] },
  { dir: 'src/storage', part: 'store', files: [['autosave.ts', ['save(doc: Document): Promise<void>', 'load(): Promise<Document | null>']]] },
  { dir: 'src/file', part: 'file', files: [['ora.ts', ['read(file: Blob): Document', 'write(doc: Document): Blob']]] },
  { dir: 'checks', part: 'harness', files: [['document.test.ts', ['312 cases']], ['blend.test.ts', ['96 reference images']], ['e2e.spec.ts', ['open, paint, filter, save, reopen']]] }
];
const CALLS = {
  paint: [[0, 'onPointerUp(e)', 'src/tools/BrushTool.ts'], [1, 'stroke(points, brush, layerId)', 'src/brush/stroke.ts'], [2, 'rasterise(points, brush)', 'src/brush/rasterise.ts', 'returns Tile[]'], [2, "apply({ kind: 'paint', layerId, tiles })", 'src/document/ops.ts'], [3, 'push(doc)', 'src/document/history.ts'], [3, 'invalidate(tiles)', 'src/canvas/renderer.ts'], [3, 'save(doc)', 'src/storage/autosave.ts', 'after 2 s']],
  filter: [[0, 'onApply(filter)', 'src/tools/FilterDialog.tsx'], [1, 'run(filter, layerId)', 'src/filters/run.ts'], [2, 'blur(tiles, radius)', 'src/filters/worker.ts', 'in the worker'], [2, "apply({ kind: 'replace', layerId, tiles })", 'src/document/ops.ts'], [3, 'push(doc)', 'src/document/history.ts'], [3, 'invalidate(tiles)', 'src/canvas/renderer.ts'], [3, 'save(doc)', 'src/storage/autosave.ts']],
  open: [[0, 'onPick(file)', 'src/tools/OpenDialog.tsx'], [1, "apply({ kind: 'open', file })", 'src/document/ops.ts'], [2, 'read(file)', 'src/file/ora.ts', 'returns Document'], [2, 'invalidate(tiles)', 'src/canvas/renderer.ts'], [2, 'save(doc)', 'src/storage/autosave.ts']],
  undo: [[0, 'onUndo()', 'src/tools/History.tsx'], [1, 'undo()', 'src/document/history.ts'], [2, 'invalidate(tiles)', 'src/canvas/renderer.ts']]
};

/* Milestones. Tasks are what the lead writes when the milestone starts. */
const GX = c => 24 + c * 216, GY = r => 24 + r * 60;
const MS = [
  { n: 1, title: 'Skeleton and checks', long: 'Skeleton and check harness', goal: 'An app that opens, with every check wired in.', delivers: ['App shell', 'Check harness'], needs: [], area: ['package.json', 'src/app/', 'checks/'], checks: [['npm run build', 'the app builds'], ['npm run check -- --list', 'all 7 contract checks are wired']], turns: 160, c: 0, r: 2,
    tasks: [
      { title: 'App shell and build', needs: [], d: 4, turns: 30, files: ['package.json', 'vite.config.ts', 'src/app/Shell.tsx'], done: ['npm run build exits 0', 'An empty window opens in a browser'] },
      { title: 'Part interfaces', long: 'Empty interfaces for every part', needs: [1], d: 3, turns: 24, files: ['src/document/index.ts', 'src/render/index.ts', 'src/brush/index.ts'], done: ['The 9 arrow interfaces from the spec exist as typed, empty modules', 'Types pass'] },
      { title: 'Image compare', long: 'Reference-image compare', needs: [2], d: 5, turns: 36, files: ['checks/lib/compare.ts'], done: ['Two images compared within a tolerance', 'A wrong image fails with a diff picture'] },
      { title: 'Seven check commands', long: 'Wire the seven check commands', needs: [3], d: 3, turns: 22, files: ['checks/index.ts', 'package.json'], done: ['npm run check -- --list shows 7 checks', 'Each one runs and reports red or green'] }
    ] },
  { n: 2, title: 'Document model', goal: 'Layers, operations and history that every other part builds on.', delivers: ['Document model', 'Browser storage', 'Document'], needs: [1], area: ['src/document/', 'src/storage/'], checks: [['npm run check:document', '312 cases pass']], turns: 200, c: 1, r: 1,
    tasks: [
      { title: 'Document types', long: 'Layer and Document types', needs: [], d: 3, turns: 24, files: ['src/document/types.ts'], done: ['Types match the Document contract'] },
      { title: 'Operations and apply', needs: [1], d: 5, turns: 38, files: ['src/document/ops.ts'], done: ['Every operation returns a new Document', 'No operation changes its input'] },
      { title: 'Undo and redo', long: 'Undo and redo history', needs: [2], d: 4, turns: 32, files: ['src/document/history.ts'], done: ['Undo after any operation returns the same document'] },
      { title: 'Property tests', long: 'Property tests for every operation', needs: [3], d: 4, turns: 30, files: ['checks/document.check.ts'], done: ['npm run check:document passes 312 cases'] },
      { title: 'Autosave', long: 'Autosave to browser storage', needs: [4], d: 4, turns: 28, files: ['src/storage/autosave.ts'], done: ['A reload restores the last document'] }
    ] },
  { n: 3, title: 'Canvas renderer', goal: 'Layers drawn on screen fast enough to pan and zoom a large canvas.', delivers: ['Canvas renderer', 'Canvas'], needs: [1], area: ['src/render/'], checks: [['npm run check:perf', '95th percentile frame under 16.7 ms'], ['npm run check:blend -- normal', 'normal mode matches 6 reference images']], turns: 240, c: 1, r: 3,
    tasks: [
      { title: 'Tile cache on WebGL2', long: 'WebGL2 context and tile cache', needs: [], d: 5, turns: 38, files: ['src/render/gl.ts', 'src/render/tiles.ts'], done: ['A 4096 x 4096 layer is split into tiles', 'Only changed tiles are uploaded'] },
      { title: 'Compositing pass', long: 'Layer compositing pass', needs: [1], d: 5, turns: 36, files: ['src/render/composite.ts'], done: ['20 layers composite in one frame'] },
      { title: 'Pan and zoom', needs: [1], d: 4, turns: 30, files: ['src/render/view.ts'], done: ['Zoom keeps the point under the cursor fixed'] },
      { title: 'Normal mode check', long: 'Normal mode and opacity check', needs: [2], d: 3, turns: 24, files: ['checks/blend.check.ts'], done: ['6 reference images match within 1/255'] },
      { title: 'Frame-time probe', needs: [3], d: 4, turns: 28, files: ['checks/perf.check.ts'], done: ['npm run check:perf reports the 95th percentile'] }
    ] },
  { n: 4, title: 'Layers and blending', long: 'Layers and blend modes', goal: 'All 16 blend modes, groups and masks, matching the reference images.', delivers: ['Canvas renderer', 'Document model', 'Blend modes'], needs: [2, 3], area: ['src/render/blend/', 'src/document/layers/'], checks: [['npm run check:blend', '96 reference images match']], turns: 240, c: 2, r: 0,
    tasks: [
      { title: 'Separable modes', long: 'Blend shaders: separable modes', needs: [], d: 5, turns: 36, files: ['src/render/blend/separable.glsl'], done: ['11 modes match their reference images'] },
      { title: 'Hue and colour modes', long: 'Blend shaders: hue, saturation, colour, luminosity', needs: [], d: 4, turns: 34, files: ['src/render/blend/nonseparable.glsl'], done: ['4 modes match their reference images within 1/255'], fail: 2, why: 'Hue differs from the reference by 3/255 on 4 images.' },
      { title: 'Groups and masks', long: 'Layer groups and masks', needs: [1], d: 5, turns: 38, files: ['src/document/layers/group.ts', 'src/render/blend/mask.ts'], done: ['A group composites as one layer', 'A mask hides what it should'] },
      { title: '96 reference images', long: 'Reference images for all 16 modes', needs: [1, 2], d: 3, turns: 26, files: ['checks/blend.check.ts', 'checks/ref/blend/'], done: ['npm run check:blend passes 96 images'] },
      { title: 'Layer operations', long: 'Layer operations in the document', needs: [3], d: 4, turns: 30, files: ['src/document/layers/ops.ts'], done: ['Reorder, group, mask are operations with undo'] }
    ] },
  { n: 5, title: 'Brush engine', goal: 'Strokes that paint the same pixels every time they are replayed.', delivers: ['Brush engine', 'Brush strokes'], needs: [3], area: ['src/brush/'], checks: [['npm run check:strokes', '40 recorded strokes replay the same']], turns: 240, c: 2, r: 2,
    tasks: [
      { title: 'Stroke smoothing', long: 'Stroke input and smoothing', needs: [], d: 4, turns: 32, files: ['src/brush/input.ts'], done: ['Pointer events become evenly spaced points'], discovery: true },
      { title: 'Dab rasteriser', needs: [], d: 5, turns: 38, files: ['src/brush/dab.ts'], done: ['A dab paints into a layer tile', 'Same input, same pixels'] },
      { title: 'Brush presets', needs: [2], d: 3, turns: 24, files: ['src/brush/presets.ts'], done: ['Round, soft and pencil presets'] },
      { title: 'Record and replay', long: 'Stroke recorder and replay', needs: [1, 2], d: 4, turns: 32, files: ['src/brush/record.ts', 'checks/strokes.check.ts'], done: ['npm run check:strokes passes 40 strokes'] },
      { title: 'Eraser and opacity', needs: [2], d: 3, turns: 26, files: ['src/brush/eraser.ts'], done: ['Eraser removes alpha, not colour'] }
    ] },
  { n: 6, title: 'Filters', goal: 'Blur, levels and sharpen that never freeze the canvas.', delivers: ['Filters', 'Filters'], needs: [3], area: ['src/filters/'], checks: [['npm run check:filters', 'reference images match, main thread under 50 ms']], turns: 200, c: 2, r: 4,
    tasks: [
      { title: 'Worker pool', long: 'Worker pool and pixel transfer', needs: [], d: 4, turns: 36, files: ['src/filters/pool.ts'], done: ['Tiles go to a worker and back without a copy'] },
      { title: 'Gaussian blur', needs: [1], d: 5, turns: 40, files: ['src/filters/blur.ts'], done: ['Matches 8 reference images'], fail: 1, why: 'Edge tiles are darker than the reference at a radius over 64.' },
      { title: 'Levels', needs: [1], d: 3, turns: 30, files: ['src/filters/levels.ts'], done: ['Matches 6 reference images'] },
      { title: 'Sharpen', needs: [1], d: 3, turns: 30, files: ['src/filters/sharpen.ts'], done: ['Matches 6 reference images'] },
      { title: 'Main-thread check', long: 'Main-thread budget check', needs: [2, 3, 4], d: 3, turns: 30, files: ['checks/filters.check.ts'], done: ['npm run check:filters passes', 'No task on the main thread over 50 ms'] }
    ] },
  { n: 7, title: 'File format', goal: 'Open and save OpenRaster files without losing anything.', delivers: ['File format', 'OpenRaster .ora'], needs: [4], area: ['src/file/'], checks: [['npm run check:ora', '28 sample files round trip']], turns: 200, c: 3, r: 1,
    tasks: [
      { title: 'OpenRaster reader', needs: [], d: 5, turns: 38, files: ['src/file/ora/read.ts'], done: ['28 sample files open with the right layers'] },
      { title: 'OpenRaster writer', needs: [1], d: 5, turns: 36, files: ['src/file/ora/write.ts'], done: ['A saved file opens in another editor'] },
      { title: 'Round-trip check', long: 'Round-trip check on 28 samples', needs: [2], d: 3, turns: 26, files: ['checks/ora.check.ts'], done: ['npm run check:ora passes 28 files'] },
      { title: 'PNG export', needs: [3], d: 3, turns: 22, files: ['src/file/png.ts'], done: ['The flattened image matches the canvas'] }
    ] },
  { n: 8, title: 'Tools and panels', goal: 'Tools, layer list, history, filter dialogs.', delivers: ['Tools and panels'], needs: [4, 5, 6], area: ['src/ui/'], checks: [['npm run check:ui', 'every tool and panel passes its interaction tests']], turns: 320, c: 3, r: 3,
    tasks: [
      { title: 'Tool bar and keys', long: 'Tool bar and shortcuts', needs: [], d: 4, turns: 30, files: ['src/ui/Toolbar.tsx'], done: ['Every tool has a button and a key'] },
      { title: 'Layer panel', needs: [], d: 5, turns: 38, files: ['src/ui/LayerPanel.tsx'], done: ['Drag to reorder, click to hide, pick a blend mode'] },
      { title: 'Brush tool', long: 'Brush tool wiring', needs: [1], d: 4, turns: 32, files: ['src/ui/tools/brush.ts'], done: ['Painting on the canvas changes the active layer'] },
      { title: 'Filter dialogs', long: 'Filter dialogs with preview', needs: [1], d: 4, turns: 34, files: ['src/ui/FilterDialog.tsx'], done: ['Preview updates while a slider moves'], needsMs: 6 },
      { title: 'Move and select', long: 'Move and select tools', needs: [1], d: 5, turns: 36, files: ['src/ui/tools/move.ts', 'src/ui/tools/select.ts'], done: ['Selection limits where a brush paints'] },
      { title: 'History panel', needs: [2], d: 3, turns: 24, files: ['src/ui/HistoryPanel.tsx'], done: ['Click a step to go back to it'] }
    ] },
  { n: 9, title: 'End-to-end checks', goal: 'A script walks the whole editor like a person would.', delivers: ['The whole editor'], needs: [7, 8], area: ['checks/e2e/'], checks: [['npm run check:e2e', 'scripted walk through the UI passes'], ['npm run check', 'all 7 contract checks green']], turns: 120, c: 4, r: 2,
    tasks: [
      { title: 'Scripted walk', long: 'Scripted walk through the editor', needs: [], d: 5, turns: 36, files: ['checks/e2e/walk.spec.ts'], done: ['Open, paint, add a layer, filter, save, reopen'] },
      { title: 'Walk on 20 layers', long: 'Run on 20 layers at full size', needs: [1], d: 3, turns: 24, files: ['checks/e2e/large.spec.ts'], done: ['The walk also passes on a 4096 x 4096, 20 layer file'] },
      { title: 'Fix what it found', long: 'Fix what the walk found', needs: [2], d: 3, turns: 28, files: ['src/ui/', 'src/file/'], done: ['npm run check is green'] }
    ] }
];
MS.forEach(m => { m.x = GX(m.c); m.y = GY(m.r); m.id = P.id + '.' + m.n; });

/* Chains. A task continues the chain of the first task it needs that has no continuation yet; otherwise it
   starts a chain. One worker per chain. A milestone with one chain is solo. */
function setChains(tasks) { const cont = new Set(); let n = 0; tasks.forEach((t, i) => { const p = t.needs.find(k => k <= i && !cont.has(k)); if (p) { cont.add(p); t.chain = tasks[p - 1].chain; } else t.chain = n++; }); return n; }
MS.forEach(m => { m.chains = setChains(m.tasks); m.shape = m.chains === 1 ? 'Solo' : 'Fan out'; });
const FORMULAS = [
  { name: 'feature', desc: 'New behaviour behind a clear interface', steps: [['interface', 'Define {{feature}} interface', []], ['build', 'Build the components', ['interface']], ['integrate', 'Integration tests', ['build']], ['docs', 'Write the docs', ['build']]] },
  { name: 'bugfix', desc: 'One failing behaviour in one place', steps: [['reproduce', 'Reproduce', []], ['fix', 'Fix it and add a test', ['reproduce']], ['approve', 'Approve the fix', ['fix']]] },
  { name: 'dependency-audit', desc: 'Many small lookups, one summary', steps: [['list', 'List outdated packages', []], ['lookup', 'Look up each package', ['list']], ['summary', 'Write the summary', ['lookup']]] },
  { name: 'migration', desc: 'The same change repeated across folders', steps: [['first', 'Change one directory first', []], ['repeat', 'Repeat the change elsewhere', ['first']], ['tests', 'Run the full tests', ['repeat']], ['approve', 'Approve the merge', ['tests']]] }
];

const OTHER_RUNS = [
  { title: 'Nightly dependency audit', kind: 'Run', id: 'run-0428', st: ['ok', 'Done'], prog: '3 / 3 tasks', by: 'nightly-audit', trusted: true, mr: 'Merge request open. Not merged.' },
  { title: 'Fix crash when a layer has no pixels', kind: 'Solo', id: 'run-0426', st: ['ok', 'Done'], prog: '1 / 1 task', by: 'You', mr: 'Merged by you' },
  { title: 'Import PSD files', kind: 'Run', id: 'run-0425', st: ['warn', 'Needs you'], prog: 'Spec: 1 question', by: 'You', mr: '' }
];
const TRIGGERS = [
  { name: 'nightly-audit', when: 'Every night at 02:00', formula: 'dependency-audit', on: true, trusted: true, spec: true },
  { name: 'ci-red-on-main', when: 'A pipeline fails on main', formula: 'bugfix', on: true, trusted: false, spec: true },
  { name: 'label-swarm', when: 'An issue gets the label swarm', formula: 'The lead picks', on: false, trusted: false, spec: false }
];
const LESSONS = [
  { id: 'l1', text: 'Blend shaders must work in linear colour. sRGB failed the reference images.', from: 'bd-7c2e.4', st: 'proposed' },
  { id: 'l2', text: 'A shared enum change needs the checks of every reader.', from: 'bd-7c2e.7', st: 'proposed' },
  { id: 'l3', text: 'Compare reference images within 1/255. Exact equality fails across drivers.', from: 'bd-7c2e.1', st: 'proposed' },
  { id: 'l4', text: 'Use npm ci in the sandbox, never npm install.', from: 'run-0426', st: 'kept' }
];

const MODELS = { lead: 'Fable 5.2, high thinking', worker: 'Sonnet 5.5, medium thinking', verifier: 'Sonnet 5.5, high thinking' };
