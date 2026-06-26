import { Outlet } from 'react-router-dom'
import { AdminSidebar } from './AdminSidebar'
import { AdminTopBar } from './AdminTopBar'

export function AdminDashboardLayout() {
  return (
    <div className="flex min-h-screen mesh-gradient relative">
      <AdminSidebar />
      <main className="flex-1 min-w-0 p-6 lg:p-8 overflow-auto no-scrollbar">
        <AdminTopBar />
        <div className="max-w-[1400px]">
          <Outlet />
        </div>
      </main>
    </div>
  )
}
