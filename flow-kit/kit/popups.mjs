// Menus and dropdowns show above the page (ACC-10): each control that opens a menu or a list is opened, and every item in
// it must be the topmost element at its own centre, not covered by a card, a bar or another layer. Then it is closed with
// Escape. Found by the screen test of 17 Nov 2026: the account menu opened under the cards, because the glass top bar made
// its own layer with no priority over them.
//
// Limits: a control is opened by a click; one that needs a hover or a long press is not opened. Items scrolled out of their
// own list are not judged.

const OPENERS = '[aria-haspopup="menu"], [aria-haspopup="listbox"], [aria-haspopup="true"]';
const ITEMS = '[role="menuitem"], [role="menuitemcheckbox"], [role="menuitemradio"], [role="option"]';

export async function popupsOnTop(page, { label = '' } = {}) {
  const at = label ? ` at ${label}` : '';
  const openers = await page.$$(OPENERS);
  const covered = [];
  let opened = 0;
  for (const o of openers) {
    if (!(await o.isVisible())) continue;
    const name = ((await o.getAttribute('aria-label')) || (await o.textContent()) || '').replace(/\s+/g, ' ').trim().slice(0, 30);
    try { await o.click({ timeout: 1000 }); } catch { continue; }
    await page.waitForTimeout(150);
    const hidden = await page.evaluate(({ ITEMS }) => {
      const out = [];
      for (const it of document.querySelectorAll(ITEMS)) {
        const r = it.getBoundingClientRect(), s = getComputedStyle(it);
        if (!r.width || !r.height || s.visibility === 'hidden' || s.display === 'none') continue;
        const x = r.left + r.width / 2, y = r.top + r.height / 2;
        if (x < 0 || y < 0 || x > innerWidth || y > innerHeight) continue;
        const top = document.elementFromPoint(x, y);
        if (!top || !(it === top || it.contains(top))) out.push((it.textContent || '').replace(/\s+/g, ' ').trim().slice(0, 24));
      }
      return { shown: [...document.querySelectorAll(ITEMS)].filter((i) => i.getBoundingClientRect().width).length, out };
    }, { ITEMS });
    if (hidden.shown) opened++;
    covered.push(...hidden.out.map((t) => `"${t}" in ${name}`));
    await page.keyboard.press('Escape');
    await page.mouse.click(1, 1).catch(() => {});
    await page.waitForTimeout(100);
  }
  const list = (a) => a.slice(0, 4).join('; ') + (a.length > 4 ? ` and ${a.length - 4} more` : '');
  return { clause: 'ACC-10', name: `menus and lists show above the page${at}`, pass: !covered.length,
    detail: covered.length ? `covered: ${list(covered)}` : opened ? `${opened} menu(s) or list(s) opened, every item on top` : 'no menu or list to open' };
}
