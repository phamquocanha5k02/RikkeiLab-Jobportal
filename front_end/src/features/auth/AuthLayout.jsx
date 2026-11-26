'use client'

import { useEffect, useState } from 'react'
import { motion, useReducedMotion } from 'framer-motion'
import { Footer as footerMarkup, handleNewsletter } from '../../../candidate/js/components/footer.js'
import { request } from '../../services/api.js'
import { getToken, loginPage, readSession, signIn } from '../../services/session.js'
import AuthBackdrop from './AuthBackdrop.jsx'
import '../../../candidate/css/editorial.css'
import './auth-glass.css'

const easing = [0.22, 1, 0.36, 1]

function Footer() {
  return <div id="site-footer" onSubmit={handleNewsletter} dangerouslySetInnerHTML={{ __html: footerMarkup() }} />
}

function GlassCard({ children }) {
  const reduced = useReducedMotion()
  return <motion.section className="auth-glass-card portal-glass-dark" aria-labelledby="auth-title"
    initial={reduced ? false : { opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }}
    transition={{ duration: reduced ? 0 : 0.4, ease: easing }}>
    {children}
  </motion.section>
}

function TextField({ id, label, error, hint, action, ...inputProps }) {
  return <div className="auth-glass-field" data-invalid={error ? 'true' : undefined}>
    <label htmlFor={id}>{label}</label>
    <div className="auth-glass-input">
      <input {...inputProps} id={id} name={id} required
        aria-invalid={error ? 'true' : undefined} aria-describedby={hint ? `${id}-hint ${id}-error` : `${id}-error`} />
      {action}
    </div>
    {hint && <p className="auth-glass-hint" id={`${id}-hint`}>{hint}</p>}
    <p className="auth-glass-error" id={`${id}-error`} aria-live="polite">{error}</p>
  </div>
}

function PasswordField(props) {
  const [visible, setVisible] = useState(false)
  return <TextField {...props} type={visible ? 'text' : 'password'} action={
    <button type="button" className="auth-glass-reveal" aria-label={`Hiển thị ${props.label.toLowerCase()}`}
      aria-controls={props.id} aria-pressed={visible} onClick={() => setVisible(value => !value)}>
      {visible ? 'Ẩn' : 'Hiện'}
    </button>
  } />
}

function MintButton({ busy, children }) {
  const reduced = useReducedMotion()
  return <motion.button className="auth-mint-button portal-mint-button" type="submit" disabled={busy}
    whileHover={reduced || busy ? undefined : { y: -1 }} whileTap={reduced || busy ? undefined : { scale: 0.98 }}>
    <span>{children}</span>
    {busy ? <span className="auth-spinner" aria-hidden="true" /> : <span aria-hidden="true">↗</span>}
  </motion.button>
}

export default function AuthLayout({ register = false }) {
  const [busy, setBusy] = useState('')
  const [signedOut, setSignedOut] = useState(false)
  const [feedback, setFeedback] = useState(null)
  const [errors, setErrors] = useState({})
  const [attempt, setAttempt] = useState(0)
  const [registerRole, setRegisterRole] = useState('candidate')
  const prefix = register ? 'register' : 'login'

  useEffect(() => {
    if (register && new URLSearchParams(location.search).get('role') === 'employer') setRegisterRole('employer')
  }, [register])

  useEffect(() => {
    if (register) return
    if (!getToken()) {
      setSignedOut(new URLSearchParams(location.search).get('loggedOut') === '1')
      return
    }
    const controller = new AbortController()
    setBusy('Đang kiểm tra phiên…')
    readSession(AbortSignal.any([controller.signal, AbortSignal.timeout(15000)]))
      .then(session => {
        if (controller.signal.aborted) return
        if (session) location.replace(session.home)
        else setBusy('')
      })
      .catch(error => {
        if (controller.signal.aborted) return
        setFeedback({ error: true, text: error.message })
        setBusy('')
      })
    return () => controller.abort()
  }, [register])

  function onInput(event) {
    const id = event.target.id
    if (errors[id]) setErrors(current => ({ ...current, [id]: '' }))
    if (feedback) setFeedback(null)
  }

  async function submit(event) {
    event.preventDefault()
    if (busy) return
    const form = event.currentTarget
    const data = new FormData(form)
    const email = data.get(`${prefix}-email`).trim()
    const password = data.get(`${prefix}-password`)
    const found = {}

    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email) || email.length > 100) found[`${prefix}-email`] = 'Vui lòng nhập địa chỉ email hợp lệ.'
    if (!password || (register && (password.length < 8 || password.length > 128))) {
      found[`${prefix}-password`] = register ? 'Mật khẩu cần từ 8 đến 128 ký tự.' : 'Vui lòng nhập mật khẩu.'
    }
    const name = register ? String(data.get('register-name') || '').trim() : ''
    if (register) {
      if (!name) found['register-name'] = registerRole === 'employer' ? 'Vui lòng nhập tên công ty.' : 'Vui lòng nhập họ tên.'
      if (!data.get('register-confirm') || data.get('register-confirm') !== password) found['register-confirm'] = 'Mật khẩu nhập lại chưa trùng khớp.'
      if (!data.has('register-agree')) found['register-agree'] = 'Vui lòng xác nhận trước khi đăng ký.'
    }

    setErrors(found)
    setFeedback(null)
    if (Object.keys(found).length) {
      setAttempt(value => value + 1)
      requestAnimationFrame(() => form.querySelector('[aria-invalid="true"]')?.focus())
      return
    }

    setBusy(register ? 'Đang đăng ký…' : 'Đang đăng nhập…')
    try {
      if (!register) {
        location.replace(await signIn(email, password))
        return
      }
      await request('/auth/register', {
        method: 'POST', signal: AbortSignal.timeout(15000),
        data: registerRole === 'employer'
          ? { email, password, role: 'employer', company_name: name }
          : { email, password, role: 'candidate', full_name: name },
      })
      form.reset()
      setFeedback({ text: 'Đăng ký thành công. Hãy đăng nhập.' })
    } catch (error) {
      setFeedback({ error: true, text: error.message })
    }
    setBusy('')
  }

  return <div className="auth-glass-page" data-page="auth" lang="vi">
    <header className="auth-glass-header" id="site-header">
      <a className="brand auth-glass-brand" href="/candidate/index.html"><span className="portal-mark" aria-hidden="true">JP</span> Job Portal</a>
      <a href="/candidate/pages/jobs.html">Tìm việc làm <span aria-hidden="true">↗</span></a>
    </header>
    <main className={`auth-glass-layout${register ? ' auth-glass-layout--register' : ''}`}>
      <AuthBackdrop />
      <div className="auth-glass-form-region">
        <GlassCard>
          <div className="auth-glass-card-heading">
            <p className="portal-eyebrow">{register ? (registerRole === 'employer' ? 'Tài khoản nhà tuyển dụng' : 'Tài khoản ứng viên') : 'Xác thực tài khoản'}</p>
          </div>
          <h1 id="auth-title">{register ? 'Tạo tài khoản' : 'Đăng nhập'}</h1>
          <p className="auth-glass-intro">{register ? (registerRole === 'employer' ? 'Tạo tài khoản doanh nghiệp để đăng tin và quản lý ứng viên.' : 'Tạo hồ sơ ứng viên để tìm việc và theo dõi đơn ứng tuyển.') : 'Dùng email và mật khẩu. Job Portal sẽ mở khu vực theo vai trò của bạn.'}</p>
          {signedOut && <p id="signed-out" className="auth-glass-feedback" role="status">Bạn đã đăng xuất khỏi Job Portal.</p>}
          <form id={`${prefix}-form`} noValidate aria-busy={Boolean(busy)}
            onInput={onInput} onChange={onInput} onSubmit={submit}
            className={attempt % 2 ? 'auth-shake-odd' : 'auth-shake-even'}>
            {register && <div className="auth-glass-field">
              <label htmlFor="register-role">Bạn đăng ký với vai trò</label>
              <select id="register-role" name="register-role" value={registerRole} onChange={event => { setRegisterRole(event.target.value); setErrors({}) }}>
                <option value="candidate">Ứng viên</option>
                <option value="employer">Nhà tuyển dụng</option>
              </select>
            </div>}
            {register && <TextField id="register-name" label={registerRole === 'employer' ? 'Tên công ty' : 'Họ và tên'} autoComplete={registerRole === 'employer' ? 'organization' : 'name'} maxLength={registerRole === 'employer' ? 200 : 150} error={errors['register-name']} />}
            <TextField id={`${prefix}-email`} label="Email" type="email" autoComplete="username"
              maxLength={100} placeholder="tenban@example.com" error={errors[`${prefix}-email`]} />
            <div className={register ? 'auth-glass-password-pair' : undefined}>
              <PasswordField id={`${prefix}-password`} label="Mật khẩu" autoComplete={register ? 'new-password' : 'current-password'}
                hint={register ? 'Từ 8 đến 128 ký tự.' : undefined} error={errors[`${prefix}-password`]} />
              {register && <PasswordField id="register-confirm" label="Nhập lại mật khẩu" autoComplete="new-password" error={errors['register-confirm']} />}
            </div>
            {register && <>
              <div className="auth-glass-agreement">
                <input id="register-agree" name="register-agree" type="checkbox" required
                  aria-invalid={errors['register-agree'] ? 'true' : undefined} aria-describedby="register-agree-error" />
                <label htmlFor="register-agree">Tôi xác nhận thông tin đã cung cấp là chính xác và đồng ý sử dụng nền tảng.</label>
              </div>
              <p className="auth-glass-error" id="register-agree-error" aria-live="polite">{errors['register-agree']}</p>
            </>}
            <MintButton busy={Boolean(busy)}>{busy || (register ? 'Đăng ký tài khoản' : 'Đăng nhập')}</MintButton>
            <div id="auth-status" className={feedback ? 'auth-glass-feedback' : undefined} role="status" data-error={feedback?.error ? 'true' : undefined}>{feedback?.text}</div>
          </form>
          <p className="auth-glass-switch">{register ? 'Đã có tài khoản? ' : 'Chưa có tài khoản? '}
            <a href={register ? loginPage : '/candidate/pages/register.html'}>{register ? 'Đăng nhập' : 'Đăng ký tài khoản'}</a>
          </p>
        </GlassCard>
      </div>
    </main>
    <Footer />
  </div>
}
