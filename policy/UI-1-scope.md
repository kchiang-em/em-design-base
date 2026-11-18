# UI-1 Scope, strictness and deviations

Draft key: UI-1 · Clause prefix: `SCP` · Version 6 (draft, 17 Nov 2026) · Policy owner: the role EE-1 GOV-18 names

Version 1 is the text of 11 Nov 2026. Version 2 adds SCP-16 (test evidence names the test and its result). Version 2 was approved by the policy owner on 14 Nov 2026 (SCP-11, EE-1 GOV-18). Version 3, of 16 Nov 2026, adds two measured checks to the browser check in SCP-12, icons centred in icon-only controls (FND-12) and the same structure in the light and dark themes (FND-15); it was approved by the policy owner on 16 Nov 2026 (SCP-11, EE-1 GOV-18), with its palette restore, which the dev lead proposed. Version 4, of 16 Nov 2026, adds to the visual review (SCP-15) a look at every information tint on its real background (FND-3); the policy owner decided it on 16 Nov 2026 (SCP-11, EE-1 GOV-18). Version 5, of 17 Nov 2026, brings in UI-8 (page composition): the policies are now UI-1 to UI-8 (SCP-1, SCP-9); the baseline ships no example screens, and a screen is never started from a copy of another (SCP-8, LAY-12); the visual review looks at the composition of each page (LAY-2, LAY-8, LAY-11) and is captured with the pointer away from the navigation, so the rail is closed (SCP-15). Requested by the policy owner and approved by the policy owner on 17 Nov 2026 for testing against the existing screen designs, and revisited after that test (SCP-11, EE-1 GOV-18). Version 6, of the same day, gives SCP-8 its level and says when an earlier design may be opened. Approved by the policy owner on 17 Nov 2026 (SCP-11, EE-1 GOV-18).

Open items: (1) no native token export (SCP-1); default: native products map the tokens by hand; decided by the policy owner.

## Purpose

EncoreMed products should look and behave like one family, whatever platform they run on, while each product stays free to meet its own needs. This policy sets what the UI policies apply to, how strictly, and how a product may go beyond them.

## Clauses

**SCP-1 Scope.** [Evidence: record] *Must.* The UI policies (UI-1 to UI-8) apply to every EncoreMed product interface: web apps and native apps (iOS, Android, desktop). They are a baseline, not a framework: they fix what makes a product recognisably EncoreMed (colour, type, spacing, sizes, control states, how the main components behave) and leave the rest to the product and its platform. Native products map the tokens by hand (`guides/IMPLEMENTATION.md` section 5); they are checked by the colour scan, the conformance record and the visual review (SCP-15), not by a native token export.

**SCP-2 Levels.** [Evidence: record] *Must.* Every clause has a level:
- **Must:** do not deviate.
- **Should:** follow unless the platform or the product's goal gives a reason not to. When you do not follow it, say what you did instead and why.
- **May:** allowed. Tell the user what you added and why.

**SCP-3 Values come from the design tokens.** [Evidence: automated check] *Must.* Every colour, size, spacing, radius, type size, shadow and duration in a product comes from a design token. Do not type a value from memory or invent one. Keep the token names in the code so design and code stay traceable. Raw colour values appear only where tokens are defined: the shared token file and the project's own token file, which also holds a client's colours (THM-1). Stylesheet rules and component code use tokens.

**SCP-4 Extending the baseline.** [Evidence: record] *May.* A product may add components, use platform controls and navigation, add dark mode, and add a colour for a real need. When it does:
- keep the spirit of the baseline: the same palette family, sizes from the scales (UI-2), the five control states (ACC-1);
- add rather than rename or remove shared tokens and components;
- tell the user what was added or changed and why.

**SCP-5 Ask first.** [Evidence: record] *Must.* Ask the user before changing the control size scale (FND-9) or the type scale (FND-7), or before removing a baseline token or component.

**SCP-6 Native apps feel native.** [Evidence: record] *Should.* Native apps prefer the platform's own controls and navigation (pickers, sheets, navigation bars, back gestures) and restyle them with the tokens, keeping the baseline's look: palette, type, spacing, radii and states. Do not rebuild a native control only to copy the web version.

**SCP-7 When sources disagree.** [Evidence: record] *Must.* The UI policies decide the rules. The design tokens are the implemented values. The user's request decides what to build. When two of them disagree, do not silently follow whichever is easier: tell the user about the mismatch and what you chose.

**SCP-8 Examples are not templates.** [Evidence: record] *Must.* The baseline sets the look and the behaviour of components, not the screens. It ships no example screens: the shared component styles show each part on its own, in a component sheet with no page layout, and the implementation guide shows each component's markup. Any reference app, screen design or design file a team shares shows one way to meet the policies. It is a source to learn from, not a layout to reproduce: a person may study it, but a new screen is never started from it (LAY-12). An earlier design of the same screen may be opened only after the new design is built, to check that nothing its specification asks for was lost.
- *May:* design a product's own layouts, screens and flows as its users and content need, as long as the result complies with the policies. A layout that differs from an example is not a deviation; a layout that breaks a clause is.
- *Must:* the shared values and component styles (the design tokens and the shared component styles, or their native equivalents) are still used (SCP-3). Only the arrangement is free; the look comes from the baseline.
- *Must:* do not copy the sample data, names or screens of an example into a product. Examples show patterns, not content.
- *Must:* a new screen is built from the policies, the shared component styles and its own specification, never from a copy of another screen's layout, including an earlier design of the same screen (LAY-12).

**SCP-9 Check the work against the policies before calling it done.** [Evidence: record] *Must.* Before work is reported as done:
1. go through the policies (UI-1 to UI-8, and the engineering policies listed in SCP-11) and check the work against **every clause that applies** to the screens and components that were built or changed, by any method (reading the screens, the code or their text, or a script of one's own). A clause applies when the work contains what it governs: a table edit brings in the table, text, colour, content and accessibility clauses, not the sign-in or theming ones;
2. fix anything that does not meet a *Must*; for a *Should* that is not met, fix it or tell the user why;
3. run the code check that the implementation provides and the browser check (SCP-12) as part of this, and fix every error; read every warning and note, and fix it or explain it;
4. do the visual review (SCP-15) of every screen and state that was built or changed, and fix what it finds;
5. update the conformance record (SCP-14) for every element that was built or changed;
6. report, keeping observed fact, conclusion and unknown apart (EE-10), which policies were checked, what the checks found, any clause not met and why, anything added or changed beyond the baseline, and the conformance record rows that changed.

**SCP-10 Never weaken a check.** [Evidence: record] *Must.* Do not edit, disable or bypass a conformance check to make it pass. Fix the work, or explain the deviation to the user.

**SCP-11 Engineering policies are not repeated here.** [Evidence: link] *Must.* Where an engineering policy (project EE, label `ee-policy`) covers a topic, that policy applies and the UI policies do not restate it. Read the live ticket. Everything about the interface that the engineering policies do not define is defined in the UI policies. The engineering policies that cover interface topics include:

| Topic | Policy |
|---|---|
| Who approves policy changes and exceptions | EE-1 |
| Rounding of decimal values | EE-52 |
| Linking, no redundant policies, conformance records | EE-53 |
| Clickable column headers | EE-55 |
| Validating a configurable display value when it is saved; a configured value reaches every screen it drives; no raw translation key on screen | EE-56 |
| Safety checks: their levels (Notice, Acknowledge, Serious), never a dead end, the audit of every acknowledgement and override | EE-61 |
| Each module's dashboard contribution and the navigation from it to the details | EE-49 |
| Feature flags: a feature that is switched off is absent, not shown broken | EE-59 |
| Screen tests: every control and every user journey, a scripted walk-through by someone in the role, limits taken from the server | EE-42 (TR-8) |
| Recording bugs, fixes and improvements, with their evidence | EE-16 (section 8) |
| Evidence at completion: observed fact, conclusion and unknown kept apart | EE-10 |
| The shape of a policy: version line, clause identifiers, evidence types, open items, no product or person named | EE-16 (PT-1 to PT-8), EE-53 (CF-1, CF-2) |

The engineering policies are authoritative. When one changes, the UI policies follow it without a separate decision; if a UI clause and an engineering policy ever disagree, the engineering policy wins and the UI clause is corrected.

**SCP-12 Browser check after every edit.** [Evidence: test, record] *Must.* After every edit that changes what a screen shows or how it behaves, and before reporting it, run the screens the edit touched in a real browser (or on a device or simulator for native apps) at phone, tablet and desktop width, beside the navigation rail (CMP-11), and confirm that:
- nothing extends beyond its container, is cut off, or makes the screen scroll sideways (FND-18);
- typing into each field keeps that field, its focus and its caret (ACC-12);
- there are no script errors and every file the screen needs loads;
- text is 13 or larger (FND-7), and every control meets the target size of ACC-9: the touch size on any touch screen, phone or tablet, whatever its width, and the mouse minimum on desktop;
- an icon in an icon-only control is centred in it (FND-12);
- where the product has a dark theme, every control has the same borders, rings, edges and shadows in it as in the light theme, in each state (FND-15).
Use whatever tooling suits the project (a browser's device mode, an automated browser test, a device or simulator). These checks are measured (sizes, positions, errors, focus), not judged by eye, so they stay cheap enough to run after every edit; screenshots are not needed for them. Judging the screen by eye is the visual review, done once before the work is reported (SCP-15). Fix every error before moving on: a defect found later costs more than one found now.

**SCP-13 Every defect becomes a rule and a check.** [Evidence: record] *Must.* A defect in an interface is recorded, fixed and given its governing test case as EE-16 (section 8) and EE-42 (TR-8.6, TR-18) require, and its outcome is classified as EE-53 CF-8 requires. When the outcome is that no UI clause covered it, a UI clause is added or sharpened in the same change, and the checks are extended to detect it where they can, so it cannot come back unnoticed. Changes to the clauses follow EE-1 (SCP-11).

**SCP-14 Conformance record.** [Evidence: link, automated check] *Must.* Every product keeps the conformance table that EE-53 CF-3 asks of an adopting specification, for the UI clauses it adopts. Its statuses, pinned versions, review and time limits, dated exceptions and merge gate follow EE-53 CF-3 to CF-7 and are not restated here. The guard warns when the record is missing or stale; a product that wants this to stop a merge runs the guard with `--strict` in its pipeline (EE-53 CF-7). The UI policies add one thing: the table is organised by interface element, so a reviewer can trace any element to its rules and any rule to the elements it governs.
- *One row per element:* every screen, and every component the product uses or adds, whether from the baseline, from the platform or its own. A row names the element and where it is, the clause IDs it follows (every clause that applies, as SCP-9 defines applying), how a clause is met where that is not obvious, the evidence, the date it was checked and its status.
- *Where:* in the product's repository, beside its specification. The guides give a template.
- *Kept current:* a change that adds, changes or removes an element updates its row in the same change, and the SCP-9 report names the rows it changed.
- *Should:* the code that defines a component names its clauses where it is defined, so the code and the record point at each other.

**SCP-15 Visual review.** [Evidence: record, automated check] *Must.* Some defects only show when the screen is looked at, so measured checks (SCP-12) are not enough on their own. Before work is reported as done (SCP-9), look at every screen and state that was built or changed.
- *What to capture:* for each changed screen, three screenshots:
  - phone width;
  - touch-tablet width;
  - desktop width, with the pointer away from the navigation so the rail is closed (on a mouse it opens on hover, CMP-11).

  Add one for each changed state that changes the layout (an open dialog or sheet, an error, an empty list). Capture only these. A full set of every width and state is not required, and screenshots are not taken after every edit.
- *What to look for:*
  - alignment, and spacing that follows the scale (FND-8);
  - a clear visual hierarchy: one main action, and the page title stands out (CMP-12);
  - nothing overlapping, clipped or truncated where the full text matters (FND-18);
  - a visible focus ring (ACC-5);
  - icons of one size and style (FND-12);
  - status shown by more than colour (ACC-7);
  - every information tint on its real background, in each theme the product offers: it sits inside a card or other surface, never straight on the page background or the aurora (FND-3);
  - the same information not shown twice (FND-19);
  - the page as a set of cards: one gap everywhere, rows of one height, one main card, a visual in every card, no empty patch and nothing from the list of LAY-11 (UI-8);
  - nothing that looks broken or unfinished at any of the three widths.
- *After a visual fix:* one screenshot of the fixed area only, cropped or zoomed in, to confirm it.
- *Screenshots are temporary:* save them outside the project (the system's temporary folder, or the assistant's scratch folder), never inside the repository. Delete them as soon as the review or the confirmation is done. Never commit screenshots.
- *Record it:* the conformance record (SCP-14) notes the visual review as evidence (the date, the widths and the states looked at), not the images.

**SCP-16 Test evidence names the test and its result.** [Evidence: record, automated check] *Must.* A clause whose evidence type is *test* is met only by a named test whose latest result is recorded, as EE-53 CF-3 defines a test.
- *What counts:* an automated test, named so it can be found and run again, or a manual method the guides name (a keyboard-only pass, a screen-reader pass, a timed test with users). The clause's *Test:* line, where it has one, says what passes.
- *Who judges it:* the result comes from the test, not from the author's account of the work. An automated check on a product's own screens is shown to fail on the defect it looks for before it is trusted (compare EE-42 TR-18).
- *In the conformance record (SCP-14):* the evidence for a test clause names the test or the method, the result and the date. A test clause whose evidence says only "checked" or "reviewed" is unverified.
- Clauses whose evidence type is *record* (for example the visual review, SCP-15, or the independent review, UX-14) are met by that record, not by a test.
