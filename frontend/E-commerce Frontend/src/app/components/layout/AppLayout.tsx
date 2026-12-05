import { useEffect } from 'react'
import { Outlet, useLocation } from 'react-router'
import AnnouncementBar from './AnnouncementBar'
import AppFooter from './AppFooter'
import AppHeader from './AppHeader'

export default function AppLayout() {
  const { pathname } = useLocation()
  useEffect(() => {
    window.scrollTo({ top: 0 })
  }, [pathname])

  return (
    <div className="flex min-h-screen flex-col">
      <AnnouncementBar />
      <AppHeader />
      <main className="flex-1">
        <Outlet />
      </main>
      <AppFooter />
    </div>
  )
}
