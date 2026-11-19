# EncoreMed design baseline

A small, platform-neutral design baseline for EncoreMed products: the rules, values and reference code that make a product look and feel like EncoreMed, for web and native apps. It is written so an **AI coding assistant** can read it and prototype within the design.

It is a template for every EncoreMed product and project, so nothing in this folder names a product, a project, a client, a repository or a person: examples use generic names ("Site name", "Reception"). Keep it that way when you change it.

It is a baseline, not a framework. Extend it when your product needs more; the checker reports differences and clear mistakes, and does not block you.

## How it is organised

The package separates **rules** from **implementation**:

| Folder | Holds | Changes when |
|---|---|---|
| `policy/` | **the rules**: eight policies (UI-1 to UI-8) with numbered clauses such as FND-9 or THM-3. No code. Each file is written to become one Jira policy ticket. | the policy owner changes a rule |
| `guides/` | **how to build**: the implementation guide, the client theming procedure and the conformance record template. They cite clause IDs and do not restate the rules. | the way of implementing changes |
| `tokens/` | **the values**: `design-tokens.json` (every value, for any platform) and a readable copy. A product keeps its own tokens, including a client's colours, in its own `app-tokens.css` or `app-tokens.json` | a value changes |
| `tools/` | **the scripts**: the conformance checker (`guard.py`) and the theme helpers. Their messages cite clause IDs. `tools/fixtures/` holds test pages for the checks; they are not examples and do not follow UI-8 | a check or helper changes |
| `web/` | **the shared web styles**: the core every web product copies (`tokens.css`, `components.css`), and the optional files a product copies only if it uses them: the dark theme `tokens-dark.css` (FND-15) and the pattern files `patterns-command-page.css`, `patterns-place-board.css`, `patterns-wall-display.css` and `patterns-work-screen.css` (the last added with UI-4 version 8). One script, `shell.js`, gives the app shell its behaviour (the navigation of CMP-11 and the theme switch); no screens: products design their own layouts, as long as they comply with the policies (SCP-8) | a web style changes |
| `sheet/` | **the component sheet** (`component-sheet.html`): each part a page is built from (UI-8), shown on its own with its class names, a catalogue with no layout to copy (SCP-8, LAY-12); and **the app shell** (`app-shell.html`): the navigation, top bar, demo-data label and theme switch every screen shares, copied as it is (LAY-12) | a part or the shell changes |
| `flow-kit/` | **the browser checks for layout and flow**: step counts for key tasks against the task register (UX-2), and the measurable parts of UI-7 and SCP-12, run in Playwright against a product's real screens. Its test fixture is not an example screen (SCP-8) | a layout or flow clause or its check changes |

`AGENTS.md` tells an AI assistant what to read, in what order.

## Quick start

1. **Give your AI assistant this directory** and start with:

   > Use the EncoreMed design baseline in `<path to this directory>`. Read `AGENTS.md` and follow it. We are building `<what, and on which platform>`. When you finish, run the guard as `AGENTS.md` describes and report what it says.

2. **Web product:** copy `web/tokens.css` and `web/components.css` into your project, plus any optional pattern file it uses, and download the default fonts, Public Sans and the display face Manrope (`guides/IMPLEMENTATION.md` section 4) (`guides/IMPLEMENTATION.md` section 2 has the stylesheet order and section 7 the markup).
3. **Native or other product:** generate your platform's constants from `tokens/design-tokens.json`, then build screens from the component clauses in `policy/UI-4-components.md` (`guides/IMPLEMENTATION.md` section 5 maps them to iOS, Android and desktop).
4. **Changing colours for a client?** Give your assistant the client's colour codes (or the logo file) and tell it to follow `guides/THEMING.md`. Status colours (red, amber, status green, information blue) never change (THM-3).
5. **Check your work** (needs Python 3, no packages):

   ```bash
   python3 tools/guard.py path/to/your/project                     # reads the code
   ```

   Run it after every edit that changes a screen, and check those screens in a browser at phone, tablet and desktop width (SCP-12).
6. **Keep the conformance record** (SCP-14): the project's `ui-conformance.md` lists the clauses each screen and component follows. Start it from `guides/CONFORMANCE.md` and update it with every change; the guard checks it.

## Moving the rules to Jira

`policy/README.md` explains how to turn each policy file into a Jira ticket and what to do with the files afterwards. The guides, tools and `AGENTS.md` cite clause IDs only, so they keep working after the move.

## Known limits

- The dark theme (FND-15, `web/tokens-dark.css`) is optional. Its colour values were confirmed by the baseline team on 16 Nov 2026 and are checked again on the real screens at the product team's review (SCP-15), and a client theme's dark brand shades (and its `--action-navy` and `--action-navy-hover`, the filled controls' blue) are set by hand.
- The checker covers colours (every platform) and CSS (web). `flow-kit/` (web, needs Node and Playwright) measures the layout and flow clauses it lists. Everything else is covered by checking the work against the policies (SCP-9), the browser check (SCP-12) and the visual review (SCP-15).

## For maintainers

Everything is edited directly in this directory, except `tokens/`: it is generated from `web/tokens.css`, so the two never drift apart. Never edit `tokens/` by hand. After changing `web/tokens.css`, run `python3 tools/export_tokens.py` (in this package) and commit both. The pull-request checks run `python3 tools/design_tokens.py --check` (a repository entry point for the same script) and this package's `guard.py`; run them before opening a pull request.
