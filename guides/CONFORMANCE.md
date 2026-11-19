# Conformance record: template and guide (SCP-14)

Every product keeps one conformance record. It shows which clauses each interface element follows: every screen, and every component the product uses or adds. This guide gives the template and lists the clauses that usually apply to each kind of element. The rule itself is SCP-14; the record is updated as part of checking the work (SCP-9).

## Where it lives

One Markdown file in the product's repository: `ui-conformance.md` at the project root, or `docs/ui-conformance.md`. The guard (`tools/guard.py`) looks in both places. It warns when the record is missing, cites a clause ID that does not exist, has a row with no clause, or pins an older policy version, and when screenshots have been left in the project (SCP-15).

## Template

Copy everything between the lines into `ui-conformance.md` and replace the examples.

---

```markdown
# UI conformance record

Product: <name> · Platform: <web | iOS | Android | desktop> · Last updated: <YYYY-MM-DD>

## Pinned versions

Checked against: UI-1 v6, UI-2 v12, UI-3 v3, UI-4 v8, UI-5 v3, UI-6 v2, UI-7 v5, UI-8 v3.
Baseline files: tokens.css and components.css from the design baseline of <YYYY-MM-DD>.

## Screens

| Screen | Where | Clauses | How met (where not obvious) | Evidence | Checked | Status |
|---|---|---|---|---|---|---|
| Patient list | `/patients` | SCP-3, FND-7, FND-16, FND-18, FND-19, CMP-9, CMP-10, CMP-12, CMP-27, ACC-6, ACC-8, ACC-11, UX-1, UX-3, UX-4, UX-5, CNT-1, CNT-4 | Two identifiers in every row (UX-4); the count in the header opens the filtered list (UX-5) | guard PASS; flow-kit 2026-11-13: UX-3, UX-4, UX-5, UX-6, FND-7, FND-18, ACC-9, ACC-11 at 320, 390, 820, 1440, all passed; visual review at 390, 820 (navigation expanded) and 1440, filters sheet open | 2026-11-13 | met |
| Discharge summary | `/patients/:id/discharge` | SCP-3, FND-16, FND-18, CMP-12, CMP-34, ACC-12, UX-2, UX-4, UX-7, UX-8, CNT-1, CNT-2 | — | guard PASS; browser check at 390 and 1440 | 2026-11-13 | deviating: UX-2 budget is 6 steps, the flow takes 7 until the pharmacy step is merged. Exception (EE-53 CF-5): owner the product lead, expires 2027-02-08, approved by the policy owner on 2026-11-10 |

## Components

| Component | Source | Clauses | How met (where not obvious) | Evidence | Checked | Status |
|---|---|---|---|---|---|---|
| Button (primary, outline, danger, back) | baseline `.primary-btn`, `.secondary-btn`, `.danger-btn`, `.back-btn` | CMP-1, ACC-1 to ACC-9, FND-4, FND-9, SCP-3 | — | guard PASS | 2026-11-13 | met |
| Ward picker | own: `src/components/WardPicker.tsx` | CMP-7, ACC-1 to ACC-10, FND-9, FND-12, SCP-3, SCP-4 | Built on the dropdown tokens `dd-*`; keyboard as guide section 8 | browser check; keyboard test | 2026-11-13 | met |
| Bed occupancy chart | own: `src/charts/Occupancy.tsx` | FND-17, ACC-6, ACC-7, UX-5 | Default chart colours; each bar opens its ward | — | — | unverified |
```

---

## Filling it in

- **One row per element.** A screen row covers its layout and flow; a component row covers the component wherever it is used. A component used on many screens has one row.
- **List every clause that applies** (SCP-9): a clause applies when the element contains what it governs. Leave out clauses that plainly do not apply. Where a reader would expect a clause to apply and it does not, keep its row with the status `not applicable`, the reason and the approver (EE-53 CF-3).
- **Cite clause IDs only**, never pasted policy text. A range ("ACC-1 to ACC-9") is fine when every clause in it applies.
- **How met:** write it only where a reviewer could not tell from the clause alone: the token or class used, the platform control chosen, the decision taken where a clause leaves a choice.
- **Evidence:** what was run or looked at: the guard, the browser check (widths), the visual review (SCP-15: the widths and states looked at), a keyboard or screen-reader test, a usability test (UX-12), the independent review (UX-14). For a clause whose evidence type is *test*, name the test or method, its result and the date (SCP-16); "checked" alone leaves the row unverified, and the guard warns. The next section says what to run. Describe the evidence in words; never store screenshots in the repository or link to images in it (SCP-15).
- **Status:** the four of EE-53 CF-3: `met` (only when its evidence was checked), `not applicable` (with a reason and an approver), `deviating` (with a dated exception under EE-53 CF-5: the clause, the reason, an owner, an expiry date and the policy owner's approval) or `unverified`. The time limits and the merge gate are those of EE-53 CF-4, CF-6 and CF-7.
- **When a policy version rises:** mark the rows that cite its clauses `unverified`, check them again within the time EE-53 CF-4 allows, then raise the pinned version.

## Clauses that usually apply

A starting point for each kind of element, not the limit: read the policies for anything else the element contains.

| Element | Clauses |
|---|---|
| Every screen | SCP-3, FND-7, FND-14, FND-16, FND-18, FND-19, CMP-12, ACC-6, ACC-8, ACC-11, UX-1, UX-3, CNT-4, LAY-1, LAY-2, LAY-4 to LAY-8, LAY-10 to LAY-14 (the screen's safety trace, empty or not; run `composition` with `safety`) |
| A screen that shows figures about its subject | LAY-3, CMP-26, UX-5 |
| A screen whose job is one task (sign, confirm, verify, fill in a form) | LAY-9 instead of LAY-3 and the floor of LAY-7; run `composition` with `taskScreen: true` |
| A task that acts on a patient | LAY-15, UX-4; run `composition` with `taskScreen: true` and `aboutPatient: true`, at the tablet and phone widths too |
| A screen that shows clinical narrative as the record itself | LAY-16 |
| An overview of equal panels (dashboard panels, a command page) | LAY-4 (its overview rule), CMP-30, CMP-33, CMP-38, CMP-41; run `composition` with `overview: true` |
| A screen where someone acts for another person | UX-16 |
| A patient-facing screen | UX-13 first, then UI-8 as its "How to read" says; run `composition` with `patientFacing: true` |
| A resource calendar | CMP-48, LAY-2, ACC-7 |
| A visual of a clinical value | LAY-5 (its clinical rule), UX-11, FND-17 |
| A screen with a key task | UX-2 (and the task's row in the task register), UX-6, UX-9, UX-12, UX-14 |
| A product with key tasks in use | UX-15 |
| A screen that loads data | CMP-18, UX-9 |
| A screen or component that shows a patient | UX-4, UX-11, CMP-31 |
| A patient-facing screen | UX-13 |
| Anything that shows dates, times, numbers or units | CNT-1, CNT-2, CNT-3 |
| Translated or right-to-left text | CNT-5, CNT-6 |
| Every interactive component | SCP-3, FND-9, FND-10, ACC-1 to ACC-9, its own CMP clause |
| A component with an icon | FND-12 |
| A component that moves or animates | FND-13 |
| A field or form | CMP-2 to CMP-8 as used, CMP-34 for long forms, ACC-12, UX-7, UX-8 |
| A menu, dropdown, dialog or sheet | ACC-10, CMP-7, CMP-8, CMP-16 as used |
| A destructive action | CMP-21, UX-8 |
| A list or table | CMP-9, CMP-10, CMP-23, CMP-27 as used, FND-18 |
| A status, alert or count (pill, banner, toast, stat card, badge, notification) | FND-2, FND-3, ACC-7, UX-5, and its CMP clause (CMP-13, CMP-14, CMP-17, CMP-26, CMP-30, CMP-36) |
| Navigation | CMP-11, CMP-22, CMP-35 as used, UX-3, UX-10 |
| A chart | FND-17, ACC-6, ACC-7, UX-5 |
| Live or changing data | CMP-29 |
| A screen, tile or figure that depends on a feed or connection | CMP-18 (not connected), CMP-29 |
| A dashboard, stat card or money, rate or time figure | CMP-26 (basis line), CMP-32, CMP-33 (scope line), UX-5 |
| A worklist of items that move through work | CMP-25, CMP-37 (work-item row), UX-5, UX-6 |
| A product's own component | SCP-4, and the clauses of the nearest baseline component |
| A native app element | SCP-6 |
| A client theme | THM-1 to THM-13 |
| A product that offers the dark theme | FND-15, ACC-6, and the browser check and visual review in both themes (SCP-12, SCP-15) |

## Test evidence: what to run for each clause (SCP-16)

Each row names a ready-made check, or the manual method, for a clause whose evidence type is *test*. On the web, `flow-kit/` (in this package) holds the automated checks; its README says how to point them at a product. A native app runs the same checks with its platform's UI test tool, to the same pass marks.

| Clause | Automated check (flow-kit) | Manual method where no script can judge |
|---|---|---|
| UX-2 | `Journey` and `checkBudget`: steps observed in the browser against the register; KLM time against the target | Timed test with users for touch, scanning or gloved use (UX-12) |
| UX-3 | `backRestores`: Back and reload keep the address, scroll, selection and filters | — |
| UX-4 | `identifiers`, `toldApart` with a seeded look-alike pair | Search by every identifier staff have to hand |
| UX-5 | `countOpensItems` for each summary | — |
| UX-6 | `inFirstViewport` on the main action, at every width, so also where the zones stack; `focusNotHidden` at every width (UI-7 version 5): no control takes the focus behind a held part (ACC-11) | Placement in the same position on every screen of its kind |
| FND-21, UX-17 | `layoutPlan` at the reference screen: the marks of the plan are found; what is always in view stays in view when everything is scrolled; what is first screen begins there; a safety element is never one tap away and names its rule; a screen that must have a plan fails without marks (`required`); label and value within 400; lines within 90 characters. `keptInView` with the product's own filters, search, sorts and collapsing parts as steps: what is always in view, and every pinned item (CMP-50), is still there after each. It also fails a safety element that begins after the main zone. `safetyOnFirstScreen` at every width and at the sizes between: a safety element is on the first screen when the screen opens, or a notice of it is in view and links to it; `noticeLeads`: a notice in view, used once, brings its element onto the screen with the focus on it. `withheld`: a figure classed "never before" is nowhere in the page (CMP-51). `shortScreen` at the sizes in `SHORT_SIZES`: under 568 high nothing is held but the navigation and the page scrolls as one part. `screenUse` reports the share of the first screen in use | Whether every element has a source and a class, the reason a safety rule has no element holds (the safety trace itself is checked by the product's own script where its specification can be read), the words and count of a notice, and a withheld figure cannot be worked out (the reviewer of UX-14); a real phone on its side and a real zoomed window; more pinned items than fit are counted and opened (CMP-50) and an empty field is not a zero (CMP-51): a browser case of the product with its own data; whether the width left over went to the right part (SCP-15) |
| UX-7 | the draft, through `draftSurvives` (UX-10) | Prefill, field order and faster input: design walkthrough and test with users (UX-12) |
| UX-8 | not yet automated: focus on the safe choice, Undo, values kept after a refusal, timeout warning | Each of those by hand; the wording of a review screen in the walkthrough |
| UX-9 | `updatesInPlace`: no reload, result in place, time recorded | — |
| UX-10 | `draftSurvives`, reopening the item from scratch | Opening a second patient, as the product supports it |
| UX-11 | `inFirstViewport` with `onEveryTab` on identity and alert status; `distinctWithoutColour` on the alert states | — |
| UX-13 | `measure` at phone width; `largeText` at 200%; the contact details are not yet automated | Plain wording and one task per screen, with lay users (UX-12) |
| ACC-7 | `distinctWithoutColour` | — |
| FND-15 | `themeParity`: the same structure in both themes | A colour or contrast problem that is the same structure in both themes: the guard and the rendered audit cover contrast |
| FND-7, FND-12, FND-18, ACC-9 | `measure` at every width in `WIDTHS` | A tappable area extended beyond the element's box, confirmed by hand |
| ACC-11 | `a11y` (axe-core) | Keyboard-only pass and screen-reader pass: axe finds only part of WCAG |
| FND-7, ACC-11 (text at 200%) | `largeText`: the browser's own text size set to 200%; text follows it, nothing is cut off, and `measure` holds at that size | Other browsers than Chromium; a phone's own text size setting, checked by hand on the device |
| SCP-12 | `watchErrors`, `errorsResult` | — |
| ACC-10 (menus above the page) | `popupsOnTop` at every width: each menu or list opened, every item on top | A menu opened by hover or long press |
| CMP-22, FND-16, UX-13 (the shell) | `measure` at every width: one account control in view, every tab label within its tab on one line, a help contact the page carries in view | Whether the shell is copied as it is (LAY-12): the visual review |
| LAY-1, LAY-2, LAY-4 to LAY-8, LAY-11 (a), (e), (f), (h), (j), (n), (o) | `composition` at 1440 × 900: cards and no content outside them, the 24 gap across and down, rows and stacks lined up, the main card, a visual in every card and a data visual for every figure (on every card and tab), description-list rows, running text and cut-off text per card, the floor and ceiling (warnings), the content fill (warning) and the empty patch, letter tiles. Each clause's *Checked* line says what it does not measure | Whether each visual suits its data (LAY-5) and the task-screen judgement (LAY-9): the visual review (SCP-15) |

A check that fails is fixed in the screen, never in the check (SCP-10). Other clauses of evidence type *test* use the browser check (SCP-12) or a keyboard or screen-reader pass, named in the record.

## Task register (UX-2, UX-12)

Every product also keeps a task register: one Markdown file, `ui-tasks.md` at the project root or `docs/ui-tasks.md`, next to the conformance record. The guard looks in both places and warns when it is missing.

Copy this table and replace the examples. The role, start point, steps and target time are the four things UX-2 requires; the last two columns support UX-12.

```markdown
# UI task register

Product: <name> · Last updated: <YYYY-MM-DD>

| Task | Role | Starts at | Steps | Target time | Budget met? | Tested with users (UX-12) | Hazard it controls |
|---|---|---|---|---|---|---|---|
| Register a new person | Reception | Quick action menu | 4 | 60 s | yes | 2026-11-12, 5 people | wrong or duplicate identity |
| Record an allergy | Nurse | Patient banner | 3 | 20 s | not yet: 5 steps (reason, SCP-4) | not yet | allergy not known when prescribing |
```

Rules for the register:
- A key task is the most frequent ones, plus every task where an error could harm a patient or lose money (UX-2). The target comes from the product's specification where it sets one; otherwise the product owner sets it. Do not invent a target: write "not set" and ask.
- Count steps as UX-2 defines. A change that adds a step or time to a key task is reported with the reason (SCP-4), and the row says so.
- **Hazard it controls:** the patient-safety hazard the task controls, as the product's specification names it, or "none". Every task that controls a named hazard is tested with users (UX-12).
- The guard checks that the file exists and has rows with a task, a role and a target time. Whether the steps fit the budget is measured by the browser test of UX-2 (flow-kit's `Journey`), which reads the Steps and Target time columns of this file. Whether the steps are the right ones is the walkthrough, the independent review (UX-14) and the test with users (UX-12).
