export function LogoStrip(container) {
  if (!container) return;
  const partners = [
    { name: 'Vietcombank', mark: '◆' },
    { name: 'FPT Software', mark: '◈' },
    { name: 'VNG Corp', mark: '◉' },
    { name: 'VinGroup', mark: '❖' },
    { name: 'Momo', mark: '◎' },
    { name: 'Techcombank', mark: '▣' },
  ];

  const logosMarkup = partners
    .map(
      (p) =>
        `<span class="ed-partner-logo"><span aria-hidden="true">${p.mark}</span><span>${p.name}</span></span>`
    )
    .join('');

  container.innerHTML = `
    <div class="ed-logo-strip" aria-label="Doanh nghiệp đối tác">
      <div class="container ed-logo-strip__inner">
        <span class="ed-logo-strip__label">Được tin tưởng bởi các doanh nghiệp hàng đầu</span>
        <div class="ed-logo-strip__viewport">
          <div class="ed-logo-strip__track">
            <div class="ed-logo-strip__logos">${logosMarkup}</div>
            <div class="ed-logo-strip__logos ed-logo-strip__logos--clone" aria-hidden="true">${logosMarkup}</div>
          </div>
        </div>
      </div>
    </div>
  `;
}
