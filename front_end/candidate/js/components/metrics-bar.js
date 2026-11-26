export function MetricsBar(container, items = null) {
  if (!container) return;
  const metrics = items || [
    { value: 26856, label: 'Việc làm' },
    { value: 10260, label: 'Ứng viên' },
    { value: 18400, label: 'Doanh nghiệp' },
  ];

  container.innerHTML = `
    <div class="ed-metrics-bar">
      ${metrics
        .map(
          (m) => `
        <div class="ed-metric-item">
          <strong class="ed-metric-value" data-count="${m.value}">0</strong>
          <span class="ed-metric-label">${m.label}</span>
        </div>`
        )
        .join('')}
    </div>
  `;
}
