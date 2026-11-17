// Flow invariants: generic browser checks for UI-7 clauses that the guard cannot see.
// Each function returns { clause, name, pass, detail } instead of throwing, so one run reports every result.
// The product supplies the locators (prefer getByRole with the accessible name the spec gives the control), so the
// same checks run on any product. Nothing here names a product or a screen.

const ok = (clause, name, pass, detail) => ({ clause, name, pass: !!pass, detail });

async function top(page) {
  await page.evaluate(() => window.scrollTo(0, 0));
}

/**
 * UX-11 (identity and critical alerts at the top, without scrolling) and UX-6 (main action visible without scrolling):
 * the element is visible and wholly inside the first viewport.
 */
export async function inFirstViewport(page, locator, { clause = 'UX-11', name = 'element' } = {}) {
  await top(page);
  const vp = page.viewportSize();
  if (!(await locator.first().isVisible())) return ok(clause, name, false, `not visible at ${vp.width}×${vp.height}`);
  const b = await locator.first().boundingBox();
  const inside = b && b.y >= 0 && b.x >= 0 && b.y + b.height <= vp.height + 0.5 && b.x + b.width <= vp.width + 0.5;
  return ok(clause, name, inside, `${inside ? 'inside' : 'outside'} the first ${vp.width}×${vp.height} viewport (top ${Math.round(b.y)}, bottom ${Math.round(b.y + b.height)})`);
}

/** Run a check on every tab of a tab list (UX-11: "on every tab and step"). Returns one result per tab. */
export async function onEveryTab(page, tablist, check) {
  const tabs = tablist.getByRole('tab');
  const n = await tabs.count();
  const out = [];
  for (let i = 0; i < n; i++) {
    const tab = tabs.nth(i);
    const label = (await tab.innerText()).trim();
    await tab.click();
    const r = await check(page);
    out.push({ ...r, name: `${r.name}, tab "${label}"` });
  }
  return out;
}

/**
 * UX-4: a screen or dialog that acts for one patient shows at least `min` identifiers, each visible and not empty.
 * `identifiers` are locators inside `scope` (for example the name and the record number).
 */
export async function identifiers(scope, identifierLocators, { min = 2, name = 'patient identifiers' } = {}) {
  const shown = [];
  for (const loc of identifierLocators) {
    const l = scope.locator(loc).first();
    if ((await l.count()) && (await l.isVisible()) && (await l.innerText()).trim()) shown.push((await l.innerText()).trim());
  }
  return ok('UX-4', name, shown.length >= min, `${shown.length} of ${min} identifiers shown${shown.length ? `: ${shown.join(' · ')}` : ''}`);
}

/** UX-4: two look-alike patients are visibly told apart: their identifiers differ in more than the name. */
export async function toldApart(rowA, rowB, identifierSelectors, { name = 'look-alike patients' } = {}) {
  const read = async (row) => Promise.all(identifierSelectors.map(async (s) => {
    const l = row.locator(s).first();
    return (await l.count()) && (await l.isVisible()) ? (await l.innerText()).trim() : '';
  }));
  const [a, b] = [await read(rowA), await read(rowB)];
  const differ = a.slice(1).some((v, i) => v && b[i + 1] && v !== b[i + 1]);
  return ok('UX-4', name, differ, `A: ${a.join(' · ') || '(none)'} | B: ${b.join(' · ') || '(none)'}`);
}

/**
 * ACC-7 (and the three distinct allergy states a spec may ask for): each state carries text and an icon, and no two
 * states look the same once colour is removed. `states` is [{ label, show: async () => {}, locator }].
 */
export async function distinctWithoutColour(states, { name = 'status states' } = {}) {
  const sigs = [];
  for (const s of states) {
    await s.show();
    const sig = await s.locator.first().evaluate((el) => {
      const text = el.innerText.replace(/\s+/g, ' ').trim();
      const icon = [...el.querySelectorAll('svg, img')].map((i) =>
        i.getAttribute('data-icon') || i.getAttribute('aria-label') || i.getAttribute('alt') || i.querySelector('title')?.textContent || 'icon').join('+');
      return { text, icon };
    });
    sigs.push({ label: s.label, ...sig });
  }
  const missing = sigs.filter((s) => !s.text || !s.icon).map((s) => s.label);
  const keys = sigs.map((s) => `${s.icon}|${s.text}`);
  const clash = keys.length !== new Set(keys).size;
  const pass = !missing.length && !clash;
  return ok('ACC-7', name, pass, pass
    ? `${sigs.length} states, each with an icon and words, all different without colour`
    : `${missing.length ? `no icon or no words: ${missing.join(', ')}` : ''}${missing.length && clash ? '; ' : ''}${clash ? 'two states read the same without colour' : ''}`);
}

/** What "the place" is for UX-3: address, scroll, selection and the values of filter fields. */
export async function snapshot(page) {
  return page.evaluate(() => ({
    address: location.pathname + location.search + location.hash,
    scrollY: Math.round(window.scrollY),
    selected: [...document.querySelectorAll('[aria-selected="true"], [aria-current]:not([aria-current="false"])')]
      .map((e) => e.textContent.trim()).sort(),
    fields: [...document.querySelectorAll('input, select, textarea')]
      .filter((e) => !['hidden', 'password'].includes(e.type) && !e.closest('[role="dialog"], [role="alertdialog"]'))
      .map((e) => [e.name || e.id || e.getAttribute('aria-label') || '', e.type === 'checkbox' ? e.checked : e.value]),
  }));
}

/**
 * Wait until a navigation started by a click has finished and the screen has stopped changing: the address, scroll,
 * selection and fields read the same twice in a row. Fixed waits race under load; this does not.
 */
export async function settle(page, { from, timeout = 3000 } = {}) {
  if (from !== undefined) await page.waitForURL((u) => u.toString() !== from, { timeout }).catch(() => {}); // no navigation: the view changed in place
  await page.waitForLoadState('load').catch(() => {});
  let last = null;
  const end = Date.now() + timeout;
  while (Date.now() < end) {
    const now = JSON.stringify(await snapshot(page).catch(() => null));
    if (now !== 'null' && now === last) return;
    last = now;
    await page.waitForTimeout(80);
  }
}

function sameplace(a, b) {
  const diffs = [];
  if (a.address !== b.address) diffs.push(`address ${a.address} → ${b.address}`);
  if (Math.abs(a.scrollY - b.scrollY) > 4) diffs.push(`scroll ${a.scrollY} → ${b.scrollY}`);
  if (JSON.stringify(a.selected) !== JSON.stringify(b.selected)) diffs.push('selection changed');
  if (JSON.stringify(a.fields) !== JSON.stringify(b.fields)) diffs.push('filter values changed');
  return diffs;
}

/**
 * UX-3: Back returns to the exact previous place. `prepare` sets filters, scroll and selection; `open` leaves for an item.
 * With `reload: true` it also checks that reloading the address restores the same place (its own address).
 */
export async function backRestores(page, { prepare, open, reload = true, name = 'list' }) {
  await prepare(page);
  await settle(page);
  const before = await snapshot(page);
  const at = page.url();
  await open(page);
  await settle(page, { from: at });
  await page.goBack();
  await settle(page);
  const back = await snapshot(page);
  const out = [];
  const d1 = sameplace(before, back);
  out.push(ok('UX-3', `${name}: Back keeps the place`, !d1.length, d1.length ? d1.join('; ') : `same address, scroll ${back.scrollY}, selection and filters`));
  if (reload) {
    await page.reload();
    await settle(page);
    const again = await snapshot(page);
    const d2 = sameplace({ ...before, scrollY: again.scrollY }, again); // reload is about state in the address, not scroll
    out.push(ok('UX-3', `${name}: the address holds the view`, !d2.length, d2.length ? d2.join('; ') : 'reload shows the same filters and selection'));
  }
  return out;
}

/**
 * UX-5: a summary that refers to items opens those exact items in one step: the list shows the same number, the filter
 * that produced it is visible, and the summary's accessible name says where it goes.
 */
export async function countOpensItems(page, { summary, items, filter, name = 'summary' }) {
  const label = await summary.evaluate((el) => (el.getAttribute('aria-label') || el.innerText).replace(/\s+/g, ' ').trim());
  const shown = Number((await summary.innerText()).match(/\d+/)?.[0]);
  const named = /\d/.test(label) && /[a-z]{3,}/i.test(label.replace(/\d+/g, ''));
  const at = page.url();
  await summary.click();
  await settle(page, { from: at });
  const listed = await items.count();
  const filterShown = filter ? await filter.first().isVisible() : false;
  const pass = shown === listed && filterShown && named;
  const why = [];
  if (shown !== listed) why.push(`summary says ${shown}, list shows ${listed}`);
  if (!filterShown) why.push('the filter that produced the list is not visible');
  if (!named) why.push(`accessible name "${label}" does not say where it goes`);
  return ok('UX-5', name, pass, pass ? `${shown} in the summary, ${listed} in the list, filter visible, named "${label}"` : why.join('; '));
}

/**
 * UX-10 and UX-7: leaving a task and coming back finds it as it was. `fill` enters values, `leave` goes elsewhere,
 * `back` returns, `read` returns the values now shown; they must equal what `fill` returned.
 */
export async function draftSurvives(page, { fill, leave, back, read, name = 'draft' }) {
  const entered = await fill(page);
  await leave(page);
  await back(page);
  const now = await read(page);
  const same = JSON.stringify(entered) === JSON.stringify(now);
  return ok('UX-10', name, same, same ? `kept after leaving: ${JSON.stringify(now)}` : `entered ${JSON.stringify(entered)}, found ${JSON.stringify(now)}`);
}

/**
 * UX-9: the result shows where the user is looking, in place: no page reload, and the target shows the new text.
 * Reports the time to the visible result (more than about 1 s needs a progress indicator).
 */
export async function updatesInPlace(page, { act, target, text, name = 'result', timeout = 5000 }) {
  await page.evaluate(() => { window.__flowkitMark = 1; });
  const t0 = Date.now();
  await act(page);
  let shown = true;
  try { await target.filter({ hasText: text }).first().waitFor({ state: 'visible', timeout }); } catch { shown = false; }
  const ms = Date.now() - t0;
  const same = await page.evaluate(() => window.__flowkitMark === 1).catch(() => false);
  const why = [];
  if (!same) why.push('the page reloaded');
  if (!shown) why.push(`"${text}" did not appear`);
  return ok('UX-9', name, same && shown, why.length ? why.join('; ') : `updated in place after ${ms} ms${ms > 1000 ? ' (over 1 s: needs a progress indicator)' : ''}`);
}
