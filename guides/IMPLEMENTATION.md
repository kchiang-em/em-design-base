# Implementation guide: building EncoreMed interfaces on any platform

This guide explains **how** to implement the UI policies in `../policy/` on web and native platforms: where the values live, how to translate them per platform, and the web reference markup. It does not restate the rules: each section cites the clauses it implements (for example FND-9). When a clause and this guide seem to disagree, the clause wins; tell the user about the mismatch (SCP-7).

## 1. What is where

| Folder | What it holds |
|---|---|
| `../policy/` | the rules (UI-1 to UI-8), with clause IDs. Read them first. |
| `../tokens/` | `design-tokens.json`, the portable source of every value; `DESIGN-TOKENS.md`, the same as a readable list |
| `../tools/` | `guard.py` (the conformance checker) and `make_theme.py` (client brand colours). See `../tools/README.md`. |
| `../web/` | the shared web styles. **Core, for every product:** `tokens.css` and `components.css`. **Optional:** `tokens-dark.css` (the dark theme) and the pattern files `patterns-command-page.css`, `patterns-place-board.css`, `patterns-wall-display.css` and `patterns-work-screen.css` (the last added with UI-4 version 8), which a product copies only if it uses them. One script, `shell.js`: the behaviour of the app shell (the navigation of CMP-11 and the theme switch). Other markup is in section 7 and behaviour in section 8 |
| `../sheet/component-sheet.html` | the parts a page is built from (UI-8), each shown on its own with its classes: stat card with its visual, ring, meter, range bar, spark bars, ladder, timeline, avatar, inset, a list that scrolls inside its card. A catalogue, not a screen: there are no example screens (SCP-8), and a screen is designed from the policies and its own specification (LAY-12) |
| `../sheet/app-shell.html` | the app shell every screen shares: navigation rail, top bar with breadcrumb and title, the demo-data label, the page's own action (`.page-action`: in the top bar, above the tab bar on phones), the context chip, and the account menu holding the theme switch (`data-theme-toggle`), with `../web/shell.js`. A patient-facing product adds `patient-facing` to `.app-shell` (labelled navigation, larger text, UX-13) and the help chip; acting for another person adds an `.acting-for` band under the top bar (UX-16). Copy it as it is (LAY-12) |
| `../tools/fixtures/` | test pages for the checks. Not examples and not layouts to copy; they predate UI-8 |
| `THEMING.md` | the step-by-step procedure for re-colouring a product for a client (implements UI-5) |
| `CONFORMANCE.md` | the template for the product's conformance record, and the clauses that usually apply to each kind of element (SCP-14) |

## 2. Setting up a project

**Web.** Copy `web/tokens.css` and `web/components.css` into the project, and download the default fonts into a `fonts/` folder next to `components.css` (section 4). Every page loads the stylesheets in this order:

1. `tokens.css` (the shared design tokens)
2. `tokens-dark.css` (optional: the dark theme, FND-15; copy it from `web/` when the product offers dark mode)
3. `app-tokens.css` (the product's own tokens, optional: its new tokens and its overrides, including a client's brand colours, THM-1)
4. `components.css` (the shared components)
5. the pattern files the product uses, in this order (optional): `patterns-command-page.css` (the command page and its parts, CMP-30 and CMP-38 to CMP-41), `patterns-place-board.css` (place cards, CMP-42 to CMP-45), `patterns-wall-display.css` (a wall display and its pages, CMP-46 and CMP-47), `patterns-work-screen.css` (the frame of a screen that uses the whole screen: the work screen, the two-line list toolbar, the pinned strip and the closing form, FND-21, CMP-27 and CMP-49 to CMP-51). Each needs `components.css`; none needs another. A page that uses a class from a pattern file must load that file: the guard checks it
6. `app.css` (the product's own rules)

**Dark theme (FND-15).** With `tokens-dark.css` loaded, set `data-theme="dark"` on the `<html>` element to switch; remove it (or set `light`) to switch back. Nothing else changes: the components read the same tokens. In the product's own rules, use `--surface` for anything that sits where a card or field would and `--on-solid` for text on a filled brand or status colour; use `--white` only for text on the dark navigation. Give the product's own colours (chart colours, a client's brand colours) dark values in `app-tokens.css` under `:root[data-theme="dark"]`. Remember the user's choice, and do the browser check and the visual review (SCP-12, SCP-15) in both themes. Native apps take the dark values from the `dark` section of `tokens/design-tokens.json`.

You may extend or modify the shared files; add new tokens and classes rather than renaming or deleting existing ones (SCP-4). **Keeping the baseline a template:** a rule that only one kind of product needs belongs in a pattern file or in the product's own `app.css`, not in `components.css`; a new pattern file is named `patterns-<what it is>.css`, depends only on the core, and is added to the guard's list. Use the markup in section 7.

**Native or other.** Generate the platform's constants (colours, spacing, radii, type sizes, durations) from `tokens/design-tokens.json`, with the product's own `app-tokens.json` (format `{"colors": {"name": "#hex"}}`) on top, keeping the token names (SCP-3). Then build screens from the component clauses in `../policy/UI-4-components.md`, using section 5 for the platform mapping.

## 3. Tokens

Tokens come in three tiers, each built from the one before:

| Tier | Examples | Meaning |
|---|---|---|
| Palette | `em-navy-core`, `em-green-core` | the official colours (FND-1). `em-navy-core` is the navy primary, `em-blue` the blue secondary, `em-navy` the heading colour, `em-grey-dark` the body text, `em-slate` the label colour, `em-grey-light` the page colour |
| Semantic | `brand-600`, `ink-700`, `accent-500`, `space-lg`, `radius-md`, `text-sm`, `shadow-md` | roles: text, brand, status, spacing, radius, type, elevation |
| Component | `btn-primary-bg-hover`, `field-h`, `dd-option-bg-hover`, `nav-w-collapsed` | the values of one control (UI-4) |

- **Naming:** `{component}-{variant?}-{property}-{state?}`, for example `btn-primary-bg-hover`. In CSS they are written `--btn-primary-bg-hover`.
- **`design-tokens.json`** lists every token with its type (`color`, `dimension`, `shadow`, `fontFamily`, `fontWeight`, `number`, `duration`, `other`), its alias (`{brand-600}`) and its resolved value. Generate constants from it, or copy values from `DESIGN-TOKENS.md`.
- **Raw colours** appear only where tokens are defined (SCP-3): the palette and semantic tiers of `tokens.css`, the project's own `app-tokens.css` (project colours such as its chart colours), and a client theme (THM-1). Component tokens and stylesheet rules use tokens.
- **Project colours** go in `app-tokens.css`, not in the shared `tokens.css`, so the shared file stays identical to the baseline. Override a baseline token there (for example `--chart-2`) or add a new one with a project prefix.
- **Computed values:** a few values are written as a colour plus an opacity: white overlays on the dark sidebar (white at 10, 15, 50, 70 and 80%) and the pressed ring (soft brand green `#4FAA91` at 55%, 3px, ACC-3).
- **Focus ring (ACC-5):** `focus-ring` is two box shadows, `0 0 0 2px var(--white), 0 0 0 4px var(--brand-600)`. On native platforms draw the same two strokes outside the control. Because it refers to `brand-600`, a client theme recolours it without a separate entry. If a component sets its own `box-shadow` (as the active navigation item does), give it a `:focus-visible` rule that adds the ring, or the ring disappears.

**Where each rule's values live:**

| Clause | Tokens |
|---|---|
| FND-1 palette | `em-*` |
| FND-4 filled navy controls | `action-navy`, `action-navy-hover` (the navigation's tone, derived from `nav-glass-*`; the dark theme sets a saturated light blue, `#6FB5F6`, under dark text); used by `btn-primary-bg*`, `pager-current-bg`, `checkbox-bg-checked`, `ld-avatar-bg-selected` and the selected chip, current step and checked choice |
| FND-12, CMP-11 navigation icons | `nav-icon-size` (20) and `nav-icon-inset` (derived: (item height - icon size) / 2, so the icon is centred in the 44 square). `.nav-item > svg` sizes every navigation icon, so the `width` and `height` in the markup do not matter |
| ACC-5, CMP-11 navigation focus and selected item | `nav-focus-ring` (white, then a mid blue; the same in both themes), `nav-bg-active` (a lighter blue than the glass navigation in the light theme) and `nav-ring-active` (a thin light edge, kept in every state and both themes) |
| FND-1 brand greens | `em-green-core`, `em-green-soft`, `em-green`, `em-mint` and `accent-*` (brand uses only: navigation edge, logo tile, switch on, decorative marks) |
| FND-2, FND-3 status colours | `danger-*` (red; text `danger-700`), `warning-*` (amber; fills and the triangle `warning-400`, text and outlines `warning-700`), `success-*` (status green; dots and icons `success-600`, text on tint `success-700`), `info-*` (information blue; `info-600` on `info-50`) |
| ACC-3 pressed | `pressed-*` (from `accent-50`, `accent-700`, `accent-400`) |
| FND-5 typeface, FND-7 type scale | `font-sans`, `text-*` (in `rem`: 13 to 36 at the default text size of 16; on native, map them to the scalable text unit, Dynamic Type or `sp`); weights `weight-medium` (400, Regular), `weight-semibold` and `weight-bold` (both 700, Bold). The names are historical: only 400 and 700 are used. |
| FND-8 spacing | `space-2xs` to `space-5xl` (in `px`: spacing, borders, rings, radii, shadows and icons do not grow with the text) |
| FND-7 line height | `leading-tight` (1.15, large numerals), `leading-heading` (1.25), `leading-ui` (1.3, labels, buttons, tags, row titles), `leading-body` (1.5, running text, never tighter), `leading-read` (1.6, long reading); never the default `normal` |
| FND-8 grouping | `label-gap` (8, a label to its field), `icon-text-gap` (8), `field-gap` (20, field to field; the `.form-fields` class), `form-section-gap` (32); each level of grouping at least one step larger than the level inside it |
| FND-9 control sizes | `control-h-sm` to `control-h-2xl` (in `rem`, so a control grows with its text) |
| FND-10 radius | `radius-sm` to `radius-circle` |
| FND-11 elevation | `shadow-sm`, `shadow-md`, `shadow-lg` |
| FND-13 motion | `nav-duration` (200ms), `control-transition` (150ms), `dd-chevron-duration` (120ms) |
| ACC-3 pressed | `pressed-bg`, `pressed-border`, `pressed-fg`, `pressed-on-dark`, `pressed-ring` |
| ACC-4 disabled | `disabled-opacity` and each component's `-disabled` tokens |
| ACC-5 focus | `focus-ring` |
| ACC-6 text greys | `ink-700` to `ink-400`, all at least 4.5:1 on white and on the page background; `ink-300` is for borders and disabled marks only, never text |
| ACC-6 control borders | `border-control` (3:1 on white and on the page background), used by `field-border` and `dd-trigger-border`; `border` stays for cards and dividers, which do not identify a control |
| CMP-2 invalid field | `field-border-error`, `field-error-fg`, `field-error-gap` |
| CMP-17 toast | `toast-duration` (6000ms) |
| CMP-1, CMP-21 danger button | `btn-danger-*` |
| CMP-19 avatar tints | `avatar-tint-1` to `avatar-tint-6` (data colours; store the tint number with the person, not a hex code) |
| FND-17 charts | `chart-1` to `chart-7` in order, `chart-other`; `chart-surface` names what is behind the charts (set it to `var(--bg)` for transparent charts on the page) |
| UI-4 components | `btn-*` (CMP-1), `field-*` (CMP-2), `pw-*` (CMP-3), `clear-btn-*`, `search-*` (CMP-4), `checkbox-*`, `remember-*` (CMP-5), `toggle-*` (CMP-6), `dd-*` (CMP-7), `ms-*` (CMP-8), `card-*` (CMP-9, interactive surfaces), `pager-*` (CMP-10), `nav-*` (CMP-11), `logo-mark-*` (CMP-20) |

## 4. Typeface (FND-5, FND-6)

- **Default: Public Sans** (SIL Open Font License, plus a public-domain dedication for its US-government changes). The font files are not in this package: download them from the official source, https://github.com/uswds/public-sans, and keep its `LICENSE.md` with them.
  - **Web:** download `fonts/webfonts/PublicSans-Regular.woff2` and `fonts/webfonts/PublicSans-Bold.woff2` into a `fonts/` folder next to `components.css`, which declares them with `@font-face`. `--font-sans` lists Public Sans first with Arial as the fallback. The guard warns if the files are missing.
    ```bash
    mkdir -p fonts && for w in Regular Bold; do curl -sL -o fonts/PublicSans-$w.woff2 https://raw.githubusercontent.com/uswds/public-sans/develop/fonts/webfonts/PublicSans-$w.woff2; done
    curl -sL -o fonts/LICENSE.md https://raw.githubusercontent.com/uswds/public-sans/develop/LICENSE.md
    ```
  - **Native:** bundle the Regular and Bold files from the same repository (`fonts/otf/` or `fonts/ttf/`) in the app, with the licence. Fall back to the system font (SF Pro, Roboto, Segoe UI).
- **Display face: Manrope** (SIL Open Font License), SemiBold (600) only, for headings of 18 and larger and large numerals (FND-5). `--font-display` lists it first, with the interface face as the fallback. Never use it for body text, labels, controls, data or identifiers: its capital I and lower-case l are almost identical.
  - **Web:** take `files/manrope-latin-600-normal.woff2` and `LICENSE` from the `@fontsource/manrope` npm package (version 5.3.0 was used for the examples) and save them as `fonts/manrope-600.woff2` and `fonts/Manrope-LICENSE` next to `components.css`. The guard warns if the file is missing.
  - **Native:** bundle Manrope SemiBold from its official release with the licence, and use it for the same headings and numerals; fall back to the interface face.
- **Another face:** set `--font-sans` in the product's `app-tokens.css` (web), or the font family in its platform constants (native), with the system font as the fallback. Check the face against FND-5: Regular and Bold, distinct I / l / 1 and O / 0, tabular figures, a licence that covers the use. A commercially licensed face is allowed where the company holds a suitable licence (FND-6).
- **Tabular figures:** on web, `font-variant-numeric: tabular-nums` (already set on tables and pagination in `components.css`); on native, the platform's monospaced-digits option.
- Only Regular (400) and Bold (700) of the interface face and SemiBold (600) of the display face are used, and every size comes from the `text-*` tokens, so layouts hold with the fallback.

## 4b. Icons (FND-12)

Use PrimeIcons from an official release. Never draw, type or approximate an icon from memory: install or download it, pinned to one version (7.0.0 is the baseline), and pick icons by their name on https://primevue.org/icons.
- **Web with PrimeVue or a build step:** add the `primeicons` package with an exact version and import `primeicons/primeicons.css`; use `<i class="pi pi-check"></i>` (PrimeVue components take the same names, for example `icon="pi pi-check"`). Set the size to 20px (`font-size: 20px`); the colour comes from the surrounding text.
- **Web without a build step:** take the SVG files you need from the same release (`primeicons` package, `raw-svg/<name>.svg`), save them inline, and set `fill="currentColor"` and the size on the `<svg>`. Some files in the release (about 60, for example `objects-column`, `calendar-clock`, `wave-pulse`) carry their own `fill="black"` on the path: remove that attribute, or the icon stays black instead of taking the text colour. Some also carry an editor's `id="_Path_" data-name="&lt;Path&gt;"` on a group: remove those too, or a page that inlines two such icons repeats an id. The `examples/` pages do this.
- **Native:** import the SVG files from the same release into the platform's asset catalogue as vector assets. Standard system actions may use the platform's own symbols (FND-12).
- Keep each icon set's licence notice with the icons: PrimeIcons is MIT and Lucide is ISC, and both require their notice in every copy. The baseline's notices are in `THIRD-PARTY-NOTICES.md`; a project that inlines icons copies them into its own notices.
- Record the PrimeIcons version the project uses (in its dependency file, or a note beside the `icons/` folder), so a later update is deliberate.
- If PrimeIcons has no suitable icon under any name, follow FND-12: draw one on a 24 grid with a 1.5px stroke (PrimeIcons' own line weight, so it does not look heavier), keep it in the project's `icons/` folder, and tell the user. The baseline keeps 16 such icons, taken from Lucide 0.460.0 (ISC licence): flask-conical (a laboratory result) and pill (a medicine), added for the kind tiles of UI-8, and bed, bell-ring, biohazard, bandage, clock-alert, door-open, footprints, radio, siren, spray-can, stethoscope, unplug, user-check and utensils-crossed. Where PrimeIcons has a near name, the test pages use it (octagon-alert is `exclamation-circle`, user-x is `user-minus`, shield-alert is `shield`, sun-moon is `moon`, clipboard-check is `check-square`); a status that depends on its shape (ACC-4) keeps three different shapes: triangle, circle with an exclamation mark, circle with a tick.

## 5. Translating to a platform

| Baseline | Web | iOS (SwiftUI/UIKit) | Android (Compose/Views) | Desktop / cross-platform |
|---|---|---|---|---|
| Colours | CSS variables | an asset catalog or a `Color` extension generated from the tokens | `colors.xml` or a Compose `ColorScheme` | the framework's colour constants |
| Type | `--font-sans` stack (Public Sans) | Public Sans bundled in the app, else SF Pro; sizes from `text-*` | Public Sans bundled in the app, else Roboto | Public Sans, else the system font |
| Spacing, size, radius | `--space-*`, `--control-h-*`, `--radius-*` | constants in points | `dp` values | constants |
| Elevation (FND-11) | box shadows | shadow matching the three levels | `elevation` matching the three levels | same |
| Pressed and focus (ACC-3, ACC-5) | mint-teal pressed, focus ring | mint-teal pressed highlight; focus ring on keyboard focus (iPad, Mac) | mint-teal ripple or pressed state; focus indicator for keyboard | same |
| Motion (FND-13) | 200ms for sidebar and panels, 150ms for state changes | same durations | same durations | same |
| Navigation (CMP-11) | sidebar rail and panel | tab bar or sidebar | navigation rail or drawer | sidebar |

Native apps prefer platform controls restyled with the tokens (SCP-6) and keep touch targets at the platform size or more (ACC-9: 44×44 pt on iOS, 48×48 dp on Android). On the web, enlarge tappable areas under `@media (any-pointer: coarse)`, not under a width breakpoint, so touch tablets at desktop width get them too.

## 6. Component implementation (UI-4)

The anatomy, sizes and behaviour of each component are set by its clause in `../policy/UI-4-components.md`. On the web, the classes below give the look; the product's own code supplies the behaviour, as listed here and in section 8. Native products implement the same clause with platform controls.

| Clause | Web classes (`web/components.css`) | Behaviour the product implements |
|---|---|---|
| CMP-1 Buttons | `.primary-btn`, `.secondary-btn`, `.danger-btn`, `.icon-button`, `.link-btn`, `.back-btn` | none |
| CMP-2, CMP-3 Text and password field | `.field`, `.filter-field`, `.pw-wrap`, `.pw-toggle` | show/hide password |
| CMP-4 Search field | `.search-wrap`, `.search__clear` | clear button only while there is text |
| CMP-5, CMP-6 Checkbox and switch | `.remember`, `.toggle` | toggles `aria-checked` |
| CMP-7 Dropdown | `.dd`, `.dd--field`, `.dd--sm`, `.dd--up` | open, close, focus, arrow keys, Escape |
| CMP-8 Multi-select | `.ms` | search, multiple picks, clear |
| CMP-9, CMP-10 Table and pagination | `.table-card`, `.table-head`, `.table-foot`, `.pager` | sliding window of five pages |
| CMP-11 Navigation | `.app-shell`, `.sidebar` (a fixed labelled rail on touch screens; an icon rail that opens over the page with `.nav-expanded` on hover with a mouse) (glass: its light edge is a `::after`, not a border, so it takes no width from the rail), `.nav-item` (its icon is `.nav-item > svg`), `.profile`, `.profile-menu` | device detection with `(hover: hover) and (pointer: fine)` and `(any-pointer: coarse)`; hover and focus open the overlay after `--nav-hover-open-delay`, close after `--nav-hover-close-delay`; Escape closes; the toggle (touch) is remembered; staff menu |
| CMP-12 Page header | `.page-header`, `.section-head` | none |
| CMP-13 to CMP-15 Status pill, banner, card | `.status-pill`, `.banner`, `.card` | none |
| CMP-16 Dialog | `.modal-backdrop`, `.modal-card`, `.modal-card--wide` | focus trap; Escape clicks the dialog's `*-cancel` action; initial focus from `data-autofocus` |
| CMP-21 Destructive confirmation | `.modal-card--wide` with `.modal-icon--danger`, `.danger-btn` | opens before the action; focus starts on Cancel; returns to the opening control |
| CMP-17 Toast | `.toast` | removed after `--toast-duration` (6 seconds); the timer pauses while the pointer is over it |
| CMP-18 States | `.state`, `.state--error`, `.state--not-connected` (with `.state__what-works` for what still works), `.spinner`, `.empty-note` | none; a not-connected state never renders a count or a zero |
| CMP-20 Logo tile | `.logo`, `.logo__mark` | none |
| CMP-22 App top bar | `.top-bar`, `.top-bar__title`, `.top-bar__tools`, `.context-chip`, `.top-bar__account`, `.account-btn` (add `.has-top-bar` to `.app-shell`) | the account menu (as the staff menu, section 8) |
| CMP-23 List-detail | `.ld` (`.ld--single` for one pane), `.ld__pane`, `.ld__head`, `.count-badge`, `.ld__search`, `.ld__items`, `.ld-item` (`.selected`), `.ld-item__main`, `.ld-item__delete`, `.ld__detail`, `.ld-detail__head`, `.switch-row` | the list filters in place (ACC-12); on phones and narrow content, one pane at a time, with Back to the list |
| CMP-24 Tabs | `.tabs` (`role="tablist"`), `.tab` (`role="tab"`), `.tab__count`, `.tab-panel` | arrow keys, Home and End; the selected tab kept in view on phones |
| CMP-25 Chips, code labels | `.chip-groups`, `.chip-group`, `.chip-group__label`, `.chips`, `.chip`, `.chip__meta`, `.code-chip` | none |
| CMP-26 Stat card | `.stat-cards`, `.stat-card`, `.stat-card__icon` (`--success`, `--warning`), `.stat-card__value`, `.stat-card__total`, `.stat-card__label`, `.stat-card__basis` (the basis line under the label, CMP-26) | none |
| CMP-29 Estimated label | `.estimate-tag` (the word "Estimated" before the value) | the record replaces the estimate in place, with no second copy |
| CMP-33 Scope line | `.scope-line` (under the shared filters: filters in force, dates, record count) | updates with the filters (ACC-12) |
| CMP-33 Dashboard panel and shared filters | `.panel`, `.panel__head`, `.panel__note`; `.filter-bar`, `.filter-bar__field` (a native `<select>` inside it gets a drawn chevron 12 from the edge and shows an ellipsis when its value cannot fit), `.filter-bar__live` with the `.scope-line` inside it | the filters scope every panel below them; the scope line updates with them |
| CMP-26 Compact stat strip | `.figures`, `.figure` (`.figure--alert`), `.figure__label`, `.figure__value`, `.figure__basis`; `.summary-chip` (`--danger`, `--warning`, `--ok`), `.summary-note` (`--warning`) | a count that names items opens them (UX-5) |
| CMP-28 Segmented control | `.seg`, `.seg__btn` with `aria-pressed` inside a labelled `role="group"` | arrow keys or Tab between options; the pressed option is announced |
| CMP-29 Live line | `.filter-bar__live` with the exact update time and an `.icon-button` to refresh | refresh keeps the content on screen (CMP-18); says so when updates stop |
| CMP-30 Attention list | in `patterns-command-page.css`: `.steps`, `.step` (`--danger`, `--warning`, `--info`; `.is-current`, `.is-done`), `.step__n`, `.step__text`, `.step__title`, `.step__meta`, `.step__now`; `.progress` | most severe and oldest first; one action per item; an empty list says nothing needs attention |
| CMP-38 Now card | in `patterns-command-page.css`: `.now-card` (`--warning`, `--info`, `--done`), `.now-card__strip`, `.now-card__body`, `.now-card__what`, `.now-card__icon`, `.now-card__text`, `.now-card__clock`, `.now-card__actions`, `.now-card__more` | shows the first open item of the attention list; taking it moves to the next; the clock is read out with its meaning |
| CMP-39 Unit rows | in `patterns-command-page.css`: `.data-rows` with `--data-cols` set to the columns; `.data-row` (`--head`, `--action`, `--review`, `--ok`, `--nodata`), `.data-row__key`, `.data-row__n`, `.data-row__status`, `.data-row__num`, `.data-row__bar`, `.data-row__go`; `.is-alert`, `.is-missing`; `data-label` on each cell for the phone card; `.status-tag` (`--action`, `--review`, `--ok`); `.filter-chips`, `.filter-chip` | worst first; the row opens the unit; missing data counts as needing review in every total |
| CMP-40 Measure bars | in `patterns-command-page.css`: `.mix-bar` with `.mix-bar__seg--1` to `--3` and `--rest`; `.limit-bars` (`li.is-met`, `__top`, `__track`, `__fill`, `__mark`, `__rule`); `.gap-bars` (`__track`, `__on`, `__gap`, `__missing`, `__val`); `.legend`, `.legend__swatch` | widths come from the data; the figure is always in text beside the bar |
| CMP-41 Command page | in `patterns-command-page.css`: `.command-page`, `.summary-cards`, `.command-grid`, `.command-side`, `.command-main`, `.command-pair`, `.jump-btn` | the jump button scrolls to its panel and focuses it, without animation when the user asks for reduced motion |
| LAY-1, LAY-2 Page grid and cards | `.page-grid` with `.span-3` to `.span-12`; `.card-stack` for cards stacked in one column beside a taller card; tabs that switch whole views (CMP-24) sit above the grid and each `.tab-panel` holds its own `.page-grid`; each card a `.panel` with `.panel__head`. A list longer than its row: `.panel--scroll` with the list in `.card-scroll` (`tabindex="0"`, `role="region"` and an `aria-label`, so the keyboard can scroll it; it prints whole) and a `.card-more` line under it; tokens `--page-gap`, `--card-fade` | the gap is the same across and down and under the tabs; cards in a row share one height; rows reflow below 1100 and on phones |
| LAY-3 Stat card with its visual | `.stat-card.stat-card--visual` with `.stat-card__top`, `.stat-card__row` and one visual below | the figure opens its items (UX-5) |
| LAY-5 Visual elements | `.ring` (`--lg`, `--warning`; set `--ring-p`), `.meter` (`--warning`), `.stack-bar` with `.stack-key`, `.spark`, `.range-bar` with `__ok`, `__mark`, `__scale`, `.ladder` (`aria-current="step"`, `.is-skipped`; `.ladder--down` in a narrow card), `.timeline` (`.is-done`), `.who` with `.avatar` (`--accent`), `.item-rows` and `.item-row` with a `.meter` (a title that opens the item is a `button.item-row__title`, 44 tall on touch), `.insets` and `.inset`, `.info-chip`, `.doc-view` (text shown word for word, scrolling in its card, LAY-6); tokens `--ring-*`, `--stack-bar-h`, `--spark-*`, `--range-*`, `--ladder-n-size`, `--avatar-size`, `--timeline-dot` | a screen reader reads each value once (LAY-5): a visual whose value is written beside it has `aria-hidden="true"`; a visual that carries something written nowhere else has `role="img"` and an `aria-label` that says it |
| CMP-48 Resource calendar | `.cal-scroll` (a focusable region) holding `.cal` with `--cal-cols`; `.cal__corner` ("Time"), `.cal__head` (kind tile, name, meter and figure), `.cal__time`, `.cal__slot` (`--booked`, `--hold`, `--urgent`, `--blocked`, `--free` as a button, `--chosen`); tokens `--cal-*` | the heads and time column stay in place while the day scrolls; a free slot starts a booking; on phones one resource at a time |
| CMP-42 Place card | in `patterns-place-board.css`: `.place-grid`; `.place-card` (`--ok`, `--review`, `--action`, `--pop`), `.place-card__top`, `.place-card__place`, `.place-card__meta`, `.place-card__alerts` (`--warn`, `--crit`), `.place-card__id`, `.place-card__name`, `.place-card__reveal`, `.place-card__scores`, `.place-card__due`, `.place-card__marks`, `.mark`, `.place-card__none`, `.place-card__foot`, `.place-card__tasks` (`.is-late`), `.place-card__fault`, `.place-card__people`, `.who` (`--dr`, `--team`, `--none`); `.legend__item` for the key | the name link opens the occupant; the task count opens the tasks; the reveal button shows one occupant and hides it again; the full name is fetched when it is revealed, not held in the page, and the reveal is recorded (CMP-31) |
| CMP-31 Mask switch | in `patterns-place-board.css`: `.mask-switch` (a `.secondary-btn` with `aria-pressed` and both eye icons) | shows or hides every occupant on the board; its label says which |
| CMP-43 Turnover card | in `patterns-place-board.css`: `.place-card--turn`, `.place-card__state`, `.stage-track` (`li.is-done`, `li.is-now`), `.place-card__need`, `.place-card__oos`, `.estimate-tag`, `.mark--strong` | the steps and their limits come from the product |
| CMP-44 Level chip | in `patterns-place-board.css`: `.level-chip` (`--prov`), `.level-chip__pips` (`i.on`), `.level-chip__meter` | pips for up to five steps, the meter above five |
| CMP-45 Pop-out alert | in `patterns-place-board.css`: `.place-card__pop` (`--crit`, `--warn`) inside a `.place-card--pop` | a button that opens the card's alerts; the pulse stops under reduced motion |
| CMP-46 Wall display | in `patterns-wall-display.css`: `.wall-page` on `<body>`; `.wall` with `--wall-w`, `--wall-h` and `--wall-zoom`; `.wall-head`, `.wall-head__title`, `.wall-stats`, `.wall-stat` (`--alert`), `.wall-clock` (`.is-stale`); `.wall-now`, `.wall-now__label`, `.wall-now__item` (`--warning`), `.wall-now__place`, `.wall-now__more`; `.wall-grid` with `--wall-cols`, `.wall-row` (`--head`), `.wall-row__name`; `.wall-tile` (`--review`, `--action`, `--empty`), `.wall-tile__top`, `.wall-tile__place`, `.wall-tile__state`, `.wall-tile__who` (kept for compatibility; since UI-4 v5 a wall display shows no person, so it is not used), `.wall-tile__marks`, `.wall-tile__none`, `.wall-tile__foot`, `.wall-tile__due`; `.wall-foot`, `.wall-foot__key` | set `--wall-zoom` from the screen: the smaller of screen width over `--wall-w` and screen height over `--wall-h`; refresh the data and the clock; show the stale state when updates stop; no controls. A tile carries the place, one status word, the approved icons and only what is late or missing; a tile with no icon is blank there, never "none" |
| CMP-47 Wall display pages | in `patterns-wall-display.css`: one `.wall-grid.wall-grid--paged` per page, with `--wall-rows` rows on every page; `.wall-row__name--cont` for a group continued from the page before; `.wall-pager` in the head, `.wall-pager__item` (`.is-current`) per page with `.wall-pager__count` (`--review`) for the places on it that need action or review; `[hidden]` hides the pages out of view and any state the product switches | show the next page every `--wall-page-interval`, at once, with no animation; update the page in view in place without restarting the cycle; keep the head, the attention items and the foot on every page; a product setting may change the interval within the recommended range |
| FND-20 Aurora and glass | `--bg-gradient`, `--surface-glass`, `--glass-border`, `--glass-blur`; the gradient is applied to `.app-shell` (so it runs behind the navigation too) and the glass to `.card`, `.stat-card`, `.table-card`, `.page-header`, `.top-bar`, `.panel`, `.now-card`, `.filter-bar`; the glass navigation uses `--nav-glass-from`, `--nav-glass-to`, `--nav-glass-alpha`, `--nav-glass-bg`, `--nav-glass-border` on `.sidebar`, with `--nav-bg` as its solid fallback | none: the solid fallback is in `components.css` |
| CMP-37 Work-item row | `.table-card` with the seven columns of the clause in order: priority; person or thing and reference; current work; assigned to; due or elapsed; status (`.status-pill`); the one action | "Pending my actions" is a `.chip` quick filter (CMP-25) |
| CMP-35 Breadcrumb | `.breadcrumb` (an `<ol>` in a `<nav aria-label="Breadcrumb">`), with `.breadcrumb__sep` for the decorative separator; tokens `--crumb-*`. Used above the page title | every part but the last is a link; the last is `aria-current="page"` and not a link; the separator has `aria-hidden`; it never wraps, and below 640 px it keeps the parent and the current page |
| FND-21 Use of the screen, UX-17 Layout plan | the marks of the plan are attributes on the element: `data-lp="always"`, `"first"` or `"tap"`; `data-lp-safety="<rule ID>"` on an element that carries a safety rule; `data-lp-name="<what it is>"` for the check's report; `data-lp-notice="<rule ID>"` on the notice that stands in for a safety element on a small screen, which is a link to that element (give the element `tabindex="-1"`, so the link moves the focus to it); an element that carries more than one rule lists them with a space between; `data-lp-main` on the screen's main action, in each place it is drawn; `data-lp-zone="main"` on the main zone where no pattern names it. Keep the plan itself (element, source, class, load, order of reading, main action, and the safety trace: every safety rule of the screen with its element or the reason it has none) with the screen's design | flow-kit `layoutPlan` reads the marks at the reference screen (1366 by 625, about what a browser leaves of a 1366 by 768 screen, unless the product names its own); `screenUse` reports the share of the first screen in use, with no pass mark. Pass `required: true` for a screen that carries a safety rule or belongs to a key task; pass the screen's filters, search, sorts and collapsing parts to `keptInView`; run `safetyOnFirstScreen`, `noticeLeads`, the main action (`mainActionOf`, `inFirstViewport`) and `focusNotHidden` at every width in `WIDTHS` and at the sizes in `BETWEEN_SIZES` |
| CMP-49 Work screen | in `patterns-work-screen.css`: `.work-screen` directly inside the element that scrolls the page (`.content-scroll`); `.work-screen__body` with `.work-screen__main` and `.side-zone` | only the main zone scrolls from 1,100 wide; below that the side zone comes first and the page scrolls; the main zone opens at what is current. A screen with a main action has a `.screen-foot` straight after the element that scrolls the page, holding a `.standing-action` with the action: it is shown where the zones stack, outside the part that scrolls, and the action in the toolbar (`.list-toolbar__main`) is not shown there. Draw the action once in the product, in the place the width gives it |
| CMP-27 List toolbar on two lines | in `patterns-work-screen.css`: `.list-toolbar` on a `.filter-bar`, with one `.list-toolbar__row` per line and `.list-toolbar__end` for the main action (`.list-toolbar__main`). On a phone what is marked `.list-toolbar__sheet` moves into a sheet, and the button marked `.list-toolbar__open-sheet` opens it and says what is chosen | a count by status sits on its `.filter-chip` as a `.count-badge`, once |
| CMP-50 Pinned strip | in `patterns-work-screen.css`: `.pin-strip` with an `<h3>` title and count, `.pin-strip__list` (a `<ul>`), each `<li>` with a `.status-tag`, `.pin-strip__text` and the item's button; `.pin-strip__also` as its first child for the notice of a safety element that is further down where the zones stack (a link to it, marked `data-lp-notice`) | no filter, sort or scroll hides an item (flow-kit `keptInView` with `items: ['.pin-strip__list > li']`); more items than fit are counted and opened in one step (a browser case of the product, with more items than the strip shows); with nothing pinned it shrinks to one line that says so |
| CMP-51 Closing form | in `patterns-work-screen.css`: `.work-screen.work-screen--form`; `.fact-strip` on a `.panel` with a `.fact-list` (`<dl>`, one `<div>` per fact); the bands in `.work-screen__main`; `.side-zone` with `.standing-action` (a line that names what is missing, then the `.primary-btn`) | the bands scroll in the main zone and the standing action stays at the foot of the side zone; below 1,100 wide it is in the `.screen-foot`, outside the part that scrolls, and the steps follow the bands; the part of the side zone that scrolls takes `tabindex="0"` and a name; an empty field is not a zero (a browser case of the product); a withheld figure is not shown before the user commits (flow-kit `withheld`, when the screen opens) |
| CMP-31, CMP-32, CMP-34, CMP-36, CMP-37 Masking, defined terms, long forms, notifications, work queue by stage; CMP-27 List toolbar outside the optional pattern file | not in the web reference: these are design intents, not fixed layouts. Build them from the clause with the existing tokens and classes (`.filters`, `.search-wrap`, `.card`, `.status-pill`, `.banner`, `.stat-card`, `.code-chip`, `.state`) and tell the user what you added (SCP-4) | each clause's *Must* lines: keyboard use of the segmented control (CMP-28), definitions open on click, tap, Enter or Space in the EE-55 pattern (CMP-32), the exact update time (CMP-29), a notification opens the object it is about and is then marked read; a critical event shown as a banner or dialog is also listed in the panel (CMP-36, UX-10), a work-queue item moves to the next stage in place without rebuilding the list (CMP-37, ACC-12) |
| FND-16 Phones (narrower than 768px) | one `@media (max-width: 767px)` block at the end of `components.css` (and of `app.css` for screens): the sidebar becomes the tab bar, `.profile__tab-label` and `.profile-menu-item--phone` appear, `.modal-card` becomes a bottom sheet; `.load-more`, `.choice`, `.choice-group`, `.sheet-actions` | at phone width (`matchMedia("(max-width: 767px)")`): no hover or toggle sidebar modes; lists show "Load more" instead of the pager; filters open in a Filters sheet |

## 6b. Two rules that are easy to break (ACC-12, FND-18)

**Update in place; never rebuild the field the user is typing in.** A search box that re-renders the whole page on every keystroke destroys and re-creates the field, so the focus ring flashes and the caret can jump.
- Apps that render with `innerHTML`: on input, update only the regions that change (the result list, the count, a clear button) and leave the field alone. An open sheet or dialog is updated by replacing its contents, not the sheet itself.
- React, Vue and similar: keep the field mounted. Do not give it, or a container around it, a `key` that changes with the search text; do not render the field inside the component that is re-created for each result set.
- When a full redraw is unavoidable (paging, for example), give focus back to the same control with the ring already shown, not animated in (turn the ring's transition off for that one focus call).

**Make columns fit.** Add up the minimum column widths, the gaps between them and the row padding: at the narrowest width that shows the table, the total must not exceed the table's width. If it would, hide lower-priority columns at that width (an avatar column, for example) or switch to the phone card layout. A row that runs past its table is an FND-18 error; check every table at all three widths (SCP-12).

**Break on the content width, not the screen width.** The navigation rail takes 88 of a touch screen and 72 with a mouse, so an 820 tablet leaves about 730 for the content (FND-18, CMP-11), and a screen-width `@media` query never notices. Make the content column a size container and switch layouts on its width: the reference sets `container: content / inline-size` on `.main` and uses `@container content (max-width: 720px)` (the `--content-compact-breakpoint` token) to stack the list-detail panes and wrap the top bar. Grids with a minimum column width use `minmax(min(<min>, 100%), 1fr)` so one column can never be wider than its container. Check every screen with the navigation collapsed and expanded (SCP-12).

## 7. Web reference: markup catalogue

The reference markup for **web** products, using the classes in `web/components.css`. Native products implement the clauses in `../policy/UI-4-components.md` with platform controls. Replace `…` with icons or content. Every interactive element is a real `<button>`, `<input>` or `<a>` (ACC-8).

### Page shell and sidebar
```html
<div class="app-shell">            <!-- the rail follows the input (CMP-11); copy sheet/app-shell.html -->
  <aside class="sidebar">
    <div class="sidebar__logo">
      <div class="logo logo--light">
        <div class="logo__mark"><svg>…</svg></div>
        <div class="logo__text"><div class="logo__name">Product</div><div class="logo__sub">Subtitle</div></div>
      </div>
    </div>
    <nav class="sidebar__nav" aria-label="Main">
      <button class="nav-item active" title="Patients" aria-label="Patients" aria-current="page">
        <svg>…</svg><span class="nav-label">Patients</span>
      </button>
      <button class="nav-item" title="Tasks" aria-label="Tasks"><svg>…</svg><span class="nav-label">Tasks</span><span class="nav-badge">4</span></button>
    </nav>
    <div class="sidebar__foot">
      <!-- staff menu popup, shown only while open: <div class="profile-menu"> <div class="profile-menu__head">Staff menu</div> <button class="profile-menu-item">…</button> </div> -->
      <button class="profile" aria-haspopup="menu" aria-expanded="false" aria-label="Staff menu: Name, Role">
        <span class="profile__avatar">AM</span>
        <span class="profile__who"><span class="profile__name truncate">Name</span><span class="profile__role">Role</span></span>
      </button>
      <button class="nav-item" title="Sign out" aria-label="Sign out"><svg>…</svg><span class="nav-label">Sign out</span></button>
    </div>
  </aside>
  <main class="main">
    <header class="page-header"><div><h1>Title</h1><p>Subtitle</p></div>
      <div class="header-actions"><span class="status-pill"><span></span> Connected</span><button class="icon-button" aria-label="…"><svg>…</svg></button></div>
    </header>
    <div class="content-scroll"> … page content … </div>
  </main>
</div>
```
Add `class="open"` to `.profile` while its menu is open.

### Buttons
```html
<button class="primary-btn">Save</button>                         <!-- solid primary colour; add disabled -->
<button class="secondary-btn"><svg>…</svg>Cancel</button>        <!-- white, tinted border -->
<button class="icon-button" aria-label="…"><svg>…</svg></button> <!-- square, outlined -->
<button class="danger-btn">Delete template</button>                 <!-- solid red: only the confirming button of a destructive action -->
<button class="link-btn">Need help?</button>                      <!-- text link -->
<button class="back-btn"><svg>…</svg>Back to all patients</button>   <!-- compact outline button with a back chevron (CMP-1) -->
```
Modifiers: `.min-160` / `.min-150` set a minimum width.

### Text field, label, password eye
```html
<label><span class="label">Staff ID</span><input class="field" type="email" /></label>

<!-- invalid field (CMP-2): aria-invalid on the field, the message linked with aria-describedby -->
<label><span class="label">Date of birth</span><input class="field" aria-invalid="true" aria-describedby="dob-err" /></label>
<div class="field-error" id="dob-err"><svg>…alert…</svg><span>Enter a date as YYYY-MM-DD, for example 1948-03-07.</span></div>
<div class="pw-wrap">
  <input class="field" type="password" />
  <button type="button" class="pw-toggle" aria-label="Show password"><svg>…</svg></button>
</div>
```
`.field--mono` gives a monospace field. Compact fields in a filter bar use `.filter-field`.

### Checkbox row and switch
```html
<button type="button" class="remember on" role="checkbox" aria-checked="true"><span class="remember__box"><svg>…</svg></span>Keep me signed in</button>
<button class="toggle on" role="switch" aria-checked="true" aria-label="…"><span></span></button>
```

### Search box with clear (×)
```html
<div class="search-wrap"><svg>…</svg>
  <input class="filter-field" type="text" placeholder="Search…" />
  <button type="button" class="search__clear" aria-label="Clear search"><svg>…</svg></button>   <!-- only while there is text -->
</div>
```

### Dropdown (single select)
Variants: `dd--field` (looks like a text field, with an optional `.dd__prefix`), `dd--sm` (compact, for rows per page), `dd--up` (opens upward). Add `open` while open. Opening is state you manage (re-render or toggle the class).
```html
<div class="dd dd--field open" data-dd="site">
  <button type="button" class="dd__trigger" aria-haspopup="listbox" aria-expanded="true" aria-label="Site: North clinic">
    <span class="dd__label"><span class="dd__prefix">Site:</span> North clinic</span>
  </button>
  <svg class="dd__chevron">…</svg>
  <div class="dd__panel">
    <div class="dd__list" role="listbox" aria-label="Site">
      <button type="button" class="dd__option selected" role="option" aria-selected="true"><span>North clinic</span><svg>…check…</svg></button>
      <button type="button" class="dd__option" role="option" aria-selected="false"><span>East clinic</span></button>
    </div>
    <div class="dd__footer">Optional footer note.</div>
  </div>
</div>
```
Behaviour to implement: opens on click or ArrowDown, moves focus to the selected option, closes on pick (focus back to the trigger), on Escape and on outside click.

### Multi-select with search
```html
<div class="ms open has-value" data-dd="ward">            <!-- has-value when something is picked -->
  <button type="button" class="ms__trigger filter-field" aria-haspopup="listbox" aria-expanded="true"><span class="ms__label">Memory Care</span></button>
  <button type="button" class="ms__clear" aria-label="Clear"><svg>…</svg></button>   <!-- only when has-value -->
  <svg class="ms__chevron">…</svg>
  <div class="ms__panel">
    <div class="ms__search"><input class="ms__search-input" type="text" role="searchbox" aria-label="Search" /><svg>…</svg></div>
    <div class="ms__list" role="listbox" aria-multiselectable="true">
      <button type="button" class="ms__option selected" role="option" aria-selected="true"><span class="ms__check"><svg>…check…</svg></span><span>Memory Care</span></button>
    </div>
    <!-- no matches: <div class="ms__empty">No results found</div> -->
  </div>
</div>
```
Use `ms__label placeholder` for the "All …" placeholder text. The panel stays open while picking several options.

### Table with pagination
```html
<div class="table-card">
  <div class="table-foot table-foot--top">            <!-- optional pager above; use a plain .table-foot below the table -->
    <div class="table-foot__left">
      <span>Showing <strong>1–10</strong> of <strong>24</strong></span>
      <div class="rows-select"><span>Rows per page</span> …a .dd.dd--sm dropdown… </div>
    </div>
    <nav class="pager" aria-label="Pagination">
      <button class="pager__btn pager__btn--nav" aria-label="First page" disabled><svg>…</svg><span>First</span></button>
      <button class="pager__btn pager__btn--nav" aria-label="Previous page" disabled><svg>…</svg><span>Previous</span></button>
      <button class="pager__btn current" aria-label="Page 1" aria-current="page">1</button>
      <button class="pager__btn" aria-label="Page 2">2</button>
      <button class="pager__btn pager__btn--nav" aria-label="Next page"><span>Next</span><svg>…</svg></button>
      <button class="pager__btn pager__btn--nav" aria-label="Last page"><span>Last</span><svg>…</svg></button>
    </nav>
  </div>
  <div class="table-head my-columns"> column titles </div>     <!-- "my-columns" and "my-row" are classes YOU define in app.css (a CSS grid) -->
  <button class="my-row my-columns"> row cells </button>
</div>
```
Show at most **5 page numbers** in a sliding window (`First` and `Last` jump to the ends). Table column grids are screen-specific: define your own grid class in `app.css`.

### Breadcrumb
```html
<nav class="breadcrumb" aria-label="Breadcrumb"><ol>
  <li><a href="/site">Example hospital</a><svg class="breadcrumb__sep" aria-hidden="true">…chevron…</svg></li>
  <li><a href="/ops">Operations</a><svg class="breadcrumb__sep" aria-hidden="true">…</svg></li>
  <li><span aria-current="page">Command centre</span></li>
</ol></nav>
```
Put it at the top left, above the page title (or in the top bar). Multi-select with search (open, search, pick, clear, Escape, outside click) is wired in the test pages `command-centre`, `clinic-command-centre` and `ward-board` in `../tools/fixtures/`, which the checks run against; read them for the behaviour only, never as a layout (LAY-12). The navigation script (CMP-11) behaves as follows: the rail opens over the page on hover (about 150 ms) or keyboard focus and closes 300 ms after leaving or on Escape; on a touch screen `.sidebar__toggle` pins it open and the page moves. The toggle (a glass button: light tint, light edge, blur, white text) is shown only for `(any-pointer: coarse)` at 768 px and wider; on phones the navigation is the bottom bar and the script leaves it alone. The page layers (an open dropdown) sit in `.main`, which is isolated, so they stay under the navigation.

### Phones: Load more, Filters sheet (FND-16)
```html
<!-- below a list, instead of the pager -->
<div class="load-more"><span class="load-more__count" role="status">Showing <strong>1–20</strong> of <strong>24</strong></span>
  <button type="button" class="secondary-btn">Load more</button></div>

<!-- Filters sheet: a .modal-card (a bottom sheet on phones) with plain choice lists -->
<div class="modal-backdrop"><div class="modal-card modal-card--wide" role="dialog" aria-modal="true" aria-labelledby="fs">
  <h2 id="fs">Filters</h2>
  <fieldset class="choice-group" role="radiogroup" aria-label="Site"><legend>Site</legend>
    <button type="button" class="choice" role="radio" aria-checked="true"><span class="choice__mark" aria-hidden="true"></span>North clinic</button>
  </fieldset>
  <fieldset class="choice-group"><legend>Department</legend>
    <button type="button" class="choice" role="checkbox" aria-checked="false"><span class="choice__mark" aria-hidden="true"></span>Memory Care</button>
  </fieldset>
  <div class="sheet-actions"><button type="button" class="secondary-btn">Clear all</button><button type="button" class="primary-btn">Show 10 results</button></div>
</div></div>
```
**Safe area:** pages that may run full screen on a phone (added to the home screen, or inside a native app's web view) need `viewport-fit=cover` in the viewport tag: `<meta name="viewport" content="width=device-width, initial-scale=1.0, viewport-fit=cover">`. The phone rules in `components.css` then pad the page header, content, tab bar, sheets and toasts with `env(safe-area-inset-*)`, so nothing sits under the status bar, notch or home indicator. Native apps use the platform's safe-area layout (SwiftUI safe areas, Android window insets).

The tab bar needs no extra markup: on phones the sidebar markup in "Page shell and sidebar" becomes it. Add `<span class="profile__tab-label">Account</span>` inside `.profile`, and a `.profile-menu-item--phone` Sign out item in the staff menu.

### App top bar, list-detail, tabs, chips, stat cards (CMP-22 to CMP-26)
```html
<!-- top bar: replaces .page-header; add has-top-bar to .app-shell so the sidebar account row is hidden -->
<header class="top-bar">
  <div class="top-bar__title"><h1>Staff roles</h1><p>One-line subtitle</p></div>
  <div class="top-bar__tools">
    <span class="status-pill"><span></span> Connected</span>
    <span class="context-chip"><svg>…</svg><span>Site <strong>North clinic</strong></span></span>
    <div class="top-bar__account">   <!-- the .profile-menu goes in here while open -->
      <button type="button" class="account-btn" aria-haspopup="menu" aria-expanded="false" aria-label="Staff menu: Name, Role">
        <span class="account-btn__avatar">AM</span><span class="account-btn__who"><strong>Name</strong><small>Role</small></span><svg>…</svg>
      </button></div></div>
</header>

<!-- list-detail -->
<div class="ld">
  <section class="ld__pane" aria-label="Roles">
    <div class="ld__head"><h2>Roles</h2><span class="count-badge">8</span></div>
    <div class="ld__search"><div class="search-wrap"><svg>…</svg><input class="filter-field" placeholder="Search roles…" /></div></div>
    <div class="ld__items">
      <div class="ld-item selected">
        <button type="button" class="ld-item__main" aria-current="true"><span class="ld-item__avatar" aria-hidden="true">CN</span>
          <span class="ld-item__text"><span class="ld-item__name truncate">Charge nurse</span><span class="ld-item__meta truncate">CHARGE_NURSE</span></span><svg>…</svg></button>
        <button type="button" class="icon-button icon-button--danger ld-item__delete" aria-label="Delete the Charge nurse role"><svg>…</svg></button>
      </div>
    </div>
  </section>
  <section class="ld__pane ld__detail" aria-labelledby="t">
    <div class="ld-detail__head"><h2 id="t">Charge nurse</h2><span class="code-chip">CHARGE_NURSE</span>
      <span class="switch-row"><button class="toggle on" role="switch" aria-checked="true" aria-labelledby="a"><span></span></button><span id="a">Active</span></span></div>
    <div class="tabs" role="tablist" aria-label="Role details">
      <button class="tab" role="tab" id="tab-o" aria-selected="true" aria-controls="p" tabindex="0"><svg>…</svg><span>Overview</span></button>
      <button class="tab" role="tab" id="tab-a" aria-selected="false" aria-controls="p" tabindex="-1"><svg>…</svg><span>Actions</span><span class="tab__count">11</span></button>
    </div>
    <div class="tab-panel" role="tabpanel" id="p" aria-labelledby="tab-o">
      <div class="stat-cards">
        <div class="stat-card"><div class="stat-card__icon"><svg>…</svg></div><div><div class="stat-card__value">5<span class="stat-card__total"> / 8</span></div><span class="stat-card__label">Pages in the menu</span></div></div>
      </div>
      <div class="chip-groups"><div class="chip-group"><div class="chip-group__label">Patients</div>
        <div class="chips"><span class="chip">Patient records<span class="chip__meta">View · Edit</span></span></div></div></div>
    </div>
  </section>
</div>
```
A checkbox set in columns is `.check-grid` holding `.remember` checkbox rows. Success and warning banners add `.banner--success` or `.banner--warning`.

### Status, banner, cards, modal, toast, loading
```html
<span class="status-pill"><span></span> Connected</span>
<div class="banner"><div class="banner__icon"><svg>…</svg></div><div><strong>Title</strong><small>One short line.</small></div></div>
<div class="card"> … </div>

<div class="modal-backdrop"><div class="modal-card" role="dialog" aria-modal="true" aria-labelledby="m1">
  <div class="modal-icon"><svg>…</svg></div><h2 id="m1">Title</h2><p>Short explanation.</p>
  <label class="modal-label"><span class="label">Field label</span><input class="field" /></label>   <!-- optional input -->
  <div class="modal-actions"><button class="secondary-btn">Cancel</button><button class="primary-btn">Confirm</button></div>   <!-- two equal columns -->
</div></div>

<!-- wide variant: left-aligned text, warning icon, right-aligned actions -->
<div class="modal-backdrop"><div class="modal-card modal-card--wide" role="dialog" aria-modal="true" aria-labelledby="m2">
  <div class="modal-icon modal-icon--warn"><svg>…</svg></div><h2 id="m2">Apply changes?</h2><p>Longer explanation.</p>
  <div class="modal-actions modal-actions--end"><button class="secondary-btn">Keep current</button><button class="primary-btn">Apply</button></div>
</div></div>

<!-- destructive confirmation (CMP-21): alertdialog, red icon, Cancel first and focused, red button repeats the verb -->
<div class="modal-backdrop"><div class="modal-card modal-card--wide" role="alertdialog" aria-modal="true" aria-labelledby="m3" aria-describedby="m3d">
  <div class="modal-icon modal-icon--danger"><svg>…trash…</svg></div><h2 id="m3">Delete template?</h2>
  <p id="m3d">What is lost, what is kept, and how to get it back.</p>
  <div class="modal-actions modal-actions--end"><button class="secondary-btn" data-autofocus>Cancel</button><button class="danger-btn">Delete template</button></div>
</div></div>

<!-- section heading inside page content; add section-head--tight for a smaller subtitle -->
<div class="section-head"><div><h2>Section title</h2><p>Section subtitle.</p></div><!-- optional right-hand content --></div>

<div class="toast" role="status"><span class="toast__check"><svg>…</svg></span>Changes saved</div>   <!-- remove after --toast-duration (6 s); pause while hovered -->

<div class="state" role="status" aria-live="polite"><div class="spinner" aria-hidden="true"></div>Loading…</div>
<div class="state state--error" role="alert"><strong>Couldn't load data.</strong> … <button class="secondary-btn">Retry</button></div>
<div class="empty-note">No results match these filters.</div>
```
Utilities: `.truncate` (single-line ellipsis), `.sr-only` (visually hidden text for screen readers), `.tabular` (tabular figures for numbers that are compared, FND-5), `.phone-only` (shown only on phones, FND-16). In a multi-select (CMP-8), `.ms__label.placeholder` is the label while nothing is selected ("All …").

## 8. Web behaviour

The markup in section 7 is CSS only. The package ships one script, `../web/shell.js`, for the app shell (the navigation and the theme switch); its markup is `../sheet/app-shell.html`. Implement the behaviour below in the product's own framework. Each item restates no rule: it says how the clause in brackets is usually met on the web. Check it in the browser (SCP-12).

**Navigation (CMP-11).**
- By the input: on any touch screen from 768 (`(any-pointer: coarse)`), the fixed labelled rail, each icon with its label under it, nothing that opens. With a mouse (`(hover: hover) and (pointer: fine)`, also on a touch screen that has a mouse), the icon rail opens over the page as the panel on hover or keyboard focus and closes on leave or Escape; it never opens while a control in the main area has the keyboard focus and closes when one takes it (ACC-11, WCAG 2.4.11); `shell.js` does this with `nav-expanded` (behaviour of 18 Nov 2026, proposed for UI-4 in `proposal/baseline-candidates-2026-11-18.md`).
- At phone width the sidebar becomes the bottom tab bar (FND-16).
- The active item has `aria-current="page"`, and keeps its thin light edge when focused or pressed.
- The navigation may be glass (FND-20): put the aurora on `.app-shell` (as `components.css` does) so it shows through; there is no markup to add. Its icons are all `--nav-icon-size`; do not draw a border on `.sidebar`, because a border takes width from the rail and moves the icons off-centre.

**Menus: staff or account menu, dropdown, multi-select (ACC-10, CMP-7, CMP-8).**
- The trigger is a `<button>` with `aria-expanded` and `aria-haspopup`. It opens on click, tap, Enter, Space or the down arrow.
- When it opens, focus moves to the selected option, or the first one. Up and down arrows move between options, Home and End jump, and Enter or Space chooses.
- A single-select closes when an option is chosen. A multi-select stays open and its search field filters the options in place (ACC-12).
- Escape, an outside click or tap, and Tab close the panel. Escape returns focus to the trigger.
- Near the bottom of the screen the panel opens upwards (`.dd--up`).

**Dialogs and sheets (CMP-16, CMP-21).**
- Focus moves into the dialog, to the element marked `data-autofocus` or else the first control. For a destructive confirmation that is Cancel.
- Tab stays inside the dialog. Escape acts as Cancel. On closing, focus returns to the control that opened it.
- Content behind it is inert (`inert`, or `aria-hidden` and no focus).

**Fields (CMP-2 to CMP-6).**
- The password eye toggles the input's `type`, and its accessible name says what it will do ("Show password", "Hide password").
- The search clear button appears only while there is text, clears the field and returns focus to it.
- Checkboxes and switches update `aria-checked` (or the native checked state), and their label is part of the target.
- Validate when the field is left or the form is submitted, never on each keystroke (CMP-2).

**Lists and pagination (CMP-9, CMP-10, CMP-23).**
- The pager shows a sliding window of up to five page numbers. After a page change, focus returns to the pressed button, or to the list heading if that button is gone (section 6b).
- Searching and filtering update the results and counts in place; the field is never rebuilt (ACC-12).

**Tabs (CMP-24).**
- Use `role="tablist"`, `role="tab"` and `aria-selected`, with `role="tabpanel"` for the panel.
- Left and right arrows move between tabs and Home and End jump; only the selected tab is in the Tab order.
- The selected tab is scrolled into view on narrow widths.

**Defined terms (CMP-32, EE-55).**
- The label is a `<button>` with a dotted underline, `aria-expanded` and `aria-controls`. Click, tap, Enter or Space opens one popover under it with a caret, the term as its title, the definition and a close button; opening another closes the first.
- Focus moves to the close button on open and back to the label on close; Escape closes it. Nothing opens on hover alone.

**Toasts and live updates (CMP-17, ACC-11).**
- A toast uses `role="status"`, so it is announced without taking focus. It is removed after `--toast-duration`, and the timer pauses while the pointer or focus is on it.
- Loading and error states use `aria-live="polite"` and `role="alert"` as shown in section 7.

**Example content.** Section 7 uses invented sample text (patients, sites, roles, templates). Do not copy it into a product (SCP-8).

## 8b. Marks for the browser check (UI-8)

UI-8 says what a screen shows; it names no markup. The browser check (`../flow-kit/`, `composition`) finds what LAY-1 and LAY-14 to LAY-16 speak of by the marks below. A mark is an aid to the check: it changes nothing a user sees, and a screen that carries the marks is not thereby right (the visual review reads the rest, SCP-15).

| Mark | On what | Value | Clause |
|---|---|---|---|
| `data-lp-safety` | A safety element, or one entry of it in a list that scrolls | The identifier of the safety rule it shows, as the screen's safety trace gives it; several rules with a space between | LAY-14 (b) |
| `data-lp-notice` | A notice: a link or button, or the element that holds one | The identifier of the safety rule it leads to | LAY-14 (c), (g) |
| `data-patient-banner` | The patient banner | None | LAY-1, LAY-14 (j) |
| `data-identity` | The block in the task's card that says who the task is for | None | LAY-15 (a) |
| `data-identifier` | Each identifier inside that block (two are asked, UX-4) | None | LAY-15 (a) |
| `data-narrative` | Clinical narrative shown as the record itself | None | LAY-16 (a) |
| `.banner` | A banner (CMP-14, section 7) | | LAY-1 |
| `.card-scroll`, `.card-more` | A list that scrolls in its card, and its count line (section 7) | | LAY-14 (g) |

- The same marks, with the same values, are used by the layout plan check of the work-screen pattern. A product marks a screen once.
- The check is given the rule identifiers of the trace: `composition(page, { safety: ['<rule>', ...] })`, or `safety: []` for a screen whose trace is empty. A call without `safety` fails LAY-14 (a).
- `safetyContent(page, { safety })` runs LAY-14 alone and `taskIdentity(page)` runs LAY-15 (a) alone, for the tablet and phone widths.

Each acceptance example of UI-8 that the check measures has a self-test that plants the defect and sees the check fail (SCP-13), in `../flow-kit/selftest/kit.test.mjs`:

| Example | Self-test (variant or defect of the test page) |
|---|---|
| LAY-1-AC-01 | `banner` |
| LAY-1-AC-02 | `banner-table`, `status-text` |
| LAY-14-AC-01 | `banner`, `notice`; `safetyContent` at a tablet size |
| LAY-14-AC-02 | `safety-undeclared` |
| LAY-14-AC-03 | `safety-missing` |
| LAY-14-AC-04 | `safety-untraced` |
| LAY-14-AC-05 | `safety-below-fold`, `notice-dead` |
| LAY-14-AC-06 | `safety-tab-notice`, `safety-tab-only` |
| LAY-14-AC-07 | `safety-rows` |
| LAY-14-AC-08 | `safety-cut` |
| LAY-14-AC-09 | `safety-no-words` |
| LAY-14-AC-10 | `list-counted` |
| LAY-14-AC-11 | `list-unsorted`, `list-uncounted` |
| LAY-14-AC-14 | `safety-dismiss` |
| LAY-15-AC-01 | `task-identity` at desktop, tablet and phone |
| LAY-15-AC-02 | `identity-side`, `identity-under`; `taskIdentity` at a phone size |
| LAY-15-AC-03 | `identity-one` |
| LAY-16-AC-01 | `narrative-whole` |
| LAY-16-AC-02 | `narrative-cut` |

LAY-14-AC-12, 13, 15 and 16, LAY-15-AC-04 and LAY-16-AC-03 and 04 are states and behaviour the check cannot see on one load of a page: the product proves them with its own browser cases (EE-42 TR-8.2) and the visual review reads them. The examples of UX-16 are proved by the product's own browser test, as its *Test* line says.

## 9. Known limits

- Glass (FND-20) needs a browser that supports `backdrop-filter`; elsewhere, and when the user asks for less transparency, containers are solid. A client theme's gradient and glass are not derived by `make_theme.py`.
- The component tokens of the optional pattern files stay in `tokens.css`, so a product that does not load a pattern file still carries its few tokens (they cost nothing on screen).
- The wall display is scaled with the CSS `zoom` property, which current browsers support; check it on the browser of the display device.
- Wall display pages (CMP-47) change by themselves and the display has no control to stop them (WCAG 2.2.2). The station screen shows the same board without pages, which is the conforming version staff use to stop on a place.
- The test pages in `../tools/fixtures/` are static: their filters and actions are not wired (the ward board's masking and theme switch are), and they need the font files of section 4 to show the intended faces.
- The dark theme (FND-15) covers the baseline's own tokens. A client theme's dark brand shades are not derived by `make_theme.py` yet, and the dark chart colours are not yet measured for colour-blind distinctness.
- The checker (`../tools/guard.py`) checks colours on every platform and CSS on web. It cannot judge layout, markup or behaviour, so checking the work against the policies (SCP-9) and the browser check (SCP-12) still apply.
