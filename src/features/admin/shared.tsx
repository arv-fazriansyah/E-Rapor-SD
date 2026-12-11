import { useQuery } from '@tanstack/react-query'
import { api } from '@/lib/api'
import { Badge } from '@/components/ui/badge'
import { Header } from '@/components/layout/header'
import { Main } from '@/components/layout/main'
import { Search } from '@/components/search'
import { ThemeSwitch } from '@/components/theme-switch'

export type Akun = {
  id: number
  username: string
  nama: string
  nip: string
  sekolah: string
  hp: string
  aktif: number
  aktif_sampai: string
  dibuat: number
  login_terakhir: number
  kunci: number
  murid: number
  rapor: number
}
export type Log = { id: number; waktu: number; aksi: string; detail: string }

export const useAkun = () => useQuery({ queryKey: ['users'], queryFn: () => api<Akun[]>('users') })
export const useLogs = () => useQuery({ queryKey: ['logs'], queryFn: () => api<Log[]>('logs'), staleTime: 0 })

/** YYYY-MM-DD menurut jam setempat */
export const tanggal = (ms: number) => new Date(ms).toLocaleDateString('sv-SE')
export const waktu = (ms: number) => (ms ? new Date(ms).toLocaleString('id-ID', { dateStyle: 'medium', timeStyle: 'short' }) : 'Belum pernah')

export type Status = 'Aktif' | 'Segera habis' | 'Habis' | 'Nonaktif'
export function status(a: Akun): Status {
  if (!a.aktif) return 'Nonaktif'
  if (!a.aktif_sampai) return 'Aktif'
  if (a.aktif_sampai < tanggal(Date.now())) return 'Habis'
  return a.aktif_sampai <= tanggal(Date.now() + 30 * 864e5) ? 'Segera habis' : 'Aktif'
}
export function StatusBadge({ a }: { a: Akun }) {
  const s = status(a)
  const v = s === 'Aktif' ? 'default' : s === 'Habis' ? 'destructive' : s === 'Nonaktif' ? 'secondary' : 'outline'
  return (
    <span className='inline-flex gap-1'>
      <Badge variant={v}>{s}</Badge>
      {!!a.kunci && <Badge variant='destructive'>Terkunci</Badge>}
    </span>
  )
}

export function AdminPage({ title, desc, actions, children }: { title: string; desc: string; actions?: React.ReactNode; children: React.ReactNode }) {
  return (
    <>
      <Header fixed>
        <div className='me-auto'>
          <Search placeholder='Cari menu' />
        </div>
        <ThemeSwitch />
      </Header>
      <Main className='flex flex-1 flex-col gap-4 sm:gap-6'>
        <div className='flex flex-wrap items-end justify-between gap-2'>
          <div>
            <h2 className='text-2xl font-bold tracking-tight'>{title}</h2>
            <p className='text-muted-foreground'>{desc}</p>
          </div>
          <div className='flex flex-wrap gap-2'>{actions}</div>
        </div>
        {children}
      </Main>
    </>
  )
}
