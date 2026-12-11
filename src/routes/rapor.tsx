import { createFileRoute } from '@tanstack/react-router'
import { IsiRapor } from '@/features/rapor'

export const Route = createFileRoute('/rapor')({
  component: IsiRapor,
})
