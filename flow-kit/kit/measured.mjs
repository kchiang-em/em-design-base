// The measured part of the browser check (SCP-12), automated: content inside the screen (FND-18), text size and line height (FND-7), label grouping (FND-8),
// target size (ACC-9), and script or loading errors. Run it at every width in widths.mjs.
//
// Limits, stated so a pass is not over-read:
// - Tappable areas extended with a pseudo-element or a transparent overlay cannot be measured from the element's
//   box; such a control is reported. Confirm it by hand and note it in the conformance record.
// - The mouse spacing exception of ACC-9 (a 24-wide circle touching no other target) is applied; overlap of
//   neighbouring tappable areas is reported.
// - Clipping inside a container that is meant to scroll (overflow auto or scroll) is not reported (FND-18 allows it).

const TARGETS = 'button, a[href], input:not([type=hidden]), select, textarea, summary, [role=button], [role=tab], [role=option], [role=checkbox], [role=radio], [role=switch], [role=link], [role=menuitem]';

/**
 * Collect page errors, console errors and failed requests from now on. Call before navigating.
 * `ignore` lists URL patterns that are expected to be missing, each with its reason in `ignored` so the report says so
 * (for example the baseline's own font files, which the package does not ship). Use it sparingly: SCP-10.
 */
export function watchErrors(page, { ignore = [] } = {}) {
  const errors = [];
  errors.ignored = [];
  const skip = (url) => {
    const hit = ignore.find((i) => i.pattern.test(url));
    if (hit && !errors.ignored.includes(hit.reason)) errors.ignored.push(hit.reason);
    return !!hit;
  };
  page.on('pageerror', (e) => errors.push(`script error: ${e.message}`));
  // the console's "Failed to load resource" line duplicates the response check below, which knows the URL
  page.on('console', (m) => { if (m.type() === 'error' && !/^Failed to load resource/.test(m.text())) errors.push(`console error: ${m.text()}`); });
  page.on('requestfailed', (r) => { if (!skip(r.url())) errors.push(`failed to load: ${r.url()}`); });
  page.on('response', (r) => { if (r.status() >= 400 && !skip(r.url())) errors.push(`HTTP ${r.status()}: ${r.url()}`); });
  return errors;
}

/** Measure the current screen. `touch` decides the target size (ACC-9: by the input, not the width). */
export async function measure(page, { touch, label = '' } = {}) {
  const m = await page.evaluate(({ touch, TARGETS }) => {
    const de = document.documentElement;
    const vw = de.clientWidth;
    const desc = (el) => {
      const t = (el.getAttribute('aria-label') || el.innerText || el.value || '').replace(/\s+/g, ' ').trim().slice(0, 40);
      return `${el.tagName.toLowerCase()}${el.id ? '#' + el.id : ''}${t ? ` "${t}"` : ''}`;
    };
    const shown = (el) => {
      const cs = getComputedStyle(el);
      if (cs.display === 'none' || cs.visibility === 'hidden' || Number(cs.opacity) === 0) return false;
      const r = el.getBoundingClientRect();
      return r.width > 1 && r.height > 1;
    };
    const inScroller = (el) => {
      for (let p = el.parentElement; p && p !== document.body; p = p.parentElement) {
        const o = getComputedStyle(p).overflowX;
        if (o === 'auto' || o === 'scroll') return true;
      }
      return false;
    };
    const out = { sideways: de.scrollWidth > vw + 1, outside: [], smallText: [], smallTargets: [], overlaps: [] };
    for (const el of document.body.querySelectorAll('*')) {
      if (!shown(el)) continue;
      const r = el.getBoundingClientRect();
      if ((r.right > vw + 1 || r.left < -1) && !inScroller(el)) out.outside.push(desc(el));
      const ownText = [...el.childNodes].some((n) => n.nodeType === 3 && n.textContent.trim());
      const fs = parseFloat(getComputedStyle(el).fontSize);
      if (ownText && fs < 13) out.smallText.push(`${desc(el)} at ${fs}px`);
    }
    const min = touch ? 44 : 24;
    const targets = [...document.querySelectorAll(TARGETS)].filter(shown).filter((el) => {
      // a link inside a sentence is exempt (WCAG 2.5.8)
      if (el.tagName === 'A' && el.parentElement && /^(P|LI|SPAN|TD)$/.test(el.parentElement.tagName)) {
        const sib = [...el.parentElement.childNodes].some((n) => n !== el && n.nodeType === 3 && n.textContent.trim());
        if (sib) return false;
      }
      return !el.closest('label') || el.tagName !== 'INPUT' || !['checkbox', 'radio'].includes(el.type);
    });
    const boxes = targets.map((el) => ({ el, r: el.getBoundingClientRect() }));
    // the part of a target a user can reach: its box clipped by every scrolling or clipping ancestor. A target that is
    // scrolled partly out of its container does not cover what sits beside that container (a fixed bar, for example).
    const visible = (el) => {
      const r = el.getBoundingClientRect();
      const v = { left: r.left, top: r.top, right: r.right, bottom: r.bottom };
      for (let p = el.parentElement; p && p !== document.documentElement; p = p.parentElement) {
        const cs = getComputedStyle(p);
        if (cs.overflowX === 'visible' && cs.overflowY === 'visible') continue;
        const c = p.getBoundingClientRect();
        if (cs.overflowX !== 'visible') { v.left = Math.max(v.left, c.left); v.right = Math.min(v.right, c.right); }
        if (cs.overflowY !== 'visible') { v.top = Math.max(v.top, c.top); v.bottom = Math.min(v.bottom, c.bottom); }
      }
      return v;
    };
    for (const b of boxes) b.v = visible(b.el);
    for (const { el, r } of boxes) {
      if (r.width >= min && r.height >= min) continue;
      if (!touch) {
        // spacing exception: a 24-wide circle on the centre touches no other target
        const cx = r.left + r.width / 2, cy = r.top + r.height / 2;
        const clear = boxes.every((o) => o.el === el || o.el.contains(el) || el.contains(o.el) ||
          Math.hypot(Math.max(o.r.left - cx, 0, cx - o.r.right), Math.max(o.r.top - cy, 0, cy - o.r.bottom)) >= 12);
        if (clear) continue;
      }
      out.smallTargets.push(`${desc(el)} ${Math.round(r.width)}×${Math.round(r.height)}`);
    }
    for (let i = 0; i < boxes.length; i++) for (let j = i + 1; j < boxes.length; j++) {
      const a = boxes[i], b = boxes[j];
      if (a.el.contains(b.el) || b.el.contains(a.el)) continue;
      if (a.v.left < b.v.right - 0.5 && b.v.left < a.v.right - 0.5 && a.v.top < b.v.bottom - 0.5 && b.v.top < a.v.bottom - 0.5)
        out.overlaps.push(`${desc(a.el)} and ${desc(b.el)}`);
    }
    // an icon in an icon-only control (a rail item, a close button, a row action) is centred in it (FND-12)
    out.iconOff = [];
    for (const el of document.body.querySelectorAll('button, a[href], [role="button"], [role="tab"], summary')) {
      if (!shown(el) || el.closest('svg')) continue;
      const kids = [...el.children].filter(shown);
      const svg = kids.find((c) => c.tagName === 'svg');
      if (!svg || kids.length !== 1) continue;
      if ([...el.childNodes].some((n) => n.nodeType === 3 && n.textContent.trim())) continue;
      const r = el.getBoundingClientRect(), s = svg.getBoundingClientRect();
      if (r.width < s.width + 4 || r.height < s.height + 4) continue; // not a box around the icon
      const dx = s.left + s.width / 2 - (r.left + r.width / 2), dy = s.top + s.height / 2 - (r.top + r.height / 2);
      if (Math.abs(dx) > 1 || Math.abs(dy) > 1) out.iconOff.push(`${desc(el)} (${Math.round(dx * 10) / 10}px across, ${Math.round(dy * 10) / 10}px down)`);
    }
    // the same for an icon in a tile that is not a control: a kind tile, an avatar, a stat card's icon tile (FND-12, LAY-5)
    for (const el of document.body.querySelectorAll('.kind-tile, [class*="kind-tile--"], .avatar, .stat-card__icon, .profile__avatar, [data-icon-tile]')) {
      if (!shown(el)) continue;
      const kids = [...el.children].filter(shown);
      if (kids.length !== 1 || kids[0].tagName !== 'svg' || [...el.childNodes].some((n) => n.nodeType === 3 && n.textContent.trim())) continue;
      const r = el.getBoundingClientRect(), s = kids[0].getBoundingClientRect();
      const dx = s.left + s.width / 2 - (r.left + r.width / 2), dy = s.top + s.height / 2 - (r.top + r.height / 2);
      if (Math.abs(dx) > 1 || Math.abs(dy) > 1) out.iconOff.push(`${desc(el)} tile (${Math.round(dx * 10) / 10}px across, ${Math.round(dy * 10) / 10}px down)`);
    }
    // the shell (CMP-22, FND-16, UX-13): one account control in view, every tab label within its tab, and a help contact the
    // page carries is in view at every width
    out.shell = !!document.querySelector('.app-shell');
    out.accounts = [...document.querySelectorAll('.top-bar__account .account-btn, .sidebar .profile, [data-account]')].filter(shown).length;
    out.tabCut = [...document.querySelectorAll('.sidebar .nav-label, .sidebar .profile__tab-label')].filter((l) => {
      if (!shown(l)) return false;
      const r = l.getBoundingClientRect(), tab = l.closest('.nav-item, .profile')?.getBoundingClientRect(), lh = parseFloat(getComputedStyle(l).lineHeight) || parseFloat(getComputedStyle(l).fontSize) * 1.3;
      return l.scrollWidth > l.clientWidth + 1 || (tab && (r.right > tab.right + 1 || r.left < tab.left - 1)) || r.height > lh * 1.6;   // cut, running past its tab, or broken onto a second line
    }).map((l) => l.textContent.trim());
    const help = document.querySelector('.help-chip');
    out.helpHidden = !!help && !shown(help);
    // line height (FND-7): no text at the default 'normal', a paragraph or list item at 1.5 or more, and a heading, label or
    // button no looser than its step (1.25, 1.3)
    out.leadingNormal = []; out.leadingTight = []; out.leadingLoose = [];
    for (const el of document.body.querySelectorAll('*')) {
      if (!shown(el) || ![...el.childNodes].some((n) => n.nodeType === 3 && n.textContent.trim())) continue;
      const cs = getComputedStyle(el);
      if (cs.lineHeight === 'normal') out.leadingNormal.push(desc(el));
      else if (el.matches('p, li') && parseFloat(cs.lineHeight) / parseFloat(cs.fontSize) < 1.49) out.leadingTight.push(desc(el));
      else if (el.matches('h1, h2, h3, h4, label, .label, button') && parseFloat(cs.lineHeight) / parseFloat(cs.fontSize) > 1.31) out.leadingLoose.push(desc(el));   // a heading 1.25, a label or button 1.3
    }
    // grouping (FND-8): a label above its field is at most half as far from it as from the field above it
    out.labelFar = [];
    const CONTROL = 'input, select, textarea, .field, .dd, .ms, .pw-wrap, [role="combobox"], [role="listbox"]';
    for (const lab of document.querySelectorAll('label, .label')) {
      if (!shown(lab)) continue;
      const next = lab.nextElementSibling;
      const ctl = lab.control || (lab.htmlFor && document.getElementById(lab.htmlFor)) || (next && next.matches(CONTROL) ? next : null);
      if (!ctl || !shown(ctl) || lab.contains(ctl)) continue;
      const lr = lab.getBoundingClientRect(), cr = ctl.getBoundingClientRect();
      if (cr.top < lr.bottom - 1) continue;   // beside its field, not above it
      let g = lab, prev = null;   // the element above: the label's previous shown sibling, or its wrapper's
      while (g && g !== document.body) {
        prev = g.previousElementSibling;
        while (prev && !shown(prev)) prev = prev.previousElementSibling;
        if (prev) break;
        g = g.parentElement;
      }
      if (!prev || !(prev.matches(CONTROL) || prev.querySelector(CONTROL))) continue;   // only a field under another field
      const pr = prev.getBoundingClientRect();
      if (pr.bottom > lr.top + 1) continue;   // not above the label
      const gap = cr.top - lr.bottom, above = lr.top - pr.bottom;
      if (gap * 2 > above + 0.5) out.labelFar.push(`${desc(lab)} (${Math.round(gap)} to its field, ${Math.round(above)} to the field above)`);
    }
    return out;
  }, { touch, TARGETS });
  const at = label ? ` at ${label}` : '';
  const list = (a) => a.slice(0, 5).join(', ') + (a.length > 5 ? ` and ${a.length - 5} more` : '');
  return [
    { clause: 'FND-18', name: `content stays inside the screen${at}`, pass: !m.sideways && !m.outside.length,
      detail: m.sideways || m.outside.length ? `${m.sideways ? 'the screen scrolls sideways; ' : ''}${m.outside.length ? `outside: ${list(m.outside)}` : ''}` : 'no sideways scroll, nothing outside' },
    { clause: 'FND-7', name: `no text under 13${at}`, pass: !m.smallText.length, detail: m.smallText.length ? list(m.smallText) : 'all text 13 or larger' },
    { clause: 'FND-7', name: `line height set on purpose${at}`, pass: !m.leadingNormal.length && !m.leadingTight.length && !m.leadingLoose.length,
      detail: m.leadingNormal.length || m.leadingTight.length || m.leadingLoose.length ? `${m.leadingNormal.length ? `at the default: ${list(m.leadingNormal)}; ` : ''}${m.leadingTight.length ? `running text under 1.5: ${list(m.leadingTight)}; ` : ''}${m.leadingLoose.length ? `headings, labels or buttons looser than 1.3: ${list(m.leadingLoose)}` : ''}` : 'every text has a set line height: running text 1.5 or more, headings, labels and buttons 1.3 or less' },
    { clause: 'FND-8', name: `labels sit closest to their own fields${at}`, pass: !m.labelFar.length,
      detail: m.labelFar.length ? `too far: ${list(m.labelFar)}` : 'each label is at most half as far from its field as from the field above' },
    { clause: 'ACC-9', name: `target size (${touch ? 'touch 44' : 'mouse 24'})${at}`, pass: !m.smallTargets.length && !m.overlaps.length,
      detail: m.smallTargets.length || m.overlaps.length ? `${m.smallTargets.length ? `too small: ${list(m.smallTargets)}` : ''}${m.overlaps.length ? ` overlapping: ${list(m.overlaps)}` : ''}`.trim() : 'every target large enough, none overlapping' },
    { clause: 'CMP-22', name: `one account control in view${at}`, pass: !m.shell || m.accounts === 1, detail: !m.shell ? 'no app shell on this page' : m.accounts === 1 ? 'one' : `${m.accounts} account controls in view` },
    { clause: 'FND-16', name: `navigation labels fit their tabs${at}`, pass: !m.tabCut.length, detail: m.tabCut.length ? `cut: ${list(m.tabCut)}` : 'every label fits' },
    { clause: 'UX-13', name: `the help contact is in view${at}`, pass: !m.helpHidden, detail: m.helpHidden ? 'the page carries a help contact that is hidden at this width' : 'in view, or the page has none' },
    { clause: 'FND-12', name: `icons centred in their controls and tiles${at}`, pass: !m.iconOff.length,
      detail: m.iconOff.length ? `off-centre: ${list(m.iconOff)}` : 'every icon-only control and icon tile has its icon centred' },
  ];
}

/**
 * FND-15: the dark theme changes the values of roles and nothing else. Every control keeps the same borders, rings, edges,
 * shadows, outline, fill and size in both themes, in each state (colours may differ). `setTheme(page, 'light' | 'dark')`
 * switches the product's theme (default: the data-theme attribute on the root element). Animated controls are skipped.
 */
export async function themeParity(page, { setTheme, label = '', states = ['default', 'hover', 'focus'] } = {}) {
  const set = setTheme || ((p, t) => p.evaluate((t) => (t === 'dark' ? document.documentElement.setAttribute('data-theme', 'dark') : document.documentElement.removeAttribute('data-theme')), t));
  await set(page, 'light');
  const kinds = await page.evaluate(() => {
    const seen = new Set(), out = [];
    document.querySelectorAll('button, a[href], select, input:not([type=hidden]), [role="button"], [role="tab"]').forEach((el, i) => {
      const cs = getComputedStyle(el);
      if (!el.getBoundingClientRect().width || cs.visibility === 'hidden' || cs.display === 'none' || cs.animationName !== 'none') return;
      const k = el.tagName.toLowerCase() + '.' + [...el.classList].sort().join('.') + (el.getAttribute('aria-pressed') === 'true' ? '[pressed]' : '') + (el.getAttribute('aria-current') ? '[current]' : '') + (el.disabled ? '[disabled]' : '');
      if (!seen.has(k)) { seen.add(k); el.setAttribute('data-flowkit-par', String(i)); out.push([k, i]); }
    });
    return out;
  });
  // wait for transitions in flight (a focus ring fades in over 150ms); animations that never end are not waited for
  const settle = () => page.evaluate(async () => { await Promise.all(document.getAnimations().filter((a) => a.effect && a.effect.getComputedTiming().iterations !== Infinity).map((a) => a.finished.catch(() => {}))); });
  const read = (loc) => loc.evaluate((el) => {
    const cs = getComputedStyle(el);
    const cx = document.createElement('canvas').getContext('2d', { willReadFrequently: true });
    cx.canvas.width = cx.canvas.height = 1;
    const alpha = (c) => { cx.clearRect(0, 0, 1, 1); cx.fillStyle = 'rgba(0,0,0,0)'; cx.fillStyle = c; cx.fillRect(0, 0, 1, 1); return cx.getImageData(0, 0, 1, 1).data[3] / 255; };
    const layers = (cs.boxShadow === 'none' ? [] : cs.boxShadow.split(/,(?![^(]*\))/)).map((l) => ({ inset: /inset/.test(l), nums: (l.replace(/(rgba?|color)\([^)]*\)/, '').match(/-?[\d.]+px/g) || []).join(' '), a: alpha((l.match(/(rgba?|color)\([^)]*\)/) || ['transparent'])[0]) }))
      .filter((l) => l.a > 0.04).map((l) => `${l.inset ? 'inset ' : ''}${l.nums}`);
    const sides = ['Top', 'Right', 'Bottom', 'Left'].map((s) => `${cs['border' + s + 'Width']}${cs['border' + s + 'Style'] === 'none' ? ' none' : ''}`).join(' ');
    return { shadow: layers.join(' | ') || 'none', border: sides, 'border painted': alpha(cs.borderTopColor) > 0.04 && parseFloat(cs.borderTopWidth) > 0 ? 'yes' : 'no', fill: alpha(cs.backgroundColor) > 0.04 ? 'yes' : 'no',
      outline: cs.outlineStyle === 'none' || parseFloat(cs.outlineWidth) === 0 ? 'none' : `${cs.outlineWidth} ${cs.outlineStyle}`, radius: cs.borderTopLeftRadius, size: `${Math.round(parseFloat(cs.width))}x${Math.round(parseFloat(cs.height))}`,
      weight: cs.fontWeight, underline: cs.textDecorationLine, blur: cs.backdropFilter === 'none' ? 'none' : 'blur', opacity: cs.opacity };
  });
  const sig = { light: {}, dark: {} };
  for (const theme of ['light', 'dark']) {
    await set(page, theme);
    await page.waitForTimeout(120);
    await settle();
    for (const [k, i] of kinds) {
      const loc = page.locator(`[data-flowkit-par="${i}"]`);
      sig[theme][k] = { default: await read(loc) };
      if (states.includes('hover')) { try { await loc.hover({ timeout: 1000, force: true }); await page.waitForTimeout(60); await settle(); sig[theme][k].hover = await read(loc); } catch { /* not hoverable */ } await page.mouse.move(0, 0); }
      if (states.includes('focus')) { try { await page.keyboard.press('Tab'); await loc.focus(); await page.waitForTimeout(60); await settle(); sig[theme][k].focus = await read(loc); } catch { /* not focusable */ } await page.evaluate(() => document.activeElement && document.activeElement.blur()); }
    }
  }
  await set(page, 'light');
  const diffs = [];
  for (const [k] of kinds) for (const st of states) {
    const a = sig.light[k]?.[st], d = sig.dark[k]?.[st];
    if (!a || !d) continue;
    for (const p of Object.keys(a)) if (a[p] !== d[p]) diffs.push(`${k} [${st}] ${p}: light "${a[p]}", dark "${d[p]}"`);
  }
  const list = (a) => a.slice(0, 4).join('; ') + (a.length > 4 ? ` and ${a.length - 4} more` : '');
  return { clause: 'FND-15', name: `the dark theme changes only values${label ? ` at ${label}` : ''}`, pass: !diffs.length,
    detail: diffs.length ? `different in the dark theme: ${list(diffs)}` : `${kinds.length} kinds of control keep the same structure in both themes` };
}

/** Turn collected errors into a result (SCP-12: no script errors and every file loads). */
export function errorsResult(errors, label = '') {
  const ignored = errors.ignored?.length ? ` (ignored: ${errors.ignored.join('; ')})` : '';
  return { clause: 'SCP-12', name: `no script or loading errors${label ? ` at ${label}` : ''}`, pass: !errors.length,
    detail: (errors.length ? errors.slice(0, 5).join('; ') : 'none') + ignored };
}
