// Test fixture for flow-kit's self-test. Not an example screen and not a layout to copy (SCP-8).
// A test switches defects on with window.FLOWKIT_DEFECTS (an init script) so each check can be shown to catch one.
// Icons are placeholder shapes tagged with data-icon; a product takes its icons from PrimeIcons (FND-12).
(function () {
  const DEFECTS = new Set(window.FLOWKIT_DEFECTS || []);
  const bad = (d) => DEFECTS.has(d);
  if (bad('dark-structure')) document.documentElement.classList.add('fx-dark-defect');
  const $ = (s, r = document) => r.querySelector(s);
  const esc = (s) => String(s).replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
  const store = {
    get: (k, d) => { try { const v = sessionStorage.getItem(k); return v ? JSON.parse(v) : d; } catch { return d; } },
    set: (k, v) => { try { sessionStorage.setItem(k, JSON.stringify(v)); } catch {} },
    del: (k) => { try { sessionStorage.removeItem(k); } catch {} },
  };

  // Synthetic test patients. T-0007 and T-0017 are a look-alike pair (UX-4).
  const PATIENTS = [];
  for (let i = 1; i <= 30; i++) {
    PATIENTS.push({ id: `T-${String(i).padStart(4, '0')}`, name: `Test Patient ${String.fromCharCode(64 + ((i - 1) % 26) + 1)}${i}`,
      dob: `19${50 + (i % 40)}-0${1 + (i % 9)}-1${i % 10}`, status: i % 3 === 0 ? 'none' : i % 3 === 1 ? 'nka' : 'list' });
  }
  Object.assign(PATIENTS[6], { name: 'Test Patient Amira', dob: '1980-04-12', status: 'none' });
  Object.assign(PATIENTS[16], { name: 'Test Patient Amirah', dob: '1980-04-21', status: 'none' });
  const patient = (id) => PATIENTS.find((p) => p.id === id);
  const allergyOf = (p) => store.get(`allergy:${p.id}`, { status: p.status, entries: p.status === 'list' ? [{ substance: 'Latex', reaction: 'Hives', severity: 'Moderate' }] : [], date: '2026-11-01' });

  const ICON = {
    'triangle-alert': '<polygon points="12,3 22,21 2,21" fill="none" stroke="currentColor" stroke-width="1.8"/>',
    'circle-check': '<circle cx="12" cy="12" r="9" fill="none" stroke="currentColor" stroke-width="1.8"/><polyline points="8,12 11,15 16,9" fill="none" stroke="currentColor" stroke-width="1.8"/>',
    'octagon-alert': '<polygon points="8,2 16,2 22,8 22,16 16,22 8,22 2,16 2,8" fill="none" stroke="currentColor" stroke-width="1.8"/><line x1="12" y1="7" x2="12" y2="13" stroke="currentColor" stroke-width="1.8"/>',
  };
  const icon = (n) => `<svg data-icon="${n}" aria-hidden="true" viewBox="0 0 24 24">${ICON[n]}</svg>`;

  function allergyBadge(a) {
    if (bad('colour-only')) {
      const cls = { none: 'fx-state-none', nka: 'fx-state-nka', list: 'fx-state-list' }[a.status];
      return `<button type="button" class="fx-allergy ${cls}" id="allergy-status" aria-expanded="false"><span class="fx-dot"></span>Allergies</button>`;
    }
    if (a.status === 'none') return `<button type="button" class="fx-allergy fx-state-none" id="allergy-status" aria-expanded="false">${icon('triangle-alert')}Allergies not recorded</button>`;
    if (a.status === 'nka') return `<button type="button" class="fx-allergy fx-state-nka" id="allergy-status" aria-expanded="false">${icon('circle-check')}No known allergies, confirmed ${esc(a.date)}</button>`;
    const list = a.entries.map((e) => `${e.substance} (${e.severity.toLowerCase()}, ${e.reaction.toLowerCase()})`).join('; ');
    return `<button type="button" class="fx-allergy fx-state-list" id="allergy-status" aria-expanded="false">${icon('octagon-alert')}Allergies: ${esc(list)}</button>`;
  }

  // ---------- ward list ----------
  function ward() {
    const params = new URLSearchParams(location.search);
    const status = params.get('status');
    const q = $('#q');
    q.value = bad('filter-not-in-address') ? '' : params.get('q') || '';
    const notRecorded = PATIENTS.filter((p) => allergyOf(p).status === 'none').length;
    const shownCount = bad('count-mismatch') ? notRecorded + 1 : notRecorded;
    $('#summary').innerHTML = `<a class="stat-card" id="not-recorded" href="ward.html?status=none" aria-label="Show ${shownCount} patients with allergies not recorded">
      <div><div class="stat-card__value">${shownCount}</div><span class="stat-card__label">Allergies not recorded</span></div></a>`;
    const render = () => {
      const term = q.value.trim().toLowerCase();
      const rows = PATIENTS.filter((p) => (!status || allergyOf(p).status === status) &&
        (!term || p.name.toLowerCase().includes(term) || p.id.toLowerCase().includes(term)));
      $('#filters').innerHTML = status
        ? `<a class="chip" id="remove-filter" href="ward.html${term ? `?q=${encodeURIComponent(term)}` : ''}" aria-label="Remove filter: allergies not recorded">Allergies not recorded ✕</a>` : '';
      $('#list').innerHTML = rows.map((p) => `<a class="fx-item" data-patient="${p.id}" href="patient.html?id=${p.id}">
        <strong data-id="name">${esc(p.name)}</strong>${bad('name-only') ? '' : `<span data-id="mrn">${p.id}</span><span data-id="dob">${p.dob}</span>`}</a>`).join('');
    };
    q.addEventListener('input', () => {
      render();
      if (!bad('filter-not-in-address')) {
        const u = new URL(location.href);
        if (q.value) u.searchParams.set('q', q.value); else u.searchParams.delete('q');
        history.replaceState(null, '', u);
      }
    });
    addEventListener('pageshow', () => { if (bad('back-resets')) { q.value = ''; render(); window.scrollTo(0, 0); } });
    render();
  }

  // ---------- patient ----------
  function patientPage() {
    const p = patient(new URLSearchParams(location.search).get('id')) || PATIENTS[0];
    const draftKey = `draft:${p.id}`;
    const banner = () => `<section class="fx-banner" id="patient-banner" aria-label="Patient banner">
        <span class="fx-name" data-id="name">${esc(p.name)}</span><span data-id="mrn">${p.id}</span><span data-id="dob">${p.dob}</span>
        <span id="allergy-slot">${allergyBadge(allergyOf(p))}</span>
        <span class="fx-row">
          <button type="button" class="fx-icon-btn${bad('icon-off-centre') ? ' fx-icon-shift' : ''}" id="mark-reviewed" aria-label="Mark reviewed">${icon('circle-check')}</button>
          <button type="button" class="secondary-btn${bad('small-target') ? ' fx-small-btn' : ''}" id="open-entry">Add allergy</button>
          ${allergyOf(p).status === 'none' ? '<button type="button" class="secondary-btn" id="nka">No known allergies</button>' : ''}
        </span>
      </section>
      <div class="fx-panel" id="entries" hidden aria-label="Allergy entries"></div>`;
    const tabs = ['Summary', 'Medicines', 'Notes'];
    const tabIndex = Math.max(0, tabs.indexOf(decodeURIComponent(location.hash.slice(1))));
    $('#app').innerHTML = `
      ${bad('banner-low') ? '<div class="fx-hero">Visit details</div>' : ''}
      ${bad('banner-summary-only') ? '' : banner()}
      <div class="tabs" role="tablist" aria-label="Patient record">
        ${tabs.map((t, i) => `<button class="tab" role="tab" id="tab-${i}" aria-selected="${i === tabIndex}" aria-controls="panel" tabindex="${i === tabIndex ? 0 : -1}"><span>${t}</span></button>`).join('')}
      </div>
      <div class="tab-panel fx-panel" role="tabpanel" id="panel" aria-labelledby="tab-${tabIndex}"></div>`;
    const panel = $('#panel');
    const showTab = (i) => {
      tabs.forEach((_, j) => { const b = $(`#tab-${j}`); b.setAttribute('aria-selected', String(i === j)); b.tabIndex = i === j ? 0 : -1; });
      panel.setAttribute('aria-labelledby', `tab-${i}`);
      history.replaceState(null, '', `#${tabs[i]}`);
      panel.innerHTML = (bad('banner-summary-only') && i === 0 ? banner() : '') +
        `<h2>${tabs[i]}</h2><p>Test content for the ${tabs[i].toLowerCase()} tab.</p>` +
        (bad('tiny-text') ? '<p class="fx-tiny">Last updated by the test runner.</p>' : '') +
        (bad('overflow') && i === 0 ? '<div class="fx-wide"></div>' : '') +
        (bad('px-text') && i === 0 ? '<p class="fx-px-text">Ward note set in a fixed pixel size.</p>' : '') +
        (bad('fixed-control') && i === 0 ? '<button type="button" class="secondary-btn fx-fixed-btn">Record observation</button>' : '');
      wireBanner();
    };
    tabs.forEach((_, i) => $(`#tab-${i}`).addEventListener('click', () => showTab(i)));

    function refreshAllergy() {
      $('#allergy-slot').innerHTML = allergyBadge(allergyOf(p));
      const nka = $('#nka');
      if (nka && allergyOf(p).status !== 'none') nka.remove();
      wireStatus();
    }
    function wireStatus() {
      const s = $('#allergy-status');
      if (!s) return;
      s.onclick = () => {
        const e = $('#entries');
        const a = allergyOf(p);
        e.innerHTML = `<h2>Allergy entries</h2>${a.entries.length ? `<ul>${a.entries.map((x) => `<li>${esc(x.substance)}: ${esc(x.reaction)}, ${esc(x.severity)}</li>`).join('')}</ul>` : `<p>${a.status === 'nka' ? 'No known allergies.' : 'Not recorded yet.'}</p>`}`;
        e.hidden = !e.hidden;
        s.setAttribute('aria-expanded', String(!e.hidden));
      };
    }
    function wireBanner() {
      wireStatus();
      const add = $('#open-entry');
      if (add) add.onclick = () => openAdd({});
      const nka = $('#nka');
      if (nka) nka.onclick = openNka;
    }

    // open-entry dialog
    const SUBSTANCES = ['Penicillin', 'Penicillamine', 'Peanut', 'Pecan', 'Latex', 'Aspirin'];
    const dlg = $('#entry-dialog');
    let draft = {};
    const save = () => { if (!bad('no-draft')) store.set(draftKey, { ...draft, open: true }); };
    function openAdd(d) {
      draft = { substance: d.substance || '', coded: d.coded || '', reaction: d.reaction || '', severity: d.severity || '' };
      $('#entry-title').textContent = `Add allergy for ${p.name}`;
      $('#entry-ids').innerHTML = bad('name-only') ? '' : `<span data-id="mrn">${p.id}</span> · <span data-id="dob">${p.dob}</span>`;
      $('#substance').value = draft.substance;
      renderOptions();
      setChoice('reaction', draft.reaction);
      setChoice('severity', draft.severity);
      dlg.hidden = false;
      $('#substance').focus();
    }
    function renderOptions() {
      const term = $('#substance').value.trim().toLowerCase();
      const hits = term.length >= 3 ? SUBSTANCES.filter((s) => s.toLowerCase().startsWith(term)) : [];
      $('#options').innerHTML = hits.map((s) => `<button type="button" class="fx-choice" role="option" aria-selected="${draft.coded === s}" data-value="${s}">${s}</button>`).join('');
      $('#options').querySelectorAll('[role=option]').forEach((b) => b.addEventListener('click', () => {
        draft.coded = b.dataset.value; draft.substance = b.dataset.value; $('#substance').value = b.dataset.value; renderOptions(); save();
      }));
    }
    function setChoice(group, value) {
      $(`#${group}`).querySelectorAll('[role=radio]').forEach((b) => b.setAttribute('aria-checked', String(b.dataset.value === value)));
    }
    $('#substance').addEventListener('input', () => { draft.substance = $('#substance').value; draft.coded = ''; renderOptions(); save(); });
    ['reaction', 'severity'].forEach((g) => $(`#${g}`).querySelectorAll('[role=radio]').forEach((b) => b.addEventListener('click', () => {
      draft[g] = b.dataset.value; setChoice(g, draft[g]); save();
    })));
    $('#entry-cancel').addEventListener('click', () => { dlg.hidden = true; store.del(draftKey); });
    $('#entry-save').addEventListener('click', () => {
      if (!draft.coded || !draft.reaction || !draft.severity) { $('#entry-error').hidden = false; return; }
      const a = allergyOf(p);
      store.set(`allergy:${p.id}`, { status: 'list', entries: [...a.entries, { substance: draft.coded, reaction: draft.reaction, severity: draft.severity }], date: '2026-11-14' });
      store.del(draftKey);
      dlg.hidden = true;
      if (bad('reload-on-save')) { location.reload(); return; }
      refreshAllergy();
      const t = $('#toast'); t.hidden = false; t.lastChild.textContent = 'Allergy saved';
    });

    // no-known-allergies confirmation
    const nkaDlg = $('#nka-dialog');
    function openNka() {
      $('#nka-text').textContent = `Record no known allergies for ${p.name} (${p.id})? The patient or a carer confirmed it today.`;
      nkaDlg.hidden = false;
      $('#nka-cancel').focus();
    }
    $('#nka-cancel').addEventListener('click', () => { nkaDlg.hidden = true; });
    $('#nka-confirm').addEventListener('click', () => {
      store.set(`allergy:${p.id}`, { status: 'nka', entries: [], date: '2026-11-14' });
      nkaDlg.hidden = true;
      refreshAllergy();
    });

    showTab(tabIndex);
    const d = store.get(draftKey, null);
    if (d && d.open && !bad('no-draft')) openAdd(d);
  }

  if (document.body.dataset.page === 'ward') ward(); else patientPage();
})();
