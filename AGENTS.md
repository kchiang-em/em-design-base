# Instructions for AI assistants using the EncoreMed design baseline

You were pointed at this directory because the user is building a product (web or native) that should look and feel like EncoreMed. This file tells you **what to read and in what order**. It does not contain the rules: they are in `policy/`, and you cite them by clause ID (for example "FND-9").

## 1. Read, in this order

1. **The rules:** `policy/README.md`, then all eight policies:
   - `policy/UI-1-scope.md` (SCP): scope, levels (must, should, may), deviations, checking your work
   - `policy/UI-2-foundations.md` (FND): palette, status colours, typeface rules, scales
   - `policy/UI-3-states-accessibility.md` (ACC): the five control states, contrast, keyboard, touch
   - `policy/UI-4-components.md` (CMP): component anatomy and behaviour
   - `policy/UI-5-client-themes.md` (THM): client colour themes
   - `policy/UI-6-content.md` (CNT): wording, dates and times, numbers and units, translation, right-to-left text
   - `policy/UI-7-user-experience.md` (UX): key tasks and their step budgets, wayfinding, finding the right patient, summaries that lead to their items, data entry, errors, interruptions, clinical safety, testing with users
   - `policy/UI-8-page-composition.md` (LAY): every page as a set of cards on one grid, a summary row, one main card, a visual in every card chosen by the shape of its data, the floor and ceiling of density, and the list of things that never appear
2. **How to build:** `guides/IMPLEMENTATION.md`: setting up a project, the tokens, platform mapping, the web markup. `guides/CONFORMANCE.md`: the conformance record every product keeps (SCP-14).
3. **The values:** `tokens/design-tokens.json` (or `tokens/DESIGN-TOKENS.md`). Never type a value from memory (SCP-3).
4. **Icons:** install or download PrimeIcons from an official release at a pinned version (7.0.0) (`guides/IMPLEMENTATION.md` section 4b). Never draw or retype an icon from memory (FND-12).

If a policy says it has moved to Jira (`policy/README.md` lists the ticket keys), read the live ticket. If you cannot reach Jira, use the copy here and tell the user it may be out of date.

**About `web/`:** `tokens.css` and `components.css` are the shared core: use them. `patterns-command-page.css`, `patterns-place-board.css`, `patterns-wall-display.css` and `patterns-work-screen.css` are optional: copy and load one only if the product uses its components, and put anything only this product needs in its own `app.css`, never in the shared files. The package has **no example screens** (SCP-8). Its one script, `web/shell.js`, gives the app shell its behaviour. **Start every screen from `sheet/app-shell.html`**: copy the shell as it is, change only its words, navigation items and icons, load `shell.js` at the end of `<body>`, and put the screen's own cards in its content area (LAY-12). Sample people are named as examples ("Example patient E", "Example nurse B"), never realistically (LAY-11 (m)). `sheet/component-sheet.html` shows the parts a page is built from (stat card with its visual, ring, meter, range bar, spark bars, ladder, timeline, avatar, inset, a list that scrolls inside its card), each on its own. Design each screen from the policies and its own specification: first pick the page shape that fits its main card's data (LAY-13: work list and item, register or results, calendar or board, task, comparison, overview), then choose its cards and each card's visual from the shape of its data (LAY-4, LAY-5).

**Never start a screen from another screen** (LAY-12): do not open or copy an existing screen design (for example an earlier `design/*.html` of the same or another screen) or the test pages in `tools/fixtures/` as a starting point. They carry their own data shape and their faults. If the user gives you an old design to improve, read its specification and rebuild it without opening the old design; only once your new design is built may you open the old one, to check that nothing the specification asks for is lost (SCP-8). Build each component's behaviour as `guides/IMPLEMENTATION.md` section 8 describes. Never copy the sample text in the guide's markup.

## 2. Special cases

- **The user gives you colour codes or a logo, or asks to re-colour, re-brand or re-theme:** stop and follow `guides/THEMING.md` step by step. Do not edit colours by hand, and do not change `tokens.css` or `components.css`.
- **The user asks for something a Must clause forbids** (for example changing a status colour, THM-3): do not do it. Explain, citing the clause, and offer what is allowed.
- **Sources disagree:** follow SCP-7 and tell the user.
- **The work touches a topic in SCP-11** (decimal rounding, clickable column headers, validating a value on save, policy exceptions): an engineering (EE) policy covers it, and its rules are not copied into this package. Read the live EE ticket. If you cannot reach Jira, tell the user which ticket applies and do not guess what it says.

## 3. After every edit that changes a screen (SCP-12)

Treat this like running the tests: do it after **each** edit, not once at the end.
1. **Code check:** `python3 <this directory>/tools/guard.py <the user's project folder>`.
2. **Browser check** on the screens you touched: open each one, and each state you changed (a dialog, a sheet, an error state), in a real browser at phone, tablet and desktop width, and confirm what SCP-12 lists: nothing overflows or is cut off (FND-18), typing keeps the field and its focus (ACC-12), no script errors, no text under 13 (FND-7), target sizes meet ACC-9 (touch size on phones and touch tablets, whatever the width; the mouse minimum on desktop), icons are centred in icon-only controls (FND-12) and, where there is a dark theme, controls have the same borders and rings in both themes (FND-15). At desktop width, also run flow-kit's `composition` check (UI-8): one gap, rows of one height, one main card, a visual in every card, the content fill and no empty patch. Use the project's own tooling; for a native app, use a device or simulator. These are measured checks: no screenshots are needed after each edit (the visual review in section 4 is done once, at the end).
3. **Fix every problem before your next edit.** Never edit a check to make it pass (SCP-10). Read every warning: fix it or explain it.
4. **If the user or a reviewer finds a defect the checks missed,** fix it, then tell the user which clause should forbid it and how a check could catch it (SCP-13).

## 4. Before you say you are done

Follow SCP-9:
1. **Check the work against the policies.** Go through `policy/` (and the EE policies in SCP-11) and check every clause that applies to what you built or changed, by any method you like. Fix every *Must* that is not met; for a *Should*, fix it or tell the user why.
2. Both checks above (code and browser) pass, on every screen you built or changed.
3. **Visual review** (SCP-15): take screenshots of each screen you built or changed at phone, touch-tablet and desktop width (with the pointer away from the navigation, so the rail is closed), plus each changed state that changes the layout. Look at them against the SCP-15 list and fix what you find; after a fix, take one screenshot of the fixed area only. Save screenshots outside the project (your scratch or temporary folder) and **delete them as soon as the check is done**. Never save them in the repository or commit them.
4. **Test clauses need a named test** (SCP-16): for a web product, run `flow-kit/` against the screens you built or changed (its README says how) and write its evidence line into the record. Never report a step count or a flow clause from your own reading of the screen: the test's result is the evidence.
5. **Update the conformance record** (SCP-14): in the project's `ui-conformance.md`, add or update one row for every screen and component you built or changed, listing the clause IDs it follows, the evidence, the date and its status. If the project has no record yet, create it from `guides/CONFORMANCE.md`. The guard warns when the record is missing, cites a clause that does not exist or has a row with no clause.
6. Report: which policies you checked, what the checks found, any clause not met and why, anything you added or changed beyond the baseline, and the conformance record rows you changed, with the clause IDs involved. If a check could not be done (for example no browser available), say so: that is not a pass.
