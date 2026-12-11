import { createFileRoute } from '@tanstack/react-router'
import { Kelas } from '@/features/kelas'

export const Route = createFileRoute('/kelas')({
  component: Kelas,
})
