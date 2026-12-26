(function () {
  'use strict';

  const ICONS = {
    compass: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor"><circle cx="12" cy="12" r="10"/><polygon points="16.24 7.76 14.12 14.12 7.76 16.24 9.88 9.88 16.24 7.76"/></svg>',
    shield: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor"><path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z"/></svg>',
    sword: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor"><polyline points="14.5 17.5 3 6 3 3 6 3 17.5 14.5"/><line x1="13" y1="19" x2="19" y2="13"/><line x1="16" y1="16" x2="20" y2="20"/></svg>',
    sparkles: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor"><path d="M12 3l1.912 5.813a2 2 0 0 0 1.275 1.275L21 12l-5.813 1.912a2 2 0 0 0-1.275 1.275L12 21l-1.912-5.813a2 2 0 0 0-1.275-1.275L3 12l5.813-1.912a2 2 0 0 0 1.275-1.275L12 3z"/></svg>',
    coins: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor"><circle cx="8" cy="8" r="6"/><path d="M18.09 10.37A6 6 0 1 1 10.34 18"/></svg>',
    scroll: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor"><path d="M8 21h12a2 2 0 0 0 2-2v-2H10v2a2 2 0 1 1-4 0V5a2 2 0 1 0-4 0v3h4"/><path d="M19 17V5a2 2 0 0 0-2-2H4"/></svg>',
    skull: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor"><circle cx="9" cy="12" r="1"/><circle cx="15" cy="12" r="1"/><path d="M8 20v2h8v-2"/><path d="M16 20a2 2 0 0 0 1.56-3.25 8 8 0 1 0-11.12 0A2 2 0 0 0 8 20"/></svg>',
    wheat: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor"><path d="M2 22 16 8"/><path d="M3.47 12.53 5 11l1.53 1.53a3.5 3.5 0 0 1 0 4.94L5 19l-1.53-1.53a3.5 3.5 0 0 1 0-4.94Z"/></svg>',
    users: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor"><path d="M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2"/><circle cx="9" cy="7" r="4"/></svg>',
    terminal: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor"><polyline points="4 17 10 11 4 5"/><line x1="12" y1="19" x2="20" y2="19"/></svg>',
    wrench: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor"><path d="M14.7 6.3a1 1 0 0 0 0 1.4l1.6 1.6a1 1 0 0 0 1.4 0l3.77-3.77a6 6 0 0 1-7.94 7.94l-6.91 6.91a2.12 2.12 0 0 1-3-3l6.91-6.91a6 6 0 0 1 7.94-7.94l-3.76 3.76z"/></svg>',
    history: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor"><path d="M3 12a9 9 0 1 0 9-9 9.75 9.75 0 0 0-6.74 2.74L3 8"/><path d="M3 3v5h5"/><path d="M12 7v5l4 2"/></svg>',
    download: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor"><path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4"/><polyline points="7 10 12 15 17 10"/><line x1="12" y1="15" x2="12" y2="3"/></svg>',
    book: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor"><path d="M4 19.5A2.5 2.5 0 0 1 6.5 17H20"/><path d="M6.5 2H20v20H6.5A2.5 2.5 0 0 1 4 19.5v-15A2.5 2.5 0 0 1 6.5 2z"/></svg>'
  };

  let wikiData = null;
  let activeRoute = '01-getting-started';
  let activeCrateId = 'wave';
  let activeCmdRole = 'all';
  let activeSkillCat = 'all';
  let activeEnchCat = 'all';
  let activeTrinketSrc = 'all';
  let activeTutTab = 'alchemy';
  let searchIndex = [];

  const $ = (sel, root = document) => root.querySelector(sel);
  const i18n = window.AmorfatiI18n;
  const lang = () => (i18n ? i18n.getLang() : 'id');
  const tr = (key, vars) => (i18n ? i18n.t(key, vars) : key);

  function esc(str) {
    return String(str ?? '').replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
  }

  function slugify(str) {
    return String(str || '').toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');
  }

  function formatBytes(bytes) {
    if (!bytes || bytes <= 0) return tr('wiki.pendingSync');
    if (bytes < 1024) return `${bytes} B`;
    if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KiB`;
    return `${(bytes / (1024 * 1024)).toFixed(2)} MiB`;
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
      items.push({ route: sec.id, category: `${sec.num} — ${sec.title}`, title: sec.title, snippet: sec.subtitle });
      for (const blk of sec.blocks || []) {
        if (blk.heading) {
          items.push({
            route: sec.id,
            category: `${sec.num} — ${sec.title}`,
            title: blk.heading,
            snippet: blk.paragraphs?.[0] || blk.note || blk.body || ''
          });
        }
        if (blk.items) {
          for (const it of blk.items) {
            if (typeof it === 'object' && it.title) {
              items.push({ route: sec.id, category: `${sec.num} — ${sec.title}`, title: it.title, snippet: it.body });
            }
          }
        }
      }
    }
    for (const c of data.dataTables.commands || []) {
      items.push({ route: '10-commands-permissions', category: '10 — Commands', title: `${c.cmd} (${c.cost})`, snippet: c.desc });
    }
    for (const s of data.dataTables.moreSwordsCatalog || []) {
      items.push({ route: '03-combat-equipment', category: '03 — MoreSwords', title: s, snippet: tr('wiki.swordCatalogSnippet') });
    }
    for (const en of data.dataTables.customEnchants || []) {
      items.push({ route: '13-custom-content', category: '13 — Custom Enchant', title: `${en.name} (${tr('wiki.enchMaxLv', { lv: en.maxLv })})`, snippet: en.desc });
    }
    for (const sk of data.dataTables.skills || []) {
      items.push({ route: '02-player-progression', category: `02 — Skill (${sk.category})`, title: `${sk.name} (Max Lv.${sk.maxLv})`, snippet: `${sk.perLevel}. ${sk.whatItDoes}` });
    }
    for (const tk of data.dataTables.trinketCatalog || []) {
      items.push({ route: '15-valhallatrinkets', category: `15 — Trinket (${tk.category})`, title: `${tk.name} (${tk.crate})`, snippet: `${tk.stats}. ${tk.trigger}` });
    }
    items.push({ route: 'downloads-resourcepack', category: tr('wiki.searchRpCat'), title: tr('wiki.searchRpTitle'), snippet: tr('wiki.searchRpSnippet') });
    items.push({ route: 'guidebook-v2', category: tr('wiki.searchBookCat'), title: tr('wiki.searchBookTitle'), snippet: tr('wiki.searchBookSnippet') });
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
      { id: 'downloads-resourcepack', num: 'RP', icon: 'download', label: tr('wiki.extraRpLabel') },
      { id: 'guidebook-v2', num: 'BK', icon: 'book', label: tr('wiki.extraBookLabel') }
    ];
    utilNav.innerHTML = `
      <li>
        <a href="enchantments/" class="nav-item-btn" style="text-decoration:none;color:var(--accent-gold-text,#F7E3A1);font-weight:500;">
          <span class="nav-num">EN</span>
          ${ICONS.sparkles}
          <span>${esc(tr('wiki.extraEncLabel'))}</span>
        </a>
      </li>
      <li>
        <a href="datapacks/" class="nav-item-btn" style="text-decoration:none;color:var(--color-tide-cyan,#55C7D9);font-weight:500;">
          <span class="nav-num">DP</span>
          ${ICONS.compass}
          <span>${esc(tr('wiki.extraDpLabel'))}</span>
        </a>
      </li>
      <li>
        <a href="mobs/" class="nav-item-btn" style="text-decoration:none;color:var(--color-tide-cyan,#55C7D9);font-weight:500;">
          <span class="nav-num">MB</span>
          ${ICONS.skull}
          <span>${esc(tr('wiki.extraMobsLabel'))}</span>
        </a>
      </li>
    ` + extras.map((e) => `
      <li>
        <button type="button" class="nav-item-btn ${activeRoute === e.id ? 'active' : ''}" data-route="${esc(e.id)}">
          <span class="nav-num">${esc(e.num)}</span>
          ${ICONS[e.icon]}
          <span>${esc(e.label)}</span>
        </button>
      </li>
    `).join('');

    const srv = wikiData.meta.server;
    $('#sidebar-meta').innerHTML = `
      <div><strong>Java:</strong> <code>${esc(srv.ip)}</code></div>
      <div><strong>Bedrock:</strong> <code>${esc(srv.bedrockIp || 'amorfati.raznar.net')}</code></div>
      <div><strong>${esc(tr('wiki.bedrockPortLabel'))}:</strong> <code>${esc(srv.bedrockPort)}</code></div>
      <div><strong>${esc(tr('wiki.wikiVersionLabel'))}:</strong> v${esc(wikiData.meta.version)} (${esc(wikiData.meta.chronicle)})</div>
    `;
  }

  function renderBreadcrumb(currentLabel) {
    const el = $('#wiki-breadcrumb');
    if (!el) return;
    el.innerHTML = `
      <a href="../">${esc(tr('common.home'))}</a>
      <span aria-hidden="true">&rsaquo;</span>
      <a href="#01-getting-started" data-route="01-getting-started">Wiki</a>
      <span aria-hidden="true">&rsaquo;</span>
      <span style="color:var(--text-primary)">${esc(currentLabel)}</span>
    `;
  }

  const GLYPH_IMAGES = {
    '\\uE800': 'rank_unranked.png', '\\uE801': 'rank_admiral_4.png', '\\uE802': 'rank_admiral_3.png',
    '\\uE803': 'rank_admiral_2.png', '\\uE804': 'rank_admiral_1.png', '\\uE805': 'rank_archmage_5.png',
    '\\uE806': 'rank_archmage_4.png', '\\uE807': 'rank_archmage_3.png', '\\uE808': 'rank_archmage_2.png',
    '\\uE809': 'rank_archmage_1.png', '\\uE80A': 'rank_master_5.png', '\\uE80B': 'rank_master_4.png',
    '\\uE80C': 'rank_master_3.png', '\\uE80D': 'rank_master_2.png', '\\uE80E': 'rank_master_1.png',
    '\\uE80F': 'rank_knight_5.png', '\\uE810': 'rank_knight_4.png', '\\uE811': 'rank_knight_3.png',
    '\\uE812': 'rank_knight_2.png', '\\uE813': 'rank_knight_1.png', '\\uE814': 'rank_chief_5.png',
    '\\uE815': 'rank_chief_4.png', '\\uE816': 'rank_chief_3.png', '\\uE817': 'rank_chief_2.png',
    '\\uE818': 'rank_chief_1.png', '\\uE819': 'rank_grand_admiral_5.png', '\\uE81A': 'rank_grand_admiral_4.png',
    '\\uE81B': 'rank_grand_admiral_3.png', '\\uE81C': 'rank_grand_admiral_2.png', '\\uE81D': 'rank_grand_admiral_1.png',
    '\\uE81E': 'rank_conqueror.png', '\\uE820': 'race_human.png', '\\uE821': 'race_elf.png',
    '\\uE822': 'race_dwarf.png', '\\uE830': 'class_warrior.png', '\\uE831': 'class_barbarian.png',
    '\\uE832': 'class_ranger.png', '\\uE833': 'class_alchemist.png', '\\uE834': 'class_enchanter.png',
    '\\uE835': 'class_blacksmith.png', '\\uE836': 'class_miner.png', '\\uE837': 'class_farmer_fisherman.png',
    '\\uE838': 'class_terraformer.png', '\\uE839': 'class_adventurer.png', '\\uE840': 'lp_vip.png',
    '\\uE841': 'lp_admin.png'
  };

  function renderGlyphBadge(code, label) {
    const key = String(code || '').trim().replace(/^\\\\/, '\\');
    const file = GLYPH_IMAGES[key];
    if (!file) {
      return `<code>${esc(key)}</code>`;
    }
    return `<span class="glyph-badge-wrap" title="${esc(tr('wiki.glyphTooltip', { code: key }))}"><img src="../assets/img/badges/${esc(file)}" alt="Icon ${esc(label || key)}" class="glyph-badge-img" /></span>`;
  }

  function renderGenericTable(blk) {
    if (!blk.headers || !blk.rows) return '';
    return `<div class="table-wrap"><table><thead><tr>${blk.headers.map((h) => `<th>${esc(h)}</th>`).join('')}</tr></thead><tbody>${blk.rows.map((r) => `<tr>${r.map((c) => `<td>${esc(c)}</td>`).join('')}</tr>`).join('')}</tbody></table></div>`;
  }

  function renderDataTable(tableRef) {
    const dt = wikiData.dataTables;
    const loc = lang() === 'en' ? 'en-US' : 'id-ID';
    if (tableRef === 'ranks') {
      return `<div class="table-wrap"><table><thead><tr><th>#</th><th>${esc(tr('wiki.thRankTier'))}</th><th>${esc(tr('wiki.thMinPoints'))}</th><th>${esc(tr('wiki.thRankBenefit'))}</th><th>${esc(tr('wiki.thRankChallenge'))}</th><th>${esc(tr('wiki.thRankUnlock'))}</th><th>${esc(tr('wiki.thIcon'))}</th></tr></thead><tbody>${dt.ranks.map((r, i) => `<tr><td>${i + 1}</td><td><strong>${esc(r.tier)}</strong></td><td><code>${Number(r.points).toLocaleString(loc)} pts</code></td><td style="color:var(--ok);font-weight:500;">${esc(r.benefit || '—')}</td><td style="font-size:0.82rem;color:var(--text-secondary);">${esc(r.challenge || '—')}</td><td style="font-size:0.82rem;">${esc(r.trinketUnlock || '—')}</td><td>${renderGlyphBadge(r.icon, r.tier)}</td></tr>`).join('')}</tbody></table></div>`;
    }
    if (tableRef === 'races') {
      return `<div class="table-wrap"><table><thead><tr><th>${esc(tr('wiki.thRace'))}</th><th>${esc(tr('wiki.thFocus'))}</th><th>${esc(tr('wiki.thBuffs'))}</th><th>${esc(tr('wiki.thDrawbacks'))}</th></tr></thead><tbody>${dt.races.map((r) => `<tr><td><strong>${esc(r.name)}</strong><br/><span style="display:inline-block;margin-top:6px;">${renderGlyphBadge(r.iconCode, r.name)}</span></td><td>${esc(r.focus)}<div class="doc-note">${esc(r.recommendedFor)}</div></td><td>${r.buffs.map((b) => `• ${esc(b)}`).join('<br/>')}</td><td>${esc(r.drawbacks)}</td></tr>`).join('')}</tbody></table></div>`;
    }
    if (tableRef === 'classes') {
      return `<div class="table-wrap"><table><thead><tr><th>${esc(tr('wiki.thGroup'))}</th><th>${esc(tr('wiki.thClass'))}</th><th>${esc(tr('wiki.thColor'))}</th><th>${esc(tr('wiki.thMainBonus'))}</th></tr></thead><tbody>${dt.classes.map((c) => `<tr><td>${esc(c.group)}</td><td><strong>${esc(c.name)}</strong><br/><span style="display:inline-block;margin-top:6px;">${renderGlyphBadge(c.icon, c.name)}</span></td><td><code>${esc(c.color)}</code></td><td>${esc(c.bonuses)}</td></tr>`).join('')}</tbody></table></div>`;
    }
    if (tableRef === 'skills') {
      const all = dt.skills || [];
      const cats = [
        { id: 'all', label: tr('wiki.filterAll', { count: all.length }) },
        { id: 'Core', label: tr('wiki.skillCatCore') },
        { id: 'Combat', label: tr('wiki.skillCatCombat') },
        { id: 'Crafting', label: tr('wiki.skillCatCrafting') },
        { id: 'Gathering', label: tr('wiki.skillCatGathering') }
      ];
      const filtered = activeSkillCat === 'all' ? all : all.filter((s) => s.category === activeSkillCat);
      return `
        <div class="tab-row" role="group" aria-label="${esc(tr('wiki.skillFilterAria'))}">
          ${cats.map((c) => `<button type="button" class="tab-btn ${activeSkillCat === c.id ? 'active' : ''}" data-skill-cat="${esc(c.id)}">${esc(c.label)}</button>`).join('')}
        </div>
        <div class="card-grid" id="skill-card-grid">
          ${filtered.map((s) => {
            const accent = s.category === 'Combat' ? '#D8B05B'
              : s.category === 'Crafting' ? '#A78BFA'
              : s.category === 'Gathering' ? '#2A9D8F'
              : '#4CC9F0';
            return `
            <article class="surface-card" style="border-left:3px solid ${accent};display:flex;flex-direction:column;gap:8px;">
              <div style="display:flex;align-items:baseline;justify-content:space-between;gap:8px;">
                <h3 class="card-title-sm" style="margin:0;">${esc(s.name)}</h3>
                <span class="card-meta-sm">${esc(s.category)} &bull; Max Lv.${esc(s.maxLv)}</span>
              </div>
              <p style="margin:0;color:var(--text-secondary);font-size:0.88rem;line-height:1.5;">${esc(s.whatItDoes)}</p>
              <div style="font-size:0.84rem;color:var(--ok);"><strong>${esc(tr('wiki.skillPerLevel'))}</strong> ${esc(s.perLevel)}</div>
              <div style="font-size:0.82rem;color:var(--text-muted);"><strong>${esc(tr('wiki.skillStartEffect'))}</strong> ${esc(s.startEffect)}</div>
              <div style="margin-top:auto;padding-top:6px;border-top:1px solid var(--border-hairline);font-size:0.8rem;color:var(--color-tide-cyan);">${esc(s.example)}</div>
            </article>`;
          }).join('')}
        </div>`;
    }
    if (tableRef === 'vipBenefits') {
      return `<div class="table-wrap"><table><thead><tr><th>${esc(tr('wiki.thBenefit'))}</th><th>${esc(tr('wiki.thNormal'))}</th><th>${esc(tr('wiki.thVip'))}</th><th>${esc(tr('wiki.thStatus'))}</th></tr></thead><tbody>${dt.vipBenefits.map((v) => `<tr><td><strong>${esc(v.feature)}</strong><div class="doc-note">${esc(v.mechanism)}</div></td><td>${esc(v.normal)}</td><td><strong style="color:var(--accent-gold-text)">${esc(v.vip)}</strong></td><td>${statusBadgeHtml(v.status)}</td></tr>`).join('')}</tbody></table></div>`;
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
      return `<section class="doc-block"><div class="callout tone-${esc(blk.tone || 'info')}"><div class="callout-title">${esc(blk.title)}</div><div class="callout-body">${esc(blk.body)}</div></div></section>`;
    }
    if (blk.type === 'cards') {
      return `<section class="doc-block">${headHtml}<div class="card-grid">${blk.items.map((it) => `<article class="surface-card"><h3 class="card-title-sm">${esc(it.title)}</h3><div class="card-meta-sm">${esc(it.meta)}</div><p style="margin:8px 0 0;color:var(--text-secondary)">${esc(it.body)}</p></article>`).join('')}</div></section>`;
    }
    if (blk.type === 'list') {
      return `<section class="doc-block">${headHtml}<div class="surface-card"><ul class="clean-list">${blk.items.map((x) => `<li>${esc(x)}</li>`).join('')}</ul></div></section>`;
    }
    if (blk.type === 'table') {
      const inner = blk.tableRef ? renderDataTable(blk.tableRef) : renderGenericTable(blk);
      return `<section class="doc-block">${headHtml}${inner}${blk.note ? `<p class="doc-note">${esc(blk.note)}</p>` : ''}</section>`;
    }
    if (blk.type === 'customWorldBrowser') {
      const list = wikiData.dataTables.customWorldGen || [];
      return `<section class="doc-block">${headHtml}<div class="card-grid">${list.map((w) => `<article class="surface-card" style="border-left:3px solid var(--color-tide-cyan,#4CC9F0);display:flex;flex-direction:column;gap:6px;"><div class="card-meta-sm">${esc(w.realm)} &bull; ${esc(w.kind)}</div><h3 class="card-title-sm">${esc(w.title)}</h3><p style="margin:0;color:var(--text-secondary);font-size:0.9rem;">${esc(w.desc)}</p></article>`).join('')}</div>${blk.note ? `<p class="doc-note">${esc(blk.note)}</p>` : ''}</section>`;
    }
    if (blk.type === 'customEnchantsBrowser') {
      const all = wikiData.dataTables.customEnchants || [];
      const cats = ['all', 'Weapons', 'Armor & Shield', 'Tools', 'Ranged & Special', 'Volatile'];
      const label = (c) => (c === 'all' ? tr('wiki.filterAll', { count: all.length }) : c);
      return `<section class="doc-block">${headHtml}<div class="callout tone-info" style="margin-bottom:16px;"><div class="callout-title">${esc(tr('wiki.encBannerTitle'))}</div><div class="callout-body">${esc(tr('wiki.encBannerBody'))} <a href="enchantments/" style="color:var(--accent-gold-text,#F7E3A1);font-weight:600;text-decoration:underline;margin-left:4px;">${esc(tr('wiki.encBannerCta'))}</a></div></div><div class="tab-row" role="group" aria-label="${esc(tr('wiki.enchFilterAria'))}">${cats.map((c) => `<button type="button" class="tab-btn ${activeEnchCat === c ? 'active' : ''}" data-ench-cat="${esc(c)}">${esc(label(c))}</button>`).join('')}</div><div class="filter-bar"><input type="search" id="ench-filter" class="filter-input" placeholder="${esc(tr('wiki.enchSearchPlaceholder'))}" aria-label="${esc(tr('wiki.enchSearchAria'))}" /></div><div id="ench-grid" class="card-grid"></div>${blk.note ? `<p class="doc-note">${esc(blk.note)}</p>` : ''}</section>`;
    }
    if (blk.type === 'customSystemsBrowser') {
      const list = wikiData.dataTables.customSystems || [];
      return `<section class="doc-block">${headHtml}<div class="card-grid">${list.map((s) => `<article class="surface-card" style="display:flex;flex-direction:column;gap:6px;"><div class="card-meta-sm">${esc(s.tag)}</div><h3 class="card-title-sm">${esc(s.title)}</h3><p style="margin:0;color:var(--text-secondary);font-size:0.9rem;">${esc(s.body)}</p></article>`).join('')}</div>${blk.note ? `<p class="doc-note">${esc(blk.note)}</p>` : ''}</section>`;
    }
    if (blk.type === 'swordsBrowser') {
      return `<section class="doc-block">${headHtml}<div class="filter-bar"><input type="search" id="sword-filter" class="filter-input" placeholder="${esc(tr('wiki.swordSearchPlaceholder'))}" aria-label="${esc(tr('wiki.swordSearchAria'))}" /></div><div id="sword-grid" class="sword-tags"></div>${blk.note ? `<p class="doc-note">${esc(blk.note)}</p>` : ''}</section>`;
    }
    if (blk.type === 'cratesBrowser') {
      const crates = wikiData.dataTables.crates;
      const cur = crates.find((c) => c.id === activeCrateId) || crates[0];
      return `
        <section class="doc-block">
          ${headHtml}
          <div class="tab-row">
            ${crates.map((c) => `<button type="button" class="tab-btn ${c.id === cur.id ? 'active' : ''}" data-crate-tab="${esc(c.id)}">${esc(c.name)} (${esc(c.priceNormal)})</button>`).join('')}
          </div>
          <div class="surface-card featured-rule" style="margin-bottom:16px">
            <div class="card-meta-sm">${esc(tr('wiki.cratePriceLabel', { normal: cur.priceNormal, vip: cur.priceVip }))}</div>
            <p style="margin:6px 0 0;color:var(--text-secondary)">${esc(cur.note)}</p>
          </div>
          <div class="card-grid">
            <article class="surface-card"><h3 class="card-title-sm">${esc(tr('wiki.crateCatSwords'))}</h3><ul class="clean-list" style="margin-top:10px">${cur.categories.swords.map((i) => `<li>${esc(i)}</li>`).join('')}</ul></article>
            <article class="surface-card"><h3 class="card-title-sm">${esc(tr('wiki.crateCatTrinkets'))}</h3><ul class="clean-list" style="margin-top:10px">${cur.categories.trinkets.map((i) => `<li>${esc(i)}</li>`).join('')}</ul></article>
            <article class="surface-card"><h3 class="card-title-sm">${esc(tr('wiki.crateCatMaterials'))}</h3><ul class="clean-list" style="margin-top:10px">${cur.categories.materials.map((i) => `<li>${esc(i)}</li>`).join('')}</ul></article>
            <article class="surface-card"><h3 class="card-title-sm">${esc(tr('wiki.crateCatUtility'))}</h3><ul class="clean-list" style="margin-top:10px">${cur.categories.utility.map((i) => `<li>${esc(i)}</li>`).join('')}</ul></article>
            <article class="surface-card"><h3 class="card-title-sm">${esc(tr('wiki.crateCatCommon'))}</h3><ul class="clean-list" style="margin-top:10px">${cur.categories.common.map((i) => `<li>${esc(i)}</li>`).join('')}</ul></article>
            <article class="surface-card"><h3 class="card-title-sm">${esc(tr('wiki.crateCatStats'))}</h3><ul class="clean-list" style="margin-top:10px">${cur.categories.stats.map((i) => `<li>${esc(i)}</li>`).join('')}</ul></article>
          </div>
        </section>`;
    }
    if (blk.type === 'commandsBrowser') {
      return `<section class="doc-block">${headHtml}<div class="filter-bar"><button type="button" class="tab-btn ${activeCmdRole === 'all' ? 'active' : ''}" data-cmd-role="all">${esc(tr('wiki.filterAllSimple'))}</button><button type="button" class="tab-btn ${activeCmdRole === 'player' ? 'active' : ''}" data-cmd-role="player">${esc(tr('wiki.filterPlayer'))}</button><button type="button" class="tab-btn ${activeCmdRole === 'vip' ? 'active' : ''}" data-cmd-role="vip">${esc(tr('wiki.filterVip'))}</button><button type="button" class="tab-btn ${activeCmdRole === 'staff' ? 'active' : ''}" data-cmd-role="staff">${esc(tr('wiki.filterStaff'))}</button><input type="search" id="cmd-filter" class="filter-input" placeholder="${esc(tr('wiki.cmdSearchPlaceholder'))}" aria-label="${esc(tr('wiki.cmdSearchAria'))}" /></div><div class="table-wrap"><table><thead><tr><th>${esc(tr('wiki.thCmd'))}</th><th>${esc(tr('wiki.thFunc'))}</th><th>${esc(tr('wiki.thCost'))}</th><th>${esc(tr('wiki.thPerm'))}</th></tr></thead><tbody id="cmd-tbody"></tbody></table></div>${blk.note ? `<p class="doc-note">${esc(blk.note)}</p>` : ''}</section>`;
    }
    if (blk.type === 'badges') {
      return `<div class="doc-badge-row">${(blk.items || []).map((b) => `<span class="doc-badge tone-${esc(b.tone || 'official')}">${esc(b.label)}</span>`).join('')}</div>`;
    }
    if (blk.type === 'diagram') {
      return `<section class="doc-block">${headHtml}<div class="diagram-card">${renderDiagramSvg(blk.diagramId)}${blk.caption ? `<p class="diagram-caption">${esc(blk.caption)}</p>` : ''}</div></section>`;
    }
    if (blk.type === 'tutorialTabs') {
      const tabs = [
        { id: 'alchemy', label: tr('wiki.tutAlchemy') },
        { id: 'enchanting', label: tr('wiki.tutEnchanting') },
        { id: 'smithing', label: tr('wiki.tutSmithing') }
      ];
      return `<section class="doc-block">${headHtml}<div class="tab-row">${tabs.map((t) => `<button type="button" class="tab-btn ${activeTutTab === t.id ? 'active' : ''}" data-tut-tab="${esc(t.id)}">${esc(t.label)}</button>`).join('')}</div>${renderTutorialBody(activeTutTab)}${blk.note ? `<p class="doc-note">${esc(blk.note)}</p>` : ''}</section>`;
    }
    if (blk.type === 'adminDetails') {
      return `<section class="doc-block">${headHtml}<details class="admin-details"><summary><span>${esc(blk.summary || '')}</span><span class="doc-badge tone-version">${esc(blk.badge || 'ADMIN ONLY')}</span></summary><div class="admin-details-body">${(blk.items || []).map((it) => `<div class="surface-card"><h3 class="card-title-sm" style="margin:0 0 4px;">${esc(it.title)}</h3><p style="margin:0;color:var(--text-secondary);font-size:0.88rem;">${esc(it.body)}</p></div>`).join('')}</div></details></section>`;
    }
    if (blk.type === 'trinketCatalog') {
      const all = wikiData.dataTables.trinketCatalog || [];
      const tabs = [
        { id: 'all', label: tr('wiki.trinketFilterAll', { count: all.length }) },
        { id: 'custom', label: tr('wiki.trinketFilterCustom') },
        { id: 'default', label: tr('wiki.trinketFilterDefault') }
      ];
      return `<section class="doc-block">${headHtml}<div class="tab-row">${tabs.map((t) => `<button type="button" class="tab-btn ${activeTrinketSrc === t.id ? 'active' : ''}" data-trinket-src="${esc(t.id)}">${esc(t.label)}</button>`).join('')}</div><div class="filter-bar"><input type="search" id="trinket-filter" class="filter-input" placeholder="${esc(tr('wiki.trinketSearchPlaceholder'))}" aria-label="${esc(tr('wiki.trinketSearchAria'))}" /></div><div id="trinket-grid" class="card-grid"></div>${blk.note ? `<p class="doc-note">${esc(blk.note)}</p>` : ''}</section>`;
    }
    return '';
  }

  function renderDiagramSvg(id) {
    const isEn = lang() === 'en';
    if (id === 'valhalla-flow') {
      const labels = isEn
        ? ['Actions', 'Mine / Fight / Craft', '13 Skills + XP', 'Levels & Power', 'Perks & Stats', 'Attributes & Bonus', 'Endgame Gear', 'Boss & Raid Ready']
        : ['Aksi Pemain', 'Tambang / Duel / Craft', '13 Skill + XP', 'Level & Power', 'Perk & Stats', 'Atribut & Bonus', 'Gear Endgame', 'Siap Raid & Boss'];
      return `<svg viewBox="0 0 760 130" role="img" aria-label="${esc(labels[0])} -> ${esc(labels[6])}">
        <defs><marker id="af-arr" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="6" markerHeight="6" orient="auto-start-reverse"><path d="M0 0L10 5L0 10z" fill="#d8b05b"/></marker></defs>
        <rect x="10" y="25" width="160" height="80" rx="10" fill="#131c29" stroke="#4cc9f0" stroke-width="1.5"/>
        <text x="90" y="58" text-anchor="middle" fill="#f3f6fb" font-size="13" font-weight="600">${esc(labels[0])}</text>
        <text x="90" y="79" text-anchor="middle" fill="#9fb0c7" font-size="11">${esc(labels[1])}</text>
        <line x1="170" y1="65" x2="202" y2="65" stroke="#d8b05b" stroke-width="2" marker-end="url(#af-arr)"/>
        <rect x="206" y="25" width="160" height="80" rx="10" fill="#131c29" stroke="#d8b05b" stroke-width="1.5"/>
        <text x="286" y="58" text-anchor="middle" fill="#f3f6fb" font-size="13" font-weight="600">${esc(labels[2])}</text>
        <text x="286" y="79" text-anchor="middle" fill="#9fb0c7" font-size="11">${esc(labels[3])}</text>
        <line x1="366" y1="65" x2="398" y2="65" stroke="#d8b05b" stroke-width="2" marker-end="url(#af-arr)"/>
        <rect x="402" y="25" width="160" height="80" rx="10" fill="#131c29" stroke="#a78bfa" stroke-width="1.5"/>
        <text x="482" y="58" text-anchor="middle" fill="#f3f6fb" font-size="13" font-weight="600">${esc(labels[4])}</text>
        <text x="482" y="79" text-anchor="middle" fill="#9fb0c7" font-size="11">${esc(labels[5])}</text>
        <line x1="562" y1="65" x2="594" y2="65" stroke="#d8b05b" stroke-width="2" marker-end="url(#af-arr)"/>
        <rect x="598" y="25" width="152" height="80" rx="10" fill="#131c29" stroke="#34d399" stroke-width="1.5"/>
        <text x="674" y="58" text-anchor="middle" fill="#f3f6fb" font-size="13" font-weight="600">${esc(labels[6])}</text>
        <text x="674" y="79" text-anchor="middle" fill="#9fb0c7" font-size="11">${esc(labels[7])}</text>
      </svg>`;
    }
    if (id === 'trinket-equip-flow') {
      const l = isEn
        ? ['1. Hold Trinket', 'From Gacha Crate', '2. Open /trinkets', 'GUI / Right-Click', '3. Equip Slot 1–3', 'Close Menu', '4. Stats Synced', 'Active + ActionBar']
        : ['1. Pegang Trinket', 'Dari Gacha Crate', '2. Buka /trinkets', 'GUI / Klik Kanan', '3. Pasang Slot 1–3', 'Tutup Menu', '4. Stat Tersinkron', 'Aktif + ActionBar'];
      return `<svg viewBox="0 0 760 120" role="img" aria-label="Trinket Equip Flow">
        <defs><marker id="tk-arr" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="6" markerHeight="6" orient="auto-start-reverse"><path d="M0 0L10 5L0 10z" fill="#4cc9f0"/></marker></defs>
        <rect x="10" y="20" width="160" height="76" rx="10" fill="#131c29" stroke="#d8b05b" stroke-width="1.5"/>
        <text x="90" y="52" text-anchor="middle" fill="#f3f6fb" font-size="12.5" font-weight="600">${esc(l[0])}</text>
        <text x="90" y="72" text-anchor="middle" fill="#9fb0c7" font-size="11">${esc(l[1])}</text>
        <line x1="170" y1="58" x2="202" y2="58" stroke="#4cc9f0" stroke-width="2" marker-end="url(#tk-arr)"/>
        <rect x="206" y="20" width="160" height="76" rx="10" fill="#131c29" stroke="#4cc9f0" stroke-width="1.5"/>
        <text x="286" y="52" text-anchor="middle" fill="#f3f6fb" font-size="12.5" font-weight="600">${esc(l[2])}</text>
        <text x="286" y="72" text-anchor="middle" fill="#9fb0c7" font-size="11">${esc(l[3])}</text>
        <line x1="366" y1="58" x2="398" y2="58" stroke="#4cc9f0" stroke-width="2" marker-end="url(#tk-arr)"/>
        <rect x="402" y="20" width="160" height="76" rx="10" fill="#131c29" stroke="#a78bfa" stroke-width="1.5"/>
        <text x="482" y="52" text-anchor="middle" fill="#f3f6fb" font-size="12.5" font-weight="600">${esc(l[4])}</text>
        <text x="482" y="72" text-anchor="middle" fill="#9fb0c7" font-size="11">${esc(l[5])}</text>
        <line x1="562" y1="58" x2="594" y2="58" stroke="#4cc9f0" stroke-width="2" marker-end="url(#tk-arr)"/>
        <rect x="598" y="20" width="152" height="76" rx="10" fill="#131c29" stroke="#34d399" stroke-width="1.5"/>
        <text x="674" y="52" text-anchor="middle" fill="#f3f6fb" font-size="12.5" font-weight="600">${esc(l[6])}</text>
        <text x="674" y="72" text-anchor="middle" fill="#9fb0c7" font-size="11">${esc(l[7])}</text>
      </svg>`;
    }
    if (id === 'trinket-slots') {
      const def = isEn ? 'UNLOCKED (Default)' : 'TERBUKA (Default)';
      const lock = isEn ? 'LOCKED (Progression)' : 'TERKUNCI (Progression)';
      return `<svg viewBox="0 0 760 150" role="img" aria-label="Trinket Slots 1 to 6">
        <text x="380" y="24" text-anchor="middle" fill="#e2e8f0" font-size="13" font-weight="600">${esc(isEn ? 'AMORFATI Trinket Slot Policy — Non-Admin Default: 3 Slots' : 'Kebijakan Slot Trinket AMORFATI — Default Non-Admin: 3 Slot')}</text>
        <rect x="20" y="42" width="110" height="82" rx="10" fill="rgba(52,211,153,0.12)" stroke="#34d399" stroke-width="1.5"/>
        <text x="75" y="76" text-anchor="middle" fill="#f3f6fb" font-size="13" font-weight="700">Slot 1</text>
        <text x="75" y="98" text-anchor="middle" fill="#34d399" font-size="10">${esc(def)}</text>
        <rect x="142" y="42" width="110" height="82" rx="10" fill="rgba(52,211,153,0.12)" stroke="#34d399" stroke-width="1.5"/>
        <text x="197" y="76" text-anchor="middle" fill="#f3f6fb" font-size="13" font-weight="700">Slot 2</text>
        <text x="197" y="98" text-anchor="middle" fill="#34d399" font-size="10">${esc(def)}</text>
        <rect x="264" y="42" width="110" height="82" rx="10" fill="rgba(52,211,153,0.12)" stroke="#34d399" stroke-width="1.5"/>
        <text x="319" y="76" text-anchor="middle" fill="#f3f6fb" font-size="13" font-weight="700">Slot 3</text>
        <text x="319" y="98" text-anchor="middle" fill="#34d399" font-size="10">${esc(def)}</text>
        <rect x="386" y="42" width="110" height="82" rx="10" fill="rgba(216,176,91,0.08)" stroke="#d8b05b" stroke-dasharray="5 3" stroke-width="1.5"/>
        <text x="441" y="76" text-anchor="middle" fill="#fde68a" font-size="13" font-weight="700">Slot 4</text>
        <text x="441" y="98" text-anchor="middle" fill="#d8b05b" font-size="10">${esc(lock)}</text>
        <rect x="508" y="42" width="110" height="82" rx="10" fill="rgba(167,139,250,0.08)" stroke="#a78bfa" stroke-dasharray="5 3" stroke-width="1.5"/>
        <text x="563" y="76" text-anchor="middle" fill="#ddd6fe" font-size="13" font-weight="700">Slot 5</text>
        <text x="563" y="98" text-anchor="middle" fill="#a78bfa" font-size="10">${esc(lock)}</text>
        <rect x="630" y="42" width="110" height="82" rx="10" fill="rgba(248,113,113,0.08)" stroke="#f87171" stroke-dasharray="5 3" stroke-width="1.5"/>
        <text x="685" y="76" text-anchor="middle" fill="#fecaca" font-size="13" font-weight="700">Slot 6+</text>
        <text x="685" y="98" text-anchor="middle" fill="#f87171" font-size="10">${esc(isEn ? 'Endgame / Admin' : 'Endgame / Admin')}</text>
      </svg>`;
    }
    return '';
  }

  function renderTutorialBody(tab) {
    const isEn = lang() === 'en';
    const data = {
      alchemy: {
        title: isEn ? 'Alchemy — High-Quality Brewing' : 'Alchemy — Meramu Potion Berkualitas',
        meta: isEn ? 'Station: Brewing Stand • Class Synergy: Alchemist' : 'Stasiun: Brewing Stand • Sinergi Class: Alchemist',
        steps: isEn ? [
          'Prepare Nether Wart, Glass Bottles, Blaze Powder, and your target effect ingredient.',
          'Brew inside a Brewing Stand — Alchemy XP is awarded as each batch completes.',
          'Unlock Alchemy perks in /skills to increase potion duration, potency, and save ingredients.',
          'Pair with Alchemist’s Vial Trinket for an instant +2.0 HP heal whenever you drink a potion.',
          'Common pitfall: letting hoppers extract potions too early can skip XP credit; claim brewed potions directly.'
        ] : [
          'Siapkan Nether Wart, botol kaca, Blaze Powder, dan bahan efek potion yang diinginkan.',
          'Masak di Brewing Stand — XP Alchemy otomatis masuk setiap kali proses selesai.',
          'Buka perk Alchemy di /skills untuk memperpanjang durasi, memperkuat efek, dan menghemat bahan.',
          'Padukan dengan Trinket Alchemist’s Vial agar setiap teguk potion juga memulihkan +2.0 HP instan.',
          'Kesalahan umum: memakai hopper otomatis terlalu cepat bisa melewati kredit XP; ambil potion langsung dari stand.'
        ]
      },
      enchanting: {
        title: isEn ? 'Enchanting — Exceeding Vanilla Caps' : 'Enchanting — Menembus Batas Vanilla',
        meta: isEn ? 'Station: Enchanting Table & Anvil • Class Synergy: Enchanter' : 'Stasiun: Enchanting Table & Anvil • Sinergi Class: Enchanter',
        steps: isEn ? [
          'Gather Lapis Lazuli, Bookshelves (up to 15), and XP levels to roll enchantments.',
          'Higher Enchanting skill raises item enchantment quality and allows +1/+2 bonus levels on select vanilla enchants.',
          'AMORFATI lifts the vanilla Anvil "Too Expensive!" cap so endgame gear remains upgradeable.',
          'Note on Disenchanting: running Enchanted Books through a Grindstone produces a clean vanilla Book (no leftover lore/chance metadata).',
          'Common pitfall: red X in Anvil means incompatible target type (e.g., Timber only fits Axes).'
        ] : [
          'Siapkan Lapis Lazuli, Bookshelf (maksimal 15), dan level XP untuk melakukan enchant.',
          'Level Enchanting tinggi meningkatkan kualitas hasil & membuka bonus +1/+2 level pada enchant vanilla tertentu.',
          'AMORFATI menonaktifkan batas "Too Expensive!" di Anvil sehingga gear endgame tetap bisa ditingkatkan.',
          'Catatan Grindstone: buku enchant yang diproses di Grindstone otomatis dibersihkan kembali menjadi Book vanilla segar.',
          'Kesalahan umum: tanda silang merah (X) di Anvil berarti tipe item tidak cocok (contoh: Timber khusus Kapak).'
        ]
      },
      smithing: {
        title: isEn ? 'Smithing — Forging Superior Gear' : 'Smithing — Menempa Gear Berkualitas',
        meta: isEn ? 'Station: Crafting Table / Anvil / Smithing Table • Class Synergy: Blacksmith' : 'Stasiun: Crafting Table / Anvil / Smithing Table • Sinergi Class: Blacksmith',
        steps: isEn ? [
          'Smelt ores into ingots and craft armor, swords, or tools to earn Smithing XP.',
          'Higher Smithing quality boosts durability, armor rating, and weapon damage on crafted gear.',
          'Upgrade Diamond equipment to Netherite at a Smithing Table once your templates are ready.',
          'Pair with the Blacksmith Class for +25 Smithing Quality and -20% durability loss.',
          'Common pitfall: check /recipes before crafting high-tier gear to verify any required skill perks.'
        ] : [
          'Lebur ore menjadi ingot lalu buat armor, pedang, atau tool untuk mendapatkan XP Smithing.',
          'Kualitas Smithing yang lebih tinggi meningkatkan durability, armor, dan damage gear buatanmu.',
          'Tingkatkan peralatan Diamond ke Netherite di Smithing Table setelah memiliki template.',
          'Padukan dengan Class Blacksmith untuk +25 Smithing Quality dan -20% pengurangan durability.',
          'Kesalahan umum: periksa /recipes sebelum membuat gear tingkat tinggi untuk memastikan perk yang dibutuhkan.'
        ]
      }
    }[tab] || {};
    return `<article class="surface-card"><h3 class="card-title-sm">${esc(data.title)}</h3><div class="card-meta-sm">${esc(data.meta)}</div><ol style="margin:12px 0 0;padding-left:20px;display:grid;gap:7px;font-size:0.9rem;color:var(--text-secondary)">${(data.steps || []).map((s) => `<li>${esc(s)}</li>`).join('')}</ol></article>`;
  }

  function openTrinketModal(id) {
    const tk = (wikiData.dataTables.trinketCatalog || []).find((x) => x.id === id);
    if (!tk) return;
    let modal = $('#trinket-modal');
    if (!modal) {
      modal = document.createElement('div');
      modal.id = 'trinket-modal';
      modal.className = 'modal-backdrop';
      document.body.appendChild(modal);
    }
    const rCls = 'r-' + String(tk.rarity || '').toLowerCase().split(/\s+/)[0];
    modal.innerHTML = `<div class="trinket-detail-dialog" role="dialog" aria-modal="true" aria-label="${esc(tk.name)}">
      <div style="display:flex;justify-content:space-between;align-items:flex-start;gap:12px;">
        <div>
          <span class="trinket-rarity ${esc(rCls)}">${esc(tk.rarity)}</span>
          <h3 class="display-title" style="margin:6px 0 2px;font-size:1.35rem;">${esc(tk.name)}</h3>
          <div class="card-meta-sm">${esc(tk.category)} &bull; ${esc(tk.source === 'custom' ? tr('wiki.trinketSourceCustom') : tr('wiki.trinketSourceDefault'))}</div>
        </div>
        <button type="button" class="btn-secondary" data-close-trinket>${esc(tr('wiki.trinketCloseBtn'))}</button>
      </div>
      <div class="trinket-detail-grid">
        <div class="trinket-kv"><div class="trinket-kv-label">${esc(tr('wiki.trinketLabelId'))}</div><div class="trinket-kv-val"><code>${esc(tk.id)}</code></div></div>
        <div class="trinket-kv"><div class="trinket-kv-label">${esc(tr('wiki.trinketLabelCrate'))}</div><div class="trinket-kv-val">${esc(tk.crate)}</div></div>
        <div class="trinket-kv"><div class="trinket-kv-label">${esc(tr('wiki.trinketLabelTrigger'))}</div><div class="trinket-kv-val">${esc(tk.trigger)}</div></div>
        <div class="trinket-kv"><div class="trinket-kv-label">${esc(tr('wiki.trinketLabelCooldown'))}</div><div class="trinket-kv-val">${esc(tk.cooldown)}</div></div>
      </div>
      <div class="trinket-kv"><div class="trinket-kv-label">${esc(tr('wiki.trinketLabelStats'))}</div><div class="trinket-kv-val" style="color:var(--ok);font-weight:500;">${esc(tk.stats)}</div></div>
      <div class="trinket-kv"><div class="trinket-kv-label">${esc(tr('wiki.trinketLabelObtain'))}</div><div class="trinket-kv-val">${esc(tk.obtain)}</div></div>
      ${tk.note ? `<p class="doc-note" style="margin:0;">${esc(tk.note)}</p>` : ''}
    </div>`;
    modal.classList.add('open');
  }

  function closeTrinketModal() {
    $('#trinket-modal')?.classList.remove('open');
  }

  function bindFilters() {
    const enchGrid = $('#ench-grid');
    if (enchGrid) {
      const renderEnchants = (q) => {
        const term = String(q || '').trim().toLowerCase();
        const list = (wikiData.dataTables.customEnchants || []).filter((e) => {
          if (activeEnchCat !== 'all' && e.category !== activeEnchCat) return false;
          return !term || e.name.toLowerCase().includes(term) || e.desc.toLowerCase().includes(term) || e.targets.toLowerCase().includes(term) || (e.source || '').toLowerCase().includes(term);
        });
        enchGrid.innerHTML = list.length ? list.map((e) => `<article class="surface-card" style="display:flex;flex-direction:column;gap:6px;${e.isVolatile ? 'border-left:3px solid var(--color-debuff,#F87171);' : ''}"><div style="display:flex;align-items:baseline;justify-content:space-between;gap:8px;"><h3 class="card-title-sm" style="margin:0;">${esc(e.name)}</h3><span class="card-meta-sm">${e.source ? `${esc(e.source)} &bull; ` : ''}${esc(tr('wiki.enchMaxLv', { lv: e.maxLv }))}</span></div><p style="margin:0;color:var(--text-secondary);font-size:0.88rem;">${esc(e.desc)}</p><div class="doc-note" style="margin:0;">${esc(tr('wiki.enchFor'))} ${esc(e.targets)}${e.isVolatile ? ' &bull; <strong style="color:var(--color-debuff,#F87171)">Volatile</strong>' : ''}</div></article>`).join('') : `<div class="doc-note">${esc(tr('wiki.enchEmpty'))}</div>`;
      };
      renderEnchants('');
      $('#ench-filter')?.addEventListener('input', (ev) => renderEnchants(ev.target.value));
    }

    const grid = $('#sword-grid');
    if (grid) {
      const renderSwords = (q) => {
        const term = String(q || '').trim().toLowerCase();
        const list = wikiData.dataTables.moreSwordsCatalog.filter((s) => !term || s.includes(term));
        grid.innerHTML = list.length ? list.map((s) => `<div class="sword-chip">${esc(s)}</div>`).join('') : `<div class="doc-note">${esc(tr('wiki.swordEmpty'))}</div>`;
      };
      renderSwords('');
      $('#sword-filter')?.addEventListener('input', (e) => renderSwords(e.target.value));
    }

    const tbody = $('#cmd-tbody');
    if (tbody) {
      const renderCmds = (q) => {
        const term = String(q || '').trim().toLowerCase();
        const list = wikiData.dataTables.commands.filter((c) => {
          if (activeCmdRole !== 'all' && c.role !== activeCmdRole) return false;
          return !term || c.cmd.toLowerCase().includes(term) || c.desc.toLowerCase().includes(term);
        });
        tbody.innerHTML = list.map((c) => `<tr><td><code>${esc(c.cmd)}</code></td><td>${esc(c.desc)}</td><td>${esc(c.cost)}</td><td>${esc(c.perm)}</td></tr>`).join('');
      };
      renderCmds('');
      $('#cmd-filter')?.addEventListener('input', (e) => renderCmds(e.target.value));
    }

    const trinketGrid = $('#trinket-grid');
    if (trinketGrid) {
      const renderTrinkets = (q) => {
        const term = String(q || '').trim().toLowerCase();
        const list = (wikiData.dataTables.trinketCatalog || []).filter((t) => {
          if (activeTrinketSrc !== 'all' && t.source !== activeTrinketSrc) return false;
          return !term || t.name.toLowerCase().includes(term) || t.stats.toLowerCase().includes(term) || t.crate.toLowerCase().includes(term) || t.category.toLowerCase().includes(term) || t.id.toLowerCase().includes(term);
        });
        trinketGrid.innerHTML = list.length ? list.map((t) => {
          const rCls = 'r-' + String(t.rarity || '').toLowerCase().split(/\s+/)[0];
          return `<button type="button" class="surface-card trinket-card src-${esc(t.source)}" data-trinket-id="${esc(t.id)}">
            <div style="display:flex;justify-content:space-between;align-items:center;gap:6px;width:100%;">
              <span class="card-meta-sm">${esc(t.category)}</span>
              <span class="trinket-rarity ${esc(rCls)}">${esc(t.rarity)}</span>
            </div>
            <h3 class="card-title-sm" style="margin:2px 0 0;">${esc(t.name)}</h3>
            <p style="margin:0;color:var(--text-secondary);font-size:0.84rem;line-height:1.45;">${esc(t.stats)}</p>
            <div class="doc-note" style="margin:auto 0 0;padding-top:4px;font-size:0.76rem;">${esc(t.crate)} &bull; ${esc(t.cooldown)}</div>
          </button>`;
        }).join('') : `<div class="doc-note">${esc(tr('wiki.trinketEmpty'))}</div>`;
      };
      renderTrinkets('');
      $('#trinket-filter')?.addEventListener('input', (e) => renderTrinkets(e.target.value));
    }
  }

  function renderDownloadsView() {
    const rp = wikiData.resourcePacks;
    renderBreadcrumb(tr('wiki.rpCrumb'));
    $('#toc-links').innerHTML = `<li><a href="#unduhan-pack">${esc(tr('wiki.rpToc1'))}</a></li><li><a href="#panduan-pasang">${esc(tr('wiki.rpToc2'))}</a></li><li><a href="#changelog-rp">${esc(tr('wiki.rpToc3'))}</a></li>`;
    $('#article-main').innerHTML = `
      <div class="section-header">
        <div class="section-header-top"><span class="section-code">Resource Pack v${esc(rp.version)}</span>${statusBadgeHtml('AVAILABLE')}</div>
        <h1 class="display-title section-title">${esc(tr('wiki.rpTitle'))}</h1>
        <p class="section-sub">${esc(tr('wiki.rpSub'))}</p>
      </div>
      <div class="callout tone-amber"><div class="callout-title">${esc(tr('wiki.rpPolicyTitle'))}</div><div class="callout-body">${esc(rp.autoUpdateNote)}</div></div>
      <section class="doc-block"><h2 class="doc-h2" id="unduhan-pack">${esc(tr('wiki.rpHeading1', { date: rp.updatedAt }))}</h2>
        <div class="download-grid">${rp.packages.map((pkg) => `
          <article class="surface-card pack-card">
            <div style="display:flex;justify-content:space-between;align-items:center;gap:8px;"><span class="section-code">v${esc(pkg.version)}</span>${statusBadgeHtml(pkg.status)}</div>
            <h3 class="card-title-sm">${esc(pkg.name)}</h3>
            <div class="card-meta-sm">${esc(pkg.platform)}</div>
            <ul class="clean-list">${pkg.contents.map((x) => `<li>${esc(x)}</li>`).join('')}</ul>
            <div class="doc-note"><strong>${esc(tr('wiki.rpSizeLabel'))}</strong> <code>${esc(formatBytes(pkg.sizeBytes))}</code><br/><strong>SHA-256:</strong> <code style="word-break:break-all">${esc(pkg.sha256)}</code></div>
            <div style="display:flex;flex-wrap:wrap;gap:10px;margin-top:auto;">
              <a class="btn-primary" href="${esc(pkg.file)}" download="${esc(pkg.name)}">${esc(tr('wiki.rpDownloadZip'))}</a>
              ${pkg.mcpackFile ? `<a class="btn-secondary" href="${esc(pkg.mcpackFile)}" download>${esc(tr('wiki.rpDownloadMcpack'))}</a>` : ''}
            </div>
          </article>`).join('')}</div>
      </section>
      <section class="doc-block"><h2 class="doc-h2" id="panduan-pasang">${esc(tr('wiki.rpHeading2'))}</h2>
        <div class="card-grid">${rp.packages.map((pkg) => `<article class="surface-card"><h3 class="card-title-sm">${esc(tr('wiki.rpGuideTitle', { platform: pkg.id === 'java' ? 'Java Edition' : 'Bedrock Edition' }))}</h3><ol style="margin:10px 0 0;padding-left:20px;display:grid;gap:6px;font-size:.9rem;color:var(--text-secondary)">${pkg.steps.map((s) => `<li>${esc(s)}</li>`).join('')}</ol></article>`).join('')}</div>
      </section>
      <section class="doc-block"><h2 class="doc-h2" id="changelog-rp">${esc(tr('wiki.rpHeading3'))}</h2>
        <div class="card-grid">${rp.changelog.map((ch) => `<article class="surface-card"><h3 class="card-title-sm">${esc(tr('wiki.rpVersionLabel', { v: ch.version }))}</h3><div class="card-meta-sm">${esc(ch.date)}</div><ul class="clean-list" style="margin-top:8px">${ch.notes.map((n) => `<li>${esc(n)}</li>`).join('')}</ul></article>`).join('')}</div>
      </section>
    `;
  }

  function renderGuidebookView() {
    const gb = wikiData.guidebook;
    renderBreadcrumb(tr('wiki.bookCrumb'));
    $('#toc-links').innerHTML = `<li><a href="#preview-buku">${esc(tr('wiki.bookToc1'))}</a></li>`;
    $('#article-main').innerHTML = `
      <div class="section-header">
        <div class="section-header-top"><span class="section-code">Guidebook v${esc(gb.version)}</span>${statusBadgeHtml('STAGED')}</div>
        <h1 class="display-title section-title">${esc(tr('wiki.bookTitle', { title: gb.title }))}</h1>
        <p class="section-sub">${esc(tr('wiki.bookSub'))}</p>
      </div>
      <section class="doc-block"><h2 class="doc-h2" id="preview-buku">${esc(tr('wiki.bookHeading', { count: gb.pages.length }))}</h2>
        <div class="mc-book-grid">${gb.pages.map((p, i) => `<div class="mc-book-page"><span class="mc-page-badge">${esc(tr('wiki.bookPageBadge', { n: i + 1, total: gb.pages.length }))}</span>\n${esc(stripMcFormatting(p))}</div>`).join('')}</div>
      </section>
    `;
  }

  function renderSectionView(sec) {
    const main = $('#article-main');
    const idx = wikiData.sections.findIndex((s) => s.id === sec.id);
    const prev = idx > 0 ? wikiData.sections[idx - 1] : null;
    const next = idx < wikiData.sections.length - 1 ? wikiData.sections[idx + 1] : null;
    renderBreadcrumb(`${sec.num} — ${sec.title}`);

    const tocHeadings = (sec.blocks || []).filter((b) => b.heading).map((b) => b.heading);
    $('#toc-links').innerHTML = tocHeadings.length
      ? tocHeadings.map((h) => `<li><a href="#${esc(slugify(h))}">${esc(h)}</a></li>`).join('')
      : `<li><a href="#top">${esc(tr('wiki.tocOverview'))}</a></li>`;

    const srv = wikiData.meta.server;
    const heroHtml = sec.id === '01-getting-started' ? `
      <header class="wiki-hero">
        <div class="wiki-hero-bg" style="background-image:url('../assets/img/old/bg-masthead.jpg')"></div>
        <div class="wiki-hero-scrim"></div>
        <div class="wiki-hero-inner">
          <div class="meta-line" style="margin-bottom:6px;">${esc(tr('wiki.heroEyebrow', { chronicle: wikiData.meta.chronicle }))}</div>
          <h1 class="display-title" style="font-size:clamp(1.9rem,4vw,2.65rem);margin:0 0 6px">AMORFATI WIKI</h1>
          <p class="subhead-lead">${esc(tr('wiki.heroSub'))}</p>
          <div class="hero-stats">
            <div class="stat-chip"><span class="stat-label">${esc(tr('wiki.javaIpLabel', { versions: srv.javaVersions }))}</span><span class="stat-val">${esc(srv.ip)}</span></div>
            <div class="stat-chip"><span class="stat-label">${esc(tr('wiki.bedrockIpLabel'))}</span><span class="stat-val">${esc(srv.bedrockIp || 'amorfati.raznar.net')}</span></div>
            <div class="stat-chip"><span class="stat-label">${esc(tr('wiki.bedrockPortLabel'))}</span><span class="stat-val">${esc(srv.bedrockPort)}</span></div>
            <div class="stat-chip"><span class="stat-label">${esc(tr('wiki.versionChipLabel'))}</span><span class="stat-val">v${esc(wikiData.meta.version)}</span></div>
          </div>
        </div>
      </header>` : '';

    main.innerHTML = `
      ${heroHtml}
      <div class="section-header" id="top">
        <div class="section-header-top"><span class="section-code">${esc(tr('wiki.categoryCode', { num: sec.num, total: wikiData.sections.length }))}</span>${statusBadgeHtml(sec.status)}</div>
        <h1 class="display-title section-title">${esc(sec.title)}</h1>
        <p class="section-sub">${esc(sec.subtitle)}</p>
      </div>
      ${(sec.blocks || []).map(renderBlock).join('')}
      <nav class="section-pager" aria-label="${esc(tr('wiki.pagerAria'))}">
        ${prev ? `<button type="button" class="btn-secondary" data-route="${esc(prev.id)}">&larr; ${esc(prev.num)} ${esc(prev.title)}</button>` : '<span></span>'}
        ${next ? `<button type="button" class="btn-primary" data-route="${esc(next.id)}">${esc(next.num)} ${esc(next.title)} &rarr;</button>` : `<button type="button" class="btn-primary" data-route="downloads-resourcepack">${esc(tr('wiki.extraRpLabel'))} &rarr;</button>`}
      </nav>
    `;
    bindFilters();
  }

  function renderCurrentRoute(skipAnim = false, preserveFilters = false) {
    const prevFilters = preserveFilters ? {
      ench: $('#ench-filter')?.value || '',
      sword: $('#sword-filter')?.value || '',
      cmd: $('#cmd-filter')?.value || ''
    } : null;
    renderSidebar();
    if (activeRoute === 'downloads-resourcepack') renderDownloadsView();
    else if (activeRoute === 'guidebook-v2') renderGuidebookView();
    else {
      const sec = wikiData.sections.find((s) => s.id === activeRoute) || wikiData.sections[0];
      activeRoute = sec.id;
      renderSectionView(sec);
    }
    if (prevFilters) {
      for (const [sel, val] of [['#ench-filter', prevFilters.ench], ['#sword-filter', prevFilters.sword], ['#cmd-filter', prevFilters.cmd]]) {
        const el = $(sel);
        if (el && val) { el.value = val; el.dispatchEvent(new Event('input')); }
      }
    }
    const main = $('#article-main');
    if (!skipAnim && window.AmorfatiMotion && main) {
      window.AmorfatiMotion.animateArticleEnter(main);
    }
  }

  function navigateTo(route, updateHash = true) {
    activeRoute = route;
    if (updateHash && window.location.hash !== `#${route}`) {
      history.replaceState(null, '', `#${route}`);
    }
    renderCurrentRoute();
    $('#wiki-sidebar')?.classList.remove('open');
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

  function closeSearchModal() { $('#search-modal')?.classList.remove('open'); }

  function renderSearchResults(q) {
    const box = $('#search-results');
    if (!box) return;
    const term = String(q || '').trim().toLowerCase();
    const hits = term
      ? searchIndex.filter((it) => it.title.toLowerCase().includes(term) || it.snippet.toLowerCase().includes(term) || it.category.toLowerCase().includes(term)).slice(0, 18)
      : searchIndex.slice(0, 10);
    box.innerHTML = hits.length
      ? hits.map((h) => `<button type="button" class="search-hit" data-search-route="${esc(h.route)}"><span class="search-hit-cat">${esc(h.category)}</span><span class="search-hit-title">${esc(h.title)}</span><span class="search-hit-snippet">${esc((h.snippet || '').slice(0, 105))}</span></button>`).join('')
      : `<div style="padding:18px;text-align:center;color:var(--text-muted)">${esc(tr('wiki.searchNoHits'))}</div>`;
  }

  async function loadData(targetLang) {
    const want = targetLang || lang();
    const byLang = window.AMORFATI_WIKI_DATA_BY_LANG || {};
    if (byLang[want]) return byLang[want];

    if (window.location.protocol !== 'file:') {
      try {
        const file = want === 'en' ? 'data/server-data.en.json' : 'data/server-data.json';
        const res = await fetch(file, { cache: 'no-store' });
        if (res.ok) return await res.json();
      } catch {}
    }
    if (byLang.id) return byLang.id;
    if (window.AMORFATI_WIKI_DATA) return window.AMORFATI_WIKI_DATA;
    const res = await fetch('data/server-data.json');
    return await res.json();
  }

  async function applyLanguageData(targetLang) {
    wikiData = await loadData(targetLang);
    searchIndex = buildSearchIndex(wikiData);
    renderCurrentRoute(true, true);
    if ($('#search-modal')?.classList.contains('open')) {
      renderSearchResults($('#modal-search-input')?.value || '');
    }
  }

  async function init() {
    wikiData = await loadData(lang());
    searchIndex = buildSearchIndex(wikiData);
    const h = window.location.hash.replace(/^#/, '');
    if (h) activeRoute = h;

    document.addEventListener('click', (e) => {
      const tocLink = e.target.closest('#toc-links a[href^="#"]');
      if (tocLink) {
        const id = tocLink.getAttribute('href').slice(1);
        const target = document.getElementById(id);
        if (target && window.AmorfatiMotion) {
          setTimeout(() => window.AmorfatiMotion.flashTarget(target), 120);
        }
        return;
      }
      const routeBtn = e.target.closest('[data-route]');
      if (routeBtn) { e.preventDefault(); navigateTo(routeBtn.getAttribute('data-route')); return; }
      const crateBtn = e.target.closest('[data-crate-tab]');
      if (crateBtn) { activeCrateId = crateBtn.getAttribute('data-crate-tab'); renderCurrentRoute(true); return; }
      const cmdBtn = e.target.closest('[data-cmd-role]');
      if (cmdBtn) { activeCmdRole = cmdBtn.getAttribute('data-cmd-role'); renderCurrentRoute(true, true); return; }
      const enchBtn = e.target.closest('[data-ench-cat]');
      if (enchBtn) { activeEnchCat = enchBtn.getAttribute('data-ench-cat'); renderCurrentRoute(true, true); return; }
      const skillBtn = e.target.closest('[data-skill-cat]');
      if (skillBtn) { activeSkillCat = skillBtn.getAttribute('data-skill-cat'); renderCurrentRoute(true); return; }
      const tutBtn = e.target.closest('[data-tut-tab]');
      if (tutBtn) { activeTutTab = tutBtn.getAttribute('data-tut-tab'); renderCurrentRoute(true, true); return; }
      const tkSrcBtn = e.target.closest('[data-trinket-src]');
      if (tkSrcBtn) { activeTrinketSrc = tkSrcBtn.getAttribute('data-trinket-src'); renderCurrentRoute(true, true); return; }
      const tkCard = e.target.closest('[data-trinket-id]');
      if (tkCard) { openTrinketModal(tkCard.getAttribute('data-trinket-id')); return; }
      if (e.target.closest('[data-close-trinket]') || e.target.id === 'trinket-modal') { closeTrinketModal(); return; }
      const searchHit = e.target.closest('[data-search-route]');
      if (searchHit) { closeSearchModal(); navigateTo(searchHit.getAttribute('data-search-route')); }
    });

    $('#wiki-drawer-btn')?.addEventListener('click', () => $('#wiki-sidebar')?.classList.toggle('open'));
    $('#search-open-btn')?.addEventListener('click', openSearchModal);
    $('#search-close-btn')?.addEventListener('click', closeSearchModal);
    $('#search-modal')?.addEventListener('click', (e) => { if (e.target.id === 'search-modal') closeSearchModal(); });
    $('#modal-search-input')?.addEventListener('input', (e) => renderSearchResults(e.target.value));

    document.addEventListener('keydown', (e) => {
      if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'k') { e.preventDefault(); openSearchModal(); }
      else if (e.key === '/' && document.activeElement?.tagName !== 'INPUT') { e.preventDefault(); openSearchModal(); }
      else if (e.key === 'Escape') { closeSearchModal(); closeTrinketModal(); }
    });

    window.addEventListener('hashchange', () => {
      const curHash = window.location.hash.replace(/^#/, '');
      if (curHash && curHash !== activeRoute) { activeRoute = curHash; renderCurrentRoute(); }
    });

    window.addEventListener('amorfati:langchange', (ev) => {
      applyLanguageData(ev.detail.lang);
    });

    renderCurrentRoute();
  }

  init().catch((err) => {
    const main = $('#article-main');
    if (main) main.innerHTML = `<div class="callout tone-danger"><div class="callout-title">${esc(tr('wiki.loadErrorTitle'))}</div><div class="callout-body">${esc(err.message)}</div></div>`;
  });
})();
