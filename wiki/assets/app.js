(function () {
  'use strict';

  const ICONS = {
    compass: '<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="10"/><polygon points="16.24 7.76 14.12 14.12 7.76 16.24 9.88 9.88 16.24 7.76"/></svg>',
    shield: '<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z"/></svg>',
    sword: '<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><polyline points="14.5 17.5 3 6 3 3 6 3 17.5 14.5"/><line x1="13" y1="19" x2="19" y2="13"/><line x1="16" y1="16" x2="20" y2="20"/><line x1="19" y1="21" x2="21" y2="19"/></svg>',
    sparkles: '<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M12 3l1.912 5.813a2 2 0 0 0 1.275 1.275L21 12l-5.813 1.912a2 2 0 0 0-1.275 1.275L12 21l-1.912-5.813a2 2 0 0 0-1.275-1.275L3 12l5.813-1.912a2 2 0 0 0 1.275-1.275L12 3z"/></svg>',
    coins: '<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><circle cx="8" cy="8" r="6"/><path d="M18.09 10.37A6 6 0 1 1 10.34 18"/><path d="M7 6h1v4"/><path d="M16.71 13.88l.7.71-2.82 2.82"/></svg>',
    scroll: '<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M8 21h12a2 2 0 0 0 2-2v-2H10v2a2 2 0 1 1-4 0V5a2 2 0 1 0-4 0v3h4"/><path d="M19 17V5a2 2 0 0 0-2-2H4"/></svg>',
    skull: '<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><circle cx="9" cy="12" r="1"/><circle cx="15" cy="12" r="1"/><path d="M8 20v2h8v-2"/><path d="M12.5 17l-.5-1-.5 1h1z"/><path d="M16 20a2 2 0 0 0 1.56-3.25 8 8 0 1 0-11.12 0A2 2 0 0 0 8 20"/></svg>',
    wheat: '<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M2 22 16 8"/><path d="M3.47 12.53 5 11l1.53 1.53a3.5 3.5 0 0 1 0 4.94L5 19l-1.53-1.53a3.5 3.5 0 0 1 0-4.94Z"/><path d="M7.47 8.53 9 7l1.53 1.53a3.5 3.5 0 0 1 0 4.94L9 15l-1.53-1.53a3.5 3.5 0 0 1 0-4.94Z"/><path d="M11.47 4.53 13 3l1.53 1.53a3.5 3.5 0 0 1 0 4.94L13 11l-1.53-1.53a3.5 3.5 0 0 1 0-4.94Z"/></svg>',
    users: '<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2"/><circle cx="9" cy="7" r="4"/><path d="M22 21v-2a4 4 0 0 0-3-3.87"/><path d="M16 3.13a4 4 0 0 1 0 7.75"/></svg>',
    terminal: '<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><polyline points="4 17 10 11 4 5"/><line x1="12" y1="19" x2="20" y2="19"/></svg>',
    wrench: '<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M14.7 6.3a1 1 0 0 0 0 1.4l1.6 1.6a1 1 0 0 0 1.4 0l3.77-3.77a6 6 0 0 1-7.94 7.94l-6.91 6.91a2.12 2.12 0 0 1-3-3l6.91-6.91a6 6 0 0 1 7.94-7.94l-3.76 3.76z"/></svg>',
    history: '<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M3 12a9 9 0 1 0 9-9 9.75 9.75 0 0 0-6.74 2.74L3 8"/><path d="M3 3v5h5"/><path d="M12 7v5l4 2"/></svg>',
    download: '<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4"/><polyline points="7 10 12 15 17 10"/><line x1="12" y1="15" x2="12" y2="3"/></svg>',
    book: '<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M4 19.5A2.5 2.5 0 0 1 6.5 17H20"/><path d="M6.5 2H20v20H6.5A2.5 2.5 0 0 1 4 19.5v-15A2.5 2.5 0 0 1 6.5 2z"/></svg>',
    copy: '<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><rect x="9" y="9" width="13" height="13" rx="2" ry="2"/><path d="M5 15H4a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2h9a2 2 0 0 1 2 2v1"/></svg>'
  };

  let wikiData = null;
  let activeRoute = '01-getting-started';
  let activeCrateId = 'wave';
  let activeCmdRole = 'all';
  let searchIndex = [];

  const $ = (sel, root = document) => root.querySelector(sel);

  function esc(str) {
    return String(str ?? '')
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;');
  }

  function slugify(str) {
    return String(str || '').toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');
  }

  function formatBytes(bytes) {
    if (!bytes || bytes <= 0) return 'Siap dibangun / Pending';
    if (bytes < 1024) return `${bytes} B`;
    if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KiB`;
    return `${(bytes / (1024 * 1024)).toFixed(2)} MiB`;
  }

  function showToast(msg) {
    const el = $('#toast');
    if (!el) return;
    el.textContent = msg;
    el.classList.add('show');
    clearTimeout(showToast._t);
    showToast._t = setTimeout(() => el.classList.remove('show'), 2600);
  }

  function copyText(text, label) {
    if (navigator.clipboard && navigator.clipboard.writeText) {
      navigator.clipboard.writeText(text).then(() => showToast(label || `Disalin: ${text}`));
    } else {
      showToast(text);
    }
  }

  function statusBadgeHtml(statusKey) {
    const info = (wikiData.statuses && wikiData.statuses[statusKey]) || { label: statusKey || 'Available', tone: 'available' };
    return `<span class="status-badge status-${esc(info.tone)}">${esc(info.label)}</span>`;
  }

  function stripMcFormatting(raw) {
    return String(raw || '').replace(/§[0-9a-fk-or]/gi, '');
  }

  function buildSearchIndex(data) {
    const items = [];
    for (const sec of data.sections) {
      items.push({
        route: sec.id,
        category: `${sec.num} — ${sec.title}`,
        title: sec.title,
        snippet: sec.subtitle
      });
      for (const blk of sec.blocks || []) {
        if (blk.heading) {
          items.push({
            route: sec.id,
            anchor: slugify(blk.heading),
            category: `${sec.num} — ${sec.title}`,
            title: blk.heading,
            snippet: blk.paragraphs?.[0] || blk.note || blk.body || ''
          });
        }
        if (blk.items) {
          for (const it of blk.items) {
            if (typeof it === 'object' && it.title) {
              items.push({
                route: sec.id,
                category: `${sec.num} — ${sec.title}`,
                title: it.title,
                snippet: it.body
              });
            }
          }
        }
      }
    }
    for (const c of data.dataTables.commands || []) {
      items.push({
        route: '10-commands-permissions',
        category: '10 — Commands',
        title: `${c.cmd} (${c.cost})`,
        snippet: c.desc
      });
    }
    for (const s of data.dataTables.moreSwordsCatalog || []) {
      items.push({
        route: '03-combat-equipment',
        category: '03 — MoreSwords',
        title: s,
        snippet: 'Senjata kustom /swords (MoreSwords AMORFATI)'
      });
    }
    items.push({
      route: 'downloads-resourcepack',
      category: 'Unduhan Resmi',
      title: 'Resource Pack Downloads (Java ZIP & Bedrock ZIP/.mcpack)',
      snippet: 'Unduh manual AMORFATI-Java-ResourcePack.zip & AMORFATI-Bedrock-ResourcePack.zip'
    });
    items.push({
      route: 'guidebook-v2',
      category: 'Panduan In-Game',
      title: 'Player Guidebook v2.0 (18 Halaman)',
      snippet: 'Preview isi buku Chronicles of Amorfati v2.0 (/guide)'
    });
    return items;
  }

  function renderSidebar() {
    const mainNav = $('#nav-sections');
    const utilNav = $('#nav-tools');
    if (!mainNav || !utilNav) return;

    mainNav.innerHTML = wikiData.sections.map((s) => `
      <li>
        <button type="button" class="nav-item-btn ${activeRoute === s.id ? 'active' : ''}" data-route="${esc(s.id)}">
          <span class="nav-num">${esc(s.num)}</span>
          ${ICONS[s.icon] || ICONS.compass}
          <span>${esc(s.title)}</span>
        </button>
      </li>
    `).join('');

    const extras = [
      { id: 'downloads-resourcepack', num: 'RP', icon: 'download', label: 'Resource Pack ZIP' },
      { id: 'guidebook-v2', num: 'BK', icon: 'book', label: 'Guidebook v2.0 (18 Hal)' }
    ];
    utilNav.innerHTML = extras.map((e) => `
      <li>
        <button type="button" class="nav-item-btn ${activeRoute === e.id ? 'active' : ''}" data-route="${esc(e.id)}">
          <span class="nav-num">${esc(e.num)}</span>
          ${ICONS[e.icon]}
          <span>${esc(e.label)}</span>
        </button>
      </li>
    `).join('');

    $('#sidebar-meta').innerHTML = `
      <div><strong>Versi Wiki:</strong> v${esc(wikiData.meta.version)} (${esc(wikiData.meta.chronicle)})</div>
      <div><strong>Pembaruan:</strong> ${esc(wikiData.meta.lastUpdated)}</div>
      <div><strong>Bedrock IP:</strong> <code>${esc(wikiData.meta.server.ip)}:${esc(wikiData.meta.server.bedrockPort)}</code></div>
    `;
  }

  function renderDataTable(tableRef) {
    const dt = wikiData.dataTables;
    if (tableRef === 'ranks') {
      return `
        <div class="table-wrap">
          <table>
            <thead><tr><th>#</th><th>Tier AlonsoLeagues</th><th>Poin Minimal</th><th>Kode Glyph</th></tr></thead>
            <tbody>
              ${dt.ranks.map((r, i) => `
                <tr>
                  <td>${i + 1}</td>
                  <td><strong>${esc(r.tier)}</strong></td>
                  <td><code>${Number(r.points).toLocaleString('id-ID')} pts</code></td>
                  <td><code>${esc(r.icon)}</code></td>
                </tr>
              `).join('')}
            </tbody>
          </table>
        </div>`;
    }
    if (tableRef === 'races') {
      return `
        <div class="table-wrap">
          <table>
            <thead><tr><th>Race</th><th>Fokus</th><th>Bonus Atribut</th><th>Kelemahan</th></tr></thead>
            <tbody>
              ${dt.races.map((r) => `
                <tr>
                  <td><strong>${esc(r.name)}</strong><br/><code>${esc(r.iconCode)}</code></td>
                  <td>${esc(r.focus)}<div class="doc-note">${esc(r.recommendedFor)}</div></td>
                  <td>${r.buffs.map((b) => `• ${esc(b)}`).join('<br/>')}</td>
                  <td>${esc(r.drawbacks)}</td>
                </tr>
              `).join('')}
            </tbody>
          </table>
        </div>`;
    }
    if (tableRef === 'classes') {
      return `
        <div class="table-wrap">
          <table>
            <thead><tr><th>Grup Skill</th><th>Class</th><th>Warna Identitas</th><th>Bonus Utama</th></tr></thead>
            <tbody>
              ${dt.classes.map((c) => `
                <tr>
                  <td>${esc(c.group)}</td>
                  <td><strong>${esc(c.name)}</strong><br/><code>${esc(c.icon)}</code></td>
                  <td><code>${esc(c.color)}</code></td>
                  <td>${esc(c.bonuses)}</td>
                </tr>
              `).join('')}
            </tbody>
          </table>
        </div>`;
    }
    if (tableRef === 'vipBenefits') {
      return `
        <div class="table-wrap">
          <table>
            <thead><tr><th>Keuntungan</th><th>Pemain Biasa</th><th>Pemain VIP</th><th>Status</th></tr></thead>
            <tbody>
              ${dt.vipBenefits.map((v) => `
                <tr>
                  <td><strong>${esc(v.feature)}</strong><div class="doc-note">${esc(v.mechanism)}</div></td>
                  <td>${esc(v.normal)}</td>
                  <td><strong style="color:var(--gold-bright)">${esc(v.vip)}</strong></td>
                  <td>${statusBadgeHtml(v.status)}</td>
                </tr>
              `).join('')}
            </tbody>
          </table>
        </div>`;
    }
    return '';
  }

  function renderBlock(blk) {
    const idAttr = blk.heading ? ` id="${esc(slugify(blk.heading))}"` : '';
    const headHtml = blk.heading ? `<h2 class="doc-h2"${idAttr}>${esc(blk.heading)}</h2>` : '';

    if (blk.type === 'prose') {
      return `<section class="doc-block">${headHtml}${blk.paragraphs.map((p) => `<p class="doc-p">${esc(p)}</p>`).join('')}</section>`;
    }
    if (blk.type === 'callout') {
      return `
        <section class="doc-block">
          <div class="callout tone-${esc(blk.tone || 'info')}">
            <div class="callout-title">${esc(blk.title)}</div>
            <div class="callout-body">${esc(blk.body)}</div>
          </div>
        </section>`;
    }
    if (blk.type === 'cards') {
      return `
        <section class="doc-block">
          ${headHtml}
          <div class="card-grid">
            ${blk.items.map((it) => `
              <article class="info-card">
                <h3 class="info-card-title">${esc(it.title)}</h3>
                <div class="info-card-meta">${esc(it.meta)}</div>
                <p class="info-card-body">${esc(it.body)}</p>
              </article>
            `).join('')}
          </div>
        </section>`;
    }
    if (blk.type === 'list') {
      return `
        <section class="doc-block">
          ${headHtml}
          <ul class="doc-list">${blk.items.map((x) => `<li>${esc(x)}</li>`).join('')}</ul>
        </section>`;
    }
    if (blk.type === 'table') {
      return `
        <section class="doc-block">
          ${headHtml}
          ${renderDataTable(blk.tableRef)}
          ${blk.note ? `<p class="doc-note">${esc(blk.note)}</p>` : ''}
        </section>`;
    }
    if (blk.type === 'swordsBrowser') {
      return `
        <section class="doc-block">
          ${headHtml}
          <div class="filter-bar">
            <input type="search" id="sword-filter" class="filter-input" placeholder="Cari dari 64 MoreSwords (mis. katana, phaseblade, omega)..." aria-label="Filter senjata MoreSwords" />
          </div>
          <div id="sword-grid" class="sword-tags"></div>
          ${blk.note ? `<p class="doc-note">${esc(blk.note)}</p>` : ''}
        </section>`;
    }
    if (blk.type === 'cratesBrowser') {
      const crates = wikiData.dataTables.crates;
      const cur = crates.find((c) => c.id === activeCrateId) || crates[0];
      return `
        <section class="doc-block">
          ${headHtml}
          <div class="tab-row">
            ${crates.map((c) => `
              <button type="button" class="tab-btn ${c.id === cur.id ? 'active' : ''}" data-crate-tab="${esc(c.id)}">
                ${esc(c.name)} (${esc(c.priceNormal)})
              </button>
            `).join('')}
          </div>
          <div class="info-card" style="margin-bottom:14px">
            <div class="info-card-meta">Harga Key Normal: ${esc(cur.priceNormal)} • Harga VIP (-10%): ${esc(cur.priceVip)}</div>
            <p class="info-card-body">${esc(cur.note)}</p>
          </div>
          <div class="card-grid">
            <article class="info-card"><h3 class="info-card-title">MoreSwords (/swords)</h3><ul class="doc-list">${cur.categories.swords.map((i) => `<li>${esc(i)}</li>`).join('')}</ul></article>
            <article class="info-card"><h3 class="info-card-title">ValhallaTrinkets</h3><ul class="doc-list">${cur.categories.trinkets.map((i) => `<li>${esc(i)}</li>`).join('')}</ul></article>
            <article class="info-card"><h3 class="info-card-title">Rare Materials & Ores</h3><ul class="doc-list">${cur.categories.materials.map((i) => `<li>${esc(i)}</li>`).join('')}</ul></article>
            <article class="info-card"><h3 class="info-card-title">Valuable & Utility</h3><ul class="doc-list">${cur.categories.utility.map((i) => `<li>${esc(i)}</li>`).join('')}</ul></article>
            <article class="info-card"><h3 class="info-card-title">Common Berguna</h3><ul class="doc-list">${cur.categories.common.map((i) => `<li>${esc(i)}</li>`).join('')}</ul></article>
            <article class="info-card"><h3 class="info-card-title">Stat & Balance Rewards</h3><ul class="doc-list">${cur.categories.stats.map((i) => `<li>${esc(i)}</li>`).join('')}</ul></article>
          </div>
        </section>`;
    }
    if (blk.type === 'commandsBrowser') {
      return `
        <section class="doc-block">
          ${headHtml}
          <div class="filter-bar">
            <button type="button" class="tab-btn ${activeCmdRole === 'all' ? 'active' : ''}" data-cmd-role="all">Semua</button>
            <button type="button" class="tab-btn ${activeCmdRole === 'player' ? 'active' : ''}" data-cmd-role="player">Pemain</button>
            <button type="button" class="tab-btn ${activeCmdRole === 'vip' ? 'active' : ''}" data-cmd-role="vip">Khusus VIP</button>
            <button type="button" class="tab-btn ${activeCmdRole === 'staff' ? 'active' : ''}" data-cmd-role="staff">Staff</button>
            <input type="search" id="cmd-filter" class="filter-input" placeholder="Cari command (/home, /bounty, /guide)..." aria-label="Filter command" />
          </div>
          <div class="table-wrap">
            <table>
              <thead><tr><th>Command</th><th>Fungsi</th><th>Biaya</th><th>Akses / Permission</th></tr></thead>
              <tbody id="cmd-tbody"></tbody>
            </table>
          </div>
          ${blk.note ? `<p class="doc-note">${esc(blk.note)}</p>` : ''}
        </section>`;
    }
    return '';
  }

  function bindSwordFilter() {
    const grid = $('#sword-grid');
    if (!grid) return;
    const render = (q) => {
      const term = String(q || '').trim().toLowerCase();
      const list = wikiData.dataTables.moreSwordsCatalog.filter((s) => !term || s.includes(term));
      grid.innerHTML = list.length
        ? list.map((s) => `<div class="sword-chip">${esc(s)}</div>`).join('')
        : '<div class="doc-note">Tidak ada senjata yang cocok dengan pencarianmu.</div>';
    };
    render('');
    const inp = $('#sword-filter');
    if (inp) inp.addEventListener('input', (e) => render(e.target.value));
  }

  function bindCommandsFilter() {
    const tbody = $('#cmd-tbody');
    if (!tbody) return;
    const render = (q) => {
      const term = String(q || '').trim().toLowerCase();
      const list = wikiData.dataTables.commands.filter((c) => {
        if (activeCmdRole !== 'all' && c.role !== activeCmdRole) return false;
        return !term || c.cmd.toLowerCase().includes(term) || c.desc.toLowerCase().includes(term);
      });
      tbody.innerHTML = list.map((c) => `
        <tr>
          <td><code>${esc(c.cmd)}</code></td>
          <td>${esc(c.desc)}</td>
          <td>${esc(c.cost)}</td>
          <td>${esc(c.perm)}</td>
        </tr>
      `).join('');
    };
    render('');
    const inp = $('#cmd-filter');
    if (inp) inp.addEventListener('input', (e) => render(e.target.value));
  }

  function renderDownloadsView() {
    const rp = wikiData.resourcePacks;
    const main = $('#article-main');
    const toc = $('#toc-links');
    toc.innerHTML = `
      <li><a href="#unduhan-pack">Paket Unduhan Resmi</a></li>
      <li><a href="#panduan-pasang">Panduan Java & Bedrock</a></li>
      <li><a href="#changelog-rp">Changelog Versi</a></li>
    `;

    main.innerHTML = `
      <div class="section-header">
        <div class="section-header-top">
          <span class="section-code">RESOURCE PACK DISTRIBUTION CENTER • v${esc(rp.version)}</span>
          ${statusBadgeHtml('AVAILABLE')}
        </div>
        <h1 class="section-title">Resource Pack Java & Bedrock (Manual ZIP)</h1>
        <p class="section-sub">Unduh paket resmi tanpa bergantung pada download otomatis server. Seluruh ikon bergaya Classic Pixel Square 9px yang ramah layar ponsel.</p>
      </div>

      <div class="callout tone-amber">
        <div class="callout-title">Kebijakan Pembaruan Manual ZIP</div>
        <div class="callout-body">${esc(rp.autoUpdateNote)}</div>
      </div>

      <section class="doc-block">
        <h2 class="doc-h2" id="unduhan-pack">Paket Unduhan Resmi (Diperbarui ${esc(rp.updatedAt)})</h2>
        <div class="download-grid">
          ${rp.packages.map((pkg) => `
            <article class="pack-card">
              <div style="display:flex;justify-content:space-between;align-items:center;gap:8px;">
                <span class="section-code">v${esc(pkg.version)} • ${esc(pkg.date)}</span>
                ${statusBadgeHtml(pkg.status)}
              </div>
              <h3 class="info-card-title" style="font-size:1.15rem">${esc(pkg.name)}</h3>
              <div class="info-card-meta">${esc(pkg.platform)}</div>
              <ul class="doc-list">${pkg.contents.map((x) => `<li>${esc(x)}</li>`).join('')}</ul>
              <div class="doc-note">
                <strong>Ukuran ZIP:</strong> <code>${esc(formatBytes(pkg.sizeBytes))}</code><br/>
                <strong>SHA-256:</strong> <code style="word-break:break-all">${esc(pkg.sha256)}</code>
              </div>
              <div style="display:flex;flex-wrap:wrap;gap:10px;margin-top:auto;">
                <a class="btn-primary" href="${esc(pkg.file)}" download="${esc(pkg.name)}">${ICONS.download} Unduh ZIP</a>
                ${pkg.mcpackFile ? `<a class="btn-secondary" href="${esc(pkg.mcpackFile)}" download>Unduh .mcpack</a>` : ''}
              </div>
            </article>
          `).join('')}
        </div>
      </section>

      <section class="doc-block">
        <h2 class="doc-h2" id="panduan-pasang">Langkah Instalasi Manual</h2>
        <div class="card-grid">
          ${rp.packages.map((pkg) => `
            <article class="info-card">
              <h3 class="info-card-title">Panduan ${esc(pkg.id === 'java' ? 'Java Edition (PC)' : 'Bedrock (Android, iOS & Windows)')}</h3>
              <ol class="doc-list" style="list-style:decimal;padding-left:28px;">
                ${pkg.steps.map((s) => `<li>${esc(s)}</li>`).join('')}
              </ol>
            </article>
          `).join('')}
        </div>
      </section>

      <section class="doc-block">
        <h2 class="doc-h2" id="changelog-rp">Riwayat Versi Resource Pack</h2>
        <div class="card-grid">
          ${rp.changelog.map((ch) => `
            <article class="info-card">
              <h3 class="info-card-title">Versi ${esc(ch.version)}</h3>
              <div class="info-card-meta">${esc(ch.date)}</div>
              <ul class="doc-list">${ch.notes.map((n) => `<li>${esc(n)}</li>`).join('')}</ul>
            </article>
          `).join('')}
        </div>
      </section>
    `;
  }

  function renderGuidebookView() {
    const gb = wikiData.guidebook;
    const main = $('#article-main');
    $('#toc-links').innerHTML = `<li><a href="#preview-buku">18 Halaman Buku</a></li>`;
    main.innerHTML = `
      <div class="section-header">
        <div class="section-header-top">
          <span class="section-code">IN-GAME PLAYER GUIDEBOOK • v${esc(gb.version)}</span>
          ${statusBadgeHtml('STAGED')}
        </div>
        <h1 class="section-title">${esc(gb.title)} — Pratinjau 18 Halaman</h1>
        <p class="section-sub">Buku panduan resmi berbahasa Indonesia untuk pemain baru & lama (perintah ambil ulang / update: <code>/guide</code>, alias <code>/panduan</code> & <code>/wiki</code>). Dirancang aman anti-duplikasi & pas pada batas 14 baris layar Minecraft.</p>
      </div>

      <section class="doc-block">
        <h2 class="doc-h2" id="preview-buku">Seluruh Halaman Buku Panduan (${gb.pages.length} Halaman)</h2>
        <div class="mc-book-grid">
          ${gb.pages.map((p, i) => `
            <div class="mc-book-page"><span class="mc-page-badge">Halaman ${i + 1} / ${gb.pages.length}</span>\n${esc(stripMcFormatting(p))}</div>
          `).join('')}
        </div>
      </section>
    `;
  }

  function renderSectionView(sec) {
    const main = $('#article-main');
    const secIdx = wikiData.sections.findIndex((s) => s.id === sec.id);
    const prev = secIdx > 0 ? wikiData.sections[secIdx - 1] : null;
    const next = secIdx >= 0 && secIdx < wikiData.sections.length - 1 ? wikiData.sections[secIdx + 1] : null;

    const tocHeadings = [];
    for (const blk of sec.blocks || []) {
      if (blk.heading) tocHeadings.push(blk.heading);
    }
    $('#toc-links').innerHTML = tocHeadings.length
      ? tocHeadings.map((h) => `<li><a href="#${esc(slugify(h))}">${esc(h)}</a></li>`).join('')
      : '<li><a href="#top">Ringkasan</a></li>';

    const heroHtml = sec.id === '01-getting-started' ? `
      <header class="hero-card">
        <div class="hero-kicker">
          <span>${esc(wikiData.meta.brand)}</span>
          <span>•</span>
          <span>${esc(wikiData.meta.chronicle)}</span>
        </div>
        <h1 class="hero-title">Ensiklopedia Resmi Petualang AMORFATI</h1>
        <p class="hero-desc">Pusat informasi lengkap lintas platform Java & Bedrock — mulai dari pemilihan Race & Class, pohon skill ValhallaMMO, 64 pedang kustom, Gacha Crate, Quest & Battle Pass, hingga panduan troubleshoot & unduhan Resource Pack v${esc(wikiData.resourcePacks.version)}.</p>
        <div class="hero-stats">
          <div class="stat-chip"><span class="stat-label">Server IP</span><span class="stat-val">${esc(wikiData.meta.server.ip)}</span></div>
          <div class="stat-chip"><span class="stat-label">Java Supported</span><span class="stat-val">${esc(wikiData.meta.server.javaVersions)}</span></div>
          <div class="stat-chip"><span class="stat-label">Bedrock Port</span><span class="stat-val">${esc(wikiData.meta.server.bedrockPort)}</span></div>
          <div class="stat-chip"><span class="stat-label">Guidebook & RP</span><span class="stat-val">v${esc(wikiData.meta.version)}</span></div>
        </div>
      </header>
    ` : '';

    main.innerHTML = `
      ${heroHtml}
      <div class="section-header" id="top">
        <div class="section-header-top">
          <span class="section-code">BAGIAN ${esc(sec.num)} / 12</span>
          ${statusBadgeHtml(sec.status)}
        </div>
        <h1 class="section-title">${esc(sec.title)}</h1>
        <p class="section-sub">${esc(sec.subtitle)}</p>
      </div>
      ${(sec.blocks || []).map(renderBlock).join('')}
      <nav class="section-pager" aria-label="Navigasi antar bagian">
        ${prev ? `<button type="button" class="btn-secondary" data-route="${esc(prev.id)}">&larr; ${esc(prev.num)} ${esc(prev.title)}</button>` : '<span></span>'}
        ${next ? `<button type="button" class="btn-primary" data-route="${esc(next.id)}">${esc(next.num)} ${esc(next.title)} &rarr;</button>` : `<button type="button" class="btn-primary" data-route="downloads-resourcepack">Resource Pack ZIP &rarr;</button>`}
      </nav>
    `;

    bindSwordFilter();
    bindCommandsFilter();
  }

  function renderCurrentRoute() {
    renderSidebar();
    if (activeRoute === 'downloads-resourcepack') {
      renderDownloadsView();
    } else if (activeRoute === 'guidebook-v2') {
      renderGuidebookView();
    } else {
      const sec = wikiData.sections.find((s) => s.id === activeRoute) || wikiData.sections[0];
      activeRoute = sec.id;
      renderSectionView(sec);
    }

    const footer = $('#site-footer');
    if (footer) {
      footer.innerHTML = `
        <span>${esc(wikiData.meta.brand)} &bull; Terakhir disinkronkan: <strong>${esc(wikiData.meta.lastUpdated)}</strong></span>
        <span>Komunitas: <a href="${esc(wikiData.meta.links.linktree)}" target="_blank" rel="noopener">linktr.ee/amorfatimc</a> &bull; Vote: <a href="${esc(wikiData.meta.links.vote)}" target="_blank" rel="noopener">Minecraft-MP</a></span>
      `;
    }
  }

  function navigateTo(route, updateHash = true) {
    activeRoute = route;
    if (updateHash && window.location.hash !== `#${route}`) {
      history.replaceState(null, '', `#${route}`);
    }
    renderCurrentRoute();
    $('#sidebar')?.classList.remove('open');
    window.scrollTo({ top: 0, behavior: 'auto' });
  }

  function openSearchModal() {
    const modal = $('#search-modal');
    const inp = $('#modal-search-input');
    if (!modal || !inp) return;
    modal.classList.add('open');
    inp.value = '';
    renderSearchResults('');
    setTimeout(() => inp.focus(), 20);
  }

  function closeSearchModal() {
    $('#search-modal')?.classList.remove('open');
  }

  function renderSearchResults(q) {
    const box = $('#search-results');
    if (!box) return;
    const term = String(q || '').trim().toLowerCase();
    const hits = term
      ? searchIndex.filter((it) =>
          it.title.toLowerCase().includes(term) ||
          it.snippet.toLowerCase().includes(term) ||
          it.category.toLowerCase().includes(term)
        ).slice(0, 18)
      : searchIndex.slice(0, 10);

    box.innerHTML = hits.length
      ? hits.map((h) => `
          <button type="button" class="search-hit" data-search-route="${esc(h.route)}">
            <span class="search-hit-cat">${esc(h.category)}</span>
            <span class="search-hit-title">${esc(h.title)}</span>
            <span class="search-hit-snippet">${esc((h.snippet || '').slice(0, 110))}</span>
          </button>
        `).join('')
      : '<div style="padding:18px;text-align:center;color:var(--mist)">Tidak ada topik Wiki yang cocok.</div>';
  }

  async function loadData() {
    if (window.location.protocol !== 'file:') {
      try {
        const res = await fetch('data/server-data.json', { cache: 'no-store' });
        if (res.ok) return await res.json();
      } catch {
        // fallback to offline bundle
      }
    }
    if (window.AMORFATI_WIKI_DATA) return window.AMORFATI_WIKI_DATA;
    const res = await fetch('data/server-data.json');
    return await res.json();
  }

  async function init() {
    wikiData = await loadData();
    searchIndex = buildSearchIndex(wikiData);

    const initialHash = window.location.hash.replace(/^#/, '');
    if (initialHash) activeRoute = initialHash;

    document.addEventListener('click', (e) => {
      const routeBtn = e.target.closest('[data-route]');
      if (routeBtn) {
        navigateTo(routeBtn.getAttribute('data-route'));
        return;
      }
      const crateBtn = e.target.closest('[data-crate-tab]');
      if (crateBtn) {
        activeCrateId = crateBtn.getAttribute('data-crate-tab');
        renderCurrentRoute();
        return;
      }
      const cmdRoleBtn = e.target.closest('[data-cmd-role]');
      if (cmdRoleBtn) {
        activeCmdRole = cmdRoleBtn.getAttribute('data-cmd-role');
        renderCurrentRoute();
        return;
      }
      const searchHit = e.target.closest('[data-search-route]');
      if (searchHit) {
        const dest = searchHit.getAttribute('data-search-route');
        closeSearchModal();
        navigateTo(dest);
      }
    });

    $('#menu-toggle')?.addEventListener('click', () => {
      $('#sidebar')?.classList.toggle('open');
    });

    $('#copy-ip-btn')?.addEventListener('click', () => {
      copyText(wikiData.meta.server.ip, `IP disalin: ${wikiData.meta.server.ip} (Bedrock Port ${wikiData.meta.server.bedrockPort})`);
    });

    $('#search-open-btn')?.addEventListener('click', openSearchModal);
    $('#search-modal')?.addEventListener('click', (e) => {
      if (e.target.id === 'search-modal') closeSearchModal();
    });
    $('#modal-search-input')?.addEventListener('input', (e) => renderSearchResults(e.target.value));

    document.addEventListener('keydown', (e) => {
      if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'k') {
        e.preventDefault();
        openSearchModal();
      } else if (e.key === '/' && document.activeElement?.tagName !== 'INPUT') {
        e.preventDefault();
        openSearchModal();
      } else if (e.key === 'Escape') {
        closeSearchModal();
      }
    });

    window.addEventListener('hashchange', () => {
      const h = window.location.hash.replace(/^#/, '');
      if (h && h !== activeRoute) {
        activeRoute = h;
        renderCurrentRoute();
      }
    });

    renderCurrentRoute();
  }

  init().catch((err) => {
    const main = $('#article-main');
    if (main) main.innerHTML = `<div class="callout tone-danger"><div class="callout-title">Gagal memuat Wiki</div><div class="callout-body">${esc(err.message)}</div></div>`;
  });
})();
