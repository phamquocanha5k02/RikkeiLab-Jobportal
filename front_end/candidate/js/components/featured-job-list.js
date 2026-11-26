const FEATURED_SETS = [
  [
    { id: 1, title: 'Giám đốc an ninh', company: 'Bauch & Schulist', location: 'Hà Nội', salary: '40–42 triệu', isNew: true },
    { id: 2, title: 'Điều phối viên sáng tạo', company: 'Wisozk Studio', location: 'TP.HCM', salary: '28–32 triệu', isNew: true },
    { id: 3, title: 'Chuyên viên hoạch định', company: 'Mraz & Feest Inc.', location: 'Đà Nẵng', salary: '48–50 triệu', isNew: false },
    { id: 4, title: 'Kỹ sư hệ thống nội bộ', company: 'VonRueden Tech', location: 'Remote', salary: '42–48 triệu', isNew: true },
  ],
  [
    { id: 5, title: 'Chuyên viên chiến lược', company: 'Cormier Group', location: 'TP.HCM', salary: '38–40 triệu', isNew: true },
    { id: 6, title: 'Tư vấn khách hàng DN', company: 'Miller Partners', location: 'Hà Nội', salary: '45–48 triệu', isNew: false },
    { id: 1, title: 'Trưởng nhóm vận hành', company: 'Aurelia Logistics', location: 'Remote', salary: '35–40 triệu', isNew: true },
    { id: 2, title: 'Thiết kế sản phẩm số', company: 'Nordic Digital', location: 'TP.HCM', salary: '32–38 triệu', isNew: true },
  ],
];

function monogram(name = 'JP') {
  return name
    .split(/\s+/)
    .slice(0, 2)
    .map((part) => part[0] || '')
    .join('')
    .toUpperCase();
}

export function FeaturedJobList(container, jobs = null) {
  if (!container) return;
  const sets = jobs && jobs.length
    ? [
        jobs.slice(0, 4).map((j, i) => ({
          id: j.id,
          title: j.title,
          company: j.company,
          location: j.location || 'Việt Nam',
          salary: j.salary || 'Thỏa thuận',
          isNew: i < 2,
        })),
      ]
    : FEATURED_SETS;

  let activeIndex = 0;

  const renderRows = (items) =>
    items
      .map(
        (item) => `
      <a class="ed-featured-item" href="./pages/job-detail.html?id=${encodeURIComponent(item.id)}">
        <span class="ed-company-monogram" aria-hidden="true">${monogram(item.company)}</span>
        <span class="ed-featured-item__body">
          <span class="ed-featured-item__title" style="display:block">${item.title}</span>
          <span class="ed-featured-item__meta" style="display:block">${item.company} · ${item.location}</span>
        </span>
        <span class="ed-featured-item__right">
          <span class="ed-featured-item__salary">${item.salary}</span>
          ${item.isNew ? '<span class="ed-badge-new">Mới</span>' : ''}
        </span>
      </a>`
      )
      .join('');

  container.innerHTML = `
    <div class="ed-featured-box">
      <div class="ed-featured-box__head">
        <span class="ed-featured-box__title">Việc làm nổi bật</span>
        <a class="ed-section-link" href="./pages/jobs.html" style="font-size:12px">Xem tất cả <span aria-hidden="true">→</span></a>
      </div>
      <div class="ed-featured-box__list" aria-live="polite">
        ${renderRows(sets[0])}
      </div>
    </div>
  `;

  const listEl = container.querySelector('.ed-featured-box__list');
  const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)');
  if (sets.length > 1 && !reducedMotion.matches) {
    setInterval(() => {
      if (reducedMotion.matches || !document.body.contains(listEl)) return;
      listEl.classList.add('is-fading');
      setTimeout(() => {
        activeIndex = (activeIndex + 1) % sets.length;
        listEl.innerHTML = renderRows(sets[activeIndex]);
        listEl.classList.remove('is-fading');
      }, 260);
    }, 5000);
  }
}
