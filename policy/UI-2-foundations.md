# UI-2 Visual foundations

Draft key: UI-2 · Clause prefix: `FND` · Version 9 (draft, 17 Nov 2026) · Policy owner: the role EE-1 GOV-18 names

Version 1 is the text of 11 Nov 2026. Version 2 defines the dark theme (FND-15), at the policy owner's request of 14 Nov 2026 (SCP-11, EE-1 GOV-18). Version 3 replaced the navy look with **Glass aurora**: an indigo palette (FND-1, FND-4), a display face for headings (FND-5), the dark theme's values (FND-15), and the aurora background with glass surfaces (FND-20); the policy owner chose it on 15 Nov 2026 (SCP-11, EE-1 GOV-18). Version 4, of 16 Nov 2026, restores the EncoreMed navy blue and green as the palette (FND-1, FND-4), proposed by the dev lead and approved by the policy owner on 16 Nov 2026 (SCP-11, EE-1 GOV-18), and keeps the rest of version 3: the display face, the dark theme and the aurora background with glass surfaces, now tinted blue to mint (FND-15, FND-20), the navigation glass as well, and its dark values derived from the navy. The other changes of version 4 were approved by the policy owner on the same day: the glass navigation and the navy of the filled controls in both themes (FND-4, FND-20), icons centred in icon-only controls (FND-12), and controls with the same structure in both themes (FND-15). Version 5, of 16 Nov 2026, changes the icon set from Lucide to PrimeIcons (FND-12), for backward compatibility with products built on PrimeVue, which already use it. The policy owner approved this change on 16 Nov 2026 (SCP-11, EE-1 GOV-18). Where PrimeIcons has no icon for a meaning the baseline needs (a bed, a footprint, a biohazard sign and similar), the baseline keeps a custom icon, as FND-12 allows. The dark theme's aurora is more muted and slightly darker (FND-20); the policy owner approved this change on 16 Nov 2026 (SCP-11, EE-1 GOV-18). Version 6, of 16 Nov 2026, gives information blue its own value (`#0061C2`, with new tints), apart from the brand blues (FND-2), after the independent review found the old value identical to the brand secondary blue. Version 7, of 16 Nov 2026, moves the information blue's tints and its dark values toward sky blue so they are apart from the brand tints and the dark brand blues (FND-2): light tints `#C3EBFE` and `#B4E7FE`, dark `#16ACE6` with `#012C3C` and `#043A4A`. Versions 6 and 7 were approved by the policy owner on 16 Nov 2026 (SCP-11, EE-1 GOV-18), and their values were confirmed by the baseline team on 16 Nov 2026. Version 7 also adds the rule that an information tint sits only on a card or other surface (FND-3). Version 8, of 17 Nov 2026, makes the light aurora clearer and the light glass more see-through, at the policy owner's request of the same day, because the screens built on version 7 looked flat: the gradient runs from a clear blue to a clear green with two soft colour patches, and the glass is white at 65% with a colour lift, an edge light and a soft shadow (FND-20). Contrast is measured over the patches as well as the stops. Four light values are darkened slightly so they keep their contrast on the more see-through glass: the status green for dots, icons and text (now `#147839`), chart colour 6 (now `#568CA1`; at least 15 by CIEDE2000 from every other chart colour, its colour-blind distinctness not measured again), and two values that no clause quotes, the quiet grey text and the border of fields. The dark theme does not change. Version 8 was approved by the policy owner on 17 Nov 2026 for testing against the existing screen designs, and revisited after that test (SCP-11, EE-1 GOV-18), with the four darkened values and the light aurora's close pairs with the information tints (FND-3). Version 9, of the same day, sets navigation icons at 24 (FND-12, CMP-11), and names in FND-19 the repeats that page composition relies on (a summary figure repeated where it is part of the work in another card, and the count line under a list that scrolls in its card; UI-8 LAY-2, LAY-3). Approved by the policy owner on 17 Nov 2026 (SCP-11, EE-1 GOV-18). There is no separate designer review of the design values before release: the team that owns this baseline confirms them, and the only final review is the product team's review of the built app on its real screens (SCP-15). The information tints are checked once more there, in the real app, on the actual screens.

Open items: (1) the aurora and glass colour values and the dark theme's navy values, light and dark, are design choices measured for contrast only; confirmed by the baseline team on 16 Nov 2026, and checked again on the real screens at the product team's review (SCP-15); the light aurora and glass values of version 8 were confirmed by the baseline team on 17 Nov 2026 for testing; (2) the dark chart colours have not been measured for colour-blind distinctness as FND-17 asks of the light set; default: a product that shows charts in the dark theme checks them itself and says so; (3) a client theme's dark brand shades, and its aurora gradient and glass, are not derived by the theming tool (UI-5); default: the product sets them by hand and checks them; (4) glass contrast is measured at the three gradient stops and the two colour patches, not at every point between them; default: accepted, because a blend of two of them lies between them. Decided by the policy owner for version 3; version 4 keeps them as they stand.

## Purpose

The palette, icons and scales are what make a product recognisably EncoreMed. This policy fixes them, and sets the rules a product's typeface must meet.

## Clauses

**FND-1 Official palette.** [Evidence: automated check] *Must.* The EncoreMed palette is these colour codes (sRGB). The codes below are the reference.

| Name | Hex | Used for |
|---|---|---|
| navy core | `#023C6E` | primary brand colour: links, text and outlines in navy, and selected states; the filled controls (primary buttons, selected chips) take the navigation's tone (FND-4); its darker shades (`#012646`, `#01121F`) make the navigation, glass in the light theme (FND-20) |
| green core | `#16AD85` | brand green, the teal end of the aurora: the active navigation edge, the logo tile |
| blue | `#16537A` | secondary: active navigation item, gradient highlights |
| green soft | `#4FAA91` | brand accent: decorative marks on brand surfaces (for example the sign-in panel) |
| grey dark | `#3A3A3C` | body text |
| navy | `#0E4473` | headings |
| slate | `#4C6173` | secondary text and labels |
| green | `#4BA67B` | brand "on" states: switch on, level indicators |
| mint | `#9CD9BC` | light accent on the dark navigation (for example badge text) |
| grey light | `#F2F2F2` | page background: the solid colour under the aurora gradient (FND-20) |

Lighter and darker shades of these colours, used for hover, tinted backgrounds and dark surfaces, are derived from them. The brand greens are brand colours, not status colours (FND-3). A client theme may replace the brand colours (UI-5). The implemented token names for these colours are the same in every version of this policy, so products and client themes that refer to them keep working; a name is an identifier, and this table says what each colour is.

**FND-2 Status and system colours.** [Evidence: test] *Must.* Five colour families carry a fixed meaning and are not part of the brand palette:

| Family | Meaning | Values |
|---|---|---|
| red | error, destructive action, critical result | `#DC2626` for borders, icons and fills; `#B91C1C` for text |
| amber | warning | `#F59E0B` for fills and the warning triangle; `#854D0E` for text, icon outlines and borders |
| status green | success, positive, connected or live | the classic status green: `#16A34A` for large fills, `#147839` for dots, icons and text on white, `#166534` for text on a green tint |
| information blue | neutral information | `#0061C2`, a fixed vivid azure of the brand blue's family, and a status colour that a client theme never changes. The main colour is apart from the brand blues it was measured against (a colour difference of at least 8.9, CIEDE2000, from the secondary `#16537A`, the navy, the primary and `--brand-400`; brighter and more saturated; 6.0:1 on white), so a brand accent is not read as an information message. Its light tints lean to sky blue, `#C3EBFE` and `#B4E7FE`; measured against the light brand tints they are 7.3 and 10.8 (`#C3EBFE` from `--brand-100` and `--brand-50`) and 9.4 and 13.2 (`#B4E7FE`). In the dark theme the information blue is the sky blue `#16ACE6` and its tints are deep blue-teal backgrounds, `#012C3C` and `#043A4A`. The dark blue is at least 8.5 from the dark brand blues (`--brand-400`, `--brand-600`) and the filled-control blue, and reads at 5.6:1 on the dark surface; the dark tints are at least 10 from the dark brand tints (`--brand-50`, `--brand-100`). Separation is claimed only for these measured pairs, not from every brand shade and not from the page background or the aurora (FND-3). Information is also told apart by its shape and label, a circle with "i" and its words (FND-3, ACC-7), never by colour alone. |

**FND-3 Status colours are universal.** [Evidence: automated check] *Must.* Red, amber, status green and information blue mean the same in every product and are never re-themed (THM-3).
- They follow the medical and safety conventions people already know: red for danger and critical (high-priority alarms in IEC 60601-1-8; danger in ISO 3864-1), amber-yellow for caution (medium-priority alarms; warning), green for a safe or successful state.
- Each status also has its own shape, so it is recognised without colour (ACC-7): danger and errors a circle or octagon with "!", warning a triangle (the ISO 3864 warning shape), success a circle with a check, information a circle with "i". The warning triangle is filled amber with a dark outline and glyph.
- Status colours stay distinguishable for the common kinds of colour blindness. Measured with CIEDE2000 under simulated protan, deutan and tritan vision, the main colours of danger, warning and success (`#DC2626`, `#F59E0B`, `#16A34A`) differ by at least 9; their dark text shades are told apart by the icon and words.
- They are never used for decoration.
- *Must:* an information tint (`--info-50`, `--info-100`) sits only inside a card, panel or other surface, never straight on the page background or the aurora. The tints lean toward the aurora's aqua and blue-teal: in the dark theme `#043A4A` is about 1.9 (CIEDE2000) from the aurora's bottom-right stop, and in the light theme `#C3EBFE` is 5.3 from the aqua stop. The guard notes these pairs (`guard.py`, FND-3), and the product team's visual review looks at every information tint on its real background (SCP-15).
- The brand green (FND-1) never stands for a status, and the status green is never used as a brand colour.
- Red marks anything that needs attention now: a system error, a destructive action, or a critical clinical result. These are told apart by their icon and wording, never by a second red (ACC-7). A clinical result says what it is ("Critical: potassium 6.8 mmol/L"); a system error is worded as CNT-4 requires ("Couldn't save the reading. Retry").

**FND-4 Colour use.** [Evidence: test] *Must.*
- Brand green and mint are for fills, marks and icons, never for text. The only exceptions are text shades that a clause sets with its contrast: the pressed text (ACC-3) and the mint badge text on the dark navigation (FND-1).
- Status text uses the darker value of its family listed in FND-2, so it meets ACC-6.
- *Should:* the navigation uses darker shades of the primary navy, so the page stands apart from it; the page shows the aurora background, and cards are glass over it or white with a light border (FND-20).
- *Should:* the filled navy controls (the primary button, a selected chip, the current step, the current page, a checked box) take the navigation's tone, the dark navy (`#012646`) at 92% over the first aurora stop (`#D6E5F5`), which is the navigation's colour at rest in the light theme, so the controls and the navigation read as one navy; links, outlines and text keep the primary navy. In the dark theme they are a saturated light blue (`#6FB5F6`, hover `#8CC4F8`) under dark text.
- Actions (buttons, links, selected states) are navy, never green, so they are never mistaken for the status green that means success (FND-3). The brand greens and mint stay accents: the active navigation edge, the logo tile, switches that are on, and decorative marks.

**FND-5 Typeface.** [Evidence: automated check, record] The typeface is chosen per product. *Should:* use the default, **Public Sans** (open licence), with Arial on web and the system font on native (SF Pro on Apple platforms, Roboto on Android, Segoe UI on Windows) as the fallback. *May:* use another face, for example a commercially licensed face where the company holds a suitable licence, and tell the user (SCP-4). *Must:* whatever face a product uses meets these rules:
- One sans-serif family for all interface text, in Regular (400) and Bold (700) only.
- *Should:* headings of 18 and larger, and large numerals (20 and larger: stat values, a countdown), use the display face, **Manrope** (open licence) in SemiBold (600), with the interface face as its fallback. *Must:* the display face never sets body text, labels, controls, table data, names or identifiers. Measured on 15 Nov 2026: Manrope's capital I and lower-case l are almost the same shape (7 of 511 pixels differ at 100px), while its digits are distinct from both and from each other, and its figures are equal-width when tabular figures are asked for. So it is safe for headings and for numerals, and not for any text where a letter can be misread as another.
- *May:* a monospaced face for codes and identifiers (role codes, serial numbers, tokens), at 13 or larger.
- Characters that are easily confused stay distinct: capital I, lower-case l and the digit 1; capital O and the digit 0. Staff IDs, serial numbers and clinical values depend on it.
- Numbers in tables, readings and anything compared in a column use tabular (equal-width) figures.
- The type scale (FND-7) and the layouts hold with the chosen face and with its fallback.
- The font's licence covers how the product uses it (FND-6).

**FND-6 Font licensing.** [Evidence: record] *Must.*
- Prefer fonts under an open licence (such as the SIL Open Font License), which may be bundled into apps and committed to repositories. The defaults, Public Sans and the display face Manrope, are both under it; keep each licence file with its font files.
- A commercially licensed font (for example a face sold by a type foundry) is used only as its licence allows: never commit its files (`.otf`, `.ttf`, `.woff`, `.woff2`) to a repository, bundle them into an app, or download them from an unofficial site, unless the company confirms a licence that allows it. A desktop or web licence usually does not allow app embedding.

**FND-7 Type scale.** [Evidence: test] *Must.* Text sizes are 13, 14, 15, 16, 18, 20, 26 and 36. Page titles are 26; section headings 20; running text (paragraphs, descriptions, the page's base size) 16; labels and buttons 14. Nothing smaller than 13, including the small text that is easiest to forget: badges, counts, captions, tags and tab bar labels. Where 13 does not fit, shorten the text or give it more room.

**FND-8 Spacing.** [Evidence: test] *Must.* Spacing follows a 4px grid: 2, 4, 8, 12, 16, 20, 24, 32, 48, 64.

**FND-9 Control size scale.** [Evidence: automated check] *Must.* Control heights are 32, 36, 40, 44 and 48. No other control height is used. Changing the scale needs the user's agreement first (SCP-5).

**FND-10 Radius scale.** [Evidence: test] *Must.* Radii are 4, 8 (controls), 12 (cards), 16, pill and circle.

**FND-11 Elevation.** [Evidence: test] *Must.* Three levels: small (`0 1px 2px`, black at 8%), medium (`0 8px 24px`, the primary at 14%), large (`0 20px 48px`, the dark primary at 26%). Native platforms map these to their own shadow or elevation at the same three levels.

**FND-12 Icons.** [Evidence: link, test] *Must.*
- The icon set is **PrimeIcons** (open source, MIT licence), the icon set of PrimeVue, so a product built on PrimeVue uses the same icons without change. Its glyphs are filled shapes on a 24px grid, shown at 20px by default (24px in the navigation, CMP-11) and coloured with the text colour of their context (`currentColor`). They have no stroke width to set.
- **Icons come from an official PrimeIcons release, never from memory.** Use PrimeIcons' published package or files at a pinned version (version 7.0.0 is the baseline; see https://primevue.org/icons), and choose icons by their PrimeIcons name (`pi-check`). Do not redraw, retype or approximate an icon's shape from memory, and do not hand-edit an icon's drawing; size and colour are set through the surrounding style.
- An icon PrimeIcons does not have is first looked for under another PrimeIcons name. Only if there is none, a custom icon is drawn on a 24 grid in a line weight that sits beside PrimeIcons (a 1.5px stroke matches it), kept in the project's own icon folder, and named to the user (SCP-4). A custom icon is the exception: the rest of the product uses PrimeIcons.
- *May:* native apps use the platform's system symbols (SF Symbols on Apple platforms, Material Symbols on Android) for standard system actions such as share or back. Apart from a custom icon with no PrimeIcons match, do not mix two icon sets within one component or toolbar.
- An icon that carries meaning has a text label or an accessible name (ACC-8). Icon-only buttons are kept to actions everyone recognises (close, back, search, more). An icon-only navigation rail is allowed only because it opens with its labels (CMP-11); each rail icon also has an accessible name and a tooltip.
- *Must:* an icon in an icon-only control (a rail item, a close button, a row action) is centred in the control, within 1px, and every icon of one slot (the rail's) is the same size. The browser check measures it.

**FND-13 Motion.** [Evidence: test] *Should.* A response starts at once (UX-9); transitions last about 200ms for the sidebar and panels, about 150ms for state changes (hover, pressed) and about 120ms for small indicators such as a dropdown chevron. Respect the platform's reduce-motion setting.

**FND-14 Layout targets.** [Evidence: test] *Must.* Tablet and larger (768px wide and up) use the layouts in UI-4 as designed. Phones (narrower than 768px) follow FND-16. Text that must not reflow (navigation labels, buttons) stays on one line.

**FND-15 Dark theme.** [Evidence: automated check, test] *May* offer it; *Must* follow this clause when it does. The baseline defines one dark theme. A product chooses whether to offer it, and a product without it is unchanged.
- **By role, not by colour.** The dark theme changes the values of roles and nothing else: surfaces go dark, text goes light, and brand and status colours move to lighter shades of the same hues. Two roles make this possible in both themes: the *surface* that cards, fields, menus and bars sit on, and the colour of text and icons *on a filled brand or status colour*. A control therefore has the same borders, rings, edges, shadows and outline in both themes, in every state (resting, hover, focus, pressed); only their colours differ, and the browser check compares them. Component rules use those roles, never white, so no component needs a dark version of its own.
- **Status keeps its meaning.** Red, amber, green and information blue stay those hues (FND-2, FND-3) with their icons and words (ACC-7). Only their shades change: a deep tint behind, a light shade for text.
- **The navigation keeps its deep navy** in both themes, so the product is recognisable.
- **Contrast holds** (ACC-6): every text pair reaches 4.5:1 and every control border, status mark and chart colour 3:1, in the dark theme as in the light one, on the solid surface and on glass (FND-20). The automated check covers both.
- **Switching.** The product applies the dark theme only when the user or the product has chosen it: it is never the default by itself, and a product that follows the device setting says so and lets the user override it. The choice is remembered for the user, and switching never loses work or place (UX-10).
- **Clinical colour.** Where a colour carries clinical meaning beyond status (a chart band, a score band, a device colour), it is checked in both themes before release, and a screen used to judge colour itself (an image, a wound photograph) is not dimmed or tinted by the theme.
- A product's own colours (its chart set, a client's brand colours, UI-5) need dark values that meet this clause; until it has them, it does not offer the dark theme on the screens that use them.

**FND-16 Phone layouts.** [Evidence: test] *Must.* On phones, content gets more concise, not smaller:
- **Text keeps its size.** Body text stays at 16 (and text fields at 16 or more on web, so the browser does not zoom in when they gain focus); nothing is smaller than 13 (FND-7). Labels may be shortened; they are not shrunk.
- **One column.** Side-by-side panels stack; filters move into a sheet or a full-screen panel opened from a filter button.
- **Page title:** every screen keeps its title, in short form if needed (CMP-22).
- **Navigation:** a bottom tab bar with up to five destinations, each an icon with a short text label (13 or larger); further destinations go under "More". The last tab is the account (the user's avatar and "Account"): it opens a sheet with the account menu and Sign out, and it is the current tab on screens reached from it. The side navigation (CMP-11) is not used on phones.
- **Lists and tables** become stacked rows or cards that show the two or three most important fields, with the rest one tap away; column titles are hidden. Pagination (CMP-10) becomes a "Load more" button below the list with the "Showing 1–20 of 24" count.
- **Filters:** the search field stays on screen; other filters move into a Filters sheet (CMP-27), as plain lists of radio buttons and checkboxes rather than dropdowns. The Filters button shows how many filters are on, and the sheet's main button says how many results they give ("Show 10 results").
- **Dialogs** become bottom sheets at full width (CMP-16 behaviour still applies).
- **The main action** of a screen stays reachable at the bottom of the screen.
- Touch targets meet the touch size of ACC-9. Icon-only controls follow FND-12.
- **Safe area:** content and controls stay inside the device's safe area, clear of the status bar, the notch or camera cut-out, the home indicator and rounded corners, in portrait and landscape. Backgrounds (the page header, the tab bar, sheets) may extend under them to the screen edge.

**FND-17 Chart colours.** [Evidence: test] The chart colours are chosen per project. *Should:* start from this default set, used in this order for categories (series, segments). The set is a data palette, kept apart from the brand so that its measurements hold when the brand changes; it was chosen by measurement: every colour reaches 3:1, none looks like a status colour, and they stay apart for colour-blind readers (the rules below):

| Order | Colour | Hex | On white |
|---|---|---|---|
| 1 | dark navy | `#023C6E` | 11.2:1 |
| 2 | royal blue | `#1D1DCD` | 9.9:1 |
| 3 | dark teal | `#256D73` | 6.0:1 |
| 4 | plum | `#A6678C` | 4.3:1 |
| 5 | purple | `#7541AA` | 6.8:1 |
| 6 | teal (darkened) | `#568CA1` | 3.7:1 |
| 7 | violet | `#8567CC` | 4.4:1 |
| "Other", totals, reference lines | neutral grey | `#737373` | 4.7:1 |

*May:* a project replaces, reorders or adds chart colours to suit its data. *Must:* whatever set a project uses meets these rules:
- A chart may sit on any surface, including a transparent background over the page. Every chart colour reaches 3:1 against what is actually behind it: the card, the page background or a dark panel (ACC-6). The default set is measured on white; it also reaches 3:1 on the glass surface over every gradient stop (FND-20). Directly on the solid page colour (`#F2F2F2`) all seven do (the lowest, teal (6), reaches 3.07:1); directly on the bare aurora gradient, with no glass between, teal (6) reaches 2.7 to 2.9:1, so a chart drawn straight on the gradient leaves it out or darkens it. No two default colours are closer than ΔE 7.9 (CIEDE2000) under simulated protan, deutan or tritan vision, and none is close to a status colour.
- The colours stay distinct from each other for the common kinds of colour blindness. Use at most seven categories; group the rest into "Other" in a neutral grey.
- Never rely on colour alone: label series directly, or use a legend together with different markers or line styles (ACC-7).
- Status colours (FND-2), and colours that look like them, appear in a chart only with their status meaning, for example a threshold band or an out-of-range marker, never as a series colour.
- Scales (a value from low to high, or diverging from a midpoint) also use colours chosen per project. *Should:* start from the shades of the primary, light to dark. *Must:* the steps are visibly ordered from light to dark and the darkest steps reach 3:1 against what is behind the chart.
- A project that changes the chart colours sets them in its own token file (or theme), keeps the token names `chart-1` to `chart-7` and `chart-other`, sets `chart-surface` to the colour behind its charts, and tells the user what it chose (SCP-4).

**FND-18 Content stays inside its container.** [Evidence: test] *Must.* At every supported width (phones from 320, tablets from 768, desktops), and beside the navigation rail:
- the width that counts is the width left for the content, not the screen's: the navigation rail takes 88 of it on touch screens and 72 with a mouse, and the mouse panel opens over the content without moving it (CMP-11);
- no element extends beyond its card, table, row, panel or screen, and nothing is cut off by its container;
- the screen never scrolls sideways (WCAG 1.4.10);
- text that does not fit wraps; where it must stay on one line (FND-14) it ends with an ellipsis, and the full text is available (for example in a details view or the accessible name);
- a box may scroll sideways only when that is its purpose (a wide data grid the user pans, or a tab strip on a narrow screen, CMP-24); a list or table never needs to (CMP-9).

**FND-19 Avoid redundancy.** [Evidence: record] *Should.* Something is redundant when the same screen shows it twice, so the user has to work out whether the two are the same. By default, each of these appears **once per screen**:
- **An action.** One control for each action. Not two "Save" buttons for the same form; not a "View all" link next to a button that opens the same list; not the same command in a toolbar and again in a menu on that screen.
- **A title.** The page title appears once. It is not repeated as a heading in the content (CMP-22); a heading in the content names a part of the page, not the page.
- **A piece of information.** A count, a status, a date or a name appears in one place. Not the same total in a stat card and again in the list header; not the same status as a pill and again as a sentence beside it.
- **A route.** One way to reach a page from the same screen. Not a menu button and a tab bar that open the same navigation.

Repeating one of these is allowed only when the second copy saves the user real effort, for example pagination above and below a long list (CMP-10), a main action that stays in view while a long form scrolls, a figure of the summary row repeated where it is part of the work in another card (the totals of a bill being checked, LAY-3), or the count line under a list that scrolls inside its card (LAY-2). Both copies show the same value on the same basis. When something is repeated on purpose, tell the user what and why (SCP-4).

Two controls that look alike but do different things are not redundant, but each must say what it does: when one screen has two forms that save separately, their buttons name what they save ("Save details", "Save password"), never "Save" twice.

**FND-20 Aurora background and glass surfaces.** [Evidence: automated check, test] *Should* use them; *Must* follow this clause when a product does.
- **Aurora.** The page background is a gradient over the solid page colour: light blue (`#C2DAF3`) to light aqua (`#D2EAF0`) to light green (`#C0EADB`), top left to bottom right, with two soft colour patches over it, a clearer blue (`#A9CAEF`) near the top left and a clearer green (`#A3E2C8`) near the bottom right, each fading out to nothing. The blue and the green must be told apart at a glance: the page reads blue at one corner and green at the other, not as one grey wash. In the dark theme it runs near-black navy (`#020F1A`) to deep blue (`#0E3049`) to a muted deep teal-blue (`#123C48`): darker and less saturated than the light theme's hues, so the green does not glow behind the glass. The gradient is decoration: it never carries meaning, never sits behind running text directly, and never uses a status colour (FND-3).
- **Glass navigation.** The navigation may be glass too: translucent navy over the aurora, which therefore runs behind it, with the same blur and a light edge. In the light theme it runs from the dark navy (`#012646`) at the top to the darkest navy (`#01121F`) at the bottom, 92% opaque; in the dark theme from the primary navy to the dark navy, 84% opaque. Its text and icons stay white; they are measured on the glass over each gradient stop and over white, in both themes (an opened rail can float over a white card), and the solid dark navy (FND-1) is its fallback.
- **Glass.** Page-level containers (cards, panels, the page header and top bar) may be glass: a translucent surface (white at 65% in the light theme, deep navy at 50% in the dark theme) with a blur of what is behind it and a light edge. In the light theme the blur also lifts the colour behind it by half again (a saturation of 150%), and a card has a thin light line along its top edge and a soft navy shadow, so it sits above the page rather than printed on it. Fields, menus, dialogs, sheets and toasts stay on the solid surface, so what the user reads or types into never depends on what is behind it.
- **Contrast is measured on the glass, not assumed.** Every text pair (4.5:1) and every control border, status mark and chart colour (3:1) that ACC-6 checks on the solid surface is checked again on the glass composited over each of the three gradient stops and each colour patch, in both themes. The colour lift makes the real glass a little deeper than the composite, so a pair within 0.2 of its limit is also checked on the rendered pixels in the browser (SCP-12). The automated check does this.
- **A solid fallback.** Where the platform cannot blur, or the user has asked for less transparency, the containers show the solid surface with its normal border. Nothing else changes.
- **One level.** Glass is not stacked on glass: a container inside a glass container uses the subtle or muted solid surface.
- **Clinical colour.** A screen used to judge colour itself (an image, a wound photograph) sits on a solid neutral surface, not on glass or over the gradient (as FND-15 says of the dark theme).
- *May:* a product keeps solid white cards on the solid page colour. That is the fallback, and it meets this policy.
