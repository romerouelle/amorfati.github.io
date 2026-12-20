(function () {
  'use strict';

  const REDUCED_MQ = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)');
  const prefersReduced = () => Boolean(REDUCED_MQ && REDUCED_MQ.matches);
  const isMobile = () => window.innerWidth <= 720;

  if (!prefersReduced()) {
    document.documentElement.classList.add('am-motion-ready');
  }

  /* ------------------------------------------------------------------------
     1. STICKY NAVBAR DEPTH & READING PROGRESS RAIL
     ------------------------------------------------------------------------ */
  function initNavAndProgress() {
    const nav = document.querySelector('.site-nav');
    const bar = document.getElementById('am-progress');
    const showProgress = Boolean(bar && document.body.getAttribute('data-nav') !== 'home');

    const update = () => {
      const y = window.scrollY || window.pageYOffset || 0;
      if (nav) {
        nav.classList.toggle('is-scrolled', y > 40);
      }
      if (bar && showProgress) {
        const docH = Math.max(1, document.documentElement.scrollHeight - window.innerHeight);
        const ratio = Math.min(1, Math.max(0, y / docH));
        bar.style.transform = `scaleX(${ratio.toFixed(4)})`;
        bar.classList.toggle('is-visible', y > 24);
      }
    };

    window.addEventListener('scroll', update, { passive: true });
    window.addEventListener('resize', update, { passive: true });
    update();
  }

  /* ------------------------------------------------------------------------
     2. OCEAN-DIVE PARALLAX (Replicates reference 0.00s -> 1.25s dive)
     ------------------------------------------------------------------------ */
  function initParallax() {
    if (prefersReduced()) return;

    const hero = document.querySelector('.masthead-hero');
    const heroBg = document.querySelector('.masthead-bg[data-parallax-bg]');
    const heroInner = document.querySelector('.masthead-inner[data-parallax-hero]');
    const depthBgs = Array.from(document.querySelectorAll('.depth-bg[data-parallax-bg]'));

    if (!hero && depthBgs.length === 0) return;

    let ticking = false;
    const render = () => {
      ticking = false;
      if (prefersReduced()) return;
      const damp = isMobile() ? 0.45 : 1;
      const vh = window.innerHeight || 800;

      if (hero) {
        const rect = hero.getBoundingClientRect();
        const h = Math.max(1, rect.height);
        const progress = Math.min(1, Math.max(0, -rect.top / h));

        if (heroBg) {
          const shiftY = (progress * 96 * damp).toFixed(2);
          const scale = (1.06 + progress * 0.055 * damp).toFixed(4);
          heroBg.style.transform = `translate3d(0, ${shiftY}px, 0) scale(${scale})`;
        }
        if (heroInner) {
          const contentShift = (-progress * 58 * damp).toFixed(2);
          const fade = Math.max(0, 1 - progress * 1.48).toFixed(3);
          heroInner.style.transform = `translate3d(0, ${contentShift}px, 0)`;
          heroInner.style.opacity = fade;
        }
      }

      for (const bg of depthBgs) {
        const parent = bg.parentElement;
        if (!parent) continue;
        const rect = parent.getBoundingClientRect();
        if (rect.bottom < -120 || rect.top > vh + 120) continue;
        const centerOffset = (rect.top + rect.height * 0.5 - vh * 0.5) / vh;
        const speed = parseFloat(bg.getAttribute('data-parallax-bg')) || 0.14;
        const yPx = (centerOffset * -120 * speed * damp).toFixed(2);
        bg.style.transform = `translate3d(0, ${yPx}px, 0) scale(1.08)`;
      }
    };

    const schedule = () => {
      if (!ticking) {
        ticking = true;
        window.requestAnimationFrame(render);
      }
    };

    window.addEventListener('scroll', schedule, { passive: true });
    window.addEventListener('resize', schedule, { passive: true });
    render();
  }

  /* ------------------------------------------------------------------------
     3. DESKTOP POINTER MICRO-PARALLAX ON HERO EMBLEM (Subtle ±4px max)
     ------------------------------------------------------------------------ */
  function initHeroPointerMicro() {
    if (prefersReduced() || isMobile()) return;
    if (!window.matchMedia('(pointer: fine)').matches) return;
    const hero = document.querySelector('.masthead-hero');
    const emblem = document.querySelector('.masthead-emblem');
    if (!hero || !emblem) return;

    hero.addEventListener('pointermove', (e) => {
      const r = hero.getBoundingClientRect();
      const nx = ((e.clientX - r.left) / r.width - 0.5) * 2;
      const ny = ((e.clientY - r.top) / r.height - 0.5) * 2;
      emblem.style.transform = `translate3d(${(nx * 5).toFixed(2)}px, ${(ny * 4).toFixed(2)}px, 0)`;
    }, { passive: true });
    hero.addEventListener('pointerleave', () => {
      emblem.style.transform = 'translate3d(0, 0, 0)';
    });
  }

  /* ------------------------------------------------------------------------
     4. INTERSECTION OBSERVER SCROLL REVEALS (With Stagger Support)
     ------------------------------------------------------------------------ */
  function initReveals(root = document) {
    const items = Array.from(root.querySelectorAll('[data-reveal]'));
    if (!items.length) return;

    if (prefersReduced() || !('IntersectionObserver' in window)) {
      items.forEach((el) => el.classList.add('is-revealed'));
      return;
    }

    const observer = new IntersectionObserver((entries, obs) => {
      for (const entry of entries) {
        if (!entry.isIntersecting) continue;
        const el = entry.target;
        const delayAttr = el.getAttribute('data-delay');
        if (delayAttr) {
          el.style.transitionDelay = `${parseInt(delayAttr, 10) || 0}ms`;
        }
        el.classList.add('is-revealed');
        obs.unobserve(el);
      }
    }, { threshold: 0.12, rootMargin: '0px 0px -36px 0px' });

    root.querySelectorAll('[data-reveal-stagger]').forEach((group) => {
      const step = parseInt(group.getAttribute('data-reveal-stagger'), 10) || 75;
      Array.from(group.querySelectorAll('[data-reveal]')).forEach((child, idx) => {
        if (!child.hasAttribute('data-delay')) {
          child.setAttribute('data-delay', String(Math.min(idx * step, 480)));
        }
      });
    });

    items.forEach((el) => observer.observe(el));
  }

  /* ------------------------------------------------------------------------
     5. SIGNATURE 3-CARD FOCUS CAROUSEL (Replicates carousel_detail.png)
     ------------------------------------------------------------------------ */
  function initDiveCarousels() {
    document.querySelectorAll('[data-dive-carousel]').forEach((carousel) => {
      const viewport = carousel.querySelector('.dive-carousel-viewport');
      const track = carousel.querySelector('.dive-carousel-track');
      const cards = Array.from(track ? track.querySelectorAll('.dive-card') : []);
      const prevBtn = carousel.querySelector('[data-carousel-prev]');
      const nextBtn = carousel.querySelector('[data-carousel-next]');
      const dotsHost = carousel.querySelector('[data-carousel-dots]');
      const statusEl = carousel.querySelector('[data-carousel-status]');
      if (!viewport || !track || cards.length === 0) return;

      let active = Math.min(1, Math.max(0, parseInt(carousel.getAttribute('data-initial-index') || '1', 10)));

      const trMotion = (key, vars, fallback) => {
        const i18n = window.AmorfatiI18n;
        if (i18n && typeof i18n.t === 'function') {
          const v = i18n.t(key, vars);
          if (v !== key) return v;
        }
        return fallback;
      };

      const updateDotLabels = () => {
        dots.forEach((d, i) => {
          d.setAttribute('aria-label', trMotion('common.pillarDotAria', { n: i + 1, total: cards.length }, `Pilar ${i + 1} dari ${cards.length}`));
        });
      };

      let dots = [];
      if (dotsHost) {
        dotsHost.innerHTML = cards.map(() =>
          `<button type="button" class="dive-progress-seg" role="tab"></button>`
        ).join('');
        dots = Array.from(dotsHost.querySelectorAll('.dive-progress-seg'));
        dots.forEach((dot, i) => dot.addEventListener('click', () => goTo(i)));
        updateDotLabels();
      }

      const applyLayout = () => {
        const vw = viewport.clientWidth;
        const perView = vw <= 720 ? 1 : vw <= 960 ? 2 : 3;
        const gap = 20;
        const cardW = cards[0].getBoundingClientRect().width;

        cards.forEach((c, i) => {
          const isAct = i === active;
          c.classList.toggle('is-active', isAct);
          c.setAttribute('aria-selected', isAct ? 'true' : 'false');
        });
        dots.forEach((d, i) => {
          d.classList.toggle('is-active', i === active);
          d.setAttribute('aria-selected', i === active ? 'true' : 'false');
        });

        let offsetIdx = 0;
        if (perView === 1) {
          offsetIdx = active;
        } else if (perView === 2) {
          offsetIdx = Math.max(0, Math.min(cards.length - 2, active));
        } else {
          offsetIdx = Math.max(0, Math.min(cards.length - 3, active - 1));
        }

        const shift = -(offsetIdx * (cardW + gap));
        track.style.transform = `translate3d(${shift.toFixed(2)}px, 0, 0)`;

        if (statusEl) {
          const title = cards[active].querySelector('.dive-card-title')?.textContent || '';
          statusEl.textContent = trMotion('common.pillarStatus', { title, n: active + 1, total: cards.length }, `Menampilkan ${title} (${active + 1} dari ${cards.length})`);
        }
      };

      window.addEventListener('amorfati:langchange', () => {
        updateDotLabels();
        applyLayout();
      });

      const goTo = (idx) => {
        active = (idx + cards.length) % cards.length;
        applyLayout();
      };

      prevBtn?.addEventListener('click', () => goTo(active - 1));
      nextBtn?.addEventListener('click', () => goTo(active + 1));
      cards.forEach((card, i) => {
        card.addEventListener('click', (e) => {
          if (e.target.closest('a')) return;
          goTo(i);
        });
      });

      carousel.setAttribute('tabindex', '0');
      carousel.addEventListener('keydown', (e) => {
        if (e.key === 'ArrowLeft') { e.preventDefault(); goTo(active - 1); }
        else if (e.key === 'ArrowRight') { e.preventDefault(); goTo(active + 1); }
      });

      // Touch swipe for mobile/tablets
      let startX = 0;
      let startY = 0;
      viewport.addEventListener('touchstart', (e) => {
        const t = e.touches[0];
        if (!t) return;
        startX = t.clientX;
        startY = t.clientY;
      }, { passive: true });
      viewport.addEventListener('touchend', (e) => {
        const t = e.changedTouches[0];
        if (!t) return;
        const dx = t.clientX - startX;
        const dy = t.clientY - startY;
        if (Math.abs(dx) > 46 && Math.abs(dx) > Math.abs(dy)) {
          goTo(dx < 0 ? active + 1 : active - 1);
        }
      }, { passive: true });

      window.addEventListener('resize', applyLayout, { passive: true });
      applyLayout();
    });
  }

  /* ------------------------------------------------------------------------
     6. PUBLIC HELPERS (Used by site-shell.js & wiki/assets/app.js)
     ------------------------------------------------------------------------ */
  function flashTarget(el) {
    if (!el || prefersReduced()) return;
    el.classList.remove('heading-flash');
    void el.offsetWidth;
    el.classList.add('heading-flash');
  }

  function animateArticleEnter(el) {
    if (!el || prefersReduced()) return;
    el.classList.remove('article-enter');
    void el.offsetWidth;
    el.classList.add('article-enter');
  }

  function init() {
    initNavAndProgress();
    initParallax();
    initHeroPointerMicro();
    initReveals(document);
    initDiveCarousels();
  }

  window.AmorfatiMotion = {
    init,
    initReveals,
    flashTarget,
    animateArticleEnter,
    prefersReduced
  };

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', init);
  } else {
    init();
  }
})();
