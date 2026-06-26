import { Outlet } from 'react-router-dom'
import { Sidebar } from './Sidebar'
import { TopBar } from './TopBar'
import { ConfettiShower } from './ConfettiShower'
import { useAppData } from '../context/AppDataContext'

export function DashboardLayout() {
  const { confettiActive } = useAppData()

  return (
    <div className="flex min-h-screen mesh-gradient relative">
      <ConfettiShower active={confettiActive} />
      <Sidebar />
      <main className="flex-1 min-w-0 p-6 lg:p-8 overflow-auto no-scrollbar">
        <TopBar />
        <div className="max-w-[1400px]">
          <Outlet />
        </div>
      </main>
    </div>
  )
}
