import { useCallback, useEffect, useRef, useState } from 'react'
import { Link, NavLink, Navigate, Route, Routes, useLocation, useNavigate, useParams } from 'react-router-dom'
import { AnimatePresence, motion, useIsPresent, useMotionValueEvent, useReducedMotion, useScroll } from 'framer-motion'
import { Badge, Confirm, Heading, Notice } from '../tv4-preview/ui'
import '../tv4-preview/preview.css'
import './workspace.css'
import './employer-jobs.css'
import { request } from '../../services/api.js'
import { clearToken, loginPage, readSession, signedOutPage, signOut } from '../../services/session.js'
import { useTheme } from './useTheme.js'
import { AnimatedNumber, CommandPalette, MagneticButton, RevealRow, SpotlightCard } from './WorkspaceEffects.jsx'
import { statusLabel } from '../../status.js'

const pageSize = 20
const applicationStatuses = ['submitted', 'reviewing', 'accepted', 'rejected']
const statusLabels = { pending: 'Chờ duyệt', approved: 'Đã duyệt', rejected: 'Từ chối', open: 'Đang tuyển', closed: 'Đã đóng' }
const titleCase = value => statusLabels[value] || value
const headerIcons = {
  search: 'M15.5 15.5 21 21M17 10.5a6.5 6.5 0 1 1-13 0 6.5 6.5 0 0 1 13 0Z',
  moon: 'M20.8 13.1A8.8 8.8 0 0 1 10.9 3.2a8.9 8.9 0 1 0 9.9 9.9Z',
  sun: 'M12 3v2m0 14v2M3 12h2m14 0h2M5.6 5.6 7 7m10 10 1.4 1.4m0-12.8L17 7M7 17l-1.4 1.4M16 12a4 4 0 1 1-8 0 4 4 0 0 1 8 0Z',
  logout: 'M10 4H5v16h5m4-12 4 4-4 4m-5-4h9',
  menu: 'M4 7h16M4 12h16M4 17h16',
  close: 'm6 6 12 12M18 6 6 18',
}

function HeaderIcon({ name }) {
  return <svg viewBox="0 0 24 24" aria-hidden="true" focusable="false" fill="none"
    stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round">
    <path d={headerIcons[name]} />
  </svg>
}

function useAction() {
  const busy = useRef(false)
  const [pending, setPending] = useState(false)
  const [message, setMessage] = useState(null)
  async function run(action) {
    if (busy.current) return
    busy.current = true
    setPending(true)
    setMessage(null)
    try {
      const text = await action()
      if (text) setMessage({ text })
    } catch (error) {
      setMessage({ error: true, text: error.message })
    } finally {
      busy.current = false
      setPending(false)
    }
  }
  return { pending, message, run }
}

function useList(api, path) {
  const [revision, setRevision] = useState(0)
  const [result, setResult] = useState(null)
  useEffect(() => {
    const controller = new AbortController()
    api(path, { signal: controller.signal })
      .then(items => {
        if (!controller.signal.aborted) setResult({ path, revision, items })
      })
      .catch(error => {
        if (!controller.signal.aborted) setResult({ path, revision, error: error.message })
      })
    return () => controller.abort()
  }, [api, path, revision])
  return {
    result: result?.path === path && result.revision === revision ? result : null,
    reload: () => setRevision(current => current + 1),
    replace: item => setResult(current => current?.items
      ? { ...current, items: current.items.map(row => row.id === item.id ? item : row) }
      : current),
  }
}

function Feedback({ action }) {
  return <Notice error={action.message?.error}>{action.message?.text}</Notice>
}

function ListFeedback({ list }) {
  if (!list.result) return <div className="tv-list-loading" role="status">
    <p>Đang tải…</p>
    <div className="tv-list-placeholder" aria-hidden="true">
      <span /><span /><span />
    </div>
  </div>
  if (list.result.error) return <>
    <Notice error>{list.result.error}</Notice>
    <button type="button" onClick={list.reload}>Thử lại</button>
  </>
  return null
}

function WorkspaceTransition({ children, cinematic }) {
  const reduceMotion = useReducedMotion()
  const isPresent = useIsPresent()
  return <motion.div
    inert={!isPresent}
    initial={reduceMotion ? false : { opacity: 0, y: cinematic ? 16 : 8 }}
    animate={{ opacity: 1, y: 0 }}
    exit={reduceMotion ? { opacity: 1, y: 0 } : { opacity: 0, y: -4 }}
    transition={{ duration: reduceMotion ? 0 : 0.2, ease: [0.22, 1, 0.36, 1] }}
  >
    {children}
  </motion.div>
}

function MobileMenu({ children }) {
  const reduced = useReducedMotion()
  const isPresent = useIsPresent()
  return <motion.div
    id="tv4-live-menu"
    className="tv-live-menu tv-live-drawer"
    inert={!isPresent}
    initial={reduced ? false : { x: '100%', opacity: 0 }}
    animate={{ x: '0%', opacity: 1 }}
    exit={reduced ? { opacity: 1 } : { x: '100%', opacity: 0 }}
    transition={{ duration: reduced ? 0 : 0.35, ease: [0.22, 1, 0.36, 1] }}
  >{children}</motion.div>
}

function Screen({ title, children, action }) {
  return <><Heading title={title} action={action} /><div className="tv-wrap tv-content">{children}</div></>
}

function ActionLink({ to, children, primary }) {
  return <Link className={primary ? 'tv-button tv-primary' : 'tv-button'} to={to}>{children}</Link>
}

function MyJobs({ api }) {
  const { state } = useLocation()
  const [page, setPage] = useState(0)
  const [selected, setSelected] = useState(null)
  const list = useList(api, '/employer/jobs?limit=' + pageSize + '&offset=' + page * pageSize)
  const action = useAction()
  const jobs = list.result?.items
  return <div className="tv-employer-jobs"><Screen title="Việc làm của tôi" action={<ActionLink to="/employer/jobs/new" primary>Đăng tin tuyển dụng</ActionLink>}>
    {!action.message && <Notice>{state?.notice}</Notice>}
    <Feedback action={action} />
    <ListFeedback list={list} />
    {jobs?.length === 0 && <p className="tv-empty">Trang này chưa có tin tuyển dụng.</p>}
    {jobs && <ul className="tv-list">{jobs.map((job, index) => {
      const moderation = job.approval_status
      const availability = job.job_status
      return <RevealRow className="tv-row" key={job.id} index={index} data-availability={availability}>
        <div><h3>{job.title}</h3><p>{job.location} · Mã tin {job.id}</p>
          {job.rejection_reason && <p className="tv-message">{job.rejection_reason}</p>}</div>
        <div className="tv-actions"><Badge tone={moderation === 'approved' ? 'active' : moderation}>{titleCase(moderation)}</Badge>
          <Badge tone={availability === 'open' ? 'open' : 'closed'}>{titleCase(availability)}</Badge></div>
        <div className="tv-actions tv-live-job-actions">
          <ActionLink to={'/employer/jobs/' + job.id + '/applications'}>Xem ứng viên</ActionLink>
          <ActionLink to={'/employer/jobs/' + job.id + '/edit'}>Sửa tin</ActionLink>
          {(availability === 'open' || moderation === 'approved') && <button type="button" disabled={action.pending}
            onClick={() => setSelected(job)}>{availability === 'open' ? 'Đóng tin' : 'Mở lại tin'}</button>}
        </div>
      </RevealRow>
    })}</ul>}
    {(page > 0 || jobs?.length === pageSize) && <div className="tv-actions">
      <button type="button" disabled={!page || action.pending} onClick={() => setPage(page - 1)}>Trang trước</button>
      <span>Trang <AnimatedNumber value={page + 1} /></span>
      <button type="button" disabled={jobs?.length !== pageSize || action.pending} onClick={() => setPage(page + 1)}>Trang sau</button>
    </div>}
    {selected && <Confirm title={selected.job_status === 'open' ? 'Đóng tin tuyển dụng này?' : 'Mở lại tin tuyển dụng này?'}
      description={selected.title + ' · Mã tin ' + selected.id}
      label={selected.job_status === 'open' ? 'Đóng tin' : 'Mở lại tin'}
      onCancel={() => setSelected(null)} onConfirm={() => {
        const job = selected
        const job_status = job.job_status === 'open' ? 'closed' : 'open'
        setSelected(null)
        action.run(async () => {
          list.replace(await api('/jobs/' + job.id + '/status', { method: 'PATCH', data: { job_status } }))
          return job_status === 'closed' ? 'Đã đóng tin tuyển dụng.' : 'Đã mở lại tin tuyển dụng.'
        })
      }} />}
  </Screen></div>
}

function JobFields({ job, api }) {
  const action = useAction()
  const navigate = useNavigate()
  return <SpotlightCard as="form" className="tv-form" onSubmit={event => {
    event.preventDefault()
    const values = new FormData(event.currentTarget)
    const data = { title: values.get('title').trim(), description: values.get('description').trim() }
    if (!job) {
      data.location = values.get('location').trim()
      for (const field of ['salary_min', 'salary_max', 'deadline']) data[field] = values.get(field) || null
    }
    action.run(async () => {
      if (job && data.title === job.title && data.description === job.description) throw new Error('Hãy thay đổi tiêu đề hoặc mô tả trước khi lưu.')
      const saved = await api(job ? '/jobs/' + job.id : '/employer/jobs', { method: job ? 'PATCH' : 'POST', data })
      navigate('/employer/jobs', { replace: true, state: { notice: 'Tin ' + saved.id + ' đã được gửi để xét duyệt.', created: !job } })
    })
  }}>
    <fieldset className="tv-grid" disabled={action.pending}>
      <label className="tv-field tv-wide">Tên vị trí <input name="title" defaultValue={job?.title} minLength={3} maxLength={200} required /></label>
      <label className="tv-field tv-wide">Mô tả công việc <textarea name="description" defaultValue={job?.description} minLength={10} required rows={6} /></label>
      {!job && <>
        <label className="tv-field">Địa điểm <input name="location" maxLength={200} required /></label>
        <label className="tv-field">Hạn ứng tuyển <input name="deadline" type="date" /></label>
        <label className="tv-field">Lương tối thiểu (VND) <input name="salary_min" type="number" min="0" step="0.01" /></label>
        <label className="tv-field">Lương tối đa (VND) <input name="salary_max" type="number" min="0" step="0.01" /></label>
      </>}
    </fieldset>
    {job && <p>Sau khi lưu, tin sẽ được gửi lại để xét duyệt. Trạng thái mở hoặc đóng của tin vẫn được giữ nguyên.</p>}
    <Feedback action={action} />
    <button className="tv-primary" disabled={action.pending}>{action.pending ? 'Đang gửi…' : 'Gửi xét duyệt'}</button>
  </SpotlightCard>
}

function EditJob({ api }) {
  const { id } = useParams()
  return <Screen title="Sửa tin tuyển dụng" action={<ActionLink to="/employer/jobs">Về danh sách tin</ActionLink>}>
    {/^[1-9][0-9]*$/.test(id) ? <OwnedJobEditor key={id} api={api} id={id} /> : <Notice error>Mã tin không hợp lệ.</Notice>}
  </Screen>
}

function OwnedJobEditor({ api, id }) {
  // The public detail endpoint hides pending jobs. The employer list includes all owned jobs.
  const [result, setResult] = useState(null)
  const [attempt, setAttempt] = useState(0)
  useEffect(() => {
    const controller = new AbortController()
    async function load() {
      for (let offset = 0; !controller.signal.aborted; offset += 100) {
        const jobs = await api('/employer/jobs?limit=100&offset=' + offset, { signal: controller.signal })
        const job = jobs.find(item => String(item.id) === id)
        if (job || jobs.length < 100) return job
      }
    }
    load().then(job => {
      if (!controller.signal.aborted) setResult({ job })
    }).catch(error => {
      if (!controller.signal.aborted) setResult({ error: error.message })
    })
    return () => controller.abort()
  }, [api, id, attempt])
  if (!result) return <p role="status">Đang tải tin tuyển dụng…</p>
  if (result.error) return <><Notice error>{result.error}</Notice><button onClick={() => {
    setResult(null)
    setAttempt(current => current + 1)
  }}>Thử lại</button></>
  return result.job ? <JobFields job={result.job} api={api} /> : <Notice error>Không tìm thấy tin trong danh sách của bạn.</Notice>
}

function Applicants({ api }) {
  const { id } = useParams()
  if (!/^[1-9][0-9]*$/.test(id)) return <Unavailable title="Ứng viên đã nộp">Mã tin không hợp lệ.</Unavailable>
  return <ApplicantList key={id} api={api} id={id} />
}

function ApplicantList({ api, id }) {
  const path = '/employer/jobs/' + id + '/applications'
  const list = useList(api, path)
  const action = useAction()
  return <Screen title={'Ứng viên đã nộp · Tin ' + id} action={<div className="tv-actions"><ActionLink to={'/employer/jobs/' + id + '/messages'}>Lời nhắn</ActionLink><ActionLink to="/employer/jobs">Về danh sách tin</ActionLink></div>}>
    <Feedback action={action} />
    <ListFeedback list={list} />
    {list.result?.items?.length === 0 && <p className="tv-empty">Tin này chưa có đơn ứng tuyển.</p>}
    <ul className="tv-list">{list.result?.items?.map((item, index) => <RevealRow className="tv-row tv-applicant-row" key={item.id} index={index}>
      <div><h3>{item.candidate_name || 'Ứng viên ' + item.candidate_id}</h3>
        <p>{new Date(item.applied_at).toLocaleDateString('vi-VN')}</p>
        {item.cover_letter && <p className="tv-message">{item.cover_letter}</p>}</div>
      <label className="tv-field">Trạng thái đơn
        <select value={item.status} disabled={action.pending} onChange={event => {
          const status = event.target.value
          action.run(async () => {
            list.replace(await api(path + '/' + item.id, { method: 'PATCH', data: { status } }))
            return 'Đã cập nhật trạng thái đơn.'
          })
        }}>
          {applicationStatuses.map(status => <option key={status} disabled={status === 'submitted'} value={status}>{statusLabel(status)}</option>)}
        </select>
      </label>
      <button type="button" disabled={action.pending || !item.cv_url} title={item.cv_url ? 'Tải CV' : 'Ứng viên chưa đính kèm CV'} onClick={() => action.run(async () => {
        const file = await api(path + '/' + item.id + '/cv', { file: true })
        const url = URL.createObjectURL(file)
        const link = document.createElement('a')
        link.href = url
        const extension = file.type === 'application/vnd.openxmlformats-officedocument.wordprocessingml.document'
          ? 'docx'
          : 'pdf'
        link.download = 'application-' + item.id + '-cv.' + extension
        link.click()
        setTimeout(() => URL.revokeObjectURL(url), 30000)
        return 'Đang tải CV xuống.'
      })}>{item.cv_url ? 'Tải CV' : 'Chưa có CV'}</button>
    </RevealRow>)}</ul>
  </Screen>
}

function Moderation({ api }) {
  const action = useAction()
  const [page, setPage] = useState(0)
  const list = useList(api, '/admin/jobs?limit=' + pageSize + '&offset=' + page * pageSize)
  const [selected, setSelected] = useState(null)
  const [decision, setDecision] = useState('approve')
  return <Screen title="Duyệt tin tuyển dụng">
    <p>Danh sách tin đang chờ duyệt. Đọc nội dung trước khi quyết định.</p>
    <ListFeedback list={list} />
    {list.result?.items?.length === 0 && <p className="tv-empty">Không có tin chờ duyệt trên trang này.</p>}
    <ul className="tv-list">{list.result?.items?.map((job, index) => <RevealRow className="tv-row" key={job.id} index={index}>
      <div><h3>{job.title}</h3><p>{job.company_name || 'Doanh nghiệp'} · {job.location} · Mã tin {job.id}</p>
        <p className="tv-message">{job.description}</p></div>
      <Badge>{titleCase(job.approval_status)}</Badge>
      <div className="tv-actions">
        <button type="button" disabled={action.pending} onClick={() => setSelected({ id: job.id, decision: 'approve', title: job.title })}>Duyệt</button>
        <button type="button" disabled={action.pending} onClick={() => {
          document.getElementById('moderation-id').value = job.id
          setDecision('reject')
          document.getElementById('moderation-form').scrollIntoView({ behavior: 'smooth', block: 'center' })
        }}>Từ chối…</button>
      </div>
    </RevealRow>)}</ul>
    {list.result?.items?.length === pageSize && <button type="button" onClick={() => setPage(value => value + 1)}>Trang tiếp →</button>}
    {page > 0 && <button type="button" onClick={() => setPage(value => value - 1)}>← Trang trước</button>}
    <form className="tv-form" onSubmit={event => {
      event.preventDefault()
      const fields = new FormData(event.currentTarget)
      const reason = String(fields.get('reason') || '').trim()
      if (decision === 'reject' && reason.length < 5) {
        action.run(() => { throw new Error('Lý do từ chối cần ít nhất 5 ký tự.') })
        return
      }
      setSelected({ id: fields.get('id'), decision, reason })
    }} id="moderation-form">
      <fieldset className="tv-grid" disabled={action.pending}>
        <label className="tv-field">Mã tin <input id="moderation-id" name="id" type="text" inputMode="numeric" pattern="[1-9][0-9]*" required /></label>
        <label className="tv-field">Quyết định <select value={decision} onChange={event => setDecision(event.target.value)}>
          <option value="approve">Duyệt</option><option value="reject">Từ chối</option>
        </select></label>
        {decision === 'reject' && <label className="tv-field tv-wide">Lý do từ chối <textarea name="reason" minLength={5} maxLength={1000} required /></label>}
      </fieldset>
      <Feedback action={action} />
      <button className="tv-primary" disabled={action.pending}>{action.pending ? 'Đang gửi…' : 'Xác nhận quyết định'}</button>
    </form>
    {selected && <Confirm title={(selected.decision === 'reject' ? 'Từ chối' : 'Duyệt') + ' tin ' + selected.id + '?'}
      description={selected.decision === 'reject' ? 'Lý do: ' + selected.reason : 'Tin đang mở sẽ hiển thị cho ứng viên.'}
      label={selected.decision === 'reject' ? 'Từ chối tin' : 'Duyệt tin'} onCancel={() => setSelected(null)} onConfirm={() => {
        const { id, decision, reason } = selected
        setSelected(null)
        action.run(async () => {
          const job = await api('/admin/jobs/' + id + '/' + decision, { method: 'PATCH', data: decision === 'reject' ? { reason } : undefined })
          list.reload()
          return job.title + ' · ' + titleCase(job.approval_status) + ' · ' + titleCase(job.job_status)
        })
      }} />}
  </Screen>
}

function CompanyProfile({ api }) {
  const list = useList(api, '/employer/company')
  const action = useAction()
  const company = list.result?.items
  return <Screen title="Hồ sơ công ty">
    <ListFeedback list={list} />
    {company && <form key={company.id} className="tv-form" onSubmit={event => {
      event.preventDefault()
      const values = new FormData(event.currentTarget)
      action.run(async () => {
        const saved = await api('/employer/company', { method: 'PATCH', data: {
          company_name: String(values.get('company_name')).trim(),
          company_website: String(values.get('company_website')).trim() || null,
          description: String(values.get('description')).trim() || null,
        } })
        list.reload()
        return 'Đã lưu hồ sơ công ty.'
      })
    }}>
      <fieldset className="tv-grid" disabled={action.pending}>
        <label className="tv-field tv-wide">Tên công ty <input name="company_name" required maxLength={200} defaultValue={company.company_name} /></label>
        <label className="tv-field tv-wide">Website <input name="company_website" type="url" maxLength={255} placeholder="https://" defaultValue={company.company_website || ''} /></label>
        <label className="tv-field tv-wide">Giới thiệu <textarea name="description" rows={5} maxLength={5000} defaultValue={company.description || ''} /></label>
      </fieldset>
      <Feedback action={action} />
      <button className="tv-primary" disabled={action.pending}>Lưu hồ sơ</button>
    </form>}
  </Screen>
}

function AdminUsers({ api, currentUserId }) {
  const [page, setPage] = useState(0)
  const list = useList(api, '/admin/users?limit=' + pageSize + '&offset=' + page * pageSize)
  const action = useAction()
  const [selected, setSelected] = useState(null)
  return <Screen title="Quản lý tài khoản">
    <Feedback action={action} />
    <ListFeedback list={list} />
    {list.result?.items?.length === 0 && <p className="tv-empty">Không có tài khoản trên trang này.</p>}
    <ul className="tv-list">{list.result?.items?.map((user, index) => <RevealRow className="tv-row" key={user.id} index={index}>
      <div><h3>{user.email}</h3><p>Mã {user.id} · {{ candidate: 'Ứng viên', employer: 'Nhà tuyển dụng', admin: 'Quản trị' }[user.role] || user.role}</p></div>
      <Badge>{user.is_active ? 'Đang hoạt động' : 'Đã khóa'}</Badge>
      <button type="button" disabled={action.pending || user.id === currentUserId} onClick={() => setSelected(user)}>{user.is_active ? 'Khóa tài khoản' : 'Mở khóa'}</button>
    </RevealRow>)}</ul>
    {page > 0 && <button type="button" onClick={() => setPage(value => value - 1)}>← Trang trước</button>}
    {list.result?.items?.length === pageSize && <button type="button" onClick={() => setPage(value => value + 1)}>Trang tiếp →</button>}
    {selected && <Confirm title={(selected.is_active ? 'Khóa' : 'Mở khóa') + ' tài khoản ' + selected.email + '?'}
      description={selected.is_active ? 'Người dùng sẽ không thể đăng nhập cho đến khi được mở khóa.' : 'Người dùng có thể đăng nhập lại.'}
      label={selected.is_active ? 'Khóa tài khoản' : 'Mở khóa'} onCancel={() => setSelected(null)} onConfirm={() => {
        const user = selected
        setSelected(null)
        action.run(async () => {
          await api('/admin/users/' + user.id, { method: 'PATCH', data: { is_active: !user.is_active } })
          list.reload()
          return 'Đã cập nhật tài khoản.'
        })
      }} />}
  </Screen>
}

function MessageList({ api, path, title }) {
  const list = useList(api, path)
  return <Screen title={title}>
    <ListFeedback list={list} />
    {list.result?.items?.length === 0 && <p className="tv-empty">Chưa có lời nhắn.</p>}
    <ul className="tv-list">{list.result?.items?.map((message, index) => <RevealRow className="tv-row" key={message.id} index={index}>
      <div><h3>{message.sender_name}</h3><p>{message.sender_email}{message.sender_phone ? ' · ' + message.sender_phone : ''}</p>
        <p className="tv-message">{message.content}</p></div>
      <span>{new Date(message.created_at).toLocaleDateString('vi-VN')}</span>
    </RevealRow>)}</ul>
  </Screen>
}

function EmployerMessages({ api }) {
  const { id } = useParams()
  if (!/^[1-9][0-9]*$/.test(id)) return <Unavailable title="Lời nhắn">Mã tin không hợp lệ.</Unavailable>
  return <MessageList api={api} path={'/employer/jobs/' + id + '/messages'} title={'Lời nhắn · Tin ' + id} />
}

function Unavailable({ title, children }) {
  return <Screen title={title}><Notice>{children}</Notice></Screen>
}

export default function Workspace({ role }) {
  const location = useLocation()
  const { pathname } = location
  const [menuOpen, setMenuOpen] = useState(false)
  const { theme, toggleTheme } = useTheme()
  const [scrolled, setScrolled] = useState(() => window.scrollY > 18)
  const { scrollY } = useScroll()
  useMotionValueEvent(scrollY, 'change', value => setScrolled(value > 18))
  const menuButton = useRef(null)
  const palette = useRef(null)
  const [auth, setAuth] = useState()
  const [retry, setRetry] = useState(0)
  const session = auth?.session
  const logout = useAction()
  useEffect(() => setMenuOpen(false), [pathname, session])
  useEffect(() => {
    const controller = new AbortController()
    readSession(AbortSignal.any([controller.signal, AbortSignal.timeout(15000)]))
      .then(session => {
        if (!controller.signal.aborted) setAuth({ session })
      })
      .catch(error => {
        if (!controller.signal.aborted) setAuth({ error: error.message })
      })
    return () => controller.abort()
  }, [retry])

  const destination = auth && !auth.error
    ? session ? (session.user.role !== role ? session.home : null) : loginPage
    : null
  useEffect(() => {
    if (destination) window.location.replace(destination)
  }, [destination])

  const api = useCallback(async (path, options) => {
    try {
      return await request(path, { ...options, token: session.token })
    } catch (error) {
      if (error.status === 401) {
        clearToken(session.token)
        setAuth(current => current?.session === session ? { session: null } : current)
      }
      throw error
    }
  }, [session])

  if (destination) return <p role="status"><a href={destination}>Tiếp tục đến Job Portal</a></p>
  if (!auth) return <p role="status">Đang kiểm tra phiên đăng nhập…</p>
  if (auth.error) return <main className="tv4-preview tv4-live">
    <Screen title="Không thể xác minh phiên đăng nhập">
      <Notice error>{auth.error}</Notice>
      <button className="tv-primary" type="button" onClick={() => {
        setAuth(undefined)
        setRetry(current => current + 1)
      }}>Thử lại</button>
    </Screen>
  </main>

  const sections = role === 'employer'
    ? [{ path: '/employer/jobs', label: 'Việc làm của tôi' }, { path: '/employer/company', label: 'Hồ sơ công ty' }]
    : [{ path: '/admin/jobs', label: 'Duyệt tin tuyển dụng' }, { path: '/admin/users', label: 'Quản lý tài khoản' }, { path: '/admin/messages', label: 'Lời nhắn' }]
  const menu = <>
    <div className="workspace-nav-links">
      {sections.map(item => <NavLink key={item.path} to={item.path}>{item.label}</NavLink>)}
    </div>
    <div className="workspace-header-tools">
      <button type="button" className="workspace-tool workspace-tool--search" aria-haspopup="dialog"
        aria-keyshortcuts="Control+k Meta+k" onClick={() => palette.current.showModal()}>
        <HeaderIcon name="search" /> Tìm nhanh
      </button>
      <MagneticButton className="workspace-tool workspace-tool--theme" aria-label="Chế độ tối"
        aria-pressed={theme === 'dark'} title="Chế độ tối" onClick={toggleTheme}>
        <HeaderIcon name={theme === 'dark' ? 'sun' : 'moon'} />
        <span>Chế độ tối</span>
      </MagneticButton>
      <button type="button" className="workspace-tool workspace-tool--logout" disabled={logout.pending}
        onClick={() => logout.run(async () => {
          try {
            await signOut()
          } finally {
            window.location.replace(signedOutPage)
          }
        })}>
        <HeaderIcon name="logout" /> {logout.pending ? 'Đang đăng xuất…' : 'Đăng xuất'}
      </button>
    </div>
  </>

  return <main className="tv4-preview tv4-live">
    <CommandPalette dialogRef={palette} items={sections} />
    <div className={`tv-nav${scrolled ? ' is-scrolled' : ''}`}><nav className="tv-wrap tv-live-nav" aria-label="Không gian làm việc" onKeyDown={event => {
      if (event.key === 'Escape' && menuOpen && menuButton.current?.offsetWidth) {
        event.preventDefault()
        setMenuOpen(false)
        menuButton.current.focus()
      }
    }}>
      <a className="tv-brand" href="/candidate/index.html">
        <span className="workspace-brand-mark">JP</span> Job Portal
      </a>
      <button type="button" className="tv-live-menu-toggle" ref={menuButton} aria-controls="tv4-live-menu"
        aria-expanded={menuOpen} onClick={() => setMenuOpen(open => !open)}>
        <HeaderIcon name={menuOpen ? 'close' : 'menu'} /> Danh mục
      </button>
      <div className="tv-live-menu tv-live-desktop-menu">{menu}</div>
      <div className="tv-live-drawer-region">
        <AnimatePresence>{menuOpen && <MobileMenu>{menu}</MobileMenu>}</AnimatePresence>
      </div>
    </nav></div>
    <AnimatePresence mode="wait">
      <WorkspaceTransition key={pathname} cinematic={role === 'employer' && pathname === '/employer/jobs'}>
        <Routes location={location}>
          <Route index element={<Navigate to="jobs" replace />} />
          {role === 'employer' ? <>
            <Route path="jobs" element={<MyJobs api={api} />} />
            <Route path="jobs/new" element={<Screen title="Đăng tin tuyển dụng" action={<ActionLink to="/employer/jobs">Về danh sách tin</ActionLink>}><JobFields api={api} /></Screen>} />
            <Route path="jobs/:id/edit" element={<EditJob api={api} />} />
            <Route path="jobs/:id/applications" element={<Applicants api={api} />} />
            <Route path="jobs/:id/messages" element={<EmployerMessages api={api} />} />
            <Route path="applications" element={<Navigate to="/employer/jobs" replace />} />
            <Route path="company" element={<CompanyProfile api={api} />} />
          </> : <>
            <Route path="jobs" element={<Moderation api={api} />} />
            <Route path="users" element={<AdminUsers api={api} currentUserId={session.user.id} />} />
            <Route path="messages" element={<MessageList api={api} path="/admin/messages?limit=100" title="Lời nhắn liên hệ" />} />
          </>}
          <Route path="*" element={<Unavailable title="Không tìm thấy trang">Hãy chọn một mục trong thanh điều hướng.</Unavailable>} />
        </Routes>
      </WorkspaceTransition>
    </AnimatePresence>
  </main>
}
