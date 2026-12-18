/* Library-A4 motion layer: additive only; existing palette and layout remain authoritative. */
(() => {
  const motionPreference = window.matchMedia
    ? window.matchMedia('(prefers-reduced-motion: reduce)')
    : null;

  // Keep the page fully visible when motion is disabled or unsupported.
  if (motionPreference?.matches || !('IntersectionObserver' in window)) return;

  let observer;
  try {
    observer = new IntersectionObserver((entries) => {
      entries.forEach((entry) => {
        if (!entry.isIntersecting) return;
        entry.target.classList.add('is-visible');
        observer.unobserve(entry.target);
      });
    }, { threshold: 0.08, rootMargin: '0px 0px -36px 0px' });
  } catch (_) {
    // A browser may expose the API but fail to construct it. Static content wins.
    return;
  }

  document.documentElement.classList.add('motion-ready');

  const revealSelector = [
    '.home-info', '.home-search', '.index-section-card', '.recent-header',
    '.post-entry', '.terms-tags li',
    '.search-result', '.index-result', '.footer'
  ].join(',');

  const reveal = (root = document) => {
    root.querySelectorAll(revealSelector).forEach((element, index) => {
      if (element.dataset.motionObserved) return;
      element.dataset.motionObserved = 'true';
      element.classList.add('motion-reveal');
      element.style.setProperty('--motion-delay', Math.min(index % 5, 4) * 55 + 'ms');
      observer.observe(element);
    });
  };

  const start = () => {
    reveal();

    // Homepage search results are generated after typing.
    const results = document.getElementById('index-results');
    if (results && 'MutationObserver' in window) {
      new MutationObserver(() => reveal(results)).observe(results, { childList: true });
    }
  };

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', start, { once: true });
  } else {
    start();
  }
})();


/* Desktop record-index pointer tracking; no listeners or effects on touch devices. */
(() => {
  if (!window.matchMedia) return;
  const desktopPointer = window.matchMedia(
    '(min-width: 701px) and (hover: hover) and (pointer: fine) and (prefers-reduced-motion: no-preference)'
  );
  if (!desktopPointer.matches) return;

  const bindRecordRows = () => {
    const main = document.querySelector('.main');
    if (!main) return;

    main.addEventListener('pointermove', (event) => {
      const row = event.target.closest('.post-entry');
      if (!row || !main.contains(row)) return;
      const rect = row.getBoundingClientRect();
      row.style.setProperty('--record-pointer-x', (event.clientX - rect.left) + 'px');
      row.style.setProperty('--record-pointer-y', (event.clientY - rect.top) + 'px');
    }, { passive: true });

    main.addEventListener('pointerleave', () => {
      main.querySelectorAll('.post-entry').forEach((row) => {
        row.style.removeProperty('--record-pointer-x');
        row.style.removeProperty('--record-pointer-y');
      });
    });
  };

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', bindRecordRows, { once: true });
  } else {
    bindRecordRows();
  }
})();
