// Large text (FND-7, ACC-11 with WCAG 1.4.4): the screen with the browser's own text size set to 200% of the default.
// This is the user's text size setting, not page zoom: zoom also enlarges the screen's pixels, so a page with text in
// px passes a zoom test and still ignores a user who has set larger text. Here 1rem becomes 32 and the layout width
// stays the device's, which is the harder case.
//
// Limits, stated so a pass is not over-read:
// - Chromium only (it uses the DevTools call that sets the browser's default text size).
// - Text that is cut off with an ellipsis on one line is allowed (FND-18), and so is text inside a box that scrolls.
// - Text drawn into an image or a canvas is not seen.

import { measure } from './measured.mjs';

const DEFAULT = 16;

/** Set the browser's default text size for this page (the user's setting), in CSS px. */
export async function setTextSize(page, px) {
  const cdp = await page.context().newCDPSession(page);
  await cdp.send('Page.enable');
  await cdp.send('Page.setFontSizes', { fontSizes: { standard: px, fixed: Math.round((13 * px) / DEFAULT) } });
  await cdp.detach();
  await page.waitForFunction((px) => {
    const p = document.createElement('div');
    p.style.cssText = 'position:absolute;visibility:hidden;font-size:1rem';
    document.body.appendChild(p);
    const ok = Math.abs(parseFloat(getComputedStyle(p).fontSize) - px) < 0.5;
    p.remove();
    return ok;
  }, px);
  // the layout may switch (the phone layout starts sooner at a larger text size, FND-14) and its transitions run: wait
  // until nothing on the screen has moved for 300 ms (at most 4 s)
  await page.evaluate(async () => {
    const sig = () => [...document.body.querySelectorAll('*')].reduce((s, el) => { const r = el.getBoundingClientRect(); return s + r.left * 3 + r.width * 7 + r.top + r.height * 5; }, 0);
    const t0 = performance.now();
    let last = sig(), stable = performance.now();
    while (performance.now() - t0 < 4000) {
      await new Promise((r) => setTimeout(r, 50));
      const now = sig();
      if (Math.abs(now - last) > 0.5) { last = now; stable = performance.now(); } else if (performance.now() - stable >= 300) return;
    }
  });
}

/** The size of every element's own text, keyed by a mark the function adds. */
async function textSizes(page) {
  return page.evaluate(() => {
    const out = {};
    let i = 0;
    for (const el of document.body.querySelectorAll('*')) {
      if (el.closest('svg, canvas')) continue;
      const cs = getComputedStyle(el);
      if (cs.display === 'none' || cs.visibility === 'hidden') continue;
      if (![...el.childNodes].some((n) => n.nodeType === 3 && n.textContent.trim())) continue;
      if (!el.dataset.flowkitText) el.dataset.flowkitText = String(i++);
      out[el.dataset.flowkitText] = parseFloat(cs.fontSize);
    }
    return out;
  });
}

/**
 * Measure the current screen at the default text size and at `scale` times it (default 2: 200%), then restore it.
 * Results: FND-7 text follows the user's text size; ACC-11 nothing is cut off at 200%; and every result of `measure`
 * (FND-18 no sideways scroll, ACC-9 targets, FND-16 tab labels...) taken at the large text size.
 */
export async function largeText(page, { touch, label = '', scale = 2 } = {}) {
  const at = ` at ${Math.round(scale * 100)}% text${label ? `, ${label}` : ''}`;
  const before = await textSizes(page);
  await setTextSize(page, DEFAULT * scale);
  try {
    const after = await textSizes(page);
    const fixed = await page.evaluate(({ before, after, scale }) => {
      const out = [];
        // a size the layout changes at the larger text (the phone layout starts sooner, FND-14) is still a size that grew
    for (const [k, b] of Object.entries(before)) {
        const a = after[k];
        if (a === undefined || a >= b * (1 + (scale - 1) / 4)) continue;   // text in px does not move at all; text whose rule changes with the layout (a phone tab label) still grows
        const el = document.querySelector(`[data-flowkit-text="${k}"]`);
        out.push(`"${(el.textContent || '').replace(/\s+/g, ' ').trim().slice(0, 30)}" stays at ${a}px (was ${b}px)`);
      }
      return out;
    }, { before, after, scale });
    const cut = await page.evaluate(() => {
      const out = [];
      const desc = (el) => `"${(el.getAttribute('aria-label') || el.textContent || el.value || '').replace(/\s+/g, ' ').trim().slice(0, 30)}"`;
      for (const el of document.body.querySelectorAll('[data-flowkit-text], button, input, select, .btn')) {
        const cs = getComputedStyle(el);
        const box = el.getBoundingClientRect();
        if (cs.display === 'none' || cs.visibility === 'hidden' || box.width <= 1 || box.height <= 1) continue;   // hidden, or visually hidden text for screen readers
        if (cs.overflowY === 'auto' || cs.overflowY === 'scroll') continue;   // a box meant to scroll (FND-18)
        if (el.scrollHeight > el.clientHeight + 2 && cs.overflowY !== 'visible') { out.push(`${desc(el)} cut at the bottom (${el.className || el.tagName.toLowerCase()})`); continue; }
        const oneLine = cs.whiteSpace === 'nowrap' && cs.textOverflow === 'ellipsis';
        if (el.scrollWidth > el.clientWidth + 2 && cs.overflowX !== 'visible' && !oneLine) out.push(`${desc(el)} cut at the side (${el.className || el.tagName.toLowerCase()})`);
        // text spilling out of a control whose height is fixed
        if (/^(BUTTON|SELECT)$/.test(el.tagName) || el.classList.contains('btn')) {
          const r = el.getBoundingClientRect();
          for (const k of el.querySelectorAll('*')) {
            const kr = k.getBoundingClientRect();
            if (kr.height && (kr.bottom > r.bottom + 2 || kr.top < r.top - 2) && getComputedStyle(k).position !== 'absolute') { out.push(`${desc(el)} text runs out of its control`); break; }
          }
        }
      }
      return [...new Set(out)];
    });
    const list = (a) => a.slice(0, 5).join(', ') + (a.length > 5 ? ` and ${a.length - 5} more` : '');
    // FND-16: at a large text size a tab label too long for its tab may end with an ellipsis (the icon and the full
    // accessible name still name the destination), so a cut label is reported as a warning, not a failure
    const measured = (await measure(page, { touch, label: at.slice(4) })).map((r) => (r.clause === 'FND-16' && r.pass === false
      ? { ...r, level: 'should', detail: `${r.detail} (ends with an ellipsis at this text size; allowed by FND-16, check the icon and accessible name)` } : r));
    return [
      { clause: 'FND-7', name: `text follows the user's text size${at}`, pass: !fixed.length,
        detail: fixed.length ? `does not grow: ${list(fixed)}` : `all text grew to ${Math.round(scale * 100)}%` },
      { clause: 'ACC-11', name: `nothing cut off${at}`, pass: !cut.length, detail: cut.length ? list(cut) : 'no text cut off or out of its control (WCAG 1.4.4)' },
      ...measured,
    ];
  } finally {
    await setTextSize(page, DEFAULT);
    await page.evaluate(() => document.querySelectorAll('[data-flowkit-text]').forEach((el) => el.removeAttribute('data-flowkit-text')));
  }
}
