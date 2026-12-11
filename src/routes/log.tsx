import { createFileRoute } from '@tanstack/react-router'
import { AdminLog } from '@/features/admin/log'

export const Route = createFileRoute('/log')({
  component: AdminLog,
})
