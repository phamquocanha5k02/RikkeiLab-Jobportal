import { renderLayout } from './components/layout.js';
import { SearchPanel } from './components/search-panel.js';
import { FeaturedJobList } from './components/featured-job-list.js';
import { MetricsBar } from './components/metrics-bar.js';
import { LogoStrip } from './components/logo-strip.js';
import { SectionHeader } from './components/section-header.js';
import { JobRow } from './components/job-row.js';
import { CtaBanner } from './components/cta-banner.js';
import { recentJobs } from './api.js';

SearchPanel(document.querySelector('#hero-search-host'));
FeaturedJobList(document.querySelector('#featured-jobs-host'));
MetricsBar(document.querySelector('#metrics-bar-host'));
LogoStrip(document.querySelector('#logo-strip-host'));

document.querySelectorAll('[data-section-header]').forEach((el) => {
  el.innerHTML = SectionHeader({
    number: el.dataset.num,
    title: el.dataset.title,
    description: el.dataset.desc,
    linkLabel: el.dataset.linkLabel,
    linkHref: el.dataset.linkHref,
  });
});

CtaBanner();
renderLayout();

const jobsHost = document.querySelector('#recent-jobs');
async function renderRecentJobs() {
  try {
    const recent = await recentJobs(5);
    if (recent.length) {
      jobsHost.replaceChildren(...recent.map((job) => JobRow(job, '.')));
      FeaturedJobList(document.querySelector('#featured-jobs-host'), recent);
    } else {
      jobsHost.innerHTML = '<p style="padding:24px;color:var(--ink-secondary)">Chưa có việc làm công khai.</p>';
    }
  } catch (error) {
    jobsHost.innerHTML = `<p style="padding:24px;color:var(--danger-ink)">${error.message}</p>`;
  }
}

if (jobsHost) renderRecentJobs();
