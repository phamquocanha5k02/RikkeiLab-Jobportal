export function SectionHeader({ number = '01', title, description = '', linkLabel = '', linkHref = '' }) {
  return `
    <div class="ed-section-header">
      <div class="ed-section-header__rule ed-hairline-reveal" aria-hidden="true"></div>
      <div class="ed-section-header__row">
        <div>
          <span class="ed-section-num">${number} — ${title}</span>
          <h2 class="ed-section-title">${title}</h2>
          ${description ? `<p class="ed-section-desc">${description}</p>` : ''}
        </div>
        ${
          linkLabel && linkHref
            ? `<a class="ed-section-link" href="${linkHref}">${linkLabel} <span aria-hidden="true">→</span></a>`
            : ''
        }
      </div>
    </div>
  `;
}
