# UI-4 Component standards

Draft key: UI-4 · Clause prefix: `CMP` · Version 9 (18 Nov 2026) · Policy owner: the role EE-1 GOV-18 names

Version 1 is the text of 11 Nov 2026. Version 2 follows the Glass aurora palette of UI-2 version 3 (the word "navy" becomes "primary" or "indigo"; no size or behaviour changes), and adds the now card (CMP-38), unit rows (CMP-39), measure bars (CMP-40) and the command page (CMP-41). Chosen by the policy owner on 15 Nov 2026 (SCP-11, EE-1 GOV-18). Version 3 adds the place card (CMP-42), the turnover card (CMP-43), the level chip (CMP-44) and the pop-out alert (CMP-45), at the policy owner's request of the same day. Version 4 adds the wall display (CMP-46), at the policy owner's request of the same day. Version 5, also of 15 Nov 2026, at the policy owner's go-ahead: a wall display is a display others can see, so its tiles carry the place, a status word and approved icons only, and no identity, masked or not, nor a score (CMP-46); and pages for a board larger than one screen (CMP-47). Version 6, of 16 Nov 2026, follows UI-2 version 4: the primary is the EncoreMed navy blue again (the word "indigo" in version 2's note no longer applies), CMP-45 requires that a pop-out alert's wording is never cut off, CMP-7 that a dropdown's chevron keeps at least 12 from the trigger's edge, and CMP-11 notes that the navigation may be glass (FND-20), CMP-1 fills the primary button in the navigation's navy tone (FND-4), and CMP-11 requires the rail's icons to be 20 and centred; no size or behaviour changes. The palette restore, proposed by the dev lead, and the other changes of version 6 were approved by the policy owner on 16 Nov 2026 (SCP-11, EE-1 GOV-18). The CMP-11 toggle button is a glass button (FND-20). Version 7, of 17 Nov 2026, sets the navigation by the input (CMP-11): every touch screen from 768 gets a fixed labelled rail, each icon with a short label under it, because hover does not exist on touch and icons alone are ambiguous; with a mouse the icon rail still opens over the page on hover or keyboard focus; the toggle that pinned the panel open on touch screens is gone; navigation icons are 24; and adds the resource calendar (CMP-48), after the test of a scheduling screen. Requested by the policy owner on 17 Nov 2026; approved by the policy owner on 17 Nov 2026 (SCP-11, EE-1 GOV-18). Version 6 was approved by the policy owner on 16 Nov 2026 (SCP-11, EE-1 GOV-18); Its palette restore was proposed by the dev lead and is approved by the policy owner too. Version 8, **proposed** on 17 Nov 2026, follows UI-2 version 11 and UI-7 version 5, both proposed the same day: the product's choice of arrangement is made within FND-21 and the screen's layout plan (UX-17); the list toolbar may take two lines and shows a count by status once (CMP-27); and three patterns are added, the work screen (CMP-49), the pinned strip (CMP-50) and the closing form (CMP-51), each with what it does where the zones stack and on a phone; the toolbar's sheet says what it holds and how it applies, a safety element comes first in a side zone, and a pinned strip has a default for more items than it shows; and under 568 high the page header and the top bar scroll away with the page (CMP-12, the policy owner's choice of 17 Nov 2026). Drafted by an AI agent at the policy owner's request; approved by the policy owner on 17 Nov 2026 (SCP-11, EE-1 GOV-18). Version 9, of 18 Nov 2026, from the findings fix of the layout plan pass (record `proposal/baseline-candidates-2026-11-18.md`, B1, B3 to B5): a mouse on a touch screen opens the rail like any mouse, and the rail never opens over, or stays open over, a control in the page that has the keyboard focus (CMP-11); "More" on the phone tab bar is a baseline part (CMP-11); CMP-32 gets its web reference markup (`.defined-term`); and from 1,100 wide the work screen has no minimum height, so a wrapping top bar cannot push the held action off the first screen (CMP-49). No token or component is renamed or removed. Drafted by an AI agent; approved by the policy owner on 18 Nov 2026 at 01:36 UTC ("confirm, approve and merge"; SCP-11, EE-1 GOV-18).

Open items: (1) CMP-31 and CMP-34 to CMP-37 have no web reference markup (CMP-32 has it from version 9), and CMP-27 has it only in the optional pattern file added with version 8; default: build them from the clause with the existing tokens and classes (`guides/IMPLEMENTATION.md` section 6); (2) CMP-38 to CMP-47 were reviewed only by their author and have not been tested with users (UX-12, UX-14); default: a product that uses them runs those tests on its own screens before release. (3) whether staff learn the marks of a place card from the key alone has not been tested (CMP-42); default: a product tests it with its users before release and adds words where they fail. (4) the scale of a wall display has not been tested for reading at a distance, and its pages have not been tested with staff (CMP-46, CMP-47); default: a product tests both on its own screen, at the distance its staff stand, before release, including whether a nurse finds a given place within one cycle of pages. Items (1) to (4) were decided by the policy owner. (5) New with version 8: CMP-49 to CMP-51 and the new lines of CMP-27 were each drawn on one screen, were reviewed only by their author and have not been tested with users (UX-12, UX-14), and the two screens they were drawn on were approved as designs, not as built screens; default: a product that uses them runs those tests on its own screens before release, and the patterns stay *May* until a third screen of each kind has been drawn and tested.

## Purpose

Users move between EncoreMed products. The same component should have the same parts and behave the same way in each, so nothing has to be relearned.

## How to read this policy

- Each clause sets a component's **anatomy** (its parts), its **key sizes** and its **behaviour**. The level of a component clause is **Should** (SCP-2) unless a line says Must; sizes always come from the scales in UI-2, which are Must.
- Sizes are logical pixels: px on web, pt on iOS, dp on Android.
- Every interactive part follows the five control states (ACC-1) and the accessibility rules (UI-3), including the target size (ACC-9): a component whose visible size is smaller extends its tappable area, so the clauses below do not repeat it.
- On native platforms, a platform control that does the same job may replace a component (SCP-6), keeping the anatomy and behaviour described here.
- The layout patterns (CMP-22 onwards) describe the design intent: what the pattern is for, the parts it needs and how it should feel. The arrangement, the exact parts and the wording are the product's choice, made within FND-21 (use of the screen) and the screen's layout plan (UX-17). An example in a clause shows the intent; it is not a layout to copy.

## Clauses

**CMP-1 Buttons.** [Evidence: test] Radius 8, label 14 bold.
- *Primary:* height 48, side padding 20, a fill in the navigation's navy tone (FND-4), white label. Hover is a darker shade of it; disabled is a grey fill.
- *Secondary:* height 40, white fill, 1px light-blue border, slate label.
- *Outline (compact):* height 32, for rows and cards.
- *Icon button:* 36×36, outlined, icon only, with an accessible name (ACC-8).
- *Tinted arrow (list row action):* 36×36, light tint, chevron.
- *Danger:* solid red, height 44; an icon-only 44×44 variant; an outlined variant for delete. Every destructive action asks for confirmation first (CMP-21).
- *Back:* a compact outline button (height 32) with a back chevron and the destination in words ("Back to all items", "All roles"), at the top left of the content it leaves.
- *Text or link:* no container, a bold label in the primary colour. Only for a link inside a sentence or a minor, optional action ("Need help?"). Every other button, including Back, has a visible box, so buttons look like buttons everywhere.

**CMP-2 Text field.** [Evidence: test] Height 48 (44 when compact in a filter bar), radius 8, 1px border, side padding 16. The border darkens on hover; on focus the border turns brand blue and the focus ring shows (ACC-5). Disabled uses the page-grey fill. A label sits above the field. Validating a configurable value when it is saved follows EE-56 (SCP-11).
- *Invalid state:* the border turns red, and an error message appears directly below the field: a red alert icon and dark red text (FND-2), worded as CNT-4 requires ("Enter a date as YYYY-MM-DD, for example 2026-11-11"). The message is linked to the field as its description, and the field is marked invalid for assistive technology. The focus ring (ACC-5) still shows on an invalid field.
- *When to validate:* when the user leaves the field or submits, not on every keystroke. Keep what the user typed. On submit, move focus to the first invalid field; when a form has more than three errors, also show a short summary at the top that links to each field.
- *Helper text* (a format hint) sits between the label and the field, or below the field when there is no error, in secondary text that meets ACC-6.
- *Required fields:* mark the optional ones ("Optional") when most fields are required, or the required ones ("Required") when most are optional, in words, not by colour or an asterisk alone.

**CMP-3 Password field.** [Evidence: test] A text field (CMP-2) with a 36×36 show/hide button inside it, 8 from the right edge, with an accessible name that says what it does ("Show password").

**CMP-4 Search field.** [Evidence: test] A magnifier icon on the left; a 24 round clear (×) button on the right, shown only while there is text.

**CMP-5 Checkbox.** [Evidence: test] 18×18, radius 4, 1px grey border. Checked is a fill in the primary colour with a white check. The label is part of the touch target.

**CMP-6 Switch.** [Evidence: test] 42×24 with a round knob that travels 18. On is green.

**CMP-7 Dropdown (single select).** [Evidence: test]
- *Trigger:* shaped like a text field (height 44), or compact (height 32, for example "rows per page"), with a chevron that rotates when open and an optional prefix label ("Zone:"). *Must:* the chevron keeps at least 12 from the trigger's edge, on a native select too (where the browser would draw its arrow against the edge, the arrow is drawn instead).
- *Panel:* opens 4 below the trigger (above it near the bottom of the screen); lists options up to a height of about 200, then scrolls; marks the selected option with a check; may end with a short footer note.
- *Behaviour:* opens on tap, click or the down-arrow key; focus moves to the selected option; choosing an option closes the panel and returns focus to the trigger; Escape and an outside tap close it (ACC-10). On native apps, prefer the platform picker when it fits (SCP-6).

**CMP-8 Multi-select with search.** [Evidence: test] The dropdown's trigger and panel (CMP-7), plus:
- a search field (height 36) at the top of the panel, a checkbox before each option, and "No results found" when the search matches nothing;
- the trigger shows "All …" when nothing is selected and the selected names when something is; a clear (×) button appears when something is selected;
- the panel stays open while the user picks several options.

**CMP-9 List or table.** [Evidence: test] A white card (radius 12, 1px border). The header row has small uppercase bold grey titles with wide letter-spacing. Rows have a hover tint and the mint-teal pressed state (ACC-3), and an optional row action arrow (CMP-1). *Must:* column titles never touch; keep a gap of at least 12 to 16 between columns and give each column a minimum width. *Must:* the columns fit the table at every width that shows it (FND-18): the minimum column widths, the gaps and the row padding together never exceed the table's width. Where they would, hide lower-priority columns at that width, or switch to the card layout of FND-16; never let cells or rows run past the table. Clickable column headers follow EE-55, and decimal values in cells follow EE-52 (SCP-11).

**CMP-10 Pagination.** [Evidence: test] Shown above and below a paged list. Parts: "Showing 1–10 of 24", a "Rows per page" dropdown (5, 10, 20), and the buttons **First, Previous, up to five page numbers, Next, Last**.
- Buttons are 32×32 with a 4 gap; the current page is the primary colour with a white number.
- At most five page numbers show, in a sliding window; First and Last jump to the ends.
- First and Previous are disabled on the first page; Next and Last on the last.
- On narrow screens, the four labelled buttons become icon-only, keeping their accessible names. On phones, pagination follows FND-16.

**CMP-11 Navigation (sidebar).** [Evidence: test]
- The navigation may be glass (FND-20). *Must:* its form depends on the input, never on the screen width alone:
  - **Touch screens from 768 (tablets, touch laptops, any device with touch):** a fixed **labelled rail**, 88 wide: every item shows its 24 icon with a short label under it, 60 tall. Touch alone opens nothing; with a mouse on the same screen, the rail opens as the mouse bullet says (changed in version 9).
  - **Mouse or trackpad only:** an icon **rail**, 72 wide, that opens *over* the page as a **panel** (248 wide, icon and label side by side) when the pointer rests on it (about 150ms) or keyboard focus moves into it, and closes about 300ms after the pointer leaves, when focus leaves, or on Escape (WCAG 1.4.13). The page content does not move. There is no toggle button. *Must:* the panel never opens while a control in the page has the keyboard focus, and closes when one takes it, so it never hides the focused control (ACC-11, WCAG 2.4.11; version 9).
  - **Phones:** the bottom tab bar (FND-16). A rail of more than four destinations shows three, "More" and the account; the active destination always stays in view, and the items under More keep their place on the rail (`.nav-item.nav-more`, `.nav-item.nav-in-more`; version 9).
- *Must:* every item has a short label, about 10 characters at most, because the touch rail and the tab bar show it under the icon on one line; a longer name is shortened in words ("Appointments" becomes "Visits"), never cut with an ellipsis.
- *Must:* a long list of items scrolls on its own; the logo and the account stay in place, so they are always reachable.
- *Must:* every navigation icon is the same 24, larger than the 20 default (FND-12), and centred in the rail, and the logo tile too (FND-12); the glass edge (FND-20) takes no width from the rail. The active item is brand blue with a 3 green edge, a thin light edge in both themes and in every state (resting, hover, focus and pressed), and in the light theme a lighter blue than the navigation, so it stands out from the glass navigation (FND-20); its text stays white (ACC-6) and a keyboard focus ring (ACC-5) still shows round it. An item may carry a count badge: on the item's corner in the mouse rail, beside the icon in the touch rail.
- Top: the logo tile (CMP-20). Bottom (or in the app top bar instead, CMP-22): the account, its avatar with the label "Account", which opens the account menu (sign out, settings, the theme switch).
- *Sections and groups:* related items may be grouped into sections, and an item may hold sub-pages that open in a submenu. The group shows as active while one of its pages is open. *Must:* a submenu behaves as a menu (ACC-10) and closes once an item is chosen.
- On native apps, the sidebar becomes the platform's navigation pattern (tab bar, navigation rail or drawer), keeping the item order, labels and active-state style. On phones, navigation follows FND-16.

**CMP-12 Page header and section heading.** [Evidence: test] A header bar (minimum height about 86) with the page title (26) and a one-line subtitle, and an optional status pill and icon button on the right. Section headings are 20 with a 14 subtitle. Under 568 high the header, like a top bar, is not held: it scrolls away with the page, in one part with the content (FND-21 short screens; proposed with version 8, the policy owner's choice of 17 Nov 2026).

**CMP-13 Status pill.** [Evidence: test] A pill with a 1px border, a 6 status dot (or a status icon) in the status colour (FND-2) and a text label (ACC-7).
- Labels are in sentence case (CNT-4), and the same state has the same label and look everywhere in a product.

**CMP-14 Banner.** [Evidence: test] A 36×36 tinted icon square, a bold title and one short line. The default banner is informational (information blue, FND-2); success, warning and error banners use the tint and icon colour of their status family.
- A note that warns about a consequence is a banner with its icon, not coloured text alone (ACC-7).
- *Must:* a screen that shows invented or test data (a demo, training or sample patient) says so clearly, in words, so it is never mistaken for real patient data.
- *Must:* a product that runs in more than one environment (production, staging, training) shows which one on every screen, in words, in a fixed place. A non-production environment is marked prominently (for example "Training: changes are not real"), so no one enters real work into it or mistakes it for the live system.

**CMP-15 Card.** [Evidence: test] White, 1px border, radius 12.

**CMP-16 Dialog (modal).** [Evidence: test] A centred card (maximum width 390; 430 for the wide variant) with a 48×48 icon, a title (20), a short explanation, an optional field, and two actions.
- *Default variant:* text centred; two equal-width buttons.
- *Wide variant:* text left-aligned; buttons right-aligned (cancel, then the primary action).
- *Must:* the background is dimmed, focus is trapped inside the dialog, and Escape cancels (ACC-10). On phones, a dialog is a full-width bottom sheet (FND-16).

**CMP-17 Toast.** [Evidence: test] A small card at the bottom right with a status-green check and one line, for confirmations only, never for errors or for anything the user must act on. It stays for at least 6 seconds and pauses while the pointer is over it or it has focus. It is announced to screen readers without taking focus (ACC-11). What it confirms must also be visible elsewhere (the saved item, an updated list), so missing the toast loses nothing.

**CMP-18 Loading, error and empty states.** [Evidence: test] *Must:* a list or page is never left blank without one of these.
- *Loading:* a spinner with the word "Loading…", in place of the content that is loading. When content already on screen is refreshed, it stays visible; the refresh is shown discreetly, not as a spinner over the content.
- *Error:* one line that says what failed, and a **Retry** button.
- *Empty:* a short message that says what is empty and, where it helps, why and what to do next, with the action that fills it when the user can take one. An icon and a title may be added.
- A detail pane with nothing selected (CMP-23) says what to do ("Select a role to see its permissions").
- *Not connected:* a screen, tile or figure that depends on a connection that is not set up (a device feed, a payer, a signing service) says so in words ("Not connected") and what would connect it, and names what still works without it. *Must:* it never shows a count, a button or a result that implies the connection exists, and it never shows zero for "not connected" (a value of 0 means measured and none). This differs from an error, which is a connection that was set up and failed (Retry).

**CMP-19 Avatar.** [Evidence: test] A circle with the person's initials on a soft pastel tint. The tints are data colours, not brand colours.

**CMP-20 Logo tile.** [Evidence: test] The product logo sits in a 40×40 tile with radius 12 at the top of the navigation. *Must:* the logo never shrinks, stretches, reflows or is recoloured. A client logo follows THM-11.

**CMP-21 Confirming destructive actions.** [Evidence: test] *Must.* Every destructive action asks for confirmation before it happens: deleting, removing, unpairing, revoking, discarding unsaved changes, and anything else that loses data or a connection or cannot be undone in one step.
- The confirmation is a dialog (CMP-16, wide variant) with a red icon. Its title names the action and the thing it acts on ("Delete template?"). Its text says what will be lost, what is kept, and how to get it back if that is possible.
- Two buttons: **Cancel**, and a solid red button that repeats the action's verb ("Delete template"), never "OK" or "Yes".
- Focus starts on **Cancel**, so pressing Enter by accident does nothing harmful. Escape cancels and focus returns to the control that opened the dialog (ACC-10).
- After the action, a toast confirms it (CMP-17).

**CMP-22 App top bar.** [Evidence: test] An alternative home for the page title and the account, for products that need a global context. A product uses either the top bar or the sidebar account row (CMP-11), never both.
- Left: the page title (26) and an optional one-line subtitle. Right, in this order: page-level status and actions, the current context (for example the site, unit or department) as a chip, notifications if the product has them, and the account button (avatar, name, role, chevron) that opens the account menu with Sign out.
- *May (global bar variant):* a slimmer bar that holds only what is global: the breadcrumb (CMP-35) on the left; on the right, the global search (UX-4), the privacy switch (CMP-31), notifications (CMP-36), the quick action menu (UX-6) and the account. The page title then sits in the page header below it (CMP-12), with the page's own actions. A product uses one variant throughout.
- Global tools keep the same order and place on every screen (UX-3). The global search is the widest of them; the quick action is the only filled button in the bar.
- Minimum height 86, white, with a bottom border; the navigation rail stays on the left. *May:* a more compact bar for dense operational screens; a product uses one height throughout.
- *The context chip* shows where the user is working (an organisation, site or unit); when the user can work in more than one place, it opens a switcher. A long name is shortened with an ellipsis, with the full name available (FND-18).
- On phones the bar follows FND-16: the title stays, secondary parts (subtitle, the name beside the avatar, the long context name) are hidden, and the avatar opens the account menu as a sheet.

**CMP-23 List-detail layout.** [Evidence: test] For managing a set of items (roles, devices, templates): a list pane beside a detail pane.
- *List pane* (320 wide; 260 on tablets): an uppercase title with a count badge, a search field, and one row per item with an avatar or icon, the name, a secondary line (a code or status) and a chevron. The selected row has a brand tint, a brand border and a filled avatar, and is marked as current for assistive technology. A destructive row action (delete) is a separate button, never part of the row's own button, and confirms first (CMP-21).
- *Detail pane:* the item's name as the pane title (26), its code (CMP-25), an on-off switch with a visible label for its state, then tabs (CMP-24) or sections.
- Searching the list filters it in place (ACC-12).
- *Must:* on phones only one pane shows: the list first, then the detail with a Back link to the list (FND-16).

**CMP-24 Tabs.** [Evidence: test] For switching between views of one item.
- A row of tabs under the title, 48 high, label 14 bold, an optional icon and an optional count in a small pill. The selected tab is brand-coloured with a 3 underline; the others are grey and darken on hover.
- *Must:* exposed as a tab list with tabs and one tab panel; the selected tab is the only one in the tab order, the left and right arrow keys move between tabs, and Home and End jump to the first and last.
- *Must:* tabs never wrap onto a second row. When they do not fit (on a phone), the row scrolls sideways, the icons are hidden, and the selected tab is kept in view (FND-18).

**CMP-25 Chips and code labels.** [Evidence: test]
- *Chip:* a rounded label with an optional secondary part in smaller grey text ("Readings · View · Capture"); chips wrap within their area and never run past it. Chips can be grouped under an area heading, beside the chips on wide screens and above them on narrow ones. Chips show information; a chip that does something is a button and follows ACC-1.
- *Filter chip:* a chip that turns a filter on or off, with an optional count of matching items ("Lab 4"). It is a toggle button: its state is exposed as pressed or not, and the selected state is shown by more than colour (a check mark or a filled style with a border, ACC-7). Filter chips that can be combined say so ("Select one or more"). A quick filter ("Pending my actions", "All today") is a filter chip too. The counts follow UX-5.
- *Code label:* a code or identifier in the monospaced face (FND-5) on a light grey tint. *May:* a copy button beside identifiers people copy elsewhere.
- *May:* a small tag after a value that says where it came from ("Pump", "Manual"), so a reader can judge how far to trust it.
- *Must:* chip text, including the secondary part, is 13 or larger (FND-7).

**CMP-26 Stat card.** [Evidence: test] A card with a 48 x 48 tinted icon tile, a large number (26 bold, tabular figures), an optional "/ total" in smaller grey text, and a one-line label. A stat card that counts items opens them (UX-5). A stat that reports a problem uses the status tint of its meaning (FND-2), with a different icon for the good and the bad state (ACC-7). Stat cards sit in a row that wraps to fewer columns, and to one column on phones.
- *May:* a compact stat strip, several numbers side by side in one card, for the top of a list or a dashboard panel (CMP-33).
- *Should:* the same kind of number looks the same on every screen of a product. A number in a status colour also says what it means in words or with an icon (ACC-7).
- *Must:* a money, rate or time figure carries a short **basis line** under its label that says what it counts, in the product's defined terms ("Finalised invoices, before tax"; "Charges less receipts"; "Recorded, not estimated"), so two screens that show the same figure show the same basis (CMP-32 defines the term itself).

**CMP-27 List toolbar.** [Evidence: test] The controls that act on a list are gathered in one place above it, so the user finds search, filters and the main action in the same spot on every list.
- The search comes first and is the widest control; the main action ("New patient") is set apart from the filters, for example at the far end.
- A short count of what the list shows ("229 patients") sits near the list and updates as the user searches or filters (ACC-12).
- *May:* on a wide screen the toolbar takes two lines: what sets the view on the first (the date or period, the view switch, how fresh the data is, the main action), what narrows it on the second (search and filters, with the count beside them).
- A count by status is shown once, on its filter chip (CMP-25, UX-5). It is not repeated as a row of stat cards above the same list.
- On phones, and wherever the toolbar would take more than two lines (FND-21), it follows FND-16: search and what steps through the list (the date, "Now") stay, and what sets and narrows the view moves into a sheet. The button that opens the sheet says what is chosen and how many filters are on ("Clinic today · Day · 1 filter"). In the sheet nothing changes the list until its main button is used, which says how many results the choice gives ("Show 38"); "Clear" takes every filter off and keeps the view. The sheet behaves as a dialog (CMP-16): it takes the focus, Escape closes it with nothing changed, and the focus returns to the button.

**CMP-28 Segmented control.** [Evidence: test] A row of joined options for choosing one of a few related views, such as a period or a severity. The selected option is clearly filled. *Must:* it works with the keyboard and announces the selected option, like a radio group or tabs (ACC-8); a shortened label ("7D") has the full words as its accessible name.

**CMP-29 Live data.** [Evidence: test] A screen whose data changes while it is open, or comes from devices or other systems, tells the user how fresh it is.
- A short line near the data says whether it is live and when it last updated, and offers a way to refresh. When updates stop, it says so, with a warning icon.
- *Must:* the exact time is shown (CNT-2), not only a relative one ("0 s ago").
- A refresh keeps the current content on screen (CMP-18).
- Missing values from a device or system are shown as missing, never silently filled in.
- *Must:* a time or figure that is a projection, not a record, says so on screen ("Estimated 09:45"); a recorded one shows no such label. When the record arrives it replaces the estimate in place, and the screen never shows both as if they were the same fact. A journey, a timeline or a wait that mixes the two labels each point.

**CMP-30 Attention list.** [Evidence: test] On an overview or health screen, problems that need someone to act are collected in one prominent list.
- Each item says what happened in plain words, what it affects, and since when; it offers the action that deals with it. Technical detail (codes, counts) is secondary, for support staff.
- The most severe and oldest items come first, and severity is shown by icon and word as well as colour (ACC-7).
- An empty list says that nothing needs attention, rather than disappearing.

**CMP-31 Sensitive data masking.** [Evidence: test] Where other people may see the screen, patient names and identifiers can be masked.
- Masked values stay distinguishable (for example by keeping initials or the last few characters), so the user can still find the right row.
- The user can reveal one value at a time, and switch masking for the whole screen; the switch says in words whether data is hidden or shown.
- *Must:* every reveal control has an accessible name that says what it reveals (ACC-8). Who may reveal, and whether reveals are recorded, follows the product's privacy requirements.

**CMP-32 Defined terms.** [Evidence: test] A label, metric or column header that needs explaining shows a short, plain definition. *Must:* a column header follows EE-55. Every other defined term uses the same pattern, so users learn one: the label itself is the control, marked with a dotted underline, and the definition opens on click, tap, Enter or Space (never on hover alone), can be dismissed, and is reachable by keyboard. No second explanation style (a hover tooltip, an info icon) is used for the same purpose. Web reference markup: `.defined-term` with a `.defined-term__label` button and a `.defined-term__def` note (`web/components.css`; version 9).

**CMP-33 Dashboard panel.** [Evidence: test] An overview screen is built from cards, one per area. Each has a title, the few numbers or items that matter most, a short status summary when something needs review, and a way into the full list. Panels reflow to one column on phones (FND-16). Filters that apply to several panels are set once, above them, and a **scope line** under them says in words what the panels now cover: the filters in force, the dates, and how many records they hold ("All outlets · all specialties · 1 to 13 Nov 2026 · 250 invoices"). *Must:* panels on one screen that report the same count show the same count; where they differ because a definition differs, each says which. What each module contributes to the dashboard, and the navigation from it to the details, follow EE-49.

**CMP-34 Long forms.** [Evidence: test] A long form is split into titled sections, with related fields side by side on wide screens and stacked on phones.
- *May:* a summary of the key answers beside the form on wide screens.
- The form's actions are easy to find and in a predictable place; the main action is visually first in importance.
- One save action per form (FND-19). When one screen really saves several things separately, each part and its button make clear what is being saved.
- A value with a fixed set of choices is picked, not typed. Required and optional fields follow CMP-2.

**CMP-35 Breadcrumb.** [Evidence: test] For pages more than one level deep (UX-3): the path from the section to the current page ("Site name › Section › Record 001801").
- Every part except the last is a link; the last is the current page, marked as current for assistive technology. The separator is decorative and hidden from assistive technology.
- It sits at the top left, in the top bar (CMP-22) or above the page title, in the same place on every screen.
- *Must:* on narrow screens it shortens from the start, keeping the parent and the current page, and never wraps onto a second row or runs past its container (FND-18). On phones it may be replaced by a Back button to the parent (CMP-1).

**CMP-36 Notifications.** [Evidence: test] For products that send people messages about their work.
- A bell button in the top bar (CMP-22) with an accessible name that includes the number of unread items ("Notifications, 3 unread"). The badge shows the count (up to "99+") and disappears at zero; its text is 13 or larger (FND-7).
- It opens a panel (a menu on desktop, a sheet on phones, ACC-10) with the newest first. Each item says what happened, to what, and when (CNT-2), and opens the object it is about (UX-5). Opening an item marks it read; "Mark all as read" is at the top.
- Notifications never interrupt (UX-10). Only a critical, time-bound event may also appear as a banner or dialog, and it is still listed here. *Critical* is the product's own highest alert class (the engineering and product specifications define it); this policy does not. Unread is kept per user and shared across that user's devices.

**CMP-37 Work queue by stage.** [Evidence: test] For work that moves through stages in order, such as a clinic visit (registration, triage, consultation, pharmacy, payment, completed).
- Stages appear in workflow order, each with the number of items in it and, where it matters, how long the oldest has waited. A stage opens its items (UX-5).
- Each item shows at least two identifiers (UX-4), its current stage and status, and how long it has been in that stage. Moving an item to the next stage is an action on the item (UX-6), and the item moves in place without the list being rebuilt (ACC-12).
- One screen shows the stage counts once (FND-19): as a stage list, as filter chips, or as stat cards, not all three.
- *Should:* every worklist in a product uses one **work-item row**, so a user who knows one knows all: priority; the person or thing and its reference (two identifiers, UX-4); the current work; who it is assigned to; due or elapsed time; status (ACC-7); and the one action that opens it. A row's action opens the item, and the quick filter "Pending my actions" (CMP-25) shows only rows assigned to the user or their role. A worklist adds columns only for what its work needs; it does not rename or reorder these.

**CMP-38 Now card.** [Evidence: test] Where a screen exists so that someone decides what to do next, the single most urgent item of its attention list (CMP-30) is shown first, on its own, above everything but the filters.
- It says what to do in plain words, who or what it concerns with two identifiers (UX-4), how long it has waited, and who owns it; "owner: none" is said in words.
- *Must:* it has one main action (UX-6). A second action is a plain secondary button, and there is never a third.
- *Must:* its urgency is shown by icon and words as well as colour (ACC-7), and the waiting time is a number with its unit, read out with its meaning ("Waiting 25 minutes").
- When other items are also past their limit, it says how many, and that count opens them (UX-5).
- When nothing needs attention, the card stays and says so (CMP-30).
- The item also keeps its place in the attention list, marked as the current one, so the order is visible; this is a deliberate repeat (FND-19), and the list does not repeat its action.

**CMP-39 Unit rows.** [Evidence: test] For comparing the units someone is responsible for (wards, rooms, sessions, sites): one row per unit, and the row opens the unit.
- Each row shows the unit's name, its status with the reason in a few words, then the few numbers that explain the status. Rows are ordered worst first.
- *Must:* the status is an icon and a word (ACC-7), using the product's defined statuses; the row's edge or tint may repeat it, never replace it.
- *Must:* a unit whose data is missing shows "No data" in every cell the data would fill, never a zero or a blank, and is counted as needing review in every total and filter on the screen (CMP-29, CMP-33). The screen says which units are left out of a total, and why.
- A shortfall is stated per unit and summed across units as a count of units and a total; one unit's surplus never hides another's shortfall.
- Counts above the rows filter them, and each count opens its items (UX-5); the counts, the rows and the summary panels agree (CMP-33).
- On phones each row becomes a card with its labels (FND-16).

**CMP-40 Measure bars.** [Evidence: test] Small bars that show a quantity inside a row or a panel.
- *Mix bar:* the parts of a whole (for example low, medium and high). *Must:* an ordered scale in one hue from light to dark (FND-17), never the status colours, with a legend and the key number in words beside it ("6 high").
- *Limit bar:* a value against its limit, with the limit marked on the track. *Must:* whether the limit is passed is said in words with the warning mark (ACC-7); the fill colour only repeats it.
- *Gap bar:* what there is against what is needed. The gap is drawn dashed and stated as a number; missing data is drawn dashed in grey and says "No data".
- *Must:* every bar has its figure in text beside it (ACC-7); a bar is never the only place a value appears.

**CMP-41 Command page.** [Evidence: record] *May.* A product may arrange an overview that drives decisions as a command page. The arrangement is an example of meeting the clauses it cites, not a template (SCP-8):
- filters set once at the top, with the scope line and the live line (CMP-33, CMP-29);
- the now card (CMP-38);
- two to four dashboard panels of figures, each figure with its basis line (CMP-33, CMP-26);
- the attention list (CMP-30) beside the unit rows it is about (CMP-39).
- *Should:* a panel that explains a figure (a chart, the limits, the gaps) sits beside or directly under the rows, never below a long list without a pointer. A **jump button** next to the figure moves to that panel and puts the focus on it; it is a button, it names where it goes, and it respects the reduce-motion setting (FND-13).
- On phones the order is: filters, now card, panels, attention list, the explaining panels, then the rows (FND-16).

**CMP-42 Place card.** [Evidence: test] For a board of places someone looks after (beds, chairs, rooms): one card per place, read at a glance. It uses icons and short tokens, not sentences.
- *Top:* the place's number or code, the occupant's sex and age and the length of stay as short tokens, and the alert bell with its count, always in the same corner, so a card with no alerts shows a quiet bell.
- *Identity:* the occupant's name and a second identifier (UX-4). *Must:* both are masked by default as CMP-31 says, in a form that still tells two occupants apart (for example initials and the last digits of the record number); the card has a control that reveals this one occupant, and the board has one switch for all of them that says in words whether details are hidden or shown. A masked name is never cut off: where the name does not fit it wraps.
- *Scores:* a clinical score names its instrument before the number ("NEWS2 7"), because the instrument depends on the occupant and the bands depend on the instrument. *Must:* its band is an icon and a colour (ACC-7). A level uses the level chip (CMP-44). A due time is a number of minutes, and says "late" in words with a different icon when it is past.
- *Marks:* one icon for each flag on the occupant (for example a falls risk or an allergy), in the same order on every card. *Must:* each has an accessible name (ACC-8), the key to the marks is printed once on the board, and a card with no marks says so in words, so an empty row is never read as "not loaded" (CMP-29).
- *Foot:* the count of the occupant's open tasks, which opens them (UX-5), with the number that are late in words; then who is responsible, as initials. Someone missing is shown as missing, not left blank.
- *Must:* work about the place itself (a fault, a repair) is shown apart from the occupant's tasks, so the two are never added together.
- The worst alert pops out as CMP-45 describes. The card's edge and tint may repeat its state, never replace the icon and words (ACC-7).
- A card has at most three controls of its own besides opening the occupant: reveal, alerts and tasks. Further actions are on the occupant's page.

**CMP-43 Turnover card.** [Evidence: test] A place with no occupant shows where its turnover stands, in the same card frame as CMP-42.
- A track of the product's turnover steps in order, with the steps done ticked and the current one filled; the current step is also said in words.
- The minutes spent in the current step against its limit; over the limit it says so in words and raises a pop-out alert (CMP-45).
- Who has taken the step, as initials; nobody is shown as nobody. The kind of work, where kinds differ, as a mark with a name (CMP-42).
- Whether someone is waiting for the place, since that sets the order of work.
- A place out of service shows the reason, its reference and when it is expected back. *Must:* an expected time is labelled as an estimate (CMP-29).
- *Must:* a place is shown as ready only in the state the product defines as ready; a step that was skipped or failed is said on the card.

**CMP-44 Level chip.** [Evidence: test] A level on a scale with a small, fixed number of steps (for example an acuity level).
- The chip has a short label, the steps, and the level in text ("L3"). *Must:* the level is always in text; the steps only repeat it (ACC-7).
- The number of steps comes from the scale in force, never from the component. Up to five steps are drawn as one pip each. Above five, the pips are replaced by a meter and the text reads level and most ("L6 /8"), because more than five pips cannot be counted at a glance.
- A provisional level is drawn dashed and says "provisional" (in short form on the chip, in full in its name).
- *Must:* a level is drawn in the primary colour or a neutral, never in a status colour, unless the level is itself a status with that meaning (FND-3).

**CMP-45 Pop-out alert.** [Evidence: test] On a card, the worst open alert is shown as a pill that overhangs the card's top edge.
- *Must:* it covers nothing inside the card: the card makes room for it, and cards in a grid leave space above each row.
- It says what the alert is in a few words, with an icon (ACC-7), and how many more there are ("+2"). It is a button that opens them all (UX-5). *Must:* the wording fits on one line on the narrowest card (about 14 characters beside the icon and the count), so it is never cut off, because what the alert is must be readable at a glance; the longer wording is in the accessible name and a hover title, and in the list the button opens.
- Critical is a solid status red; a warning is the amber tint with a border. *May:* a critical pill pulses slowly. *Must:* nothing moves when the user asks for reduced motion (FND-13), and it is never the only sign of the alert: the bell count (CMP-42) and the attention list (CMP-30) carry it too.
- Which alerts exist, how severe each is and how one is acknowledged are set by the product's specification; this clause only sets how one is shown on a card.

**CMP-46 Wall display.** [Evidence: test] A board shown on a wall screen: read from a distance by several people at once, with no keyboard, mouse or touch.
- *Must:* it is one screen. Nothing scrolls, and nothing is reached by a control: the display has no buttons, links or fields. What needs an action is done on a desk or hand-held screen, and the display says where the rest is ("+2 more on the station screen").
- *Must:* the whole board is scaled as one, so every size still comes from the scales (FND-7, FND-8) and keeps its proportions. *Should:* the scale gives the smallest text a height of about 20 physical pixels on a 1080-line screen; the product checks it at the distance its staff stand.
- *Head:* what the board covers and the filter in force, in words, so a narrowed board is never taken for the whole area; a few figures; a clock; and the exact time of the last update (CMP-29). *Must:* when updates stop, the head says so with the warning mark and the time of the last one, and the board is never shown as live.
- The few items that need someone now come first, most urgent first, each with the place it is at, what is waiting in a few words, and how long it has waited (CMP-30). *Must:* no item says which test, result, medicine or condition it is about ("Result to acknowledge", never the test).
- One tile per place, in the layout of the area, with the place's number largest. A tile shows less than a place card (CMP-42): the place, one status word with its icon, the approved icons, and only what is late or missing ("Obs 18m late", "No nurse"). A tile with nothing late shows nothing more.
- *Must:* a wall display is a display others can see, wherever it hangs. It shows no identity, masked or not: no name, initials or record number; no score, band number, diagnosis or reason for stay; and no member of staff by name. The status words, the icons and the figures it may show are the ones the product's specification approves for displays; where that allows less than this clause, the specification wins. A person is opened on a desk or hand-held screen.
- *Must:* an icon shows only while its fact is set, and the display never says "none": a tile without icons is blank there, because a missing icon does not mean "no". Where no icon is approved for the area, the foot says so in words.
- *Must:* the key to the icons and the status words is printed on the display, and it says that the display shows no names and that a missing icon does not mean "no".
- *Must:* status is an icon or a word as well as a colour (ACC-7), as on any screen; a wall display is where colour is most often washed out by light.
- *May:* it uses the dark theme (FND-15) where the room is dim. Nothing blinks or scrolls by itself except, where the places do not fit one screen, a change of page as CMP-47 sets.

**CMP-47 Wall display pages.** [Evidence: test] How a wall display (CMP-46) shows an area with more places than fit one screen.
- *Must:* pages are the last resort. A board pages only when one screen would bring its smallest text below the size CMP-46 sets; first it uses the screen fully, and where the area still does not fit, a second screen beside the first is preferred to pages.
- *Must:* a page holds whole groups (a bay, a corridor), in the layout of the area, and the same places are on the same page in the same position on every cycle, so staff learn where a place is. A group larger than a page continues on the next page, its name marked as continued. Places are never re-sorted by status to fill a page.
- *Must:* every tile is the same size on every page; a page with fewer groups leaves its rows empty rather than making its tiles larger.
- *Must:* the head, the items that need someone now (CMP-46) and the foot are the same on every page. The figures in the head are for the whole board, never for the page. An item that needs someone now shows at once, on whatever page is in view.
- *Must:* the head shows which page is in view, of how many, and which groups it holds ("Page 1 of 2 · Bays A–D"), and for each page how many of its places need action or review, so a page out of view is never taken as quiet.
- *Must:* a page changes at a fixed interval, at once, with no slide, fade or scroll. A data update changes the page in view in place and does not restart or skip the cycle. When updates stop, the pages go on and every page shows the stale state (CMP-46).
- *Should:* the interval is about 15 seconds, and one cycle of all pages takes no more than about 45 seconds, so a nurse walking past sees every place within one cycle; an area that needs more pages than that needs a second screen. The interval is a product setting with this recommended range, not a hard limit.
- The same board without pages is on the station screen, where staff can stop on a place; the wall display is never the only place an item is seen (CMP-30).

**CMP-48 Resource calendar.** [Evidence: test] A day of slots for several resources side by side (people, rooms, devices), for booking and seeing who or what is free.
- A column per resource, its head showing the resource's kind tile, its name and a meter of the day's booked slots with the figure beside it ("4 of 8 booked"). A column of times on the left, its corner cell labelled "Time" (LAY-11 (o)).
- *Must:* every slot says its state in a word with an icon (ACC-7), and the states look apart without colour: **booked** (a solid surface with a navy edge, the name and what is booked); **hold** (a dashed edge, a clock icon and the time left, "Hold, 6 min left"; it takes no status colour, because a hold is not a warning); **urgent fit-in** (the warning tint and triangle, FND-3); **blocked** (a muted, striped surface with a lock icon and the reason); **free** (no fill, a plus and the word "Free", and it is the button that starts a booking there).
- A booking that spans several resources is marked in each column it takes ("3 linked").
- *Must:* a day longer than its card scrolls inside the card (LAY-2), with the column heads and the time column held in place, so a slot is always read against its resource and its time. A product may split the day into parts with a segmented control instead.
- On phones the grid shows one resource at a time, chosen with a segmented control or tabs, the times down the screen (FND-16).

**CMP-49 Work screen.** [Evidence: record] *May.* A product may arrange a screen of work items for one period or one place (a day's appointments, a ward's tasks, a queue) as a work screen. The arrangement is an example of meeting the clauses it cites, not a template (SCP-8):
- the list toolbar (CMP-27) at the top, with how fresh the data is (CMP-29);
- the pinned strip (CMP-50), where the screen has items that must not be missed;
- a **main zone** with the items (a table, a grid by time, a board). It is the one part that scrolls (FND-21), and it opens at what is current (now, the next item, or the first item that needs the user), not at the top of the day;
- a **side zone** with what needs the user and is not an item of the main zone (items waiting to be placed, people away, a short summary), each with its action (UX-6). An element of the side zone that carries a safety rule comes first in it (UX-17).
- *Should:* the head of the main zone (the column heads, the names across the top) stays while the items scroll. An item's action sits on the item (UX-6) and stays near it on a very wide column (FND-21).
- *Should:* a part with nothing in it narrows or collapses and says so (FND-21).
- From about 1,100 wide the work screen has no minimum height, so a top bar that wraps never pushes the held action below the first screen; below that it keeps its 30 floor in rem (version 9).
- Below about 1,100 wide the side zone comes first, the main zone under it, and the page scrolls as a whole. The main action leaves the toolbar and is held at the foot of the screen, outside the part that scrolls (UX-6). On phones FND-16 applies: what sets the view and what narrows it move into a sheet opened from one button that says what is chosen (CMP-27), and the pinned strip comes before the toolbar, so that what must not be missed opens on the first screen (FND-21).

**CMP-50 Pinned strip.** [Evidence: test] The attention list (CMP-30) of a screen of work items: the few items that must not be missed (overdue, or needing a call or a decision now), kept in view above the main zone.
- A strip with a status border and a short title that says what it holds and how many ("Needs you now · 2"). One line for each item: a status tag in words (ACC-7), what to do and for whom (with the identifiers UX-11 asks for), and the item's action. Items sit side by side in as many columns as fit, and one under another on a narrow screen.
- *Must:* no filter, search, sort or scrolling of the screen hides a pinned item. An item pinned from outside the filter in force says so. An item leaves the strip only when it is dealt with or is no longer true, and the change is announced (ACC-12).
- *Must:* when more items are pinned than the strip shows, the strip says how many more and opens them in one step (UX-5). It never drops them silently.
- *Must:* where the zones stack, the strip begins with the notices (UX-17) of the screen's safety elements that are not in the strip: "Further down:", then one link for each with its count ("1 uncovered session").
- *Should:* a pinned item also keeps its place in the main zone, marked as pinned, so the strip is not the only place it is seen.
- When nothing is pinned the strip shrinks to one line that says so (CMP-30). It does not disappear, so an empty strip is never taken for one that did not load.
- What pins an item is set by the product's specification, never by the user's filter or sort. The strip is for a few items: the specification sets how many it shows and what happens above that number. Where it sets none, the strip shows every pinned item until it would take more than a third of the reference screen's height, then the rest behind "N more", the most severe and the oldest first (CMP-30).

**CMP-51 Closing form.** [Evidence: record, test] *May* use it; a line marked Must holds when a product does. For a task where the user enters a set of figures or checks and then commits them in one act that others rely on (closing a shift, signing off a count at handover, completing a checklist). The arrangement is an example of meeting the clauses it cites, not a template (SCP-8):
- a **fact strip** at the top: what is being closed, where, by whom and since when, as a line of facts (label above, value below);
- a **main zone** with one **band** for each thing counted or checked, each band read in the order the user works: what is in the hand first, then what is read from a paper or a device (UX-17);
- a **side zone** with the steps that follow and the **standing action**: the one action that commits the task, with a line that names what is still missing while it cannot be taken (UX-6, CMP-34). From about 1,100 wide the bands scroll in the main zone and the standing action is held at the foot of the side zone, however short the screen; what is above it in the side zone scrolls.
- *Should:* a row copied from a paper or a device follows that source: the same fields, in the same order, under the same names, so the user reads across and types without translating.
- *Should:* a value the system already holds from a connected device is shown as read, with when and from where (CMP-29), and is not typed again.
- *Should:* fields are right-sized (FND-21): a count gets a short field, an amount a field as wide as the largest amount, with figures right-aligned in tabular figures.
- *Must:* a figure the layout plan classes "never before" (UX-17) is not shown, hinted at or left to be worked out on this screen before the user commits their own figure. The two are compared only afterwards.
- *Must:* an empty field is told apart from a zero. The user types 0 or chooses "none", and the standing action names every field still empty.
- Below about 1,100 wide the bands keep their order, one under another, with the steps that follow after them. The standing action, with its line, is held at the foot of the screen, outside the part that scrolls (UX-6).
