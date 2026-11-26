export function Header({ root = '.', active = 'home', signedIn = false, loginPage = '/candidate/pages/login.html' }) {
  const url = (path) => `${root}/${path}`;
  const navItems = [
    ['jobs', 'Việc làm', 'pages/jobs.html'],
    ['companies', 'Công ty', 'pages/jobs.html#companies'],
    ['categories', 'Ngành nghề', 'index.html#categories'],
    ['about', 'Về chúng tôi', 'pages/about.html'],
  ];

  const accountActions = signedIn
    ? `<a class="login-link" href="${loginPage}">Tài khoản</a><button class="btn btn--sm" id="logout" type="button">Đăng xuất</button>`
    : `<a class="login-link" href="${loginPage}">Đăng nhập</a><a class="btn btn--sm" href="${url('pages/register.html')}">Đăng ký ứng viên</a>`;

  return `
    <header class="site-header">
      <div class="container header-inner">
        <a class="brand" href="${url('index.html')}">
          <span class="portal-mark" aria-hidden="true">JP</span>
          <span>Job Portal</span>
        </a>
        <div class="main-nav-region">
          <nav id="main-nav" class="main-nav" aria-label="Điều hướng chính">
            ${navItems
              .map(
                ([key, label, path]) =>
                  `<a class="${active === key ? 'active' : ''}" ${active === key ? 'aria-current="page"' : ''} href="${url(path)}">${label}</a>`
              )
              .join('')}
            ${signedIn ? `<a class="mobile-account" href="${loginPage}">Tài khoản</a>` : `<a class="mobile-account" href="${loginPage}">Đăng nhập</a>`}
          </nav>
        </div>
        <div class="header-actions">${accountActions}</div>
        <button class="nav-toggle" type="button" aria-label="Mở menu điều hướng" aria-controls="main-nav" aria-expanded="false">
          <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" aria-hidden="true">
            <path d="M4 7h16M4 12h16M4 17h16"/>
          </svg>
        </button>
      </div>
    </header>
  `;
}
