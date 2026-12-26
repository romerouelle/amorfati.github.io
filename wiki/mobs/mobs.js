(function () {
  'use strict';

  const db = window.AMORFATI_MOBS_DB;
  if (!db) return;

  function lang() {
    return window.AmorfatiI18n ? window.AmorfatiI18n.getLang() : 'id';
  }

  function esc(str) {
    return String(str == null ? '' : str)
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;')
      .replace(/'/g, '&#39;');
  }

  const FIELD_LABELS = {
    id: [
      ['stats', '1. Statistik & Pertahanan', ''],
      ['spawnRules', '2. Aturan Spawn & Lokasi', 'is-spawn'],
      ['abilities', '3. Skill & Kemampuan', ''],
      ['dropsAndMmr', '4. Drop & Hadiah MMR', ''],
      ['strategy', '5. Strategi Bertarung', ''],
      ['knownNotes', '6. Catatan Server', 'is-notes']
    ],
    en: [
      ['stats', '1. Stats & Defense', ''],
      ['spawnRules', '2. Spawn Rules & Locations', 'is-spawn'],
      ['abilities', '3. Skills & Abilities', ''],
      ['dropsAndMmr', '4. Drops & MMR Rewards', ''],
      ['strategy', '5. Combat Strategy', ''],
      ['knownNotes', '6. Server Notes', 'is-notes']
    ]
  };

  function renderKpis(l) {
    const host = document.getElementById('mb-kpis');
    if (!host) return;
    const total = db.mobs.length;
    const rules = (db.spawnRules || []).length;
    const cats = new Set(db.mobs.map((m) => m.category)).size;
    const items = l === 'en'
      ? [
          [String(total), 'Verified Boss & Mob Systems'],
          ['1,000,000', 'Max Boss HP (Ender Dragon)'],
          [String(rules), 'Global Spawn & Farm Rules'],
          [String(cats), 'Plugin & Custom Tiers']
        ]
      : [
          [String(total), 'Sistem Boss & Mob Terverifikasi'],
          ['1.000.000', 'HP Boss Tertinggi (Ender Dragon)'],
          [String(rules), 'Aturan Spawn & Farm Global'],
          [String(cats), 'Tier Plugin & Kustom']
        ];
    host.innerHTML = items.map(([v, lbl]) =>
      `<div class="mb-kpi"><div class="mb-kpi-val">${esc(v)}</div><div class="mb-kpi-lbl">${esc(lbl)}</div></div>`
    ).join('');
  }

  function renderGlobalRules(l) {
    const host = document.getElementById('mb-rules-grid');
    if (!host) return;
    host.innerHTML = (db.spawnRules || []).map((r) => {
      const c = r[l] || r.id;
      const badge = r.badge ? (r.badge[l] || r.badge.id) : '';
      return `
        <article class="mb-rule-card">
          <span class="mb-rule-badge">${esc(badge)}</span>
          <h3>${esc(c.title)}</h3>
          <p class="mb-rule-summary">${esc(c.summary)}</p>
          <p class="mb-rule-details">${esc(c.details)}</p>
        </article>
      `;
    }).join('');
  }

  function renderJumpStrip(list) {
    const host = document.getElementById('mb-jump-strip');
    if (!host) return;
    host.innerHTML = list.map((m) =>
      `<a class="mb-chip" href="#mob-${esc(m.slug)}">${esc(m.name)}</a>`
    ).join('');
  }

  function renderCards() {
    const l = lang();
    const q = (document.getElementById('mb-search')?.value || '').trim().toLowerCase();
    const cat = document.getElementById('mb-filter-cat')?.value || 'all';
    const dim = document.getElementById('mb-filter-dim')?.value || 'all';

    renderKpis(l);
    renderGlobalRules(l);

    const filtered = db.mobs.filter((m) => {
      if (cat !== 'all' && m.category !== cat) return false;
      if (dim !== 'all' && m.dimension !== dim) return false;
      if (!q) return true;
      const blob = JSON.stringify({
        name: m.name,
        internalId: m.internalId,
        hpRange: m.hpRange,
        mmr: m.mmr,
        cat: m.categoryLabel,
        dim: m.dimensionLabel,
        c: m[l]
      }).toLowerCase();
      return blob.includes(q);
    });

    const countEl = document.getElementById('mb-result-count');
    if (countEl) {
      countEl.textContent = l === 'en'
        ? `Showing ${filtered.length} of ${db.mobs.length} mob entries`
        : `Menampilkan ${filtered.length} dari ${db.mobs.length} entri mob`;
    }

    renderJumpStrip(filtered);

    const empty = document.getElementById('mb-empty');
    const grid = document.getElementById('mb-grid');
    if (!grid) return;

    if (filtered.length === 0) {
      grid.innerHTML = '';
      if (empty) empty.classList.add('show');
      return;
    }
    if (empty) empty.classList.remove('show');

    const fields = FIELD_LABELS[l] || FIELD_LABELS.id;
    const expandTxt = l === 'en' ? 'Collapse / Expand' : 'Buka / Tutup';
    const srcLbl = l === 'en' ? 'Verified Source' : 'Sumber Terverifikasi';

    grid.innerHTML = filtered.map((m, idx) => {
      const c = m[l] || m.id;
      const boxesHtml = fields.map(([key, title, cls]) => `
        <div class="mb-detail-box ${cls}">
          <h4>${esc(title)}</h4>
          <p>${esc(c[key] || '-')}</p>
        </div>
      `).join('');

      return `
        <article id="mob-${esc(m.slug)}" class="mb-card${idx > 4 && !q ? ' collapsed' : ''}">
          <div class="mb-card-head" role="button" tabindex="0" aria-expanded="${idx <= 4 || q ? 'true' : 'false'}" data-mb-toggle="${esc(m.slug)}">
            <div class="mb-card-head-main">
              <div class="mb-badges">
                <span class="mb-badge mb-badge-hp">${esc(m.hpRange)}</span>
                <span class="mb-badge mb-badge-mmr">${esc(m.mmr)}</span>
                <span class="mb-badge mb-badge-cat">${esc(m.categoryLabel[l] || m.category)}</span>
                <span class="mb-badge mb-badge-dim">${esc(m.dimensionLabel[l] || m.dimension)}</span>
              </div>
              <h3 class="mb-card-title">${esc(m.name)}</h3>
              <div class="mb-card-id">${esc(m.internalId)}</div>
              <p class="mb-summary-text">${esc(c.summary)}</p>
            </div>
            <button type="button" class="mb-toggle-btn" data-mb-toggle="${esc(m.slug)}">${esc(expandTxt)}</button>
          </div>
          <div class="mb-card-body">
            <div class="mb-detail-grid">${boxesHtml}</div>
            <div class="mb-source-line">${esc(srcLbl)}: ${esc(m.verifiedSource)}</div>
          </div>
        </article>
      `;
    }).join('');
  }

  function bindEvents() {
    const search = document.getElementById('mb-search');
    const cat = document.getElementById('mb-filter-cat');
    const dim = document.getElementById('mb-filter-dim');
    const reset = document.getElementById('mb-reset-btn');
    const emptyReset = document.getElementById('mb-empty-reset');
    const expandAll = document.getElementById('mb-expand-all');
    const collapseAll = document.getElementById('mb-collapse-all');

    if (search) search.addEventListener('input', renderCards);
    if (cat) cat.addEventListener('change', renderCards);
    if (dim) dim.addEventListener('change', renderCards);

    const doReset = () => {
      if (search) search.value = '';
      if (cat) cat.value = 'all';
      if (dim) dim.value = 'all';
      renderCards();
    };
    if (reset) reset.addEventListener('click', doReset);
    if (emptyReset) emptyReset.addEventListener('click', doReset);

    if (expandAll) expandAll.addEventListener('click', () => {
      document.querySelectorAll('.mb-card').forEach((el) => {
        el.classList.remove('collapsed');
        const h = el.querySelector('.mb-card-head');
        if (h) h.setAttribute('aria-expanded', 'true');
      });
    });
    if (collapseAll) collapseAll.addEventListener('click', () => {
      document.querySelectorAll('.mb-card').forEach((el) => {
        el.classList.add('collapsed');
        const h = el.querySelector('.mb-card-head');
        if (h) h.setAttribute('aria-expanded', 'false');
      });
    });

    document.addEventListener('click', (ev) => {
      const target = ev.target.closest('[data-mb-toggle]');
      if (!target) return;
      const slug = target.getAttribute('data-mb-toggle');
      const card = document.getElementById(`mob-${slug}`);
      if (!card) return;
      card.classList.toggle('collapsed');
      const h = card.querySelector('.mb-card-head');
      if (h) h.setAttribute('aria-expanded', card.classList.contains('collapsed') ? 'false' : 'true');
    });

    document.addEventListener('keydown', (ev) => {
      if ((ev.key === 'Enter' || ev.key === ' ') && ev.target.matches('.mb-card-head[data-mb-toggle]')) {
        ev.preventDefault();
        ev.target.click();
      }
    });

    window.addEventListener('amorfati:langchange', renderCards);
  }

  renderCards();
  bindEvents();
})();
