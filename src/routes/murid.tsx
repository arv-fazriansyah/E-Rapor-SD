import { createFileRoute } from '@tanstack/react-router'
import { Murid } from '@/features/murid'

export const Route = createFileRoute('/murid')({
  component: Murid,
})
