const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)');
const sections =
  'main > .section > .container, main :is(.profile-heading, .profile-card, .history-summary, .detail-section, .cv-guidelines, .ed-cta-card)';
const groups =
  '.category-grid, .stat-grid, .testimonials, .article-grid, .steps-grid, .company-grid, .contact-info-grid, #recent-jobs, #job-list, #related-jobs, #history-list, .ed-job-list';

export function initScrollEffects() {
  let wasScrolled;
  const setHeaderState = () => {
    const scrolled = window.scrollY > 12;
    if (scrolled === wasScrolled) return;
    document.querySelector('.site-header')?.classList.toggle('is-scrolled', scrolled);
    wasScrolled = scrolled;
  };
  setHeaderState();
  window.addEventListener('scroll', setHeaderState, { passive: true });

  const main = document.querySelector('main');
  if (!main || !('IntersectionObserver' in window)) return;

  const observer = new IntersectionObserver(
    (entries) => {
      for (const entry of entries) {
        if (!entry.isIntersecting) continue;
        if (entry.target.classList.contains('ed-hairline-reveal')) {
          entry.target.classList.add('is-drawn');
        } else {
          entry.target.classList.replace('reveal-pending', 'reveal-visible');
        }
        observer.unobserve(entry.target);
      }
    },
    { rootMargin: '0px 0px -5% 0px' }
  );

  const register = (element, delay = 0) => {
    if (reducedMotion.matches || element.matches('.reveal-pending, .reveal-visible')) return;
    element.style.setProperty('--reveal-delay', `${delay}ms`);
    element.classList.add('reveal-pending');
    observer.observe(element);
  };

  const registerGroup = (group) => {
    Array.from(group.children).forEach((card, index) => {
      if (card.matches('h2, h3, [role="status"], .placeholder-notice, .history-empty')) return;
      register(card, Math.min(index, 8) * 50);
    });
  };

  const counters = main.querySelectorAll('[data-count]');
  if (counters.length) {
    const countObserver = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          if (!entry.isIntersecting) continue;
          const target = entry.target;
          const end = Number(target.dataset.count);
          if (reducedMotion.matches) {
            target.textContent = end.toLocaleString('vi-VN');
          } else {
            const started = performance.now();
            const tick = (now) => {
              const progress = Math.min((now - started) / 850, 1);
              target.textContent = Math.round(end * (1 - Math.pow(1 - progress, 3))).toLocaleString('vi-VN');
              if (progress < 1) requestAnimationFrame(tick);
            };
            requestAnimationFrame(tick);
          }
          countObserver.unobserve(target);
        }
      },
      { threshold: 0.35 }
    );
    counters.forEach((counter) => countObserver.observe(counter));
  }

  document.querySelectorAll(sections).forEach((section) => register(section));
  main.querySelectorAll(groups).forEach(registerGroup);

  if (!reducedMotion.matches) {
    document.querySelectorAll('.ed-hairline-reveal').forEach((line) => observer.observe(line));
  } else {
    document.querySelectorAll('.ed-hairline-reveal').forEach((line) => line.classList.add('is-drawn'));
  }

  new MutationObserver((records) => {
    const updated = new Set();
    for (const { target, removedNodes, addedNodes } of records) {
      if (addedNodes.length && target.matches(groups)) updated.add(target);
      for (const element of removedNodes) {
        if (!(element instanceof Element)) continue;
        if (element.classList.contains('reveal-pending')) observer.unobserve(element);
        element.querySelectorAll('.reveal-pending').forEach((child) => observer.unobserve(child));
      }
    }
    for (const group of updated) registerGroup(group);
  }).observe(main, { childList: true, subtree: true });
}
