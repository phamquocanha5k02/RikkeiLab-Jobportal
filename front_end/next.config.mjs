const backend = (process.env.JOB_PORTAL_API_URL || process.env.VITE_API_BASE_URL || 'http://localhost:8000/api/v1').replace(/\/$/, '')
const backendOrigin = new URL(backend).origin
const pages = ['about', 'applications', 'apply', 'contact', 'cv', 'job-detail', 'jobs', 'login', 'profile', 'register']

export default {
  async redirects() {
    return [
      { source: '/', destination: '/candidate/index.html', permanent: false },
      { source: '/candidate', destination: '/candidate/index.html', permanent: false },
      { source: '/login', destination: '/candidate/pages/login.html', permanent: false },
      ...pages.map(page => ({
        source: `/candidate/${page}`,
        destination: `/candidate/pages/${page}.html`,
        permanent: false,
      })),
    ]
  },
  async rewrites() {
    return [
      { source: '/api/v1/:path*', destination: `${backend}/:path*` },
      { source: '/docs', destination: `${backendOrigin}/docs` },
      { source: '/redoc', destination: `${backendOrigin}/redoc` },
      { source: '/openapi.json', destination: `${backendOrigin}/openapi.json` },
    ]
  },
  outputFileTracingIncludes: {
    '/candidate/**': ['./candidate/index.html', './candidate/pages/*.html', './candidate/css/*.css', './candidate/js/**/*.js'],
    '/src/services/**': ['./src/services/*.js'],
    '/typeface/**': ['./node_modules/@fontsource-variable/manrope/files/*-wght-normal.woff2'],
  },
}
