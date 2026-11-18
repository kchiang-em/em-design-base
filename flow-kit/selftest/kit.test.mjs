// flow-kit self-test: a checker is only trusted if it is shown to fail on the defect it claims to find.
// Each check runs on the correct fixture (it must pass) and on a fixture with one defect switched on (it must fail).
// Run: npm run selftest (from flow-kit/, after npm install).

import { test, before, after } from 'node:test';
import assert from 'node:assert/strict';
import { writeFileSync, mkdtempSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { chromium } from 'playwright';
import { serve } from './server.mjs';
import { journeys, perWidth, flows } from '../examples/allergy.flow.mjs';
import { Journey, parseSteps, parseTarget, checkBudget, WIDTHS, measure, composition, popupsOnTop } from '../kit/index.mjs';

const register = fileURLToPath(new URL('./ui-tasks.md', import.meta.url));
const IGNORE = [{ pattern: /\/web\/fonts\//, reason: 'baseline font files, not shipped with the package' }];
const PHONE = WIDTHS.filter((w) => w.label === 'phone 390');
let browser;
let server;

before(async () => { browser = await chromium.launch(); server = await serve(); });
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
