import { lazy, Suspense, useEffect } from 'react'
import { BrowserRouter, Routes, Route } from 'react-router-dom'
import { useAuthStore } from './store/authStore'
import Navbar from './components/layout/Navbar'
import Footer from './components/layout/Footer'
import AdminGate from './components/AdminGate'
import RouteMeta from './components/RouteMeta'

const Landing           = lazy(() => import('./pages/Landing'))
const News              = lazy(() => import('./pages/News'))
const NewsDetail        = lazy(() => import('./pages/NewsDetail'))
const Scholars          = lazy(() => import('./pages/Scholars'))
const Scholarships      = lazy(() => import('./pages/Scholarships'))
const Resume            = lazy(() => import('./pages/Resume'))
const Essay             = lazy(() => import('./pages/Essay'))
const ScholarshipDetail = lazy(() => import('./pages/ScholarshipDetail'))
const ScholarDetail     = lazy(() => import('./pages/ScholarDetail'))
const NotFound          = lazy(() => import('./pages/NotFound'))

const AdminDashboard   = lazy(() => import('./pages/admin/AdminDashboard'))
const EditScholars     = lazy(() => import('./pages/admin/EditScholars'))
const EditScholarships = lazy(() => import('./pages/admin/EditScholarships'))
const EditCommittee    = lazy(() => import('./pages/admin/EditCommittee'))
const EditNews         = lazy(() => import('./pages/admin/EditNews'))
const EditHistory      = lazy(() => import('./pages/admin/EditHistory'))

export default function App() {
  const init = useAuthStore((s) => s.init)
  useEffect(() => {
    let cleanup = null
    let active = true
    Promise.resolve(init()).then((fn) => {
      if (typeof fn === 'function') {
        if (active) cleanup = fn
        else fn()
      }
    })
    return () => {
      active = false
      if (cleanup) cleanup()
    }
  }, [init])

  return (
    <BrowserRouter future={{ v7_startTransition: true, v7_relativeSplatPath: true }}>
      <RouteMeta />
      <div className="min-h-screen flex flex-col">
        <Navbar />
        <main className="flex-1">
          <Suspense
            fallback={
              <div className="min-h-[60vh] flex items-center justify-center">
                <div className="w-8 h-8 border-2 border-gold border-t-transparent rounded-full animate-spin" />
              </div>
            }
          >
          <Routes>
            <Route path="/"              element={<Landing />} />
            <Route path="/news"          element={<News />} />
            <Route path="/news/:id"      element={<NewsDetail />} />
            <Route path="/scholars"          element={<Scholars />} />
            <Route path="/scholars/:id"      element={<ScholarDetail />} />
            <Route path="/scholarships"      element={<Scholarships />} />
            <Route path="/scholarships/:id"  element={<ScholarshipDetail />} />
            <Route path="/resume"        element={<Resume />} />
            <Route path="/essay"         element={<Essay />} />
            <Route path="/admin"               element={<AdminGate><AdminDashboard /></AdminGate>} />
            <Route path="/admin/scholars"      element={<AdminGate><EditScholars /></AdminGate>} />
            <Route path="/admin/scholarships"  element={<AdminGate><EditScholarships /></AdminGate>} />
            <Route path="/admin/committee"     element={<AdminGate><EditCommittee /></AdminGate>} />
            <Route path="/admin/news"          element={<AdminGate><EditNews /></AdminGate>} />
            <Route path="/admin/history"       element={<AdminGate><EditHistory /></AdminGate>} />
            <Route path="*" element={<NotFound />} />
          </Routes>
          </Suspense>
        </main>
        <Footer />
      </div>
    </BrowserRouter>
  )
}