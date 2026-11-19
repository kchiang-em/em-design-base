#!/usr/bin/env python3
"""Regenerate the token files from tokens.css. Works in two layouts, found from where this file sits.

In the design baseline (tools/ next to web/ and tokens/):
  python3 design-baseline/tools/export_tokens.py          # rewrite design-baseline/tokens/
  python3 design-baseline/tools/export_tokens.py --check  # fail if the files are out of date, or a breakpoint token drifts
In a product (this file copied next to the product's tokens.css and components.css; the guard checks the output is current):
  python3 export_tokens.py                                # writes design-tokens.json and DESIGN-TOKENS.md beside it

tokens.css is the source of truth. design-tokens.json
(every token with its type, alias and resolved value, for any platform) and DESIGN-TOKENS.md (the same,
readable) are generated from it. Never edit them by hand; change tokens.css and rerun.

Tiers, in the order they appear in tokens.css:
  palette    the official EncoreMed colours (--em-*)
  semantic   roles built from the palette: neutrals, text, brand, accent, status, type, spacing, radius, shadow
  component  per-control tokens for buttons, fields, dropdowns, pagination, etc.
A product's own tokens live in its app-tokens file and are not part of the baseline.
Standard library only.
"""
import json
import re
import sys
from pathlib import Path

HERE = Path(__file__).resolve().parent
if (HERE / "tokens.css").exists():          # product layout: everything in one folder
    WEB = OUT = HERE
else:                                        # baseline layout: tools/, web/, tokens/
    WEB = HERE.parent / "web"
    OUT = HERE.parent / "tokens"

SRC = (WEB / "tokens.css").read_text()
DARK_SRC = (WEB / "tokens-dark.css").read_text() if (WEB / "tokens-dark.css").exists() else ""   # optional dark theme (FND-15)
CSS = (WEB / "components.css").read_text()

DECL = re.compile(r"^\s*(--[\w-]+):\s*(.*?);\s*(?:/\*\s*(.*?)\s*\*/)?\s*$")
COMMENT = re.compile(r"^\s*/\*\s*(.*?)\s*\*/\s*$")
REF = re.compile(r"var\(--([\w-]+)\)")
TIERS = ("palette", "semantic", "component")

order = []          # (tier, group) in file order
raw = {}            # name -> (tier, group, value, description)
tier, group = "semantic", "general"
for line in SRC.splitlines():
    if "Official EncoreMed palette" in line:
        tier, group = "palette", "Official palette"
        continue
    if "Semantic tokens" in line:
        tier, group = "semantic", "Colour: neutrals, text, brand, status"
        continue
    if "COMPONENT TOKENS" in line:
        tier, group = "component", "general"
        continue
    m = DECL.match(line)
    if m:
        name, value, desc = m.group(1)[2:], m.group(2).strip(), (m.group(3) or "").strip()
        raw[name] = (tier, group, value, desc)
        if (tier, group) not in order:
            order.append((tier, group))
        continue
    c = COMMENT.match(line)
    if c and not c.group(1).startswith("="):
        label = c.group(1).strip("- ").strip()
        if label:
            group = label


def resolve(value, seen=()):
    def sub(m):
        n = m.group(1)
        if n in seen or n not in raw:
            return m.group(0)
        return resolve(raw[n][2], seen + (n,))
    return REF.sub(sub, value)


def kind(name, resolved):
    v = resolved.strip()
    if re.match(r"^(#[0-9a-fA-F]{3,8}|rgb\(|color-mix\()", v):
        return "color"
    if name.startswith(("shadow", "focus-ring", "pressed-ring")) or (
            re.match(r"^(inset\s+)?-?\d+(px)?\s+-?\d+(px)?\s", v) and re.search(r"#|rgb|color-mix|hsl", v)):
        return "shadow"
    if name.startswith("font-"):
        return "fontFamily"
    if name.startswith("weight-"):
        return "fontWeight"
    if re.fullmatch(r"-?\d+(\.\d+)?(px|rem|em|%)", v):
        return "dimension"
    if re.fullmatch(r"-?\d*\.?\d+", v):
        return "number"
    if re.fullmatch(r"-?\d+(\.\d+)?ms", v):
        return "duration"
    return "other"


def alias(value):
    return REF.sub(lambda m: "{" + m.group(1) + "}", value)


def media_blocks(css):
    """Yield (max-width with its unit, block body) for every @media or @container (max-width: N) block, using brace matching.
    Breakpoints are in em (media) or rem (container) so they follow the user's text size (FND-14)."""
    for m in re.finditer(r"@(?:media|container \w+) \(max-width: ([\d.]+(?:px|em|rem))\)\s*\{", css):
        depth, k = 1, m.end()
        while depth and k < len(css):
            depth += {"{": 1, "}": -1}.get(css[k], 0)
            k += 1
        yield m.group(1), css[m.end():k - 1]


# Breakpoint tokens document the media queries (which cannot use custom properties): they must match components.css.
errors = []
for name, needle in (("pager-compact-breakpoint", ".pager__btn--nav span"), ("phone-breakpoint", "FND-16 phone layout"),
                     ("content-compact-breakpoint", ".top-bar__tools { min-width: 0; flex-wrap: wrap; }")):
    if name not in raw:
        continue
    found = [w for w, body in media_blocks(CSS) if needle in body]
    tok = raw[name][2]
    if not found or found[0] != tok:
        errors.append(f"--{name} ({tok}) does not match its query in components.css ({found[0] if found else 'not found'})")

out = {"$description": "EncoreMed design tokens, generated from design-baseline/web/tokens.css by tools/export_tokens.py. Aliases use {token-name}.",
       **{t: {} for t in TIERS}}
for name, (t, g, value, desc) in raw.items():
    res = resolve(value)
    entry = {"$value": alias(value), "$type": kind(name, res), "$group": g}
    if res != value:
        entry["$resolved"] = res
    if desc:
        entry["$description"] = desc
    out[t][name] = entry
dark = {}           # name -> (value, description): the dark theme's overrides, in file order
for line in DARK_SRC.splitlines():
    m = DECL.match(line)
    if m:
        dark[m.group(1)[2:]] = (m.group(2).strip(), (m.group(3) or "").strip())
if dark:
    out["dark"] = {"$description": "Dark theme overrides (FND-15), from web/tokens-dark.css: they replace the token of the same name when the root element has data-theme=\"dark\"."}
    for name, (value, desc) in dark.items():
        entry = {"$value": alias(value), "$type": kind(name, value)}
        if desc:
            entry["$description"] = desc
        out["dark"][name] = entry
json_text = json.dumps(out, indent=2, ensure_ascii=False) + "\n"


def table(rows):
    lines = ["| Token | Value | Resolves to |", "|---|---|---|"]
    for name, value, res, desc in rows:
        shown = f"`{value}`" + (f" <br><sub>{desc}</sub>" if desc else "")
        lines.append(f"| `--{name}` | {shown} | {f'`{res}`' if res != value else ''} |")
    return "\n".join(lines)


md = ["# Design tokens",
      "",
      "> Generated from `web/tokens.css` by `tools/export_tokens.py`. Do not edit by hand: change `tokens.css` and regenerate.",
      "> Machine-readable copy: `design-tokens.json` (aliases written as `{token-name}`, for generating platform constants or importing into design tools).",
      "",
      "## How the tokens are layered",
      "",
      "| Tier | What it holds | Who uses it |",
      "|---|---|---|",
      "| **Palette** | The official EncoreMed colours (`--em-*`), as colour codes (FND-1). | Only the semantic tier. |",
      "| **Semantic** | Roles built from the palette: neutrals, text, brand, accent, status, type, spacing, radius, shadow. | Component tokens, and layout rules. |",
      "| **Component** | Sizes, colours and states for each control: buttons, fields, dropdowns, pagination, checkbox, toggle, sidebar nav. | Component rules (`components.css`). New components should start here. |",
      "| **App** (not listed here) | A product's own tokens and overrides, including a client's colours, in its `app-tokens.css` or `app-tokens.json` (THM-1). | That product only. |",
      "",
      "## Rules for new components",
      "",
      "1. **No raw colours or pixel heights in a rule.** Use a component token; if none fits, add one to the component tier first.",
      "2. **Heights come from the control size scale** (`--control-h-sm` 32, `-md` 36, `-lg` 40, `-xl` 44, `-2xl` 48 px). Do not invent other heights.",
      "3. **Every control has the same states:** default, hover, pressed (mint-teal, `--pressed-*`, ACC-3), disabled, and keyboard focus (`--focus-ring`).",
      "4. **Text colour contrast:** body and secondary text must stay at 4.5:1 or better on their background. The green and mint palette colours are for fills, dots and icons, not text.",
      "5. **Name tokens** `--{component}-{variant?}-{property}-{state?}` (for example `--btn-primary-bg-hover`).",
      ""]
titles = {"palette": "Palette tokens", "semantic": "Semantic tokens", "component": "Component tokens"}
for t in TIERS:
    md += [f"## {titles[t]}", ""]
    for (tt, g) in order:
        rows = [(n, v, resolve(v), d) for n, (t2, g2, v, d) in raw.items() if tt == t and t2 == t and g2 == g]
        if rows:
            md += [f"### {g[0].upper() + g[1:] if g == g.lower() else g}", "", table(rows), ""]
if dark:
    md += ["## Dark theme overrides", "",
           "From `web/tokens-dark.css` (FND-15). Each replaces the token of the same name when the root element has `data-theme=\"dark\"`; every other token keeps its value.", "",
           "| Token | Light | Dark |", "|---|---|---|"]
    md += [f"| `--{n}` | {f'`{resolve(raw[n][2])}`' if n in raw else ''} | `{v}` |" for n, (v, d) in dark.items()]
    md += [""]
md_text = "\n".join(md)

files = {OUT / "design-tokens.json": json_text, OUT / "DESIGN-TOKENS.md": md_text}
counts = {t: len(out[t]) for t in TIERS}
if "--check" in sys.argv:
    stale = [str(p) for p, text in files.items() if not p.exists() or p.read_text() != text]
    for p in stale:
        errors.append(f"{p} is out of date: run python3 tools/export_tokens.py")
    policy = HERE.parent / "policy"
    if policy.is_dir():   # baseline layout: a colour code written in a policy must be a token value
        known = {h.lower() for h in re.findall(r"#[0-9a-fA-F]{6}\b", SRC + DARK_SRC)}
        for f in sorted(policy.glob("UI-*.md")):
            for h in sorted({h.lower() for h in re.findall(r"#[0-9a-fA-F]{6}\b", f.read_text())} - known):
                errors.append(f"{f.name}: colour {h} is not a value in tokens.css (SCP-7: the policy and the tokens must agree)")
    if errors:
        sys.exit("\n".join(errors))
    print(f"ok: design tokens up to date ({sum(counts.values())} tokens)")
else:
    if errors:
        sys.exit("\n".join(errors))
    for p, text in files.items():
        p.write_text(text)
    print("wrote", ", ".join(str(p) for p in files), counts, "| total", sum(counts.values()))
