export function Footer(base = '/candidate/') {
  return `<footer class="site-footer portal-footer">
  <div class="container footer-shell">
    <div class="portal-footer-brand">
      <a class="brand" href="${base}index.html"><span class="portal-mark" aria-hidden="true">JP</span><span>Job Portal</span></a>
      <p>Kết nối ứng viên với cơ hội phù hợp và doanh nghiệp uy tín.</p>
    </div>
    <div class="footer-grid">
      <div><h3>Job Portal</h3><ul>
        <li><a href="${base}pages/about.html">Về chúng tôi</a></li>
        <li><a href="${base}pages/jobs.html">Tìm việc làm</a></li>
        <li><a href="${base}pages/contact.html">Liên hệ</a></li>
      </ul></div>
      <div><h3>Ngành nghề</h3><ul>
        <li><a href="${base}pages/jobs.html">Công nghệ thông tin</a></li>
        <li><a href="${base}pages/jobs.html">Tài chính &amp; Ngân hàng</a></li>
        <li><a href="${base}pages/jobs.html">Thương mại &amp; Vận hành</a></li>
        <li><a href="${base}pages/jobs.html">Giáo dục &amp; Đào tạo</a></li>
        <li><a href="${base}pages/jobs.html">Thiết kế &amp; Sáng tạo</a></li>
      </ul></div>
      <div><h3>Tài khoản</h3><ul>
        <li><a href="${base}pages/login.html">Đăng nhập</a></li>
        <li><a href="${base}pages/register.html">Đăng ký ứng viên</a></li>
        <li><a href="${base}pages/register.html?role=employer">Đăng ký nhà tuyển dụng</a></li>
        <li><a href="${base}pages/profile.html">Hồ sơ ứng viên</a></li>
        <li><a href="${base}pages/applications.html">Lịch sử ứng tuyển</a></li>
      </ul></div>
      <div class="portal-newsletter"><h3>Bản tin</h3>
        <p>Nhận thông tin về cơ hội việc làm mới mỗi tuần.</p>
        <form class="newsletter-form" id="newsletter-form">
          <label class="sr-only" for="newsletter-email">Địa chỉ email</label>
          <input id="newsletter-email" type="email" placeholder="Địa chỉ email" required>
          <button class="btn" type="submit">Đăng ký</button>
          <span id="newsletter-message" class="footer-message" role="status" aria-live="polite"></span>
        </form>
      </div>
    </div>
    <div class="footer-bottom">
      <span>© Job Portal 2026</span>
      <div><a href="${base}pages/about.html">Chính sách bảo mật</a><a href="${base}pages/about.html">Điều khoản sử dụng</a></div>
    </div>
  </div>
</footer>`;
}

export function handleNewsletter(event) {
  if (event.target.id !== 'newsletter-form') return;
  event.preventDefault();
  event.target.querySelector('#newsletter-message').textContent = 'Đã ghi nhận đăng ký bản tin.';
}
