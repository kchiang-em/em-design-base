# UI policies: the rules for EncoreMed product interfaces

This folder holds the **rules**: what every EncoreMed product interface must, should or may do. It contains no code and no implementation detail, and it is written so that each file can become **one Jira policy ticket** without rewriting.

Everything else in this package (the guides, the tokens, the tools, the web reference) **implements** these rules and cites them by clause ID. Nothing outside this folder restates a rule; it points here.

## The policies

| File | Draft key | Title | Clause prefix | Jira key |
|---|---|---|---|---|
| [UI-1-scope.md](UI-1-scope.md) | UI-1 | Scope, strictness and deviations | `SCP` | not yet created |
| [UI-2-foundations.md](UI-2-foundations.md) | UI-2 | Visual foundations: colour, type, spacing, sizes, shape, icons, motion | `FND` | not yet created |
| [UI-3-states-accessibility.md](UI-3-states-accessibility.md) | UI-3 | Control states and accessibility | `ACC` | not yet created |
| [UI-4-components.md](UI-4-components.md) | UI-4 | Component standards | `CMP` | not yet created |
| [UI-5-client-themes.md](UI-5-client-themes.md) | UI-5 | Client colour themes | `THM` | not yet created |
| [UI-6-content.md](UI-6-content.md) | UI-6 | Content: wording, dates, numbers and languages | `CNT` | not yet created |
| [UI-7-user-experience.md](UI-7-user-experience.md) | UI-7 | User experience: tasks, navigation and flow | `UX` | not yet created |

## How to cite a rule

Cite the **clause ID**, never pasted text: "FND-9", "THM-3". Clause prefixes are unique across the seven policies, so a clause ID alone is enough. Once a policy is in Jira, the full citation is the ticket key plus the clause ID (for example "EE-nn THM-3"), the same form the engineering policies already use.

## Levels

Each clause carries a level. The levels are defined in SCP-2:

- **Must:** do not deviate.
- **Should:** follow unless the platform or the product's goal gives a reason not to; say what you did instead.
- **May:** allowed; tell the user what you added and why.

## Clause rules

- A clause ID is never reused or renumbered. A retired clause stays listed with the word "Retired" and the date.
- A change to a clause raises the policy's version line.
- The policies follow the shape of an engineering policy (EE-16 PT-1 to PT-8, EE-53 CF-1 and CF-2): a version line; one stable identifier per clause; each clause names its evidence type in brackets after its title. *Automated check:* the guard or the product's pipeline reports it. *Test:* a measured or timed check on a real device, browser or user (SCP-12, UX-12). *Link:* the clause points to the engineering policy that carries the rule. *Record:* an entry in the conformance record, the task register or the report the product keeps (SCP-9, SCP-14, UX-2); open items stated in the first lines, each with its default and the role that decides; citations by clause identifier.
- A clause names no product, project, repository, file, person or machine; where a file or tool helps meet it, the guides name it. External standards (WCAG, ISO, IEC) and the third-party assets the policies choose (the PrimeIcons icon set, and the Public Sans and Manrope typefaces) are named, because the choice of them is the rule.
- Open questions for a policy are listed in its first lines; the table at the end of this file keeps the history of questions already decided.
- A value in a clause (a size, an opacity, a time, a step count) is a design choice made by the policy owner unless the clause names a source (a WCAG criterion, an ISO or IEC standard, a platform guideline). Changing one follows SCP-11 and SCP-5.
- Values that the rules fix (the palette, the scales) are stated in the clause. The design tokens implement them. If a token and a clause disagree, report it; the policy owner decides which one is corrected.

## Moving to Jira (for the dev lead)

1. Create one ticket per file: the ticket title is the policy title; the description is the file's content from "Purpose" down; keep the clause IDs exactly as written.
2. Fill in the "Jira key" column above.
3. Choose what happens to the files in this folder:
   - **Option A (recommended):** replace each file's body with the ticket link, the version line and a list of clause IDs with their one-line titles, so citations still resolve here. Tell AI assistants to read the live ticket (the developer's AI needs Jira access for this).
   - **Option B:** keep the files as a read-only snapshot for developers without Jira access, labelled with the ticket key and version it was copied from. A snapshot can go stale: whenever the ticket version rises, refresh it.
4. Nothing else needs to change: the guides, `AGENTS.md` and the tools cite clause IDs, which stay the same.

## Status

All seven policies are drafts, not yet Jira tickets: UI-6 at version 1 (11 Nov 2026); UI-7 at version 2 (14 Nov 2026), decided by the policy owner; and, on 16 Nov 2026, UI-1 at version 4, UI-2 at version 7, UI-3 at version 3, UI-4 at version 6 and UI-5 at version 3. The restore of the EncoreMed palette in those was proposed by the dev lead; it and their other changes (the glass navigation and its toggle button, the colours of the filled controls, the icon and light-and-dark rules, the dropdown arrow and pop-out alert rules) were approved by the policy owner on 16 Nov 2026 (SCP-11, EE-1 GOV-18; see "Decisions taken on 16 Nov 2026"). UI-2 version 5 (the icon set changed from Lucide to PrimeIcons, and the more muted dark aurora) was approved by the policy owner on 16 Nov 2026 (SCP-11, EE-1 GOV-18). UI-2 versions 6 and 7 (the information blue's own value, then its tints and dark values) and UI-1 version 4 (the visual review looks at every information tint on its real background) were approved by the policy owner on 16 Nov 2026 (SCP-11, EE-1 GOV-18); the values were confirmed by the baseline team on 16 Nov 2026. There is no separate designer review of the design values before release: the team that owns this baseline confirms them, and the only final review is the product team's review of the built app on its real screens (SCP-15). **Policy owner:** the role EE-1 GOV-18 names, which approves every change and every dated exception (SCP-11). Who holds the role is recorded outside the policies, never in them. Anything about the interface that the engineering (EE) policies do not define is defined here.

## Decisions taken on 15 Nov 2026

The policy owner chose the Glass aurora look as the default for every product ("replace the default", 15 Nov 2026; EE-1 GOV-18), after comparing sixteen visual styles and twenty layouts on a prototype screen. Drafted by an AI agent. A product's conformance record pins UI-2 v3 and UI-3, UI-4 and UI-5 v2 from now on; rows pinned lower are stale and are checked again within the time EE-53 CF-4 allows. The adopting repository keeps the review record. Rows of the tables below that describe the navy look are the history of earlier decisions; where they differ from this table, this table is current.

| Decision | Where |
|---|---|
| 15 Nov 2026: the palette became indigo (indigo primary `#3A35A8`, violet secondary, deep indigo headings, a lavender page colour), with the brand greens and mint kept. 16 Nov 2026, proposed by the dev lead and approved by the policy owner: the palette is the EncoreMed navy blue and green again (primary `#023C6E`, secondary blue `#16537A`, grey text and page colour as in version 1); the aurora and glass, the display face and the dark theme stay, tinted blue to mint, and the dark theme's values are derived from the navy. The brand shades are derived from the primary by the standard derivation. Token names did not change, so products and client themes keep working | FND-1, FND-4, FND-15, FND-20, THM-2, THM-5 |
| Status colours, their shapes and their values do not change. Information blue is a fixed colour, no longer a palette colour | FND-2, FND-3 |
| The default chart colours do not change: they are a data palette, kept apart from the brand so their measurements hold. Teal (6) reaches 2.9:1 directly on the new page colour, so it is not used on a chart drawn straight on the page background | FND-17 |
| The page shows an aurora gradient and page-level containers may be glass; fields, menus, dialogs and toasts stay solid. Contrast is checked on the glass over each gradient stop, in both themes, and there is a solid fallback | FND-20 |
| Manrope is the display face, for headings of 18 and larger and for large numerals only. It was not made the interface face, as first drafted, because its capital I and lower-case l measure almost identical; Public Sans stays for body text, labels, controls, data and identifiers | FND-5, FND-6 |
| The dark theme takes the Glass aurora dark values; its rules do not change | FND-15 |
| The now card, unit rows, measure bars and the command page are added. The command page is a *May* arrangement and an example, not a template. Segmented control, live data, attention list and dashboard panel gain web reference classes | CMP-38 to CMP-41, CMP-28 to CMP-30, CMP-33 |
| A client theme does not theme the aurora or the glass: it keeps them, or the product sets its own and checks them | THM-12 |
| Later the same day (UI-4 v3): a place card for boards of beds, chairs or rooms, read at a glance with icons and short tokens; identity masked by default with a reveal on the card and one switch for the board; a clinical score names its instrument; a turnover card for a place with no occupant; a level chip that draws up to five steps as pips and more as a meter; the worst alert pops out of the card's top edge and covers nothing | CMP-42 to CMP-45, CMP-31 |
| Later again (UI-4 v4): a wall display is one screen with no controls and no scrolling, scaled as a whole; the filter in force, a clock and the exact update time in its head; identities masked with no reveal; the key printed on it | CMP-46 |
| Later again (UI-4 v5), at the policy owner's go-ahead: a wall display is a display others can see, wherever it hangs, so a tile carries the place, one status word and approved icons only, never a name, initials, record number or score, and the display never says "none" for an icon; a board larger than one screen shows whole groups in pages that change at a fixed interval, with the urgent items and the whole-board figures on every page and each page's count of places needing action shown | CMP-46, CMP-47 |

## Decisions taken on 14 Nov 2026

Drafted by an AI agent from a review of how layout and flow quality is controlled, and approved by the policy owner on 14 Nov 2026 (EE-1 GOV-18). A product's conformance record pins UI-1 v2 and UI-7 v2 from now on; rows pinned to version 1 are stale and are checked again within the time EE-53 CF-4 allows. The adopting repository keeps the review record.

| Decision | Where |
|---|---|
| A clause of evidence type *test* is met only by a named test with a recorded result, judged by the test and not by the author; an automated check is shown to fail on its defect before it is trusted (EE-53 CF-3, EE-42 TR-18) | SCP-16 |
| Every UI-7 clause tested in a browser states its pass mark in a *Test:* line; step counts come from the browser, not the walkthrough | UX-2 to UX-11, UX-12 |
| Tasks that control a named patient-safety hazard are tested with users; clinical scenarios include an interruption and a look-alike patient; the user test is kept as a record | UX-12 |
| An independent usability review (heuristics of Zhang and others 2003, cognitive walkthrough, severity 0 to 4) by someone other than the author, before a release that changes a key task (EE-1 GOV-16) | UX-14 |
| The baseline defines one dark theme, by role: a surface role and an on-fill text role replace white in component rules; status colours keep their hues, icons and words; the navigation stays navy; contrast is checked in both themes; it applies only when chosen. The policy owner asked for it on 14 Nov 2026; its colour values were confirmed by the baseline team on 16 Nov 2026 and are checked again on the real screens at the product team's review (SCP-15) | FND-15 |
| Key tasks measured after release: time against target, abandoned drafts, going back; wrong-patient retract-and-reorder for products that place orders; override measures stay with EE-61 R6 | UX-15 |

## Decisions taken on 11 Nov 2026

All of these are written into the clauses listed.

| Decision | Where |
|---|---|
| The UI policies have the same policy owner as the engineering policies, the role EE-1 GOV-18 names; no person is named in a policy (EE-1 GOV-18, EE-53 CF-1) | every policy header |
| Topics the EE policies cover are not repeated; everything else about the interface is defined here | SCP-11 |
| Brand green and status green are separate; status uses the classic status green | FND-1, FND-2, FND-3 |
| Information blue is its own vivid azure `#0061C2`, of the brand blue's family. The main colour is apart from the brand blues it was measured against (at least 8.9 by CIEDE2000 from the secondary `#16537A`, the navy `#0E4473`, the primary and `--brand-400`; 6.0:1 on white), so information messages look like neither a brand accent nor a heading. Its light tints lean to sky blue (`#C3EBFE`, `#B4E7FE`: 7.3 to 13.2 from the light brand tints). Its dark value is the sky blue `#16ACE6`, at least 8.5 from the dark brand blues and the filled-control blue, with deep blue-teal tints (`#012C3C`, `#043A4A`) at least 10 from the dark brand tints. Separation is claimed only for these measured pairs, not from every brand shade or from the page background. The meaning is also carried by the shape and label (ACC-7). 16 Nov 2026, from the independent review's finding R-01; approved by the policy owner and the values confirmed by the baseline team on 16 Nov 2026 | FND-2 |
| An information tint sits only inside a card or other surface, never straight on the page background or the aurora; the product team's visual review looks at every information tint on its real background. 16 Nov 2026, from the review of UI-2 v7 (R-20); decided by the policy owner | FND-3, SCP-15 |
| Borders that identify a control reach 3:1 | ACC-6 |
| Dates and times follow ISO 8601, extended and basic formats (see the display setting below) | CNT-1, CNT-2 |
| WCAG 2.2 Level AA | ACC-11 |
| Field errors: red border, red alert icon and dark red message below the field; validate on leaving the field or on submit; error summary when a form has more than three errors | CMP-2 |
| One red for errors, destructive actions and critical clinical results, told apart by icon and wording | FND-3 |
| Phone layouts: content gets more concise, not smaller; bottom tab bar with icon and short label; lists as cards; "Load more" instead of pages; dialogs as bottom sheets | FND-16 |
| Toasts stay at least 6 seconds, pause on hover or focus, and are announced to screen readers | CMP-17 |
| 16 Nov 2026 (UI-2 version 5, approved by the policy owner on 16 Nov 2026): the icon set became PrimeIcons, replacing Lucide at 1.8 stroke. Icon set: PrimeIcons (the PrimeVue set, filled glyphs at 20), always taken from an official PrimeIcons release at a pinned version, never drawn from memory; a custom icon only where PrimeIcons has none; platform system symbols allowed on native for standard actions | FND-12 |
| Wording: sentence case, verb-first buttons, plain error messages, one term per thing | CNT-4 |
| Translation and right-to-left text follow the W3C Internationalization best practices, BCP 47, Unicode CLDR and the Unicode Bidirectional Algorithm | CNT-5, CNT-6 |
| Units follow SI and ISO 80000-1 | CNT-3 |
| The engineering policies are authoritative; the UI policies follow their changes without a separate decision. Policy reviews happen when needed, with no fixed cadence | SCP-11 |
| Every destructive action asks for confirmation in a dialog that starts on Cancel | CMP-21 |
| Sidebar: with a mouse it opens over the page on hover or keyboard focus; on touch screens the toggle button controls it; a long item list scrolls while the toggle and profile stay in place | CMP-11 |
| The typeface is chosen per product; the default is Public Sans (open licence, downloaded by each project from its official source). A commercially licensed face is allowed with a suitable licence; any face must meet FND-5: one family in Regular and Bold, distinct I / l / 1 and O / 0, tabular figures, a licence that covers the use | FND-5, FND-6 |
| Standard layout patterns: app top bar as an alternative to the sidebar account row, list-detail, tabs, chips and code labels, stat cards | CMP-22 to CMP-26 |
| After every edit that changes a screen, run the screens in a browser at phone, tablet and desktop width (the browser check); every defect found in review becomes a clause and a check | SCP-12, SCP-13 |
| Typing never rebuilds the field; content stays inside its container; table columns fit at every width | ACC-12, FND-18, CMP-9 |
| A client's colours live in the project's own token file (`app-tokens`) as overrides of the brand tokens; there is no separate theme file | THM-1 |
| Design intents adopted on 11 and 12 Nov 2026 (intents only; layouts stay each product's choice): navigation groups, the page title kept on phones, a context switcher, list toolbars, segmented controls, showing how fresh live data is, an attention list, patient-data masking, defined terms, dashboard panels, long forms, helpful empty states, refresh without hiding content, a clear demo-data label, consistent status labels and plurals, and no text under 13. Avoid redundancy: each action, title and piece of information once per screen | CMP-11, CMP-13, CMP-14, CMP-18, CMP-22, CMP-25, CMP-26, CMP-27 to CMP-34, FND-7, FND-16, FND-19, CNT-4, CNT-5 |
| User experience is a policy of its own (UI-7), applying ISO 9241-11, -110, -143 and -210, IEC 62366-1 for clinical functions, NISTIR 7804 for clinical task testing, WHO patient identification and WCAG 2.2: key tasks have step and time budgets, every summary opens its items, back keeps your place, two identifiers before acting for a patient, testing with real users. No standard fixes a click count, so budgets are set per task | UI-7 |
| Design intents adopted on 11 and 12 Nov 2026: breadcrumb, notifications, work queue by stage, filter chips, a global bar variant of the top bar, an environment label. Patterns that would break existing clauses (the same counts shown three times, small text, an unclear floating icon) were not adopted | CMP-14, CMP-22, CMP-25, CMP-35 to CMP-37 |
| Colour checked against medical conventions (IEC 60601-1-8, ISO 3864-1) and for colour blindness (CIEDE2000, simulated protan, deutan and tritan vision): the navigation is a darker navy and actions stay navy; greens and mint are accents; warning is amber-yellow with a triangle (orange looked like red to deutan readers); the pressed state is mint-teal (amber had read as caution); chart colours 2 and 5 are royal blue and purple (coral and green had read as danger and success) | FND-1, FND-2, FND-3, FND-4, FND-17, ACC-3, THM-8 |
| Dates and times are ISO 8601 and 24-hour by default; a user or app setting may switch the display to DD-MM-YYYY and the 12-hour clock with AM/PM; data exchange, files, exports and logs stay ISO | CNT-1, CNT-2 |
| All chart colours (categories and scales) are chosen per project. The default set (starting from the brand navy, chosen by measured contrast and colour-blind distinctness) is a starting point; any set must reach 3:1 against whatever is behind the chart (charts may be transparent), stay distinct for colour-blind readers and avoid the status colours | FND-17 |
| Target sizes follow the published standards: touch 44×44 on the web and iOS (WCAG 2.5.5 and the iOS guidelines) and 48×48 dp on Android (the Android guidelines), on phones and tablets alike; mouse targets at least 24×24 or spaced (WCAG 2.5.8). Touch is decided by the input, not the screen width | ACC-9, SCP-12 |
| The package ships no example screens or scripts: the shared CSS, the markup catalogue and the written behaviour (implementation guide section 8) are the reference, and every product designs its own screens. A small demo app pulled products towards its layouts and fell behind the policies | SCP-8 |
| Every product keeps a conformance record (`ui-conformance.md`): one row per screen and component, with the clause IDs it follows, the evidence, the date and a status; it is the engineering conformance table of EE-53 CF-3, organised by element, with that policy's statuses, time limits, exceptions and gate. Updated in the same change as the element; the guard checks it | SCP-14, SCP-9 |
| A visual review by screenshot, once before work is reported, not after every edit (to keep it affordable): each changed screen at phone, touch-tablet with the navigation expanded, and desktop width, plus changed layout states, looked at against a short list. Screenshots are kept outside the project, deleted after each check and never committed; the record notes the review in words | SCP-15, SCP-9, SCP-12 |

## Decisions taken on 16 Nov 2026

The palette restore (above) and the rows below were approved by the policy owner on 16 Nov 2026 (SCP-11, EE-1 GOV-18).

| Decision | Clauses |
|---|---|
| The navigation is glass like the cards: translucent navy over the aurora, which runs behind it. In the light theme it runs from the dark navy to the darkest navy at 92%; in the dark theme from the primary navy to the dark navy at 84%. The selected item is a lighter blue with a thin light edge in both themes and in every state (resting, hover, focus, pressed). White text on all of it is checked on the glass over each gradient stop and over white | FND-20, CMP-11, ACC-6 |
| The filled navy controls (the primary button, a selected chip, the current step, the current page, a checked box) take the navigation's navy tone, derived from the navigation tokens, so the controls and the navigation read as one navy; in the dark theme they are a saturated light blue (`#6FB5F6`) under dark text. Links, outlines, text and data fills keep the primary navy | FND-4, CMP-1 |
| A dropdown's arrow keeps at least 12 from the trigger's edge (a native select's arrow is drawn by the CSS); a pop-out alert's wording is never cut off (it fits on one line on the narrowest card, the longer wording is in the accessible name and a hover title); every navigation icon is 20 and, in the collapsed rail, centred in its square, the glass edge taking no width from the rail | CMP-7, CMP-45, CMP-11, FND-12 |
| The dark theme changes values and nothing else: a control has the same borders, rings, edges, shadows and outline in both themes, in every state. The navigation, dark in both themes, has one focus ring in both: white, then a mid blue | FND-15, ACC-5 |
| Both rules came with checks in flow-kit (SCP-13): `measure` checks that icons are centred and `themeParity` that controls keep the same structure in both themes. Each is shown to fail on its own defect in the self-test and on the pages that had it | SCP-12, SCP-13 |

## Decided questions

| # | Question | Affects |
|---|---|---|
| 1 | ~~Conformance records~~ | Decided 13 Nov 2026: every product keeps one (SCP-14), see the decisions above. |
