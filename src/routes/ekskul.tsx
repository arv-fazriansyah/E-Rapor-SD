import { createFileRoute } from '@tanstack/react-router'
import { Ekskul } from '@/features/ekskul'

export const Route = createFileRoute('/ekskul')({
  component: Ekskul,
})
