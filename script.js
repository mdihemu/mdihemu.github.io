  /* ═══════════ MOBILE NAV & SMOOTH SCROLL ═══════════ */
  const toggle = document.getElementById('nav-toggle');
  const links  = document.getElementById('nav-links');
  const navAnchors = Array.from(document.querySelectorAll('.nav-links a[href^="#"]'));
  const progressBar = document.getElementById('scroll-progress');

  toggle.addEventListener('click', () => {
    const isOpen = links.classList.toggle('open');
    toggle.setAttribute('aria-expanded', String(isOpen));
  });

  document.querySelectorAll('a[href^="#"]').forEach(a => {
    a.addEventListener('click', e => {
      const href = a.getAttribute('href');
      if (href === '#') return;
      const target = document.querySelector(href);
      if (target) {
        e.preventDefault();
        links.classList.remove('open');
        toggle.setAttribute('aria-expanded', 'false');
        target.scrollIntoView({ behavior: 'smooth', block: 'start' });
      }
    });
  });

  /* ═══════════ SCROLL PROGRESS & ACTIVE NAV LINK ═══════════ */
  const trackedSections = navAnchors
    .map(anchor => ({
      id: anchor.getAttribute('href').slice(1),
      anchor,
      el: document.getElementById(anchor.getAttribute('href').slice(1))
    }))
    .filter(item => item.el);

  function updateScrollState() {
    const scrollTop = window.scrollY || document.documentElement.scrollTop;
    const docHeight = document.documentElement.scrollHeight - window.innerHeight;
    const pct = docHeight > 0 ? Math.min(100, Math.max(0, (scrollTop / docHeight) * 100)) : 0;

    if (progressBar) {
      progressBar.style.width = `${pct}%`;
    }

    const triggerOffset = 120;
    let activeId = trackedSections[0]?.id || '';

    if (window.innerHeight + scrollTop >= document.documentElement.scrollHeight - 24) {
      activeId = trackedSections[trackedSections.length - 1]?.id || activeId;
    } else {
      for (const item of trackedSections) {
        const rect = item.el.getBoundingClientRect();
        if (rect.top <= triggerOffset) {
          activeId = item.id;
        }
      }
    }

    trackedSections.forEach(item => {
      const isCurrent = item.id === activeId;
      item.anchor.classList.toggle('active', isCurrent);
      if (isCurrent) {
        item.anchor.setAttribute('aria-current', 'page');
      } else {
        item.anchor.removeAttribute('aria-current');
      }
    });
  }

  window.addEventListener('scroll', updateScrollState, { passive: true });
  window.addEventListener('resize', updateScrollState, { passive: true });
  updateScrollState();

  /* ═══════════ THREE-PHOTO AUTOMATIC SLIDER ═══════════ */
  const photoSlider = document.getElementById('portfolio-photo-slider');

  if (photoSlider) {
    const sliderTrack = photoSlider.querySelector('.photo-slider-track');
    const originalPhotoSlides = Array.from(photoSlider.querySelectorAll('.photo-slide'));
    let photoSlides = originalPhotoSlides;
    const previousButton = photoSlider.querySelector('.prev');
    const nextButton = photoSlider.querySelector('.next');
    const dotsContainer = photoSlider.querySelector('.photo-slider-dots');
    let currentIndex = 0;
    let visiblePhotos = 3;
    let maximumIndex = 0;
    let automaticSlider;
    let resizeTimer;
    let touchStartX = 0;
    let isLoopResetting = false;

    const sliderDelay = 4500;

    function getVisiblePhotoCount() {
      if (window.innerWidth <= 600) return 1;
      if (window.innerWidth <= 900) return 2;
      return 3;
    }

    function getTrackGap() {
      const styles = window.getComputedStyle(sliderTrack);
      return parseFloat(styles.columnGap || styles.gap) || 0;
    }

    function calculateSlider() {
      visiblePhotos = getVisiblePhotoCount();
      photoSlider.querySelectorAll('.photo-slide-clone').forEach(clone => clone.remove());

      originalPhotoSlides.slice(0, visiblePhotos).forEach(slide => {
        const clone = slide.cloneNode(true);
        clone.classList.add('photo-slide-clone');
        clone.setAttribute('tabindex', '-1');
        sliderTrack.appendChild(clone);
      });

      photoSlides = Array.from(sliderTrack.querySelectorAll('.photo-slide'));
      maximumIndex = Math.max(0, originalPhotoSlides.length - 1);

      if (currentIndex > maximumIndex) {
        currentIndex = maximumIndex;
      }
    }

    function createDots() {
      dotsContainer.innerHTML = '';

      for (let index = 0; index < originalPhotoSlides.length; index++) {
        const dot = document.createElement('button');
        dot.type = 'button';
        dot.className = 'photo-slider-dot';
        dot.setAttribute(
          'aria-label',
          `Show photos starting from photo ${index + 1}`
        );

        dot.addEventListener('click', () => {
          showPhotos(index);
          restartAutomaticSlider();
        });

        dotsContainer.appendChild(dot);
      }
    }

    function updateDots() {
      const dots = dotsContainer.querySelectorAll('.photo-slider-dot');

      dots.forEach((dot, index) => {
        const isActive = index === currentIndex % originalPhotoSlides.length;
        dot.classList.toggle('active', isActive);
        dot.setAttribute('aria-current', isActive ? 'true' : 'false');
      });
    }

    function updateButtons() {
      const cannotMove = photoSlides.length <= visiblePhotos;
      previousButton.disabled = cannotMove;
      nextButton.disabled = cannotMove;
    }

    function showPhotos(index) {
      if (maximumIndex === 0) {
        currentIndex = 0;
      } else if (index > originalPhotoSlides.length) {
        currentIndex = 0;
      } else if (index < 0) {
        currentIndex = maximumIndex;
      } else {
        currentIndex = index;
      }

      const firstSlide = photoSlides[0];
      const slideWidth = firstSlide ? firstSlide.getBoundingClientRect().width : 0;
      const movement = currentIndex * (slideWidth + getTrackGap());

      sliderTrack.style.transform = `translate3d(-${movement}px, 0, 0)`;

      updateDots();
      updateButtons();
    }

    function showNextPhotos() {
      showPhotos(currentIndex + 1);
    }

    function showPreviousPhotos() {
      showPhotos(currentIndex - 1);
    }

    function stopAutomaticSlider() {
      clearInterval(automaticSlider);
    }

    function startAutomaticSlider() {
      stopAutomaticSlider();

      if (photoSlides.length > visiblePhotos) {
        automaticSlider = setInterval(showNextPhotos, sliderDelay);
      }
    }

    function restartAutomaticSlider() {
      stopAutomaticSlider();
      startAutomaticSlider();
    }

    function rebuildSlider() {
      calculateSlider();
      createDots();
      showPhotos(currentIndex);
      restartAutomaticSlider();
    }

    sliderTrack.addEventListener('transitionend', () => {
      if (currentIndex === originalPhotoSlides.length && !isLoopResetting) {
        isLoopResetting = true;
        sliderTrack.style.transition = 'none';
        currentIndex = 0;
        showPhotos(0);
        sliderTrack.offsetWidth;
        sliderTrack.style.transition = '';
        isLoopResetting = false;
      }
    });

    nextButton.addEventListener('click', () => {
      showNextPhotos();
      restartAutomaticSlider();
    });

    previousButton.addEventListener('click', () => {
      showPreviousPhotos();
      restartAutomaticSlider();
    });

    photoSlider.addEventListener('mouseenter', stopAutomaticSlider);
    photoSlider.addEventListener('mouseleave', startAutomaticSlider);

    photoSlider.addEventListener('keydown', event => {
      if (document.getElementById('gallery-lightbox')?.classList.contains('open')) return;

      if (event.key === 'ArrowRight') {
        showNextPhotos();
        restartAutomaticSlider();
      }

      if (event.key === 'ArrowLeft') {
        showPreviousPhotos();
        restartAutomaticSlider();
      }
    });

    photoSlider.addEventListener(
      'touchstart',
      event => {
        touchStartX = event.changedTouches[0].clientX;
        stopAutomaticSlider();
      },
      { passive: true }
    );

    photoSlider.addEventListener(
      'touchend',
      event => {
        const touchEndX = event.changedTouches[0].clientX;
        const swipeDistance = touchStartX - touchEndX;

        if (Math.abs(swipeDistance) > 50) {
          swipeDistance > 0
            ? showNextPhotos()
            : showPreviousPhotos();
        }

        startAutomaticSlider();
      },
      { passive: true }
    );

    window.addEventListener('resize', () => {
      clearTimeout(resizeTimer);
      resizeTimer = setTimeout(rebuildSlider, 180);
    });

    document.addEventListener('visibilitychange', () => {
      if (document.hidden || document.getElementById('gallery-lightbox')?.classList.contains('open')) {
        stopAutomaticSlider();
      } else {
        startAutomaticSlider();
      }
    });

    window.addEventListener('load', rebuildSlider);

    calculateSlider();
    createDots();
    showPhotos(0);
    startAutomaticSlider();

    /* ═══════════ LIGHTBOX MODAL FOR PHOTO GALLERY ═══════════ */
    const lightbox = document.getElementById('gallery-lightbox');
    const lightboxImg = document.getElementById('lightbox-img');
    const lightboxTitle = document.getElementById('lightbox-title');
    const lightboxDesc = document.getElementById('lightbox-desc');
    const lightboxCounter = document.getElementById('lightbox-counter');
    const lightboxClose = document.getElementById('lightbox-close');
    const lightboxPrev = document.getElementById('lightbox-prev');
    const lightboxNext = document.getElementById('lightbox-next');

    const galleryData = originalPhotoSlides.map(slide => {
      const img = slide.querySelector('img');
      const strong = slide.querySelector('.photo-caption strong');
      const caption = slide.querySelector('.photo-caption');
      const titleText = strong ? strong.textContent.trim() : '';
      const fullCaption = caption ? caption.textContent.trim() : '';
      const descText = titleText && fullCaption.startsWith(titleText)
        ? fullCaption.slice(titleText.length).trim()
        : fullCaption;

      return {
        src: img ? img.getAttribute('src') : '',
        alt: img ? img.getAttribute('alt') : titleText,
        title: titleText,
        desc: descText
      };
    });

    let activeLightboxIndex = 0;
    let lastFocusedSlide = null;

    function renderLightboxSlide(index) {
      const total = galleryData.length;
      if (!total) return;
      activeLightboxIndex = ((index % total) + total) % total;
      const item = galleryData[activeLightboxIndex];

      lightboxImg.src = item.src;
      lightboxImg.alt = item.alt;
      lightboxTitle.textContent = item.title;
      lightboxDesc.textContent = item.desc;
      lightboxCounter.textContent = `${activeLightboxIndex + 1} / ${total}`;
    }

    function openLightbox(index, triggerEl) {
      lastFocusedSlide = triggerEl || null;
      stopAutomaticSlider();
      renderLightboxSlide(index);
      lightbox.classList.add('open');
      lightbox.setAttribute('aria-hidden', 'false');
      document.body.style.overflow = 'hidden';
      lightboxClose.focus();
    }

    function closeLightbox() {
      lightbox.classList.remove('open');
      lightbox.setAttribute('aria-hidden', 'true');
      document.body.style.overflow = '';
      startAutomaticSlider();
      if (lastFocusedSlide && typeof lastFocusedSlide.focus === 'function') {
        lastFocusedSlide.focus();
      }
    }

    sliderTrack.addEventListener('click', event => {
      const slide = event.target.closest('.photo-slide');
      if (!slide) return;
      const allSlides = Array.from(sliderTrack.querySelectorAll('.photo-slide'));
      const clickedIndex = allSlides.indexOf(slide) % galleryData.length;
      if (clickedIndex >= 0) {
        openLightbox(clickedIndex, slide);
      }
    });

    sliderTrack.addEventListener('keydown', event => {
      if (event.key !== 'Enter' && event.key !== ' ') return;
      const slide = event.target.closest('.photo-slide');
      if (!slide) return;
      event.preventDefault();
      const allSlides = Array.from(sliderTrack.querySelectorAll('.photo-slide'));
      const index = allSlides.indexOf(slide) % galleryData.length;
      if (index >= 0) {
        openLightbox(index, slide);
      }
    });

    lightboxClose.addEventListener('click', closeLightbox);
    lightboxPrev.addEventListener('click', () => renderLightboxSlide(activeLightboxIndex - 1));
    lightboxNext.addEventListener('click', () => renderLightboxSlide(activeLightboxIndex + 1));

    lightbox.addEventListener('click', event => {
      if (event.target === lightbox) {
        closeLightbox();
      }
    });

    document.addEventListener('keydown', event => {
      if (!lightbox.classList.contains('open')) return;
      if (event.key === 'Escape') {
        event.preventDefault();
        closeLightbox();
      } else if (event.key === 'ArrowLeft') {
        event.preventDefault();
        renderLightboxSlide(activeLightboxIndex - 1);
      } else if (event.key === 'ArrowRight') {
        event.preventDefault();
        renderLightboxSlide(activeLightboxIndex + 1);
      }
    });
  }

  /* ═══════════ COPY EMAIL BUTTONS ═══════════ */
  document.querySelectorAll('.copy-btn[data-copy]').forEach(btn => {
    btn.addEventListener('click', async () => {
      const value = btn.getAttribute('data-copy');
      if (!value) return;

      const originalText = btn.textContent;
      let copied = false;

      if (navigator.clipboard && window.isSecureContext) {
        try {
          await navigator.clipboard.writeText(value);
          copied = true;
        } catch (_) {
          copied = false;
        }
      }

      if (!copied) {
        const tempInput = document.createElement('textarea');
        tempInput.value = value;
        tempInput.setAttribute('readonly', '');
        tempInput.style.position = 'fixed';
        tempInput.style.opacity = '0';
        document.body.appendChild(tempInput);
        tempInput.select();
        try {
          copied = document.execCommand('copy');
        } catch (_) {
          copied = false;
        }
        document.body.removeChild(tempInput);
      }

      if (copied) {
        btn.textContent = 'Copied!';
        btn.classList.add('copied');
        clearTimeout(btn._copyTimer);
        btn._copyTimer = setTimeout(() => {
          btn.textContent = originalText;
          btn.classList.remove('copied');
        }, 1800);
      }
    });
  });

  /* ═══════════ WISHLIST ═══════════ */
  // Add or edit your wishlist items below.
  // Fields:
  // - title (required): Item name
  // - category (optional): e.g. 'Book', 'Gear', 'Research', 'Course', 'Goal'
  // - note (optional): Short description or reason
  // - link (optional): URL to open when clicking the title
  // - status (optional): 'planned' | 'in-progress' | 'fulfilled'
  const WISHLIST_ITEMS = [
    {
      title: 'Dual Monitor Stand',
      category: 'Gear',
      note: 'For my home setup.',
      status: 'planned'
    },
    {
      title: 'Desk Wireless Charger',
      category: 'Gear',
      note: 'For my office setup.',
      status: 'planned'
    }
  ];

  const wishlistFab = document.getElementById('wishlist-fab');
  const wishlistModal = document.getElementById('wishlist-modal');
  const wishlistClose = document.getElementById('wishlist-close');
  const wishlistList = document.getElementById('wishlist-list');
  const wishlistCount = document.getElementById('wishlist-count');

  const STATUS_LABELS = {
    'planned': 'On the List',
    'in-progress': 'In Progress',
    'fulfilled': 'Fulfilled'
  };

  function renderWishlist() {
    if (!wishlistList || !wishlistCount) return;

    wishlistCount.textContent = String(WISHLIST_ITEMS.length);
    wishlistList.innerHTML = '';

    if (WISHLIST_ITEMS.length === 0) {
      const empty = document.createElement('p');
      empty.className = 'wishlist-empty';
      empty.textContent = 'No items in the wishlist yet.';
      wishlistList.appendChild(empty);
      return;
    }

    WISHLIST_ITEMS.forEach(item => {
      const card = document.createElement('article');
      card.className = 'wishlist-item';

      const statusKey = STATUS_LABELS[item.status] ? item.status : 'planned';
      if (item.category || item.status) {
        const meta = document.createElement('div');
        meta.className = 'wishlist-item-meta';

        const cat = document.createElement('span');
        cat.className = 'wishlist-category';
        cat.textContent = item.category || 'Item';
        meta.appendChild(cat);

        const status = document.createElement('span');
        status.className = 'wishlist-status ' + statusKey;
        status.textContent = STATUS_LABELS[statusKey];
        meta.appendChild(status);

        card.appendChild(meta);
      }

      const titleEl = document.createElement('div');
      titleEl.className = 'wishlist-item-title';
      if (item.link) {
        const a = document.createElement('a');
        a.href = item.link;
        a.target = '_blank';
        a.rel = 'noopener noreferrer';
        a.textContent = item.title;
        titleEl.appendChild(a);
      } else {
        titleEl.textContent = item.title;
      }
      card.appendChild(titleEl);

      if (item.note) {
        const noteEl = document.createElement('p');
        noteEl.className = 'wishlist-item-note';
        noteEl.textContent = item.note;
        card.appendChild(noteEl);
      }

      wishlistList.appendChild(card);
    });
  }

  function openWishlist() {
    if (!wishlistModal || !wishlistFab) return;
    wishlistModal.classList.add('open');
    wishlistModal.setAttribute('aria-hidden', 'false');
    wishlistFab.setAttribute('aria-expanded', 'true');
    if (wishlistClose) wishlistClose.focus();
  }

  function closeWishlist() {
    if (!wishlistModal || !wishlistFab) return;
    wishlistModal.classList.remove('open');
    wishlistModal.setAttribute('aria-hidden', 'true');
    wishlistFab.setAttribute('aria-expanded', 'false');
    wishlistFab.focus();
  }

  if (wishlistFab && wishlistModal && wishlistClose) {
    renderWishlist();
    wishlistFab.addEventListener('click', openWishlist);
    wishlistClose.addEventListener('click', closeWishlist);
    wishlistModal.addEventListener('click', event => {
      if (event.target === wishlistModal) {
        closeWishlist();
      }
    });
    document.addEventListener('keydown', event => {
      if (event.key === 'Escape' && wishlistModal.classList.contains('open')) {
        event.preventDefault();
        closeWishlist();
      }
    });
  }

  const courseFilterBtns = document.querySelectorAll('.course-filter-btn');
  const courseDeptGroups = document.querySelectorAll('.course-dept-group');
  if (courseFilterBtns.length && courseDeptGroups.length) {
    courseFilterBtns.forEach(btn => {
      btn.addEventListener('click', () => {
        const filter = btn.getAttribute('data-filter');
        courseFilterBtns.forEach(other => {
          const isActive = other === btn;
          other.classList.toggle('active', isActive);
          other.setAttribute('aria-pressed', String(isActive));
        });
        courseDeptGroups.forEach(group => {
          const dept = group.getAttribute('data-dept');
          group.style.display = (filter === 'all' || dept === filter) ? '' : 'none';
        });
      });
    });
  }

  /* ═══════════ THEME TOGGLE ═══════════ */
  const themeToggle = document.getElementById('theme-toggle');
  const rootEl = document.documentElement;

  function applyTheme(theme) {
    if (theme === 'dark') {
      rootEl.setAttribute('data-theme', 'dark');
    } else {
      rootEl.removeAttribute('data-theme');
    }
    if (themeToggle) {
      const isDark = theme === 'dark';
      themeToggle.setAttribute('aria-pressed', String(isDark));
      themeToggle.setAttribute('title', isDark ? 'Switch to light mode' : 'Switch to dark mode');
    }
  }

  const savedTheme = localStorage.getItem('theme');
  const prefersDark = window.matchMedia && window.matchMedia('(prefers-color-scheme: dark)').matches;
  applyTheme(savedTheme || (prefersDark ? 'dark' : 'light'));

  if (themeToggle) {
    themeToggle.addEventListener('click', () => {
      const nextTheme = rootEl.getAttribute('data-theme') === 'dark' ? 'light' : 'dark';
      applyTheme(nextTheme);
      localStorage.setItem('theme', nextTheme);
    });
  }

  /* ═══════════ PRINT / SAVE CV ═══════════ */
  const printCvBtn = document.getElementById('print-cv-btn');
  if (printCvBtn) {
    printCvBtn.addEventListener('click', () => {
      window.print();
    });
  }

  /* ═══════════ BACK TO TOP FAB ═══════════ */
  const backToTopBtn = document.getElementById('back-to-top');
  if (backToTopBtn) {
    const toggleBackToTop = () => {
      backToTopBtn.classList.toggle('visible', window.scrollY > 300);
    };
    window.addEventListener('scroll', toggleBackToTop, { passive: true });
    toggleBackToTop();

    backToTopBtn.addEventListener('click', () => {
      window.scrollTo({ top: 0, behavior: 'smooth' });
    });
  }
