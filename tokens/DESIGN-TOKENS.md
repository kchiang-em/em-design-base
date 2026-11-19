# Design tokens

> Generated from `web/tokens.css` by `tools/export_tokens.py`. Do not edit by hand: change `tokens.css` and regenerate.
> Machine-readable copy: `design-tokens.json` (aliases written as `{token-name}`, for generating platform constants or importing into design tools).

## How the tokens are layered

| Tier | What it holds | Who uses it |
|---|---|---|
| **Palette** | The official EncoreMed colours (`--em-*`), as colour codes (FND-1). | Only the semantic tier. |
| **Semantic** | Roles built from the palette: neutrals, text, brand, accent, status, type, spacing, radius, shadow. | Component tokens, and layout rules. |
| **Component** | Sizes, colours and states for each control: buttons, fields, dropdowns, pagination, checkbox, toggle, sidebar nav. | Component rules (`components.css`). New components should start here. |
| **App** (not listed here) | A product's own tokens and overrides, including a client's colours, in its `app-tokens.css` or `app-tokens.json` (THM-1). | That product only. |

## Rules for new components

1. **No raw colours or pixel heights in a rule.** Use a component token; if none fits, add one to the component tier first.
2. **Heights come from the control size scale** (`--control-h-sm` 32, `-md` 36, `-lg` 40, `-xl` 44, `-2xl` 48 px). Do not invent other heights.
3. **Every control has the same states:** default, hover, pressed (mint-teal, `--pressed-*`, ACC-3), disabled, and keyboard focus (`--focus-ring`).
4. **Text colour contrast:** body and secondary text must stay at 4.5:1 or better on their background. The green and mint palette colours are for fills, dots and icons, not text.
5. **Name tokens** `--{component}-{variant?}-{property}-{state?}` (for example `--btn-primary-bg-hover`).

## Palette tokens

### Official palette

| Token | Value | Resolves to |
|---|---|---|
| `--em-navy-core` | `#023c6e` <br><sub>primary: navy blue (buttons, links, selected states)</sub> |  |
| `--em-green-core` | `#16ad85` <br><sub>brand green: the teal end of the aurora, navigation edge and toggle, logo tile</sub> |  |
| `--em-blue` | `#16537a` <br><sub>secondary: blue (active navigation item, bars, gradient highlights)</sub> |  |
| `--em-green-soft` | `#4faa91` <br><sub>brand accent: mint-green</sub> |  |
| `--em-grey-dark` | `#3a3a3c` <br><sub>body text: dark grey</sub> |  |
| `--em-navy` | `#0e4473` <br><sub>headings: navy</sub> |  |
| `--em-slate` | `#4c6173` <br><sub>secondary text and labels</sub> |  |
| `--em-green` | `#4ba67b` <br><sub>brand "on" states</sub> |  |
| `--em-mint` | `#9cd9bc` <br><sub>light accent on the dark navigation</sub> |  |
| `--em-grey-light` | `#f2f2f2` <br><sub>page background: the solid colour under the aurora gradient</sub> |  |

## Semantic tokens

### Colour: neutrals, text, brand, status

| Token | Value | Resolves to |
|---|---|---|
| `--white` | `#ffffff` |  |
| `--surface` | `var(--white)` <br><sub>what cards, fields, menus and bars sit on; a dark theme changes this, never --white (FND-15)</sub> | `#ffffff` |
| `--on-solid` | `var(--white)` <br><sub>text and icons on a filled brand or status colour (primary button, checked box); deep navy in the dark theme</sub> | `#ffffff` |
| `--bg` | `var(--em-grey-light)` | `#f2f2f2` |
| `--surface-subtle` | `#f8f8f8` |  |
| `--surface-muted` | `#edeef0` |  |
| `--border` | `#dcdfe3` |  |
| `--border-strong` | `#c7ccd2` |  |
| `--ink-300` | `#b4bdc6` |  |
| `--ink-400` | `#5d6a76` <br><sub>darkened slightly in UI-2 v8 to keep 4.5:1 on the 65% glass over the aurora</sub> |  |
| `--ink-500` | `#5a6c7d` |  |
| `--ink-600` | `var(--em-slate)` | `#4c6173` |
| `--ink-700` | `var(--em-grey-dark)` | `#3a3a3c` |
| `--ink-900` | `var(--em-navy)` | `#0e4473` |

### the brand scale is derived from the primary by make_theme.py's standard derivation (THM-5)

| Token | Value | Resolves to |
|---|---|---|
| `--brand-50` | `#eef4fb` |  |
| `--brand-100` | `#d6e5f5` |  |
| `--brand-300` | `#7fa9d3` |  |
| `--brand-400` | `#3f7ab5` |  |
| `--brand-500` | `var(--em-blue)` | `#16537a` |
| `--brand-600` | `var(--em-navy-core)` | `#023c6e` |
| `--brand-700` | `#01305a` |  |
| `--brand-800` | `#012646` |  |
| `--brand-900` | `#011c34` |  |
| `--brand-950` | `#01121f` |  |

### Accent (logo green): live / positive signals

| Token | Value | Resolves to |
|---|---|---|
| `--accent-50` | `#e8f7f2` |  |
| `--accent-100` | `#c9eee1` |  |
| `--accent-300` | `var(--em-mint)` | `#9cd9bc` |
| `--accent-400` | `var(--em-green-soft)` | `#4faa91` |
| `--accent-500` | `var(--em-green-core)` | `#16ad85` |
| `--accent-600` | `#0f8c6b` |  |
| `--accent-700` | `#0b7258` |  |
| `--danger-600` | `#dc2626` |  |
| `--danger-700` | `#b91c1c` |  |
| `--danger-300` | `#fca5a5` |  |
| `--danger-50` | `#fef2f2` |  |
| `--warning-700` | `#854d0e` <br><sub>text and the warning icon's outline and glyph (6.9:1 on white, 6.4:1 on the warning tint)</sub> |  |
| `--warning-600` | `#854d0e` <br><sub>icons and borders: the same dark brown, because a darker amber drifts towards red for red-green colour-blind readers</sub> |  |
| `--warning-400` | `#f59e0b` <br><sub>the warning colour itself: fills, the warning triangle, dots (FND-2; IEC 60601-1-8 and ISO 3864 use amber-yellow for caution)</sub> |  |
| `--warning-50` | `#fef6e0` |  |

### Status: positive / success / live. The classic status green, separate from the brand green (accent-*).

| Token | Value | Resolves to |
|---|---|---|
| `--success-50` | `#f0fdf4` |  |
| `--success-500` | `#16a34a` <br><sub>fills only (3.3:1 on white)</sub> |  |
| `--success-600` | `#147839` <br><sub>dots and icons; text on white (5.6:1); darkened slightly in UI-2 v8 to keep 4.5:1 on the glass</sub> |  |
| `--success-700` | `#166534` <br><sub>text on the success tint</sub> |  |

### Status: information. Its own vivid azure, of the brand blue's family, with sky-blue tints; the main colour is apart from the brand blues and the tints from the brand tints of the same theme, for the measured pairs only (FND-2); a tint sits only on a surface, never on the page background or aurora (FND-3); the icon and words carry the meaning (ACC-7). Fixed so a client theme does not move it.

| Token | Value | Resolves to |
|---|---|---|
| `--info-50` | `#c3ebfe` |  |
| `--info-100` | `#b4e7fe` <br><sub>information tint (FND-2): a sky-blue tint, 9.4 from brand-100 (CIEDE2000); only on a surface (FND-3)</sub> |  |
| `--info-600` | `#0061c2` <br><sub>a fixed value (FND-2): 6.0:1 on white, at least 8.9 (CIEDE2000) from each brand blue</sub> |  |

### Borders that identify a control (fields, dropdown triggers): at least 3:1 on white and on the page background

| Token | Value | Resolves to |
|---|---|---|
| `--border-control` | `#7a8693` <br><sub>darkened slightly in UI-2 v8 to keep 3:1 on the glass</sub> |  |

### Avatar tints (CMP-19): soft pastel backgrounds behind initials; data colours, not brand colours. Initials stay ink-700 or darker.

| Token | Value | Resolves to |
|---|---|---|
| `--avatar-tint-1` | `var(--brand-100)` | `#d6e5f5` |
| `--avatar-tint-2` | `#e7ddf4` |  |
| `--avatar-tint-3` | `#f8e1d8` |  |
| `--avatar-tint-4` | `#dcebe4` |  |
| `--avatar-tint-5` | `#f1e5d5` |  |
| `--avatar-tint-6` | `#e1e7f4` |  |
| `--chart-surface` | `var(--surface)` <br><sub>what is BEHIND the charts: the card, or the page background when charts are transparent. Contrast is checked against it</sub> | `#ffffff` |
| `--chart-1` | `#023c6e` <br><sub>dark navy: a fixed data colour, not the brand primary</sub> |  |
| `--chart-2` | `#1d1dcd` <br><sub>royal blue (replaces coral, which read as the danger red)</sub> |  |
| `--chart-3` | `#256d73` <br><sub>dark teal</sub> |  |
| `--chart-4` | `#a6678c` <br><sub>plum</sub> |  |
| `--chart-5` | `#7541aa` <br><sub>purple (replaces the green, which read as the success green)</sub> |  |
| `--chart-6` | `#568ca1` <br><sub>teal, darkened to 3.7:1 (UI-2 v8, to keep 3:1 on the glass)</sub> |  |
| `--chart-7` | `#8567cc` <br><sub>violet (4.4:1); mint cannot reach 3:1 without becoming another green</sub> |  |
| `--chart-other` | `#737373` <br><sub>neutral grey for "Other", totals and reference lines (slate looks like chart-3 to colour-blind readers)</sub> |  |
| `--bg-aurora-1` | `#c2daf3` <br><sub>light blue, top left</sub> |  |
| `--bg-aurora-2` | `#d2eaf0` <br><sub>light aqua, the middle</sub> |  |
| `--bg-aurora-3` | `#c0eadb` <br><sub>light green, bottom right</sub> |  |
| `--bg-aurora-patch-1` | `#a9caef` <br><sub>a clearer blue patch near the top left, fading to nothing</sub> |  |
| `--bg-aurora-patch-2` | `#a3e2c8` <br><sub>a clearer green patch near the bottom right, fading to nothing</sub> |  |
| `--surface-glass` | `rgb(255 255 255 / 65%)` |  |
| `--glass-border` | `rgb(255 255 255 / 80%)` |  |
| `--glass-blur` | `22px` |  |
| `--glass-saturate` | `150%` <br><sub>the blur lifts the colour behind the glass by half again</sub> |  |
| `--glass-shadow` | `inset 0 1px 0 rgb(255 255 255 / 85%), 0 10px 30px rgb(2 60 110 / 10%)` <br><sub>an edge light along the top, and a soft navy shadow</sub> |  |
| `--card-glass-shadow` | `var(--glass-shadow)` <br><sub>cards and stat cards; the dark theme sets none, as before</sub> | `inset 0 1px 0 rgb(255 255 255 / 85%), 0 10px 30px rgb(2 60 110 / 10%)` |

### White overlays (sidebar, login panel)

| Token | Value | Resolves to |
|---|---|---|
| `--white-10` | `rgb(255 255 255 / 10%)` |  |
| `--white-15` | `rgb(255 255 255 / 15%)` |  |
| `--white-50` | `rgb(255 255 255 / 50%)` |  |
| `--white-70` | `rgb(255 255 255 / 70%)` |  |
| `--white-80` | `rgb(255 255 255 / 80%)` |  |

### Type

| Token | Value | Resolves to |
|---|---|---|
| `--font-sans` | `"Public Sans", Arial, "Helvetica Neue", Helvetica, sans-serif` <br><sub>FND-5 default: open licence; the files are downloaded into fonts/ (see components.css)</sub> |  |
| `--font-display` | `"Manrope", "Public Sans", Arial, sans-serif` <br><sub>headings (18 and larger) and large numerals ONLY (FND-5): Manrope's capital I and lower-case l are almost identical, so it never sets body text, labels, controls, data or identifiers</sub> |  |
| `--font-mono` | `ui-monospace, "SF Mono", Menlo, Consolas, monospace` <br><sub>codes and identifiers only (FND-5)</sub> |  |
| `--text-xs` | `0.8125rem` <br><sub>FND-7: rem, so text follows the user's text size; 13px at the default 16</sub> |  |
| `--text-sm` | `0.875rem` <br><sub>14px at the default</sub> |  |
| `--text-base` | `0.9375rem` <br><sub>15px at the default</sub> |  |
| `--text-md` | `1rem` <br><sub>16px at the default</sub> |  |
| `--text-lg` | `1.125rem` <br><sub>18px at the default</sub> |  |
| `--text-xl` | `1.25rem` <br><sub>20px at the default</sub> |  |
| `--text-2xl` | `1.625rem` <br><sub>26px at the default</sub> |  |
| `--text-3xl` | `2.25rem` <br><sub>36px at the default</sub> |  |

### line height (FND-7): a ratio of the text size, never the default 'normal'

| Token | Value | Resolves to |
|---|---|---|
| `--leading-tight` | `1.15` <br><sub>large numerals, 20 and larger</sub> |  |
| `--leading-heading` | `1.25` <br><sub>headings</sub> |  |
| `--leading-ui` | `1.3` <br><sub>labels, buttons, tags, the title of a list row or calendar entry</sub> |  |
| `--leading-body` | `1.5` <br><sub>running text: anything that may wrap; never tighter</sub> |  |
| `--leading-read` | `1.6` <br><sub>long reading: a document view, clinical narrative</sub> |  |
| `--weight-medium` | `400` |  |
| `--weight-semibold` | `700` |  |
| `--weight-bold` | `700` |  |
| `--weight-display` | `600` <br><sub>the display face only (FND-5)</sub> |  |

### Spacing (4px grid)

| Token | Value | Resolves to |
|---|---|---|
| `--space-2xs` | `2px` |  |
| `--space-xs` | `4px` |  |
| `--space-sm` | `8px` |  |
| `--space-md` | `12px` |  |
| `--space-lg` | `16px` |  |
| `--space-xl` | `20px` |  |
| `--space-2xl` | `24px` |  |
| `--space-3xl` | `32px` |  |
| `--space-4xl` | `48px` |  |
| `--space-5xl` | `64px` |  |

### grouping (FND-8): each level of grouping at least one step larger than the level inside it

| Token | Value | Resolves to |
|---|---|---|
| `--label-gap` | `var(--space-sm)` <br><sub>a label to its own field: at most half of --field-gap</sub> | `8px` |
| `--icon-text-gap` | `var(--space-sm)` <br><sub>an icon to its text</sub> | `8px` |
| `--field-gap` | `var(--space-xl)` <br><sub>one field to the next in a form</sub> | `20px` |
| `--form-section-gap` | `var(--space-3xl)` <br><sub>one section of a long form to the next</sub> | `32px` |

### Radius

| Token | Value | Resolves to |
|---|---|---|
| `--radius-sm` | `4px` |  |
| `--radius-md` | `8px` |  |
| `--radius-lg` | `12px` |  |
| `--radius-xl` | `16px` |  |
| `--radius-pill` | `999px` |  |
| `--radius-circle` | `50%` |  |

### Elevation

| Token | Value | Resolves to |
|---|---|---|
| `--shadow-sm` | `0 1px 2px rgb(0 0 0 / 8%)` |  |
| `--shadow-md` | `0 8px 24px rgb(2 60 110 / 14%)` |  |
| `--shadow-lg` | `0 20px 48px rgb(1 28 52 / 26%)` |  |
| `--shadow-brand` | `0 5px 14px rgb(2 60 110 / 22%)` |  |
| `--focus-ring` | `0 0 0 2px var(--white), 0 0 0 4px var(--brand-600)` <br><sub>double ring: navy shows on light surfaces, white on dark ones</sub> | `0 0 0 2px #ffffff, 0 0 0 4px #023c6e` |

## Component tokens

### Control size scale: every button, field and trigger takes one of these heights

| Token | Value | Resolves to |
|---|---|---|
| `--control-h-sm` | `2rem` <br><sub>FND-9: rem, so a control grows with its text; 32px at the default 16</sub> |  |
| `--control-h-md` | `2.25rem` <br><sub>36px at the default</sub> |  |
| `--control-h-lg` | `2.5rem` <br><sub>40px at the default</sub> |  |
| `--control-h-xl` | `2.75rem` <br><sub>44px at the default</sub> |  |
| `--control-h-2xl` | `3rem` <br><sub>48px at the default</sub> |  |
| `--control-radius` | `var(--radius-md)` | `8px` |
| `--control-transition` | `150ms` |  |
| `--toast-duration` | `6000ms` <br><sub>how long a toast stays (CMP-17); it pauses while the pointer is over it</sub> |  |
| `--disabled-opacity` | `.55` |  |

### Pressed (clicked) state, shared by all controls

| Token | Value | Resolves to |
|---|---|---|
| `--pressed-bg` | `var(--accent-50)` <br><sub>pressed is the brand mint-teal: a tap that registered (ACC-3); never the status green</sub> | `#e8f7f2` |
| `--pressed-border` | `var(--accent-700)` | `#0b7258` |
| `--pressed-fg` | `var(--accent-700)` <br><sub>5.3:1 on the pressed tint</sub> | `#0b7258` |
| `--pressed-on-dark` | `var(--accent-300)` | `#9cd9bc` |
| `--pressed-ring` | `0 0 0 3px color-mix(in srgb, var(--accent-400) 55%, transparent)` | `0 0 0 3px color-mix(in srgb, #4faa91 55%, transparent)` |

### Keyboard focus

| Token | Value | Resolves to |
|---|---|---|
| `--btn-focus-ring` | `var(--focus-ring)` | `0 0 0 2px #ffffff, 0 0 0 4px #023c6e` |

### Text field

| Token | Value | Resolves to |
|---|---|---|
| `--field-h` | `var(--control-h-2xl)` | `3rem` |
| `--field-h-compact` | `var(--control-h-xl)` | `2.75rem` |
| `--field-padding-x` | `var(--space-lg)` | `16px` |
| `--field-bg` | `var(--surface)` | `#ffffff` |
| `--field-fg` | `var(--ink-700)` | `#3a3a3c` |
| `--field-border` | `var(--border-control)` | `#7a8693` |
| `--field-border-hover` | `var(--ink-500)` | `#5a6c7d` |
| `--field-border-error` | `var(--danger-600)` | `#dc2626` |
| `--field-error-fg` | `var(--danger-700)` | `#b91c1c` |
| `--field-error-gap` | `var(--space-xs)` | `4px` |
| `--field-border-focus` | `var(--brand-400)` | `#3f7ab5` |
| `--field-ring-focus` | `var(--focus-ring)` | `0 0 0 2px #ffffff, 0 0 0 4px #023c6e` |
| `--field-bg-disabled` | `var(--bg)` | `#f2f2f2` |
| `--field-fg-disabled` | `var(--ink-400)` | `#5d6a76` |

### Button: primary (solid navy)

| Token | Value | Resolves to |
|---|---|---|
| `--btn-primary-h` | `var(--control-h-2xl)` | `3rem` |
| `--btn-primary-padding-x` | `var(--space-xl)` | `20px` |
| `--btn-primary-bg` | `var(--action-navy)` | `color-mix(in srgb, #012646 92%, #c2daf3)` |
| `--btn-primary-fg` | `var(--on-solid)` | `#ffffff` |
| `--btn-primary-bg-hover` | `var(--action-navy-hover)` | `color-mix(in srgb, color-mix(in srgb, #012646 92%, #c2daf3) 78%, #01121f)` |
| `--btn-primary-bg-disabled` | `var(--ink-300)` | `#b4bdc6` |
| `--btn-primary-shadow` | `var(--shadow-brand)` | `0 5px 14px rgb(2 60 110 / 22%)` |
| `--btn-primary-bg-pressed` | `var(--action-navy-hover)` | `color-mix(in srgb, color-mix(in srgb, #012646 92%, #c2daf3) 78%, #01121f)` |
| `--btn-primary-ring-pressed` | `var(--pressed-ring)` | `0 0 0 3px color-mix(in srgb, #4faa91 55%, transparent)` |
| `--btn-primary-lift` | `-1px` |  |

### Button: secondary (white, tinted border)

| Token | Value | Resolves to |
|---|---|---|
| `--btn-secondary-h` | `var(--control-h-lg)` | `2.5rem` |
| `--btn-secondary-padding-x` | `var(--space-lg)` | `16px` |
| `--btn-secondary-bg` | `var(--surface)` | `#ffffff` |
| `--btn-secondary-fg` | `var(--ink-600)` | `#4c6173` |
| `--btn-secondary-border` | `var(--brand-100)` | `#d6e5f5` |
| `--btn-secondary-border-hover` | `var(--ink-300)` | `#b4bdc6` |
| `--btn-secondary-fg-hover` | `var(--brand-600)` | `#023c6e` |
| `--btn-secondary-bg-pressed` | `var(--pressed-bg)` | `#e8f7f2` |
| `--btn-secondary-border-pressed` | `var(--pressed-border)` | `#0b7258` |
| `--btn-secondary-fg-pressed` | `var(--pressed-fg)` | `#0b7258` |

### Button: outline (compact, for rows and cards)

| Token | Value | Resolves to |
|---|---|---|
| `--btn-outline-h` | `var(--control-h-sm)` | `2rem` |
| `--btn-outline-fg` | `var(--ink-500)` | `#5a6c7d` |
| `--btn-outline-border` | `var(--border)` | `#dcdfe3` |
| `--btn-outline-border-hover` | `var(--ink-300)` | `#b4bdc6` |
| `--btn-outline-fg-hover` | `var(--brand-600)` | `#023c6e` |
| `--btn-outline-bg-pressed` | `var(--pressed-bg)` | `#e8f7f2` |
| `--btn-outline-border-pressed` | `var(--pressed-border)` | `#0b7258` |
| `--btn-outline-fg-pressed` | `var(--pressed-fg)` | `#0b7258` |

### Button: danger outline (delete)

| Token | Value | Resolves to |
|---|---|---|
| `--btn-danger-outline-fg` | `var(--danger-600)` | `#dc2626` |
| `--btn-danger-outline-border-hover` | `var(--danger-300)` | `#fca5a5` |
| `--btn-danger-outline-bg-hover` | `var(--danger-50)` | `#fef2f2` |

### Button: danger solid (clear all filters)

| Token | Value | Resolves to |
|---|---|---|
| `--btn-danger-h` | `var(--control-h-xl)` | `2.75rem` |
| `--btn-danger-padding-x` | `var(--space-lg)` | `16px` |
| `--btn-danger-bg` | `var(--danger-600)` | `#dc2626` |
| `--btn-danger-fg` | `var(--on-solid)` | `#ffffff` |
| `--btn-danger-bg-hover` | `var(--danger-700)` | `#b91c1c` |
| `--btn-danger-bg-pressed` | `var(--danger-700)` <br><sub>a destructive button darkens when pressed; it never turns mint, which would read as success</sub> | `#b91c1c` |
| `--btn-danger-bg-disabled` | `var(--surface-muted)` | `#edeef0` |
| `--btn-danger-fg-disabled` | `var(--ink-300)` | `#b4bdc6` |
| `--btn-danger-gap` | `var(--space-sm)` | `8px` |
| `--btn-danger-font-size` | `var(--text-sm)` | `0.875rem` |
| `--btn-danger-font-weight` | `var(--weight-bold)` | `700` |
| `--btn-danger-icon-size` | `18px` |  |
| `--btn-danger-compact-w` | `var(--btn-danger-h)` <br><sub>icon-only: a square the same size as the button height</sub> | `2.75rem` |

### Button: icon only (square, outlined)

| Token | Value | Resolves to |
|---|---|---|
| `--btn-icon-size` | `var(--control-h-md)` | `2.25rem` |
| `--btn-icon-fg` | `var(--ink-400)` | `#5d6a76` |
| `--btn-icon-border` | `var(--border)` | `#dcdfe3` |
| `--btn-icon-border-hover` | `var(--ink-300)` | `#b4bdc6` |
| `--btn-icon-fg-hover` | `var(--brand-600)` | `#023c6e` |
| `--btn-icon-bg-pressed` | `var(--pressed-bg)` | `#e8f7f2` |
| `--btn-icon-border-pressed` | `var(--pressed-border)` | `#0b7258` |
| `--btn-icon-fg-pressed` | `var(--pressed-fg)` | `#0b7258` |

### Button: tinted arrow (resident row action)

| Token | Value | Resolves to |
|---|---|---|
| `--btn-tint-size` | `var(--control-h-md)` | `2.25rem` |
| `--btn-tint-bg` | `var(--brand-50)` | `#eef4fb` |
| `--btn-tint-fg` | `var(--brand-600)` | `#023c6e` |
| `--btn-tint-bg-hover` | `var(--action-navy)` | `color-mix(in srgb, #012646 92%, #c2daf3)` |
| `--btn-tint-fg-hover` | `var(--on-solid)` | `#ffffff` |

### Button: inverse (white, on a dark brand card)

| Token | Value | Resolves to |
|---|---|---|
| `--btn-inverse-size` | `var(--control-h-xl)` | `2.75rem` |
| `--btn-inverse-bg` | `var(--white)` | `#ffffff` |
| `--btn-inverse-fg` | `var(--brand-700)` | `#01305a` |
| `--btn-inverse-bg-hover` | `var(--brand-50)` | `#eef4fb` |
| `--btn-inverse-shadow` | `var(--shadow-sm)` | `0 1px 2px rgb(0 0 0 / 8%)` |
| `--btn-inverse-bg-pressed` | `var(--pressed-bg)` | `#e8f7f2` |
| `--btn-inverse-fg-pressed` | `var(--pressed-fg)` | `#0b7258` |

### Button: text / link

| Token | Value | Resolves to |
|---|---|---|
| `--btn-link-fg` | `var(--brand-600)` | `#023c6e` |
| `--btn-link-fg-pressed` | `var(--pressed-fg)` | `#0b7258` |

### Clear (x) button inside a field

| Token | Value | Resolves to |
|---|---|---|
| `--clear-btn-size` | `24px` |  |
| `--clear-btn-fg` | `var(--ink-700)` | `#3a3a3c` |
| `--clear-btn-bg` | `var(--surface-muted)` | `#edeef0` |
| `--clear-btn-fg-hover` | `var(--ink-900)` | `#0e4473` |
| `--clear-btn-bg-hover` | `var(--border-strong)` | `#c7ccd2` |
| `--clear-btn-radius` | `var(--radius-pill)` | `999px` |
| `--clear-btn-icon-size` | `14px` |  |
| `--search-clear-right` | `12px` |  |
| `--search-input-padding-right-active` | `44px` |  |

### Pagination

| Token | Value | Resolves to |
|---|---|---|
| `--pager-btn-size` | `var(--control-h-sm)` | `2rem` |
| `--pager-btn-padding-x` | `var(--space-sm)` | `8px` |
| `--pager-icon-size` | `16px` |  |
| `--pager-gap` | `var(--space-xs)` | `4px` |
| `--pager-bg` | `var(--surface)` | `#ffffff` |
| `--pager-fg` | `var(--ink-600)` | `#4c6173` |
| `--pager-border` | `var(--border)` | `#dcdfe3` |
| `--pager-bg-hover` | `var(--brand-50)` | `#eef4fb` |
| `--pager-border-hover` | `var(--ink-300)` | `#b4bdc6` |
| `--pager-fg-hover` | `var(--brand-600)` | `#023c6e` |
| `--pager-current-bg` | `var(--action-navy)` | `color-mix(in srgb, #012646 92%, #c2daf3)` |
| `--pager-current-fg` | `var(--on-solid)` | `#ffffff` |
| `--pager-disabled-opacity` | `.45` |  |
| `--pager-bg-pressed` | `var(--pressed-bg)` | `#e8f7f2` |
| `--pager-border-pressed` | `var(--pressed-border)` | `#0b7258` |
| `--pager-fg-pressed` | `var(--pressed-fg)` | `#0b7258` |

### pagination: text variant (labelled First / Previous / Next / Last; icon-only below the compact breakpoint)

| Token | Value | Resolves to |
|---|---|---|
| `--pager-nav-padding-x` | `var(--space-md)` | `12px` |
| `--pager-nav-padding-x-compact` | `var(--space-sm)` | `8px` |
| `--pager-nav-gap` | `var(--space-xs)` | `4px` |
| `--pager-compact-breakpoint` | `68.75em` <br><sub>documentation token: CSS media queries cannot read custom properties, so components.css repeats this value (the token export checks they match)</sub> |  |

### Dropdown (single select) and multi-select

| Token | Value | Resolves to |
|---|---|---|
| `--dd-trigger-h-sm` | `var(--control-h-sm)` | `2rem` |
| `--dd-trigger-bg` | `var(--surface)` | `#ffffff` |
| `--dd-trigger-fg` | `var(--ink-700)` | `#3a3a3c` |
| `--dd-trigger-border` | `var(--border-control)` | `#7a8693` |
| `--dd-trigger-border-hover` | `var(--ink-500)` | `#5a6c7d` |
| `--dd-trigger-border-open` | `var(--brand-400)` | `#3f7ab5` |
| `--dd-chevron-fg` | `var(--ink-400)` | `#5d6a76` |
| `--crumb-fg` | `var(--btn-link-fg)` <br><sub>breadcrumb links (CMP-35)</sub> | `#023c6e` |
| `--crumb-fg-current` | `var(--ink-600)` <br><sub>the current page</sub> | `#4c6173` |
| `--crumb-sep-fg` | `var(--ink-400)` | `#5d6a76` |
| `--crumb-gap` | `var(--space-xs)` | `4px` |
| `--dd-panel-bg` | `var(--surface)` | `#ffffff` |
| `--dd-panel-border` | `var(--border)` | `#dcdfe3` |
| `--dd-panel-radius` | `var(--radius-md)` | `8px` |
| `--dd-panel-shadow` | `var(--shadow-md)` | `0 8px 24px rgb(2 60 110 / 14%)` |
| `--dd-panel-z` | `40` |  |
| `--dd-list-max-h` | `200px` |  |
| `--dd-option-fg` | `var(--ink-700)` | `#3a3a3c` |
| `--dd-option-bg-hover` | `var(--surface-muted)` | `#edeef0` |
| `--dd-option-fg-selected` | `var(--brand-600)` | `#023c6e` |
| `--dd-option-check` | `var(--brand-600)` | `#023c6e` |
| `--dd-option-weight-selected` | `var(--weight-semibold)` | `700` |
| `--dd-option-bg-pressed` | `var(--pressed-bg)` | `#e8f7f2` |
| `--dd-option-fg-pressed` | `var(--pressed-fg)` | `#0b7258` |
| `--dd-trigger-border-pressed` | `var(--pressed-border)` | `#0b7258` |
| `--ms-trigger-border-active` | `var(--brand-400)` | `#3f7ab5` |
| `--ms-trigger-padding-right` | `38px` |  |
| `--ms-trigger-padding-right-active` | `62px` |  |
| `--ms-placeholder-fg` | `var(--ink-500)` | `#5a6c7d` |
| `--ms-search-h` | `var(--control-h-md)` | `2.25rem` |
| `--ms-empty-fg` | `var(--ink-400)` | `#5d6a76` |

### Dropdown and multi-select: layout and variants (small = rows per page, dark = sidebar zone)

| Token | Value | Resolves to |
|---|---|---|
| `--dd-chevron-right` | `12px` |  |
| `--dd-chevron-size` | `14px` |  |
| `--dd-chevron-duration` | `120ms` |  |
| `--dd-panel-offset` | `var(--space-xs)` | `4px` |
| `--dd-list-gap` | `2px` |  |
| `--dd-list-padding` | `var(--space-xs)` | `4px` |
| `--dd-option-gap` | `var(--space-sm)` | `8px` |
| `--dd-option-padding-y` | `var(--space-sm)` | `8px` |
| `--dd-option-padding-x` | `var(--space-md)` | `12px` |
| `--dd-option-radius` | `var(--radius-sm)` | `4px` |
| `--dd-option-font-size` | `var(--text-xs)` | `0.8125rem` |
| `--dd-option-icon-size` | `14px` |  |
| `--dd-sm-min-w` | `68px` |  |
| `--dd-sm-padding-left` | `var(--space-md)` | `12px` |
| `--dd-sm-padding-right` | `var(--space-3xl)` | `32px` |
| `--dd-sm-font-size` | `var(--text-xs)` | `0.8125rem` |
| `--dd-sm-font-weight` | `var(--weight-semibold)` | `700` |
| `--dd-sm-chevron-right` | `12px` |  |

### Dropdown: field variant (sits in the filter bar, same height and look as a text field)

| Token | Value | Resolves to |
|---|---|---|
| `--dd-field-h` | `var(--field-h-compact)` | `2.75rem` |
| `--dd-field-padding-left` | `var(--space-md)` | `12px` |
| `--dd-field-padding-right` | `var(--space-3xl)` | `32px` |
| `--dd-field-font-size` | `var(--text-sm)` | `0.875rem` |
| `--dd-field-chevron-right` | `13px` |  |
| `--dd-prefix-fg` | `var(--ink-500)` | `#5a6c7d` |
| `--dd-prefix-gap` | `var(--space-xs)` | `4px` |
| `--dd-footer-padding` | `var(--space-sm) var(--space-md)` | `8px 12px` |
| `--dd-footer-fg` | `var(--ink-500)` | `#5a6c7d` |
| `--dd-footer-font-size` | `var(--text-xs)` | `0.8125rem` |
| `--ms-chevron-right` | `13px` |  |
| `--ms-chevron-size` | `16px` |  |
| `--ms-clear-right` | `36px` |  |
| `--ms-search-padding` | `var(--space-sm) var(--space-sm) var(--space-xs)` | `8px 8px 4px` |
| `--ms-search-input-padding-left` | `var(--space-md)` | `12px` |
| `--ms-search-input-padding-right` | `36px` |  |
| `--ms-search-input-font-size` | `var(--text-xs)` | `0.8125rem` |
| `--ms-search-icon-right` | `20px` |  |
| `--ms-search-icon-size` | `16px` |  |
| `--ms-check-icon-size` | `12px` |  |
| `--ms-empty-padding` | `var(--space-md)` | `12px` |
| `--ms-empty-font-size` | `var(--text-xs)` | `0.8125rem` |

### Checkbox (multi-select option, "remember this device")

| Token | Value | Resolves to |
|---|---|---|
| `--checkbox-size` | `18px` |  |
| `--checkbox-border` | `var(--ink-400)` | `#5d6a76` |
| `--checkbox-bg` | `var(--surface)` | `#ffffff` |
| `--checkbox-bg-checked` | `var(--action-navy)` | `color-mix(in srgb, #012646 92%, #c2daf3)` |
| `--checkbox-fg-checked` | `var(--on-solid)` | `#ffffff` |
| `--checkbox-radius` | `var(--radius-sm)` | `4px` |

### Toggle switch

| Token | Value | Resolves to |
|---|---|---|
| `--toggle-w` | `42px` |  |
| `--toggle-h` | `24px` |  |
| `--toggle-knob` | `18px` |  |
| `--toggle-inset` | `3px` |  |
| `--toggle-travel` | `18px` |  |
| `--toggle-bg-off` | `var(--border-strong)` | `#c7ccd2` |
| `--toggle-bg-on` | `var(--em-green)` | `#4ba67b` |
| `--toggle-knob-bg` | `var(--white)` | `#ffffff` |
| `--toggle-ring-pressed` | `var(--pressed-ring)` | `0 0 0 3px color-mix(in srgb, #4faa91 55%, transparent)` |

### Sidebar navigation item

| Token | Value | Resolves to |
|---|---|---|
| `--nav-bg` | `var(--brand-800)` <br><sub>navigation background: a darker shade of the primary navy, so navy buttons and the page stand apart from it (FND-1, FND-4); the solid fallback of the glass navigation below</sub> | `#012646` |

### glass navigation (FND-20): translucent navy over the aurora, from the primary navy at the top to the dark navy at the bottom, with the page's blur and a light edge

| Token | Value | Resolves to |
|---|---|---|
| `--nav-glass-from` | `var(--brand-800)` <br><sub>light theme: the dark navy at the top, the darkest navy at the bottom; the dark theme sets the primary navy and the dark navy (tokens-dark.css)</sub> | `#012646` |
| `--nav-glass-to` | `var(--brand-950)` | `#01121f` |
| `--nav-glass-alpha` | `92%` |  |
| `--nav-glass-bg` | `linear-gradient(180deg, color-mix(in srgb, var(--nav-glass-from) var(--nav-glass-alpha), transparent), color-mix(in srgb, var(--nav-glass-to) var(--nav-glass-alpha), transparent))` | `linear-gradient(180deg, color-mix(in srgb, #012646 92%, transparent), color-mix(in srgb, #01121f 92%, transparent))` |
| `--nav-glass-border` | `var(--white-15)` | `rgb(255 255 255 / 15%)` |

### The navy of the filled navy controls (primary button, selected chip, current step, current page, checked box): the navigation's own tone, the glass navy as it shows over the aurora, so the controls and the navigation read as one navy; the dark theme uses the light brand blue (tokens-dark.css)

| Token | Value | Resolves to |
|---|---|---|
| `--action-navy` | `color-mix(in srgb, var(--nav-glass-from) var(--nav-glass-alpha), var(--bg-aurora-1))` | `color-mix(in srgb, #012646 92%, #c2daf3)` |
| `--action-navy-hover` | `color-mix(in srgb, var(--action-navy) 78%, var(--brand-950))` | `color-mix(in srgb, color-mix(in srgb, #012646 92%, #c2daf3) 78%, #01121f)` |
| `--nav-item-h` | `var(--control-h-xl)` | `2.75rem` |
| `--nav-fg` | `var(--white-80)` | `rgb(255 255 255 / 80%)` |
| `--nav-fg-hover` | `var(--white)` | `#ffffff` |
| `--nav-bg-hover` | `var(--white-10)` | `rgb(255 255 255 / 10%)` |
| `--nav-bg-active` | `color-mix(in srgb, var(--brand-400) 70%, var(--brand-500))` <br><sub>light theme: a blue lighter than the navigation, so the selected item stands out from the glass; the dark theme keeps the brand blue (tokens-dark.css)</sub> | `color-mix(in srgb, #3f7ab5 70%, #16537a)` |
| `--nav-focus-ring` | `0 0 0 2px var(--white), 0 0 0 4px var(--brand-300)` <br><sub>the navigation is dark in both themes, so its focus ring is the same in both: white, then a mid blue (ACC-5)</sub> | `0 0 0 2px #ffffff, 0 0 0 4px #7fa9d3` |
| `--nav-ring-active` | `var(--white-15)` <br><sub>a thin light edge round the selected item, in both themes and in every state (default, hover, focus, pressed)</sub> | `rgb(255 255 255 / 15%)` |
| `--nav-edge-active` | `var(--accent-500)` | `#16ad85` |
| `--nav-edge-width` | `3px` |  |
| `--nav-shadow-active` | `var(--shadow-md)` | `0 8px 24px rgb(2 60 110 / 14%)` |
| `--nav-bg-pressed` | `var(--white-15)` | `rgb(255 255 255 / 15%)` |
| `--nav-edge-pressed` | `var(--pressed-on-dark)` | `#9cd9bc` |

### Sidebar: collapsed rail, expanded panel, toggle button

| Token | Value | Resolves to |
|---|---|---|
| `--nav-w-collapsed` | `72px` <br><sub>mouse: the icon rail, which opens over the page on hover or keyboard focus (CMP-11)</sub> |  |
| `--nav-w-expanded` | `248px` <br><sub>mouse: the panel the rail opens into, over the page</sub> |  |
| `--nav-w-rail-labelled` | `88px` <br><sub>touch (tablets and every touch screen from 768): the fixed rail, an icon with a short label under it</sub> |  |
| `--nav-hover-open-delay` | `150ms` <br><sub>mouse: how long the pointer rests on the rail before it opens (CMP-11)</sub> |  |
| `--nav-hover-close-delay` | `300ms` <br><sub>mouse: how long after the pointer leaves before it closes</sub> |  |
| `--nav-duration` | `200ms` |  |
| `--content-compact-breakpoint` | `45rem` <br><sub>documentation token: below this width of content (not screen), list-detail panes stack and the top bar wraps (FND-18); container queries cannot read custom properties, so components.css repeats it and the token export checks they match</sub> |  |
| `--phone-breakpoint` | `47.9375em` <br><sub>documentation token: phones are narrower than 768px (FND-16); the token export checks it matches the @media query in components.css</sub> |  |
| `--nav-rail-item-h` | `60px` <br><sub>the labelled rail: icon, gap, one line of label</sub> |  |
| `--nav-tab-h` | `56px` <br><sub>phones: height of the bottom tab bar (FND-16)</sub> |  |
| `--nav-tab-label-size` | `var(--text-xs)` | `0.8125rem` |
| `--nav-tab-avatar-size` | `28px` <br><sub>phones: the account tab's avatar; initials stay at the 13px minimum (FND-7)</sub> |  |
| `--nav-icon-size` | `24px` <br><sub>navigation icons, larger than the 20 default (CMP-11, FND-12): PrimeIcons' own grid, so they stay sharp */                  /* every sidebar icon uses this slot, so icons stay pinned when collapsing</sub> |  |
| `--nav-rail-inset` | `14px` <br><sub>mouse rail 72 - 2 x 14 = 44: the items are squares</sub> |  |
| `--nav-rail-labelled-inset` | `8px` <br><sub>touch rail 88 - 2 x 8 = 72: each item is as wide as a phone tab</sub> |  |
| `--nav-icon-inset` | `calc((var(--nav-item-h) - var(--nav-icon-size)) / 2)` <br><sub>centres the icon in the item's square (44 - 24) / 2 = 10, whatever the sizes (CMP-11)</sub> | `calc((2.75rem - 24px) / 2)` |
| `--nav-logo-inset` | `16px` |  |
| `--nav-profile-inset` | `5px` |  |
| `--nav-logo-h` | `48px` <br><sub>the logo row is always this tall, collapsed or expanded, so nothing below it moves</sub> |  |
| `--nav-profile-h` | `44px` <br><sub>same for the profile row</sub> |  |
| `--nav-avatar-size` | `34px` |  |
| `--nav-avatar-ring-w` | `2px` |  |
| `--nav-avatar-ring-pressed` | `var(--pressed-on-dark)` | `#9cd9bc` |
| `--profile-btn-radius` | `var(--control-radius)` | `8px` |
| `--profile-btn-bg-hover` | `var(--white-10)` | `rgb(255 255 255 / 10%)` |
| `--profile-btn-bg-open` | `var(--white-10)` | `rgb(255 255 255 / 10%)` |
| `--profile-btn-bg-pressed` | `var(--white-15)` | `rgb(255 255 255 / 15%)` |
| `--profile-menu-w` | `224px` <br><sub>the sidebar's expanded width minus its side padding; the menu opens to the right of the rail when collapsed</sub> |  |
| `--nav-badge-collapsed-bg` | `var(--accent-500)` | `#16ad85` |
| `--nav-badge-collapsed-fg` | `var(--white)` | `#ffffff` |
| `--nav-badge-min-w` | `18px` |  |
| `--nav-badge-h` | `18px` |  |
| `--nav-badge-offset` | `-5px` <br><sub>collapsed rail: the badge overhangs the item's top-right corner so it does not cover the icon</sub> |  |
| `--nav-badge-ring` | `2px` |  |

### Interactive surfaces: list rows, cards, menu items

| Token | Value | Resolves to |
|---|---|---|
| `--card-border-hover` | `var(--border-strong)` | `#c7ccd2` |
| `--card-shadow-hover` | `var(--shadow-md)` | `0 8px 24px rgb(2 60 110 / 14%)` |
| `--card-lift-hover` | `-2px` |  |
| `--menu-item-bg-hover` | `var(--surface-subtle)` | `#f8f8f8` |
| `--menu-item-fg-hover` | `var(--brand-600)` | `#023c6e` |

### Brand mark (the logo tile): a fixed-size square that never shrinks, stretches or reflows

| Token | Value | Resolves to |
|---|---|---|
| `--logo-mark-size` | `40px` |  |
| `--logo-mark-radius` | `var(--radius-lg)` | `12px` |
| `--logo-mark-bg` | `var(--accent-500)` | `#16ad85` |
| `--logo-mark-bg-on-dark` | `var(--white-15)` | `rgb(255 255 255 / 15%)` |
| `--logo-mark-fg` | `var(--white)` | `#ffffff` |

### Password eye (show/hide) button, inside the field

| Token | Value | Resolves to |
|---|---|---|
| `--pw-eye-size` | `var(--control-h-md)` | `2.25rem` |
| `--pw-eye-icon-size` | `20px` |  |
| `--pw-eye-inset` | `var(--space-sm)` <br><sub>gap from the field's right edge</sub> | `8px` |
| `--pw-eye-radius` | `var(--control-radius)` | `8px` |
| `--pw-eye-fg` | `var(--ink-400)` | `#5d6a76` |
| `--pw-eye-fg-hover` | `var(--ink-600)` | `#4c6173` |
| `--pw-eye-bg-hover` | `var(--bg)` | `#f2f2f2` |
| `--pw-eye-fg-pressed` | `var(--pressed-fg)` | `#0b7258` |
| `--pw-eye-fg-disabled` | `var(--ink-300)` | `#b4bdc6` |
| `--pw-field-padding-right` | `calc(var(--pw-eye-size) + var(--pw-eye-inset) + var(--space-xs))` | `calc(2.25rem + 8px + 4px)` |

### "Remember this device" row (the box uses --checkbox-*)

| Token | Value | Resolves to |
|---|---|---|
| `--remember-gap` | `var(--space-md)` | `12px` |
| `--remember-size` | `var(--text-base)` | `0.9375rem` |
| `--remember-weight` | `var(--weight-medium)` | `400` |
| `--remember-fg` | `var(--ink-500)` | `#5a6c7d` |

### App top bar (CMP-22): the page title, the current context and the account, across the top of the main area

| Token | Value | Resolves to |
|---|---|---|
| `--top-bar-min-h` | `86px` |  |
| `--top-bar-bg` | `var(--surface)` | `#ffffff` |
| `--top-bar-border` | `var(--border)` | `#dcdfe3` |
| `--context-chip-h` | `var(--control-h-md)` | `2.25rem` |
| `--context-chip-bg` | `var(--surface-subtle)` | `#f8f8f8` |
| `--context-chip-border` | `var(--border)` | `#dcdfe3` |
| `--context-chip-fg` | `var(--ink-600)` | `#4c6173` |
| `--account-avatar-size` | `var(--control-h-md)` | `2.25rem` |
| `--account-avatar-bg` | `var(--brand-100)` | `#d6e5f5` |
| `--account-avatar-fg` | `var(--brand-600)` | `#023c6e` |

### List-detail layout (CMP-23)

| Token | Value | Resolves to |
|---|---|---|
| `--ld-list-w` | `320px` |  |
| `--ld-list-w-compact` | `260px` |  |
| `--ld-gap` | `var(--space-xl)` | `20px` |
| `--ld-item-h` | `56px` |  |
| `--ld-avatar-size` | `var(--control-h-md)` | `2.25rem` |
| `--ld-item-bg-hover` | `var(--surface-subtle)` | `#f8f8f8` |
| `--ld-item-bg-selected` | `var(--brand-50)` | `#eef4fb` |
| `--ld-item-border-selected` | `var(--brand-400)` | `#3f7ab5` |
| `--ld-item-fg-selected` | `var(--brand-600)` | `#023c6e` |
| `--ld-avatar-bg` | `var(--brand-50)` | `#eef4fb` |
| `--ld-avatar-fg` | `var(--brand-600)` | `#023c6e` |
| `--ld-avatar-bg-selected` | `var(--action-navy)` | `color-mix(in srgb, #012646 92%, #c2daf3)` |
| `--ld-avatar-fg-selected` | `var(--on-solid)` | `#ffffff` |

### Tabs (CMP-24)

| Token | Value | Resolves to |
|---|---|---|
| `--tab-h` | `var(--control-h-2xl)` | `3rem` |
| `--tab-icon-size` | `16px` |  |
| `--tab-fg` | `var(--ink-500)` | `#5a6c7d` |
| `--tab-fg-hover` | `var(--ink-700)` | `#3a3a3c` |
| `--tab-fg-active` | `var(--brand-600)` | `#023c6e` |
| `--tab-indicator` | `var(--brand-600)` | `#023c6e` |
| `--tab-indicator-h` | `3px` |  |
| `--tab-count-bg` | `var(--surface-muted)` | `#edeef0` |
| `--tab-count-fg` | `var(--ink-600)` | `#4c6173` |
| `--tab-count-bg-active` | `var(--brand-50)` | `#eef4fb` |

### Chips (CMP-25)

| Token | Value | Resolves to |
|---|---|---|
| `--chip-h` | `var(--control-h-sm)` | `2rem` |
| `--chip-bg` | `var(--surface-subtle)` | `#f8f8f8` |
| `--chip-border` | `var(--border)` | `#dcdfe3` |
| `--chip-fg` | `var(--ink-700)` | `#3a3a3c` |
| `--chip-meta-fg` | `var(--ink-500)` | `#5a6c7d` |
| `--chip-group-label-w` | `200px` |  |
| `--code-chip-bg` | `var(--surface-muted)` | `#edeef0` |
| `--code-chip-fg` | `var(--ink-600)` | `#4c6173` |

### Stat card (CMP-26)

| Token | Value | Resolves to |
|---|---|---|
| `--stat-card-min-w` | `220px` |  |
| `--stat-icon-size` | `var(--control-h-2xl)` | `3rem` |
| `--stat-icon-bg` | `var(--brand-50)` | `#eef4fb` |
| `--stat-icon-fg` | `var(--brand-600)` | `#023c6e` |
| `--stat-value-size` | `var(--text-2xl)` | `1.625rem` |

### Check grid: a set of checkboxes laid out in columns (CMP-5)

| Token | Value | Resolves to |
|---|---|---|
| `--check-grid-min-w` | `180px` |  |

### command page (CMP-41) and its parts (CMP-38 to CMP-40): the column of what to do, and the sizes its parts share

| Token | Value | Resolves to |
|---|---|---|
| `--command-side-w` | `360px` |  |
| `--command-max-w` | `1400px` |  |
| `--panel-padding` | `var(--space-xl)` | `20px` |
| `--step-n-size` | `28px` |  |
| `--bar-label-w` | `96px` |  |
| `--bar-h` | `var(--space-sm)` | `8px` |

### wall display (CMP-46): the board is laid out at this size and scaled as a whole to fill the screen

| Token | Value | Resolves to |
|---|---|---|
| `--wall-w` | `1280px` |  |
| `--wall-h` | `720px` |  |
| `--wall-zoom` | `1.5` <br><sub>1280 x 720 at 1.5 fills a 1920 x 1080 screen; a product sets it from the screen it runs on</sub> |  |
| `--wall-cols` | `8` <br><sub>tiles in a row; a product sets it on the grid</sub> |  |
| `--wall-row-label-w` | `56px` |  |

### wall display pages (CMP-47): an area larger than one screen shows its groups in pages

| Token | Value | Resolves to |
|---|---|---|
| `--wall-rows` | `4` <br><sub>rows of tiles on a page; every page keeps this many, so tiles keep their size</sub> |  |
| `--wall-page-interval` | `15000ms` <br><sub>how long a page stays; one cycle of all pages should take no more than about 45 s</sub> |  |
| `--place-card-min-w` | `196px` <br><sub>place card (CMP-42): the narrowest a card gets before the grid drops a column</sub> |  |
| `--place-card-min-w-touch` | `210px` <br><sub>wider on touch screens, where its three controls are 44 tall</sub> |  |
| `--icon-xs` | `14px` <br><sub>icons inside tags, notes and small labels</sub> |  |
| `--icon-sm` | `16px` <br><sub>icons inside chips and compact buttons</sub> |  |
| `--icon-md` | `18px` |  |
| `--now-fg` | `var(--danger-700)` <br><sub>the now card's colour; its variants set it (warning, info, done)</sub> | `#b91c1c` |
| `--now-tint` | `var(--danger-50)` | `#fef2f2` |
| `--data-cols` | `repeat(auto-fit, minmax(0, 1fr))` <br><sub>the columns of a data row; a product sets it on the list</sub> |  |
| `--mix-1` | `color-mix(in srgb, var(--brand-600) 30%, var(--surface-muted))` <br><sub>an ordered scale in one hue (FND-17): low</sub> | `color-mix(in srgb, #023c6e 30%, #edeef0)` |
| `--mix-2` | `color-mix(in srgb, var(--brand-600) 62%, var(--surface-muted))` <br><sub>middle</sub> | `color-mix(in srgb, #023c6e 62%, #edeef0)` |
| `--mix-3` | `var(--brand-600)` <br><sub>high; never a status colour</sub> | `#023c6e` |

### page composition (UI-8): the grid of cards and the visual parts every card carries (LAY-1 to LAY-6)

| Token | Value | Resolves to |
|---|---|---|
| `--page-gap` | `var(--space-2xl)` <br><sub>one gap across and down between cards, and under the page header or tabs (LAY-2)</sub> | `24px` |
| `--card-fade` | `48px` |  |
| `--doc-view-max-h` | `24rem` <br><sub>a document view: word-for-word text that scrolls inside its card (LAY-6)</sub> |  |
| `--doc-view-w` | `68ch` <br><sub>its reading width</sub> |  |
| `--card-scroll-max-h` | `28rem` |  |
| `--cal-cols` | `4` <br><sub>the number of resources side by side; set on each calendar (style="--cal-cols: 3")</sub> |  |
| `--cal-time-w` | `4.5rem` <br><sub>the resource calendar (CMP-48): its time column</sub> |  |
| `--cal-col-min` | `9rem` <br><sub>the narrowest a resource column gets before the grid scrolls sideways in its card</sub> |  |
| `--cal-row-h` | `3.5rem` <br><sub>one slot</sub> |  |
| `--cal-max-h` | `34rem` <br><sub>the day's height before it scrolls inside its card */       /* a list that scrolls in its card, once the cards stack: its height before it scrolls (LAY-2) */                /* the faded lower edge of a list that scrolls inside its card (LAY-2)</sub> |  |
| `--ring-size` | `64px` <br><sub>a value against its limit (LAY-5)</sub> |  |
| `--ring-size-lg` | `88px` |  |
| `--ring-width` | `7px` |  |
| `--ring-width-lg` | `10px` |  |
| `--ring-p` | `0` <br><sub>the share of the limit used, 0 to 100; set on each ring (style="--ring-p: 67")</sub> |  |
| `--ring-fill` | `var(--brand-600)` | `#023c6e` |
| `--ring-track` | `var(--surface-muted)` | `#edeef0` |
| `--stack-bar-h` | `10px` <br><sub>the parts of a whole (LAY-5)</sub> |  |
| `--spark-h` | `40px` <br><sub>change over time: a small bar chart</sub> |  |
| `--spark-bar-w` | `10px` |  |
| `--spark-fill` | `var(--mix-2)` | `color-mix(in srgb, #023c6e 62%, #edeef0)` |
| `--spark-fill-last` | `var(--accent-600)` | `#0f8c6b` |
| `--range-mark-w` | `4px` <br><sub>a value against its normal range: the mark at the value</sub> |  |
| `--range-mark-h` | `16px` |  |
| `--range-ok` | `var(--success-500)` | `#16a34a` |
| `--range-mark` | `var(--danger-600)` | `#dc2626` |
| `--ladder-n-size` | `32px` <br><sub>steps in order, across the card</sub> |  |
| `--avatar-size` | `36px` <br><sub>a person, a team, or the icon tile of an item's kind</sub> |  |
| `--kind-icon` | `24px` <br><sub>the icon inside a kind tile, as large as the avatars' and the navigation's (CMP-11)</sub> |  |
| `--avatar-icon` | `24px` <br><sub>the person icon inside an avatar, as large as the navigation's icons (CMP-11)</sub> |  |
| `--timeline-dot` | `12px` <br><sub>events in time</sub> |  |
| `--patient-text-xs` | `0.875rem` <br><sub>a patient-facing product's text (UX-13): no text a patient reads under 16, labels 14 (px at the default text size; rem, FND-7)</sub> |  |
| `--patient-text-sm` | `1rem` |  |
| `--patient-text-base` | `1.0625rem` |  |
| `--patient-text-md` | `1.125rem` |  |
| `--acting-for-bg` | `var(--accent-50)` <br><sub>acting for another person (UX-16): a tint that is no status colour</sub> | `#e8f7f2` |
| `--acting-for-border` | `var(--accent-300)` | `#9cd9bc` |
| `--acting-for-fg` | `var(--ink-900)` | `#0e4473` |
| `--timeline-when-w` | `7.5rem` <br><sub>the time column of a timeline: holds an ISO date (CNT-1) or a time and a short word</sub> |  |

## Dark theme overrides

From `web/tokens-dark.css` (FND-15). Each replaces the token of the same name when the root element has `data-theme="dark"`; every other token keeps its value.

| Token | Light | Dark |
|---|---|---|
| `--bg-aurora-1` | `#c2daf3` | `#020f1a` |
| `--bg-aurora-2` | `#d2eaf0` | `#0e3049` |
| `--bg-aurora-3` | `#c0eadb` | `#123c48` |
| `--bg-aurora-patch-1` | `#a9caef` | `#020f1a` |
| `--bg-aurora-patch-2` | `#a3e2c8` | `#123c48` |
| `--bg-gradient` |  | `linear-gradient(135deg, var(--bg-aurora-1) 0%, var(--bg-aurora-2) 55%, var(--bg-aurora-3) 100%)` |
| `--glass-saturate` | `150%` | `100%` |
| `--glass-shadow` | `inset 0 1px 0 rgb(255 255 255 / 85%), 0 10px 30px rgb(2 60 110 / 10%)` | `var(--shadow-md)` |
| `--card-glass-shadow` | `inset 0 1px 0 rgb(255 255 255 / 85%), 0 10px 30px rgb(2 60 110 / 10%)` | `none` |
| `--surface-glass` | `rgb(255 255 255 / 65%)` | `rgb(1 28 52 / 50%)` |
| `--glass-border` | `rgb(255 255 255 / 80%)` | `rgb(255 255 255 / 20%)` |
| `--surface` | `#ffffff` | `#0f2a44` |
| `--bg` | `#f2f2f2` | `#0a1d30` |
| `--surface-subtle` | `#f8f8f8` | `#17385a` |
| `--surface-muted` | `#edeef0` | `#204670` |
| `--border` | `#dcdfe3` | `#2b5280` |
| `--border-strong` | `#c7ccd2` | `#3b6797` |
| `--border-control` | `#7a8693` | `#7fa0c4` |
| `--ink-300` | `#b4bdc6` | `#62819f` |
| `--ink-400` | `#5d6a76` | `#a4b8cc` |
| `--ink-500` | `#5a6c7d` | `#b3c3d4` |
| `--ink-600` | `#4c6173` | `#ccd8e5` |
| `--ink-700` | `#3a3a3c` | `#e6ecf5` |
| `--ink-900` | `#0e4473` | `#ffffff` |
| `--on-solid` | `#ffffff` | `#011c34` |
| `--brand-50` | `#eef4fb` | `#10375c` |
| `--brand-100` | `#d6e5f5` | `#174870` |
| `--brand-400` | `#3f7ab5` | `#6ea6dc` |
| `--brand-600` | `#023c6e` | `#9fc8f0` |
| `--brand-700` | `#01305a` | `#c9e1f8` |
| `--accent-50` | `#e8f7f2` | `#0f3a2e` |
| `--accent-100` | `#c9eee1` | `#14493a` |
| `--accent-700` | `#0b7258` | `#9cd9bc` |
| `--danger-50` | `#fef2f2` | `#3b1618` |
| `--danger-300` | `#fca5a5` | `#7f1d1d` |
| `--danger-600` | `#dc2626` | `#f87171` |
| `--danger-700` | `#b91c1c` | `#fca5a5` |
| `--warning-50` | `#fef6e0` | `#3a2a0c` |
| `--warning-600` | `#854d0e` | `#fbbf24` |
| `--warning-700` | `#854d0e` | `#fbbf24` |
| `--success-50` | `#f0fdf4` | `#0f2e1c` |
| `--success-500` | `#16a34a` | `#22c55e` |
| `--success-600` | `#147839` | `#4ade80` |
| `--success-700` | `#166534` | `#86efac` |
| `--info-50` | `#c3ebfe` | `#012c3c` |
| `--info-100` | `#b4e7fe` | `#043a4a` |
| `--info-600` | `#0061c2` | `#16ace6` |
| `--avatar-tint-2` | `#e7ddf4` | `#33284a` |
| `--avatar-tint-3` | `#f8e1d8` | `#4a2c20` |
| `--avatar-tint-4` | `#dcebe4` | `#1f3a2e` |
| `--avatar-tint-5` | `#f1e5d5` | `#40321c` |
| `--avatar-tint-6` | `#e1e7f4` | `#27304a` |
| `--chart-1` | `#023c6e` | `#7fb2e5` |
| `--chart-2` | `#1d1dcd` | `#9aa0ff` |
| `--chart-3` | `#256d73` | `#5cc2c9` |
| `--chart-4` | `#a6678c` | `#d69abf` |
| `--chart-5` | `#7541aa` | `#b48be0` |
| `--chart-6` | `#568ca1` | `#8fc3d6` |
| `--chart-7` | `#8567cc` | `#c0a8f0` |
| `--chart-other` | `#737373` | `#a3a3a3` |
| `--shadow-sm` | `0 1px 2px rgb(0 0 0 / 8%)` | `0 1px 2px rgb(0 0 0 / 40%)` |
| `--shadow-md` | `0 8px 24px rgb(2 60 110 / 14%)` | `0 8px 24px rgb(0 0 0 / 45%)` |
| `--shadow-lg` | `0 20px 48px rgb(1 28 52 / 26%)` | `0 20px 48px rgb(0 0 0 / 60%)` |
| `--shadow-brand` | `0 5px 14px rgb(2 60 110 / 22%)` | `0 5px 14px rgb(0 0 0 / 40%)` |
| `--nav-glass-from` | `#012646` | `var(--em-navy-core)` |
| `--nav-glass-to` | `#01121f` | `var(--brand-800)` |
| `--nav-glass-alpha` | `92%` | `84%` |
| `--nav-bg-active` | `color-mix(in srgb, #3f7ab5 70%, #16537a)` | `var(--brand-500)` |
| `--action-navy` | `color-mix(in srgb, #012646 92%, #c2daf3)` | `#6fb5f6` |
| `--action-navy-hover` | `color-mix(in srgb, color-mix(in srgb, #012646 92%, #c2daf3) 78%, #01121f)` | `#8cc4f8` |
| `--btn-inverse-fg` | `#01305a` | `#01305a` |
