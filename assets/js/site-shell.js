(function () {
  'use strict';

  const base = (document.body.getAttribute('data-base') || '.').replace(/\/$/, '');
  const activeNav = document.body.getAttribute('data-nav') || 'home';
  const i18n = window.AmorfatiI18n;

  function tr(key, fallback) {
    if (!i18n) return fallback;
    const val = i18n.t(key);
    return val === key ? fallback : val;
  }

  function currentLang() {
    return i18n ? i18n.getLang() : 'id';
  }

  const NAV_ITEMS = [
    { id: 'home', href: `${base}/`, key: 'nav.home', fallback: 'Home' },
    { id: 'wiki', href: `${base}/wiki/`, key: 'nav.wiki', fallback: 'Wiki' },
    { id: 'guide', href: `${base}/guide/`, key: 'nav.guide', fallback: 'Guide' },
    { id: 'features', href: `${base}/features/`, key: 'nav.features', fallback: 'Features' },
    { id: 'community', href: `${base}/community/`, key: 'nav.community', fallback: 'Community' },
    { id: 'updates', href: `${base}/updates/`, key: 'nav.updates', fallback: 'Updates' },
    { id: 'about', href: `${base}/about/`, key: 'nav.about', fallback: 'About' }
  ];

  const GLOBE_SVG = '<svg class="lang-switch-globe" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" aria-hidden="true"><circle cx="12" cy="12" r="10"/><line x1="2" y1="12" x2="22" y2="12"/><path d="M12 2a15.3 15.3 0 0 1 4 10 15.3 15.3 0 0 1-4 10 15.3 15.3 0 0 1-4-10 15.3 15.3 0 0 1 4-10z"/></svg>';

  function switcherHtml(groupLabel) {
    const lang = currentLang();
    return `
      <div class="lang-switch" role="group" aria-label="${groupLabel}">
        ${GLOBE_SVG}
        <button type="button" class="lang-btn ${lang === 'id' ? 'active' : ''}" data-set-lang="id" aria-pressed="${lang === 'id'}" aria-label="Bahasa Indonesia">ID</button>
        <span class="lang-sep" aria-hidden="true">|</span>
        <button type="button" class="lang-btn ${lang === 'en' ? 'active' : ''}" data-set-lang="en" aria-pressed="${lang === 'en'}" aria-label="English">EN</button>
      </div>
    `;
  }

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
      let msg = feedback;
      if (!msg) {
        msg = tr('toast.copied', `Disalin: ${text}`).replace('{text}', text);
      }
      window.amorfatiToast(msg);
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

  window.amorfatiCopyKey = function (text, toastKey, triggerEl) {
    const msg = tr(toastKey, `Disalin: ${text}`).replace('{text}', text);
    window.amorfatiCopy(text, msg, triggerEl);
  };

  function renderShell() {
    const navHost = document.getElementById('am-header');
    const drawerWasOpen = !!document.getElementById('am-mobile-drawer')?.classList.contains('open');

    if (navHost) {
      const linksHtml = NAV_ITEMS.map((it) =>
        `<li><a href="${it.href}" class="${activeNav === it.id ? 'active' : ''}">${tr(it.key, it.fallback)}</a></li>`
      ).join('');
      const switchLabel = tr('nav.langSwitcherAria', 'Pilih bahasa website');
      const joinLabel = tr('nav.join', 'Cara Gabung');
      const menuAria = tr('nav.menuAria', 'Buka menu navigasi');
      const navAria = tr('nav.aria', 'Navigasi Utama AMORFATI');
      const langLabel = tr('nav.language', 'Bahasa');
      const logoAlt = tr('nav.logoAlt', 'Logo AMORFATI');

      navHost.innerHTML = `
        <nav class="site-nav" aria-label="${navAria}">
          <div class="site-nav-inner">
            <a href="${base}/" class="site-brand">
              <img src="${base}/assets/img/amorfati-logo.png" alt="${logoAlt}" class="site-brand-logo" width="36" height="31" />
              <span class="site-brand-name">AMORFATI</span>
            </a>

            <ul class="site-nav-links">${linksHtml}</ul>

            <div class="nav-actions">
              ${switcherHtml(switchLabel)}
              <a href="${base}/guide/#join-steps" class="nav-join-link">${joinLabel}</a>
              <button type="button" id="am-burger" class="nav-burger" aria-expanded="${drawerWasOpen ? 'true' : 'false'}" aria-controls="am-mobile-drawer" aria-label="${menuAria}">
                <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.75" stroke-linecap="round"><line x1="4" y1="7" x2="20" y2="7"/><line x1="4" y1="12" x2="20" y2="12"/><line x1="4" y1="17" x2="20" y2="17"/></svg>
              </button>
            </div>
          </div>
          <div id="am-progress" class="scroll-progress-bar" aria-hidden="true"></div>
        </nav>
        <div id="am-mobile-drawer" class="mobile-nav-drawer${drawerWasOpen ? ' open' : ''}" aria-hidden="${drawerWasOpen ? 'false' : 'true'}">
          <ul class="mobile-nav-list">${linksHtml}</ul>
          <div class="mobile-lang-row">
            <span>${langLabel}</span>
            ${switcherHtml(switchLabel)}
          </div>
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
                Bedrock: <code>amorfati.raznar.net</code> ${tr('footer.portLabel', 'Port')} <code>19132</code> (latest)
              </div>
            </div>
            <div class="footer-links">
              <a href="${base}/wiki/">${tr('footer.wiki', 'Wiki')}</a>
              <a href="${base}/wiki/enchantments/">${tr('footer.enchantments', 'Enchantments')}</a>
              <a href="${base}/wiki/datapacks/">${tr('footer.datapacks', 'Datapacks')}</a>
              <a href="${base}/wiki/mobs/">${tr('footer.mobs', 'Mobs')}</a>
              <a href="${base}/wiki/#downloads-resourcepack">${tr('footer.resourcePack', 'Resource Pack')}</a>
              <a href="https://linktr.ee/amorfatimc" target="_blank" rel="noopener">linktr.ee/amorfatimc</a>
              <a href="https://minecraft-mp.com/server-s368381" target="_blank" rel="noopener">${tr('footer.vote', 'Vote')}</a>
            </div>
          </div>
        </footer>
      `;
    }
  }

  document.addEventListener('click', (ev) => {
    const btn = ev.target.closest('[data-set-lang]');
    if (!btn || !window.AmorfatiI18n) return;
    const targetLang = btn.getAttribute('data-set-lang');
    if (targetLang === window.AmorfatiI18n.getLang()) return;
    window.AmorfatiI18n.setLang(targetLang);
    window.amorfatiToast(tr('toast.langSwitched', targetLang === 'en' ? 'Language switched to English' : 'Bahasa diubah ke Bahasa Indonesia'));
  });

  if (!document.getElementById('am-toast')) {
    const t = document.createElement('div');
    t.id = 'am-toast';
    t.className = 'toast';
    t.setAttribute('role', 'status');
    t.setAttribute('aria-live', 'polite');
    document.body.appendChild(t);
  }

  renderShell();
  window.addEventListener('amorfati:langchange', renderShell);
})();
