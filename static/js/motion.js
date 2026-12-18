/* Library-A4 motion layer: additive only; existing palette and layout remain authoritative. */
(() => {
  const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  document.documentElement.classList.add('motion-ready');

  const revealSelector = [
    '.home-info', '.home-search', '.index-section-card', '.recent-header',
    '.post-header', '.post-content > *', '.post-entry', '.terms-tags li',
    '.search-result', '.footer', '.toc'
  ].join(',');

  const reveal = (root = document) => {
    root.querySelectorAll(revealSelector).forEach((element, index) => {
      if (element.dataset.motionObserved) return;
      element.dataset.motionObserved = 'true';
      element.classList.add('motion-reveal');
      if (reducedMotion || !('IntersectionObserver' in window)) {
        element.classList.add('is-visible');
        return;
      }
      observer.observe(element);
      element.style.setProperty('--motion-delay', Math.min(index % 5, 4) * 55 + 'ms');
    });
  };

  const observer = new IntersectionObserver((entries) => {
    entries.forEach((entry) => {
      if (!entry.isIntersecting) return;
      entry.target.classList.add('is-visible');
      observer.unobserve(entry.target);
    });
  }, { threshold: 0.08, rootMargin: '0px 0px -36px 0px' });

  const start = () => {
    reveal();
    // Search results are generated after typing; animate those without touching their content.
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