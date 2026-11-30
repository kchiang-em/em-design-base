#!/usr/bin/env python3
"""guard.py: cross-checks a project against the EncoreMed design baseline (Python 3, standard library only).

This file lives in the design-baseline directory's tools/ folder. Run it against your project (any platform):

    python3 /path/to/design-baseline/tools/guard.py                  # checks the current folder
    python3 /path/to/design-baseline/tools/guard.py path/to/project  # checks another folder
    python3 /path/to/design-baseline/tools/guard.py --strict         # warnings also fail
    python3 /path/to/design-baseline/tools/guard.py --platform web|other   # default: auto (web if the folder has .css or .html files)

Exit code 0 = PASS, 1 = at least one error. Run it before you hand work back (SCP-9).

The rules live in ../policy/ (UI-1 to UI-8). Every message starts with the clause it checks, for example [THM-3];
messages about web set-up that no clause covers start with [web].

The design system is a baseline, not a cage: the products can be web or native apps and may extend it. So the guard stays
in the "ballpark": it reports differences and likely mistakes and only fails on clear breakage.

  PROJECT TOKENS AND CLIENT COLOURS
    The project's own tokens live in ONE file at the project root:  app-tokens.css  (web)  or  app-tokens.json  (any platform,
    {"colors": {"name": "#hex"}}). It holds the project's new tokens AND its overrides of baseline tokens, such as a client's
    brand colours (make_theme.py writes those). Raw colours are allowed there.
    - Overriding a status colour is an error: red (danger-*), orange (warning-*), green (success-*), information blue (info-*).
    - Overriding the main brand colour without its lighter and darker shades is a warning.
    - Overriding a baseline token that is not a colour (sizes, spacing, radii) is a warning.
    - Contrast is checked on the project's colours; its colours count as the project's palette.
    - theme.css / theme.json (older packages) still work, with a warning to move them into app-tokens.

  ANY PLATFORM (Swift, Kotlin, Dart, XML, JS ... any source file)
    - warning: a colour literal (#RRGGBB, #RGB, 0xRRGGBB, 0xAARRGGBB) that is not in the design palette. It names the closest
      design token when there is one. Use the token's value, or tell the user why you needed a new colour.

  WEB PROJECTS ONLY (the project has .css or .html files)
  ERRORS
    1. tokens.css and components.css exist in the project.
    2. Every var(--token) is defined in tokens.css or app-tokens.css.
    3. No raw colours (hex, rgb(), hsl()...) in components.css, the pattern files, app.css or inline style="" attributes: rules use tokens.
       Raw colours belong only to the palette and semantic tiers of tokens.css.
    4. The component tier of tokens.css contains no raw colours (component tokens alias semantic tokens).
       app-tokens.css MAY define the project's own colours (chart colours, project accents): they are listed in a note.
    5. Stylesheets load in this order in every .html file: tokens, app-tokens, components, the optional pattern files
       (patterns-command-page.css, patterns-place-board.css, patterns-wall-display.css, patterns-work-screen.css), app. A page that uses a class from a pattern file loads that file.
    6. Text and background token pairs meet 4.5:1 contrast (WCAG AA), in the light theme and, when tokens-dark.css
       is in the project, in the dark theme (FND-15). Pages load tokens-dark.css right after tokens.css (warning).
       Where --surface-glass and the --bg-aurora-* stops are defined, the pairs that sit on --surface are checked again on
       the glass composited over each gradient stop and colour patch (FND-20), in both themes. Where the glass navigation is defined
       (--nav-glass-*), its white text is checked on it over each gradient stop and over white, at both ends of the navy;
       a brand colour or tint closer than CIEDE2000 7.9 to the information blue or its tints is noted (FND-3);
       an information tint closer than 7.9 to the page background or an aurora stop is noted (FND-3);
       the selected navigation item (--nav-bg-active) and the filled navy controls (--action-navy) are checked as pairs.
       A two-colour color-mix() in sRGB is resolved, so these derived colours are checked too.
    7. design-tokens.json / DESIGN-TOKENS.md are not stale (only if export_tokens.py is in the project).
  WARNINGS (fix, or explain in your summary)
    - a token or a class that exists in the design baseline was removed from the project's shared files
      (web: tokens.css / components.css)
    - raw pixel height / min-height / max-height (use the control size scale or a token)
    - !important (except in prefers-reduced-motion), @import or external URLs
  TASK REGISTER (any platform, UX-2), warnings: ui-tasks.md exists and each row names a task, a role and a target time
  CONFORMANCE RECORD (any platform, SCP-14), warnings
    - no ui-conformance.md at the project root or in docs/
    - a clause ID that no policy defines; a row that cites no clause; a policy version not pinned, or pinned below the current one
    - SCP-16: a row marked met that cites a clause whose evidence type is test, with evidence that names no test or result
      (empty, a dash, or only words such as "checked", "reviewed", "ok")
  SCREENSHOTS (any platform, SCP-15), warning
    - screenshot files left in the project (names like "screenshot", "Screen Shot", "capture", or a screenshots/ folder)
  NOTES (information, not a problem)
    - the project's tokens.css / components.css differ from the design baseline (what was added or changed)
"""
import os as _os, sys as _sys; _sys.path.append(_os.path.join(_os.path.dirname(_os.path.abspath(__file__)), '../../tools')); import checker_guard; checker_guard.install()  # EE-14 CB-16 (c): an unreadable input exits 2, not verified
import difflib
import json
import math
import re
import shutil
import subprocess
import sys
import tempfile
from pathlib import Path

HANDOFF = Path(__file__).resolve().parent.parent   # this file is in <design-baseline>/tools/
BASELINE = HANDOFF / "web"                          # where the baseline tokens.css / components.css live
_pos = [a for a in sys.argv[1:] if not a.startswith("--")]
if "--platform" in sys.argv:   # drop the value that follows --platform from the positional arguments
    _v = sys.argv[sys.argv.index("--platform") + 1:][:1]
    _pos = [a for a in _pos if a not in _v]
PROJECT = Path(_pos[0]).resolve() if _pos else Path.cwd()
SHARED = ("tokens.css", "components.css")
# Optional pattern files: a product loads only the ones it uses, after components.css. They are checked like components.css when present.
PATTERNS = ("patterns-command-page.css", "patterns-place-board.css", "patterns-wall-display.css", "patterns-work-screen.css")
APP_CSS, APP_JSON = "app-tokens.css", "app-tokens.json"
LEGACY = {"theme.css": APP_CSS, "theme.json": APP_JSON}   # older packages kept client colours in a separate theme file
# Status colours are universal: a project may not change them (red, orange, green, information blue). FND-3, THM-3.
LOCKED_EXACT = set()
LOCKED_PREFIX = ("--danger-", "--warning-", "--success-", "--info-")
# Shadows (and, in older baselines, the focus ring) are tinted with the brand colour, so a theme may restyle them too.
TINTED_EFFECTS = {"--focus-ring", "--shadow-md", "--shadow-lg", "--shadow-brand"}


def is_locked(name):
    return name in LOCKED_EXACT or name.startswith(LOCKED_PREFIX)
PROJECT_CSS = ("components.css",) + PATTERNS + ("app.css", "app-tokens.css")
THEME = {}   # the project's token entries (app-tokens.css / app-tokens.json): token -> value, filled by load_theme()
errors, warnings, notes = [], [], []


def err(msg): errors.append(msg)
def warn(msg): warnings.append(msg)
def note(msg): notes.append(msg)


def read(name, base=None):
    p = (base or PROJECT) / name
    return p.read_text() if p.exists() else None


def strip_comments(css):
    # keep newlines so line numbers still match the original
    return re.sub(r"/\*.*?\*/", lambda m: "\n" * m.group(0).count("\n"), css, flags=re.S)


def line_of(text, index):
    return text.count("\n", 0, index) + 1


RAW_COLOUR = re.compile(r"#[0-9a-fA-F]{3,8}\b|\b(?:rgb|rgba|hsl|hsla|hwb|lab|lch|oklab|oklch)\(")


def defs_of(css):
    # custom property declarations anywhere in the text (one per line, or several on one line)
    return {m.group(1): m.group(2).strip() for m in re.finditer(r"(?<![\w-])(--[\w-]+)\s*:\s*([^;{}]+?)\s*(?:;|(?=\}))", strip_comments(css))}


def token_defs():
    defs = defs_of(read("tokens.css") or "")
    defs.update(THEME)   # the project's tokens, after check_theme() dropped the rejected overrides
    return defs


def baseline_defs():
    t = read("tokens.css", BASELINE)
    return defs_of(t) if t else {}


# ---------------------------------------------------------------- client theme
HEX_COLOUR = re.compile(r"#(?:[0-9a-fA-F]{3}|[0-9a-fA-F]{4}|[0-9a-fA-F]{6}|[0-9a-fA-F]{8})\Z")
BRAND_ROOTS = {"--em-navy-core", "--em-blue", "--em-navy", "--brand-500", "--brand-600"}
BRAND_SHADES = ["--brand-50", "--brand-100", "--brand-400", "--brand-700", "--brand-800"]
INK_ROOTS = {"--em-slate", "--em-grey-dark", "--ink-600", "--ink-700"}
INK_SHADES = ["--ink-300", "--ink-400", "--ink-500", "--border", "--surface-muted"]


def load_theme():
    THEME.clear()
    for old, new in LEGACY.items():
        if read(old) is not None:
            warn(f"[THM-1] {old} is from an older package: move its contents into {new} (it is still read for now)")
    for name in ("theme.css", APP_CSS):
        css = read(name)
        if css:
            THEME.update(defs_of(css))
    for name in ("theme.json", APP_JSON):
        js = read(name)
        if not js:
            continue
        try:
            data = json.loads(js)
        except json.JSONDecodeError as e:
            err(f"[THM-1] {name} is not valid JSON: {e}")
            continue
        colours = data.get("colors", data) if isinstance(data, dict) else {}
        for k, v in colours.items():
            if isinstance(v, str) and not k.startswith(("$", "note", "_")):
                THEME[k if k.startswith("--") else "--" + k] = v.strip()


def is_colour_token(base, name, depth=0):
    v = base.get(name)
    if v is None or depth > 10:
        return False
    m = re.fullmatch(r"var\((--[\w-]+)\)", v)
    if m:
        return is_colour_token(base, m.group(1), depth + 1)
    if re.search(r"\d+px", v):
        return False
    return bool(HEX_COLOUR.match(v) or RAW_COLOUR.search(v) or "color-mix(" in v)


def check_theme():
    """Checks the project's overrides of baseline tokens (a client's brand colours, for example). New tokens are the project's own."""
    if not THEME:
        return
    base = baseline_defs()
    known = set(base) | set(defs_of(read("tokens.css") or ""))
    rejected = set()   # overrides that are errors are ignored by every other check, so one mistake is reported once
    colour_overrides = 0
    for name, val in list(THEME.items()):
        if name not in known:   # the project's own token
            close = difflib.get_close_matches(name, sorted(known), n=1, cutoff=0.92)
            if close:
                warn(f"[SCP-4] project token {name} is not in the baseline but looks like {close[0]}: a typo?")
            continue
        if base.get(name) == val:
            continue
        if is_locked(name):
            err(f"[THM-3] {name} is a status colour (red, orange, green or information blue) and is universal: a project cannot change it")
            rejected.add(name)
            continue
        if name in TINTED_EFFECTS:
            if not re.search(r"rgba?\(|#[0-9a-fA-F]{3,8}|var\(--", val):
                err(f"[THM-2] {name} must keep its shape and carry a colour, e.g. '0 8px 24px rgb(R G B / 14%)', found '{val}'")
                rejected.add(name)
            continue
        if not is_colour_token(base, name):
            warn(f"[SCP-5] {name} overrides a baseline size, spacing or other non-colour token: allowed for a real need, tell the user")
            continue
        alias = re.fullmatch(r"var\((--[\w-]+)\)", val)
        if alias:
            if alias.group(1) not in known | set(THEME):
                err(f"[SCP-3] {name} refers to {alias.group(1)}, which is not defined")
                rejected.add(name)
                continue
        elif not (HEX_COLOUR.match(val) or re.match(r"(?:rgba?|hsla?)\(", val)):
            err(f"[SCP-3] {name} must be a colour (hex, rgb() or hsl()) or a var(), found '{val}'")
            rejected.add(name)
            continue
        colour_overrides += 1
    for name in rejected:
        THEME.pop(name, None)
    # the main colours changed but their lighter and darker shades did not
    changed = {k for k in THEME if k in known and base.get(k) != THEME[k]}
    for roots, shades, label in ((BRAND_ROOTS, BRAND_SHADES, "brand"), (INK_ROOTS, INK_SHADES, "text and surface")):
        if roots & changed:
            missing = [x for x in shades if x not in changed]
            if len(missing) >= len(shades) - 2:
                warn(f"[THM-5] the {label} colours were changed but these related shades were not: {', '.join(missing)}. "
                     f"They still show the EncoreMed colours in hover, tinted and border states (use make_theme.py)")
    if colour_overrides:
        note(f"[THM-1] the project overrides {colour_overrides} baseline colour(s), for example a client's brand colours")


def classes_of(css):
    return set(re.findall(r"\.([A-Za-z_][A-Za-z0-9_-]*)", strip_comments(css)))


# ---------------------------------------------------------------- 1 + baseline comparison
def check_shared():
    for n in SHARED:
        if not (PROJECT / n).exists():
            err(f"[SCP-3] {n} is missing from the project: copy it from the design-baseline directory ({BASELINE})")
    if errors or PROJECT in (HANDOFF, BASELINE):
        return
    strict = "--require-baseline" in sys.argv
    for n in SHARED:
        base, cur = read(n, BASELINE), read(n)
        if base is None or base.replace("\r\n", "\n") == cur.replace("\r\n", "\n"):
            continue
        changed = sum(1 for l in difflib.ndiff(base.splitlines(), cur.splitlines()) if l[:2] in ("+ ", "- "))
        msg = f"[SCP-4] {n} differs from the design baseline ({changed} line(s) added, removed or changed)"
        (err if strict else note)(msg + (": the shared files must stay unchanged in this mode" if strict else ""))
        if n == "tokens.css":
            b, c = defs_of(base), defs_of(cur)
            for k in sorted(set(b) - set(c)):
                warn(f"[SCP-4] tokens.css: token {k} was removed; anything that uses it will break")
            changed_v = [k for k in b if k in c and b[k] != c[k]]
            added = [k for k in c if k not in b]
            if changed_v:
                note(f"[SCP-4] tokens.css: {len(changed_v)} token value(s) changed, e.g. {', '.join(changed_v[:4])}")
            if added:
                note(f"[SCP-4] tokens.css: {len(added)} token(s) added, e.g. {', '.join(added[:4])}")
        else:
            have = classes_of(cur) | {c for f in PATTERNS for c in classes_of(read(f) or "")}
            gone = sorted(classes_of(base) - have)
            new = sorted(classes_of(cur) - classes_of(base))
            if gone:
                warn(f"[SCP-4] components.css: class(es) removed: {', '.join('.' + k for k in gone[:8])}{' ...' if len(gone) > 8 else ''}")
            if new:
                note(f"[SCP-4] components.css: {len(new)} class(es) added, e.g. {', '.join('.' + k for k in new[:4])}")
    for n in PATTERNS:
        base, cur = read(n, BASELINE), read(n)
        if base is not None and cur is not None and base.replace("\r\n", "\n") != cur.replace("\r\n", "\n"):
            (err if strict else note)(f"[SCP-4] {n} differs from the design baseline" + (": the shared files must stay unchanged in this mode" if strict else ""))


# ---------------------------------------------------------------- 2, 3, warnings: stylesheets
def check_css(defs):
    for n in PROJECT_CSS:
        raw = read(n)
        if raw is None:
            continue
        css = strip_comments(raw)
        # lines that are identical to the design baseline are not the developer's: do not warn about them
        base_text = read(n, BASELINE) if n in SHARED + PATTERNS and PROJECT not in (HANDOFF, BASELINE) else None
        base_lines = {l.strip() for l in strip_comments(base_text).splitlines()} if base_text else set()
        css_lines = css.splitlines()
        own = lambda idx: css_lines[line_of(css, idx) - 1].strip() not in base_lines
        for m in re.finditer(r"var\((--[\w-]+)", css):
            if m.group(1) not in defs:
                err(f"[SCP-3] {n}:{line_of(css, m.start())}: var({m.group(1)}) is not defined in tokens.css or app-tokens.css")
        if n == "app-tokens.css":
            continue   # app-tokens may define project colours: listed in check_token_tiers()
        for m in RAW_COLOUR.finditer(css):
            err(f"[SCP-3] {n}:{line_of(css, m.start())}: raw colour '{m.group(0)}...': use a colour token (project colours go in app-tokens.css, a client's brand colours in theme.css)")
        for m in re.finditer(r"(?:^|[;{\s])((?:min-|max-)?height)\s*:\s*([^;}]*)", css):
            val = m.group(2).strip()
            px = re.findall(r"(\d+(?:\.\d+)?)px", val)
            if px and "var(" not in val and max(float(x) for x in px) > 2 and own(m.start(1)):   # 1-2px hairlines and visually-hidden text are fine
                warn(f"[FND-9] {n}:{line_of(css, m.start(1))}: raw pixel {m.group(1)} ({val}): use the control size scale or a token")
        for m in re.finditer(r"(?:^|[;{\s])line-height\s*:\s*([^;}]*)", css):
            val = m.group(1).strip()
            if not re.fullmatch(r"var\(--(leading-[\w-]+|nav-badge-h)\)", val) and own(m.start()):   # a badge's line height equals its height
                warn(f"[FND-7] {n}:{line_of(css, m.start())}: line height '{val}': use a --leading-* token")
        for m in re.finditer(r"!important", css):
            before = css[:m.start()]
            if "prefers-reduced-motion" not in before[before.rfind("@media"):] and own(m.start()):
                warn(f"[web] {n}:{line_of(css, m.start())}: !important")
        for m in re.finditer(r"url\(\s*['\"]?(?!https?:|data:)([^'\")]+)", css):   # a local file the stylesheet needs, such as the bundled font
            if not (PROJECT / m.group(1)).exists():
                warn(f"[FND-5] {n}:{line_of(css, m.start())}: {m.group(1)} is missing (a font falls back to another face without it): download it as guides/IMPLEMENTATION.md section 4 describes")
        seen_ext = set()
        for m in re.finditer(r"@import|url\(\s*['\"]?https?:", css):
            ln = line_of(css, m.start())
            if own(m.start()) and ln not in seen_ext:   # one warning per line, even when a line has both an @import and a URL
                seen_ext.add(ln)
                warn(f"[web] {n}:{ln}: external stylesheet or URL")


# ---------------------------------------------------------------- 4. raw colours only in palette and semantic tiers
def check_token_tiers():
    t = read("tokens.css")
    if t and "COMPONENT TOKENS" in t:
        tail = strip_comments(t[t.index("COMPONENT TOKENS"):])
        for m in RAW_COLOUR.finditer(tail):
            err(f"[SCP-3] tokens.css (component tier): raw colour '{m.group(0)}...': component tokens must alias semantic tokens")
    a = read("app-tokens.css")
    if a:   # the project's own colours belong here (SCP-3, SCP-4): allowed, and listed so they stay visible
        base = baseline_defs()
        own = {k: v for k, v in defs_of(a).items() if RAW_COLOUR.search(v) and k not in base}
        if own:
            note(f"[SCP-4] app-tokens.css defines {len(own)} project colour(s): " + ", ".join(f"{k} {v}" for k, v in list(own.items())[:6]) + (" ..." if len(own) > 6 else ""))


# ---------------------------------------------------------------- 5 + inline styles: html files
def check_html():
    order = ["tokens.css", DARK, "theme.css", "app-tokens.css", "components.css", *PATTERNS, "app.css"]   # theme.css: older packages
    # classes that live only in an optional pattern file: a page that uses one must load that file
    core = classes_of(read("components.css") or "")
    only = {n: classes_of(read(n, BASELINE) or "") - core for n in PATTERNS}
    for p in sorted(PROJECT.glob("*.html")):
        html = p.read_text()
        names = [Path(l).name for l in re.findall(r'<link[^>]+href="([^"]+\.css)"', html)]
        known = [n for n in names if n in order]
        if known != sorted(known, key=order.index):
            err(f"[web] {p.name}: stylesheets must load in this order: {', '.join(n for n in order if n != 'theme.css')} (found: {', '.join(known)})")
        used = {c for attr in re.findall(r'class="([^"]*)"', html) for c in attr.split()}
        for n in PATTERNS:
            hit = sorted(used & only[n])
            if hit and n not in names:
                err(f"[SCP-3] {p.name}: uses .{', .'.join(hit[:4])}{' ...' if len(hit) > 4 else ''} but does not load {n} (after components.css)")
        if (PROJECT / DARK).exists() and DARK not in names:
            warn(f"[FND-15] {p.name}: the project has {DARK} but this page does not load it (right after tokens.css)")
        for need in SHARED:
            if need not in names:
                err(f"[SCP-3] {p.name}: does not load {need}")
        if (PROJECT / APP_CSS).exists() and APP_CSS not in names:
            err(f"[SCP-3] {p.name}: the project has an {APP_CSS} but this page does not load it (right after tokens.css)")
        for m in re.finditer(r'style="([^"]*)"', html):
            if RAW_COLOUR.search(m.group(1)):
                err(f"[SCP-3] {p.name}:{line_of(html, m.start())}: inline style with a raw colour: use a token class or a variable")


# ---------------------------------------------------------------- 6. contrast
def resolve(defs, name, depth=0):
    v = defs.get(name)
    if v is None or depth > 10:
        return None
    m = re.fullmatch(r"var\((--[\w-]+)\)", v)
    if m:
        return resolve(defs, m.group(1), depth + 1)
    mix = re.fullmatch(r"color-mix\(\s*in srgb\s*,\s*(var\(--[\w-]+\)|#[0-9a-fA-F]{6})\s+(\d+(?:\.\d+)?%|var\(--[\w-]+\))\s*,\s*(var\(--[\w-]+\)|#[0-9a-fA-F]{6})\s*\)", v)
    if mix:   # a two-colour mix in sRGB, for example the light theme's selected navigation item
        ends = []
        for part in (mix.group(1), mix.group(3)):
            ref = re.fullmatch(r"var\((--[\w-]+)\)", part)
            ends.append(resolve(defs, ref.group(1), depth + 1) if ref else part)
        if all(ends):
            pct = mix.group(2)
            pref = re.fullmatch(r"var\((--[\w-]+)\)", pct)
            pct = (defs.get(pref.group(1)) or "").strip() if pref else pct
            if not re.fullmatch(r"\d+(?:\.\d+)?%", pct):
                return None
            w = float(pct[:-1]) / 100
            a, b = ([int(h[i:i + 2], 16) for i in (1, 3, 5)] for h in ends)
            return "#%02x%02x%02x" % tuple(round(w * x + (1 - w) * y) for x, y in zip(a, b))
        return None
    return v if re.fullmatch(r"#[0-9a-fA-F]{6}", v) else None


def luminance(hex6):
    c = [int(hex6[i:i + 2], 16) / 255 for i in (1, 3, 5)]
    c = [x / 12.92 if x <= 0.03928 else ((x + 0.055) / 1.055) ** 2.4 for x in c]
    return 0.2126 * c[0] + 0.7152 * c[1] + 0.0722 * c[2]


def contrast(a, b):
    la, lb = luminance(a), luminance(b)
    return (max(la, lb) + 0.05) / (min(la, lb) + 0.05)


# --surface is what cards and fields sit on, --on-solid is the text on a filled brand or status colour (FND-15): both are white in
# the light theme. A project copy from before those tokens existed falls back to --white (FALLBACK below).
PAIRS = [("--pressed-fg", "--pressed-bg"), ("--ink-900", "--surface"), ("--ink-700", "--surface"), ("--ink-600", "--surface"), ("--ink-500", "--surface"), ("--ink-400", "--surface"),
         ("--ink-700", "--bg"), ("--ink-600", "--bg"), ("--ink-400", "--bg"),
         ("--brand-600", "--surface"), ("--on-solid", "--brand-600"), ("--on-solid", "--brand-700"), ("--on-solid", "--action-navy"), ("--on-solid", "--action-navy-hover"), ("--on-solid", "--danger-600"), ("--white", "--nav-bg"), ("--nav-fg-hover", "--nav-bg-active"),
         ("--success-700", "--success-50"), ("--success-600", "--surface"), ("--info-600", "--surface"), ("--info-600", "--info-50"), ("--info-600", "--info-100"),
         ("--danger-700", "--surface"), ("--danger-700", "--danger-50"), ("--field-error-fg", "--surface"), ("--warning-700", "--surface"), ("--warning-700", "--warning-50")]
FALLBACK = {"--surface": "--white", "--on-solid": "--white"}
# non-text contrast (WCAG 1.4.11): borders that identify a control, status dots and icons need 3:1
PAIRS_NONTEXT = [("--border-control", "--surface"), ("--border-control", "--bg"), ("--field-border", "--surface"), ("--dd-trigger-border", "--surface"),
                 ("--success-600", "--bg"), ("--danger-600", "--surface"), ("--warning-600", "--surface"), ("--warning-600", "--warning-50")] + [(f"--chart-{i}", "--chart-surface") for i in (1, 2, 3, 4, 5, 6, 7)] + [("--chart-other", "--chart-surface")]   # FND-17: against what is behind the charts


def check_contrast(defs, theme=""):
    """ACC-6 on one set of token values. `theme` names it in the message ("dark theme"); the light theme has no label."""
    where = f" in the {theme}" if theme else ""
    get = lambda name: resolve(defs, name) or (resolve(defs, FALLBACK[name]) if name in FALLBACK else None)
    for fg, bg in PAIRS:
        a, b = get(fg), get(bg)
        if not a or not b:
            continue   # a project may rename or drop a token: other checks catch real breakage
        ratio = contrast(a, b)
        if ratio < 4.5:
            err(f"[ACC-6] contrast {fg} on {bg} is {ratio:.2f}:1{where} (needs 4.5:1)")
    for fg, bg in PAIRS_NONTEXT:
        a, b = get(fg), get(bg)
        if a and b and contrast(a, b) < 3:
            err(f"[ACC-6] non-text contrast {fg} on {bg} is {contrast(a, b):.2f}:1{where} (needs 3:1)")
    check_glass(defs, get, where)
    check_nav_glass(defs, get, where)
    check_status_apart(get, where)


# FND-3: the information blue is a status colour. A brand colour or tint that is nearly the same can be read as information,
# or information as a selection. Reported as a note (not a warning), so no product's --strict pipeline starts failing; the
# limit is the distinctness FND-17 already asks of chart colours (CIEDE2000 7.9). Added by the PR 215 review, 16 Nov 2026.
# The brand pairs are the ones FND-2 claims apart: the brand blues against --info-600, and the brand tints of the same theme
# against both information tints (every level, not only the matching one: the PR 217 review found --info-50 at 7.3 from
# --brand-100).
STATUS_APART = (("--brand-500", "--info-600"), ("--action-navy", "--info-600"), ("--brand-600", "--info-600"),
                ("--brand-400", "--info-600")) + tuple(
                (brand, info) for brand in ("--brand-50", "--brand-100") for info in ("--info-50", "--info-100"))
# FND-3: an information tint sits only on a card or other surface, never straight on the page background or the aurora.
# Each tint is compared with the page background and the three aurora stops, in light and dark; this is what would have
# caught the dark --info-100 at 1.9 from the bottom-right aurora stop (PR 217 review, 16 Nov 2026).
BACKGROUND_APART = tuple((bg, info) for bg in ("--bg", "--bg-aurora-1", "--bg-aurora-2", "--bg-aurora-3", "--bg-aurora-patch-1", "--bg-aurora-patch-2")
                         for info in ("--info-50", "--info-100"))
# The baseline's own close pairs, known and accepted by the policy owner on 16 Nov 2026 (FND-3), with their distances.
# They stay notes; a pair is "accepted" only while both values are exactly these, so a product's own values are noted plainly.
ACCEPTED_CLOSE = {
    ("--brand-100", "#d6e5f5", "--info-50", "#c3ebfe"): 7.3,
    ("--bg-aurora-2", "#0e3049", "--info-50", "#012c3c"): 6.0,
    ("--bg-aurora-3", "#123c48", "--info-50", "#012c3c"): 5.8,
    ("--bg-aurora-3", "#123c48", "--info-100", "#043a4a"): 1.9,
    # UI-2 v8: the dark patches equal the dark end stops, so the same accepted pairs. The light aurora of v8 is close to the
    # information tints in four pairs; the policy owner accepted them on 17 Nov 2026 (an information tint sits only on a card).
    ("--bg-aurora-1", "#c2daf3", "--info-50", "#c3ebfe"): 6.9,
    ("--bg-aurora-1", "#c2daf3", "--info-100", "#b4e7fe"): 7.8,
    ("--bg-aurora-2", "#d2eaf0", "--info-50", "#c3ebfe"): 5.4,
    ("--bg-aurora-2", "#d2eaf0", "--info-100", "#b4e7fe"): 7.5,
    ("--bg-aurora-patch-2", "#123c48", "--info-50", "#012c3c"): 5.8,
    ("--bg-aurora-patch-2", "#123c48", "--info-100", "#043a4a"): 1.9,
}


def delta_e(h1, h2):
    """CIEDE2000 colour difference between two #rrggbb colours (D65)."""
    def lab(h):
        lin = lambda c: c / 12.92 if c <= 0.04045 else ((c + 0.055) / 1.055) ** 2.4
        r, g, b = (lin(int(h[i:i + 2], 16) / 255) for i in (1, 3, 5))
        x, y, z = (r * .4124 + g * .3576 + b * .1805) / .95047, r * .2126 + g * .7152 + b * .0722, (r * .0193 + g * .1192 + b * .9505) / 1.08883
        f = lambda t: t ** (1 / 3) if t > 0.008856 else 7.787 * t + 16 / 116
        return 116 * f(y) - 16, 500 * (f(x) - f(y)), 200 * (f(y) - f(z))
    (l1, a1, b1), (l2, a2, b2) = lab(h1), lab(h2)
    cb = (math.hypot(a1, b1) + math.hypot(a2, b2)) / 2
    g = .5 * (1 - math.sqrt(cb ** 7 / (cb ** 7 + 25 ** 7)))
    a1, a2 = a1 * (1 + g), a2 * (1 + g)
    c1, c2 = math.hypot(a1, b1), math.hypot(a2, b2)
    h1d, h2d = math.degrees(math.atan2(b1, a1)) % 360, math.degrees(math.atan2(b2, a2)) % 360
    dh = 0 if c1 * c2 == 0 else (h2d - h1d - 360 if h2d - h1d > 180 else h2d - h1d + 360 if h2d - h1d < -180 else h2d - h1d)
    dl, dc, dhh = l2 - l1, c2 - c1, 2 * math.sqrt(c1 * c2) * math.sin(math.radians(dh / 2))
    lb, cbp = (l1 + l2) / 2, (c1 + c2) / 2
    hb = h1d + h2d if c1 * c2 == 0 else ((h1d + h2d) / 2 if abs(h1d - h2d) <= 180 else (h1d + h2d + 360) / 2)
    t = 1 - .17 * math.cos(math.radians(hb - 30)) + .24 * math.cos(math.radians(2 * hb)) + .32 * math.cos(math.radians(3 * hb + 6)) - .2 * math.cos(math.radians(4 * hb - 63))
    sl, sc, sh = 1 + .015 * (lb - 50) ** 2 / math.sqrt(20 + (lb - 50) ** 2), 1 + .045 * cbp, 1 + .015 * cbp * t
    rt = -math.sin(math.radians(60 * math.exp(-((hb - 275) / 25) ** 2))) * 2 * math.sqrt(cbp ** 7 / (cbp ** 7 + 25 ** 7))
    return math.sqrt((dl / sl) ** 2 + (dc / sc) ** 2 + (dhh / sh) ** 2 + rt * (dc / sc) * (dhh / sh))


def check_status_apart(get, where):
    for pairs, what, rule in ((STATUS_APART, "a brand colour or tint", "information must not be told from a brand colour or a selection by colour alone; keep its icon and words (ACC-7)"),
                              (BACKGROUND_APART, "the page background or an aurora stop", "an information tint sits only inside a card or other surface, never straight on the page background or the aurora (FND-3)")):
        for other, status in pairs:
            a, b = get(other), get(status)
            if a and b and re.fullmatch(r"#[0-9a-fA-F]{6}", a) and re.fullmatch(r"#[0-9a-fA-F]{6}", b):
                d = delta_e(a.lower(), b.lower())
                if d < 7.9:
                    known = (other, a.lower(), status, b.lower()) in ACCEPTED_CLOSE
                    note(f"[FND-3] {other} ({a}), {what}, is close to the status colour {status} ({b}), CIEDE2000 {d:.1f}{where} (FND-17 asks 7.9 of chart colours): "
                         f"{rule}" + ("; known and accepted by the policy owner (16 and 17 Nov 2026)" if known else ""))


GLASS = re.compile(r"rgba?\(\s*(\d+)[\s,]+(\d+)[\s,]+(\d+)\s*[/,]\s*([\d.]+)(%?)\s*\)")
AURORA = ("--bg-aurora-1", "--bg-aurora-2", "--bg-aurora-3", "--bg-aurora-patch-1", "--bg-aurora-patch-2")   # the stops and the colour patches (UI-2 v8)


def check_glass(defs, get, where):
    """FND-20: cards may show --surface-glass over the aurora gradient. The glass is see-through, so its real colour depends on
    what is behind it: every pair that is checked on --surface is checked again on the glass composited over each gradient stop."""
    m = GLASS.fullmatch((defs.get("--surface-glass") or "").strip())
    stops = [(n, resolve(defs, n)) for n in AURORA]
    stops = [(n, h) for n, h in stops if h]
    if not m or not stops:
        return
    r, g, b2 = (int(m.group(i)) for i in (1, 2, 3))
    alpha = float(m.group(4)) / (100 if m.group(5) else 1)
    on_surface = lambda bg: bg == "--surface" or defs.get(bg) == "var(--surface)"
    for stop, h in stops:
        back = [int(h[i:i + 2], 16) for i in (1, 3, 5)]
        comp = "#%02x%02x%02x" % tuple(round(alpha * c + (1 - alpha) * k) for c, k in zip((r, g, b2), back))
        for pairs, need, kind in ((PAIRS, 4.5, "contrast"), (PAIRS_NONTEXT, 3, "non-text contrast")):
            for fg, bg in pairs:
                a = get(fg)
                if a and on_surface(bg) and contrast(a, comp) < need:
                    err(f"[FND-20] {kind} {fg} on the glass surface over {stop} ({comp}) is {contrast(a, comp):.2f}:1{where} (needs {need}:1)")


def colour_alpha(defs, name, depth=0):
    """A token's colour and opacity, following var() references: ("#ffffff", 0.8) for white at 80%."""
    v = (defs.get(name) or "").strip()
    m = re.fullmatch(r"var\((--[\w-]+)\)", v)
    if m and depth < 6:
        return colour_alpha(defs, m.group(1), depth + 1)
    g = GLASS.fullmatch(v)
    if g:
        return "#%02x%02x%02x" % tuple(int(g.group(i)) for i in (1, 2, 3)), float(g.group(4)) / (100 if g.group(5) else 1)
    return resolve(defs, name), 1.0


def check_nav_glass(defs, get, where):
    """FND-20: the navigation may be glass, a translucent navy over the aurora gradient. Its text is checked on the glass
    composited over each gradient stop and over white (an opened rail can float over a white card), at both ends of the navy."""
    top, bottom, a_s = get("--nav-glass-from"), get("--nav-glass-to"), (defs.get("--nav-glass-alpha") or "").strip()
    if not top or not bottom or not a_s.endswith("%"):
        return
    alpha = float(a_s[:-1]) / 100
    rgb = lambda h: [int(h[i:i + 2], 16) for i in (1, 3, 5)]
    mix = lambda fg, bg, a: "#%02x%02x%02x" % tuple(round(a * c + (1 - a) * k) for c, k in zip(rgb(fg), rgb(bg)))
    backs = [(n, resolve(defs, n)) for n in AURORA] + [("white", "#ffffff")]
    for label, back in backs:
        if not back:
            continue
        for side, nav in (("top", top), ("bottom", bottom)):
            comp = mix(nav, back, alpha)
            for tok in ("--nav-fg-hover", "--nav-fg"):
                fg, fa = colour_alpha(defs, tok)
                if fg and contrast(mix(fg, comp, fa), comp) < 4.5:
                    err(f"[FND-20] navigation text {tok} on the glass navigation ({side}) over {label} ({comp}) is {contrast(mix(fg, comp, fa), comp):.2f}:1{where} (needs 4.5:1)")


DARK = "tokens-dark.css"   # the optional dark theme (FND-15): semantic overrides under :root[data-theme="dark"]


def check_dark(defs, base=None):
    """FND-15: when the dark theme file is present, every contrast pair is checked on its values too."""
    dark = read(DARK, base)
    if dark is None:
        return
    merged = dict(defs)
    merged.update(defs_of(dark))
    merged.update({k: v for k, v in THEME.items() if k not in defs_of(dark)})   # a client's brand colours do not undo the dark surfaces
    check_contrast(merged, "dark theme")
    if base is None and PROJECT not in (HANDOFF, BASELINE):
        ref = read(DARK, BASELINE)
        if ref is not None and ref.replace("\r\n", "\n") != dark.replace("\r\n", "\n"):
            note(f"[SCP-4] {DARK} differs from the design baseline")
        if THEME and any(k.startswith("--brand-") or k.startswith("--em-") for k in THEME):
            warn(f"[FND-15] the project changes brand colours and ships {DARK}: the dark brand shades (--brand-50, -100, -400, -600, -700) are still the baseline's; set dark values for them in app-tokens under :root[data-theme=\"dark\"] and check them by eye")


# ---------------------------------------------------------------- 7. generated files are current
def check_generated():
    if not (PROJECT / "export_tokens.py").exists() or not (PROJECT / "design-tokens.json").exists():
        return
    with tempfile.TemporaryDirectory() as d:
        d = Path(d)
        for n in ("export_tokens.py", "tokens.css", "components.css", "app-tokens.css", "app.css"):
            if (PROJECT / n).exists():
                shutil.copy(PROJECT / n, d / n)
        r = subprocess.run([sys.executable, "-I", str(d / "export_tokens.py")], capture_output=True, text=True, cwd=d)
        if r.returncode != 0:
            err("[web] export_tokens.py failed: " + (r.stderr.strip().splitlines() or r.stdout.strip().splitlines() or ["unknown error"])[-1])
            return
        for out in ("design-tokens.json", "DESIGN-TOKENS.md"):
            if (PROJECT / out).exists() and (PROJECT / out).read_text() != (d / out).read_text():
                err(f"[web] {out} is out of date: run python3 export_tokens.py")


# ---------------------------------------------------------------- any platform: colours must stay in the ballpark
SOURCE_EXT = {".swift", ".m", ".h", ".kt", ".java", ".xml", ".dart", ".cs", ".xaml", ".js", ".jsx", ".ts", ".tsx", ".vue", ".svelte",
              ".html", ".css", ".scss", ".less", ".json5", ".qml", ".rs", ".py", ".gd"}
SKIP_DIRS = {".git", "node_modules", "build", "dist", "Pods", "DerivedData", ".gradle", ".idea", ".dart_tool", "__pycache__", "venv", ".venv", "Carthage"}
# a link to a place in a page (href="#def", xlink:href="#abc", src="#...", url(#fade)) is not a colour, even when its name is
# made of hex letters (F48, 18 Nov 2026): the lookbehinds skip a # that opens such a reference
FRAGMENT_REF = r"(?<!href=\")(?<!href=')(?<!src=\")(?<!src=')(?<!action=\")(?<!url\()(?<!url\(\")(?<!url\(')"
HEX = re.compile(r"(?<![\w&])" + FRAGMENT_REF + r"(?:#([0-9a-fA-F]{8}|[0-9a-fA-F]{6}|[0-9a-fA-F]{3})(?![\w])|0[xX]([0-9a-fA-F]{8}|[0-9a-fA-F]{6})(?![\w]))")


def palette():
    """hex -> token name, for every baseline token that resolves to a plain colour."""
    base = read("tokens.css", BASELINE)
    if base is None:
        return {}
    d = defs_of(base)
    extra = [defs_of(t) for t in (read(DARK, BASELINE), read(DARK)) if t]   # the dark theme's colours are palette colours too
    if PROJECT not in (HANDOFF, BASELINE) and read("tokens.css"):
        d.update(defs_of(read("tokens.css")))   # colours the project changed in its own tokens.css count as its palette
    if read("app-tokens.css"):
        d.update(defs_of(read("app-tokens.css")))   # so do the project's own colours
    d.update(THEME)                              # so do the colours of a client theme
    out = {}
    for name in d:
        h = resolve(d, name)
        if h:
            out.setdefault(h.lower(), name)
    for e in extra:
        for name, value in e.items():
            if HEX_COLOUR.match(value):
                out.setdefault(value.lower(), name + " (dark theme)")
    return out


def norm_hex(code):
    """candidate #rrggbb values for a literal (an 8-digit code can be #RRGGBBAA or 0xAARRGGBB)."""
    code = code.lower()
    if len(code) == 3:
        return ["#" + "".join(c * 2 for c in code)]
    if len(code) == 6:
        return ["#" + code]
    return ["#" + code[:6], "#" + code[2:]]


def check_ballpark(web):
    pal = palette()
    if not pal:
        return
    skip_css = web   # in a web project, .css files are checked more strictly by the checks above
    seen = {}
    for p in PROJECT.rglob("*"):
        if not p.is_file() or p.suffix.lower() not in SOURCE_EXT or any(part in SKIP_DIRS for part in p.relative_to(PROJECT).parts):
            continue
        if p.resolve() == Path(__file__).resolve() or (skip_css and p.suffix.lower() in (".css", ".scss", ".less")):
            continue
        try:
            text = p.read_text()
        except (UnicodeDecodeError, OSError):
            continue
        for i, line in enumerate(text.splitlines(), 1):
            for m in HEX.finditer(line):
                code = m.group(1) or m.group(2)
                cands = norm_hex(code)
                if any(c in pal for c in cands):
                    continue
                key = cands[0]
                seen.setdefault(key, []).append(f"{p.relative_to(PROJECT)}:{i}")
    for hexv, where in sorted(seen.items(), key=lambda kv: -len(kv[1])):
        rgb = tuple(int(hexv[i:i + 2], 16) for i in (1, 3, 5))
        best = min(pal.items(), key=lambda kv: sum((int(kv[0][i:i + 2], 16) - rgb[j]) ** 2 for j, i in enumerate((1, 3, 5))))
        dist = sum((int(best[0][i:i + 2], 16) - rgb[j]) ** 2 for j, i in enumerate((1, 3, 5))) ** 0.5
        hint = f"closest token: {best[1]} {best[0]}" if dist <= 60 else "no close token"
        more = f" (+{len(where) - 3} more)" if len(where) > 3 else ""
        warn(f"[FND-1] colour {hexv} is not in the design palette ({hint}) at {', '.join(where[:3])}{more}")


CLAUSE = re.compile(r"\b(SCP|FND|ACC|CMP|THM|CNT|UX|LAY)-(\d+)\b")
RANGE = re.compile(r"\b(SCP|FND|ACC|CMP|THM|CNT|UX|LAY)-(\d+)\s+(?:to|–|-)\s+(?:\1-)?(\d+)\b")


def policy_index():
    """Clause IDs and policy versions from ../policy/ (the files this guard ships with)."""
    ids, versions = set(), {}
    for p in sorted((HANDOFF / "policy").glob("UI-*.md")):
        text = p.read_text()
        ids.update(f"{a}-{b}" for a, b in re.findall(r"^\*\*([A-Z]+)-(\d+) ", text, re.M))
        m = re.search(r"Draft key: (UI-\d+)\b.*?Version (\d+)", text)
        if m:
            versions[m.group(1)] = int(m.group(2))
    return ids, versions


def test_clauses():
    """Clause IDs whose evidence type includes 'test' (SCP-16)."""
    out = set()
    for p in sorted((HANDOFF / "policy").glob("UI-*.md")):
        for cid, ev in re.findall(r"^\*\*([A-Z]+-\d+) [^*\n]*\*\* \[Evidence: ([^\]]+)\]", p.read_text(), re.M):
            if "test" in ev.lower():
                out.add(cid)
    return out


VAGUE = {"", "-", "—", "n/a", "checked", "reviewed", "ok", "yes", "done", "verified", "tested", "pass", "passed", "met", "looked at", "by eye"}


def cited(cell):
    """Clause IDs in a table cell, with ranges such as 'ACC-1 to ACC-9' expanded."""
    out = [f"{a}-{n}" for a, lo, hi in RANGE.findall(cell) for n in range(int(lo), int(hi) + 1)]
    return out + [f"{a}-{n}" for a, n in CLAUSE.findall(RANGE.sub("", cell))]


def check_conformance():
    """SCP-14: the product's conformance record exists, cites real clauses on every row and pins current versions."""
    if PROJECT == HANDOFF:
        return   # the package itself has no product record
    rec = next((PROJECT / n for n in ("ui-conformance.md", "docs/ui-conformance.md") if (PROJECT / n).exists()), None)
    if rec is None:
        warn("[SCP-14] no conformance record: add ui-conformance.md (project root or docs/) from guides/CONFORMANCE.md")
        return
    ids, versions = policy_index()
    text, name = rec.read_text(), rec.relative_to(PROJECT)
    unknown = sorted({c for c in (f"{a}-{n}" for a, n in CLAUSE.findall(text)) if c not in ids})
    if unknown:
        warn(f"[SCP-14] {name}: clause ID(s) that no policy defines: {', '.join(unknown[:10])}")
    pinned = {f"UI-{a}": int(b) for a, b in re.findall(r"\bUI-(\d+) v(\d+)\b", text)}
    for pol, ver in sorted(versions.items()):
        if pol not in pinned:
            warn(f"[SCP-14] {name}: no pinned version for {pol} (write '{pol} v{ver}' under Pinned versions)")
        elif pinned[pol] < ver:
            warn(f"[SCP-14] {name}: pins {pol} v{pinned[pol]} but the policy is at v{ver}: mark its rows unverified, check them again, then raise the pin")
    col = status_col = ev_col = None
    tests = test_clauses()
    rows = open_rows = 0
    for i, line in enumerate(text.splitlines(), 1):
        if not line.lstrip().startswith("|"):
            col = status_col = ev_col = None   # a table ends at the first line that is not a row
            continue
        cells = [c.strip() for c in line.strip().strip("|").split("|")]
        if col is None:
            low = [c.lower() for c in cells]
            if "clauses" in low:
                col, status_col = low.index("clauses"), (low.index("status") if "status" in low else None)
                ev_col = low.index("evidence") if "evidence" in low else None
            continue
        if set("".join(cells)) <= set("-: "):
            continue   # the separator row
        rows += 1
        if col >= len(cells) or not cited(cells[col]):
            warn(f"[SCP-14] {name}:{i}: the row for '{cells[0]}' cites no clause")
        if status_col is not None and status_col < len(cells) and cells[status_col].lower().startswith(("deviating", "unverified", "not applicable")):
            open_rows += 1
        if (ev_col is not None and status_col is not None and ev_col < len(cells) and status_col < len(cells)
                and cells[status_col].lower().startswith("met") and col < len(cells)):
            tested = sorted(set(cited(cells[col])) & tests)
            if tested and re.sub(r"[.;,]", "", cells[ev_col]).strip().lower() in VAGUE:
                warn(f"[SCP-16] {name}:{i}: the row for '{cells[0]}' is met and cites test clause(s) {', '.join(tested[:5])}, but its evidence names no test or result")
    if rows == 0:
        warn(f"[SCP-14] {name}: no element rows found (each table needs a 'Clauses' column)")
    else:
        note(f"[SCP-14] {name}: {rows} element row(s), {open_rows} deviating, unverified or not applicable")


def check_task_register():
    """UX-2: the product keeps a task register (guides/CONFORMANCE.md); it exists and its rows name a task, a role and a target time."""
    if PROJECT == HANDOFF:
        return
    rec = next((PROJECT / n for n in ("ui-tasks.md", "docs/ui-tasks.md") if (PROJECT / n).exists()), None)
    if rec is None:
        warn("[UX-2] no task register: add ui-tasks.md (project root or docs/) from guides/CONFORMANCE.md")
        return
    name, cols, rows = rec.relative_to(PROJECT), None, 0
    for i, line in enumerate(rec.read_text().splitlines(), 1):
        if not line.lstrip().startswith("|"):
            cols = None
            continue
        cells = [c.strip() for c in line.strip().strip("|").split("|")]
        if cols is None:
            low = [c.lower() for c in cells]
            if "task" in low and "role" in low and any(c.startswith("target") for c in low):
                cols = (low.index("task"), low.index("role"), next(k for k, c in enumerate(low) if c.startswith("target")))
            continue
        if set("".join(cells)) <= set("-: "):
            continue
        rows += 1
        if any(k >= len(cells) or not cells[k] or cells[k] in ("-", "—") for k in cols):
            warn(f"[UX-2] {name}:{i}: the row for '{cells[0]}' lacks a task, a role or a target time (write 'not set' if the owner has not set one)")
    if rows == 0:
        warn(f"[UX-2] {name}: no task rows found (the table needs Task, Role and Target time columns)")
    else:
        note(f"[UX-2] {name}: {rows} key task(s) registered")


SKIP_DIRS = {".git", "node_modules", ".venv", "venv", "Pods", "build", "dist", ".next", ".gradle", "DerivedData"}
SHOT = re.compile(r"screen[ _-]?shot|screen[ _-]?capture|^capture|^shot[-_]|^Simulator Screen", re.I)


def check_screenshots():
    """SCP-15: screenshots from a visual review are temporary and never kept in the project."""
    found = []
    for p in PROJECT.rglob("*"):
        if any(part in SKIP_DIRS for part in p.relative_to(PROJECT).parts) or not p.is_file():
            continue
        if p.suffix.lower() in (".png", ".jpg", ".jpeg", ".webp") and (SHOT.search(p.name) or any(d.lower() in ("screenshots", "screenshot", "captures") for d in p.relative_to(PROJECT).parts[:-1])):
            found.append(str(p.relative_to(PROJECT)))
    if found:
        warn(f"[SCP-15] {len(found)} screenshot file(s) in the project: delete them (they belong outside the repository): {', '.join(found[:5])}{' ...' if len(found) > 5 else ''}")


def detect_web():
    if "--platform" in sys.argv:
        return sys.argv[sys.argv.index("--platform") + 1:][:1] == ["web"]
    return any((PROJECT / n).exists() for n in ("tokens.css", "components.css", "app.css", APP_CSS, "theme.css")) or any(PROJECT.glob("*.html"))


def main():
    web = detect_web()
    load_theme()
    print(f"guard: project  {PROJECT}  ({'web' if web else 'any platform: colour ballpark check'}{', project tokens' if THEME else ''})\n       baseline {BASELINE}\n")
    defs = {}
    if not web and THEME:
        check_theme()
        merged = baseline_defs()
        merged.update(THEME)
        check_contrast(merged)
    if PROJECT == HANDOFF:   # the package checks its own colours, light and dark (ACC-6, FND-15)
        check_contrast(baseline_defs())
        check_dark(baseline_defs(), BASELINE)
    if web:
        check_shared()
        if not errors:
            check_theme()
            defs = token_defs()
            check_css(defs)
            check_token_tiers()
            check_html()
            check_contrast(defs)
            check_dark(defs)
            check_generated()
    check_ballpark(web)
    check_conformance()
    check_task_register()
    check_screenshots()
    if "--strict" in sys.argv:
        errors.extend(f"(strict) {w}" for w in warnings)
        warnings.clear()
    for e in errors:
        print("ERROR  ", e)
    for w in warnings:
        print("warning", w)
    for n in notes:
        print("note   ", n)
    print(f"\n{'FAIL' if errors else 'PASS'}: {len(errors)} error(s), {len(warnings)} warning(s), {len(notes)} note(s)" + (f", {len(defs)} tokens checked" if web else ""))
    return 1 if errors else 0


if __name__ == "__main__":
    sys.exit(main())
