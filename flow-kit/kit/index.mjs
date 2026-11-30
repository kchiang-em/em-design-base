// flow-kit: browser checks for the layout and flow clauses of the UI policies. Import from here.

import { readFileSync } from 'node:fs';
import { createRequire } from 'node:module';
import { ensureFonts } from './fonts.mjs';

export { Journey } from './journey.mjs';
export { OPERATORS, seconds as klmSeconds } from './klm.mjs';
export { findRegister, readRegister, checkBudget, parseSteps, parseTarget } from './budget.mjs';
export { inFirstViewport, onEveryTab, identifiers, toldApart, distinctWithoutColour, backRestores, countOpensItems, draftSurvives, updatesInPlace, snapshot, settle } from './invariants.mjs';
export { measure, themeParity, watchErrors, errorsResult } from './measured.mjs';
export { layoutPlan, safetyOnFirstScreen, noticeLeads, shortScreen, mainActionOf, focusNotHidden, neutralPointer, keptInView, withheld, screenUse, REFERENCE_SCREEN, BETWEEN_SIZES, SHORT_SIZES, MAIN_ZONE } from './layout.mjs';
export { largeText, setTextSize } from './large-text.mjs';
export { ensureFonts, FONTS, FONT_DIR, TYPEFACE, TYPEFACES, LAUNCH_OPTIONS } from './fonts.mjs';
export { composition, safetyContent, taskIdentity, CARDS, FURNITURE } from './composition.mjs';
export { popupsOnTop } from './popups.mjs';

/**
 * The widths of the browser check (SCP-12): phone, touch tablet, desktop, plus the narrowest phone FND-18 names (320).
 * The widths come from FND-14, FND-16 and FND-18 (phones from 320, tablets from 768). The heights are common device
 * sizes, an assumption [ASM]: a product with its own device list (for example a bedside terminal) passes its own.
 * `touch` sets the target size for ACC-9 and opens the context with touch input.
 */
export const WIDTHS = [
  { label: 'phone 320', width: 320, height: 568, touch: true },
  { label: 'phone 390', width: 390, height: 844, touch: true },
  { label: 'touch tablet 820', width: 820, height: 1180, touch: true },
  { label: 'desktop 1440', width: 1440, height: 900, touch: false },
];

/** Open a fresh browser context for one width. */
export async function contextFor(browser, w, options = {}) {
  ensureFonts();   // the typefaces from flow-kit's own pinned packages (kit/fonts.mjs)
  return browser.newContext({ viewport: { width: w.width, height: w.height }, hasTouch: w.touch, ...options });
}

/**
 * WCAG 2.2 AA scan with axe-core (ACC-11), when it is installed. A skipped scan is reported as skipped, never as a pass.
 * axe finds about a third to a half of WCAG problems; the keyboard and screen-reader checks stay manual.
 */
export async function a11y(page, { label = '', tags = ['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa', 'wcag22aa'] } = {}) {
  const name = `WCAG 2.2 AA automated scan${label ? ` at ${label}` : ''}`;
  let src;
  try {
    src = readFileSync(createRequire(import.meta.url).resolve('axe-core/axe.min.js'), 'utf8');
  } catch {
    return { clause: 'ACC-11', name, pass: null, detail: 'skipped: axe-core is not installed (run npm install in flow-kit)' };
  }
  await page.addScriptTag({ content: src });
  const v = await page.evaluate(async (tags) => {
    const r = await window.axe.run(document, { runOnly: { type: 'tag', values: tags } });
    return r.violations.map((x) => `${x.id} (${x.impact}, ${x.nodes.length})`);
  }, tags);
  return { clause: 'ACC-11', name, pass: !v.length, detail: v.length ? v.join(', ') : 'no violations found by axe' };
}

/**
 * Print results grouped by clause and return the failure count. A result with pass === null is skipped, which is
 * reported and is not a pass (AGENTS.md: a check that could not be done is not a pass).
 */
export function report(results, { title = 'flow-kit' } = {}) {
  const flat = results.flat();
  const failed = flat.filter((r) => r.pass === false && r.level !== 'should');
  const warned = flat.filter((r) => r.pass === false && r.level === 'should');   // a Should the check reports: fix or explain (SCP-4)
  const skipped = flat.filter((r) => r.pass === null);
  console.log(`\n${title}`);
  for (const r of flat) {
    const tag = r.pass === null ? 'SKIP' : r.pass ? 'PASS' : r.level === 'should' ? 'WARN' : 'FAIL';
    console.log(`${tag}  [${r.clause}] ${r.name}: ${r.detail}`);
  }
  const clauses = [...new Set(flat.map((r) => r.clause))].sort();
  console.log(`\n${failed.length ? 'FAIL' : 'PASS'}: ${flat.length - failed.length - warned.length - skipped.length} passed, ${failed.length} failed, ${warned.length} warned, ${skipped.length} skipped. Clauses: ${clauses.join(', ')}`);
  // the failures again after the summary, so the tail of a long log names them (20 Nov 2026)
  for (const r of failed) console.log(`FAILED  [${r.clause}] ${r.name}: ${r.detail}`);
  return failed.length;
}

/** One line of evidence for the conformance record (SCP-14), in words, no images (SCP-15). */
export function evidenceLine(results, { date = new Date().toISOString().slice(0, 10), widths = WIDTHS } = {}) {
  const flat = results.flat();
  const failed = flat.filter((r) => r.pass === false && r.level !== 'should').map((r) => r.clause);
  const warned = flat.filter((r) => r.pass === false && r.level === 'should').map((r) => r.clause);
  const skipped = flat.filter((r) => r.pass === null).map((r) => r.clause);
  const clauses = [...new Set(flat.map((r) => r.clause))].sort().join(', ');
  return `flow-kit ${date}: ${clauses} at ${widths.map((w) => w.width).join(', ')}; ${failed.length ? `FAIL on ${[...new Set(failed)].join(', ')}` : 'all passed'}${warned.length ? `; warnings on ${[...new Set(warned)].join(', ')}` : ''}${skipped.length ? `; skipped ${[...new Set(skipped)].join(', ')}` : ''}`;
}
