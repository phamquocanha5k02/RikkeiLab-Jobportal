function companyInitials(name = 'JP') {
  return String(name)
    .trim()
    .split(/\s+/)
    .slice(0, 2)
    .map((w) => w[0] || '')
    .join('')
    .toUpperCase();
}

const workModeLabels = {
  onsite: 'Tại văn phòng',
  remote: 'Từ xa',
  hybrid: 'Kết hợp',
};

export function JobRow(job, root = '.') {
  const article = document.createElement('article');
  article.className = 'ed-job-row';
  article.dataset.jobId = String(job.id);

  const logo = document.createElement('div');
  logo.className = 'ed-job-row__logo';
  logo.setAttribute('aria-hidden', 'true');
  logo.textContent = companyInitials(job.company);

  const main = document.createElement('div');
  main.className = 'ed-job-row__main';
  const title = document.createElement('h3');
  title.className = 'ed-job-row__title';
  title.textContent = job.title;
  const company = document.createElement('p');
  company.className = 'ed-job-row__company';
  company.textContent = job.company;
  main.append(title, company);

  const locationCell = document.createElement('div');
  locationCell.className = 'ed-job-row__cell';
  locationCell.textContent = job.location || 'Việt Nam';

  const modeCell = document.createElement('div');
  modeCell.className = 'ed-job-row__cell';
  modeCell.textContent = workModeLabels[job.workMode] || job.type || 'Toàn thời gian';

  const salaryCell = document.createElement('div');
  salaryCell.className = 'ed-job-row__cell ed-job-row__salary';
  salaryCell.textContent = job.salary || 'Thỏa thuận';

  const timeCell = document.createElement('div');
  timeCell.className = 'ed-job-row__cell ed-job-row__time';
  timeCell.textContent = job.time || 'Mới đăng';

  const actions = document.createElement('div');
  actions.className = 'ed-job-row__actions';

  const bookmark = document.createElement('button');
  bookmark.type = 'button';
  bookmark.className = 'ed-bookmark-btn';
  bookmark.setAttribute('aria-label', `Lưu việc làm ${job.title}`);
  bookmark.setAttribute('aria-pressed', 'false');
  bookmark.title = 'Lưu việc làm';
  bookmark.innerHTML = `<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" aria-hidden="true"><path d="M6 4h12v16l-6-4-6 4V4z"/></svg>`;
  bookmark.addEventListener('click', () => {
    const saved = bookmark.classList.toggle('is-saved');
    bookmark.setAttribute('aria-pressed', String(saved));
  });

  const link = document.createElement('a');
  link.className = 'ed-job-row__cta';
  link.href = `${root}/pages/job-detail.html?id=${encodeURIComponent(job.id)}`;
  link.innerHTML = `<span>Ứng tuyển</span><span class="ed-job-row__cta-arrow" aria-hidden="true">→</span>`;

  actions.append(bookmark, link);
  article.append(logo, main, locationCell, modeCell, salaryCell, timeCell, actions);
  return article;
}
