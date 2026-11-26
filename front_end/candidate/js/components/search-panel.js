const QUICK_CHIPS = ['Remote', 'Fresher', 'Thực tập', 'Hà Nội', 'TP.HCM'];

export function SearchPanel(container) {
  if (!container) return;
  container.innerHTML = `
    <form class="ed-search-panel" id="hero-search" role="search" aria-label="Tìm kiếm việc làm">
      <div class="ed-search-field">
        <label class="sr-only" for="hero-keyword">Vị trí công việc hoặc công ty</label>
        <input id="hero-keyword" name="keyword" type="search" placeholder="Vị trí công việc hoặc công ty" autocomplete="off" />
      </div>
      <div class="ed-search-field">
        <label class="sr-only" for="hero-location">Địa điểm</label>
        <input id="hero-location" name="location" type="search" placeholder="Địa điểm làm việc" autocomplete="off" />
      </div>
      <div class="ed-search-field">
        <label class="sr-only" for="hero-category">Ngành nghề</label>
        <input id="hero-category" name="category_id" type="number" min="1" placeholder="ID ngành (tùy chọn)" />
      </div>
      <button class="btn ed-search-btn" type="submit">
        <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true">
          <circle cx="11" cy="11" r="7"/>
          <path d="m20 20-3.5-3.5"/>
        </svg>
        <span>Tìm việc làm</span>
      </button>
    </form>
    <div class="ed-quick-chips" aria-label="Gợi ý tìm kiếm nhanh">
      <span class="ed-quick-chips__label">Gợi ý:</span>
      ${QUICK_CHIPS.map(
        (label) => `<button type="button" class="ed-chip" data-quick-search="${label}">${label}</button>`
      ).join('')}
    </div>
  `;

  const form = container.querySelector('#hero-search');
  form?.addEventListener('submit', (event) => {
    event.preventDefault();
    const data = new FormData(form);
    const query = new URLSearchParams();
    for (const [key, value] of data) {
      const trimmed = String(value).trim();
      if (trimmed) query.set(key, trimmed);
    }
    location.href = `./pages/jobs.html?${query.toString()}`;
  });

  container.querySelectorAll('[data-quick-search]').forEach((chip) => {
    chip.addEventListener('click', () => {
      const term = chip.dataset.quickSearch || '';
      const isCity = term === 'Hà Nội' || term === 'TP.HCM';
      const query = new URLSearchParams();
      if (isCity) query.set('location', term);
      else query.set('keyword', term);
      location.href = `./pages/jobs.html?${query.toString()}`;
    });
  });
}
