export function CtaBanner() {
  const host = document.querySelector('[data-cta-banner]');
  if (!host) return;

  host.innerHTML = `
    <div class="container ed-cta-wrap">
      <div class="ed-cta-card">
        <div>
          <h2 id="portal-cta-title">Sẵn sàng cho bước tiến <em class="editorial-serif editorial-serif--bronze">tiếp theo?</em></h2>
          <p>Khám phá cơ hội nghề nghiệp minh bạch từ các doanh nghiệp uy tín hoặc đăng tin tuyển dụng để tiếp cận nhân sự phù hợp.</p>
          <div class="ed-cta-actions">
            <a class="btn ed-cta-btn-light" href="/candidate/pages/jobs.html">Tìm việc làm <span aria-hidden="true">→</span></a>
            <a class="btn ed-cta-btn-outline" href="/candidate/pages/register.html?role=employer">Đăng tin tuyển dụng</a>
          </div>
        </div>
        <ul class="ed-cta-benefits">
          <li class="ed-cta-benefit">
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" aria-hidden="true"><path d="M5 13l4 4L19 7"/></svg>
            <span>Thông tin tuyển dụng rõ ràng, mức lương và hình thức làm việc minh bạch.</span>
          </li>
          <li class="ed-cta-benefit">
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" aria-hidden="true"><path d="M12 6v6l4 2"/><circle cx="12" cy="12" r="9"/></svg>
            <span>Theo dõi tiến độ hồ sơ ứng tuyển theo từng giai đoạn xử lý.</span>
          </li>
          <li class="ed-cta-benefit">
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" aria-hidden="true"><rect x="3" y="5" width="18" height="14" rx="2"/><path d="M3 10h18"/></svg>
            <span>Không gian quản lý tin tuyển dụng và ứng viên tập trung cho doanh nghiệp.</span>
          </li>
        </ul>
      </div>
    </div>`;
}
