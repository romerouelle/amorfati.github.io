(function () {
  'use strict';

  const STORAGE_KEY = 'amorfati_lang';
  const SUPPORTED = ['id', 'en'];
  const DEFAULT_LANG = 'id';
  const warnedKeys = new Set();

  function safeGetStored() {
    try {
      const v = window.localStorage.getItem(STORAGE_KEY);
      return SUPPORTED.includes(v) ? v : null;
    } catch {
      return null;
    }
  }

  function safeSetStored(lang) {
    try {
      window.localStorage.setItem(STORAGE_KEY, lang);
    } catch {
      // localStorage may be blocked in strict privacy contexts
    }
  }

  function detectInitialLang() {
    try {
      const q = new URLSearchParams(window.location.search).get('lang');
      if (q && SUPPORTED.includes(q.toLowerCase())) {
        const picked = q.toLowerCase();
        safeSetStored(picked);
        return picked;
      }
    } catch {
      // ignore URL parsing issues
    }
    return safeGetStored() || DEFAULT_LANG;
  }

  let currentLang = detectInitialLang();

  function getNested(obj, keyPath) {
    if (!obj || !keyPath) return undefined;
    const parts = String(keyPath).split('.');
    let cur = obj;
    for (const part of parts) {
      if (cur == null || typeof cur !== 'object' || !(part in cur)) return undefined;
      cur = cur[part];
    }
    return cur;
  }

  function getDict(lang) {
    const bundle = window.AMORFATI_LOCALES || {};
    return bundle[lang] || bundle[DEFAULT_LANG] || {};
  }

  function interpolate(str, vars) {
    if (typeof str !== 'string' || !vars) return str;
    return str.replace(/\{([a-zA-Z0-9_]+)\}/g, (_, k) =>
      Object.prototype.hasOwnProperty.call(vars, k) ? String(vars[k]) : `{${k}}`
    );
  }

  function t(key, vars, langOverride) {
    const lang = langOverride || currentLang;
    let val = getNested(getDict(lang), key);
    if (val === undefined && lang !== DEFAULT_LANG) {
      val = getNested(getDict(DEFAULT_LANG), key);
    }
    if (val === undefined) {
      if (!warnedKeys.has(key) && window.console && console.warn) {
        warnedKeys.add(key);
        console.warn(`[AmorfatiI18n] Missing translation key: ${key}`);
      }
      return key;
    }
    return interpolate(val, vars);
  }

  function applyMeta() {
    document.documentElement.setAttribute('lang', currentLang);
    const pageKey = document.body?.getAttribute('data-page-i18n') || document.body?.getAttribute('data-nav') || 'home';
    const titleVal = getNested(getDict(currentLang), `meta.${pageKey}.title`);
    if (typeof titleVal === 'string' && titleVal.length > 0) {
      document.title = titleVal;
    }
    const descVal = getNested(getDict(currentLang), `meta.${pageKey}.description`);
    if (typeof descVal === 'string' && descVal.length > 0) {
      let meta = document.querySelector('meta[name="description"]');
      if (!meta) {
        meta = document.createElement('meta');
        meta.setAttribute('name', 'description');
        document.head.appendChild(meta);
      }
      meta.setAttribute('content', descVal);
    }
  }

  function applyDom(root = document) {
    if (!root || !root.querySelectorAll) return;

    root.querySelectorAll('[data-i18n]').forEach((el) => {
      const key = el.getAttribute('data-i18n');
      const val = t(key);
      if (val !== key || !el.textContent) el.textContent = val;
    });

    root.querySelectorAll('[data-i18n-html]').forEach((el) => {
      const key = el.getAttribute('data-i18n-html');
      const val = t(key);
      if (val !== key || !el.innerHTML) el.innerHTML = val;
    });

    const attrPairs = [
      ['data-i18n-placeholder', 'placeholder'],
      ['data-i18n-aria-label', 'aria-label'],
      ['data-i18n-alt', 'alt'],
      ['data-i18n-title', 'title']
    ];
    for (const [dataAttr, targetAttr] of attrPairs) {
      root.querySelectorAll(`[${dataAttr}]`).forEach((el) => {
        const key = el.getAttribute(dataAttr);
        const val = t(key);
        if (val !== key) el.setAttribute(targetAttr, val);
      });
    }
  }

  function setLang(nextLang, options = {}) {
    const clean = String(nextLang || '').toLowerCase();
    if (!SUPPORTED.includes(clean)) return currentLang;
    const changed = clean !== currentLang;
    currentLang = clean;
    safeSetStored(clean);
    applyMeta();
    applyDom(document);
    if (changed || options.forceEmit) {
      window.dispatchEvent(new CustomEvent('amorfati:langchange', { detail: { lang: currentLang } }));
    }
    return currentLang;
  }

  function init() {
    applyMeta();
    applyDom(document);
  }

  // Apply lang attribute immediately to avoid flash on <html lang="...">
  document.documentElement.setAttribute('lang', currentLang);

  window.AmorfatiI18n = {
    STORAGE_KEY,
    SUPPORTED,
    DEFAULT_LANG,
    getLang: () => currentLang,
    setLang,
    t,
    applyDom,
    applyMeta,
    onChange: (cb) => {
      window.addEventListener('amorfati:langchange', (ev) => cb(ev.detail.lang));
    },
    init
  };

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', init);
  } else {
    init();
  }
})();
