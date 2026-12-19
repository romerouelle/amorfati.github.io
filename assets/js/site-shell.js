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
    window.amorfatiToast._t = setTimeout(() => el.classList.remove('show'), 2500);
  };

  window.amorfatiCopy = function (text, feedback, triggerEl) {
    const pulse = () => {
      window.amorfatiToast(feedback || `Disalin: ${text}`);
      const btn = triggerEl || document.activeElement;
      if (btn && btn.classList && btn.matches('button, code, .cmd-pill')) {
        btn.classList.add('is-copied');
        clearTimeout(btn._cpT);
        btn._cpT = setTimeout(() => btn.classList.remove('is-copied'), 900);
      }
    };
    if (navigator.clipboard && navigator.clipboard.writeText) {
      navigator.clipboard.writeText(text).then(pulse).catch(pulse);
    } else {
      pulse();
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
            <img src="${base}/assets/img/amorfati-logo.png" alt="Logo AMORFATI" class="site-brand-logo" width="36" height="31" />
            <span class="site-brand-name">AMORFATI</span>
          </a>

          <ul class="site-nav-links">${linksHtml}</ul>

          <div class="nav-actions">
            <a href="${base}/guide/#join-steps" class="nav-join-link">Cara Gabung</a>
            <button type="button" id="am-burger" class="nav-burger" aria-expanded="false" aria-controls="am-mobile-drawer" aria-label="Buka menu navigasi">
              <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.75" stroke-linecap="round"><line x1="4" y1="7" x2="20" y2="7"/><line x1="4" y1="12" x2="20" y2="12"/><line x1="4" y1="17" x2="20" y2="17"/></svg>
            </button>
          </div>
        </div>
        <div id="am-progress" class="scroll-progress-bar" aria-hidden="true"></div>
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
  }

  const footHost = document.getElementById('am-footer');
  if (footHost) {
    footHost.innerHTML = `
      <footer class="site-footer" style="border-top:1px solid rgba(216,176,91,0.32);">
        <div class="footer-grid">
          <div>
            <strong style="color:var(--color-gold-light,#F7E3A1);font-family:var(--font-display);letter-spacing:0.08em;font-weight:600;">AMORFATI &mdash; A SONG OF TIDE AND AMBER</strong>
            <span style="margin-left:8px;">&middot; Holoclub Studios &copy; 2020–2026</span>
            <div style="margin-top:6px;">
              Java: <code>amorfati.raznar.net</code> (1.21.11–26.4) &middot;
              Bedrock: <code>amorfatimc.raznar.net</code> Port <code>19200</code>
            </div>
          </div>
          <div class="footer-links">
            <a href="${base}/wiki/">Wiki</a>
            <a href="${base}/wiki/#downloads-resourcepack">Resource Pack</a>
            <a href="https://linktr.ee/amorfatimc" target="_blank" rel="noopener">linktr.ee/amorfatimc</a>
            <a href="https://minecraft-mp.com/server-s368381" target="_blank" rel="noopener">Vote</a>
          </div>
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
