# flow-kit: browser checks for layout and flow

The guard (`../tools/guard.py`) reads tokens and CSS. It cannot see a layout or a flow. flow-kit drives a product's real screens in a browser and checks the layout and flow clauses that can be measured. A check passes or fails on what the browser shows, not on what the builder reports.

A run's evidence line is what SCP-16 asks a test clause's evidence to name: the test, its result and the date. `guides/CONFORMANCE.md` maps each clause to its check. It cites clause IDs and holds no rules of its own: when a clause changes, the clause changes first, then the kit (as for `../tools/`). Like the rest of this package, it names no product.

## What it checks

| Clause | Check | Function |
|---|---|---|
| UX-2 | A key task's steps, counted as UX-2 defines a step and **observed in the browser**, against the step budget in the product's `ui-tasks.md`; a Keystroke-Level Model time against the target time | `Journey`, `checkBudget` |
| UX-3 | Back returns to the same address, scroll, selection and filter values; reloading the address shows the same view | `backRestores` |
| UX-4 | At least two identifiers are shown in a banner or dialog; look-alike patients differ in more than the name | `identifiers`, `toldApart` |
| UX-5 | A summary opens exactly its items: same number, filter visible, accessible name says where it goes | `countOpensItems` |
| UX-6, UX-11 | An element (main action, patient identity, allergy status) sits inside the first viewport, on every tab | `inFirstViewport`, `onEveryTab` |
| UX-9 | The result updates in place: no reload, the new text appears; reports the time | `updatesInPlace` |
| UX-10 | A task left halfway is found as it was | `draftSurvives` |
| ACC-7 | Each status state has an icon and words, and no two states look the same without colour | `distinctWithoutColour` |
| FND-18, FND-7, ACC-9, FND-12 | The measured browser check (SCP-12): nothing outside the screen or sideways scroll, no text under 13, target sizes by input (touch 44, mouse 24 or spaced), no overlapping targets, and every icon in an icon-only control centred in it (within 1px) | `measure` |
| ACC-10 | Every menu and list a control opens shows above the page: each item is the topmost element at its centre | `popupsOnTop` |
| CMP-22, FND-16, UX-13 | The app shell: one account control in view, every tab label within its tab on one line, a help contact the page carries in view at every width | `measure` |
| FND-15 | The dark theme changes only values: every control has the same borders, rings, edges, shadows, outline and size in both themes, in resting, hover and focus states | `themeParity` |
| SCP-12 | No script errors, every file loads | `watchErrors`, `errorsResult` |
| LAY-1, LAY-2, LAY-4 to LAY-8, LAY-11 (j) | Page composition (a *Should*, LAY-7 and the fill of LAY-8, is reported as WARN: fix it or explain it, SCP-4; each clause's *Checked* line says what is left to the visual review) at 1440 × 900 with the navigation closed: the page is cards, not a column of full-width cards; one gap of 24 across and down and rows (or a stack beside a taller card) lined up; one main card (8 of 12 columns, 1.5 times the next); a visual element in every card; at most 6 label rows and 2 lines of running text per card, nothing cut off with an ellipsis or a line clamp; 3 to 8 cards, at most 4 stat cards and 3 charts; each card's content fill between 15% and 60% and no empty patch of 40% × 25% that is also 240 × 100; no letters in a tile standing for a thing; no empty filled or bordered box (LAY-11 (o)) | `composition` |
| ACC-11 | axe-core WCAG 2.2 AA scan (reported as skipped, never passed, when axe-core is not installed) | `a11y` |

`measure` also checks that an icon in an icon-only control (a navigation rail item, a close button, a row action) is centred in it, within 1px (FND-12). `composition(page, { cards, taskScreen, aboutPatient, overview, patientFacing, tabs, safety })` measures a page at desktop width (UI-8): the first screen for the layout clauses, and every card and every tab panel that holds cards for LAY-1's outside content, LAY-5, LAY-6 and LAY-11 (j). `overview: true` accepts equal panels (LAY-4); `patientFacing: true` drops the floor (UX-13); `tabs: false` skips opening the tabs. `cards` is the selector of the product's cards (default: `.panel`, `.card`, `.stat-card`, `.table-card`, `[data-card]`); `taskScreen: true` drops the floor of three cards for a task screen and lets its main card be 6 of 12 columns (LAY-9, LAY-4), and the record says why. `aboutPatient: true` (with `taskScreen`) checks that the task's own card (the card with its primary button) holds the patient's identity, marked `data-identity`, with at least two identifiers marked `data-identifier`, above or beside the button (LAY-15 (a), UX-4); run it at the tablet and phone sizes as well. `safety` is the list of rule IDs in the screen's safety trace (LAY-14), `[]` when the trace is empty; a call without it fails LAY-14. Each rule needs an element marked `data-lp-safety="<rule>"` (several rules with spaces between), or a notice marked `data-lp-notice="<rule>"` that is a link or button, readable on the first screen in every tab's view; a safety element with a control that dismisses, closes, hides or collapses it fails (LAY-14 (i)); a mark the trace does not name fails; in a `.card-scroll` list safety items come first, and a notice with a number in the same card (in its `.card-more` line) counts those out of view. `safetyContent(page, { safety })` runs LAY-14 alone and `taskIdentity(page)` the identity check of LAY-15 alone, for the tablet and phone widths. Text marked `data-narrative` is never cut (LAY-16 (a)); the LAY-16 result appears only where a screen has such a mark. The marks and the self-test that proves each acceptance example are listed in `../guides/IMPLEMENTATION.md` section 8b. A banner (`.banner`, CMP-14) and the patient banner (`data-patient-banner`) sit on the page background without failing LAY-1; a table inside a banner does fail it. Whether each visual suits its data is the visual review's judgement (SCP-15). `themeParity(page, { setTheme })` compares every kind of control between the light and the dark theme in resting, hover and focus states: borders, rings, edges, shadows, outline, fill and size must be the same, and only colours may differ (FND-15). `setTheme(page, 'light' | 'dark')` switches the product's theme (the default sets and removes `data-theme="dark"` on the root element); transitions are waited for, and controls with an endless animation are skipped.

The widths are in `kit/index.mjs` (`WIDTHS`): phone 320 and 390, touch tablet 820 and desktop 1440, from FND-14, FND-16 and FND-18. The heights are an assumption; a product with its own devices passes its own list.

## How the step count stays honest

A journey declares each user action through `Journey` (`click`, `type`, `press`), and the browser separately reports every real click and key press it receives. If the two counts differ, the script did something the count leaves out, and `finish()` throws rather than report a wrong number. A key press that activates a button counts once, a click on a label (which also clicks its control) counts once, and typing in one field counts once (UX-2). The count never depends on timing: a script clicks far faster than a person, so two real steps can be milliseconds apart. Budgets are never written in a script: they come from `ui-tasks.md`, the same file the guard checks.

The KLM estimate uses the published operator times (`kit/klm.mjs`). It models mouse and keyboard only; for touch, scanning or gloved use, time the task with users (UX-12).

## Using it in a product

Needs Node 18 or later and Playwright. From this folder:

```bash
npm install
```

1. Copy `examples/allergy.flow.mjs` and `examples/run-allergy.mjs` into the product as a starting point. Replace the locators with the product's own, using `getByRole` and the accessible names its specification gives the controls. The script then also checks that those names exist.
2. Write one journey per key task in the product's `ui-tasks.md`, starting at the row's "Starts at".
3. Run it against the product's running screens and its register:

   ```bash
   node run-allergy.mjs https://localhost:3000/ ./ui-tasks.md
   ```

4. Paste the printed evidence line into the screen's row of `ui-conformance.md` (SCP-14). It describes the run in words; no screenshots (SCP-15).

A failing check is fixed in the screen, never in the check (SCP-10). A key task over budget is reported with its reason (SCP-4), and before release it is fixed or accepted in writing (UX-12).

## What it cannot check

Whether a layout suits the task (UX-1), whether the information is in the order the work happens, the visual review (SCP-15), alert fatigue, and how real users do. Those need the visual review, an independent heuristic review and testing with users (UX-12). The kit covers the measurable part, so that those reviews can spend their time on judgement.

Also not measured: a tappable area extended by a pseudo-element or overlay (reported as too small; confirm by hand), and keyboard-only and screen-reader use beyond what axe finds.

## Self-test

```bash
npm run selftest
```

`selftest/fixture/` is a deliberately plain test screen built on `../web/tokens.css` and `components.css`. It is **not an example screen and not a layout to copy** (SCP-8). A test can switch on one defect at a time: banner only on the first tab, banner below the fold, one identifier, colour-only states, reload on save, lost draft, a count that does not match its list, a filter not in the address, Back that resets, a small target, sideways overflow, tiny text, an icon 3px off-centre in its button, a dark theme that drops a control's border. `selftest/fixture/dashboard.html` is a plain page of cards for the composition check, with its own defects: uneven gaps, ragged rows, a column of full-width cards, no main card, a card without a visual, a wall of labels, a cut-off title, too many cards, an empty patch and letter tiles. The self-test proves three things:

- every check passes on the correct fixture;
- each check fails on the defect it claims to find;
- the step count refuses to report when a script acts outside the journey, counts fast clicks one by one, and counts a click on a label once;
- the checks hold when the server is slow (every page delayed by 400 ms).

The worked example shows why a budget needs its start point. "Add a coded allergy" takes 6 steps from the patient banner (open, type, choose the coded match, reaction, severity, save), so a budget of 5 from the banner cannot hold one control per field. The fixture's register therefore counts it from the open entry form (5 steps), and opening the form is its own task (1 step). A journey reaches its row's start point in an uncounted `setup` before `start()`.

Run the allergy example alone with `npm run example`.
