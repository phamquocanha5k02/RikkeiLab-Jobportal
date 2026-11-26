import '../src/styles.css'
import '../candidate/css/palette.css'
import '../candidate/css/transitions.css'
import '../src/editorial.css'
import './utilities.css'

export const metadata = {
  title: 'Job Portal — Nền tảng kết nối việc làm',
  description: 'Nền tảng kết nối ứng viên và nhà tuyển dụng theo chuẩn mực chuyên nghiệp.',
}

export default function RootLayout({ children }) {
  return (
    <html lang="vi">
      <head>
        <link rel="preconnect" href="https://fonts.googleapis.com" />
        <link rel="preconnect" href="https://fonts.gstatic.com" crossOrigin="anonymous" />
        <link
          rel="stylesheet"
          href="https://fonts.googleapis.com/css2?family=Be+Vietnam+Pro:wght@400;500;600;700&family=Instrument+Serif:ital@0;1&display=swap"
        />
      </head>
      <body>{children}</body>
    </html>
  )
}
