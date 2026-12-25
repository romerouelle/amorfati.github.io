(function () {
  'use strict';

  const db = window.AMORFATI_DATAPACKS_DB;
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

  const SECTION_LABELS = {
    id: [
      ['overview', '1. Overview'],
      ['features', '2. Fitur Utama'],
      ['structures', '3. Struktur'],
      ['mobsBosses', '4. Mob & Boss'],
      ['itemsEquipment', '5. Item & Equipment'],
      ['enchantments', '6. Enchantments'],
      ['lootRewards', '7. Loot & Rewards'],
      ['recipes', '8. Recipes'],
      ['abilities', '9. Abilities'],
      ['howToObtain', '10. Cara Mendapatkan'],
      ['knownIssues', '11. Known Issues'],
      ['compatibility', '12. Versi & Kompatibilitas']
    ],
    en: [
      ['overview', '1. Overview'],
      ['features', '2. Key Features'],
      ['structures', '3. Structures'],
      ['mobsBosses', '4. Mobs & Bosses'],
      ['itemsEquipment', '5. Items & Equipment'],
      ['enchantments', '6. Enchantments'],
      ['lootRewards', '7. Loot & Rewards'],
      ['recipes', '8. Recipes'],
      ['abilities', '9. Abilities'],
      ['howToObtain', '10. How to Obtain'],
      ['knownIssues', '11. Known Issues'],
      ['compatibility', '12. Version & Compatibility']
    ]
  };

  function renderKpis(l) {
    const host = document.getElementById('dp-kpis');
    if (!host) return;
    const total = db.datapacks.length;
    const activeDatapacks = db.meta && typeof db.meta.activeDatapacks === 'number'
      ? db.meta.activeDatapacks
      : db.datapacks.filter((d) => d.status === 'ACTIVE').length;
    const contentPacks = db.meta && typeof db.meta.contentPacks === 'number'
      ? db.meta.contentPacks
      : 0;
    const pending = db.datapacks.filter((d) => d.status !== 'ACTIVE').length;
    const dims = new Set(db.datapacks.map((d) => d.dimension)).size;
    const items = l === 'en'
      ? [
          [String(activeDatapacks), 'Active /world/datapacks/'],
          [String(contentPacks), pending > 0 ? 'Content Pack / Pending Auth' : 'Active Content Pack (v12)'],
          [String(dims), 'Dimension Groups'],
          [String(total), 'Documented Entries (12 Sections)']
        ]
      : [
          [String(activeDatapacks), 'Datapack Aktif di Server'],
          [String(contentPacks), pending > 0 ? 'Content Pack / Menunggu Auth' : 'Content Pack Aktif (v12)'],
          [String(dims), 'Cakupan Dimensi'],
          [String(total), 'Entri Lengkap (12 Bagian)']
        ];
    host.innerHTML = items.map(([v, lbl]) =>
      `<div class="dp-kpi"><div class="dp-kpi-val">${esc(v)}</div><div class="dp-kpi-lbl">${esc(lbl)}</div></div>`
    ).join('');
  }

  function renderJumpStrip(list) {
    const host = document.getElementById('dp-jump-strip');
    if (!host) return;
    host.innerHTML = list.map((d) =>
      `<a class="dp-chip" href="#dp-${esc(d.slug)}">${esc(d.name)}</a>`
    ).join('');
  }

  function renderCards() {
    const l = lang();
    const q = (document.getElementById('dp-search')?.value || '').trim().toLowerCase();
    const cat = document.getElementById('dp-filter-cat')?.value || 'all';
    const dim = document.getElementById('dp-filter-dim')?.value || 'all';

    renderKpis(l);

    const filtered = db.datapacks.filter((d) => {
      if (cat !== 'all' && d.category !== cat) return false;
      if (dim !== 'all' && d.dimension !== dim && !(dim === 'all')) return false;
      if (!q) return true;
      const blob = JSON.stringify({
        name: d.name,
        file: d.fileName,
        dev: d.developer,
        cat: d.category,
        dim: d.dimension,
        c: d[l]
      }).toLowerCase();
      return blob.includes(q);
    });

    const countEl = document.getElementById('dp-result-count');
    if (countEl) {
      countEl.textContent = l === 'en'
        ? `Showing ${filtered.length} of ${db.datapacks.length} entries`
        : `Menampilkan ${filtered.length} dari ${db.datapacks.length} entri`;
    }

    renderJumpStrip(filtered);

    const empty = document.getElementById('dp-empty');
    const grid = document.getElementById('dp-grid');
    if (!grid) return;

    if (filtered.length === 0) {
      grid.innerHTML = '';
      if (empty) empty.classList.add('show');
      return;
    }
    if (empty) empty.classList.remove('show');

    const labels = SECTION_LABELS[l] || SECTION_LABELS.id;
    const expandTxt = l === 'en' ? 'Collapse / Expand' : 'Buka / Tutup';
    const officialLbl = l === 'en' ? 'Official Datapack Features' : 'Fitur Resmi Datapack';
    const modLbl = l === 'en' ? 'AMORFATI Modifications' : 'Perubahan AMORFATI';
    const disLbl = l === 'en' ? 'Disabled / Untested' : 'Dinonaktifkan / Belum Diuji';
    const sourceLbl = l === 'en' ? 'Official Source' : 'Sumber Resmi';

    grid.innerHTML = filtered.map((d, idx) => {
      const c = d[l] || d.id;
      const isWait = d.status !== 'ACTIVE';
      const statusCls = isWait ? 'dp-badge-wait' : 'dp-badge-active';
      const statusText = d.statusLabel ? (d.statusLabel[l] || d.statusLabel.id) : d.status;
      const secsHtml = labels.map(([key, title]) => `
        <div class="dp-sec-item">
          <h4>${esc(title)}</h4>
          <p>${esc(c.sections[key] || '-')}</p>
        </div>
      `).join('');

      return `
        <article id="dp-${esc(d.slug)}" class="dp-card${isWait ? ' is-content-pack' : ''}${idx > 2 && !q ? ' collapsed' : ''}">
          <div class="dp-card-head" role="button" tabindex="0" aria-expanded="${idx <= 2 || q ? 'true' : 'false'}" data-dp-toggle="${esc(d.slug)}">
            <div class="dp-card-head-main">
              <div style="display:flex;flex-wrap:wrap;gap:6px;margin-bottom:8px;">
                <span class="dp-badge ${statusCls}">${esc(statusText)}</span>
                <span class="dp-badge dp-badge-cat">${esc(d.categoryLabel[l] || d.category)}</span>
                <span class="dp-badge dp-badge-dim">${esc(d.dimensionLabel[l] || d.dimension)}</span>
              </div>
              <h3 class="dp-card-title">${esc(d.name)}</h3>
              <div class="dp-card-meta">
                <span>v${esc(d.version)}</span>
                <span>•</span>
                <span>${esc(d.developer)}</span>
                <span>•</span>
                <span>${esc(d.fileSize)}</span>
              </div>
              <p class="dp-summary-text">${esc(c.summary)}</p>
            </div>
            <button type="button" class="dp-toggle-btn" data-dp-toggle="${esc(d.slug)}">${esc(expandTxt)}</button>
          </div>
          <div class="dp-card-body">
            <div class="dp-policy-strip">
              <div class="dp-policy-box is-official"><strong>${esc(officialLbl)}</strong>${esc(c.officialFeatures)}</div>
              <div class="dp-policy-box is-mod"><strong>${esc(modLbl)}</strong>${esc(c.amorfatiChanges)}</div>
              <div class="dp-policy-box is-disabled"><strong>${esc(disLbl)}</strong>${esc(c.disabledOrUntested)}</div>
            </div>
            <div class="dp-sections-grid">${secsHtml}</div>
            <div class="dp-source-line">
              <span>${esc(sourceLbl)}: <a href="${esc(d.sourceUrl)}" target="_blank" rel="noopener">${esc(d.sourceLabel)}</a></span>
              <span>File: <code>${esc(d.fileName)}</code></span>
            </div>
          </div>
        </article>
      `;
    }).join('');
  }

  function bindEvents() {
    const search = document.getElementById('dp-search');
    const cat = document.getElementById('dp-filter-cat');
    const dim = document.getElementById('dp-filter-dim');
    const reset = document.getElementById('dp-reset-btn');
    const emptyReset = document.getElementById('dp-empty-reset');
    const expandAll = document.getElementById('dp-expand-all');
    const collapseAll = document.getElementById('dp-collapse-all');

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
      document.querySelectorAll('.dp-card').forEach((el) => {
        el.classList.remove('collapsed');
        const h = el.querySelector('.dp-card-head');
        if (h) h.setAttribute('aria-expanded', 'true');
      });
    });
    if (collapseAll) collapseAll.addEventListener('click', () => {
      document.querySelectorAll('.dp-card').forEach((el) => {
        el.classList.add('collapsed');
        const h = el.querySelector('.dp-card-head');
        if (h) h.setAttribute('aria-expanded', 'false');
      });
    });

    document.addEventListener('click', (ev) => {
      const target = ev.target.closest('[data-dp-toggle]');
      if (!target) return;
      const slug = target.getAttribute('data-dp-toggle');
      const card = document.getElementById(`dp-${slug}`);
      if (!card) return;
      card.classList.toggle('collapsed');
      const h = card.querySelector('.dp-card-head');
      if (h) h.setAttribute('aria-expanded', card.classList.contains('collapsed') ? 'false' : 'true');
    });

    document.addEventListener('keydown', (ev) => {
      if ((ev.key === 'Enter' || ev.key === ' ') && ev.target.matches('.dp-card-head[data-dp-toggle]')) {
        ev.preventDefault();
        ev.target.click();
      }
    });

    window.addEventListener('amorfati:langchange', renderCards);
  }

  renderCards();
  bindEvents();
})();
