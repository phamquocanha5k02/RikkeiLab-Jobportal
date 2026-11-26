'use client'

import { motion, useReducedMotion } from 'framer-motion'

const easing = [0.22, 1, 0.36, 1]
const caption = {
  hidden: {},
  shown: { transition: { delayChildren: 0.15, staggerChildren: 0.08 } },
}
const captionLine = {
  hidden: { opacity: 0, y: 14 },
  shown: { opacity: 1, y: 0, transition: { duration: 0.45, ease: easing } },
}

export default function AuthBackdrop() {
  const reduced = useReducedMotion()

  return (
    <aside className="auth-glass-scene" aria-label="Giới thiệu Job Portal">
      <div className="auth-editorial-grid-bg" aria-hidden="true">
        <svg viewBox="0 0 480 480" fill="none" className="auth-editorial-svg" aria-hidden="true">
          <rect x="40" y="40" width="400" height="400" rx="12" stroke="currentColor" strokeOpacity="0.14" strokeWidth="1" />
          <line x1="40" y1="160" x2="440" y2="160" stroke="currentColor" strokeOpacity="0.10" strokeWidth="1" />
          <line x1="40" y1="320" x2="440" y2="320" stroke="currentColor" strokeOpacity="0.10" strokeWidth="1" />
          <line x1="180" y1="40" x2="180" y2="440" stroke="currentColor" strokeOpacity="0.10" strokeWidth="1" />
          <circle cx="180" cy="160" r="5" fill="currentColor" />
          <circle cx="320" cy="320" r="4" stroke="currentColor" strokeOpacity="0.35" strokeWidth="1.5" />
        </svg>
      </div>

      <motion.div
        className="auth-glass-caption"
        variants={caption}
        initial={reduced ? false : 'hidden'}
        animate="shown"
      >
        <motion.p className="auth-editorial-eyebrow" variants={captionLine}>
          CỔNG TUYỂN DỤNG DOANH NGHIỆP
        </motion.p>
        <motion.h2 variants={captionLine}>
          Định hình hành trình <span className="editorial-serif">nghề nghiệp</span> bền vững
        </motion.h2>
        <motion.blockquote className="auth-editorial-quote" variants={captionLine}>
          “Công việc phù hợp không chỉ mang lại thu nhập, mà còn mở ra môi trường để năng lực của bạn được ghi nhận đúng mức.”
        </motion.blockquote>
        <motion.p className="auth-editorial-quote-author" variants={captionLine}>
          Job Portal — Kết nối ứng viên &amp; nhà tuyển dụng
        </motion.p>
      </motion.div>
    </aside>
  )
}
