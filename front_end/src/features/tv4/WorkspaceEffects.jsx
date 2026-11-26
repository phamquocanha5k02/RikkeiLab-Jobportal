import { useEffect, useId, useRef, useState } from 'react'
import { animate, motion, useMotionValue, useReducedMotion, useScroll, useSpring, useTransform } from 'framer-motion'
import { Link } from 'react-router-dom'

function acceptsPointer(event) {
  return event.pointerType === 'mouse' && matchMedia('(hover: hover) and (pointer: fine)').matches
}

export function MagneticButton({ children, ...props }) {
  return <button {...props} type="button">{children}</button>
}

export function SpotlightCard({ as: Tag = 'div', className, ...props }) {
  return <Tag {...props} className={className} />
}

export function AnimatedNumber({ value }) {
  const reduced = useReducedMotion()
  const count = useMotionValue(0)
  const whole = useTransform(count, number => Math.round(number))
  useEffect(() => {
    if (reduced) return
    const animation = animate(count, value, { duration: 0.38, ease: 'easeOut' })
    return () => animation.stop()
  }, [count, reduced, value])
  return <><span className="workspace-sr-only">{value}</span>
    <motion.span className="workspace-number" aria-hidden="true">{reduced ? value : whole}</motion.span></>
}

export function ProgressRing() {
  const reduced = useReducedMotion()
  const { scrollYProgress } = useScroll()
  if (reduced) return null
  return <svg className="workspace-progress" viewBox="0 0 24 24" aria-hidden="true">
    <circle cx="12" cy="12" r="9" stroke="currentColor" opacity=".25" />
    <motion.circle cx="12" cy="12" r="9" stroke="currentColor" strokeLinecap="round"
      transform="rotate(-90 12 12)" style={{ pathLength: scrollYProgress }} />
  </svg>
}

export function RevealRow({ index, children, ...props }) {
  const reduced = useReducedMotion()
  return <motion.li {...props}
    initial={reduced ? false : { opacity: 0, translate: '0px 12px' }}
    whileInView={{ opacity: 1, translate: '0px 0px' }}
    viewport={{ once: true, amount: 0.15 }}
    transition={{ duration: reduced ? 0 : 0.46, delay: reduced ? 0 : Math.min(index, 4) * 0.075, ease: [0.22, 1, 0.36, 1] }}
  >{children}</motion.li>
}

export function Confetti({ submitted }) {
  const reduced = useReducedMotion()
  const last = useRef(null)
  useEffect(() => {
    if (!submitted || reduced || submitted === last.current) return
    let stopped = false
    import('canvas-confetti').then(({ default: confetti }) => {
      if (stopped) return
      last.current = submitted
      const palette = getComputedStyle(document.documentElement)
      confetti({
        particleCount: 32, spread: 48, startVelocity: 22, ticks: 65,
        origin: { x: 0.5, y: 0.27 }, colors: ['--accent', '--accent-2', '--ink-dark'].map(token => palette.getPropertyValue(token).trim()),
        disableForReducedMotion: true,
      })
    }).catch(() => {})
    return () => { stopped = true }
  }, [reduced, submitted])
  return null
}

export function CommandPalette({ dialogRef, items }) {
  const title = useId()
  const [query, setQuery] = useState('')
  const options = items.filter(item => item.label.toLowerCase().includes(query.trim().toLowerCase()))
  useEffect(() => {
    const handleShortcut = event => {
      if (!(event.ctrlKey || event.metaKey) || event.key.toLowerCase() !== 'k' || event.defaultPrevented) return
      if (document.querySelector('dialog[open]')) return
      event.preventDefault()
      dialogRef.current?.showModal()
    }
    window.addEventListener('keydown', handleShortcut)
    return () => window.removeEventListener('keydown', handleShortcut)
  }, [dialogRef])

  return <dialog ref={dialogRef} className="workspace-palette" aria-labelledby={title} onClose={() => setQuery('')}>
    <div className="workspace-palette__header">
      <h2 id={title}>Đi tới mục</h2>
      <button type="button" onClick={() => dialogRef.current.close()}>Đóng</button>
    </div>
    <input aria-label="Tìm mục" value={query} onChange={event => setQuery(event.target.value)}
      placeholder="Nhập tên mục" autoFocus />
    {options.length ? <ul>{options.map(item => (
      <li key={item.path}><Link to={item.path} onClick={() => dialogRef.current.close()}>{item.label}</Link></li>
    ))}</ul> : <p>Không tìm thấy mục phù hợp.</p>}
  </dialog>
}
