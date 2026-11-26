export function FilterSidebar({ form, chipsContainer, onChipRemove }) {
  if (!form || !chipsContainer) return;

  function renderChips(filters) {
    const chips = [];
    if (filters.keyword) chips.push({ key: 'keyword', label: `Từ khóa: ${filters.keyword}` });
    if (filters.location) chips.push({ key: 'location', label: `Địa điểm: ${filters.location}` });
    if (filters.categoryId) chips.push({ key: 'categoryId', label: `ID ngành: ${filters.categoryId}` });
    if (filters.minSalary) chips.push({ key: 'minSalary', label: `Lương tối thiểu: ${filters.minSalary}` });
    for (const mode of filters.workModes || []) {
      const labels = { onsite: 'Tại văn phòng', remote: 'Từ xa', hybrid: 'Kết hợp' };
      chips.push({ key: `workMode:${mode}`, label: `Hình thức: ${labels[mode]}` });
    }

    chipsContainer.replaceChildren();
    for (const chip of chips) {
      const span = document.createElement('span');
      span.className = 'ed-selected-chip';
      span.textContent = chip.label;
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.setAttribute('aria-label', `Xóa bộ lọc ${chip.label}`);
      btn.textContent = '×';
      btn.addEventListener('click', () => onChipRemove?.(chip.key));
      span.append(btn);
      chipsContainer.append(span);
    }
  }

  return { renderChips };
}
