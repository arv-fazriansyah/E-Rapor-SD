import { createFileRoute } from '@tanstack/react-router'
import { Mapel } from '@/features/mapel'

export const Route = createFileRoute('/mapel')({
  component: Mapel,
})
