import { createFileRoute } from '@tanstack/react-router'
import { getSesi } from '@/lib/api'
import { AdminDashboard } from '@/features/admin/dashboard'
import { Dashboard } from '@/features/dashboard'

export const Route = createFileRoute('/')({
  component: () => (getSesi()?.role === 'admin' ? <AdminDashboard /> : <Dashboard />),
})
