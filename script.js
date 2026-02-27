// ============================================
// QUEST SCROLL - ENHANCED FUNCTIONALITY
// ============================================

(function() {
  'use strict';

  // ============================================
  // VARIABLES & DOM ELEMENTS
  // ============================================

  const loadingOverlay = document.getElementById('loadingOverlay');
  const progressBar = document.getElementById('progressBar');
  const bossWarning = document.getElementById('bossWarning');
  const hudWidth = document.getElementById('width');
  const hudHeight = document.getElementById('height');
  const hudDevice = document.getElementById('device');
  const sections = Array.from(document.querySelectorAll('.section'));

  // State
  let layoutInitialized = false;
  let scrollUpdatePending = false;
  let bossWarningVisible = false;

  // ============================================
  // THROTTLE UTILITY
  // ============================================

  function throttle(func, delay) {
    let lastCall = 0;
    return function(...args) {
      const now = Date.now();
      if (now - lastCall >= delay) {
        lastCall = now;
        func.apply(this, args);
      }
    };
  }

  // ============================================
  // DEBOUNCE UTILITY
  // ============================================

  function debounce(func, delay) {
    let timerId;
    return function(...args) {
      clearTimeout(timerId);
      timerId = setTimeout(() => func.apply(this, args), delay);
    };
  }

  // ============================================
  // LOADING OVERLAY
  // ============================================
  window.addEventListener('load', () => {
    // keep the loading overlay up for ten seconds before hiding
    setTimeout(hideLoadingOverlay, 10000);
  });

  // Robust overlay control and reload button handling
  let overlayTimeoutId = null;
  let reloadBtn = null;

  function hideLoadingOverlay() {
    if (loadingOverlay) {
      loadingOverlay.classList.add('hidden');
    }
    if (overlayTimeoutId) {
      clearTimeout(overlayTimeoutId);
      overlayTimeoutId = null;
    }
    const btn = reloadBtn || document.getElementById('reloadBtn');
    if (btn) {
      btn.disabled = false;
      btn.style.opacity = '1';
      btn.style.cursor = 'pointer';
    }
  }

  function showLoadingOverlay() {
    if (!loadingOverlay) return;
    if (overlayTimeoutId) {
      clearTimeout(overlayTimeoutId);
      overlayTimeoutId = null;
    }
    if (progressBar) progressBar.style.width = '0%';
    loadingOverlay.classList.remove('hidden');
    void loadingOverlay.offsetWidth; // restart transition

    const btn = reloadBtn || document.getElementById('reloadBtn');
    if (btn) {
      btn.disabled = true;
      btn.style.opacity = '0.7';
      btn.style.cursor = 'not-allowed';
    }

    overlayTimeoutId = setTimeout(() => {
      hideLoadingOverlay();
      overlayTimeoutId = null;
    }, 10000);
  }

  function attachReloadHandler() {
    reloadBtn = document.getElementById('reloadBtn');
    if (!reloadBtn) return;
    reloadBtn.addEventListener('click', () => {
      showLoadingOverlay();
    });
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', attachReloadHandler);
  } else {
    attachReloadHandler();
  }

  // ============================================
  // HUD - DEVICE INFO UPDATE
  // ============================================

  function updateHUD() {
    const width = window.innerWidth;
    const height = window.innerHeight;

    hudWidth.textContent = width;
    hudHeight.textContent = height;

    // Device detection
    let device = '🖥️ Desktop';
    if (width <= 480) {
      device = '📱 Mobile';
    } else if (width <= 768) {
      device = '📱 Tablet';
    }
    hudDevice.textContent = device;
  }

  const throttledUpdateHUD = throttle(updateHUD, 150);

  window.addEventListener('resize', throttledUpdateHUD);

  // ============================================
  // SCROLL - PROGRESS BAR & SECTION UNLOCK
  // ============================================

  function updateScrollProgress() {
    const scrollTop = window.scrollY;
    const docHeight = document.documentElement.scrollHeight - window.innerHeight;
    const scrollPercent = docHeight > 0 ? (scrollTop / docHeight) * 100 : 0;
    const clampedPercent = Math.min(100, Math.max(0, scrollPercent));

    // Update progress bar
    progressBar.style.width = clampedPercent + '%';

    // Update boss warning at 70% scroll
    if (clampedPercent >= 70) {
      if (!bossWarningVisible) {
        bossWarning.classList.add('visible');
        bossWarningVisible = true;
      }
    } else {
      if (bossWarningVisible) {
        bossWarning.classList.remove('visible');
        bossWarningVisible = false;
      }
    }

    // Unlock sections as they enter viewport
    sections.forEach((section) => {
      if (section.classList.contains('unlocked')) return; // Already unlocked

      const rect = section.getBoundingClientRect();
      const threshold = window.innerHeight * 0.75;

      if (rect.top < threshold) {
        section.classList.remove('locked');
        section.classList.add('unlocked');
      }
    });
  }

  const throttledScroll = throttle(updateScrollProgress, 50);
  window.addEventListener('scroll', throttledScroll, { passive: true });

  // ============================================
  // INITIALIZATION
  // ============================================

  function initialize() {
    if (layoutInitialized) return;

    // Initial HUD update
    updateHUD();

    // Initial scroll update
    updateScrollProgress();

    layoutInitialized = true;
  }

  // Run initialization after DOM is ready
  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', initialize);
  } else {
    initialize();
  }

  // Also run on load event
  window.addEventListener('load', () => {
    setTimeout(() => {
      updateScrollProgress();
    }, 100);
  });

  // ============================================
  // SMOOTH SCROLL BEHAVIOR
  // ============================================

  document.addEventListener('click', (e) => {
    const link = e.target.closest('a[href^="#"]');
    if (link && link.hash) {
      const target = document.querySelector(link.hash);
      if (target) {
        e.preventDefault();
        target.scrollIntoView({ behavior: 'smooth' });
      }
    }
  });

  // ============================================
  // PERFORMANCE MONITORING
  // ============================================

  // Log when a section becomes visible
  const observer = new IntersectionObserver((entries) => {
    entries.forEach((entry) => {
      if (entry.isIntersecting) {
        entry.target.classList.remove('locked');
        entry.target.classList.add('unlocked');
      }
    });
  }, {
    threshold: 0.1,
  });

  sections.forEach((section) => {
    observer.observe(section);
  });

})();

