(() => {
  const views = {
    home: document.getElementById('view-home'),
    search: document.getElementById('view-search'),
    issued: document.getElementById('view-issued'),
    menu: document.getElementById('view-menu'),
    aadhaar: document.getElementById('view-aadhaar'),
    profile: document.getElementById('view-profile'),
    account: document.getElementById('view-account'),
    vcard: document.getElementById('view-vcard'),
  };

  const bottomNav = document.getElementById('main-bottom-nav');
  const navItems = document.querySelectorAll('.nav-item[data-nav]');
  const toastEl = document.getElementById('toast');
  const qrModal = document.getElementById('qr-modal');

  let currentView = 'home';
  let viewHistory = [];
  let toastTimer = null;

  const TAB_VIEWS = new Set(['home', 'search', 'issued', 'menu']);
  const PURPLE_HEADER_VIEWS = new Set(['home', 'search', 'issued', 'profile']);
  const themeMeta = document.getElementById('theme-color-meta');

  function showView(name, { isBack = false } = {}) {
    if (!views[name] || name === currentView) return;

    if (!isBack) {
      if (TAB_VIEWS.has(name)) {
        viewHistory = [];
      } else {
        viewHistory.push(currentView);
      }
    }

    currentView = name;

    const isPurpleTop = PURPLE_HEADER_VIEWS.has(name);
    const topColor = isPurpleTop ? '#4123d0' : '#FFFFFF';
    if (themeMeta) {
      themeMeta.setAttribute('content', topColor);
    }
    if (window.innerWidth < 480) {
      document.documentElement.style.backgroundColor = topColor;
      document.body.style.backgroundColor = topColor;
    }

    Object.entries(views).forEach(([key, el]) => {
      el.classList.toggle('active', key === name);
    });

    navItems.forEach((btn) => {
      btn.classList.toggle('active', btn.dataset.nav === name);
    });

    const hideNav = !TAB_VIEWS.has(name);
    bottomNav.classList.toggle('hidden', hideNav);
    window.scrollTo({ top: 0, behavior: 'instant' });
  }

  function goBack() {
    const prev = viewHistory.pop() || 'home';
    showView(prev, { isBack: true });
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
  document.getElementById('aadhaar-back-btn').addEventListener('click', goBack);

  // Open My Profile from Home avatar or Menu profile card
  const homeAvatarBtn = document.getElementById('home-avatar-btn');
  if (homeAvatarBtn) {
    homeAvatarBtn.addEventListener('click', () => showView('profile'));
  }
  const menuProfileBtn = document.getElementById('menu-profile-btn');
  if (menuProfileBtn) {
    menuProfileBtn.addEventListener('click', () => showView('profile'));
  }
  document.getElementById('profile-back-btn').addEventListener('click', goBack);

  // Open My Account (Edit Profile)
  document.querySelectorAll('[data-open-account]').forEach((el) => {
    el.addEventListener('click', () => showView('account'));
  });
  document.getElementById('account-back-btn').addEventListener('click', goBack);

  // Open Share Code (vCard) from My Profile
  const openVcardBtn = document.getElementById('open-vcard-btn');
  if (openVcardBtn) {
    openVcardBtn.addEventListener('click', () => showView('vcard'));
  }
  document.getElementById('vcard-back-btn').addEventListener('click', goBack);

  // Profile details & avatar persistence
  const PROFILE_KEY = 'digilocker_profile_data';
  const AVATAR_KEY = 'digilocker_profile_avatar';

  function applyProfileData(data) {
    if (!data) return;
    document.querySelectorAll('.js-user-name').forEach((el) => {
      el.textContent = data.name;
    });
    const dobEl = document.getElementById('prof-dob');
    const genderEl = document.getElementById('prof-gender');
    const mobileEl = document.getElementById('prof-mobile');
    const emailEl = document.getElementById('prof-email');
    if (dobEl) dobEl.textContent = data.dob;
    if (genderEl) genderEl.textContent = data.gender;
    if (mobileEl) mobileEl.textContent = data.mobile;
    if (emailEl) emailEl.textContent = data.email;

    const modalDobEl = document.getElementById('modal-dob');
    const modalGenderEl = document.getElementById('modal-gender');
    if (modalDobEl) modalDobEl.textContent = data.dob;
    if (modalGenderEl) modalGenderEl.textContent = data.gender;

    document.getElementById('edit-name').value = data.name;
    document.getElementById('edit-dob').value = data.dob;
    document.getElementById('edit-gender').value = data.gender;
    document.getElementById('edit-mobile').value = data.mobile;
    document.getElementById('edit-email').value = data.email;
  }

  function applyProfileAvatar(dataUrl) {
    if (!dataUrl) return;
    document.querySelectorAll('.js-user-avatar').forEach((img) => {
      img.src = dataUrl;
    });
  }

  try {
    const savedProfile = JSON.parse(localStorage.getItem(PROFILE_KEY) || 'null');
    if (savedProfile) applyProfileData(savedProfile);
    const savedAvatar = localStorage.getItem(AVATAR_KEY);
    if (savedAvatar) applyProfileAvatar(savedAvatar);
  } catch (_) {}

  const profilePhotoInput = document.getElementById('profile-photo-input');
  const profilePhotoBtn = document.getElementById('profile-photo-btn');
  if (profilePhotoBtn && profilePhotoInput) {
    profilePhotoBtn.addEventListener('click', () => profilePhotoInput.click());
    profilePhotoInput.addEventListener('change', () => {
      const file = profilePhotoInput.files && profilePhotoInput.files[0];
      if (!file) return;
      const reader = new FileReader();
      reader.onload = (e) => {
        const result = e.target && e.target.result;
        if (typeof result === 'string') {
          applyProfileAvatar(result);
          try {
            localStorage.setItem(AVATAR_KEY, result);
          } catch (_) {}
          showToast('Profile photo updated');
        }
      };
      reader.readAsDataURL(file);
    });
  }

  const accountForm = document.getElementById('account-edit-form');
  if (accountForm) {
    accountForm.addEventListener('submit', (e) => {
      e.preventDefault();
      const updated = {
        name: document.getElementById('edit-name').value.trim() || 'Suyash Singh',
        dob: document.getElementById('edit-dob').value.trim() || '30-05-2006',
        gender: document.getElementById('edit-gender').value.trim() || 'Male',
        mobile: document.getElementById('edit-mobile').value.trim() || '9580235002',
        email: document.getElementById('edit-email').value.trim() || 'suyashsingh667@gmail.com',
      };
      applyProfileData(updated);
      try {
        localStorage.setItem(PROFILE_KEY, JSON.stringify(updated));
      } catch (_) {}
      showToast('Profile saved');
      showView('profile');
    });
  }

  // Aadhaar top-right avatar identity popup modal
  const identityModal = document.getElementById('identity-modal');
  const aadhaarAvatarBtn = document.getElementById('aadhaar-avatar-btn');
  const identityCloseBtn = document.getElementById('identity-modal-close');
  const identityBackdrop = document.getElementById('identity-modal-backdrop');

  if (aadhaarAvatarBtn && identityModal) {
    aadhaarAvatarBtn.addEventListener('click', () => {
      identityModal.hidden = false;
    });
  }
  if (identityCloseBtn && identityModal) {
    identityCloseBtn.addEventListener('click', () => {
      identityModal.hidden = true;
    });
  }
  if (identityBackdrop && identityModal) {
    identityBackdrop.addEventListener('click', () => {
      identityModal.hidden = true;
    });
  }

  // QR Zoom modal
  const qrZoomTrigger = document.getElementById('qr-zoom-trigger');
  if (qrZoomTrigger) {
    qrZoomTrigger.addEventListener('click', () => {
      qrModal.hidden = false;
    });
  }

  document.getElementById('qr-modal-close').addEventListener('click', () => {
    qrModal.hidden = true;
  });

  document.getElementById('qr-close-btn').addEventListener('click', () => {
    qrModal.hidden = true;
  });

  // Aadhaar card photo upload & 3D QR flip persistence
  const fileInput = document.getElementById('aadhaar-file-input');
  const uploadBtn = document.getElementById('aadhaar-upload-btn');
  const uploadPlaceholder = document.getElementById('aadhaar-upload-placeholder');
  const flipInner = document.getElementById('aadhaar-flip-inner');
  const uploadedImg = document.getElementById('aadhaar-uploaded-img');
  const qrHotspot = document.getElementById('aadhaar-qr-hotspot');
  const qrCard = document.getElementById('aadhaar-qr-card');
  const STORAGE_KEY = 'digilocker_aadhaar_photo';

  function applyUploadedPhoto(dataUrl) {
    if (!dataUrl || !uploadedImg || !uploadPlaceholder || !flipInner) return;
    uploadedImg.src = dataUrl;
    flipInner.hidden = false;
    flipInner.classList.remove('flipped');
    uploadPlaceholder.style.display = 'none';
  }

  try {
    const savedPhoto = localStorage.getItem(STORAGE_KEY);
    if (savedPhoto) applyUploadedPhoto(savedPhoto);
  } catch (_) {}

  if (uploadBtn && fileInput) {
    uploadBtn.addEventListener('click', () => fileInput.click());
  }

  if (qrHotspot && flipInner && qrCard) {
    qrHotspot.addEventListener('click', () => {
      flipInner.classList.add('flipped');
    });
    qrCard.addEventListener('click', () => {
      flipInner.classList.remove('flipped');
    });
  }

  const barUploadBtn = document.getElementById('aadhaar-bar-upload-btn');
  if (barUploadBtn && fileInput) {
    barUploadBtn.addEventListener('click', () => fileInput.click());
  }

  if (fileInput) {
    fileInput.addEventListener('change', () => {
      const file = fileInput.files && fileInput.files[0];
      if (!file) return;
      const reader = new FileReader();
      reader.onload = (e) => {
        const result = e.target && e.target.result;
        if (typeof result === 'string') {
          applyUploadedPhoto(result);
          try {
            localStorage.setItem(STORAGE_KEY, result);
          } catch (_) {}
          showToast('Photo updated');
        }
      };
      reader.readAsDataURL(file);
    });
  }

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
