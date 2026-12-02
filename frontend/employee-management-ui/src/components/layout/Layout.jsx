import { useState } from 'react'
import { Outlet } from 'react-router-dom'
import Icon from '../ui/Icon.jsx'
import Sidebar from './Sidebar.jsx'

/**
 * Page frame: sidebar on the left, the current page (<Outlet />) on the right.
 */
export default function Layout() {
  const [isSidebarOpen, setIsSidebarOpen] = useState(false)

  return (
    <div className="min-h-screen">
      <Sidebar isOpen={isSidebarOpen} onClose={() => setIsSidebarOpen(false)} />

      <div className="lg:pl-64">
        {/* Top bar with menu button, only on small screens */}
        <header className="sticky top-0 z-20 flex h-16 items-center gap-3 border-b border-slate-200 bg-white px-4 lg:hidden">
          <button
            type="button"
            onClick={() => setIsSidebarOpen(true)}
            className="rounded-lg p-2 text-slate-600 hover:bg-slate-100"
            aria-label="Open navigation"
          >
            <Icon name="menu" className="h-6 w-6" />
          </button>
          <span className="font-semibold text-slate-900">EmployeeHub</span>
        </header>

        <main className="mx-auto max-w-7xl px-4 py-6 sm:px-6 lg:px-8 lg:py-8">
          <Outlet />
        </main>
      </div>
    </div>
  )
}
