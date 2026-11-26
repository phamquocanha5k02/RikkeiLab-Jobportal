export function CompanyCard({ name, industry, description, openCount }) {
  const initials = name
    .split(/\s+/)
    .slice(0, 2)
    .map((w) => w[0] || '')
    .join('')
    .toUpperCase();

  return `
    <article class="ed-company-card">
      <div class="ed-company-card__top">
        <div class="ed-company-card__logo" aria-hidden="true">${initials}</div>
        <div>
          <h3 class="ed-company-card__name">${name}</h3>
          <p class="ed-company-card__industry">${industry}</p>
        </div>
      </div>
      <p class="ed-company-card__desc">${description}</p>
      <span class="ed-company-card__count">${openCount} việc đang tuyển</span>
    </article>
  `;
}
