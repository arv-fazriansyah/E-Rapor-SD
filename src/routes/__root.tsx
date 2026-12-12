import { createRootRoute, Navigate, useLocation } from '@tanstack/react-router'
import { getSesi } from '@/lib/api'
import { DataProvider } from '@/context/data-provider'
import { Toaster } from '@/components/ui/sonner'
import { AdminSidebar } from '@/components/layout/admin-sidebar'
import { AuthenticatedLayout } from '@/components/layout/authenticated-layout'
import { SignIn } from '@/features/sign-in'

const ADMIN = ['/', '/akun', '/log']

function Root() {
  const path = useLocation({ select: (l) => l.pathname })
  const role = getSesi()?.role
  if (!role) return <SignIn />
  if (role === 'admin') return ADMIN.includes(path) ? <AuthenticatedLayout sidebar={<AdminSidebar />} /> : <Navigate to='/' />
  if (path !== '/' && ADMIN.includes(path)) return <Navigate to='/' />
  return (
    <DataProvider>
      <AuthenticatedLayout />
    </DataProvider>
  )
}

export const Route = createRootRoute({
  component: () => (
    <>
      <Root />
      <Toaster duration={3000} position='top-center' />
    </>
  ),
})
