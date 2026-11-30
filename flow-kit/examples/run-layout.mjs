// Runs the layout plan check (FND-21, UX-17) on one or more screens at the reference screen, and prints the
// report, the share of each first screen in use and a conformance evidence line.
//
//   node examples/run-layout.mjs [options] <URL or file.html> [more]
//
//   --root=<selector>     the working area, without the navigation (default: main)
//   --screen=<selector>   the frame of the screen, when the page holds more than the screen
//   --ignore=<selector>   something on the page that is not part of the screen; may be repeated
//   --main=<selector>     the screen's main action, for a screen that does not mark it: the plan marks the main action
//                         (data-lp-main) on each place it is drawn in, and the one shown at a size is checked wholly inside
//                         the first viewport (UX-6) there. A selector given here is tried after the mark; may be repeated.
//                         A file where no main action is found is not checked, or fails with --require-plan
//   --zone=<selector>     the main zone of the screen (default: data-lp-zone="main", or the work screen pattern's class)
// At every width of the browser check (phone, tablet, desktop) and at the sizes between them (BETWEEN_SIZES: FND-21 holds
// for every page area from 320 by 568) it also checks that every element with a safety rule is on the first screen when
// the screen opens, or that a notice of it is (UX-17); that a notice in view, when used, brings its element onto the
// screen and moves the focus to it; and that no control that takes the keyboard focus is wholly hidden behind a part held
// over the page (ACC-11, WCAG 2.4.11).
//   --size=<w>x<h>        the product's own reference screen (default 1366x625, FND-21): the page's own width and height
//   --require-plan        every screen named must have a layout plan (UX-17 is Must for a screen that carries a safety
//                         rule or belongs to a key task): a screen with no marks then fails instead of being skipped
//
// Speed (the report is the same whatever is chosen; serial and parallel runs are compared in CI):
//   --workers=<N|auto>    check N screens at the same time (default 1; auto is one per processor the job may use, at most 4)
//   --sizes=<N>           open N sizes of one screen at the same time (default 2)
//   --shard=<I>/<N>       check only screens I, I+N, I+2N ... of the list, for N CI jobs given the same list;
//   --json=<file>         with --json each shard writes its results, and
//   --merge <file> ...    joins the shard files into the report of the whole list (a missing or repeated shard fails)
//   --timings             print each screen's time to stderr
//
// What the user can do to a screen (a filter, a search, a sort, a part that collapses) is the product's own, so it is
// not an option here: a product calls keptInView with its own steps, and withheld with its own withheld figures.
//
// A product copies this file and passes its own screens. The marks it reads are in ../kit/layout.mjs.
import { chromium } from 'playwright';
import { resolve } from 'node:path';
import { pathToFileURL } from 'node:url';
import { readFileSync, writeFileSync } from 'node:fs';
import { availableParallelism, loadavg } from 'node:os';
import { report, layoutPlan, safetyOnFirstScreen, noticeLeads, shortScreen, mainActionOf, focusNotHidden, neutralPointer, screenUse, inFirstViewport, contextFor, LAUNCH_OPTIONS, REFERENCE_SCREEN, WIDTHS, BETWEEN_SIZES, SHORT_SIZES, MAIN_ZONE } from '../kit/index.mjs';

const args = process.argv.slice(2);
const opt = (name) => args.filter((a) => a.startsWith(`--${name}=`)).map((a) => a.slice(name.length + 3));
const targets = args.filter((a) => !a.startsWith('--'));
if (!targets.length) {
  console.error('usage: node examples/run-layout.mjs [--root=] [--screen=] [--ignore=]... [--main=]... [--zone=] [--size=WxH] [--require-plan] [--workers=N|auto] [--shard=I/N --json=FILE] [--timings] <URL or file.html> ...\n       node examples/run-layout.mjs --merge <shard.json> ...');
  process.exit(2);
}

/** Print the report and the evidence line of a whole run, and set the exit code. One place, so a merged run prints what a serial run prints. */
function finish(items, reference) {
  for (const it of items) for (const line of it.lines) console.log(line);
  const results = items.flatMap((it) => it.results);
  const failed = report(results, { title: `flow-kit: layout plan at ${reference.width}×${reference.height}` });
  const flat = results.flat();
  const clauses = [...new Set(flat.map((r) => r.clause))].sort().join(', ');
  const skipped = flat.filter((r) => r.pass === null).length;
  console.log(`\nEvidence for ui-conformance.md: flow-kit layout plan ${new Date().toISOString().slice(0, 10)}: ${clauses} at ${reference.width}×${reference.height}; ${failed ? `${failed} FAILED` : 'all passed'}${skipped ? `; ${skipped} skipped (no marks, no safety element, or no notice in view)` : ''}`);
  process.exitCode = failed ? 1 : 0;
}

// --merge: join the shard files of one run into the report a serial run prints. A missing, repeated or foreign shard
// fails the merge, so a shard that never ran can never read as a pass.
if (args.includes('--merge')) {
  const shards = targets.map((f) => JSON.parse(readFileSync(f, 'utf8')));
  const [first] = shards;
  const why = [];
  if (shards.some((s) => s.format !== 1)) why.push('a file is not a flow-kit layout shard (format 1)');
  else {
    const list = JSON.stringify(first.targets);
    if (shards.some((s) => JSON.stringify(s.targets) !== list)) why.push('the shards were run on different lists of screens');
    if (shards.some((s) => JSON.stringify(s.reference) !== JSON.stringify(first.reference))) why.push('the shards were run at different reference screens');
    const n = first.shard[1];
    const seen = shards.map((s) => s.shard[0]).sort((a, b) => a - b);
    if (shards.some((s) => s.shard[1] !== n) || seen.join() !== Array.from({ length: n }, (_, i) => i + 1).join()) why.push(`expected shards 1 to ${n} once each, got ${seen.join(', ')} of ${[...new Set(shards.map((s) => s.shard[1]))].join(', ')}`);
    const idx = shards.flatMap((s) => s.items.map((it) => it.index)).sort((a, b) => a - b);
    if (idx.join() !== first.targets.map((_, i) => i).join()) why.push(`the shards hold ${idx.length} screens, not each of the ${first.targets.length} screens once`);
  }
  if (why.length) {
    console.error(`flow-kit merge refused: ${why.join('; ')}`);
    process.exit(2);
  }
  finish(shards.flatMap((s) => s.items).sort((a, b) => a.index - b.index), first.reference);
  process.exit();
}

const root = opt('root')[0] || 'main';
const screen = opt('screen')[0] || '';
const ignore = opt('ignore');
const mains = opt('main');
const zone = opt('zone')[0] || MAIN_ZONE;
const required = args.includes('--require-plan');
const [w, h] = (opt('size')[0] || '').split('x').map(Number);
const reference = w && h ? { label: `reference screen ${w} by ${h}`, width: w, height: h, touch: false } : REFERENCE_SCREEN;
// --workers: how many screens are checked at the same time, each in its own browser contexts (default 1, one after
// another; "auto" is one per processor). Every screen's results are kept apart and printed in the order of the list, so
// the report is the same whatever the number.
const wanted = opt('workers')[0] || '1';
// "auto" (18 Nov 2026): one per processor the job may really use, never more than AUTO_MAX. A container on a shared runner
// sees every processor of the host (availableParallelism) but may be allowed only a few (its cgroup quota); a check that
// runs far more screens than it has processors waits past its time limits (the 3 s settle, the 2 s focus wait) and measures
// a screen part way through a change. Seen on the green runners: 12 at a time on one runner failed checks that pass with fewer.
const AUTO_MAX = 4;
function quotaCpus() {
  try {
    const [max, period] = readFileSync('/sys/fs/cgroup/cpu.max', 'utf8').trim().split(/\s+/);
    return max === 'max' ? Infinity : Math.max(1, Math.floor(Number(max) / Number(period)));
  } catch { return Infinity; }
}
const workers = wanted === 'auto' ? Math.min(availableParallelism(), quotaCpus(), AUTO_MAX) : Number(wanted);
if (wanted === 'auto') console.error(`flow-kit workers: ${workers} (processors seen ${availableParallelism()}, cgroup quota ${quotaCpus()}, at most ${AUTO_MAX}; load ${loadavg().map((l) => l.toFixed(1)).join(' ')})`);
if (!Number.isInteger(workers) || workers < 1) { console.error(`--workers must be a whole number from 1, or auto: ${wanted}`); process.exit(2); }
// --shard=I/N: check only every Nth screen of the list, starting at the Ith (1 to N), and write the results to --json
// for --merge. Every shard is given the same list, so the shards between them check each screen once.
const [shardI, shardN] = (opt('shard')[0] || '1/1').split('/').map(Number);
if (!(Number.isInteger(shardI) && Number.isInteger(shardN) && shardI >= 1 && shardI <= shardN)) { console.error(`--shard must be I/N with 1 <= I <= N: ${opt('shard')[0]}`); process.exit(2); }
const json = opt('json')[0];
if (shardN > 1 && !json) { console.error('--shard needs --json=<file>, and the shards are joined with --merge'); process.exit(2); }
const timings = args.includes('--timings');
// Time budget of one screen (19 Nov 2026, asked by JS): every size and every check of one screen within BUDGET_S seconds,
// with --workers=auto on a green runner (locally, with drawing off and two sizes at a time, 90% of the 204 screens took
// 11 s or less and the slowest 18 s; a loaded runner is slower). A screen
// over it is named with its time as a warning, in the report and (on GitHub) as an annotation; it does not fail the check.
const BUDGET_S = 15;
const overBudget = [];
// --sizes: how many sizes of one screen are open at the same time (default 2). With drawing off (NO_DRAW below) a size spends
// most of its time waiting for the next frame, not working, so two at a time use the wait of one for the work of the other.
const sizes = Number(opt('sizes')[0] || '2');
if (!Number.isInteger(sizes) || sizes < 1) { console.error(`--sizes must be a whole number from 1: ${opt('sizes')[0]}`); process.exit(2); }
// The browser draws nothing in this check (19 Nov 2026). Every check here reads the layout (boxes, what is at a point, what
// has the focus) and none reads a pixel, yet each frame was drawn in software, and a frame of a screen with blurred glass
// (backdrop-filter) took 25 to 70 ms on the one drawing thread all the workers share. With compositing off the page is laid
// out, hit-tested, scrolled and animated as before, frames still tick, and nothing is painted to a surface. A screenshot
// cannot be taken in a browser started this way, so this switch is for this runner only, not for LAUNCH_OPTIONS.
// FLOWKIT_DRAW=1 starts the browser as before, to compare.
const NO_DRAW = process.env.FLOWKIT_DRAW === '1' ? [] : ['--blink-settings=acceleratedCompositingEnabled=false'];

/**
 * Open a screen, park the pointer, and wait until it has stopped moving: every transition or animation that ends (a style that arrives
 * after the first paint starts transitions of size, padding and width) has ended, then two frames. Measured at "load"
 * alone, a busy machine sees the screen part way through them, so a result could change with the load and the number
 * of workers; a never-ending animation (a spinner) is not waited for. Capped at 3 s.
 *
 * The pointer (18 Nov 2026): Chromium sends a new page a mouse move at the last place it knows, which for a new page is
 * 0,0, on the navigation rail. The rail opens 150 ms after the pointer enters and closes 300 ms after it leaves, by a timer
 * and not by an animation, so a screen measured in that window was measured with the rail open over it (seen as "covered by
 * another element" on SC-02 of E36-E38 at 1440, PR 261). So the pointer is parked as soon as the page exists, before it has
 * loaded; and when the page was still sent a pointer event anywhere but the parked place, the check waits until nothing in
 * the page has changed for QUIET ms (longer than any delay on hover in the design baseline), then for the animations.
 */
const QUIET = 500;
async function open(page, url) {
  await page.addInitScript(() => {
    window.__fkStray = 0;
    addEventListener('pointerover', (e) => { if (e.pointerType === 'mouse' && (e.clientX !== innerWidth - 1 || e.clientY !== innerHeight - 1)) window.__fkStray++; }, true);
  });
  await page.goto(url, { waitUntil: 'commit' });
  await neutralPointer(page);   // the pointer off the rail as soon as the page exists (a headless pointer starts at 0,0)
  await page.waitForLoadState('load');
  await neutralPointer(page);
  await page.evaluate((quiet) => Promise.race([
    new Promise((done) => setTimeout(done, 3000)),
    (async () => {
      await document.fonts.ready;   // the baseline's typefaces (kit/fonts.mjs) are in use before anything is measured
      if (window.__fkStray) {
        // something was hovered before the pointer was parked: wait until a rail or a hint it opened has closed again
        await new Promise((done) => {
          let timer = setTimeout(stop, quiet);
          const watch = new MutationObserver(() => { clearTimeout(timer); timer = setTimeout(stop, quiet); });
          function stop() { watch.disconnect(); done(); }
          watch.observe(document.documentElement, { attributes: true, childList: true, subtree: true });
        });
      }
      for (let round = 0; round < 5; round++) {
        const ending = document.getAnimations().filter((a) => a.playState === 'running' && a.effect && a.effect.getComputedTiming().iterations !== Infinity);
        if (!ending.length) break;
        await Promise.all(ending.map((a) => a.finished.catch(() => {})));
      }
      await new Promise((f) => requestAnimationFrame(() => requestAnimationFrame(f)));
    })(),
  ]), QUIET);
}

/** Every check of one screen. Returns the lines it prints and its results, in the order a serial run makes them. */
async function checkOne(browser, t) {
  const lines = [];
  const results = [];
  const url = /^https?:/.test(t) ? t : pathToFileURL(resolve(t)).href;
  const name = url.split('/').pop();
  // Each size is its own job in its own fresh context, so the sizes do not depend on one another: `sizes` of them run at the
  // same time, and their results are joined in the order a run of one at a time makes them.
  const jobs = [async () => {
    const out = [];
    const context = await contextFor(browser, reference);
    const page = await context.newPage();
    await open(page, url);
    out.push(await layoutPlan(page, { root, screen, ignore, label: name, required, zone }));
    const use = await screenUse(page, { root, ignore });
    lines.push(`${name}: ${use.fill}% of the first ${use.width}×${use.height} screen in use, ${use.targets} controls in view (a measure, not a pass mark)`);
    await context.close();
    return out;
  }];
  // at every size: the safety elements (UX-17) and the main action (UX-6) are on the first screen
  for (const width of [reference, ...WIDTHS, ...BETWEEN_SIZES]) jobs.push(async () => {
    const out = [];
    const c = await contextFor(browser, width);
    const p = await c.newPage();
    await open(p, url);
    if (width !== reference) out.push(await safetyOnFirstScreen(p, { root, screen, ignore, label: `${name} at ${width.label}` }));
    const action = await mainActionOf(p, { ignore, also: mains });
    if (action) out.push(await inFirstViewport(p, action, { clause: 'UX-6', name: `main action, ${name} at ${width.label}` }));
    else if (required) out.push({ clause: 'UX-6', name: `main action, ${name} at ${width.label}`, pass: false, detail: `no element that is shown is marked data-lp-main${mains.length ? ` or matches ${mains.join(' or ')}` : ''}` });
    out.push(await noticeLeads(p, { root, screen, ignore, label: `${name} at ${width.label}` }));
    out.push(await focusNotHidden(p, { screen: screen || root, ignore, label: `${name} at ${width.label}` }));
    await c.close();
    return out;
  });
  // under 568 high (FND-21 short screens): nothing is held, the page scrolls as one part, and no control takes the focus hidden
  for (const size of SHORT_SIZES) jobs.push(async () => {
    const out = [];
    const c = await contextFor(browser, size);
    const p = await c.newPage();
    await open(p, url);
    out.push(await shortScreen(p, { screen: screen || root, ignore, label: `${name} at ${size.label}` }));
    const action = await mainActionOf(p, { ignore, also: mains });
    if (!action && required) out.push({ clause: 'UX-6', name: `main action, ${name} at ${size.label}`, pass: false, detail: 'no element that is shown is marked data-lp-main' });
    out.push(await focusNotHidden(p, { screen: screen || root, ignore, label: `${name} at ${size.label}` }));
    await c.close();
    return out;
  });
  const done = new Array(jobs.length);
  let nextJob = 0;
  await Promise.all(Array.from({ length: Math.min(sizes, jobs.length) }, async () => {
    while (nextJob < jobs.length) { const j = nextJob++; done[j] = await jobs[j](); }
  }));
  for (const out of done) results.push(...out);
  return { lines, results };
}

const mine = targets.map((target, index) => ({ target, index })).filter(({ index }) => index % shardN === shardI - 1);
const items = new Array(mine.length);
const browser = await chromium.launch({ ...LAUNCH_OPTIONS, args: [...LAUNCH_OPTIONS.args, ...NO_DRAW] });
try {
  let next = 0;
  // Each worker takes the next screen off the list until none is left; one browser, a fresh context for every size.
  await Promise.all(Array.from({ length: Math.min(workers, mine.length) }, async () => {
    while (next < mine.length) {
      const k = next++;
      const t0 = performance.now();
      items[k] = { ...mine[k], ...(await checkOne(browser, mine[k].target)) };
      const secs = (performance.now() - t0) / 1000;
      if (secs > BUDGET_S) overBudget.push({ target: mine[k].target, secs });
      if (timings) console.error(`flow-kit timing: ${secs.toFixed(1)} s ${mine[k].target}`);
    }
  }));
} finally {
  await browser.close();
}
for (const { target, secs } of overBudget) {
  const msg = `${target.replace(/^(\.\.\/)+/, '')}: ${secs.toFixed(1)} s, budget ${BUDGET_S} s`;
  console.error(process.env.GITHUB_ACTIONS === 'true' ? `::warning title=Screen over its time budget::${msg}` : `OVER BUDGET: ${msg}`);
}
if (json) {
  writeFileSync(json, JSON.stringify({ format: 1, shard: [shardI, shardN], reference, targets, items }));
  console.log(`flow-kit shard ${shardI} of ${shardN}: ${items.length} of ${targets.length} screens, ${workers} at a time, written to ${json}`);
}
finish(items, reference);
