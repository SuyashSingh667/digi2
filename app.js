(() => {
  const views = {
    home: document.getElementById('view-home'),
    search: document.getElementById('view-search'),
    issued: document.getElementById('view-issued'),
    menu: document.getElementById('view-menu'),
    aadhaar: document.getElementById('view-aadhaar'),
  };

  const bottomNav = document.getElementById('main-bottom-nav');
  const navItems = document.querySelectorAll('.nav-item[data-nav]');
  const toastEl = document.getElementById('toast');
  const qrModal = document.getElementById('qr-modal');

  let currentView = 'home';
  let previousView = 'home';
  let toastTimer = null;

  function showView(name) {
    if (!views[name]) return;
    if (name !== 'aadhaar') {
      previousView = name;
    }
    currentView = name;

    Object.entries(views).forEach(([key, el]) => {
      el.classList.toggle('active', key === name);
    });

    navItems.forEach((btn) => {
      btn.classList.toggle('active', btn.dataset.nav === name);
    });

    bottomNav.classList.toggle('hidden', name === 'aadhaar');
    window.scrollTo({ top: 0, behavior: 'instant' });
  }

  function showToast(message) {
    if (!message) return;
    toastEl.textContent = message;
    toastEl.classList.add('show');
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => {
      toastEl.classList.remove('show');
    }, 1800);
  }

  // Bottom nav & "See All" navigation
  document.querySelectorAll('[data-nav]').forEach((el) => {
    el.addEventListener('click', () => {
      showView(el.dataset.nav);
    });
  });

  // Open Aadhaar Card detail view
  document.querySelectorAll('[data-open-aadhaar]').forEach((el) => {
    el.addEventListener('click', () => {
      showView('aadhaar');
    });
  });

  // Back button from Aadhaar Card view
  document.getElementById('aadhaar-back-btn').addEventListener('click', () => {
    showView(previousView || 'home');
  });

  // QR Zoom modal
  document.getElementById('qr-zoom-trigger').addEventListener('click', () => {
    qrModal.hidden = false;
  });

  document.getElementById('qr-modal-close').addEventListener('click', () => {
    qrModal.hidden = true;
  });

  document.getElementById('qr-close-btn').addEventListener('click', () => {
    qrModal.hidden = true;
  });

  // Toast feedback for interactive items
  document.querySelectorAll('[data-toast]').forEach((el) => {
    el.addEventListener('click', (e) => {
      e.stopPropagation();
      showToast(el.dataset.toast);
    });
  });

  // Update promo carousel dots on scroll
  const promoCarousel = document.getElementById('promo-carousel');
  const promoDots = document.querySelectorAll('#promo-dots .dot');
  if (promoCarousel && promoDots.length) {
    promoCarousel.addEventListener('scroll', () => {
      const idx = Math.round(promoCarousel.scrollLeft / promoCarousel.clientWidth);
      promoDots.forEach((dot, i) => dot.classList.toggle('active', i === idx));
    });
  }
  // Register service worker for PWA install / offline support
  if ('serviceWorker' in navigator) {
    window.addEventListener('load', () => {
      navigator.serviceWorker.register('/sw.js').catch(() => {});
    });
  }
})();
