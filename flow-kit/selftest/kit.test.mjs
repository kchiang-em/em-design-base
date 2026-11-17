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
import { Journey, parseSteps, parseTarget, checkBudget, WIDTHS, measure } from '../kit/index.mjs';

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
