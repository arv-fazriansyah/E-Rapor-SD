import { createFileRoute } from '@tanstack/react-router'
import { Cetak } from '@/features/cetak'

export const Route = createFileRoute('/cetak')({
  component: Cetak,
})
