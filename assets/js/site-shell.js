(function () {
  'use strict';

  const base = (document.body.getAttribute('data-base') || '.').replace(/\/$/, '');
  const activeNav = document.body.getAttribute('data-nav') || 'home';

  const NAV_ITEMS = [
    { id: 'home', href: `${base}/`, label: 'Home' },
    { id: 'wiki', href: `${base}/wiki/`, label: 'Wiki' },
    { id: 'guide', href: `${base}/guide/`, label: 'Guide' },
    { id: 'features', href: `${base}/features/`, label: 'Features' },
    { id: 'community', href: `${base}/community/`, label: 'Community' },
    { id: 'updates', href: `${base}/updates/`, label: 'Updates' },
    { id: 'about', href: `${base}/about/`, label: 'About' }
  ];

  window.amorfatiToast = function (msg) {
    const el = document.getElementById('am-toast');
    if (!el) return;
    el.textContent = msg;
    el.classList.add('show');
    clearTimeout(window.amorfatiToast._t);
    window.amorfatiToast._t = setTimeout(() => el.classList.remove('show'), 2600);
  };

  window.amorfatiCopy = function (text, feedback) {
    if (navigator.clipboard && navigator.clipboard.writeText) {
      navigator.clipboard.writeText(text).then(() => window.amorfatiToast(feedback || `Disalin: ${text}`));
    } else {
      window.amorfatiToast(feedback || text);
    }
  };

  const navHost = document.getElementById('am-header');
  if (navHost) {
    const linksHtml = NAV_ITEMS.map((it) =>
      `<li><a href="${it.href}" class="${activeNav === it.id ? 'active' : ''}">${it.label}</a></li>`
    ).join('');

    navHost.innerHTML = `
      <nav class="site-nav" aria-label="Navigasi Utama AMORFATI">
        <div class="site-nav-inner">
          <a href="${base}/" class="site-brand">
            <img src="${base}/assets/img/amorfati-logo.png" alt="Logo AMORFATI" class="site-brand-logo" width="44" height="38" />
            <span class="site-brand-text">
              <span class="site-brand-title">AMORFATI</span>
              <span class="site-brand-sub">A SONG OF TIDE AND AMBER</span>
            </span>
          </a>

          <ul class="site-nav-links">${linksHtml}</ul>

          <div class="nav-actions">
            <button type="button" id="am-copy-ip" class="ip-copy-btn" title="Salin IP Server AMORFATI">
              <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true"><rect x="9" y="9" width="13" height="13" rx="2"/><path d="M5 15H4a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2h9a2 2 0 0 1 2 2v1"/></svg>
              <span class="ip-copy-text">amorfati.raznar.net</span>
            </button>
            <button type="button" id="am-burger" class="nav-burger" aria-expanded="false" aria-controls="am-mobile-drawer" aria-label="Buka menu navigasi">
              <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><line x1="3" y1="6" x2="21" y2="6"/><line x1="3" y1="12" x2="21" y2="12"/><line x1="3" y1="18" x2="21" y2="18"/></svg>
            </button>
          </div>
        </div>
      </nav>
      <div id="am-mobile-drawer" class="mobile-nav-drawer" aria-hidden="true">
        <ul class="mobile-nav-list">${linksHtml}</ul>
      </div>
    `;

    const burger = document.getElementById('am-burger');
    const drawer = document.getElementById('am-mobile-drawer');
    burger?.addEventListener('click', () => {
      const open = drawer.classList.toggle('open');
      burger.setAttribute('aria-expanded', open ? 'true' : 'false');
      drawer.setAttribute('aria-hidden', open ? 'false' : 'true');
    });

    document.getElementById('am-copy-ip')?.addEventListener('click', () => {
      window.amorfatiCopy('amorfati.raznar.net', 'IP disalin: amorfati.raznar.net (Bedrock Port 19200)');
    });
  }

  const footHost = document.getElementById('am-footer');
  if (footHost) {
    footHost.innerHTML = `
      <footer class="poster-footer">
        <div class="poster-footer-rule">
          <span class="poster-footer-brand">AMORFATI — A SONG OF TIDE AND AMBER</span>
        </div>
        <div class="poster-footer-meta">
          <span>Java: <code>amorfati.raznar.net</code> (1.21.11 – 26.4)</span>
          <span>Bedrock Port: <code>19200</code></span>
          <a href="${base}/wiki/">Wiki</a>
          <a href="${base}/wiki/#downloads-resourcepack">Resource Pack ZIP</a>
          <a href="https://linktr.ee/amorfatimc" target="_blank" rel="noopener">linktr.ee/amorfatimc</a>
          <a href="https://minecraft-mp.com/server-s368381" target="_blank" rel="noopener">Vote Minecraft-MP</a>
        </div>
      </footer>
    `;
  }

  if (!document.getElementById('am-toast')) {
    const t = document.createElement('div');
    t.id = 'am-toast';
    t.className = 'toast';
    t.setAttribute('role', 'status');
    t.setAttribute('aria-live', 'polite');
    document.body.appendChild(t);
  }
})();
