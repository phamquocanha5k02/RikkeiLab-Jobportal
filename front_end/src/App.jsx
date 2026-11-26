import { lazy, Suspense } from 'react'
import { Routes, Route } from 'react-router-dom'
import Placeholder from './components/Placeholder.jsx'
const Tv4 = lazy(() => import('./features/tv4/Workspace.jsx'))
const Tv4Preview = process.env.NODE_ENV === 'development' ? lazy(() => import('./features/tv4-preview/Preview.jsx')) : null

export default function App() {
  return <Routes>
    {Tv4Preview && <Route path="/__preview/tv4/*" element={<Suspense fallback={<p role="status">Loading preview…</p>}><Tv4Preview /></Suspense>} />}
    <Route path="/employer/*" element={<Workspace role="employer" />} />
    <Route path="/admin/*" element={<Workspace role="admin" />} />
    <Route path="*" element={<Placeholder title="Page Not Found" owner="Team" />} />
  </Routes>
}

function Workspace({ role }) {
  return <Suspense fallback={<p role="status">Đang tải không gian làm việc…</p>}>
    <Tv4 key={role} role={role} />
  </Suspense>
}
