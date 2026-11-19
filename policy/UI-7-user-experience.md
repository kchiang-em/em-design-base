# UI-7 User experience: tasks, navigation and flow

Draft key: UI-7 · Clause prefix: `UX` · Version 5 (draft, 17 Nov 2026) · Policy owner: the role EE-1 GOV-18 names

Version 1 is the text of 12 Nov 2026. Version 2 gives every clause tested in a browser its pass mark (UX-2 to UX-11), sharpens UX-12, and adds UX-14 (independent usability review) and UX-15 (measured after release). Version 2 was approved by the policy owner on 14 Nov 2026 (SCP-11, EE-1 GOV-18). Version 3, of 17 Nov 2026, after the test of a patient-facing screen: UX-13 sets a larger text size for what a patient reads and keeps the contact details visible on phones; UX-16 (acting for another person) is new. Requested by the policy owner on 17 Nov 2026; approved by the policy owner on 17 Nov 2026 (SCP-11, EE-1 GOV-18). Version 4, of 17 Nov 2026, after the patient-safety review of the 17 Nov changes, makes the band of UX-16 show a second identifier when the person acted for is a patient (UX-4), says what the band shows when that identifier is not recorded or is masked, and gives the change its acceptance examples. Drafted by an AI agent at the policy owner's request; approved by the policy owner on 17 Nov 2026 (SCP-11, EE-1 GOV-18). Version 5, of 17 Nov 2026, adds UX-17 (the layout plan: every data element of a screen with its source and its class, what a safety rule is, the safety trace of every safety rule a screen traces to, and the notice that stands in for a safety element on a small screen) and has UX-6 hold the main action at the foot of the screen, outside the part that scrolls, wherever the zones of a screen stack. Drafted by an AI agent at the policy owner's request; approved by the policy owner on 17 Nov 2026 (SCP-11, EE-1 GOV-18).

Open items: (1) no policy sets target times for a product's key tasks (UX-2); default: the product's specification, else the product owner; (2) a product's specification declares the level of each safety check these policies require of it (for example opening a second patient), and says it adopts these policies; default: state both at the specification's next change; decided by the policy owner; (3) whether the independent reviewer of UX-14 may be an AI agent, which follows the open item in EE-1 GOV-17 on human or AI approval; default: a person who did not author the work, who may use AI assistance under their own name; decided by the policy owner. (4) New with version 5: UX-17 has been used on two screens only and was reviewed only by its author; its level (Should for every screen, Must for a screen that carries a safety rule or belongs to a key task), its reading of a safety rule (the specification's highest tier, a criterion of that tier, or a control in the hazard register) and whether the marks stay in the built product or only in its test build are the policy owner's to set; default: the level as written, and the marks stay in the built product, where they change nothing a user sees.

## Purpose

UI-1 to UI-6 make a screen look and behave correctly. This policy makes the product work for the people using it: staff who are busy and often interrupted, clinicians who must not act on the wrong patient, and patients or members of the public who use a product only now and then. It covers how people find their way, how many steps a task takes, and what happens when something goes wrong.

## Standards this policy applies

| Standard | What it covers here |
|---|---|
| ISO 9241-11:2018 *Usability: definitions and concepts* | Usability is measured as effectiveness, efficiency and satisfaction for named users, tasks and settings (UX-2, UX-12). |
| ISO 9241-110:2020 *Interaction principles* | The seven principles every screen follows (UX-1). |
| ISO 9241-210:2019 *Human-centred design for interactive systems* | Design from real users, tasks and settings, and evaluate with users (UX-12). |
| ISO 9241-143:2012 *Forms* | Data entry (UX-7). |
| IEC 62366-1:2015+A1:2020 *Usability engineering for medical devices* | Clinical functions where a use error could harm a patient (UX-11, UX-12). Mandatory for any part of a product that is regulated as medical device software. |
| NISTIR 7804 (2012) and NISTIR 7804-1 (2015) *Usability of electronic health records* | How to test critical clinical tasks and find use errors (UX-12). |
| Zhang, Johnson, Patel, Paige and Kubose (2003), *Using usability heuristics to evaluate patient safety of medical devices*, Journal of Biomedical Informatics 36 | The heuristics of the independent review (UX-14). |
| Card, Moran and Newell (1980, 1983), the Keystroke-Level Model | Design-time time estimates (UX-2). |
| Nielsen (1994), severity ratings for usability problems | The 0 to 4 severity scale of the independent review (UX-14). |
| Westbrook and others (2010), *Association of interruptions with an increased risk and severity of medication administration errors*, Archives of Internal Medicine 170 | Why clinical test scenarios include an interruption (UX-12). |
| Adelman and others (2013), *Understanding and preventing wrong-patient electronic orders*, JAMIA 20 | The retract-and-reorder measure of wrong-patient orders (UX-15). |
| WHO Patient Safety Solutions (2007), *Patient identification* | At least two identifiers before acting for a patient (UX-4, UX-11). |
| WCAG 2.2 Level AA (ACC-11) | The success criteria named in the clauses below. |

No published standard sets a maximum number of clicks. The "three-click rule" is folklore and research does not support it. Step and time budgets are therefore set per task by each product (UX-2) and measured.

**How these clauses are tested.** A clause marked *test* names, in a line starting *Test:*, what is checked and what passes. Where it says "an automated browser test", the test drives the product's real screens and records its latest result (SCP-16). A test about where something appears (UX-4 on a banner, UX-6, UX-11, UX-13) runs at every width of the browser check (SCP-12); a test about behaviour (UX-3, UX-5, UX-8, UX-9, UX-10) runs at least at one width. Such a test is a browser case under EE-42 TR-8.2 and follows that policy for its ticket, criteria and evidence (SCP-11). The guides map each *Test:* line to a ready-made check where one exists.

## Clauses

**UX-1 Interaction principles.** [Evidence: record] *Must.* Every screen and flow meets the seven interaction principles of ISO 9241-110:2020:
- **Suitable for the task:** it shows what the task needs, in the order the work happens, and nothing that gets in the way.
- **Self-descriptive:** users can tell where they are, what they can do and what just happened, without training or a manual.
- **As users expect:** the same thing looks and works the same way everywhere (WCAG 3.2.3, 3.2.4), and follows the users' own vocabulary and forms where they exist.
- **Learnable:** a new user can do the common tasks on their first day; experienced users get shortcuts (UX-6).
- **Controllable:** users decide the pace. They can pause, go back, cancel and pick up where they left off (UX-10).
- **Robust against use errors:** mistakes are prevented where possible and easy to correct where not (UX-8).
- **Engaging:** the product feels trustworthy and calm, and never rushes or nags.

**UX-2 Key tasks have step and time budgets.** [Evidence: test, record] *Must.*
- Each product keeps a **task register**: its key tasks (the most frequent ones, and every task where an error could harm a patient or lose money). For each task the register names the user role, where the task starts, the steps it takes and a target time. For example: register a walk-in, book an appointment, check a patient in, take payment, record an allergy.
- Targets come from the product's own plan or specification where it sets them; otherwise the product owner sets them. The policies set no targets for a particular product.
- **Counting steps:** a step is one click, tap or key press that the user must make to move on, such as choosing, confirming or navigating. Typing a value into a field counts as one step for that field.
- *Should:* these default budgets apply unless the register sets others:
  - a key task can be **started from anywhere** in at most 2 steps (navigation, global search or the quick action menu);
  - a key task is **completed** on one screen, or in one short linear flow, without the user leaving it to look something up;
  - the **most frequent task** of a role is reachable in 1 step from that role's home screen.
- Estimate a new flow's time during design with the Keystroke-Level Model (Card, Moran and Newell), and confirm it with timed tests (UX-12).
- A change that adds a step or time to a key task is reported, with the reason (SCP-4).
- *Test:* an automated browser test drives each key task from its start point to done and counts the steps from the clicks, taps and key presses the browser receives, not from the author's account of them. It passes when the count is within the register's budget and, where the register sets a target time, the Keystroke-Level Model estimate is within it. A test whose own steps and the browser's count differ reports no result. Time on devices the model does not cover (touch, scanning, gloved use) is measured with users (UX-12).

**UX-3 Wayfinding.** [Evidence: test] *Must.*
- **Where am I:** every screen shows its page title (CMP-22), the active navigation item, and the context it belongs to (site, patient, visit). A page more than one level deep shows a breadcrumb (CMP-35).
- **How did I get here and how do I get back:** Back returns to the exact previous place, with its filters, sort, scroll position and selection kept. The browser's back button and the platform back gesture do the same. Every distinct screen and filtered view has its own address (URL or deep link), so it can be reloaded, bookmarked and shared without losing the state.
- **Two ways in:** every page can be reached in at least two ways, for example navigation and search (WCAG 2.4.5).
- **Same place, same thing:** navigation, search, notifications and the account menu are in the same place on every screen (WCAG 3.2.3).
- **Role home:** each role lands on a home screen built around its daily work (reception sees today's queue, a clinician sees today's patients). The home screen is a workspace, not a menu of links.
- *Test:* for each list or filtered view, an automated browser test sets a filter, the sort, a scroll position and a selection, opens an item and goes back. It passes when the address, the selection and the filter values are unchanged and the scroll position is within 4 px; and when reloading the address shows the same filters, sort and selection.

**UX-4 Finding a patient and knowing it is the right one.** [Evidence: test] *Must* for products that handle patient records.
- One global search, in the same place on every screen (CMP-22), finds patients by any identifier staff have to hand: name, record number, national ID or passport number, phone. It is reachable by keyboard shortcut, and results appear as the user types (ACC-12).
- Every result, and every screen or dialog that acts for one patient, shows **at least two identifiers** (for example full name and record number or date of birth), following the WHO patient identification guidance. Two patients with similar names are visibly told apart.
- Masking (CMP-31) may hide names in lists and on shared screens. Before any clinical or billing action, the identity needed to confirm the right patient is shown, or can be revealed in one step.
- *Test:* an automated browser test opens every screen and dialog that acts for one patient and passes when at least two identifiers are visible and not empty. With a seeded look-alike pair (names that differ by one letter, birth dates close together), it passes when the two search results differ in an identifier other than the name.

**UX-5 Every summary leads to its items.** [Evidence: test] *Must.*
- A stat card, count, badge, filter chip count, banner, attention item or notification that refers to items opens **those exact items** in one step: the list shows the same number the summary showed, with the filter that produced it visible and removable. An item that refers to one object (an alert about one device, a notification about one invoice) opens that object.
- Back from there returns to the summary (UX-3).
- A number that leads nowhere does not look clickable, and a number that leads somewhere looks clickable and has an accessible name that says where it goes ("Show 9 patients in nursing triage").
- *Test:* for each summary on a screen, an automated browser test reads its number, activates it once and passes when the list shows the same number of items, the filter that produced it is visible and can be removed, and the summary's accessible name holds the number and words that say where it goes.

**UX-6 Actions where the work is.** [Evidence: test] *Should.*
- The main action of a screen is visible without scrolling, in the same position on every screen of its kind (CMP-27). On phones it stays reachable at the bottom (FND-16), and wherever the zones of a screen stack (FND-21) it is held at the foot of the screen, outside the part that scrolls, with the reason beside it when it cannot be taken yet. Nothing scrolls under it, so it covers no control and no control takes the focus behind it (ACC-9, ACC-11). The foot holds the main action and that one line and nothing else, and takes no more than about a fifth of the screen's height. On a phone it sits above the tab bar, which keeps the safe area (FND-16). Under 568 high nothing is held (FND-21 short screens): there is no foot, and the main action is in its usual place in the content.
- An action on one item sits on that item (its row or card). Less frequent actions go into the item's "More" menu.
- A **quick action** menu, reachable from every screen, starts the product's most frequent create tasks (register walk-in, book appointment, new invoice), so they never need navigation first.
- Frequent actions have keyboard shortcuts, listed in the product (for example in the account menu). Shortcuts never replace a visible control (ACC-8).
- An action the user cannot take is either hidden (when they never can) or shown disabled with the reason (when they cannot yet, for example "Add a payment method first").
- *Test:* an automated browser test passes when the main action of each screen (the control its layout plan marks, UX-17) is wholly inside the first viewport, without scrolling, at every width of the browser check, and when no control that takes the keyboard focus is wholly hidden behind a part held over the page (ACC-11).

**UX-7 Entering data.** [Evidence: test] *Must.* Data entry follows ISO 9241-143:
- Nothing already known is asked for again (ACC-11). Forms are prefilled from the patient, visit and previous entries, and offer sensible defaults.
- Fields follow the order of the work (and of the paper form staff know, where one exists). Only the fields the task needs are shown; the rest stay optional or behind "More details".
- Faster input is offered where it exists: scanning an identity card or a barcode, choosing from recent values, typing to search a long list.
- A long form saves a draft as the user goes, so an interruption or a timeout loses nothing (UX-10).
- Validation and error messages follow CMP-2.
- *Test:* the draft is tested under UX-10. Prefilling, field order and faster input are checked in the design walkthrough and the test with users (UX-12), because a script cannot tell which values a user already gave.

**UX-8 Preventing and recovering from errors.** [Evidence: test] *Must.*
- Destructive actions ask first (CMP-21). An action that can be undone in one step (so CMP-21 does not require a confirmation) offers **undo** instead: a toast with "Undo" that stays as CMP-17 sets, so confirmations keep their weight.
- Submissions with legal or financial effect (payments, refunds, issuing an invoice or a tax invoice, clinical orders) can be reviewed before they are final, or reversed afterwards (WCAG 3.3.4). The review shows exactly what will happen ("Charge 120.00 to the card ending 4421").
- An error never loses what the user entered. The message says what went wrong and how to continue (CNT-4).
- A session timeout warns at least 2 minutes before, lets the user extend it, and keeps unsaved work for when they sign in again (ACC-11).
- *Test:* an automated browser test passes when a destructive action's confirmation opens with the safe choice focused (CMP-21); an action without a confirmation offers Undo and undoing restores the item; a refused submission keeps every value entered; and the timeout warning appears at least 2 minutes before the timeout and extending keeps the work. That a review screen states exactly what will happen is checked in the walkthrough (UX-12).

**UX-9 Feedback and response time.** [Evidence: test] *Should.*
- Every action shows a visible response within about 0.1 second (the pressed state, ACC-3, counts).
- An action that takes longer than about 1 second shows progress. One that takes longer than about 10 seconds shows how far it has got, and the user can keep working or cancel. These thresholds are the long-established limits of human response perception (Miller 1968; Card, Moran and Newell 1983).
- The result of an action is visible where the user is looking: the saved item updates in place, and a toast only adds a confirmation, never carries it alone (CMP-17).
- Data that changes while the screen is open says how fresh it is (CMP-29).
- *Test:* an automated browser test performs each saving action and passes when the page does not reload, the result appears where the action was taken, and, where the result takes more than 1 second to appear, a progress indicator was shown. The time is recorded with the result.

**UX-10 Interruptions and switching.** [Evidence: test] *Must.*
- Leaving a task and coming back finds it as it was: drafts, filters, selected tabs and scroll position are kept for the session (UX-3, UX-7).
- Working on two patients at once is either supported safely (each in its own clearly labelled tab or window, with the patient identity always visible, UX-4), or, where a product does not support it, opening a second patient raises a safety check under EE-61: it names both patients, the product specification declares its level (R2, R3), it is never a dead end (R1) and it is audited (R4). It is never silently blocked and never half supported.
- Notifications never take focus or cover the work. Only a critical, time-bound event (for example a critical result or an emergency call) may interrupt, and it says what to do.
- *Test:* an automated browser test enters values in each long or key-task form, leaves for another screen, reopens the item from scratch and passes when every value is as it was left. Opening a second patient is tested as the product supports it: both identities stay visible, or the safety check appears with both patients named.

**UX-11 Clinical safety.** [Evidence: test] *Must* for functions that create, change or display clinical information.
- A screen about one patient keeps that patient's identity and critical alerts (allergies, alerts set by clinicians) visible at the top, without scrolling, on every tab and step.
- An alert interrupts only when it matters for the action being taken, and says why. Repeated or low-value alerts are reduced, because alert fatigue causes real alerts to be missed.
- An alert that stops an action until the user responds is a safety check under EE-61: the product specification declares its level, the safer path is offered first, and the user can always continue on the path its level allows.
- Clinical values show their unit, and their time where it matters (CNT-2, CNT-3). An abnormal value is marked with an icon and words, not colour alone (ACC-7).
- Where any part of the product is regulated as medical device software, that part follows IEC 62366-1 in full: use specification, hazard-related use scenarios, and formative and summative evaluation.
- *Test:* an automated browser test passes when, on every tab and step of a screen about one patient and at every width of the browser check, the patient's identity and the allergy and alert status are wholly inside the first viewport; and when each alert state (for example none recorded, none known, alerts present) has an icon and words and no two states look the same once colour is removed (ACC-7).

**UX-12 Evidence with real users.** [Evidence: record] *Must* before a release that adds or changes a key task (UX-2).
- **During design:** walk through each changed key task against its budget and do one pass with the keyboard only. Once the screen runs, the step count and the time estimate come from the browser test of UX-2, not from the walkthrough.
- **Choosing the tasks:** the key tasks tested with users include every task that controls a patient-safety hazard the product's specification names, so that testing follows harm as well as frequency.
- **With users:** test key tasks with people from each role that does them (ISO 9241-210), in a setting like theirs and on the devices they use (a bedside terminal, a computer on wheels, a handheld). Record task success, time, errors and close calls. *Should:* about five people per role per round of design testing. Use NISTIR 7804 for critical clinical tasks.
- **Clinical scenarios:** for a task that acts for one patient, the scenario includes an interruption partway through and a look-alike patient in view, because interruptions during medication rounds are associated with more procedural failures and more serious errors (Westbrook and others, 2010), and similar names are a recognised cause of wrong-patient errors (WHO Patient Safety Solutions, 2007).
- **Record:** the protocol, the scenarios, and per participant and task the result, the time, each use error and close call. The test with users is evidence of type *record*: the task register shows the date and the number of people, and the results are kept where the product keeps its test records. Recordings follow the product's privacy rules and are never stored in a repository.
- **Satisfaction:** *Should:* measure with the System Usability Scale (Brooke 1996) after testing, and treat a score below 68 (the average across published studies, Sauro 2011) as a reason to improve before release.
- A task that misses its budget, or a use error that could harm a patient or lose money, is fixed before release, or accepted in writing by the product owner with the reason (SCP-13 applies to every use error found).

**UX-13 Patient-facing screens.** [Evidence: test] *Must* for anything a patient or member of the public uses: a portal, kiosk, reminder or app.
- Written for a lay reader: plain words, no internal codes or clinical shorthand, one task per screen.
- Available in the languages the product's market requires, named in its specification (CNT-5).
- Built for phones first (FND-16), usable with large text (WCAG 1.4.4), and never dependent on a mouse.
- A patient can always see who to contact and how, in the same place on every screen, phones included (ACC-11).
- Text a patient reads is at least 16, and labels at least 14 (FND-7 sets the floor for staff products). Dates keep their ISO form (CNT-1), at that larger size.
- The navigation shows its words, as every product's does (CMP-11).
- *Test:* an automated browser test passes when every patient-facing screen meets the measured browser check (SCP-12) at phone width with text enlarged to 200% (WCAG 1.4.4), and the contact details are visible, in the same place, on every screen, at phone width too. Plain wording and one task per screen are checked with lay users (UX-12).

**UX-14 Independent usability review.** [Evidence: record] *Must* before a release that adds or changes a key task (UX-2).
- A reviewer who did not author the screens reviews them. A session or role the author started does not count as independent (EE-1 GOV-16). Who may act as the reviewer is an open item of this policy.
- The review has two parts: a heuristic evaluation of each changed screen against the fourteen heuristics of Zhang and others (2003), which add patient-safety concerns to the general usability heuristics; and a cognitive walkthrough of each changed key task from its start point, asking at each step whether the user would know what to do, see how to do it and understand the result.
- Each finding has a severity on Nielsen's scale, from 0 (not a usability problem) to 4 (a usability catastrophe, to be fixed before release), and a recommendation.
- It passes when no finding of severity 3 or 4 is open. A finding of severity 3 or 4 is fixed before release, or accepted in writing by the product owner with the reason; every finding that reveals a defect follows SCP-13.
- The review is recorded with the reviewer's role (never their name in the policy), the date, the screens and tasks reviewed and each finding with its severity and outcome. The conformance record cites it as evidence for UX-1.

**UX-15 Measured after release.** [Evidence: record] *Should* for every product with key tasks; *Must* for measures of clinical key tasks once the product is in clinical use.
- For each key task the product reports, per month: the median and 90th-percentile time from its start point to done, against the register's target; how often it is started and not finished (abandoned drafts); and how often the user goes back from a step before finishing.
- For a product that places orders for patients, it also reports the wrong-patient retract-and-reorder rate (Adelman and others, 2013): an order retracted within 10 minutes of being placed and placed again by the same clinician for a different patient within the next 10 minutes. It counts likely wrong-patient orders without relying on anyone reporting them.
- Overrides of safety checks are measured as EE-61 R6 sets out and are not restated here; each module's dashboard shows them (EE-49).
- The measures are counts and times, never the content of what was entered, and they identify no patient.
- A key task whose 90th-percentile time exceeds its target for two months running, or a rising retract-and-reorder rate, is recorded as a defect (SCP-13), and the task's row in the register says so. Measures of clinical tasks go to the clinical safety officer role where the product has one.


**UX-16 Acting for another person.** [Evidence: test] *Must* wherever a user can act for someone else: a proxy for a patient, a parent for a child, a member of staff for a colleague or a team.
- While the user acts for another person, a band under the top bar names that person, on every screen, for as long as it lasts ("You are managing Example patient F's appointments"). Where the person is a patient, the band shows a second identifier with the name (UX-4), so two people of one family or one name are told apart: the date of birth where the user is a patient or a proxy, who may not know a record number, and the identifier the product's specification names where the user is staff. The same one is used on every screen. Where that identifier is not recorded for the person, the band says so in words ("date of birth not recorded") and never shows the name alone as if it were complete. On a screen other people may see, the second identifier is masked as CMP-31 says and revealed by the same control as other identifiers; the name stays, since the band exists to name the person. The band has its own tint, which is no status colour (FND-3), and an icon, so it is told apart without colour (ACC-7).
- Every action that changes something names the person it is for, on the control or in its confirmation ("Cancel Example patient F's visit").
- Switching to another person is a deliberate step with the person's name; it never happens as a side effect of a filter or a search.
- *Test:* an automated browser test switches to another person and passes when the band with that person's name, and for a patient a second identifier, is visible on every screen it opens, and every control that changes something carries the name in its label or its confirmation.
- This clause sets what is shown and stops no user: whether switching person asks for a confirmation is a rule of the product's specification, at the level it declares there (EE-61 R3, R8).
- *Acceptance examples for version 4* (EE-13 BC-5), which the product's own browser cases prove:

| ID | Kind | Given | When | Then |
|---|---|---|---|---|
| UX-16-AC-01 | success | A proxy who acts for a patient | Any screen opens | The band shows the patient's name and date of birth |
| UX-16-AC-02 | success | A member of staff who acts for a patient | Any screen opens | The band shows the patient's name and the identifier the specification names, the same one on every screen |
| UX-16-AC-03 | missing | A patient with no date of birth recorded | The band shows to a proxy | It shows the name and says in words that the date of birth is not recorded |
| UX-16-AC-04 | boundary | Two patients of one name whom one proxy acts for | The proxy switches from one to the other | The band's second identifier differs between them |
| UX-16-AC-05 | boundary | A screen other people may see, with masking on | The band shows | The name shows and the second identifier is masked, with the reveal control of CMP-31 |
| UX-16-AC-06 | failure | A band that shows a patient's name with nothing after it | The product's browser test runs | It fails |

**UX-17 Layout plan.** [Evidence: record, test] *Should* for every screen; *Must* for a screen that carries a safety rule or belongs to a key task (UX-2).
- A **safety rule** is a rule the product's specification gives its highest safety tier, a rule one of whose acceptance examples it tiers so, or a rule its hazard register names as a control of a hazard; on a screen about one patient it is also the identity and the alerts of UX-11. An element **carries** the rule when it is what that rule has the user see on this screen. A screen **belongs to a key task** when the task register names it (UX-2) or, where the product has no register yet, when its specification gives the screen a step budget.
- Before a screen is drawn, its **layout plan** lists every data element the screen shows. For each it gives the **source** (the journey step, rule or acceptance criterion of the product's specification that needs it) and the **class**:
  - **always in view**: on the first screen, and never taken out of view by scrolling, a filter, a sort or a collapsed part, at the reference screen and wider (FND-21);
  - **first screen**: on the first screen when the screen opens (FND-21);
  - **one tap**: reached in one step from the first screen, by a control that says what it opens;
  - **never before** a named event: withheld on purpose until then (for example a figure the user must first count or work out for themselves, as in an independent double check).
- An element with no source is not on the screen. A source with no element is a gap, and the plan says so.
- *Must:* an element that carries a safety rule (for example who the patient is, an allergy or an alert, something overdue, how fresh live data is) is classed always in view or first screen. It sits above or beside the main content, or is held in view inside it; never after it. Its detail may be one tap away; the fact that it exists may not. The plan names the rule beside the element.
- *Must:* the plan holds a **safety trace**: every safety rule the screen traces to in the product's specification, each with the element that carries it, or with the reason it has none on this screen (the rule sets what the screen leaves out, it shows only when something is tried, or it belongs to another view of the screen). A safety rule that is in neither is a gap.
- *Must:* on a screen too small to open with a safety element on it (a phone, a small tablet), a **notice** of the element is on the first screen instead. It says what the element is and how many there are, in the element's own words ("1 uncovered session"), and it is a link: one step brings the element onto the screen and moves the keyboard focus to it. Each such element has its own notice. An element with nothing to show has no notice; data that did not load is said where the screen says how fresh its data is (CMP-29), so that no notice is never read as nothing there. The notices sit with what must not be missed: at the head of the pinned strip (CMP-50) or, on a screen without one, as the first line of the part that scrolls. The plan names the sizes where each notice stands in for its element.
- The plan states the screen's **load** in numbers: how many items a busy day brings (rows, columns, people, items that must not be missed), each with its source in the specification, or marked as the designer's assumption where the specification gives none. The screen is drawn and reviewed with that load (FND-21).
- The plan sets the **order of reading**: the elements follow the order in which the user works, and where the user copies from a paper or from another screen, the order of that source. For a part larger than its space (a list, a grid), the plan names what is current (now, the next item, the first that needs the user) as an element of its own, classed first screen.
- The plan names the screen's **main action** (UX-6) and each place it is drawn in.
- The plan is kept with the screen's design. The built screen marks each planned element with its class, a safety element with its rule, a notice with the rule of the element it stands in for, the main action, and the main zone (the part that holds the work items or the form) where no pattern names it, so that a test can find them.
- *Test:* the automated browser test of FND-21 reads the marks. It also passes only when every element marked with a safety rule is marked always in view or first screen and names its rule, and it fails a screen that must have a plan (a safety rule, or a key task) and carries no marks. It fails a safety element that begins after the main zone. At every width of the browser check, and at sizes between them, it fails a safety element that is not on the first screen when the screen opens, unless a notice marked with the same rule is wholly in view and is a link to the element (FND-21); and it uses each notice in view once, and fails one that does not bring its element onto the screen with the keyboard focus on it. Where the specification and the hazard register can be read by a script, a script checks the safety trace against them. Where the plan classes a figure "never before", the test passes only when that figure is nowhere in the page when the screen opens: not in its text, an attribute, a field or a script. The record is the plan itself; the independent reviewer (UX-14) checks what the browser test does not judge: that every element has a source and a class, that the reason a safety rule has no element holds, the words and the count of each notice, that a withheld figure cannot be worked out from what is shown, the order of reading and the load.
