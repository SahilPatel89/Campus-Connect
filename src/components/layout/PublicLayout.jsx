import { Outlet } from 'react-router-dom'
import { AuroraBackdrop } from '../common/AuroraBackdrop'
import { Navbar } from './Navbar'
import { Footer } from './Footer'

export function PublicLayout() {
  return (
    <div className="relative flex min-h-screen flex-col text-[#F1F3F8]">
      <AuroraBackdrop />
      <Navbar />
      <main className="flex-1">
        <Outlet />
      </main>
      <Footer />
    </div>
  )
}
