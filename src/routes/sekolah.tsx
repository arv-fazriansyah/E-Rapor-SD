import { createFileRoute } from '@tanstack/react-router'
import { Sekolah } from '@/features/sekolah'

export const Route = createFileRoute('/sekolah')({
  component: Sekolah,
})
