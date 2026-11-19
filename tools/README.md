# Tools: conformance checker and theme helpers

These scripts **implement and check** the UI policies in `../policy/`. They contain no rules of their own: when a rule changes, the policy changes first, then the scripts follow. They need only Python 3, with no packages.

| Script | What it does | Implements |
|---|---|---|
| `guard.py` | checks a project against the policies and the baseline, including its conformance record (`ui-conformance.md`: present, every row cites real clauses, current versions pinned, test clauses backed by a named test) and screenshots left in the project, and reports what it finds | SCP-9 (the automated part), SCP-14, SCP-15, SCP-16 |
| `export_tokens.py` | regenerates `design-tokens.json` and `DESIGN-TOKENS.md` from `tokens.css`: in the baseline it writes `../tokens/`; copied next to a product's `tokens.css` it writes beside it. `--check` fails when the files are stale | SCP-3 |
| `make_theme.py` | turns a client's colour codes into brand-colour overrides: derives the shades, checks contrast, and writes them into the project's `app-tokens.css` or `app-tokens.json` (a block it replaces on every run) | UI-5 (THM-1, THM-5, THM-6, THM-9) |

The theme procedure that uses `make_theme.py` is in `../guides/THEMING.md`; for a logo, it explains how to measure the colours with a short script.

## guard.py

The baseline is not a cage, so the guard does not stop work: it makes mistakes and changes visible. It takes about a second.

```bash
python3 <design-baseline>/tools/guard.py                    # check the current folder (your project)
python3 <design-baseline>/tools/guard.py path/to/project
python3 <design-baseline>/tools/guard.py --strict           # warnings also fail
python3 <design-baseline>/tools/guard.py --require-baseline    # the project must be the baseline itself: shared files unchanged
python3 <design-baseline>/tools/guard.py --platform web     # force web or other (default: web if the folder has .css or .html files)
```

It prints `PASS` or `FAIL` and exits with code 1 on any error. **Every message starts with the clause it checks**, for example `[THM-3]`; look the clause up in `../policy/`. Messages about web set-up that no clause covers start with `[web]`.

**If it fails:** fix the line it names. Never edit the guard to make it pass (SCP-10). Extending the baseline is allowed (SCP-4): add rather than rename or remove, and mention it in your summary.

### What it checks, by clause

| Clause | Check | Platforms | Level |
|---|---|---|---|
| FND-1, SCP-3 | colour literals in source files (`#RRGGBB`, `#RGB`, `0xRRGGBB`, `0xAARRGGBB`) that are not in the palette, naming the closest token | any | warning |
| SCP-3 | `tokens.css` and `components.css` are in the project and every page loads them | web | error |
| SCP-3 | every `var(--token)` is defined | web | error |
| SCP-3 | no raw colours in `components.css`, `app.css`, the component tier of `tokens.css`, or inline `style=""`: rules use tokens | web | error |
| SCP-4 | the project's own colours defined in `app-tokens.css` (chart colours, project accents), listed so they stay visible; they count as the project's palette | web | note |
| SCP-4 | a baseline token or class was removed from the project's copy | web | warning |
| SCP-4 | the project's `tokens.css` or `components.css` differs from the baseline: what was added or changed | web | note |
| FND-9 | raw pixel heights on lines the developer wrote or changed | web | warning |
| ACC-6 | text and background token pairs reach 4.5:1 (including the lightest text grey, `ink-400`, the status text colours, the selected navigation item and the filled navy controls; a two-colour `color-mix()` is resolved), on the project's colours when it overrides any | web; any with `theme.json` | error |
| FND-15 | when `tokens-dark.css` is present: every contrast pair above and below is checked on the dark values too; a page that does not load it (warning); brand colours changed without dark shades (warning). The package checks its own light and dark values on every run | web; the package itself | error or warning |
| ACC-6, FND-17 | non-text pairs reach 3:1: control borders on white and on the page background, status dots, red icons, chart colours against `chart-surface` (what is behind the charts) | web; any with `theme.json` | error |
| FND-20 | where `--surface-glass` and the `--bg-aurora-*` stops are defined: every pair that sits on `--surface`, text and non-text, is checked again on the glass composited over each gradient stop, in the light and the dark theme; where the glass navigation is defined (`--nav-glass-*`), its white text on it over each gradient stop and over white, at both ends of the navy | web; the package itself | error |
| FND-3 | the brand colours and tints next to the information blue and its tints (`--brand-500`, `--action-navy`, `--brand-600` and `--brand-400` against `--info-600`; `--brand-50` and `--brand-100` against both `--info-50` and `--info-100`), in the light and the dark theme: a pair closer than CIEDE2000 7.9 (the distinctness FND-17 asks of chart colours) is reported, so information is never told apart from a brand colour or a selection by colour alone | web; the package itself | note |
| FND-3 | each information tint (`--info-50`, `--info-100`) against the page background (`--bg`) and the three aurora stops, in the light and the dark theme: a pair closer than CIEDE2000 7.9 is reported, because an information tint sits only on a card or other surface, never straight on the page background or the aurora | web; the package itself | note |
| SCP-3 | an override of a baseline colour is a valid colour or `var()`; a page that does not load an existing `app-tokens.css` | any | error |
| THM-1 | how many baseline colours the project overrides; an old `theme.css` / `theme.json` still in use (warning) | any | note |
| THM-2 | overridden shadows keep their shape and carry a colour | any | error |
| THM-3 | the project overrides a status colour (`danger-*`, `warning-*`, `success-*`, `info-*`) | any | error |
| SCP-5 | the project overrides a baseline size, spacing or other non-colour token | any | warning |
| SCP-4 | a new project token whose name looks like a misspelt baseline token | any | warning |
| THM-5 | the main brand colour changed without its shades | any | warning |
| SCP-14 | the conformance record exists, every row cites clauses that exist, pinned versions are current | any | warning |
| UX-2 | the task register exists and each row names a task, a role and a target time | any | warning |
| SCP-16 | a conformance-record row marked met that cites a clause of evidence type test, with evidence that names no test or result | any | warning |
| SCP-15 | screenshot files left in the project | any | warning |
| FND-3 | status colours are not re-themed (same check as THM-3) | any | error |
| FND-5 | a local file a stylesheet needs is missing, such as the default font in `fonts/` (download it, implementation guide section 4) | web | warning |
| SCP-3 | a page that uses a class from an optional pattern file (`patterns-command-page.css`, `patterns-place-board.css`, `patterns-wall-display.css`, `patterns-work-screen.css`) loads that file; the pattern files are checked like `components.css` (tokens only, no raw colours) | web | error |
| [web] | stylesheet load order; `!important`, `@import` and external URLs on the developer's lines; stale `design-tokens.json` when `export_tokens.py` (shipped in this folder; copy it next to `tokens.css` to use it) is in the project | web | error or warning |

### What it cannot check

Layout, markup, component behaviour, keyboard use, touch target sizes and how the screens look. Those are covered by the browser check (SCP-12) and by checking the work against the policies (SCP-9). On the web, `../flow-kit/` automates the measured part of the browser check and the measurable flow clauses (UX-2 step counts, UX-3, UX-4, UX-5, UX-6, UX-9, UX-10, UX-11, ACC-7); see its README for what it cannot check.

## Changing the tools

The rules come first. To change what is checked:
1. change the clause in `../policy/` (or, once the policies are in Jira, ask the policy owner to change the ticket);
2. update the script and the table above to match;
3. run `python3 tools/guard.py .` from the `design-baseline/` folder: the package must still pass its own check.

## Known and accepted notes

The baseline itself gives 7 FND-3 notes. The policy owner accepted them on 16 Nov 2026 as known; they stay notes, not errors or warnings, so no product's `--strict` pipeline starts failing. The guard marks each one "known and accepted" while both values are exactly as below.

| Theme | Pair | CIEDE2000 |
|---|---|---|
| light | `--brand-100` `#D6E5F5` and `--info-50` `#C3EBFE` | 7.3 |
| light | `--bg-aurora-1` `#D6E5F5` and `--info-50` `#C3EBFE` | 7.3 |
| light | `--bg-aurora-2` `#D5EBF3` and `--info-50` `#C3EBFE` | 5.3 |
| light | `--bg-aurora-2` `#D5EBF3` and `--info-100` `#B4E7FE` | 7.6 |
| dark | `--bg-aurora-2` `#0E3049` and `--info-50` `#012C3C` | 6.0 |
| dark | `--bg-aurora-3` `#123C48` and `--info-50` `#012C3C` | 5.8 |
| dark | `--bg-aurora-3` `#123C48` and `--info-100` `#043A4A` | 1.9 |

The six background pairs are why an information tint sits only on a card or other surface (FND-3).
