(function () {
  'use strict';

  function safeGetStorage(key) {
    try {
      return window.localStorage.getItem(key);
    } catch {
      return null;
    }
  }

  function safeSetStorage(key, value) {
    try {
      window.localStorage.setItem(key, value);
    } catch {
      // Depolama erişimi kısıtlı ortamlarda sessizce yoksay
    }
  }

  /* ─── TYPING EFFECT ─── */
  const wordsTR = ['Samed Özdemir', 'Geliştirici', 'Problem Çözücü'];
  const wordsEN = ['Samed Özdemir', 'Developer', 'Problem Solver'];

  let lang = safeGetStorage('portfolio-lang') === 'en' ? 'en' : 'tr';
  let wordIdx = 0;
  let charIdx = 0;
  let deleting = false;

  const typingEl = document.getElementById('typingEl');

  function getWords() {
    return lang === 'tr' ? wordsTR : wordsEN;
  }

  function type() {
    if (!typingEl) return;
    const words = getWords();
    const word = words[wordIdx % words.length];

    if (!deleting) {
      charIdx++;
      typingEl.textContent = word.slice(0, charIdx);
      if (charIdx === word.length) {
        deleting = true;
        setTimeout(type, 1800);
        return;
      }
    } else {
      charIdx--;
      typingEl.textContent = word.slice(0, charIdx);
      if (charIdx === 0) {
        deleting = false;
        wordIdx++;
        setTimeout(type, 300);
        return;
      }
    }

    setTimeout(type, deleting ? 60 : 90);
  }

  type();

  /* ─── THEME TOGGLE ─── */
  const body = document.body;
  const themeBtn = document.getElementById('themeBtn');
  const themeMeta = document.querySelector('meta[name="theme-color"]');
  const savedTheme = safeGetStorage('portfolio-theme');

  if (savedTheme === 'light' || savedTheme === 'dark') {
    body.setAttribute('data-theme', savedTheme);
  }

  function syncThemeUI() {
    const isDark = body.getAttribute('data-theme') === 'dark';
    if (themeBtn) {
      themeBtn.textContent = isDark ? '☀️' : '🌙';
    }
    if (themeMeta) {
      themeMeta.setAttribute('content', isDark ? '#0d0d0f' : '#f8f8fb');
    }
  }

  syncThemeUI();

  if (themeBtn) {
    themeBtn.addEventListener('click', () => {
      const nextTheme = body.getAttribute('data-theme') === 'dark' ? 'light' : 'dark';
      body.setAttribute('data-theme', nextTheme);
      safeSetStorage('portfolio-theme', nextTheme);
      syncThemeUI();
    });
  }

  /* ─── CERTIFICATE EXPANDER ─── */
  const certGrid = document.querySelector('.cert-grid');
  const certToggle = document.getElementById('certToggle');
  const certToggleLabel = certToggle ? certToggle.querySelector('[data-tr]') : null;
  const extraCerts = certGrid ? certGrid.querySelectorAll('.cert-extra') : [];

  function syncCertToggleLabel(expanded) {
    if (!certToggleLabel) return;
    const trText = expanded ? 'Daha az göster' : 'Tümünü gör';
    const enText = expanded ? 'Show less' : 'View all';
    certToggleLabel.dataset.tr = trText;
    certToggleLabel.dataset.en = enText;
    certToggleLabel.textContent = lang === 'tr' ? trText : enText;
  }

  if (extraCerts.length > 0 && certToggle && certGrid) {
    certToggle.hidden = false;

    certToggle.addEventListener('click', () => {
      const expanded = certGrid.classList.toggle('expanded');
      certToggle.setAttribute('aria-expanded', String(expanded));
      syncCertToggleLabel(expanded);
    });
  }

  /* ─── LANGUAGE TOGGLE ─── */
  const langBtn = document.getElementById('langBtn');

  function applyLang(newLang) {
    const safeLang = newLang === 'en' ? 'en' : 'tr';
    lang = safeLang;
    if (langBtn) {
      langBtn.textContent = safeLang === 'tr' ? 'EN' : 'TR';
    }
    safeSetStorage('portfolio-lang', safeLang);

    document.querySelectorAll('[data-tr]').forEach(el => {
      const value = safeLang === 'tr' ? el.dataset.tr : el.dataset.en;
      if (typeof value === 'string') {
        el.textContent = value;
      }
    });

    document.documentElement.lang = safeLang;

    // Typing animasyonunu sıfırla
    wordIdx = 0;
    charIdx = 0;
    deleting = false;
  }

  if (langBtn) {
    langBtn.addEventListener('click', () => {
      applyLang(lang === 'tr' ? 'en' : 'tr');
    });
  }
  if (lang === 'en') applyLang('en');

  /* ─── MOBILE MENU ─── */
  const menuBtn = document.getElementById('menuBtn');
  const navLinks = document.getElementById('navLinks');

  if (menuBtn && navLinks) {
    menuBtn.addEventListener('click', () => {
      const isOpen = menuBtn.classList.toggle('open');
      navLinks.classList.toggle('open', isOpen);
      menuBtn.setAttribute('aria-expanded', String(isOpen));
      menuBtn.setAttribute('aria-label', isOpen ? 'Menüyü kapat' : 'Menüyü aç');
    });

    navLinks.querySelectorAll('a').forEach(link => {
      link.addEventListener('click', () => {
        menuBtn.classList.remove('open');
        navLinks.classList.remove('open');
        menuBtn.setAttribute('aria-expanded', 'false');
      });
    });
  }

  /* ─── SCROLL ANIMATIONS ─── */
  const fadeEls = document.querySelectorAll('.fade-up');
  if ('IntersectionObserver' in window) {
    const observer = new IntersectionObserver((entries) => {
      entries.forEach(entry => {
        if (entry.isIntersecting) {
          entry.target.classList.add('visible');
          observer.unobserve(entry.target);
        }
      });
    }, { threshold: 0.12 });

    fadeEls.forEach(el => observer.observe(el));
  } else {
    fadeEls.forEach(el => el.classList.add('visible'));
  }

  /* ─── BACK TO TOP ─── */
  const backTop = document.getElementById('back-top');

  if (backTop) {
    window.addEventListener('scroll', () => {
      backTop.classList.toggle('show', window.scrollY > 400);
    }, { passive: true });

    backTop.addEventListener('click', () => {
      window.scrollTo({ top: 0, behavior: 'smooth' });
    });
  }
})();
