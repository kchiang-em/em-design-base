// Worked example: the allergy key tasks, checked end to end. A product copies this file, points `base` at its own
// screens, replaces the locators with its own (keep getByRole and the accessible names its spec gives the controls),
// and points `register` at its own ui-tasks.md. Budgets are never written here: they come from the register (UX-2).
//
// What it checks:
//   UX-2   each allergy key task: steps counted as UX-2 defines them, observed in the browser, KLM time estimated
//   UX-11  allergy status in the first viewport on every tab, at every width
//   UX-4   two identifiers in the banner and in the entry dialog; look-alike patients told apart in the list
//   UX-6   the main action ("Add allergy") visible without scrolling
//   ACC-7  the three allergy states differ by icon and words, not by colour alone
//   UX-9   saving updates the banner in place
//   UX-10  leaving the entry dialog halfway keeps what was entered
//   UX-5   the "not recorded" count opens exactly those patients, with the filter visible
//   UX-3   Back keeps the list's search and scroll; the address holds the search
//   FND-18, FND-7, ACC-9, FND-12, SCP-12  the measured browser check at every width
//   FND-15 the dark theme changes only values: every control has the same borders, rings, shadows and size in both themes
//   ACC-11 axe-core WCAG 2.2 AA scan (skipped, not passed, when axe-core is not installed)

import {
  Journey, checkBudget, WIDTHS, contextFor, a11y, measure, themeParity, largeText, watchErrors, errorsResult,
  inFirstViewport, onEveryTab, identifiers, toldApart, distinctWithoutColour, backRestores,
  countOpensItems, draftSurvives, updatesInPlace,
} from '../kit/index.mjs';

const NOT_RECORDED = 'T-0007'; // a patient whose allergy status is not recorded
const IDS = ['[data-id=name]', '[data-id=mrn]', '[data-id=dob]'];

/** The controls, by role and accessible name. A product replaces these with its own. */
const ui = (page) => ({
  banner: page.getByRole('region', { name: 'Patient banner' }),
  status: page.locator('#allergy-status'),
  add: page.getByRole('button', { name: 'Add allergy', exact: true }),
  nka: page.getByRole('button', { name: 'No known allergies', exact: true }),
  record: page.getByRole('button', { name: 'Record', exact: true }),
  dialog: page.getByRole('dialog', { name: /Add allergy/ }),
  substance: page.getByRole('combobox', { name: 'Substance' }),
  option: (name) => page.getByRole('option', { name, exact: true }),
  radio: (name) => page.getByRole('radio', { name, exact: true }),
  save: page.getByRole('button', { name: 'Save', exact: true }),
  tabs: page.getByRole('tablist', { name: 'Patient record' }),
});

async function newPage(browser, w, defects) {
  const context = await contextFor(browser, w);
  await context.addInitScript((d) => { window.FLOWKIT_DEFECTS = d; }, defects);
  const page = await context.newPage();
  return { context, page };
}

/** The key tasks, each in a fresh context so earlier tasks leave no state. Mouse and keyboard, desktop width. */
const JOURNEYS = [
  { task: 'Read allergy status', run: async () => {} },
  { task: 'Open allergy entries', run: async (j, u) => { await j.click(u.status, 'Open the allergy status'); } },
  { task: 'Record no known allergies', run: async (j, u) => {
    await j.click(u.nka, 'Choose "No known allergies"');
    await j.click(u.record, 'Confirm');
  } },
  { task: 'Open the allergy entry form', run: async (j, u) => { await j.click(u.add, 'Open "Add allergy" in the banner'); } },
  // Counted from the open form: its register row starts at "Allergy entry form, open".
  { task: 'Add a coded allergy', setup: async (u) => { await u.add.click(); }, run: async (j, u) => {
    await j.type(u.substance, 'peni', 'Type the substance');
    await j.click(u.option('Penicillin'), 'Choose the coded match');
    await j.click(u.radio('Anaphylaxis'), 'Choose the reaction');
    await j.click(u.radio('Severe'), 'Choose the severity');
    await j.click(u.save, 'Save', { think: false });
  } },
];

export async function journeys({ browser, base, register, defects = [] }) {
  const desktop = WIDTHS.find((w) => !w.touch);
  const out = [];
  for (const { task, setup, run } of JOURNEYS) {
    const { context, page } = await newPage(browser, desktop, defects);
    const j = await Journey.attach(page, { task });
    await page.goto(`${base}patient.html?id=${NOT_RECORDED}`);
    if (setup) await setup(ui(page)); // brings the screen to the task's start point; not counted
    await j.start();
    await run(j, ui(page));
    out.push(checkBudget(await j.finish(), register));
    await context.close();
  }
  return out;
}

/** Checks that depend on the width: measured browser check, wayfinding at the top, identifiers. */
export async function perWidth({ browser, base, defects = [], widths = WIDTHS, axe = true, ignore = [] }) {
  const out = [];
  for (const w of widths) {
    const { context, page } = await newPage(browser, w, defects);
    const errors = watchErrors(page, { ignore });
    await page.goto(`${base}patient.html?id=${NOT_RECORDED}`);
    const u = ui(page);
    out.push(...(await onEveryTab(page, u.tabs, (p) => inFirstViewport(p, u.status, { clause: 'UX-11', name: `allergy status at ${w.label}` }))));
    await u.tabs.getByRole('tab').first().click();
    out.push(await inFirstViewport(page, u.add, { clause: 'UX-6', name: `"Add allergy" at ${w.label}` }));
    out.push(await identifiers(page.locator('body'), IDS.map((s) => `#patient-banner ${s}`), { name: `banner identifiers at ${w.label}` }));
    out.push(...(await measure(page, { touch: w.touch, label: `${w.label}, patient` })));
    if (!w.touch || w.label === 'phone 390') out.push(await themeParity(page, { label: `${w.label}, patient` }));
    if (!w.touch || w.label === 'phone 390') out.push(...(await largeText(page, { touch: w.touch, label: `${w.label}, patient` })));   // FND-7, ACC-11: the user's text size at 200%
    await page.goto(`${base}ward.html`);
    out.push(...(await measure(page, { touch: w.touch, label: `${w.label}, ward list` })));
    out.push(errorsResult(errors, w.label));
    if (axe && !w.touch) {
      await page.goto(`${base}patient.html?id=${NOT_RECORDED}`);
      out.push(await a11y(page, { label: `${w.label}, patient` }));
      await page.goto(`${base}ward.html`);
      out.push(await a11y(page, { label: `${w.label}, ward list` }));
    }
    await context.close();
  }
  return out;
}

/** Flow checks that do not depend on the width, run once at desktop width. */
export async function flows({ browser, base, defects = [] }) {
  const desktop = WIDTHS.find((w) => !w.touch);
  const out = [];
  const patientURL = `${base}patient.html?id=${NOT_RECORDED}`;
  const fresh = async () => newPage(browser, desktop, defects);

  // ACC-7: the three allergy states
  {
    const { context, page } = await fresh();
    await page.goto(patientURL);
    const set = (v) => async () => { await page.evaluate(([k, v]) => sessionStorage.setItem(k, JSON.stringify(v)), [`allergy:${NOT_RECORDED}`, v]); await page.reload(); };
    out.push(await distinctWithoutColour([
      { label: 'not recorded', show: set({ status: 'none', entries: [], date: '2026-11-14' }), locator: page.locator('#allergy-status') },
      { label: 'no known allergies', show: set({ status: 'nka', entries: [], date: '2026-11-14' }), locator: page.locator('#allergy-status') },
      { label: 'allergies listed', show: set({ status: 'list', entries: [{ substance: 'Penicillin', reaction: 'Rash', severity: 'Mild' }], date: '2026-11-14' }), locator: page.locator('#allergy-status') },
    ], { name: 'allergy states' }));
    await context.close();
  }

  // UX-4 in the dialog, UX-10 draft, UX-9 save in place
  {
    const { context, page } = await fresh();
    await page.goto(patientURL);
    const u = ui(page);
    await u.add.click();
    out.push(await identifiers(u.dialog, ['#entry-title', '[data-id=mrn]', '[data-id=dob]'], { name: 'entry dialog identifiers (title holds the name)' }));
    out.push(await draftSurvives(page, {
      name: 'allergy entry left halfway',
      fill: async () => {
        await u.substance.pressSequentially('peni');
        await u.option('Penicillin').click();
        await u.radio('Anaphylaxis').click();
        return { substance: 'Penicillin', reaction: 'Anaphylaxis' };
      },
      leave: async (p) => { await p.goto(`${base}ward.html`); },
      // reopen the patient from scratch, as a nurse does after an interruption (Back could serve a cached page)
      back: async (p) => { await p.goto(patientURL); },
      read: async (p) => ({
        substance: (await u.dialog.isVisible()) ? await u.substance.inputValue() : '',
        reaction: (await u.dialog.isVisible()) ? await p.locator('#reaction [aria-checked="true"]').innerText().catch(() => '') : '',
      }),
    }));
    if (!(await u.dialog.isVisible())) { await u.add.click(); await u.substance.pressSequentially('peni'); await u.option('Penicillin').click(); await u.radio('Anaphylaxis').click(); }
    await u.radio('Severe').click();
    out.push(await updatesInPlace(page, { name: 'banner after Save', act: async () => u.save.click(), target: page.locator('#allergy-status'), text: 'Penicillin' }));
    await context.close();
  }

  // UX-5, UX-4 look-alikes, UX-3 on the ward list
  {
    const { context, page } = await fresh();
    await page.goto(`${base}ward.html`);
    out.push(await countOpensItems(page, {
      name: '"Allergies not recorded" count',
      summary: page.locator('#not-recorded'),
      items: page.locator('#list [data-patient]'),
      filter: page.getByRole('link', { name: /Remove filter/ }),
    }));
    await page.goto(`${base}ward.html`);
    await page.getByRole('searchbox', { name: 'Search patients' }).fill('Amira');
    out.push(await toldApart(page.locator('[data-patient="T-0007"]'), page.locator('[data-patient="T-0017"]'), IDS, { name: 'look-alike patients in the list' }));
    out.push(...(await backRestores(page, {
      name: 'ward list',
      prepare: async (p) => {
        await p.goto(`${base}ward.html`);
        await p.getByRole('searchbox', { name: 'Search patients' }).pressSequentially('Test');
        await p.evaluate(() => window.scrollTo(0, 400));
      },
      open: async (p) => { await p.locator('#list [data-patient]').nth(12).click(); },
    })));
    await context.close();
  }
  return out;
}

export async function allergyChecks(opts) {
  return [...(await journeys(opts)), ...(await perWidth(opts)), ...(await flows(opts))];
}
