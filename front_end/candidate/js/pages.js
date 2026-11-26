import {renderLayout} from './components/layout.js';
import {jobCard} from './components/job-card.js';
import {SectionHeader} from './components/section-header.js';
import {CompanyCard} from './components/company-card.js';
import {FilterSidebar} from './components/filter-sidebar.js';
import {api,jobs,jobById,recentJobs} from './api.js';

renderLayout();
document.querySelectorAll('[data-section-header]').forEach(el => {
  el.innerHTML = SectionHeader({
    number: el.dataset.num,
    title: el.dataset.title,
    description: el.dataset.desc,
    linkLabel: el.dataset.linkLabel,
    linkHref: el.dataset.linkHref,
  });
});

const companiesGrid = document.querySelector('#featured-companies-grid');
if (companiesGrid) {
  const companies = [
    { name: 'FPT Software', industry: 'Công nghệ thông tin', description: 'Phát triển giải pháp phần mềm doanh nghiệp và chuyển đổi số toàn cầu.', openCount: 18 },
    { name: 'Techcombank', industry: 'Tài chính & Ngân hàng', description: 'Đội ngũ dữ liệu, sản phẩm số và công nghệ ngân hàng hiện đại.', openCount: 12 },
    { name: 'VNG Corp', industry: 'Sản phẩm số & Cloud', description: 'Xây dựng nền tảng điện toán đám mây, thanh toán và nội dung số.', openCount: 9 },
    { name: 'Momo', industry: 'Fintech', description: 'Môi trường kỹ thuật chú trọng trải nghiệm người dùng và độ tin cậy hệ thống.', openCount: 8 },
  ];
  companiesGrid.innerHTML = companies.map(CompanyCard).join('');
}

const root = '..';
const list = document.querySelector('#job-list');

if (list) {
  const form = document.querySelector('#job-filter');
  const keyword = form.querySelector('#keyword');
  const locationInput = form.querySelector('#location');
  const total = document.querySelector('#count');
  const pagination = document.querySelector('#job-pagination');
  const sort = document.querySelector('#job-sort');
  const chipsContainer = document.querySelector('#selected-filter-chips');
  const params = new URLSearchParams(window.location.search);
  keyword.value = params.get('keyword') || '';
  locationInput.value = params.get('location') || '';
  const PAGE_SIZE = 12;
  const locText=document.createElement('input');locText.setAttribute('aria-label','Địa điểm');locText.id='location';locText.type='search';locText.placeholder='Nhập địa điểm';locationInput.replaceWith(locText);locText.value=params.get('location')||'';
  const category=document.createElement('input');category.type='number';category.min='1';category.placeholder='ID ngành (nếu biết)';category.id='category-id';category.setAttribute('aria-label','ID ngành nghề');category.value=params.get('category_id')||'';form.querySelector('.filter-group').replaceChildren(Object.assign(document.createElement('h3'),{textContent:'Ngành nghề (ID)'}),category);
  for(const name of ['jobType','experience'])for(const input of form.querySelectorAll(`[name="${name}"]`)){input.disabled=true;input.title='Backend chưa hỗ trợ trường này';}
  const notice=document.createElement('p');notice.style.cssText='font-size:12px;color:var(--ink-secondary);line-height:1.5';notice.textContent='API hỗ trợ lọc theo từ khóa, địa điểm, ID ngành, hình thức làm việc và mức lương tối thiểu.';form.prepend(notice);
  let loadedJobs = [];
  let loadError = '';
  let requestSeq = 0;
  let loading = false;
  const oldSalary=form.querySelector('#salary-range');const salaryInput=document.createElement('input');salaryInput.id='salary-range';salaryInput.type='number';salaryInput.min='0';salaryInput.step='any';salaryInput.placeholder='Không giới hạn';oldSalary.replaceWith(salaryInput);
  const filterStatus = form.querySelector('#filter-status');
  let currentPage = 1;
  let appliedFilters = null;

  const sidebar = FilterSidebar({
    form,
    chipsContainer,
    onChipRemove: key => {
      if (key === 'keyword') keyword.value = '';
      if (key === 'location') locText.value = '';
      if (key === 'categoryId') category.value = '';
      if (key === 'minSalary') salaryInput.value = '';
      if (key.startsWith('workMode:')) form.querySelector(`[name="workMode"][value="${key.slice(9)}"]`).checked = false;
      appliedFilters = readFilters();
      currentPage = 1;
      load();
    },
  });

  for (const badge of form.querySelectorAll('[data-count-category]')) {
    badge.textContent = '0';
  }
  function readFilters() {
    return {
      keyword: keyword.value.trim(),
      location: locText.value.trim(),
      categoryId: category.value,
      minSalary: salaryInput.value ? Number(salaryInput.value) : 0,
      workModes: [...form.querySelectorAll('[name="workMode"]:checked')].map(input => input.value)
    };
  }
  function filterJobs({ minSalary, workModes }) {
    return loadedJobs.filter(job =>
      (!minSalary || (job.salaryMin !== null && job.salaryMin >= minSalary)) &&
      (!workModes.length || workModes.includes(job.work_mode))
    );
  }

  async function load() {
    const seq = ++requestSeq;
    loading = true;
    loadError = '';
    total.textContent = 'Đang tải việc làm...';
    list.replaceChildren();
    pagination.replaceChildren();
    sidebar?.renderChips(appliedFilters);

    const { keyword, location, categoryId } = appliedFilters;
    try {
      const result = await jobs({ q: keyword, location, category_id: categoryId });
      if (seq !== requestSeq) return;
      loadedJobs = result;
    } catch (error) {
      if (seq !== requestSeq) return;
      loadedJobs = [];
      loadError = error.message;
    }
    loading = false;
    renderJobs();
  }
  function renderPagination(pageCount) {
    pagination.replaceChildren();
    if (pageCount <= 1) return;
    const addButton = (label, page, disabled, isActive = false) => {
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.textContent = label;
      btn.disabled = disabled;
      btn.classList.toggle('active', isActive);
      if (isActive) btn.setAttribute('aria-current', 'page');
      btn.addEventListener('click', () => {
        currentPage = page;
        renderJobs();
        document.querySelector('.listing-toolbar')?.scrollIntoView({behavior:'smooth',block:'start'});
      });
      pagination.append(btn);
    };
    addButton('‹ Trước', currentPage - 1, currentPage === 1);
    for (let i = 1; i <= pageCount; i++) addButton(String(i), i, false, i === currentPage);
    addButton('Tiếp ›', currentPage + 1, currentPage === pageCount);
  }
  function renderJobs() {
    if(loading)return;
    if(loadError){total.textContent=loadError;list.replaceChildren();pagination.replaceChildren();return;}
    const filters = appliedFilters || readFilters();
    let matches = filterJobs(filters);
    if (sort.value === 'oldest') matches = [...matches].reverse();
    else if (sort.value === 'title') matches = [...matches].sort((a,b) => a.title.localeCompare(b.title,'vi'));
    const pageCount = Math.ceil(matches.length / PAGE_SIZE);
    currentPage = Math.max(1, Math.min(currentPage, pageCount || 1));
    const start = (currentPage - 1) * PAGE_SIZE;
    list.replaceChildren(...matches.slice(start, start + PAGE_SIZE).map(job => jobCard(job, root)));
    total.textContent = matches.length ? `Hiển thị ${start + 1}–${Math.min(start + PAGE_SIZE, matches.length)} trong ${matches.length} việc làm` : 'Không có việc làm phù hợp';
    if (!matches.length) {
      const empty = document.createElement('p');
      empty.className = 'placeholder-notice';
      empty.textContent = 'Không có việc làm phù hợp. Hãy thử chọn lại bộ lọc hoặc nhấn “Xóa bộ lọc”.';
      list.append(empty);
    }
    renderPagination(pageCount);
  }

  // Chỉ áp dụng các điều kiện sau khi nhấn "Lọc việc làm".
  form.addEventListener('submit', event => {
    event.preventDefault();
    appliedFilters = readFilters();
    currentPage = 1;
    filterStatus.textContent = 'Đã áp dụng bộ lọc.';
    load();
  });
  sort.addEventListener('change', () => { currentPage = 1; renderJobs(); });
  document.querySelector('#clear-filters').addEventListener('click', () => {
    form.reset();
    keyword.value = '';
    locText.value = ''; category.value='';
    appliedFilters = readFilters();
    currentPage = 1;
    window.history.replaceState(null, '', window.location.pathname);
    filterStatus.textContent = 'Đã xóa bộ lọc.';
    load();
  });
  // Có thể đến trang Jobs từ thanh tìm kiếm ở Homepage qua query string.
  appliedFilters = readFilters();
  load();
}

const detail = document.querySelector('#detail-job');
const contactMap = document.querySelector('.map-demo');
if (contactMap) {
  const office = encodeURIComponent('19 North Road Piscataway, NJ 08854, USA');
  contactMap.innerHTML = `<iframe title="Bản đồ văn phòng Job Portal" loading="lazy" referrerpolicy="no-referrer-when-downgrade" style="width:100%;height:340px;border:0;border-radius:14px" src="https://maps.google.com/maps?q=${office}&z=14&output=embed"></iframe>`;
  contactMap.style.background = 'none';
}

async function renderJobDetail() {
  let currentJob;
  const id = new URLSearchParams(window.location.search).get('id');
  let job=null;let jobError='';try{job=await jobById(id);}catch(e){jobError=e.message;}
  const container = document.querySelector('.job-detail-grid');
  const notFound = document.querySelector('#job-not-found');
  if (!job) {
    container.hidden = true;
    notFound.hidden = false;notFound.querySelector('p').textContent=jobError;
    document.title = 'Không tìm thấy công việc — Job Portal';
  } else {
    currentJob = job;
    const content={description:job.description,experience:'Chưa cập nhật',responsibilities:[],skills:[]};
    document.title = `${job.title} — Job Portal`;
    detail.querySelector('.detail-job-title').textContent = job.title;
    detail.querySelector('.detail-job-company').textContent = job.company;
    detail.querySelector('.detail-job-meta').textContent = `${job.category} · ${job.type} · ${job.salary} · ${job.location}`;
    detail.querySelector('.job-card__time, .tag').textContent = job.time;
    document.querySelector('#job-description').textContent = content.description;
    for (const [id, items] of [['job-responsibilities',content.responsibilities],['job-skills',content.skills]]) {
      const ul = document.getElementById(id);
      ul.replaceChildren(...items.map(item => {
        const li = document.createElement('li'); li.textContent = item; return li;
      }));
    }
    const tags = document.getElementById('detail-tags');
    for (const label of [job.type,job.category]) {
      const tag = document.createElement('span'); tag.className='tag'; tag.textContent=label; tags.append(tag);
    }
    container.querySelector('.overview-title').textContent = job.title;
    document.querySelector('.overview-type').textContent = job.type;
    document.querySelector('.overview-category').textContent = job.category;
    document.querySelector('.overview-experience').textContent = content.experience;
    container.querySelector('.overview-location').textContent = job.location;
    container.querySelector('.overview-salary').textContent = job.salary;
    const mapBox = container.querySelector('.placeholder-image');
    if (mapBox) {
      const mapQuery = encodeURIComponent(job.location || 'Hà Nội, Việt Nam');
      mapBox.className = 'job-map';
      mapBox.style.height = 'auto';
      mapBox.style.marginTop = '15px';
      mapBox.innerHTML = `<iframe title="Bản đồ vị trí công việc" loading="lazy" referrerpolicy="no-referrer-when-downgrade" style="width:100%;height:180px;border:0;border-radius:8px" src="https://maps.google.com/maps?q=${mapQuery}&z=13&output=embed"></iframe><a href="https://www.google.com/maps/search/?api=1&query=${mapQuery}" target="_blank" rel="noopener noreferrer" style="display:block;margin-top:8px;text-align:center;color:var(--teal);font-size:13px">Mở vị trí trên Google Maps ↗</a>`;
    }
    document.querySelector('#apply-job-link').href = `apply.html?jobId=${encodeURIComponent(job.id)}`;
    const related = document.querySelector('#related-jobs');
    try {
      const others = await recentJobs(4, { category_id: job.category_id });
      related.replaceChildren(...others.filter(other => other.id !== job.id).slice(0, 3).map(other => jobCard(other, root)));
    } catch (error) {
      related.textContent = error.message;
    }
    if(job.job_status!=='open'){const link=document.querySelector('#apply-job-link');link.removeAttribute('href');link.textContent='Tin đã đóng';}

  }
  if (currentJob) {
    const categoryName = ({1: 'Công nghệ thông tin', 2: 'Kinh doanh / Bán hàng', 3: 'Marketing / Truyền thông', 4: 'Kế toán / Tài chính'})[currentJob?.category_id] || currentJob?.category;
    const categoryLabel = document.querySelector('.overview-category');
    if (categoryLabel) categoryLabel.textContent = categoryName || 'Chưa phân loại';
    const details = {
      'Công nghệ thông tin': {
        responsibilities: ['Phân tích yêu cầu và triển khai giải pháp kỹ thuật.', 'Viết code, kiểm thử và xử lý lỗi trong quá trình phát triển.', 'Phối hợp với Product, QA và các thành viên trong nhóm.', 'Cập nhật tài liệu kỹ thuật và báo cáo tiến độ công việc.'],
        skills: ['Python, JavaScript hoặc công nghệ phù hợp với vị trí.', 'Tư duy giải quyết vấn đề và đọc hiểu tài liệu kỹ thuật.', 'Sử dụng Git và quy trình phát triển phần mềm.', 'Kỹ năng làm việc nhóm và giao tiếp tốt.']
      },
      'Kinh doanh / Bán hàng': {
        responsibilities: ['Tìm kiếm và tư vấn khách hàng tiềm năng.', 'Theo dõi nhu cầu khách hàng và xây dựng giải pháp phù hợp.', 'Quản lý thông tin khách hàng trên hệ thống CRM.', 'Đạt chỉ tiêu doanh số và báo cáo kết quả định kỳ.'],
        skills: ['Kỹ năng giao tiếp và thuyết phục khách hàng.', 'Có khả năng xây dựng và duy trì quan hệ.', 'Chủ động, kiên trì và chịu được áp lực doanh số.', 'Biết sử dụng Excel hoặc công cụ quản lý khách hàng.']
      },
      'Marketing / Truyền thông': {
        responsibilities: ['Lập kế hoạch và triển khai nội dung cho các kênh truyền thông.', 'Theo dõi hiệu quả chiến dịch và đề xuất cải tiến.', 'Phối hợp với thiết kế, kinh doanh và đối tác bên ngoài.', 'Nghiên cứu xu hướng thị trường và hành vi khách hàng.'],
        skills: ['Viết nội dung rõ ràng, sáng tạo và đúng đối tượng.', 'Biết sử dụng mạng xã hội và các công cụ phân tích cơ bản.', 'Có tư duy hình ảnh, thương hiệu và trải nghiệm khách hàng.', 'Quản lý thời gian và nhiều nhiệm vụ cùng lúc.']
      },
      'Kế toán / Tài chính': {
        responsibilities: ['Ghi nhận, kiểm tra và đối chiếu các nghiệp vụ phát sinh.', 'Lập báo cáo và chuẩn bị hồ sơ theo quy định.', 'Theo dõi công nợ, chi phí và dòng tiền của doanh nghiệp.', 'Phối hợp với các phòng ban để xử lý số liệu chính xác.'],
        skills: ['Nắm vững nguyên tắc kế toán và quy trình kiểm soát chứng từ.', 'Sử dụng tốt Excel và phần mềm kế toán.', 'Cẩn thận, trung thực và bảo mật thông tin.', 'Có khả năng phân tích số liệu và làm việc đúng hạn.']
      }
    }[categoryName] || {
      responsibilities: ['Thực hiện công việc chuyên môn theo kế hoạch.', 'Phối hợp với các bộ phận liên quan.', 'Báo cáo tiến độ và xử lý các vấn đề phát sinh.', 'Đảm bảo chất lượng và thời hạn công việc.'],
      skills: ['Tư duy giải quyết vấn đề.', 'Kỹ năng giao tiếp và làm việc nhóm.', 'Chủ động học hỏi công cụ mới.', 'Quản lý thời gian tốt.']
    };
    for (const [id, items] of [['job-responsibilities', details.responsibilities], ['job-skills', details.skills]]) {
      const list = document.getElementById(id);
      if (list) list.replaceChildren(...items.map(item => { const li = document.createElement('li'); li.textContent = item; return li; }));
    }
  }
}

if (detail) renderJobDetail();

for (const form of document.querySelectorAll('.demo-form')) {
  form.addEventListener('submit', async event => {
    event.preventDefault();
    const fields = form.querySelectorAll('input, textarea');
    const status = form.querySelector('.form-status');
    const button = form.querySelector('button[type="submit"]');
    const onJobPage = Boolean(document.querySelector('#detail-job'));
    const values = onJobPage ? {
      sender_name: fields[0].value.trim(), sender_email: fields[1].value.trim(),
      sender_phone: fields[2].value.trim() || null, content: fields[3].value.trim(),
      job_id: Number(new URLSearchParams(location.search).get('id')),
    } : {
      sender_name: `${fields[0].value.trim()} ${fields[1].value.trim()}`.trim(),
      sender_email: fields[2].value.trim(), content: fields[3].value.trim(),
    };
    if (values.content.length < 10) { status.textContent = 'Nội dung cần ít nhất 10 ký tự.'; return; }
    button.disabled = true;
    status.textContent = 'Đang gửi lời nhắn…';
    try {
      await api('/messages', { method: 'POST', body: values });
      status.textContent = 'Đã gửi lời nhắn thành công.';
      form.reset();
    } catch (error) { status.textContent = error.message; }
    finally { button.disabled = false; }
  });
}
