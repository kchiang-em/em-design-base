// Layout plan checks: what the browser can measure of FND-21 (use of the screen) and UX-17 (the layout plan).
// Added with UI-2 version 11 and UI-7 version 5, approved by the policy owner on 17 Nov 2026.
//
// The built screen marks each element of its layout plan (UX-17):
//   data-lp="always"   always in view: on the first screen, and still there when everything is scrolled
//   data-lp="first"    first screen: on the first screen when the screen opens (at least 24 of it, for a part larger than its space)
//   data-lp="tap"      one tap away (not measured here; the mark says the element is in the plan)
//   data-lp-safety="<rule>"   the element carries a safety rule: it must be "always" or "first", and the rule is named
//                             (more than one rule: their IDs with a space between them)
//   data-lp-main              the screen's main action (UX-6), on each place it is drawn in; one of them is shown at each size
//   data-lp-zone="main"       the main zone of the screen (the part that holds the work items), where a pattern does not name it
//   data-lp-name="<words>"    what the element is, for the report
//   data-lp-notice="<rule>"   a short notice of a safety element (its name and count, a link that leads to it in one step),
//                             for a screen size where the element itself cannot be on the first screen
// Each function returns results of the kit's shape, { clause, name, pass, detail }, and never throws on a failing screen.
// A screen with no marks is reported as skipped (pass === null), never as a pass; where the screen must have a plan
// (UX-17 is Must for a screen that carries a safety rule or belongs to a key task) pass `required: true` and it fails.
// Nothing here names a product or a screen: the product passes its own selectors.

const ok = (clause, name, pass, detail) => ({ clause, name, pass: pass === null ? null : !!pass, detail });

/**
 * The reference screen of FND-21 where a product names none: 1366 by 625 logical pixels, about what a browser window
 * filling a 1366 by 768 screen leaves the page (the taskbar and the browser's own bars take the rest).
 * It is separate from WIDTHS (SCP-12): the widths ask "does it fit", the reference screen asks "is the first screen used".
 */
export const REFERENCE_SCREEN = { label: 'reference screen 1366 by 625', width: 1366, height: 625, touch: false };

/** Where layoutPlan looks for the main zone of a screen: the mark, or the class of the work screen pattern (CMP-49). */
export const MAIN_ZONE = '[data-lp-zone="main"], .work-screen__main';

/**
 * FND-21 "Every size" is promised for every page area from 320 wide and 568 high, not only at the four widths of the
 * browser check. These sizes sample it between them [ASM]: a common small phone, each side of the widths where a frame
 * usually changes (768, 1,100), a tablet on its side, a 1280 by 720 laptop, a short laptop window, and a large desktop. A product whose frame
 * changes at other widths passes its own.
 */
export const BETWEEN_SIZES = [
  { label: 'phone 360', width: 360, height: 640, touch: true },
  { label: 'under 768', width: 767, height: 1024, touch: true },
  { label: 'tablet 768', width: 768, height: 1024, touch: true },
  { label: 'tablet on its side 1024', width: 1024, height: 768, touch: true },
  { label: 'under 1,100', width: 1099, height: 625, touch: false },
  { label: 'at 1,100', width: 1100, height: 625, touch: false },
  { label: 'tablet on its side 1180', width: 1180, height: 820, touch: true },
  { label: 'laptop 1280', width: 1280, height: 625, touch: false },
  { label: 'short laptop 1366 by 568', width: 1366, height: 568, touch: false },
  { label: 'desktop 1920', width: 1920, height: 1080, touch: false },
];

/** What the page reports; runs in the browser. */
function probe({ root, screen, ignore, gap, line, mode = '', items = [], zone = '', index = 0 }) {
  const box = document.querySelector(root) || document.body;
  const frame = (screen && document.querySelector(screen)) || box;
  const skip = (e) => ignore.some((s) => e.closest(s));
  const vw = innerWidth, vh = innerHeight;
  const nameOf = (e) => e.getAttribute('data-lp-name') || (e.getAttribute('aria-label') || e.textContent || e.tagName).trim().replace(/\s+/g, ' ').slice(0, 60);
  const clippers = (e) => {
    const out = [];
    for (let p = e.parentElement; p; p = p.parentElement) {
      const cs = getComputedStyle(p);
      if (cs.overflowX !== 'visible' || cs.overflowY !== 'visible') out.push(p);
    }
    return out;
  };
  // Wholly in view: inside the viewport, inside every ancestor that clips, and not covered at its centre.
  const whole = (e) => {
    const c = e.getBoundingClientRect();
    if (c.width < 1 || c.height < 1 || getComputedStyle(e).visibility === 'hidden') return 'not shown';
    if (c.top < -1 || c.left < -1 || c.bottom > vh + 1 || c.right > vw + 1) return `outside the screen (top ${Math.round(c.top)}, bottom ${Math.round(c.bottom)} of ${vh})`;
    for (const p of clippers(e)) {
      const r = p.getBoundingClientRect();
      if (c.top < r.top - 1 || c.bottom > r.bottom + 1 || c.left < r.left - 1 || c.right > r.right + 1) return 'cut off by a scrolling part';
    }
    const hit = document.elementFromPoint(c.left + c.width / 2, c.top + c.height / 2);
    if (hit && !e.contains(hit) && !hit.contains(e)) return 'covered by another element';
    return '';
  };
  // On the first screen when the screen opens: wholly, or, for a part larger than its space (a list, a grid that opens at
  // what is current), at least 24 of it in view, inside the viewport and inside every scrolling part that holds it.
  const begins = (e) => {
    const c = e.getBoundingClientRect();
    if (c.width < 1 || c.height < 1 || getComputedStyle(e).visibility === 'hidden') return 'not shown';
    let top = Math.max(c.top, 0), bottom = Math.min(c.bottom, vh), left = Math.max(c.left, 0), right = Math.min(c.right, vw);
    for (const p of clippers(e)) {
      const r = p.getBoundingClientRect();
      top = Math.max(top, r.top); bottom = Math.min(bottom, r.bottom); left = Math.max(left, r.left); right = Math.min(right, r.right);
    }
    if (bottom - top < Math.min(24, c.height) - 1 || right - left < Math.min(24, c.width) - 1)
      return `not on the first screen (top ${Math.round(c.top)}, bottom ${Math.round(c.bottom)} of ${vh}; ${Math.max(0, Math.round(bottom - top))} of it in view)`;
    // the part in view is not under a bar held over the page (a tab bar at the foot of a phone, a banner): look 12 into it
    const hit = document.elementFromPoint((left + right) / 2, top + Math.min(12, (bottom - top) / 2));
    if (hit && !e.contains(hit) && !hit.contains(e)) return 'the part of it on the first screen is covered by another element';
    return '';
  };

  const marks = [...document.querySelectorAll('[data-lp]')].filter((e) => !skip(e));
  const cls = (e) => e.getAttribute('data-lp');
  const rulesOf = (e, attr = 'data-lp-safety') => (e.getAttribute(attr) || '').trim().split(/\s+/).filter(Boolean);
  const always = marks.filter((e) => cls(e) === 'always');
  // Before and after a step of the product (a filter, a search, a sort, a collapsed part): what was always in view is
  // remembered, then looked for again. An element the step replaced is found by its data-lp-name; one that is gone is lost.
  const shown = (sel) => [...document.querySelectorAll(sel)].filter((e) => { const c = e.getBoundingClientRect(); return !skip(e) && c.width >= 1 && c.height >= 1 && getComputedStyle(e).visibility !== 'hidden'; }).length;
  // At any size: every safety element is on the first screen when the screen opens, or a notice of it is wholly in view
  // and leads to it in one step: the notice is, holds or sits in a link to the element (or to a part that holds it).
  const leadsTo = (n, e) => {
    const link = n.closest('a[href^="#"]') || n.querySelector('a[href^="#"]');
    const to = link && document.getElementById(decodeURIComponent(link.getAttribute('href').slice(1)));
    return !!to && (to === e || to.contains(e) || e.contains(to));
  };
  if (mode === 'safety') {
    const safe = [...document.querySelectorAll('[data-lp-safety]')].filter((e) => !skip(e));
    const notices = [...document.querySelectorAll('[data-lp-notice]')].filter((e) => !skip(e));
    const bad = [];
    let byNotice = 0;
    for (const e of safe) {
      const why = begins(e);
      if (!why) continue;
      const rule = rulesOf(e).join(' ');
      const mine = notices.filter((n) => rulesOf(n, 'data-lp-notice').some((r) => rulesOf(e).includes(r)));
      const seen = mine.filter((n) => !whole(n));
      if (seen.some((n) => leadsTo(n, e))) { byNotice++; continue; }
      bad.push(`${nameOf(e)} (${rule || 'no rule named'}): ${why}, and ${seen.length ? 'the notice of it in view does not lead to it (a link to the element)' : mine.length ? 'the notice of it is not wholly in view' : 'no notice of it is on the screen'}`);
    }
    return { safety: safe.length, bad, byNotice, vw, vh };
  }
  // A notice that is in view is used: one step on its link must bring the element it stands in for onto the screen (at
  // least 24 of it, not covered) and move the keyboard focus to it, so that a keyboard or screen reader user lands there too.
  if (mode === 'lead') {
    const shownNotices = [...document.querySelectorAll('[data-lp-notice]')].filter((n) => !skip(n) && !whole(n));
    if (index >= shownNotices.length) return { done: true, shown: shownNotices.length, vw, vh };
    const n = shownNotices[index];
    const what = `"${(n.textContent || '').trim().replace(/\s+/g, ' ').slice(0, 50)}"`;
    const link = n.closest('a[href^="#"]') || n.querySelector('a[href^="#"]');
    const to = link && document.getElementById(decodeURIComponent(link.getAttribute('href').slice(1)));
    const rules = rulesOf(n, 'data-lp-notice');
    const e = to && [...document.querySelectorAll('[data-lp-safety]')].find((x) => !skip(x) && rules.some((r) => rulesOf(x).includes(r)) && (to === x || to.contains(x) || x.contains(to)));
    if (!e) return { what, why: 'is not a link to an element that carries its rule', vw, vh };
    const parts = [document.scrollingElement, ...document.querySelectorAll('*')].filter((p) => p && p.scrollHeight > p.clientHeight + 4);
    const keep = parts.map((p) => p.scrollTop);
    return (async () => {
      link.click();
      const place = () => { const c = e.getBoundingClientRect(); return `${c.top},${c.left}`; };
      for (let still = 0, last = null, end = performance.now() + 2000; still < 2 && performance.now() < end;) {
        await new Promise((f) => requestAnimationFrame(() => f()));
        const now = place();
        still = now === last ? still + 1 : 0;
        last = now;
      }
      const seen = begins(e);
      const act = document.activeElement;
      const focus = !!act && act !== document.body && (to.contains(act) || e.contains(act));
      if (act && act.blur) act.blur();
      parts.forEach((p, i) => { p.scrollTop = keep[i]; });
      try { history.replaceState(null, '', location.pathname + location.search); } catch { /* a page with no address of its own */ }
      return { what, why: seen ? `after the step the element is ${seen}` : focus ? '' : 'the keyboard focus does not move to the element', vw, vh };
    })();
  }
  if (mode === 'remember') {
    window.__lpKept = { always: always.map((e) => ({ e, name: nameOf(e), named: e.hasAttribute('data-lp-name') })), items: items.map((sel) => [sel, shown(sel)]) };
    return { always: always.length, items: window.__lpKept.items, vw, vh };
  }
  if (mode === 'recheck') {
    const kept = window.__lpKept || { always: [], items: [] };
    const lost = [];
    for (const k of kept.always) {
      const e = k.e.isConnected && cls(k.e) === 'always' ? k.e : (k.named ? always.find((x) => x.getAttribute('data-lp-name') === k.name) : null);
      const why = e ? whole(e) : 'no longer on the screen';
      if (why) lost.push(`${k.name}: ${why}`);
    }
    const fewer = kept.items.map(([sel, n]) => [sel, n, shown(sel)]).filter(([, n, now]) => now < n).map(([sel, n, now]) => `${sel}: ${n} before, ${now} after`);
    return { always: kept.always.length, lost, fewer, vw, vh };
  }
  const first = marks.filter((e) => cls(e) === 'first');
  const tap = marks.filter((e) => cls(e) === 'tap');
  const unknown = marks.filter((e) => !['always', 'first', 'tap'].includes(cls(e))).map((e) => `${nameOf(e)} ("${cls(e)}")`);
  const safety = [...document.querySelectorAll('[data-lp-safety]')].filter((e) => !skip(e));
  const safetyBad = safety.filter((e) => !['always', 'first'].includes(cls(e)))
    .map((e) => `${nameOf(e)} (${e.getAttribute('data-lp-safety')}) is ${cls(e) === 'tap' ? 'one tap away' : 'not classed'}`)
    .concat(safety.filter((e) => !e.getAttribute('data-lp-safety').trim()).map((e) => `${nameOf(e)} names no rule`));
  // UX-17: a safety element sits above or beside the main zone, or is held in view inside it; never after it. "After" is
  // an element outside the main zone that begins at or under the zone's end and shares its width.
  const mainZone = zone ? (frame.querySelector(zone) || document.querySelector(zone)) : null;
  const below = !mainZone ? null : safety.filter((e) => {
    const c = e.getBoundingClientRect(), z = mainZone.getBoundingClientRect();
    return c.height >= 1 && !mainZone.contains(e) && c.top >= z.bottom - 1 && c.left < z.right - 1 && c.right > z.left + 1;
  }).map((e) => `${nameOf(e)} begins at ${Math.round(e.getBoundingClientRect().top)}, after the main zone ends at ${Math.round(mainZone.getBoundingClientRect().bottom)}`);

  const atOpen = always.map((e) => [nameOf(e), whole(e)]).filter(([, why]) => why).map(([n, why]) => `${n}: ${why}`);
  const firstBad = first.map((e) => [nameOf(e), begins(e)]).filter(([, why]) => why).map(([n, why]) => `${n}: ${why}`);

  // Scroll every scrolling part to its end, one at a time: what is always in view must still be wholly in view.
  // A part that holds the screen is scrolled until the end of the screen is in view, not past it.
  const scrolls = (e) => e.scrollHeight > e.clientHeight + 4 && (e === document.scrollingElement || /auto|scroll/.test(getComputedStyle(e).overflowY));
  const parts = [document.scrollingElement, ...document.querySelectorAll('*')].filter((e, i, a) => e && a.indexOf(e) === i && !skip(e) && scrolls(e));
  const lost = [];
  let scrolled = 0;
  for (const s of parts) {
    const keep = s.scrollTop;
    if (s.contains(frame) && s !== frame) {
      const edge = s === document.scrollingElement ? vh : Math.min(s.getBoundingClientRect().bottom, vh);
      s.scrollTop = keep + Math.max(0, frame.getBoundingClientRect().bottom - edge);
    } else {
      s.scrollTop = s.scrollHeight;
    }
    if (s.scrollTop !== keep) scrolled++;
    const what = s === document.scrollingElement ? 'the page' : (s.getAttribute('aria-label') || s.className || s.tagName.toLowerCase());
    for (const e of always) { const why = whole(e); if (why) lost.push(`${nameOf(e)}: ${why} when ${what} is scrolled`); }
    s.scrollTop = keep;
  }

  // A label and its value: a label and its field, a term and its value, two parts pushed to the two ends of one row.
  const sameRow = (a, b) => a.bottom > b.top + 2 && b.bottom > a.top + 2;
  const gaps = [];
  const far = (a, b, what) => {
    const x = a.getBoundingClientRect(), y = b.getBoundingClientRect();
    if (x.width < 1 || y.width < 1 || !sameRow(x, y)) return;
    const d = Math.round(Math.max(y.left - x.right, x.left - y.right));
    const other = { label: 'its field', term: 'its value', part: 'the other end of its row' }[what];
    if (d > gap) gaps.push(`${what} "${(a.textContent || '').trim().replace(/\s+/g, ' ').slice(0, 40)}" is ${d} from ${other}`);
  };
  for (const l of box.querySelectorAll('label[for]')) { const f = !skip(l) && document.getElementById(l.htmlFor); if (f) far(l, f, 'label'); }
  for (const t of box.querySelectorAll('dt')) { const d = t.nextElementSibling; if (!skip(t) && d && d.tagName === 'DD') far(t, d, 'term'); }
  for (const e of box.querySelectorAll('*')) {
    if (skip(e) || e.children.length !== 2) continue;
    const cs = getComputedStyle(e);
    if (cs.display.includes('flex') && cs.justifyContent === 'space-between' && !cs.flexDirection.startsWith('column')) far(e.children[0], e.children[1], 'part');
  }

  // Lines of running text: an element whose children are all inline. The characters on a line are its width over the
  // average width of a character in that element, so the count does not depend on the typeface.
  const long = [];
  const inlineOnly = (e) => [...e.children].every((c) => /^(inline|contents|none)/.test(getComputedStyle(c).display));
  for (const e of box.querySelectorAll('*')) {
    if (skip(e) || !inlineOnly(e) || ![...e.childNodes].some((n) => n.nodeType === 3 && n.textContent.trim())) continue;
    if (/^inline/.test(getComputedStyle(e).display)) continue;   // measured with its block
    const walk = document.createTreeWalker(e, NodeFilter.SHOW_TEXT);
    let n, chars = 0, total = 0;
    const lines = new Map();
    while ((n = walk.nextNode())) {
      const text = n.textContent.replace(/\s+/g, ' ');
      if (!text.trim()) continue;
      const rg = document.createRange(); rg.selectNodeContents(n);
      const rects = [...rg.getClientRects()].filter((c) => c.width > 1 && c.height > 1);
      const pr = n.parentElement.getBoundingClientRect();
      if (!rects.length || pr.width <= 2 || pr.height <= 2) continue;   // hidden from sight (for a screen reader only)
      chars += text.length;
      for (const c of rects) {
        total += c.width;
        const k = Math.round(c.top / 4);
        lines.set(k, (lines.get(k) || 0) + c.width);   // the text on the line, without the space between its parts
      }
    }
    if (!chars || lines.size < 1) continue;
    const per = total / chars;
    const widest = Math.max(...lines.values());
    const n90 = Math.round(widest / per);
    if (n90 > line) long.push(`about ${n90} characters: "${(e.textContent || '').trim().replace(/\s+/g, ' ').slice(0, 40)}…"`);
  }

  return { marks: marks.length, always: always.length, first: first.length, tap: tap.length, unknown, safety: safety.length, safetyBad, below, atOpen, firstBad, lost, scrolled, gaps, long, vw, vh };
}

const list = (a, n = 4) => a.slice(0, n).join('; ') + (a.length > n ? `; and ${a.length - n} more` : '');

/**
 * FND-21 and UX-17 on one screen, at the size the page is open at (use REFERENCE_SCREEN, or the product's own).
 * `root` is the working area (without the navigation), `screen` the frame of the screen inside it when the page holds
 * more than the screen, `ignore` selectors of anything that is not part of the screen.
 * `gap` (400) and `line` (90) are the limits of FND-21. `required: true` says the screen must have a layout plan
 * (UX-17 Must: it carries a safety rule or belongs to a key task): then a screen with no marks fails instead of being skipped.
 * `zone` finds the main zone of the screen (MAIN_ZONE: the mark data-lp-zone="main", or the work screen pattern's own class).
 */
export async function layoutPlan(page, { root = 'main', screen = '', ignore = [], gap = 400, line = 90, label = '', required = false, zone = MAIN_ZONE } = {}) {
  await page.evaluate(() => window.scrollTo(0, 0));
  const r = await page.evaluate(probe, { root, screen, ignore, gap, line, zone });
  const at = `${label ? `${label}, ` : ''}${r.vw}×${r.vh}`;
  const out = [];
  if (!r.marks) {
    out.push(required
      ? ok('UX-17', `layout plan marks (${at})`, false, 'this screen must have a layout plan and no element carries data-lp')
      : ok('UX-17', `layout plan marks (${at})`, null, 'skipped: no element carries data-lp, so the plan cannot be checked on this screen'));
  } else {
    out.push(ok('UX-17', `layout plan marks (${at})`, !r.unknown.length,
      r.unknown.length ? `unknown class: ${list(r.unknown)}` : `${r.always} always in view, ${r.first} first screen, ${r.tap} one tap`));
    out.push(ok('UX-17', `safety elements are always in view or first screen, and name their rule (${at})`, !r.safetyBad.length,
      r.safetyBad.length ? list(r.safetyBad) : `${r.safety} element(s) with a safety rule`));
    if (r.safety) out.push(ok('UX-17', `safety elements sit above or beside the main zone, never after it (${at})`, r.below === null ? null : !r.below.length,
      r.below === null ? 'skipped: no main zone is marked (data-lp-zone="main")' : r.below.length ? list(r.below) : `${r.safety} element(s)`));
    out.push(ok('FND-21', `always in view: wholly on the first screen (${at})`, !r.atOpen.length, r.atOpen.length ? list(r.atOpen) : `${r.always} element(s)`));
    out.push(ok('FND-21', `always in view: still there when everything is scrolled (${at})`, !r.lost.length,
      r.lost.length ? list(r.lost) : `${r.always} element(s), ${r.scrolled} scrolling part(s) scrolled to the end`));
    out.push(ok('FND-21', `first screen: on the first screen when the screen opens (${at})`, !r.firstBad.length, r.firstBad.length ? list(r.firstBad) : `${r.first} element(s)`));
  }
  out.push(ok('FND-21', `a label and its value within ${gap} (${at})`, !r.gaps.length, r.gaps.length ? list(r.gaps) : 'no pair further apart'));
  out.push(ok('FND-21', `lines of running text within ${line} characters (${at})`, !r.long.length, r.long.length ? list(r.long) : 'no longer line'));
  return out;
}

/**
 * FND-21 and UX-17 at any size (a phone, a tablet, a small laptop): every element that carries a safety rule is on the first
 * screen when the screen opens (at least 24 of it in view), or, where the screen is too small for the element itself, a
 * notice of it (`data-lp-notice="<the same rule>"`) is wholly in view and is a link to the element. Run it at every width of the browser check.
 * A screen with no safety element is skipped, never passed. Run it when the screen opens, before the test scrolls a part of
 * the screen or moves the focus: it puts the window back at its top, not the parts that scroll inside it.
 */
export async function safetyOnFirstScreen(page, { root = 'main', screen = '', ignore = [], label = '' } = {}) {
  await page.evaluate(() => window.scrollTo(0, 0));
  const r = await page.evaluate(probe, { root, screen, ignore, gap: 0, line: 0, mode: 'safety' });
  const name = `safety elements on the first screen when the screen opens (${label ? `${label}, ` : ''}${r.vw}×${r.vh})`;
  if (!r.safety) return ok('UX-17', name, null, 'skipped: no element carries a safety rule');
  return ok('UX-17', name, !r.bad.length, r.bad.length ? list(r.bad) : `${r.safety} element(s)${r.byNotice ? `, ${r.byNotice} by a notice in view` : ''}`);
}

/**
 * UX-17 "leads to the element in one step": every notice that is in view at this size is used once. One step on its link
 * must bring the element it stands in for onto the screen (at least 24 of it, not covered) and move the keyboard focus to
 * it (give the element tabindex="-1"). The screen is put back as it was after each. A screen with no notice in view is
 * skipped, never passed. Run it at every width of the browser check, after safetyOnFirstScreen.
 */
export async function noticeLeads(page, { root = 'main', screen = '', ignore = [], label = '' } = {}) {
  await page.evaluate(() => window.scrollTo(0, 0));
  const bad = [];
  let shown = 0, vw = 0, vh = 0;
  for (let index = 0; index < 50; index++) {
    const r = await page.evaluate(probe, { root, screen, ignore, gap: 0, line: 0, mode: 'lead', index });
    vw = r.vw; vh = r.vh;
    if (r.done) { shown = r.shown; break; }
    if (r.why) bad.push(`${r.what}: ${r.why}`);
  }
  const name = `a notice in view leads to its element in one step (${label ? `${label}, ` : ''}${vw}×${vh})`;
  if (!shown) return ok('UX-17', name, null, 'skipped: no notice of a safety element is in view');
  return ok('UX-17', name, !bad.length, bad.length ? list(bad) : `${shown} notice(s)`);
}

/**
 * FND-21 short screens: sizes under 568 high that the browser check's widths never reach [ASM]: a phone on its side, a
 * window zoomed to 400% (WCAG 1.4.10) or 200%, and a short laptop window.
 */
export const SHORT_SIZES = [
  { label: 'phone on its side 568 by 320', width: 568, height: 320, touch: true },
  { label: 'phone on its side 844 by 390', width: 844, height: 390, touch: true },
  { label: '1280 by 1024 at 400% zoom', width: 320, height: 256, touch: false },
  { label: '1366 by 625 at 200% zoom', width: 683, height: 312, touch: false },
  { label: 'short window 1366 by 500', width: 1366, height: 500, touch: false },
];

/**
 * FND-21 short screens (under 568 high): nothing is held above, below or over the page, and the page scrolls as one part.
 * Fails when (1) the part that scrolls `screen` is lower than the viewport by more than the navigation (`nav`: a bar across
 * the whole width, such as a phone's tab bar; a rail beside the page takes no height); (2) a part inside `screen` scrolls
 * on its own; (3) a part is fixed, or sticks to the part that scrolls; (4) the screen carries safety elements or notices
 * and its first part holds none of them. At 568 high or more it is skipped, never passed.
 */
export async function shortScreen(page, { screen = 'main', ignore = [], nav = '.sidebar', label = '' } = {}) {
  await page.evaluate(() => window.scrollTo(0, 0));
  const r = await page.evaluate(({ screen, ignore, nav }) => {
    const vw = window.innerWidth, vh = window.innerHeight;
    const sc = document.querySelector(screen);
    if (!sc) return { vw, vh, bad: [`no element matches ${screen}`] };
    const skip = (e) => ignore.some((s) => e.closest(s));
    const shown = (e) => { const b = e.getBoundingClientRect(); return b.width > 0 && b.height > 0 && getComputedStyle(e).visibility !== 'hidden'; };
    const scrolls = (e) => /auto|scroll/.test(getComputedStyle(e).overflowY);
    const what = (e) => e.getAttribute('data-lp-name') || e.getAttribute('aria-label') || (e.id ? `#${e.id}` : '') || (typeof e.className === 'string' && e.className ? `.${e.className.trim().split(/\s+/)[0]}` : e.tagName.toLowerCase());
    let part = sc.parentElement;
    while (part && part !== document.body && part !== document.documentElement && !scrolls(part)) part = part.parentElement;
    const whole = !part || part === document.body || part === document.documentElement;
    const height = whole ? vh : part.clientHeight;
    let bar = 0;
    for (const n of document.querySelectorAll(nav)) { const b = n.getBoundingClientRect(); if (shown(n) && !n.contains(sc) && b.width >= vw * 0.9) bar += b.height; }
    const bad = [];
    const held = Math.round(vh - height - bar);
    if (held > 1) bad.push(`${held} of ${vh} is held outside the part that scrolls, which is ${Math.round(height)} high`);
    const own = [...sc.querySelectorAll('*')].filter((e) => !skip(e) && shown(e) && scrolls(e) && e.scrollHeight > e.clientHeight + 1);
    if (own.length) bad.push(`scrolls on its own: ${own.slice(0, 3).map(what).join(', ')}`);
    const inside = whole ? [...document.body.querySelectorAll('*')] : [...part.querySelectorAll('*')];
    const stuck = inside.filter((e) => {
      if (skip(e) || !shown(e) || [...document.querySelectorAll(nav)].some((n) => n.contains(e))) return false;
      const cs = getComputedStyle(e);
      if (cs.position === 'fixed') return true;
      if (cs.position !== 'sticky' || (cs.top === 'auto' && cs.bottom === 'auto')) return false;
      let p = e.parentElement;
      while (p && p !== document.documentElement && getComputedStyle(p).overflowY === 'visible') p = p.parentElement;
      return whole ? (!p || p === document.documentElement || p === document.body) : p === part;
    });
    if (stuck.length) bad.push(`held over the page: ${stuck.slice(0, 3).map(what).join(', ')}`);
    const safety = [...sc.querySelectorAll('[data-lp-safety], [data-lp-notice]')].filter((e) => !skip(e) && shown(e));
    if (safety.length) {
      const parts = [...sc.children].filter((e) => !skip(e) && shown(e)).sort((a, b) => a.getBoundingClientRect().top - b.getBoundingClientRect().top);
      const first = parts[0];
      if (first && !safety.some((e) => first === e || first.contains(e))) bad.push(`the screen opens with ${what(first)}, which holds no safety element and no notice`);
    }
    return { vw, vh, bad, safety: safety.length, height: Math.round(height) };
  }, { screen, ignore, nav });
  const name = `on a short screen nothing is held and the page scrolls as one part (${label ? `${label}, ` : ''}${r.vw}×${r.vh})`;
  if (r.vh >= 568) return ok('FND-21', name, null, 'skipped: the page is 568 high or more');
  return ok('FND-21', name, !r.bad.length, r.bad.length ? list(r.bad) : `the part that scrolls is ${r.height} of ${r.vh} high${r.safety ? '; the screen opens with a safety element or a notice' : ''}`);
}

/**
 * UX-6: the screen's main action at the size the page is open at. The plan marks it (data-lp-main) on each place it is
 * drawn in, and the one that is shown, outside the ignored parts, is the main action there. `also` are selectors tried
 * after the mark, for a screen that does not carry it. Returns a locator, or null when none is shown.
 */
export async function mainActionOf(page, { ignore = [], also = [] } = {}) {
  for (const sel of ['[data-lp-main]', ...also]) {
    const all = page.locator(sel);
    for (let i = 0, n = await all.count(); i < n; i++) {
      const el = all.nth(i);
      if (await el.evaluate((e, parts) => parts.some((s) => e.closest(s)), ignore)) continue;
      if (await el.isVisible()) return el;
    }
  }
  return null;
}

/**
 * ACC-11 (WCAG 2.4.11) where a part is held over the page (the standing action of CMP-49 and CMP-51, a banner, a tab bar):
 * no control that takes the keyboard focus is wholly hidden behind it. The check presses Tab through the page and, at each
 * stop inside `screen`, looks at the part of the focused control that is inside the viewport and inside every scrolling
 * part that holds it: when none of that part can be seen, the stop fails. Stops that are partly hidden are counted in the
 * detail and do not fail. A screen with no stop is skipped, never passed. Run it at every width of the browser check.
 */
/**
 * Park the mouse pointer at a neutral point, the bottom-right corner of the viewport, away from the navigation rail. A headless
 * browser starts with the pointer at (0, 0), over the rail, and a rail that opens on hover then covers the page's left edge: the
 * check would measure the pointer, not the screen (ACC-11 flake, 18 Nov 2026). The layout runner calls it after each page opens
 * and focusNotHidden calls it before it starts.
 */
export async function neutralPointer(page) {
  const vp = page.viewportSize();
  if (!vp) return;
  await page.mouse.move(vp.width - 1, vp.height - 1).catch(() => {});
}

export async function focusNotHidden(page, { screen = 'main', ignore = [], label = '', max = 400 } = {}) {
  await neutralPointer(page);
  await page.evaluate(() => { window.scrollTo(0, 0); if (document.activeElement) document.activeElement.blur(); window.__lpStops = new Set(); });
  const vp = page.viewportSize();
  const name = `a control that takes focus is not hidden behind a held part (${label ? `${label}, ` : ''}${vp.width}×${vp.height})`;
  const hidden = [];
  let stops = 0, partly = 0;
  for (let i = 0; i < max; i++) {
    await page.keyboard.press('Tab');
    const r = await page.evaluate(async ({ screen, ignore }) => {
      const e = document.activeElement;
      if (!e || e === document.body || e === document.documentElement) return { end: window.__lpStops.size > 0 };
      if (window.__lpStops.has(e)) return { end: true };   // once round
      window.__lpStops.add(e);
      const box = document.querySelector(screen);
      if (!box || !box.contains(e) || ignore.some((s) => e.closest(s))) return { out: true };
      // wait until the screen has stopped moving: every transition that can move or uncover something (a rail that closes,
      // a panel that slides) is over, and the focused control is in the same place two frames running. A fixed wait races
      // under load; this does not. A change of colour, shadow or outline moves nothing and is not waited for.
      const paint = /^(box-shadow|color|background-color|border-[a-z-]*color|outline[a-z-]*|fill|stroke|text-decoration-color|opacity)$/;
      const moving = () => document.getAnimations().some((a) => a.playState === 'running' && a.effect && a.effect.getComputedTiming().iterations !== Infinity && !paint.test(a.transitionProperty || ''));
      const place = () => { const c = e.getBoundingClientRect(); return `${c.top},${c.left},${c.width},${c.height}`; };
      // Fast path (19 Nov 2026): when nothing is moving as the control takes the focus, and the control is in the same place
      // one frame later, the screen is still: measure now. The full wait below (two still frames) ran on every stop and was
      // about nine tenths of the layout check's time. A smooth scroll is no animation, so it is caught by the place changing.
      let still = 0, last = null;
      if (!moving()) {
        last = place();
        await new Promise((f) => requestAnimationFrame(() => f()));
        if (!moving() && place() === last) still = 2;
      }
      for (let end = performance.now() + 2000; still < 2 && performance.now() < end;) {
        await new Promise((f) => requestAnimationFrame(() => f()));
        const now = place();
        still = !moving() && now === last ? still + 1 : 0;
        last = now;
      }
      const c = e.getBoundingClientRect();
      let top = Math.max(c.top, 0), bottom = Math.min(c.bottom, innerHeight), left = Math.max(c.left, 0), right = Math.min(c.right, innerWidth);
      for (let p = e.parentElement; p; p = p.parentElement) {
        const cs = getComputedStyle(p);
        if (cs.overflowX === 'visible' && cs.overflowY === 'visible') continue;
        const q = p.getBoundingClientRect();
        top = Math.max(top, q.top); bottom = Math.min(bottom, q.bottom); left = Math.max(left, q.left); right = Math.min(right, q.right);
      }
      const what = `${e.tagName.toLowerCase()} "${(e.getAttribute('aria-label') || e.textContent || e.getAttribute('name') || e.id || '').trim().replace(/\s+/g, ' ').slice(0, 40)}"`;
      // the scrolling parts round the control, so a failure line says which part did not scroll it into view (20 Nov 2026)
      const parts = [];
      for (let p = e.parentElement; p; p = p.parentElement) { const cs = getComputedStyle(p); if (cs.overflowX === 'visible' && cs.overflowY === 'visible') continue; const q = p.getBoundingClientRect(); parts.push(`${p.tagName.toLowerCase()}${typeof p.className === 'string' && p.className.trim() ? '.' + p.className.trim().split(/\s+/)[0] : ''} ${Math.round(q.left)},${Math.round(q.top)} to ${Math.round(q.right)},${Math.round(q.bottom)} scrolled ${Math.round(p.scrollLeft)},${Math.round(p.scrollTop)} of ${p.scrollWidth - p.clientWidth},${p.scrollHeight - p.clientHeight} ${cs.overflowX}/${cs.overflowY}`); }
      if (bottom - top < 1 || right - left < 1) return { what, share: 1, by: 'the edge of a scrolling part (clipped away)', box: `scrolling parts: ${parts.join('; ')}; control ${Math.round(c.left)},${Math.round(c.top)} to ${Math.round(c.right)},${Math.round(c.bottom)}; seen part ${Math.round(left)},${Math.round(top)} to ${Math.round(right)},${Math.round(bottom)} in ${innerWidth}x${innerHeight}` };
      const own = e.closest('label') || e;   // a field drawn by its label counts as seen where its label is
      let n = 0, hid = 0, by = '';
      for (let ix = 0; ix < 5; ix++) for (let iy = 0; iy < 5; iy++) {
        const hit = document.elementFromPoint(left + (right - left) * (ix + 0.5) / 5, top + (bottom - top) * (iy + 0.5) / 5);
        n++;
        if (!hit || !(own.contains(hit) || hit.contains(e))) { hid++; if (!by) by = hit ? `${hit.tagName.toLowerCase()}${hit.className && typeof hit.className === 'string' ? '.' + hit.className.trim().split(/\s+/).join('.') : ''}` : 'nothing'; }
      }
      return { what, share: hid / n, by, box: `${Math.round(left)},${Math.round(top)} to ${Math.round(right)},${Math.round(bottom)} in ${innerWidth}x${innerHeight}` };
    }, { screen, ignore });
    if (r.end) break;
    if (r.out || !r.what) continue;
    stops++;
    if (r.share === 1) hidden.push(`${r.what}${r.by ? ` (under ${r.by}, at ${r.box})` : ''}`); else if (r.share > 0) partly++;
  }
  if (!stops) return ok('ACC-11', name, null, 'skipped: no control in the screen takes the focus');
  return ok('ACC-11', name, !hidden.length, hidden.length ? `wholly hidden when focused: ${list(hidden)}` : `${stops} stop(s)${partly ? `, ${partly} partly hidden` : ''}`);
}

/**
 * FND-21 and CMP-50: nothing the user does to the screen takes away what is always in view. `steps` are the product's own
 * ways of changing what the screen shows: each filter, the search, each sort, each part that collapses, as
 * `{ name, run: async (page) => {...}, undo?: async (page) => {...} }`. After each step every element that was marked
 * always in view must still be wholly in view (an element the step removed fails), and the number of visible elements
 * matching each selector of `items` (for example the items of a pinned strip) must not fall. Without `undo` the steps add up.
 * Returns one result for each step. A screen with nothing marked always in view and no `items` is skipped, never passed.
 */
export async function keptInView(page, steps, { root = 'main', screen = '', ignore = [], items = [], label = '', clause = 'FND-21' } = {}) {
  const args = { root, screen, ignore, gap: 0, line: 0, items };
  const out = [];
  for (const step of steps) {
    const before = await page.evaluate(probe, { ...args, mode: 'remember' });
    const at = `${label ? `${label}, ` : ''}${before.vw}×${before.vh}`;
    const name = `always in view: still there after ${step.name} (${at})`;
    if (!before.always && !items.length) { out.push(ok(clause, name, null, 'skipped: nothing is marked always in view and no items were named')); continue; }
    await step.run(page);
    const r = await page.evaluate(probe, { ...args, mode: 'recheck' });
    const bad = [...r.lost, ...r.fewer.map((f) => `fewer items shown (${f})`)];
    out.push(ok(clause, name, !bad.length, bad.length ? list(bad) : `${r.always} element(s)${items.length ? `, ${before.items.map(([, n]) => n).join(' + ')} item(s) still shown` : ''}`));
    if (step.undo) await step.undo(page);
  }
  return out;
}

/**
 * UX-17 "never before" and CMP-51: a figure withheld until the user has committed their own (a blind count, an independent
 * double check) is nowhere in the page: not in its text, not in an attribute, not in a field, not in a script. `values` are
 * the withheld figures as the product would show them; each is also looked for without its thousands separators. It fails
 * on a figure that is in the page for another reason too: that is the safe direction, and the detail says where it was found.
 * It cannot tell whether the figure can be worked out from what is shown (a total and all its parts but one).
 */
export async function withheld(page, values, { ignore = [], clause = 'CMP-51', name = 'withheld figure is not in the page' } = {}) {
  const found = await page.evaluate(({ values, ignore }) => {
    const doc = document.documentElement.cloneNode(true);
    for (const s of ignore) for (const e of doc.querySelectorAll(s)) e.remove();
    const live = [...document.querySelectorAll('input, textarea, select')].filter((e) => !ignore.some((s) => e.closest(s))).map((e) => e.value).join('\n');
    const hay = `${doc.outerHTML}\n${live}`;
    const bare = (t) => t.replace(/(\d)[,\u00a0\u202f ](?=\d{3})/g, '$1');
    const hayBare = bare(hay);
    const out = [];
    for (const v of values.map(String)) {
      let i = hay.indexOf(v), src = hay;
      if (i < 0) { i = hayBare.indexOf(bare(v)); src = hayBare; }
      if (i >= 0) out.push(`"${v}" found near "${src.slice(Math.max(0, i - 30), i + v.length + 10).replace(/\s+/g, ' ')}"`);
    }
    return out;
  }, { values, ignore });
  return ok(clause, name, !found.length, found.length ? list(found, 3) : `${values.length} figure(s) looked for in the text, the attributes, the fields and the scripts of the page`);
}

/**
 * How much of the first screen is in use (FND-21): a measure for the record, with no pass mark, because a target for it
 * would reward filling the screen. `fill` is the share (%) of the working area in view that holds text or a control,
 * sampled on a 16 grid with a margin of 12 around each piece; `targets` counts the controls wholly in view.
 */
export async function screenUse(page, { root = 'main', ignore = [] } = {}) {
  await page.evaluate(() => window.scrollTo(0, 0));
  return page.evaluate(({ root, ignore }) => {
    const box = document.querySelector(root) || document.body;
    const skip = (e) => ignore.some((s) => e.closest(s));
    const R = box.getBoundingClientRect();
    let bottom = Math.min(R.bottom, innerHeight);
    for (const s of ignore) for (const e of box.querySelectorAll(s)) bottom = Math.min(bottom, Math.max(R.top, e.getBoundingClientRect().top));
    const rects = [];
    const walk = document.createTreeWalker(box, NodeFilter.SHOW_TEXT);
    let n;
    while ((n = walk.nextNode())) {
      const p = n.parentElement;
      if (!n.textContent.trim() || skip(p) || getComputedStyle(p).visibility === 'hidden') continue;
      const pr = p.getBoundingClientRect();
      if (pr.width <= 2 || pr.height <= 2) continue;
      const rg = document.createRange(); rg.selectNodeContents(n);
      for (const c of rg.getClientRects()) if (c.width > 1 && c.bottom > R.top && c.top < bottom) rects.push(c);
    }
    for (const e of box.querySelectorAll('input, select, textarea, button, svg, img, canvas')) {
      if (skip(e)) continue;
      const c = e.getBoundingClientRect();
      if (c.width > 1 && c.bottom > R.top && c.top < bottom) rects.push(c);
    }
    let hit = 0, tot = 0;
    for (let y = R.top + 8; y < bottom; y += 16) for (let x = R.left + 8; x < R.right; x += 16) {
      tot++;
      if (rects.some((c) => x >= c.left - 12 && x <= c.right + 12 && y >= c.top - 8 && y <= c.bottom + 8)) hit++;
    }
    const whole = (e) => { const c = e.getBoundingClientRect(); return c.width > 0 && c.top >= -1 && c.bottom <= innerHeight + 1 && c.left >= -1 && c.right <= innerWidth + 1; };
    const targets = [...box.querySelectorAll('button, a[href], input, select, textarea')].filter((e) => !skip(e) && whole(e)).length;
    return { fill: tot ? Math.round((100 * hit) / tot) : 0, targets, width: innerWidth, height: innerHeight };
  }, { root, ignore });
}
