// flow-kit self-test: a checker is only trusted if it is shown to fail on the defect it claims to find.
// Each check runs on the correct fixture (it must pass) and on a fixture with one defect switched on (it must fail).
// Run: npm run selftest (from flow-kit/, after npm install). It runs the four part files (part-1-of-4.test.mjs ...) at
// the same time, each in its own process with its own browser and server; `npm run selftest:serial` runs this file alone.

import { test as nodeTest, before, after } from 'node:test';
import assert from 'node:assert/strict';
import { writeFileSync, mkdtempSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { chromium } from 'playwright';
import { serve } from './server.mjs';
import { journeys, perWidth, flows } from '../examples/allergy.flow.mjs';
import { Journey, parseSteps, parseTarget, checkBudget, WIDTHS, measure, composition, popupsOnTop, layoutPlan, safetyOnFirstScreen, noticeLeads, shortScreen, mainActionOf, focusNotHidden, keptInView, withheld, screenUse, REFERENCE_SCREEN, ensureFonts, LAUNCH_OPTIONS } from '../kit/index.mjs';

ensureFonts();   // the typefaces from flow-kit's own pinned packages, so every runner measures the same text (kit/fonts.mjs)

const register = fileURLToPath(new URL('./ui-tasks.md', import.meta.url));
const IGNORE = [{ pattern: /\/web\/fonts\//, reason: 'baseline font files, not shipped with the package' }];
const PHONE = WIDTHS.filter((w) => w.label === 'phone 390');
let browser;
let server;

// A part file sets FLOWKIT_PART to [part, parts] before it loads this file: the tests are dealt round, in the order they
// are written, so the parts between them run every test once and each test exactly as it runs alone.
const [PART, PARTS] = globalThis.FLOWKIT_PART || [1, 1];
let dealt = 0;
const test = (...a) => (dealt++ % PARTS === PART - 1 ? nodeTest(...a) : undefined);

before(async () => { browser = await chromium.launch(LAUNCH_OPTIONS); server = await serve(); });
after(async () => { await browser?.close(); await server?.close(); });

const failures = (results, clause, re) => results.flat().filter((r) => r.clause === clause && r.pass === false && (!re || re.test(r.name)));

test('a correct screen passes every check', async () => {
  const base = server.base;
  const r = [...(await journeys({ browser, base, register })), ...(await perWidth({ browser, base, ignore: IGNORE })), ...(await flows({ browser, base }))];
  assert.deepEqual(r.filter((x) => x.pass === false).map((x) => `${x.clause} ${x.name}: ${x.detail}`), []);
  assert.equal(r.filter((x) => x.pass === null).length, 0, 'nothing skipped: axe-core must be installed');
  const add = r.find((x) => x.name === 'Add a coded allergy');
  assert.equal(add.result.stepCount, 5, 'counted from the open entry form');
  assert.equal(add.result.observed, 5);
  for (const c of ['UX-2', 'UX-3', 'UX-4', 'UX-5', 'UX-6', 'UX-9', 'UX-10', 'UX-11', 'ACC-7', 'ACC-9', 'ACC-11', 'FND-7', 'FND-18', 'SCP-12'])
    assert.ok(r.some((x) => x.clause === c), `a result for ${c}`);
});

// [defect switched on in the fixture, the clause whose check must fail, which result, which run]
const CASES = [
  ['banner-summary-only', 'UX-11', /tab "Medicines"/, 'width'],
  ['banner-low', 'UX-11', /allergy status at phone 390/, 'width'],
  ['small-target', 'ACC-9', /phone 390, patient/, 'width'],
  ['overflow', 'FND-18', /patient/, 'width'],
  ['tiny-text', 'FND-7', /patient/, 'width'],
  ['px-text', 'FND-7', /text follows the user's text size at 200% text, phone 390, patient/, 'width'],
  ['fixed-control', 'ACC-11', /nothing cut off at 200% text, phone 390, patient/, 'width'],
  ['icon-off-centre', 'FND-12', /icons centred.*phone 390, patient/, 'width'],
  ['name-only', 'UX-4', /entry dialog/, 'flows'],
  ['name-only', 'UX-4', /look-alike/, 'flows'],
  ['colour-only', 'ACC-7', /allergy states/, 'flows'],
  ['reload-on-save', 'UX-9', /after Save/, 'flows'],
  ['no-draft', 'UX-10', /left halfway/, 'flows'],
  ['count-mismatch', 'UX-5', /not recorded/, 'flows'],
  ['filter-not-in-address', 'UX-3', /address holds/, 'flows'],
  ['back-resets', 'UX-3', /Back keeps/, 'flows'],
];

for (const [defect, clause, which, run] of CASES) {
  test(`catches "${defect}" as ${clause}`, async () => {
    const opts = { browser, base: server.base, defects: [defect] };
    const r = run === 'width' ? await perWidth({ ...opts, widths: PHONE, axe: false, ignore: IGNORE }) : await flows(opts);
    const hit = failures(r, clause, which);
    assert.ok(hit.length > 0, `expected a ${clause} failure matching ${which}; got: ${r.filter((x) => x.clause === clause).map((x) => `${x.pass ? 'PASS' : 'FAIL'} ${x.name}`).join(' | ')}`);
  });
}

test('catches "dark-structure" as FND-15', async () => {
  const DESKTOP = WIDTHS.filter((w) => !w.touch);
  const r = await perWidth({ browser, base: server.base, defects: ['dark-structure'], widths: DESKTOP, axe: false, ignore: IGNORE });
  const hit = failures(r, 'FND-15', /dark theme/);
  assert.ok(hit.length > 0, `expected an FND-15 failure; got: ${r.filter((x) => x.clause === 'FND-15').map((x) => `${x.pass ? 'PASS' : 'FAIL'} ${x.name}`).join(' | ')}`);
});

test('the step count refuses to report when the script acts outside the journey', async () => {
  const context = await browser.newContext();
  const page = await context.newPage();
  const j = await Journey.attach(page, { task: 'integrity' });
  await page.goto(`${server.base}patient.html?id=T-0007`);
  await j.start();
  await j.click(page.getByRole('button', { name: 'Add allergy', exact: true }), 'open the dialog');
  await page.getByRole('radio', { name: 'Severe' }).click(); // a user action the script did not declare
  await assert.rejects(j.finish(), /declared 1 step\(s\) but the browser saw 2/);
  await context.close();
});

test('a key press that activates a button is one step, not two', async () => {
  const context = await browser.newContext();
  const page = await context.newPage();
  const j = await Journey.attach(page, { task: 'keyboard' });
  await page.goto(`${server.base}patient.html?id=T-0007`);
  await page.getByRole('button', { name: 'Add allergy', exact: true }).focus();
  await j.start();
  await j.press('Enter', 'open the dialog from the keyboard');
  const r = await j.finish();
  assert.equal(r.stepCount, 1);
  assert.ok(await page.getByRole('dialog').isVisible());
  await context.close();
});

test('fast clicks are each a step, and a click on a label is one step, not two', async () => {
  const context = await browser.newContext();
  const page = await context.newPage();
  const j = await Journey.attach(page, { task: 'fast' });
  await page.setContent('<label id="l">Agree <input type="checkbox" id="c"></label><button id="a">A</button><button id="b">B</button>');
  await j.start();
  for (let i = 0; i < 3; i++) {
    await j.click(page.locator('#a'), 'a', { think: false });
    await j.click(page.locator('#b'), 'b', { think: false });
  }
  await j.click(page.locator('#l'), 'the label, which also clicks its checkbox');
  const r = await j.finish();
  assert.equal(r.stepCount, 7);
  assert.equal(r.observed, 7);
  assert.equal(await page.locator('#c').isChecked(), true, 'the label click reached the checkbox');
  await context.close();
});

test('the checks hold on a slow server', async () => {
  const slow = await serve({ delay: 400 });
  try {
    const opts = { browser, base: slow.base, register };
    const r = [...(await journeys(opts)), ...(await flows(opts))];
    assert.deepEqual(r.filter((x) => x.pass === false).map((x) => `${x.clause} ${x.name}`), []);
  } finally {
    await slow.close();
  }
});

test('register parsing and the time target', () => {
  assert.equal(parseSteps('≤ 5'), 5);
  assert.equal(parseSteps('not set'), null);
  assert.equal(parseTarget('60 s'), 60);
  assert.equal(parseTarget('1.5 min'), 90);
  assert.equal(parseTarget('not set'), null);
  const dir = mkdtempSync(join(tmpdir(), 'flowkit-'));
  const reg = join(dir, 'ui-tasks.md');
  writeFileSync(reg, '| Task | Role | Starts at | Steps | Target time |\n|---|---|---|---|---|\n| T | Nurse | Home | 3 | 10 s |\n| U | Nurse | Home | not set | 10 s |\n');
  const res = (o) => ({ task: 'T', device: 'mouse and keyboard', stepCount: 3, observed: 3, klmSeconds: 8, klmModels: true, steps: [], ...o });
  assert.equal(checkBudget(res(), reg).pass, true);
  assert.match(checkBudget(res({ klmSeconds: 12 }), reg).detail, /KLM estimate 12 s, target 10 s/);
  assert.equal(checkBudget(res({ stepCount: 4, observed: 4 }), reg).pass, false);
  assert.match(checkBudget(res({ klmModels: false, device: 'touch' }), reg).detail, /time it with users \(UX-12\)/);
  assert.equal(checkBudget(res({ task: 'U' }), reg).pass, false, 'no step budget is not a pass');
  assert.equal(checkBudget(res({ task: 'missing' }), reg).pass, false);
});

// ACC-9 overlap: two targets overlap only where a user can reach both. A target scrolled partly out of its container
// does not cover the bar below that container; two targets that really share space are still caught, inside a scroller too.
const overlapPage = (inner, bar = '') => `<body style="margin:0"><div style="height:200px;overflow:auto">${inner}</div>${bar}</body>`;
const BTN = 'display:block;width:120px;height:48px;';
for (const [name, html, expectOverlap] of [
  ['two targets that share space are reported', overlapPage(`<button style="${BTN}">One</button><button style="${BTN}margin-top:-30px">Two</button>`), true],
  ['a target clipped by its scroll container does not overlap the bar below it', overlapPage(`<div style="height:170px"></div><button style="${BTN}">Clipped</button><div style="height:400px"></div>`, `<button style="${BTN}">Bar</button>`), false],
  ['the same target does overlap when nothing clips it', `<body style="margin:0"><div style="height:200px"><div style="height:170px"></div><button style="${BTN}">Free</button></div><button style="${BTN}position:absolute;top:200px;left:0">Bar</button></body>`, true],
]) {
  test(`ACC-9 overlap: ${name}`, async () => {
    const context = await browser.newContext({ viewport: { width: 390, height: 844 }, hasTouch: true });
    const page = await context.newPage();
    await page.setContent(html);
    const r = (await measure(page, { touch: true, label: 'overlap' })).find((x) => x.clause === 'ACC-9');
    assert.equal(/overlapping:/.test(r.detail), expectOverlap, r.detail);
    await context.close();
  });
}

// FND-21 and UX-17: the layout plan check passes on a screen that keeps its plan and fails on each defect.
// The page is a toolbar that stays, a list that scrolls, a side part and a short paragraph, at the reference screen.
const LONG = 'A line of running text that goes on and on across the whole width of a very wide screen. '.repeat(4);
const planPage = ({ mark = 'always', safety = 'always', rule = 'R-1', inList = false, sideTop = 0, gap = 8, text = 'A short line.', cover = false, marked = true, zone = true, sideSafety = false } = {}) => `
<body style="margin:0;font:14px sans-serif"><main style="display:flex;height:100vh;flex-direction:column">
  <div ${marked ? `data-lp="${mark}" data-lp-name="Toolbar"` : ''} style="height:48px">Toolbar
    <span ${marked ? `data-lp="${safety}" data-lp-safety="${rule}" data-lp-name="Allergy flag"` : ''}>Allergy</span></div>
  <div aria-label="the list" ${zone ? 'data-lp-zone="main"' : ''} style="min-height:0;flex:1;overflow:auto">
    ${inList ? '<div data-lp="always" data-lp-name="Row in the list" style="height:40px">Row</div>' : ''}
    <div style="height:2000px">Rows</div></div>
  <aside ${marked ? `data-lp="first" data-lp-name="Side part"${sideSafety ? ' data-lp-safety="R-2"' : ''}` : ''} style="height:60px;margin-top:${sideTop}px">
    <label for="f" style="display:inline-block;width:80px">Name</label><span style="display:inline-block;width:${gap}px"></span><input id="f"></aside>
  <p style="width:1300px;margin:0">${text}</p>
  ${cover ? '<div style="position:fixed;top:0;left:0;width:100%;height:48px;background:white">Banner</div>' : ''}
</main></body>`;
const planRun = async (options, plan = {}) => {
  const context = await browser.newContext({ viewport: { width: REFERENCE_SCREEN.width, height: REFERENCE_SCREEN.height } });
  const page = await context.newPage();
  await page.setContent(planPage(options));
  const r = await layoutPlan(page, { root: 'main', ...plan });
  const use = await screenUse(page, { root: 'main' });
  await context.close();
  return { r, use };
};

test('layout plan: a screen that keeps its plan passes, and the share of the screen in use is a number, not a result', async () => {
  const { r, use } = await planRun({});
  assert.deepEqual(r.filter((x) => x.pass !== true).map((x) => `${x.clause} ${x.name}: ${x.detail}`), []);
  assert.equal(r.length, 8);
  assert.match(r.find((x) => /still there/.test(x.name)).detail, /1 scrolling part\(s\) scrolled/, 'the list was really scrolled');
  assert.ok(use.fill > 0 && use.fill < 100 && use.targets === 1 && !('pass' in use), JSON.stringify(use));
});

for (const [name, options, clause, re] of [
  ['an element that is always in view scrolls away with the list', { inList: true }, 'FND-21', /still there/],
  ['an element that is always in view is covered', { cover: true }, 'FND-21', /always in view/],   // at opening and after scrolling
  ['a first-screen element begins below the first screen', { sideTop: 900 }, 'FND-21', /first screen: on the first screen/],
  ['a safety element is one tap away', { safety: 'tap' }, 'UX-17', /safety elements are/],
  ['a safety element names no rule', { rule: ' ' }, 'UX-17', /safety elements are/],
  ['a safety element sits after the main zone', { sideSafety: true }, 'UX-17', /above or beside the main zone/],
  ['a mark has a class the plan does not know', { mark: 'sometimes' }, 'UX-17', /layout plan marks/],
  ['a label is 600 from its field', { gap: 600 }, 'FND-21', /label and its value/],
  ['a line of running text is far longer than 90 characters', { text: LONG }, 'FND-21', /lines of running text/],
]) {
  test(`layout plan catches: ${name}`, async () => {
    const { r } = await planRun(options);
    const hit = r.filter((x) => x.clause === clause && re.test(x.name));
    assert.ok(hit.length >= 1);
    for (const h of hit) assert.equal(h.pass, false, `${h.name}: ${h.detail}`);
    assert.deepEqual(r.filter((x) => x.pass === false && !hit.includes(x)).map((x) => `${x.name}: ${x.detail}`), [], 'only the defect switched on is reported');
  });
}

test('layout plan: where no main zone is marked, "above or beside the main zone" is skipped, never passed', async () => {
  const { r } = await planRun({ zone: false, sideSafety: true });
  const z = r.find((x) => /above or beside the main zone/.test(x.name));
  assert.equal(z.pass, null, z.detail);
  assert.equal(r.filter((x) => x.pass === false).length, 0);
});

test('layout plan: a screen with no marks is skipped, never passed', async () => {
  const { r } = await planRun({ marked: false });
  const marks = r.find((x) => /layout plan marks/.test(x.name));
  assert.equal(marks.pass, null);
  assert.equal(r.filter((x) => x.pass === false).length, 0);
});

test('layout plan: a screen that must have a plan and has no marks fails', async () => {
  const { r } = await planRun({ marked: false }, { required: true });
  const marks = r.find((x) => /layout plan marks/.test(x.name));
  assert.equal(marks.pass, false, marks.detail);
});

// FND-21 and UX-17 at every size: a safety element is on the first screen when the screen opens, or a notice of it is in
// view and leads to it. The page is a phone: a tall part, then the safety element, with a notice and a tab bar as options.
const safetyPage = ({ above = 0, notice = '', bar = false, safety = true, rules = 'R-1', focusable = true, deep = false } = {}) => `
<body style="margin:0;font:14px sans-serif"><main>
  ${{ '': '', link: '<a href="#s" data-lp-notice="R-1" style="display:block;height:44px">Further down: 1 uncovered session</a>',
      text: '<p data-lp-notice="R-1" style="margin:0;height:44px">Further down: 1 uncovered session</p>',
      other: '<a href="#s" data-lp-notice="R-2" style="display:block;height:44px">Further down: 1 other thing</a>',
      low: '<div style="height:600px"></div><a href="#s" data-lp-notice="R-1" style="display:block;height:44px">Further down</a>',
      third: '<a href="#s" data-lp-notice="R-3" style="display:block;height:44px">Further down: 2 overdue</a>',
      part: '<a href="#part" data-lp-notice="R-1" style="display:block;height:44px">Further down: 1 uncovered session</a>',
      wrong: '<a href="#else" data-lp-notice="R-1" style="display:block;height:44px">Further down: 1 uncovered session</a>' }[notice]}
  <div id="else" style="height:${above}px">Other parts</div>
  <div id="part" tabindex="-1">${deep ? '<div style="height:900px">A long part</div>' : ''}
  <div id="s" ${focusable ? 'tabindex="-1"' : ''} ${safety ? `data-lp="first" data-lp-safety="${rules}" data-lp-name="Uncovered session"` : ''} style="height:60px">Uncovered session</div></div>
  <div style="height:900px">What follows</div>
  ${bar ? '<nav style="position:fixed;left:0;bottom:0;width:100%;height:56px;background:white">Tabs</nav>' : ''}
</main></body>`;
for (const [name, options, pass, re] of [
  ['a safety element in view passes', { above: 100 }, true, /1 element\(s\)$/],
  ['a safety element below the first screen fails', { above: 900 }, false, /Uncovered session \(R-1\): not on the first screen .* no notice of it is on the screen/],
  ['a safety element below the first screen with a notice in view that links to it passes', { above: 900, notice: 'link' }, true, /1 by a notice in view/],
  ['a notice that is not a link to the element fails', { above: 900, notice: 'text' }, false, /does not lead to it/],
  ['a notice of another rule fails', { above: 900, notice: 'other' }, false, /no notice of it is on the screen/],
  ['an element with two rules is stood in for by a notice of either', { above: 900, notice: 'third', rules: 'R-1 R-3' }, true, /1 by a notice in view/],
  ['a notice that is itself below the first screen fails', { above: 900, notice: 'low' }, false, /the notice of it is not wholly in view/],
  ['a safety element whose part in view is under a bar held over the page fails', { above: 520, bar: true }, false, /covered by another element/],
  ['a screen with no safety element is skipped, never passed', { safety: false }, null, /skipped/],
]) {
  test(`safety on the first screen: ${name}`, async () => {
    const context = await browser.newContext({ viewport: { width: 320, height: 568 } });
    const page = await context.newPage();
    await page.setContent(safetyPage(options));
    const r = await safetyOnFirstScreen(page, { root: 'main', label: 'phone 320' });
    await context.close();
    assert.equal(r.pass, pass, r.detail);
    assert.match(r.detail, re);
    assert.equal(r.clause, 'UX-17');
    assert.match(r.name, /phone 320, 320×568/);
  });
}

// FND-21 short screens: under 568 high nothing is held and the page scrolls as one part.
const shortPage = ({ shell = false, bar = false, own = false, stick = false, first = 'safety' } = {}) => `
<body style="margin:0;font:14px sans-serif">
<div style="${shell ? 'display:flex;flex-direction:column;height:100vh' : ''}">
  <header style="height:150px;flex:none">Page header</header>
  <div id="scroll" style="${shell ? 'flex:1;min-height:0;overflow:auto' : ''}">
    <main>
      ${stick ? '<div style="position:sticky;top:0;height:40px;background:white">Held toolbar</div>' : ''}
      ${first === 'toolbar' ? '<div style="height:60px">Toolbar</div>' : ''}
      <div style="height:60px"><p data-lp="first" data-lp-safety="R-1" data-lp-name="Overdue" style="margin:0">1 overdue</p></div>
      <div style="height:${own ? 120 : 900}px;${own ? 'overflow:auto' : ''}" aria-label="The list"><div style="height:900px">Rows</div></div>
    </main>
  </div>
  ${bar ? '<nav class="sidebar" style="height:56px;flex:none">Tabs</nav>' : ''}
</div></body>`;
for (const [name, options, size, pass, re] of [
  ['a page that scrolls as a whole and opens with its safety element passes', {}, [568, 320], true, /320 of 320 high; the screen opens with a safety element/],
  ['a header held above the part that scrolls fails', { shell: true }, [568, 320], false, /150 of 320 is held outside the part that scrolls/],
  ['a tab bar across the width is the navigation and is allowed, but the header above it still fails', { shell: true, bar: true }, [568, 320], false, /150 of 320 is held/],
  ['a part of the screen that scrolls on its own fails', { own: true }, [568, 320], false, /scrolls on its own: The list/],
  ['a part that sticks to the top of the page fails', { stick: true }, [568, 320], false, /held over the page/],
  ['a screen that opens with a part holding no safety element fails', { first: 'toolbar' }, [568, 320], false, /holds no safety element and no notice/],
  ['a page 568 high or more is skipped, never passed', { shell: true }, [320, 568], null, /skipped/],
]) {
  test(`short screen: ${name}`, async () => {
    const context = await browser.newContext({ viewport: { width: size[0], height: size[1] } });
    const page = await context.newPage();
    await page.setContent(shortPage(options));
    const r = await shortScreen(page, { screen: 'main', label: 'short' });
    await context.close();
    assert.equal(r.pass, pass, r.detail);
    assert.match(r.detail, re);
    assert.equal(r.clause, 'FND-21');
  });
}

// UX-17 "leads to the element in one step": a notice in view is used, and the element must then be on the screen with the focus.
for (const [name, options, pass, re] of [
  ['a notice that brings its element onto the screen and moves the focus to it passes', { above: 900, notice: 'link' }, true, /^1 notice\(s\)$/],
  ['a notice whose element cannot take the focus fails', { above: 900, notice: 'link', focusable: false }, false, /the keyboard focus does not move to the element/],
  ['a notice that links to a part whose start does not show the element fails', { above: 900, notice: 'part', deep: true }, false, /after the step the element is not on the first screen/],
  ['a notice that links somewhere else fails', { above: 900, notice: 'wrong' }, false, /is not a link to an element that carries its rule/],
  ['a screen with no notice in view is skipped, never passed', { above: 100 }, null, /skipped/],
]) {
  test(`a notice leads to its element: ${name}`, async () => {
    const context = await browser.newContext({ viewport: { width: 320, height: 568 } });
    const page = await context.newPage();
    await page.setContent(safetyPage(options));
    const r = await noticeLeads(page, { root: 'main', label: 'phone 320' });
    const top = await page.evaluate(() => document.scrollingElement.scrollTop);
    await context.close();
    assert.equal(r.pass, pass, r.detail);
    assert.match(r.detail, re);
    assert.equal(r.clause, 'UX-17');
    assert.equal(top, 0, 'the screen is put back as it was');
  });
}

// UX-6: the main action is the element the plan marks, in the place that is shown at this size.
test('main action: the marked element that is shown is found, a selector is tried after the mark, and none is null', async () => {
  const context = await browser.newContext({ viewport: { width: 320, height: 568 } });
  const page = await context.newPage();
  await page.setContent('<main><button data-lp-main style="display:none">Add (toolbar)</button><div class="notes"><button data-lp-main>Add (notes)</button></div><button data-lp-main id="foot">Add (foot)</button></main>');
  assert.equal(await (await mainActionOf(page, { ignore: ['.notes'] })).getAttribute('id'), 'foot');
  await page.setContent('<main><button class="close">Close</button></main>');
  assert.equal(await mainActionOf(page), null);
  assert.equal(await (await mainActionOf(page, { also: ['.close'] })).textContent(), 'Close');
  await context.close();
});

// ACC-11 (WCAG 2.4.11): a control that takes the focus is not wholly hidden behind a part held at the foot of the screen.
// The page is a phone: twelve fields in a part that scrolls, and a bar held at its foot.
const heldPage = ({ clear = false, bar = true, fields = 12, rail = false } = {}) => `
<body style="margin:0;font:14px sans-serif">${rail ? '<style>#rail{position:fixed;z-index:5;left:0;top:0;width:40px;height:100%;background:#ddd;transition:width .4s}#rail:focus-within{width:300px}</style><nav id="rail"><button>Menu</button></nav>' : ''}
<main style="height:100vh;overflow:auto${rail ? ';margin-left:50px' : ''}">
  ${Array.from({ length: fields }, (_, i) => `<p style="margin:0;height:60px"><input aria-label="Field ${i + 1}" style="height:40px${clear ? ';scroll-margin-bottom:120px' : ''}"></p>`).join('')}
  ${bar ? '<div style="position:sticky;bottom:0;height:100px;background:white"><button>Close</button></div>' : ''}
</main></body>`;
for (const [name, options, pass, re] of [
  ['a field that takes the focus under the held bar fails', {}, false, /wholly hidden when focused: input "Field/],
  ['fields that scroll clear of the held bar pass', { clear: true }, true, /13 stop\(s\)/],
  ['a page with no held bar passes', { bar: false }, true, /12 stop\(s\)/],
  ['a rail that opens over the fields while it has the focus, and closes with a transition, passes once it has closed', { bar: false, rail: true }, true, /^12 stop\(s\)$/],
  ['a screen with nothing that takes the focus is skipped, never passed', { bar: false, fields: 0 }, null, /skipped/],
]) {
  test(`focus behind a held part: ${name}`, async () => {
    const context = await browser.newContext({ viewport: { width: 320, height: 568 } });
    const page = await context.newPage();
    await page.setContent(heldPage(options));
    const r = await focusNotHidden(page, { screen: 'main', label: 'phone 320' });
    await context.close();
    assert.equal(r.pass, pass, r.detail);
    assert.match(r.detail, re);
    assert.equal(r.clause, 'ACC-11');
  });
}

// FND-21 and CMP-50: what is always in view stays when the user filters, searches, sorts or collapses a part.
// The page is a pinned strip of three items above a list, with buttons that stand for the product's filters.
const keptPage = `
<body style="margin:0;font:14px sans-serif"><main>
  <div id="strip" data-lp="always" data-lp-name="Pinned strip" style="height:60px"><ul style="margin:0">
    <li class="pin">Overdue A</li><li class="pin">Overdue B</li><li class="pin">Overdue C</li></ul></div>
  <div id="rows"><p>Row 1</p><p>Row 2</p></div>
  <button id="good" onclick="document.querySelector('#rows p').hidden = true">narrows the list only</button>
  <button id="hide" onclick="document.getElementById('strip').style.display = 'none'">hides the strip</button>
  <button id="gone" onclick="document.getElementById('strip').remove()">removes the strip</button>
  <button id="drop" onclick="document.querySelector('.pin').hidden = true">hides one pinned item</button>
  <button id="push" onclick="document.querySelector('main').insertAdjacentHTML('afterbegin', '<div style=&quot;height:900px&quot;>Banner</div>')">pushes the strip off the screen</button>
  <button id="redraw" onclick="var o = document.getElementById('strip'); o.replaceWith(o.cloneNode(true))">draws the strip again</button>
</main></body>`;
const keptRun = async (id, options = { items: ['.pin'] }) => {
  const context = await browser.newContext({ viewport: { width: REFERENCE_SCREEN.width, height: REFERENCE_SCREEN.height } });
  const page = await context.newPage();
  await page.setContent(keptPage);
  const r = await keptInView(page, [{ name: `"${id}"`, run: (p) => p.evaluate((x) => document.getElementById(x).click(), id) }], { root: 'main', ...options });
  await context.close();
  return r[0];
};
for (const [id, pass, re] of [
  ['good', true, /1 element\(s\), 3 item\(s\) still shown/],
  ['redraw', true, /1 element/],
  ['hide', false, /Pinned strip: not shown/],
  ['gone', false, /Pinned strip: no longer on the screen/],
  ['drop', false, /fewer items shown \(\.pin: 3 before, 2 after\)/],
  ['push', false, /Pinned strip: outside the screen/],
]) {
  const what = { good: 'narrows the list only', redraw: 'draws the strip again', hide: 'hides the strip', gone: 'removes the strip', drop: 'hides one pinned item', push: 'pushes the strip off the screen' }[id];
  test(`kept in view: a step that ${what} ${pass ? 'passes' : 'fails'}`, async () => {
    const r = await keptRun(id);
    assert.equal(r.pass, pass, r.detail);
    assert.match(r.detail, re);
    assert.equal(r.clause, 'FND-21');
  });
}
test('kept in view: a screen with nothing marked always in view and no items named is skipped, never passed', async () => {
  const context = await browser.newContext();
  const page = await context.newPage();
  await page.setContent('<main><p>Nothing marked</p></main>');
  const r = await keptInView(page, [{ name: 'nothing', run: async () => {} }], { root: 'main' });
  await context.close();
  assert.equal(r[0].pass, null);
});

// UX-17 "never before" and CMP-51: a withheld figure is nowhere in the page before the user commits their own.
const blindPage = (where) => `
<body><main><h1>Count the cash</h1><label for="c">Cash counted</label><input id="c">
  ${{ none: '', text: '<p>Expected RM 1,250.00</p>', attribute: '<p data-expected="1250.00">Expected after you count</p>',
      hidden: '<input type="hidden" id="e">', script: '<script>window.state = { expected: 1250.00 + 0, shown: "1250.00" };</' + 'script>',
      notes: '<div class="notes">After the close the screen shows RM 1,250.00</div>' }[where]}
</main></body>`;
for (const [where, pass] of [['none', true], ['text', false], ['attribute', false], ['hidden', false], ['script', false], ['notes', true]]) {
  test(`withheld figure: ${where === 'none' ? 'a page without it passes' : where === 'notes' ? 'a figure only in a part that is not the screen passes' : `a figure in the page's ${where === 'hidden' ? 'hidden field' : where} fails`}`, async () => {
    const context = await browser.newContext();
    const page = await context.newPage();
    await page.setContent(blindPage(where));
    if (where === 'hidden') await page.evaluate(() => { document.getElementById('e').value = '1250.00'; });
    const r = await withheld(page, ['1,250.00'], { ignore: ['.notes'] });
    await context.close();
    assert.equal(r.pass, pass, r.detail);
    assert.equal(r.clause, 'CMP-51');
  });
}
// UI-8 page composition: the plain test page passes every clause at 1440 x 900, and each defect fails the clause it breaks.
const compose = async (defect, variant, opts = {}, viewport = { width: 1440, height: 900 }) => {
  const context = await browser.newContext({ viewport });
  const page = await context.newPage();
  await page.goto(`${server.base}dashboard.html${variant ? `?variant=${variant}` : defect ? `?defect=${defect}` : ''}`);
  const r = await composition(page, { label: defect || variant || 'correct', safety: [], ...opts });
  await context.close();
  return r;
};

test('a page built from cards passes the composition check', async () => {
  const r = await compose('');
  assert.deepEqual(r.filter((x) => !x.pass).map((x) => `${x.clause}: ${x.detail}`), []);
  for (const c of ['LAY-1', 'LAY-2', 'LAY-4', 'LAY-5', 'LAY-6', 'LAY-7', 'LAY-8', 'LAY-11']) assert.ok(r.some((x) => x.clause === c), `a result for ${c}`);
});

for (const [defect, clause] of [
  ['uneven-gap', 'LAY-2'], ['ragged-row', 'LAY-2'], ['report-column', 'LAY-1'], ['no-main', 'LAY-4'], ['no-visual', 'LAY-5'],
  ['text-wall', 'LAY-6'], ['cut-title', 'LAY-6'], ['crowded', 'LAY-7'], ['empty-patch', 'LAY-8'], ['letter-tiles', 'LAY-11'],
  ['gap-16', 'LAY-2'], ['clamp', 'LAY-6'], ['letter-span', 'LAY-11'],
  ['below-fold-wall', 'LAY-6'], ['hidden-tab', 'LAY-5'], ['outside-text', 'LAY-1'], ['figure-icon-only', 'LAY-5'],
  ['unlabelled-chart', 'LAY-5'], ['empty-box', 'LAY-11'],
]) {
  test(`catches "${defect}" as ${clause}`, async () => {
    const r = await compose(defect);
    const hits = r.filter((x) => x.clause === clause);
    assert.ok(hits.some((x) => x.pass === false), `expected ${clause} to fail on ${defect}; got: ${hits.map((x) => x.detail).join(' | ')}`);
  });
}

// layouts the check once refused wrongly, found by the screen test of 17 Nov 2026: each must pass
for (const variant of ['stacked', 'link-stat', 'dense', 'fold', 'weekdays', 'doc-view', 'pad']) {
  test(`accepts the "${variant}" layout`, async () => {
    const r = await compose('', variant);
    assert.deepEqual(r.filter((x) => !x.pass).map((x) => `${x.clause}: ${x.detail}`), []);
  });
}

// LAY-14 (review and spot check of PR 238). Every other test of this page declares that its safety trace names nothing.
for (const [variant, names, words] of [['banner', ['Allergy'], /1 safety rule/], ['notice', ['Allergy'], /1 safety rule/], ['safety-rows', ['Allergy'], /1 safety rule/], ['list-counted', ['Overdue'], /1 safety rule/], ['safety-tab-notice', ['Allergy'], /in every view/]]) {
  test(`LAY-14 accepts "${variant}"`, async () => {
    const r = await compose('', variant, { safety: names });
    // the test page's layout is bent to place the safety item, so only the clauses under test are read
    assert.deepEqual(r.filter((x) => !x.pass && ['LAY-14', 'LAY-1', 'LAY-6'].includes(x.clause)).map((x) => `${x.clause}: ${x.detail}`), []);
    assert.match(r.find((x) => x.clause === 'LAY-14').detail, words);
  });
}
for (const [defect, names, words] of [
  ['safety-below-fold', ['Allergy'], /below the first screen/], ['safety-cut', ['Allergy'], /cut off/], ['safety-no-words', ['Allergy'], /no words/],
  ['safety-untraced', [], /does not name it/], ['safety-missing', ['Allergy', 'Isolation'], /"Isolation" has no element/], ['safety-undeclared', undefined, /were not given/],
  ['notice-dead', ['Allergy'], /leads nowhere/], ['safety-dismiss', ['Allergy'], /dismissed or collapsed/], ['list-uncounted', ['Overdue'], /no notice in its card counts them/], ['list-unsorted', ['Overdue'], /after other items/], ['safety-tab-only', ['Allergy'], /tab "History": "Allergy" is not shown/],
]) {
  test(`catches "${defect}" as LAY-14`, async () => {
    const r = await compose(defect, '', { safety: names });
    const hit = r.find((x) => x.clause === 'LAY-14');
    assert.equal(hit.pass, false, hit.detail); assert.match(hit.detail, words);
  });
}
test('safetyContent runs LAY-14 alone, at a tablet size', async () => {
  const { safetyContent } = await import('../kit/index.mjs');
  const context = await browser.newContext({ viewport: { width: 820, height: 1180 } });
  const page = await context.newPage();
  await page.goto(`${server.base}dashboard.html?variant=banner`);
  const r = await safetyContent(page, { safety: ['Allergy'] });
  assert.equal(r.length, 1); assert.equal(r[0].pass, true, r[0].detail);
  await context.close();
});
test('taskIdentity runs LAY-15 alone, at a phone size', async () => {
  const { taskIdentity } = await import('../kit/index.mjs');
  const context = await browser.newContext({ viewport: { width: 390, height: 844 } });
  const page = await context.newPage();
  await page.goto(`${server.base}dashboard.html?defect=identity-under`);
  const r = await taskIdentity(page);
  assert.equal(r.length, 1); assert.equal(r[0].pass, false, r[0].detail);
  await context.close();
});
// LAY-1: a role alone does not make page furniture, and a table inside a banner is page content
for (const defect of ['status-text', 'banner-table']) {
  test(`catches "${defect}" as LAY-1`, async () => {
    const r = await compose(defect, '', { safety: defect === 'banner-table' ? ['Allergy'] : [] });
    const hit = r.find((x) => x.clause === 'LAY-1');
    assert.equal(hit.pass, false, hit.detail);
  });
}
// LAY-16: clinical narrative shown as the record itself is never cut, even with its full text in a title
test('catches "narrative-cut" as LAY-16', async () => {
  const r = await compose('narrative-cut');
  assert.equal(r.find((x) => x.clause === 'LAY-16').pass, false);
});
test('LAY-16 accepts narrative that wraps in full', async () => {
  const r = await compose('', 'narrative-whole');
  assert.equal(r.find((x) => x.clause === 'LAY-16').pass, true);
});

// LAY-15: on a task about a patient, the identity with two identifiers is in the task's own card, above or beside its button,
// at desktop and at the tablet size where the cards beside it move below
for (const [name, vp] of [['desktop', { width: 1440, height: 900 }], ['tablet', { width: 820, height: 1180 }], ['phone', { width: 390, height: 844 }]]) {
  test(`LAY-15 identity in the task's card passes at ${name}`, async () => {
    const r = await compose('', 'task-identity', { taskScreen: true, aboutPatient: true }, vp);
    const hit = r.find((x) => x.clause === 'LAY-15');
    assert.equal(hit.pass, true, hit.detail);
  });
}
for (const [defect, words] of [['identity-side', /no patient identity/], ['identity-under', /under the task's button/], ['identity-one', /1 identifier/]]) {
  test(`catches "${defect}" as LAY-15`, async () => {
    const r = await compose(defect, '', { taskScreen: true, aboutPatient: true });
    const hit = r.find((x) => x.clause === 'LAY-15');
    assert.equal(hit.pass, false, hit.detail); assert.match(hit.detail, words);
  });
}

// FND-12 in a tile: an icon in a kind tile or avatar is centred; a tile that lost its base class (the screen test of
// 17 Nov 2026) left the icon in its top-left corner
for (const [name, style, off] of [
  ['a centred icon in a tile passes', 'display:grid;place-items:center;width:36px;height:36px', false],
  ['an icon in the corner of its tile is reported', 'display:block;width:36px;height:36px', true],
]) {
  test(`FND-12 tile: ${name}`, async () => {
    const context = await browser.newContext({ viewport: { width: 1440, height: 900 } });
    const page = await context.newPage();
    await page.setContent(`<span class="kind-tile" role="img" aria-label="Kind" style="${style}"><svg width="22" height="22" viewBox="0 0 24 24" style="display:block"><circle cx="12" cy="12" r="8"/></svg></span>`);
    const r = (await measure(page, { touch: false, label: 'tile' })).find((x) => x.clause === 'FND-12');
    assert.equal(r.pass, !off, r.detail);
    await context.close();
  });
}

// FND-7 line height: text at the default 'normal' and running text tighter than 1.5 are reported
for (const [name, style, ok] of [
  ['a set line height passes', 'body{line-height:1.5} h2{line-height:1.25}', true],
  ['the default line height is reported', 'body{line-height:normal}', false],
  ['a paragraph tighter than 1.5 is reported', 'body{line-height:1.5} p{line-height:1.2}', false],
  ['a heading at the running text\'s 1.5 is reported', 'body{line-height:1.5}', false],
]) {
  test(`FND-7 line height: ${name}`, async () => {
    const context = await browser.newContext({ viewport: { width: 1440, height: 900 } });
    const page = await context.newPage();
    await page.setContent(`<style>${style}</style><h2>Heading</h2><p>A paragraph of running text.</p>`);
    const r = (await measure(page, { touch: false, label: 'leading' })).find((x) => x.name.startsWith('line height'));
    assert.equal(r.pass, ok, r.detail);
    await context.close();
  });
}

// FND-8 grouping: a label is at most half as far from its own field as from the field above it
for (const [name, labelGap, fieldGap, ok] of [
  ['a label close to its field passes', 8, 20, true],
  ['a label as far from its field as from the one above is reported', 16, 16, false],
]) {
  test(`FND-8 grouping: ${name}`, async () => {
    const context = await browser.newContext({ viewport: { width: 1440, height: 900 } });
    const page = await context.newPage();
    await page.setContent(`<style>body{line-height:1.5} form{display:grid;gap:${fieldGap}px;width:320px} label{display:block;margin-bottom:${labelGap}px} input{display:block;height:40px}</style>
      <form><div><label for="a">First</label><input id="a"></div><div><label for="b">Second</label><input id="b"></div></form>`);
    const r = (await measure(page, { touch: false, label: 'grouping' })).find((x) => x.clause === 'FND-8');
    assert.equal(r.pass, ok, r.detail);
    await context.close();
  });
}

// a Should the check reports is a warning, not a failure: report() counts it apart and the evidence line names it
test('a Should is reported as a warning, not a failure', async () => {
  const { report, evidenceLine } = await import('../kit/index.mjs');
  const r = await compose('crowded');
  const lay7 = r.find((x) => x.clause === 'LAY-7');
  assert.equal(lay7.pass, false); assert.equal(lay7.level, 'should');
  const log = console.log; console.log = () => {};
  const failures = report(r.filter((x) => x.clause === 'LAY-7'));
  console.log = log;
  assert.equal(failures, 0, 'a warning is not counted as a failure');
  assert.match(evidenceLine(r.filter((x) => x.clause === 'LAY-7')), /warnings on LAY-7/);
});

// a self-declared dense card no longer escapes the upper fill limit: the fill is reported (a Should, so a warning)
test('catches "fake-dense": [data-dense] does not lift the fill limit', async () => {
  const r = await compose('fake-dense');
  const fill = r.find((x) => x.clause === 'LAY-8' && x.level === 'should');
  assert.equal(fill.pass, false, fill.detail);
});

// a card in an empty state is not held to the fill rules; an overview of equal panels passes with its option (LAY-4)
test('accepts the "empty-state" layout', async () => {
  const r = await compose('', 'empty-state');
  assert.deepEqual(r.filter((x) => !x.pass && x.clause === 'LAY-8').map((x) => x.detail), []);
});
test('accepts an overview of equal panels only when it says it is one', async () => {
  assert.equal((await compose('', 'overview')).find((x) => x.clause === 'LAY-4').pass, false, 'equal panels fail by default');
  assert.equal((await compose('', 'overview', { overview: true })).find((x) => x.clause === 'LAY-4').pass, true, 'and pass as an overview');
});

// the shell (CMP-22, FND-16, UX-13), on the baseline's own app shell page: it passes at phone and desktop, and fails when the
// account is doubled, a tab label is too long, or a help contact is hidden on phones (the test of a patient screen, 17 Nov 2026)
const shell = async (w, h, touch, prepare) => {
  const context = await browser.newContext({ viewport: { width: w, height: h }, hasTouch: touch, isMobile: touch });
  const page = await context.newPage();
  await page.goto(`${server.base}../../../sheet/app-shell.html`);
  if (prepare) await page.evaluate(prepare);
  const r = (await measure(page, { touch, label: 'shell' })).filter((x) => ['CMP-22', 'FND-16', 'UX-13'].includes(x.clause));
  await context.close();
  return r;
};
test('the app shell has one account, labels that fit and its help in view, at phone and desktop', async () => {
  for (const [w, h, touch] of [[390, 844, true], [1440, 900, false]]) assert.deepEqual((await shell(w, h, touch)).filter((x) => !x.pass).map((x) => `${x.clause} ${x.detail}`), []);
});
for (const [name, prepare, clause, w, touch] of [
  ['a second account control', () => { const b = document.createElement('button'); b.setAttribute('data-account', ''); b.textContent = 'Me'; document.querySelector('.top-bar__tools').appendChild(b); }, 'CMP-22', 1440, false],
  ['a tab label too long for its tab', () => { document.querySelector('.sidebar .nav-label').textContent = 'A destination with a long name'; }, 'FND-16', 390, true],
  ['a help contact hidden on phones', () => { document.querySelector('.top-bar__tools').insertAdjacentHTML('afterbegin', '<a class="help-chip" href="#" style="display:none">Help</a>'); }, 'UX-13', 390, true],
]) {
  test(`the shell check catches ${name} as ${clause}`, async () => {
    const r = await shell(w, touch ? 844 : 900, touch, prepare);
    assert.equal(r.find((x) => x.clause === clause).pass, false);
  });
}

// ACC-10: a menu opened from the glass top bar shows above the cards below it, and is reported when a card covers it
// (each setup runs in the browser, so it is written out whole)
const withCards = () => { document.querySelector('.content-scroll').innerHTML = '<div class="page-grid">' + '<section class="stat-card span-3" style="min-height: 240px"><b>Card</b></section>'.repeat(4) + '</div>'; };
for (const [name, prepare, pass] of [
  ['the account menu above the cards passes', withCards, true],
  ['the account menu under the cards is reported', () => { document.querySelector('.content-scroll').innerHTML = '<div class="page-grid">' + '<section class="stat-card span-3" style="min-height: 240px"><b>Card</b></section>'.repeat(4) + '</div>'; document.querySelector('.top-bar').style.zIndex = 'auto'; }, false],
]) {
  test(`ACC-10: ${name}`, async () => {
    const context = await browser.newContext({ viewport: { width: 1440, height: 900 } });
    const page = await context.newPage();
    await page.goto(`${server.base}../../../sheet/app-shell.html`);
    await page.evaluate(prepare);
    const r = await popupsOnTop(page, { label: 'shell' });
    assert.equal(r.pass, pass, r.detail);
    await context.close();
  });
}

// LAY-9: on a task screen the task's button is in view; pushed below the first screen, it is reported
test('LAY-9: the task button in view passes, below the first screen it is reported', async () => {
  assert.equal((await compose('', '', { taskScreen: true })).find((x) => x.clause === 'LAY-9').pass, true);
  assert.equal((await compose('task-button-low', '', { taskScreen: true })).find((x) => x.clause === 'LAY-9').pass, false);
});
