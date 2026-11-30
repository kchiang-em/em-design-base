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
| FND-21, UX-17 | The layout plan at the reference screen: every mark of the plan is known; a safety element is always in view or first screen, never one tap away, and names its rule; what is always in view is wholly on the first screen and still there when every scrolling part is scrolled to its end; what is first screen is on it when the screen opens; a label within 400 of its value; lines of running text within 90 characters | `layoutPlan` |
| FND-21, UX-17 | At every width of the browser check: every element with a safety rule is on the first screen when the screen opens, not covered by a part held over the page, or a notice of it is wholly in view and is a link to it | `safetyOnFirstScreen` |
| UX-6, ACC-11 | At every width: no control that takes the keyboard focus is wholly hidden behind a part held over the page (the standing action at the foot, a banner, a tab bar) | `focusNotHidden` |
| FND-21, CMP-50 | After each filter, search, sort or collapsed part the product passes as a step, what was always in view is still wholly in view, and no pinned item has gone | `keptInView` |
| UX-17, CMP-51 | A figure withheld until the user commits their own is nowhere in the page: text, attributes, fields, scripts | `withheld` |
| FND-21 | The share of the first screen in use and the controls in view: a number for the record, with no pass mark | `screenUse` |
| UX-9 | The result updates in place: no reload, the new text appears; reports the time | `updatesInPlace` |
| UX-10 | A task left halfway is found as it was | `draftSurvives` |
| ACC-7 | Each status state has an icon and words, and no two states look the same without colour | `distinctWithoutColour` |
| FND-18, FND-7, FND-8, ACC-9, FND-12 | The measured browser check (SCP-12): nothing outside the screen or sideways scroll, no text under 13, no text at the default line height and no paragraph or list item under 1.5, each label above a field at most half as far from it as from the field above, target sizes by input (touch 44, mouse 24 or spaced), no overlapping targets, and every icon in an icon-only control centred in it (within 1px) | `measure` |
| FND-7, ACC-11 | Text at 200%: with the browser's own text size set to 32 (not page zoom), all text grows, nothing is cut off or runs out of its control (a one-line label with an ellipsis is allowed), and every `measure` check holds; a phone tab label cut with an ellipsis is a warning (FND-16) | `largeText`, `setTextSize` |
| ACC-10 | Every menu and list a control opens shows above the page: each item is the topmost element at its centre | `popupsOnTop` |
| CMP-22, FND-16, UX-13 | The app shell: one account control in view, every tab label within its tab on one line, a help contact the page carries in view at every width | `measure` |
| FND-15 | The dark theme changes only values: every control has the same borders, rings, edges, shadows, outline and size in both themes, in resting, hover and focus states | `themeParity` |
| SCP-12 | No script errors, every file loads | `watchErrors`, `errorsResult` |
| LAY-1, LAY-2, LAY-4 to LAY-8, LAY-11 (j) | Page composition (a *Should*, LAY-7 and the fill of LAY-8, is reported as WARN: fix it or explain it, SCP-4; each clause's *Checked* line says what is left to the visual review) at 1440 × 900 with the navigation closed: the page is cards, not a column of full-width cards; one gap of 24 across and down and rows (or a stack beside a taller card) lined up; one main card (8 of 12 columns, 1.5 times the next); a visual element in every card; at most 6 label rows and 2 lines of running text per card, nothing cut off with an ellipsis or a line clamp; 3 to 8 cards, at most 4 stat cards and 3 charts; each card's content fill between 15% and 60% and no empty patch of 40% × 25% that is also 240 × 100; no letters in a tile standing for a thing; no empty filled or bordered box (LAY-11 (o)) | `composition` |
| ACC-11 | axe-core WCAG 2.2 AA scan (reported as skipped, never passed, when axe-core is not installed) | `a11y` |

`measure` also checks that an icon in an icon-only control (a navigation rail item, a close button, a row action) is centred in it, within 1px (FND-12). `composition(page, { cards, taskScreen, aboutPatient, overview, patientFacing, tabs, safety })` measures a page at desktop width (UI-8): the first screen for the layout clauses, and every card and every tab panel that holds cards for LAY-1's outside content, LAY-5, LAY-6 and LAY-11 (j). `overview: true` accepts equal panels (LAY-4); `patientFacing: true` drops the floor (UX-13); `tabs: false` skips opening the tabs. `cards` is the selector of the product's cards (default: `.panel`, `.card`, `.stat-card`, `.table-card`, `[data-card]`); `taskScreen: true` drops the floor of three cards for a task screen and lets its main card be 6 of 12 columns (LAY-9, LAY-4), and the record says why. `aboutPatient: true` (with `taskScreen`) checks that the task's own card (the card with its primary button) holds the patient's identity, marked `data-identity`, with at least two identifiers marked `data-identifier`, above or beside the button (LAY-15 (a), UX-4); run it at the tablet and phone sizes as well. `safety` is the list of rule IDs in the screen's safety trace (LAY-14), `[]` when the trace is empty; a call without it fails LAY-14. Each rule needs an element marked `data-lp-safety="<rule>"` (several rules with spaces between), or a notice marked `data-lp-notice="<rule>"` that is a link or button, readable on the first screen in every tab's view; a safety element with a control that dismisses, closes, hides or collapses it fails (LAY-14 (i)); a mark the trace does not name fails; in a `.card-scroll` list safety items come first, and a notice with a number in the same card (in its `.card-more` line) counts those out of view. `safetyContent(page, { safety })` runs LAY-14 alone and `taskIdentity(page)` the identity check of LAY-15 alone, for the tablet and phone widths. Text marked `data-narrative` is never cut (LAY-16 (a)); the LAY-16 result appears only where a screen has such a mark. The marks and the self-test that proves each acceptance example are listed in `../guides/IMPLEMENTATION.md` section 8b. A banner (`.banner`, CMP-14) and the patient banner (`data-patient-banner`) sit on the page background without failing LAY-1; a table inside a banner does fail it. Whether each visual suits its data is the visual review's judgement (SCP-15). `themeParity(page, { setTheme })` compares every kind of control between the light and the dark theme in resting, hover and focus states: borders, rings, edges, shadows, outline, fill and size must be the same, and only colours may differ (FND-15). `setTheme(page, 'light' | 'dark')` switches the product's theme (the default sets and removes `data-theme="dark"` on the root element); transitions are waited for, and controls with an endless animation are skipped.

The widths are in `kit/index.mjs` (`WIDTHS`): phone 320 and 390, touch tablet 820 and desktop 1440, from FND-14, FND-16 and FND-18. The heights are an assumption; a product with its own devices passes its own list.

## The layout plan check (FND-21, UX-17)

The built screen marks each element of its layout plan with attributes: `data-lp="always"` (always in view), `"first"` (first screen) or `"tap"` (one tap away); `data-lp-safety="<rule ID>"` on an element that carries a safety rule; `data-lp-name` with a few words for the report. `layoutPlan(page, { root, screen, ignore })` reads them at the size the page is open at. Open the page at `REFERENCE_SCREEN` (1366 by 625, about what a browser window filling a 1366 by 768 screen leaves the page), or at the reference screen the product's specification names. The size is the page's own width and height, not the monitor's: a check at 1366 by 768 passes screens whose main action a real 1366 by 768 laptop cuts off. The reference screen is separate from `WIDTHS`, because the widths ask whether the screen fits and the reference screen asks whether the first screen is used.

- A screen with no marks is reported as skipped, never as passed. A skipped screen does not fail the run. UX-17 is Must for a screen that carries a safety rule or belongs to a key task: for such a screen pass `required: true` (`--require-plan`), and a screen with no marks fails.
- An element marked with a safety rule must name it: an empty `data-lp-safety` fails.
- "Still there when everything is scrolled" scrolls every scrolling part to its end, one at a time. A part that holds the screen (`screen`) is scrolled until the end of the screen is in view.
- "In view" means inside the viewport, inside every ancestor that clips, and not covered at its centre.
- An element marked first screen passes with at least 24 of it in view, so a list or a grid that opens at what is current passes without its first row.
- The characters on a line are its width over the average width of a character in that element, so the count does not depend on the typeface.
- `screenUse` returns numbers, not a result. A pass mark for how full a screen is would reward filling it (FND-21).

The reference screen is where the whole plan is checked. `layoutPlan` also fails an element with a safety rule that begins after the main zone (UX-17: above or beside the main content, or held in view inside it). It finds the main zone by `zone` (`MAIN_ZONE`: the mark `data-lp-zone="main"`, or the work screen pattern's `.work-screen__main`); with no main zone marked the result is skipped, never passed.

Three things hold at every size (FND-21: every page area from 320 wide and 568 high), so run them at every width in `WIDTHS` and at the sizes in `BETWEEN_SIZES`, which sample what lies between them: a 360 phone, each side of 768 and of 1,100, a tablet on its side, a 1280 by 720 laptop, a short laptop window and a large desktop:

- `safetyOnFirstScreen(page, { root, screen, ignore, label })`: every element marked with a safety rule has at least 24 of itself in view when the screen opens, and that part is not under a bar held over the page. Where a screen is too small for the element itself, a notice of it passes instead: an element marked `data-lp-notice="<the same rule>"` that is wholly in view and is, holds or sits in a link (`href="#id"`) to the element or to a part that holds it. A screen with no safety element is skipped. Run it when the screen opens, before the test scrolls or moves the focus.
- `noticeLeads(page, { root, screen, ignore, label })` uses every notice that is in view once: one step on its link must bring the element onto the screen (at least 24 of it, not covered) and move the keyboard focus to it, so give the element `tabindex="-1"`. The screen is put back after each. A screen with no notice in view is skipped.
- `shortScreen(page, { screen, ignore, nav, label })` is for the sizes in `SHORT_SIZES`, under 568 high (a phone on its side, a window at 400% and 200% zoom, a short window; FND-21 short screens). It fails when the part that scrolls is lower than the viewport by more than a navigation bar across the width (`nav`, `.sidebar` by default), when a part of the screen scrolls on its own, when anything is fixed or sticks to the part that scrolls, or when a screen with safety elements opens with a part that holds none of them and no notice. At 568 high or more it is skipped. Run `focusNotHidden` at the same sizes.
- `mainActionOf(page, { ignore, also })` returns the screen's main action at this size: the element marked `data-lp-main` that is shown (a screen draws its main action in the toolbar or the side zone, and again in the foot, and shows one), then the selectors in `also`. Pass it to `inFirstViewport`.
- `focusNotHidden(page, { screen, ignore, label })` presses Tab through the page and fails a stop inside the screen when none of the focused control can be seen (WCAG 2.4.11). A stop that is partly hidden is counted in the detail and does not fail. At each stop it waits until the screen has stopped moving, so a rail or a panel that closes with a transition is not taken for a cover. Hold the main action outside the part that scrolls (`.screen-foot` in the pattern file) and it passes by construction; a bar laid over the part that scrolls fails it.

`examples/run-layout.mjs` runs all of them at every width and at the sizes between. The main action is the element marked `data-lp-main`; `--main` gives a selector to try after the mark, for a screen that does not carry it. With `--require-plan` a screen where no main action is shown fails. One screen takes about 15 to 30 seconds on one processor. Each screen is opened at every size and measured once it has stopped moving (every transition that ends has ended), so a result does not depend on how busy the machine is.

A product that keeps its rules and its hazards where a script can read them also checks the plan's safety trace against them (UX-17): every safety rule the screen traces to has a marked element or a row that says why it has none. The kit does not do this, because it cannot read a product's specification.

Run it on built pages or on static files:

```bash
node examples/run-layout.mjs --root=<working area> --screen=<frame of the screen> --ignore=<not part of the screen> --main=<main action> <URL or file.html> ...
```

To run faster, check several screens at the same time and split the list across machines. The report is the same as a run of one screen after another: each screen's results are kept apart and printed in the order of the list.

```bash
node examples/run-layout.mjs ... --workers=auto <screens>                     # one screen per processor at a time
node examples/run-layout.mjs ... --shard=2/6 --json=shard-2.json <screens>   # this machine checks screens 2, 8, 14 ... of the list
node examples/run-layout.mjs --merge shard-*.json                           # the report of the whole list; a missing or repeated shard fails
```

Give every shard the same sorted list. `--timings` prints each screen's time to stderr. The repository's CI gives the shards only the designs a pull request can have changed (`tools/ci_changes.py`: a design folder that changed, or every design when the design baseline, flow-kit or the workflow changed, and on every push to main), one shard for every 12 designs up to 7 (the green pool's size), and joins them in the `flow-kit` job.

The checks are self-contained (18 Nov 2026): before the first page opens, flow-kit copies typefaces it carries into `web/fonts/` (ignored by git), so every machine measures the same text widths (`kit/fonts.mjs`). The default, `FLOWKIT_TYPEFACE=baseline`, uses the baseline's own Public Sans and Manrope from the pinned `@fontsource` packages (the default since 18 Nov 2026); `FLOWKIT_TYPEFACE=arial-metrics` uses Liberation Sans 2.1.5 from `fonts/` (SIL Open Font License), the Arial substitute every run measured with until then, to compare a result with the earlier ones. Every job runs on the green runners.

Scrolling is the only thing `layoutPlan` does to the screen. What else a user can do to it is the product's own, so the product passes it as steps:

```js
const results = await keptInView(page, [
  { name: 'filter "Confirmed"', run: (p) => p.getByRole('button', { name: 'Confirmed' }).click(), undo: (p) => p.getByRole('button', { name: 'All' }).click() },
  { name: 'search "tan"',       run: (p) => p.getByRole('searchbox').fill('tan'), undo: (p) => p.getByRole('searchbox').fill('') },
  { name: 'sort by name',       run: (p) => p.getByRole('columnheader', { name: 'Name' }).click() },
], { root, screen, ignore, items: ['.pin-strip__list > li'] });
```

After each step every element that was marked always in view must still be wholly in view: one the step hid, removed or pushed off the screen fails, and one the step drew again is found by its `data-lp-name`. The number of visible elements matching each selector of `items` must not fall, which is how a filter that empties a pinned strip is caught (CMP-50). Pass every filter, the search, every sort and every part that collapses: a step that is not passed is not checked.

`withheld(page, ['1,250.00'], { ignore })` passes when none of the figures is anywhere in the page: its text, its attributes, its fields or its scripts (UX-17 "never before", CMP-51). Run it when the screen opens, before the test types anything, with the figures the test data makes the system expect. It fails on a figure that is in the page for another reason: that is the safe direction. It cannot tell whether the figure can be worked out from what is shown.

`--main` also checks the main action inside the first viewport (UX-6) at the reference screen and at every width. `--size=1280x600` sets the product's own reference screen (read `innerWidth` and `innerHeight` in the browser on the staff's own machines). Below the reference screen the page may scroll as a whole (FND-16), so marks measured there are expected to fail; UX-6 still holds at every width.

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

Whether a layout suits the task (UX-1), whether the information is in the order the work happens, whether every element of a layout plan has a source and whether a safety element sits above or beside the main content (UX-17: the check finds a pinned strip moved below its list still "in view"), whether every safety rule of the screen has an element, whether a withheld figure can be worked out from what is shown, whether more pinned items than fit are counted and opened in one step (CMP-50) and whether an empty field is told apart from a zero (CMP-51; both are a browser case of the product, with its own data), whether the width left over went to the part that gains from it (FND-21), the visual review (SCP-15), alert fatigue, and how real users do. Those need the visual review, an independent heuristic review and testing with users (UX-12). The kit covers the measurable part, so that those reviews can spend their time on judgement.

Also not measured: a tappable area extended by a pseudo-element or overlay (reported as too small; confirm by hand), and keyboard-only and screen-reader use beyond what axe finds.

## Self-test

```bash
npm run selftest          # four parts at the same time, each with its own browser and server (about 35 s)
npm run selftest:serial   # every test one after another in one process (about 95 s)
```

The four part files (`selftest/part-1-of-4.test.mjs` ...) each load `kit.test.mjs` and run every fourth test of it, so the parts between them run each test once, and a test runs exactly as it does in the serial run. Tests share nothing but the browser and the file server of their own part: each opens its own context, the server takes a free port, and a test that writes a file writes it to its own temporary folder. A new test needs nothing more.

`selftest/fixture/` is a deliberately plain test screen built on `../web/tokens.css` and `components.css`. It is **not an example screen and not a layout to copy** (SCP-8). A test can switch on one defect at a time: banner only on the first tab, banner below the fold, one identifier, colour-only states, reload on save, lost draft, a count that does not match its list, a filter not in the address, Back that resets, a small target, sideways overflow, tiny text, an icon 3px off-centre in its button, a dark theme that drops a control's border. `selftest/fixture/dashboard.html` is a plain page of cards for the composition check, with its own defects: uneven gaps, ragged rows, a column of full-width cards, no main card, a card without a visual, a wall of labels, a cut-off title, too many cards, an empty patch and letter tiles. The self-test proves three things:

- every check passes on the correct fixture;
- each check fails on the defect it claims to find;
- the step count refuses to report when a script acts outside the journey, counts fast clicks one by one, and counts a click on a label once;
- the checks hold when the server is slow (every page delayed by 400 ms);
- the layout plan check passes on a page that keeps its plan, fails on each of eight defects switched on one at a time (an always-in-view element that scrolls away, one that is covered, a first-screen element below the first screen, a safety element one tap away, a safety element that names no rule, an unknown mark, a label 600 from its field, a line far longer than 90 characters) and reports nothing else on each, reports a page with no marks as skipped, and fails it when the screen must have a plan;
- the safety-on-the-first-screen check passes on a safety element in view and on one below the first screen with a notice in view that links to it, fails when the element is below the first screen with no notice, with a notice that is not a link to it, with a notice of another rule, with a notice that is itself out of view, and when the part in view is under a bar held over the page, and reports a screen with no safety element as skipped;
- the focus check fails on a field that takes the focus under a held bar, passes when the fields scroll clear of it or there is no bar, passes once a rail that opened over the fields has closed with its transition, and reports a screen with nothing to focus as skipped;
- the kept-in-view check passes on a step that narrows the list only or draws the pinned strip again, and fails on a step that hides the strip, removes it, pushes it off the screen or hides one of its items;
- the withheld-figure check passes on a page without the figure and fails when it is in the text, in an attribute, in a hidden field or in a script.

The worked example shows why a budget needs its start point. "Add a coded allergy" takes 6 steps from the patient banner (open, type, choose the coded match, reaction, severity, save), so a budget of 5 from the banner cannot hold one control per field. The fixture's register therefore counts it from the open entry form (5 steps), and opening the form is its own task (1 step). A journey reaches its row's start point in an uncounted `setup` before `start()`.

Run the allergy example alone with `npm run example`.
