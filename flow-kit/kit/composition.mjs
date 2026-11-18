// Page composition (UI-8), measured in the browser on the built screen. Run it at desktop width, 1440 × 900 with the
// navigation closed: that is the "first screen" the clauses speak of.
//
// What it measures, by clause:
//   LAY-1  the page is cards, not a column of full-width cards, and no page content sits outside a card
//   LAY-2  one gap across and down; cards in a band share their top and bottom; a stack of cards beside a tall card counts as
//          one column whose first top and last bottom line up with it, with the same gap inside the stack
//   LAY-4  one main card: at least 8 of 12 columns (or the full width) and 1.5 times the next card's area
//   LAY-5  every card has a visual element (a visual inside a link counts; the baseline's parts count by their class), and a
//          card that shows a figure has a data visual (a ring, bar, chart, stepper, timeline), not only an icon or chip
//   LAY-5, LAY-6, LAY-11 (j) and LAY-1's outside content run on every card of the page and on every tab panel that holds cards;
//          the other clauses measure the first screen
//   LAY-6  at most 6 label and value rows (dt) and 2 lines of running text (p) in a card; nothing cut off with an ellipsis
//   LAY-7  (a Should: reported as a warning) 3 to 8 cards on the first screen (no floor on a task screen), at most 4 stat cards, at most 3 charts, one per card
//   LAY-11 (o) no empty box: a filled or bordered shape of 24 x 24 or more that holds nothing
//   LAY-11 (j) no letters in a small tile standing for a thing (initials of people marked data-initials="identify" are allowed)
//   LAY-14 safety content. The caller passes `safety`: the rule IDs the screen's safety trace gives ([] when it has none; the
//          record says why). Each rule has an element marked data-lp-safety="<rule>", or a notice marked
//          data-lp-notice="<rule>" that is a link or button, which on the page and in every tab's view is shown, starts on
//          the first screen, is not scrolled out of view or under the fade inside its card, has words and is not cut off.
//          In a list that scrolls in its card, safety entries come first, and a notice in the card (its count line) counts
//          the safety entries of each rule that are out of view. A safety element holds no control that dismisses, closes,
//          hides or collapses it. A mark the trace does not name, or a call without `safety`, fails.
//   LAY-16 clinical narrative shown as the record itself (data-narrative) is never cut, with or without a title
//   LAY-15 with aboutPatient, the task's own card (the one with its primary button) holds the patient's identity
//          (data-identity) with at least two identifiers (data-identifier, UX-4), above or beside the button, at the size
//          the caller measures: run it at the tablet size too
//   LAY-8  each card wholly on the first screen: content fill (no upper limit for a dense card: a grid, or a table of at
//          least 4 rows and 3 columns; never self-declared; a card in an empty, loading or error state is not measured); between 15% and 60% (the Should range is 20% to 50%), and no empty patch over 40% of
//          the card's width and 25% of its height that is also at least 240 × 100
//
// Limits, stated so a pass is not over-read:
// - A card is an element matching `cards` that is not inside another one. A product whose cards use other classes passes
//   its own selector.
// - Content is what the browser draws as boxes: text lines, icons, images, visuals, controls and insets. A background
//   picture painted in CSS is not seen.
// - Whether a visual suits its data (LAY-5's table), whether a screen is a task screen (LAY-9) and LAY-10 are judgements:
//   the visual review (SCP-15) covers them. Pass `taskScreen: true` for a task screen; the record says why.

export const CARDS = '.panel, .card, .stat-card, .table-card, [data-card]';

// Page furniture that is not a card and sits on the page background (UI-8 "How to read"): the header, navigation, tabs,
// filters and scope line, a banner (CMP-14) and the patient banner. A role alone does not make furniture, and a table, a
// description list or a numbered list inside a banner is page content (a banner is a title and one short line).
export const FURNITURE = 'header, nav, aside, dialog, [role="dialog"], .top-bar, .page-header, .tabs, [role="tablist"], .filter-bar, .scope-line, .sidebar, .banner, [data-patient-banner]';

export async function composition(page, { cards = CARDS, label = '', taskScreen = false, aboutPatient = false, overview = false, patientFacing = false, tabs = true, safety } = {}) {
  const snap = () => page.evaluate(({ cards, furniture }) => {
    const vh = innerHeight;
    const shown = (el) => { const s = getComputedStyle(el); const r = el.getBoundingClientRect(); return s.display !== 'none' && s.visibility !== 'hidden' && +s.opacity > 0 && r.width > 0 && r.height > 0; };
    const name = (el) => ((el.querySelector('h1, h2, h3')?.textContent || el.querySelector('.stat-card__label')?.textContent || el.getAttribute('aria-label') || el.className || el.tagName) + '').replace(/\s+/g, ' ').trim().slice(0, 40);
    const all = [...document.querySelectorAll(cards)].filter(shown);
    const top = all.filter((el) => !all.some((o) => o !== el && o.contains(el)));
    const first = top.filter((el) => { const r = el.getBoundingClientRect(); return r.top < vh - 8 && r.bottom > 0; });
    const rect = (el) => { const r = el.getBoundingClientRect(); return { l: r.left, t: r.top, r: r.right, b: r.bottom, w: r.width, h: r.height }; };
    const out = { cards: first.length, all: top.length, names: first.map(name) };
    // LAY-1: page content outside any card (only the header, tabs, filters, scope line and navigation sit on the background)
    const HOME = cards + ', ' + furniture;
    out.outside = [...document.querySelectorAll('main p, main dl, main table, main ul, main ol')].filter((e) => shown(e) && e.textContent.trim().length > 20 && (!e.closest(HOME) || (e.matches('table, dl, ol') && e.closest('.banner') && !e.closest(cards))))
      .filter((e, i, a) => !a.some((o) => o !== e && o.contains(e))).map((e) => '"' + e.textContent.replace(/\s+/g, ' ').trim().slice(0, 30) + '"');

    // LAY-2: cards in bands (cards whose heights overlap); in a band, columns by their left edge. A column may be one card or
    // a stack of cards: its top and bottom line up with the band's. One gap across, down between bands, and inside a stack.
    const R = top.map((el) => ({ el, ...rect(el) })).sort((a, b) => a.t - b.t || a.l - b.l);
    const bands = [];
    for (const c of R) { const b = bands[bands.length - 1]; if (b && c.t < b.b - 1) { b.cards.push(c); b.b = Math.max(b.b, c.b); } else bands.push({ t: c.t, b: c.b, cards: [c] }); }
    const gaps = []; out.ragged = [];
    bands.forEach((band, i) => {
      const cols = [];
      for (const c of band.cards.sort((a, b) => a.l - b.l || a.t - b.t)) { const col = cols.find((k) => Math.abs(k.l - c.l) < 3); col ? col.cards.push(c) : cols.push({ l: c.l, cards: [c] }); }
      for (const col of cols) {
        col.cards.sort((a, b) => a.t - b.t);
        col.r = Math.max(...col.cards.map((c) => c.r));
        const ct = col.cards[0].t, cb = col.cards[col.cards.length - 1].b;
        if (cols.length > 1 && (Math.abs(ct - band.t) > 1.5 || Math.abs(cb - band.b) > 1.5)) out.ragged.push(band.cards.map((c) => name(c.el)).join(' | '));
        for (let k = 1; k < col.cards.length; k++) gaps.push({ kind: 'down', v: col.cards[k].t - col.cards[k - 1].b });
      }
      for (let k = 1; k < cols.length; k++) gaps.push({ kind: 'across', v: cols[k].l - cols[k - 1].r });
      if (i) gaps.push({ kind: 'down', v: band.t - bands[i - 1].b });
    });
    out.ragged = [...new Set(out.ragged)];
    out.gaps = gaps.map((g) => `${g.kind} ${Math.round(g.v)}`);
    out.uneven = gaps.length > 1 && Math.max(...gaps.map((g) => g.v)) - Math.min(...gaps.map((g) => g.v)) > 1.5;
    out.offGap = gaps.filter((g) => Math.abs(g.v - 24) > 1.5).map((g) => `${g.kind} ${Math.round(g.v)}`);   // LAY-2: the gap is 24
    const across = gaps.filter((g) => g.kind === 'across').map((g) => g.v), gap = across.length ? across[0] : 24;

    // LAY-1: a column of full-width cards
    const left = Math.min(...R.map((c) => c.l)), right = Math.max(...R.map((c) => c.r)), gridW = right - left;
    out.column = first.length >= 2 && first.every((el) => el.getBoundingClientRect().width > gridW * 0.9);

    // LAY-4: the main card
    const areas = first.map((el) => { const r = rect(el); const vis = Math.max(0, Math.min(r.b, vh) - Math.max(r.t, 0)); return { el, a: r.w * vis, w: r.w, top: r.t }; })
      .filter((x) => x.top < vh * 0.6).sort((a, b) => b.a - a.a);   // the main card starts in the upper 60% of the first screen; a card that only peeks in above the fold is not a candidate
    // LAY-9: on a task screen the task's button (the main card's primary button) is in view without scrolling
    const btn = areas.length && areas[0].el.querySelector('.primary-btn, button[type="submit"]');
    out.taskButton = btn ? (btn.getBoundingClientRect().bottom <= vh && btn.getBoundingClientRect().top >= 0 ? 'in view' : 'below the first screen') : 'none';
    out.main = areas.length ? { name: name(areas[0].el), cols: Math.round((areas[0].w + gap) / ((gridW + gap) / 12) * 10) / 10, ratio: areas[1] ? Math.round(areas[0].a / areas[1].a * 100) / 100 : null } : null;

    // per card: visuals, label rows, running text, ellipsis, charts, fill and the largest empty patch
    const VIS = 'svg, img, canvas, video, progress, meter, [role="img"], .avatar, .kind-tile, .ring, .meter, .stack-bar, .spark, .range-bar, .ladder, .steps, .timeline, .status-tag';
    const CHART = (el) => { const r = el.getBoundingClientRect(); return (el.matches('[data-chart], canvas, svg[role="img"]') || (el.matches('[role="img"]') && el.children.length > 2)) && r.width >= 100 && r.height >= 40; };
    // data visuals: what shows a figure's shape (LAY-5); an icon tile, avatar or status chip is a visual element but not a data visual
    const DATA = '.ring, .meter, .stack-bar, .spark, .range-bar, .ladder, .steps, .timeline, .mix-bar, .limit-bars, .gap-bars, progress, meter, canvas, svg[role="img"], [data-chart]';
    out.per = top.map((card) => {
      const c = rect(card), onFirst = first.includes(card);
      const figure = card.matches('.stat-card') || !!card.querySelector('.stat-card__value, .figure__value, [data-figure]');
      const data = [...card.querySelectorAll(DATA)].some(shown);
      const state = !!card.querySelector('.state, .empty-note, [aria-busy="true"], [data-state]');   // an empty, loading or error state (CMP-18): no fill rules
      const rows = card.querySelectorAll('tbody tr, [role="row"]').length, cols = card.querySelector('tr, [role="row"]')?.children.length || 0;
      const big = [...card.querySelectorAll('canvas, textarea, [role="application"], .signature-pad')].some((e) => { const r = e.getBoundingClientRect(); return shown(e) && r.width >= 200 && r.height >= 100; });
      const dense = !!card.querySelector('[role="grid"]') || (rows >= 4 && cols >= 3) || big;   // a real grid or table, or a large input area (a pad, a drawing area, a text box); never self-declared
      // LAY-5, LAY-11 (n): a small bar chart is read without hovering: inside a .spark-chart with its words (what a bar is) and its axis
      const unlabelled = [...card.querySelectorAll('.spark')].filter((s) => shown(s) && !(s.closest('.spark-chart')?.querySelector('.spark-chart__what') && s.closest('.spark-chart')?.querySelector('.spark-chart__axis'))).length;
      const vis = [...card.querySelectorAll(VIS)].filter((v) => shown(v) && !v.closest('button, [role="button"], [role="tab"]') && (!v.matches('[role="img"]') || (v.getBoundingClientRect().width >= 12 && v.getBoundingClientRect().height >= 6)));   // a visual inside a link counts: a stat card may be the link to its items (UX-5)
      const charts = vis.filter(CHART).filter((v) => !vis.some((o) => o !== v && o.contains(v) && CHART(o)));
      const dts = [...card.querySelectorAll('dt')].filter(shown).filter((d) => !d.closest('[data-lp-safety]')).length;   // the row limit does not apply to safety content (LAY-14)
      const longText = [...card.querySelectorAll('p')].filter(shown).filter((p) => !p.closest('.doc-view, [data-lp-safety], [data-narrative]')).filter((p) => { const lh = parseFloat(getComputedStyle(p).lineHeight) || parseFloat(getComputedStyle(p).fontSize) * 1.4; return p.getBoundingClientRect().height > lh * 2.5; }).length;   // a document view shows text word for word (LAY-6)
      // cut off by an ellipsis or a line clamp; free text with its full text in a title is allowed (LAY-6)
      const cut = [...card.querySelectorAll('*')].filter((e) => { if (!shown(e) || e.closest('[data-narrative]') || (e.title && e.title.trim().length >= e.textContent.trim().length && !e.closest('[data-lp-safety]'))) return false;   // safety content is never cut, title or not (LAY-14); narrative is read by LAY-16
        const cs = getComputedStyle(e), clamp = cs.webkitLineClamp && cs.webkitLineClamp !== 'none';
        return (cs.textOverflow === 'ellipsis' && e.scrollWidth > e.clientWidth + 1) || (clamp && e.scrollHeight > e.clientHeight + 1); }).map((e) => e.textContent.trim().slice(0, 30));
      const base = { name: name(card), onFirst, figure, data, state, dense, unlabelled, visuals: vis.length, charts: onFirst ? charts.length : 0, dts, longText, cut, stat: card.matches('.stat-card') };
      if (!onFirst) return { ...base, whole: false, fill: 0, patch: { w: 0, h: 0, pw: 0, ph: 0 } };
      // occupancy grid, cells of 4 px, clipped to the card and to the first screen
      const cell = 4, top0 = Math.max(c.t, 0), bot = Math.min(c.b, vh), W = Math.ceil(c.w / cell), H = Math.max(1, Math.ceil((bot - top0) / cell));
      const g = new Uint8Array(W * H);
      const mark = (q) => {
        for (let y = Math.max(0, Math.floor((q.top - top0) / cell)); y < Math.min(H, Math.ceil((q.bottom - top0) / cell)); y++)
          for (let x = Math.max(0, Math.floor((q.left - c.l) / cell)); x < Math.min(W, Math.ceil((q.right - c.l) / cell)); x++) g[y * W + x] = 1;
      };
      const tw = document.createTreeWalker(card, NodeFilter.SHOW_TEXT);
      while (tw.nextNode()) { const n = tw.currentNode; if (!n.textContent.trim() || !shown(n.parentElement)) continue; const rg = document.createRange(); rg.selectNodeContents(n); for (const q of rg.getClientRects()) mark(q); }
      card.querySelectorAll(VIS + ', button, a[href], input, select, textarea, .inset, .meter, .stack-bar, .range-bar, .spark, .ring, .ladder__n, .stat-card__icon, .status-tag, .chip, hr').forEach((e) => { if (shown(e)) mark(e.getBoundingClientRect()); });
      const fill = g.reduce((a, v) => a + v, 0) / g.length;
      // largest empty rectangle (histogram method) inside the card's padding: the padding itself is not an empty patch
      const cs = getComputedStyle(card), pad = (s) => Math.ceil((parseFloat(cs['padding' + s]) || 0) / cell);
      const pt = c.t >= 0 ? pad('Top') : 0, pb = c.b <= vh ? pad('Bottom') : 0, pl = pad('Left'), pr = pad('Right');
      let best = { w: 0, h: 0, a: 0 };
      const hts = new Array(W).fill(0);
      for (let y = pt; y < H - pb; y++) {
        for (let x = 0; x < W; x++) hts[x] = (x < pl || x >= W - pr || g[y * W + x]) ? 0 : hts[x] + 1;
        const st = [];
        for (let x = 0; x <= W; x++) {
          const hh = x < W ? hts[x] : 0; let s = x;
          while (st.length && st[st.length - 1][1] >= hh) { const [px, ph] = st.pop(); const w = x - px; if (w * ph > best.a) best = { w, h: ph, a: w * ph, x: px }; s = px; }
          st.push([s, hh]);
        }
      }
      const innerW = c.w - (pl + pr) * cell, innerH = (bot - top0) - (pt + pb) * cell;
      const patch = { w: best.w * cell / innerW, h: best.h * cell / innerH, pw: best.w * cell, ph: best.h * cell };
      return { ...base, whole: c.t >= -1 && c.b <= vh + 1 && !state, fill: Math.round(fill * 100), patch: { w: Math.round(patch.w * 100), h: Math.round(patch.h * 100), pw: Math.round(patch.pw), ph: Math.round(patch.ph) } };
    });
    // LAY-11 (j): letters in a small square or round tile standing for a thing; initials of people the user must tell apart
    // are marked data-initials="identify" and allowed
    out.letters = [...document.querySelectorAll('body *')].filter((e) => {
      if (!shown(e) || e.closest('[data-initials="identify"], table, [role="grid"], [role="row"], abbr, time') || e.matches('button, a[href], input, select, [role="button"], [role="tab"]') || e.querySelector('svg, img')) return false;   // a weekday or column letter in a calendar or table is not a tile
      const r = e.getBoundingClientRect(), s = getComputedStyle(e), txt = e.textContent.trim();
      const tile = r.width >= 20 && r.width <= 64 && Math.abs(r.width - r.height) <= 4 && (parseFloat(s.borderTopLeftRadius) > 0 || s.backgroundColor !== 'rgba(0, 0, 0, 0)');
      return tile && /^[A-Za-z]{1,3}$/.test(txt) && (e.children.length === 0 || (e.children.length === 1 && e.children[0].textContent.trim() === txt));   // a letter wrapped in a span counts too
    }).map((e) => `"${e.textContent.trim()}"`);
    // LAY-11 (o): an empty box: a filled or bordered shape, at least 24 x 24, holding no text, icon, image or control. A field, a pad
    // or a canvas that waits for input is not one; nor are the baseline's bars and dots, which carry their figure beside them.
    const HOLDS = 'svg, img, canvas, video, input, select, textarea, button, a[href], [role="img"], [role="button"], progress, meter';
    const PARTS = '.meter, .stack-bar, .range-bar, .spark, .ring, .ladder__n, .timeline i';   // the baseline's bars and dots: their shapes are meant to be empty
    out.empty = [...document.querySelectorAll('main *')].filter((e) => {
      if (!shown(e) || e.matches(HOLDS + ', ' + PARTS + ', hr, br, ' + cards) || e.closest(PARTS) || e.querySelector(HOLDS)) return false;
      if ((e.textContent || '').trim()) return false;
      const r = e.getBoundingClientRect(); if (r.width < 24 || r.height < 24) return false;
      const s = getComputedStyle(e), bg = s.backgroundColor, a = (bg.match(/rgba?\(([^)]*)\)/) || [, ''])[1].split(',').map(Number);
      const filled = a.length >= 3 && (a.length < 4 || a[3] > 0.04) || s.backgroundImage !== 'none';
      const bordered = ['Top', 'Right', 'Bottom', 'Left'].some((d) => parseFloat(s['border' + d + 'Width']) > 0 && s['border' + d + 'Style'] !== 'none');
      return filled || bordered;
    }).filter((e, i, list) => !list.some((o) => o !== e && o.contains(e))).map((e) => `${e.tagName.toLowerCase()}${e.className ? '.' + String(e.className).trim().split(/\s+/)[0] : ''} (${Math.round(e.getBoundingClientRect().width)} x ${Math.round(e.getBoundingClientRect().height)})`);
    // LAY-14: every safety name has an element, or a notice that leads to it, that can be read on the first screen
    const isCut = (e) => [e, ...e.querySelectorAll('*')].some((x) => { if (!shown(x)) return false; const cs = getComputedStyle(x), clamp = cs.webkitLineClamp && cs.webkitLineClamp !== 'none';
      return (cs.textOverflow === 'ellipsis' && x.scrollWidth > x.clientWidth + 1) || (clamp && x.scrollHeight > x.clientHeight + 1); });
    const inItsScroller = (e) => {   // its first line shows inside every scrolling ancestor, above the fade of a card list
      const r = e.getBoundingClientRect(), line = Math.min(r.height, parseFloat(getComputedStyle(e).lineHeight) || 20);
      for (let p = e.parentElement; p && p !== document.body; p = p.parentElement) {
        if (!/(auto|scroll|hidden|clip)/.test(getComputedStyle(p).overflowY)) continue;
        const q = p.getBoundingClientRect(), fade = p.scrollHeight > p.clientHeight + 1 ? (parseFloat(getComputedStyle(p).getPropertyValue('--card-fade')) || 0) : 0;
        if (r.top < q.top - 1 || r.top + line > q.bottom - fade + 1) return false;
      }
      return true;
    };
    const fault = (e, notice) => {
      if (!shown(e) || e.closest('[hidden], [aria-hidden="true"]')) return 'is not shown';
      if (e.getBoundingClientRect().top >= vh - 8) return 'is below the first screen';
      if (!inItsScroller(e)) return 'is scrolled out of view inside its card';
      if (!(e.textContent || '').trim()) return 'has no words';
      if (isCut(e)) return 'is cut off';
      if (!notice && [...e.querySelectorAll('button, [role="button"], summary')].some((b) => /\b(dismiss|close|hide|collapse)\b/i.test((b.getAttribute('aria-label') || '') + ' ' + (b.textContent || '') + ' ' + (b.title || '')))) return 'can be dismissed or collapsed';
      if (notice && !(e.matches('a[href], button') || e.querySelector('a[href], button'))) return 'is a notice that leads nowhere';
      return '';
    };
    // a mark's value is the rule ID, or several with spaces between, as the screen's safety trace gives them
    const rulesOf = (e, attr) => (e.getAttribute(attr) || '').trim().split(/\s+/).filter(Boolean);
    const marks = [...document.querySelectorAll('[data-lp-safety], [data-lp-notice]')].flatMap((e) => { const item = e.hasAttribute('data-lp-safety');
      const rules = rulesOf(e, item ? 'data-lp-safety' : 'data-lp-notice'); return (rules.length ? rules : ['']).map((name) => ({ e, item, name })); });
    out.safetyMarks = {};
    for (const k of marks) { const f = fault(k.e, !k.item); const cur = out.safetyMarks[k.name]; if (cur === undefined || (cur && !f)) out.safetyMarks[k.name] = f; }
    // in a list that scrolls in its card: safety items first, and the count line names each kind that is out of view
    out.safetyOrder = []; out.safetyUncounted = [];
    const ITEM = 'li, tr, [role="row"], .item-row';
    for (const sc of document.querySelectorAll('.card-scroll')) {
      if (!shown(sc)) continue;
      const items = [...sc.querySelectorAll(ITEM)].filter((i) => shown(i) && i.closest('.card-scroll') === sc && !i.parentElement.closest(ITEM)?.closest('.card-scroll'));
      const safe = (i) => i.matches('[data-lp-safety]') || !!i.querySelector('[data-lp-safety]');
      const rulesIn = (i) => [...new Set([i, ...i.querySelectorAll('[data-lp-safety]')].flatMap((x) => rulesOf(x, 'data-lp-safety')))];
      const firstOther = items.findIndex((i) => !safe(i));
      items.forEach((i, n) => { if (safe(i) && firstOther >= 0 && n > firstOther) out.safetyOrder.push(`"${rulesIn(i).join(' ')}" comes after other items in its list`); });
      // safety items out of view in the list are counted by a notice in the same card (in its count line): a number, and the rule
      const card = sc.closest(cards), notices = card ? [...card.querySelectorAll('[data-lp-notice]')].filter((n) => shown(n) && /\d/.test(n.textContent)) : [];
      for (const rule of new Set(items.filter((i) => safe(i) && !inItsScroller(i)).flatMap(rulesIn)))
        if (!notices.some((n) => rulesOf(n, 'data-lp-notice').includes(rule))) out.safetyUncounted.push(`"${rule}" items are out of view in a list and no notice in its card counts them`);
    }
    out.safetyOrder = [...new Set(out.safetyOrder)];
    // LAY-16: narrative shown as the record itself is never cut
    out.narrativeCut = [...document.querySelectorAll('[data-narrative]')].filter((e) => shown(e) && isCut(e)).map((e) => '"' + e.textContent.replace(/\s+/g, ' ').trim().slice(0, 30) + '"');
    out.narratives = document.querySelectorAll('[data-narrative]').length;
    // LAY-15 (a), with aboutPatient: the identity sits in the task's own card (the card that holds the task's primary button; else
    // the main card), with two identifiers, shown. Measured at whatever size the caller set, so a card beside the task
    // that moves below it on a tablet cannot carry the identity away from the button.
    const taskBtn = [...document.querySelectorAll('.primary-btn, button[type="submit"]')].find((x) => shown(x) && top.some((c) => c.contains(x)));
    const taskCard = taskBtn ? top.find((c) => c.contains(taskBtn)) : (areas.length ? areas[0].el : null);
    const idEl = taskCard && [...taskCard.querySelectorAll('[data-identity]')].find(shown);
    const ids = idEl ? [...idEl.querySelectorAll('[data-identifier]')].filter(shown).filter((x) => x.textContent.trim()).length : 0;
    const below = idEl && taskBtn && idEl.getBoundingClientRect().top > taskBtn.getBoundingClientRect().bottom;
    out.identity = !idEl ? "no patient identity in the task's card" : ids < 2 ? `${ids} identifier(s) in the task card's identity, UX-4 asks two` : below ? "the identity is under the task's button" : "in the task's card, two identifiers, above or beside the button";
    out.charts = out.per.reduce((a, p) => a + p.charts, 0);
    out.stats = out.per.filter((p) => p.stat && p.onFirst).length;
    return out;
  }, { cards, furniture: FURNITURE });
  const m = await snap();

  // every tab panel that holds cards is checked too (LAY-1: each view is held to this policy as a page is)
  const views = [];
  if (tabs) {
    const tabList = await page.$$('[role="tab"][aria-controls]');
    const selected = [];
    for (const tb of tabList) if ((await tb.getAttribute('aria-selected')) === 'true') selected.push(tb);
    for (const tb of tabList) {
      if ((await tb.getAttribute('aria-selected')) === 'true') continue;
      const id = await tb.getAttribute('aria-controls');
      const holds = await page.evaluate(({ id, cards }) => { const p = document.getElementById(id); return !!(p && p.querySelector(cards)); }, { id, cards });
      if (!holds) continue;
      await tb.click(); await page.waitForTimeout(150);
      views.push({ tab: ((await tb.textContent()) || '').replace(/\s+/g, ' ').trim().slice(0, 30), m: await snap() });
    }
    for (const tb of selected) { await tb.click(); await page.waitForTimeout(100); }
  }

  const at = label ? ` at ${label}` : '';
  const list = (a) => a.slice(0, 4).join('; ') + (a.length > 4 ? ` and ${a.length - 4} more` : '');
  const per = (f) => m.per.filter(f);
  // per-card checks run on every card of the page, below the fold too, and on every tab panel
  const everywhere = (f, fmt) => [...m.per.filter(f).map((p) => fmt(p)), ...views.flatMap((v) => v.m.per.filter(f).map((p) => `tab "${v.tab}": ${fmt(p)}`))];
  const noVisual = everywhere((p) => !p.visuals, (p) => p.name);
  const noData = everywhere((p) => p.visuals && p.figure && !p.data, (p) => p.name);
  const unread = everywhere((p) => p.unlabelled, (p) => p.name);
  const many = everywhere((p) => p.dts > 6, (p) => `${p.name} (${p.dts} rows)`);
  const long = everywhere((p) => p.longText, (p) => p.name);
  const cut = everywhere((p) => p.cut.length, (p) => p.cut.map((t) => `"${t}" in ${p.name}`).join('; '));
  // LAY-14: by name, on the page and in every tab's view
  const expected = Array.isArray(safety) ? safety : null;
  const unsafe = [];
  const safetyOf = (mm, where) => {
    const names = new Set([...(expected || []), ...Object.keys(mm.safetyMarks)]);
    for (const nm of names) {
      if (!nm) { unsafe.push(`${where}a safety mark has no name`); continue; }
      if (expected && !expected.includes(nm)) { unsafe.push(`${where}"${nm}" is marked but the safety trace does not name it`); continue; }
      const f = mm.safetyMarks[nm];
      if (f === undefined) unsafe.push(`${where}"${nm}" has no element and no notice`); else if (f) unsafe.push(`${where}"${nm}" ${f}`);
    }
    for (const o of [...mm.safetyOrder, ...mm.safetyUncounted]) unsafe.push(where + o);
  };
  safetyOf(m, ''); views.forEach((v) => safetyOf(v.m, `tab "${v.tab}": `));
  if (!expected) unsafe.unshift('the rule IDs of the screen\'s safety trace were not given: pass `safety: [...]`, or `safety: []` when the trace has none');
  const safetyCount = expected ? expected.length : 0;
  const narr = [...m.narrativeCut, ...views.flatMap((v) => v.m.narrativeCut.map((o) => `tab "${v.tab}": ${o}`))];
  const outside = [...m.outside, ...views.flatMap((v) => v.m.outside.map((o) => `tab "${v.tab}": ${o}`))];
  const letters = [...new Set([...m.letters, ...views.flatMap((v) => v.m.letters)])];
  const twoCharts = per((p) => p.onFirst && p.charts > 1).map((p) => `${p.name} (${p.charts})`);
  const fillOut = per((p) => p.whole && (p.fill < 15 || (!p.dense && p.fill > 60))).map((p) => `${p.name} ${p.fill}%`);   // a card cut by the fold is not scored on its slice; a dense card (table, calendar) has no upper limit
  const patches = per((p) => p.whole && p.patch.w >= 40 && p.patch.h >= 25 && p.patch.pw >= 240 && p.patch.ph >= 100).map((p) => `${p.name} (${p.patch.pw} × ${p.patch.ph}, ${p.patch.w}% × ${p.patch.h}%)`);
  const mainOk = overview || (m.main && (m.main.cols >= (taskScreen ? 5.95 : 7.95)) && (m.main.ratio === null || m.main.ratio >= 1.5));   // an overview may set equal panels (LAY-4); a task's card may be 6 of 12
  const floor = taskScreen || patientFacing ? 1 : 3;
  return [
    { clause: 'LAY-1', name: `the page is a set of cards${at}`, pass: m.cards > 0 && !m.column && !outside.length,
      detail: !m.cards ? 'no card found' : m.column ? 'the first screen is a column of full-width cards' : outside.length ? `content outside any card: ${list(outside)}` : `${m.cards} cards on the first screen, ${m.all} in all${views.length ? `; ${views.length} more tab view(s) checked` : ''}` },
    { clause: 'LAY-2', name: `one gap of 24, rows of one height${at}`, pass: !m.uneven && !m.offGap.length && !m.ragged.length,
      detail: `${m.uneven ? `gaps differ: ${m.gaps.join(', ')}` : m.offGap.length ? `gap is not 24: ${list(m.offGap)}` : `gaps ${[...new Set(m.gaps.map((g) => g.split(' ')[1]))].join(', ') || 'none'}`}${m.ragged.length ? `; rows of different heights: ${list(m.ragged)}` : ''}` },
    { clause: 'LAY-4', name: `one main card${at}`, pass: !!mainOk,
      detail: overview ? 'an overview of equal panels (LAY-4)' : m.main ? `largest: ${m.main.name}, ${m.main.cols} of 12 columns${m.main.ratio ? `, ${m.main.ratio} times the next` : ''}` : 'no card' },
    ...(taskScreen ? [{ clause: 'LAY-9', name: `the task's button in view${at}`, pass: m.taskButton === 'in view', detail: `the main card's primary button: ${m.taskButton}` }] : []),
    ...(taskScreen && aboutPatient ? [{ clause: 'LAY-15', name: `who the task is about, in the task's card${at}`, pass: m.identity.startsWith('in the task'), detail: m.identity }] : []),
    { clause: 'LAY-14', name: `safety content shown, on the first screen, never cut${at}`, pass: !unsafe.length,
      detail: unsafe.length ? list(unsafe) : safetyCount ? `${safetyCount} safety rule(s), each readable on the first screen${views.length ? ' in every view' : ''}` : 'the safety trace names nothing for this screen' },
    ...(m.narratives || views.some((v) => v.m.narratives) ? [{ clause: 'LAY-16', name: `clinical narrative read in full${at}`, pass: !narr.length, detail: narr.length ? `cut off: ${list(narr)}` : 'no marked narrative is cut off' }] : []),
    { clause: 'LAY-5', name: `a visual in every card, a data visual for every figure${at}`, pass: !noVisual.length && !noData.length && !unread.length,
      detail: [noVisual.length && `no visual: ${list(noVisual)}`, noData.length && `a figure with no data visual (an icon or chip does not show it): ${list(noData)}`, unread.length && `a chart without the words to read it (what a bar is, its first and last time; LAY-11 (n)): ${list(unread)}`].filter(Boolean).join('; ') || 'every card has a visual, and every card with a figure a data visual' },
    { clause: 'LAY-6', name: `text in a card${at}`, pass: !many.length && !long.length && !cut.length,
      detail: [many.length && `over 6 label rows: ${list(many)}`, long.length && `running text over 2 lines: ${list(long)}`, cut.length && `cut off: ${list(cut)}`].filter(Boolean).join('; ') || 'at most 6 label rows and 2 lines of running text; nothing cut off' },
    { clause: 'LAY-7', level: 'should', name: `busy, not crowded${at}`, pass: m.cards >= floor && m.cards <= 8 && m.stats <= 4 && m.charts <= 3 && !twoCharts.length,
      detail: `${m.cards} cards (${floor} to 8), ${m.stats} stat cards (at most 4), ${m.charts} charts (at most 3)${twoCharts.length ? `; more than one chart in ${list(twoCharts)}` : ''}` },
    { clause: 'LAY-11', name: `no empty boxes${at}`, pass: !m.empty.length, detail: m.empty.length ? `filled or bordered, holding nothing (LAY-11 (o)): ${list(m.empty)}` : 'no empty box' },
    { clause: 'LAY-11', name: `no letters standing for a thing${at}`, pass: !letters.length,
      detail: letters.length ? `${letters.length} letter tile(s): ${list(letters)}; show the icon of the kind (LAY-5), or mark people's initials data-initials="identify"` : 'no letter tiles' },
    { clause: 'LAY-8', name: `no empty patch${at}`, pass: !patches.length, detail: patches.length ? `empty patch: ${list(patches)}` : 'no empty patch in any card wholly on the first screen' },
    { clause: 'LAY-8', level: 'should', name: `content fill${at}`, pass: !fillOut.length,
      detail: fillOut.length ? `fill outside 15% to 60%: ${list(fillOut)}` : `fill ${m.per.filter((p) => p.whole).map((p) => p.fill + '%' + (p.dense ? ' (dense)' : '')).join(', ')}` },
  ];
}

// LAY-14 alone, for the widths where the layout clauses are not measured (tablet and phone): the same options as composition
export async function safetyContent(page, opts = {}) {
  return (await composition(page, opts)).filter((r) => r.clause === 'LAY-14');
}

// LAY-15 alone, for the tablet and phone widths: pass taskScreen and aboutPatient as for composition
export async function taskIdentity(page, opts = {}) {
  return (await composition(page, { safety: [], ...opts, taskScreen: true, aboutPatient: true })).filter((r) => r.clause === 'LAY-15');
}
