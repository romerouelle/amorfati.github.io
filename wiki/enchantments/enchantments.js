(function () {
  'use strict';

  const DB = window.AMORFATI_ENCHANTS_DB;
  if (!DB) {
    console.error('[AMORFATI] enchantments-db.js failed to load.');
    return;
  }

  const i18n = window.AmorfatiI18n;
  const lang = () => (i18n ? i18n.getLang() : 'id');
  const tr = (key, fallback) => {
    if (!i18n) return fallback || key;
    const v = i18n.t(key);
    return v === key ? (fallback || key) : v;
  };
  const esc = (s) => String(s ?? '').replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
  const toRoman = (n) => {
    const num = Number(n) || 1;
    const map = [[10, 'X'], [9, 'IX'], [5, 'V'], [4, 'IV'], [1, 'I']];
    let rem = num;
    let out = '';
    for (const [v, sym] of map) {
      while (rem >= v) { out += sym; rem -= v; }
    }
    return out || 'I';
  };

  const CAT_ICONS = {
    weapon: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor"><polyline points="14.5 17.5 3 6 3 3 6 3 17.5 14.5"/><line x1="13" y1="19" x2="19" y2="13"/><line x1="16" y1="16" x2="20" y2="20"/></svg>',
    ranged: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor"><path d="M18 6 6 18"/><path d="M6 6c6 0 12 6 12 12"/><polyline points="14 6 18 6 18 10"/></svg>',
    armor: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor"><path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z"/></svg>',
    tool: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor"><path d="M14.7 6.3a1 1 0 0 0 0 1.4l1.6 1.6a1 1 0 0 0 1.4 0l3.77-3.77a6 6 0 0 1-7.94 7.94l-6.91 6.91a2.12 2.12 0 0 1-3-3l6.91-6.91a6 6 0 0 1 7.94-7.94l-3.76 3.76z"/></svg>',
    fishing: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor"><path d="M4 20c0-8 6-16 14-16v10"/><circle cx="18" cy="17" r="3"/></svg>',
    special: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor"><path d="M12 3l1.9 5.8L20 11l-6.1 2.2L12 19l-1.9-5.8L4 11l6.1-2.2z"/></svg>'
  };

  const SRC_LABELS = {
    superenchants: 'SuperEnchants',
    enchantssquared: 'Enchants Squared',
    valhalla_es: 'ValhallaMMO-ES',
    vanilla: 'Vanilla 26.3',
    incendium: 'Incendium',
    stellarity: 'Stellarity',
    dnt: 'DnT',
    elitemobs: 'EliteMobs',
    fmm: 'FMM (MagmaCore)'
  };

  let state = {
    query: '',
    source: 'all',
    category: 'all',
    status: 'all',
    showTech: true,
    vanillaSub: 'all',
    compatTab: 'weapon'
  };

  const $ = (sel) => document.querySelector(sel);

  function statusClass(st) {
    return 'st-' + String(st || 'not-tested').toLowerCase().replace(/\s+/g, '-');
  }

  function renderKpis() {
    const m = DB.meta;
    const isEn = lang() === 'en';
    const items = [
      { val: m.totalRegistered, label: isEn ? 'Total Registered' : 'Total Terdaftar', cls: '' },
      { val: m.playerFacing, label: isEn ? 'Player-Facing' : 'Enchant Pemain', cls: 'is-cyan' },
      { val: m.technicalMarkers, label: isEn ? 'Technical Markers' : 'Penanda Teknis', cls: 'is-purple' },
      { val: m.byStatus.PASS, label: 'PASS', cls: 'is-pass' },
      { val: m.byStatus.WARNING, label: 'WARNING', cls: 'is-warn' },
      { val: m.byStatus.FAILED, label: 'FAILED', cls: 'is-fail' },
      { val: m.byStatus.DISABLED, label: 'DISABLED', cls: '' }
    ];
    $('#enc-kpis').innerHTML = items.map((it) => `
      <div class="enc-kpi">
        <div class="enc-kpi-val ${it.cls}">${esc(it.val)}</div>
        <div class="enc-kpi-label">${esc(it.label)}</div>
      </div>
    `).join('');
  }

  function renderSources() {
    const isEn = lang() === 'en';
    $('#enc-sources-summary').textContent = isEn
      ? `${DB.sources.length} active sources · ${DB.zeroEnchantSources.length} zero-enchant verified`
      : `${DB.sources.length} sumber aktif · ${DB.zeroEnchantSources.length} terverifikasi 0 enchant`;
    const rows = DB.sources.map((s) => `
      <tr>
        <td><strong>${esc(s.name)}</strong><br/><code style="font-size:0.75rem;color:var(--enc-cyan)">${esc(s.version)}</code></td>
        <td>${esc(s.type)}</td>
        <td style="font-family:var(--font-mono);color:var(--enc-amber)">${esc(s.playerCount)}</td>
        <td style="font-family:var(--font-mono);color:#DDD6FE">${esc(s.techCount)}</td>
        <td><span class="enc-badge st-pass">${esc(s.status)}</span></td>
        <td>${esc(isEn ? s.noteEn : s.noteId)}</td>
      </tr>
    `).join('');
    $('#enc-sources-table').innerHTML = `
      <div class="enc-table-wrap">
        <table class="enc-table">
          <thead>
            <tr>
              <th>${esc(isEn ? 'Source / Version' : 'Sumber / Versi')}</th>
              <th>${esc(isEn ? 'Type' : 'Tipe')}</th>
              <th>${esc(isEn ? 'Player' : 'Pemain')}</th>
              <th>${esc(isEn ? 'Technical' : 'Teknis')}</th>
              <th>Status</th>
              <th>${esc(isEn ? 'Notes' : 'Catatan')}</th>
            </tr>
          </thead>
          <tbody>${rows}</tbody>
        </table>
      </div>
    `;
  }

  function renderEnchantCard(e) {
    const isEn = lang() === 'en';
    const loc = isEn ? e.en : e.id;
    const hasDiff = loc.actualEffect !== loc.intendedEffect;
    const diffClass = e.status === 'FAILED' ? '' : 'is-warn';
    const labels = isEn
      ? { trigger: 'Trigger', compat: 'Compatible Items', conflict: 'Conflicts', obtain: 'Obtaining', notes: 'Notes', intended: 'Intended Effect', actual: 'Actual Server Effect', maxLv: 'Max' }
      : { trigger: 'Pemicu', compat: 'Item Kompatibel', conflict: 'Konflik', obtain: 'Cara Memperoleh', notes: 'Catatan', intended: 'Efek Rencana', actual: 'Efek Aktual Server', maxLv: 'Maks' };

    return `
      <article class="enc-card src-${esc(e.source)}${e.status === 'DISABLED' ? ' is-disabled' : ''}${e.status === 'FAILED' ? ' is-failed' : ''}${e.isTechnical ? ' is-technical' : ''}">
        <div class="enc-card-top">
          <div class="enc-card-title-group">
            <div class="enc-cat-icon" aria-hidden="true">${CAT_ICONS[e.category] || CAT_ICONS.special}</div>
            <div style="min-width:0">
              <h3 class="enc-card-name">${esc(e.name)}</h3>
              <span class="enc-card-id">${esc(e.internalId)}</span>
            </div>
          </div>
          <div class="enc-badge-row">
            <span class="enc-badge lv">${esc(labels.maxLv)} Lv. ${esc(toRoman(e.maxLevel))}</span>
            <span class="enc-badge src">${esc(SRC_LABELS[e.source] || e.source)}</span>
            ${e.isTechnical ? `<span class="enc-badge tech">${esc(isEn ? 'TECHNICAL' : 'TEKNIS')}</span>` : ''}
            <span class="enc-badge ${statusClass(e.status)}">${esc(e.status)}</span>
          </div>
        </div>
        <p class="enc-card-desc">${esc(loc.description)}</p>
        ${hasDiff ? `
          <div class="enc-diff-box ${diffClass}">
            <div><strong>${esc(labels.intended)}:</strong> ${esc(loc.intendedEffect)}</div>
            <div style="margin-top:3px"><strong>${esc(labels.actual)}:</strong> ${esc(loc.actualEffect)}</div>
          </div>
        ` : ''}
        <div class="enc-meta-grid">
          <div class="enc-meta-item"><span class="enc-meta-label">${esc(labels.trigger)}</span><span class="enc-meta-val">${esc(loc.trigger)}</span></div>
          <div class="enc-meta-item"><span class="enc-meta-label">${esc(labels.compat)}</span><span class="enc-meta-val">${esc(loc.compatibleItems)}</span></div>
          <div class="enc-meta-item"><span class="enc-meta-label">${esc(labels.conflict)}</span><span class="enc-meta-val">${esc(loc.conflicts)}</span></div>
          <div class="enc-meta-item"><span class="enc-meta-label">${esc(labels.obtain)}</span><span class="enc-meta-val">${esc(loc.obtainingMethod)}</span></div>
          <div class="enc-meta-item is-full"><span class="enc-meta-label">${esc(labels.notes)}</span><span class="enc-meta-val">${esc(loc.notes)}</span></div>
        </div>
      </article>
    `;
  }

  function matchesFilter(e) {
    if (!state.showTech && e.isTechnical) return false;
    if (state.source !== 'all' && e.source !== state.source) return false;
    if (state.category !== 'all' && e.category !== state.category) return false;
    if (state.status !== 'all' && e.status !== state.status) return false;
    if (state.query) {
      const q = state.query.toLowerCase();
      const loc = lang() === 'en' ? e.en : e.id;
      const hay = `${e.name} ${e.internalId} ${e.subCategory} ${SRC_LABELS[e.source] || ''} ${loc.description} ${loc.effect} ${loc.compatibleItems} ${loc.conflicts} ${loc.trigger} ${loc.obtainingMethod} ${loc.notes}`.toLowerCase();
      if (!hay.includes(q)) return false;
    }
    return true;
  }

  function hasActiveFilter() {
    return Boolean(state.query || state.source !== 'all' || state.category !== 'all' || state.status !== 'all' || !state.showTech);
  }

  function renderVanillaSubtabs() {
    const isEn = lang() === 'en';
    const tabs = [
      { id: 'all', label: isEn ? 'All Vanilla' : 'Semua Vanilla' },
      { id: 'weapon', label: isEn ? 'Weapons (Sword/Axe/Mace/Spear/Trident)' : 'Senjata (Sword/Axe/Mace/Spear/Trident)' },
      { id: 'ranged', label: 'Bow & Crossbow' },
      { id: 'armor', label: 'Armor' },
      { id: 'tool', label: isEn ? 'Tools & Universal' : 'Tools & Universal' },
      { id: 'fishing', label: 'Fishing Rod' },
      { id: 'special', label: isEn ? 'Curses' : 'Kutukan' }
    ];
    $('#enc-vanilla-subtabs').innerHTML = tabs.map((t) =>
      `<button type="button" class="enc-subtab ${state.vanillaSub === t.id ? 'active' : ''}" data-vanilla-sub="${esc(t.id)}">${esc(t.label)}</button>`
    ).join('');
  }

  function renderEnchantGrids() {
    const isEn = lang() === 'en';
    const filtered = DB.enchantments.filter(matchesFilter);

    const groups = [
      { secId: 'sec-se', countId: 'count-superenchants', gridId: 'grid-superenchants', match: (e) => e.source === 'superenchants' },
      { secId: 'sec-es', countId: 'count-es', gridId: 'grid-es', match: (e) => e.source === 'enchantssquared' || e.source === 'valhalla_es' },
      { secId: 'sec-vanilla', countId: 'count-vanilla', gridId: 'grid-vanilla', match: (e) => e.source === 'vanilla' && (state.vanillaSub === 'all' || e.category === state.vanillaSub) },
      { secId: 'sec-incendium', countId: 'count-incendium', gridId: 'grid-incendium', match: (e) => e.source === 'incendium' },
      { secId: 'sec-stellarity', countId: 'count-stellarity', gridId: 'grid-stellarity', match: (e) => e.source === 'stellarity' },
      { secId: 'sec-others', countId: 'count-others', gridId: 'grid-others', match: (e) => e.source === 'dnt' || e.source === 'elitemobs' || e.source === 'fmm' }
    ];

    let visibleTotal = 0;
    const filtering = hasActiveFilter();

    for (const g of groups) {
      const list = filtered.filter(g.match);
      visibleTotal += list.length;
      const grid = $('#' + g.gridId);
      const countEl = $('#' + g.countId);
      const secEl = $('#' + g.secId);

      if (countEl) countEl.textContent = isEn ? `${list.length} shown` : `${list.length} tampil`;
      if (grid) grid.innerHTML = list.map(renderEnchantCard).join('');
      if (secEl) {
        // Keep Vanilla section visible while switching its own subtab if not excluded globally
        const keepVanilla = g.secId === 'sec-vanilla' && !filtering && state.vanillaSub !== 'all';
        secEl.classList.toggle('is-hidden-by-filter', filtering && list.length === 0 && !keepVanilla);
      }
    }

    // Hide static-only sections during active search/filter so results are crisp and uncluttered
    document.querySelectorAll('.enc-static-section').forEach((sec) => {
      sec.classList.toggle('is-hidden-by-filter', Boolean(state.query || state.source !== 'all' || state.category !== 'all' || state.status !== 'all'));
    });

    const poolSize = state.showTech ? DB.meta.totalRegistered : DB.meta.playerFacing;
    $('#enc-result-count').textContent = isEn
      ? `Showing ${visibleTotal} of ${poolSize} enchantment definitions`
      : `Menampilkan ${visibleTotal} dari ${poolSize} definisi enchantment`;

    $('#enc-empty').classList.toggle('visible', visibleTotal === 0);
  }

  function renderNonEnchTable(hostId, list) {
    const isEn = lang() === 'en';
    const rows = (list || []).map((r) => `
      <tr>
        <td><strong>${esc(r.category)}</strong></td>
        <td>${esc(r.items)}</td>
        <td>${esc(isEn ? r.noteEn : r.noteId)}</td>
      </tr>
    `).join('');
    $('#' + hostId).innerHTML = `
      <div class="enc-table-wrap">
        <table class="enc-table">
          <thead>
            <tr>
              <th>${esc(isEn ? 'Category' : 'Kategori')}</th>
              <th>${esc(isEn ? 'Items / Gear' : 'Item / Gear')}</th>
              <th>${esc(isEn ? 'Notes' : 'Catatan')}</th>
            </tr>
          </thead>
          <tbody>${rows}</tbody>
        </table>
      </div>
    `;
  }

  function renderStaticSections() {
    const isEn = lang() === 'en';

    // ValhallaMMO 33 Vanilla Scalings
    const valRows = DB.valhallaScalings.map((v) => `
      <tr>
        <td><code>minecraft:${esc(v.id)}</code></td>
        <td><code style="font-size:0.75rem;color:#BAE6FD">${esc(v.formula)}</code></td>
        <td>${esc(v.extraCap)}</td>
      </tr>
    `).join('');
    $('#enc-valhalla-scalings').innerHTML = `
      <div class="enc-table-wrap">
        <table class="enc-table">
          <thead>
            <tr>
              <th>Enchantment</th>
              <th>${esc(isEn ? 'ValhallaMMO Formula' : 'Rumus ValhallaMMO')}</th>
              <th>${esc(isEn ? 'Cap' : 'Batas')}</th>
            </tr>
          </thead>
          <tbody>${valRows}</tbody>
        </table>
      </div>
    `;

    // Non-enchantment separated tables
    renderNonEnchTable('enc-incendium-items', DB.nonEnchantmentItems.incendium);
    renderNonEnchTable('enc-stellarity-items', DB.nonEnchantmentItems.stellarity);
    renderNonEnchTable('enc-amorfati-items', DB.nonEnchantmentItems.amorfati);

    // Zero-enchant sources
    const zRows = DB.zeroEnchantSources.map((z) => `
      <tr>
        <td><strong>${esc(z.name)}</strong></td>
        <td><code>${esc(z.version)}</code></td>
        <td>${esc(z.kind)}</td>
        <td>${esc(isEn ? z.noteEn : z.noteId)}</td>
      </tr>
    `).join('');
    $('#enc-zero-table').innerHTML = `
      <div class="enc-table-wrap">
        <table class="enc-table">
          <thead>
            <tr>
              <th>${esc(isEn ? 'Pack / Plugin' : 'Pack / Plugin')}</th>
              <th>${esc(isEn ? 'Version' : 'Versi')}</th>
              <th>${esc(isEn ? 'Type' : 'Tipe')}</th>
              <th>${esc(isEn ? 'Audit Result' : 'Hasil Audit')}</th>
            </tr>
          </thead>
          <tbody>${zRows}</tbody>
        </table>
      </div>
    `;

    // AMORFATI Custom Enchantment Systems
    $('#enc-amorfati-systems').innerHTML = DB.amorfatiSystems.map((s) => `
      <article class="enc-system-card ${s.status === 'STAGED' ? 'is-staged' : ''}">
        <div class="enc-system-head">
          <span class="enc-system-name">${esc(s.name)}</span>
          <span class="enc-badge ${s.status === 'LIVE' ? 'st-pass' : 'st-warning'}">${esc(s.status)}</span>
        </div>
        <p class="enc-prose" style="margin:0;font-size:0.84rem">${esc(isEn ? s.descEn : s.descId)}</p>
      </article>
    `).join('');

    // Compatibility Matrix
    renderCompatMatrix();

    // Duplicate Audit
    const dRows = DB.duplicateAudit.map((d) => {
      const badgeCls = d.type === 'incompatible' ? 'st-disabled'
        : d.type === 'stacking' ? 'st-pass'
          : d.type === 'replacing' ? 'st-warning' : 'st-not-tested';
      return `
        <tr>
          <td><strong>${esc(d.effect)}</strong></td>
          <td><code style="font-size:0.78rem;color:var(--enc-amber)">${esc(d.pair)}</code></td>
          <td><span class="enc-badge ${badgeCls}">${esc(d.type.toUpperCase())}</span></td>
          <td>${esc(isEn ? d.en : d.id)}</td>
        </tr>
      `;
    }).join('');
    $('#enc-dup-table').innerHTML = `
      <div class="enc-table-wrap">
        <table class="enc-table">
          <thead>
            <tr>
              <th>${esc(isEn ? 'Shared Effect' : 'Efek Serupa')}</th>
              <th>${esc(isEn ? 'Enchantments Compared' : 'Enchantment Dibandingkan')}</th>
              <th>${esc(isEn ? 'Category' : 'Kategori')}</th>
              <th>${esc(isEn ? 'Behavior & Note' : 'Mekanisme & Catatan')}</th>
            </tr>
          </thead>
          <tbody>${dRows}</tbody>
        </table>
      </div>
    `;

    // Known Issues & Disabled
    $('#enc-issues-list').innerHTML = DB.knownIssues.map((it) => `
      <article class="enc-issue-card sev-${esc(it.severity)}">
        <div style="display:flex;flex-wrap:wrap;align-items:center;gap:8px;margin-bottom:6px">
          <span class="enc-badge ${statusClass(it.severity)}">${esc(it.severity)}</span>
          <strong style="color:var(--enc-pearl)">${esc(isEn ? it.titleEn : it.titleId)}</strong>
          <code style="font-size:0.72rem;color:#8CA3BA">${esc(it.id)}</code>
        </div>
        <p class="enc-prose" style="margin:0;font-size:0.86rem">${esc(isEn ? it.detailEn : it.detailId)}</p>
      </article>
    `).join('');
  }

  function renderCompatMatrix() {
    const isEn = lang() === 'en';
    const tabs = [
      { id: 'weapon', label: isEn ? 'Weapon' : 'Senjata' },
      { id: 'armor', label: 'Armor' },
      { id: 'tool', label: isEn ? 'Tool' : 'Perkakas' },
      { id: 'fishing', label: isEn ? 'Fishing' : 'Pancing' },
      { id: 'custom_equipment', label: isEn ? 'Custom Equipment' : 'Equipment Custom' },
      { id: 'trinkets', label: 'Trinkets' }
    ];
    $('#enc-compat-tabs').innerHTML = tabs.map((t) =>
      `<button type="button" class="enc-subtab ${state.compatTab === t.id ? 'active' : ''}" data-compat-tab="${esc(t.id)}">${esc(t.label)}</button>`
    ).join('');

    const rows = (DB.compatibilityMatrix[state.compatTab] || []).map((r) => {
      const cls = r.rule === 'CONFLICT' || r.rule === 'FAILED' ? 'st-failed'
        : r.rule === 'STACKING' || r.rule === 'SAFE' ? 'st-pass'
          : 'st-warning';
      return `
        <tr>
          <td><strong>${esc(r.pair)}</strong></td>
          <td><span class="enc-badge ${cls}">${esc(r.rule)}</span></td>
          <td>${esc(isEn ? r.en : r.id)}</td>
        </tr>
      `;
    }).join('');

    $('#enc-compat-table').innerHTML = `
      <div class="enc-table-wrap">
        <table class="enc-table">
          <thead>
            <tr>
              <th>${esc(isEn ? 'Pair / System' : 'Pasangan / Sistem')}</th>
              <th>${esc(isEn ? 'Rule' : 'Aturan')}</th>
              <th>${esc(isEn ? 'Explanation' : 'Penjelasan')}</th>
            </tr>
          </thead>
          <tbody>${rows}</tbody>
        </table>
      </div>
    `;
  }

  function resetAllFilters() {
    state.query = '';
    state.source = 'all';
    state.category = 'all';
    state.status = 'all';
    state.showTech = true;
    state.vanillaSub = 'all';
    $('#enc-search').value = '';
    $('#enc-search-clear').classList.remove('visible');
    $('#enc-filter-source').value = 'all';
    $('#enc-filter-cat').value = 'all';
    $('#enc-filter-status').value = 'all';
    $('#enc-show-tech').checked = true;
    renderVanillaSubtabs();
    renderEnchantGrids();
  }

  function renderAll() {
    renderKpis();
    renderSources();
    renderVanillaSubtabs();
    renderStaticSections();
    renderEnchantGrids();
  }

  let debounceTimer = null;
  function bindEvents() {
    const searchInput = $('#enc-search');
    const clearBtn = $('#enc-search-clear');

    searchInput.addEventListener('input', () => {
      clearBtn.classList.toggle('visible', searchInput.value.length > 0);
      clearTimeout(debounceTimer);
      debounceTimer = setTimeout(() => {
        state.query = searchInput.value.trim();
        renderEnchantGrids();
      }, 120);
    });

    clearBtn.addEventListener('click', () => {
      searchInput.value = '';
      clearBtn.classList.remove('visible');
      state.query = '';
      renderEnchantGrids();
      searchInput.focus();
    });

    $('#enc-filter-source').addEventListener('change', (e) => {
      state.source = e.target.value;
      renderEnchantGrids();
    });
    $('#enc-filter-cat').addEventListener('change', (e) => {
      state.category = e.target.value;
      renderEnchantGrids();
    });
    $('#enc-filter-status').addEventListener('change', (e) => {
      state.status = e.target.value;
      renderEnchantGrids();
    });
    $('#enc-show-tech').addEventListener('change', (e) => {
      state.showTech = e.target.checked;
      renderEnchantGrids();
    });

    $('#enc-reset-btn').addEventListener('click', resetAllFilters);
    $('#enc-empty-reset').addEventListener('click', resetAllFilters);

    document.addEventListener('click', (e) => {
      const vTab = e.target.closest('[data-vanilla-sub]');
      if (vTab) {
        state.vanillaSub = vTab.getAttribute('data-vanilla-sub');
        renderVanillaSubtabs();
        renderEnchantGrids();
        return;
      }
      const cTab = e.target.closest('[data-compat-tab]');
      if (cTab) {
        state.compatTab = cTab.getAttribute('data-compat-tab');
        renderCompatMatrix();
      }
    });

    window.addEventListener('amorfati:langchange', () => {
      renderAll();
    });
  }

  bindEvents();
  renderAll();
})();
