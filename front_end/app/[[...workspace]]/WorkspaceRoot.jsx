'use client'

import dynamic from 'next/dynamic'
import { BrowserRouter } from 'react-router-dom'

const WorkspaceRoot = dynamic(() => import('../../src/App.jsx').then(({ default: App }) => {
  return function ClientRouter() {
    return <BrowserRouter><App /></BrowserRouter>
  }
}), {
  ssr: false,
  loading: () => <p role="status">Loading Job Portal…</p>,
})

export default WorkspaceRoot
